#!/bin/bash
# Starts the database and sign-in, and creates the tables the first time.
# Safe to run again at any time.
set -euo pipefail
cd "$(dirname "$0")"
env_file=$(realpath "${ENV_FILE:-../.env.local}")
node keys.mjs "$env_file"
compose() { docker compose --env-file "$env_file" -f compose.yml "$@"; }
sql() { compose exec -T db psql -qAt -v ON_ERROR_STOP=1 -U postgres "$@"; }

compose up -d
for _ in $(seq 60); do
  [ "$(sql -c "SELECT to_regclass('auth.users') IS NOT NULL" 2>/dev/null)" = t ] && ready=1 && break
  sleep 1
done
[ "${ready:-}" ] || { echo "Sign-in didn't start. See: docker compose -f database/compose.yml logs auth"; exit 1; }

if [ "$(sql -c "SELECT to_regclass('public.profiles') IS NULL")" = t ]; then
  # Wait for sign-in to finish its own setup before adding to it.
  sleep 3
  sql < schema.sql
  echo "Created the tables."
fi

port=$(sed -n 's/^API_PORT=//p' "$env_file")
for _ in $(seq 30); do
  curl -sf -o /dev/null "http://127.0.0.1:${port:-3102}/categories?limit=1" && echo "Database is running." && exit 0
  sleep 1
done
echo "The database API didn't start. See: docker compose -f database/compose.yml logs api"
exit 1
