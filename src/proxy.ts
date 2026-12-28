import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { supabaseConfig } from "@/lib/supabase/config";

/** Refresh session cookies only. Owner checks live in protected server code and RLS. */
export async function proxy(request: NextRequest) {
  const settings = supabaseConfig();
  let response = NextResponse.next({ request });
  if (settings) {
    const client = createServerClient<Database>(settings.url, settings.key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(changes, headers) {
          for (const { name, value } of changes)
            request.cookies.set(name, value);
          const next = NextResponse.next({ request });
          for (const cookie of response.cookies.getAll())
            next.cookies.set(cookie);
          for (const { name, value, options } of changes)
            next.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(headers))
            next.headers.set(name, value);
          response = next;
        },
      },
    });
    await client.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/login", "/api/owner"] };
