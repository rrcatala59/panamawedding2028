import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, RefreshCw, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { setBlogPostApproval } from '../../lib/adminApi';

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
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('wedding_blog_posts')
      .select(
        'id, author_name, category, title, body, photo_url, pinned, approved, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      onError(`Could not load guest blog posts: ${error.message}`);
    }
    setPosts((data ?? []) as GuestBlogRow[]);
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
          {post.photo_url && (
            <img
              src={post.photo_url}
              alt={`Photo from ${post.author_name}`}
              className="mt-4 max-h-72 w-auto rounded-xl border border-sand-dark object-cover"
            />
          )}
        </div>
      ))}
    </div>
  );
}
