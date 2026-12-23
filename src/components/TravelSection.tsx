import { useMemo, useRef, useState } from 'react';
import {
  BedDouble,
  Bus,
  CalendarDays,
  Car,
  CircleDollarSign,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Plane,
  ShieldCheck,
  Ship,
  Sun,
  Ticket,
  Utensils,
} from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { HotelArea, HOTELS } from '../data/hotels';

interface TravelSectionProps {
  lang: Language;
}

type TabId = 'flights' | 'hotels' | 'transport' | 'things';
type AreaFilter = 'all' | HotelArea;

interface FlightTip {
  icon: typeof Plane;
  title: { en: string; es: string };
  detail: { en: string; es: string };
}

const FLIGHT_TIPS: FlightTip[] = [
  {
    icon: Plane,
    title: { en: 'Fly into Tocumen (PTY)', es: 'Vuela a Tocumen (PTY)' },
    detail: {
      en: 'All international flights arrive at Tocumen International Airport (PTY), about 25–35 minutes from Casco Viejo and downtown Panama City. Copa Airlines flies nonstop from Boston (BOS, ~5.5 hrs) and New York (JFK/EWR); Providence (PVD) connects 1-stop through Miami, Atlanta, or Orlando.',
      es: 'Todos los vuelos internacionales llegan al Aeropuerto Internacional de Tocumen (PTY), a 25–35 minutos del Casco Viejo y el centro. Copa Airlines vuela directo desde Boston (BOS, ~5.5 h) y Nueva York (JFK/EWR); desde Providence (PVD) hay conexiones de 1 escala por Miami, Atlanta u Orlando.',
    },
  },
  {
    icon: CalendarDays,
    title: {
      en: 'April Weather & Planning at Your Own Pace',
      es: 'Clima en Abril y Planeación Sin Prisa',
    },
    detail: {
      en: 'Our tentative celebration is April 10, 2028 — still over a year away, so feel free to browse flights and hotels at your own pace with zero rush. Expect warm tropical sunshine (~86°F / 30°C) and breezy coastal evenings; we will share updated flight and hotel-block details as we get closer.',
      es: 'Nuestra fecha tentativa es el 10 de abril de 2028 — falta más de un año, así que puedes explorar vuelos y hoteles sin prisa. Espera sol cálido (~30°C) y brisa marina; compartiremos más detalles conforme se acerque la fecha.',
    },
  },
  {
    icon: CircleDollarSign,
    title: { en: 'Currency & Time Zone', es: 'Moneda y Zona Horaria' },
    detail: {
      en: 'Panama uses the U.S. Dollar (USD) and stays on UTC-5 year-round — matching Eastern Standard Time in winter and sitting just 1 hour behind Eastern Daylight Time in April (practically zero jet lag). Credit cards are accepted nearly everywhere in Panama City.',
      es: 'Panamá usa el Dólar Estadounidense (USD) y mantiene UTC-5 todo el año (igual a EST en invierno y solo 1 hora menos que EDT en abril). Las tarjetas se aceptan en casi todos lados.',
    },
  },
  {
    icon: ShieldCheck,
    title: { en: 'Passport & Entry', es: 'Pasaporte y Entrada' },
    detail: {
      en: 'U.S. passport holders enter visa-free for up to 180 days. Make sure your passport has at least 6 months of validity beyond your travel dates.',
      es: 'Los ciudadanos estadounidenses ingresan sin visa hasta por 180 días. Asegúrate de que tu pasaporte tenga al menos 6 meses de vigencia.',
    },
  },
];

