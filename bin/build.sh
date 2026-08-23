#!/usr/bin/env bash
#
# Build the distributable attic.zip. Excludes everything that must never
# reach wordpress.org: the slide deck, test harnesses, OS junk, dev files.
set -euo pipefail

cd "$(dirname "$0")/.."

VERSION=$(sed -n 's/^ \* Version:[[:space:]]*\([0-9.]*\).*/\1/p' attic.php | head -1)
OUT="dist/attic-${VERSION}.zip"

mkdir -p dist
rm -f "$OUT"

zip -r "$OUT" . \
	-x 'deck/*' \
	-x 'tests/*' \
	-x 'dist/*' \
	-x 'bin/*' \
	-x 'node_modules/*' \
	-x '.git/*' \
	-x '*.DS_Store' \
	-x '.*' \
	-x 'composer.lock' \
	-x 'AGENTS.md' \
	-x 'CLAUDE.md'

echo "Built $OUT"
