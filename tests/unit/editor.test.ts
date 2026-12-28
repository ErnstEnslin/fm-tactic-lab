import { test, expect } from "vitest";
import {
  parseRun,
  projectSchema,
  configurationSchema,
  fieldErrors,
  type Fields,
} from "@/lib/domain/editor";

const blank: Fields = {
  run_number: "1",
  status: "planned",
  configuration_id: "",
  relegated: "",
  notes: "  ",
  source_status: "",
  source_reference: "",
  dismissal_note: "",
  experiment_comparison: "",
  interpretation: "",
  "final.league_position": "",
};
for (const stage of ["january", "final"]) {
  for (const key of [
    "label",
    "notes",
    "points",
    "goals_for",
    "goals_against",
    "xg",
    "xga",
    "xpoints",
    "matches_played",
  ])
    blank[stage + "." + key] = "";
}
const config = "70d2505a-6105-463a-bc96-947dfa1a8be6";
const complete = {
  ...blank,
  status: "completed",
  configuration_id: config,
  "final.points": "0",
};
test("blank planned runs have no checkpoints or invented values", () => {
  expect(parseRun(blank, []).data).toMatchObject({
    run: {
      configuration_id: null,
      notes: null,
      relegated: null,
      run_number: 1,
    },
    rows: [],
  });
  expect(parseRun(blank, ["january"]).success).toBe(false);
  expect(parseRun({ ...blank, "january.points": "0" }, []).success).toBe(false);
});
test("preserve zero, precision and unknowns, strip caller-controlled identities", () => {
  const result = parseRun(
    {
      ...complete,
      id: "bad",
      project_id: "bad",
      "final.run_id": "bad",
      "final.xg": "52.1234",
      "final.matches_played": "  ",
      relegated: "no",
    },
    [],
  ).data!;
  expect(result.run).not.toHaveProperty("id");
  expect(result.run).not.toHaveProperty("project_id");
  expect(result.run.relegated).toBe(false);
  expect(result.rows).toHaveLength(1);
  expect(result.rows[0]).not.toHaveProperty("run_id");
  expect(result.rows[0]).toMatchObject({
    label: "End of season",
    points: 0,
    xg: 52.1234,
    matches_played: null,
    contains_post_dismissal: false,
  });
  expect(parseRun(complete, ["january"]).data?.rows[0]).toMatchObject({
    checkpoint_type: "january",
    points: null,
  });
});
test.each([
  ["run_number", "0"],
  ["run_number", "2147483648"],
  ["configuration_id", "bad"],
  ["configuration_id", ""],
  ["status", "missing"],
  ["final.points", ""],
  ["final.points", "1.2"],
  ["final.league_position", "0"],
  ["final.goals_for", "-1"],
  ["final.goals_against", "2.5"],
  ["final.xg", "1.23456"],
  ["final.xga", "NaN"],
  ["final.xpoints", "Infinity"],
  ["final.matches_played", "1e2"],
  ["final.contains_post_dismissal", "on"],
])("invalid %s = %s reports its field", (key, value) => {
  const result = parseRun({ ...complete, [key]: value }, []);
  expect(result.success).toBe(false);
  expect(fieldErrors(result.error!)[key]).toBeTruthy();
});
test("dismissal can follow January but any sacked final needs a flag", () => {
  const r = {
    ...complete,
    status: "sacked",
    "january.points": "10",
    "final.points": "",
  };
  expect(parseRun(r, []).data?.rows).toHaveLength(1);
  expect(parseRun({ ...r, "final.points": "40" }, []).success).toBe(false);
  expect(
    parseRun(
      { ...r, "final.points": "40", "final.contains_post_dismissal": "on" },
      [],
    ).data?.rows[1].contains_post_dismissal,
  ).toBe(true);
});
test("project and configuration inputs cannot change publication, provenance or ownership", () => {
  const p = {
    slug: "team",
    title: " Team ",
    club: "FC",
    game_version: "FM",
    season: "",
    league: "",
    methodology: "",
    published: true,
    provenance: "synthetic",
  };
  expect(projectSchema.parse(p)).toEqual({
    slug: "team",
    title: "Team",
    club: "FC",
    game_version: "FM",
    season: null,
    league: null,
    methodology: null,
  });
  expect(projectSchema.safeParse({ ...p, slug: "Bad slug" }).success).toBe(
    false,
  );
  expect(
    configurationSchema.parse({
      project_id: "bad",
      slug: "test",
      name: "Test",
      notes: "",
      changed_instructions: "",
    }),
  ).toEqual({
    name: "Test",
    slug: "test",
    notes: null,
    changed_instructions: null,
    is_baseline: false,
  });
});
