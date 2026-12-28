# Architecture

## Stack and decisions
Next.js App Router, React, TypeScript strict mode, Tailwind CSS, shadcn/ui source components, Recharts, Lucide React, Supabase PostgreSQL/Auth (supabase-js and @supabase/ssr), Zod, Vitest, Playwright, ESLint, npm, GitHub, Vercel. Use stable compatible package releases verified at scaffold time; pin lockfile and Node LTS compatible with installed Next. No separate Express service, ORM, Redux, custom auth, background worker or external football API. A small domain model and repositories handle public reads. One application service coordinates owner run edits.

## Proposed tree
```
src/
  app/
    layout.tsx globals.css
    (public)/
      layout.tsx page.tsx
      experiments/page.tsx
      experiments/[runId]/page.tsx
      compare/page.tsx
      methodology/page.tsx
      about/page.tsx
      loading.tsx error.tsx
    login/page.tsx
    admin/
      layout.tsx page.tsx
      runs/new/page.tsx
      runs/[id]/page.tsx
      projects/page.tsx
      configurations/page.tsx
      actions.ts
  components/
    ui/                 # shadcn primitives
    layout/
    analytics/
    experiments/
    admin/
    states/
  lib/
    supabase/{server,browser,session}.ts
    auth/require-admin.ts
    data/{projects,admin}.ts
    services/runs.ts
    domain/{metrics,selection,editor}.ts
  types/database.ts
  proxy.ts              # if installed Next version supports proxy.ts; otherwise middleware.ts
supabase/migrations/
data/brentford-historical.json
data/brentford-farke.json
data/brentford-hzu.json
scripts/seed.ts           # optional offline/owner import helper; no secrets committed
tests/unit/
tests/e2e/
docs/
AGENTS.md CLAUDE.md README.md
.env.example
```

Route groups do not affect URLs. If scaffold chooses root app/ instead, consistently adapt entire tree and alias. Avoid duplicate middleware/proxy. Server components query via typed server data functions. For public reads use an anonymous server client (no session, publishable key) or explicit publication filter on all queries. Authenticated reads/writes use SSR session client. Public pages can fetch fresh project data per request initially; avoid caching until measured. Any future caching must not share private data; invalidate after changes.

## Data flow
1. Public request -> server route parses project/run and filter parameters -> repository selects project + related configurations/runs/checkpoints (explicit columns), handles errors, converts DB numeric values into finite JS numbers or null -> pure domain calculations -> server-rendered content and serialisable arrays to chart/filter clients.
2. Client selects metric/checkpoint/configurations -> pure domain function recomputes from same project dataset; update URL query using router or form for shareability (MVP require project/checkpoint/metric, compare selection optional). No hidden API key/proprietary data in payload. Keep related filter state together; derive values rather than duplicating state.
3. Owner requests use the session client without shared caching. The layout, private read entry points and submission action each call requireAdmin. Project and configuration forms use Zod and direct repository calls. The [run service](../src/lib/services/runs.ts) checks existing checkpoint types, validates both stages with the domain parser and submits one save_run call through the repository. The database enforces RLS and transaction rollback. Successful writes revalidate the layout and redirect to the saved record.
4. Seed import is one-off owner task from reviewed fixture. Production routes read Supabase, not static seed JSON; seed fixture is allowed in tests and temporary UI scaffold only. No silent fallback to fixture on DB errors.

## Domain interfaces
Define explicit types (generated DB row types plus cleaned domain types). A Project carries provenance; Run includes config name/id and status; Checkpoint has nullable metric fields and post-dismissal boolean. Convert DB numeric strings if encountered, non-finite conversion is data error; null stays null. Metric definitions use keys points, xpoints, goalsFor, goalsAgainst, xg, xga, gd, xgd, label, unit, displayDecimals and better direction. Functions:
- `metricValue(checkpoint, key): number | null`
- `eligible(run, checkpointType): boolean` (per requirements; metric null filtering separate)
- `summariseMetric(runs, checkpointType, key): {mean:number|null,n:number,totalRuns:number,min:number|null,max:number|null}`
- `compareConfigurations(project, runs, configIds, checkpointType, key): ComparisonRow[]` (baseline reference independent of selected config ids)
- `overviewKpis(projectRuns, configs): ...`
- display format preserves zero, uses em dash/Not recorded for null. Round only on display. Include post-dismissal display path separate from eligibility; never accidentally change default comparison.

Use deterministic ordering by run_number; stable IDs for Recharts keys. Preload project data (small research dataset); paginate run lists later if measured need, don't ship cross-project data to client. No direct browser writes except auth if necessary. URL params validated with Zod enumerations, bound comparison selections.

## Performance, security and maintainability
Use server components for layout/static pages and read-heavy lists, client components for chart and interactive filters/forms. Give chart containers explicit min height and responsive width. Avoid overfetch; one bounded project dataset. Use loading/error.tsx and notFound for invalid IDs. Generic server errors to users; log no secrets or auth tokens. Use framework environment handling, validate at server access rather than module import if build must work without secrets. Do not allow arbitrary HTML in notes; render plain text. Do not expose unpublished project even to admin through public endpoints. Prevent open redirects. Keep session and queries server-only where appropriate.

## Sources for implementation
[App Router](https://nextjs.org/docs/app), [TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript), [shadcn/ui Next.js](https://ui.shadcn.com/docs/installation/next), [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs), [Recharts](https://recharts.org/), [Vercel GitHub](https://vercel.com/docs/git/vercel-for-github). Confirm version-specific syntax before implementing.
