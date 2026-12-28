import Link from "next/link";
import { workspace } from "@/lib/data/admin";
import {
  Heading,
  ProjectStatus,
  EmptyDesk,
  split,
} from "@/components/admin/workspace";
import { statuses, type Status } from "@/lib/domain/metrics";
import { StatusBadge } from "@/components/analytics/metrics";

export const metadata = { title: "Administration" };
export default async function Page({ searchParams }: PageProps<"/admin">) {
  const desk = await workspace(await searchParams);
  if (!desk) return <EmptyDesk />;
  const { project, projects, configs, runs } = desk;
  return (
    <>
      <Heading title="Research desk" project={project} />
      <div className={split}>
        <aside className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>Projects</h2>
            <Link href="/admin/projects">New project</Link>
          </div>
          <ul className="divide-y border-y">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  href={"/admin?project=" + p.slug}
                  aria-current={project.id === p.id ? "page" : undefined}
                  className="block space-y-2 px-4 py-4 no-underline hover:bg-muted aria-[current=page]:border-l-4 aria-[current=page]:border-primary aria-[current=page]:bg-muted"
                >
                  <span className="block text-base">{p.title}</span>
                  <ProjectStatus project={p} />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <section className="min-w-0 space-y-6">
          {project.published && (
            <p className="border-l-4 border-warning bg-muted px-4 py-3">
              This project is public. Saved changes, including notes and source
              references, are visible immediately.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>Configurations · {configs.length}</h2>
            <Link href={"/admin/configurations?project=" + project.slug}>
              Add configuration
            </Link>
          </div>
          {configs.length ? (
            <ul className="divide-y border-y">
              {configs.map((c) => (
                <li key={c.id}>
                  <Link
                    className="block px-3 py-3 hover:bg-muted focus-visible:bg-muted"
                    href={
                      "/admin/configurations?project=" +
                      project.slug +
                      "&edit=" +
                      c.id
                    }
                  >
                    {c.name}
                    {c.is_baseline &&
                      !/baseline/i.test(c.name) &&
                      " · Baseline"}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No configurations yet. Add a baseline before recording results.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>Runs · {runs.length}</h2>
            <Link
              className="bg-primary px-4 py-3 text-background no-underline hover:bg-paper hover:text-background"
              href={"/admin/runs/new?project=" + project.slug}
            >
              New run
            </Link>
          </div>
          {runs.length ? (
            <ul className="divide-y border-y">
              {runs.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-x-4 px-3 py-1 hover:bg-muted focus-within:bg-muted"
                >
                  <Link
                    className="grid min-w-0 flex-1 basis-44 gap-1 py-3 no-underline sm:grid-cols-[6rem_1fr]"
                    href={"/admin/runs/" + r.id + "?project=" + project.slug}
                  >
                    <span className="underline underline-offset-4">
                      Run {r.run_number}
                    </span>
                    <span className="font-normal">
                      {configs.find((c) => c.id === r.configuration_id)?.name ??
                        "Unassigned"}
                    </span>
                  </Link>
                  {Object.hasOwn(statuses, r.status) && (
                    <StatusBadge status={r.status as Status} />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>No runs recorded yet.</p>
          )}
        </section>
      </div>
    </>
  );
}
