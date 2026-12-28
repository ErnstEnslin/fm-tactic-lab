import { z } from "zod";

const settings = z.object({
  url: z.url({ protocol: /^https?$/ }),
  key: z.string().trim().startsWith("sb_publishable_"),
});

/** Read lazily so an unconfigured checkout can still render the public shell. */
export function supabaseConfig() {
  const result = settings.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return result.success ? result.data : null;
}
