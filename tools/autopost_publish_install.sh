#!/usr/bin/env bash
set -euo pipefail
cd /Users/alexstocchi/lagazzettadikyiv
# Force a tiny non-functional change so upload creates a new version
printf "// tick %s\n" "$(date -u +%FT%TZ)" > src/server/core/.autopost_tick.ts
npm run -s type-check
./node_modules/.bin/devvit upload
./node_modules/.bin/devvit install LaGazzettadiKyiv lagazzettadikyiv@latest
echo "AUTONOMOUS_DEVVIT_POST_CYCLE_DONE $(date -u +%FT%TZ)"