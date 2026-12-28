import Link from "next/link";
import { notFound } from "next/navigation";
import { workspace } from "@/lib/data/admin";
import {
  Heading,
  Context,
  EmptyDesk,
  grid,
  split,
} from "@/components/admin/workspace";
import { Editor, Field } from "@/components/admin/editor";
export const metadata = { title: "Configurations" };
export default async function Page({
  searchParams,
}: PageProps<"/admin/configurations">) {
  const query = await searchParams;
  const desk = await workspace(query);
  if (!desk) return <EmptyDesk />;
  const { project, configs } = desk;
  const c = configs.find((item) => item.id === query.edit);
  if (query.edit !== undefined && !c) notFound();
  const base = "/admin/configurations?project=" + project.slug;
  return (
    <>
      <Heading
        title={c ? "Edit configuration" : "New configuration"}
        saved={!!c && query.saved === "1"}
      />
      <Context project={project} />
      <div className={split}>
        <aside className="space-y-4">
          <h2>Configurations</h2>
          {c && (
            <Link className="inline-block py-3" href={base}>
              New configuration
            </Link>
          )}
          {configs.length ? (
            <ul className="divide-y border-y">
              {configs.map((item) => (
                <li key={item.id}>
                  <Link
                    className="block px-3 py-3 hover:bg-muted focus-visible:bg-muted aria-[current=page]:text-paper"
                    aria-current={item.id === c?.id ? "page" : undefined}
                    href={base + "&edit=" + item.id}
                  >
                    {item.name}
                    {item.is_baseline &&
                      !/baseline/i.test(item.name) &&
                      " · Baseline"}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No configurations yet.</p>
          )}
        </aside>
        <Editor
          key={c?.id ?? project.id}
          target={{
            kind: "configuration",
            projectId: project.id,
            slug: project.slug,
            id: c?.id ?? null,
          }}
          button={c ? "Save configuration" : "Create configuration"}
        >
          <p>
            Only one configuration can be the baseline. Clear the current
            baseline before assigning another. Required fields have an asterisk.
          </p>
          <div className={grid}>
            <Field
              name="name"
              label="Configuration name"
              initial={c?.name}
              required
            />
            <Field
              name="slug"
              label="URL slug"
              initial={c?.slug}
              placeholder="standard-width"
              required
            />
          </div>
          <Field
            name="is_baseline"
            label="Use as the project baseline"
            kind="check"
            initial={c?.is_baseline}
          />
          <Field
            name="changed_instructions"
            kind="long"
            label="Changed instructions"
            initial={c?.changed_instructions}
          />
          <Field name="notes" kind="long" label="Notes" initial={c?.notes} />
        </Editor>
      </div>
    </>
  );
}
