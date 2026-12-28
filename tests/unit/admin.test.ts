import { beforeEach, expect, test, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { submit, type Target } from "@/app/admin/actions";
import { ownerProjects, ownerRun, workspace } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/auth/require-admin";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/auth/require-admin", () => ({ requireAdmin: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Error("redirect " + url);
  },
}));

const projectId = "01890f5d-703f-4c2b-81ba-c2f19eda9202";
const id = "be130f44-601f-44ac-bdd8-52ddc879fe2e";
const run: Target = { kind: "run", slug: "research", projectId, id };
const publish: Target = { kind: "publication", id: projectId, publish: true };
const targets: Target[] = [
  { kind: "project", id: null },
  { kind: "configuration", id: null, projectId, slug: "research" },
  run,
  publish,
];
const requests: Request[] = [];

// Exercise Supabase request construction without reaching a network or reading app credentials.
const client = createClient<Database>("http://localhost:1", "unused", {
  auth: { persistSession: false, autoRefreshToken: false },
  global: {
    fetch: async (input, init) => {
      const request = new Request(input, init);
      requests.push(request);
      const path = new URL(request.url).pathname;
      if (path.endsWith("/projects") && request.method === "GET")
        return Response.json([
          {
            id: projectId,
            slug: "brentford-fm27",
            title: "Brentford — Original tactic",
          },
        ]);
      if (path.endsWith("/checkpoints"))
        return Response.json([{ checkpoint_type: "january" }]);
      if (path.endsWith("/rpc/save_run")) return Response.json(id);
      return Response.json({ id: projectId });
    },
  },
});
beforeEach(() => {
  vi.clearAllMocks();
  requests.length = 0;
  vi.mocked(requireAdmin).mockResolvedValue(client);
});
test.each(targets)(
  "direct $kind submission checks access first",
  async (target) => {
    vi.mocked(requireAdmin).mockRejectedValueOnce(Error("denied"));
    await expect(submit(target, {}, new FormData())).rejects.toThrow("denied");
    expect(requests).toHaveLength(0);
    expect(revalidatePath).not.toHaveBeenCalled();
  },
);
test("private reads check membership independently of the layout", async () => {
  for (const read of [ownerProjects, () => workspace({}), () => ownerRun(id)]) {
    vi.mocked(requireAdmin).mockRejectedValueOnce(Error("denied"));
    await expect(read()).rejects.toThrow("denied");
  }
  expect(requests).toHaveLength(0);
});
test("publication needs confirmation and matches the expected previous state", async () => {
  const form = new FormData();
  expect(await submit(publish, {}, form)).toHaveProperty("reviewed");
  expect(requests).toHaveLength(0);
  form.set("reviewed", "on");
  await expect(submit(publish, {}, form)).rejects.toThrow(
    "redirect /admin/projects",
  );
  const url = new URL(requests[0].url);
  expect(url.searchParams.get("published")).toBe("eq.false");
  expect(url.searchParams.get("id")).toBe("eq." + projectId);
  expect(await requests[0].json()).toEqual({ published: true });
});
test("run edit sends one RPC, preserves explicit nulls and uses the bound record IDs", async () => {
  const form = new FormData();
  for (const field of [
    "notes",
    "source_reference",
    "source_status",
    "relegated",
    "dismissal_note",
    "experiment_comparison",
    "interpretation",
  ])
    form.set(field, "");
  for (const stage of ["january", "final"])
    for (const field of [
      "label",
      "points",
      "goals_for",
      "goals_against",
      "xg",
      "xga",
      "xpoints",
      "matches_played",
      "notes",
    ])
      form.set(stage + "." + field, "");
  form.set("status", "completed");
  form.set("configuration_id", projectId);
  form.set("run_number", "1");
  form.set("project_id", "untrusted");
  form.set("final.points", "0");
  await expect(submit(run, {}, form)).rejects.toThrow(
    "redirect /admin/runs/" + id,
  );
  expect(requests.map((r) => r.method)).toEqual(["GET", "POST"]);
  expect(requests[1].url).toContain("/rpc/save_run");
  expect(await requests[1].json()).toMatchObject({
    p_run: { id, project_id: projectId, run_number: 1 },
    p_checkpoints: [
      { checkpoint_type: "january", points: null },
      { checkpoint_type: "final", points: 0 },
    ],
  });
  expect(revalidatePath).toHaveBeenCalledOnce();
});
test("owner reads use the formation label and only explicit title edits rename a project", async () => {
  const [p] = await ownerProjects();
  expect(p.title).toBe("Brentford — Standard 4-2-3-1");
  const target: Target = { kind: "project", id: p.id, initialTitle: p.title };
  const form = new FormData();
  for (const [key, value] of Object.entries({
    slug: p.slug,
    title: p.title,
    club: "Brentford",
    game_version: "FM27",
    league: "",
    season: "Test",
    methodology: "",
    provenance: "historical",
  }))
    form.set(key, value);
  await expect(submit(target, {}, form)).rejects.toThrow(
    "redirect /admin/projects",
  );
  expect(await requests[1].json()).not.toHaveProperty("title");
  form.set("title", "Updated formation");
  await expect(submit(target, {}, form)).rejects.toThrow(
    "redirect /admin/projects",
  );
  expect(await requests[2].json()).toMatchObject({
    title: "Updated formation",
  });
});
