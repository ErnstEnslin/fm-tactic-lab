import { z } from "zod";
import { defaults } from "@/lib/research-url";

export const metrics = {
  points: "PTS",
  xpoints: "xPTS",
  goals_for: "GF",
  goals_against: "GA",
  xg: "xG",
  xga: "xGA",
  gd: "GD",
  xgd: "xGD",
};
export const checkpoints = { final: "End of season", january: "10 January" };
export const statuses = {
  completed: "Completed",
  sacked: "Sacked",
  planned: "Planned",
  partial: "Partial",
  in_progress: "In progress",
  abandoned: "Abandoned",
};
export type Metric = keyof typeof metrics;
export type Stage = keyof typeof checkpoints;
export type Status = keyof typeof statuses;
export const keys = <T extends object>(obj: T) =>
  Object.keys(obj) as Array<Extract<keyof T, string>>;
export const filters = z.object({
  metric: z.enum(keys(metrics)).catch(defaults.metric),
  checkpoint: z.enum(keys(checkpoints)).catch(defaults.checkpoint),
  status: z.enum(keys(statuses)).optional().catch(undefined),
  q: z.string().trim().max(100).catch(defaults.q),
  sort: z.enum(["number", "metric", "status"]).catch(defaults.sort),
  order: z.enum(["asc", "desc"]).catch(defaults.order),
  excluded: z.literal("yes").optional().catch(undefined),
});
export type Filters = z.infer<typeof filters>;
type Observation = Record<Exclude<Metric, "gd" | "xgd">, number | null> & {
  checkpoint_type: string;
  contains_post_dismissal: boolean;
};
type Trial = {
  project_id: string;
  configuration_id: string | null;
  run_number: number;
  status: string;
  checkpoints: Observation[];
};
export function metricValue(
  c: Observation | undefined,
  key: Metric,
): number | null {
  if (!c) return null;
  if (key === "gd")
    return c.goals_for === null || c.goals_against === null
      ? null
      : c.goals_for - c.goals_against;
  if (key === "xgd")
    return c.xg === null || c.xga === null ? null : c.xg - c.xga;
  return c[key];
}
export const lowerBetter = (key: Metric) =>
  key === "goals_against" || key === "xga";
const decimal = new Intl.NumberFormat("en-GB", {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Suppress floating-point noise at decimal ties only at the display boundary.
 * Fourteen significant digits retain the precision of our numeric(12,4) inputs. */
export function format(n: number | null, places: 0 | 2 = 2) {
  if (n === null) return "Not recorded";
  return places === 0
    ? n.toFixed(0)
    : decimal.format(Number(n.toPrecision(14)));
}
export const display = (n: number | null, key: Metric) =>
  format(n, key.startsWith("x") ? 2 : 0);
export function signed(n: number | null) {
  return n === null ? "—" : (n > 0 ? "+" : "") + format(n);
}

/** A dismissal may follow a valid January observation. Club totals after it are descriptive only. */
export function observation(
  run: Trial,
  stage: Stage,
  key: Metric,
  showDismissals = false,
) {
  const c = run.checkpoints.find((c) => c.checkpoint_type === stage);
  const excluded = !!c?.contains_post_dismissal;
  const active = run.status !== "planned" && run.status !== "abandoned";
  const eligible =
    active && !excluded && (stage === "january" || run.status === "completed");
  return {
    excluded,
    value:
      eligible || (active && excluded && showDismissals)
        ? metricValue(c, key)
        : null,
  };
}
export function summarise(runs: Trial[], stage: Stage, key: Metric) {
  const values = runs
    .map((r) => observation(r, stage, key).value)
    .filter((v) => v !== null);
  const n = values.length;
  return {
    n,
    total: runs.length,
    mean: n ? values.reduce((a, b) => a + b, 0) / n : null,
    min: n ? Math.min(...values) : null,
    max: n ? Math.max(...values) : null,
  };
}
export function coverage(s: ReturnType<typeof summarise>, key: Metric) {
  return (
    "n=" +
    s.n +
    " of " +
    s.total +
    (s.n === 1
      ? " · single run"
      : s.n > 1
        ? " · range " + display(s.min, key) + " to " + display(s.max, key)
        : "")
  );
}

export function direction(delta: number | null, key: Metric) {
  if (delta === null) return "Unavailable";
  if (delta === 0) return "No change";
  return delta < 0 === lowerBetter(key) ? "Better" : "Worse";
}

export function overview<T extends Trial>(
  projectId: string,
  runs: T[],
  configs: {
    id: string;
    project_id: string;
    is_baseline: boolean;
    name: string;
  }[],
  stage: Stage,
  key: Metric,
) {
  const scoped = runs.filter((r) => r.project_id === projectId);
  const groups = configs
    .filter((c) => c.project_id === projectId)
    .map((config) => {
      const assigned = scoped.filter((r) => r.configuration_id === config.id);
      return { config, runs: assigned, ...summarise(assigned, stage, key) };
    })
    .sort(
      (a, b) => Number(b.config.is_baseline) - Number(a.config.is_baseline),
    );
  const baseline = groups.find((g) => g.config.is_baseline);
  const reference = baseline?.mean ?? null;
  return {
    baseline,
    groups: groups.map((g) => ({
      ...g,
      delta: g.mean === null || reference === null ? null : g.mean - reference,
    })),
    finalBaseline: summarise(baseline?.runs ?? [], "final", "points"),
    finals: summarise(scoped, "final", "points"),
    finished: scoped.filter((r) => ["completed", "sacked"].includes(r.status))
      .length,
    assigned: groups.filter((g) => g.total).length,
  };
}

export function filterRuns<T extends Trial & { name: string }>(
  runs: T[],
  f: Filters,
) {
  const value = (r: T) => observation(r, f.checkpoint, f.metric).value;
  return runs
    .filter(
      (r) =>
        (!f.status || r.status === f.status) &&
        ("Run " + r.run_number + " " + r.name)
          .toLowerCase()
          .includes(f.q.toLowerCase()),
    )
    .sort((a, b) => {
      let diff = a.run_number - b.run_number;
      if (f.sort === "status") diff = a.status.localeCompare(b.status);
      if (f.sort === "metric") {
        const x = value(a),
          y = value(b);
        if (x === null || y === null)
          return Number(x === null) - Number(y === null) || diff;
        diff = x - y;
      }
      return (f.order === "asc" ? diff : -diff) || a.run_number - b.run_number;
    });
}
