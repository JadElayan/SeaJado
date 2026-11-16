#!/bin/bash
# Double-click on a Mac to start San Fran Jado. Needs Node.js (https://nodejs.org).
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js is not installed. Install it from https://nodejs.org"; read -p "Press Enter"; exit 1; }
(sleep 1; open "http://127.0.0.1:4175/src/index.html#desk") &
node server/server.mjs
