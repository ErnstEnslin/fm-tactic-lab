import { PageHeader, Placeholder } from "@/components/layout/page-header";
import { supabaseConfig } from "@/lib/supabase/config";
import { Card } from "@/components/ui/card";
import { signIn, signOut } from "./actions";
import { Submit } from "./submit";
import { isOwner } from "@/lib/auth/require-admin";
import { redirect } from "next/navigation";

export const metadata = { title: "Owner sign in" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  if (!supabaseConfig())
    return (
      <Placeholder
        title="Owner sign in"
        message="Owner sign in is not configured."
      />
    );
  if (await isOwner()) redirect("/admin");
  const { failed, denied } = await searchParams;
  return (
    <>
      <PageHeader title="Owner sign in" />
      <Card className="max-w-md">
        {denied === "1" && (
          <form action={signOut} className="mb-4">
            <p role="alert">
              Access denied. This account cannot manage research.
            </p>
            <button className="min-h-11 text-primary">Sign out</button>
          </form>
        )}
        <form action={signIn} className="grid gap-4">
          {failed === "1" && (
            <p role="alert" className="text-warning">
              Sign in failed. Please try again.
            </p>
          )}
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete="username"
              className="mt-2 block min-h-11 w-full rounded-lg border border-muted-foreground bg-background px-3"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="mt-2 block min-h-11 w-full rounded-lg border border-muted-foreground bg-background px-3"
            />
          </label>
          <Submit />
        </form>
      </Card>
    </>
  );
}
