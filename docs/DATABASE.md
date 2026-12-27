# Database and security specification

Use Supabase PostgreSQL migrations in `supabase/migrations/`, version-controlled. This is a proposed initial schema, not a migration that has been applied. Use UUIDs internally, stable slugs/run numbers externally. Seed with the supplied JSON; no app runtime uses the secret/service-role key. One project = one dataset and test context; create new project if game version, club or experimental conditions differ substantially. A configuration can reference the baseline within that context through its is_baseline flag; run stores only its configuration ID, plus project ID to enforce same-project constraints.

## Entity map

```mermaid
erDiagram
  PROJECTS ||--o{ CONFIGURATIONS : contains
  PROJECTS ||--o{ RUNS : contains
  CONFIGURATIONS o|--o{ RUNS : tested_in
  RUNS ||--o{ CHECKPOINTS : records
  AUTH_USERS ||--o| ADMIN_USERS : allowlisted
```

## Initial migration blueprint (SQL)

Use in a fresh project; don't modify an existing unrelated Supabase database. The migration below establishes tables, indexes, constraints, RLS and explicit grants. Implement the atomic save RPC separately as specified below. Generated types should reflect the actual migrated schema.

```sql
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) > 0),
  club text not null check (length(btrim(club)) > 0),
  game_version text not null,
  league text,
  season text,
  provenance text not null check (provenance in ('historical','synthetic')),
  methodology text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.configurations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(btrim(name)) > 0),
  is_baseline boolean not null default false,
  changed_instructions text,
  notes text,
  unique(project_id, slug),
  unique(project_id, id)
);
create unique index one_baseline_per_project
  on public.configurations(project_id) where is_baseline;

create table public.runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete restrict,
  configuration_id uuid,
  run_number integer not null check (run_number > 0),
  status text not null check (status in ('planned','in_progress','partial','completed','sacked','abandoned')),
  source_status text,
  relegated boolean, -- null = unknown
  dismissal_note text, -- e.g. '21 March' where year unknown
  notes text,
  experiment_comparison text,
  interpretation text,
  source_reference text,
  created_at timestamptz not null default now(),
  unique(project_id, run_number),
  foreign key(project_id, configuration_id)
    references public.configurations(project_id, id) on delete restrict,
  check (configuration_id is not null or status in ('planned','abandoned'))
);
create index runs_config_idx on public.runs(configuration_id);

create table public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.runs(id) on delete restrict,
  checkpoint_type text not null check (checkpoint_type in ('january','final')),
  label text not null check (length(btrim(label)) > 0),
  contains_post_dismissal boolean not null default false,
  points integer check (points >= 0),
  goals_for integer check (goals_for >= 0),
  goals_against integer check (goals_against >= 0),
  xg numeric(12,4) check (xg >= 0),
  xga numeric(12,4) check (xga >= 0),
  xpoints numeric(12,4) check (xpoints >= 0),
  league_position integer check (league_position > 0),
  matches_played integer check (matches_played >= 0),
  notes text,
  unique(run_id, checkpoint_type),
  check (league_position is null or checkpoint_type = 'final')
);
-- GD and xGD intentionally computed, not stored.
-- unique indexes cover project-scoped lists and run checkpoints.
create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.projects enable row level security;
alter table public.configurations enable row level security;
alter table public.runs enable row level security;
alter table public.checkpoints enable row level security;
alter table public.admin_users enable row level security;

-- Limit exposure, including default grants in Supabase.
revoke all on public.projects, public.configurations, public.runs,
  public.checkpoints, public.admin_users from public, anon, authenticated;
grant select on public.projects, public.configurations, public.runs, public.checkpoints
  to anon, authenticated;
grant insert, update on public.projects, public.configurations, public.runs, public.checkpoints
  to authenticated;
grant select on public.admin_users to authenticated;

create policy admin_self on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));
-- The function uses caller privileges and the self-only RLS policy.
create function public.is_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists(select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Separate anon-safe public policies: no unauthenticated call to is_admin.
create policy projects_public on public.projects for select to anon, authenticated
  using (published);
create policy configurations_public on public.configurations for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.published));
create policy runs_public on public.runs for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.published));
create policy checkpoints_public on public.checkpoints for select to anon, authenticated
  using (exists (select 1 from public.runs r join public.projects p on p.id = r.project_id
    where r.id = run_id and p.published));

-- Admin policies are permissive OR policies; role membership is required at DB level.
do $$
declare t text;
begin
  foreach t in array array['projects','configurations','runs','checkpoints'] loop
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_admin()))',
      t || '_admin_read', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.is_admin()))',
      t || '_admin_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t || '_admin_update', t);
  end loop;
end $$;
```

