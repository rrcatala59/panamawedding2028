-- ============================================================================
-- Migration: 001_wedding_schema.sql
-- Project:   panamawedding2028.com (shared Supabase project: `expatlifepanama`)
-- Event:     Allison & Ryan's Early 2028 Wedding (Providence, RI -> Panama City)
-- Notes:     All tables, indexes, functions, triggers, and RLS policies use
--            `wedding_` prefixes so they never collide with existing
--            `expatlifepanama` tables or functions.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Admin Allowlist & Role Helper (scoped to wedding_* tables only)
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_admins (
  email text primary key check (email = lower(trim(email))),
  created_at timestamptz not null default now()
);

alter table public.wedding_admins enable row level security;

-- Lock down direct access to the admin allowlist; manage via SQL Editor or service_role.
revoke all on table public.wedding_admins from public, anon, authenticated;

-- Returns true only for authenticated users who either:
--   1. Carry an app_metadata claim (`role = 'wedding_admin'` or `wedding_admin = true`), OR
--   2. Have a lowercase email present in `public.wedding_admins`.
create or replace function public.wedding_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    (select auth.uid()) is not null
    and coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'true'
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'wedding_admin'
      or lower(coalesce(auth.jwt() -> 'app_metadata' ->> 'wedding_admin', '')) = 'true'
      or exists (
        select 1
        from public.wedding_admins wa
        where wa.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
    );
$$;

revoke all on function public.wedding_is_admin() from public;
grant execute on function public.wedding_is_admin() to anon, authenticated, service_role;

-- Generic updated_at trigger helper for wedding_* tables
create or replace function public.wedding_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Tables
-- ----------------------------------------------------------------------------

-- 2a. wedding_posts: announcements, travel updates, and wedding stories
create table if not exists public.wedding_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists wedding_posts_published_created_at_idx
  on public.wedding_posts (published, created_at desc);

-- 2b. wedding_events: wedding weekend itinerary & Providence / Panama gatherings
create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  location text not null,
  category text not null default 'general',
  description text not null default '',
  rsvp_deadline timestamptz
);

create index if not exists wedding_events_starts_at_idx
  on public.wedding_events (starts_at asc);

-- 2c. wedding_photos: R2-backed photo gallery with moderation queue
create table if not exists public.wedding_photos (
  id uuid primary key default gen_random_uuid(),
  album text not null default 'general',
  object_key text not null unique,
  public_url text not null,
  caption text,
  uploaded_by_email text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists wedding_photos_approved_album_created_at_idx
  on public.wedding_photos (approved, album, created_at desc);

-- 2d. wedding_guests: guest directory (PII protected — admin SELECT only)
create table if not exists public.wedding_guests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  address_optional text,
  phone_optional text,
  invite_code text unique,
  registered_at timestamptz not null default now()
);

create index if not exists wedding_guests_lower_email_idx
  on public.wedding_guests (lower(email));

-- 2e. wedding_rsvps: guest attendance, meal preferences, and Panama travel details
create table if not exists public.wedding_rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null unique references public.wedding_guests (id) on delete cascade,
  attending boolean not null,
  meal_choice text,
  dietary_notes text,
  flight_info text,
  updated_at timestamptz not null default now()
);

drop trigger if exists wedding_rsvps_set_updated_at on public.wedding_rsvps;
create trigger wedding_rsvps_set_updated_at
  before update on public.wedding_rsvps
  for each row
  execute function public.wedding_set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.wedding_posts enable row level security;
alter table public.wedding_events enable row level security;
alter table public.wedding_photos enable row level security;
alter table public.wedding_guests enable row level security;
alter table public.wedding_rsvps enable row level security;

-- ---- wedding_posts policies ----
drop policy if exists "wedding_posts_public_select_published" on public.wedding_posts;
create policy "wedding_posts_public_select_published"
  on public.wedding_posts
  for select
  to anon, authenticated
  using (published = true or public.wedding_is_admin());

