import { z } from "zod";
import { checkpoints, keys, statuses, type Stage } from "./metrics";

const required = z.string().trim().min(1, "Enter a value.");
const optional = z
  .string()
  .trim()
  .transform((value) => value || null);
const flag = z
  .enum(["on", ""])
  .default("")
  .transform((value) => value === "on");
const slug = required.regex(
  /^[a-z0-9]+(-[a-z0-9]+)*$/,
  "Use lowercase letters, numbers and single hyphens.",
);
export const projectSchema = z.object({
  title: required,
  slug,
  club: required,
  game_version: required,
  league: optional,
  season: optional,
  methodology: optional,
});
export const provenance = z.enum(["historical", "synthetic"]);
export const configurationSchema = z.object({
  name: required,
  slug,
  is_baseline: flag,
  changed_instructions: optional,
  notes: optional,
});

const integer = required
  .regex(/^\d+$/, "Enter a whole number of zero or more.")
  .transform(Number)
  .pipe(z.int().max(2147483647));
const positive = integer.pipe(
  z.number().positive("Enter a number above zero."),
);
const decimal = required
  .regex(
    /^\d{1,8}(\.\d{1,4})?$/,
    "Enter a non-negative number with up to four decimal places.",
  )
  .transform(Number);
// Check blanks before conversion. Number("") would invent a zero.
const reading = (schema: z.ZodType<number>) =>
  z.preprocess(
    (value) => (typeof value === "string" && !value.trim() ? null : value),
    schema.nullable(),
  );
const checkpointSchema = z.object({
  label: optional,
  notes: optional,
  contains_post_dismissal: flag,
  points: reading(integer),
  goals_for: reading(integer),
  goals_against: reading(integer),
  xg: reading(decimal),
  xga: reading(decimal),
  xpoints: reading(decimal),
  matches_played: reading(integer),
  league_position: reading(positive).default(null),
});
type Checkpoint = z.output<typeof checkpointSchema>;
const recorded = (c: Checkpoint) =>
  Object.values(c).some((v) => typeof v === "number");
const used = (c: Checkpoint) =>
  recorded(c) || !!c.label || !!c.notes || c.contains_post_dismissal;

const runSchema = z.object({
  run_number: positive,
  configuration_id: z
    .union([z.literal(""), z.uuid()])
    .transform((v) => v || null),
  status: z.enum(keys(statuses)),
  source_status: optional,
  relegated: z
    .enum(["", "yes", "no"])
    .transform((v) => (v === "" ? null : v === "yes")),
  dismissal_note: optional,
  notes: optional,
  experiment_comparison: optional,
  interpretation: optional,
  source_reference: optional,
  january: checkpointSchema,
  final: checkpointSchema,
});

export type Fields = Record<string, string>;
export function parseRun(fields: Fields, existing: readonly string[]) {
  const read = (stage: Stage) =>
    Object.fromEntries(
      keys(checkpointSchema.shape).map((key) => [
        key,
        fields[stage + "." + key],
      ]),
    );
  return runSchema
    .superRefine((r, ctx) => {
      const issue = (path: string[], message: string) =>
        ctx.addIssue({ code: "custom", path, message });
      if (!r.configuration_id && !["planned", "abandoned"].includes(r.status))
        issue(["configuration_id"], "Choose a configuration for this status.");
      if (r.january.league_position !== null)
        issue(
          ["status"],
          "League position is only available at the end of the season.",
        );
      if (r.status === "completed" && !recorded(r.final))
        issue(
          ["final", "points"],
          "Record at least one end-of-season figure for a completed run.",
        );
      for (const stage of ["january", "final"] as const) {
        const c = r[stage];
        if (!used(c) && !existing.includes(stage)) continue;
        if (r.status === "planned")
          issue(
            ["status"],
            "Planned runs cannot have checkpoints. Clear new observations or select another status.",
          );
        if (c.contains_post_dismissal && r.status !== "sacked")
          issue(
            [stage, "contains_post_dismissal"],
            "Only sacked runs can include post-dismissal totals.",
          );
        if (
          stage === "final" &&
          r.status === "sacked" &&
          !c.contains_post_dismissal
        )
          issue(
            [stage, "contains_post_dismissal"],
            "Mark the final club totals as post-dismissal.",
          );
      }
    })
    .transform(({ january, final, ...run }) => {
      // Existing rows need explicit nulls on clearing. Never create a blank checkpoint.
      const rows = (
        [
          ["january", january],
          ["final", final],
        ] as const
      ).flatMap(([stage, c]) =>
        used(c) || existing.includes(stage)
          ? [
              {
                ...c,
                checkpoint_type: stage,
                label: c.label ?? checkpoints[stage],
              },
            ]
          : [],
      );
      return { run, rows };
    })
    .safeParse({ ...fields, january: read("january"), final: read("final") });
}

export function fieldErrors(error: z.ZodError) {
  const errors: Fields = {};
  for (const issue of error.issues)
    errors[issue.path.join(".")] ??= issue.message;
  return errors;
}