No delete grants in MVP. Owner should mark run abandoned or unpublish project rather than destroy history. Project scope is immutable for existing runs/configurations in the editor; do not silently transfer provenance. Database cross-project FK prevents mismatched assignments. Do not permit changing provenance of an already populated project through app forms; create a separate project instead. SQL constraints alone do not enforce cross-table eligibility; the UI and aggregate function enforce the stricter analytics rules.

### Atomic save contract
Implement `public.save_run(p_run jsonb, p_checkpoints jsonb)` returning uuid, as a SECURITY INVOKER PL/pgSQL function with explicit search_path and qualified table names. Revoke execute from public/anon; grant to authenticated. Check `public.is_admin()` at start. Validate caller-supplied JSON types, allowed keys and required fields, explicit casts; no dynamic SQL. Existing ID -> UPDATE only (fail if row absent or project differs); no ID -> INSERT. Reject a duplicate checkpoint type, unexpected checkpoint keys or more than two entries. Use INSERT ... ON CONFLICT(run_id, checkpoint_type) DO UPDATE with explicit column list; ignore caller checkpoint IDs/run IDs and bind saved run ID. Omitted checkpoint stays unchanged; intentionally empty fields can be saved as null instead of deleting. Enforce completed status requires a recorded final checkpoint (app/RPC), planned cannot have saved observations, sacked final rows must be flagged post-dismissal (unless owner has explicitly recorded a pre-dismissal final, which MVP disallows). Check both existing and submitted checkpoint state, reject invalid combinations transactionally. On any violation raise a useful generic exception; no sensitive details. Return saved run ID. Entire function executed within one transaction, including run and checkpoint updates. Test invalid second checkpoint rolls back first checkpoint and run. Direct DB writes by administrator remain trusted but import review must enforce these domain rules too.

Use simple server actions for project/config changes, with strict Zod schemas; baseline change must not create two flags (MVP reject second baseline, clear previous in separate step or add atomic switch later). For project creation, provenance locked once created. Check ownership at action start, then rely on RLS. The database is authoritative, not UI.

## Auth and publication
- Provision owner through Supabase dashboard Auth; disable public sign-ups; insert user's verified UUID in admin_users using SQL editor as project administrator. Never store owner password or UUID in public fixture.
- Anonymous key/publishable key is intentionally public. Use Supabase SSR cookie/session utilities per installed Next version; verify identity using getClaims()/getUser() for protected pages/actions, never trust getSession() alone. Check own admin_users row for app-level guard. Unauthenticated -> login; non-admin -> access denied.
- Public queries must explicitly require published project even if viewer is authenticated as owner. Unpublished records may only appear in admin. Keep authenticated routes out of shared caching; validate redirects and preserve refreshed cookies.
- RLS also protects direct PostgREST queries from normal users; test anon, authenticated non-admin and admin, using distinct clients/tokens (not service role). No privileged key for web app or client.
- All fields in a published project (including notes and source_reference) are intentionally public. Review notes for privacy before publish; no user emails/auth IDs in public tables. Do not include source library IDs or filesystem paths in seed.
- Future custom checkpoints / Data Hub: add explicit fields or normalised metric definitions and observations in a migration after confirming real units and collection procedure. Do not use a speculative untyped JSON blob in MVP.

References: [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [API keys](https://supabase.com/docs/guides/getting-started/api-keys), [SSR clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs).
