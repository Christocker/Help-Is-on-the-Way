// Adds the database password and keys to an env file, unless they're there.
import { createHmac, randomBytes } from "node:crypto";
import { appendFileSync, chmodSync, existsSync, readFileSync } from "node:fs";

const file = process.argv[2] ?? ".env.local";
if (existsSync(file) && /^JWT_SECRET=./m.test(readFileSync(file, "utf8"))) process.exit(0);

const secret = randomBytes(32).toString("hex");
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const key = (role) => {
  const now = Math.floor(Date.now() / 1000);
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ role, iss: "kandili", iat: now, exp: now + 20 * 365 * 86400 })}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
};
appendFileSync(
  file,
  `
# The database on this laptop. Created automatically. Never share these, and
# don't change them: the database was set up with this password.
DB_PASSWORD=${randomBytes(24).toString("hex")}
JWT_SECRET=${secret}
ANON_KEY=${key("anon")}
SERVICE_KEY=${key("service_role")}
`
);
chmodSync(file, 0o600);
console.log(`Added database keys to ${file}`);
