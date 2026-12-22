/*
# Admin panel foundation: admin roles, blog moderation, registration approval

1. New Tables
- `wedding_admin_users`: directory of wedding admins. Columns: id (uuid pk), email (unique, lowercase), full_name, role ('master_admin' | 'admin'), is_active, created_at, invited_by_email. Master admin can never be deleted or demoted by other admins.
2. Modified Tables
- `wedding_blog_posts`: adds `approved` (boolean, default false) + `approved_at`, `approved_by_email` so admins can approve/disapprove guest posts. Select policy now hides unapproved posts from members (authors still see their own).
- `wedding_registrations`: queue of registration requests. When an invited guest completes registration via `wedding-register-guest`, a row lands here with status 'pending'. Admins approve (grants site access by setting wedding_guests.approved = true) or reject.
- `wedding_guests`: adds `approved` boolean default true — site access flag toggled by admins during registration approval.
3. Security
- RLS enabled on new tables. `wedding_admin_users`: SELECT for authenticated wedding admins only; writes via SECURITY DEFINER RPCs that enforce master-admin rules server-side (master row can never be deleted/demoted/disabled, and non-master admins can never modify the master).
- `wedding_registrations`: SELECT/UPDATE for wedding admins; INSERT via service role (registration edge function).
4. New Functions (SECURITY DEFINER, search_path pinned)
- `wedding_is_master_admin()`, `wedding_list_admin_users()`, `wedding_create_admin_user`, `wedding_update_admin_user`, `wedding_delete_admin_user`, `wedding_set_blog_post_approval`, `wedding_set_photo_approval`, `wedding_approve_registration`, `wedding_reject_registration`, `wedding_list_registrations`.
5. Notes
- Idempotent: drops/recreates policies, adds columns with IF NOT EXISTS, seeds admin rows only when missing. No destructive changes.
- Master admin seed: Robert Catala, rcatala@me.com.
*/

-- ----------------------------------------------------------------------------
-- 1. Admin directory
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(trim(email))),
  full_name text not null,
  role text not null default 'admin' check (role in ('master_admin', 'admin')),
  is_active boolean not null default true,
  invited_by_email text,
  created_at timestamptz not null default now()
);

alter table public.wedding_admin_users enable row level security;

revoke all on table public.wedding_admin_users from public, anon, authenticated;
grant select on table public.wedding_admin_users to authenticated;
grant insert, update, delete on table public.wedding_admin_users to service_role;

drop policy if exists "wedding_admin_users_admin_select" on public.wedding_admin_users;
create policy "wedding_admin_users_admin_select"
  on public.wedding_admin_users
  for select
  to authenticated
  using (public.wedding_is_admin());

insert into public.wedding_admin_users (email, full_name, role, invited_by_email)
values
  ('rcatala@me.com', 'Robert Catala', 'master_admin', null),
  ('allison.catala@example.com', 'Allison Catala', 'admin', 'rcatala@me.com'),
  ('ryan.daly@example.com', 'Ryan Daly', 'admin', 'rcatala@me.com')
on conflict (email) do nothing;

insert into public.wedding_admins (email)
values ('rcatala@me.com')
on conflict (email) do nothing;

-- ----------------------------------------------------------------------------
-- 2. Master admin helper
-- ----------------------------------------------------------------------------
create or replace function public.wedding_is_master_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select (select auth.uid()) is not null
    and coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'true'
    and exists (
      select 1
      from public.wedding_admin_users wa
      where wa.email = lower(coalesce(auth.jwt() ->> 'email', ''))
        and wa.role = 'master_admin'
        and wa.is_active
    );
$$;

revoke all on function public.wedding_is_master_admin() from public;
grant execute on function public.wedding_is_master_admin() to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. Admin directory management RPCs (master-protected, server-enforced)
-- ----------------------------------------------------------------------------
create or replace function public.wedding_list_admin_users()
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select case when public.wedding_is_admin() then coalesce(jsonb_agg(jsonb_build_object(
    'id', wa.id,
    'email', wa.email,
    'full_name', wa.full_name,
    'role', wa.role,
    'is_active', wa.is_active,
    'created_at', wa.created_at
  ) order by wa.role desc, wa.created_at asc), '[]'::jsonb) else null end
  from public.wedding_admin_users wa;
$$;

revoke all on function public.wedding_list_admin_users() from public;
grant execute on function public.wedding_list_admin_users() to authenticated, service_role;

