#!/usr/bin/env bash
# Local-only NextLaw607 verification. Never deploys or applies database migrations.
set -Eeuo pipefail
ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

FORCE_INSTALL=0
DOCKER=0
SKIP_AUDIT=0
for arg in "$@"; do
  case "$arg" in
    --install) FORCE_INSTALL=1 ;;
    --docker) DOCKER=1 ;;
    --skip-audit) SKIP_AUDIT=1 ;;
    -h|--help) printf 'Usage: %s [--install] [--docker] [--skip-audit]\n' "$0"; exit 0 ;;
    *) printf 'Unknown option: %s\n' "$arg" >&2; exit 2 ;;
  esac
done

LOG_DIR="$ROOT/.local-ci"
mkdir -p "$LOG_DIR"
LOG="$LOG_DIR/run-$(date -u +%Y%m%dT%H%M%SZ)-$.log"
: > "$LOG"
TOTAL=11
(( DOCKER )) && TOTAL=12
DONE=0

cleanup() {
  local code=$?
  if (( code != 0 )); then
    printf '\nLocal CI interrupted/failed (exit %s). Log: %s\n' "$code" "$LOG"
  fi
  exit "$code"
}
trap cleanup EXIT
trap 'exit 130' INT TERM HUP

step() {
  local label="$1"; shift
  local next=$((DONE + 1))
  printf '\n[%02d/%02d | %3d%%] %s\n' "$next" "$TOTAL" "$((next * 100 / TOTAL))" "$label"
  set +e
  "$@" 2>&1 | tee -a "$LOG"
  local rc="${PIPESTATUS[0]}"
  set -e
  if (( rc != 0 )); then
    printf '[FAIL] %s (exit %s)\n' "$label" "$rc" | tee -a "$LOG"
    return "$rc"
  fi
  DONE=$next
  printf '[PASS] %s\n' "$label" | tee -a "$LOG"
}

step "Check local toolchain" bash -c '
  command -v node >/dev/null
  command -v npm >/dev/null
  command -v python3 >/dev/null
  bash -n scripts/local-ci.sh scripts/kali-runner.sh scripts/bootstrap-kali-ci.sh scripts/stop-queued-actions.sh
  node_major="$(node -p "Number(process.versions.node.split(String.fromCharCode(46))[0])")"
  test "$node_major" -ge 22
  printf "Node %s | npm %s | Python %s\n" "$(node -v)" "$(npm -v)" "$(python3 --version)"
'

if (( FORCE_INSTALL )) || [[ ! -x node_modules/.bin/eslint ]] || [[ ! -x apps/web/node_modules/.bin/tsc ]] || [[ ! -x .venv/bin/python ]]; then
  step "Install locked dependencies locally" bash -c '
    set -euo pipefail
    npm ci --no-audit --no-fund
    npm --prefix apps/web ci --no-audit --no-fund
    python3 -m venv .venv
    .venv/bin/python -m pip install -e . fastapi uvicorn httpx pytest pip-audit
  '
else
  step "Verify dependency installations" bash -c '
    test -x node_modules/.bin/eslint
    test -x apps/web/node_modules/.bin/tsc
    test -x .venv/bin/python
    .venv/bin/python -m pytest --version
    .venv/bin/pip-audit --version
  '
fi

step "Python, static-web and manifest verification" bash -c 'PATH="$PWD/.venv/bin:$PATH" ./scripts/verify.sh'
step "ESLint" npm run lint
step "TypeScript typecheck" npm run typecheck
step "Node test suite (including discovery audit)" npm test
step "Authentication environment invariant" npm run check:auth

if (( SKIP_AUDIT )); then
  for audit_name in "root npm audit" "Python pip-audit" "static-web npm audit"; do
    DONE=$((DONE + 1))
    printf '\n[%02d/%02d | %3d%%] %s SKIPPED by request\n' "$DONE" "$TOTAL" "$((DONE * 100 / TOTAL))" "$audit_name"
  done
else
  step "Root npm dependency audit (high severity and above)" npm audit --audit-level=high
  step "Python dependency audit" .venv/bin/pip-audit --local
  step "Static-web npm dependency audit" npm --prefix apps/web audit --audit-level=high
fi

# Do not invoke npm run build: it also applies DB migrations when DATABASE_URL exists.
step "Production frontend build (database migrations disabled)" env -u DATABASE_URL node scripts/with-app-env.mjs ./node_modules/.bin/vite build

if (( DOCKER )); then
  step "Docker image build (local only)" docker build --pull -t nextlaw607:local-ci .
fi

printf '\n[PASS] Local CI completed: %d/%d stages.\n' "$TOTAL" "$TOTAL"
printf 'Log: %s\n' "$LOG"
