-- =============================================================================
-- ALGORIX'27 — Supabase Free-Plan-Safe Schema, RLS & Atomic Registration RPCs
-- Paste this entire script into: Supabase Dashboard -> SQL Editor -> Run
--
-- FREE PLAN SAFETY HIGHLIGHTS:
-- - Zero Supabase Storage used (Team Passes are generated client-side).
-- - Zero built-in SMTP bottleneck when "Confirm email" is turned OFF.
-- - Single atomic register_team() RPC with FOR UPDATE lock prevents race conditions.
-- - Strict RLS: zero public reads on team/member emails or phone numbers.
-- - Separate admin_users table (never trusts user-editable auth metadata).
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- 1. Singleton event registration settings (Start/Stop + optional team cap)
create table if not exists public.event_settings (
  id smallint primary key default 1 check (id = 1),
  registration_open boolean not null default false,
  max_teams integer check (max_teams is null or max_teams > 0),
  notice text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.event_settings (id, registration_open, max_teams, notice)
values (1, false, null, '')
on conflict (id) do nothing;

-- 2. Trusted admin allow-list (managed ONLY in SQL Editor / service role)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Helper: true only when the authenticated user exists in public.admin_users
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- 3. Registered teams (exactly one team per leader auth account)
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  team_code text not null unique,
  team_name text not null check (char_length(btrim(team_name)) between 2 and 40),
  team_name_normalized text generated always as (lower(btrim(team_name))) stored unique,
  leader_user_id uuid not null unique references auth.users (id) on delete cascade,
  leader_email text not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'checked_in', 'disqualified')),
  created_at timestamptz not null default now()
);

create index if not exists idx_teams_created_at on public.teams (created_at desc);

-- 4. Team members (exactly 3 slots per team; globally unique email & roll number)
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  slot smallint not null check (slot in (1, 2, 3)),
  is_leader boolean not null default false,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 80),
  email text not null check (email ~* '^[^@\s]+@([a-z0-9-]+\.)*christuniversity\.in$'),
  email_normalized text generated always as (lower(btrim(email))) stored unique,
  phone text not null check (char_length(regexp_replace(phone, '\D', '', 'g')) between 10 and 15),
  roll_number text not null check (char_length(btrim(roll_number)) between 2 and 30),
  roll_number_normalized text generated always as (lower(btrim(roll_number))) stored unique,
  department text not null check (char_length(btrim(department)) between 1 and 60),
  year_of_study text not null check (char_length(btrim(year_of_study)) between 1 and 20),
  pass_role text not null default 'Builder' check (pass_role in ('Builder', 'Architect', 'Designer')),
  created_at timestamptz not null default now(),
  unique (team_id, slot)
);

create index if not exists idx_team_members_team_id on public.team_members (team_id);

-- 5. Enable Row Level Security on every table
alter table public.event_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;

-- Drop existing policies safely so this file can be re-run idempotently
drop policy if exists "event_settings_public_read" on public.event_settings;
drop policy if exists "event_settings_admin_update" on public.event_settings;
drop policy if exists "teams_select_own_or_admin" on public.teams;
drop policy if exists "teams_admin_update" on public.teams;
drop policy if exists "teams_admin_delete" on public.teams;
drop policy if exists "members_select_own_or_admin" on public.team_members;
drop policy if exists "members_admin_update" on public.team_members;
drop policy if exists "members_admin_delete" on public.team_members;

-- event_settings: public can see status only; only admins can update
create policy "event_settings_public_read"
  on public.event_settings for select
  to anon, authenticated
  using (id = 1);

create policy "event_settings_admin_update"
  on public.event_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- admin_users: zero direct policies (read solely via SECURITY DEFINER is_admin())

-- teams: leaders read ONLY their own row; admins read/manage all.
-- No direct INSERT policy: teams are created solely via atomic register_team() RPC.
create policy "teams_select_own_or_admin"
  on public.teams for select
  to authenticated
  using (auth.uid() = leader_user_id or public.is_admin());

