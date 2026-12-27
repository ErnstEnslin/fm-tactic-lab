# Local setup and release checklist

These instructions are for the implementation phase. Nothing has been provisioned or deployed. Use personal accounts, equipment and repository. Verify current platform quotas/pricing and terms before selecting a hosted plan; no paid service assumed.

## Windows development
Install a current supported Node.js LTS, npm and Git. Use PowerShell or VS Code terminal; confirm `node -v`, `npm -v`, `git --version`. Choose Node version supported by installed Next release and Vercel.

Scaffold in a new empty parent (do not scaffold over docs):
```sh
npx create-next-app@latest fm-tactic-lab
cd fm-tactic-lab
```
Choose TypeScript, ESLint, App Router, Tailwind, src/ directory, @/* alias and npm; avoid experimental features for MVP. If scaffold supplies AGENTS.md, preserve useful generated framework guidance and merge with our instructions, not overwrite unnoticed. Copy this pack into repo root. Set Node engines and commit lockfile. Initialise shadcn as per current CLI:
```sh
npx shadcn@latest init
npx shadcn@latest add card button badge table select sheet input label alert
npm install @supabase/supabase-js @supabase/ssr zod recharts lucide-react
npm install -D vitest @playwright/test
```
Adapt packages to existing scaffold; no duplicates. Configure Vitest and Playwright tests/scripts; use installed version docs. Dev server `npm run dev`. Default local URL http://localhost:3000. Follow actual error messages if config differs.

## Supabase setup
1. Create separate personal Supabase project (dev/staging recommended, production separately if practical). Local option requires Docker and Supabase CLI; use `npx supabase init` and `npx supabase start` once prerequisites available. Review local vs remote explicitly.
2. Apply reviewed migrations (local reset only for disposable local DB; never reset production). When ready and explicitly approved, authenticate CLI, link correct project and use its migration workflow (e.g. `npx supabase db push` after reviewing migration status; confirm target first). Alternatively use SQL editor transaction for reviewed initial migration; keep migration history in sync, don't apply same SQL twice.
3. From Supabase project settings, use matching project URL and publishable key. .env.example contains placeholders only:
```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```
Copy to .env.local and set local/dev values. If using a project that only has legacy anon key, use the public anon key consistently as the publishable-equivalent variable after confirming SDK compatibility. Never set a secret/service-role key as NEXT_PUBLIC, commit credentials, or place admin password in source. Ignore .env* except .env.example.
4. Disable user self-signups, create owner in Auth Users dashboard, insert the actual UUID into admin_users via SQL editor:
```sql
insert into public.admin_users(user_id) values ('REPLACE-WITH-VERIFIED-OWNER-UUID');
```
Use owner account only; no exposed admin registration. Set site URL and allowed redirects to actual URLs when relevant; no broad wildcards in production. Never publish owner credentials.
5. Generate database types with CLI against actual schema (e.g. `npx supabase gen types typescript --local` for local schema; for linked use documented linked option). Save to src/types/database.ts, commit generated types. On Windows ensure UTF-8 output. 
6. Validate fixture, seed approved target unpublished, verify counts and RLS, then set published=true after review. Staging integration tests must not mutate production data. Verify public read using anon token.

## GitHub
Create new personal repository (initially private until reviewed). Exclude .env*, .next, node_modules, test output, original workbook, credentials and AI session logs. Include verified fixture, docs, migrations, test source, lockfile, README. Review `git status` and tracked diff. Use personal git identity, not work email if unwanted. Commit in small phases. After review and authorisation, push and make public. Example for new empty remote:
```sh
git add .
git commit -m "Build FM Tactic Lab foundation"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/fm-tactic-lab.git
git push -u origin main
```
If scaffold already initialised git/remotes, inspect before adding. Never force push. CI should run npm ci, lint, typecheck, unit tests and build with non-secret build configuration; separate staging integration/Playwright workflow if available. Use GitHub secret storage only where needed; no service key in public repo.

## Vercel
- Import GitHub repository through Vercel as Next.js project, choose correct root and Node version, use npm lockfile. Add public env variables above for correct environment (Production points to production, Preview to staging where available). Don't connect writable preview admin to production DB without reason. Redeploy after env changes.
- Confirm Supabase public read/RLS and admin protection before exposing app. Validate correct deployment hostname, auth redirects if applicable, cookies, and environment settings. If using one database for MVP, disable preview admin mutations or restrict preview access; avoid production integration tests.
- Check build logs and runtime errors, incognito desktop/mobile public dashboard, /compare, run details, project filters and owner sign-in/out. Verify secret scan and use read-only smoke tests on real production. Confirm live link and GitHub link in README/About; do not claim successful deployment until observed.
- To undo app release, use Vercel rollback to previous known good deployment; database changes are separate and may require forward-fix migration/backups. Keep migrations backward compatible where practical, export research data before risky edits.

## Portfolio README checklist
Product summary, screenshot(s) from actual working UI, live URL, tech stack, architecture diagram, setup steps, data provenance and limitations, test commands/results, RLS/auth design, independent fan project disclaimer, planned features and your actual contributions/AI workflow. Avoid claiming synthetic stats are genuine or unsupported security/completeness claims. Public demo works without credentials; no demo admin password.

## Official references
- https://nextjs.org/docs/app
- https://ui.shadcn.com/docs/installation/next
- https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys
- https://vercel.com/docs/git/vercel-for-github
- https://vercel.com/docs/environment-variables
- https://vitest.dev/guide/
- https://playwright.dev/docs/intro
