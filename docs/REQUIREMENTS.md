# Product requirements

## Personas and scope
- Visitor: no account, immediate access to real research, can filter and compare, see provenance and limitations.
- Owner: one privately provisioned Supabase Auth account. Can create/edit projects, configurations, runs and checkpoints; public registration and multi-tenant data management are out of scope.
- Application showcases component architecture, TypeScript, accessible visualisation, database integrity, authentication, validation and deployment, not the accuracy of FM predictions.

## Route contract

| Route | Content | Priority |
|---|---|---|
| / | Default published historical project dashboard; project selector if >1; KPIs, chart, configuration summary, recent runs | Must |
| /experiments | Project-scoped configuration and run browser; search by run/config name, status filter, sort, link to details | Must |
| /experiments/[runId] | Run provenance/status, configuration, notes, January/final metrics, missing and dismissal disclosure | Must |
| /compare | Select 2–4 configurations from same project; checkpoint and metric controls, baseline delta, comparison chart/table | Must |
| /methodology | Recorded checkpoint rules, exclusion criteria, data limitations, synthetic policy | Must |
| /about | Independent project, tech stack, GitHub and disclaimer | Must |
| /login | Owner email/password login, generic failure, no registration | Must |
| /admin | Protected project/config/run list; create/edit forms for each; sign out | Must |
| /admin/runs/new, /admin/runs/[id] | Owner editor for run and associated checkpoints; save with validation | Must |
| /admin/projects, /admin/configurations | Simple owner-only create/edit lists; publishing control | Must |
| /tactics | Detailed instruction library, formations, pitch drawings | Later |

Use project slug in URL query (e.g. `?project=brentford-fm27`), default historical project; reject unknown/unpublished public slugs with friendly recovery. Propagate project selection through links. No persistent client-side global state library required. Run details resolve UUID and show project context. If backend fails, distinguish error from valid zero records; offer retry. Loading skeletons use realistic layout, never fake numbers.

## Overview
- Scope header with club, game version (as provided, FM27), optional season/league, real/synthetic badge, context selector.
- Four KPI cards: baseline mean final points, best eligible final points, finished runs (complete + sacked), number of configurations with an assigned run (exclude placeholder without configuration). Display denominators beneath aggregate metrics.
- Performance chart per run: selected checkpoint (January 10 / end of season), selected metric (PTS/xPTS/GF/GA/xG/xGA/GD/xGD). Missing bars omitted with a table 'Not recorded'; no zeros. Final sacked figures excluded by default. Chart labels and tooltips identify run and status; show optional excluded-run toggle with explanatory copy (descriptive only).
- Configuration table: counts and metric means for eligible observations at selected checkpoint, baseline delta, status indicators. Show recent runs ordered by run number descending, not invented chronology.
- For empty project, useful zero-state link to methodology (visitor) or create run (owner).

## Experiments and details
- Sort by run number, selected checkpoint metric or status; nulls last, stable ties by run number. Filters are combinable; clear button.
- Run details show raw source status, status normalisation, notes, changed variables, comparison reference, interpretation, both checkpoints side by side, derived GD/xGD, position if recorded, warning if post-dismissal figures. Empty checkpoint: 'Not recorded'. A planned placeholder can remain visible but never affects calculations.
- Do not invent formations, dates, matches played, or positions. A run with missing final data cannot be marked complete from the presence of January values alone.

## Comparison rules (authoritative)
1. Only runs from the selected project; configurations must share the same test context. No cross-project aggregation. User may choose up to 4; default baseline plus Standard width if available.
2. A checkpoint is eligible if it exists, has the selected metric recorded and is not post-dismissal. Include recorded January data from sacked/partial/in-progress runs when pre-dismissal. Exclude planned, abandoned runs and post-dismissal finals by default. For final comparison require run status completed and checkpoint final; historical final club results after dismissal are display-only by default. Optional include-post-dismissal toggle only for overview chart/table descriptive views, clearly label them; do not change default comparison baseline.
3. Compute GD from GF minus GA only if both present; xGD from xG minus xGA only if both present. xPTS is recorded, not calculated from xG. Missing ≠ 0. Do not average rounded display values. Show mean to 2 decimals, counts per metric; source precision retained. Mean with n=0 = null; n=1 = observed value with 'single run' text. Show range when n>=2, no claims of statistical significance.
4. Delta = configuration mean minus eligible baseline mean for same metric and checkpoint. If either null, null. Lower GA/xGA/position is better; for direction-sensitive colour show beneficial direction, raw delta signed and metric legend. Position is final only, optional on details; not an MVP chart metric. Delta is an association, not causal proof. If no baseline, show 'Baseline unavailable'.
5. Totals compared at shared checkpoint only; match counts are not present in historical sheet, so warn that no per-match normalisation is possible. No imputation and no percentage change when denominator zero. Data coverage displays e.g. n=1 of 4 baseline runs. Do not claim equal sample sizes or identical simulation conditions unless recorded.
6. Synthetic project visibly marked on every route, chart export if added, seed and README. No synthetic records in historical project; synthetic data never becomes historical silently. Default public route is real data. If no synthetic project is published skip demo selector. Demo feature is optional until needed for visualisation.

## Admin
- Owner sign in using manually provisioned account. Unauthenticated protected routes redirect to login; signed-in non-admin denied. Verify identity on server for every mutation and read of unpublished data, enforce RLS independently.
- Forms: project title/slug/club/game version/league/season/methodology/publication; configuration name/slug/baseline/changed instructions/notes; run number, configuration (nullable only for planned/abandoned), source status/normalised status, dismissal note, interpretation; checkpoint fields defined in database doc.
- Inputs blank -> null, not 0; zero permitted where valid; expected stats decimals, integer goals/points/position as appropriate. Reject impossible negatives or invalid status/relationships. Unknown dates may remain text (no fabricated year). Inline errors + summary; pending state, save success and retry. Warn unsaved changes where practical.
- Save run and both checkpoints atomically using documented RPC; never leave a partial edit on validation failure. Delete not required: mark abandoned to retain history. Publishing is project-wide (only reviewed data). No public signups, uploads, file hosting or edit endpoints bypassing auth.
- Data Hub metrics extension is optional: fields for possession/shots etc can be added later via migration once new data arrives; no chart if not recorded.

## Acceptance criteria
- First page opens without login, historical data visible; compare and run detail links work using database data rather than hardcoded chart values.
- Three independent historical series follow [the import mapping](DATA_IMPORT.md). Runs 1–26 include 22 completed, 3 sacked and 1 planned, with 24 January and 24 final observations. The original default has 12 eligible finals, baseline mean 60.25 (n=4) and best 67. Farke has 2 eligible finals and Hzu has 8. Exclude the automation trial.
- Comparison switch changes chart/table and sample sizes; no missing values shown as zero; run 5/8 notes remain visible; Run 22 contributes only at January, planned Run 26 never biases statistics.
- Owner can create/edit a run and both checkpoints, persist, refresh and see public changes for a published project. Visitor and non-admin cannot mutate even by direct API.
- Keyboard/mobile behaviour, test suite, clean production build and no leaked secrets as specified in TESTING.
- Footer disclaimer: independent fan-made analytics, not affiliated with Sports Interactive or SEGA. Do not use proprietary game screenshots/logos or club marks unless permitted.

## Out of scope for the first release
User registration, teams/accounts, billing, real football APIs, automation from FM files, full import UI, drag/drop pitch editor, complex chart library extensions, predictive/tactic recommendation engine, dark/light toggle, advanced statistics/significance and advanced export. Future: run new simulations with deeper Data Hub metrics and add additional clubs/tactics after release.
