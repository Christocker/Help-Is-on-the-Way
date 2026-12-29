import "server-only";
import { createClient } from "@supabase/supabase-js";
import { database } from "./config";

/**
 * Client that bypasses row level security. Server only, and only after the
 * caller has checked who is asking. Null when the key isn't configured.
 */
export function createServiceClient() {
  if (!database.serviceKey) return null;
  return createClient(database.url, database.serviceKey, { ...database.options, auth: { persistSession: false, autoRefreshToken: false } });
}
