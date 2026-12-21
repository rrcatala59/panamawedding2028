import { Compass } from 'lucide-react';
import { Language, PANAMA_SPOTS, UI_COPY } from '../data/wedding';

interface PanamaGuideSectionProps {
  lang: Language;
}

export function PanamaGuideSection({ lang }: PanamaGuideSectionProps) {
  return (
    <section id="panama" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="overflow-hidden rounded-3xl bg-palm text-ivory shadow-xl">
          <div className="grid lg:grid-cols-12">
            <div className="relative min-h-[280px] lg:col-span-6">
              <img
                src="/images/panama-coast.jpg"
                alt="Golden hour along Panama's palm-fringed tropical coastline"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-palm/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-palm/40" />
            </div>

            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">
                {UI_COPY.panama.eyebrow[lang]}
              </p>
              <h2 className="mt-3 font-serif text-4xl font-normal text-ivory sm:text-5xl">
                {UI_COPY.panama.heading[lang]}
              </h2>
              <div className="my-6 h-px w-20 bg-gold/60" />
              <p className="text-base leading-relaxed text-ivory/85">
                {UI_COPY.panama.intro[lang]}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PANAMA_SPOTS.map((spot) => (
            <article
              key={spot.title.en}
              className="rounded-2xl border border-sand-dark bg-ivory p-7 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  {spot.category[lang]}
                </span>
                <Compass className="h-4 w-4 text-sage" />
              </div>

              <h3 className="mt-3 font-serif text-3xl font-normal text-palm">
                {spot.title[lang]}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-stone">
                {spot.description[lang]}
              </p>
              <p className="mt-4 border-t border-sand-dark pt-3 text-xs italic text-sage">
                {spot.tip[lang]}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
