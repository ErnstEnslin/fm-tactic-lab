import {
  Research,
  Controls,
  RunTable,
  type Query,
} from "@/components/analytics/research";
import { filterRuns } from "@/lib/domain/metrics";
import { Card } from "@/components/ui/card";
export const metadata = { title: "Experiments" };
export default function Experiments({ searchParams }: { searchParams: Query }) {
  return (
    <Research query={searchParams} experiments>
      {({ runs, project }, filters) => {
        const f = { ...filters, excluded: undefined };
        const results = filterRuns(runs, f);
        return (
          <Card className="space-y-5">
            <Controls experiments f={f} slug={project.slug} />
            <p role="status" className="text-muted-foreground">
              {results.length
                ? results.length +
                  " of " +
                  runs.length +
                  " runs · Post-dismissal totals excluded"
                : "No matching runs. Clear the filters to see all runs."}
            </p>
            {!!results.length && (
              <RunTable
                title="Experiments"
                slug={project.slug}
                runs={results}
                f={f}
              />
            )}
          </Card>
        );
      }}
    </Research>
  );
}
