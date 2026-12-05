-- Assemble v1 Schema, Foreign-Key Indexes, RLS, Realtime & Token-Verified RPCs

-- 1. Unexposed private schema for SHA-256 token hashes (never readable via Data API)
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.hash_token(p_token text)
returns text
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.encode(
    pg_catalog.sha256(pg_catalog.convert_to(coalesce(p_token, ''), 'UTF8')),
    'hex'
  );
$$;

revoke all on function private.hash_token(text) from public, anon, authenticated;

-- 2. Public tables
create table if not exists public.outings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 3 and 80),
  title text not null check (char_length(btrim(title)) between 2 and 80),
  template_type text not null check (
    template_type in (
      'beach',
      'movie',
      'restaurant',
      'get-together',
      'party',
      'game-outing',
      'picnic',
      'custom'
    )
  ),
  accent_color text not null check (
    accent_color in (
      'teal',
      'indigo',
      'coral',
      'amber',
      'rose',
      'cobalt',
      'sage',
      'slate',
      'red'
    )
  ),
  status text not null default 'planning' check (
    status in ('planning', 'confirmed', 'completed')
  ),
  is_room_locked boolean not null default false,
  enabled_blocks text[] not null default array['date_poll', 'place_poll', 'bring_list', 'notes']::text[],
  confirmed_date text check (confirmed_date is null or char_length(confirmed_date) <= 120),
  confirmed_location text check (confirmed_location is null or char_length(confirmed_location) <= 160),
  notes text not null default '' check (char_length(notes) <= 1000),
  host_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  outing_id uuid not null references public.outings(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  avatar_color text not null default 'teal' check (
    avatar_color in (
      'teal',
      'indigo',
      'coral',
      'amber',
      'rose',
      'cobalt',
      'sage',
      'slate',
      'red'
    )
  ),
  rsvp_status text not null default 'going' check (
    rsvp_status in ('going', 'maybe', 'out')
  ),
  is_host boolean not null default false,
  joined_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  outing_id uuid not null references public.outings(id) on delete cascade,
  kind text not null check (kind in ('date', 'place')),
  label text not null check (char_length(btrim(label)) between 1 and 120),
  details text check (details is null or char_length(details) <= 200),
  url text check (
    url is null or (char_length(url) <= 500 and url ~* '^https?://')
  ),
  is_locked boolean not null default false,
  created_by uuid references public.participants(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  outing_id uuid not null references public.outings(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  participant_id uuid not null references public.participants(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (option_id, participant_id)
);

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  outing_id uuid not null references public.outings(id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 80),
  claimed_by uuid references public.participants(id) on delete set null,
  is_done boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  outing_id uuid not null references public.outings(id) on delete cascade,
  participant_id uuid not null references public.participants(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);

-- 3. Private secret tables (defense-in-depth RLS enabled, zero policies = zero direct access)
create table if not exists private.outing_secrets (
  outing_id uuid primary key references public.outings(id) on delete cascade,
  host_token_hash text not null
);

create table if not exists private.participant_secrets (
  participant_id uuid primary key references public.participants(id) on delete cascade,
  guest_token_hash text not null
);

alter table private.outing_secrets enable row level security;
alter table private.participant_secrets enable row level security;

-- 4. Foreign-key & lookup indexes (every FK indexed)
create index if not exists outings_host_user_id_idx on public.outings (host_user_id);
create index if not exists participants_outing_id_idx on public.participants (outing_id);
create index if not exists participants_user_id_idx on public.participants (user_id);
create index if not exists poll_options_outing_id_idx on public.poll_options (outing_id);
create index if not exists poll_options_created_by_idx on public.poll_options (created_by);
create index if not exists poll_votes_outing_id_idx on public.poll_votes (outing_id);
create index if not exists poll_votes_option_id_idx on public.poll_votes (option_id);
create index if not exists poll_votes_participant_id_idx on public.poll_votes (participant_id);
create index if not exists checklist_items_outing_id_idx on public.checklist_items (outing_id);
create index if not exists checklist_items_claimed_by_idx on public.checklist_items (claimed_by);
create index if not exists comments_outing_id_idx on public.comments (outing_id);
create index if not exists comments_participant_id_idx on public.comments (participant_id);

-- 5. Row-Level Security & Read Grants (writes happen exclusively through token-verified RPCs)
alter table public.outings enable row level security;
alter table public.participants enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.checklist_items enable row level security;
alter table public.comments enable row level security;

grant usage on schema public to anon, authenticated;
grant select on
  public.outings,
  public.participants,
  public.poll_options,
  public.poll_votes,
  public.checklist_items,
  public.comments
to anon, authenticated;

create policy outings_select_policy on public.outings
  for select to anon, authenticated using (true);

create policy participants_select_policy on public.participants
  for select to anon, authenticated using (true);

create policy poll_options_select_policy on public.poll_options
  for select to anon, authenticated using (true);

create policy poll_votes_select_policy on public.poll_votes
  for select to anon, authenticated using (true);

create policy checklist_items_select_policy on public.checklist_items
  for select to anon, authenticated using (true);

create policy comments_select_policy on public.comments
  for select to anon, authenticated using (true);

-- Full replica identity on tables that broadcast DELETE / filtered UPDATE events
alter table public.poll_votes replica identity full;
alter table public.checklist_items replica identity full;

-- 6. Enable Supabase Realtime publication for all 6 room tables
alter publication supabase_realtime add table
  public.outings,
  public.participants,
  public.poll_options,
  public.poll_votes,
  public.checklist_items,
  public.comments;

-- 7. Internal authorization helpers (private schema, never callable directly by clients)
create or replace function private.assert_host(p_outing_id uuid, p_host_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected text;
begin
  if p_host_token is null or char_length(p_host_token) < 4 then
    raise exception 'Invalid host credentials' using errcode = '42501';
  end if;

  select host_token_hash into v_expected
  from private.outing_secrets
  where outing_id = p_outing_id;

  if v_expected is null or v_expected <> private.hash_token(p_host_token) then
    raise exception 'Unauthorized host action' using errcode = '42501';
  end if;
end;
$$;

create or replace function private.assert_participant(
  p_outing_id uuid,
  p_participant_id uuid,
  p_guest_token text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected text;
  v_actual_outing uuid;
begin
  if p_guest_token is null or char_length(p_guest_token) < 4 then
    raise exception 'Invalid participant session' using errcode = '42501';
  end if;

  select p.outing_id, s.guest_token_hash
  into v_actual_outing, v_expected
  from public.participants p
  join private.participant_secrets s on s.participant_id = p.id
  where p.id = p_participant_id;

  if v_actual_outing is null
     or v_actual_outing <> p_outing_id
     or v_expected <> private.hash_token(p_guest_token) then
    raise exception 'Unauthorized participant action' using errcode = '42501';
  end if;
end;
$$;

revoke all on function private.assert_host(uuid, text) from public, anon, authenticated;
revoke all on function private.assert_participant(uuid, uuid, text) from public, anon, authenticated;

-- 8. Public RPC endpoints (validated + token-checked)
create or replace function public.create_outing_room(
  p_slug text,
  p_title text,
  p_template_type text,
  p_accent_color text,
  p_enabled_blocks text[],
  p_starter_items text[],
  p_notes text,
  p_host_name text,
  p_host_token text,
  p_guest_token text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_outing_id uuid;
  v_participant_id uuid;
  v_item text;
  v_idx integer := 0;
begin
  if p_host_token is null or char_length(p_host_token) < 12 then
    raise exception 'Host token too short' using errcode = '22023';
  end if;
  if p_guest_token is null or char_length(p_guest_token) < 12 then
    raise exception 'Guest token too short' using errcode = '22023';
  end if;
  if coalesce(array_length(p_enabled_blocks, 1), 0) < 1 then
    raise exception 'At least one block must be enabled' using errcode = '22023';
  end if;

  insert into public.outings (
    slug,
    title,
    template_type,
    accent_color,
    enabled_blocks,
    notes
  )
  values (
    btrim(p_slug),
    btrim(p_title),
    p_template_type,
    p_accent_color,
    p_enabled_blocks,
    coalesce(btrim(p_notes), '')
  )
  returning id into v_outing_id;

  insert into private.outing_secrets (outing_id, host_token_hash)
  values (v_outing_id, private.hash_token(p_host_token));

  insert into public.participants (
    outing_id,
    display_name,
    avatar_color,
    rsvp_status,
    is_host
  )
  values (
    v_outing_id,
    btrim(p_host_name),
    p_accent_color,
    'going',
    true
  )
  returning id into v_participant_id;

  insert into private.participant_secrets (participant_id, guest_token_hash)
  values (v_participant_id, private.hash_token(p_guest_token));

  if p_starter_items is not null and ('bring_list' = any(p_enabled_blocks)) then
    foreach v_item in array p_starter_items loop
      if v_idx < 25 and char_length(btrim(v_item)) > 0 then
        insert into public.checklist_items (outing_id, label, sort_order)
        values (v_outing_id, btrim(v_item), v_idx);
        v_idx := v_idx + 1;
      end if;
    end loop;
  end if;

  return jsonb_build_object(
    'outing_id', v_outing_id,
    'slug', btrim(p_slug),
    'host_participant_id', v_participant_id
  );
end;
$$;

create or replace function public.verify_outing_session(
  p_outing_id uuid,
  p_host_token text default null,
  p_participant_id uuid default null,
  p_guest_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_host boolean := false;
  v_valid_participant uuid := null;
  v_host_participant uuid := null;
begin
  if p_host_token is not null and char_length(p_host_token) >= 4 then
    select exists (
      select 1
      from private.outing_secrets
      where outing_id = p_outing_id
        and host_token_hash = private.hash_token(p_host_token)
    ) into v_is_host;
  end if;

  if p_participant_id is not null and p_guest_token is not null then
    select p.id into v_valid_participant
    from public.participants p
    join private.participant_secrets s on s.participant_id = p.id
    where p.id = p_participant_id
      and p.outing_id = p_outing_id
      and s.guest_token_hash = private.hash_token(p_guest_token);
  end if;

  -- If recovering via host link on a new device, return the host participant record
  if v_is_host and v_valid_participant is null then
    select id into v_host_participant
    from public.participants
    where outing_id = p_outing_id and is_host = true
    limit 1;
  end if;

  return jsonb_build_object(
    'is_host', v_is_host,
    'valid_participant_id', v_valid_participant,
    'host_participant_id', v_host_participant
  );
end;
$$;

create or replace function public.recover_host_participant_session(
  p_outing_id uuid,
  p_host_token text,
  p_new_guest_token text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_host_id uuid;
begin
  perform private.assert_host(p_outing_id, p_host_token);

  if p_new_guest_token is null or char_length(p_new_guest_token) < 12 then
    raise exception 'Guest token too short' using errcode = '22023';
  end if;

  select id into v_host_id
  from public.participants
  where outing_id = p_outing_id and is_host = true
  limit 1;

  if v_host_id is not null then
    insert into private.participant_secrets (participant_id, guest_token_hash)
    values (v_host_id, private.hash_token(p_new_guest_token))
    on conflict (participant_id)
    do update set guest_token_hash = excluded.guest_token_hash;
  end if;

  return v_host_id;
end;
$$;

create or replace function public.join_outing_room(
  p_outing_id uuid,
  p_display_name text,
  p_avatar_color text,
  p_guest_token text,
  p_rejoin_participant_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_locked boolean;
  v_participant_id uuid;
  v_is_host boolean;
begin
  if p_guest_token is null or char_length(p_guest_token) < 12 then
    raise exception 'Invalid session token' using errcode = '22023';
  end if;

  select is_room_locked into v_locked
  from public.outings
  where id = p_outing_id;

  if v_locked is null then
    raise exception 'Outing not found' using errcode = 'P0002';
  end if;

  if v_locked then
    raise exception 'This outing room is locked by the host' using errcode = '42501';
  end if;

  if p_rejoin_participant_id is not null then
    select id, is_host into v_participant_id, v_is_host
    from public.participants
    where id = p_rejoin_participant_id and outing_id = p_outing_id;

    if v_participant_id is null then
      raise exception 'Participant not found' using errcode = 'P0002';
    end if;

    if v_is_host then
      raise exception 'Use the private Host Recovery Link to rejoin as host' using errcode = '42501';
    end if;

    insert into private.participant_secrets (participant_id, guest_token_hash)
    values (v_participant_id, private.hash_token(p_guest_token))
    on conflict (participant_id)
    do update set guest_token_hash = excluded.guest_token_hash;

    return v_participant_id;
  end if;

  insert into public.participants (
    outing_id,
    display_name,
    avatar_color,
    rsvp_status,
    is_host
  )
  values (
    p_outing_id,
    btrim(p_display_name),
    p_avatar_color,
    'going',
    false
  )
  returning id into v_participant_id;

  insert into private.participant_secrets (participant_id, guest_token_hash)
  values (v_participant_id, private.hash_token(p_guest_token));

  return v_participant_id;
end;
$$;

create or replace function public.update_participant_rsvp(
  p_outing_id uuid,
  p_participant_id uuid,
  p_guest_token text,
  p_rsvp_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  update public.participants
  set rsvp_status = p_rsvp_status
  where id = p_participant_id and outing_id = p_outing_id;
end;
$$;

create or replace function public.add_outing_poll_option(
  p_outing_id uuid,
  p_participant_id uuid,
  p_guest_token text,
  p_kind text,
  p_label text,
  p_details text default null,
  p_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_option_id uuid;
  v_locked boolean;
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  select is_room_locked into v_locked from public.outings where id = p_outing_id;
  if v_locked then
    raise exception 'Room is locked' using errcode = '42501';
  end if;

  insert into public.poll_options (
    outing_id,
    kind,
    label,
    details,
    url,
    created_by
  )
  values (
    p_outing_id,
    p_kind,
    btrim(p_label),
    nullif(btrim(coalesce(p_details, '')), ''),
    nullif(btrim(coalesce(p_url, '')), ''),
    p_participant_id
  )
  returning id into v_option_id;

  -- Automatically cast creator's vote for their proposed option
  insert into public.poll_votes (outing_id, option_id, participant_id)
  values (p_outing_id, v_option_id, p_participant_id)
  on conflict (option_id, participant_id) do nothing;

  return v_option_id;
end;
$$;

create or replace function public.toggle_outing_poll_vote(
  p_outing_id uuid,
  p_option_id uuid,
  p_participant_id uuid,
  p_guest_token text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted uuid;
  v_opt_outing uuid;
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  select outing_id into v_opt_outing from public.poll_options where id = p_option_id;
  if v_opt_outing is null or v_opt_outing <> p_outing_id then
    raise exception 'Poll option not found' using errcode = 'P0002';
  end if;

  delete from public.poll_votes
  where option_id = p_option_id and participant_id = p_participant_id
  returning id into v_deleted;

  if v_deleted is not null then
    return false;
  end if;

  insert into public.poll_votes (outing_id, option_id, participant_id)
  values (p_outing_id, p_option_id, p_participant_id)
  on conflict (option_id, participant_id) do nothing;

  return true;
end;
$$;

create or replace function public.add_outing_checklist_item(
  p_outing_id uuid,
  p_participant_id uuid,
  p_guest_token text,
  p_label text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item_id uuid;
  v_next_order integer;
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  select coalesce(max(sort_order) + 1, 0) into v_next_order
  from public.checklist_items
  where outing_id = p_outing_id;

  insert into public.checklist_items (outing_id, label, claimed_by, sort_order)
  values (p_outing_id, btrim(p_label), null, v_next_order)
  returning id into v_item_id;

  return v_item_id;
end;
$$;

create or replace function public.toggle_checklist_claim(
  p_outing_id uuid,
  p_item_id uuid,
  p_participant_id uuid,
  p_guest_token text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current_claim uuid;
  v_next_claim uuid;
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  select claimed_by into v_current_claim
  from public.checklist_items
  where id = p_item_id and outing_id = p_outing_id
  for update;

  if not found then
    raise exception 'Checklist item not found' using errcode = 'P0002';
  end if;

  if v_current_claim is null then
    v_next_claim := p_participant_id;
  elsif v_current_claim = p_participant_id then
    v_next_claim := null;
  else
    raise exception 'Already claimed by another crew member' using errcode = '42501';
  end if;

  update public.checklist_items
  set claimed_by = v_next_claim,
      is_done = case when v_next_claim is null then false else is_done end
  where id = p_item_id;

  return v_next_claim;
end;
$$;

create or replace function public.toggle_checklist_done(
  p_outing_id uuid,
  p_item_id uuid,
  p_participant_id uuid,
  p_guest_token text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next boolean;
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  update public.checklist_items
  set is_done = not is_done,
      claimed_by = coalesce(claimed_by, p_participant_id)
  where id = p_item_id and outing_id = p_outing_id
  returning is_done into v_next;

  if v_next is null then
    raise exception 'Checklist item not found' using errcode = 'P0002';
  end if;

  return v_next;
end;
$$;

create or replace function public.update_outing_notes(
  p_outing_id uuid,
  p_participant_id uuid,
  p_guest_token text,
  p_notes text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  update public.outings
  set notes = coalesce(btrim(p_notes), '')
  where id = p_outing_id;
end;
$$;

create or replace function public.add_outing_comment(
  p_outing_id uuid,
  p_participant_id uuid,
  p_guest_token text,
  p_body text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_comment_id uuid;
begin
  perform private.assert_participant(p_outing_id, p_participant_id, p_guest_token);

  insert into public.comments (outing_id, participant_id, body)
  values (p_outing_id, p_participant_id, btrim(p_body))
  returning id into v_comment_id;

  return v_comment_id;
end;
$$;

create or replace function public.host_lock_poll_option(
  p_outing_id uuid,
  p_host_token text,
  p_option_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind text;
  v_label text;
  v_currently_locked boolean;
  v_next_locked boolean;
begin
  perform private.assert_host(p_outing_id, p_host_token);

  select kind, label, is_locked
  into v_kind, v_label, v_currently_locked
  from public.poll_options
  where id = p_option_id and outing_id = p_outing_id;

  if v_kind is null then
    raise exception 'Poll option not found' using errcode = 'P0002';
  end if;

  v_next_locked := not v_currently_locked;

  update public.poll_options
  set is_locked = case when id = p_option_id then v_next_locked else false end
  where outing_id = p_outing_id and kind = v_kind;

  if v_kind = 'date' then
    update public.outings
    set confirmed_date = case when v_next_locked then v_label else null end
    where id = p_outing_id;
  elsif v_kind = 'place' then
    update public.outings
    set confirmed_location = case when v_next_locked then v_label else null end
    where id = p_outing_id;
  end if;

  return v_next_locked;
end;
$$;

create or replace function public.host_set_outing_status(
  p_outing_id uuid,
  p_host_token text,
  p_status text,
  p_is_room_locked boolean default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_host(p_outing_id, p_host_token);

  update public.outings
  set status = p_status,
      is_room_locked = coalesce(p_is_room_locked, is_room_locked)
  where id = p_outing_id;
end;
$$;

-- Restrict RPC execute grants explicitly to anon & authenticated
grant execute on function
  public.create_outing_room(text, text, text, text, text[], text[], text, text, text, text),
  public.verify_outing_session(uuid, text, uuid, text),
  public.recover_host_participant_session(uuid, text, text),
  public.join_outing_room(uuid, text, text, text, uuid),
  public.update_participant_rsvp(uuid, uuid, text, text),
  public.add_outing_poll_option(uuid, uuid, text, text, text, text, text),
  public.toggle_outing_poll_vote(uuid, uuid, uuid, text),
  public.add_outing_checklist_item(uuid, uuid, text, text),
  public.toggle_checklist_claim(uuid, uuid, uuid, text),
  public.toggle_checklist_done(uuid, uuid, uuid, text),
  public.update_outing_notes(uuid, uuid, text, text),
  public.add_outing_comment(uuid, uuid, text, text),
  public.host_lock_poll_option(uuid, text, uuid),
  public.host_set_outing_status(uuid, text, text, boolean)
to anon, authenticated;


-- ============================================================================
-- v1.1 Optional User Accounts & Synced "My Assembles" (RLS-Isolated Ownership)
-- ============================================================================

drop index if exists public.outings_host_user_id_idx;
drop index if exists public.participants_user_id_idx;
alter table public.outings drop column if exists host_user_id;
alter table public.participants drop column if exists user_id;

create table if not exists public.account_outings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  outing_id uuid not null references public.outings(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  is_host boolean not null default false,
  last_opened_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, outing_id)
);

create index if not exists account_outings_user_id_idx
  on public.account_outings (user_id, last_opened_at desc);
create index if not exists account_outings_outing_id_idx
  on public.account_outings (outing_id);
create index if not exists account_outings_participant_id_idx
  on public.account_outings (participant_id);

alter table public.account_outings enable row level security;

revoke all on public.account_outings from anon;
grant select, delete on public.account_outings to authenticated;

create policy account_outings_select_own on public.account_outings
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy account_outings_delete_own on public.account_outings
  for delete to authenticated
  using ((select auth.uid()) = user_id);
