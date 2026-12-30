import "server-only";

const LIMIT = 10;
const WINDOW = 15 * 60 * 1000;

// In memory, which is enough because the site runs as a single process.
const failures = new Map<string, number[]>();

const recent = (email: string) =>
  (failures.get(email.toLowerCase()) ?? []).filter((time) => Date.now() - time < WINDOW);

/** Slows down password guessing against one account. */
export function tooManyAttempts(email: string): boolean {
  return recent(email).length >= LIMIT;
}

/** After a correct password or a reset, earlier mistakes no longer count. */
export function clearFailedAttempts(email: string) {
  failures.delete(email.toLowerCase());
}

export function recordFailedAttempt(email: string) {
  if (failures.size > 5000) failures.clear();
  failures.set(email.toLowerCase(), [...recent(email), Date.now()]);
}
