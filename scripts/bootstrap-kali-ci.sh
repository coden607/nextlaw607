#!/usr/bin/env bash
# One-shot bootstrap: obtain PR #69 branch safely, cancel old cloud runs, run Kali CI.
set -Eeuo pipefail
REPO="coden607/nextlaw607"
BRANCH="feat/discovery-audit"
DEST="${HOME}/Projects/nextlaw607"
ROOT=""

say() { printf '\n[%s] %s\n' "$1" "$2"; }

# Prefer the current directory if it is already the requested repository.
if git rev-parse --show-toplevel >/dev/null 2>&1; then
  CANDIDATE="$(git rev-parse --show-toplevel)"
  REMOTE="$(git -C "$CANDIDATE" remote get-url origin 2>/dev/null || true)"
  if [[ "$REMOTE" == *"coden607/nextlaw607"* ]]; then ROOT="$CANDIDATE"; fi
fi

# Otherwise use a known local checkout without searching or modifying unrelated folders.
if [[ -z "$ROOT" ]]; then
  for candidate in "$HOME/Projects/nextlaw607" "$HOME/Desktop/nextlaw607" "$HOME/nextlaw607" "$HOME/Desktop/Legal/nextlaw607"; do
    if [[ -d "$candidate/.git" ]]; then ROOT="$candidate"; break; fi
  done
fi

if [[ -z "$ROOT" ]]; then
  command -v gh >/dev/null || { echo "GitHub CLI (gh) is required to clone this repository." >&2; exit 1; }
  gh auth status -h github.com >/dev/null
  mkdir -p "$(dirname "$DEST")"
  say "1/5" "Cloning $REPO into $DEST"
  gh repo clone "$REPO" "$DEST"
  ROOT="$DEST"
fi

cd "$ROOT"
REMOTE="$(git remote get-url origin 2>/dev/null || true)"
[[ "$REMOTE" == *"coden607/nextlaw607"* ]] || { echo "Refusing unexpected repository remote: $REMOTE" >&2; exit 1; }

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Working tree is not clean. No files were changed. Commit or stash your work, then rerun." >&2
  git status --short
  exit 1
fi

say "2/5" "Fetching PR branch"
git fetch --prune origin "$BRANCH"

if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git switch "$BRANCH"
  git merge --ff-only "origin/$BRANCH"
else
  git switch --track -c "$BRANCH" "origin/$BRANCH"
fi

say "3/5" "Canceling queued/running Actions for this branch (if gh is authenticated)"
if command -v gh >/dev/null && gh auth status -h github.com >/dev/null 2>&1; then
  bash scripts/stop-queued-actions.sh "$BRANCH"
else
  echo "Skipped cancellation: GitHub CLI is not authenticated."
fi

say "4/5" "Installing locked dependencies and running local checks"
bash scripts/local-ci.sh --install

say "5/5" "Local verification finished"
echo "Repository: $ROOT"
echo "Branch: $BRANCH"
echo "Log: $ROOT/.local-ci/latest.log"
