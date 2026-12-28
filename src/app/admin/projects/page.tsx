import Link from "next/link";
import { notFound } from "next/navigation";
import { ownerProjects } from "@/lib/data/admin";
import {
  Heading,
  ProjectStatus,
  grid,
  split,
} from "@/components/admin/workspace";
import { Editor, Field } from "@/components/admin/editor";
export const metadata = { title: "Projects" };
export default async function Page({
  searchParams,
}: PageProps<"/admin/projects">) {
  const { edit, saved } = await searchParams;
  const projects = await ownerProjects();
  const p = projects.find((item) => item.id === edit);
  if (edit !== undefined && !p) notFound();
  return (
    <>
      <Heading
        title={p ? "Edit project" : "New project"}
        saved={!!p && saved === "1"}
      />
      <div className={split}>
        <aside className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Projects</h2>
            {p && <Link href="/admin/projects">New project</Link>}
          </div>
          <ul className="divide-y border-y">
            {projects.map((item) => (
              <li
                key={item.id}
                className="px-3 py-3 hover:bg-muted focus-within:bg-muted"
              >
                <Link
                  aria-current={p?.id === item.id ? "page" : undefined}
                  href={"/admin/projects?edit=" + item.id}
                  className="block py-2 aria-[current=page]:text-paper"
                >
                  {item.title}
                </Link>
                <ProjectStatus project={item} />
              </li>
            ))}
          </ul>
          {!projects.length && <p>Your first project starts private.</p>}
        </aside>
        <section className="min-w-0 space-y-6">
          {p && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ProjectStatus project={p} />
              <Link href={"/admin?project=" + p.slug}>
                Manage configurations and runs
              </Link>
            </div>
          )}
          <p>
            {p?.published
              ? "Published changes are immediately public."
              : "New projects stay private until you publish them."}{" "}
            Use a new project for a different test context. Required fields have
            an asterisk.
          </p>
          <Editor
            key={p?.id ?? "new"}
            target={{
              kind: "project",
              id: p?.id ?? null,
              initialTitle: p?.title,
            }}
            button={p ? "Save project" : "Create project"}
          >
            <div className={grid}>
              <Field
                name="title"
                label="Project title"
                initial={p?.title}
                required
              />
              <Field
                name="slug"
                label="URL slug"
                initial={p?.slug}
                placeholder="brentford-press"
                required
              />
              <Field name="club" label="Club" initial={p?.club} required />
              <Field
                name="game_version"
                label="Game version"
                initial={p?.game_version}
                required
              />
              <Field name="league" label="League" initial={p?.league} />
              <Field name="season" label="Season" initial={p?.season} />
            </div>
            {p ? (
              <input type="hidden" name="provenance" value={p.provenance} />
            ) : (
              <Field
                name="provenance"
                label="Data source · fixed after creation"
                required
                options={{
                  "": "Choose a source",
                  historical: "Historical",
                  synthetic: "Synthetic demo",
                }}
              />
            )}
            <Field
              name="methodology"
              kind="long"
              label="Methodology"
              initial={p?.methodology}
            />
          </Editor>
          {p && (
            <section className="space-y-3 border-t border-paper pt-5 peer-data-dirty:hidden">
              <h2>Publication</h2>
              <p>
                This affects the entire saved project. Save any edits first.
                Review all notes and source references for private information.
              </p>
              <Editor
                key={p.id + String(p.published)}
                target={{
                  kind: "publication",
                  id: p.id,
                  publish: !p.published,
                }}
                button={p.published ? "Unpublish project" : "Publish project"}
              >
                <Field
                  kind="check"
                  name="reviewed"
                  label={
                    p.published
                      ? "Hide this project and all its results from visitors."
                      : "I have reviewed every record and want to make this project public."
                  }
                  required
                />
              </Editor>
            </section>
          )}
        </section>
      </div>
    </>
  );
}
