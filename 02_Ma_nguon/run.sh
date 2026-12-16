#!/bin/bash
# Start HocVu AI Server (RAG + Voice Assistant) on Linux/Mac
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

export HV_SEMANTIC="${HV_SEMANTIC:-0}"
export HV_STORAGE_BACKEND="${HV_STORAGE_BACKEND:-local}"

if [ -z "$HV_UI_DIR" ] && [ -f "$SCRIPT_DIR/artifacts/hocvu/dist/public/index.html" ]; then
  export HV_UI_DIR="$SCRIPT_DIR/artifacts/hocvu/dist/public"
fi

if [ -z "$HV_API_TOKEN" ] && ! grep -qE '^HV_API_TOKEN=.+$' .env 2>/dev/null; then
  export HV_API_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(16))')"
  echo "[HocVu AI] Temporary local admin token (/documents): $HV_API_TOKEN"
fi

python3 manage.py serve "$@"
