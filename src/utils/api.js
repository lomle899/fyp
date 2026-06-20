/**
 * api.js — Backend API client
 * Connects the React frontend to the Flask backend for real hardware monitoring.
 *
 * Dev mode:  Uses Vite proxy (relative paths) — env vars are empty strings.
 * Prod mode: Uses VITE_AUTH_BACKEND_URL (Railway) and VITE_PYTHON_BACKEND_URL (localhost agent).
 */

// --- Base URLs ---
// In dev: empty string → Vite proxy routes to correct backend
// In production: full URLs from .env.production
const AUTH_BASE   = import.meta.env.VITE_AUTH_BACKEND_URL   || '';
const PYTHON_BASE = import.meta.env.VITE_PYTHON_BACKEND_URL || '';

const AUTH_API = `${AUTH_BASE}/api/auth`;

/**
 * Get the current auth token
 */
function getAuthToken() {
  return localStorage.getItem('laptopmd_token');
}

/**
 * Generic fetch wrapper with timeout and error handling
 */
async function apiFetch(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out — is the backend running?');
    }
    throw err;
  }
}

/**
 * Authenticated fetch wrapper — includes JWT token
 */
async function authFetch(url, options = {}) {
  const token = getAuthToken();
  return apiFetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

/**
 * Check if the Python hardware agent is reachable on localhost:5050
 * GET /api/health
 */
export async function checkBackendHealth() {
  try {
    const data = await apiFetch(`${PYTHON_BASE}/api/health`);
    return { online: true, ...data };
  } catch {
    return { online: false };
  }
}

/**
 * Fetch real hardware status from the local agent
 * GET /api/hardware/status
 */
export async function fetchHardwareStatus() {
  return apiFetch(`${PYTHON_BASE}/api/hardware/status`);
}

/**
 * Send hardware data + user responses for LLM/rule-based analysis
 * POST /api/llm/analyze
 */
export async function sendToLLM(hardware, userResponses) {
  return apiFetch(`${PYTHON_BASE}/api/llm/analyze`, {
    method: 'POST',
    body: JSON.stringify({ hardware, userResponses }),
  });
}

/**
 * Get scan history from the authenticated user's database (Railway)
 * GET /api/auth/history
 */
export async function fetchHistory() {
  try {
    const data = await authFetch(`${AUTH_API}/history`);
    if (data.success && data.history) {
      return data.history;
    }
    return data;
  } catch {
    // Fall back to localStorage if auth backend is down
    const stored = localStorage.getItem('laptop_health_history');
    if (stored) {
      try { return JSON.parse(stored); } catch { /* ignore */ }
    }
    return [];
  }
}

/**
 * Save a scan report to the authenticated user's history (Railway)
 * POST /api/auth/history/save
 */
export async function saveReport(report) {
  try {
    const data = await authFetch(`${AUTH_API}/history/save`, {
      method: 'POST',
      body: JSON.stringify(report),
    });
    _saveToLocalStorage(report);
    return data;
  } catch {
    _saveToLocalStorage(report);
    return report;
  }
}

/**
 * Delete a single scan from history
 * DELETE /api/auth/history/:id
 */
export async function deleteHistoryEntry(id) {
  return authFetch(`${AUTH_API}/history/${id}`, {
    method: 'DELETE',
  });
}

/**
 * Clear all scan history for the authenticated user
 * DELETE /api/auth/history
 */
export async function clearAllHistory() {
  return authFetch(`${AUTH_API}/history`, {
    method: 'DELETE',
  });
}

function _saveToLocalStorage(report) {
  try {
    const stored = localStorage.getItem('laptop_health_history');
    const history = stored ? JSON.parse(stored) : [];
    history.unshift({ id: Date.now().toString(), ...report });
    localStorage.setItem('laptop_health_history', JSON.stringify(history.slice(0, 50)));
  } catch { /* ignore */ }
}
