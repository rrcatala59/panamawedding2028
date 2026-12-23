-- 012_wedding_guest_approval_sync.sql
-- Ensures wedding_guests.approved exists, exposes `approved` in
-- wedding_get_my_profile(), and enriches wedding_list_registrations() with
-- guest_id and phone_optional for the Admin Registration Approval & Guest List.

alter table public.wedding_guests
  add column if not exists approved boolean not null default true;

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

  select
    id,
    full_name,
    first_name,
    last_name,
    email,
    phone_optional,
    address_optional,
    household_id,
    invite_code,
    approved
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
    'invite_code', case when found then v_guest.invite_code else null end,
    'approved', case
      when v_is_admin then true
      when found then coalesce(v_guest.approved, true)
      else false
    end
  );
end;
$$;

revoke all on function public.wedding_get_my_profile() from public;
grant execute on function public.wedding_get_my_profile() to authenticated;

create or replace function public.wedding_list_registrations()
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select case when public.wedding_is_admin() then coalesce(jsonb_agg(jsonb_build_object(
    'id', r.id,
    'guest_id', r.guest_id,
    'email', r.email,
    'full_name', r.full_name,
    'phone_optional', g.phone_optional,
    'invite_code', r.invite_code,
    'household_name', r.household_name,
    'status', r.status,
    'decided_by_email', r.decided_by_email,
    'decided_at', r.decided_at,
    'created_at', r.created_at
  ) order by (r.status = 'pending') desc, r.created_at desc), '[]'::jsonb) else null end
  from public.wedding_registrations r
  left join public.wedding_guests g on g.id = r.guest_id;
$$;

revoke all on function public.wedding_list_registrations() from public;
grant execute on function public.wedding_list_registrations() to authenticated, service_role;