const TRANSPORT_OPTIONS: {
  icon: typeof Bus;
  title: { en: string; es: string };
  detail: { en: string; es: string };
}[] = [
  {
    icon: Car,
    title: { en: 'Airport Pickup (PTY → Hotel)', es: 'Traslado del Aeropuerto (PTY → Hotel)' },
    detail: {
      en: 'We plan to coordinate shared airport shuttles closer to the wedding weekend — details will go out by email later on. A private taxi or Uber from PTY to Casco Viejo or downtown runs about $25–$35 and takes 25–40 minutes.',
      es: 'Coordinaremos shuttles compartidos más cerca del fin de semana de la boda. Un taxi o Uber privado del PTY al Casco Viejo o centro cuesta ~$25–$35 y toma 25–40 minutos.',
    },
  },
  {
    icon: Ticket,
    title: { en: 'Taxis & Rideshares', es: 'Taxis y Aplicaciones' },
    detail: {
      en: 'Uber operates across Panama City and is inexpensive (rides between downtown hotels and Casco Viejo are typically $4–$8). Official taxis do not use meters, so agree on the fare before getting in.',
      es: 'Uber opera en toda la Ciudad de Panamá y es muy económico (viajes entre el centro y Casco Viejo cuestan ~$4–$8). Los taxis oficiales no usan taxímetro: acuerda la tarifa antes de subir.',
    },
  },
  {
    icon: Bus,
    title: { en: 'Metro & Buses', es: 'Metro y Buses' },
    detail: {
      en: 'The modern Metro Line 1 connects the city center and costs under $1 per ride with a reusable card — a fun, air-conditioned way to see the city like a local.',
      es: 'La moderna Línea 1 del Metro conecta el centro por menos de $1 por viaje con tarjeta recargable — una forma fresca y auténtica de recorrer la ciudad.',
    },
  },
  {
    icon: Ship,
    title: { en: 'Casco Viejo & City Access', es: 'Casco Viejo y Conexión Urbana' },
    detail: {
      en: 'Our three Casco Viejo hotels are within a 5-minute walk of every wedding venue. The top 10 Panama City hotels along Avenida Balboa, Marbella, Obarrio, and Punta Pacífica are just an 8–20 minute Uber away.',
      es: 'Los tres hoteles del Casco Viejo están a 5 minutos a pie de cada evento. Los 10 principales hoteles en Avenida Balboa, Marbella, Obarrio y Punta Pacífica están a solo 8–20 minutos en Uber.',
    },
  },
];

const THINGS_TO_DO: {
  icon: typeof Ticket;
  title: { en: string; es: string };
  detail: { en: string; es: string };
}[] = [
  {
    icon: MapPin,
    title: { en: 'Casco Viejo Old Town', es: 'Casco Viejo' },
    detail: {
      en: 'Wander pastel colonial streets, artisan boutiques, rooftop bars, and centuries-old plazas right outside your hotel door.',
      es: 'Recorre calles coloniales en tonos pastel, boutiques artesanales, terrazas panorámicas y plazas centenarias.',
    },
  },
  {
    icon: Ship,
    title: { en: 'Panama Canal at Miraflores', es: 'Canal de Panamá, Esclusas de Miraflores' },
    detail: {
      en: 'Watch massive ships transit the locks up close and catch the IMAX film at the visitor center. Arrive before 9:30 AM or after 2:30 PM for peak transits.',
      es: 'Observa el paso de grandes embarcaciones por las esclusas y disfruta la película IMAX. Llega antes de las 9:30 AM o después de las 2:30 PM.',
    },
  },
  {
    icon: Sun,
    title: { en: 'San Blas & Pearl Islands', es: 'San Blas e Islas de las Perlas' },
    detail: {
      en: 'Turquoise water and white sandbars a short flight or boat ride away — easy to add on as a relaxing day trip or overnight escape.',
      es: 'Aguas turquesas y bancos de arena a un corto vuelo o paseo en lancha — perfecto para una excursión de un día o escapada nocturna.',
    },
  },
  {
    icon: Utensils,
    title: { en: 'Boquete Coffee Highlands', es: 'Tierras Altas del Café en Boquete' },
    detail: {
      en: 'A 1-hour flight west: cloud forest, hanging bridges, Volcán Barú, and world-famous Geisha coffee estates. A wonderful 2–3 night add-on.',
      es: 'A una hora en avión: bosque nuboso, puentes colgantes, el Volcán Barú y fincas del famoso café Geisha. Extensión perfecta de 2–3 noches.',
    },
  },
];

