#!/usr/bin/env bash
# Register this Kali machine as a one-job, ephemeral GitHub Actions runner.
# Requires gh authenticated with repository Administration: write permission.
set -Eeuo pipefail
REPO="coden607/nextlaw607"
RUNNER_DIR="${HOME}/.local/share/nextlaw607-actions-runner"
API="repos/${REPO}/actions/runners"
command -v gh >/dev/null || { echo "Install GitHub CLI (gh) first." >&2; exit 1; }
command -v curl >/dev/null || { echo "curl is required." >&2; exit 1; }
command -v jq >/dev/null || { echo "jq is required." >&2; exit 1; }
command -v tar >/dev/null || { echo "tar is required." >&2; exit 1; }
gh auth status -h github.com >/dev/null
mkdir -p "$RUNNER_DIR"
cd "$RUNNER_DIR"

case "$(uname -m)" in
  x86_64|amd64) RID="x64" ;;
  aarch64|arm64) RID="arm64" ;;
  *) echo "Unsupported runner architecture: $(uname -m)" >&2; exit 2 ;;
esac

if [[ ! -x ./config.sh || ! -x ./run.sh ]]; then
  echo "[1/4] Fetch latest official runner release metadata"
  RELEASE="$(curl -fsSL https://api.github.com/repos/actions/runner/releases/latest)"
  PREFIX="actions-runner-linux-${RID}-"
  URL="$(jq -r --arg prefix "$PREFIX" '.assets[] | select((.name | startswith($prefix)) and (.name | endswith(".tar.gz"))) | .browser_download_url' <<<"$RELEASE" | head -n1)"
  DIGEST="$(jq -r --arg prefix "$PREFIX" '.assets[] | select((.name | startswith($prefix)) and (.name | endswith(".tar.gz"))) | .digest // empty' <<<"$RELEASE" | head -n1)"
  [[ -n "$URL" && "$DIGEST" == sha256:* ]] || { echo "Release asset or SHA-256 digest unavailable; refusing unverified runner download." >&2; exit 1; }
  curl -fL "$URL" -o runner.tar.gz
  EXPECTED="${DIGEST#sha256:}"
  ACTUAL="$(sha256sum runner.tar.gz | awk '{print $1}')"
  [[ "$ACTUAL" == "$EXPECTED" ]] || { echo "Runner archive checksum mismatch." >&2; rm -f runner.tar.gz; exit 1; }
  tar -xzf runner.tar.gz
  rm -f runner.tar.gz
fi

echo "[2/4] Request short-lived registration token (never displayed)"
TOKEN="$(gh api "$API/registration-token" --method POST --jq .token)"
[[ -n "$TOKEN" && "$TOKEN" != "null" ]] || { echo "Could not obtain registration token; check repo admin permission." >&2; exit 1; }

NAME="kali-$(hostname | tr -cd '[:alnum:]-' | cut -c1-24)-$$"
echo "[3/4] Configure one-job ephemeral runner: $NAME"
./config.sh --unattended --url "https://github.com/$REPO" --token "$TOKEN" --name "$NAME" --labels "kali-local" --ephemeral --disableupdate
unset TOKEN

cleanup() {
  if [[ -f .runner ]]; then
    REMOVE_TOKEN="$(gh api "$API/remove-token" --method POST --jq .token 2>/dev/null || true)"
    if [[ -n "$REMOVE_TOKEN" && "$REMOVE_TOKEN" != "null" ]]; then
      ./config.sh remove --token "$REMOVE_TOKEN" >/dev/null 2>&1 || true
      unset REMOVE_TOKEN
    fi
  fi
}
trap cleanup EXIT INT TERM HUP

echo "[4/4] Runner registered. Keep this terminal open while a manual workflow is dispatched."
echo "Ctrl-C unregisters the ephemeral runner."

set +e
./run.sh
RC=$?
set -e
echo "Ephemeral runner exited with status $RC."
exit "$RC"
