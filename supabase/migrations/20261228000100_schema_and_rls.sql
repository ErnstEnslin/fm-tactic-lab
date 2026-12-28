create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) > 0),
  club text not null check (length(btrim(club)) > 0),
  game_version text not null check (length(btrim(game_version)) > 0),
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
  xg numeric(12,4) check (xg >= 0 and xg <> 'NaN'),
  xga numeric(12,4) check (xga >= 0 and xga <> 'NaN'),
  xpoints numeric(12,4) check (xpoints >= 0 and xpoints <> 'NaN'),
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
