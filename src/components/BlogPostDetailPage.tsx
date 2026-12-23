import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Globe,
  Heart,
  Loader2,
  MessageCircle,
  Pencil,
  Pin,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { Language } from '../data/wedding';
import { WeddingMemberProfile } from '../lib/authApi';
import { SiteLegalBar } from './SiteLegalBar';
import {
  BlogCommentRow,
  BlogEmoji,
  BlogPostPhotoRow,
  BlogPostRow,
  BlogReactionRow,
  createBlogComment,
  deleteBlogComment,
  deleteBlogPhoto,
  deleteBlogPost,
  estimateReadingMinutes,
  fetchBlogComments,
  fetchBlogPosts,
  fetchBlogReactions,
  getPostCoverUrl,
  toggleBlogReaction,
  togglePinBlogPost,
} from '../lib/blogApi';
import { BLOG_CATEGORIES, BlogComposerModal } from './BlogComposerModal';

interface BlogPostDetailPageProps {
  postId: string;
  lang: Language;
  member: WeddingMemberProfile;
  onToggleLang: () => void;
  onOpenPost: (postId: string) => void;
  onBack: () => void;
}

export function BlogPostDetailPage({
  postId,
  lang,
  member,
  onToggleLang,
  onOpenPost,
  onBack,
}: BlogPostDetailPageProps) {
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [comments, setComments] = useState<BlogCommentRow[]>([]);
  const [reactions, setReactions] = useState<BlogReactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [removingPhotoId, setRemovingPhotoId] = useState<string | null>(null);
  const [reactionHint, setReactionHint] = useState<string | null>(null);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [postRows, commentRows, reactionRows] = await Promise.all([
      fetchBlogPosts(),
      fetchBlogComments(),
      fetchBlogReactions(),
    ]);
    setPosts(postRows);
    setComments(commentRows);
    setReactions(reactionRows);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll, postId]);

  const post = useMemo(
    () => posts.find((p) => p.id === postId) ?? null,
    [posts, postId]
  );

  const postComments = useMemo(
    () => comments.filter((c) => c.post_id === postId),
    [comments, postId]
  );

  const morePosts = useMemo(
    () => posts.filter((p) => p.id !== postId).slice(0, 3),
    [posts, postId]
  );

  const getReactionStats = (
    target: { postId?: string; commentId?: string },
    emoji: BlogEmoji
  ) => {
    const matched = reactions.filter((r) =>
      target.postId
        ? r.post_id === target.postId && r.emoji === emoji
        : r.comment_id === target.commentId && r.emoji === emoji
    );
    return {
      count: matched.length,
      mine: matched.some((r) => r.user_id === member.user_id),
    };
  };

  const handleToggleReaction = async (
    target: { postId?: string; commentId?: string },
    emoji: BlogEmoji
  ) => {
    const res = await toggleBlogReaction({
      postId: target.postId,
      commentId: target.commentId,
      emoji,
    });
    if (res.unavailable) {
      setReactionHint(
        t(
          'Reactions will turn on once migration 010_wedding_blog_reactions.sql is applied in Supabase.',
          'Las reacciones se activarán al ejecutar la migración 010_wedding_blog_reactions.sql.'
        )
      );
      return;
    }
    setReactionHint(null);
    const refreshed = await fetchBlogReactions();
    setReactions(refreshed);
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    setCommentBusy(true);
    try {
      const created = await createBlogComment({
        postId: post.id,
        authorUserId: member.user_id,
        authorName: member.full_name || member.email,
        body: commentText,
      });
      setComments((prev) => [...prev, created]);
      setCommentText('');
    } finally {
      setCommentBusy(false);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    if (!window.confirm(t('Delete this story?', '¿Eliminar esta historia?'))) {
      return;
    }
    await deleteBlogPost(post.id);
    onBack();
  };

  const handleTogglePin = async () => {
    if (!post) return;
    await togglePinBlogPost(post.id, !post.pinned);
    await loadAll();
  };

  const handleRemovePhoto = async (photo: BlogPostPhotoRow) => {
    if (!window.confirm(t('Remove this photo?', '¿Eliminar esta foto?'))) return;
    setRemovingPhotoId(photo.id);
    try {
      await deleteBlogPhoto(photo.id);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === photo.post_id
            ? { ...p, photos: p.photos.filter((ph) => ph.id !== photo.id) }
            : p
        )
      );
    } finally {
      setRemovingPhotoId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory">
        <Loader2 className="h-7 w-7 animate-spin text-ocean-500" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center">
        <h1 className="font-serif text-4xl font-bold text-ink">
          {t('Story not found', 'Historia no encontrada')}
        </h1>
        <p className="mt-2 max-w-md text-sm text-stone">
          {t(
            'This post may have been removed or is no longer available.',
            'Esta publicación puede haber sido eliminada.'
          )}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-coral-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('Back to Guest Blog', 'Volver al Blog')}
        </button>
      </div>
    );
  }

  const catMeta =
    BLOG_CATEGORIES.find((c) => c.id === post.category) ?? BLOG_CATEGORIES[0];
  const CatIcon = catMeta.icon;
  const canManage = member.is_admin || post.author_user_id === member.user_id;
  const coverUrl = getPostCoverUrl(post);
  const readingMins = estimateReadingMinutes(post.body);
  const heartStats = getReactionStats({ postId: post.id }, 'heart');
  const thumbStats = getReactionStats({ postId: post.id }, 'thumbs_up');

  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-sand-dark bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ocean-600 transition-colors hover:text-coral-600"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('Back to Guest Blog', 'Volver al Blog')}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle language"
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-stone hover:border-ocean-500 hover:text-ink"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === 'en' ? 'ES' : 'EN'}
            </button>

            {canManage && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark bg-white px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-ocean-500"
                >
                  <Pencil className="h-3.5 w-3.5 text-ocean-500" />
                  <span className="hidden sm:inline">{t('Edit', 'Editar')}</span>
                </button>
                {member.is_admin && (
                  <button
                    type="button"
                    onClick={handleTogglePin}
                    title={post.pinned ? 'Unpin' : 'Pin'}
                    className={`rounded-full border p-2 ${
                      post.pinned
                        ? 'border-sun-500 bg-sun-50 text-sun-600'
                        : 'border-sand-dark bg-white text-stone hover:border-sun-500'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDeletePost}
                  title="Delete post"
                  className="rounded-full border border-sand-dark bg-white p-2 text-stone hover:border-coral-500 hover:text-coral-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
        {/* Badges + Title + Meta */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${catMeta.chipClass}`}
          >
            <CatIcon className="h-3.5 w-3.5" />
            {catMeta.label[lang]}
          </span>
          {post.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sun-50 px-3 py-1 text-xs font-semibold text-sun-600">
              <Pin className="h-3 w-3" />
              {t('Featured', 'Destacado')}
            </span>
          )}
          {post.approved === false && (
            <span className="inline-flex items-center gap-1 rounded-full bg-coral-50 px-3 py-1 text-xs font-semibold text-coral-600">
              {t('Pending Review', 'Pendiente')}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
          {post.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-sand-dark pb-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone">
            <span className="font-semibold text-ink">{post.author_name}</span>
            <span>
              {new Date(post.created_at).toLocaleDateString(
                lang === 'es' ? 'es-PA' : 'en-US',
                { month: 'long', day: 'numeric', year: 'numeric' }
              )}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-ocean-500" />
              {readingMins} {t('min read', 'min de lectura')}
            </span>
          </div>

          {/* Warm Reaction Bar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleToggleReaction({ postId: post.id }, 'heart')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                heartStats.mine
                  ? 'bg-coral-500 text-white shadow-sm'
                  : 'border border-sand-dark bg-white text-ink hover:border-coral-400 hover:bg-coral-50 hover:text-coral-600'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${heartStats.mine ? 'fill-current' : ''}`}
              />
              {t('Love', 'Me encanta')}
              {heartStats.count > 0 && <span>· {heartStats.count}</span>}
            </button>

            <button
              type="button"
              onClick={() =>
                handleToggleReaction({ postId: post.id }, 'thumbs_up')
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                thumbStats.mine
                  ? 'bg-ocean-500 text-white shadow-sm'
                  : 'border border-sand-dark bg-white text-ink hover:border-ocean-400 hover:bg-ocean-50 hover:text-ocean-600'
              }`}
            >
              <ThumbsUp
                className={`h-3.5 w-3.5 ${thumbStats.mine ? 'fill-current' : ''}`}
              />
              {t('Helpful', 'Útil')}
              {thumbStats.count > 0 && <span>· {thumbStats.count}</span>}
            </button>
          </div>
        </div>

        {reactionHint && (
          <p className="mt-4 rounded-xl bg-sun-50 px-4 py-2.5 text-xs text-ink">
            {reactionHint}
          </p>
        )}

        {/* Cover Image */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-sand-dark bg-sand shadow-card">
          <img
            src={coverUrl}
            alt={post.title}
            className="max-h-[520px] w-full object-cover"
          />
        </div>

        {/* Full Story Body */}
        <div className="mx-auto mt-10 max-w-3xl">
          <p className="whitespace-pre-line text-base leading-8 text-ink/90 sm:text-lg">
            {post.body}
          </p>
        </div>

        {/* Additional Uploaded Gallery Photos */}
        {post.photos.length > 0 && (
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-bold text-ink">
              {t('Attached Photos', 'Fotos Adjuntas')} ({post.photos.length})
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {post.photos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-2xl border border-sand-dark bg-sand shadow-sm"
                >
                  <img
                    src={photo.photo_url}
                    alt={post.title}
                    loading="lazy"
                    className="h-64 w-full object-cover"
                  />
                  {canManage && (
                    <button
                      type="button"
                      disabled={removingPhotoId === photo.id}
                      onClick={() => handleRemovePhoto(photo)}
                      aria-label="Remove photo"
                      className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-coral-600 shadow-card transition-opacity hover:bg-coral-50"
                    >
                      {removingPhotoId === photo.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Comments & Q&A Replies */}
        <section className="mt-14 rounded-3xl border border-sand-dark bg-sand/55 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-ink">
            <MessageCircle className="h-5 w-5 text-coral-500" />
            {postComments.length}{' '}
            {postComments.length === 1
              ? t('Reply', 'Respuesta')
              : t('Replies', 'Respuestas')}
          </h2>

          <div className="mt-5 space-y-3">
            {postComments.map((comment) => {
              const cHeart = getReactionStats(
                { commentId: comment.id },
                'heart'
              );
              const cThumb = getReactionStats(
                { commentId: comment.id },
                'thumbs_up'
              );
              const canDeleteComment =
                member.is_admin || comment.author_user_id === member.user_id;

              return (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-sand-dark/80 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-ink">
                        {comment.author_name}{' '}
                        <span className="font-normal text-stone">
                          ·{' '}
                          {new Date(comment.created_at).toLocaleDateString(
                            lang === 'es' ? 'es-PA' : 'en-US',
                            { month: 'short', day: 'numeric', year: 'numeric' }
                          )}
                        </span>
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink/90">
                        {comment.body}
                      </p>
                    </div>
                    {canDeleteComment && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteBlogComment(comment.id);
                          setComments((prev) =>
                            prev.filter((c) => c.id !== comment.id)
                          );
                        }}
                        aria-label="Delete reply"
                        className="rounded-lg p-1 text-stone hover:bg-coral-50 hover:text-coral-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleReaction(
                          { commentId: comment.id },
                          'thumbs_up'
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                        cThumb.mine
                          ? 'bg-ocean-50 text-ocean-600'
                          : 'text-stone hover:bg-sand'
                      }`}
                    >
                      <ThumbsUp
                        className={`h-3 w-3 ${cThumb.mine ? 'fill-current' : ''}`}
                      />
                      {cThumb.count}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleReaction({ commentId: comment.id }, 'heart')
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                        cHeart.mine
                          ? 'bg-coral-50 text-coral-600'
                          : 'text-stone hover:bg-sand'
                      }`}
                    >
                      <Heart
                        className={`h-3 w-3 ${cHeart.mine ? 'fill-current' : ''}`}
                      />
                      {cHeart.count}
                    </button>
                  </div>
                </div>
              );
            })}

            {postComments.length === 0 && (
              <p className="rounded-2xl border border-dashed border-sand-dark bg-white/70 p-6 text-center text-sm text-stone">
                {t(
                  'No replies yet — share a tip, answer, or note below!',
                  'Aún no hay respuestas — ¡deja un consejo o mensaje abajo!'
                )}
              </p>
            )}
          </div>

          <form onSubmit={handleAddComment} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t(
                'Write a reply or answer...',
                'Escribe una respuesta...'
              )}
              className="flex-1 rounded-full border border-sand-dark bg-white px-5 py-3 text-sm outline-none focus:border-ocean-500"
            />
            <button
              type="submit"
              disabled={commentBusy || !commentText.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-coral-500 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm hover:bg-coral-600 disabled:opacity-60"
            >
              {commentBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {t('Post Reply', 'Responder')}
            </button>
          </form>
        </section>

        {/* More Guest Stories Strip */}
        {morePosts.length > 0 && (
          <section className="mt-16 border-t border-sand-dark pt-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-3xl font-bold text-ink">
                {t('More Guest Stories', 'Más Historias de Invitados')}
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-coral-600 hover:underline"
              >
                {t('View All Stories', 'Ver Todas')}
              </button>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {morePosts.map((item) => {
                const itemCat =
                  BLOG_CATEGORIES.find((c) => c.id === item.category) ??
                  BLOG_CATEGORIES[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenPost(item.id)}
                    className="group card-elevated overflow-hidden text-left hover:shadow-lift"
                  >
                    <div className="relative h-36 overflow-hidden bg-sand">
                      <img
                        src={getPostCoverUrl(item)}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${itemCat.chipClass}`}
                      >
                        {itemCat.label[lang]}
                      </span>
                      <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-ink group-hover:text-coral-600">
                        {item.title}
                      </h3>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ocean-600 group-hover:text-coral-600">
                        {t('Read Story', 'Leer')}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </article>

      <footer className="bg-[#14324A]">
        <SiteLegalBar lang={lang} variant="dark" />
      </footer>

      {editing && (
        <BlogComposerModal
          lang={lang}
          member={member}
          editPost={post}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setPosts((prev) =>
              prev.map((p) => (p.id === updated.id ? updated : p))
            );
          }}
        />
      )}
    </div>
  );
}