create policy "teams_admin_update"
  on public.teams for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "teams_admin_delete"
  on public.teams for delete
  to authenticated
  using (public.is_admin());

-- team_members: leaders read ONLY members belonging to their own team; admins manage all.
create policy "members_select_own_or_admin"
  on public.team_members for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.teams t
      where t.id = team_id
        and t.leader_user_id = auth.uid()
    )
  );

create policy "members_admin_update"
  on public.team_members for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "members_admin_delete"
  on public.team_members for delete
  to authenticated
  using (public.is_admin());

-- 6. Public status RPC (returns count without exposing any team or personal data)
create or replace function public.get_registration_public_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.event_settings%rowtype;
  total_teams integer;
begin
  select * into s from public.event_settings where id = 1;
  select count(*)::integer into total_teams from public.teams where status <> 'disqualified';
  return jsonb_build_object(
    'registration_open', coalesce(s.registration_open, false),
    'max_teams', s.max_teams,
    'current_count', total_teams,
    'is_full', case when s.max_teams is not null then total_teams >= s.max_teams else false end,
    'notice', coalesce(s.notice, ''),
    'updated_at', s.updated_at
  );
end;
$$;

-- 6b. Leader-safe team fetcher (used by /register/ & header CTA)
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

-- 7. Atomic 1-Leader / 3-Member registration RPC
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

  -- Lock singleton settings row so simultaneous submissions cannot bypass closed state or max_teams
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

  -- Pre-validate all 3 member entries before inserting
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

  -- Generate unique team code AX27-XXXXXX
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

-- 8. Admin RPCs (all strictly guarded by public.is_admin())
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

create or replace function public.admin_set_registration(
  p_open boolean,
  p_max_teams integer,
  p_notice text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required.';
  end if;
  if p_max_teams is not null and p_max_teams <= 0 then
    raise exception 'Max teams must be a positive integer or empty.';
  end if;

  update public.event_settings
  set registration_open = p_open,
      max_teams = p_max_teams,
      notice = btrim(coalesce(p_notice, '')),
      updated_at = now()
  where id = 1;

  return public.get_registration_public_status();
end;
$$;

create or replace function public.admin_set_team_status(
  p_team_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required.';
  end if;
  if p_status not in ('confirmed', 'checked_in', 'disqualified') then
    raise exception 'Invalid team status.';
  end if;
  update public.teams set status = p_status where id = p_team_id;
end;
$$;

create or replace function public.admin_delete_team(p_team_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required.';
  end if;
  delete from public.teams where id = p_team_id;
end;
$$;

create or replace function public.admin_verify_pass(p_team_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_code text := upper(btrim(coalesce(p_team_code, '')));
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required.';
  end if;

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
  where upper(t.team_code) = v_code;

  return v_result;
end;
$$;

-- 9. Explicit grants
grant select on public.event_settings to anon, authenticated;
grant select on public.teams, public.team_members to authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.get_registration_public_status() from public;
grant execute on function public.get_registration_public_status() to anon, authenticated;

revoke all on function public.get_my_team() from public;
grant execute on function public.get_my_team() to authenticated;

revoke all on function public.register_team(text, jsonb) from public;
grant execute on function public.register_team(text, jsonb) to authenticated;

revoke all on function public.admin_list_teams() from public;
grant execute on function public.admin_list_teams() to authenticated;

revoke all on function public.admin_set_registration(boolean, integer, text) from public;
grant execute on function public.admin_set_registration(boolean, integer, text) to authenticated;

revoke all on function public.admin_set_team_status(uuid, text) from public;
grant execute on function public.admin_set_team_status(uuid, text) to authenticated;

revoke all on function public.admin_delete_team(uuid) from public;
grant execute on function public.admin_delete_team(uuid) to authenticated;

revoke all on function public.admin_verify_pass(text) from public;
grant execute on function public.admin_verify_pass(text) to authenticated;
