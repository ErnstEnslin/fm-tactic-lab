# FM Tactic Lab developer guide

FM Tactic Lab helps visitors explore football simulation results. The owner records those results separately. **Phase 1** provides the application shell, a development preview and automated tests. The public dashboard, database and authenticated editor are still planned.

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

The remaining routes are placeholders. Anyone can visit the current admin URLs. They contain no private data or write operations. A visible sign-in link, a hidden control or an environment check cannot authorise a request.

## Where to make a change

| Task | Start here | Behaviour to preserve |
|---|---|---|
| Add a navigation entry | [Navigation](../src/components/layout/navigation.tsx) and [route matching](../src/lib/navigation.ts) | The URL drives selection, including Back and Forward. Nested details keep their parent active. Similar prefixes must stay distinct. |
| Change mobile navigation | [Sheet](../src/components/ui/sheet.tsx) | Radix manages dialog focus and Escape. Drawer links close the sheet on activation. Check focus restoration. |
| Adjust colours or spacing | [Global tokens](../src/app/globals.css), [Card](../src/components/ui/card.tsx), [Badge](../src/components/ui/badge.tsx) and [cn](../src/lib/utils.ts) | Pass defaults before caller classes. Preserve forwarded HTML attributes such as `id` and `hidden`. Use labels alongside colour. |
| Change recovery actions | [PageHeader and Placeholder](../src/components/layout/page-header.tsx) | The default link returns to the overview. Both overview fallbacks supply a destination explicitly to avoid a self-link. |
| Handle waiting or failure | [Loading](../src/app/loading.tsx), [error](../src/app/error.tsx) and [not found](../src/app/not-found.tsx) | Announce waiting, offer retry for unexpected failures and provide a route back for missing pages. Keep a successful empty result distinct from a failed request. |

### Data rules to carry forward

- Only `null` means a metric was not recorded. A truthiness check also rejects zero and would misreport a goalless result.
- The actual, expected and neutral variants control presentation. A higher value can be detrimental for metrics such as goals conceded.
- Historical and synthetic projects stay separate. Provenance identifies the source. Publication controls visibility. The local fixture is unpublished and must never become a fallback for a failed public query.
- Runs 5 and 8 contain final club totals after dismissal. Their earlier January figures illustrate why checkpoint eligibility matters. Run 9 has January observations despite the original planned label. Preserve the original label alongside the normalised status.

See [data import](DATA_IMPORT.md) and [comparison rules](REQUIREMENTS.md#comparison-rules-authoritative) before implementing calculations. The preview guard is limited to one layout example. Shared eligibility and aggregation functions are planned for Phase 3.

## Verify a change

Run these commands from the repository root. Stop any `next dev` process for this checkout before the browser suite. [Playwright](../playwright.config.ts) launches its own development server on port 3139 and both processes would share the same development lock.

```powershell
npm run lint
npm run typecheck
npm run test
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:e2e
npm run build
```

The channel setting selects installed Edge for this PowerShell session. For Playwright Chromium, leave the channel unset and install the browser with `npx playwright install chromium` if needed. Append `-- --headed` to the browser test command to watch interactions.

| Suite | What a failure can reveal |
|---|---|
| [Metric tests](../tests/unit/metrics.test.tsx) | A zero became missing, a warning lost its text or a variant received the wrong class. Static markup checks cannot establish visual contrast. |
| [Navigation tests](../tests/unit/navigation.test.ts) | A pathname matched an unrelated prefix. Add a row to the parameterised cases when fixing a routing edge case. |
| [Shell tests](../tests/e2e/shell.spec.ts) | Page overflow, broken skip navigation or lost drawer focus. Review generated screenshots in `test-results/` at 375 and 1440 pixels. |
| [Panel tests](../tests/e2e/preview-information.spec.ts) | A keyboard action failed, toggles shared state or a collapsed panel disappeared from the DOM. |

When the real overview replaces the preview, update the preview-specific tests in the same change. Preserve checks for keyboard access, independent controls and meaningful data disclosure where those behaviours remain.
