#!/usr/bin/env bash
set -euo pipefail
APP="lagazzettadikyiv@latest"
SUB="LaGazzettadiKyiv"
cd /Users/alexstocchi/lagazzettadikyiv
./node_modules/.bin/devvit install "$SUB" "$APP"
echo "AUTONOMOUS_POST_TRIGGERED via reinstall on $(date -u +%FT%TZ)"