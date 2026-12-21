-- ============================================================================
-- Migration: 004_wedding_privacy_and_blog.sql
-- Project:   panamawedding2028.com (shared Supabase project: `expatlifepanama`)
-- Purpose:   1. Enforces private invite-only access across all wedding_* tables
--               (blocks unauthenticated visitors and non-wedding users in the
--               shared `expatlifepanama` project).
--            2. Links registered guests in `wedding_guests` to `auth.users`
--               via `auth_user_id`, with safe invite verification + profile RPCs.
--            3. Adds private community blog tables (`wedding_blog_posts` and
--               `wedding_blog_comments`) for stories, photos, anecdotes, tips,
--               and Q&A among registered guests.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Link wedding_guests to auth.users
-- ----------------------------------------------------------------------------
alter table public.wedding_guests
  add column if not exists auth_user_id uuid unique references auth.users (id) on delete set null;

create index if not exists wedding_guests_auth_user_id_idx
  on public.wedding_guests (auth_user_id);

-- ----------------------------------------------------------------------------
-- 2. Registered Wedding Member Helper (Admin OR linked registered guest)
--    Prevents both anonymous visitors AND unrelated users from other apps
--    in the shared `expatlifepanama` Supabase project from reading wedding data.
-- ----------------------------------------------------------------------------
create or replace function public.wedding_is_registered_member()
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
      public.wedding_is_admin()
      or exists (
        select 1
        from public.wedding_guests wg
        where wg.auth_user_id = (select auth.uid())
      )
    );
$$;

revoke all on function public.wedding_is_registered_member() from public;
grant execute on function public.wedding_is_registered_member() to authenticated, service_role;

-- Returns the signed-in user's wedding membership profile (null if not a member/admin)
create or replace function public.wedding_get_my_profile()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := (select auth.uid());
  v_is_admin boolean := public.wedding_is_admin();
  v_guest record;
begin
  if v_uid is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') = 'true' then
    return null;
  end if;

  select id, full_name, first_name, last_name, email, phone_optional, address_optional, household_id, invite_code
  into v_guest
  from public.wedding_guests
  where auth_user_id = v_uid
  limit 1;

  if not found and not v_is_admin then
    return null;
  end if;

  return jsonb_build_object(
    'user_id', v_uid,
    'is_admin', v_is_admin,
    'guest_id', case when found then v_guest.id else null end,
    'full_name', case when found then v_guest.full_name else coalesce(auth.jwt() ->> 'email', 'Wedding Admin') end,
    'email', coalesce(case when found then v_guest.email else null end, auth.jwt() ->> 'email'),
    'phone_optional', case when found then v_guest.phone_optional else null end,
    'address_optional', case when found then v_guest.address_optional else null end,
    'household_id', case when found then v_guest.household_id else null end,
    'invite_code', case when found then v_guest.invite_code else null end
  );
end;
$$;

revoke all on function public.wedding_get_my_profile() from public;
grant execute on function public.wedding_get_my_profile() to authenticated;

-- ----------------------------------------------------------------------------
-- 3. Tighten RLS on existing wedding_* tables so ONLY registered members/admins
--    can SELECT wedding content (zero anonymous browsing via direct API calls).
-- ----------------------------------------------------------------------------

-- wedding_posts
drop policy if exists "wedding_posts_public_select_published" on public.wedding_posts;
create policy "wedding_posts_member_select_published"
  on public.wedding_posts
  for select
  to authenticated
  using (
    (published = true and public.wedding_is_registered_member())
    or public.wedding_is_admin()
  );

-- wedding_events
drop policy if exists "wedding_events_public_select" on public.wedding_events;
create policy "wedding_events_member_select"
  on public.wedding_events
  for select
  to authenticated
  using (public.wedding_is_registered_member());

