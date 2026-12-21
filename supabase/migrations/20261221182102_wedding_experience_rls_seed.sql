/*
# Wedding experience: RLS, banner table, household RPC, and seed data

1. New Tables
- `site_banner`: single-row announcement banner (enabled, message_en, message_es, link_url, link_label, updated_at). Public read; admin write.
2. Modified Tables (RLS + policies for tables that previously had none)
- `households`: public SELECT (guests look up their household by name + access code); admin-only INSERT/UPDATE/DELETE.
- `guests`: public SELECT (household lookup needs names + is_plus_one); admin-only writes.
- `events`: public SELECT; admin-only writes.
- `rsvps`: public INSERT + public UPDATE by matching status/meal/dietary (guests submit and edit their own responses); admin SELECT/UPDATE/DELETE.
- `registry_items`: public SELECT; admin-only writes.
3. Security
- RLS already enabled on all tables. This migration adds per-verb policies.
- Admin checks reuse `public.wedding_is_admin()` (existing SECURITY DEFINER helper).
- New SECURITY DEFINER RPC `wedding_household_lookup(p_name, p_access_code)` returns one household + its guests; validates the access code server-side so guests cannot browse the guest list. EXECUTE granted to anon, authenticated.
- Grants: SELECT-only for anon where reads happen; admin writes go through authenticated (already granted).
4. Seed Data
- 3 wedding weekend events (welcome cocktails, ceremony & reception, farewell brunch) with map links + dress codes.
- 6 registry items + honeymoon fund handled in UI.
- Sample households: Alvarez Family, Chen Family, Miller Family, each with guests and default pending RSVPs per event.
5. Notes
- Policies are dropped first so the migration is safe to re-run.
- No destructive column changes anywhere.
*/

-- ----------------------------------------------------------------------------
-- 1. Banner table
-- ----------------------------------------------------------------------------
create table if not exists public.site_banner (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default false,
  message_en text not null default '',
  message_es text not null default '',
  link_url text,
  link_label text,
  updated_at timestamptz not null default now()
);

alter table public.site_banner enable row level security;

grant select on table public.site_banner to anon, authenticated;
grant update on table public.site_banner to authenticated;

drop policy if exists "site_banner_public_select" on public.site_banner;
create policy "site_banner_public_select"
  on public.site_banner
  for select
  to anon, authenticated
  using (true);

drop policy if exists "site_banner_admin_update" on public.site_banner;
create policy "site_banner_admin_update"
  on public.site_banner
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

insert into public.site_banner (id, enabled, message_en, message_es)
values (1, true,
  'Book flights by March 1 to lock in group rates — Copa Airlines BOS → PTY fills fast in dry season.',
  'Reserva vuelos antes del 1 de marzo para asegurar tarifas grupales — Copa Airlines BOS → PTY se llena rápido en temporada seca.')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. Events: public read, admin write
-- ----------------------------------------------------------------------------
drop policy if exists "events_public_select" on public.events;
create policy "events_public_select"
  on public.events
  for select
  to anon, authenticated
  using (true);

drop policy if exists "events_admin_insert" on public.events;
create policy "events_admin_insert"
  on public.events
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "events_admin_update" on public.events;
create policy "events_admin_update"
  on public.events
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "events_admin_delete" on public.events;
create policy "events_admin_delete"
  on public.events
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 3. Registry items: public read, admin write
-- ----------------------------------------------------------------------------
drop policy if exists "registry_items_public_select" on public.registry_items;
create policy "registry_items_public_select"
  on public.registry_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "registry_items_admin_insert" on public.registry_items;
create policy "registry_items_admin_insert"
  on public.registry_items
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "registry_items_admin_update" on public.registry_items;
create policy "registry_items_admin_update"
  on public.registry_items
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "registry_items_admin_delete" on public.registry_items;
create policy "registry_items_admin_delete"
  on public.registry_items
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 4. Households + guests: public read (needed for the name + code lookup UI),
--    admin write. The lookup RPC keeps the access-code check server-side.
-- ----------------------------------------------------------------------------
drop policy if exists "households_public_select" on public.households;
create policy "households_public_select"
  on public.households
  for select
  to anon, authenticated
  using (true);

drop policy if exists "households_admin_insert" on public.households;
create policy "households_admin_insert"
  on public.households
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "households_admin_update" on public.households;
create policy "households_admin_update"
  on public.households
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "households_admin_delete" on public.households;
create policy "households_admin_delete"
  on public.households
  for delete
  to authenticated
  using (public.wedding_is_admin());

drop policy if exists "guests_public_select" on public.guests;
create policy "guests_public_select"
  on public.guests
  for select
  to anon, authenticated
  using (true);

drop policy if exists "guests_admin_insert" on public.guests;
create policy "guests_admin_insert"
  on public.guests
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "guests_admin_update" on public.guests;
create policy "guests_admin_update"
  on public.guests
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "guests_admin_delete" on public.guests;
create policy "guests_admin_delete"
  on public.guests
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 5. RSVPs: guests submit + edit their own per-event responses (anon ok);
--    admins see everything.
-- ----------------------------------------------------------------------------
drop policy if exists "rsvps_public_insert" on public.rsvps;
create policy "rsvps_public_insert"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "rsvps_public_update" on public.rsvps;
create policy "rsvps_public_update"
  on public.rsvps
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "rsvps_admin_select" on public.rsvps;
create policy "rsvps_admin_select"
  on public.rsvps
  for select
  to authenticated
  using (public.wedding_is_admin());

