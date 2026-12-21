import { Language, MILESTONES, UI_COPY } from '../data/wedding';

interface StorySectionProps {
  lang: Language;
}

export function StorySection({ lang }: StorySectionProps) {
  return (
    <section id="story" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-3 rounded-2xl border border-gold/35" />
              <img
                src="/images/casco-courtyard.jpg"
                alt="Sunlit historic colonial courtyard in Casco Viejo, Panama"
                className="relative aspect-[4/5] w-full rounded-xl object-cover shadow-xl"
              />
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              {UI_COPY.story.eyebrow[lang]}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-tight text-palm sm:text-5xl">
              {UI_COPY.story.heading[lang]}
            </h2>
            <div className="my-6 h-px w-20 bg-gold/60" />

            <div className="space-y-4 text-base leading-relaxed text-stone">
              {UI_COPY.story.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph[lang]}</p>
              ))}
            </div>

            <div className="mt-12 grid gap-6 border-t border-sand-dark pt-10 sm:grid-cols-3">
              {MILESTONES.map((milestone) => (
                <div key={milestone.year}>
                  <span className="font-serif text-2xl italic text-gold">
                    {milestone.year}
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-medium text-palm">
                    {milestone.title[lang]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    {milestone.description[lang]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
