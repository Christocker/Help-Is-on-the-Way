import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Client that bypasses row level security. Server only, and only after the
 * caller has checked who is asking. Null when the key isn't configured.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