export function TravelSection({ lang }: TravelSectionProps) {
  const [tab, setTab] = useState<TabId>('flights');
  const [hotelArea, setHotelArea] = useState<AreaFilter>('all');
  const [selectedHotelId, setSelectedHotelId] = useState<string>(HOTELS[0].id);
  const mapPanelRef = useRef<HTMLDivElement | null>(null);

  const visibleHotels = useMemo(() => {
    if (hotelArea === 'all') return HOTELS;
    return HOTELS.filter((h) => h.area === hotelArea);
  }, [hotelArea]);

  const cascoCount = HOTELS.filter((h) => h.area === 'casco-viejo').length;
  const cityCount = HOTELS.filter((h) => h.area === 'panama-city').length;

  const selectedHotel =
    visibleHotels.find((h) => h.id === selectedHotelId) ?? visibleHotels[0] ?? HOTELS[0];

  const handleFilterChange = (next: AreaFilter) => {
    setHotelArea(next);
    const list = next === 'all' ? HOTELS : HOTELS.filter((h) => h.area === next);
    if (list.length > 0 && !list.some((h) => h.id === selectedHotelId)) {
      setSelectedHotelId(list[0].id);
    }
  };

  const focusHotelOnMap = (hotelId: string) => {
    setSelectedHotelId(hotelId);
    mapPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'flights', label: lang === 'en' ? 'Flights · PTY' : 'Vuelos · PTY' },
    {
      id: 'hotels',
      label:
        lang === 'en'
          ? `Hotels & Map (${HOTELS.length})`
          : `Hoteles y Mapa (${HOTELS.length})`,
    },
    { id: 'transport', label: lang === 'en' ? 'Local Transport' : 'Transporte' },
    { id: 'things', label: lang === 'en' ? 'Things to Do' : 'Qué Hacer' },
  ];

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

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

        <div className="mt-12 flex flex-wrap justify-center gap-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                tab === item.id
                  ? 'bg-palm text-ivory shadow-sm'
                  : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {tab === 'flights' && (
            <div className="grid gap-6 sm:grid-cols-2">
              {FLIGHT_TIPS.map((tip) => {
                const Icon = tip.icon;
                return (
                  <div
                    key={tip.title.en}
                    className="rounded-2xl border border-sand-dark/80 bg-sand/45 p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-palm/10 text-palm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-medium text-palm">
                      {tip.title[lang]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone">
                      {tip.detail[lang]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'hotels' && (
            <div className="space-y-8">
              {/* Area Filter Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(
                  [
                    {
                      id: 'all' as AreaFilter,
                      label: t(
                        `All Hotels (${HOTELS.length})`,
                        `Todos los Hoteles (${HOTELS.length})`
                      ),
                    },
                    {
                      id: 'casco-viejo' as AreaFilter,
                      label: t(
                        `Casco Viejo (${cascoCount})`,
                        `Casco Viejo (${cascoCount})`
                      ),
                    },
                    {
                      id: 'panama-city' as AreaFilter,
                      label: t(
                        `Top 10 Panama City (${cityCount})`,
                        `Top 10 Ciudad de Panamá (${cityCount})`
                      ),
                    },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => handleFilterChange(pill.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                      hotelArea === pill.id
                        ? 'bg-coral text-white shadow-sm'
                        : 'border border-sand-dark bg-sand/50 text-palm hover:border-coral hover:text-coral'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {/* Interactive Hotel Map Panel */}
              <div
                ref={mapPanelRef}
                className="grid overflow-hidden rounded-3xl border border-sand-dark bg-white shadow-card lg:grid-cols-12"
              >
                <div className="relative bg-sand/40 lg:col-span-7">
                  <iframe
                    key={selectedHotel.id}
                    title={`${selectedHotel.name} map`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      selectedHotel.mapsQuery
                    )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-[320px] w-full border-0 lg:h-full lg:min-h-[420px]"
                  />
                </div>

                <div className="flex flex-col justify-between gap-5 p-6 sm:p-7 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                          selectedHotel.area === 'casco-viejo'
                            ? 'bg-coral/15 text-coral-700'
                            : 'bg-palm/10 text-palm'
                        }`}
                      >
                        {selectedHotel.area === 'casco-viejo'
                          ? t('Casco Viejo', 'Casco Viejo')
                          : t('Panama City', 'Ciudad de Panamá')}
                      </span>
                      <span className="text-xs text-stone">
                        {selectedHotel.distance[lang]}
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif text-2xl font-medium text-palm sm:text-3xl">
                      {selectedHotel.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-gold">
                      {selectedHotel.neighborhood[lang]}
                    </p>

                    <div className="mt-4 space-y-2 text-xs text-stone">
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                        <span>{selectedHotel.address}</span>
                      </p>
                      <a
                        href={`tel:${selectedHotel.phone.replace(/[^+\d]/g, '')}`}
                        className="flex items-center gap-2 font-medium text-palm hover:text-coral"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-gold" />
                        {selectedHotel.phone}
                      </a>
                      <a
                        href={`mailto:${selectedHotel.email}`}
                        className="flex items-center gap-2 truncate font-medium text-palm hover:text-coral"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-gold" />
                        <span className="truncate">{selectedHotel.email}</span>
                      </a>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={selectedHotel.reservationsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ivory transition-colors hover:bg-palm-light"
                      >
                        {t('Reservations Portal', 'Portal de Reservas')}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={selectedHotel.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark bg-sand/50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-palm transition-colors hover:border-palm"
                      >
                        <MapPin className="h-3.5 w-3.5 text-coral" />
                        {t('Google Maps', 'Google Maps')}
                      </a>
                    </div>
                  </div>

                  {/* Quick-select list to jump the map pin */}
                  <div className="border-t border-sand-dark pt-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                      {t(
                        'Select a hotel to move the map pin',
                        'Selecciona un hotel para mover el pin'
                      )}
                    </p>
                    <div className="flex max-h-[155px] flex-wrap gap-1.5 overflow-y-auto pr-1">
                      {visibleHotels.map((hotel) => {
                        const active = hotel.id === selectedHotel.id;
                        return (
                          <button
                            key={hotel.id}
                            type="button"
                            onClick={() => setSelectedHotelId(hotel.id)}
                            className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? 'bg-palm text-ivory'
                                : 'bg-sand/70 text-palm hover:bg-sand-dark'
                            }`}
                          >
                            {hotel.name.split(',')[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Hotel Cards Grid */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visibleHotels.map((hotel) => {
                  const isSelected = hotel.id === selectedHotel.id;
                  return (
                    <article
                      key={hotel.id}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm transition-all hover:shadow-md ${
                        isSelected
                          ? 'border-palm ring-2 ring-palm/30'
                          : 'border-sand-dark'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                              hotel.area === 'casco-viejo'
                                ? 'bg-coral/15 text-coral-700'
                                : 'bg-palm/10 text-palm'
                            }`}
                          >
                            {hotel.area === 'casco-viejo'
                              ? 'Casco Viejo'
                              : t('Panama City', 'Ciudad de Panamá')}
                          </span>
                          <span className="text-[11px] font-medium text-stone">
                            {hotel.distance[lang]}
                          </span>
                        </div>

                        <h4 className="mt-3.5 font-serif text-2xl font-medium leading-snug text-palm">
                          {hotel.name}
                        </h4>
                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                          {hotel.neighborhood[lang]} · {hotel.tag[lang]}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-stone">
                          {hotel.description[lang]}
                        </p>

                        {/* Contact Details */}
                        <div className="mt-4 space-y-1.5 rounded-xl bg-sand/45 p-3.5 text-xs text-stone">
                          <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                            <span>{hotel.address}</span>
                          </p>
                          <a
                            href={`tel:${hotel.phone.replace(/[^+\d]/g, '')}`}
                            className="flex items-center gap-2 font-medium text-palm transition-colors hover:text-coral"
                          >
                            <Phone className="h-3.5 w-3.5 shrink-0 text-gold" />
                            {hotel.phone}
                          </a>
                          <a
                            href={`mailto:${hotel.email}`}
                            className="flex items-center gap-2 truncate font-medium text-palm transition-colors hover:text-coral"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0 text-gold" />
                            <span className="truncate">{hotel.email}</span>
                          </a>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-sand-dark pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone">
                          <span>{hotel.rate[lang]}</span>
                          {hotel.code && (
                            <span className="rounded bg-sand px-2 py-0.5 font-mono text-[11px] font-semibold text-palm">
                              {UI_COPY.travel.codeLabel[lang]}: {hotel.code}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <a
                            href={hotel.reservationsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-palm px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ivory transition-colors hover:bg-palm-light"
                          >
                            {t('Reservations', 'Reservas')}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => focusHotelOnMap(hotel.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-palm/30 bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-palm transition-colors hover:border-coral hover:text-coral"
                          >
                            <MapPin className="h-3 w-3" />
                            {t('Map', 'Mapa')}
                          </button>
                          <a
                            href={hotel.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${hotel.name} in Google Maps`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand-dark bg-sand/50 text-stone transition-colors hover:border-palm hover:text-palm"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'transport' && (
            <div className="grid gap-6 sm:grid-cols-2">
              {TRANSPORT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <div
                    key={opt.title.en}
                    className="rounded-2xl border border-sand-dark/80 bg-sand/45 p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-palm/10 text-palm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-medium text-palm">
                      {opt.title[lang]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone">
                      {opt.detail[lang]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'things' && (
            <div className="grid gap-6 sm:grid-cols-2">
              {THINGS_TO_DO.map((spot) => {
                const Icon = spot.icon;
                return (
                  <div
                    key={spot.title.en}
                    className="rounded-2xl border border-sand-dark/80 bg-sand/45 p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-palm/10 text-palm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-medium text-palm">
                      {spot.title[lang]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone">
                      {spot.detail[lang]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-stone">
          <BedDouble className="h-4 w-4 shrink-0 text-gold" />
          <span>
            {lang === 'en'
              ? 'Casco Viejo hotels are a 5-minute walk to events, and the top 10 Panama City hotels are 8–20 minutes away by Uber. Take your time exploring — our tentative wedding is April 10, 2028.'
              : 'Los hoteles en Casco Viejo están a 5 minutos a pie y los 10 hoteles principales de Ciudad de Panamá a 8–20 minutos en Uber. Explora sin prisa — nuestra boda tentativa es el 10 de abril de 2028.'}
          </span>
        </div>
      </div>
    </section>
  );
}
