import {
  Building2,
  CircleDollarSign,
  ExternalLink,
  Plane,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { HOTELS, Language, TRAVEL_ESSENTIALS, UI_COPY } from '../data/wedding';

interface TravelSectionProps {
  lang: Language;
}

const iconMap = {
  plane: Plane,
  dollar: CircleDollarSign,
  sun: Sun,
  passport: ShieldCheck,
};

export function TravelSection({ lang }: TravelSectionProps) {
  return (
    <section id="travel" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            {UI_COPY.travel.eyebrow[lang]}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
            {UI_COPY.travel.heading[lang]}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
          <p className="text-base leading-relaxed text-stone">
            {UI_COPY.travel.intro[lang]}
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRAVEL_ESSENTIALS.map((item) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={item.icon}
                className="rounded-2xl border border-sand-dark/80 bg-sand/45 p-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-palm/10 text-palm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-medium text-palm">
                  {item.title[lang]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  {item.detail[lang]}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-20">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                Casco Viejo
              </p>
              <h3 className="mt-1 font-serif text-3xl font-normal text-palm sm:text-4xl">
                {UI_COPY.travel.hotelsHeading[lang]}
              </h3>
            </div>
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-stone">
              <Building2 className="h-4 w-4 text-gold" />
              {lang === 'en'
                ? 'All within walking distance'
                : 'Todos a poca distancia a pie'}
            </span>
          </div>

          <div className="mt-8 grid gap-7 lg:grid-cols-3">
            {HOTELS.map((hotel) => (
              <article
                key={hotel.name}
                className="flex flex-col justify-between rounded-2xl border border-sand-dark bg-white/75 p-7 shadow-sm transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-palm/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-palm">
                      {hotel.tag[lang]}
                    </span>
                    <span className="text-xs text-stone">
                      {hotel.distance[lang]}
                    </span>
                  </div>

                  <h4 className="mt-4 font-serif text-2xl font-medium text-palm">
                    {hotel.name}
                  </h4>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold">
                    {hotel.neighborhood[lang]}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-stone">
                    {hotel.description[lang]}
                  </p>
                </div>

                <div className="mt-6 border-t border-sand-dark pt-5">
                  <div className="flex items-center justify-between text-xs text-stone">
                    <span>{hotel.rate[lang]}</span>
                    <span className="font-mono font-semibold text-palm">
                      {UI_COPY.travel.codeLabel[lang]}: {hotel.code}
                    </span>
                  </div>
                  <a
                    href={hotel.website}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-palm transition-colors hover:text-gold"
                  >
                    {UI_COPY.travel.visitSite[lang]}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
