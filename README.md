# PanamaWedding2028 (`panamawedding2028.com`)

Bilingual (English / Spanish) wedding website for **Allison & Ryan's Early 2028 Wedding** (Providence, RI → Panama City, Panama), built with **Vite + React + TypeScript + Tailwind CSS + Supabase + Cloudflare R2 + Resend**.

## Architecture

- **Frontend:** Vite + React + TypeScript + Tailwind CSS
- **Database & Auth:** Shared Supabase project `expatlifepanama` using `wedding_`-prefixed tables (`wedding_posts`, `wedding_events`, `wedding_photos`, `wedding_guests`, `wedding_rsvps`, `wedding_admins`) with strict Row Level Security.
- **Photo Uploads:** `wedding-photo-upload-sign` Supabase Edge Function signing short-lived Cloudflare R2 `PUT` URLs (`panamawedding-photos` → `https://photos.panamawedding2028.com`).
- **Guest Announcements:** `wedding-send-announcement` Supabase Edge Function sending individualized emails via Resend (`updates@panamawedding2028.com`), restricted to authenticated wedding admins.
- **Admin Portal:** Visit `/#admin` (or click **Admin** in the footer) to sign in and manage guests, RSVPs, photo approvals, wedding posts, events, and email announcements.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in only the client-safe Supabase variables:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

> **Security:** Keep `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `RESEND_API_KEY` strictly in Supabase Edge Function secrets—never in client `.env` files and never with a `VITE_` prefix.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run typecheck
npm run lint
npm run build
```
