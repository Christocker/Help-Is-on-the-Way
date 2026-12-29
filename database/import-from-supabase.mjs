// One-time copy from the old Supabase project into this laptop's database.
// Only reads from Supabase. Refuses to run if this database has accounts.
//   node --env-file=.env.local database/import-from-supabase.mjs
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const env = process.env;
const OLD = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
const AUTH = env.AUTH_URL ?? "http://127.0.0.1:3101";
const API = env.API_URL ?? "http://127.0.0.1:3102";
const PHOTOS = env.PHOTO_DIR || path.join(homedir(), ".local/share/kandili/photos");

async function call(url, key, { method = "GET", body, headers } = {}) {
  const response = await fetch(url, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...headers },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${url.split("?")[0]}: ${response.status} ${text}`);
  return text ? JSON.parse(text) : null;
}
const old = (route, options) => call(OLD + route, env.SUPABASE_SERVICE_ROLE_KEY, options);
const auth = (route, options) => call(AUTH + route, env.SERVICE_KEY, options);
const api = (route, options) => call(`${API}/${route}`, env.SERVICE_KEY, options);

async function oldRows(table) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const page = await old(`/rest/v1/${table}?select=*&order=id&limit=1000&offset=${from}`);
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

if ((await api("profiles?select=id&limit=1")).length) {
  console.log("This database already has accounts, so nothing was imported.");
  process.exit(1);
}

// Read everything first, so a failure leaves this database empty.
const users = [];
for (let page = 1; ; page++) {
  const batch = (await old(`/auth/v1/admin/users?per_page=200&page=${page}`)).users;
  users.push(...batch);
  if (batch.length < 200) break;
}
const TABLES = ["profiles", "categories", "events", "availability", "appointments", "instructions", "notifications"];
const data = {};
for (const table of TABLES) data[table] = await oldRows(table);

const photos = [];
for (const folder of ["categories", "events"]) {
  const files = await old("/storage/v1/object/list/images", { method: "POST", body: { prefix: folder, limit: 1000 } });
  for (const file of files.filter((f) => f.id)) {
    const response = await fetch(`${OLD}/storage/v1/object/public/images/${folder}/${file.name}`);
    if (!response.ok) throw new Error(`Photo ${folder}/${file.name}: ${response.status}`);
    photos.push({ folder, name: file.name, bytes: Buffer.from(await response.arrayBuffer()) });
  }
}

for (const { folder, name, bytes } of photos) {
  await mkdir(path.join(PHOTOS, folder), { recursive: true });
  await writeFile(path.join(PHOTOS, folder, name), bytes);
}
for (const user of users) {
  // Supabase doesn't hand out passwords, so each person sets a new one with
  // "Forgot Password?". Until then nobody can sign in with this random one.
  const created = await auth("/admin/users", {
    method: "POST",
    body: {
      id: user.id,
      email: user.email,
      email_confirm: Boolean(user.email_confirmed_at),
      password: randomBytes(32).toString("base64url"),
      user_metadata: user.user_metadata,
    },
  });
  if (created.id !== user.id) throw new Error("Sign-in did not keep the account's id.");
}

const prefix = `${OLD}/storage/v1/object/public/images/`;
const known = new Set(photos.map((p) => `${p.folder}/${p.name}`));
for (const table of ["categories", "events"]) {
  for (const row of data[table]) {
    if (!row.image_url?.startsWith(prefix)) continue;
    const name = decodeURIComponent(row.image_url.slice(prefix.length).split("?")[0]);
    row.image_url = known.has(name) ? `/photos/${name}` : null;
  }
}
for (const table of TABLES) {
  if (!data[table].length) continue;
  await api(table, {
    method: "POST",
    body: data[table],
    // Profiles already exist, because creating an account adds one.
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
  });
}

let wrong = 0;
for (const table of TABLES) {
  const count = (await api(`${table}?select=id`)).length;
  if (count !== data[table].length) wrong++;
  console.log(`${table}: ${count} of ${data[table].length}`);
}
console.log(`accounts: ${users.length}, photos: ${photos.length}`);
if (wrong) process.exit(1);
