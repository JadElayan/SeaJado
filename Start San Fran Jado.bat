@echo off
rem Double-click to start San Fran Jado on this PC. Needs Node.js (https://nodejs.org, the LTS button).
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Install it from https://nodejs.org then double-click this again. & pause & exit /b 1)
start "" "http://127.0.0.1:4175/src/index.html#desk"
node server\server.mjs
pause
