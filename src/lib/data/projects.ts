import { z } from "zod";
import { publicClient } from "@/lib/supabase/server";

const projectColumns =
  "id,slug,title,club,game_version,league,season,provenance,methodology" as const;
const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export async function publishedProjects() {
  const result = await publicClient()
    .from("projects")
    .select(projectColumns)
    .eq("published", true)
    .order("slug");
  if (result.error) throw Error("Could not load projects");
  return result.data;
}

/** An unknown or unpublished slug has no public result. Request failures must propagate. */
export async function publishedDataset(slug: string) {
  if (!slugSchema.safeParse(slug).success) return null;
  const db = publicClient();
  const project = await db
    .from("projects")
    .select(projectColumns)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (project.error) throw Error("Could not load project");
  if (!project.data) return null;
  const id = project.data.id;
  const [configurations, runs] = await Promise.all([
    db
      .from("configurations")
      .select("id,project_id,slug,name,is_baseline,changed_instructions,notes")
      .eq("project_id", id)
      .order("name"),
    db
      .from("runs")
      .select(
        "id,project_id,configuration_id,run_number,status,source_status,relegated,dismissal_note,notes,experiment_comparison,interpretation,source_reference,checkpoints(id,run_id,checkpoint_type,label,contains_post_dismissal,points,goals_for,goals_against,xg,xga,xpoints,league_position,matches_played,notes)",
      )
      .eq("project_id", id)
      .order("run_number", { ascending: false }),
  ]);
  if (configurations.error || runs.error)
    throw Error("Could not load project results");
  return {
    project: project.data,
    configurations: configurations.data,
    runs: runs.data,
  };
}
