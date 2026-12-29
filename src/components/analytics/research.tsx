import { LiveFilters } from "./live-filters";
import { defaults, isDefault, researchUrl } from "@/lib/research-url";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  publishedDataset,
  publishedProjects,
  type Dataset,
} from "@/lib/data/projects";
import {
  filters,
  keys,
  metrics,
  checkpoints,
  statuses,
  display,
  observation,
  type Filters,
} from "@/lib/domain/metrics";
import { Placeholder } from "@/components/layout/page-header";
import { ProvenanceBadge, StatusBadge } from "./metrics";
import { Card } from "@/components/ui/card";

export type Query = Promise<Record<string, string | string[] | undefined>>;
export async function Research({
  query,
  experiments = false,
  compare = false,
  children,
}: {
  query: Query;
  experiments?: boolean;
  compare?: boolean;
  children: (data: Dataset, f: Filters) => React.ReactNode;
}) {
  const params = await query;
  const projects = await publishedProjects();
  if (!projects.length)
    return (
      <Placeholder
        title="No published projects"
        message="Research results will appear here once published."
        href="/methodology"
        linkLabel="Research methodology"
      />
    );

  const preferred =
    projects.find((p) => p.slug === defaults.project) ??
    projects.find((p) => p.provenance === "historical") ??
    projects[0];
  const selected =
    params.project === undefined
      ? preferred
      : projects.find((p) => p.slug === params.project);

  // Shortening an unpublished default slug would silently switch datasets.
  if (selected && Object.entries(params).some(isDefault))
    redirect(
      researchUrl(
        compare ? "/compare" : experiments ? "/experiments" : "/",
        params,
      ),
    );

  const data = selected && (await publishedDataset(selected.slug));
  if (!data)
    return (
      <Placeholder
        title="Project unavailable"
        message="This project is unknown or unpublished."
        href={researchUrl("/", { project: preferred.slug })}
        linkLabel="Open published research"
      />
    );
  const { project: p } = data;
  const f = filters.parse(params);
  return (
    <LiveFilters slug={p.slug} filters={f}>
      <header className="project-banner">
        <Image
          src="/floodlights.png"
          alt=""
          width={2172}
          height={724}
          sizes="(max-width: 639px) 100vw, 50vw"
          loading="eager"
        />
        <h1>{compare ? "Compare" : experiments ? "Experiments" : p.club}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {projects.length > 1 ? (
            <label className="min-w-0">
              <span className="sr-only">Project</span>
              <select name="project" defaultValue={p.slug}>
                {projects.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {!compare &&
                    !experiments &&
                    o.club === p.club &&
                    o.title.startsWith(p.club + " — ")
                      ? o.title.slice(p.club.length + 3)
                      : o.title}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>
              {p.title}
              <input type="hidden" name="project" value={p.slug} />
            </p>
          )}
          <span>
            {[p.game_version, p.league, p.season].filter(Boolean).join(" / ")}
          </span>
          <ProvenanceBadge source={p.provenance} />
        </div>
      </header>
      {data.runs.length ? (
        children(data, f)
      ) : (
        <Card>
          No runs recorded yet.{" "}
          <Link href={researchUrl("/methodology", { project: p.slug })}>
            Research methodology
          </Link>
        </Card>
      )}
    </LiveFilters>
  );
}

export function Controls({
  slug,
  f,
  compare = false,
  experiments = false,
}: {
  slug: string;
  f: Filters;
  compare?: boolean;
  experiments?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      {experiments && (
        <>
          <label className="min-w-0 grow">
            Search
            <input
              className="w-full"
              name="q"
              placeholder="Run or configuration"
              maxLength={100}
              defaultValue={f.q}
            />
          </label>
          <label>
            Status
            <select name="status" defaultValue={f.status ?? ""}>
              <option value="">All statuses</option>
              {keys(statuses).map((s) => (
                <option key={s} value={s}>
                  {statuses[s]}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <label>
        <span className={experiments ? undefined : "sr-only"}>Checkpoint</span>
        <select name="checkpoint" defaultValue={f.checkpoint}>
          {keys(checkpoints).map((c) => (
            <option key={c} value={c}>
              {checkpoints[c]}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className={experiments ? undefined : "sr-only"}>Metric</span>
        <select name="metric" defaultValue={f.metric}>
          {keys(metrics).map((m) => (
            <option key={m} value={m}>
              {metrics[m]}
            </option>
          ))}
        </select>
      </label>
      {experiments ? (
        <>
          <label>
            Sort by
            <select name="sort" defaultValue={f.sort}>
              <option value="number">Run number</option>
              <option value="metric">Metric</option>
              <option value="status">Status</option>
            </select>
          </label>
          <label>
            Order
            <select name="order" defaultValue={f.order}>
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </label>
        </>
      ) : (
        !compare && (
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              name="excluded"
              value="yes"
              defaultChecked={!!f.excluded}
            />
            Show post-dismissal totals
          </label>
        )
      )}

      {experiments && (
        <Link
          className="py-3"
          href={researchUrl("/experiments", { project: slug })}
        >
          Clear
        </Link>
      )}
    </div>
  );
}

export function Table({
  title,
  columns,
  children,
}: {
  title: string;
  columns: string[];
  children: React.ReactNode;
}) {
  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={title}
      className="-mx-3 overflow-x-auto"
    >
      <p className="mb-2 text-xs text-muted-foreground lg:hidden">
        Scroll across for all columns →
      </p>
      <table>
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export function RunTable({
  runs,
  slug,
  f,
  title,
}: {
  runs: Dataset["runs"];
  slug: string;
  f: Filters;
  title: string;
}) {
  return (
    <Table
      title={title}
      columns={[
        "Run",
        "Configuration",
        "Status",
        checkpoints[f.checkpoint] + " · " + metrics[f.metric],
      ]}
    >
      {runs.map((r) => {
        const { excluded, value } = observation(
          r,
          f.checkpoint,
          f.metric,
          !!f.excluded,
        );
        return (
          <tr key={r.id}>
            <th scope="row">
              <Link
                href={researchUrl("/experiments/" + r.id, { project: slug })}
              >
                Run {r.run_number}
              </Link>
            </th>
            <td className="configuration">{r.name}</td>
            <td>
              <StatusBadge status={r.status} />
            </td>
            <td>
              {excluded ? (
                <span className="text-warning">
                  {value !== null && display(value, f.metric) + " · "}
                  Post-dismissal{" "}
                  {value === null ? "(excluded)" : "(display only)"}
                </span>
              ) : (
                display(value, f.metric)
              )}
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