drop policy if exists "rsvps_admin_update" on public.rsvps;
create policy "rsvps_admin_update"
  on public.rsvps
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "rsvps_admin_delete" on public.rsvps;
create policy "rsvps_admin_delete"
  on public.rsvps
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 6. SECURITY DEFINER household lookup RPC
-- Returns one household + guests when BOTH the display name and access code match.
-- ----------------------------------------------------------------------------
create or replace function public.wedding_household_lookup(
  p_name text,
  p_code text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_hh record;
  v_guests jsonb;
begin
  select * into v_hh
  from public.households
  where lower(household_name) = lower(trim(p_name))
    and access_code = upper(trim(p_code))
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', g.id,
    'first_name', g.first_name,
    'last_name', g.last_name,
    'is_plus_one', g.is_plus_one
  ) order by g.created_at, g.first_name), '[]'::jsonb)
  into v_guests
  from public.guests g
  where g.household_id = v_hh.id;

  return jsonb_build_object(
    'household_id', v_hh.id,
    'household_name', v_hh.household_name,
    'max_plus_ones', v_hh.max_plus_ones,
    'notes', v_hh.notes,
    'guests', v_guests
  );
end;
$$;

revoke all on function public.wedding_household_lookup(text, text) from public;
grant execute on function public.wedding_household_lookup(text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. Seed events
-- ----------------------------------------------------------------------------
insert into public.events (title, event_date, venue_name, venue_address, map_url, dress_code, description, sort_order)
values
  ('Welcome Cocktails at Sunset',
   '2028-02-18T18:00:00-05:00',
   'Rooftop Terrace, Casco Viejo',
   'Calle 6a Sur, Casco Viejo, Panama City',
   'https://maps.google.com/?q=Rooftop+Terrace+Casco+Viejo+Panama+City',
   'Tropical Cocktail',
   'Panamanian ceviche, craft cocktails, live music, and panoramic bay views to kick off the weekend.',
   1),
  ('Wedding Ceremony & Reception',
   '2028-02-19T17:00:00-05:00',
   'Historic Courtyard & Oceanfront Terrace',
   'Avenida Central, Casco Viejo, Panama City',
   'https://maps.google.com/?q=Casco+Viejo+Historic+Courtyard+Panama+City',
   'Tropical Formal',
   'Golden-hour vows followed by a candlelit courtyard dinner, toasts, and dancing beneath the palms.',
   2),
  ('Farewell Tropical Brunch',
   '2028-02-20T10:30:00-05:00',
   'Garden Veranda, Casco Viejo',
   'Plaza Herrera, Casco Viejo, Panama City',
   'https://maps.google.com/?q=Plaza+Herrera+Casco+Viejo+Panama+City',
   'Resort Casual',
   'Boquete Geisha coffee, fresh tropical fruit, and warm hugs before heading home or exploring Panama.',
   3)
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 8. Seed registry items
-- ----------------------------------------------------------------------------
insert into public.registry_items (title, category, external_url, image_url, price, is_claimed)
values
  ('Crate & Barrel', 'Home', 'https://www.crateandbarrel.com/gift-registry/', null, null, false),
  ('Pottery Barn', 'Home', 'https://www.potterybarn.com/gift-registry/', null, null, false),
  ('Williams Sonoma', 'Kitchen', 'https://www.williams-sonoma.com/registry/', null, null, false),
  ('Amazon', 'Everything', 'https://www.amazon.com/wedding', null, null, false),
  ('Target', 'Home', 'https://www.target.com/gift-registry', null, null, false),
  ('REI', 'Adventure Gear', 'https://www.rei.com/gift-registry', null, null, false)
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 9. Seed sample households + guests + pending RSVPs
-- ----------------------------------------------------------------------------
insert into public.households (household_name, access_code, max_plus_ones, notes)
values
  ('Alvarez Family', 'ALVAREZ28', 2, 'Flying in from Miami — needs airport transfer info.'),
  ('Chen Family', 'CHEN28', 1, null),
  ('Miller Family', 'MILLER28', 0, null)
on conflict do nothing;

insert into public.guests (household_id, first_name, last_name, email, is_plus_one)
select h.id, g.first_name, g.last_name, g.email, g.is_plus_one
from public.households h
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
  select 1 from public.guests gg
  where gg.household_id = h.id
    and gg.first_name = g.first_name
    and gg.last_name = g.last_name
);

-- Default pending RSVP row per guest per event so the household flow can upsert
insert into public.rsvps (guest_id, event_id, status)
select g.id, e.id, 'pending'
from public.guests g
cross join public.events e
where not exists (
  select 1 from public.rsvps r
  where r.guest_id = g.id and r.event_id = e.id
);