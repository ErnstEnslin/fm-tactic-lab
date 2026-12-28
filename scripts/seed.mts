import { validateHistory } from "./historical.mts";
import original from "../data/brentford-historical.json" with { type: "json" };
import farke from "../data/brentford-farke.json" with { type: "json" };
import hzu from "../data/brentford-hzu.json" with { type: "json" };

// Offline by design. Validate the entire batch before reporting a plan.
const batch = validateHistory([original, farke, hzu]);
const plan = batch.map(({ project, configurations, runs }) => {
  const checkpoints = runs.flatMap((r) => r.checkpoints);
  return {
    project: project.slug,
    published: project.published,
    configurations: configurations.length,
    runs: runs.length,
    january: checkpoints.filter((c) => c.checkpoint_type === "january").length,
    final: checkpoints.filter((c) => c.checkpoint_type === "final").length,
    postDismissal: checkpoints.filter((c) => c.contains_post_dismissal).length,
  };
});
console.table(plan);
const total = plan.reduce(
  (sum, p) => sum + 1 + p.configurations + p.runs + p.january + p.final,
  0,
);
console.log("Offline dry run only. Total planned rows:", total);
