<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


# Project Infrastructure

## Server
- Host: `root@134.209.27.242` (alias: `grier-server`), SSH key `~/.ssh/id_ed25519`
- Project path on server: `/var/www/grier-museum/` (NOT `~/grier-museum/`)
- Static site served from: `/var/www/griermuseum.org/html`

## Git workflow (ALWAYS do this before deploying)

**Critical**: The server runs `git pull` during rebuild. Code changes that are not committed and pushed are NEVER picked up by the server, no matter how many times you rebuild.

```bash
# Option A — interactive helper (stages, commits, pushes)
bash deploy/00-commit.sh

# Option B — manual
git add src/ deploy/ content/ cms/src/
git commit -m "your message"
git push origin phase-a-strapi
```

What NOT to commit: `cms/.tmp/data.db` (database, deployed via `02-migrate-data.sh`), `cms/public/uploads/` (media), `.strapi-updater.json`.

A Stop hook in `.claude/settings.json` shows any uncommitted changes at the end of every Claude session.

## Deploy workflow (run locally)
0. **Commit and push first** — `bash deploy/00-commit.sh` (see Git workflow above)
1. `bash deploy/02-migrate-data.sh` — stops Strapi, rsyncs SQLite + uploads, restarts Strapi
2. `ssh root@134.209.27.242 "bash /var/www/grier-museum/deploy/rebuild.sh"` — git pull, build, rsync to html dir (output goes to `/var/log/pm2/rebuild.log`)
3. Reset Strapi admin password after every deploy:
   `ssh root@134.209.27.242 "cd /var/www/grier-museum/cms && node_modules/.bin/strapi admin:reset-user-password --email <your-email> --password <your-password>"`

## Strapi
- CMS runs in `cms/` subdirectory — Strapi binary is at `cms/node_modules/.bin/strapi` (not project root)
- SQLite database: `cms/.tmp/data.db`
- Uploads: `cms/public/uploads/`
- Port 1337 locally, managed by PM2 (`strapi` process)

## SQLite rules (Strapi 5)
- All `created_at`, `updated_at`, `published_at` in direct inserts must be Unix milliseconds: `int(time.time() * 1000)`. Never use `datetime('now')` — Strapi silently ignores ISO string timestamps and entries disappear from API responses.
- Each document has TWO rows sharing the same `document_id`: one draft (`published_at IS NULL`) and one published (`published_at IS NOT NULL`). Updates and deletes must hit BOTH rows.
- Junction table for file attachments: `files_related_mph` (`file_id`, `related_id`, `related_type`, `field`, `order`)
