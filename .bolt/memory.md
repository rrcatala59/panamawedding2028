# Project memory

## Product intent & audience

- **Private, invitation-only** destination wedding site for panamawedding2028.com (Allison & Ryan, Early 2028, Providence, RI → Panama City, Panama).
- **Zero public bypass:** Unauthenticated visitors on ANY URL or hash (`/#panama`, `/#rsvp`, `/#discover/*`, `/#blog`, `/#admin`) see ONLY the warm `PrivateGate` Welcome / Sign-In / Invite Registration screen.
- Registration flow: invited guest enters **Invitation Code** + **Last Name or Email** → verified via `wedding_verify_invite` → enters full name, email, optional phone/address, and creates a password via `wedding-register-guest` Edge Function → future sign-ins use email + password.
- Includes a private **Guest Blog & Q&A** (`wedding_blog_posts` + `wedding_blog_comments`) where registered guests share stories, photos (uploaded to Cloudflare R2), anecdotes, tips, advice, and questions.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind SPA, deployed via Cloudflare Pages, backed by the **shared Supabase project `expatlifepanama`**.
- **CRITICAL SCHEMA RULE:** Every single database table, index, function, and RLS policy MUST use the `wedding_` prefix so it never collides with other `expatlifepanama` tables:
  - `wedding_admins`
  - `wedding_posts`
  - `wedding_events`
  - `wedding_photos`
  - `wedding_households`
  - `wedding_guests` (includes `auth_user_id` linking registered accounts)
  - `wedding_rsvps`
  - `wedding_registry_items`
  - `wedding_site_banner`
  - `wedding_blog_posts`
  - `wedding_blog_comments`
- **NEVER** create unprefixed tables (`households`, `guests`, `events`, `rsvps`, `registry_items`, `site_banner`).
- **RLS & Security:**
  - All wedding content tables require `public.wedding_is_registered_member()` (authenticated wedding admin OR linked `wedding_guests.auth_user_id = auth.uid()`). Unauthenticated visitors and unrelated `expatlifepanama` users cannot read wedding data.
  - Keep `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `RESEND_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` strictly in Supabase Edge Function secrets (never `VITE_*`).
