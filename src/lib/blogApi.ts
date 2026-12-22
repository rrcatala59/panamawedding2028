import { getSupabaseClient, supabase } from './supabase';
import { uploadWeddingPhoto } from './weddingApi';

export type BlogCategory = 'story' | 'photo' | 'anecdote' | 'tip' | 'question';

export interface BlogPostRow {
  id: string;
  author_user_id: string;
  author_name: string;
  category: BlogCategory;
  title: string;
  body: string;
  photo_url: string | null;
  pinned: boolean;
  approved: boolean | null;
  created_at: string;
  updated_at: string;
  photos: BlogPostPhotoRow[];
}

export interface BlogPostPhotoRow {
  id: string;
  post_id: string;
  photo_url: string;
  sort_order: number;
  created_at: string;
}

export interface BlogCommentRow {
  id: string;
  post_id: string;
  author_user_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

const POST_COLUMNS =
  'id, author_user_id, author_name, category, title, body, photo_url, pinned, approved, created_at, updated_at';

export async function fetchBlogPosts(): Promise<BlogPostRow[]> {
  if (!supabase) return [];
  const [postRes, photoRes] = await Promise.all([
    supabase
      .from('wedding_blog_posts')
      .select(POST_COLUMNS)
      .order('pinned', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('wedding_blog_post_photos')
      .select('id, post_id, photo_url, sort_order, created_at')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
  ]);

  if (postRes.error) {
    console.warn('Could not fetch wedding_blog_posts:', postRes.error.message);
    return [];
  }

  const photoRows = (photoRes.data ?? []) as BlogPostPhotoRow[];
  const photosByPost = new Map<string, BlogPostPhotoRow[]>();
  for (const p of photoRows) {
    const list = photosByPost.get(p.post_id) ?? [];
    list.push(p);
    photosByPost.set(p.post_id, list);
  }

  return ((postRes.data ?? []) as Omit<BlogPostRow, 'photos'>[]).map((post) => ({
    ...post,
    photos: photosByPost.get(post.id) ?? [],
  }));
}

export async function fetchBlogComments(): Promise<BlogCommentRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_blog_comments')
    .select('id, post_id, author_user_id, author_name, body, created_at')
    .order('created_at', { ascending: true });

  if (error) {
    console.warn('Could not fetch wedding_blog_comments:', error.message);
    return [];
  }
  return (data ?? []) as BlogCommentRow[];
}

export interface CreateBlogPostInput {
  authorUserId: string;
  authorName: string;
  category: BlogCategory;
  title: string;
  body: string;
  photoFiles?: File[];
}

export async function createBlogPost(
  input: CreateBlogPostInput
): Promise<{ post: BlogPostRow; photoError: string | null }> {
  const client = getSupabaseClient();

  const { data, error } = await client
    .from('wedding_blog_posts')
    .insert({
      author_user_id: input.authorUserId,
      author_name: input.authorName,
      category: input.category,
      title: input.title.trim(),
      body: input.body.trim(),
    })
    .select(POST_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Could not publish blog post.');
  }

  const post = data as Omit<BlogPostRow, 'photos'>;

  let photos: BlogPostPhotoRow[] = [];
  let photoError: string | null = null;
  try {
    photos = await uploadPostPhotos(post.id, input.title, input.photoFiles);
  } catch (err) {
    // The post itself is saved; surface the photo problem but don't lose it.
    photoError = err instanceof Error ? err.message : 'Photo upload failed.';
  }

  return { post: { ...post, photos }, photoError };
}

/** Uploads each file server-side (browser → Edge Function → R2) and records gallery rows. */
export async function uploadPostPhotos(
  postId: string,
  caption: string,
  files?: File[] | null
): Promise<BlogPostPhotoRow[]> {
  if (!files || files.length === 0) return [];

  const uploaded: BlogPostPhotoRow[] = [];
  for (let i = 0; i < files.length; i++) {
    const photo = await uploadWeddingPhoto(files[i], {
      album: 'blog',
      caption: files.length > 1 ? `${caption} (${i + 1}/${files.length})` : caption,
    });

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('wedding_blog_post_photos')
      .insert({
        post_id: postId,
        photo_url: photo.public_url,
        object_key: photo.object_key,
        sort_order: i,
      })
      .select('id, post_id, photo_url, sort_order, created_at')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'Could not save a photo to the post.');
    }
    uploaded.push(data as BlogPostPhotoRow);
  }

  return uploaded;
}

export async function updateBlogPost(
  postId: string,
  updates: { title?: string; body?: string; category?: BlogCategory }
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wedding_blog_posts')
    .update(updates)
    .eq('id', postId);
  if (error) throw new Error(error.message);
}

export async function deleteBlogPhoto(photoId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wedding_blog_post_photos')
    .delete()
    .eq('id', photoId);
  if (error) throw new Error(error.message);
}

export async function deleteBlogPost(postId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wedding_blog_posts')
    .delete()
    .eq('id', postId);
  if (error) throw new Error(error.message);
}

export async function togglePinBlogPost(
  postId: string,
  pinned: boolean
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wedding_blog_posts')
    .update({ pinned })
    .eq('id', postId);
  if (error) throw new Error(error.message);
}

export async function createBlogComment(input: {
  postId: string;
  authorUserId: string;
  authorName: string;
  body: string;
}): Promise<BlogCommentRow> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('wedding_blog_comments')
    .insert({
      post_id: input.postId,
      author_user_id: input.authorUserId,
      author_name: input.authorName,
      body: input.body.trim(),
    })
    .select('id, post_id, author_user_id, author_name, body, created_at')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Could not post comment.');
  }
  return data as BlogCommentRow;
}

export async function deleteBlogComment(commentId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wedding_blog_comments')
    .delete()
    .eq('id', commentId);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// Reactions & editorial magazine display helpers
// ----------------------------------------------------------------------------

export type BlogEmoji = 'heart' | 'thumbs_up';

export interface BlogReactionRow {
  id: string;
  post_id: string | null;
  comment_id: string | null;
  user_id: string;
  emoji: BlogEmoji;
}

export async function fetchBlogReactions(): Promise<BlogReactionRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_blog_reactions')
    .select('id, post_id, comment_id, user_id, emoji');

  if (error) {
    // Gracefully return empty if migration 010 hasn't been applied yet
    return [];
  }
  return (data ?? []) as BlogReactionRow[];
}

export async function toggleBlogReaction(input: {
  postId?: string;
  commentId?: string;
  emoji: BlogEmoji;
}): Promise<{ active: boolean; unavailable?: boolean }> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc('wedding_toggle_blog_reaction', {
    p_post_id: input.postId ?? null,
    p_comment_id: input.commentId ?? null,
    p_emoji: input.emoji,
  });

  if (error) {
    return { active: false, unavailable: true };
  }
  return { active: Boolean((data as { active?: boolean } | null)?.active) };
}

export function estimateReadingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const CATEGORY_FALLBACK_COVER: Record<BlogCategory, string> = {
  story: '/images/hero-panama.jpg',
  photo: '/images/panama-coast.jpg',
  anecdote: '/images/casco-courtyard.jpg',
  tip: '/images/panama-coast.jpg',
  question: '/images/casco-courtyard.jpg',
};

export function getPostCoverUrl(post: BlogPostRow): string {
  return (
    post.photos[0]?.photo_url ||
    post.photo_url ||
    CATEGORY_FALLBACK_COVER[post.category] ||
    '/images/hero-panama.jpg'
  );
}
