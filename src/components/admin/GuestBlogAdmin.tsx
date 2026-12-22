import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, PenLine, RefreshCw, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { setBlogPostApproval } from '../../lib/adminApi';
import {
  BlogPostPhotoRow,
  deleteBlogPhoto,
  deleteBlogPost,
  updateBlogPost,
} from '../../lib/blogApi';

interface GuestBlogRow {
  id: string;
  author_name: string;
  category: string;
  title: string;
  body: string;
  photo_url: string | null;
  pinned: boolean;
  approved: boolean | null;
  created_at: string | null;
}

interface GuestBlogAdminProps {
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  story: 'Story',
  photo: 'Photo',
  anecdote: 'Anecdote',
  tip: 'Tip',
  question: 'Question',
};

export function GuestBlogAdmin({ onError, onStatus }: GuestBlogAdminProps) {
  const [posts, setPosts] = useState<GuestBlogRow[]>([]);
  const [photosByPost, setPhotosByPost] = useState<Record<string, BlogPostPhotoRow[]>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [postRes, photoRes] = await Promise.all([
      supabase
        .from('wedding_blog_posts')
        .select(
          'id, author_name, category, title, body, photo_url, pinned, approved, created_at'
        )
        .order('created_at', { ascending: false }),
      supabase
        .from('wedding_blog_post_photos')
        .select('id, post_id, photo_url, sort_order, created_at')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

    if (postRes.error) {
      onError(`Could not load guest blog posts: ${postRes.error.message}`);
    }
    setPosts((postRes.data ?? []) as GuestBlogRow[]);

    const nextPhotos: Record<string, BlogPostPhotoRow[]> = {};
    for (const p of (photoRes.data ?? []) as BlogPostPhotoRow[]) {
      (nextPhotos[p.post_id] ??= []).push(p);
    }
    setPhotosByPost(nextPhotos);
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSetApproval = async (post: GuestBlogRow, approved: boolean) => {
    setBusyId(post.id);
    const result = await setBlogPostApproval(post.id, approved);
    setBusyId(null);
    if (result.error) {
      onError(result.error);
      return;
    }
    onStatus(
      approved
        ? `"${post.title}" approved and visible to guests.`
        : `"${post.title}" hidden from guests.`
    );
    load();
  };

  const handleDeletePost = async (post: GuestBlogRow) => {
    if (
      !window.confirm(
        `Delete "${post.title}" permanently? This also removes its photos and replies.`
      )
    ) {
      return;
    }
    setBusyId(post.id);
    try {
      await deleteBlogPost(post.id);
      onStatus(`"${post.title}" deleted.`);
      load();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not delete the post.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveTitle = async (post: GuestBlogRow) => {
    const title = editTitle.trim();
    const body = editBody.trim();
    if (!title || !body) return;
    setBusyId(post.id);
    try {
      await updateBlogPost(post.id, { title, body });
      onStatus(`"${title}" updated.`);
      setEditingId(null);
      load();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update the post.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemovePhoto = async (photo: BlogPostPhotoRow) => {
    if (!window.confirm('Remove this photo from the post?')) return;
    setBusyId(photo.id);
    try {
      await deleteBlogPhoto(photo.id);
      setPhotosByPost((prev) => {
        const next = { ...prev };
        next[photo.post_id] = (next[photo.post_id] ?? []).filter(
          (p) => p.id !== photo.id
        );
        return next;
      });
      onStatus('Photo removed from the post.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not remove the photo.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-palm" />
      </div>
    );
  }

  const pendingCount = posts.filter((p) => p.approved === false).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sand-dark bg-white p-6">
        <h2 className="font-serif text-2xl text-palm">Guest Blog Moderation</h2>
        <p className="mt-1 text-sm text-stone">
          Stories, photos, tips, and questions guests share on the private blog.
          Only approved posts are visible to other guests; authors always see
          their own posts. {pendingCount > 0 && `${pendingCount} awaiting review.`}
        </p>
        <button
          type="button"
          onClick={load}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-palm hover:text-palm-light"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh List
        </button>
      </div>

      {posts.length === 0 && (
        <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
          No guest blog posts yet.
        </p>
      )}

      {posts.map((post) => (
        <div
          key={post.id}
          className="rounded-2xl border border-sand-dark bg-white p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                    post.approved
                      ? 'bg-palm/10 text-palm'
                      : 'bg-gold/20 text-ink'
                  }`}
                >
                  {post.approved ? 'Approved' : 'Pending Review'}
                </span>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold uppercase text-stone">
                  {CATEGORY_LABELS[post.category] ?? post.category}
                </span>
                {post.pinned && (
                  <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink">
                    Pinned
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-serif text-2xl text-palm">{post.title}</h3>
              <p className="text-xs text-stone">
                By {post.author_name}
                {post.created_at
                  ? ` · ${new Date(post.created_at).toLocaleDateString()}`
                  : ''}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (editingId === post.id) {
                    setEditingId(null);
                  } else {
                    setEditingId(post.id);
                    setEditTitle(post.title);
                    setEditBody(post.body);
                  }
                }}
                title={editingId === post.id ? 'Cancel edit' : 'Edit post'}
                className="rounded-lg p-1.5 text-stone hover:bg-sand hover:text-palm"
              >
                {editingId === post.id ? (
                  <X className="h-4 w-4" />
                ) : (
                  <PenLine className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                disabled={busyId === post.id}
                onClick={() => handleDeletePost(post)}
                title="Delete post"
                className="rounded-lg p-1.5 text-stone hover:bg-terracotta/10 hover:text-terracotta disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              {post.approved ? (
                <button
                  type="button"
                  disabled={busyId === post.id}
                  onClick={() => handleSetApproval(post, false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-terracotta hover:bg-terracotta/10 disabled:opacity-60"
                >
                  <X className="h-3.5 w-3.5" />
                  Unapprove
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyId === post.id}
                  onClick={() => handleSetApproval(post, true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-palm-light disabled:opacity-60"
                >
                  {busyId === post.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Approve
                </button>
              )}
            </div>
          </div>

          <p className="mt-3 whitespace-pre-line text-sm text-stone">{post.body}</p>
          {(photosByPost[post.id]?.length ?? 0) > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {photosByPost[post.id].map((photo) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-xl border border-sand-dark bg-sand"
                >
                  <img
                    src={photo.photo_url}
                    alt={`Photo from ${post.author_name}`}
                    className="max-h-72 w-full object-cover"
                  />
                  <button
                    type="button"
                    disabled={busyId === photo.id}
                    onClick={() => handleRemovePhoto(photo)}
                    title="Remove photo"
                    className="absolute right-2 top-2 rounded-full bg-ink/70 p-1.5 text-ivory opacity-0 transition-opacity hover:bg-terracotta group-hover:opacity-100 disabled:opacity-50"
                  >
                    {busyId === photo.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
          {post.photo_url && (
            <img
              src={post.photo_url}
              alt={`Photo from ${post.author_name}`}
              className="mt-4 max-h-72 w-auto rounded-xl border border-sand-dark object-cover"
            />
          )}

          {editingId === post.id && (
            <div className="mt-4 space-y-3 rounded-2xl border border-gold/40 bg-sand/30 p-4">
              <h4 className="font-serif text-lg text-palm">Edit Post</h4>
              <input
                type="text"
                maxLength={140}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <textarea
                rows={4}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busyId === post.id}
                  onClick={() => handleSaveTitle(post)}
                  className="inline-flex items-center gap-2 rounded-full bg-palm px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-palm-light disabled:opacity-60"
                >
                  {busyId === post.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-full border border-sand-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-stone hover:border-palm hover:text-palm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
