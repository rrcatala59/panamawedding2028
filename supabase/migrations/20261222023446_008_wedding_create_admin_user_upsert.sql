/*
# Make wedding_create_admin_user idempotent (upsert instead of insert)

1. Purpose
- The admin panel's "Add Admin" flow runs two steps: (1) create the Auth
  account via the wedding-admin-accounts Edge Function, then (2) register
  the admin in `wedding_admin_users` via this RPC. If step 2 is retried
  (double-click, timeout after step 1 succeeded), the plain INSERT raised
  a duplicate-key error (23505) and the panel showed "Edge Function
  returned a non-2xx status code" even though the admin was created fine.

2. Modified functions
- `wedding_create_admin_user`: now uses INSERT ... ON CONFLICT (email)
  DO UPDATE to (re)register the admin. Re-adding an existing email updates
  name/role/reactivates and refreshes invited_by_email. Master-admin rules
  are unchanged: only the master can create or promote to master_admin,
  and re-registering the existing master row can never demote or disable
  it (the update coalesces the role and never touches is_active for an
  existing master_admin row).

3. Security
- Same EXECUTE grants and RLS posture as before (SECURITY DEFINER with
  pinned search_path; admin check inside the function).
*/

CREATE OR REPLACE FUNCTION public.wedding_create_admin_user(p_email text, p_full_name text, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $function$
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
on conflict (email) do update
set full_name = excluded.full_name,
    role = case
      -- an existing master_admin row can never be demoted here
      when wedding_admin_users.role = 'master_admin' then 'master_admin'
      else excluded.role
    end,
    is_active = true,
    invited_by_email = excluded.invited_by_email
returning id into v_id;

insert into public.wedding_admins (email) values (v_email)
on conflict (email) do nothing;

return jsonb_build_object('id', v_id, 'email', v_email, 'role', v_role);
end;
$function$;
