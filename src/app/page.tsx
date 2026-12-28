import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { researchUrl } from "@/lib/research-url";
import {
  Research,
  Controls,
  RunTable,
  Table,
  type Query,
} from "@/components/analytics/research";
import { StatCard } from "@/components/analytics/metrics";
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
      <section aria-label="Project totals" className="scoreboard">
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
          value={finished + "/" + runs.length}
          caption="Completed or sacked"
        />
        <StatCard
          label="Configurations"
          variant="neutral"
          value={assigned}
          caption={"With runs · " + configurations.length + " total"}
        />
      </section>
      <section className="border-b border-paper pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2>Performance by run</h2>
          <Controls slug={project.slug} f={f} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <span>
            <span className="mr-2 inline-block h-3 w-5 bg-series-3" />
            Baseline *
          </span>
          <span>
            <span
              className={
                metric.startsWith("x")
                  ? "mr-2 inline-block h-3 w-5 bg-expected"
                  : "mr-2 inline-block h-3 w-5 bg-actual"
              }
            />
            Other configurations
          </span>
          {rows.some((r) => r.dismissal) && (
            <span>
              † Post-dismissal {f.excluded ? "(display only)" : "(excluded)"}
            </span>
          )}
          <p aria-live="polite" className="text-muted-foreground sm:ml-auto">
            {stage} · {label} ({metric.includes("points") ? "points" : "goals"})
            · {count} of {runs.length} runs
          </p>
        </div>
        {count ? (
          <Performance rows={rows} unit={label} stage={stage} />
        ) : (
          <p>No recorded values match this selection.</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p>
            {checkpoint === "final"
              ? "Only completed runs count towards final comparisons."
              : "January includes observations before or at dismissal."}
          </p>
          <details className="min-w-0 open:w-full">
            <summary className="cursor-pointer py-2 font-semibold underline underline-offset-4">
              View data table
            </summary>
            <RunTable
              title="Performance by run"
              runs={ordered}
              slug={project.slug}
              f={f}
            />
          </details>
        </div>
      </section>
      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <section className="results">
          <h2>Configuration results</h2>
          <p className="my-2 text-muted-foreground">
            {stage} · Mean {label} minus baseline ·{" "}
            {lowerBetter(metric) ? "Lower" : "Higher"} is better.
          </p>
          <Table
            title="Configuration results"
            columns={["Configuration", "Mean " + label, "Delta"]}
          >
            {groups.map((g) => (
              <tr key={g.config.id}>
                <th scope="row" className="configuration">
                  {g.config.name}
                  {g.config.is_baseline ? " *" : ""}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {Array.from(
                      new Set(g.runs.map((r) => statuses[r.status])),
                    ).join(", ") || "No runs"}
                  </span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {coverage(g, metric)}
                  </span>
                </th>
                <td>
                  {g.mean === null ? (
                    <>
                      <span aria-hidden="true">—</span>
                      <span className="sr-only">Not recorded</span>
                    </>
                  ) : (
                    format(g.mean)
                  )}
                </td>
                <td
                  className={
                    !g.delta
                      ? ""
                      : g.delta < 0 === lowerBetter(metric)
                        ? "text-positive"
                        : "text-negative"
                  }
                >
                  {signed(g.delta)}
                </td>
              </tr>
            ))}
          </Table>
        </section>
        <div className="min-w-0 space-y-6 xl:border-l xl:pl-6">
          <section className="space-y-3">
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
              Differences do not establish cause.
            </p>
            <p className="leading-6 text-muted-foreground">
              Missing values are omitted. Match counts are unavailable, so
              totals cannot be compared per match.
            </p>
          </section>
          <section className="results border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2>Recent runs</h2>
              <Link className="inline-flex items-center gap-1" href={url}>
                All experiments <ArrowUpRight size={16} />
              </Link>
            </div>
            <RunTable
              title="Recent runs"
              slug={project.slug}
              runs={runs.slice(0, 5)}
              f={{ ...f, excluded: undefined }}
            />
          </section>
        </div>
      </div>
    </>
  );
}
