import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Camera,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Loader2,
  Send,
  Smile,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../data/wedding';
import { WeddingMemberProfile } from '../lib/authApi';
import {
  BlogCategory,
  BlogPostRow,
  createBlogPost,
  updateBlogPost,
} from '../lib/blogApi';

export const BLOG_CATEGORIES: Array<{
  id: BlogCategory;
  label: { en: string; es: string };
  chipClass: string;
  activeClass: string;
  icon: typeof BookOpen;
}> = [
  {
    id: 'story',
    label: { en: 'Stories', es: 'Historias' },
    chipClass: 'bg-ocean-50 text-ocean-700',
    activeClass: 'bg-ocean-500 text-white shadow-card',
    icon: BookOpen,
  },
  {
    id: 'photo',
    label: { en: 'Photos', es: 'Fotos' },
    chipClass: 'bg-sun-50 text-sun-600',
    activeClass: 'bg-sun-500 text-ink shadow-card',
    icon: Camera,
  },
  {
    id: 'anecdote',
    label: { en: 'Anecdotes', es: 'Anécdotas' },
    chipClass: 'bg-coral-50 text-coral-700',
    activeClass: 'bg-coral-500 text-white shadow-card',
    icon: Smile,
  },
  {
    id: 'tip',
    label: { en: 'Tips & Advice', es: 'Consejos' },
    chipClass: 'bg-ocean-100/70 text-ocean-700',
    activeClass: 'bg-ocean-600 text-white shadow-card',
    icon: Lightbulb,
  },
  {
    id: 'question',
    label: { en: 'Questions & Q&A', es: 'Preguntas' },
    chipClass: 'bg-coral-100/70 text-coral-700',
    activeClass: 'bg-coral-600 text-white shadow-card',
    icon: HelpCircle,
  },
];

interface BlogComposerModalProps {
  lang: Language;
  member: WeddingMemberProfile;
  editPost?: BlogPostRow | null;
  onClose: () => void;
  onSaved: (post: BlogPostRow, mode: 'create' | 'edit', photoError: string | null) => void;
}

