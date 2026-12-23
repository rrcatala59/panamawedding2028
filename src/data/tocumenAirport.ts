import { LocalizedText } from './wedding';

export interface AirportStat {
  value: string;
  label: LocalizedText;
  detail: LocalizedText;
}

export interface AirportPhoto {
  id: string;
  url: string;
  label: LocalizedText;
  caption: LocalizedText;
  photographer: string;
  pexelsUrl: string;
}

export interface AirportMapView {
  id: 'casco-viejo' | 'city-center' | 'satellite';
  tabLabel: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  embedUrl: string;
  directionsUrl: string;
}

export interface AirportHistoryMilestone {
  year: string;
  title: LocalizedText;
  detail: LocalizedText;
}

export interface AirportHighlightCard {
  id: 'terminals' | 'duty-free' | 'transport' | 'hub';
  title: LocalizedText;
  badge: LocalizedText;
  detail: LocalizedText;
}

export const TOCUMEN_STATS: AirportStat[] = [
  {
    value: '~21M',
    label: { en: 'Annual Passengers', es: 'Pasajeros al Año' },
    detail: {
      en: '20.98M in 2025 (+9% vs. 19.25M in 2024) — Central America’s busiest hub',
      es: '20.98M en 2025 (+9% vs. 19.25M en 2024) — el hub más grande de Centroamérica',
    },
  },
  {
    value: '410–490',
    label: { en: 'Daily Flights In & Out', es: 'Vuelos Diarios' },
    detail: {
      en: '166,448 air operations in 2025 (~456 takeoffs & landings per day)',
      es: '166,448 operaciones aéreas en 2025 (~456 despegues y aterrizajes diarios)',
    },
  },
  {
    value: '85–90+',
    label: { en: 'Direct International Cities', es: 'Destinos Directos' },
    detail: {
      en: 'Across the Americas, Caribbean & Europe · Copa Airlines’ global hub',
      es: 'En América, el Caribe y Europa · hub global de Copa Airlines',
    },
  },
  {
    value: '25–35 min',
    label: { en: 'To Casco Viejo & City Center', es: 'Al Casco Viejo y Centro' },
    detail: {
      en: '~24–28 km via the oceanfront Corredor Sur tollway',
      es: '~24–28 km por el Corredor Sur frente a la Bahía de Panamá',
    },
  },
];

export const TOCUMEN_PHOTOS: AirportPhoto[] = [
  {
    id: 'overhead',
    url: 'https://images.pexels.com/photos/30220728/pexels-photo-30220728.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    label: { en: 'Overhead View', es: 'Vista Aérea' },
    caption: {
      en: 'Overhead aerial view of runways, taxiways, and apron operations at a tropical international hub',
      es: 'Vista aérea de pistas, plataforma y operaciones de un aeropuerto internacional tropical',
    },
    photographer: 'Keegan Checks',
    pexelsUrl:
      'https://www.pexels.com/photo/aerial-view-of-abeid-amani-karume-international-airport-30220728/',
  },
  {
    id: 'terminal-exterior',
    url: 'https://images.pexels.com/photos/27947416/pexels-photo-27947416.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    label: { en: 'Modern Terminal', es: 'Terminal Moderna' },
    caption: {
      en: 'Sweeping curved-roof terminal architecture echoing Foster + Partners’ Terminal 2 design',
      es: 'Arquitectura moderna de techo curvo al estilo de la Terminal 2 diseñada por Foster + Partners',
    },
    photographer: 'Yan Zhang',
    pexelsUrl:
      'https://www.pexels.com/photo/a-large-building-with-a-large-roof-and-a-large-curved-roof-27947416/',
  },
  {
    id: 'terminal-interior',
    url: 'https://images.pexels.com/photos/36606432/pexels-photo-36606432.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    label: { en: 'Terminal Interior', es: 'Interior de Terminal' },
    caption: {
      en: 'Sunlit wide-span concourse engineered for fast, intuitive international connections',
      es: 'Amplio vestíbulo iluminado con luz natural diseñado para conexiones rápidas y cómodas',
    },
    photographer: 'mingche lee',
    pexelsUrl:
      'https://www.pexels.com/photo/modern-airport-interior-with-geometric-architecture-36606432/',
  },
  {
    id: 'check-in',
    url: 'https://images.pexels.com/photos/4064147/pexels-photo-4064147.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    label: { en: 'Check-In Counters', es: 'Mostradores Check-In' },
    caption: {
      en: 'Streamlined international check-in counters, self-service kiosks, and baggage drop lanes',
      es: 'Modernos mostradores de facturación internacional, kioscos y entrega de equipaje',
    },
    photographer: 'Brian James',
    pexelsUrl: 'https://www.pexels.com/photo/gates-at-the-airport-4064147/',
  },
  {
    id: 'duty-free',
    url: 'https://images.pexels.com/photos/7427427/pexels-photo-7427427.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    label: { en: 'Duty-Free Area', es: 'Zona Duty-Free' },
    caption: {
      en: 'Expansive duty-free shopping concourse with fragrances, Panamanian rum, Geisha coffee & boutiques',
      es: 'Amplia zona comercial duty-free con perfumería, ron panameño, café Geisha y boutiques',
    },
    photographer: 'Atlantic Ambience',
    pexelsUrl:
      'https://www.pexels.com/photo/a-flight-information-display-system-at-the-istanbul-airport-7427427/',
  },
  {
    id: 'boarding-gates',
    url: 'https://images.pexels.com/photos/4401167/pexels-photo-4401167.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    label: { en: 'Boarding Gates', es: 'Puertas de Embarque' },
    caption: {
      en: 'Bright glass-walled boarding gates overlooking commercial jets ready for departure',
      es: 'Puertas de embarque con ventanales panorámicos frente a las aeronaves',
    },
    photographer: 'Tiago Alvar',
    pexelsUrl: 'https://www.pexels.com/photo/terminal-at-airport-4401167/',
  },
];

