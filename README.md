# FM Tactic Lab

Overview, Experiments and Compare read published Supabase projects. Methodology and About explain the research and its limitations. The owner can manage projects, configurations, runs, checkpoints and publication. No public deployment.

Independent Football Manager simulation research dashboard. A portfolio demonstration of React, Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase PostgreSQL/Auth, GitHub and Vercel. Visitors explore published results without an account. The [owner desk](docs/DEVELOPER_GUIDE.md#owner-desk) uses a private Supabase session and row-level security. Use a separate staging project for write tests.

## Start here

See the [developer guide](docs/DEVELOPER_GUIDE.md) for the implementation.

The [developer guide](docs/DEVELOPER_GUIDE.md) covers local environment settings, hosted type generation and opt-in authentication checks.

1. Read [requirements](docs/REQUIREMENTS.md) and [design system](docs/DESIGN_SYSTEM.md).
2. Read [architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md) and [data import](docs/DATA_IMPORT.md).
3. Use Node 24, run `npm ci`, configure the public Supabase settings in the developer guide, then run `npm run dev`.
4. Follow the [testing guide](docs/TESTING.md).

Three local [historical extracts](docs/DATA_IMPORT.md) follow the owner-reviewed Brentford Google Sheets tracker. Run `npm run seed:dry-run` to validate all three offline. Keep source files private and review all notes before publishing. All three hosted projects are published. The fixtures retain unpublished import defaults. Do not replay the import.

## MVP finish line

- Public overview, run browser/details, configuration comparison, methodology and about pages.
- Mobile-friendly dark football-analytics style; usable charts and accessible tables.
- Real historical results; missing values and post-dismissal warnings handled correctly.
- Owner-only login, create/edit runs and checkpoints, create/edit configurations; no public registration.
- RLS and server-side authorisation tested, plus automated analytics tests and production build.
- Public personal GitHub repo + Vercel URL, honest README/screenshots and portfolio walkthrough.
