import { isOwner } from "@/lib/auth/require-admin";

// Keep the public shell static and never share an owner's navigation state.
export async function GET() {
  return Response.json(
    { owner: await isOwner() },
    {
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
