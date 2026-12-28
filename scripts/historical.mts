import { z } from "zod";

const text = z.string().nullable();
const integer = z.int().nonnegative().nullable();
const decimal = z
  .number()
  .nonnegative()
  .lt(1e8)
  .refine((n) => Number(n.toFixed(4)) === n)
  .nullable();
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const checkpoint = z.strictObject({
  checkpoint_type: z.enum(["january", "final"]),
  label: z.string().trim().min(1),
  contains_post_dismissal: z.boolean(),
  points: integer,
  goals_for: integer,
  goals_against: integer,
  xg: decimal,
  xga: decimal,
  xpoints: decimal,
  league_position: z.int().positive().nullable(),
  matches_played: integer,
  notes: text,
});
const historical = z.strictObject({
  project: z.strictObject({
    slug: slug,
    title: z.string().min(1),
    club: z.literal("Brentford"),
    game_version: z.literal("FM27"),
    league: text,
    season: z.null(),
    methodology: text,
    provenance: z.literal("historical"),
    published: z.literal(false),
  }),
  configurations: z
    .array(
      z.strictObject({
        slug,
        name: z.string().min(1),
        is_baseline: z.boolean(),
        changed_instructions: text,
        notes: text,
      }),
    )
    .min(1),
  runs: z
    .array(
      z.strictObject({
        run_number: z.int().positive(),
        configuration_slug: slug,
        status: z.enum(["completed", "sacked", "partial", "planned"]),
        source_status: z.string(),
        relegated: z.boolean().nullable(),
        dismissal_note: text,
        notes: text,
        experiment_comparison: text,
        interpretation: text,
        source_reference: z.string(),
        checkpoints: z.array(checkpoint).max(2),
      }),
    )
    .min(1),
});

// Snapshot-specific expectations keep independent baseline groups and repeat runs intact.
const series = [
  {
    slug: "brentford-fm27",
    tab: "Run Tracker",
    groups: {
      "original-baseline": [1, 2, 3, 6],
      "standard-width": [4],
      "shorter-passing": [5],
      "balanced-pass-reception": [7],
      "balanced-defensive-behaviour": [8],
      "standard-width-shorter-passing": [9, 10],
      "controlled-possession": [11],
      "balanced-tackling": [12],
      "standard-pressing": [13],
      "balanced-defensive-transition": [14],
    },
  },
  {
    slug: "brentford-fm27-farke",
    tab: "Farke 4-1-3-1-1 Runs",
    groups: { "farke-baseline": [15, 16] },
  },
  {
    slug: "brentford-fm27-hzu",
    tab: "Hzu 4-2-4 High Press",
    groups: {
      "hzu-baseline": [17, 18, 19],
      "lower-defensive-line": [20, 21],
      "standard-engagement": [22, 23, 24, 25],
      "trigger-press-more-often": [26],
    },
  },
] as const;

const january = [
  null,
  30,
  38,
  26,
  21,
  29,
  21,
  22,
  32,
  22,
  24,
  23,
  28,
  23,
  28,
  24,
  34,
  21,
  26,
  20,
  22,
  10,
  34,
  26,
  23,
  null,
];
const finals = [
  56,
  57,
  67,
  49,
  32,
  61,
  45,
  33,
  55,
  41,
  45,
  42,
  47,
  50,
  43,
  40,
  54,
  49,
  46,
  44,
  49,
  null,
  69,
  49,
  45,
  null,
];

/** Validate all three reviewed extracts together before planning any inserts. */
export function validateHistory(input: unknown) {
  const batch = z.array(historical).length(series.length).parse(input);
  for (const { slug, tab, groups } of series) {
    const data = batch.find((d) => d.project.slug === slug);
    const expected = new Map<number, string>();
    for (const [name, numbers] of Object.entries(groups)) {
      for (const n of numbers) expected.set(n, name);
    }
    if (
      !data ||
      data.runs.length !== expected.size ||
      data.configurations.length !== Object.keys(groups).length ||
      new Set(data.configurations.map((c) => c.slug)).size !==
        data.configurations.length ||
      data.configurations.some(
        (c) =>
          !Object.hasOwn(groups, c.slug) ||
          c.is_baseline !== c.slug.endsWith("-baseline"),
      )
    ) {
      throw Error("Unexpected project or configurations: " + slug);
    }
    const numbers = [...expected.keys()].sort((a, b) => a - b);
    for (const [i, r] of data.runs.entries()) {
      const n = numbers[i];
      const dismissed = [5, 8, 22].includes(n);
      const reference =
        "FM27_Brentford_Tactic_Tracker / " +
        tab +
        " row " +
        (i + 6) +
        (n <= 14 ? "; Experiment Notes row " + (n + 4) : "");
      if (
        r.run_number !== n ||
        r.configuration_slug !== expected.get(n) ||
        r.source_reference !== reference ||
        r.status !==
          (dismissed ? "sacked" : n === 26 ? "planned" : "completed") ||
        r.source_status !==
          ([5, 8].includes(n)
            ? "Sacked · relegated"
            : n === 26
              ? "Planned"
              : "Completed") ||
        r.relegated !== ([5, 8].includes(n) ? true : null) ||
        dismissed !== !!r.dismissal_note ||
        new Set(r.checkpoints.map((c) => c.checkpoint_type)).size !==
          r.checkpoints.length
      )
        throw Error("Unexpected run " + n);
      for (const [type, points] of [
        ["january", january[n - 1]],
        ["final", finals[n - 1]],
      ] as const) {
        const c = r.checkpoints.find((c) => c.checkpoint_type === type);
        if (
          points === null
            ? !!c
            : !c ||
              c.points !== points ||
              c.contains_post_dismissal !== (dismissed && type === "final") ||
              c.matches_played !== null ||
              (type === "january" && c.league_position !== null)
        )
          throw Error("Unexpected checkpoint on run " + n);
      }
    }
  }
  return batch;
}
