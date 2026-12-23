import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  ExternalLink,
  Images,
  MapPin,
  Play,
} from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import {
  PANAMA_DESTINATIONS,
  PanamaDestination,
} from '../data/panamaDestinations';
import { DestinationGalleryModal } from './DestinationGalleryModal';

interface PanamaGuideSectionProps {
  lang: Language;
  onSelectDestination: (slug: string) => void;
}

export function PanamaGuideSection({
  lang,
  onSelectDestination,
}: PanamaGuideSectionProps) {
  const [gallerySpot, setGallerySpot] = useState<PanamaDestination | null>(null);

  return (
    <section id="panama" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="overflow-hidden rounded-3xl bg-pacific-sunset text-white shadow-lift">
          <div className="grid lg:grid-cols-12">
            <div className="relative min-h-[280px] lg:col-span-6">
              <img
                src="/images/panama-coast.jpg"
                alt="Golden hour along Panama's palm-fringed tropical coastline"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ocean-700/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-ocean-500/35" />
            </div>

            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">
                {UI_COPY.panama.eyebrow[lang]}
              </p>
              <h2 className="mt-3 font-serif text-4xl font-bold text-white sm:text-5xl">
                {UI_COPY.panama.heading[lang]}
              </h2>
              <div className="my-6 h-px w-20 bg-gold-light/80" />
              <p className="text-base leading-relaxed text-white/90">
                {UI_COPY.panama.intro[lang]}
              </p>
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-gold-light/90">
                {lang === 'en'
                  ? 'Press Gallery on any card for photos & HD videos, or click the card for the full guide'
                  : 'Pulsa Galería en cualquier tarjeta para fotos y video HD, o abre la tarjeta para la guía completa'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {PANAMA_DESTINATIONS.map((spot) => {
            const cover = spot.media.find((item) => item.type === 'image') ?? spot.media[0];
            const hasVideo = spot.media.some((item) => item.type === 'video');
            const totalMedia = spot.media.length;

            return (
              <article
                key={spot.slug}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDestination(spot.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDestination(spot.slug);
                  }
                }}
                aria-label={`${spot.title[lang]} — ${
                  lang === 'en' ? 'open destination guide' : 'abrir guía del destino'
                }`}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-sand-dark bg-ivory shadow-sm transform-gpu transition-all duration-300 ease-out hover:scale-[1.03] hover:border-gold/70 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-palm/40"
              >
                {/* Cover Photo — Clicking opens Pexels Photo & Video Gallery */}
                {cover && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setGallerySpot(spot);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        setGallerySpot(spot);
                      }
                    }}
                    aria-label={`${spot.title[lang]} — ${
                      lang === 'en' ? 'open photo and video gallery' : 'abrir galería de fotos y video'
                    }`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-ocean-700"
                  >
                    <img
                      src={cover.url}
                      alt={cover.caption[lang]}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-ivory/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-palm backdrop-blur-sm">
                      {spot.category[lang]}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGallerySpot(spot);
                      }}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-coral"
                    >
                      <Images className="h-3.5 w-3.5 text-gold-light" />
                      <span>
                        {lang === 'en' ? 'Photos & Video' : 'Fotos y Video'} ({totalMedia})
                      </span>
                      {hasVideo && <Play className="h-3 w-3 fill-white text-white" />}
                    </button>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-3xl font-normal leading-tight text-palm transition-colors group-hover:text-palm-light">
                        {spot.title[lang]}
                      </h3>
                      <Compass className="mt-1.5 h-4 w-4 shrink-0 text-sage transition-transform duration-300 group-hover:rotate-45 group-hover:text-palm" />
                    </div>

                    <div className="mt-3 flex flex-col gap-1.5 text-xs text-stone">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" />
                        {spot.region[lang]}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-gold" />
                        {spot.distanceFromCity[lang]}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-stone">
                      {spot.summary[lang]}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {spot.highlights.map((tag) => (
                        <span
                          key={tag.en}
                          className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-palm"
                        >
                          {tag[lang]}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="border-t border-sand-dark pt-3 text-xs italic text-sage">
                      {spot.tip[lang]}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-palm transition-colors group-hover:text-gold">
                        {lang === 'en' ? 'Explore Guide' : 'Ver Guía'}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGallerySpot(spot);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-palm/25 bg-palm/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-palm transition-colors hover:border-coral hover:bg-coral hover:text-white"
                        >
                          <Images className="h-3 w-3" />
                          {lang === 'en' ? 'Gallery' : 'Galería'}
                        </button>

                        <a
                          href={spot.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-full border border-sand-dark bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone transition-colors hover:border-palm hover:text-palm"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {lang === 'en' ? 'Maps' : 'Mapa'}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <DestinationGalleryModal
        destination={gallerySpot}
        lang={lang}
        onClose={() => setGallerySpot(null)}
        onOpenGuide={(slug) => {
          setGallerySpot(null);
          onSelectDestination(slug);
        }}
      />
    </section>
  );
}
