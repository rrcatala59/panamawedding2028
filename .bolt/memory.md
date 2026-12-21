# Project memory

## Product intent & audience

- Destination wedding site for panamawedding2028.com (Allison & Ryan, Early 2028, Providence, RI → Panama City, Panama).
- Audiences: anonymous wedding guests (household RSVP, schedule, travel info, registry, photo gallery) and authenticated admin(s) via `/#admin`.
- Guest-facing is anonymous; admin access is the only authenticated surface.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind SPA, deployed via Cloudflare Pages, backed by the **shared Supabase project `expatlifepanama`**.
- **CRITICAL SCHEMA RULE:** Every single database table, index, function, and RLS policy MUST use the `wedding_` prefix so it never collides with other `expatlifepanama` tables:
  - `wedding_admins`
  - `wedding_posts`
  - `wedding_events`
  - `wedding_photos`
  - `wedding_households`
  - `wedding_guests`
  - `wedding_rsvps`
  - `wedding_registry_items`
  - `wedding_site_banner`
- **NEVER** create unprefixed tables (`households`, `guests`, `events`, `rsvps`, `registry_items`, `site_banner`).
- **RLS & Security:**
  - `wedding_households`, `wedding_guests`, and `wedding_rsvps` never allow public `SELECT` or `UPDATE` of guest PII.
  - Public household RSVP lookup and per-event saving run through scoped `SECURITY DEFINER` RPCs (`wedding_find_households` and `wedding_save_household_rsvps`) that never return guest emails, phones, addresses, or admin notes.
  - Admin authorization uses `public.wedding_is_admin()` (`app_metadata` claim or `public.wedding_admins` allowlist).
  - Keep `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `RESEND_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` strictly in Supabase Edge Function secrets (never `VITE_*`).
