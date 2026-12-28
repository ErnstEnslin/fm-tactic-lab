import { notFound, redirect } from "next/navigation";
import { defaults, researchUrl } from "@/lib/research-url";
import Link from "next/link";
import { runProject, publishedDataset } from "@/lib/data/projects";
import {
  keys,
  metrics,
  metricValue,
  display,
  checkpoints,
} from "@/lib/domain/metrics";
import { Card } from "@/components/ui/card";
import { StatusBadge, ProvenanceBadge } from "@/components/analytics/metrics";
import type { Query } from "@/components/analytics/research";
export const metadata = { title: "Run details" };
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ runId: string }>;
  searchParams: Query;
}) {
  const id = (await params).runId.toLowerCase();
  const slug = await runProject(id);
  if (!slug) notFound();
  if (
    (await searchParams).project !==
    (slug === defaults.project ? undefined : slug)
  )
    redirect(researchUrl("/experiments/" + id, { project: slug }));
  const data = await publishedDataset(slug);
  const run = data?.runs.find((r) => r.id === id);
  if (!data || !run) notFound();
  const config = data.configurations.find((c) => c.id === run.configuration_id);
  const notes = {
    "Changed instructions": config?.changed_instructions,
    "Configuration notes": config?.notes,
    Comparison: run.experiment_comparison,
    "Run notes": run.notes,
    Interpretation: run.interpretation,
    "Source reference": run.source_reference,
  };
  return (
    <div className="research space-y-5">
      <Link href={researchUrl("/experiments", { project: slug })}>
        ← Experiments
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <ProvenanceBadge source={data.project.provenance} />
        {data.project.title}
      </div>
      <h1 className="text-3xl text-paper sm:text-5xl">
        Run {run.run_number} · {run.name}
      </h1>
      <div className="flex flex-wrap items-center gap-3">
        Source status · {run.source_status ?? "Not recorded"}{" "}
        <span>Normalised status</span>
        <StatusBadge status={run.status} />
      </div>
      {run.dismissal_note && (
        <p className="text-warning">{run.dismissal_note}</p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {(["january", "final"] as const).map((stage) => {
          const c = run.checkpoints.find((o) => o.checkpoint_type === stage);
          return (
            <Card
              key={stage}
              className="rounded-none border-x-0 border-t-paper"
            >
              <h2>{checkpoints[stage]}</h2>
              {!c ? (
                <p className="mt-3 text-muted-foreground">Not recorded</p>
              ) : (
                <>
                  {c.contains_post_dismissal && (
                    <p className="my-3 text-warning">
                      Post-dismissal club totals · excluded from tactic
                      comparisons.
                    </p>
                  )}
                  <dl className="mt-3 divide-y">
                    {keys(metrics).map((m) => (
                      <div className="flex justify-between py-2" key={m}>
                        <dt
                          className={
                            m.startsWith("x")
                              ? "text-expected"
                              : "text-foreground"
                          }
                        >
                          {metrics[m]}
                        </dt>
                        <dd>{display(metricValue(c, m), m)}</dd>
                      </div>
                    ))}
                    {stage === "final" && (
                      <div className="flex justify-between py-2">
                        <dt>League position</dt>
                        <dd>{c.league_position ?? "Not recorded"}</dd>
                      </div>
                    )}
                  </dl>
                  {c.notes && <p>{c.notes}</p>}
                </>
              )}
            </Card>
          );
        })}
      </div>
      <Card className="rounded-none border-x-0 border-t-paper">
        <h2>Experiment notes</h2>
        <dl>
          {Object.entries(notes).map(([label, value]) => (
            <div
              key={label}
              className="mt-4 grid gap-2 sm:grid-cols-[12rem_1fr]"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="whitespace-pre-line">{value ?? "Not recorded"}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
