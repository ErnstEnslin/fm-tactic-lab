import Link from "next/link";
import {
  Research,
  Controls,
  Table,
  type Query,
} from "@/components/analytics/research";
import { Performance } from "@/components/analytics/performance";
import { selection, slots } from "@/lib/domain/selection";
import {
  overview,
  coverage,
  format,
  signed,
  metrics,
  checkpoints,
  direction,
  lowerBetter,
} from "@/lib/domain/metrics";
import { researchUrl } from "@/lib/research-url";

export const metadata = { title: "Compare" };
export default async function Compare({
  searchParams,
}: {
  searchParams: Query;
}) {
  const params = await searchParams;
  return (
    <Research compare query={searchParams}>
      {({ project, configurations, runs }, f) => {
        const { metric, checkpoint } = f;
        const reset = researchUrl("/compare", {
          project: project.slug,
          metric,
          checkpoint,
        });
        const choice = selection(configurations, params);
        // Keep the shared filters when switching away from a recovery view.
        if (!choice)
          return (
            <section className="space-y-3 border-t pt-5">
              <input type="hidden" name="metric" value={metric} />
              <input type="hidden" name="checkpoint" value={checkpoint} />
              {configurations.length < 2 ? (
                <>
                  <h2>Two configurations needed</h2>
                  <p>
                    Choose another project or{" "}
                    <Link
                      href={researchUrl("/experiments", {
                        project: project.slug,
                      })}
                    >
                      explore this project’s runs
                    </Link>
                    .
                  </p>
                </>
              ) : (
                <p>
                  Choose distinct configurations from this project.{" "}
                  <Link href={reset}>Reset comparison</Link>
                </p>
              )}
            </section>
          );
        const { groups, baseline } = overview(
          project.id,
          runs,
          configurations,
          checkpoint,
          metric,
        );
        const rows = slots.flatMap((slot) => {
          const config = configurations.find(
            (c) => c.slug === choice.values[slot],
          );
          const group = groups.find((g) => g.config.id === config?.id);
          return group ? [{ ...group, label: slot.toUpperCase() }] : [];
        });
        const unit = metrics[metric],
          stage = checkpoints[checkpoint];
        const reference = baseline?.mean ?? null;
        return (
          <>
            <section className="space-y-4 border-t border-paper pt-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2>Configurations</h2>
                <Controls compare f={f} slug={project.slug} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {slots.slice(0, configurations.length).map((slot, i) => (
                  <label className="min-w-0" key={slot}>
                    Configuration {slot.toUpperCase()}
                    {i > 1 ? " · optional" : ""}
                    <select
                      name={slot}
                      className="w-full"
                      data-selection={choice.values[slot]}
                      data-initial={choice.initial[slot]}
                      defaultValue={choice.values[slot]}
                    >
                      {i > 1 && <option value="">None</option>}
                      {configurations.map((c) => (
                        <option
                          key={c.id}
                          value={c.slug}
                          disabled={slots.some(
                            (s) => s !== slot && choice.values[s] === c.slug,
                          )}
                        >
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                Select two to four configurations within this project.{" "}
                <Link href={reset}>Reset selection</Link>
              </p>
            </section>
            <section className="space-y-3 border-t pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2>
                  {stage} · Mean {unit}
                </h2>
                <p>{lowerBetter(metric) ? "Lower" : "Higher"} is better.</p>
              </div>
              <p role="status" className="text-paper">
                {baseline && reference !== null ? (
                  <>
                    <span
                      aria-hidden
                      className="mr-2 inline-block w-8 align-middle border-t-2 border-dashed"
                    />
                    Baseline · {baseline.config.name} ·{" "}
                    <strong>
                      {format(reference)} {unit}
                    </strong>{" "}
                    · {coverage(baseline, metric)}
                  </>
                ) : (
                  "Baseline unavailable"
                )}
              </p>
              {rows.some((r) => r.n) ? (
                <Performance
                  reference={reference}
                  stage={stage}
                  unit={unit}
                  rows={rows.map((r) => ({
                    label: r.label,
                    configuration: r.config.name,
                    detail: coverage(r, metric),
                    value: r.mean,
                    result: format(r.mean),
                    baseline: r.config.is_baseline,
                    synthetic: project.provenance === "synthetic",
                    dismissal: false,
                    fill: r.config.is_baseline
                      ? "var(--color-series-3)"
                      : "var(--color-actual)",
                  }))}
                />
              ) : (
                <p>
                  No eligible values for this selection. Try another checkpoint
                  or metric.
                </p>
              )}
              <Table
                title={stage + " · Configuration comparison"}
                columns={[
                  "Configuration",
                  "Mean " + unit,
                  "Delta vs baseline",
                  "Direction",
                ]}
              >
                {rows.map((r) => {
                  const result = direction(r.delta, metric);
                  return (
                    <tr key={r.config.id}>
                      <th className="configuration" scope="row">
                        {r.label} · {r.config.name}
                        {r.config.is_baseline &&
                          !/baseline/i.test(r.config.name) &&
                          " (baseline)"}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {coverage(r, metric)}
                        </span>
                      </th>
                      <td>{r.n ? format(r.mean) : "No eligible values"}</td>
                      <td>{signed(r.delta)}</td>
                      <td
                        className={
                          result === "Better"
                            ? "text-positive"
                            : result === "Worse"
                              ? "text-negative"
                              : ""
                        }
                      >
                        {result}
                      </td>
                    </tr>
                  );
                })}
              </Table>
              <p className="text-sm text-muted-foreground">
                Delta is the mean minus the project baseline. Missing values and
                post-dismissal totals are excluded. Match counts are
                unavailable, so totals cannot be compared per match. Differences
                do not establish cause.{" "}
                <Link
                  href={researchUrl("/methodology", { project: project.slug })}
                >
                  Methodology
                </Link>
              </p>
            </section>
          </>
        );
      }}
    </Research>
  );
}
