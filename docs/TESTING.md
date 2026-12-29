# Testing and quality gates

Check for misleading results, broken filters, inaccessible controls and unauthorised access. Use Vitest for pure domain and validation functions; Playwright for critical browser journeys; real local/staging Supabase for security integration. Do not use mocked tests as proof of RLS.

## Published project selection

On synthetic-only staging, open Overview, Experiments and Compare without parameters. Check the synthetic label on each. Open `/?project=brentford-fm27` and follow the unavailable project recovery link. [Project selection tests](../tests/unit/project-default.test.ts) also cover historical preference and the empty state.

## Local checks
```sh
npm run lint             # eslint .
npm run typecheck        # tsc --noEmit (generate Next types as necessary)
npm run test             # vitest run
npm run test:db          # isolated PostgreSQL policies
npm run seed:dry-run     # offline fixture validation
npm run test:e2e         # playwright test
npm run build            # next build
```
For interactive checks use `npm run test:non-admin` and `npm run test:refresh` with separate sign-ins. See the [developer guide](DEVELOPER_GUIDE.md) for local server, live Auth and Edge settings.

## Continuous integration

The [verify job](../.github/workflows/ci.yml) runs on Ubuntu for pull requests into `main` and pushes to `main`. It uses read-only repository access, Node 24 and `npm ci`. Each command must succeed before the next runs. Vitest uses in-memory PostgreSQL for the database suite. The fixture dry run validates all 92 rows offline. The build checks that no live configuration is needed at build time.

CI does not run Playwright, authenticate users, apply hosted migrations or deploy. Run browser and session checks separately using the [developer guide](DEVELOPER_GUIDE.md#release-verification). Record the results and any skipped checks in the pull request.

## Unit tests (mandatory)
| Case | Expected |
|---|---|
| 56,57,67,61 baseline final points | mean 60.25, n=4, min 56 max 67 |
| baseline Jan points (run 1 missing) | mean 32.333..., n=3/4 |
| original eligible finals | n=12 across runs 1–14 excluding 5 and 8 |
| original best eligible final points | 67 |
| configuration counts | 10 original, 1 Farke, 4 Hzu across 26 runs |
| sacked final | excluded by default; 32,33 raw detail preserved |
| sacked January | included if recorded |
| runs 9 and 10 | both completed, final points 55 and 41 |
| Farke | 41.5 baseline points (n=2) |
| Hzu | 149/3 baseline points, 69 best, 8 eligible finals |
| run 22 | 10 January points at dismissal, no final |
| run 26 | planned, no checkpoints. Run 27 excluded |
| standard width vs baseline final points | 49 - 60.25 = -11.25, n=1 |
| baseline final xG | (52.83+53.86+53.71)/3 = 53.466..., n=3/4 |
| run 9 Jan xGD | 25.94-26.026=-0.086, display -0.09 |
| run 1 xG / derived GD | null, not zero |
| goals zero, xG zero, points 0 | valid observations, included |
| all missing or empty selection | null mean and range, n=0 |
| no baseline or baseline metric unavailable | null delta |
| GA/xGA delta negative | favourable direction; label still shows signed raw delta |
| synthetic and historical data together | scope by project; impossible mixed comparison |
| unique ordering and null sort | null last for both directions, tie by run number |
| form conversion | empty text->null; rejects negative numbers, invalid decimals, NaN/infinity, noninteger goals, invalid UUIDs/status/slug |
| post-dismissal toggle | affects descriptive chart only, baseline comparison unchanged |

Use tolerances for floating point, avoid strict equality for derived decimals. Include actual fixture tests (parse seed) plus small edge-case fixtures.

## Security / integration (release blocker)
With local Supabase or separate staging project, seed published and unpublished projects. Use real publishable key and distinct identities. Admin account credentials in local env only.
- Anon can select published projects + children, cannot select unpublished project/child by guessed id, cannot insert/update any record or execute save RPC.
- Authenticated non-admin has same published visibility, cannot self-insert admin_users, cannot write, cannot call RPC successfully and sees no unpublished notes. Test direct REST/RPC as well as protected UI.
- Admin can read unpublished, create and edit allowed records, publish, logout. RLS rejects invalid relationships and duplicates, and second checkpoint failure leaves no partial change.
- Unpublished project remains invisible to public routes even if owner is logged in. Validate refresh/cookies and direct route access. Test duplicate baseline, duplicate run number, cross-project assignment, invalid numeric values. Anon/non-admin update may return zero changed rows rather than error; assert database unchanged.
- Secret scan tracked files and built client output; verify no service key, password, workbook with private fields or employer code. Test no login bypass on server actions.

## Browser flows
1. Signed-out visitor loads /, sees real historical 60.25 and 67, no auth gate, changes January and xPTS; checks coverage and accessible values.
2. Browse experiments; filter sacked, open run 5; see dismissal caveat and January/final data. Run 1 missing values display em dash/Not recorded.
3. Compare baseline vs standard width; check -11.25, sample counts, switch checkpoint/metric; empty state with no eligible values.
4. Invalid project and run IDs -> friendly recovery/not found. DB unavailable -> error/retry, not fabricated zeros.
5. Owner login/edit in staging, change a test run, refresh confirms persistence, public view changes only when published, logout and admin denied. Use isolated test data not production.
6. If demo enabled: select demo, badge and data scope visible; switching back restores real dataset without contamination.
7. Keyboard-only navigate, change filters, use responsive menu and forms; focus visible. Check 320, 375, 768, 1024, 1440 widths, 200% zoom, contrast, text alternatives; verify no page overflow. Run accessibility scan if available; manual chart table and state review still required.

## Release gate
Unit suite, lint, typecheck, production build pass; security/integration tests and key browser flows performed; manual visual review on mobile and desktop; README accurate. Report failures explicitly. If time runs out, cut stretch features, not owner security or baseline accuracy.
