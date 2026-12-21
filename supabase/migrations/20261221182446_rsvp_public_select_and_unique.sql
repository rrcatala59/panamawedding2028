/*
# RSVP read policy + duplicate guard

1. Modified Tables
- `rsvps`: adds the missing public SELECT policy so guests returning to the household RSVP flow can see their previously saved responses (status, meal choice, dietary notes) instead of creating duplicate rows. Also adds a unique constraint on (guest_id, event_id) so each guest has exactly one RSVP per event — upserts can never double-insert.
2. Security
- Public SELECT matches the existing public INSERT/UPDATE posture for this table: guests manage their own household's responses; admin-only actions still go through authenticated policies.
3. Notes
- Table is currently empty, so the unique constraint applies cleanly.
*/

drop policy if exists "rsvps_public_select" on public.rsvps;
create policy "rsvps_public_select"
  on public.rsvps
  for select
  to anon, authenticated
  using (true);

create unique index if not exists rsvps_guest_event_unique
  on public.rsvps (guest_id, event_id);