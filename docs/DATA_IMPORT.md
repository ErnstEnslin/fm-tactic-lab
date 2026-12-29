# Historical data import

## Source and audit

The owner selected FM27_Brentford_Tactic_Tracker in Google Sheets as the authoritative source. Use unformatted observation values from the three series below. Join Experiment Notes rows 5–18 by run number for the original series. Ignore the stale Dashboard and derived GD/xGD cells. The earlier ten-run JSON extract is retained in Git history for reconciliation. The workbook stays private.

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

The three hosted projects are now published. Local fixtures preserve the original unpublished defaults.

## Import boundaries

The initial import is complete. Do not replay it. Use `npm run seed:dry-run` for [offline validation](../scripts/seed.mts). It checks the reviewed fixtures without connecting to Supabase.

The initial load used project slugs, configuration slugs within a project, run numbers within a project and checkpoint types within a run to resolve relationships. Preserve these keys when reconciling observations. Never overwrite manual edits with a blind upsert. Any new import requires explicit approval, a separate target review and a transaction that fails on conflicts. Keep new projects private until all notes, source references and results have been reviewed.

For a read-only cross-check, run 9 has January xGA of 26.026 and xGD of −0.086 (displayed as −0.09). Run 1 has missing xG. Runs 5 and 8 retain post-dismissal finals. Keep synthetic data in separate staging projects and never fill historical gaps with invented results.
