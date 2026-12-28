import { requireAdmin } from "@/lib/auth/require-admin";
import { signOut } from "@/app/login/actions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <>
      <form action={signOut} className="mb-4 flex justify-end">
        <button className="min-h-11 rounded-lg bg-muted px-4">Sign out</button>
      </form>
      {children}
    </>
  );
}