export const TOCUMEN_MAP_VIEWS: AirportMapView[] = [
  {
    id: 'casco-viejo',
    tabLabel: { en: 'PTY → Casco Viejo', es: 'PTY → Casco Viejo' },
    title: {
      en: 'Tocumen Airport → Casco Viejo (Wedding HQ)',
      es: 'Aeropuerto de Tocumen → Casco Viejo (Sede)',
    },
    summary: {
      en: '~28 km · 25–35 min drive via the oceanfront Corredor Sur tollway',
      es: '~28 km · 25–35 min en auto por el Corredor Sur frente al mar',
    },
    embedUrl:
      'https://maps.google.com/maps?saddr=Tocumen+International+Airport,+Panama&daddr=Casco+Viejo,+Panama+City,+Panama&output=embed',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&origin=Tocumen+International+Airport,+Panama&destination=Casco+Viejo,+Panama+City,+Panama&travelmode=driving',
  },
  {
    id: 'city-center',
    tabLabel: { en: 'PTY → City Center', es: 'PTY → Centro' },
    title: {
      en: 'Tocumen Airport → City Center (Balboa / Punta Pacífica)',
      es: 'Aeropuerto de Tocumen → Centro (Balboa / Punta Pacífica)',
    },
    summary: {
      en: '~24 km · 20–25 min drive to downtown skyline hotels & shopping',
      es: '~24 km · 20–25 min hacia los hoteles de Avenida Balboa y Punta Pacífica',
    },
    embedUrl:
      'https://maps.google.com/maps?saddr=Tocumen+International+Airport,+Panama&daddr=Avenida+Balboa,+Panama+City,+Panama&output=embed',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&origin=Tocumen+International+Airport,+Panama&destination=Avenida+Balboa,+Panama+City,+Panama&travelmode=driving',
  },
  {
    id: 'satellite',
    tabLabel: { en: 'Satellite Overhead', es: 'Vista Satelital PTY' },
    title: {
      en: 'Tocumen Airport Overhead Satellite View',
      es: 'Vista Satelital de Tocumen (PTY)',
    },
    summary: {
      en: 'Explore the twin runways, Terminal 1, Foster + Partners’ Terminal 2 & Metro Line 2 station',
      es: 'Explora las dos pistas, Terminal 1, Terminal 2 (Foster + Partners) y estación del Metro',
    },
    embedUrl:
      'https://maps.google.com/maps?q=Tocumen+International+Airport,+Panama&t=k&z=14&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Tocumen+International+Airport+Panama',
  },
];

