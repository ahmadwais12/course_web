#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.local/opt/node/bin:$HOME/.local/bin:$HOME/.deno/bin:$PATH"

if [ ! -x "$HOME/.deno/bin/deno" ] && [ ! -x "$HOME/.local/bin/deno" ]; then
  curl -fsSL https://deno.land/install.sh | sh
fi
echo "deno=$(command -v deno || true)"
deno --version | head -1

if ! command -v netlify >/dev/null 2>&1; then
  npm install -g netlify-cli --prefix "$HOME/.local"
fi
echo "netlify=$(command -v netlify)"
netlify --version
node -v
npm -v
