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
SLUG=$(sed -n 's/^ \* Text Domain:[[:space:]]*\([a-z0-9-]*\).*/\1/p' attic.php | head -1)

DIST="dist"
rm -rf "$DIST"
mkdir -p "$DIST/trunk" "$DIST/tags/$VERSION" "$DIST/assets"

# --- trunk -----------------------------------------------------------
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
  --exclude='AGENTS.md' \
  --exclude='CLAUDE.md' \
  --exclude='composer.lock' \
  --exclude='.wordpress/' \
  --exclude='Thumbs.db' \
  --exclude='/node_modules/' \
  --exclude='/vendor/' \
  ./ "$DIST/trunk/"

# Hidden files are rejected by the plugin directory; belt and braces.
find "$DIST/trunk" -name '.*' -not -name '.' -not -name '..' -prune -exec rm -rf {} + 2>/dev/null || true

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

# --- verify -----------------------------------------------------------
# Gate the release on the same checker the plugin directory runs, against the
# build output — that is what ships, unlike the working tree which also holds
# dist/, tests/ and bin/.
#
# Two things to get right:
#   --slug  the output lives in "trunk", but i18n checks compare the text
#           domain against the directory name, so the real slug is passed in.
#   grep    `wp plugin check` exits 0 even when it reports errors, so the
#           output has to be inspected rather than the exit code trusted.
if command -v wp >/dev/null 2>&1 && wp plugin is-installed plugin-check --quiet 2>/dev/null; then
  echo ""
  echo "Running plugin-check against $DIST/trunk (slug: $SLUG) …"

  CHECK_OUT=$(wp plugin check "$DIST/trunk" \
    --slug="$SLUG" \
    --format=csv \
    --fields=file,line,type,code,message \
    --ignore-warnings 2>&1) || true

  if printf '%s' "$CHECK_OUT" | grep -q ',ERROR,'; then
    echo "$CHECK_OUT"
    echo "" >&2
    echo "plugin-check reported ERRORs in the build output — fix before releasing." >&2
    exit 1
  fi

  echo "plugin-check: no errors."
else
  echo ""
  echo "Skipping plugin-check (wp-cli or the plugin-check plugin is unavailable)."
fi
