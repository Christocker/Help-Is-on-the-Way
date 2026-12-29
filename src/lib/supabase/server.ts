import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { database } from "./config";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    database.url,
    database.anonKey,
    {
      ...database.options,
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Pages can't write cookies. The proxy refreshes them instead.
          }
        },
      },
    }
  );
}
