#!/usr/bin/env bash
# Stage and commit all source changes, then push.
# Run this before deploy/02-migrate-data.sh and rebuild.sh.

set -e
cd "$(dirname "$0")/.."

echo "=== Git status ==="
git status --short

echo ""
read -r -p "Commit message (or Enter to abort): " MSG
[ -z "$MSG" ] && echo "Aborted." && exit 1

git add src/ deploy/ content/ cms/src/ AGENTS.md 2>/dev/null || true
git status --short

echo ""
read -r -p "Stage looks right? [y/N] " CONFIRM
[[ "$CONFIRM" =~ ^[Yy]$ ]] || { echo "Aborted."; exit 1; }

git commit -m "$MSG

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"

git push origin phase-a-strapi

echo ""
echo "Done. Now run:"
echo "  bash deploy/02-migrate-data.sh      # sync database"
echo "  ssh root@134.209.27.242 \"bash /var/www/grier-museum/deploy/rebuild.sh\""
