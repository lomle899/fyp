@echo off
title LapGuardAgent — Build Script
echo ============================================================
echo   LapGuardAgent EXE Builder
echo   Output: dist\LapGuardAgent\LapGuardAgent.exe
echo ============================================================
echo.

REM --- Step 1: Install/upgrade PyInstaller ---
echo [1/4] Installing PyInstaller...
pip install --upgrade pyinstaller
if errorlevel 1 (
    echo ERROR: pip install failed. Make sure Python and pip are in PATH.
    pause & exit /b 1
)

REM --- Step 2: Install backend requirements ---
echo [2/4] Installing Python backend requirements...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: requirements install failed.
    pause & exit /b 1
)

REM --- Step 3: Clean previous build ---
echo [3/4] Cleaning old build artifacts...
if exist build   rmdir /s /q build
if exist dist    rmdir /s /q dist
if exist __pycache__ rmdir /s /q __pycache__

REM --- Step 4: Build the EXE ---
echo [4/4] Building LapGuardAgent.exe with PyInstaller...
pyinstaller lapguard_agent.spec
if errorlevel 1 (
    echo.
    echo ERROR: PyInstaller build failed. Check the output above.
    pause & exit /b 1
)

echo.
echo ============================================================
echo   BUILD COMPLETE!
echo   EXE location: dist\LapGuardAgent\LapGuardAgent.exe
echo.
echo   To run the agent:
echo   1. Copy the entire dist\LapGuardAgent\ folder to any Windows PC
echo   2. (Optional) Place a .env file next to LapGuardAgent.exe
echo      with your API keys
echo   3. Double-click LapGuardAgent.exe
echo   4. Agent runs on http://localhost:5050
echo ============================================================
echo.
pause
