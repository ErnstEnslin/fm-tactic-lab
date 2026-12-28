import Link from "next/link";
import { researchUrl } from "@/lib/research-url";
import {
  Research,
  Controls,
  RunTable,
  Table,
  type Query,
} from "@/components/analytics/research";
import { StatCard } from "@/components/analytics/metrics";
import { Card } from "@/components/ui/card";
import { Performance } from "@/components/analytics/performance";
import {
  overview,
  display,
  format,
  signed,
  metrics,
  checkpoints,
  observation,
  statuses,
  lowerBetter,
  type Filters,
  type Metric,
  type summarise,
} from "@/lib/domain/metrics";
import type { Dataset } from "@/lib/data/projects";

function coverage(s: ReturnType<typeof summarise>, key: Metric) {
  return (
    "n=" +
    s.n +
    " of " +
    s.total +
    (s.n === 1
      ? " · single run"
      : s.n > 1
        ? " · range " + display(s.min, key) + " to " + display(s.max, key)
        : "")
  );
}
export default function Overview({ searchParams }: { searchParams: Query }) {
  return (
    <Research query={searchParams}>
      {(data, f) => <Dashboard data={data} f={f} />}
    </Research>
  );
}
function Dashboard({ data, f }: { data: Dataset; f: Filters }) {
  const { runs, project, configurations } = data;
  const { metric, checkpoint } = f;
  const { baseline, groups, finalBaseline, finals, assigned, finished } =
    overview(project.id, runs, configurations, checkpoint, metric);
  const label = metrics[metric];
  const stage = checkpoints[checkpoint];
  const ordered = runs.toReversed();
  const rows = ordered.map((r) => {
    const { excluded, value } = observation(
      r,
      checkpoint,
      metric,
      !!f.excluded,
    );
    const base = baseline?.config.id === r.configuration_id;
    const name =
      String(r.run_number) + (base ? "*" : "") + (excluded ? "†" : "");
    return {
      label: name,
      value,
      fill: excluded
        ? "var(--color-muted-foreground)"
        : base
          ? "var(--color-series-3)"
          : metric.startsWith("x")
            ? "var(--color-expected)"
            : "var(--color-actual)",
      configuration: r.name,
      detail: "Run " + r.run_number + " · " + statuses[r.status],
      baseline: base,
      dismissal: excluded,
      synthetic: project.provenance === "synthetic",
      result: excluded && !f.excluded ? "Excluded" : display(value, metric),
    };
  });
  const count = rows.filter((r) => r.value !== null).length;
  const url = researchUrl("/experiments", {
    project: project.slug,
    checkpoint,
    metric,
  });
  return (
    <>
      <section
        aria-label="Project totals"
        className="grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Baseline final points"
          value={finalBaseline.mean === null ? "—" : format(finalBaseline.mean)}
          caption={
            finalBaseline.n
              ? coverage(finalBaseline, "points")
              : "Baseline unavailable"
          }
        />
        <StatCard
          label="Best final points"
          value={finals.max}
          caption={finals.n + " eligible of " + runs.length + " runs"}
        />
        <StatCard
          label="Finished runs"
          variant="neutral"
          value={finished}
          caption={"Of " + runs.length + " runs · completed or sacked"}
        />
        <StatCard
          label="Configurations"
          variant="neutral"
          value={assigned}
          caption={"With runs · " + configurations.length + " total"}
        />
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <Card className="min-w-0 space-y-4 lg:col-span-2">
          <h2>Performance by run</h2>
          <Controls slug={project.slug} f={f} />
          <p aria-live="polite" className="text-muted-foreground">
            {stage} · {label} ({metric.includes("points") ? "points" : "goals"})
            · {count} of {runs.length} runs
          </p>
          {count ? (
            <Performance rows={rows} unit={label} stage={stage} />
          ) : (
            <p>No recorded values match this selection.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Run number · <span className="text-series-3">* Baseline</span>{" "}
            {rows.some((r) => r.label.endsWith("†")) && (
              <>
                · † Post-dismissal totals{" "}
                {f.excluded ? "shown for context only" : "excluded"}
              </>
            )}
          </p>
          <details>
            <summary className="cursor-pointer py-3 font-medium text-primary">
              View data table
            </summary>
            <RunTable
              title="Performance by run"
              runs={ordered}
              slug={project.slug}
              f={f}
            />
          </details>
        </Card>
        <Card className="space-y-4">
          <h2>Baseline summary</h2>
          <p>{baseline?.config.name}</p>
          <div className="rounded-lg bg-muted p-4">
            <p className="text-muted-foreground">
              {stage} · Mean {label}
            </p>
            <p className="my-2 text-3xl font-semibold text-series-3">
              {baseline?.n ? format(baseline.mean) : "Baseline unavailable"}
            </p>
            {baseline && <p>{coverage(baseline, metric)}</p>}
          </div>
          <p className="leading-6 text-muted-foreground">
            Final means include completed runs only. January includes
            observations recorded before or at dismissal.
          </p>
          <p className="leading-6 text-muted-foreground">
            Missing values are omitted. Match counts are unavailable, so totals
            cannot be compared per match.
          </p>
        </Card>
      </section>
      <Card>
        <h2>Configuration results</h2>
        <p className="my-2 text-muted-foreground">
          {stage} · Mean {label} minus baseline ·{" "}
          {lowerBetter(metric) ? "Lower" : "Higher"} is better. Differences do
          not establish cause.
        </p>
        <Table
          title="Configuration results"
          columns={[
            "Configuration",
            "Run status",
            "Sample",
            "Mean " + label,
            "Delta",
          ]}
        >
          {groups.map((g) => (
            <tr key={g.config.id}>
              <th scope="row" className="configuration">
                {g.config.name}
                {g.config.is_baseline ? " *" : ""}
              </th>
              <td>
                {Array.from(
                  new Set(g.runs.map((r) => statuses[r.status])),
                ).join(", ") || "No runs"}
              </td>
              <td>{coverage(g, metric)}</td>
              <td>{format(g.mean)}</td>
              <td
                className={
                  !g.delta
                    ? ""
                    : g.delta < 0 === lowerBetter(metric)
                      ? "text-primary"
                      : "text-negative"
                }
              >
                {signed(g.delta)}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>Recent runs</h2>
          <Link href={url}>All experiments →</Link>
        </div>
        <RunTable
          title="Recent runs"
          slug={project.slug}
          runs={runs.slice(0, 5)}
          f={{ ...f, excluded: undefined }}
        />
      </Card>
    </>
  );
}
