#!/usr/bin/env bash
# Cancel queued/running GitHub Actions on the current branch to stop further compute.
set -Eeuo pipefail
command -v gh >/dev/null || { echo "GitHub CLI (gh) is required." >&2; exit 1; }
gh auth status -h github.com >/dev/null
BRANCH="${1:-$(git branch --show-current)}"
[[ -n "$BRANCH" ]] || { echo "Could not determine branch; pass it explicitly." >&2; exit 2; }
echo "Repository: $(gh repo view --json nameWithOwner --jq .nameWithOwner)"
echo "Branch: $BRANCH"
mapfile -t RUNS < <(gh run list --branch "$BRANCH" --limit 100 --json databaseId,name,status --jq '.[] | select(.status == "queued" or .status == "in_progress") | [.databaseId,.name,.status] | @tsv')
if (( ${#RUNS[@]} == 0 )); then
  echo "No queued or running workflow runs found."
  exit 0
fi
for row in "${RUNS[@]}"; do
  IFS=$'\t' read -r id name status <<<"$row"
  printf 'Canceling %s (%s, %s)\n' "$id" "$name" "$status"
  gh run cancel "$id"
done
echo "Cancellation requests sent. Verify with: gh run list --branch \"$BRANCH\""
