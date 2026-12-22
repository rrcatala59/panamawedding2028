/*
# Gate wedding member access on registration approval

1. Purpose
- Registration approval (migration 005) added `wedding_guests.approved` and a
  pending `wedding_registrations` queue. This migration makes that approval
  meaningful: a linked wedding guest account only counts as a registered
  member (and can read wedding content) when their guest row is approved.

2. Modified functions
- `wedding_is_registered_member()` — now additionally requires
  `wedding_guests.approved is true` for the guest-membership branch.
  Admins are unaffected. Existing guests default to approved = true, so no
  currently-registered guest loses access. Guests created through
  `wedding-register-guest` start as approved = false and gain access when an
  admin approves their registration via `wedding_approve_registration`.

3. Security
- SECURITY DEFINER with pinned `search_path` (public, auth), same as before.
- No new grants needed (function already EXECUTE-granted to authenticated).
*/

CREATE OR REPLACE FUNCTION public.wedding_is_registered_member()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $function$
  select
    (select auth.uid()) is not null
    and coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'true'
    and (
      public.wedding_is_admin()
      or exists (
        select 1
        from public.wedding_guests wg
        where wg.auth_user_id = (select auth.uid())
          and wg.approved is true
      )
    );
$function$;
