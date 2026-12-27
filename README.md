# FM Tactic Lab

Independent Football Manager simulation research dashboard. A portfolio demonstration of React, Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase PostgreSQL/Auth, GitHub and Vercel. Public visitors explore real test results without accounts; the owner manages data in a protected admin area.

## Start here

See the [developer guide](docs/DEVELOPER_GUIDE.md) for the implementation.

1. Read [requirements](docs/REQUIREMENTS.md) and [design system](docs/DESIGN_SYSTEM.md).
2. Read [architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md) and [data import](docs/DATA_IMPORT.md).
3. Install dependencies and run the application as described in the developer guide.
4. Follow the [testing guide](docs/TESTING.md).

The checked-in seed fixture `data/brentford-historical.json` is a structured extraction of the provided workbook; it is not fabricated. The original workbook is private. Keep it privately as an audit source. Future demo data must live in a separate synthetic project. Do not apply a live migration or publish the repository until its data and secrets have been reviewed.

## MVP finish line

- Public overview, run browser/details, configuration comparison, methodology and about pages.
- Mobile-friendly dark football-analytics style; usable charts and accessible tables.
- Real historical results; missing values and post-dismissal warnings handled correctly.
- Owner-only login, create/edit runs and checkpoints, create/edit configurations; no public registration.
- RLS and server-side authorisation tested, plus automated analytics tests and production build.
- Public personal GitHub repo + Vercel URL, honest README/screenshots and portfolio walkthrough.