drop policy if exists "wedding_posts_admin_insert" on public.wedding_posts;
create policy "wedding_posts_admin_insert"
  on public.wedding_posts
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "wedding_posts_admin_update" on public.wedding_posts;
create policy "wedding_posts_admin_update"
  on public.wedding_posts
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_posts_admin_delete" on public.wedding_posts;
create policy "wedding_posts_admin_delete"
  on public.wedding_posts
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ---- wedding_events policies ----
drop policy if exists "wedding_events_public_select" on public.wedding_events;
create policy "wedding_events_public_select"
  on public.wedding_events
  for select
  to anon, authenticated
  using (true);

drop policy if exists "wedding_events_admin_insert" on public.wedding_events;
create policy "wedding_events_admin_insert"
  on public.wedding_events
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "wedding_events_admin_update" on public.wedding_events;
create policy "wedding_events_admin_update"
  on public.wedding_events
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_events_admin_delete" on public.wedding_events;
create policy "wedding_events_admin_delete"
  on public.wedding_events
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ---- wedding_photos policies ----
drop policy if exists "wedding_photos_public_select_approved" on public.wedding_photos;
create policy "wedding_photos_public_select_approved"
  on public.wedding_photos
  for select
  to anon, authenticated
  using (approved = true or public.wedding_is_admin());

drop policy if exists "wedding_photos_public_insert_pending" on public.wedding_photos;
create policy "wedding_photos_public_insert_pending"
  on public.wedding_photos
  for insert
  to anon, authenticated
  with check (approved = false or public.wedding_is_admin());

drop policy if exists "wedding_photos_admin_update" on public.wedding_photos;
create policy "wedding_photos_admin_update"
  on public.wedding_photos
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_photos_admin_delete" on public.wedding_photos;
create policy "wedding_photos_admin_delete"
  on public.wedding_photos
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ---- wedding_guests policies ----
-- Only authenticated wedding admins can SELECT, UPDATE, or DELETE guest PII.
-- Public invite-code lookup / guest registration should run via an Edge Function
-- using service_role so guest emails, phones, and addresses are never exposed.
drop policy if exists "wedding_guests_admin_select" on public.wedding_guests;
create policy "wedding_guests_admin_select"
  on public.wedding_guests
  for select
  to authenticated
  using (public.wedding_is_admin());

drop policy if exists "wedding_guests_admin_insert" on public.wedding_guests;
create policy "wedding_guests_admin_insert"
  on public.wedding_guests
  for insert
  to authenticated
  with check (public.wedding_is_admin());

drop policy if exists "wedding_guests_admin_update" on public.wedding_guests;
create policy "wedding_guests_admin_update"
  on public.wedding_guests
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_guests_admin_delete" on public.wedding_guests;
create policy "wedding_guests_admin_delete"
  on public.wedding_guests
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ---- wedding_rsvps policies ----
-- Public visitors can INSERT RSVP rows; only authenticated admins can SELECT,
-- UPDATE, or DELETE RSVP responses (which contain dietary notes & flight info).
drop policy if exists "wedding_rsvps_public_insert" on public.wedding_rsvps;
create policy "wedding_rsvps_public_insert"
  on public.wedding_rsvps
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "wedding_rsvps_admin_select" on public.wedding_rsvps;
create policy "wedding_rsvps_admin_select"
  on public.wedding_rsvps
  for select
  to authenticated
  using (public.wedding_is_admin());

drop policy if exists "wedding_rsvps_admin_update" on public.wedding_rsvps;
create policy "wedding_rsvps_admin_update"
  on public.wedding_rsvps
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

drop policy if exists "wedding_rsvps_admin_delete" on public.wedding_rsvps;
create policy "wedding_rsvps_admin_delete"
  on public.wedding_rsvps
  for delete
  to authenticated
  using (public.wedding_is_admin());

-- ----------------------------------------------------------------------------
-- 4. Seed Example (uncomment and replace emails before running in SQL Editor)
-- ----------------------------------------------------------------------------
-- insert into public.wedding_admins (email) values
--   ('allison@example.com'),
--   ('ryan@example.com')
-- on conflict (email) do nothing;
