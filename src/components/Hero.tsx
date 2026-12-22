import { useEffect, useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { Language, UI_COPY, WEDDING_CONFIG } from '../data/wedding';

interface HeroProps {
  lang: Language;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeRemaining(targetIso: string): TimeRemaining {
  const totalSeconds = Math.max(
    0,
    Math.floor((new Date(targetIso).getTime() - Date.now()) / 1000)
  );
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function Hero({ lang }: HeroProps) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() =>
    getTimeRemaining(WEDDING_CONFIG.targetDateIso)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeRemaining(WEDDING_CONFIG.targetDateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdownItems = [
    { value: String(timeLeft.days), label: UI_COPY.hero.countdown.days[lang] },
    { value: String(timeLeft.hours).padStart(2, '0'), label: UI_COPY.hero.countdown.hours[lang] },
    { value: String(timeLeft.minutes).padStart(2, '0'), label: UI_COPY.hero.countdown.minutes[lang] },
    { value: String(timeLeft.seconds).padStart(2, '0'), label: UI_COPY.hero.countdown.seconds[lang] },
  ];

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ocean-700 text-white"
    >
      <img
        src="/images/hero-panama.jpg"
        alt="Sunset wedding terrace overlooking the ocean in Casco Viejo, Panama"
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ocean-700/60 via-ocean-500/35 to-ocean-700/75" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 pb-16 pt-28 text-center">
        <p className="mb-5 text-xs font-medium uppercase tracking-[0.28em] text-gold-light">
          {UI_COPY.hero.eyebrow[lang]}
        </p>

        <h1 className="font-serif text-5xl font-normal tracking-wide text-ivory sm:text-7xl md:text-8xl">
          {WEDDING_CONFIG.couple.partnerOne}{' '}
          <span className="font-serif italic text-gold-light">&amp;</span>{' '}
          {WEDDING_CONFIG.couple.partnerTwo}
        </h1>

        <div className="mx-auto my-7 h-px w-40 hairline-gold" />

        <div className="flex flex-col items-center justify-center gap-2 text-sm tracking-[0.18em] uppercase text-ivory/95 sm:flex-row sm:gap-5">
          <span>{WEDDING_CONFIG.dateDisplay[lang]}</span>
          <span className="hidden text-gold-light sm:inline">•</span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold-light" />
            {WEDDING_CONFIG.locationDisplay[lang]}
          </span>
        </div>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-ivory/85 sm:text-base">
          {UI_COPY.hero.subtitle[lang]}
        </p>

        <div className="mx-auto mt-10 grid max-w-lg grid-cols-4 gap-3 sm:gap-5">
          {countdownItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/30 bg-ocean-700/40 px-2 py-4 backdrop-blur-md"
            >
              <div className="font-serif text-2xl font-bold tabular-nums text-white sm:text-4xl">
                {item.value}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-gold-light sm:text-[11px]">
                {item.label}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href="#rsvp"
            className="w-full rounded-full bg-coral-500 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg transition-all hover:bg-coral-600 sm:w-auto"
          >
            {UI_COPY.hero.ctaPrimary[lang]}
          </a>
          <a
            href="#weekend"
            className="w-full rounded-full border border-white/60 bg-white/15 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white/25 sm:w-auto"
          >
            {UI_COPY.hero.ctaSecondary[lang]}
          </a>
        </div>
      </div>

      <a
        href="#story"
        aria-label="Scroll to Our Story"
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-ivory/75 transition-transform hover:translate-y-1 hover:text-ivory"
      >
        <ChevronDown className="h-6 w-6" />
      </a>
    </section>
  );
}
