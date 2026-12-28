import { PageHeader, Placeholder } from "@/components/layout/page-header";
import {
  ProvenanceBadge,
  StatCard,
  StatusBadge,
} from "@/components/analytics/metrics";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PreviewInformation } from "@/components/analytics/preview-information";

export default async function Overview() {
  // The fixture is unpublished. Keep its import behind this guard and never
  // use it as a fallback when a production data request fails.
  if (process.env.NODE_ENV !== "development") {
    return (
      <Placeholder
        title="Overview"
        message="The research dashboard is in development. No project is connected yet."
        href="/methodology"
        linkLabel="Research methodology"
      />
    );
  }

  const { default: fixture } =
    await import("../../data/brentford-historical.json");
  // Run 2 has both actual and expected points for the single-run layout preview.
  const run = fixture.runs[1];
  const final = run.checkpoints.find((c) => c.checkpoint_type === "final");
  const configuration = fixture.configurations.find(
    (c) => c.slug === run.configuration_slug,
  );
  // A club's final totals can include matches played after the manager left.
  if (
    !final ||
    final.contains_post_dismissal ||
    run.status !== "completed" ||
    fixture.project.provenance !== "historical"
  ) {
    return (
      <Placeholder
        title="Overview"
        message="Preview unavailable."
        href="/methodology"
        linkLabel="Research methodology"
      />
    );
  }

  return (
    <>
      <PageHeader title="Overview" />
      <section aria-label="Development preview" className="space-y-5">
        <Card className="border-l-4 border-l-primary p-6">
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge className="bg-warning/10 text-warning">
              Development preview · Local fixture
            </Badge>
            <ProvenanceBadge source={fixture.project.provenance} />
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">
            {fixture.project.title}
          </h2>

          <p className="mt-2 text-muted-foreground">
            {fixture.project.game_version} · {fixture.project.league}
          </p>
        </Card>

        <div className="flex flex-wrap items-center gap-3 pt-3">
          <h2 className="text-lg font-semibold">
            Run {run.run_number} · {configuration?.name}
          </h2>

          <StatusBadge status={run.status} />
        </div>

        <div className="grid gap-4 min-[360px]:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Points" value={final.points} caption={final.label} />

          <StatCard
            label="Expected points"
            value={final.xpoints}
            caption={final.label}
            variant="expected"
          />

          <StatCard
            label="Goals for"
            value={final.goals_for}
            caption={final.label}
          />

          <StatCard
            label="Goals against"
            value={final.goals_against}
            caption={final.label}
            variant="neutral"
          />
        </div>

        <PreviewInformation
          title="Preview information"
          message="This layout preview shows a single simulation run."
        />

        <PreviewInformation
          title="Data provenance"
          message="Historical results come from the Brentford Google Sheets tracker."
        />
      </section>
    </>
  );
}
