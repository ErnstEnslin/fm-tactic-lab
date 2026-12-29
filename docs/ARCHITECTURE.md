# Architecture

## Stack and decisions
Next.js App Router, React, TypeScript strict mode, Tailwind CSS, shadcn/ui source components, Recharts, Lucide React, Supabase PostgreSQL/Auth (supabase-js and @supabase/ssr), Zod, Vitest, Playwright, ESLint, npm, GitHub, Vercel. Use Node 24 and the committed npm lockfile. No separate Express service, ORM, Redux, custom auth, background worker or external football API. A small domain model and repositories handle public reads. One application service coordinates owner run edits.

## Public research

1. [App Router pages](../src/app) use Server Components. The [URL helpers](../src/lib/research-url.ts) keep default filters out of shared links. Changing a filter requests new server-rendered results.
2. The [public repository](../src/lib/data/projects.ts) reads published projects and loads one selected dataset. Its [anonymous client](../src/lib/supabase/server.ts) never inherits the owner's session. The application uses explicit fields and preserves missing observations.
3. [Metric functions](../src/lib/domain/metrics.ts) compute eligible observations, summaries and directions. A recorded zero contributes to the mean. Missing values do not. The baseline remains independent of the [comparison selection](../src/lib/domain/selection.ts).
4. [Analytics components](../src/components/analytics) render the results with interactive filters, Recharts and accessible tables. The post-dismissal toggle changes the descriptive chart only. Historical fixtures support offline tests and never replace unavailable live data.

## Owner writes

[Session handling](../src/proxy.ts) refreshes cookies. The [owner guard](../src/lib/auth/require-admin.ts) checks identity and membership at protected entry points. Private requests use the session client without shared caching.

[Server Actions](../src/app/admin/actions.ts) validate submissions. Project and configuration edits use direct writes. The [run service](../src/lib/services/runs.ts) coordinates [validation](../src/lib/domain/editor.ts) and the [repository](../src/lib/data/admin.ts) sends the run and both checkpoints to one transactional database function. Successful saves revalidate the layout and redirect to the saved record.

## Verification

See the [database contract](DATABASE.md), [developer guide](DEVELOPER_GUIDE.md) and [testing guide](TESTING.md) for access policies, examples and release checks.
