#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
CHILD_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

bash "$SCRIPT_DIR/_bootstrap.sh" "$CHILD_ROOT" || exit 1

cd "$CHILD_ROOT"

# Start child Vite dev server (port 5173 if standalone, since this repo isn't a workspace).
if lsof -ti:5173 >/dev/null 2>&1 || lsof -ti:5174 >/dev/null 2>&1; then
  echo "==> Child app already running."
else
  echo "==> Starting child app frontend…"
  npm run dev >/tmp/socialmind-child.log 2>&1 &
  sleep 3
fi

# Detect which port Vite picked (it will use 5173 by default standalone).
PORT=5173
lsof -ti:5174 >/dev/null 2>&1 && PORT=5174

echo "==> Opening http://localhost:$PORT in browser…"
open "http://localhost:$PORT"

cat <<EOF

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  SocialMind Child App is running.
  URL:      http://localhost:$PORT
  Backend:  http://localhost:4000  (from socialmind-dashboard repo)
  Login:    dana / child123
  To stop:  close this Terminal window
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EOF
read -p "Press Enter to close this window (apps keep running in background)…"
