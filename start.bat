@echo off
rem Farm Task Tracker - double-click this file to start the app on Windows.
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found on this computer.
  echo Install the LTS version from https://nodejs.org/ then double-click this file again.
  pause
  exit /b 1
)

echo Starting Farm Task Tracker...
echo Your browser will open at http://localhost:3000
echo Keep this window open while you use the app. Press Ctrl+C to stop it.
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3000"
node server.js

echo.
echo Farm Task Tracker has stopped.
pause