-- wedding_photos
drop policy if exists "wedding_photos_public_select_approved" on public.wedding_photos;
create policy "wedding_photos_member_select_approved"
  on public.wedding_photos
  for select
  to authenticated
  using (
    (approved = true and public.wedding_is_registered_member())
    or public.wedding_is_admin()
  );

drop policy if exists "wedding_photos_public_insert_pending" on public.wedding_photos;
create policy "wedding_photos_member_insert_pending"
  on public.wedding_photos
  for insert
  to authenticated
  with check (
    (approved = false and public.wedding_is_registered_member())
    or public.wedding_is_admin()
  );

-- wedding_site_banner
drop policy if exists "wedding_site_banner_public_select" on public.wedding_site_banner;
create policy "wedding_site_banner_member_select"
  on public.wedding_site_banner
  for select
  to authenticated
  using (public.wedding_is_registered_member());

-- wedding_registry_items
drop policy if exists "wedding_registry_items_public_select" on public.wedding_registry_items;
create policy "wedding_registry_items_member_select"
  on public.wedding_registry_items
  for select
  to authenticated
  using (public.wedding_is_registered_member());

-- Restrict household RSVP RPCs to authenticated registered members only
revoke execute on function public.wedding_find_households(text, text) from anon;
revoke execute on function public.wedding_save_household_rsvps(uuid, jsonb) from anon;

-- ----------------------------------------------------------------------------
-- 4. Invite Verification & Registration RPCs (safe for unauthenticated gate)
-- ----------------------------------------------------------------------------

