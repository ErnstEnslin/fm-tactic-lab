import { redirect } from "next/navigation";
import { supabaseConfig } from "@/lib/supabase/config";
import { sessionClient } from "@/lib/supabase/server";

async function ownerSession() {
  if (!supabaseConfig()) return null;
  const client = await sessionClient();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) return null;
  const membership = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (membership.error) throw Error("Could not verify access");
  return { client, owner: !!membership.data };
}

/** Navigation needs only a boolean. Never use the displayed link as authorisation. */
export async function isOwner() {
  return (await ownerSession())?.owner ?? false;
}

/** Call again at each private query or mutation. A layout may survive client navigation. */
export async function requireAdmin() {
  const session = await ownerSession();
  if (!session) redirect("/login");
  if (!session.owner) redirect("/login?denied=1");
  return session.client;
}
