# Historical data import

## Source and audit
Source: FM27_Brentford_Tactic_Tracker.xlsx, provided workbook version inspected 27 December 2026. Sheets: Dashboard (25 rows), Run Tracker (rows 6–15 beneath row 5 headers), Experiment Notes (rows 5–14 beneath row 4 headers). Dashboard is derived and older; use Run Tracker for observations, join Experiment Notes by run number. The exact workbook SHA-256 is 28d49c2540c5915243a2b899c0b187343826918b4c02406e9ee3d800154ebc39. The JSON fixture in data/ is extracted from this version rather than relying on previous chat estimates. Review any newer workbook before it replaces this dataset.

## Mapping
- Project slug brentford-fm27; title Brentford Tactical Analysis; club Brentford; game_version FM27 as supplied; league Premier League from project context; season unknown (null); provenance historical, initially unpublished.
- Configurations: original-baseline, standard-width, shorter-passing, balanced-pass-reception, balanced-defensive-behaviour, standard-width-shorter-passing. Original is baseline. Run 10 'To be decided' is a placeholder, not a tested configuration.
- Run Number -> run_number; Configuration -> configuration_slug (resolved to database ID at seed time); source Status preserved in source_status; normalised status below. Notes + joined Experiment Notes retain three separate fields (changed variables on configuration, comparison and interpretation on run).
- 10 Jan pts/GF/GA/xG/xGA/xPTS -> January checkpoint points/goals_for/goals_against/xg/xga/xpoints; Final equivalents -> final checkpoint. Position -> final league_position. Both GD columns are derived and deliberately not imported; compute from constituent values. Matches played unknown (null throughout).
- Blank cells -> null, not 0, do not use inferred numbers from prior chat. Only create checkpoint when a relevant cell contains data. Raw expected stats retain workbook precision (up to three decimal places here; database numeric(12,4)). Do not use spreadsheet cache as evidence for a derived metric if underlying fields missing.
- Historical relegation is true only for runs 5 and 8; unknown for others (null, not false unless confirmed). Dismissal note records explicit day/month text only. Run 5 and 8 final rows marked post-dismissal; January not flagged. Run 9 normalised partial despite source Planned; run 10 planned.

| Run | Configuration | Status | Jan points | Final points | Caveat |
|---|---|---|---:|---:|---|
| 1 | Original baseline | completed | — | 56 | Only final points |
| 2 | Original baseline | completed | 30 | 57 | Final position 8 |
| 3 | Original baseline | completed | 38 | 67 | Best points |
| 4 | Standard width | completed | 26 | 49 | Only width changed |
| 5 | Shorter passing | sacked | 21 | 32 | Final after dismissal |
| 6 | Original baseline | completed | 29 | 61 | Restored original |
| 7 | Balanced pass reception | completed | 21 | 45 | Pass Into Space -> Balanced |
| 8 | Balanced defensive behaviour | sacked | 22 | 33 | Final after dismissal; position 18 |
| 9 | Standard width + Shorter passing | partial | 32 | — | Source Planned; Jan recorded |
| 10 | To be decided | planned | — | — | No assigned configuration |

## Seed procedure
Use reviewed JSON fixture, not workbook parser in app. The fixture is source-shaped: project, configurations, runs with nested checkpoints and configuration_slug; see exact keys. Validate with Zod before mapping. Strip configuration_slug and checkpoints from run insert payload; resolve project/config IDs; checkpoint run_id set from saved run. Use project slug, project_id+configuration slug, project_id+run_number, run_id+checkpoint_type as stable uniqueness keys. For initial import, use a transaction in SQL editor or an owner-run Supabase local/remote seed using explicitly authorised credentials. Generate seed SQL with escaped values and explicit columns, or use authenticated owner CLI script; do not commit secret keys.
- Default dry run: verify numbers, unique keys, references, missing values, counts and provenance before any DB change.
- Initial target project must not exist unless owner approves a deliberate re-import. On repeat seed, skip exact existing records or report differences; never silently overwrite manually edited observations. Do not blindly upsert historical rows. Prefer transaction with failing conflict for MVP, then review.
- Insert project unpublished, configurations, runs, checkpoints. If using script with separate requests, don't publish until validation succeeds; use a transactional seed/RPC or clean reviewed recovery plan. Record import count and source reference; source path not published. Publish only after owner reviews public fields.
- Validate anonymous response after publishing, compare sample run 9 xGA=26.026 and xGD=-0.086 (display -0.09), run 1 xG null, run 5 final flags true and run 8 position 18.
- The original file stays private; fixture contains only research values and notes from workbook. Review before public GitHub commit. No private employer data.

## Independent synthetic demo strategy
Not required for the first release if sparse historical charts suffice. If implemented, add a separately named synthetic project (slug demo-tactical-lab, provenance synthetic, published only after review). Use fictional configuration labels and deterministic fixture with plausible values (clearly labelled as invented, never claim actual FM output), optional extra future metrics only after schema change. Every page, tooltip and export within it must show 'Synthetic demo — illustrative data'. Historical default never includes demo. Separate seed file; provenance immutable once rows exist. Do not overwrite or backfill real nulls with demo figures. New real tests should be added as new historical observations with context, not retroactively substituted for old runs.
