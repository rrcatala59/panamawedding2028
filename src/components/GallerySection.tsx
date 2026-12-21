import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Camera, CheckCircle2, Loader2, Upload, X } from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { fetchApprovedPhotos, WeddingPhotoRow } from '../lib/weddingDb';
import { uploadWeddingPhoto } from '../lib/weddingApi';
import { isSupabaseConfigured } from '../lib/supabase';

interface GallerySectionProps {
  lang: Language;
}

const PREVIEW_GALLERY = [
  {
    id: 'preview-1',
    album: 'panama',
    public_url: '/images/hero-panama.jpg',
    caption: 'Casco Viejo terrace views at twilight',
  },
  {
    id: 'preview-2',
    album: 'casco-viejo',
    public_url: '/images/casco-courtyard.jpg',
    caption: 'Sunlit colonial courtyards in Panama City',
  },
  {
    id: 'preview-3',
    album: 'panama',
    public_url: '/images/panama-coast.jpg',
    caption: 'Golden hour along Panama’s Pacific coast',
  },
];

const ALBUM_OPTIONS = [
  { value: 'engagement', label: { en: 'Engagement', es: 'Compromiso' } },
  { value: 'providence', label: { en: 'Providence, RI', es: 'Providence, RI' } },
  { value: 'panama', label: { en: 'Panama City', es: 'Ciudad de Panamá' } },
  { value: 'wedding-weekend', label: { en: 'Wedding Weekend', es: 'Fin de Semana' } },
  { value: 'guests', label: { en: 'Guest Candids', es: 'Fotos de Invitados' } },
];

