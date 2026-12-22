export type Language = 'en' | 'es';

export interface LocalizedText {
  en: string;
  es: string;
}

export interface Milestone {
  year: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface ScheduleEvent {
  id: string;
  day: LocalizedText;
  date: LocalizedText;
  time: LocalizedText;
  title: LocalizedText;
  venue: LocalizedText;
  attire: LocalizedText;
  description: LocalizedText;
}

export interface HotelOption {
  name: string;
  neighborhood: LocalizedText;
  tag: LocalizedText;
  distance: LocalizedText;
  rate: LocalizedText;
  code: string;
  description: LocalizedText;
  website: string;
}

export interface PanamaSpot {
  title: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  tip: LocalizedText;
}

export interface FaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

/**
 * Central wedding configuration for panamawedding2028.com.
 * Allison & Ryan's Early 2028 Wedding — Providence, RI to Panama City, Panama.
 */
export const WEDDING_CONFIG = {
  domain: 'panamawedding2028.com',
  email: 'updates@panamawedding2028.com',
  monogram: 'A & R',
  couple: {
    partnerOne: 'Allison',
    partnerTwo: 'Ryan',
    display: 'Allison & Ryan',
  },
  // Tentative wedding date (UTC-5, America/Panama) — adjust when finalized
  targetDateIso: '2028-04-10T17:00:00-05:00',
  dateDisplay: {
    en: 'April 10, 2028 · Panama City',
    es: '10 de Abril de 2028 · Ciudad de Panamá',
  },
  weekendDisplay: {
    en: 'April 10, 2028 · Providence, RI to Panama City, Panama',
    es: '10 de Abril de 2028 · Providence, RI a Ciudad de Panamá',
  },
  locationDisplay: {
    en: 'Providence, RI → Panama City, Panama',
    es: 'Providence, RI → Ciudad de Panamá, Panamá',
  },
  rsvpDeadline: {
    en: 'November 15, 2027',
    es: '15 de Noviembre de 2027',
  },
};

export const UI_COPY = {
  nav: {
    story: { en: 'Our Story', es: 'Historia' },
    weekend: { en: 'Events', es: 'Eventos' },
    travel: { en: 'Travel', es: 'Viaje' },
    gallery: { en: 'Photos', es: 'Fotos' },
    updates: { en: 'Updates', es: 'Noticias' },
    faq: { en: 'FAQ', es: 'Preguntas' },
    rsvp: { en: 'RSVP', es: 'Confirmar' },
  },
  hero: {
    eyebrow: { en: 'Save the Date · April 10, 2028', es: 'Reserva la Fecha · 10 de Abril de 2028' },
    subtitle: {
      en: 'From Providence, Rhode Island to the tropical palms and historic arches of Panama City—come celebrate our marriage where two oceans meet.',
      es: 'Desde Providence, Rhode Island hasta las palmeras tropicales y los arcos históricos de la Ciudad de Panamá: celebra nuestra boda donde se unen dos océanos.',
    },
    ctaPrimary: { en: 'RSVP Now', es: 'Confirmar Asistencia' },
    ctaSecondary: { en: 'Explore the Weekend', es: 'Ver Programa' },
    countdown: {
      days: { en: 'Days', es: 'Días' },
      hours: { en: 'Hours', es: 'Horas' },
      minutes: { en: 'Minutes', es: 'Minutos' },
      seconds: { en: 'Seconds', es: 'Segundos' },
    },
  },
  story: {
    eyebrow: { en: 'Providence, RI → Panama City', es: 'Providence, RI → Ciudad de Panamá' },
    heading: {
      en: 'From New England Roots to a Tropical Celebration',
      es: 'Desde Nueva Inglaterra Hasta el Corazón de Panamá',
    },
    paragraphs: [
      {
        en: 'We are so excited to bring our favorite people together from Providence, Rhode Island and beyond for a sunlit early-2028 wedding weekend in Panama City. Trading New England winter chill for golden Panamanian skies, ocean breezes, and historic Casco Viejo cobblestones felt like the dream way to start our next chapter.',
        es: 'Estamos muy felices de reunir a nuestras personas favoritas desde Providence, Rhode Island y muchos lugares más para celebrar nuestra boda a principios de 2028 en la Ciudad de Panamá. Cambiar el frío invernal de Nueva Inglaterra por el sol panameño, la brisa del mar y el Casco Viejo es la forma soñada de comenzar esta nueva etapa.',
      },
      {
        en: 'Whether you are making the journey south from Rhode Island or joining us from across the globe, we hope this weekend feels like an effortless vacation filled with great food, music, laughter, and lifelong memories.',
        es: 'Ya sea que viajes desde Rhode Island o nos acompañes desde otro rincón del mundo, esperamos que disfrutes este fin de semana como unas vacaciones inolvidables llenas de gastronomía, música y alegría.',
      },
    ],
  },
  weekend: {
    eyebrow: { en: 'The Itinerary', es: 'El Itinerario' },
    heading: { en: 'Wedding Events', es: 'Eventos de la Boda' },
    intro: {
      en: 'From pre-wedding gatherings to sunset cocktails, our ceremony in Panama City, and a relaxed farewell brunch—check back here as exact times are finalized.',
      es: 'Desde celebraciones previas hasta el cóctel de bienvenida, nuestra ceremonia en la Ciudad de Panamá y el brunch de despedida.',
    },
    attireLabel: { en: 'Attire', es: 'Vestimenta' },
  },
  travel: {
    eyebrow: { en: 'Providence (PVD / BOS) → Panama City (PTY)', es: 'Providence (PVD / BOS) → Ciudad de Panamá (PTY)' },
    heading: { en: 'Travel & Accommodations', es: 'Viaje y Hospedaje' },
    intro: {
      en: 'Getting from Rhode Island to Panama City is easy: direct flights depart regularly from Boston Logan (BOS) and New York (JFK/EWR), with smooth one-stop connections from T.F. Green (PVD) into Tocumen International Airport (PTY).',
      es: 'Viajar desde Rhode Island a la Ciudad de Panamá es muy sencillo: hay vuelos directos frecuentes desde Boston (BOS) y Nueva York (JFK/EWR), además de conexiones cómodas desde Providence (PVD) al Aeropuerto de Tocumen (PTY).',
    },
    hotelsHeading: { en: 'Recommended Hotels', es: 'Hoteles Recomendados' },
    codeLabel: { en: 'Group Code', es: 'Código de Grupo' },
    visitSite: { en: 'Explore Details', es: 'Ver Detalles' },
  },
  gallery: {
    eyebrow: { en: 'Shared Memories', es: 'Recuerdos Compartidos' },
    heading: { en: 'Photo Gallery', es: 'Galería de Fotos' },
    intro: {
      en: 'Moments from our engagement, Providence celebrations, and Panama adventures. Registered guests can upload photos directly to our wedding album.',
      es: 'Momentos de nuestro compromiso, celebraciones en Providence y aventuras en Panamá. Los invitados registrados pueden subir fotos directamente a nuestro álbum.',
    },
  },
  updates: {
    eyebrow: { en: 'Latest News', es: 'Últimas Noticias' },
    heading: { en: 'Wedding Updates', es: 'Actualizaciones de la Boda' },
    intro: {
      en: 'Hotel block releases, flight tips from New England, and weekend announcements from Allison & Ryan.',
      es: 'Novedades de hoteles, consejos de vuelo desde Nueva Inglaterra y anuncios de Allison y Ryan.',
    },
  },
  panama: {
    eyebrow: { en: 'Extend Your Trip', es: 'Extiende Tu Viaje' },
    heading: { en: 'Discover Panama', es: 'Descubre Panamá' },
    intro: {
      en: 'Early 2028 falls right in Panama’s sunny dry season—the perfect escape from New England winter to explore Casco Viejo, the Panama Canal, tropical islands, and misty Boquete coffee highlands.',
      es: 'Principios de 2028 coincide con la temporada seca y soleada de Panamá: el escape perfecto del invierno para recorrer el Casco Viejo, el Canal, islas paradisíacas y las montañas de Boquete.',
    },
  },
  faq: {
    eyebrow: { en: 'Good to Know', es: 'Información Útil' },
    heading: { en: 'Frequently Asked Questions', es: 'Preguntas Frecuentes' },
  },
  rsvp: {
    eyebrow: { en: 'Kindly Reply', es: 'Por Favor Confirma' },
    heading: { en: 'Celebrate With Us', es: 'Celebra Con Nosotros' },
    intro: {
      en: 'Let us know your attendance, meal preference, dietary notes, and Panama flight details so we can plan an unforgettable weekend.',
      es: 'Compártenos tu confirmación, preferencia de menú, notas alimentarias y detalles de vuelo para planear un fin de semana inolvidable.',
    },
  },
};

export const MILESTONES: Milestone[] = [
  {
    year: 'Providence',
    title: { en: 'Home in Rhode Island', es: 'Hogar en Rhode Island' },
    description: {
      en: 'Where our story grew—waterfront walks, cozy New England dinners, and the friends and family who mean everything to us.',
      es: 'Donde creció nuestra historia: paseos frente al agua, cenas acogedoras en Nueva Inglaterra y la familia que más queremos.',
    },
  },
  {
    year: 'Panama',
    title: { en: 'Falling for Panama City', es: 'Enamorados de Panamá' },
    description: {
      en: 'From Casco Viejo’s sunset rooftops to Pacific breezes and warm hospitality, Panama captured our hearts right away.',
      es: 'Desde las terrazas del Casco Viejo al atardecer hasta la brisa del Pacífico y su cálida hospitalidad, Panamá nos conquistó.',
    },
  },
  {
    year: '2028',
    title: { en: 'Two Worlds, One Weekend', es: 'Dos Mundos, Un Fin de Semana' },
    description: {
      en: 'Bringing everyone we love south for an early-2028 winter getaway and the biggest celebration of our lives.',
      es: 'Reuniendo a todos los que amamos para una escapada soleada a principios de 2028 y la gran celebración de nuestras vidas.',
    },
  },
];

export const SCHEDULE_EVENTS: ScheduleEvent[] = [
  {
    id: 'welcome',
    day: { en: 'Friday', es: 'Viernes' },
    date: { en: 'Early 2028 · Evening', es: 'Principios de 2028 · Noche' },
    time: { en: '6:00 PM – 9:30 PM', es: '6:00 PM – 9:30 PM' },
    title: { en: 'Welcome Cocktails at Sunset', es: 'Cóctel de Bienvenida al Atardecer' },
    venue: {
      en: 'Rooftop Terrace · Casco Viejo, Panama City',
      es: 'Terraza Panorámica · Casco Viejo, Ciudad de Panamá',
    },
    attire: { en: 'Tropical Cocktail', es: 'Cóctel Tropical' },
    description: {
      en: 'Shake off the travel from Providence with Panamanian ceviche, craft cocktails, live music, and panoramic bay views.',
      es: 'Comencemos el fin de semana con ceviche panameño, cócteles artesanales, música en vivo y vistas panorámicas a la bahía.',
    },
  },
  {
    id: 'ceremony',
    day: { en: 'Saturday', es: 'Sábado' },
    date: { en: 'Early 2028 · Wedding Day', es: 'Principios de 2028 · Día de la Boda' },
    time: { en: '5:00 PM – Midnight', es: '5:00 PM – Medianoche' },
    title: { en: 'Wedding Ceremony & Reception', es: 'Ceremonia y Recepción' },
    venue: {
      en: 'Historic Courtyard & Oceanfront Terrace · Panama City',
      es: 'Patio Histórico y Terraza Frente al Mar · Ciudad de Panamá',
    },
    attire: { en: 'Tropical Formal', es: 'Formal Tropical' },
    description: {
      en: 'Golden-hour vows followed by a candlelit courtyard dinner, toasts, and dancing beneath the palms into the night.',
      es: 'Votos al atardecer seguidos de una cena a la luz de las velas, brindis y baile bajo las palmeras toda la noche.',
    },
  },
  {
    id: 'brunch',
    day: { en: 'Sunday', es: 'Domingo' },
    date: { en: 'Early 2028 · Morning', es: 'Principios de 2028 · Mañana' },
    time: { en: '10:30 AM – 1:30 PM', es: '10:30 AM – 1:30 PM' },
    title: { en: 'Farewell Tropical Brunch', es: 'Brunch de Despedida' },
    venue: {
      en: 'Garden Veranda · Casco Viejo',
      es: 'Jardín Veranda · Casco Viejo',
    },
    attire: { en: 'Resort Casual', es: 'Resort Casual' },
    description: {
      en: 'Stop by for Boquete Geisha coffee, fresh tropical fruit, and warm hugs before flying north or extending your Panama trip.',
      es: 'Acompáñanos para disfrutar café Geisha de Boquete, frutas frescas y abrazos de despedida.',
    },
  },
];

export const TRAVEL_ESSENTIALS = [
  {
    icon: 'plane' as const,
    title: { en: 'Flights (PVD / BOS → PTY)', es: 'Vuelos (PVD / BOS → PTY)' },
    detail: {
      en: 'Fly nonstop from Boston (BOS, ~5.5 hrs) or NYC (JFK/EWR) via Copa Airlines, or 1-stop from Providence (PVD) into Tocumen (PTY).',
      es: 'Vuela directo desde Boston (BOS, ~5.5 h) o Nueva York (JFK/EWR) con Copa Airlines, o con una escala desde Providence (PVD) a Tocumen (PTY).',
    },
  },
  {
    icon: 'dollar' as const,
    title: { en: 'Currency (USD) & Time', es: 'Moneda (USD) y Hora' },
    detail: {
      en: 'Panama uses the U.S. Dollar (USD) and shares Eastern Standard Time (EST) with Providence in winter—zero jet lag!',
      es: 'Panamá utiliza el Dólar Estadounidense (USD) y comparte la misma zona horaria (EST) que Providence en invierno.',
    },
  },
  {
    icon: 'sun' as const,
    title: { en: 'Dry Season Weather', es: 'Clima de Temporada Seca' },
    detail: {
      en: 'Expect sunny skies, warm 86°F (30°C) days, and breezy 75°F (24°C) evenings—a welcome break from Rhode Island winter.',
      es: 'Espera días soleados de ~30°C y noches agradables con brisa marina alrededor de 24°C.',
    },
  },
  {
    icon: 'passport' as const,
    title: { en: 'Passport & Entry', es: 'Pasaporte y Entrada' },
    detail: {
      en: 'U.S. passport holders enter visa-free for up to 180 days. Make sure your passport has at least 6 months of validity remaining.',
      es: 'Los ciudadanos estadounidenses ingresan sin visa hasta por 180 días. Asegúrate de que tu pasaporte tenga al menos 6 meses de vigencia.',
    },
  },
];

export const HOTELS: HotelOption[] = [
  {
    name: 'Hotel La Compañía',
    neighborhood: { en: 'Casco Viejo', es: 'Casco Viejo' },
    tag: { en: 'Wedding Headquarters', es: 'Hotel Sede' },
    distance: { en: '2 min walk to events', es: 'A 2 min a pie de los eventos' },
    rate: { en: 'Group block details coming soon', es: 'Bloque grupal próximamente' },
    code: 'ALLISONRYAN28',
    description: {
      en: 'A restored historic sanctuary in the heart of Casco Viejo featuring three architectural wings, a lush courtyard, and rooftop pool.',
      es: 'Un santuario histórico restaurado en el corazón del Casco Viejo con patios coloniales y piscina en la azotea.',
    },
    website: '#rsvp',
  },
  {
    name: 'Sofitel Legend Casco Viejo',
    neighborhood: { en: 'Casco Viejo Waterfront', es: 'Frente al Mar · Casco Viejo' },
    tag: { en: 'Oceanfront Luxury', es: 'Lujo Frente al Mar' },
    distance: { en: '5 min walk to events', es: 'A 5 min a pie de los eventos' },
    rate: { en: 'Room block details coming soon', es: 'Bloque de habitaciones próximamente' },
    code: 'PW2028',
    description: {
      en: 'Perched directly on the water with panoramic Pacific views, refined historic elegance, and an expansive oceanfront pool.',
      es: 'Ubicado directamente sobre el mar con vistas panorámicas al Pacífico, elegancia histórica y piscina infinita.',
    },
    website: '#rsvp',
  },
  {
    name: 'American Trade Hotel',
    neighborhood: { en: 'Plaza Herrera · Casco Viejo', es: 'Plaza Herrera · Casco Viejo' },
    tag: { en: 'Boutique Classic', es: 'Boutique Clásico' },
    distance: { en: '4 min walk to events', es: 'A 4 min a pie de los eventos' },
    rate: { en: 'Boutique group rate coming soon', es: 'Tarifa grupal próximamente' },
    code: 'AR2028',
    description: {
      en: 'Iconic restored landmark overlooking Plaza Herrera with curated design, a celebrated jazz club, and vibrant café culture.',
      es: 'Edificio icónico restaurado frente a Plaza Herrera con diseño curado, club de jazz y café de especialidad.',
    },
    website: '#rsvp',
  },
];

export const PANAMA_SPOTS: PanamaSpot[] = [
  {
    title: { en: 'Casco Viejo', es: 'Casco Viejo' },
    category: { en: 'UNESCO World Heritage', es: 'Patrimonio UNESCO' },
    description: {
      en: 'Wander pastel colonial streets, artisan boutiques, rooftop cocktail bars, and centuries-old plazas right outside your hotel.',
      es: 'Recorre calles coloniales en tonos pastel, boutiques artesanales, terrazas panorámicas y plazas centenarias.',
    },
    tip: {
      en: 'Best explored on foot at golden hour before dinner.',
      es: 'Ideal para caminar al atardecer antes de cenar.',
    },
  },
  {
    title: { en: 'The Panama Canal', es: 'El Canal de Panamá' },
    category: { en: 'Engineering Marvel', es: 'Maravilla de la Ingeniería' },
    description: {
      en: 'Watch massive vessels transit the Miraflores Locks up close and catch the IMAX film right at the visitor center.',
      es: 'Observa el paso de grandes embarcaciones por las Esclusas de Miraflores y disfruta la película IMAX.',
    },
    tip: {
      en: 'Arrive before 9:30 AM or after 2:30 PM for peak ship transits.',
      es: 'Llega antes de las 9:30 AM o después de las 2:30 PM para ver más barcos.',
    },
  },
  {
    title: { en: 'San Blas & Pearl Islands', es: 'San Blas e Islas de las Perlas' },
    category: { en: 'Island Escape', es: 'Escapada Isleña' },
    description: {
      en: 'Crystal turquoise waters, powdery white sandbars, and untouched Caribbean or Pacific archipelagos accessible as a day trip or overnight stay.',
      es: 'Aguas turquesas cristalinas, bancos de arena blanca y archipiélagos vírgenes ideales para una excursión.',
    },
    tip: {
      en: 'Book a private boat or small-group catamaran a few weeks ahead.',
      es: 'Reserva tu catamarán o lancha privada con algunas semanas de anticipación.',
    },
  },
  {
    title: { en: 'Boquete Highlands', es: 'Tierras Altas de Boquete' },
    category: { en: 'Cloud Forest & Coffee', es: 'Bosque Nuboso y Café' },
    description: {
      en: 'A quick 1-hour flight west brings you to cool mountain air, hanging bridges, Volcán Barú, and world-famous Geisha coffee estates.',
      es: 'A solo una hora en avión encontrarás aire fresco de montaña, puentes colgantes y fincas del famoso café Geisha.',
    },
    tip: {
      en: 'Perfect 2–3 night add-on before or after the wedding weekend.',
      es: 'Extensión perfecta de 2 a 3 noches antes o después de la boda.',
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: {
      en: 'What is the easiest way to fly from Providence, RI to Panama City?',
      es: '¿Cuál es la forma más fácil de volar desde Providence, RI a Ciudad de Panamá?',
    },
    answer: {
      en: 'Copa Airlines operates nonstop flights from Boston Logan (BOS, ~5.5 hours) and JFK/EWR directly into Tocumen International Airport (PTY). You can also fly out of T.F. Green (PVD) with one quick connection through Miami, Orlando, Atlanta, or Washington Dulles.',
      es: 'Copa Airlines opera vuelos directos desde Boston (BOS, ~5.5 horas) y Nueva York (JFK/EWR) hacia Tocumen (PTY). También puedes salir desde Providence (PVD) con una conexión rápida.',
    },
  },
  {
    question: {
      en: 'What is the dress code for the wedding?',
      es: '¿Cuál es el código de vestimenta para la boda?',
    },
    answer: {
      en: 'Saturday’s ceremony and reception are Tropical Formal. Think breathable elegance—floor-length or midi dresses in airy fabrics (linen, silk, chiffon) and lightweight tailored suits. Block heels or dressy flats are encouraged for Casco Viejo cobblestones.',
      es: 'La ceremonia y recepción del sábado son Formal Tropical: vestidos largos o midi en telas frescas (lino, seda, gasa) y trajes livianos. Sugerimos tacón ancho por las calles empedradas.',
    },
  },
  {
    question: {
      en: 'Do I need to exchange currency or worry about time zones?',
      es: '¿Necesito cambiar moneda o ajustar mi reloj?',
    },
    answer: {
      en: 'Nope! Panama uses the U.S. Dollar (USD), credit cards are accepted everywhere in Panama City, and during winter Panama is on the exact same time zone (EST) as Providence, Rhode Island.',
      es: '¡No! Panamá usa el Dólar Estadounidense (USD), acepta tarjetas en casi todos lados y comparte la misma hora (EST) que Providence en invierno.',
    },
  },
  {
    question: {
      en: 'How do I share photos in the wedding gallery?',
      es: '¿Cómo puedo compartir fotos en la galería de la boda?',
    },
    answer: {
      en: 'Head to the Photo Gallery section and click "Upload a Photo." Enter your registered email and personal invite code to upload directly—once Allison & Ryan approve it, it will appear in the gallery!',
      es: 'Ve a la sección de Galería de Fotos y haz clic en "Subir Foto". Ingresa tu correo registrado y tu código de invitación—una vez aprobado por Allison y Ryan aparecerá en la galería.',
    },
  },
  {
    question: {
      en: 'Can you accommodate dietary restrictions or allergies?',
      es: '¿Pueden atender restricciones alimentarias o alergias?',
    },
    answer: {
      en: 'Absolutely. Please include your meal preference and any allergies or dietary notes in the RSVP form below so our catering team can take great care of you.',
      es: 'Por supuesto. Incluye tu preferencia de menú y cualquier alergia o restricción alimentaria en el formulario de confirmación abajo.',
    },
  },
];
