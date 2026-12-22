import { ArrowRight, Clock, Compass, ExternalLink, MapPin } from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { PANAMA_DESTINATIONS } from '../data/panamaDestinations';

interface PanamaGuideSectionProps {
  lang: Language;
  onSelectDestination: (slug: string) => void;
}

export function PanamaGuideSection({
  lang,
  onSelectDestination,
}: PanamaGuideSectionProps) {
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
                  ? 'Click any destination card for history, local events, entertainment & maps'
                  : 'Haz clic en cualquier destino para ver historia, eventos locales, entretenimiento y mapas'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {PANAMA_DESTINATIONS.map((spot) => (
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
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-sand-dark bg-ivory p-7 shadow-sm transform-gpu transition-all duration-300 ease-out hover:scale-[1.03] hover:border-gold/70 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-palm/40"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                    {spot.category[lang]}
                  </span>
                  <Compass className="h-4 w-4 shrink-0 text-sage transition-transform duration-300 group-hover:rotate-45 group-hover:text-palm" />
                </div>

                <h3 className="mt-3 font-serif text-3xl font-normal leading-tight text-palm transition-colors group-hover:text-palm-light">
                  {spot.title[lang]}
                </h3>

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

                <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-palm transition-colors group-hover:text-gold">
                    {lang === 'en' ? 'Explore Guide' : 'Ver Guía'}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>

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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
