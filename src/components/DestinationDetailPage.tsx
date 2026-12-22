import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Clock,
  Compass,
  ExternalLink,
  Globe,
  Landmark,
  MapPin,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { Language } from '../data/wedding';
import {
  PANAMA_DESTINATIONS,
  PanamaDestination,
} from '../data/panamaDestinations';

interface DestinationDetailPageProps {
  destination: PanamaDestination;
  lang: Language;
  onToggleLang: () => void;
  onSelectDestination: (slug: string) => void;
  onBack: () => void;
}

export function DestinationDetailPage({
  destination,
  lang,
  onToggleLang,
  onSelectDestination,
  onBack,
}: DestinationDetailPageProps) {
  const related = PANAMA_DESTINATIONS.filter(
    (item) => item.slug !== destination.slug
  ).slice(0, 3);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-sand-dark bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-palm transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('Back to Discover Panama', 'Volver a Descubre Panamá')}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle language"
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-stone transition-colors hover:border-palm hover:text-palm"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === 'en' ? 'ES' : 'EN'}
            </button>

            <a
              href={destination.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-palm-light"
            >
              <MapPin className="h-3.5 w-3.5 text-gold-light" />
              <span className="hidden sm:inline">
                {t('Open in Maps', 'Abrir en Mapas')}
              </span>
              <span className="sm:hidden">{t('Maps', 'Mapa')}</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
          </div>
        </div>
      </header>

      {/* Editorial Hero Banner */}
      <section className="bg-pacific-sunset py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">
            {destination.category[lang]}
          </p>
          <h1 className="mt-3 font-serif text-5xl font-normal tracking-wide text-ivory sm:text-6xl">
            {destination.title[lang]}
          </h1>
          <div className="my-6 h-px w-24 bg-gold/60" />
          <p className="max-w-3xl text-base leading-relaxed text-ivory/85 sm:text-lg">
            {destination.summary[lang]}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-ivory/15 bg-ivory/5 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                <MapPin className="h-3.5 w-3.5" />
                {t('Region', 'Región')}
              </p>
              <p className="mt-1.5 text-sm text-ivory">
                {destination.region[lang]}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory/15 bg-ivory/5 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                <Navigation className="h-3.5 w-3.5" />
                {t('From Panama City', 'Desde Ciudad de Panamá')}
              </p>
              <p className="mt-1.5 text-sm text-ivory">
                {destination.distanceFromCity[lang]}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory/15 bg-ivory/5 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                <Clock className="h-3.5 w-3.5" />
                {t('Suggested Stay', 'Estancia Sugerida')}
              </p>
              <p className="mt-1.5 text-sm text-ivory">
                {destination.idealStay[lang]}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={destination.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-palm shadow-md transition-colors hover:bg-sand"
            >
              <MapPin className="h-4 w-4 text-terracotta" />
              {t('Open in Google Maps', 'Abrir en Google Maps')}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            {destination.highlights.map((tag) => (
              <span
                key={tag.en}
                className="rounded-full border border-ivory/25 px-3.5 py-2 text-xs text-ivory/90"
              >
                {tag[lang]}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <main className="mx-auto max-w-5xl space-y-14 px-6 py-16">
        {/* History + Main Industry */}
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="rounded-3xl border border-sand-dark bg-white p-8 shadow-sm lg:col-span-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              <Landmark className="h-4 w-4" />
              {t('A Little History', 'Un Poco de Historia')}
            </div>
            <h2 className="mt-2 font-serif text-3xl font-normal text-palm">
              {t('Heritage & Story', 'Herencia e Historia')}
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone sm:text-base">
              {destination.history.map((para, idx) => (
                <p key={idx}>{para[lang]}</p>
              ))}
            </div>
          </section>

          <section className="flex flex-col justify-between rounded-3xl border border-sand-dark bg-sand/60 p-8 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                <Briefcase className="h-4 w-4" />
                {t('Local Economy', 'Economía Local')}
              </div>
              <h2 className="mt-2 font-serif text-3xl font-normal text-palm">
                {t('Main Industry', 'Industria Principal')}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone sm:text-base">
                {destination.industry[lang]}
              </p>
            </div>

            <div className="mt-6 border-t border-sand-dark pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-palm">
                {t('Insider Tip', 'Consejo Local')}
              </p>
              <p className="mt-1.5 text-sm italic text-sage">
                {destination.tip[lang]}
              </p>
            </div>
          </section>
        </div>

        {/* Entertainment, Dining & Things to Do */}
        <section>
          <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            <Sparkles className="h-4 w-4" />
            {t('What to Experience', 'Qué Disfrutar')}
          </div>
          <h2 className="mt-2 font-serif text-3xl font-normal text-palm sm:text-4xl">
            {destination.slug === 'panama-city-malls'
              ? t('Top Shopping Malls & Highlights', 'Principales Malls y Destacados')
              : t('Entertainment, Dining & Highlights', 'Entretenimiento, Gastronomía y Destacados')}
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {destination.entertainment.map((item) => (
              <div
                key={item.name.en}
                className="flex flex-col justify-between rounded-2xl border border-sand-dark bg-white p-6 shadow-sm"
              >
                <div>
                  <h3 className="font-serif text-2xl font-medium text-palm">
                    {item.name[lang]}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone">
                    {item.detail[lang]}
                  </p>
                </div>
                {item.mapsUrl && (
                  <a
                    href={item.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-palm transition-colors hover:text-gold"
                  >
                    <MapPin className="h-3.5 w-3.5 text-gold" />
                    {t('Open in Maps', 'Abrir en Mapas')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Local Events & Festivals */}
        <section className="rounded-3xl border border-sand-dark bg-sand/50 p-8 sm:p-10">
          <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            <CalendarDays className="h-4 w-4" />
            {t('Culture & Calendar', 'Cultura y Calendario')}
          </div>
          <h2 className="mt-2 font-serif text-3xl font-normal text-palm sm:text-4xl">
            {t('Local Events & Festivals of Interest', 'Eventos y Festivales Locales')}
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {destination.localEvents.map((ev) => (
              <div
                key={ev.name.en}
                className="rounded-2xl border border-sand-dark bg-ivory p-6"
              >
                <span className="inline-block rounded-full bg-palm/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-palm">
                  {ev.timing[lang]}
                </span>
                <h3 className="mt-3 font-serif text-2xl text-palm">
                  {ev.name[lang]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  {ev.description[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Getting There + Open in Maps CTA */}
        <section className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-pacific-sunset p-8 text-white shadow-lift sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
              <Navigation className="h-4 w-4" />
              {t('Getting There', 'Cómo Llegar')}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/90 sm:text-base">
              {destination.gettingThere[lang]}
            </p>
          </div>
          <a
            href={destination.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ivory px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-palm transition-colors hover:bg-sand"
          >
            <MapPin className="h-4 w-4 text-terracotta" />
            {t('Open in Maps', 'Abrir en Mapas')}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>

        {/* Explore Other Destinations */}
        <section className="border-t border-sand-dark pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-3xl text-palm">
              {t('Keep Exploring Panama', 'Sigue Descubriendo Panamá')}
            </h2>
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-palm hover:text-gold"
            >
              {t('View All 9 Destinations', 'Ver los 9 Destinos')}
            </button>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {related.map((spot) => (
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
                className="group cursor-pointer rounded-2xl border border-sand-dark bg-white p-6 shadow-sm transform-gpu transition-all duration-300 hover:scale-[1.03] hover:border-gold/70 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                    {spot.category[lang]}
                  </span>
                  <Compass className="h-4 w-4 text-sage" />
                </div>
                <h3 className="mt-2 font-serif text-2xl text-palm">
                  {spot.title[lang]}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone">
                  {spot.summary[lang]}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em] text-palm group-hover:text-gold">
                  {t('Explore Guide', 'Ver Guía')}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
