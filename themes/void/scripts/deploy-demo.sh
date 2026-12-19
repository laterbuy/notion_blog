#!/usr/bin/env bash
#
# Builds the demo site of this repository and publishes it on the gh-pages branch, which
# GitHub Pages serves at the `base_url` of config.toml.
#
#   ZOLA   the zola binary (default: zola)

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
readonly ROOT
readonly ZOLA="${ZOLA:-zola}"
readonly BRANCH="gh-pages"

work_dir="$(mktemp -d "${TMPDIR:-/tmp}/void-demo.XXXXXX")"
readonly work_dir
trap 'rm -rf "$work_dir"' EXIT

(cd "$ROOT" && "$ZOLA" build --force --output-dir "$work_dir/site")
if [[ ! -f "$work_dir/site/index.html" ]]; then
    echo "the build has no index.html" >&2
    exit 1
fi
# GitHub Pages must serve the files as they are, without running Jekyll on them
touch "$work_dir/site/.nojekyll"

source_commit="$(git -C "$ROOT" rev-parse --short HEAD)"

# The branch holds the last build only: one commit, replaced each time
git -C "$work_dir/site" init --quiet --initial-branch="$BRANCH"
git -C "$work_dir/site" add --all
git -C "$work_dir/site" \
    -c user.name="$(git -C "$ROOT" config user.name)" \
    -c user.email="$(git -C "$ROOT" config user.email)" \
    commit --quiet --message "demo: $source_commit"
git -C "$work_dir/site" push --quiet --force "$(git -C "$ROOT" remote get-url origin)" "$BRANCH"

echo "published $source_commit on $BRANCH"
