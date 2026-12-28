# FM Tactic Lab developer guide

FM Tactic Lab helps visitors explore football simulation results. Phase 2 adds database migrations, query helpers and an owner authentication shell to the Phase 1 preview. The hosted database contains three unpublished projects. Real owner and non-admin sessions have been exercised. The public dashboard and editor remain planned.

To check migration history with Supabase CLI 3.8.0, run `npx supabase migration list --remote` and compare the local and remote versions. Use `npx supabase db push --remote --dry-run` to preview pending files. Matching versions alone cannot verify access policies or detect manual schema edits.

Read the [requirements](REQUIREMENTS.md) and [test matrix](TESTING.md).

## Run locally

Use Node 24.x and npm from the project root. Check the versions in that directory because a version manager can choose a different runtime there.

```powershell
node -v
npm -v
npm ci
npm run dev
```

Use `npm ci` for a clean checkout. It replaces the installed dependency tree using [the lockfile](../package-lock.json). If dependencies are already installed, start with `npm run dev`. Open [localhost:3000](http://localhost:3000). Phase 1 requires no credentials or environment file.

If VS Code cannot find npm after installing a version manager, reopen VS Code and check `Get-Command node,npm` in a fresh terminal. If the manager reports a missing Node 24 installation, check `nvm list` and install the project version alongside your usual default.

## Trace a request to the overview

1. [RootLayout](../src/app/layout.tsx) provides the sidebar, mobile header, main landmark and footer. Next.js supplies the active page through `children`. The skip link targets `#main`, which accepts focus without joining the normal Tab sequence.
2. [Overview](../src/app/page.tsx) runs on the server. Outside development it returns a disconnected placeholder with a methodology link before importing any fixture data. To check this locally, stop the development server, run `npm run build` and then `npm start`.
3. In development the page loads the [historical fixture](../data/brentford-historical.json). The second array entry currently holds run 2. The page finds its final checkpoint and looks up the configuration by slug. If the fixture order changes, verify the selected run. This preview assumes the entry exists.
4. The preview checks for a completed historical run with a final checkpoint free of post-dismissal results. The [metric components](../src/components/analytics/metrics.tsx) receive individual values. For example, `final.points` is 57 for run 2. The value describes one run. It is not the baseline mean.
5. [PreviewInformation](../src/components/analytics/preview-information.tsx) receives a title and message. Each instance owns a boolean state and a unique ID. Toggling a panel updates `hidden` and `aria-expanded` without refetching the page.

## Phase 2 data and permissions

- The [public repository](../src/lib/data/projects.ts) uses a session-free client, explicitly requires publication and scopes child queries to the selected project. An unknown slug returns null. A database failure throws. The overview stays on the Phase 1 preview until Phase 3.
- Without configuration, protected routes redirect to the unconfigured sign-in page.
- [Proxy](../src/proxy.ts) refreshes cookies on login and admin requests. [Server actions](../src/app/login/actions.ts) validate login input and use fixed destinations. The [admin layout](../src/app/admin/layout.tsx) calls [requireAdmin](../src/lib/auth/require-admin.ts) to verify identity with Auth and check the user's own allowlist row. The editor remains a placeholder. Repeat the guard in each future private read and mutation because layouts can survive navigation.
- [Local database checks](../scripts/local-db.mts) run the migrations in memory. After an approved migration, verify the linked target and run `npm run db:types` then `npm run typecheck`. The [generator](../scripts/generate-types.mts) reads the hosted public schema with Supabase CLI 3.8.0. Review and commit the [generated types](../src/types/database.ts) with the migration.
- Copy the two variable names from [.env.example](../.env.example) into the ignored `.env.local`. Use the project URL and publishable key only. Restart Next.js after changing either. Keep passwords and privileged keys out of these settings.
- For the [interactive non-admin check](../scripts/check-non-admin.mts), serve this checkout at `http://127.0.0.1:3000` with the same project settings. Set `$env:PLAYWRIGHT_CHANNEL = "msedge"` for installed Edge and run `npm run test:non-admin`. Enter a confirmed test account absent from `admin_users` in the new browser window. The test verifies identity, checks the membership RPC and filtered reads, visits five protected routes and signs out. It leaves research data untouched. Empty results alone cannot establish draft isolation. Use the [staging matrix](TESTING.md) for publication and write checks.
- In PowerShell, set `$env:TEST_SUPABASE_AUTH = "1"` to opt into a failed login attempt against the configured Auth service. Run `npm run test:e2e -- tests/e2e/auth.spec.ts`, then `Remove-Item Env:TEST_SUPABASE_AUTH`. For the owner check, sign in at `/login`, reload `/admin`, sign out and revisit `/admin` directly. Expect a redirect to login after logout. Reloading alone does not prove token refresh.
- With the same local server and browser channel, run [`npm run test:refresh`](../scripts/check-refresh.mts). Enter owner credentials only in the isolated browser. The test sets the SDK expiry hint in that context to the past, leaving the signed tokens intact. It checks that both tokens change, the expiry moves forward, the response prohibits caching, the next reload succeeds and logout protects the route. This exercises real renewal without waiting for natural token expiry. No traces or credentials are saved.

## Where to make a change

| Task | Start here | Behaviour to preserve |
|---|---|---|
| Add a navigation entry | [Navigation](../src/components/layout/navigation.tsx) and [route matching](../src/lib/navigation.ts) | The URL drives selection, including Back and Forward. Nested details keep their parent active. Similar prefixes must stay distinct. |
| Change mobile navigation | [Sheet](../src/components/ui/sheet.tsx) | Radix manages dialog focus and Escape. Drawer links close the sheet on activation. Check focus restoration. |
| Adjust colours or spacing | [Global tokens](../src/app/globals.css), [Card](../src/components/ui/card.tsx), [Badge](../src/components/ui/badge.tsx) and [cn](../src/lib/utils.ts) | Pass defaults before caller classes. Preserve forwarded HTML attributes such as `id` and `hidden`. Use labels alongside colour. |
| Change recovery actions | [PageHeader and Placeholder](../src/components/layout/page-header.tsx) | The default link returns to the overview. Both overview fallbacks supply a destination explicitly to avoid a self-link. |
| Handle waiting or failure | [Loading](../src/app/loading.tsx), [error](../src/app/error.tsx) and [not found](../src/app/not-found.tsx) | Announce waiting, offer retry for unexpected failures and provide a route back for missing pages. Keep a successful empty result distinct from a failed request. |

### Data rules to carry forward

The initial import is complete. All three projects remain unpublished. Anonymous queries should return empty results until the owner approves publication. The dry run checks local files only. Never replay the initial import over existing data. Review subsequent changes against the stored rows using project slug, configuration slug, run number and checkpoint type.

Run `npm run seed:dry-run` to validate all three [Google Sheets extracts](DATA_IMPORT.md) as one offline batch. The original project remains the preview. Each tactical system owns its baseline and run assignments. Review changes to the source and update fixture expectations together. The owner excluded the automation trial.

- Only `null` means a metric was not recorded. A truthiness check also rejects zero and would misreport a goalless result.
- The actual, expected and neutral variants control presentation. A higher value can be detrimental for metrics such as goals conceded.
- Historical and synthetic projects stay separate. Provenance identifies the source. Publication controls visibility. The local fixture is unpublished and must never become a fallback for a failed public query.
- Runs 5 and 8 contain final club totals after dismissal. Their earlier January figures illustrate why checkpoint eligibility matters. Run 22 was measured at dismissal. It contributes only to January. Preserve its source status alongside the normalised dismissal.

See [data import](DATA_IMPORT.md) and [comparison rules](REQUIREMENTS.md#comparison-rules-authoritative) before implementing calculations. The preview guard is limited to one layout example. Shared eligibility and aggregation functions are planned for Phase 3.

## Verify a change

Run these commands from the repository root. [Playwright](../playwright.config.ts) normally starts a dev server on port 3139. If this checkout is already running in development at `http://localhost:3000`, set `$env:PLAYWRIGHT_REUSE_DEV = "1"` before the browser suite to avoid a second dev lock. Clear it with `Remove-Item Env:PLAYWRIGHT_REUSE_DEV` afterwards.

```powershell
npm run lint
npm run typecheck
npm run test
npm run test:db
npm run seed:dry-run
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:e2e
npm run build
```

The channel setting selects installed Edge for this PowerShell session. For Playwright Chromium, leave the channel unset and install the browser with `npx playwright install chromium` if needed. Append `-- --headed` to the browser test command to watch interactions.

| Suite | What a failure can reveal |
|---|---|
| [Database tests](../tests/integration/database.test.ts) | Row visibility, constraints, rollback and historical validation. Local Auth identities are simulated. |
| [Admin navigation](../tests/e2e/auth.spec.ts) | Signed-out visitors reached a protected page without a redirect. |
| [Metric tests](../tests/unit/metrics.test.tsx) | A zero became missing, a warning lost its text or a variant received the wrong class. Static markup checks cannot establish visual contrast. |
| [Navigation tests](../tests/unit/navigation.test.ts) | A pathname matched an unrelated prefix. Add a row to the parameterised cases when fixing a routing edge case. |
| [Shell tests](../tests/e2e/shell.spec.ts) | Page overflow, broken skip navigation or lost drawer focus. Review generated screenshots in `test-results/` at 375 and 1440 pixels. |
| [Panel tests](../tests/e2e/preview-information.spec.ts) | A keyboard action failed, toggles shared state or a collapsed panel disappeared from the DOM. |

When the real overview replaces the preview, update the preview-specific tests in the same change. Preserve checks for keyboard access, independent controls and meaningful data disclosure where those behaviours remain.
