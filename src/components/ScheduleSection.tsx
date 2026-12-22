import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Shirt } from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { EventRow, fetchEvents } from '../lib/householdApi';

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
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchEvents().then((rows) => {
      if (active) {
        setEvents(rows);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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

        {loading ? (
          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-2xl border border-sand-dark bg-ivory/60"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <p className="mt-16 text-center text-sm text-stone">
            {lang === 'en'
              ? 'The weekend itinerary will be posted here soon.'
              : 'El itinerario del fin de semana se publicará aquí pronto.'}
          </p>
        ) : (
          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {events.map((event, index) => {
              const { day, dateLabel, timeLabel } = formatEventDate(
                event.event_date,
                lang
              );
              const featured = index === 1;

              return (
                <article
                  key={event.id}
                  className={`flex flex-col justify-between rounded-2xl border p-8 transition-all ${
                    featured
                      ? 'border-transparent bg-pacific-sunset text-white shadow-lift'
                      : 'border-sand-dark bg-white text-ink shadow-card hover:shadow-lift'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold uppercase tracking-[0.22em] ${
                          featured ? 'text-gold-light' : 'text-gold'
                        }`}
                      >
                        {day || (lang === 'en' ? 'Wedding Weekend' : 'Fin de Semana')}
                      </span>
                      {event.dress_code && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium ${
                            featured
                              ? 'bg-ivory/10 text-gold-light'
                              : 'bg-sand text-palm'
                          }`}
                        >
                          <Shirt className="h-3 w-3" />
                          {event.dress_code}
                        </span>
                      )}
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
                      {event.venue_name && (
                        <div className="flex items-start gap-2.5">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                          <span>
                            {event.venue_name}
                            {event.venue_address && (
                              <span className="block text-xs opacity-75">
                                {event.venue_address}
                              </span>
                            )}
                          </span>
                        </div>
                      )}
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

                  {event.map_url && (
                    <a
                      href={event.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                        featured
                          ? 'text-gold-light hover:text-ivory'
                          : 'text-palm hover:text-gold'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {lang === 'en' ? 'Open in Maps' : 'Abrir en Mapas'}
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
