#!/bin/bash
# Saves every account, booking and photo to one folder per day, and keeps a
# year of them. Runs daily through kandili-backup.timer.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
keep_days=${KEEP_DAYS:-365}
root=${BACKUP_DIR:-$HOME/Kandili-Backups}
env_file=$(realpath "${ENV_FILE:-../.env.local}")
photos=${PHOTO_DIR:-$HOME/.local/share/kandili/photos}
day=$(date +%F)

mkdir -p "$root"
work=$(mktemp -d "$root/.unfinished-XXXXXX")
trap 'rm -rf "$work"' EXIT

docker compose --env-file "$env_file" -f compose.yml exec -T db pg_dump -U postgres -Fc postgres > "$work/database.dump"
# Fails here, before replacing anything, if the file can't be read back.
contents=$(docker compose --env-file "$env_file" -f compose.yml exec -T db pg_restore --list < "$work/database.dump")
if [[ $contents != *"TABLE DATA public appointments"* ]]; then echo "The backup is incomplete, so it was not kept."; exit 1; fi
if [ -d "$photos" ]; then tar -czf "$work/photos.tar.gz" -C "$photos" .; fi

rm -rf "${root:?}/$day"
mv "$work" "$root/$day"
trap - EXIT
find "$root" -mindepth 1 -maxdepth 1 -type d -name '20??-??-??' -mtime +"$keep_days" -exec rm -rf {} +
echo "Saved $root/$day ($(du -sh "$root/$day" | cut -f1))"
