/*
# Multiple photos per guest-blog post

1. New Tables
- `wedding_blog_post_photos`: extra photo gallery rows for a blog post.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `post_id` (uuid, not null, references wedding_blog_posts(id) ON DELETE
    CASCADE — deleting a post removes its photos)
  - `photo_url` (text, not null) — public R2 URL of the uploaded photo
  - `object_key` (text, null) — R2 object key for reference
  - `sort_order` (integer, not null, default 0) — display order
  - `created_at` (timestamptz, not null, default now())

2. Modified Tables
- None. `wedding_blog_posts.photo_url` is kept as the primary/legacy photo.

3. Security
- RLS enabled. SELECT: registered members only. INSERT/UPDATE/DELETE: the
  post's author or a wedding admin, verified through the posts table's own
  RLS (authors and admins are the only ones who can see unapproved rows,
  and approved posts are visible to members but only author/admin pass the
  explicit author check in the write policies).
- Grants: SELECT/INSERT/UPDATE/DELETE to authenticated (RLS gates rows).

4. Notes
- Photo uploads themselves continue to flow through the
  wedding-photo-upload-sign Edge Function (server-side to R2).
*/

CREATE TABLE IF NOT EXISTS public.wedding_blog_post_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.wedding_blog_posts(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  object_key text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS wedding_blog_post_photos_post_idx
  ON public.wedding_blog_post_photos (post_id, sort_order);

ALTER TABLE public.wedding_blog_post_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wedding_blog_post_photos_member_select" ON public.wedding_blog_post_photos;
CREATE POLICY "wedding_blog_post_photos_member_select"
ON public.wedding_blog_post_photos FOR SELECT
TO authenticated
USING (public.wedding_is_registered_member());

DROP POLICY IF EXISTS "wedding_blog_post_photos_author_or_admin_insert" ON public.wedding_blog_post_photos;
CREATE POLICY "wedding_blog_post_photos_author_or_admin_insert"
ON public.wedding_blog_post_photos FOR INSERT
TO authenticated
WITH CHECK (
  public.wedding_is_registered_member()
  AND EXISTS (
    SELECT 1 FROM public.wedding_blog_posts p
    WHERE p.id = post_id
      AND (p.author_user_id = (SELECT auth.uid()) OR public.wedding_is_admin())
  )
);

DROP POLICY IF EXISTS "wedding_blog_post_photos_author_or_admin_update" ON public.wedding_blog_post_photos;
CREATE POLICY "wedding_blog_post_photos_author_or_admin_update"
ON public.wedding_blog_post_photos FOR UPDATE
TO authenticated
USING (
  public.wedding_is_registered_member()
  AND EXISTS (
    SELECT 1 FROM public.wedding_blog_posts p
    WHERE p.id = post_id
      AND (p.author_user_id = (SELECT auth.uid()) OR public.wedding_is_admin())
  )
)
WITH CHECK (
  public.wedding_is_registered_member()
  AND EXISTS (
    SELECT 1 FROM public.wedding_blog_posts p
    WHERE p.id = post_id
      AND (p.author_user_id = (SELECT auth.uid()) OR public.wedding_is_admin())
  )
);

DROP POLICY IF EXISTS "wedding_blog_post_photos_author_or_admin_delete" ON public.wedding_blog_post_photos;
CREATE POLICY "wedding_blog_post_photos_author_or_admin_delete"
ON public.wedding_blog_post_photos FOR DELETE
TO authenticated
USING (
  public.wedding_is_registered_member()
  AND EXISTS (
    SELECT 1 FROM public.wedding_blog_posts p
    WHERE p.id = post_id
      AND (p.author_user_id = (SELECT auth.uid()) OR public.wedding_is_admin())
  )
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_blog_post_photos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_blog_post_photos TO service_role;
