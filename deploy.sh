#!/usr/bin/env bash
#
# Deploy the frontend (Vite SPA served by nginx from ./dist). Run it on the
# server from this folder:
#
#   ./deploy.sh
#
# Branch: main (override with DEPLOY_BRANCH=develop ./deploy.sh).
# The build goes to dist.new first and replaces dist only when it succeeds,
# so a failed build never takes the live site down. VITE_* values come from
# this folder's .env at build time.

set -Eeuo pipefail

BRANCH="${DEPLOY_BRANCH:-main}"
APP_DIR="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
cd "$APP_DIR"

STEP="starting"
PREVIOUS_COMMIT="$(git rev-parse --short HEAD)"

step() { STEP="$1"; printf '\n\033[1;32m==>\033[0m %s\n' "$1"; }
warn() { printf '\033[1;33m!!\033[0m %s\n' "$1"; }

on_error() {
    printf '\n\033[1;31mDeploy failed during: %s\033[0m\n' "$STEP" >&2
    rm -rf dist.new
    echo "The live site was not changed." >&2
    echo "Code before this deploy was commit $PREVIOUS_COMMIT." >&2
    echo "To roll back: git reset --hard $PREVIOUS_COMMIT && ./deploy.sh" >&2
    exit 1
}
trap on_error ERR

step "Checking the repository"
if ! git diff --quiet || ! git diff --cached --quiet; then
    echo "There are uncommitted changes on the server. Commit or discard them first:" >&2
    git status --short >&2
    exit 1
fi
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [ "$CURRENT_BRANCH" != "$BRANCH" ]; then
    echo "On branch '$CURRENT_BRANCH', expected '$BRANCH'. Run: git checkout $BRANCH" >&2
    exit 1
fi
[ -f .env ] || warn "No .env here: the build will use default VITE_* values."

step "Pulling $BRANCH"
git fetch --quiet origin "$BRANCH"
git log --oneline HEAD..origin/"$BRANCH" || true
git merge --ff-only --quiet origin/"$BRANCH"

step "Installing dependencies"
npm ci --no-audit --no-fund --loglevel=error --legacy-peer-deps

step "Building"
rm -rf dist.new
npx vite build --outDir dist.new --emptyOutDir
node scripts/seo-build.mjs dist.new
[ -f dist.new/index.html ] || { echo "Build finished but dist.new/index.html is missing." >&2; false; }

step "Publishing"
rm -rf dist.old
[ -d dist ] && mv dist dist.old
mv dist.new dist
rm -rf dist.old

printf '\n\033[1;32mDeployed %s (%s → %s)\033[0m\n' "$BRANCH" "$PREVIOUS_COMMIT" "$(git rev-parse --short HEAD)"
