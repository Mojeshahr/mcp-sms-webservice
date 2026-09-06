#!/usr/bin/env bash
#
# Refresh the vendored copy of the OpenAPI spec.
#
#   ./tools/update-spec.sh                     read from ../sms-webservice-spec
#   ./tools/update-spec.sh /path/to/spec-repo  read from somewhere else
#
# The server reads nothing from the network at build time, so the code tables
# it ships with must come from a known revision of the spec. That revision is
# recorded in spec/SOURCE and committed along with the copy.
#
# This script only copies. Run tools/generate-codes.mjs afterwards to rebuild
# src/codes.ts, and read the diff before committing: a change in the spec is a
# change in what the server tells the model.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_REPO="${1:-$ROOT/../sms-webservice-spec}"
VERSION="v3"

if [ ! -d "$SOURCE_REPO/specs/$VERSION" ]; then
	echo "update-spec: no specs/$VERSION under $SOURCE_REPO" >&2
	echo "            pass the path to a clone of sms-webservice-spec" >&2
	exit 1
fi

commit="$(git -C "$SOURCE_REPO" rev-parse HEAD)"
committed="$(git -C "$SOURCE_REPO" log -1 --format=%cI)"
remote="$(git -C "$SOURCE_REPO" remote get-url github 2>/dev/null || true)"
remote="${remote:-$(git -C "$SOURCE_REPO" remote get-url origin)}"

# This machine reaches GitHub through a per-account ssh alias, which means
# nothing to anyone reading this file elsewhere. Record the address a reader
# can actually open.
remote="$(printf '%s' "$remote" | sed -E 's#^git@github[^:]*:#https://github.com/#; s#\.git$##')"

# A dirty source means the copy would not match any commit, and SOURCE would
# then name a revision that does not contain what was copied.
if [ -n "$(git -C "$SOURCE_REPO" status --porcelain -- "specs/$VERSION")" ]; then
	echo "update-spec: specs/$VERSION has uncommitted changes in $SOURCE_REPO" >&2
	echo "            commit them there first, or SOURCE will name the wrong revision" >&2
	exit 1
fi

rm -rf "$ROOT/spec/$VERSION"
mkdir -p "$ROOT/spec"
cp -r "$SOURCE_REPO/specs/$VERSION" "$ROOT/spec/$VERSION"

cat > "$ROOT/spec/SOURCE" <<EOF
# Where spec/$VERSION came from. Written by tools/update-spec.sh, do not edit.
repo: $remote
version: $VERSION
commit: $commit
committed: $committed
copied: $(date -Iseconds)
EOF

echo "update-spec: spec/$VERSION updated to ${commit:0:7} ($committed)"
echo "update-spec: now run  node tools/generate-codes.mjs  and read the diff"
