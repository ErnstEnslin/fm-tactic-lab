import { redirect } from "next/navigation";
import { supabaseConfig } from "@/lib/supabase/config";
import { sessionClient } from "@/lib/supabase/server";

/** Call again at each private query or mutation. A layout may survive client navigation. */
export async function requireAdmin() {
  if (!supabaseConfig()) redirect("/login");
  const client = await sessionClient();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) redirect("/login");
  const membership = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (membership.error) throw Error("Could not verify access");
  if (!membership.data) redirect("/login?denied=1");
  return client;
}
