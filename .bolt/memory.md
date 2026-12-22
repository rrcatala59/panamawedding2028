# Project memory

## Product intent & audience

- **Private, invitation-only** destination wedding site for panamawedding2028.com (Allison & Ryan, Early 2028, Providence, RI → Panama City, Panama).
- **Zero public bypass:** Unauthenticated visitors on ANY URL or hash (`/#panama`, `/#rsvp`, `/#discover/*`, `/#blog`, `/#admin`) see ONLY the warm `PrivateGate` Welcome / Sign-In / Invite Registration screen.
- Registration flow: invited guest enters **Invitation Code** + **Last Name or Email** → verified via `wedding_verify_invite` → enters full name, email, optional phone/address, and creates a password via `wedding-register-guest` Edge Function → future sign-ins use email + password. New signups land in a **pending-approval queue**; approved guests can sign in, pending/rejected are locked out.
- Private **Guest Blog & Q&A** (`wedding_blog_posts` + `wedding_blog_comments`): guests share stories, photos (uploaded to Cloudflare R2), tips, advice, questions. Posts/photos start **unapproved**; approval makes them visible to all, authors still see their own.
- Full **Admin Panel**: registrations approval, blog/photo moderation, invitation generation (reuses households/invite codes), guest management, and admin account administration (add admins, reset any password incl. own, deactivate, remove).

## Brand personality & voice

## Visual design & UX direction

- **Password fields:** every password input site-wide uses a shared reusable show/hide field component with an eye toggle. Fields toggle independently (e.g. password + confirm on registration can be revealed separately to verify a match). Applied to: guest sign-in, guest create/confirm password, admin portal sign-in, add-admin initial password, "set any admin password" (master), and "change my password" (other admins).

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind SPA, deployed via Cloudflare Pages, backed by the **shared Supabase project `expatlifepanama`**.
- **CRITICAL SCHEMA RULE:** Every database table, index, function, and RLS policy MUST use the `wedding_` prefix (e.g. `wedding_admins`, `wedding_posts`, `wedding_events`, `wedding_photos`, `wedding_households`, `wedding_guests` with `auth_user_id`, `wedding_rsvps`, `wedding_registry_items`, `wedding_site_banner`, `wedding_blog_posts`, `wedding_blog_comments`, plus pending-registrations tracking). **NEVER** create unprefixed tables.
- **Admin hierarchy:** Master admin is **Robert Catala** (rcatala@me.com). Allison Catala and Ryan Daly are admins too (placeholder emails `allison.catala@example.com` / `ryan.daly@example.com` until real ones provided). Database-level enforcement blocks non-master admins from ever editing, disabling, or deleting the master admin.
- **RLS & Security:**
  - All wedding content tables require `public.wedding_is_registered_member()` (authenticated wedding admin OR linked `wedding_guests.auth_user_id = auth.uid()`). Registration-approval status is enforced inside the member-access check.
  - Admin password management and account creation go through a dedicated Edge Function using shared `weddingCors`/`weddingAuth` helpers; prefer DB RPCs over duplicating logic in the function.
  - Keep `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `RESEND_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` strictly in Supabase Edge Function secrets (never `VITE_*`). Never store admin passwords anywhere in code or memory.
- Dashboard uses a tab system writing to `wedding_` tables; new panels follow the same patterns; Photos tab retains approve/delete flows.

## Open questions & assumptions

- Real emails for Allison Catala and Ryan Daly needed; master admin can fix via Admins & Passwords tab.
- Exact desired behavior for rejected registrations (delete vs. keep rejected record) not yet specified.