import { expect, test } from "vitest";
import original from "../../data/brentford-historical.json";
import farke from "../../data/brentford-farke.json";
import hzu from "../../data/brentford-hzu.json";
import {
  filters,
  filterRuns,
  overview,
  observation,
  summarise,
  metricValue,
  format,
  lowerBetter,
  direction,
  coverage,
  signed,
} from "@/lib/domain/metrics";

import { selection } from "@/lib/domain/selection";
const projects = [original, farke, hzu];
const runs = projects.flatMap((p) =>
  p.runs.map((r) => ({
    ...r,
    project_id: p.project.slug,
    configuration_id: r.configuration_slug,
    name: r.configuration_slug,
  })),
);
const configs = projects.flatMap((p) =>
  p.configurations.map((c) => ({
    ...c,
    project_id: p.project.slug,
    id: c.slug,
  })),
);
const run = (n: number) => runs.find((r) => r.run_number === n)!;
const summary = overview(
  original.project.slug,
  runs,
  configs,
  "final",
  "points",
);
test("project boundaries, counts, baselines and best eligible totals", () => {
  expect(runs).toHaveLength(26);
  expect(run(27)).toBeUndefined();
  expect(summary.finalBaseline).toEqual({
    mean: 60.25,
    n: 4,
    total: 4,
    min: 56,
    max: 67,
  });
  expect(summary.finals).toMatchObject({ n: 12, max: 67 });
  expect(summary.assigned).toBe(10);
  expect(
    summary.groups.find((g) => g.config.id === "standard-width"),
  ).toMatchObject({ n: 1, delta: -11.25, mean: 49 });
  const second = overview(farke.project.slug, runs, configs, "final", "points");
  expect(second.assigned).toBe(1);
  expect(second.finalBaseline).toMatchObject({ mean: 41.5, n: 2 });
  const third = overview(hzu.project.slug, runs, configs, "final", "points");
  expect(third.assigned).toBe(4);
  expect(third.finished).toBe(9);
  expect(third.finalBaseline.mean).toBeCloseTo(149 / 3);
  expect(third.finals).toMatchObject({ max: 69, n: 8 });
  expect(
    overview(
      original.project.slug,
      [...runs, { ...run(2), project_id: "synthetic" }],
      configs,
      "final",
      "points",
    ),
  ).toEqual(summary);
});
test("missing observations and precision", () => {
  const base = summary.baseline!.runs;
  expect(summarise(base, "january", "points")).toMatchObject({
    mean: 97 / 3,
    n: 3,
    total: 4,
  });
  expect(summarise(base, "final", "xg").mean).toBeCloseTo(
    (52.83 + 53.86 + 53.71) / 3,
  );
  expect(summarise(base, "final", "xg").n).toBe(3);
  for (const key of ["gd", "xg", "xgd"] as const)
    expect(metricValue(run(1).checkpoints[0], key)).toBeNull();
  const diff = observation(run(9), "january", "xgd").value;
  expect(diff).toBeCloseTo(-0.086);
  expect(format(diff)).toBe("-0.09");
  expect(
    [9, 10].map((n) => observation(run(n), "final", "points").value),
  ).toEqual([55, 41]);
});
test("descriptive totals cannot affect eligibility", () => {
  for (const [n, v] of [
    [5, 32],
    [8, 33],
  ]) {
    expect(observation(run(n), "final", "points", true).value).toBe(v);
    expect(summarise([run(n)], "final", "points").mean).toBeNull();
    expect(summarise([run(n)], "january", "points").n).toBe(1);
  }
  expect(observation(run(22), "january", "points").value).toBe(10);
  expect(run(22).status).toBe("sacked");
  expect(run(26)).toMatchObject({ status: "planned", checkpoints: [] });
  expect(summarise([run(22), run(26)], "final", "points")).toMatchObject({
    n: 0,
    min: null,
    max: null,
    mean: null,
  });
});
test("zero, empty, absent baseline and direction", () => {
  const zero = {
    ...run(1),
    checkpoints: [{ ...run(1).checkpoints[0], goals_for: 0, xg: 0, points: 0 }],
  };
  for (const key of ["goals_for", "xg", "points"] as const)
    expect(summarise([zero], "final", key).mean).toBe(0);
  expect(summarise([], "final", "points").mean).toBeNull();
  expect(
    overview(
      original.project.slug,
      runs,
      configs.filter((c) => !c.is_baseline),
      "final",
      "points",
    ).groups.every((g) => g.delta === null),
  ).toBe(true);
  expect(lowerBetter("goals_against") && lowerBetter("xga")).toBe(true);
  expect(signed(-2)).toBe("-2.00");
});
test.each(["asc", "desc"])(
  "stable metric sort %s places missing last",
  (order) => {
    const sorted = filterRuns(
      [run(11), run(5), run(7)],
      filters.parse({ order, sort: "metric" }),
    );
    expect(sorted.map((r) => r.run_number)).toEqual([7, 11, 5]);
  },
);

test.each([
  [[1, 2, 3, 6], "january", "xga", "22.39"],
  [[9, 10], "final", "xpoints", "48.31"],
  [[15, 16], "january", "xpoints", "24.89"],
  [[15, 16], "final", "xg", "46.14"],
  [[15, 16], "final", "xga", "53.04"],
  [[22, 23, 24, 25], "january", "xgd", "3.34"],
] as const)(
  "rounds historical decimal ties for %j %s %s",
  (ids, stage, key, expected) => {
    const { mean } = summarise(ids.map(run), stage, key);
    expect(format(mean)).toBe(expected);
    expect(format(-mean!)).toBe("-" + expected);
  },
);
test("comparison slots are distinct and restricted to the selected project", () => {
  const list = original.configurations;
  expect(selection(list, {})?.values).toMatchObject({
    a: "original-baseline",
    b: "standard-width",
  });
  for (const a of ["standard-width", "hzu-baseline", ["original-baseline"]])
    expect(selection(list, { a })).toBeNull();
  expect(selection(list, { c: "", d: "" })).toEqual(selection(list, {}));
  expect(selection(farke.configurations, {})).toBeNull();
});
test("a synthetic baseline cannot supply a historical reference", () => {
  const mixed = configs.map((c) =>
    c.is_baseline ? { ...c, project_id: "synthetic" } : c,
  );
  const result = overview(
    original.project.slug,
    [...runs, { ...run(4), project_id: "synthetic" }],
    mixed,
    "final",
    "points",
  );
  expect(result.baseline).toBeUndefined();
  expect(
    result.groups.find((g) => g.config.id === "standard-width"),
  ).toMatchObject({ mean: 49, n: 1, delta: null });
});
test("direction interprets the raw sign and coverage describes observed samples", () => {
  expect(direction(-2, "xga")).toBe("Better");
  expect(direction(2, "goals_against")).toBe("Worse");
  expect(direction(-2, "points")).toBe("Worse");
  expect(direction(null, "points")).toBe("Unavailable");
  expect(direction(0, "points")).toBe("No change");
  expect(coverage(summary.finalBaseline, "points")).toBe(
    "n=4 of 4 · range 56 to 67",
  );
  expect(coverage(summarise([run(4)], "final", "points"), "points")).toBe(
    "n=1 of 1 · single run",
  );
});
