import { keys, statuses } from "@/lib/domain/metrics";
import { z } from "zod";
import { publicClient } from "@/lib/supabase/server";

// The Data API can encode numerics as strings. Never coerce a blank or null to zero.
const numeric = z
  .union([
    z.number(),
    z.string().trim().min(1).transform(Number).pipe(z.number()),
  ])
  .nullable();
const readings = z.object({
  points: numeric,
  xpoints: numeric,
  goals_for: numeric,
  goals_against: numeric,
  xg: numeric,
  xga: numeric,
});
const projectColumns =
  "id,slug,title,club,game_version,league,season,provenance,methodology" as const;
const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

// Preserve the owner's formation label while the hosted title still uses the old wording.
export function projectTitle(project: { slug: string; title: string }) {
  return project.slug === "brentford-fm27" &&
    project.title === "Brentford — Original tactic"
    ? "Brentford — Standard 4-2-3-1"
    : project.title;
}

export async function publishedProjects() {
  const result = await publicClient()
    .from("projects")
    .select(projectColumns)
    .eq("published", true)
    .order("slug");
  if (result.error) throw Error("Could not load projects");
  return result.data.map((p) => ({ ...p, title: projectTitle(p) }));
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
    project: {
      ...project.data,
      title: projectTitle(project.data),
      provenance: z
        .enum(["historical", "synthetic"])
        .parse(project.data.provenance),
    },
    configurations: configurations.data,
    runs: runs.data.map((r) => ({
      ...r,
      checkpoints: r.checkpoints.map((c) => ({ ...c, ...readings.parse(c) })),
      status: z.enum(keys(statuses)).parse(r.status),
      name:
        configurations.data.find((c) => c.id === r.configuration_id)?.name ??
        "Unassigned",
    })),
  };
}

export type Dataset = NonNullable<Awaited<ReturnType<typeof publishedDataset>>>;

/** Resolve a direct run bookmark without trusting a project supplied in the URL. */
export async function runProject(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const result = await publicClient()
    .from("runs")
    .select("projects!inner(slug)")
    .eq("id", id)
    .eq("projects.published", true)
    .maybeSingle();
  if (result.error) throw Error("Could not load run");
  return result.data?.projects.slug ?? null;
}
