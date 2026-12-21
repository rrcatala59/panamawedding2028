-- ============================================================================
-- Migration: 003_wedding_households_and_extras.sql
-- Project:   panamawedding2028.com (shared Supabase project: `expatlifepanama`)
-- Purpose:   Unifies household RSVPs, per-event responses, registry hub, and
--            top announcement banner strictly under `wedding_`-prefixed tables
--            so nothing collides with existing `expatlifepanama` tables and
--            guest PII remains protected behind RLS + scoped RPCs.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. wedding_site_banner (public read, admin write)
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_site_banner (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default false,
  message_en text not null default '',
  message_es text not null default '',
  link_url text,
  link_label text,
  updated_at timestamptz not null default now()
);

alter table public.wedding_site_banner enable row level security;

drop policy if exists "wedding_site_banner_public_select" on public.wedding_site_banner;
create policy "wedding_site_banner_public_select"
  on public.wedding_site_banner
  for select
  to anon, authenticated
  using (true);

drop policy if exists "wedding_site_banner_admin_insert" on public.wedding_site_banner;
create policy "wedding_site_banner_admin_insert"
  on public.wedding_site_banner
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "wedding_site_banner_admin_update" on public.wedding_site_banner;
create policy "wedding_site_banner_admin_update"
  on public.wedding_site_banner
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