export function GallerySection({ lang }: GallerySectionProps) {
  const [photos, setPhotos] = useState<WeddingPhotoRow[]>([]);
  const [activeAlbum, setActiveAlbum] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [album, setAlbum] = useState('guests');
  const [caption, setCaption] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchApprovedPhotos().then((rows) => {
      if (active) setPhotos(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const hasLivePhotos = photos.length > 0;

  const albumList = useMemo(() => {
    const source = hasLivePhotos ? photos : PREVIEW_GALLERY;
    const unique = Array.from(new Set(source.map((p) => p.album)));
    return ['all', ...unique];
  }, [hasLivePhotos, photos]);

  const visiblePhotos = useMemo(() => {
    const source = hasLivePhotos ? photos : PREVIEW_GALLERY;
    if (activeAlbum === 'all') return source;
    return source.filter((p) => p.album === activeAlbum);
  }, [activeAlbum, hasLivePhotos, photos]);

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadError(
        lang === 'en'
          ? 'Please choose a photo to upload.'
          : 'Por favor selecciona una foto.'
      );
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const recorded = await uploadWeddingPhoto(file, {
        album,
        caption: caption.trim() || undefined,
        guestEmail: guestEmail.trim() || undefined,
        inviteCode: inviteCode.trim() || undefined,
      });

      if (recorded.approved) {
        setPhotos((prev) => [
          { ...recorded, uploaded_by_email: guestEmail.trim() || null },
          ...prev,
        ]);
      }

      setUploadSuccess(
        recorded.approved
          ? lang === 'en'
            ? 'Photo uploaded and published to the gallery!'
            : '¡Foto subida y publicada en la galería!'
          : lang === 'en'
          ? 'Thank you! Your photo was uploaded and sent to Allison & Ryan for approval.'
          : '¡Gracias! Tu foto fue subida y enviada a Allison y Ryan para aprobación.'
      );
      setFile(null);
      setCaption('');
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Please verify your email and invite code.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <section id="gallery" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              {UI_COPY.gallery.eyebrow[lang]}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
              {UI_COPY.gallery.heading[lang]}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone">
              {UI_COPY.gallery.intro[lang]}
            </p>
          </div>

          {isSupabaseConfigured && (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                setUploadSuccess(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory shadow-sm transition-colors hover:bg-palm-light"
            >
              <Camera className="h-4 w-4 text-gold-light" />
              {lang === 'en' ? 'Upload a Photo' : 'Subir Foto'}
            </button>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {albumList.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveAlbum(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] transition-colors ${
                activeAlbum === tab
                  ? 'bg-palm text-ivory'
                  : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
              }`}
            >
              {tab === 'all'
                ? lang === 'en'
                  ? 'All Photos'
                  : 'Todas'
                : tab.replace(/-/g, ' ')}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.map((item) => (
            <figure
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-sand-dark bg-white shadow-sm"
            >
              <div className="aspect-[4/3] overflow-hidden bg-sand">
                <img
                  src={item.public_url}
                  alt={item.caption || 'Panama Wedding 2028 gallery photo'}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              {item.caption && (
                <figcaption className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm text-stone">
                  <span>{item.caption}</span>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-widest text-gold">
                    {item.album.replace(/-/g, ' ')}
                  </span>
                </figcaption>
              )}
            </figure>
          ))}
        </div>

        {!hasLivePhotos && (
          <p className="mt-6 text-center text-xs uppercase tracking-[0.18em] text-stone/80">
            {lang === 'en'
              ? 'Preview gallery shown · Approved guest & couple photos from photos.panamawedding2028.com appear here automatically'
              : 'Galería de muestra · Las fotos aprobadas de photos.panamawedding2028.com aparecerán aquí automáticamente'}
          </p>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-palm/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-3xl bg-ivory p-7 text-ink shadow-2xl sm:p-9">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close upload modal"
              className="absolute right-5 top-5 rounded-full p-2 text-stone hover:bg-sand hover:text-palm"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              photos.panamawedding2028.com
            </p>
            <h3 className="mt-1 font-serif text-3xl text-palm">
              {lang === 'en' ? 'Share a Wedding Photo' : 'Comparte una Foto'}
            </h3>
            <p className="mt-2 text-sm text-stone">
              {lang === 'en'
                ? 'Enter your registered email and invite code (or sign in as an admin) to upload directly to our album.'
                : 'Ingresa tu correo registrado y código de invitación para subir una foto al álbum.'}
            </p>

            {uploadSuccess ? (
              <div className="mt-6 rounded-2xl border border-palm/20 bg-palm/5 p-6 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-palm" />
                <p className="mt-3 text-sm font-medium text-palm">
                  {uploadSuccess}
                </p>
                <button
                  type="button"
                  onClick={() => setUploadSuccess(null)}
                  className="mt-5 rounded-full bg-palm px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-ivory"
                >
                  {lang === 'en' ? 'Upload Another' : 'Subir Otra'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                    {lang === 'en' ? 'Photo File (Max 15 MB)' : 'Archivo de Foto (Máx. 15 MB)'} *
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/avif"
                    required
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="mt-1.5 block w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-xs text-stone file:mr-3 file:rounded-full file:border-0 file:bg-palm file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-ivory"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                      {lang === 'en' ? 'Album' : 'Álbum'}
                    </label>
                    <select
                      value={album}
                      onChange={(e) => setAlbum(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                    >
                      {ALBUM_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                      {lang === 'en' ? 'Invite Code' : 'Código de Invitación'}
                    </label>
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="PW28-XXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                    {lang === 'en' ? 'Your Registered Email' : 'Tu Correo Registrado'}
                  </label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                    {lang === 'en' ? 'Caption (Optional)' : 'Descripción (Opcional)'}
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Sunset toast in Casco Viejo...'
                        : 'Brindis al atardecer en Casco Viejo...'
                    }
                    className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                  />
                </div>

                {uploadError && (
                  <p className="rounded-xl bg-terracotta/10 px-4 py-2.5 text-xs font-medium text-terracotta">
                    {uploadError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-palm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-palm-light disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {lang === 'en' ? 'Uploading...' : 'Subiendo...'}
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 text-gold-light" />
                      {lang === 'en' ? 'Upload Photo' : 'Subir Foto'}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
