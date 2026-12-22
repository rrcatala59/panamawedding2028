# Project memory

## Product intent & audience

- **Private, invitation-only** destination wedding site for panamawedding2028.com (Allison & Ryan, Early 2028, Providence, RI → Panama City, Panama).
- **Zero public bypass:** Unauthenticated visitors on ANY URL or hash (`/#panama`, `/#rsvp`, `/#discover/*`, `/#blog`, `/#admin`) see ONLY the warm `PrivateGate` Welcome / Sign-In / Invite Registration screen.
- Registration flow: invited guest enters **Invitation Code** + **Last Name or Email** → verified via `wedding_verify_invite` → enters full name, email, optional phone/address, and creates a password via `wedding-register-guest` Edge Function → future sign-ins use email + password. New signups land in a **pending-approval queue**; approved guests can sign in, pending/rejected are locked out.
- Private **Guest Blog & Q&A** (`wedding_blog_posts` + `wedding_blog_comments`): guests share stories, photos (uploaded to Cloudflare R2), tips, advice, questions. Posts/photos start **unapproved**; approval makes them visible to all, authors still see their own.
- Full **Admin Panel**: registrations approval, blog/photo moderation, invitation generation, guest management, and admin account administration (add admins, reset any password incl. own, deactivate, remove).

## Brand personality & voice

## Visual design & UX direction

- **Color Palette (Option E — Pacific Sunset Beach):** Sunlit shell ivory (`#FFFDF9`), sunlit dune (`#FDF3E7`), coastal ocean blue (`#1D6FA5` / `palm` / `ocean-500`), bright sky ocean (`#3A9AD9`), sunset peach-coral CTAs (`#F06A4E` / `coral-500`), beach gold accents (`#F2B138` / `gold`), coastal navy ink (`#14324A`), and `.bg-pacific-sunset` gradient (`#1D6FA5 → #3A9AD9 → #F06A4E`) for feature banners.
- **Typography:** `Playfair Display` (editorial serif for headings) paired with `Plus Jakarta Sans` (body).
- **Guest Blog layout (ExpatLifePhilippines style):** Editorial magazine layout with category filter pills + keyword search, wide 2-column featured spotlight card, 3-column photo card grid (with cover image fallback per category), popup `BlogComposerModal` (multi-photo create + edit), dedicated full story reading page (`#blog/<postId>`) with replies & `♥ Love` / `👍 Helpful` reactions (`wedding_blog_reactions`).
- **Password fields:** every password input site-wide uses a shared reusable show/hide field component with an eye toggle, applied to guest sign-in, guest create/confirm password, admin portal sign-in, add-admin initial password, "set any admin password" (master), and "change my password".

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind SPA, deployed via Cloudflare Pages, backed by the **shared Supabase project `expatlifepanama`**.
- **CRITICAL SCHEMA RULE:** Every table, index, function, and RLS policy MUST use the `wedding_` prefix (e.g. `wedding_admins`, `wedding_posts`, `wedding_events`, `wedding_photos`, `wedding_households`, `wedding_guests` with `auth_user_id`, `wedding_rsvps`, `wedding_registry_items`, `wedding_site_banner`, `wedding_blog_posts`, `wedding_blog_comments`, `wedding_blog_reactions`, plus pending-registrations tracking). **NEVER** create unprefixed tables.
- **Admin hierarchy:** Master admin is **Robert Catala** (rcatala@me.com). Database-level enforcement blocks non-master admins from ever editing, disabling, or deleting the master admin.
- **Real admin emails:** Allison Catala uses **allison.catala@gmail.com** (registered admin). Placeholder `allison.catala@example.com` entry should be deleted. Ryan Daly still on placeholder `ryan.daly@example.com` until his real email creates his account.
- **Idempotent admin registration:** Adding an admin whose email already exists refreshes their details instead of erroring (retry-safe). Master admin can never be demoted or modified this way.
- **Photo upload architecture (fixed "Failed to fetch"):** browser→R2 direct uploads were blocked by missing CORS rules; uploads now route photo bytes through the signing Edge Function (server-side upload to R2), with direct path as fallback for very large files. Applied to blog posts, guest gallery, and admin uploader. ~15 MB per-file limit.
- **R2 secret hygiene (ongoing fix):** A "non-2xx status code" from the upload Edge Function was traced to a corrupted **`R2_ACCESS_KEY_ID`** secret holding a 64-char value (the Secret Access Key) instead of the 32-char Access Key ID. The function now checks both `R2_ACCESS_KEY_ID` and the duplicate `R2_ACCESS_KEY` and uses whichever holds a valid 32-char key. User must fix the secret value manually in Bolt → database icon → Secrets; `R2_ACCESS_KEY` (duplicate) can be deleted. Secret changes take effect immediately, no redeploy. **Rotate the Cloudflare token once uploads are confirmed** — key values were exposed in chat. Never store secret values in code or memory.
- **"Invalid login credentials"** on admin sign-in means email/password mismatch, not a bug; master admin can reset via "Set Any Admin Password".
- **Harmless known noise:** sign-out may log a "session not found" message when a session already expired — benign.
- **RLS & Security:**
  - All wedding content tables require `public.wedding_is_registered_member()` (authenticated wedding admin OR linked `wedding_guests.auth_user_id = auth.uid()`); registration-approval status enforced inside the member-access check.
  - Admin password management and account creation go through a dedicated Edge Function using shared `weddingCors`/`weddingAuth` helpers; prefer DB RPCs over duplicating logic in the function.
  - Keep `R2_*`, `RESEND_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` strictly in Supabase Edge Function secrets (never `VITE_*`). Never store admin passwords anywhere in code or memory.
- Dashboard uses a tab system writing to `wedding_` tables; new panels follow the same patterns; Photos tab retains approve/delete flows.

## Open questions & assumptions

- Confirm the corrected `R2_ACCESS_KEY_ID` secret value resolves upload errors, then rotate the Cloudflare token.
- Ryan Daly's real email still needed; master admin can create his account and delete the placeholder via Admins & Passwords tab.
- Exact behavior for rejected registrations (delete vs. keep rejected record) not yet specified.
- R2 bucket CORS rules were never configured; if the direct-upload fallback is needed, the bucket must be configured manually.