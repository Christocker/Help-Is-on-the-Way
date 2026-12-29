#!/bin/bash
# Puts a backup back. Replaces everything in the database.
#   bash database/restore.sh ~/Kandili-Backups/2026-12-30
set -euo pipefail
backup=$(realpath "$1")
cd "$(dirname "$0")"
env_file=$(realpath "${ENV_FILE:-../.env.local}")
photos=${PHOTO_DIR:-$HOME/.local/share/kandili/photos}
compose() { docker compose --env-file "$env_file" -f compose.yml "$@"; }

[ -f "$backup/database.dump" ] || { echo "No database.dump in $backup"; exit 1; }
read -r -p "Replace all current accounts and bookings with $backup? Type yes: " answer
[ "$answer" = yes ] || exit 1

compose stop auth api
# Otherwise Postgres grants its defaults to every restored table, on top of the
# stricter rules in the backup. The backup sets the defaults again itself.
compose exec -T db psql -q -v ON_ERROR_STOP=1 -U postgres -c \
  "ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role"
compose exec -T db pg_restore -U postgres --clean --if-exists --single-transaction --exit-on-error -d postgres < "$backup/database.dump"
if [ -f "$backup/photos.tar.gz" ]; then mkdir -p "$photos" && tar -xzf "$backup/photos.tar.gz" -C "$photos"; fi
compose start auth api
echo "Restored $backup"