-- Verifies Invitation Code (guest invite_code OR household access_code)
-- combined with EITHER last name OR email address.
-- Returns minimal match metadata (never exposes other guests or sensitive data).
create or replace function public.wedding_verify_invite(
  p_code text,
  p_identifier text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_ident text := lower(trim(coalesce(p_identifier, '')));
  v_guest record;
  v_hh record;
begin
  if length(v_code) < 3 or length(v_ident) < 2 then
    return jsonb_build_object('valid', false, 'reason', 'Enter your invitation code and last name or email.');
  end if;

  -- 1. Match guest directly by invite_code OR their household's access_code
  select
    g.id,
    g.full_name,
    g.first_name,
    g.last_name,
    g.email,
    g.phone_optional,
    g.address_optional,
    g.household_id,
    g.auth_user_id,
    h.household_name
  into v_guest
  from public.wedding_guests g
  left join public.wedding_households h on h.id = g.household_id
  where (
      upper(coalesce(g.invite_code, '')) = v_code
      or upper(coalesce(h.access_code, '')) = v_code
    )
    and (
      lower(coalesce(g.email, '')) = v_ident
      or lower(coalesce(g.last_name, '')) = v_ident
      or lower(coalesce(g.full_name, '')) like '%' || v_ident
    )
  order by (g.auth_user_id is null) desc, g.registered_at asc
  limit 1;

  if found then
    if v_guest.auth_user_id is not null then
      return jsonb_build_object(
        'valid', false,
        'already_registered', true,
        'reason', 'This invitation is already registered. Please sign in with your email and password.'
      );
    end if;

    return jsonb_build_object(
      'valid', true,
      'guest_id', v_guest.id,
      'household_id', v_guest.household_id,
      'household_name', v_guest.household_name,
      'full_name', v_guest.full_name,
      'first_name', coalesce(v_guest.first_name, split_part(v_guest.full_name, ' ', 1)),
      'last_name', coalesce(v_guest.last_name, ''),
      'email', v_guest.email,
      'phone_optional', v_guest.phone_optional,
      'address_optional', v_guest.address_optional
    );
  end if;

  -- 2. Fallback: match a household access_code when the household name contains the last name
  select id, household_name
  into v_hh
  from public.wedding_households
  where upper(coalesce(access_code, '')) = v_code
    and lower(household_name) like '%' || v_ident || '%'
  limit 1;

  if found then
    return jsonb_build_object(
      'valid', true,
      'guest_id', null,
      'household_id', v_hh.id,
      'household_name', v_hh.household_name,
      'full_name', '',
      'first_name', '',
      'last_name', initcap(v_ident),
      'email', case when position('@' in v_ident) > 0 then v_ident else null end
    );
  end if;

  return jsonb_build_object(
    'valid', false,
    'reason', 'We could not match that invitation code with your last name or email.'
  );
end;
$$;

revoke all on function public.wedding_verify_invite(text, text) from public;
grant execute on function public.wedding_verify_invite(text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Community Blog Tables (Stories, Photos, Anecdotes, Tips & Q&A)
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_blog_posts (
  id uuid primary key default gen_random_uuid(),
  author_user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  category text not null default 'story'
    check (category in ('story', 'photo', 'anecdote', 'tip', 'question')),
  title text not null,
  body text not null,
  photo_url text,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists wedding_blog_posts_created_at_idx
  on public.wedding_blog_posts (pinned desc, created_at desc);

create index if not exists wedding_blog_posts_category_idx
  on public.wedding_blog_posts (category, created_at desc);

drop trigger if exists wedding_blog_posts_set_updated_at on public.wedding_blog_posts;
create trigger wedding_blog_posts_set_updated_at
  before update on public.wedding_blog_posts
  for each row
  execute function public.wedding_set_updated_at();

alter table public.wedding_blog_posts enable row level security;

drop policy if exists "wedding_blog_posts_member_select" on public.wedding_blog_posts;
create policy "wedding_blog_posts_member_select"
  on public.wedding_blog_posts
  for select
  to authenticated
  using (public.wedding_is_registered_member());

drop policy if exists "wedding_blog_posts_member_insert" on public.wedding_blog_posts;
create policy "wedding_blog_posts_member_insert"
  on public.wedding_blog_posts
  for insert
  to authenticated
  with check (
    public.wedding_is_registered_member()
    and author_user_id = (select auth.uid())
    and (pinned = false or public.wedding_is_admin())
  );

drop policy if exists "wedding_blog_posts_author_or_admin_update" on public.wedding_blog_posts;
create policy "wedding_blog_posts_author_or_admin_update"
  on public.wedding_blog_posts
  for update
  to authenticated
  using (
    author_user_id = (select auth.uid())
    or public.wedding_is_admin()
  )
  with check (
    (author_user_id = (select auth.uid()) and (pinned = false or public.wedding_is_admin()))
    or public.wedding_is_admin()
  );

drop policy if exists "wedding_blog_posts_author_or_admin_delete" on public.wedding_blog_posts;
create policy "wedding_blog_posts_author_or_admin_delete"
  on public.wedding_blog_posts
  for delete
  to authenticated
  using (
    author_user_id = (select auth.uid())
    or public.wedding_is_admin()
  );

create table if not exists public.wedding_blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.wedding_blog_posts (id) on delete cascade,
  author_user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists wedding_blog_comments_post_id_idx
  on public.wedding_blog_comments (post_id, created_at asc);

alter table public.wedding_blog_comments enable row level security;

drop policy if exists "wedding_blog_comments_member_select" on public.wedding_blog_comments;
create policy "wedding_blog_comments_member_select"
  on public.wedding_blog_comments
  for select
  to authenticated
  using (public.wedding_is_registered_member());

drop policy if exists "wedding_blog_comments_member_insert" on public.wedding_blog_comments;
create policy "wedding_blog_comments_member_insert"
  on public.wedding_blog_comments
  for insert
  to authenticated
  with check (
    public.wedding_is_registered_member()
    and author_user_id = (select auth.uid())
  );

drop policy if exists "wedding_blog_comments_author_or_admin_delete" on public.wedding_blog_comments;
create policy "wedding_blog_comments_author_or_admin_delete"
  on public.wedding_blog_comments
  for delete
  to authenticated
  using (
    author_user_id = (select auth.uid())
    or public.wedding_is_admin()
  );
