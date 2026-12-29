# FM Tactic Lab

[![CI](https://github.com/ErnstEnslin/fm-tactic-lab/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ErnstEnslin/fm-tactic-lab/actions/workflows/ci.yml)

Explore 26 Football Manager simulation runs across three Brentford tactic studies. Pick a checkpoint, inspect an individual run or compare configurations against their own baseline. The dashboard shows how many observations support each result.

**Release status** · Local application with published research data. Public deployment is pending. [Testing and release checks](docs/TESTING.md)

![Desktop overview showing four baseline runs averaging 60.25 points and 12 eligible finals](docs/images/overview-1440.png)

[View the mobile dashboard](docs/images/overview-375.png)

## Try the research

- **Overview** — Standard 4-2-3-1 has four completed baseline runs with 56, 57, 67 and 61 points. The baseline mean is 60.25.
- **Experiments** — Open run 5 to see why final club totals after dismissal need a warning. The January checkpoint was set after 19 matches. Missing observations stay missing.
- **Compare** — Standard width scored 49 points in one run, 11.25 below the baseline mean. Small samples and uncontrolled factors limit what this difference can tell us. Comparisons stay within a project.
- **Owner desk** — A provisioned owner manages private projects, configurations, runs and publication. There is no public registration flow.

![Compare shows Standard width at 49 points, 11.25 below the four-run baseline](docs/images/compare-1440.png)

## How it works

```mermaid
flowchart TD
  Visitor[Public URL and filters] --> Pages[Next.js Server Components]
  Pages --> Reads[Published reads with anonymous client]
  Reads --> DB[(Supabase PostgreSQL with RLS)]
  Reads --> Domain[Pure TypeScript calculations]
  Domain --> UI[React tables and Recharts]
  Owner[Owner form] --> Actions[Server Actions with Auth and Zod]
  Actions --> Service[Run service]
  Service --> RPC[Transactional save_run]
  RPC --> DB
  Actions --> Other[Project and configuration writes]
  Other --> DB
```

Next.js App Router renders the pages. Interactive controls update URL parameters so a comparison can be bookmarked. Tailwind CSS and shadcn/ui provide styling and controls. Supabase Auth identifies the user. Server checks and database row-level security enforce owner access independently.

## Run locally

1. Install Node.js 24 and run `npm ci`.
2. Copy `.env.example` to `.env.local`. Supply `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the same Supabase project. Never supply a service key.
3. For a fresh database, review the [setup guide](docs/DEPLOYMENT.md) and apply both [migrations](supabase/migrations) in order. Provision an owner as described in the setup guide. An empty database has no sample results.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000). In staging, sign in to create a synthetic project, add a baseline and record a run. Publish only reviewed test data.

The historical series come from the owner's Google Sheets tracker. [Data mapping](docs/DATA_IMPORT.md) explains exclusions and provenance. Fixtures support offline validation. Never replay the original import against the populated research database.

## Verification

[GitHub Actions](.github/workflows/ci.yml) checks pull requests targeting `main` and pushes to `main`. It runs the first six checks below with Node 24 and no Supabase credentials. Run the browser suite separately against a configured app.

```sh
npm run lint
npm run typecheck
npm test
npm run test:db
npm run seed:dry-run
npm run build
npm run test:e2e
```

The public Playwright journeys expect the published historical series. See the [developer guide](docs/DEVELOPER_GUIDE.md#verify-a-change) for Edge, server reuse and authentication checks. The local PostgreSQL suite simulates identities. Use [isolated staging](docs/TESTING.md) for real sessions and write tests.

## Project ownership

I ran the simulations, defined the research rules, selected the design and reviewed the implementation. My code contributions include metric variants, navigation matching, recovery links and additional tests. Codex assisted with code, tests, documentation and verification. The [developer guide](docs/DEVELOPER_GUIDE.md) traces decisions and limitations.

## Licence

The [MIT licence](LICENSE) covers the application source code, scripts, database migrations, tests and accompanying technical documentation.

The MIT grant excludes the following material, wherever it appears in this repository or the application:

- **Research data** — the [historical datasets](data/), simulation results, research notes and source annotations.
- **Original visual assets and branding** — the [floodlights illustration](public/floodlights.png), [dashboard screenshots](docs/images/), FM Tactic Lab name and wordmark.

For permission to reuse excluded material, contact the relevant rights holder. This notice does not claim ownership of facts or limit uses already permitted by law. Third-party software, fonts and other materials retain their own licences.

Independent fan-made analytics. Not affiliated with Sports Interactive or SEGA.
