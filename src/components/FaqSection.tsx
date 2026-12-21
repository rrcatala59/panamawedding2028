import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, Language, UI_COPY } from '../data/wedding';

interface FaqSectionProps {
  lang: Language;
}

export function FaqSection({ lang }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            {UI_COPY.faq.eyebrow[lang]}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
            {UI_COPY.faq.heading[lang]}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
        </div>

        <div className="mt-10 divide-y divide-sand-dark border-y border-sand-dark">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question.en} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-serif text-2xl font-normal text-palm">
                    {item.question[lang]}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-gold transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-stone sm:text-base">
                    {item.answer[lang]}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
