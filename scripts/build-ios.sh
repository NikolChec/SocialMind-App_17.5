#!/usr/bin/env bash
# Build the React app pointing at the Mac's LAN IP for backend access from iPhone,
# then sync into the iOS Capacitor project.
set -euo pipefail

cd "$(dirname "$0")/.."

# Auto-detect Mac LAN IP unless caller overrides it.
if [ -z "${BACKEND_IP:-}" ]; then
  BACKEND_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
fi
if [ -z "$BACKEND_IP" ]; then
  echo "Could not detect LAN IP. Set BACKEND_IP=192.168.x.y manually."
  exit 1
fi

echo "==> Building child app pointed at backend http://${BACKEND_IP}:4000"
VITE_API_BASE="http://${BACKEND_IP}:4000" npm run build

echo "==> Syncing to iOS"
npx cap sync ios

echo
echo "Done. Now run: npm run ios:open"
echo "Backend must be running on the Mac at http://${BACKEND_IP}:4000 (LAN reachable)."
