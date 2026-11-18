#!/bin/sh
# San Fran Jado on Linux (or a Mac terminal): sh start.sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Install Node.js 18 or newer from https://nodejs.org first."; exit 1; }
node tools/update.mjs
exec node server/server.mjs --open