export const TOCUMEN_HISTORY: AirportHistoryMilestone[] = [
  {
    year: '1947',
    title: { en: 'A Gateway Is Born', es: 'Nace la Puerta Aérea' },
    detail: {
      en: 'Officially inaugurated on June 1, 1947, Tocumen replaced older airstrips to give Panama City a dedicated international airport connecting the Americas.',
      es: 'Inaugurado el 1 de junio de 1947, Tocumen reemplazó pistas antiguas para ofrecer a Ciudad de Panamá un aeropuerto internacional moderno.',
    },
  },
  {
    year: '1978–1989',
    title: {
      en: 'Terminal 1 & Regional Expansion',
      es: 'Terminal 1 y Expansión Regional',
    },
    detail: {
      en: 'A major new passenger terminal opened to serve booming Pan-American travel; the historic name Tocumen International Airport was officially restored in late 1989.',
      es: 'Se inauguró la gran terminal principal para el auge de vuelos regionales y en 1989 se restauró oficialmente el nombre Aeropuerto Internacional de Tocumen.',
    },
  },
  {
    year: '2022',
    title: {
      en: 'Norman Foster’s Terminal 2',
      es: 'Terminal 2 de Norman Foster',
    },
    detail: {
      en: 'Opened in June 2022 and designed by Foster + Partners with an iconic bronze aerodynamic roof, 20 new gates, short walks, and natural daylighting — lifting capacity past 25M+ passengers/year.',
      es: 'Inaugurada en junio de 2022 con diseño de Foster + Partners: icónico techo de bronce, 20 nuevas puertas, luz natural y capacidad superior a 25M pasajeros anuales.',
    },
  },
  {
    year: '2023–2025',
    title: {
      en: 'Metro Rail Link & Record Traffic',
      es: 'Conexión al Metro y Récord de Tráfico',
    },
    detail: {
      en: 'Connected directly to Panama Metro Line 2 at Terminal 2 (March 2023) and reached nearly 21 million annual passengers in 2025 as the true “Hub of the Americas.”',
      es: 'Conectado a la Línea 2 del Metro (marzo 2023), alcanzó casi 21 millones de pasajeros en 2025 consolidando el “Hub de las Américas”.',
    },
  },
];

export const TOCUMEN_HIGHLIGHTS: AirportHighlightCard[] = [
  {
    id: 'terminals',
    badge: { en: 'Terminals 1 & 2', es: 'Terminales 1 y 2' },
    title: { en: 'Seamless Two-Terminal Layout', es: 'Dos Terminales Conectadas' },
    detail: {
      en: 'Terminal 1 and Foster + Partners’ Terminal 2 are linked airside by a modern walkway. Copa Airlines operates out of both, with spacious new immigration and customs halls in Terminal 2.',
      es: 'La Terminal 1 y la Terminal 2 están conectadas por un pasillo interno. Copa Airlines opera en ambas, con amplios salones de migración y aduana en la T2.',
    },
  },
  {
    id: 'duty-free',
    badge: { en: 'Shopping & Lounges', es: 'Compras y Lounges' },
    title: {
      en: 'Duty-Free & Souvenirs',
      es: 'Duty-Free y Recuerdos',
    },
    detail: {
      en: 'One of Latin America’s largest airport duty-free zones — ideal for picking up Boquete Geisha coffee, aged Ron Abuelo, artisan chocolates, luxury fragrances, and sunglasses on arrival or departure.',
      es: 'Una de las zonas duty-free más grandes de Latinoamérica: perfecta para llevar café Geisha de Boquete, Ron Abuelo, chocolates, perfumes y boutiques.',
    },
  },
  {
    id: 'transport',
    badge: { en: 'Ground Access', es: 'Transporte Terrestre' },
    title: {
      en: 'Easy Ride to Downtown & Casco Viejo',
      es: 'Acceso Rápido a la Ciudad',
    },
    detail: {
      en: 'The scenic Corredor Sur tollway follows Panama Bay straight to downtown (20–25 min) and Casco Viejo (25–35 min). Uber and official airport taxis run ~$25–$35; Metro Line 2 departs outside Terminal 2 for under $1.',
      es: 'El Corredor Sur bordea la Bahía de Panamá hasta el centro (20–25 min) y Casco Viejo (25–35 min). Uber y taxis cuestan ~$25–$35; el Metro Línea 2 sale de la T2 por menos de $1.',
    },
  },
  {
    id: 'hub',
    badge: { en: 'Fun Fact', es: 'Dato Curioso' },
    title: {
      en: 'Why It’s the “Hub of the Americas”',
      es: 'Por Qué Es el “Hub de las Américas”',
    },
    detail: {
      en: 'Roughly 72–75% of Tocumen’s ~21M travelers are connecting between North and South America. Busiest routes include Bogotá, Miami, San José, Medellín, and Punta Cana — plus nonstop Copa flights from Boston & NYC.',
      es: 'Entre el 72% y 75% de sus ~21M viajeros hacen conexión entre Norte y Sudamérica. Las rutas más transitadas incluyen Bogotá, Miami, San José, Medellín y Punta Cana.',
    },
  },
];

export const TOCUMEN_TOP_ROUTES = [
  'Bogotá (BOG)',
  'Miami (MIA)',
  'San José (SJO)',
  'Medellín (MDE)',
  'Punta Cana (PUJ)',
  'Boston (BOS)',
  'New York (JFK / EWR)',
];
