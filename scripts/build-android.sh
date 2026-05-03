#!/usr/bin/env bash
# Build the React app + sync the bundle into the Android Capacitor project.
# Usage:
#   BACKEND_URL=https://api.social-mind.org bash scripts/build-android.sh
# OR (LAN dev):
#   BACKEND_IP=192.168.x.y bash scripts/build-android.sh
# OR (auto-detect Mac LAN IP):
#   bash scripts/build-android.sh
set -euo pipefail

cd "$(dirname "$0")/.."

# Capacitor + Gradle need a JDK. Android Studio bundles one — point JAVA_HOME there
# so this script works out of the box even if no system JDK is installed.
if [ -z "${JAVA_HOME:-}" ] && [ -d "/Applications/Android Studio.app/Contents/jbr/Contents/Home" ]; then
  export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
fi
if [ -z "${ANDROID_HOME:-}" ] && [ -d "$HOME/Library/Android/sdk" ]; then
  export ANDROID_HOME="$HOME/Library/Android/sdk"
fi
export PATH="${JAVA_HOME:+$JAVA_HOME/bin:}${ANDROID_HOME:+$ANDROID_HOME/platform-tools:}$PATH"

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

echo "==> Syncing to Android"
npx cap sync android

echo
echo "Done. Now run: npm run android:open"
echo "Backend used: ${API_BASE}"
