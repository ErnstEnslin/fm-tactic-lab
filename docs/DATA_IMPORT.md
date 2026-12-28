# Historical data import

## Source and audit

The owner selected FM27_Brentford_Tactic_Tracker in Google Sheets as the authoritative source. Use unformatted observation values from the three series below. Join Experiment Notes rows 5–18 by run number for the original series. Ignore the stale Dashboard and derived GD/xGD cells. The earlier JSON extract is retained in Git history. The workbook stays private.

| Fixture and source | Run IDs | Configurations | January | Final | Baseline runs |
|---|---|---:|---:|---:|---|
| [Original](../data/brentford-historical.json) · Run Tracker A6:U19 | 1–14 | 10 | 13 | 14 | 1, 2, 3, 6 |
| [Farke](../data/brentford-farke.json) · Farke 4-1-3-1-1 Runs A6:U7 | 15–16 | 1 | 2 | 2 | 15, 16 |
| [Hzu](../data/brentford-hzu.json) · Hzu 4-2-4 High Press A6:U15 | 17–26 | 4 | 9 | 8 | 17–19 |

## Mapping

- Each series is a distinct historical Brentford FM27 Premier League project. Keep the original default slug `brentford-fm27` and add `-farke` and `-hzu` for the separate systems. Preserve global run numbers. Never pool projects for baseline comparisons. Exclude Run 27 entirely as an automation trial.
- Preserve raw status, notes and worksheet row references. Keep changed instructions on configurations, comparisons and interpretations on runs. Runs 9 and 10 are completed repeats of the same package. Runs 22–25 share the standard engagement configuration. Run 26 has a planned pressing change and no observations.
- Map C–H and K–P to points, goals for, goals against, xG, xGA and xPTS respectively. Preserve precision, including Run 9 January xGA 26.026. Omit empty checkpoints. Missing metrics, season and matches played stay null. Position is final only. Preserve expected ranking annotations for Runs 23 and 24 in notes.
- Runs 5 and 8 have confirmed relegations and post-dismissal finals. Other relegation values remain unknown. Run 22 has source status Completed but the notes record dismissal by 10 January. Normalise to sacked. The owner confirmed observations were taken at dismissal. Include January without a post-dismissal flag, keep 20th in notes and omit the final.

The three hosted projects are now published. Local fixtures preserve the original unpublished defaults. The following procedure documents initial setup only.

## Seed procedure
Use the three reviewed JSON fixtures in one transaction. The fixture is source-shaped: project, configurations, runs with nested checkpoints and configuration_slug; see exact keys. Validate with Zod before mapping. Strip configuration_slug and checkpoints from run insert payload; resolve project/config IDs; checkpoint run_id set from saved run. Use project slug, project_id+configuration slug, project_id+run_number, run_id+checkpoint_type as stable uniqueness keys. For initial import, use a transaction in SQL editor or an owner-run Supabase local/remote seed using explicitly authorised credentials. Generate seed SQL with escaped values and explicit columns, or use authenticated owner CLI script; do not commit secret keys.
- Default dry run: verify numbers, unique keys, references, missing values, counts and provenance before any DB change.
- None of the target project slugs may exist unless owner approves a deliberate re-import. On repeat seed, skip exact existing records or report differences; never silently overwrite manually edited observations. Do not blindly upsert historical rows. Prefer transaction with failing conflict for MVP, then review.
- Insert project unpublished, configurations, runs, checkpoints. If using script with separate requests, don't publish until validation succeeds; use a transactional seed/RPC or clean reviewed recovery plan. Record import count and source reference; source path not published. Publish only after owner reviews public fields.
- Validate anonymous response after publishing, compare sample run 9 xGA=26.026 and xGD=-0.086 (display -0.09), run 1 xG null, run 5 final flags true and run 8 position 18.
- The original file stays private; fixture contains only research values and notes from workbook. Review before public GitHub commit. No private employer data.

## Independent synthetic demo strategy
Not required for the first release if sparse historical charts suffice. If implemented, add a separately named synthetic project (slug demo-tactical-lab, provenance synthetic, published only after review). Use fictional configuration labels and deterministic fixture with plausible values (clearly labelled as invented, never claim actual FM output), optional extra future metrics only after schema change. Every page, tooltip and export within it must show 'Synthetic demo — illustrative data'. Historical default never includes demo. Separate seed file; provenance immutable once rows exist. Do not overwrite or backfill real nulls with demo figures. New real tests should be added as new historical observations with context, not retroactively substituted for old runs.
