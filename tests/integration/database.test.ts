import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import farke from "../../data/brentford-farke.json";
import hzu from "../../data/brentford-hzu.json";
import fixture from "../../data/brentford-historical.json";
import { localDatabase } from "../../scripts/local-db.mts";
import { validateHistory } from "../../scripts/historical.mts";

let db: Awaited<ReturnType<typeof localDatabase>>;
const owner = randomUUID(),
  other = randomUUID(),
  project = randomUUID(),
  config = randomUUID();
const run = {
  project_id: project,
  configuration_id: config,
  run_number: 1,
  status: "completed",
};
const jan = { checkpoint_type: "january", label: "10 January", points: 0 };
const final = { checkpoint_type: "final", label: "Final", points: 56 };
const save = async (r: object, cs: object[]) =>
  (
    await db.query<{ id: string }>(
      "select public.save_run($1::jsonb,$2::jsonb) as id",
      [JSON.stringify(r), JSON.stringify(cs)],
    )
  ).rows[0].id;

async function asUser(id: string | null) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    id ?? "",
  ]);
  await db.exec(id ? "set role authenticated" : "set role anon");
}

beforeAll(async () => {
  db = await localDatabase();
  await db.query("insert into auth.users values ($1),($2)", [owner, other]);
  await db.query("insert into public.admin_users values ($1)", [owner]);
  await asUser(owner);
  for (const published of [false, true]) {
    const p = published ? randomUUID() : project;
    const c = published ? randomUUID() : config;
    await db.query(
      "insert into projects(id,slug,title,club,game_version,provenance,published) values ($1,$2,'Test','Test','Test','synthetic',$3)",
      [p, published ? "visible" : "hidden", published],
    );
    await db.query(
      "insert into configurations(id,project_id,slug,name,is_baseline) values ($1,$2,'base','Base',true)",
      [c, p],
    );
    await save({ ...run, project_id: p, configuration_id: c }, [final]);
  }
}, 30000);
afterAll(async () => {
  await db?.close();
});

test.each([null, other])("restricts reads and writes for %s", async (id) => {
  await asUser(id);
  for (const table of ["projects", "configurations", "runs", "checkpoints"]) {
    const rows = (await db.query("select id from " + table)).rows;
    expect(rows).toHaveLength(1);
    await expect(
      db.exec("insert into " + table + " default values"),
    ).rejects.toMatchObject({ code: "42501" });
    if (id)
      expect(
        (await db.query("update " + table + " set id=id returning id")).rows,
      ).toHaveLength(0);
    else
      await expect(
        db.exec("update " + table + " set id=id"),
      ).rejects.toMatchObject({ code: "42501" });
    await expect(db.exec("delete from " + table)).rejects.toMatchObject({
      code: "42501",
    });
  }
  const visible = await db.query(`select p.published from projects p
   join configurations c on c.project_id=p.id join runs r on r.configuration_id=c.id
   join checkpoints cp on cp.run_id=r.id`);
  expect(visible.rows).toEqual([{ published: true }]);
  if (id)
    expect((await db.query("select user_id from admin_users")).rows).toEqual(
      [],
    );
  expect(
    (await db.query("select id from projects where id=$1", [project])).rows,
  ).toHaveLength(0);
  await expect(
    db.query("insert into admin_users values ($1)", [other]),
  ).rejects.toMatchObject({ code: "42501" });
  await expect(save({ ...run, run_number: 5 }, [final])).rejects.toMatchObject({
    code: "42501",
  });
});

test("owner saves both checkpoints and a bad second edit rolls back the first and the run", async () => {
  await asUser(owner);
  expect((await db.query("select id from projects")).rows).toHaveLength(2);
  const id = await save({ ...run, run_number: 2 }, [jan, final]);
  const edit = { ...run, id, run_number: 2, notes: "before" };
  await save(edit, []);
  await expect(
    save({ ...edit, notes: "after" }, [
      { ...jan, points: 12 },
      { ...final, points: -1 },
    ]),
  ).rejects.toThrow();
  expect(
    (await db.query("select notes from runs where id=$1", [id])).rows,
  ).toEqual([{ notes: "before" }]);
  expect(
    (
      await db.query(
        "select points from checkpoints where run_id=$1 order by points",
        [id],
      )
    ).rows,
  ).toEqual([{ points: 0 }, { points: 56 }]);
  await expect(save({ ...edit, status: "planned" }, [])).rejects.toThrow();
  await expect(save({ ...edit, status: "sacked" }, [])).rejects.toThrow();
  await save({ ...edit, status: "sacked" }, [
    { ...final, contains_post_dismissal: true },
  ]);
  await expect(db.exec("delete from projects")).rejects.toMatchObject({
    code: "42501",
  });
});

