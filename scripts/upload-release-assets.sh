#!/usr/bin/env bash
# Attaches every zip in a folder to a GitHub release, one at a time, for the
# Release workflow. Zips the release already has are skipped, so a re-run
# picks up where a failed run stopped, and a failed upload waits and tries
# again (GitHub can slow down a run that uploads many files).
#
#   scripts/upload-release-assets.sh <tag> <folder>      (needs gh and GH_TOKEN)
set -euo pipefail
tag=$1
dir=$2
id=$(gh api "repos/$GITHUB_REPOSITORY/releases/tags/$tag" -q .id)
have=$(gh api "repos/$GITHUB_REPOSITORY/releases/$id/assets?per_page=100" --paginate -q '.[].name')
uploaded=0
for file in "$dir"/*.zip; do
  name=$(basename "$file")
  if grep -qxF "$name" <<<"$have"; then continue; fi
  for try in $(seq 1 10); do
    if gh release upload "$tag" "$file" --clobber; then break; fi
    if [ "$try" = 10 ]; then echo "Could not upload $name to $tag" >&2; exit 1; fi
    sleep $((try * 30))
  done
  uploaded=$((uploaded + 1))
done
echo "$tag: $uploaded zips uploaded"
