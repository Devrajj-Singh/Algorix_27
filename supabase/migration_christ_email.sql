-- =============================================================================
-- ALGORIX'27 — Incremental Migration: Enforce *.christuniversity.in emails
-- Safe to run on an existing live Supabase database (no tables dropped!).
-- Paste into: Supabase Dashboard -> SQL Editor -> Run
-- =============================================================================

-- 1. Enforce *.christuniversity.in on future team_members rows (NOT VALID keeps any old test rows intact)
alter table public.team_members drop constraint if exists team_members_christ_email_check;
alter table public.team_members
  add constraint team_members_christ_email_check
  check (email ~* '^[^@\s]+@([a-z0-9-]+\.)*christuniversity\.in$') not valid;

-- 2. Update atomic register_team() RPC to strictly enforce *.christuniversity.in for all 3 members
create or replace function public.register_team(
  p_team_name text,
  p_members jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_auth_email text;
  v_settings public.event_settings%rowtype;
  v_count integer;
  v_clean_name text := btrim(coalesce(p_team_name, ''));
  v_team_id uuid;
  v_team_code text;
  v_attempt integer := 0;
  v_m jsonb;
  v_idx integer;
  v_email text;
  v_roll text;
  v_role text;
  v_emails text[] := '{}';
  v_rolls text[] := '{}';
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'Please sign in before registering your team.';
  end if;

  select lower(btrim(email)) into v_auth_email from auth.users where id = v_uid;
  if v_auth_email is null or v_auth_email = '' then
    raise exception 'Your account does not have a valid email address.';
  end if;
  if v_auth_email !~ '^[^@\s]+@([a-z0-9-]+\.)*christuniversity\.in$' then
    raise exception 'Only official .christuniversity.in email IDs can register a team.';
  end if;

  select * into v_settings from public.event_settings where id = 1 for update;
  if not found or not v_settings.registration_open then
    raise exception 'Registration is currently closed.';
  end if;

  select count(*)::integer into v_count from public.teams where status <> 'disqualified';
  if v_settings.max_teams is not null and v_count >= v_settings.max_teams then
    raise exception 'Registration has reached the maximum team capacity.';
  end if;

  if exists (select 1 from public.teams where leader_user_id = v_uid) then
    raise exception 'This account has already registered a team.';
  end if;

  if char_length(v_clean_name) < 2 or char_length(v_clean_name) > 40 then
    raise exception 'Team name must be between 2 and 40 characters.';
  end if;

  if p_members is null or jsonb_typeof(p_members) <> 'array' or jsonb_array_length(p_members) <> 3 then
    raise exception 'Exactly 3 team members are required.';
  end if;

  for v_idx in 0..2 loop
    v_m := p_members -> v_idx;
    v_email := lower(btrim(coalesce(v_m ->> 'email', '')));
    v_roll := lower(btrim(coalesce(v_m ->> 'roll_number', '')));
    v_role := coalesce(nullif(btrim(v_m ->> 'pass_role'), ''), 'Builder');

    if char_length(btrim(coalesce(v_m ->> 'full_name', ''))) < 2 then
      raise exception 'Member % full name is required.', v_idx + 1;
    end if;
    if v_email !~ '^[^@\s]+@([a-z0-9-]+\.)*christuniversity\.in$' then
      raise exception 'Member % must use an official .christuniversity.in email ID.', v_idx + 1;
    end if;
    if v_idx = 0 and v_email <> v_auth_email then
      raise exception 'Member 1 (Team Leader) email must match your signed-in account email (%).', v_auth_email;
    end if;
    if v_email = any(v_emails) then
      raise exception 'All 3 team members must have distinct email addresses.';
    end if;
    if v_roll = any(v_rolls) then
      raise exception 'All 3 team members must have distinct registration/roll numbers.';
    end if;
    if char_length(regexp_replace(coalesce(v_m ->> 'phone', ''), '\D', '', 'g')) < 10 then
      raise exception 'Member % phone number must have at least 10 digits.', v_idx + 1;
    end if;
    if char_length(btrim(coalesce(v_m ->> 'roll_number', ''))) < 2 then
      raise exception 'Member % registration/roll number is required.', v_idx + 1;
    end if;
    if char_length(btrim(coalesce(v_m ->> 'department', ''))) < 1 then
      raise exception 'Member % department/programme is required.', v_idx + 1;
    end if;
    if char_length(btrim(coalesce(v_m ->> 'year_of_study', ''))) < 1 then
      raise exception 'Member % year of study is required.', v_idx + 1;
    end if;
    if v_role not in ('Builder', 'Architect', 'Designer') then
      raise exception 'Member % pass role must be Builder, Architect, or Designer.', v_idx + 1;
    end if;

    v_emails := array_append(v_emails, v_email);
    v_rolls := array_append(v_rolls, v_roll);
  end loop;

  loop
    v_attempt := v_attempt + 1;
    v_team_code := 'AX27-' || upper(encode(extensions.gen_random_bytes(3), 'hex'));
    exit when not exists (select 1 from public.teams where team_code = v_team_code);
    if v_attempt > 10 then
      raise exception 'Could not allocate unique team code. Please retry.';
    end if;
  end loop;

  insert into public.teams (team_code, team_name, leader_user_id, leader_email)
  values (v_team_code, v_clean_name, v_uid, v_auth_email)
  returning id into v_team_id;

  for v_idx in 0..2 loop
    v_m := p_members -> v_idx;
    insert into public.team_members (
      team_id, slot, is_leader, full_name, email, phone, roll_number, department, year_of_study, pass_role
    ) values (
      v_team_id,
      (v_idx + 1)::smallint,
      v_idx = 0,
      btrim(v_m ->> 'full_name'),
      lower(btrim(v_m ->> 'email')),
      btrim(v_m ->> 'phone'),
      btrim(v_m ->> 'roll_number'),
      btrim(v_m ->> 'department'),
      btrim(v_m ->> 'year_of_study'),
      coalesce(nullif(btrim(v_m ->> 'pass_role'), ''), 'Builder')
    );
  end loop;

  select jsonb_build_object(
    'id', t.id,
    'team_code', t.team_code,
    'team_name', t.team_name,
    'leader_email', t.leader_email,
    'status', t.status,
    'created_at', t.created_at,
    'members', (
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
    )
  ) into v_result
  from public.teams t
  where t.id = v_team_id;

  return v_result;

exception
  when unique_violation then
    if sqlerrm like '%team_name_normalized%' then
      raise exception 'A team with that name is already registered.';
    elsif sqlerrm like '%email_normalized%' then
      raise exception 'One of the teammate emails is already registered in another team.';
    elsif sqlerrm like '%roll_number_normalized%' then
      raise exception 'One of the registration/roll numbers is already registered in another team.';
    elsif sqlerrm like '%leader_user_id%' then
      raise exception 'This account has already registered a team.';
    else
      raise exception 'Duplicate registration detected. Please verify team name, emails, and roll numbers.';
    end if;
end;
$$;
