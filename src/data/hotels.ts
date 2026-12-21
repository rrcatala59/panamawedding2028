export interface HotelOption {
  name: string;
  neighborhood: { en: string; es: string };
  tag: { en: string; es: string };
  distance: { en: string; es: string };
  rate: { en: string; es: string };
  code: string;
  description: { en: string; es: string };
  website: string;
}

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
    website: 'https://hotel-lacompania.com/en/',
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
    website: 'https://all.accor.com/hotel/C1X4/index.en.shtml',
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
    website: 'https://atphotel.com',
  },
];
