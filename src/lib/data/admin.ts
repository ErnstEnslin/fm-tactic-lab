import { projectTitle } from "./projects";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import type { TablesInsert } from "@/types/database";

export type OwnerClient = Awaited<ReturnType<typeof requireAdmin>>;
export type Query = Record<string, string | string[] | undefined>;
const projectFields =
  "id,title,slug,club,game_version,league,season,methodology,provenance,published";
const configFields =
  "id,project_id,name,slug,is_baseline,changed_instructions,notes";

export async function ownerProjects() {
  return listProjects(await requireAdmin());
}
async function listProjects(db: OwnerClient) {
  const { data, error } = await db
    .from("projects")
    .select(projectFields)
    .order("title");
  if (error) throw Error("Cannot load owner projects");
  return data.map((p) => ({ ...p, title: projectTitle(p) }));
}

export async function workspace(query: Query) {
  const db = await requireAdmin();
  const projects = await listProjects(db);
  const project =
    query.project === undefined
      ? projects[0]
      : projects.find((p) => p.slug === query.project);
  if (!project && query.project !== undefined) notFound();
  if (!project) return null;
  const [configs, runs] = await Promise.all([
    db
      .from("configurations")
      .select(configFields)
      .eq("project_id", project.id)
      .order("name"),
    db
      .from("runs")
      .select("id,project_id,configuration_id,run_number,status")
      .eq("project_id", project.id)
      .order("run_number", { ascending: false }),
  ]);
  if (configs.error || runs.error) throw Error("Cannot load owner results");
  return { projects, project, configs: configs.data, runs: runs.data };
}
export type Workspace = NonNullable<Awaited<ReturnType<typeof workspace>>>;

export async function ownerRun(id: string) {
  const db = await requireAdmin();
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await db
    .from("runs")
    .select(
      "id,project_id,run_number,configuration_id,status,source_status,relegated,dismissal_note,notes,experiment_comparison,interpretation,source_reference,projects!inner(slug),checkpoints(checkpoint_type,label,points,goals_for,goals_against,xg,xga,xpoints,matches_played,league_position,notes,contains_post_dismissal)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw Error("Cannot load run");
  if (!data) notFound();
  return data;
}
export type OwnerRun = Awaited<ReturnType<typeof ownerRun>>;

export async function saveProject(
  db: OwnerClient,
  id: string | null,
  values: Omit<
    TablesInsert<"projects">,
    "provenance" | "published" | "id" | "created_at"
  >,
  source: "historical" | "synthetic",
  initialTitle?: string,
) {
  const table = db.from("projects");
  // A display-only formation label must not overwrite the stored title on unrelated edits.
  const { title, ...other } = values;
  const query = id
    ? table.update(title === initialTitle ? other : values).eq("id", id)
    : table.insert({ ...values, provenance: source });
  return query.select("id").single();
}
export async function saveConfiguration(
  db: OwnerClient,
  id: string | null,
  values: TablesInsert<"configurations">,
) {
  const table = db.from("configurations");
  const query = id
    ? table.update(values).eq("id", id).eq("project_id", values.project_id)
    : table.insert(values);
  return query.select("id").single();
}

export async function setPublication(
  db: OwnerClient,
  id: string,
  published: boolean,
) {
  return db
    .from("projects")
    .update({ published })
    .eq("id", id)
    .eq("published", !published)
    .select("id")
    .single();
}

export async function checkpointTypes(db: OwnerClient, id: string) {
  const result = await db
    .from("checkpoints")
    .select("checkpoint_type")
    .eq("run_id", id);
  if (result.error) throw Error("Cannot load checkpoints");
  return result.data.map((c) => c.checkpoint_type);
}
export async function writeRun(
  db: OwnerClient,
  run: TablesInsert<"runs">,
  rows: Omit<TablesInsert<"checkpoints">, "run_id" | "id">[],
) {
  return db.rpc("save_run", { p_run: run, p_checkpoints: rows });
}
