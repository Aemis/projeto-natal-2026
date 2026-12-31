#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export WRANGLER_HIDE_BANNER=true
wrangler=(deno run -A --no-config npm:wrangler@4.177.0)
if [[ ${1:-} != --somente-chave ]]; then
  "${wrangler[@]}" login --device --scopes account:read user:read workers_scripts:write workers:write
  "${wrangler[@]}" deploy
fi
echo 'Cole a chave nova do Resend no campo protegido do Wrangler.'
"${wrangler[@]}" secret put RESEND_API_KEY
