@echo off
rem San Fran Jado - double-click to start on Windows. Needs Node.js 18 or newer (https://nodejs.org, the LTS button).
title San Fran Jado
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed on this computer.
  echo Install the LTS version from https://nodejs.org, then double-click this file again.
  start "" "https://nodejs.org"
  pause
  exit /b 1
)
echo Checking for updates...
node tools\update.mjs
echo Starting San Fran Jado. Your browser will open by itself.
echo Keep this window open while you use the app. Close it to stop.
node server\server.mjs --open
echo.
echo San Fran Jado has stopped.
pause
