-- One RPC call is one transaction. Any exception rolls back all three writes.
create function public.save_run(p_run jsonb, p_checkpoints jsonb)
returns uuid language plpgsql security invoker set search_path = ''
as $$
declare
  r public.runs;
  c public.checkpoints;
  item jsonb;
  field text;
  val jsonb;
  seen text[] := '{}';
begin
  if not public.is_admin() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if jsonb_typeof(p_run) is distinct from 'object'
     or jsonb_typeof(p_checkpoints) is distinct from 'array' then
    raise exception 'Invalid save payload';
  end if;
  if not (p_run ?& array['project_id','run_number','status'])
     or jsonb_array_length(p_checkpoints) > 2 then
    raise exception 'Invalid run or checkpoint count';
  end if;

  for field, val in select * from jsonb_each(p_run) loop
    if field in ('id','project_id','configuration_id','status','source_status',
                 'dismissal_note','notes','experiment_comparison','interpretation','source_reference') then
      if jsonb_typeof(val) not in ('string','null') then raise exception 'Invalid run field'; end if;
    elsif field = 'run_number' then
      if jsonb_typeof(val) <> 'number' or val::text !~ '^[1-9][0-9]*$' then
        raise exception 'Invalid run number';
      end if;
    elsif field = 'relegated' then
      if jsonb_typeof(val) not in ('boolean','null') then raise exception 'Invalid relegation flag'; end if;
    else
      raise exception 'Unknown run field';
    end if;
  end loop;

  if p_run ? 'id' then
    -- Serialise concurrent edits before checking the combined checkpoint state.
    select * into r from public.runs
      where id = (p_run->>'id')::uuid and project_id = (p_run->>'project_id')::uuid
      for update;
    if not found then raise exception 'Run unavailable in this project'; end if;
    r := jsonb_populate_record(r, p_run);
    update public.runs set
      run_number = r.run_number, configuration_id = r.configuration_id, status = r.status,
      source_status = r.source_status, relegated = r.relegated, dismissal_note = r.dismissal_note,
      notes = r.notes, experiment_comparison = r.experiment_comparison,
      interpretation = r.interpretation, source_reference = r.source_reference
    where id = r.id;
  else
    r := jsonb_populate_record(null::public.runs, p_run);
    insert into public.runs(project_id, configuration_id, run_number, status, source_status,
      relegated, dismissal_note, notes, experiment_comparison, interpretation, source_reference)
    values (r.project_id, r.configuration_id, r.run_number, r.status, r.source_status,
      r.relegated, r.dismissal_note, r.notes, r.experiment_comparison, r.interpretation, r.source_reference)
    returning id into r.id;
  end if;

  for item in select value from jsonb_array_elements(p_checkpoints) loop
    if jsonb_typeof(item) <> 'object' or not (item ?& array['checkpoint_type','label']) then
      raise exception 'Invalid checkpoint';
    end if;
    -- Never accept caller-selected row identities for a checkpoint.
    item := item - 'id' - 'run_id';
    for field, val in select * from jsonb_each(item) loop
      if field in ('checkpoint_type','label','notes') then
        if jsonb_typeof(val) not in ('string','null') then raise exception 'Invalid checkpoint field'; end if;
      elsif field = 'contains_post_dismissal' then
        if jsonb_typeof(val) <> 'boolean' then raise exception 'Invalid dismissal flag'; end if;
      elsif field in ('goals_for','goals_against','points','league_position','matches_played') then
        if val <> 'null' and (jsonb_typeof(val) <> 'number' or val::text !~ '^[0-9]+$') then
          raise exception 'Expected a non-negative integer';
        end if;
      elsif field in ('xg','xga','xpoints') then
        if val <> 'null' and (jsonb_typeof(val) <> 'number' or val::text !~ '^[0-9]+([.][0-9]{1,4})?$') then
          raise exception 'Expected a non-negative decimal with up to four places';
        end if;
      else
        raise exception 'Unknown checkpoint field';
      end if;
    end loop;
    if item->>'checkpoint_type' = any(seen) then raise exception 'Duplicate checkpoint'; end if;
    seen := array_append(seen, item->>'checkpoint_type');

    -- Preserve omitted fields on edits. Explicit JSON null clears nullable observations.
    select * into c from public.checkpoints
      where run_id = r.id and checkpoint_type = item->>'checkpoint_type';
    c := jsonb_populate_record(c, item);
    insert into public.checkpoints(run_id, checkpoint_type, label, contains_post_dismissal,
      points, goals_for, goals_against, xg, xga, xpoints, league_position, matches_played, notes)
    values (r.id, c.checkpoint_type, c.label, coalesce(c.contains_post_dismissal,false),
      c.points, c.goals_for, c.goals_against, c.xg, c.xga, c.xpoints, c.league_position, c.matches_played, c.notes)
    on conflict (run_id, checkpoint_type) do update set
      label = excluded.label, contains_post_dismissal = excluded.contains_post_dismissal,
      points = excluded.points, goals_for = excluded.goals_for, goals_against = excluded.goals_against,
      xg = excluded.xg, xga = excluded.xga, xpoints = excluded.xpoints,
      league_position = excluded.league_position, matches_played = excluded.matches_played, notes = excluded.notes;
  end loop;

  if r.status = 'completed' and not exists (
    select 1 from public.checkpoints where run_id = r.id and checkpoint_type = 'final'
    and num_nonnulls(points,goals_for,goals_against,xg,xga,xpoints,league_position,matches_played) > 0
  ) then raise exception 'Completed runs require recorded final data'; end if;
  if r.status = 'planned' and exists (select 1 from public.checkpoints where run_id = r.id) then
    raise exception 'Planned runs cannot have checkpoints';
  end if;
  if exists (select 1 from public.checkpoints where run_id = r.id and
    ((contains_post_dismissal and r.status <> 'sacked') or
     (r.status = 'sacked' and checkpoint_type = 'final' and not contains_post_dismissal))) then
    raise exception 'Inconsistent dismissal status';
  end if;
  return r.id;
exception
  when data_exception or integrity_constraint_violation then
    raise exception 'Invalid run or checkpoint values' using errcode = '22000';
end;
$$;

revoke all on function public.save_run(jsonb,jsonb) from public, anon;
grant execute on function public.save_run(jsonb,jsonb) to authenticated;
