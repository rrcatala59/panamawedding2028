import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  HelpCircle,
  Lightbulb,
  Loader2,
  MessageCircle,
  PenLine,
  Pin,
  Send,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import { Language } from '../data/wedding';
import { WeddingMemberProfile } from '../lib/authApi';
import {
  BlogCategory,
  BlogCommentRow,
  BlogPostPhotoRow,
  BlogPostRow,
  createBlogComment,
  createBlogPost,
  deleteBlogComment,
  deleteBlogPhoto,
  deleteBlogPost,
  fetchBlogComments,
  fetchBlogPosts,
  togglePinBlogPost,
  updateBlogPost,
} from '../lib/blogApi';

interface GuestBlogSectionProps {
  lang: Language;
  member: WeddingMemberProfile;
}

const CATEGORIES: Array<{
  id: BlogCategory;
  label: { en: string; es: string };
  icon: typeof BookOpen;
}> = [
  { id: 'story', label: { en: 'Stories', es: 'Historias' }, icon: BookOpen },
  { id: 'photo', label: { en: 'Photos', es: 'Fotos' }, icon: Camera },
  { id: 'anecdote', label: { en: 'Anecdotes', es: 'Anécdotas' }, icon: Smile },
  { id: 'tip', label: { en: 'Tips & Advice', es: 'Consejos' }, icon: Lightbulb },
  { id: 'question', label: { en: 'Questions & Q&A', es: 'Preguntas' }, icon: HelpCircle },
];

