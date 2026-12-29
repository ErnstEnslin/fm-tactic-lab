# Release checklist

Use the [README](../README.md) for Node 24 and npm setup. Review [release gates](TESTING.md) before each release. The existing personal GitHub repository and hosted research database are already populated.

## Environment boundaries

- Keep research read-only during verification. Use a separate checkout or isolated server for staging. Verify the project name, URL and matching publishable key before any writes. Restart after changing environment settings.
- Staging contains synthetic records only. Use two confirmed staging accounts and disable public sign-ups. Add only the verified owner UUID to the membership table. Never copy production users or secrets.
- The Supabase connector assigned new timestamps to the two staging migrations. Compare migration names and SQL before any future CLI work. Do not replay migrations based on a timestamp mismatch.
- Keep local credentials in ignored files. Never include test logins in a build, README or deployment. Stop temporary servers before running Playwright again if they use its output directory.

## Fresh Supabase setup
1. Create separate personal Supabase project (dev/staging recommended, production separately if practical). Local option requires Docker and Supabase CLI; use `npx supabase init` and `npx supabase start` once prerequisites available. Review local vs remote explicitly.
2. Apply reviewed migrations (local reset only for disposable local DB; never reset production). When ready and explicitly approved, authenticate CLI, link correct project and use its migration workflow (e.g. `npx supabase db push` after reviewing migration status; confirm target first). Alternatively use SQL editor transaction for reviewed initial migration; keep migration history in sync, don't apply same SQL twice.
3. From Supabase project settings, use matching project URL and publishable key. .env.example contains placeholders only:
```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```
Copy to `.env.local` and use the matching project values. The [configuration validator](../src/lib/supabase/config.ts) requires a key starting with `sb_publishable_`. Legacy anon JWTs fail validation. Never set a secret/service-role key as NEXT_PUBLIC, commit credentials, or place admin password in source. Ignore .env* except .env.example.
4. Disable user self-signups, create owner in Auth Users dashboard, insert the actual UUID into admin_users via SQL editor:
```sql
insert into public.admin_users(user_id) values ('REPLACE-WITH-VERIFIED-OWNER-UUID');
```
Only owners receive membership. Keep self-registration disabled. Set site URL and allowed redirects to actual URLs when relevant; no broad wildcards in production. Never publish owner credentials.
5. After a schema change, confirm the linked project before running `npm run db:types`. Review the generated types and run `npm run typecheck`.
6. Use synthetic records to test published and private visibility. Run the [security matrix](TESTING.md) with real sign-ins. The initial historical import is complete.

## GitHub

1. Review the diff and untracked files, including new screenshots and workflow files. Run the [release checks](TESTING.md) locally.
2. After owner approval, push the feature branch and open a pull request targeting `main`. The first feature-branch push alone does not trigger [CI](../.github/workflows/ci.yml). Opening the pull request triggers the `verify` job. Check the result and record browser checks separately before merging.
3. A failing check blocks a merge only when repository rules require it. A push to `main` runs CI again.
4. Before making the repository public, review all remote branches, author and committer details, historical files and Actions logs. Removing a file from the current tree leaves earlier versions in history. Public visibility and deployment require separate approval.

## Vercel
- Import the GitHub repository as a Next.js project using Node 24 and the npm lockfile. Set the two public variables above separately for each environment. Production uses the research project. Preview uses isolated staging. Redeploy after environment changes.
- Confirm public reads, RLS and admin protection before exposing the app. Validate the deployment hostname, Auth redirects, cookies and preview access controls. Keep mutation tests in staging.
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
