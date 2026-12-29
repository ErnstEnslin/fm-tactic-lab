# FM Tactic Lab developer guide

FM Tactic Lab helps visitors explore football simulation results. Overview, Experiments and Compare use three published historical Supabase projects. Methodology and About are static pages. The owner desk manages research and publication.

To check migration history with Supabase CLI 3.8.0, run `npx supabase migration list --remote` and compare the local and remote versions. Use `npx supabase db push --remote --dry-run` to preview pending files. Matching versions alone cannot verify access policies or detect manual schema edits.

See the [requirements](REQUIREMENTS.md), [architecture](ARCHITECTURE.md) and [test matrix](TESTING.md).

## Owner desk

Sign in at `/login` with a provisioned owner account. Once verified, **Admin** replaces **Owner sign in** in the desktop header and mobile menu. Follow **Admin** from any public page to return to the desk. A verified owner visiting `/login` goes straight to `/admin`. The desk at `/admin` lists projects, configurations and runs. **Writes use the configured Supabase project.** Use an isolated instance for testing. Keep the populated research database read-only during verification.

1. Create a private project, choose historical or synthetic provenance and use a unique lowercase slug. The editor keeps provenance fixed. The project form uses the same formation label as public pages. Unchanged titles are omitted from updates. Changing a slug affects bookmarks.
2. Open **Manage configurations and runs**. Create a baseline configuration. To replace a baseline, clear the old flag first. These are separate saves, so make the project private first if the transition should be hidden.
3. Choose **New run** or open a run number. Save both checkpoints together. Planned and abandoned runs can be unassigned. Planned runs cannot have checkpoints. Completed runs need a final observation. A sacked final must be flagged as post-dismissal. Preserve original source wording separately from normalised status. Mark discontinued runs abandoned to retain history.
4. Review all saved fields, including notes and source references, before using the separate publication confirmation on the project page. Publication covers the entire project. Edits to an already published project are visible on the next public read. Sign out when finished.

### Save workflow

The [form](../src/components/admin/editor.tsx) uses React useActionState, controlled inputs and a focused error summary. Native resets are suppressed so failed submissions retain dropdown values. Dirty forms warn on reload and ordinary link navigation. Browser history navigation can still discard a draft. There is no autosave or conflict detection between tabs.

The [Server Action](../src/app/admin/actions.ts) checks owner membership, validates its target and rejects duplicate fields. The [run service](../src/lib/services/runs.ts) loads existing checkpoint types and passes plain fields to [Zod validation](../src/lib/domain/editor.ts). Blank numeric inputs become null before conversion. Zero is recorded. A blank new stage is omitted, while clearing an existing one sends explicit nulls. Existing rows are never deleted. The [repository](../src/lib/data/admin.ts) calls the [transactional RPC](../supabase/migrations/20261228000200_save_run.sql) once with the owner's client. Revalidation and navigation follow a successful save.

**Transaction boundaries.** The service coordinates the save and PostgreSQL guarantees atomicity. The [action tests](../tests/unit/admin.test.ts) intercept the SDK transport to confirm a single RPC. The [database tests](../tests/integration/database.test.ts) deliberately fail the second checkpoint and verify the original run and January values survived. These test different guarantees.

