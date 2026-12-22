import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Clock,
  Heart,
  MessageCircle,
  PenLine,
  Pin,
  Search,
  ThumbsUp,
} from 'lucide-react';
import { Language } from '../data/wedding';
import { WeddingMemberProfile } from '../lib/authApi';
import {
  BlogCategory,
  BlogCommentRow,
  BlogPostRow,
  BlogReactionRow,
  estimateReadingMinutes,
  fetchBlogComments,
  fetchBlogPosts,
  fetchBlogReactions,
  getPostCoverUrl,
} from '../lib/blogApi';
import { BLOG_CATEGORIES, BlogComposerModal } from './BlogComposerModal';

interface GuestBlogSectionProps {
  lang: Language;
  member: WeddingMemberProfile;
  onOpenPost: (postId: string) => void;
}

export function GuestBlogSection({
  lang,
  member,
  onOpenPost,
}: GuestBlogSectionProps) {
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [comments, setComments] = useState<BlogCommentRow[]>([]);
  const [reactions, setReactions] = useState<BlogReactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState<BlogCategory | 'all'>('all');
  const [keyword, setKeyword] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  const loadBlog = useCallback(async () => {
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
    loadBlog();
  }, [loadBlog]);

  const replyCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of comments) {
      map.set(c.post_id, (map.get(c.post_id) ?? 0) + 1);
    }
    return map;
  }, [comments]);

  const reactionCounts = useMemo(() => {
    const map = new Map<string, { heart: number; thumbs_up: number }>();
    for (const r of reactions) {
      if (!r.post_id) continue;
      const entry = map.get(r.post_id) ?? { heart: 0, thumbs_up: 0 };
      entry[r.emoji] += 1;
      map.set(r.post_id, entry);
    }
    return map;
  }, [reactions]);

  const visiblePosts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeFilter !== 'all' && p.category !== activeFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.author_name.toLowerCase().includes(q)
      );
    });
  }, [activeFilter, keyword, posts]);

  const showFeatured =
    activeFilter === 'all' && !keyword.trim() && visiblePosts.length > 0;
  const featured = showFeatured ? visiblePosts[0] : undefined;
  const gridPosts = featured ? visiblePosts.slice(1) : visiblePosts;

  return (
    <section id="blog" className="bg-sand/65 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        {/* Editorial Magazine Header (ExpatLifePhilippines style) */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-ocean-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-ocean-700">
              {t('Guest Blog', 'Blog de Invitados')}
            </span>
            <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
              {t(
                'Stories, photos, tips & Q&A',
                'Historias, fotos, consejos y preguntas'
              )}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-stone">
              {t(
                'A private space just for Allison & Ryan’s guests — swap favorite memories, travel advice, Panama finds, and open questions before we fly south.',
                'Un espacio privado para los invitados de Allison y Ryan: comparte recuerdos, consejos de viaje y preguntas antes de volar a Panamá.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setComposerOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-card transition-all hover:bg-coral-600 hover:shadow-lift"
          >
            <PenLine className="h-4 w-4" />
            {t('Share Your Story', 'Comparte Tu Historia')}
          </button>
        </div>

        {notice && (
          <div className="mt-6 rounded-2xl border border-sun-400/50 bg-sun-50 px-5 py-3.5 text-sm text-ink">
            {notice}
          </div>
        )}

        {/* Filter Pills + Keyword Search */}
        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeFilter === 'all'
                  ? 'bg-ocean-600 text-white shadow-card'
                  : 'bg-white text-ink hover:bg-ocean-50'
              }`}
            >
              {t('All', 'Todas')} ({posts.length})
            </button>
            {BLOG_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = activeFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? cat.activeClass
                      : 'bg-white text-ink hover:bg-ocean-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {cat.label[lang]}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t(
                'Search stories, tips, or questions…',
                'Buscar historias, consejos…'
              )}
              aria-label="Search guest blog posts"
              className="w-full rounded-full border border-sand-dark bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-ocean-500"
            />
          </div>
        </div>

        {/* Loading / Empty / Magazine Feed */}
        {loading ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-sand-dark bg-white/70"
              />
            ))}
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-ocean-400/40 bg-white/80 p-12 text-center">
            <MessageCircle className="mx-auto h-10 w-10 text-coral-400" />
            <h3 className="mt-4 font-serif text-3xl font-bold text-ink">
              {posts.length === 0
                ? t('Start the conversation!', '¡Inicia la conversación!')
                : t(
                    'Nothing matches those filters yet',
                    'No encontramos publicaciones con esos filtros'
                  )}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone">
              {posts.length === 0
                ? t(
                    'Share a favorite memory of Allison & Ryan, post a throwback photo, drop a Panama tip, or ask a question.',
                    'Comparte un recuerdo de Allison y Ryan, sube una foto o haz una pregunta.'
                  )
                : t(
                    'Try clearing your search or write a new post on this topic.',
                    'Prueba otra búsqueda o escribe una nueva publicación.'
                  )}
            </p>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-sm hover:bg-coral-600"
            >
              <PenLine className="h-4 w-4" />
              {t('Write the First Story', 'Escribir la Primera Historia')}
            </button>
          </div>
        ) : (
          <>
            {/* Featured 2-Column Spotlight Card */}
            {featured && (() => {
              const catMeta =
                BLOG_CATEGORIES.find((c) => c.id === featured.category) ??
                BLOG_CATEGORIES[0];
              const CatIcon = catMeta.icon;
              const stats = reactionCounts.get(featured.id) ?? {
                heart: 0,
                thumbs_up: 0,
              };
              const replies = replyCounts.get(featured.id) ?? 0;

              return (
                <button
                  type="button"
                  onClick={() => onOpenPost(featured.id)}
                  className="group card-elevated mt-8 grid w-full overflow-hidden text-left hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-400 md:grid-cols-2"
                >
                  <div className="relative min-h-[260px] overflow-hidden bg-sand md:h-full">
                    <img
                      src={getPostCoverUrl(featured)}
                      alt={featured.title}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-coral-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                      {featured.pinned ? (
                        <>
                          <Pin className="h-3 w-3" />
                          {t('Featured', 'Destacado')}
                        </>
                      ) : (
                        t('Latest', 'Más reciente')
                      )}
                    </span>
                    {featured.photos.length > 1 && (
                      <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        <Camera className="h-3 w-3" />
                        {featured.photos.length}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col justify-center p-7 sm:p-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${catMeta.chipClass}`}
                      >
                        <CatIcon className="h-3.5 w-3.5" />
                        {catMeta.label[lang]}
                      </span>
                      {featured.approved === false && (
                        <span className="rounded-full bg-coral-50 px-2.5 py-1 text-[11px] font-semibold text-coral-600">
                          {t('Pending Review', 'Pendiente')}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-serif text-3xl font-bold leading-snug text-ink transition-colors group-hover:text-coral-600 sm:text-4xl">
                      {featured.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone sm:text-base">
                      {featured.body}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-sand-dark pt-5 text-xs text-stone">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold text-ink">
                          {featured.author_name}
                        </span>
                        <span>
                          {new Date(featured.created_at).toLocaleDateString(
                            lang === 'es' ? 'es-PA' : 'en-US',
                            { month: 'long', day: 'numeric', year: 'numeric' }
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-ocean-500" />
                          {estimateReadingMinutes(featured.body)} min
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-coral-50 px-2.5 py-1 font-semibold text-coral-600">
                          <Heart className="h-3 w-3" />
                          {stats.heart}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-ocean-50 px-2.5 py-1 font-semibold text-ocean-600">
                          <ThumbsUp className="h-3 w-3" />
                          {stats.thumbs_up}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 font-semibold text-ink">
                          <MessageCircle className="h-3 w-3" />
                          {replies}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })()}

            {/* 3-Column Magazine Card Grid */}
            {gridPosts.length > 0 && (
              <div className="mt-12">
                <h3 className="font-serif text-2xl font-bold text-ink">
                  {activeFilter === 'all' && !keyword.trim()
                    ? t('More community stories', 'Más historias de la comunidad')
                    : t('Matching posts', 'Publicaciones encontradas')}
                  <span className="ml-2 text-base font-normal text-stone">
                    ({gridPosts.length})
                  </span>
                </h3>

                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {gridPosts.map((post) => {
                    const catMeta =
                      BLOG_CATEGORIES.find((c) => c.id === post.category) ??
                      BLOG_CATEGORIES[0];
                    const CatIcon = catMeta.icon;
                    const stats = reactionCounts.get(post.id) ?? {
                      heart: 0,
                      thumbs_up: 0,
                    };
                    const replies = replyCounts.get(post.id) ?? 0;

                    return (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => onOpenPost(post.id)}
                        className="group card-elevated flex flex-col overflow-hidden text-left hover:-translate-y-0.5 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-sand">
                          <img
                            src={getPostCoverUrl(post)}
                            alt={post.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {post.pinned && (
                            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-sun-500 px-2.5 py-0.5 text-[11px] font-semibold text-ink shadow-sm">
                              <Pin className="h-3 w-3" />
                              {t('Pinned', 'Fijado')}
                            </span>
                          )}
                          {post.photos.length > 1 && (
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2 py-0.5 text-[11px] font-semibold text-white">
                              <Camera className="h-3 w-3" />+{post.photos.length - 1}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${catMeta.chipClass}`}
                              >
                                <CatIcon className="h-3 w-3" />
                                {catMeta.label[lang]}
                              </span>
                              {post.approved === false && (
                                <span className="rounded-full bg-coral-50 px-2 py-0.5 text-[10px] font-semibold text-coral-600">
                                  {t('Pending', 'Pendiente')}
                                </span>
                              )}
                            </div>

                            <h4 className="mt-3 font-serif text-xl font-bold leading-snug text-ink transition-colors group-hover:text-coral-600">
                              {post.title}
                            </h4>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone">
                              {post.body}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-sand-dark/80 pt-3.5 text-xs text-stone">
                            <span className="truncate font-semibold text-ink">
                              {post.author_name}
                            </span>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3 text-ocean-500" />
                                {estimateReadingMinutes(post.body)}m
                              </span>
                              <span className="inline-flex items-center gap-1 text-coral-600">
                                <Heart className="h-3 w-3" />
                                {stats.heart}
                              </span>
                              <span className="inline-flex items-center gap-1 text-ocean-600">
                                <MessageCircle className="h-3 w-3" />
                                {replies}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {composerOpen && (
        <BlogComposerModal
          lang={lang}
          member={member}
          onClose={() => setComposerOpen(false)}
          onSaved={(created, _mode, photoError) => {
            setPosts((prev) => [created, ...prev]);
            if (photoError) {
              setNotice(
                t(
                  `Your story was saved, though a photo could not upload: ${photoError}`,
                  `Tu historia se guardó, pero no se pudo subir una foto: ${photoError}`
                )
              );
            } else {
              setNotice(
                t(
                  'Your story is live! Click any card to read, react, and reply.',
                  '¡Tu historia ya está publicada! Haz clic en cualquier tarjeta para leer y responder.'
                )
              );
            }
          }}
        />
      )}
    </section>
  );
}
