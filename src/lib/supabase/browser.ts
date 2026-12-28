import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { supabaseConfig } from "./config";

export function browserClient() {
  const config = supabaseConfig();
  if (!config) throw Error("Supabase is not configured");
  return createBrowserClient<Database>(config.url, config.key);
}
