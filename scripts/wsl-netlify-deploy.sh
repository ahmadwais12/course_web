#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.local/opt/node/bin:$HOME/.local/bin:$HOME/.deno/bin:$PATH"

SRC="/mnt/c/Users/MAHBOOB COMPUTER/Documents/New folder/New folder (2)/course_web/"
DST="/home/alhawa/course_web/"
SITE_ID="5b581884-0c1a-4104-8af0-4290ea0ce8fe"

command -v rsync >/dev/null
mkdir -p "$DST"

rsync -a --delete \
  --exclude node_modules \
  --exclude .next \
  --exclude .netlify \
  --exclude .git \
  --exclude .env \
  --exclude .env.local \
  "$SRC" "$DST"

test -f "$DST/lib/supabase/cookie-options.ts"
test -f "$DST/lib/auth-session.ts"
test -f "$DST/proxy.ts"
echo "SYNC_OK"

cd "$DST"
npm install --no-fund --no-audit
netlify deploy --prod --build --site "$SITE_ID"