insert into public.wedding_site_banner (id, enabled, message_en, message_es)
values (
  1,
  true,
  'Book flights early to lock in dry-season rates — Copa Airlines BOS → PTY fills fast.',
  'Reserva tus vuelos con anticipación — Copa Airlines BOS → PTY se llena rápido en temporada seca.'
)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. wedding_registry_items (public read, admin write)
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_registry_items (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  category text,
  external_url text,
  image_url text,
  price numeric(10, 2),
  is_claimed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.wedding_registry_items enable row level security;

drop policy if exists "wedding_registry_items_public_select" on public.wedding_registry_items;
create policy "wedding_registry_items_public_select"
  on public.wedding_registry_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "wedding_registry_items_admin_insert" on public.wedding_registry_items;
create policy "wedding_registry_items_admin_insert"
  on public.wedding_registry_items
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "wedding_registry_items_admin_update" on public.wedding_registry_items;
create policy "wedding_registry_items_admin_update"
  on public.wedding_registry_items
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_registry_items_admin_delete" on public.wedding_registry_items;
create policy "wedding_registry_items_admin_delete"
  on public.wedding_registry_items
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 3. wedding_households (admin-only direct access; public lookup via RPC)
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_households (
  id uuid primary key default gen_random_uuid(),
  household_name text not null unique,
  access_code text unique,
  max_plus_ones integer not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.wedding_households enable row level security;

drop policy if exists "wedding_households_admin_select" on public.wedding_households;
create policy "wedding_households_admin_select"
  on public.wedding_households
  for select
  to authenticated
  using (public.wedding_is_admin());

drop policy if exists "wedding_households_admin_insert" on public.wedding_households;
create policy "wedding_households_admin_insert"
  on public.wedding_households
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "wedding_households_admin_update" on public.wedding_households;
create policy "wedding_households_admin_update"
  on public.wedding_households
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_households_admin_delete" on public.wedding_households;
create policy "wedding_households_admin_delete"
  on public.wedding_households
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 4. Extend existing wedding_events, wedding_guests, and wedding_rsvps
-- ----------------------------------------------------------------------------

-- 4a. wedding_events: add venue_address, map_url, dress_code, sort_order
alter table public.wedding_events
  add column if not exists venue_address text,
  add column if not exists map_url text,
  add column if not exists dress_code text,
  add column if not exists sort_order integer not null default 0;

create index if not exists wedding_events_sort_order_starts_at_idx
  on public.wedding_events (sort_order asc, starts_at asc);

-- 4b. wedding_guests: allow nullable email (for plus-ones) + household fields
alter table public.wedding_guests
  alter column email drop not null;

alter table public.wedding_guests
  add column if not exists household_id uuid references public.wedding_households (id) on delete cascade,
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists is_plus_one boolean not null default false;

create index if not exists wedding_guests_household_id_idx
  on public.wedding_guests (household_id);

create index if not exists wedding_guests_name_lookup_idx
  on public.wedding_guests (lower(first_name), lower(last_name));

-- Backfill first_name / last_name for any pre-existing wedding_guests rows
update public.wedding_guests
set
  first_name = coalesce(nullif(first_name, ''), split_part(trim(full_name), ' ', 1)),
  last_name = coalesce(
    nullif(last_name, ''),
    nullif(trim(substring(trim(full_name) from position(' ' in trim(full_name)) + 1)), '')
  )
where first_name is null or last_name is null;

-- 4c. wedding_rsvps: add per-event support (event_id, status, song_request)
alter table public.wedding_rsvps
  add column if not exists event_id uuid references public.wedding_events (id) on delete cascade,
  add column if not exists status text not null default 'pending'
    check (status in ('pending', 'attending', 'declined')),
  add column if not exists song_request text;

-- Replace legacy single-row unique(guest_id) with per-event uniqueness
alter table public.wedding_rsvps
  drop constraint if exists wedding_rsvps_guest_id_key;

create unique index if not exists wedding_rsvps_guest_event_unique
  on public.wedding_rsvps (guest_id, event_id)
  where event_id is not null;

create unique index if not exists wedding_rsvps_guest_legacy_unique
  on public.wedding_rsvps (guest_id)
  where event_id is null;

-- Keep status consistent with attending for any existing rows
update public.wedding_rsvps
set status = case when attending then 'attending' else 'declined' end
where status = 'pending' and attending is not null and event_id is null;

-- ----------------------------------------------------------------------------
-- 5. Scoped SECURITY DEFINER RPCs for Guest Household RSVP Flow
--    (Keeps wedding_households, wedding_guests, and wedding_rsvps locked down
--     so anonymous visitors can never browse emails, phones, codes, or all RSVPs.)
-- ----------------------------------------------------------------------------

-- 5a. Lookup matching households by first + last name (min 2 chars each)
create or replace function public.wedding_find_households(
  p_first_name text,
  p_last_name text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_first text := trim(coalesce(p_first_name, ''));
  v_last text := trim(coalesce(p_last_name, ''));
  v_result jsonb;
begin
  if length(v_first) < 2 or length(v_last) < 2 then
    return '[]'::jsonb;
  end if;

  with matched_households as (
    select distinct h.id, h.household_name, h.max_plus_ones
    from public.wedding_households h
    join public.wedding_guests g on g.household_id = h.id
    where lower(coalesce(g.first_name, split_part(g.full_name, ' ', 1))) like lower(v_first) || '%'
      and lower(coalesce(g.last_name, '')) like lower(v_last) || '%'
    limit 10
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'household', jsonb_build_object(
          'id', mh.id,
          'household_name', mh.household_name,
          'max_plus_ones', mh.max_plus_ones
        ),
        'guests', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'id', g2.id,
              'household_id', g2.household_id,
              'first_name', coalesce(g2.first_name, split_part(g2.full_name, ' ', 1)),
              'last_name', coalesce(g2.last_name, ''),
              'is_plus_one', g2.is_plus_one
            )
            order by g2.is_plus_one asc, g2.registered_at asc, g2.full_name asc
          )
          from public.wedding_guests g2
          where g2.household_id = mh.id
        ), '[]'::jsonb),
        'rsvps', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'id', r.id,
              'guest_id', r.guest_id,
              'event_id', r.event_id,
              'status', r.status,
              'meal_choice', r.meal_choice,
              'dietary_notes', r.dietary_notes,
              'song_request', r.song_request,
              'updated_at', r.updated_at
            )
          )
          from public.wedding_rsvps r
          join public.wedding_guests g3 on g3.id = r.guest_id
          where g3.household_id = mh.id
            and r.event_id is not null
        ), '[]'::jsonb)
      )
      order by mh.household_name asc
    ),
    '[]'::jsonb
  )
  into v_result
  from matched_households mh;

  return v_result;
