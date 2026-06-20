LapGuardAgent — Hardware Monitoring Agent for LapGuard-AI
==========================================================

WHAT IS THIS?
-------------
LapGuardAgent.exe is the local Windows hardware monitoring service for LapGuard-AI.
It runs silently on your PC and exposes a local API at http://localhost:5050 that the
LapGuard-AI web app uses to display real-time CPU, RAM, battery, and storage data.

HOW TO RUN
----------
1. Extract the entire "LapGuardAgent" folder to any location on your PC
   (e.g. C:\Program Files\LapGuardAgent\)

2. (Optional) Create a ".env" file in the same folder as LapGuardAgent.exe:
   ---
   OPENROUTER_API_KEY=your_key_here
   OPENAI_API_KEY=your_key_here
   GEMINI_API_KEY=your_key_here
   ---
   This enables AI-powered diagnostics. The agent works without API keys
   using the built-in rule engine.

3. Double-click LapGuardAgent.exe
   A console window will open showing:
   ========================================
     LAPGUARD AI BACKEND v4.0
     Port: 5050 | Mode: Production
   ========================================

4. Open the LapGuard-AI website in your browser.
   The green "LapGuardAgent connected" indicator will appear at the top.

FIREWALL NOTE
-------------
Windows Firewall may ask to allow LapGuardAgent.exe network access.
Click "Allow" — the agent only listens on localhost (127.0.0.1:5050)
and does NOT send your hardware data to any external server unless
you explicitly trigger an AI diagnosis.

AUTO-START ON BOOT (OPTIONAL)
------------------------------
To make the agent start automatically with Windows:
1. Press Win+R, type "shell:startup", press Enter
2. Create a shortcut to LapGuardAgent.exe in that folder

TROUBLESHOOTING
---------------
- Port 5050 already in use: Close any other programs using port 5050,
  or set PORT=5051 in your .env file and update VITE_PYTHON_BACKEND_URL
  in the web app's .env.production.

- "Windows protected your PC" warning: Click "More info" → "Run anyway"
  This appears because the EXE is not code-signed yet.

- Agent shows "Scanning..." for hardware data: Wait 5-10 seconds for
  the background monitor to collect initial readings.

STOPPING THE AGENT
------------------
Close the console window or press Ctrl+C in the terminal.

VERSION
-------
LapGuard-AI Backend v4.0
Built with Flask + psutil + WMI + PyInstaller