**Security checks.** The [owner access tests](../tests/unit/owner-access.test.ts) simulate Auth and membership responses to exercise the guard and the private navigation response. The [action tests](../tests/unit/admin.test.ts) check that every submission calls the guard. The local database suite runs the actual migrations using simulated identities. None of these tests establishes live Supabase cookie renewal or direct PostgREST permissions. Before release, repeat the [staging checks](TESTING.md#security--integration-release-blocker) using separate sessions. For denied updates, confirm the original values from the owner session even when the request reports success.

**Regression check in isolated staging.** Create a synthetic project, add a baseline and submit a completed run with zero January points and a blank final. Verify the error, selected status and zero survive. Enter a final value, save, edit both stages and reload. Check public visibility before publication, while published and after unpublishing, including from the signed-in browser. Follow the [security matrix](TESTING.md) for independent role and session checks.

## Comparing configurations

The owner chose 10 January as the halfway checkpoint after 19 league matches. This is the study design. Dismissal affects eligibility separately. The historical tracker does not store a match count per observation, so keep missing counts null and compare totals only.

Open [Compare](http://localhost:3000/compare). Standard 4-2-3-1 defaults to its baseline and Standard width. In other projects the first available alternative is used when Standard width is absent. Farke has only one configuration, so the page links to the runs instead.

The owner confirmed the original formation. The fixture uses Brentford — Standard 4-2-3-1. [Public and owner reads](../src/lib/data/projects.ts) translate only the old hosted title for `brentford-fm27`. Remove that fallback once the hosted title is updated. Existing bookmarks and source notes are unchanged.

- [Research](../src/components/analytics/research.tsx) loads the published project on the server. The [selection validator](../src/lib/domain/selection.ts) checks the four URL slots a–d against that project's slugs. A and B are required with defaults. C and D are optional. Duplicate, unknown and repeated choices offer a reset.
- [LiveFilters](../src/components/analytics/live-filters.tsx) reads the whole form, omits project defaults and clears slots on project change. History restores the validated selections. The [Compare page](../src/app/compare/page.tsx) computes the full project summary before selecting chart and table rows. Only chart values and labels cross into the interactive chart. A dashed line marks the reference when available.
- Coverage counts eligible values out of all assigned runs. No eligible baseline means no delta. Lower GA and xGA are favourable, but the raw sign stays unchanged. The descriptive Overview toggle cannot include post-dismissal results here.
- [Methodology](../src/app/methodology/page.tsx) records historical rules. [About](../src/app/about/page.tsx) links to the private repository and the three historical series. Its formation links and baseline example are static editorial content. Check them if project slugs or historical records change. Update the access note if the repository becomes public.

**Baseline regression.** The [browser test](../tests/e2e/compare.spec.ts) checks that changing the selected configurations preserves the reference. Runs 1, 2, 3 and 6 scored 56, 57, 67 and 61 points. Replace configuration A with Controlled possession. Standard width should still show 49.00 − 60.25 = −11.25. Select only Shorter passing and Balanced defensive behaviour at season end to see two missing means. The January observations remain independently eligible where recorded.

**Filter regression.** Choose January and xGA, switch to Farke, then Hzu. Farke has no comparison controls, so hidden form inputs retain the checkpoint and metric. Hzu should open with its own configurations and the same January xGA filters.

## Run locally

Use Node 24.x and npm from the project root. Check the versions in that directory because a version manager can choose a different runtime there.

```powershell
node -v
npm -v
npm ci
npm run dev
```

Use `npm ci` for a clean checkout. It replaces the installed dependency tree using [the lockfile](../package-lock.json). If dependencies are already installed, start with `npm run dev`. Open [localhost:3000](http://localhost:3000). Research pages need the two public settings described below. Missing settings trigger the error boundary.

If VS Code cannot find npm after installing a version manager, reopen VS Code and check `Get-Command node,npm` in a fresh terminal. If the manager reports a missing Node 24 installation, check `nvm list` and install the project version alongside your usual default.

## Trace a request to the overview

1. [RootLayout](../src/app/layout.tsx) provides the horizontal masthead, mobile drawer, main landmark and footer. Next.js supplies the active page through `children`. The skip link targets `#main`, which accepts focus without joining the normal Tab sequence.
2. [Research](../src/components/analytics/research.tsx) resolves the project from published slugs. Without a project parameter, prefer `brentford-fm27`, then the first published historical project, then the first published project in slug order. [LiveFilters](../src/components/analytics/live-filters.tsx) reads the whole form when a dropdown or checkbox changes and pushes the URL without scrolling. A pending message appears while the server recalculates. Back and Forward restore the controls without remounting them. JavaScript is required to reveal the streamed results on Overview, Experiments and Compare. The native GET button is inside that streamed content, so it cannot serve as a reliable fallback when scripting is disabled. Try [January xPTS](http://localhost:3000/?checkpoint=january&metric=xpoints). The baseline has two values across four runs.
3. The [repository](../src/lib/data/projects.ts) uses fresh anonymous reads even during an owner session. The hosted publication covers all 92 records, including nested notes and source references. Future additions to a published project are public too. Never put private material there.
4. [Domain functions](../src/lib/domain/metrics.ts) filter by project and eligibility before calculating means and deltas. The [overview](../src/app/page.tsx) keeps final KPIs fixed and sends only per-run chart fields to [Recharts](../src/components/analytics/performance.tsx). Tooltips lead with the recorded configuration name. Run number and status distinguish repeated trials, followed by checkpoint, result and relevant caveats. The native disclosure opens the equivalent table. The optional dismissal control affects just this pair.
5. [Experiments](../src/app/experiments/page.tsx) combines search, status and sorting on the server. Nulls sort last both ways. Search waits 300 ms after typing and replaces the current history entry. Enter submits immediately. Changing a dropdown includes the latest search text. Switching project keeps the filters, while Clear resets them within that project. The [detail page](../src/app/experiments/%5BrunId%5D/page.tsx) resolves the UUID through the published parent and keeps the project slug only for non-default projects, correcting mismatched links. The small project is read in full on each request. Revisit this if the datasets grow.

### Editorial theme

See the [design system](DESIGN_SYSTEM.md) and [theme](../src/app/globals.css). The two Fontsource packages serve Anton and Fraunces locally. After pulling the dependency changes run `npm ci` before starting the app. [Floodlights](../public/floodlights.png) is an original AI-generated decorative illustration with empty alt text. The project, league and statistics come from the selected dataset.

**Responsive layout.** Sample coverage sits below the configuration name to leave room for the mean and delta. The [shell test](../tests/e2e/shell.spec.ts) waits for the illustration and fonts and checks banner alignment and page width across six viewports up to 1890px. It checks 12px padding at both edges of highlighted rows in all four research tables and verifies focus styling on linked rows. For negative bars, Recharts draws the value below the bar. The chart reserves 22px when any visible value is negative. The test compares the bounds of −11.32 and Run 5 in [January xGD](http://localhost:3000/?checkpoint=january&metric=xgd) at 768px. Also check that the Hzu baseline stays on one line at 1024px and the full Hzu project name fits on Experiments at 320px.

### Architecture decision

Keep repository functions in [projects.ts](../src/lib/data/projects.ts) and pure calculations in [metrics.ts](../src/lib/domain/metrics.ts). Server Components coordinate the reads and render the results. Use the run service for editing the run and its observations together. Simple owner operations go straight from the validated action to a repository function. Moving a synchronous calculation to a separate file makes it reusable and testable. It still runs before the result can render.

### Shareable URLs

The [URL helper](../src/lib/research-url.ts) shares defaults with server validation. The original project, final checkpoint, points, run-number sort, descending order and empty search or status need no parameters. Returning to all defaults gives `/` or `/experiments`. The server checks the published list before shortening a bookmark. An explicit unavailable slug shows a recovery link so the reader never silently switches datasets. Non-default filters remain shareable, for example [Hzu January xG](http://localhost:3000/?project=brentford-fm27-hzu&checkpoint=january&metric=xg). Keep defaults stable because they define what existing short links mean.

Run `npm test -- research-url` to check omission and encoding. The Edge research suite also exercises old bookmarks, clearing filters and Back navigation.

## Data and permissions

- The [public repository](../src/lib/data/projects.ts) uses a session-free client, explicitly requires publication and scopes child queries to the selected project. An unknown slug returns null. A database failure throws.
- Without configuration, protected routes redirect to the unconfigured sign-in page.
- [Proxy](../src/proxy.ts) refreshes cookies on login, admin and [owner status](../src/app/api/owner/route.ts) requests. The shared navigation checks this private, uncached boolean when the route changes or the window regains focus. No user details or private research are included. Public page rendering stays independent of the session. [Server actions](../src/app/login/actions.ts) validate login input and use fixed destinations. The [admin layout](../src/app/admin/layout.tsx) calls [requireAdmin](../src/lib/auth/require-admin.ts) to verify identity with Auth and check the user's own allowlist row. Private read entry points and the submission action repeat the guard because layouts can survive navigation.
- [Local database checks](../scripts/local-db.mts) run the migrations in memory. After an approved migration, verify the linked target and run `npm run db:types` then `npm run typecheck`. The [generator](../scripts/generate-types.mts) reads the hosted public schema with Supabase CLI 3.8.0. Review and commit the [generated types](../src/types/database.ts) with the migration.
- Copy the two variable names from [.env.example](../.env.example) into the ignored `.env.local`. Use the project URL and publishable key only. Restart Next.js after changing either. Keep passwords and privileged keys out of these settings.
- For the [interactive non-admin check](../scripts/check-non-admin.mts), serve this checkout at `http://127.0.0.1:3000` with the same project settings. Set `$env:PLAYWRIGHT_CHANNEL = "msedge"` for installed Edge and run `npm run test:non-admin`. Enter a confirmed test account absent from `admin_users` in the new browser window. The test verifies identity, checks the membership RPC and filtered reads, visits five protected routes and signs out. It leaves research data untouched. Empty results alone cannot establish draft isolation. Use the [staging matrix](TESTING.md) for publication and write checks.
- In the isolated staging checkout only, set `$env:TEST_SUPABASE_AUTH = "1"` to opt into a failed login attempt against the configured Auth service. Run `npm run test:e2e -- tests/e2e/auth.spec.ts`, then `Remove-Item Env:TEST_SUPABASE_AUTH`. For the owner check, sign in at `/login`, reload `/admin`, sign out and revisit `/admin` directly. Expect a redirect to login after logout. Reloading alone does not prove token refresh.
- With the same local server and browser channel, run [`npm run test:refresh`](../scripts/check-refresh.mts). Enter owner credentials only in the isolated browser. The test checks navigation back from About, then sets the SDK expiry hint in that context to the past, leaving the signed tokens intact. It checks that both tokens change, the expiry moves forward, the response prohibits caching, the next reload succeeds and logout protects the route. This exercises real renewal without waiting for natural token expiry. No traces or credentials are saved.

## Where to make a change

| Task | Start here | Behaviour to preserve |
|---|---|---|
| Add a navigation entry | [Navigation](../src/components/layout/navigation.tsx) and [route matching](../src/lib/navigation.ts) | The URL drives selection, including Back and Forward. Nested details keep their parent active. Similar prefixes must stay distinct. |
| Change mobile navigation | [Sheet](../src/components/ui/sheet.tsx) | Radix manages dialog focus and Escape. Drawer links close the sheet on activation. Check focus restoration. |
| Adjust colours or spacing | [Global tokens](../src/app/globals.css), [Card](../src/components/ui/card.tsx), [Badge](../src/components/ui/badge.tsx) and [cn](../src/lib/utils.ts) | Pass defaults before caller classes. Preserve forwarded HTML attributes such as `id` and `hidden`. Use labels alongside colour. |
| Change recovery actions | [PageHeader and Placeholder](../src/components/layout/page-header.tsx) | The default link returns to the overview. Unknown projects link to published research. |
| Handle waiting or failure | [Loading](../src/app/loading.tsx), [error](../src/app/error.tsx) and [not found](../src/app/not-found.tsx) | Announce waiting, offer retry for unexpected failures and provide a route back for missing pages. Keep a successful empty result distinct from a failed request. |

### Data rules to carry forward

The initial import is complete. Anonymous access was verified after publication for three projects, 15 configurations, 26 runs and 48 checkpoints. The dry run checks local files only. Never replay the initial import over existing data. Review subsequent changes against the stored rows using project slug, configuration slug, run number and checkpoint type.

Run `npm run seed:dry-run` to validate all three [Google Sheets extracts](DATA_IMPORT.md) as one offline batch. The original project is the default. Each tactical system owns its baseline and run assignments. Review changes to the source and update fixture expectations together. The owner excluded the automation trial.

- Keep observations, means and deltas at full precision until display. The formatter removes floating-point noise before rounding decimal ties away from zero. For example, the Farke final xG values 46.62 and 45.65 average 46.135 and display as 46.14. Run `npm test -- -t "rounds historical"` for six regression cases.
- Only `null` means a metric was not recorded. A truthiness check also rejects zero and would misreport a goalless result.
- The actual, expected and neutral variants control presentation. A higher value can be detrimental for metrics such as goals conceded.
- Historical and synthetic projects stay separate. Provenance identifies the source. Publication controls visibility. The local fixture is unpublished and must never become a fallback for a failed public query.
- Runs 5 and 8 contain final club totals after dismissal. Their earlier January figures illustrate why checkpoint eligibility matters. Run 22 was measured at dismissal. It contributes only to January. Preserve its source status alongside the normalised dismissal.

See [data import](DATA_IMPORT.md) and [comparison rules](REQUIREMENTS.md#comparison-rules-authoritative) for the calculation rules.

## Verify a change

Run these commands from the repository root. The [CI workflow](../.github/workflows/ci.yml) runs the offline checks and production build. Browser checks require a configured app. [Playwright](../playwright.config.ts) normally starts a dev server on port 3139. If this checkout is already running in development at `http://localhost:3000`, set `$env:PLAYWRIGHT_REUSE_DEV = "1"` before the browser suite to avoid a second dev lock. Clear it with `Remove-Item Env:PLAYWRIGHT_REUSE_DEV` afterwards.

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
| [Research tests](../tests/unit/research.test.ts) | A missing observation changed a denominator, or a dismissal changed a mean. |
| [Research journeys](../tests/e2e/research.spec.ts) | With the published historical data configured, check the chart, keyboard disclosure, filters, refresh, details and invalid links. |

Run `npm test -- research` for offline analytics checks. Use `npm run test:e2e -- tests/e2e/research.spec.ts` with the settings above for read-only browser checks.

## Release verification

Use the [release checklist](DEPLOYMENT.md) and [test matrix](TESTING.md). Run a separate staging checkout with its own ignored `.env.local` and matching staging URL and publishable key. Verify the project reference first. Do not start a staging check against an already running research server. The interactive scripts target 127.0.0.1 on port 3000. Stop any conflicting development server first.

1. Start the isolated app on port 3000. Keep a published synthetic control and an unpublished one, each with a configuration, run and checkpoints. Test as anonymous, signed-in visitor and owner separately.
2. Run `npm run test:non-admin` with the confirmed visitor and `npm run test:refresh` with the owner. Each opens a fresh browser for manual login.
3. Repeat the direct API checks with a publishable client under each identity. Read back the records as owner. A successful request affecting zero rows can still mean access was denied. Check both checkpoints and the run after a deliberately invalid second checkpoint.
4. Publish and hide a disposable project. Check the public overview and direct detail URL while signed in as owner. An unavailable streamed page can return HTTP 200. Inspect the heading and returned content as well as the status.

**Session expiry.** In staging, open a run editor, clear the browser session and submit an edit. Expect a redirect to sign-in. Check the original scores from a separate owner session to verify that no change persisted.
