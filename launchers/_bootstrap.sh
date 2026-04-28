#!/usr/bin/env bash
# Bootstrap for the child-app repo: ensures Homebrew, Ollama, model, Node,
# and (since this repo has no backend) clones / starts the backend from
# ~/Documents/socialmind-dashboard.
set -e

GREEN='\033[0;32m'; YELLOW='\033[0;33m'; RED='\033[0;31m'; RESET='\033[0m'
say()  { echo -e "${GREEN}==>${RESET} $1"; }
warn() { echo -e "${YELLOW}!! ${RESET} $1"; }
fail() { echo -e "${RED}✖ ${RESET} $1"; read -p "Press Enter to close…"; exit 1; }

MIN_OLLAMA_VERSION="0.4.0"
REQUIRED_MODEL="aya-expanse:8b"
DASHBOARD_REPO_URL="https://github.com/Valdik12/SocialMind-dashboard.git"
DASHBOARD_DIR="$HOME/Documents/socialmind-dashboard"

CHILD_ROOT="${1:-$HOME/Documents/socialmind-child-app}"
[ -d "$CHILD_ROOT" ] || fail "Child app project not found at $CHILD_ROOT"

# ── 1. Homebrew ──────────────────────────────────────────────────────────────
if ! command -v brew >/dev/null 2>&1; then
  say "Installing Homebrew (one-time, ~3-5 min)…"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" \
    || fail "Homebrew install failed."
fi
[ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
[ -x /usr/local/bin/brew ]    && eval "$(/usr/local/bin/brew shellenv)"

# ── 2. Ollama install/upgrade ────────────────────────────────────────────────
version_ge() {
  [ "$1" = "$2" ] && return 0
  [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | head -n1)" = "$2" ]
}

if ! command -v ollama >/dev/null 2>&1; then
  say "Installing Ollama…"; brew install ollama || fail "Ollama install failed."
else
  cur=$(ollama --version 2>/dev/null | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
  if [ -z "$cur" ]; then
    warn "Ollama version unreadable — reinstalling."
    brew uninstall --force ollama 2>/dev/null || true
    brew install ollama || fail "Ollama install failed."
  elif ! version_ge "$cur" "$MIN_OLLAMA_VERSION"; then
    warn "Ollama $cur < $MIN_OLLAMA_VERSION. Upgrading…"
    brew upgrade ollama || fail "Ollama upgrade failed."
  else
    say "Ollama $cur OK."
  fi
fi

# ── 3. Ollama daemon ─────────────────────────────────────────────────────────
if ! pgrep -x ollama >/dev/null; then
  say "Starting Ollama daemon…"
  ollama serve >/tmp/socialmind-ollama.log 2>&1 &
  sleep 2
fi

# ── 4. Model ─────────────────────────────────────────────────────────────────
if ! ollama list 2>/dev/null | grep -q "$REQUIRED_MODEL"; then
  say "Pulling $REQUIRED_MODEL (one-time, ~5 GB)…"
  ollama pull "$REQUIRED_MODEL" || fail "Model pull failed."
fi

# ── 5. Node ──────────────────────────────────────────────────────────────────
if ! command -v node >/dev/null 2>&1; then
  say "Installing Node 22…"
  brew install node@22 && brew link --overwrite --force node@22 || fail "Node install failed."
fi

# ── 6. Dashboard repo (for backend) ──────────────────────────────────────────
if [ ! -d "$DASHBOARD_DIR" ]; then
  say "Cloning backend repo to $DASHBOARD_DIR…"
  git clone "$DASHBOARD_REPO_URL" "$DASHBOARD_DIR" || \
    fail "Could not clone backend. If the repo is private, run: gh auth login"
fi

# ── 7. Install + start backend if not running ────────────────────────────────
if ! lsof -ti:4000 >/dev/null 2>&1; then
  say "Installing backend deps (one-time)…"
  (cd "$DASHBOARD_DIR" && [ -d node_modules ] || npm install) || fail "Backend npm install failed."
  if [ ! -f "$DASHBOARD_DIR/socialmind.db" ]; then
    say "Seeding backend database…"
    (cd "$DASHBOARD_DIR" && npm run seed) || warn "Seed failed."
  fi
  say "Starting backend…"
  (cd "$DASHBOARD_DIR" && npm run dev:backend >/tmp/socialmind-backend.log 2>&1 &)
  for i in {1..30}; do
    curl -s http://localhost:4000/api/health >/dev/null 2>&1 && { say "Backend is up."; break; }
    sleep 1
  done
else
  say "Backend already running on :4000."
fi

# ── 8. Child app deps ────────────────────────────────────────────────────────
cd "$CHILD_ROOT"
if [ ! -d node_modules ]; then
  say "Installing child app deps (one-time)…"
  npm install || fail "Child npm install failed."
fi

say "Bootstrap complete."