export function BlogComposerModal({
  lang,
  member,
  editPost = null,
  onClose,
  onSaved,
}: BlogComposerModalProps) {
  const isEditing = Boolean(editPost);
  const [category, setCategory] = useState<BlogCategory>(
    editPost?.category ?? 'story'
  );
  const [title, setTitle] = useState(editPost?.title ?? '');
  const [body, setBody] = useState(editPost?.body ?? '');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handleFilesSelected = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setPhotoFiles((prev) => [...prev, ...Array.from(incoming)].slice(0, 8));
  };

  const handleRemoveFile = (index: number) => {
    setPhotoFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError(
        t(
          'Please give your post a title (at least 3 characters).',
          'Escribe un título de al menos 3 caracteres.'
        )
      );
      return;
    }

    if (body.trim().length < 10) {
      setError(
        t(
          'Please share a few more words in your post body.',
          'Escribe un poco más en el cuerpo de tu publicación.'
        )
      );
      return;
    }

    setBusy(true);
    try {
      if (editPost) {
        await updateBlogPost(editPost.id, {
          title: title.trim(),
          body: body.trim(),
          category,
        });
        onSaved(
          {
            ...editPost,
            title: title.trim(),
            body: body.trim(),
            category,
          },
          'edit',
          null
        );
      } else {
        const { post, photoError } = await createBlogPost({
          authorUserId: member.user_id,
          authorName: member.full_name || member.email,
          category,
          title: title.trim(),
          body: body.trim(),
          photoFiles,
        });
        onSaved(post, 'create', photoError);
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not save your post.', 'No se pudo guardar la publicación.')
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit story' : 'Share your story'}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-ivory p-6 shadow-lift sm:rounded-3xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-coral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-coral-600">
              {isEditing
                ? t('Edit Post', 'Editar Publicación')
                : t('Guest Blog', 'Blog de Invitados')}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-ink">
              {isEditing
                ? t('Update Your Story', 'Actualiza Tu Historia')
                : t('Share Your Story', 'Comparte Tu Historia')}
            </h2>
            <p className="mt-1 text-sm text-stone">
              {t(
                'Stories, favorite photos, funny anecdotes, travel tips, and questions — only invited guests can read and reply.',
                'Historias, fotos favoritas, anécdotas, consejos de viaje y preguntas — solo los invitados pueden leer y responder.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone transition-colors hover:bg-sand hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Author Pill */}
        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-ocean-100 bg-ocean-50/80 px-4 py-3">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-ocean-600" />
          <p className="text-xs leading-relaxed text-ink">
            {t('Posting as', 'Publicando como')}{' '}
            <strong className="font-semibold text-ocean-700">
              {member.full_name || member.email}
            </strong>
            {' — '}
            {t(
              'shared privately with Allison & Ryan’s wedding community.',
              'compartido en privado con la comunidad de la boda.'
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Category Picker */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-[0.15em] text-ink">
              {t('Category', 'Categoría')}
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {BLOG_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                      active
                        ? cat.activeClass
                        : 'border border-sand-dark bg-white text-stone hover:border-ocean-400 hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {cat.label[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="composer-title"
              className="block text-xs font-semibold uppercase tracking-[0.15em] text-ink"
            >
              {t('Title', 'Título')} *
            </label>
            <input
              id="composer-title"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                category === 'question'
                  ? t(
                      'e.g. Anyone splitting a van from PTY airport on Feb 18?',
                      'ej. ¿Alguien comparte transporte desde el aeropuerto?'
                    )
                  : category === 'tip'
                  ? t(
                      'e.g. Best rooftop coffee & sunset spot in Casco Viejo!',
                      'ej. ¡El mejor café y atardecer en Casco Viejo!'
                    )
                  : t(
                      'Give your story, photo, or anecdote a headline...',
                      'Dale un título a tu historia, foto o anécdota...'
                    )
              }
              className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-ocean-500"
            />
          </div>

          {/* Body */}
          <div>
            <label
              htmlFor="composer-body"
              className="block text-xs font-semibold uppercase tracking-[0.15em] text-ink"
            >
              {t('Your Story, Tip, or Question', 'Tu Historia, Consejo o Pregunta')} *
            </label>
            <textarea
              id="composer-body"
              rows={5}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t(
                'Share the full details, favorite memory, or question for the group...',
                'Comparte todos los detalles, recuerdo favorito o pregunta para el grupo...'
              )}
              className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors focus:border-ocean-500"
            />
          </div>

          {/* Multi-photo Upload (create mode) */}
          {!isEditing && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-ink">
                {t(
                  'Photos (Optional — up to 8 images, max 15 MB each)',
                  'Fotos (Opcional — hasta 8 imágenes)'
                )}
              </label>
              <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand-dark bg-sand/40 px-4 py-5 text-center transition-colors hover:border-ocean-400 hover:bg-ocean-50/40">
                <Upload className="h-5 w-5 text-ocean-500" />
                <span className="text-xs font-medium text-ink">
                  {t(
                    'Click to pick photos from your device',
                    'Haz clic para elegir fotos desde tu dispositivo'
                  )}
                </span>
                <span className="text-[11px] text-stone">
                  {t(
                    'JPG, PNG, WEBP, HEIC, or AVIF · A sunny Panama cover is used if you skip photos',
                    'JPG, PNG, WEBP, HEIC o AVIF · Se usa una portada de Panamá si no agregas fotos'
                  )}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/heic,image/avif"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="sr-only"
                />
              </label>

              {photoFiles.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {photoFiles.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-full border border-ocean-100 bg-white px-3 py-1.5 text-xs text-ink shadow-sm"
                    >
                      <Camera className="h-3 w-3 text-ocean-500" />
                      <span className="max-w-[160px] truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        aria-label={`Remove ${file.name}`}
                        className="text-stone hover:text-coral-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-coral-400/40 bg-coral-50 px-4 py-3 text-xs font-medium text-coral-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-sand-dark bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone transition-colors hover:border-ink hover:text-ink"
            >
              {t('Cancel', 'Cancelar')}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition-colors hover:bg-coral-600 disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {isEditing
                ? t('Save Changes', 'Guardar Cambios')
                : t('Publish Story', 'Publicar Historia')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
