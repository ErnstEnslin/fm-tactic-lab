import Link from "next/link";
import type { Workspace } from "@/lib/data/admin";
import { ProvenanceBadge } from "@/components/analytics/metrics";
import Image from "next/image";
import { signOut } from "@/app/login/actions";
import { LogOut } from "lucide-react";

export function EmptyDesk() {
  return (
    <>
      <Heading title="No projects yet" />
      <p>
        Start with a private project, then add a configuration and its runs.
      </p>
      <Link href="/admin/projects">Create project</Link>
    </>
  );
}
export function ProjectStatus({
  project: p,
}: {
  project: Workspace["project"];
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <ProvenanceBadge
        source={p.provenance === "historical" ? "historical" : "synthetic"}
      />
      <span className={p.published ? "text-positive" : "text-muted-foreground"}>
        {p.published ? "Published" : "Private"}
      </span>
    </span>
  );
}
export function Context({ project: p }: { project: Workspace["project"] }) {
  return (
    <div className="space-y-3 border-b pb-5">
      <nav
        aria-label="Current project"
        className="flex flex-wrap items-center gap-x-5 gap-y-1"
      >
        <Link className="py-3" href={"/admin?project=" + p.slug}>
          {p.title}
        </Link>
        <Link className="py-3" href={"/admin/projects?edit=" + p.id}>
          Edit project
        </Link>
        <Link className="py-3" href={"/admin/configurations?project=" + p.slug}>
          Configurations
        </Link>
        <ProjectStatus project={p} />
      </nav>
      {p.published && (
        <p className="border-l-4 border-warning bg-muted p-3">
          This project is public. Saved changes, including notes and source
          references, are visible immediately.
        </p>
      )}
    </div>
  );
}
export function Heading({
  title,
  saved,
  project,
}: {
  title: string;
  saved?: boolean;
  project?: Workspace["project"];
}) {
  return (
    <header>
      {project ? (
        <div className="project-banner">
          <Image
            src="/floodlights.png"
            alt=""
            width={2172}
            height={724}
            sizes="(max-width: 639px) 100vw, 50vw"
            loading="eager"
          />
          <h1 className="max-sm:text-[clamp(1.85rem,9vw,2.5rem)]">{title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-semibold">{project.title}</span>
            <ProjectStatus project={project} />
          </div>
        </div>
      ) : (
        <h1 className="mb-5 text-4xl tracking-tight sm:text-5xl">{title}</h1>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 bg-paper px-3 py-1 text-background sm:px-6">
        <nav
          aria-label="Owner"
          className="flex flex-wrap items-center gap-x-4 sm:gap-x-8"
        >
          <Link
            className="py-3 text-background no-underline hover:text-background hover:underline focus-visible:outline-background"
            href={project ? "/admin/projects?edit=" + project.id : "/admin"}
          >
            {project ? "Edit project" : "Owner desk"}
          </Link>
          <Link
            className="py-3 text-background no-underline hover:text-background hover:underline focus-visible:outline-background"
            href={
              project
                ? "/admin/configurations?project=" + project.slug
                : "/admin/projects"
            }
          >
            {project ? "Configurations" : "Projects"}
          </Link>
        </nav>
        <form action={signOut}>
          <button className="flex min-h-11 items-center gap-2 font-semibold hover:underline focus-visible:outline-background">
            <LogOut size={16} className="hidden sm:block" aria-hidden />
            Sign out
          </button>
        </form>
      </div>
      {saved && (
        <p
          className="mt-4 border-l-4 border-positive bg-muted px-4 py-3 text-positive group-has-[[data-dirty]]/desk:hidden"
          role="status"
        >
          Changes saved.
        </p>
      )}
    </header>
  );
}
export const grid = "grid gap-x-6 gap-y-4 sm:grid-cols-2";
export const split =
  "grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12 lg:[&>aside]:border-r lg:[&>aside]:pr-8";