export function GuestBlogSection({ lang, member }: GuestBlogSectionProps) {
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [comments, setComments] = useState<BlogCommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<BlogCategory | 'all'>('all');

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [category, setCategory] = useState<BlogCategory>('story');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  // Inline edit state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState<BlogCategory>('story');
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [removingPhotoId, setRemovingPhotoId] = useState<string | null>(null);

  // Per-post comment draft & open state
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentSavingId, setCommentSavingId] = useState<string | null>(null);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  const loadBlog = useCallback(async () => {
    setLoading(true);
    const [postRows, commentRows] = await Promise.all([
      fetchBlogPosts(),
      fetchBlogComments(),
    ]);
    setPosts(postRows);
    setComments(commentRows);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadBlog();
  }, [loadBlog]);

  const commentsByPost = useMemo(() => {
    const map = new Map<string, BlogCommentRow[]>();
    for (const c of comments) {
      const list = map.get(c.post_id) ?? [];
      list.push(c);
      map.set(c.post_id, list);
    }
    return map;
  }, [comments]);

  const visiblePosts = useMemo(() => {
    if (activeFilter === 'all') return posts;
    return posts.filter((p) => p.category === activeFilter);
  }, [activeFilter, posts]);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setPostError(null);

    try {
      const { post: created, photoError } = await createBlogPost({
        authorUserId: member.user_id,
        authorName: member.full_name || member.email,
        category,
        title,
        body,
        photoFiles,
      });
      setPosts((prev) => [created, ...prev]);
      setTitle('');
      setBody('');
      setPhotoFiles([]);
      setComposerOpen(false);
      if (photoError) {
        setPostError(photoError);
        setComposerOpen(true);
      }
    } catch (err) {
      setPostError(
        err instanceof Error ? err.message : 'Could not publish post.'
      );
    } finally {
      setPosting(false);
    }
  };

  const startEdit = (post: BlogPostRow) => {
    setEditingPostId(post.id);
    setEditCategory(post.category);
    setEditTitle(post.title);
    setEditBody(post.body);
    setPostError(null);
  };

  const cancelEdit = () => setEditingPostId(null);

  const handleSaveEdit = async (post: BlogPostRow) => {
    if (!editTitle.trim() || !editBody.trim()) return;
    setSavingEdit(true);
    try {
      await updateBlogPost(post.id, {
        title: editTitle.trim(),
        body: editBody.trim(),
        category: editCategory,
      });
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                title: editTitle.trim(),
                body: editBody.trim(),
                category: editCategory,
              }
            : p
        )
      );
      setEditingPostId(null);
    } catch (err) {
      console.warn(err);
      setPostError(
        err instanceof Error ? err.message : 'Could not save changes.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRemovePhoto = async (photo: BlogPostPhotoRow) => {
    if (
      !window.confirm(
        t('Remove this photo?', '¿Eliminar esta foto?')
      )
    ) {
      return;
    }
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
    } catch (err) {
      console.warn(err);
    } finally {
      setRemovingPhotoId(null);
    }
  };

  const handleAddComment = async (postId: string) => {
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    setCommentSavingId(postId);
    try {
      const created = await createBlogComment({
        postId,
        authorUserId: member.user_id,
        authorName: member.full_name || member.email,
        body: text,
      });
      setComments((prev) => [...prev, created]);
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.warn('Comment failed:', err);
    } finally {
      setCommentSavingId(null);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm(t('Delete this post?', '¿Eliminar esta publicación?'))) {
      return;
    }
    try {
      await deleteBlogPost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      console.warn(err);
    }
  };

  const handleTogglePin = async (post: BlogPostRow) => {
    try {
      await togglePinBlogPost(post.id, !post.pinned);
      loadBlog();
    } catch (err) {
      console.warn(err);
    }
  };

  return (
    <section id="blog" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-6">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              {t('Private Community', 'Comunidad Privada')}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
              {t('Guest Blog, Stories & Q&A', 'Blog de Invitados, Historias y Preguntas')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone">
              {t(
                'Share favorite stories about Allison & Ryan, post photos and funny anecdotes, swap Panama travel tips, or ask questions for other guests and the couple.',
                'Comparte historias sobre Allison y Ryan, sube fotos y anécdotas, intercambia consejos de viaje a Panamá o haz preguntas para los demás invitados.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPostError(null);
              setComposerOpen((prev) => !prev);
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-palm px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory shadow-sm transition-colors hover:bg-palm-light"
          >
            {composerOpen ? (
              <>
                <X className="h-4 w-4 text-gold-light" />
                {t('Close Composer', 'Cerrar')}
              </>
            ) : (
              <>
                <PenLine className="h-4 w-4 text-gold-light" />
                {t('Write a Post', 'Escribir Publicación')}
              </>
            )}
          </button>
        </div>

        {/* Post Composer */}
        {composerOpen && (
          <form
            onSubmit={handlePublish}
            className="mt-8 rounded-3xl border border-sand-dark bg-white p-6 shadow-md sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-2xl text-palm">
                {t('Share With Friends & Family', 'Comparte con Familia y Amigos')}
              </h3>
              <span className="text-xs text-stone">
                {t('Posting as', 'Publicando como')}{' '}
                <strong className="text-palm">{member.full_name}</strong>
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-palm text-ivory'
                        : 'border border-sand-dark bg-ivory text-stone hover:border-palm hover:text-palm'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {cat.label[lang]}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm">
                  {t('Title', 'Título')} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    category === 'question'
                      ? t(
                          'e.g. Anyone splitting a van from PTY airport on Feb 18?',
                          'ej. ¿Alguien comparte transporte desde el aeropuerto el 18 de feb?'
                        )
                      : category === 'tip'
                      ? t(
                          'e.g. Best coffee spot we found in Casco Viejo!',
                          'ej. ¡El mejor café que encontramos en Casco Viejo!'
                        )
                      : t(
                          'Give your story, photo, or anecdote a title...',
                          'Dale un título a tu historia, foto o anécdota...'
                        )
                  }
                  className="mt-1.5 w-full rounded-xl border border-sand-dark bg-ivory/40 px-4 py-3 text-sm outline-none focus:border-palm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm">
                  {t('Your Story, Tip, or Question', 'Tu Historia, Consejo o Pregunta')} *
                </label>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={t(
                    'Write away—only registered wedding guests can read and reply here.',
                    'Escribe aquí—solo los invitados registrados pueden leer y responder.'
                  )}
                  className="mt-1.5 w-full rounded-xl border border-sand-dark bg-ivory/40 px-4 py-3 text-sm outline-none focus:border-palm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm">
                  {t(
                    'Attach Photos (Optional, Several Allowed)',
                    'Adjuntar Fotos (Opcional, Varias Permitidas)'
                  )}
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/heic,image/avif"
                  onChange={(e) =>
                    setPhotoFiles(Array.from(e.target.files ?? []))
                  }
                  className="mt-1.5 block w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-xs text-stone file:mr-3 file:rounded-full file:border-0 file:bg-palm file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-ivory"
                />
                {photoFiles.length > 0 && (
                  <p className="mt-1.5 text-xs text-stone">
                    {photoFiles.length}{' '}
                    {t(
                      photoFiles.length === 1 ? 'photo selected' : 'photos selected',
                      photoFiles.length === 1 ? 'foto seleccionada' : 'fotos seleccionadas'
                    )}
                    {' · '}
                    {photoFiles.map((f) => f.name).join(', ')}
                  </p>
                )}
              </div>

              {postError && (
                <p className="rounded-xl bg-terracotta/10 px-4 py-2.5 text-xs font-medium text-terracotta">
                  {postError}
                </p>
              )}

              <button
                type="submit"
                disabled={posting}
                className="inline-flex items-center gap-2 rounded-full bg-palm px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-palm-light disabled:opacity-60"
              >
                {posting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5 text-gold-light" />
                )}
                {t('Publish Post', 'Publicar')}
              </button>
            </div>
          </form>
        )}

        {/* Category Filter Bar */}
        <div className="mt-10 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              activeFilter === 'all'
                ? 'bg-palm text-ivory'
                : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
            }`}
          >
            {t('All Posts', 'Todas')} ({posts.length})
          </button>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = posts.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveFilter(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  activeFilter === cat.id
                    ? 'bg-palm text-ivory'
                    : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {cat.label[lang]}
                {count > 0 && <span className="opacity-75">({count})</span>}
              </button>
            );
          })}
        </div>

        {/* Blog Posts Feed */}
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-6 w-6 animate-spin text-palm" />
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-sand-dark bg-sand/40 p-10 text-center">
            <MessageCircle className="mx-auto h-9 w-9 text-gold" />
            <h3 className="mt-4 font-serif text-3xl text-palm">
              {t(
                'Start the Conversation!',
                '¡Inicia la Conversación!'
              )}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone">
              {t(
                'Be the first to share a favorite Allison & Ryan memory, upload a throwback photo, drop a Panama tip, or ask a question.',
                'Sé el primero en compartir un recuerdo de Allison y Ryan, subir una foto, dejar un consejo de Panamá o hacer una pregunta.'
              )}
            </p>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-palm px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-palm-light"
            >
              <PenLine className="h-3.5 w-3.5 text-gold-light" />
              {t('Write the First Post', 'Escribir la Primera Publicación')}
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {visiblePosts.map((post) => {
              const catMeta =
                CATEGORIES.find((c) => c.id === post.category) ?? CATEGORIES[0];
              const CatIcon = catMeta.icon;
              const postComments = commentsByPost.get(post.id) ?? [];
              const isExpanded = expandedPostId === post.id;
              const canManage =
                member.is_admin || post.author_user_id === member.user_id;

              return (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-3xl border border-sand-dark bg-white shadow-sm"
                >
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {post.pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink">
                            <Pin className="h-3 w-3 text-gold" />
                            {t('Pinned', 'Fijado')}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-palm/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-palm">
                          <CatIcon className="h-3 w-3" />
                          {catMeta.label[lang]}
                        </span>
                        <span className="text-xs text-stone">
                          {post.author_name} ·{' '}
                          {new Date(post.created_at).toLocaleDateString(
                            lang === 'es' ? 'es-PA' : 'en-US',
                            { month: 'short', day: 'numeric', year: 'numeric' }
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {member.is_admin && (
                          <button
                            type="button"
                            onClick={() => handleTogglePin(post)}
                            title={post.pinned ? 'Unpin post' : 'Pin post'}
                            className="rounded-lg p-1.5 text-stone hover:bg-sand hover:text-palm"
                          >
                            <Pin className="h-4 w-4" />
                          </button>
                        )}
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                editingPostId === post.id
                                  ? cancelEdit()
                                  : startEdit(post)
                              }
                              title={editingPostId === post.id ? 'Cancel edit' : 'Edit post'}
                              className="rounded-lg p-1.5 text-stone hover:bg-sand hover:text-palm"
                            >
                              {editingPostId === post.id ? (
                                <X className="h-4 w-4" />
                              ) : (
                                <PenLine className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post.id)}
                              title="Delete post"
                              className="rounded-lg p-1.5 text-stone hover:bg-terracotta/10 hover:text-terracotta"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {editingPostId === post.id ? (
                      <div className="mt-4 space-y-3 rounded-2xl border border-gold/40 bg-sand/30 p-4">
                        <h4 className="font-serif text-lg text-palm">
                          {t('Edit Post', 'Editar Publicación')}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {CATEGORIES.map((cat) => {
                            const Icon = cat.icon;
                            const active = editCategory === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => setEditCategory(cat.id)}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                                  active
                                    ? 'bg-palm text-ivory'
                                    : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
                                }`}
                              >
                                <Icon className="h-3 w-3" />
                                {cat.label[lang]}
                              </button>
                            );
                          })}
                        </div>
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
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(post)}
                            className="inline-flex items-center gap-2 rounded-full bg-palm px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
                          >
                            {savingEdit ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            {t('Save Changes', 'Guardar Cambios')}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="rounded-full border border-sand-dark px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-stone hover:border-palm hover:text-palm"
                          >
                            {t('Cancel', 'Cancelar')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="mt-4 font-serif text-3xl font-normal text-palm">
                          {post.title}
                        </h3>

                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone sm:text-base">
                          {post.body}
                        </p>
                      </>
                    )}

                    {(post.photos.length > 0 || post.photo_url) && (
                      <div
                        className={`mt-5 grid gap-3 ${
                          post.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                        }`}
                      >
                        {post.photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="group relative overflow-hidden rounded-2xl border border-sand-dark bg-sand"
                          >
                            <img
                              src={photo.photo_url}
                              alt={post.title}
                              loading="lazy"
                              className={`w-full object-cover ${
                                post.photos.length === 1
                                  ? 'max-h-[460px]'
                                  : 'max-h-72'
                              }`}
                            />
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => handleRemovePhoto(photo)}
                                title={t('Remove photo', 'Eliminar foto')}
                                className="absolute right-2 top-2 rounded-full bg-ink/70 p-1.5 text-ivory opacity-0 transition-opacity hover:bg-terracotta group-hover:opacity-100"
                              >
                                {removingPhotoId === photo.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <X className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        ))}
                        {post.photos.length === 0 && post.photo_url && (
                          <div className="overflow-hidden rounded-2xl border border-sand-dark bg-sand">
                            <img
                              src={post.photo_url}
                              alt={post.title}
                              loading="lazy"
                              className="max-h-[460px] w-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Replies Toggle */}
                    <div className="mt-6 flex items-center justify-between border-t border-sand-dark pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPostId(isExpanded ? null : post.id)
                        }
                        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-palm hover:text-gold"
                      >
                        <MessageCircle className="h-4 w-4 text-gold" />
                        {postComments.length === 0
                          ? t('Add a Reply / Answer', 'Responder')
                          : `${postComments.length} ${
                              postComments.length === 1
                                ? t('Reply', 'Respuesta')
                                : t('Replies', 'Respuestas')
                            }`}
                      </button>
                    </div>

                    {/* Replies Thread */}
                    {(isExpanded || postComments.length > 0) && (
                      <div className="mt-4 space-y-3 rounded-2xl bg-sand/45 p-4">
                        {postComments.map((comment) => {
                          const canDeleteComment =
                            member.is_admin ||
                            comment.author_user_id === member.user_id;
                          return (
                            <div
                              key={comment.id}
                              className="flex items-start justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm"
                            >
                              <div>
                                <p className="text-xs font-semibold text-palm">
                                  {comment.author_name}{' '}
                                  <span className="font-normal text-stone">
                                    ·{' '}
                                    {new Date(
                                      comment.created_at
                                    ).toLocaleDateString()}
                                  </span>
                                </p>
                                <p className="mt-1 whitespace-pre-line text-stone">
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
                                  className="rounded p-1 text-stone hover:text-terracotta"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleAddComment(post.id);
                          }}
                          className="flex gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={commentDrafts[post.id] ?? ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder={t(
                              'Write a reply or answer...',
                              'Escribe una respuesta...'
                            )}
                            className="flex-1 rounded-full border border-sand-dark bg-white px-4 py-2 text-xs outline-none focus:border-palm"
                          />
                          <button
                            type="submit"
                            disabled={commentSavingId === post.id}
                            className="inline-flex items-center gap-1 rounded-full bg-palm px-4 py-2 text-xs font-semibold text-ivory hover:bg-palm-light disabled:opacity-60"
                          >
                            {commentSavingId === post.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                            {t('Reply', 'Enviar')}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
