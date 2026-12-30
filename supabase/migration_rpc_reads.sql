-- =============================================================================
-- ALGORIX'27 — Migration: Reliable RPC Readers & Explicit Table Grants
-- Safe to run on your live Supabase database (keeps all existing teams & admins).
-- Paste into: Supabase Dashboard -> SQL Editor -> Run
-- =============================================================================

-- 1. Ensure authenticated clients have base SELECT privilege (RLS still protects rows)
grant select on public.event_settings to anon, authenticated;
grant select on public.teams, public.team_members to authenticated;

-- 2. Leader-safe team fetcher (replaces nested PostgREST join on /register/)
create or replace function public.get_my_team()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  if v_uid is null then
    return null;
  end if;

  select jsonb_build_object(
    'id', t.id,
    'team_code', t.team_code,
    'team_name', t.team_name,
    'leader_email', t.leader_email,
    'status', t.status,
    'created_at', t.created_at,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.id,
        'slot', m.slot,
        'is_leader', m.is_leader,
        'full_name', m.full_name,
        'email', m.email,
        'phone', m.phone,
        'roll_number', m.roll_number,
        'department', m.department,
        'year_of_study', m.year_of_study,
        'pass_role', m.pass_role
      ) order by m.slot)
      from public.team_members m
      where m.team_id = t.id
    ), '[]'::jsonb)
  ) into v_result
  from public.teams t
  where t.leader_user_id = v_uid
  limit 1;

  return v_result;
end;
$$;

-- 3. Admin-only team list fetcher (replaces nested PostgREST join on /admin/)
create or replace function public.admin_list_teams()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required.';
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', t.id,
      'team_code', t.team_code,
      'team_name', t.team_name,
      'leader_email', t.leader_email,
      'status', t.status,
      'created_at', t.created_at,
      'members', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', m.id,
          'slot', m.slot,
          'is_leader', m.is_leader,
          'full_name', m.full_name,
          'email', m.email,
          'phone', m.phone,
          'roll_number', m.roll_number,
          'department', m.department,
          'year_of_study', m.year_of_study,
          'pass_role', m.pass_role
        ) order by m.slot)
        from public.team_members m
        where m.team_id = t.id
      ), '[]'::jsonb)
    ) order by t.created_at desc
  ), '[]'::jsonb) into v_result
  from public.teams t;

  return v_result;
end;
$$;

revoke all on function public.get_my_team() from public;
grant execute on function public.get_my_team() to authenticated;

revoke all on function public.admin_list_teams() from public;
grant execute on function public.admin_list_teams() to authenticated;
