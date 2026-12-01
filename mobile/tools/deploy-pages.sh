#!/usr/bin/env bash
# Builds the web app and publishes it to GitHub Pages (the gh-pages branch of this repo).
# Live at https://<owner>.github.io/<repo>/   Run from mobile/:  bash tools/deploy-pages.sh
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE=$(git remote get-url origin)
REPO=$(basename -s .git "$REMOTE")

rm -rf dist
EXPO_BASE_URL="/$REPO" npx expo export --platform web
cp dist/index.html dist/404.html   # deep links (e.g. /menu, /item/full) fall back to the app
touch dist/.nojekyll               # Pages must not hide the _expo folder

# Publish dist as the only content of gh-pages (a fresh commit each time; no history to grow).
cd dist
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -q -m "Deploy web app"
git push -q -f "$REMOTE" gh-pages
rm -rf .git
echo "Published to gh-pages."
