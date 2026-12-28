import { z } from "zod";
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .optional();
// Native GET forms submit blank optional selects without JavaScript.
const optionalSlot = slug.or(z.literal(""));
const schema = z.object({ a: slug, b: slug, c: optionalSlot, d: optionalSlot });
export const slots = ["a", "b", "c", "d"] as const;
export function selection(
  configs: { slug: string; is_baseline: boolean }[],
  query: unknown,
) {
  const first = configs.find((c) => c.is_baseline) ?? configs[0];
  const second =
    configs.find((c) => c.slug === "standard-width" && c !== first) ??
    configs.find((c) => c !== first);
  const initial = { a: first?.slug, b: second?.slug, c: "", d: "" };
  const parsed = schema.safeParse(query);
  if (!parsed.success) return null;
  const values = { ...initial, ...parsed.data };
  if (slots.slice(configs.length).some((slot) => values[slot])) return null;
  const selected = slots.map((slot) => values[slot]).filter(Boolean);
  if (
    selected.length < 2 ||
    new Set(selected).size !== selected.length ||
    selected.some((value) => !configs.some((c) => c.slug === value))
  )
    return null;
  return { values, initial };
}
