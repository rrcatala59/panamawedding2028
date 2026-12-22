/*
# Store each wedding admin's Auth account ID in the admin directory

1. Purpose
- The wedding-admin-accounts Edge Function previously resolved an admin's
  Auth account by scanning the whole auth user directory. On this shared
  project that scan fails ("Database error finding users") because another
  app on the project inserted auth users by hand. Password changes and
  deactivation now resolve the account by a stored UUID instead.

2. Modified tables
- `wedding_admin_users`: new nullable column `auth_user_id` (uuid) holding
  the matching auth.users id. Nullable because directory entries can exist
  before an Auth account is provisioned.

3. Data
- Backfills `auth_user_id` for any directory row whose email matches an
  existing auth user (references auth.users by id, no data change there).

4. Security
- Column is never user-writable: only service_role (the Edge Function) and
  the table's existing grants apply. No policy changes.
*/

ALTER TABLE public.wedding_admin_users
  ADD COLUMN IF NOT EXISTS auth_user_id uuid;

UPDATE public.wedding_admin_users wa
SET auth_user_id = au.id
FROM auth.users au
WHERE lower(au.email) = wa.email
  AND wa.auth_user_id IS NULL;
