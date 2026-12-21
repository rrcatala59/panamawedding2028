import { useState } from 'react';
import {
  BedDouble,
  Bus,
  CalendarDays,
  Car,
  CircleDollarSign,
  ExternalLink,
  MapPin,
  Plane,
  ShieldCheck,
  Ship,
  Sun,
  Ticket,
  Utensils,
} from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { HOTELS } from '../data/hotels';

interface TravelSectionProps {
  lang: Language;
}

type TabId = 'flights' | 'hotels' | 'transport' | 'things';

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
      en: 'All international flights arrive at Tocumen International Airport (PTY), about 30 minutes from Casco Viejo. Copa Airlines flies nonstop from Boston (BOS, ~5.5 hrs) and New York (JFK/EWR); Providence (PVD) connects 1-stop through Miami, Atlanta, or Orlando.',
      es: 'Todos los vuelos internacionales llegan al Aeropuerto Internacional de Tocumen (PTY), a 30 minutos del Casco Viejo. Copa Airlines vuela directo desde Boston (BOS, ~5.5 h) y Nueva York (JFK/EWR); desde Providence (PVD) hay conexiones de 1 escala por Miami, Atlanta u Orlando.',
    },
  },
  {
    icon: CalendarDays,
    title: { en: 'Book Early for Dry Season', es: 'Reserva con Anticipación' },
    detail: {
      en: 'February is peak dry-season travel. We recommend booking by early fall 2027, and earlier if you are using airline miles — award seats to PTY sell out 6+ months ahead.',
      es: 'Febrero es temporada alta. Recomendamos reservar a más tardar a principios del otoño 2027, y antes si usas millas — los asientos a PTY se agotan con 6+ meses de anticipación.',
    },
  },
  {
    icon: CircleDollarSign,
    title: { en: 'Currency & Time Zone', es: 'Moneda y Zona Horaria' },
    detail: {
      en: 'Panama uses the U.S. Dollar (USD) and shares Eastern Standard Time with Providence in winter — zero jet lag. Credit cards are accepted nearly everywhere in Panama City.',
      es: 'Panamá usa el Dólar Estadounidense (USD) y comparte la hora del Este con Providence en invierno — cero jet lag. Las tarjetas se aceptan en casi todos lados.',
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
      en: 'We will organize shared airport shuttles for the welcome evening — look for the sign-up link in your email a month before the wedding. A private taxi from PTY to Casco Viejo runs about $35 and takes 30–45 minutes.',
      es: 'Organizaremos shuttles compartidos desde el aeropuerto para la noche de bienvenida — recibirás el enlace por correo un mes antes. Un taxi privado del PTY al Casco Viejo cuesta ~$35 y toma 30–45 minutos.',
    },
  },
  {
    icon: Ticket,
    title: { en: 'Taxis & Rideshares', es: 'Taxis y Aplicaciones' },
    detail: {
      en: 'Uber operates in Panama City and is inexpensive (most Casco Viejo rides are $2–5). Official taxis are meter-less, so agree on the fare before getting in.',
      es: 'Uber opera en la Ciudad de Panamá y es económico (la mayoría de los viajes dentro del Casco Viejo cuestan $2–5). Los taxis oficiales no usan taxímetro: acuerda la tarifa antes de subir.',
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
    title: { en: 'Casco Viejo on Foot', es: 'Casco Viejo a Pie' },
    detail: {
      en: 'All wedding venues, recommended hotels, and the best restaurants sit within a 5-minute walk of each other in Casco Viejo — comfortable shoes matter more than a car.',
      es: 'Todos los lugares de la boda, hoteles recomendados y los mejores restaurantes están a 5 minutos a pie entre sí en el Casco Viejo — mejor zapatos cómodos que un carro.',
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
      en: 'Turquoise water and white sandbars a short flight or boat ride away — book a catamaran day trip a few weeks ahead.',
      es: 'Aguas turquesas y bancos de arena a un corto vuelo o paseo en lancha — reserva un catamarán con algunas semanas de anticipación.',
    },
  },
  {
    icon: Utensils,
    title: { en: 'Boquete Coffee Highlands', es: 'Tierras Altas del Café en Boquete' },
    detail: {
      en: 'A 1-hour flight west: cloud forest, hanging bridges, Volcán Barú, and world-famous Geisha coffee estates. A perfect 2–3 night add-on.',
      es: 'A una hora en avión: bosque nuboso, puentes colgantes, el Volcán Barú y fincas del famoso café Geisha. Extensión perfecta de 2–3 noches.',
    },
  },
];

export function TravelSection({ lang }: TravelSectionProps) {
  const [tab, setTab] = useState<TabId>('flights');

  const tabs: { id: TabId; label: string }[] = [
    { id: 'flights', label: lang === 'en' ? 'Flights · PTY' : 'Vuelos · PTY' },
    { id: 'hotels', label: lang === 'en' ? 'Hotels & Room Blocks' : 'Hoteles y Bloques' },
    { id: 'transport', label: lang === 'en' ? 'Local Transport' : 'Transporte' },
    { id: 'things', label: lang === 'en' ? 'Things to Do' : 'Qué Hacer' },
  ];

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
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                tab === t.id
                  ? 'bg-palm text-ivory shadow-sm'
                  : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
              }`}
            >
              {t.label}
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
            <div className="grid gap-7 lg:grid-cols-3">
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
                      <span className="text-xs text-stone">{hotel.distance[lang]}</span>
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
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-palm transition-colors hover:text-gold"
                    >
                      {UI_COPY.travel.visitSite[lang]}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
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

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-stone">
          <BedDouble className="h-4 w-4 text-gold" />
          {lang === 'en'
            ? 'All recommended hotels are within a 5-minute walk of every wedding event in Casco Viejo.'
            : 'Todos los hoteles recomendados están a 5 minutos a pie de cada evento en el Casco Viejo.'}
        </div>
      </div>
    </section>
  );
}
