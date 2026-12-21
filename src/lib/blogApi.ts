import { getSupabaseClient, supabase } from './supabase';
import { requestSignedPhotoUpload } from './weddingApi';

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
  created_at: string;
  updated_at: string;
}

export interface BlogCommentRow {
  id: string;
  post_id: string;
  author_user_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

export async function fetchBlogPosts(): Promise<BlogPostRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_blog_posts')
    .select(
      'id, author_user_id, author_name, category, title, body, photo_url, pinned, created_at, updated_at'
    )
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('Could not fetch wedding_blog_posts:', error.message);
    return [];
  }
  return (data ?? []) as BlogPostRow[];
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

export async function createBlogPost(input: {
  authorUserId: string;
  authorName: string;
  category: BlogCategory;
  title: string;
  body: string;
  photoFile?: File | null;
}): Promise<BlogPostRow> {
  const client = getSupabaseClient();
  let photoUrl: string | null = null;

  if (input.photoFile) {
    const signed = await requestSignedPhotoUpload(input.photoFile, {
      album: 'blog',
      caption: input.title,
    });

    const putRes = await fetch(signed.uploadUrl, {
      method: signed.method,
      headers: signed.headers,
      body: input.photoFile,
    });

    if (!putRes.ok) {
      throw new Error(`Photo upload failed (${putRes.status}).`);
    }

    photoUrl = signed.publicUrl;
  }

  const { data, error } = await client
    .from('wedding_blog_posts')
    .insert({
      author_user_id: input.authorUserId,
      author_name: input.authorName,
      category: input.category,
      title: input.title.trim(),
      body: input.body.trim(),
      photo_url: photoUrl,
    })
    .select(
      'id, author_user_id, author_name, category, title, body, photo_url, pinned, created_at, updated_at'
    )
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Could not publish blog post.');
  }

  return data as BlogPostRow;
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
