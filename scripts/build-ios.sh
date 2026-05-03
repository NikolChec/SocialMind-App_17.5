#!/usr/bin/env bash
# Build the React app pointing at the Mac's LAN IP for backend access from iPhone,
# then sync into the iOS Capacitor project.
set -euo pipefail

cd "$(dirname "$0")/.."

# 3 ways to choose the backend URL, in order of priority:
#  1. BACKEND_URL=https://api.social-mind.org   (production)
#  2. BACKEND_IP=192.168.x.y                    (LAN dev — http on port 4000)
#  3. auto-detect Mac LAN IP                    (default)
if [ -n "${BACKEND_URL:-}" ]; then
  API_BASE="$BACKEND_URL"
else
  if [ -z "${BACKEND_IP:-}" ]; then
    BACKEND_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
  fi
  if [ -z "$BACKEND_IP" ]; then
    echo "Could not detect LAN IP. Set BACKEND_IP=192.168.x.y or BACKEND_URL=https://..."
    exit 1
  fi
  API_BASE="http://${BACKEND_IP}:4000"
fi

echo "==> Building child app pointed at backend ${API_BASE}"
VITE_API_BASE="$API_BASE" npm run build

echo "==> Syncing to iOS"
npx cap sync ios

echo
echo "Done. Now run: npm run ios:open"
echo "Backend used: ${API_BASE}"
