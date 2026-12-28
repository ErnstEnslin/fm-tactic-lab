"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { supabaseConfig } from "@/lib/supabase/config";

const credentials = z.object({
  email: z.email(),
  password: z.string().min(1).max(1024),
});

export async function signIn(form: FormData) {
  const parsed = credentials.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success || !supabaseConfig()) redirect("/login?failed=1");
  const client = await sessionClient(true);
  const { error } = await client.auth.signInWithPassword(parsed.data);
  if (error) redirect("/login?failed=1");
  // The protected destination independently verifies identity and membership.
  redirect("/admin");
}

export async function signOut() {
  if (supabaseConfig()) {
    const client = await sessionClient(true);
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) throw Error("Sign out failed");
  }
  redirect("/login");
}
