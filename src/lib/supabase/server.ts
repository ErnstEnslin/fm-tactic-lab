import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { supabaseConfig } from "./config";

/** Never reuse an owner's cookies for a public page. */
export function publicClient() {
  const config = supabaseConfig();
  if (!config) throw Error("Supabase is not configured");
  return createClient<Database>(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export async function sessionClient(writable = false) {
  const config = supabaseConfig();
  if (!config) throw Error("Supabase is not configured");
  const store = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll(changes) {
        // Server components read the refreshed request from proxy. Only actions write cookies.
        if (writable)
          for (const { name, value, options } of changes)
            store.set(name, value, options);
      },
    },
  });
}
