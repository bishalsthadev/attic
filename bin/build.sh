#!/usr/bin/env bash
#
# Build the SVN-ready directory structure under dist/.
# Produces:
#   dist/trunk/   – plugin files ready for svn commit
#   dist/tags/1.0.0/ – same, tagged
#   dist/assets/  – banners / icons for the plugin directory page
set -euo pipefail

cd "$(dirname "$0")/.."

VERSION=$(sed -n 's/^ \* Version:[[:space:]]*\([0-9.]*\).*/\1/p' attic.php | head -1)

DIST="dist"
rm -rf "$DIST"
mkdir -p "$DIST/trunk" "$DIST/tags/$VERSION" "$DIST/assets"

# --- trunk -----------------------------------------------------------
rsync -a \
  --exclude='deck/' \
  --exclude='tests/' \
  --exclude='bin/' \
  --exclude='release/' \
  --exclude='dist/' \
  --exclude='.git/' \
  --exclude='.DS_Store' \
  --exclude='.gitignore' \
  --exclude='AGENTS.md' \
  --exclude='CLAUDE.md' \
  --exclude='composer.lock' \
  --exclude='.wordpress/' \
  ./ "$DIST/trunk/"

# --- tags/$VERSION ---------------------------------------------------
cp -r "$DIST/trunk/"* "$DIST/tags/$VERSION/"

# --- assets (plugin directory page) ----------------------------------
if [ -d .wordpress ]; then
  cp -r .wordpress/* "$DIST/assets/"
fi

echo "Built SVN structure under $DIST/"
echo "  trunk/          – $(find "$DIST/trunk" -type f | wc -l | tr -d ' ') files"
echo "  tags/$VERSION/  – $(find "$DIST/tags/$VERSION" -type f | wc -l | tr -d ' ') files"
echo "  assets/         – $(find "$DIST/assets" -type f | wc -l | tr -d ' ') files"
