#!/bin/bash
# San Fran Jado - double-click to start on a Mac. Needs Node.js 18 or newer (https://nodejs.org).
# First time only: if macOS says it cannot be opened, right-click this file and choose Open.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed on this Mac. Install the LTS version from https://nodejs.org, then double-click this file again."
  open "https://nodejs.org"; read -r -p "Press Enter to close."; exit 1
fi
echo "Checking for updates..."
node tools/update.mjs
echo "Starting San Fran Jado. Your browser will open by itself."
echo "Keep this window open while you use the app. Close it to stop."
node server/server.mjs --open
read -r -p "San Fran Jado has stopped. Press Enter to close."
