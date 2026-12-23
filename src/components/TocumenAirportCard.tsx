import { useEffect, useState } from 'react';
import {
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  History,
  Images,
  MapPin,
  Navigation,
  Plane,
  ShoppingBag,
  Sparkles,
  TrainFront,
  X,
} from 'lucide-react';
import { Language } from '../data/wedding';
import {
  TOCUMEN_HIGHLIGHTS,
  TOCUMEN_HISTORY,
  TOCUMEN_MAP_VIEWS,
  TOCUMEN_PHOTOS,
  TOCUMEN_STATS,
  TOCUMEN_TOP_ROUTES,
} from '../data/tocumenAirport';

interface TocumenAirportCardProps {
  lang: Language;
}

type AirportTab = 'maps' | 'history' | 'inside';

const HIGHLIGHT_ICONS = {
  terminals: Building2,
  'duty-free': ShoppingBag,
  transport: Car,
  hub: Sparkles,
} as const;

export function TocumenAirportCard({ lang }: TocumenAirportCardProps) {
  const [activeTab, setActiveTab] = useState<AirportTab>('maps');
  const [activeMapId, setActiveMapId] = useState<
    'casco-viejo' | 'city-center' | 'satellite'
  >('casco-viejo');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeMap =
    TOCUMEN_MAP_VIEWS.find((v) => v.id === activeMapId) ?? TOCUMEN_MAP_VIEWS[0];

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % TOCUMEN_PHOTOS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + TOCUMEN_PHOTOS.length) % TOCUMEN_PHOTOS.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex]);

  const activePhoto =
    lightboxIndex !== null ? TOCUMEN_PHOTOS[lightboxIndex] : null;

  return (
    <article className="overflow-hidden rounded-3xl border border-sand-dark bg-white shadow-card">
      {/* Hero Banner */}
      <div className="relative bg-pacific-sunset text-white">
        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-light/40 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light backdrop-blur-sm">
              <Plane className="h-3.5 w-3.5" />
              {t('PTY · Hub of the Americas', 'PTY · Hub de las Américas')}
            </div>

            <h3 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
              {t(
                'Tocumen International Airport (PTY)',
                'Aeropuerto Internacional de Tocumen (PTY)'
              )}
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {t(
                'Panama City’s gleaming global gateway and Central America’s busiest hub. Copa Airlines flies nonstop from Boston (BOS, ~5.5 hrs) and New York (JFK/EWR), while Providence (PVD) connects 1-stop through Miami, Atlanta, or Orlando.',
                'La principal puerta aérea internacional de Panamá y el hub más transitado de Centroamérica. Copa Airlines vuela directo desde Boston (BOS, ~5.5 h) y Nueva York (JFK/EWR); desde Providence (PVD) hay conexiones de 1 escala por Miami, Atlanta u Orlando.'
              )}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-palm shadow-sm transition-colors hover:bg-sand"
              >
                <Images className="h-4 w-4 text-coral" />
                {t(
                  `View All ${TOCUMEN_PHOTOS.length} Airport Photos`,
                  `Ver ${TOCUMEN_PHOTOS.length} Fotos del Aeropuerto`
                )}
              </button>

              <a
                href={TOCUMEN_MAP_VIEWS[0].directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white/25"
              >
                <Navigation className="h-3.5 w-3.5 text-gold-light" />
                {t('Directions to City Center', 'Ruta al Centro')}
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group relative min-h-[220px] w-full overflow-hidden bg-ocean-700 text-left lg:col-span-5"
            aria-label={t('Open Tocumen Airport photo gallery', 'Abrir galería de fotos del aeropuerto')}
          >
            <img
              src={TOCUMEN_PHOTOS[0].url}
              alt={TOCUMEN_PHOTOS[0].caption[lang]}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
              <span>{TOCUMEN_PHOTOS[0].label[lang]}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-coral/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
                <Images className="h-3 w-3" />
                {TOCUMEN_PHOTOS.length}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Key Statistics Bar */}
      <div className="grid grid-cols-2 divide-x divide-y divide-sand-dark border-b border-sand-dark bg-sand/45 lg:grid-cols-4 lg:divide-y-0">
        {TOCUMEN_STATS.map((stat) => (
          <div key={stat.label.en} className="p-5 text-center sm:p-6">
            <p className="font-serif text-3xl font-bold text-palm sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-coral-600">
              {stat.label[lang]}
            </p>
            <p className="mt-1.5 text-xs leading-snug text-stone">
              {stat.detail[lang]}
            </p>
          </div>
        ))}
      </div>

      {/* 6-Photo Visual Tour Strip */}
      <div className="border-b border-sand-dark bg-ivory/70 p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              {t('Visual Tour · Pexels Gallery', 'Recorrido Visual · Galería Pexels')}
            </p>
            <h4 className="mt-0.5 font-serif text-2xl text-palm">
              {t(
                'Inside & Above the Airport',
                'Por Dentro y Desde el Aire'
              )}
            </h4>
          </div>
          <p className="text-xs text-stone">
            {t(
              'Click any photo to view full size',
              'Haz clic en cualquier foto para ampliarla'
            )}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {TOCUMEN_PHOTOS.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-sand-dark bg-ocean-700 text-left shadow-sm transition-all duration-300 hover:scale-[1.03] hover:border-gold hover:shadow-md"
            >
              <img
                src={photo.url}
                alt={photo.caption[lang]}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />
              <span className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-semibold leading-tight text-white">
                {photo.label[lang]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 3-Tab Detail Area */}
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap gap-2 border-b border-sand-dark pb-4">
          {(
            [
              {
                id: 'maps' as AirportTab,
                icon: MapPin,
                label: t('Route Maps (PTY → City)', 'Mapas de Ruta (PTY → Ciudad)'),
              },
              {
                id: 'history' as AirportTab,
                icon: History,
                label: t('History & Aviation Stats', 'Historia y Estadísticas'),
              },
              {
                id: 'inside' as AirportTab,
                icon: ShoppingBag,
                label: t('Terminals, Duty-Free & Tips', 'Terminales, Duty-Free y Tips'),
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? 'bg-palm text-ivory shadow-sm'
                    : 'border border-sand-dark bg-sand/40 text-stone hover:border-palm hover:text-palm'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Interactive Maps (PTY -> City Center / Casco Viejo / Satellite) */}
        {activeTab === 'maps' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {TOCUMEN_MAP_VIEWS.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveMapId(view.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      activeMapId === view.id
                        ? 'bg-coral-500 text-white shadow-sm'
                        : 'border border-sand-dark bg-white text-palm hover:border-coral-500 hover:text-coral-600'
                    }`}
                  >
                    {view.tabLabel[lang]}
                  </button>
                ))}
              </div>

              <a
                href={activeMap.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ivory transition-colors hover:bg-palm-light"
              >
                <Navigation className="h-3.5 w-3.5 text-gold-light" />
                {t('Open in Google Maps', 'Abrir en Google Maps')}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="overflow-hidden rounded-2xl border border-sand-dark bg-sand/30">
              <iframe
                key={activeMap.id}
                title={activeMap.title[lang]}
                src={activeMap.embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full border-0 sm:h-[380px]"
              />
              <div className="flex flex-col gap-2 border-t border-sand-dark bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-serif text-lg font-medium text-palm">
                    {activeMap.title[lang]}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-stone">
                    <Clock className="h-3.5 w-3.5 text-gold" />
                    {activeMap.summary[lang]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-medium text-palm">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1">
                    <Car className="h-3 w-3 text-coral-600" />
                    Uber / Taxi ~$25–$35
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1">
                    <TrainFront className="h-3 w-3 text-palm" />
                    Metro Line 2 &lt;$1
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: History & Aviation Stats */}
        {activeTab === 'history' && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TOCUMEN_HISTORY.map((item) => (
                <div
                  key={item.year}
                  className="rounded-2xl border border-sand-dark bg-sand/45 p-5"
                >
                  <span className="inline-block rounded-full bg-palm px-3 py-0.5 font-mono text-xs font-semibold text-gold-light">
                    {item.year}
                  </span>
                  <h5 className="mt-3 font-serif text-xl font-medium text-palm">
                    {item.title[lang]}
                  </h5>
                  <p className="mt-2 text-xs leading-relaxed text-stone">
                    {item.detail[lang]}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-gold/35 bg-ivory p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-palm">
                  <Globe className="h-4 w-4 text-gold" />
                  {t(
                    'Busiest Routes & New England Connections',
                    'Rutas Principales y Conexiones'
                  )}
                </div>
                <span className="text-xs font-medium text-coral-600">
                  {t(
                    '~72–75% connecting travelers (“Hub of the Americas”)',
                    '~72–75% viajeros en conexión (“Hub de las Américas”)'
                  )}
                </span>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {TOCUMEN_TOP_ROUTES.map((route) => (
                  <span
                    key={route}
                    className="rounded-full border border-sand-dark bg-white px-3 py-1 text-xs font-medium text-palm"
                  >
                    {route}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Inside PTY (Terminals, Duty-Free, Transport & Fun Facts) */}
        {activeTab === 'inside' && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {TOCUMEN_HIGHLIGHTS.map((card) => {
              const Icon = HIGHLIGHT_ICONS[card.id];
              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-sand-dark bg-sand/40 p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-palm/10 text-palm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
                        {card.badge[lang]}
                      </p>
                      <h5 className="font-serif text-xl font-medium text-palm">
                        {card.title[lang]}
                      </h5>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-stone">
                    {card.detail[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Airport Photo Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t('Tocumen Airport Photo Gallery', 'Galería del Aeropuerto de Tocumen')}
          onClick={() => setLightboxIndex(null)}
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
                  Tocumen International Airport (PTY) · {lightboxIndex + 1} /{' '}
                  {TOCUMEN_PHOTOS.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={t('Close gallery', 'Cerrar galería')}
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
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + TOCUMEN_PHOTOS.length) %
                      TOCUMEN_PHOTOS.length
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
                  setLightboxIndex((lightboxIndex + 1) % TOCUMEN_PHOTOS.length)
                }
                aria-label={t('Next photo', 'Siguiente foto')}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-palm shadow-lg hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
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
    </article>
  );
}
