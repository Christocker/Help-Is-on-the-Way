/**
 * The database and sign-in run on this machine (see database/compose.yml) as
 * two programs. supabase-js expects one address for both, so requests to that
 * address are passed to whichever program they're for.
 */
const BASE = "http://kandili.internal";
const AUTH = process.env.AUTH_URL ?? "http://127.0.0.1:3101";
const API = process.env.API_URL ?? "http://127.0.0.1:3102";

const localFetch: typeof fetch = (input, init) => {
  const url = String(input instanceof Request ? input.url : input)
    .replace(`${BASE}/auth/v1`, AUTH)
    .replace(`${BASE}/rest/v1`, API);
  return fetch(input instanceof Request ? new Request(url, input) : url, init);
};

export const database = {
  url: BASE,
  anonKey: process.env.ANON_KEY ?? "",
  serviceKey: process.env.SERVICE_KEY ?? "",
  options: { global: { fetch: localFetch } },
};

export const isDatabaseConfigured = Boolean(database.anonKey && database.serviceKey);