end;
$$;

revoke all on function public.wedding_find_households(text, text) from public;
grant execute on function public.wedding_find_households(text, text) to anon, authenticated;

-- 5b. Save per-event RSVP cells for guests verified to belong to p_household_id
create or replace function public.wedding_save_household_rsvps(
  p_household_id uuid,
  p_cells jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cell jsonb;
  v_guest_id uuid;
  v_event_id uuid;
  v_status text;
  v_meal text;
  v_dietary text;
  v_song text;
  v_updated integer := 0;
begin
  if p_household_id is null or p_cells is null or jsonb_typeof(p_cells) <> 'array' then
    raise exception 'Invalid household RSVP payload.';
  end if;

  for v_cell in select * from jsonb_array_elements(p_cells)
  loop
    v_guest_id := (v_cell ->> 'guestId')::uuid;
    v_event_id := (v_cell ->> 'eventId')::uuid;
    v_status := coalesce(v_cell ->> 'status', 'pending');
    v_meal := nullif(trim(coalesce(v_cell ->> 'mealChoice', '')), '');
    v_dietary := nullif(trim(coalesce(v_cell ->> 'dietaryRestrictions', '')), '');
    v_song := nullif(trim(coalesce(v_cell ->> 'songRequest', '')), '');

    if v_status not in ('pending', 'attending', 'declined') then
      raise exception 'Invalid RSVP status: %', v_status;
    end if;

    -- Verify the guest actually belongs to the requested household
    if not exists (
      select 1
      from public.wedding_guests g
      where g.id = v_guest_id and g.household_id = p_household_id
    ) then
      raise exception 'Guest does not belong to household.';
    end if;

    insert into public.wedding_rsvps (
      guest_id,
      event_id,
      attending,
      status,
      meal_choice,
      dietary_notes,
      song_request,
      updated_at
    )
    values (
      v_guest_id,
      v_event_id,
      (v_status = 'attending'),
      v_status,
      case when v_status = 'attending' then v_meal else null end,
      case when v_status = 'attending' then v_dietary else null end,
      case when v_status = 'attending' then v_song else null end,
      now()
    )
    on conflict (guest_id, event_id) where event_id is not null
    do update set
      attending = excluded.attending,
      status = excluded.status,
      meal_choice = excluded.meal_choice,
      dietary_notes = excluded.dietary_notes,
      song_request = excluded.song_request,
      updated_at = now();

    v_updated := v_updated + 1;
  end loop;

  return jsonb_build_object('saved', true, 'count', v_updated);
end;
$$;

revoke all on function public.wedding_save_household_rsvps(uuid, jsonb) from public;
grant execute on function public.wedding_save_household_rsvps(uuid, jsonb) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. Idempotent Seed Data (only populates empty wedding_* tables)
-- ----------------------------------------------------------------------------

-- 6a. Seed wedding_events if empty
insert into public.wedding_events (
  title, starts_at, location, venue_address, map_url, dress_code, category, description, sort_order
)
select v.title, v.starts_at, v.location, v.venue_address, v.map_url, v.dress_code, v.category, v.description, v.sort_order
from (values
  (
    'Welcome Cocktails at Sunset',
    '2028-02-18T18:00:00-05:00'::timestamptz,
    'Rooftop Terrace, Casco Viejo',
    'Calle 6a Sur, Casco Viejo, Panama City',
    'https://maps.google.com/?q=Casco+Viejo+Panama+City',
    'Tropical Cocktail',
    'welcome',
    'Panamanian ceviche, craft cocktails, live music, and panoramic bay views to kick off the weekend.',
    1
  ),
  (
    'Wedding Ceremony & Reception',
    '2028-02-19T17:00:00-05:00'::timestamptz,
    'Historic Courtyard & Oceanfront Terrace',
    'Avenida Central, Casco Viejo, Panama City',
    'https://maps.google.com/?q=Casco+Viejo+Historic+Courtyard+Panama+City',
    'Tropical Formal',
    'ceremony',
    'Golden-hour vows followed by a candlelit courtyard dinner, toasts, and dancing beneath the palms.',
    2
  ),
  (
    'Farewell Tropical Brunch',
    '2028-02-20T10:30:00-05:00'::timestamptz,
    'Garden Veranda, Casco Viejo',
    'Plaza Herrera, Casco Viejo, Panama City',
    'https://maps.google.com/?q=Plaza+Herrera+Casco+Viejo+Panama+City',
    'Resort Casual',
    'brunch',
    'Boquete Geisha coffee, fresh tropical fruit, and warm hugs before heading home or exploring Panama.',
    3
  )
) as v(title, starts_at, location, venue_address, map_url, dress_code, category, description, sort_order)
where not exists (select 1 from public.wedding_events);

-- 6b. Seed wedding_registry_items
insert into public.wedding_registry_items (title, category, external_url, image_url, price, is_claimed)
values
  ('Crate & Barrel', 'Home', 'https://www.crateandbarrel.com/gift-registry/', null, null, false),
  ('Pottery Barn', 'Home', 'https://www.potterybarn.com/gift-registry/', null, null, false),
  ('Williams Sonoma', 'Kitchen', 'https://www.williams-sonoma.com/registry/', null, null, false),
  ('Amazon', 'Everything', 'https://www.amazon.com/wedding', null, null, false),
  ('Target', 'Home', 'https://www.target.com/gift-registry', null, null, false),
  ('REI', 'Adventure Gear', 'https://www.rei.com/gift-registry', null, null, false)
on conflict (title) do nothing;

-- 6c. Seed sample wedding_households + wedding_guests + pending wedding_rsvps if empty
insert into public.wedding_households (household_name, access_code, max_plus_ones, notes)
select v.household_name, v.access_code, v.max_plus_ones, v.notes
from (values
  ('Alvarez Family', 'ALVAREZ28', 2, 'Sample household — feel free to delete in Admin.'),
  ('Chen Family', 'CHEN28', 1, 'Sample household — feel free to delete in Admin.'),
  ('Miller Family', 'MILLER28', 0, 'Sample household — feel free to delete in Admin.')
) as v(household_name, access_code, max_plus_ones, notes)
where not exists (select 1 from public.wedding_households);

insert into public.wedding_guests (
  household_id, full_name, first_name, last_name, email, invite_code, is_plus_one
)
select
  h.id,
  g.first_name || ' ' || g.last_name,
  g.first_name,
  g.last_name,
  g.email,
  h.access_code || '-' || upper(substr(g.first_name, 1, 3)),
  g.is_plus_one
from public.wedding_households h
join (values
  ('Alvarez Family', 'Maria', 'Alvarez', 'maria.alvarez@example.com', false),
  ('Alvarez Family', 'Carlos', 'Alvarez', 'carlos.alvarez@example.com', false),
  ('Alvarez Family', 'Sofia', 'Alvarez', null, true),
  ('Chen Family', 'Wei', 'Chen', 'wei.chen@example.com', false),
  ('Chen Family', 'Amy', 'Chen', 'amy.chen@example.com', false),
  ('Miller Family', 'Jordan', 'Miller', 'jordan.miller@example.com', false),
  ('Miller Family', 'Taylor', 'Miller', 'taylor.miller@example.com', false)
) as g(household, first_name, last_name, email, is_plus_one)
  on h.household_name = g.household
where not exists (
  select 1 from public.wedding_guests wg
  where wg.household_id = h.id
    and wg.first_name = g.first_name
    and wg.last_name = g.last_name
);

insert into public.wedding_rsvps (guest_id, event_id, attending, status)
select g.id, e.id, false, 'pending'
from public.wedding_guests g
cross join public.wedding_events e
where g.household_id is not null
  and not exists (
    select 1 from public.wedding_rsvps r
    where r.guest_id = g.id and r.event_id = e.id
  );
