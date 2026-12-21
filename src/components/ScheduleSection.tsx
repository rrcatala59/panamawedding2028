import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import { Language, SCHEDULE_EVENTS, UI_COPY } from '../data/wedding';
import { fetchWeddingEvents, WeddingEventRow } from '../lib/weddingDb';

interface ScheduleSectionProps {
  lang: Language;
}

function formatEventDate(iso: string, lang: Language) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { day: '', dateLabel: iso, timeLabel: '' };
  }
  const locale = lang === 'es' ? 'es-PA' : 'en-US';
  return {
    day: date.toLocaleDateString(locale, { weekday: 'long' }),
    dateLabel: date.toLocaleDateString(locale, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    timeLabel: date.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
}

export function ScheduleSection({ lang }: ScheduleSectionProps) {
  const [liveEvents, setLiveEvents] = useState<WeddingEventRow[]>([]);

  useEffect(() => {
    let active = true;
    fetchWeddingEvents().then((rows) => {
      if (active) setLiveEvents(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const hasLiveEvents = liveEvents.length > 0;

  return (
    <section id="weekend" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            {UI_COPY.weekend.eyebrow[lang]}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
            {UI_COPY.weekend.heading[lang]}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
          <p className="text-base leading-relaxed text-stone">
            {UI_COPY.weekend.intro[lang]}
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {hasLiveEvents
            ? liveEvents.map((event, index) => {
                const { day, dateLabel, timeLabel } = formatEventDate(
                  event.starts_at,
                  lang
                );
                const featured =
                  event.category.toLowerCase().includes('ceremony') ||
                  index === 1;
                return (
                  <article
                    key={event.id}
                    className={`flex flex-col justify-between rounded-2xl border p-8 transition-shadow hover:shadow-lg ${
                      featured
                        ? 'border-palm/20 bg-palm text-ivory shadow-xl'
                        : 'border-sand-dark bg-ivory text-ink'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold uppercase tracking-[0.22em] ${
                            featured ? 'text-gold-light' : 'text-gold'
                          }`}
                        >
                          {day || event.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium capitalize ${
                            featured
                              ? 'bg-ivory/10 text-gold-light'
                              : 'bg-sand text-palm'
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {event.category}
                        </span>
                      </div>

                      <h3
                        className={`mt-5 font-serif text-3xl font-normal leading-snug ${
                          featured ? 'text-ivory' : 'text-palm'
                        }`}
                      >
                        {event.title}
                      </h3>

                      <div
                        className={`mt-5 space-y-2.5 text-sm ${
                          featured ? 'text-ivory/85' : 'text-stone'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Calendar className="h-4 w-4 shrink-0 text-gold" />
                          <span>{dateLabel}</span>
                        </div>
                        {timeLabel && (
                          <div className="flex items-center gap-2.5">
                            <Clock className="h-4 w-4 shrink-0 text-gold" />
                            <span>{timeLabel}</span>
                          </div>
                        )}
                        <div className="flex items-start gap-2.5">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                          <span>{event.location}</span>
                        </div>
                      </div>

                      {event.description && (
                        <p
                          className={`mt-6 border-t pt-6 text-sm leading-relaxed ${
                            featured
                              ? 'border-ivory/15 text-ivory/80'
                              : 'border-sand-dark text-stone'
                          }`}
                        >
                          {event.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })
            : SCHEDULE_EVENTS.map((event, index) => (
                <article
                  key={event.id}
                  className={`flex flex-col justify-between rounded-2xl border p-8 transition-shadow hover:shadow-lg ${
                    index === 1
                      ? 'border-palm/20 bg-palm text-ivory shadow-xl'
                      : 'border-sand-dark bg-ivory text-ink'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold uppercase tracking-[0.22em] ${
                          index === 1 ? 'text-gold-light' : 'text-gold'
                        }`}
                      >
                        {event.day[lang]}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium ${
                          index === 1
                            ? 'bg-ivory/10 text-gold-light'
                            : 'bg-sand text-palm'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        {event.attire[lang]}
                      </span>
                    </div>

                    <h3
                      className={`mt-5 font-serif text-3xl font-normal leading-snug ${
                        index === 1 ? 'text-ivory' : 'text-palm'
                      }`}
                    >
                      {event.title[lang]}
                    </h3>

                    <div
                      className={`mt-5 space-y-2.5 text-sm ${
                        index === 1 ? 'text-ivory/85' : 'text-stone'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 shrink-0 text-gold" />
                        <span>{event.date[lang]}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0 text-gold" />
                        <span>{event.time[lang]}</span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                        <span>{event.venue[lang]}</span>
                      </div>
                    </div>

                    <p
                      className={`mt-6 border-t pt-6 text-sm leading-relaxed ${
                        index === 1
                          ? 'border-ivory/15 text-ivory/80'
                          : 'border-sand-dark text-stone'
                      }`}
                    >
                      {event.description[lang]}
                    </p>
                  </div>
                </article>
              ))}
        </div>
      </div>
    </section>
  );
}
