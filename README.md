# FM Tactic Lab

The application shell, database and protected sign-in are implemented. The analytics dashboard and editor are planned. No public deployment.

Independent Football Manager simulation research dashboard. A portfolio demonstration of React, Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase PostgreSQL/Auth, GitHub and Vercel. Public visitors explore real test results without accounts; the owner manages data in a protected admin area.

## Start here

See the [developer guide](docs/DEVELOPER_GUIDE.md) for the implementation.

The [developer guide](docs/DEVELOPER_GUIDE.md) covers local environment settings, hosted type generation and opt-in authentication checks.

1. Read [requirements](docs/REQUIREMENTS.md) and [design system](docs/DESIGN_SYSTEM.md).
2. Read [architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md) and [data import](docs/DATA_IMPORT.md).
3. Use Node 24 and run `npm ci` then `npm run dev`. The preview works without credentials. See the developer guide for Supabase settings.
4. Follow the [testing guide](docs/TESTING.md).

Three unpublished [historical extracts](docs/DATA_IMPORT.md) follow the owner-reviewed Brentford Google Sheets tracker. Run `npm run seed:dry-run` to validate all three offline. Keep source files private and review all notes before publishing. Import and publication require separate approval.

## MVP finish line

- Public overview, run browser/details, configuration comparison, methodology and about pages.
- Mobile-friendly dark football-analytics style; usable charts and accessible tables.
- Real historical results; missing values and post-dismissal warnings handled correctly.
- Owner-only login, create/edit runs and checkpoints, create/edit configurations; no public registration.
- RLS and server-side authorisation tested, plus automated analytics tests and production build.
- Public personal GitHub repo + Vercel URL, honest README/screenshots and portfolio walkthrough.