test("unpublishing immediately hides every child from other sessions", async () => {
  await asUser(owner);
  await db.query("update projects set published=false where slug='visible'");
  try {
    for (const user of [null, other]) {
      await asUser(user);
      for (const table of [
        "projects",
        "configurations",
        "runs",
        "checkpoints",
      ]) {
        expect((await db.query("select id from " + table)).rows).toHaveLength(
          0,
        );
      }
    }
  } finally {
    await asUser(owner);
    await db.query("update projects set published=true where slug='visible'");
  }
});

test("rejects duplicate baselines and cross-project assignments", async () => {
  await asUser(owner);
  await expect(
    db.query(
      "insert into configurations(project_id,slug,name,is_baseline) values ($1,'extra','Extra',true)",
      [project],
    ),
  ).rejects.toMatchObject({ code: "23505" });
  const foreign = (
    await db.query<{ id: string }>(
      "select id from configurations where project_id<>$1",
      [project],
    )
  ).rows[0].id;
  await expect(
    save({ ...run, run_number: 3, configuration_id: foreign }, [final]),
  ).rejects.toThrow();
  await expect(save(run, [final])).rejects.toThrow();
});

test("rejects unknown keys, malformed metrics and inconsistent checkpoint history", async () => {
  await asUser(owner);
  const next = { ...run, run_number: 4 };
  for (const cs of [
    [],
    [jan],
    [final, final],
    [{ ...final, points: "56" }],
    [{ ...final, points: null }],
    [{ ...final, xga: 1.12345 }],
    [{ ...final, extra: true }],
  ]) {
    await expect(save(next, cs)).rejects.toThrow();
  }
  await expect(save({ ...next, extra: true }, [final])).rejects.toThrow();
  await expect(save({ ...next, id: randomUUID() }, [final])).rejects.toThrow();
  expect(
    (await db.query("select id from runs where run_number=4")).rows,
  ).toHaveLength(0);
});

const batch = [fixture, farke, hzu];

test("preserves source precision, missing observations and dismissal timing", () => {
  const [original, , press] = validateHistory(batch);
  expect(original.runs[8].checkpoints[0].xga).toBe(26.026);
  expect(original.runs[0].checkpoints[0].xg).toBeNull();
  expect(original.runs[7].checkpoints[1].league_position).toBe(18);
  expect(press.runs[5]).toMatchObject({
    run_number: 22,
    status: "sacked",
    source_status: "Completed",
    checkpoints: [
      {
        checkpoint_type: "january",
        points: 10,
        contains_post_dismissal: false,
        league_position: null,
      },
    ],
  });
  expect(
    press.runs.slice(6, 8).map((r) => r.checkpoints[1].league_position),
  ).toEqual([2, 14]);
  expect(press.runs[9].checkpoints).toEqual([]);
});

test("isolates the three baseline samples and excludes the automation trial", () => {
  const projects = validateHistory(batch);
  expect(
    projects.map((p) => p.runs.filter((r) => r.status === "completed").length),
  ).toEqual([12, 2, 8]);
  expect(projects.flatMap((p) => p.runs.map((r) => r.run_number))).toEqual(
    Array.from({ length: 26 }, (_, i) => i + 1),
  );
  expect(
    projects.map((p) =>
      p.runs
        .filter(
          (r) =>
            r.configuration_slug ===
            p.configurations.find((c) => c.is_baseline)?.slug,
        )
        .map(
          (r) =>
            r.checkpoints.find((c) => c.checkpoint_type === "final")?.points,
        ),
    ),
  ).toEqual([
    [56, 57, 67, 61],
    [43, 40],
    [54, 49, 46],
  ]);
});

test("rejects publication, duplicate series, mixed references or extra runs", () => {
  const changed = structuredClone(batch);
  changed[0].project.published = true;
  expect(() => validateHistory(changed)).toThrow();
  expect(() => validateHistory([fixture, farke, farke])).toThrow();
  const mixed = structuredClone(hzu);
  mixed.runs[0].configuration_slug = "original-baseline";
  expect(() => validateHistory([fixture, farke, mixed])).toThrow();
  expect(() =>
    validateHistory([
      fixture,
      farke,
      { ...hzu, runs: [...hzu.runs, { ...hzu.runs[0], run_number: 27 }] },
    ]),
  ).toThrow();
});
