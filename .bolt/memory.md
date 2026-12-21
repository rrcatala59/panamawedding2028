# Project memory

## Product intent & audience

- Destination wedding site for panamawedding2028.com (Panama, 2028), inspired by The Knot-style wedding sites.
- Audiences: anonymous wedding guests (RSVP, schedule, travel info, registry) and admin(s) managing data via `/admin`.
- Guest-facing is anonymous; admin access is the only authenticated surface.

## Brand personality & voice

- Warm, celebratory destination-wedding tone; terracotta accent styling for key notices (announcement banner).
- Bilingual touches: banner content seeded in English and Spanish.

## Visual design & UX direction

- Top announcement banner: terracotta, optional link, dismissible, editable from admin.
- Schedule & Dress Code: event cards sorted by `sort_order` showing date/time, venue address, dress code badge, "Open in Maps" link, description.
- Travel & Stay: four tabs — Flights (PTY), Hotels/Room Blocks (with booking codes + external hotel links), Local Transport (shuttles, Uber, Metro), Things to Do (Casco Viejo, Panama Canal, San Blas, Boquete).
- Household RSVP: single name-search input → household with all linked guests; per-guest, per-event attending/declined toggles; meal preferences and dietary notes when attending.
- Registry Hub: card grid from `registry_items` with external store links, plus honeymoon fund card.
- Admin dashboard: tabbed (existing tabs + Households & Guests, RSVP Summaries & Export, Banner editor); headcounts by event and meal choice; CSV export; manual RSVP override per guest per event.

## Decisions, constraints & rationale

- Stack: Vite + React SPA, Supabase backend.
- DB schema in use: `households`, `guests`, `events`, `rsvps`, `registry_items` (new-style tables; legacy `wedding_*` tables exist). Tables were empty before seeding.
- RLS: tables initially had zero policies; migration added policies — public/anon read for guest-facing content; RSVPs are anonymous-writable with anon SELECT (read-back) plus a uniqueness guard to prevent duplicate rows on repeat visits.
- Household lookup is server-side to protect household access codes from exposure.
- RSVP model is per-guest, per-event (replacing the earlier one-per-guest flow).
- Admin authorization via existing `wedding_is_admin()` allowlist pattern; admin enforced at the database level.
- Seed data exists: sample households (Maria Alvarez, Wei Chen, Jordan Miller), three events (welcome cocktails, ceremony, farewell brunch), six registry stores, banner with "book flights by March 1" reminder.

## Open questions & assumptions

- Live click-through testing of the RSVP search/save flow hasn't been verified; recommend a preview pass.
- Legacy `wedding_*` tables coexist with new tables; cleanup/deprecation undecided.
- Whether hotels booking codes or other seeded content should be real vs. placeholder needs confirmation from the couple.