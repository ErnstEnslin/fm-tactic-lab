import { notFound } from "next/navigation";
import { workspace, ownerRun } from "@/lib/data/admin";
import { RunEditor } from "@/components/admin/run-editor";
export const metadata = { title: "Edit run" };
export default async function Page({
  params,
  searchParams,
}: PageProps<"/admin/runs/[id]">) {
  const run = await ownerRun((await params).id);
  const desk = await workspace({ project: run.projects.slug });
  if (!desk || desk.project.id !== run.project_id) notFound();
  return (
    <RunEditor
      desk={desk}
      run={run}
      saved={(await searchParams).saved === "1"}
    />
  );
}
