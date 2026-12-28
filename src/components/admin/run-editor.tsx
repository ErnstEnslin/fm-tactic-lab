import { Context, Heading, grid } from "./workspace";
import { Editor, Field } from "./editor";
import type { OwnerRun, Workspace } from "@/lib/data/admin";
import { checkpoints, statuses, type Stage } from "@/lib/domain/metrics";
import Link from "next/link";

const readings = [
  ["points", "Points"],
  ["matches_played", "Matches played"],
  ["goals_for", "Goals for"],
  ["goals_against", "Goals against"],
  ["xg", "Expected goals"],
  ["xga", "Expected goals against"],
  ["xpoints", "Expected points"],
] as const;

function Observations({ stage, run }: { stage: Stage; run?: OwnerRun }) {
  const row = run?.checkpoints.find((c) => c.checkpoint_type === stage);
  const prefix = stage + ".";
  return (
    <fieldset className="min-w-0 space-y-4 border-t border-paper pt-5">
      <legend className="pr-4 font-editorial text-2xl font-black text-paper">
        {checkpoints[stage]}
      </legend>
      <p className="text-muted-foreground">
        {stage === "january"
          ? "Halfway checkpoint after 19 league matches."
          : "Completed runs need a final figure. Mark any sacked run’s final as post-dismissal."}
      </p>
      <Field
        name={prefix + "label"}
        label="Checkpoint label"
        initial={row?.label}
        placeholder={checkpoints[stage]}
      />
      <div className={grid}>
        {readings.map(([key, label]) => (
          <Field
            key={key}
            name={prefix + key}
            label={label}
            kind={key.startsWith("x") ? "decimal" : "numeric"}
            initial={row?.[key]}
          />
        ))}
        {stage === "final" && (
          <Field
            name="final.league_position"
            label="League position"
            kind="numeric"
            initial={row?.league_position}
          />
        )}
      </div>
      <Field
        name={prefix + "contains_post_dismissal"}
        kind="check"
        label="Includes post-dismissal totals · excluded from comparisons"
        initial={row?.contains_post_dismissal}
      />
      <Field
        name={prefix + "notes"}
        kind="long"
        label="Checkpoint notes"
        initial={row?.notes}
      />
    </fieldset>
  );
}

export function RunEditor({
  desk,
  run,
  saved,
}: {
  desk: Workspace;
  run?: OwnerRun;
  saved?: boolean;
}) {
  const { project, configs } = desk;
  return (
    <>
      <Heading
        title={run ? "Edit run " + run.run_number : "New run"}
        saved={saved}
      />
      <Context project={project} />
      {!configs.length && (
        <p>
          <Link href={"/admin/configurations?project=" + project.slug}>
            Create a configuration
          </Link>{" "}
          to record results. Only planned and abandoned runs may be unassigned.
        </p>
      )}
      <Editor
        key={run?.id ?? project.id}
        target={{
          kind: "run",
          projectId: project.id,
          slug: project.slug,
          id: run?.id ?? null,
        }}
        button="Save run"
      >
        <p>
          Required fields have an asterisk. Keep unknown values blank. Use the
          abandoned status to retain a discontinued run.
        </p>
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field
            name="run_number"
            label="Run number"
            kind="numeric"
            required
            initial={run?.run_number}
          />
          <Field
            name="configuration_id"
            label="Configuration"
            initial={run?.configuration_id}
            options={{
              "": "Unassigned",
              ...Object.fromEntries(configs.map((c) => [c.id, c.name])),
            }}
          />
          <Field
            name="status"
            label="Status"
            initial={run?.status ?? "planned"}
            required
            options={statuses}
          />
          <Field
            name="source_status"
            label="Original source status"
            initial={run?.source_status}
          />
          <Field
            name="relegated"
            label="Relegated"
            initial={run?.relegated == null ? "" : run.relegated ? "yes" : "no"}
            options={{ "": "Unknown", yes: "Yes", no: "No" }}
          />
          <Field
            name="dismissal_note"
            label="Dismissal note"
            initial={run?.dismissal_note}
          />
          <Field
            name="source_reference"
            label="Source reference"
            initial={run?.source_reference}
          />
          <Field
            name="experiment_comparison"
            label="Comparison reference"
            initial={run?.experiment_comparison}
          />
        </div>
        <div className={grid}>
          <Field
            name="notes"
            kind="long"
            label="Run notes"
            initial={run?.notes}
          />
          <Field
            name="interpretation"
            kind="long"
            label="Interpretation"
            initial={run?.interpretation}
          />
        </div>
        <p className="bg-muted px-4 py-3">
          Leave a new checkpoint empty to skip it. Clearing an existing
          measurement removes its value. Expected figures accept up to four
          decimal places.
        </p>
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <Observations stage="january" run={run} />
          <Observations stage="final" run={run} />
        </div>
      </Editor>
    </>
  );
}
