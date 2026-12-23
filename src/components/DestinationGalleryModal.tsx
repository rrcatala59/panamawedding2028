import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  MapPin,
  Play,
  X,
} from 'lucide-react';
import { Language } from '../data/wedding';
import { PanamaDestination } from '../data/panamaDestinations';

interface DestinationGalleryModalProps {
  destination: PanamaDestination | null;
  initialIndex?: number;
  lang: Language;
  onClose: () => void;
  onOpenGuide?: (slug: string) => void;
}

export function DestinationGalleryModal({
  destination,
  initialIndex = 0,
  lang,
  onClose,
  onOpenGuide,
}: DestinationGalleryModalProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    setActiveIndex(initialIndex);
  }, [destination?.slug, initialIndex]);

  useEffect(() => {
    if (!destination) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % destination.media.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex(
          (prev) => (prev - 1 + destination.media.length) % destination.media.length
        );
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [destination, onClose]);

  if (!destination || destination.media.length === 0) return null;

  const safeIndex = Math.min(activeIndex, destination.media.length - 1);
  const activeItem = destination.media[safeIndex];
  const total = destination.media.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${destination.title[lang]} ${t('gallery', 'galería')}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-ivory/15 bg-ivory shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-sand-dark bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-serif text-2xl font-normal text-palm sm:text-3xl">
                {destination.title[lang]}
              </h3>
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-palm">
                {safeIndex + 1} / {total}
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-stone">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" />
              {destination.region[lang]}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onOpenGuide && (
              <button
                type="button"
                onClick={() => onOpenGuide(destination.slug)}
                className="hidden items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-palm-light sm:inline-flex"
              >
                {t('Full Guide', 'Guía Completa')}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Close gallery', 'Cerrar galería')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand-dark bg-sand/50 text-palm transition-colors hover:bg-palm hover:text-ivory"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Stage */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
          {activeItem.type === 'video' ? (
            <div className="relative h-full w-full bg-black">
              <video
                key={activeItem.url}
                src={activeItem.url}
                poster={activeItem.posterUrl}
                controls
                autoPlay
                muted
                playsInline
                className="h-full w-full object-contain"
              />
              <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-coral px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow">
                <Film className="h-3.5 w-3.5" />
                {t('HD Video', 'Video HD')}
                {activeItem.durationSeconds ? ` · ${activeItem.durationSeconds}s` : ''}
              </span>
            </div>
          ) : (
            <img
              src={activeItem.url}
              alt={activeItem.caption[lang]}
              className="h-full w-full object-cover"
            />
          )}

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label={t('Previous item', 'Anterior')}
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-palm shadow-lg transition hover:scale-105 hover:bg-white sm:left-4 sm:h-11 sm:w-11"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={t('Next item', 'Siguiente')}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-palm shadow-lg transition hover:scale-105 hover:bg-white sm:right-4 sm:h-11 sm:w-11"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption & Pexels Attribution */}
        <div className="flex flex-col gap-2 border-t border-sand-dark bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-sm font-medium text-ink">
            {activeItem.caption[lang]}
          </p>
          <a
            href={activeItem.pexelsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs text-stone transition-colors hover:text-palm"
          >
            <span>
              {activeItem.type === 'video'
                ? t('Video by', 'Video de')
                : t('Photo by', 'Foto de')}{' '}
              <strong className="font-semibold text-palm">
                {activeItem.photographer}
              </strong>{' '}
              on Pexels
            </span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Thumbnail Strip */}
        <div className="overflow-x-auto border-t border-sand-dark bg-sand/60 px-5 py-3.5 sm:px-7">
          <div className="grid min-w-[440px] grid-cols-5 gap-2.5 sm:min-w-0">
            {destination.media.map((item, idx) => {
              const isActive = idx === safeIndex;
              const thumbSrc = item.type === 'video' ? item.posterUrl : item.url;
              return (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={item.caption[lang]}
                  className={`group relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all ${
                    isActive
                      ? 'border-gold ring-2 ring-gold/40'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  {thumbSrc && (
                    <img
                      src={thumbSrc}
                      alt={item.caption[lang]}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                  {item.type === 'video' && (
                    <span className="absolute inset-0 flex flex-col items-center justify-center bg-ink/40 text-white">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-coral/95 shadow">
                        <Play className="ml-0.5 h-4 w-4 fill-white" />
                      </span>
                      {item.durationSeconds && (
                        <span className="mt-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold">
                          {item.durationSeconds}s
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {onOpenGuide && (
            <button
              type="button"
              onClick={() => onOpenGuide(destination.slug)}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ivory sm:hidden"
            >
              {t('Open Full Destination Guide', 'Abrir Guía Completa')}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
