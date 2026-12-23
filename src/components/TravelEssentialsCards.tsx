import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ExternalLink,
  Images,
  Lightbulb,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { Language } from '../data/wedding';
import {
  EssentialPhoto,
  TRAVEL_ESSENTIAL_GUIDES,
  TravelEssentialGuide,
} from '../data/travelEssentials';

interface TravelEssentialsCardsProps {
  lang: Language;
}

const CARD_THEME: Record<
  TravelEssentialGuide['id'],
  {
    icon: typeof Sun;
    headerBg: string;
    badgeText: string;
    statAccent: string;
    iconWrap: string;
  }
> = {
  weather: {
    icon: Sun,
    headerBg: 'bg-gradient-to-r from-sun-500 via-coral-400 to-coral-500',
    badgeText: 'text-white/95',
    statAccent: 'text-coral-600',
    iconWrap: 'bg-coral-50 text-coral-600',
  },
  currency: {
    icon: CircleDollarSign,
    headerBg: 'bg-gradient-to-r from-ocean-600 via-ocean-500 to-palm-light',
    badgeText: 'text-gold-light',
    statAccent: 'text-ocean-600',
    iconWrap: 'bg-ocean-50 text-ocean-600',
  },
  passport: {
    icon: ShieldCheck,
    headerBg: 'bg-gradient-to-r from-ink via-ocean-700 to-ocean-500',
    badgeText: 'text-gold-light',
    statAccent: 'text-palm',
    iconWrap: 'bg-sand text-palm',
  },
};

export function TravelEssentialsCards({ lang }: TravelEssentialsCardsProps) {
  const [lightbox, setLightbox] = useState<{
    guideTitle: string;
    photos: EssentialPhoto[];
    index: number;
  } | null>(null);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
              }
            : null
        );
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox]);

  const activePhoto = lightbox ? lightbox.photos[lightbox.index] : null;

  return (
    <div className="space-y-7">
      {TRAVEL_ESSENTIAL_GUIDES.map((guide) => {
        const theme = CARD_THEME[guide.id];
        const Icon = theme.icon;

        return (
          <article
            key={guide.id}
            className="overflow-hidden rounded-3xl border border-sand-dark bg-white shadow-card"
          >
            {/* Header Banner */}
            <div className={`${theme.headerBg} px-6 py-7 text-white sm:px-9 sm:py-8`}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="max-w-3xl">
                  <p
                    className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] ${theme.badgeText}`}
                  >
                    <Icon className="h-4 w-4" />
                    {guide.eyebrow[lang]}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
                    {guide.title[lang]}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/90 sm:text-base">
                    {guide.intro[lang]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      guideTitle: guide.title[lang],
                      photos: guide.photos,
                      index: 0,
                    })
                  }
                  className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-white/35 bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                >
                  <Images className="h-3.5 w-3.5" />
                  {t(`View Photos (${guide.photos.length})`, `Ver Fotos (${guide.photos.length})`)}
                </button>
              </div>
            </div>

            {/* Key Quick-Fact Stats */}
            <div className="grid grid-cols-2 divide-x divide-y divide-sand-dark border-b border-sand-dark bg-sand/40 lg:grid-cols-4 lg:divide-y-0">
              {guide.stats.map((stat) => (
                <div key={stat.label.en} className="px-4 py-4 text-center sm:py-5">
                  <p className="font-serif text-2xl font-bold text-palm sm:text-3xl">
                    {stat.value}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${theme.statAccent}`}
                  >
                    {stat.label[lang]}
                  </p>
                </div>
              ))}
            </div>

            {/* 3-Photo Visual Strip */}
            <div className="border-b border-sand-dark bg-ivory/70 p-6 sm:px-8">
              <div className="grid gap-4 sm:grid-cols-3">
                {guide.photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() =>
                      setLightbox({
                        guideTitle: guide.title[lang],
                        photos: guide.photos,
                        index: idx,
                      })
                    }
                    className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-sand-dark bg-ocean-700 text-left shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-gold hover:shadow-md"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption[lang]}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <p className="text-sm font-semibold text-white">
                        {photo.label[lang]}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-white/80">
                        {photo.caption[lang]}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3-Column Detailed Information Grid */}
            <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-3">
              {guide.details.map((block) => (
                <div
                  key={block.title.en}
                  className="rounded-2xl border border-sand-dark/80 bg-sand/30 p-5"
                >
                  <h4 className="font-serif text-xl font-medium text-palm">
                    {block.title[lang]}
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {block.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-stone sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                        <span>{item[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Insider Tip Footer */}
            <div className="flex items-start gap-3 border-t border-sand-dark bg-sand/55 px-6 py-4 text-xs leading-relaxed text-ink sm:px-8 sm:text-sm">
              <span
                className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${theme.iconWrap}`}
              >
                <Lightbulb className="h-4 w-4" />
              </span>
              <p className="pt-0.5">{guide.tip[lang]}</p>
            </div>
          </article>
        );
      })}

      {/* Shared Photo Lightbox */}
      {lightbox && activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.guideTitle}
          onClick={() => setLightbox(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-ivory/15 bg-ivory shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-sand-dark bg-white px-5 py-4 sm:px-6">
              <div>
                <h4 className="font-serif text-2xl text-palm">
                  {activePhoto.label[lang]}
                </h4>
                <p className="text-xs text-stone">
                  {lightbox.guideTitle} · {lightbox.index + 1} /{' '}
                  {lightbox.photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={t('Close photo', 'Cerrar foto')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand-dark bg-sand/50 text-palm hover:bg-palm hover:text-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full bg-ink">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption[lang]}
                className="h-full w-full object-cover"
              />
              {lightbox.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index:
                                (prev.index - 1 + prev.photos.length) %
                                prev.photos.length,
                            }
                          : null
                      )
                    }
                    aria-label={t('Previous photo', 'Foto anterior')}
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-palm shadow-lg hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index + 1) % prev.photos.length,
                            }
                          : null
                      )
                    }
                    aria-label={t('Next photo', 'Siguiente foto')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-palm shadow-lg hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-2 border-t border-sand-dark bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-sm text-ink">{activePhoto.caption[lang]}</p>
              <a
                href={activePhoto.pexelsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs text-stone hover:text-palm"
              >
                {t('Photo by', 'Foto de')}{' '}
                <strong className="font-semibold text-palm">
                  {activePhoto.photographer}
                </strong>{' '}
                on Pexels
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
