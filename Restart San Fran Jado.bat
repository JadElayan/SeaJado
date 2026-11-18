@echo off
rem San Fran Jado - restart on the newest version. Used daily at 5:45 p.m. by Windows Task Scheduler (see README).
title San Fran Jado
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install it from https://nodejs.org
  exit /b 1
)
node tools\restart.mjs
echo Checking for updates...
node tools\update.mjs
echo Starting San Fran Jado. Keep this window open.
node server\server.mjs %*
