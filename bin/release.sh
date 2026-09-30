#!/usr/bin/env bash
#
# Create a distributable plugin zip in release/.
# Produces:  release/attic-{version}.zip
set -euo pipefail

cd "$(dirname "$0")/.."

VERSION=$(sed -n 's/^ \* Version:[[:space:]]*\([0-9.]*\).*/\1/p' attic.php | head -1)
PLUGIN_SLUG="attic"
ZIP_NAME="${PLUGIN_SLUG}-${VERSION}.zip"
RELEASE_DIR="release"
TMP_DIR=".release-tmp"

rm -rf "$TMP_DIR"
rm -f "$RELEASE_DIR"/*.zip
mkdir -p "$RELEASE_DIR" "$TMP_DIR/$PLUGIN_SLUG"

rsync -a \
  --exclude='deck/' \
  --exclude='docs/' \
  --exclude='tests/' \
  --exclude='bin/' \
  --exclude='release/' \
  --exclude='dist/' \
  --exclude='.git/' \
  --exclude='.DS_Store' \
  --exclude='.gitignore' \
  --exclude='.release-tmp/' \
  --exclude='AGENTS.md' \
  --exclude='CLAUDE.md' \
  --exclude='composer.json' \
  --exclude='composer.lock' \
  --exclude='.wordpress/' \
  ./ "$TMP_DIR/$PLUGIN_SLUG/"

(cd "$TMP_DIR" && zip -rq "../$RELEASE_DIR/$ZIP_NAME" "$PLUGIN_SLUG")
rm -rf "$TMP_DIR"

echo "Created $RELEASE_DIR/$ZIP_NAME ($(du -h "$RELEASE_DIR/$ZIP_NAME" | cut -f1))"
