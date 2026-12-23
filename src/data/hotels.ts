export type HotelArea = 'casco-viejo' | 'panama-city';

export interface HotelOption {
  id: string;
  name: string;
  area: HotelArea;
  neighborhood: { en: string; es: string };
  tag: { en: string; es: string };
  distance: { en: string; es: string };
  address: string;
  phone: string;
  email: string;
  reservationsUrl: string;
  website: string;
  mapsQuery: string;
  mapsUrl: string;
  rate: { en: string; es: string };
  code?: string;
  description: { en: string; es: string };
}

function makeMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const HOTELS: HotelOption[] = [
  // ── Casco Viejo (3 Hotels) ─────────────────────────────────────────────
  {
    id: 'hotel-la-compania',
    name: 'Hotel La Compañía',
    area: 'casco-viejo',
    neighborhood: { en: 'Casco Viejo', es: 'Casco Viejo' },
    tag: { en: 'Wedding Headquarters', es: 'Hotel Sede' },
    distance: { en: '2 min walk to events', es: 'A 2 min a pie de los eventos' },
    address: 'Avenida A y Calle 8, Casco Antiguo, Panama City',
    phone: '+507 302-8888',
    email: 'info@hlcpanama.com',
    reservationsUrl: 'https://www.lacompaniahotelsandresorts.com',
    website: 'https://www.lacompaniahotelsandresorts.com',
    mapsQuery: 'Hotel La Compania Casco Antiguo Panama City',
    mapsUrl: makeMapsUrl('Hotel La Compania Casco Antiguo Panama City'),
    rate: {
      en: 'Group block details to be shared closer to 2028',
      es: 'Detalles de bloque grupal más cerca de 2028',
    },
    code: 'ALLISONRYAN28',
    description: {
      en: 'A restored historic sanctuary in the heart of Casco Viejo featuring three architectural wings, a lush courtyard, and rooftop pool.',
      es: 'Un santuario histórico restaurado en el corazón del Casco Viejo con patios coloniales y piscina en la azotea.',
    },
  },
  {
    id: 'sofitel-legend-casco-viejo',
    name: 'Sofitel Legend Casco Viejo',
    area: 'casco-viejo',
    neighborhood: { en: 'Casco Viejo Waterfront', es: 'Frente al Mar · Casco Viejo' },
    tag: { en: 'Oceanfront Luxury', es: 'Lujo Frente al Mar' },
    distance: { en: '5 min walk to events', es: 'A 5 min a pie de los eventos' },
    address: 'Calle Primera Oeste, San Felipe, Casco Viejo, Panama City',
    phone: '+507 302-4300',
    email: 'info.legendpanama@sofitel.com',
    reservationsUrl: 'https://all.accor.com/hotel/C1X4/index.en.shtml',
    website: 'https://all.accor.com/hotel/C1X4/index.en.shtml',
    mapsQuery: 'Sofitel Legend Casco Viejo Panama City',
    mapsUrl: makeMapsUrl('Sofitel Legend Casco Viejo Panama City'),
    rate: {
      en: 'Room block details to be shared closer to 2028',
      es: 'Detalles de habitaciones más cerca de 2028',
    },
    code: 'PW2028',
    description: {
      en: 'Perched directly on the water with panoramic Pacific views, refined historic elegance, and an expansive oceanfront pool.',
      es: 'Ubicado directamente sobre el mar con vistas panorámicas al Pacífico, elegancia histórica y piscina frente al océano.',
    },
  },
  {
    id: 'american-trade-hotel',
    name: 'American Trade Hotel',
    area: 'casco-viejo',
    neighborhood: { en: 'Plaza Herrera · Casco Viejo', es: 'Plaza Herrera · Casco Viejo' },
    tag: { en: 'Boutique Classic', es: 'Boutique Clásico' },
    distance: { en: '4 min walk to events', es: 'A 4 min a pie de los eventos' },
    address: 'Plaza Herrera, Casco Viejo, Panama City',
    phone: '+507 211-2000',
    email: 'info@americantradehotel.com',
    reservationsUrl: 'https://www.americantradehotel.com',
    website: 'https://www.americantradehotel.com',
    mapsQuery: 'American Trade Hotel Plaza Herrera Casco Viejo Panama City',
    mapsUrl: makeMapsUrl('American Trade Hotel Plaza Herrera Casco Viejo Panama City'),
    rate: {
      en: 'Boutique group info to be shared closer to 2028',
      es: 'Tarifa grupal más cerca de 2028',
    },
    code: 'AR2028',
    description: {
      en: 'Iconic restored landmark overlooking Plaza Herrera with curated design, a celebrated jazz club, and vibrant café culture.',
      es: 'Edificio icónico restaurado frente a Plaza Herrera con diseño curado, club de jazz y café de especialidad.',
    },
  },

  // ── Top 10 Panama City Hotels Outside Casco Viejo ──────────────────────
  {
    id: 'jw-marriott-panama',
    name: 'JW Marriott Panama',
    area: 'panama-city',
    neighborhood: { en: 'Punta Pacífica', es: 'Punta Pacífica' },
    tag: { en: 'Iconic Waterfront Tower', es: 'Torre Icónica Frente al Mar' },
    distance: { en: '~15 min Uber to Casco Viejo', es: '~15 min en Uber al Casco Viejo' },
    address: 'Calle Punta Colón, Punta Pacífica, Panama City',
    phone: '+507 215-8800',
    email: 'jwpty.reservations@marriott.com',
    reservationsUrl: 'https://www.marriott.com/en-us/hotels/ptymj-jw-marriott-panama/',
    website: 'https://www.marriott.com/en-us/hotels/ptymj-jw-marriott-panama/',
    mapsQuery: 'JW Marriott Panama Punta Pacifica Panama City',
    mapsUrl: makeMapsUrl('JW Marriott Panama Punta Pacifica Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Sail-shaped bayfront landmark featuring spacious ocean-view suites, an infinity pool deck, fine dining, and quick access to Multiplaza Mall.',
      es: 'Icónica torre en forma de vela frente a la bahía con suites con vista al mar, piscina infinita y cercanía a Multiplaza Mall.',
    },
  },
  {
    id: 'waldorf-astoria-panama',
    name: 'Waldorf Astoria Panama',
    area: 'panama-city',
    neighborhood: { en: 'Marbella', es: 'Marbella' },
    tag: { en: 'Refined Luxury', es: 'Lujo Refinado' },
    distance: { en: '~12 min Uber to Casco Viejo', es: '~12 min en Uber al Casco Viejo' },
    address: 'Calle 47 Este & Calle Uruguay, Marbella, Panama City',
    phone: '+507 294-8000',
    email: 'PTYTP_RES@waldorfastoria.com',
    reservationsUrl: 'https://www.hilton.com/en/hotels/ptytpwa-waldorf-astoria-panama/',
    website: 'https://www.hilton.com/en/hotels/ptytpwa-waldorf-astoria-panama/',
    mapsQuery: 'Waldorf Astoria Panama Marbella Panama City',
    mapsUrl: makeMapsUrl('Waldorf Astoria Panama Marbella Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Intimate luxury tower near Avenida Balboa offering timeless service, a tranquil spa, rooftop pool, and lively dining on Calle Uruguay.',
      es: 'Elegante hotel cerca de la Avenida Balboa con servicio clásico, spa tranquilo, piscina y cercanía a los restaurantes de Calle Uruguay.',
    },
  },
  {
    id: 'bristol-panama',
    name: 'Bristol Panama, a Registry Collection Hotel',
    area: 'panama-city',
    neighborhood: { en: 'Obarrio', es: 'Obarrio' },
    tag: { en: 'Panamanian Grand Dame', es: 'Clásico de Lujo' },
    distance: { en: '~12 min Uber to Casco Viejo', es: '~12 min en Uber al Casco Viejo' },
    address: 'Calle Aquilino de la Guardia, Obarrio, Panama City',
    phone: '+507 294-7878',
    email: 'reservation@bristolpanama.com',
    reservationsUrl: 'https://www.bristolpanama.com',
    website: 'https://www.bristolpanama.com',
    mapsQuery: 'Bristol Panama Obarrio Panama City',
    mapsUrl: makeMapsUrl('Bristol Panama Obarrio Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Beloved five-star city classic praised for Panamanian hospitality, curated art, an acclaimed spa, and quiet elegance in the financial district.',
      es: 'Reconocido hotel cinco estrellas famoso por su cálida hospitalidad panameña, arte curado y elegante spa en el área bancaria.',
    },
  },
  {
    id: 'the-santa-maria',
    name: 'The Santa Maria, a Luxury Collection Hotel & Golf Resort',
    area: 'panama-city',
    neighborhood: { en: 'Santa María · Costa del Este', es: 'Santa María · Costa del Este' },
    tag: { en: 'Golf & Resort Escape', es: 'Resort y Golf' },
    distance: { en: '~20 min Uber · 12 min to PTY', es: '~20 min en Uber · 12 min a PTY' },
    address: 'Calle 125 Este, Urbanización Llano Bonito, Panama City',
    phone: '+507 304-5555',
    email: 'reservations@thesantamariahotel.com',
    reservationsUrl:
      'https://www.marriott.com/en-us/hotels/ptylc-the-santa-maria-a-luxury-collection-hotel-and-golf-resort-panama-city/',
    website:
      'https://www.marriott.com/en-us/hotels/ptylc-the-santa-maria-a-luxury-collection-hotel-and-golf-resort-panama-city/',
    mapsQuery: 'The Santa Maria Luxury Collection Hotel Golf Resort Panama City',
    mapsUrl: makeMapsUrl('The Santa Maria Luxury Collection Hotel Golf Resort Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Lush urban resort wrapped around a Nicklaus Design championship golf course with serene lagoon pools, spa, and effortless airport access.',
      es: 'Exuberante resort urbano junto a un campo de golf Nicklaus Design con amplias piscinas, spa y acceso rápido al aeropuerto PTY.',
    },
  },
  {
    id: 'intercontinental-miramar',
    name: 'InterContinental Miramar Panama',
    area: 'panama-city',
    neighborhood: { en: 'Avenida Balboa', es: 'Avenida Balboa' },
    tag: { en: 'Bayfront Views', es: 'Vistas a la Bahía' },
    distance: { en: '~8 min Uber along Cinta Costera', es: '~8 min en Uber por Cinta Costera' },
    address: 'Miramar Plaza, Avenida Balboa, Panama City',
    phone: '+507 206-8888',
    email: 'miramarpty@miramarpanama.com',
    reservationsUrl:
      'https://www.ihg.com/intercontinental/hotels/us/en/panama-city/ptyha/hoteldetail',
    website:
      'https://www.ihg.com/intercontinental/hotels/us/en/panama-city/ptyha/hoteldetail',
    mapsQuery: 'InterContinental Miramar Panama Avenida Balboa',
    mapsUrl: makeMapsUrl('InterContinental Miramar Panama Avenida Balboa'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Directly facing the Panama Bay and Cinta Costera promenade, offering sweeping ocean views right between downtown and Casco Viejo.',
      es: 'Frente a la Bahía de Panamá y la Cinta Costera, con espectaculares vistas al mar a solo minutos del Casco Viejo.',
    },
  },
  {
    id: 'hilton-panama',
    name: 'Hilton Panama',
    area: 'panama-city',
    neighborhood: { en: 'Avenida Balboa · Marbella', es: 'Avenida Balboa · Marbella' },
    tag: { en: 'Waterfront Favorite', es: 'Favorito Frente al Mar' },
    distance: { en: '~10 min Uber to Casco Viejo', es: '~10 min en Uber al Casco Viejo' },
    address: 'Avenida Balboa & Aquilino de la Guardia, Panama City',
    phone: '+507 280-8000',
    email: 'ptyhf-res@hilton.com',
    reservationsUrl: 'https://www.hilton.com/en/hotels/ptyhfhh-hilton-panama/',
    website: 'https://www.hilton.com/en/hotels/ptyhfhh-hilton-panama/',
    mapsQuery: 'Hilton Panama Avenida Balboa Panama City',
    mapsUrl: makeMapsUrl('Hilton Panama Avenida Balboa Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Modern high-rise on Avenida Balboa featuring an elevated pool terrace overlooking the Pacific, spa, casino, and generous rooms for families.',
      es: 'Moderno hotel sobre la Avenida Balboa con terraza de piscina elevada frente al Pacífico, spa y amplias habitaciones familiares.',
    },
  },
  {
    id: 'w-panama',
    name: 'W Panama',
    area: 'panama-city',
    neighborhood: { en: 'Obarrio · Calle 50', es: 'Obarrio · Calle 50' },
    tag: { en: 'Stylish & Vibrant', es: 'Moderno y Vibrante' },
    distance: { en: '~12 min Uber to Casco Viejo', es: '~12 min en Uber al Casco Viejo' },
    address: 'Calle 50 & Aquilino de la Guardia, Obarrio, Panama City',
    phone: '+507 309-7500',
    email: 'reservations.wpanama@whotels.com',
    reservationsUrl: 'https://www.marriott.com/en-us/hotels/ptywh-w-panama/',
    website: 'https://www.marriott.com/en-us/hotels/ptywh-w-panama/',
    mapsQuery: 'W Panama Calle 50 Obarrio Panama City',
    mapsUrl: makeMapsUrl('W Panama Calle 50 Obarrio Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Design-forward escape inspired by Panama Canal containers and local art, complete with a lively Wet Deck pool bar and bold cocktails.',
      es: 'Hotel de diseño vibrante inspirado en el Canal de Panamá y el arte local, con piscina panorámica Wet Deck y coctelería creativa.',
    },
  },
  {
    id: 'riu-plaza-panama',
    name: 'Riu Plaza Panama',
    area: 'panama-city',
    neighborhood: { en: 'Marbella · Calle 50', es: 'Marbella · Calle 50' },
    tag: { en: 'Great Value & Pool', es: 'Excelente Valor y Piscina' },
    distance: { en: '~12 min Uber to Casco Viejo', es: '~12 min en Uber al Casco Viejo' },
    address: 'Calle 50 con Calle 53 Este, Urbanización Marbella, Panama City',
    phone: '+507 378-9000',
    email: 'reservations.panama@riu.com',
    reservationsUrl:
      'https://www.riu.com/en/hotel/panama/panama-city/hotel-riu-plaza-panama/',
    website:
      'https://www.riu.com/en/hotel/panama/panama-city/hotel-riu-plaza-panama/',
    mapsQuery: 'Hotel Riu Plaza Panama Calle 50 Panama City',
    mapsUrl: makeMapsUrl('Hotel Riu Plaza Panama Calle 50 Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Spacious contemporary tower with a large resort-style pool, multiple restaurants, and comfortable rates in the heart of Panama’s banking district.',
      es: 'Amplia torre contemporánea con gran piscina tipo resort, varios restaurantes y tarifas muy cómodas en el centro de la ciudad.',
    },
  },
  {
    id: 'sortis-hotel-panama',
    name: 'Sortis Hotel, Spa & Casino, Autograph Collection',
    area: 'panama-city',
    neighborhood: { en: 'Obarrio', es: 'Obarrio' },
    tag: { en: 'Spa & Pool Scene', es: 'Spa y Piscina' },
    distance: { en: '~15 min Uber to Casco Viejo', es: '~15 min en Uber al Casco Viejo' },
    address: 'Calle 56 y 57, Obarrio, Panama City',
    phone: '+507 398-8888',
    email: 'reservaciones@sortishotel.com',
    reservationsUrl:
      'https://www.marriott.com/en-us/hotels/ptyak-sortis-hotel-spa-and-casino-autograph-collection/',
    website:
      'https://www.marriott.com/en-us/hotels/ptyak-sortis-hotel-spa-and-casino-autograph-collection/',
    mapsQuery: 'Sortis Hotel Spa Casino Autograph Collection Obarrio Panama City',
    mapsUrl: makeMapsUrl('Sortis Hotel Spa Casino Autograph Collection Obarrio Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Energetic upscale property known for its sprawling outdoor pool terrace, full-service spa, casino, and walkable neighborhood cafés.',
      es: 'Vibrante hotel de categoría superior famoso por su enorme terraza de piscina, spa completo, casino y cafés cercanos.',
    },
  },
  {
    id: 'le-meridien-panama',
    name: 'Le Méridien Panama',
    area: 'panama-city',
    neighborhood: { en: 'Avenida Balboa · Calle Uruguay', es: 'Avenida Balboa · Calle Uruguay' },
    tag: { en: 'Chic & Coastal', es: 'Elegante y Costero' },
    distance: { en: '~10 min Uber to Casco Viejo', es: '~10 min en Uber al Casco Viejo' },
    address: 'Calle Uruguay & Avenida Balboa, Panama City',
    phone: '+507 297-3200',
    email: 'reservas@lemeridienpanama.com',
    reservationsUrl: 'https://www.marriott.com/en-us/hotels/ptymd-le-meridien-panama/',
    website: 'https://www.marriott.com/en-us/hotels/ptymd-le-meridien-panama/',
    mapsQuery: 'Le Meridien Panama Avenida Balboa Panama City',
    mapsUrl: makeMapsUrl('Le Meridien Panama Avenida Balboa Panama City'),
    rate: { en: 'Direct reservations available', es: 'Reservaciones directas disponibles' },
    description: {
      en: 'Relaxed boutique-sized Marriott right across from Panama Bay and the Cinta Costera walking path with inviting bay-view rooms and rooftop pool.',
      es: 'Acogedor hotel frente a la Bahía de Panamá y la Cinta Costera con habitaciones con vista al mar y piscina en la terraza.',
    },
  },
];