create or replace function public.wedding_create_admin_user(
  p_email text,
  p_full_name text,
  p_role text
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := trim(coalesce(p_full_name, ''));
  v_role text := coalesce(p_role, 'admin');
  v_is_master boolean := public.wedding_is_master_admin();
  v_id uuid;
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can manage the admin directory.';
  end if;

  if v_role = 'master_admin' and not v_is_master then
    raise exception 'Only the master admin can create another master admin.';
  end if;

  if v_role not in ('admin', 'master_admin') then
    raise exception 'Invalid role.';
  end if;

  if v_name = '' then
    raise exception 'Full name is required.';
  end if;

  if v_email = '' or position('@' in v_email) < 2 then
    raise exception 'A valid email address is required.';
  end if;

  insert into public.wedding_admin_users (email, full_name, role, invited_by_email)
  values (v_email, v_name, v_role, lower(coalesce(auth.jwt() ->> 'email', '')))
  returning id into v_id;

  insert into public.wedding_admins (email) values (v_email)
  on conflict (email) do nothing;

  return jsonb_build_object('id', v_id, 'email', v_email, 'role', v_role);
end;
$$;

create or replace function public.wedding_update_admin_user(
  p_id uuid,
  p_role text,
  p_full_name text,
  p_is_active boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_target record;
  v_is_master boolean := public.wedding_is_master_admin();
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can manage the admin directory.';
  end if;

  select * into v_target from public.wedding_admin_users where id = p_id;
  if not found then
    raise exception 'Admin not found.';
  end if;

  if v_target.role = 'master_admin' and not v_is_master then
    raise exception 'The master admin account can only be changed by the master admin.';
  end if;

  if v_is_master and v_target.role = 'master_admin' and (p_is_active = false or p_role <> 'master_admin') then
    raise exception 'The master admin account cannot be demoted or disabled.';
  end if;

  if p_role not in ('admin', 'master_admin') then
    raise exception 'Invalid role.';
  end if;

  if p_role = 'master_admin' and v_target.role <> 'master_admin' and not v_is_master then
    raise exception 'Only the master admin can promote another admin.';
  end if;

  update public.wedding_admin_users
  set role = p_role,
      full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
      is_active = p_is_active
  where id = p_id;

  if p_is_active then
    insert into public.wedding_admins (email) values (v_target.email)
    on conflict (email) do nothing;
  else
    delete from public.wedding_admins where email = v_target.email;
  end if;

  return jsonb_build_object('updated', true);
end;
$$;

create or replace function public.wedding_delete_admin_user(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_target record;
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can manage the admin directory.';
  end if;

  select * into v_target from public.wedding_admin_users where id = p_id;
  if not found then
    raise exception 'Admin not found.';
  end if;

  if v_target.role = 'master_admin' then
    raise exception 'The master admin account can never be deleted.';
  end if;

  if not public.wedding_is_master_admin() then
    raise exception 'Only the master admin can remove other admins.';
  end if;

  delete from public.wedding_admin_users where id = p_id;
  delete from public.wedding_admins where email = v_target.email;

  return jsonb_build_object('deleted', true);
end;
$$;

revoke all on function public.wedding_create_admin_user(text, text, text) from public;
revoke all on function public.wedding_update_admin_user(uuid, text, text, boolean) from public;
revoke all on function public.wedding_delete_admin_user(uuid) from public;
grant execute on function public.wedding_create_admin_user(text, text, text) to authenticated;
grant execute on function public.wedding_update_admin_user(uuid, text, text, boolean) to authenticated;
grant execute on function public.wedding_delete_admin_user(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Blog post + photo moderation
-- ----------------------------------------------------------------------------
alter table public.wedding_blog_posts
  add column if not exists approved boolean not null default false,
  add column if not exists approved_at timestamptz,
  add column if not exists approved_by_email text;

drop policy if exists "wedding_blog_posts_member_select" on public.wedding_blog_posts;
create policy "wedding_blog_posts_member_select"
  on public.wedding_blog_posts
  for select
  to authenticated
  using (
    public.wedding_is_registered_member()
    and (
      approved
      or author_user_id = (select auth.uid())
      or public.wedding_is_admin()
    )
  );

create or replace function public.wedding_set_blog_post_approval(
  p_post_id uuid,
  p_approved boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can moderate posts.';
  end if;

  update public.wedding_blog_posts
  set approved = p_approved,
      approved_at = case when p_approved then now() else null end,
      approved_by_email = case when p_approved then lower(coalesce(auth.jwt() ->> 'email', '')) else null end
  where id = p_post_id;

  if not found then
    raise exception 'Post not found.';
  end if;

  return jsonb_build_object('post_id', p_post_id, 'approved', p_approved);
end;
$$;

create or replace function public.wedding_set_photo_approval(
  p_photo_id uuid,
  p_approved boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can moderate photos.';
  end if;

  update public.wedding_photos
  set approved = p_approved
  where id = p_photo_id;

  if not found then
    raise exception 'Photo not found.';
  end if;

  return jsonb_build_object('photo_id', p_photo_id, 'approved', p_approved);
end;
$$;

revoke all on function public.wedding_set_blog_post_approval(uuid, boolean) from public;
revoke all on function public.wedding_set_photo_approval(uuid, boolean) from public;
grant execute on function public.wedding_set_blog_post_approval(uuid, boolean) to authenticated;
grant execute on function public.wedding_set_photo_approval(uuid, boolean) to authenticated;

-- ----------------------------------------------------------------------------
-- 5. Registration approval queue
-- ----------------------------------------------------------------------------
alter table public.wedding_guests
  add column if not exists approved boolean not null default true;

create table if not exists public.wedding_registrations (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.wedding_guests (id) on delete cascade,
  email text not null,
  full_name text not null,
  invite_code text,
  household_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  decided_by_email text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists wedding_registrations_status_created_idx
  on public.wedding_registrations (status, created_at desc);

alter table public.wedding_registrations enable row level security;

grant select, update on table public.wedding_registrations to authenticated;
grant insert, select, update on table public.wedding_registrations to service_role;

drop policy if exists "wedding_registrations_admin_select" on public.wedding_registrations;
create policy "wedding_registrations_admin_select"
  on public.wedding_registrations
  for select
  to authenticated
  using (public.wedding_is_admin());

drop policy if exists "wedding_registrations_admin_update" on public.wedding_registrations;
create policy "wedding_registrations_admin_update"
  on public.wedding_registrations
  for update
  to authenticated
  using (public.wedding_is_admin())
  with check (public.wedding_is_admin());

create or replace function public.wedding_approve_registration(p_registration_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_reg record;
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can approve registrations.';
  end if;

  select * into v_reg from public.wedding_registrations where id = p_registration_id;
  if not found then
    raise exception 'Registration not found.';
  end if;

  if v_reg.guest_id is not null then
    update public.wedding_guests set approved = true where id = v_reg.guest_id;
  end if;

  update public.wedding_registrations
  set status = 'approved',
      decided_by_email = lower(coalesce(auth.jwt() ->> 'email', '')),
      decided_at = now()
  where id = p_registration_id;

  return jsonb_build_object('status', 'approved');
end;
$$;

create or replace function public.wedding_reject_registration(p_registration_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_reg record;
begin
  if not public.wedding_is_admin() then
    raise exception 'Only wedding admins can reject registrations.';
  end if;

  select * into v_reg from public.wedding_registrations where id = p_registration_id;
  if not found then
    raise exception 'Registration not found.';
  end if;

  update public.wedding_registrations
  set status = 'rejected',
      decided_by_email = lower(coalesce(auth.jwt() ->> 'email', '')),
      decided_at = now()
  where id = p_registration_id;

  return jsonb_build_object('status', 'rejected');
end;
$$;

revoke all on function public.wedding_approve_registration(uuid) from public;
revoke all on function public.wedding_reject_registration(uuid) from public;
grant execute on function public.wedding_approve_registration(uuid) to authenticated;
grant execute on function public.wedding_reject_registration(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 6. Registration feed helper for admins
-- ----------------------------------------------------------------------------
create or replace function public.wedding_list_registrations()
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select case when public.wedding_is_admin() then coalesce(jsonb_agg(jsonb_build_object(
    'id', r.id,
    'email', r.email,
    'full_name', r.full_name,
    'invite_code', r.invite_code,
    'household_name', r.household_name,
    'status', r.status,
    'decided_by_email', r.decided_by_email,
    'decided_at', r.decided_at,
    'created_at', r.created_at
  ) order by (r.status = 'pending') desc, r.created_at desc), '[]'::jsonb) else null end
  from public.wedding_registrations r;
$$;

revoke all on function public.wedding_list_registrations() from public;
grant execute on function public.wedding_list_registrations() to authenticated, service_role;