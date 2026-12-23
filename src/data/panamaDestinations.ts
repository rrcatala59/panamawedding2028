import { LocalizedText } from './wedding';

export interface DestinationHighlight {
  name: LocalizedText;
  detail: LocalizedText;
  mapsUrl?: string;
}

export interface DestinationEvent {
  name: LocalizedText;
  timing: LocalizedText;
  description: LocalizedText;
}

export interface DestinationMediaItem {
  type: 'image' | 'video';
  url: string;
  posterUrl?: string;
  caption: LocalizedText;
  photographer: string;
  pexelsUrl: string;
  durationSeconds?: number;
}

export interface PanamaDestination {
  slug: string;
  title: LocalizedText;
  category: LocalizedText;
  region: LocalizedText;
  distanceFromCity: LocalizedText;
  idealStay: LocalizedText;
  mapsUrl: string;
  summary: LocalizedText;
  highlights: LocalizedText[];
  tip: LocalizedText;
  history: LocalizedText[];
  industry: LocalizedText;
  entertainment: DestinationHighlight[];
  localEvents: DestinationEvent[];
  gettingThere: LocalizedText;
  media: DestinationMediaItem[];
}

export const PANAMA_DESTINATIONS: PanamaDestination[] = [
  {
    slug: 'casco-viejo',
    title: { en: 'Casco Viejo', es: 'Casco Viejo' },
    category: { en: 'UNESCO World Heritage', es: 'Patrimonio UNESCO' },
    region: { en: 'Panama City · Pacific Waterfront', es: 'Ciudad de Panamá · Frente al Pacífico' },
    distanceFromCity: { en: 'Wedding Headquarters (0 min)', es: 'Sede de la Boda (0 min)' },
    idealStay: { en: '2–4 nights (walkable)', es: '2–4 noches (a pie)' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Casco+Viejo+Panama+City+Panama',
    summary: {
      en: 'Panama City’s 17th-century walled historic quarter blends restored Spanish colonial plazas, French neoclassical balconies, boutique hotels, artisan Panama hat shops, and some of Central America’s best rooftop lounges and dining.',
      es: 'El casco histórico amurallado del siglo XVII combina plazas coloniales españolas restauradas, balcones neoclásicos franceses, hoteles boutique, sombrererías artesanales y las mejores terrazas y restaurantes de la región.',
    },
    highlights: [
      { en: 'Colonial Plazas', es: 'Plazas Coloniales' },
      { en: 'Rooftop Dining', es: 'Terrazas y Gastronomía' },
      { en: 'Artisan Boutiques', es: 'Boutiques Artesanales' },
    ],
    tip: {
      en: 'Best explored on foot at golden hour before dinner; walk Paseo Esteban Huertas for skyline views.',
      es: 'Ideal para recorrer a pie al atardecer; camina por el Paseo Esteban Huertas para ver el skyline.',
    },
    history: [
      {
        en: 'Founded in 1673 after pirate Henry Morgan sacked the original settlement of Panamá Viejo, Casco Viejo (San Felipe) was built on a rocky peninsula surrounded by defensive stone walls designed to protect Spanish treasure moving between Peru and Europe.',
        es: 'Fundado en 1673 tras el saqueo de Panamá Viejo por el pirata Henry Morgan, el Casco Viejo (San Felipe) se levantó sobre una península amurallada para proteger el comercio español entre Perú y Europa.',
      },
      {
        en: 'In the late 19th century, French canal engineers left behind ornate mansard roofs and ironwork balconies, followed by early-20th-century republic plazas. Designated a UNESCO World Heritage Site in 1997, it is now Panama’s cultural heart.',
        es: 'A finales del siglo XIX, los ingenieros franceses del canal dejaron techos abuhardillados y balcones de hierro forjado. Declarado Patrimonio de la Humanidad por la UNESCO en 1997, hoy es el corazón cultural de Panamá.',
      },
    ],
    industry: {
      en: 'Boutique hospitality, fine dining, cultural tourism, artisan crafts, real estate restoration, and national government (the Presidential Palace, Palacio de las Garzas, sits on its waterfront).',
      es: 'Hotelería boutique, alta gastronomía, turismo cultural, artesanías, restauración arquitectónica y sede del gobierno nacional (Palacio de las Garzas).',
    },
    entertainment: [
      {
        name: { en: 'Plaza Mayor & Metropolitan Cathedral', es: 'Plaza Mayor y Catedral Metropolitana' },
        detail: {
          en: 'Visit the twin-towered cathedral, the Panama Canal Museum (Museo del Canal), and shaded cafés ringing the square.',
          es: 'Visita la catedral de torres gemelas, el Museo del Canal Interoceánico y los cafés alrededor de la plaza.',
        },
      },
      {
        name: { en: 'Rooftop Cocktails & Live Jazz', es: 'Cócteles en Azoteas y Jazz en Vivo' },
        detail: {
          en: 'Catch live jazz at Danilo’s Jazz Club inside the American Trade Hotel or watch sunset over the skyline from Tantalo, Lazotea, or CasaCasco.',
          es: 'Disfruta jazz en vivo en Danilo’s Jazz Club o el atardecer desde las terrazas Tantalo, Lazotea o CasaCasco.',
        },
      },
      {
        name: { en: 'Paseo Esteban Huertas & Artisan Market', es: 'Paseo Esteban Huertas y Artesanías' },
        detail: {
          en: 'Stroll beneath bougainvillea-draped arches where Guna artisans sell hand-stitched molas overlooking the Pacific entrance to the Canal.',
          es: 'Camina bajo arcos cubiertos de buganvillas donde artesanas gunas venden molas hechas a mano frente al mar.',
        },
      },
      {
        name: { en: 'Specialty Coffee & Tasting Menus', es: 'Café de Especialidad y Alta Cocina' },
        detail: {
          en: 'Sample world-renowned Boquete Geisha pour-overs at Café Unido or book a Panamanian tasting menu at Fonda Lo Que Hay or Maito nearby.',
          es: 'Prueba café Geisha de Boquete en Café Unido o reserva una cena panameña contemporánea en Fonda Lo Que Hay.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Panama Jazz Festival', es: 'Festival de Jazz de Panamá' },
        timing: { en: 'Mid-January (Annual)', es: 'Mediados de enero (Anual)' },
        description: {
          en: 'Founded by Grammy-winning pianist Danilo Pérez, bringing international jazz legends, workshops, and a huge free outdoor concert to Panama City.',
          es: 'Fundado por el pianista ganador del Grammy Danilo Pérez, con conciertos internacionales y un gran cierre gratuito al aire libre.',
        },
      },
      {
        name: { en: 'Carnival in Panama City (Cinta Costera)', es: 'Carnaval en la Cinta Costera' },
        timing: { en: 'February / Early March (4 days before Ash Wednesday)', es: 'Febrero / principios de marzo' },
        description: {
          en: 'Just steps from Casco Viejo, enjoy daytime culecos (water-truck street parties), ornate floats, murgas, and nighttime concerts.',
          es: 'A pocos pasos del Casco Viejo, con culecos diurnos, carros alegóricos, murgas y conciertos nocturnos.',
        },
      },
      {
        name: { en: 'Microtheater & Gallery Nights', es: 'Microteatro y Noches de Galerías' },
        timing: { en: 'Year-round (Thu–Sun evenings)', es: 'Todo el año (jue–dom por la noche)' },
        description: {
          en: 'Intimate 15-minute plays, live street musicians in Plaza Bolívar, and rotating contemporary art exhibitions.',
          es: 'Obras íntimas de 15 minutos, músicos en vivo en Plaza Bolívar y exposiciones de arte contemporáneo.',
        },
      },
    ],
    gettingThere: {
      en: 'About 25–35 minutes by taxi or Uber from Tocumen International Airport (PTY) via the Corredor Sur. Once inside Casco Viejo, everything is easily walkable.',
      es: 'Unos 25–35 minutos en taxi o Uber desde el Aeropuerto de Tocumen (PTY) por el Corredor Sur. Dentro del Casco Viejo todo se recorre a pie.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/2221136/pexels-photo-2221136.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Colonial architecture & warm facades in Casco Viejo, Panama City',
          es: 'Arquitectura colonial y fachadas cálidas en el Casco Viejo, Ciudad de Panamá',
        },
        photographer: 'Luis Quintero',
        pexelsUrl: 'https://www.pexels.com/photo/white-concrete-building-2221136/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/7426900/pexels-photo-7426900.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Panama City skyline viewed across the bay from historic Casco Viejo',
          es: 'Vista de los rascacielos de Ciudad de Panamá desde el histórico Casco Viejo',
        },
        photographer: 'Eliécer Gómez',
        pexelsUrl: 'https://www.pexels.com/photo/cityscape-of-casco-viejo-in-panama-7426900/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/18183895/pexels-photo-18183895.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Restored French-colonial balconies in Plaza Independencia, Casco Viejo',
          es: 'Balcones coloniales restaurados en Plaza Independencia, Casco Viejo',
        },
        photographer: 'Alejandra Montenegro',
        pexelsUrl: 'https://www.pexels.com/photo/central-hotel-in-panama-city-18183895/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/33803474/pexels-photo-33803474.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Glowing twilight aerial over Casco Viejo’s historic peninsula',
          es: 'Vista aérea iluminada al anochecer sobre la península del Casco Viejo',
        },
        photographer: 'K',
        pexelsUrl: 'https://www.pexels.com/photo/stunning-night-aerial-of-panama-city-s-casco-viejo-33803474/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/3845561/3845561-hd_1280_720_30fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/3845561/panama-panama-city-panama-flag-3845561.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'High-angle HD video of Panama City and the Panamanian flag',
          es: 'Video HD desde lo alto de Ciudad de Panamá y la bandera panameña',
        },
        photographer: 'Enrique',
        pexelsUrl: 'https://www.pexels.com/video/footage-of-panama-flag-and-the-city-in-high-angle-3845561/',
        durationSeconds: 37,
      },
    ],
  },
  {
    slug: 'panama-canal',
    title: { en: 'The Panama Canal', es: 'El Canal de Panamá' },
    category: { en: 'Engineering Marvel', es: 'Maravilla de la Ingeniería' },
    region: { en: 'Panama City · Miraflores & Canal Zone', es: 'Ciudad de Panamá · Miraflores y Zona del Canal' },
    distanceFromCity: { en: '~20 min drive from Casco Viejo', es: '~20 min en auto desde Casco Viejo' },
    idealStay: { en: 'Half-day visit', es: 'Visita de medio día' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Miraflores+Visitor+Center+Panama+Canal',
    summary: {
      en: 'One of the Seven Wonders of the Modern World, this 51-mile waterway lifts massive ocean-going vessels 85 feet over the continental divide to link the Pacific and Atlantic oceans—and you can watch transits up close at Miraflores Locks.',
      es: 'Una de las Siete Maravillas del Mundo Moderno: esta vía interoceánica de 82 km eleva gigantescos buques 26 metros para unir el Pacífico y el Atlántico, con miradores en vivo en las Esclusas de Miraflores.',
    },
    highlights: [
      { en: 'Miraflores Locks', es: 'Esclusas de Miraflores' },
      { en: 'IMAX 3D Theater', es: 'Cine IMAX 3D' },
      { en: 'Partial Transit Cruises', es: 'Tránsito Parcial en Barco' },
    ],
    tip: {
      en: 'Arrive before 9:30 AM or after 2:30 PM to catch the busiest ship transits through the lock chambers.',
      es: 'Llega antes de las 9:30 AM o después de las 2:30 PM para ver el mayor tráfico de barcos en las esclusas.',
    },
    history: [
      {
        en: 'Following an ambitious 1880s French effort led by Ferdinand de Lesseps that was halted by tropical disease and engineering hurdles, the United States took over construction in 1904 and opened the Panama Canal on August 15, 1914.',
        es: 'Tras el ambicioso intento francés de la década de 1880, Estados Unidos retomó la obra en 1904 e inauguró el Canal de Panamá el 15 de agosto de 1914.',
      },
      {
        en: 'Under the Torrijos–Carter Treaties, full sovereignty transferred to Panama on December 31, 1999. In 2016, Panama completed a $5.25 billion expansion adding Neopanamax locks (Cocolí and Agua Clara) capable of handling the world’s largest container ships.',
        es: 'Mediante los Tratados Torrijos–Carter, Panamá asumió el control total el 31 de diciembre de 1999, y en 2016 inauguró la ampliación con las esclusas Neopanamax.',
      },
    ],
    industry: {
      en: 'Global maritime logistics, shipping transit tolls, container ports (Balboa & Cristóbal), ship bunkering, and international trade—contributing significantly to Panama’s national economy and connecting ~1,900 ports across 170 countries.',
      es: 'Logística marítima global, peajes de tránsito, puertos de contenedores (Balboa y Cristóbal) y comercio internacional conectando ~1,900 puertos en 170 países.',
    },
    entertainment: [
      {
        name: { en: 'Miraflores Visitor Center & Observation Decks', es: 'Centro de Visitantes de Miraflores' },
        detail: {
          en: 'Stand feet away from Panamax ships guided by electric "mules" as millions of gallons of gravity-fed water raise and lower the chambers.',
          es: 'Observa de cerca el paso de barcos Panamax guiados por locomotoras eléctricas mientras las cámaras se llenan por gravedad.',
        },
      },
      {
        name: { en: 'Panama Canal IMAX Experience', es: 'Experiencia IMAX del Canal' },
        detail: {
          en: 'Watch the acclaimed 45-minute 3D IMAX film narrated by Morgan Freeman detailing the canal’s dramatic construction and modern expansion.',
          es: 'Disfruta la película IMAX 3D de 45 minutos narrada por Morgan Freeman sobre la historia y ampliación del canal.',
        },
      },
      {
        name: { en: 'Partial Canal Transit Boat Tour', es: 'Tour de Tránsito Parcial en Barco' },
        detail: {
          en: 'Spend a Saturday riding a passenger vessel right through Miraflores and Pedro Miguel Locks and across Gatun Lake.',
          es: 'Vive la experiencia de cruzar las esclusas de Miraflores y Pedro Miguel a bordo de una embarcación turística.',
        },
      },
      {
        name: { en: 'Amador Causeway & Biomuseo', es: 'Calzada de Amador y Biomuseo' },
        detail: {
          en: 'Pair your Canal visit with Frank Gehry’s colorful Biomuseo at the Pacific entrance, bike rentals, and waterfront seafood dining.',
          es: 'Combina la visita con el colorido Biomuseo diseñado por Frank Gehry, alquiler de bicicletas y mariscos frente al mar.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Panama Canal Anniversary Celebrations', es: 'Aniversario del Canal de Panamá' },
        timing: { en: 'August 15 (Annual)', es: '15 de agosto (Anual)' },
        description: {
          en: 'Cultural performances, maritime exhibitions, and community concerts celebrating the opening of the interoceanic waterway.',
          es: 'Presentaciones culturales, exhibiciones marítimas y conciertos celebrando la apertura de la vía.',
        },
      },
      {
        name: { en: 'Summer Outdoor Concerts (Verano del Canal)', es: 'Verano del Canal' },
        timing: { en: 'February – March (Dry Season)', es: 'Febrero – marzo (Temporada seca)' },
        description: {
          en: 'Free open-air symphony, salsa, and folkloric music evenings hosted by the Panama Canal Authority at the Administration Building steps.',
          es: 'Conciertos gratuitos al aire libre de orquesta sinfónica, salsa y folclore en las escalinatas del Edificio de la Administración.',
        },
      },
    ],
    gettingThere: {
      en: 'A quick 20-minute Uber (~$6–$10) from Casco Viejo. Tickets for Miraflores Visitor Center can be purchased on arrival or online.',
      es: 'Un viaje rápido de 20 minutos en Uber (~$6–$10) desde el Casco Viejo. Las entradas se compran en taquilla o en línea.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/32119729/pexels-photo-32119729.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Miraflores Locks in Panama City under sunny skies',
          es: 'Esclusas de Miraflores en Ciudad de Panamá bajo cielo despejado',
        },
        photographer: 'Kevin Alvarez',
        pexelsUrl: 'https://www.pexels.com/photo/panama-canal-miraflores-locks-under-clear-blue-sky-32119729/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/35479972/pexels-photo-35479972.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Massive container ship guided through the Panama Canal',
          es: 'Gran buque portacontenedores cruzando el Canal de Panamá',
        },
        photographer: 'Edwin Stanley Portillo Rodriguez',
        pexelsUrl: 'https://www.pexels.com/photo/massive-cargo-ship-navigating-panama-canal-35479972/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/39466996/pexels-photo-39466996.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Ships traversing the waterway at golden hour',
          es: 'Buques transitando la vía interoceánica al atardecer',
        },
        photographer: 'Moo Lens',
        pexelsUrl: 'https://www.pexels.com/photo/cargo-ships-in-panama-canal-at-dusk-39466996/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/2219139/pexels-photo-2219139.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Panoramic view of the canal locks surrounded by tropical jungle',
          es: 'Vista panorámica de las esclusas rodeadas de selva tropical',
        },
        photographer: 'Rodolfo Quirós',
        pexelsUrl: 'https://www.pexels.com/photo/gray-concrete-buildings-2219139/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/32210910/13738058_1280_720_30fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/32210910/esclusas-de-miraflores-canal-de-panama-32210910.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'HD video of a cargo vessel passing through Miraflores Locks',
          es: 'Video HD de un buque de carga pasando por las Esclusas de Miraflores',
        },
        photographer: 'Concep Arroyo',
        pexelsUrl: 'https://www.pexels.com/video/cargo-ship-passing-through-panama-canal-32210910/',
        durationSeconds: 28,
      },
    ],
  },
  {
    slug: 'portobelo',
    title: { en: 'Portobelo', es: 'Portobelo' },
    category: { en: 'Caribbean Colonial Heritage', es: 'Patrimonio Colonial Caribeño' },
    region: { en: 'Colón Province · Caribbean Coast', es: 'Provincia de Colón · Costa Caribeña' },
    distanceFromCity: { en: '~1.5 hrs drive from Panama City', es: '~1.5 h en auto desde Ciudad de Panamá' },
    idealStay: { en: 'Full-day trip or 1–2 nights', es: 'Excursión de 1 día o 1–2 noches' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Portobelo+Colon+Panama',
    summary: {
      en: 'Named "Beautiful Port" by Christopher Columbus in 1502, this lush Caribbean bay preserves 16th-century Spanish stone forts, vibrant Afro-Panamanian Congo art and drumming, historic churches, and clear coral-reef waters leading to Isla Grande.',
      es: 'Bautizado "Puerto Bello" por Cristóbal Colón en 1502, esta bahía caribeña conserva fuertes españoles del siglo XVI, vibrante arte y tambores afro-panameños congos, iglesias históricas y aguas cristalinas hacia Isla Grande.',
    },
    highlights: [
      { en: 'UNESCO Spanish Forts', es: 'Fuertes Españoles UNESCO' },
      { en: 'Congo Culture & Art', es: 'Cultura y Arte Congo' },
      { en: 'Snorkeling & Isla Grande', es: 'Snorkel e Isla Grande' },
    ],
    tip: {
      en: 'Pair a morning walking the stone forts with an afternoon boat ride to Playa Blanca or Isla Grande for fresh fried fish and snorkeling.',
      es: 'Combina una mañana recorriendo los fuertes con una lancha a Playa Blanca o Isla Grande para hacer snorkel y comer pescado frito.',
    },
    history: [
      {
        en: 'Visited by Columbus on his fourth voyage in 1502 and officially founded in 1597, Portobelo became Spain’s richest silver-shipping port in the Americas. Peruvian treasure crossed the isthmus by mule along the Camino Real to load onto Spanish galleons here.',
        es: 'Visitado por Colón en 1502 y fundado en 1597, Portobelo fue el puerto más rico del comercio de plata español en América, conectado por el histórico Camino Real.',
      },
      {
        en: 'Its immense wealth attracted legendary privateers—Sir Francis Drake was buried at sea just off Portobelo Bay in 1596, and Henry Morgan captured the forts in 1668. Today, the Fortifications of Portobelo and San Lorenzo are UNESCO World Heritage Sites.',
        es: 'Su riqueza atrajo a corsarios célebres como Francis Drake y Henry Morgan. Hoy, las Fortificaciones de Portobelo y San Lorenzo son Patrimonio Mundial de la UNESCO.',
      },
    ],
    industry: {
      en: 'Cultural and eco-tourism, scuba diving and coastal boat charters, artisanal fishing, Afro-Caribbean art cooperatives (Taller Portobelo), and proximity to Colón’s Atlantic port and Free Trade Zone economy.',
      es: 'Turismo cultural y ecológico, buceo, pesca artesanal, cooperativas de arte afrocaribeño (Taller Portobelo) y cercanía a la economía portuaria de Colón.',
    },
    entertainment: [
      {
        name: { en: 'Fuerte San Jerónimo & Real Aduana', es: 'Fuerte San Jerónimo y Real Aduana' },
        detail: {
          en: 'Walk among weathered coral-stone ramparts lined with historic iron cannons overlooking the emerald bay, and tour the restored Royal Customs House museum.',
          es: 'Recorre murallas de piedra coralina con cañones históricos frente a la bahía y visita el museo de la Real Aduana.',
        },
      },
      {
        name: { en: 'Iglesia de San Felipe (Church of the Black Christ)', es: 'Iglesia de San Felipe (Cristo Negro)' },
        detail: {
          en: 'Step inside the revered 1814 church housing the wooden statue of Jesús Nazareno—one of Panama’s most cherished religious landmarks.',
          es: 'Visita la iglesia de 1814 que alberga la venerada imagen del Cristo Negro de Portobelo.',
        },
      },
      {
        name: { en: 'Scuba Diving, Playa Blanca & Isla Grande', es: 'Buceo, Playa Blanca e Isla Grande' },
        detail: {
          en: 'Hire a local panga boat from the town pier to secluded coral reefs, shipwreck dive sites, or nearby Isla Grande’s palm-lined beaches and lighthouse.',
          es: 'Toma una lancha local hacia arrecifes de coral, sitios de buceo o las playas y el faro de la cercana Isla Grande.',
        },
      },
      {
        name: { en: 'La Casa de la Cultura Congo & Taller Portobelo', es: 'Casa de la Cultura Congo y Taller Portobelo' },
        detail: {
          en: 'Discover bold Afro-Panamanian paintings, hand-carved masks, and live Congo drumming traditions recognized by UNESCO as Intangible Cultural Heritage.',
          es: 'Descubre pinturas afro-panameñas, máscaras talladas a mano y tambores congos reconocidos como Patrimonio Inmaterial por la UNESCO.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Congo Season & Festival de Diablos y Congos', es: 'Temporada Congo y Festival de Diablos y Congos' },
        timing: { en: 'January – March (Biennial Festival in dry season)', es: 'Enero – marzo (Temporada seca)' },
        description: {
          en: 'Vibrant street performances featuring elaborate devil masks, rhythmic drumming, and colorful dances celebrating Afro-Panamanian resilience and freedom.',
          es: 'Espectaculares bailes callejeros con máscaras de diablos, tambores y polleras congas celebrando la herencia afro-panameña.',
        },
      },
      {
        name: { en: 'Festival of the Black Christ (El Cristo Negro)', es: 'Fiesta del Cristo Negro' },
        timing: { en: 'October 21 (Annual)', es: '21 de octubre (Anual)' },
        description: {
          en: 'Tens of thousands of pilgrims dressed in purple robes travel to Portobelo for candlelit processions, music, and evening celebrations.',
          es: 'Decenas de miles de peregrinos vestidos de morado llegan a Portobelo para procesiones a la luz de las velas.',
        },
      },
    ],
    gettingThere: {
      en: 'About 1.5 hours north of Panama City via the Panama–Colón highway (Corredor Norte/Autopista). Renting a car or booking a private driver/guided day tour is the easiest way to go.',
      es: 'Unas 1.5 horas al norte de Ciudad de Panamá por la autopista Panamá–Colón. Lo más cómodo es alquilar auto o contratar transporte privado.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/30530991/pexels-photo-30530991.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Historic Spanish iron cannons overlooking Portobelo Bay',
          es: 'Cañones españoles históricos frente a la bahía de Portobelo',
        },
        photographer: 'Itiel Cd',
        pexelsUrl: 'https://www.pexels.com/photo/historic-cannons-at-scenic-coastal-fort-30530991/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/18117978/pexels-photo-18117978.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Lush Caribbean coastline & Isla Mamey near Portobelo, Colón',
          es: 'Costa caribeña e Isla Mamey cerca de Portobelo, Colón',
        },
        photographer: 'ZaetaFlow Sec',
        pexelsUrl: 'https://www.pexels.com/photo/aerial-view-of-a-canal-between-green-trees-on-the-shore-of-the-caribbean-sea-and-the-isla-mamey-in-the-background-18117978/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/34419931/pexels-photo-34419931.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Vibrant Afro-Panamanian cultural festival along the Colón coast',
          es: 'Vibrante festival cultural afro-panameño en la costa de Colón',
        },
        photographer: 'David Solis',
        pexelsUrl: 'https://www.pexels.com/photo/traditional-festival-participant-with-mud-mask-in-panama-34419931/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/39908942/pexels-photo-39908942.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Crystal-clear Caribbean coral reefs for snorkeling & diving',
          es: 'Arrecifes de coral caribeños ideales para snorkel y buceo',
        },
        photographer: 'Zack Gilbert',
        pexelsUrl: 'https://www.pexels.com/photo/vibrant-coral-reefs-underwater-in-caribbean-39908942/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/10910576/10910576-hd_1280_720_30fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/10910576/pexels-photo-10910576.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'Aerial coastal village and Caribbean waters',
          es: 'Vista aérea de pueblo costero y aguas del Caribe',
        },
        photographer: 'Glenn Langhorst',
        pexelsUrl: 'https://www.pexels.com/video/coastal-town-surrounded-by-blue-sea-10910576/',
        durationSeconds: 10,
      },
    ],
  },
  {
    slug: 'san-blas',
    title: { en: 'San Blas (Guna Yala)', es: 'San Blas (Guna Yala)' },
    category: { en: 'Caribbean Island Paradise', es: 'Paraíso Isleño Caribeño' },
    region: { en: 'Comarca Guna Yala · Caribbean Sea', es: 'Comarca Guna Yala · Mar Caribe' },
    distanceFromCity: { en: '~2.5 hrs 4×4 + 30 min boat from Panama City', es: '~2.5 h en 4×4 + 30 min en lancha' },
    idealStay: { en: 'Full-day trip or 1–3 nights', es: 'Excursión de 1 día o 1–3 noches' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=San+Blas+Islands+Guna+Yala+Panama',
    summary: {
      en: 'An untouched Caribbean archipelago of over 365 powdery white-sand islands and turquoise reefs governed autonomously by the indigenous Guna people—famous for barefoot island-hopping, starfish sandbars, and hand-stitched mola textiles.',
      es: 'Un archipiélago caribeño virgen de más de 365 islas de arena blanca y arrecifes turquesas gobernado autónomamente por el pueblo indígena guna, famoso por sus cayos, estrellas de mar y molas hechas a mano.',
    },
    highlights: [
      { en: '365+ Coral Islands', es: 'Más de 365 Islas' },
      { en: 'Indigenous Guna Autonomy', es: 'Autonomía Indígena Guna' },
      { en: 'Natural Starfish Pool', es: 'Piscina Natural de Estrellas' },
    ],
    tip: {
      en: 'Bring your physical passport (required at the Guna Yala border checkpoint) and small USD cash bills for island fees and mola crafts.',
      es: 'Lleva tu pasaporte físico (obligatorio en el puesto de control) y efectivo en billetes pequeños de USD.',
    },
    history: [
      {
        en: 'The Guna people migrated from the Darién region to the Caribbean coast and offshore islands centuries ago, preserving their own language (Dulegaya), matrilineal community structure, and traditional medicine.',
        es: 'El pueblo guna se estableció en la costa y las islas del Caribe hace siglos, preservando su lengua (dulegaya), organización comunitaria y tradiciones ancestrales.',
      },
      {
        en: 'In February 1925, the Guna led the Revolución Dule to defend their cultural rights and self-determination—resulting in the autonomous Comarca Guna Yala, one of the earliest and most successful indigenous autonomous territories in the Americas.',
        es: 'En febrero de 1925 lideraron la Revolución Dule en defensa de su cultura, dando origen a la Comarca Guna Yala, uno de los territorios autónomos indígenas más reconocidos de América.',
      },
    ],
    industry: {
      en: 'Community-owned eco-tourism (no foreign mega-resorts are permitted—every lodge, boat, and island tour is Guna-owned), coconut harvesting, artisanal lobster and fish trade, and hand-sewn mola textiles.',
      es: 'Ecoturismo comunitario 100% administrado por los gunas (sin mega-resorts extranjeros), pesca artesanal, cosecha de coco y confección de molas.',
    },
    entertainment: [
      {
        name: { en: 'Isla Perro (Dog Island) Shipwreck Snorkel', es: 'Snorkel en el Barco Hundido de Isla Perro' },
        detail: {
          en: 'Swim right from the beach to a shallow sunken gunboat encrusted with vibrant coral and schools of tropical fish.',
          es: 'Nada desde la orilla hasta un barco hundido cubierto de corales y peces tropicales.',
        },
      },
      {
        name: { en: 'La Piscina Natural (Natural Sandbar Pool)', es: 'La Piscina Natural' },
        detail: {
          en: 'Stand waist-deep in crystal-clear turquoise water in the middle of the sea surrounded by giant red cushion starfish (look, don’t touch!).',
          es: 'Camina en aguas turquesas poco profundas en medio del mar rodeado de estrellas de mar (solo observar, sin tocar).',
        },
      },
      {
        name: { en: 'Overnight Rustic Overwater Cabañas or Sailing Catamarans', es: 'Cabañas Frente al Mar o Catamarán' },
        detail: {
          en: 'Unplug completely in a Guna-run thatched beachfront cabaña or charter a crewed sailing catamaran hopping quiet outer cays like Cayos Holandeses.',
          es: 'Desconéctate en una cabaña guna sobre la playa o navega en catamarán hacia los Cayos Holandeses.',
        },
      },
      {
        name: { en: 'Direct Mola Shopping With Guna Artisans', es: 'Compra de Molas Directo con Artesanas' },
        detail: {
          en: 'Meet women artisans stitching intricate reverse-appliqué molas depicting sea turtles, birds, and geometric stories.',
          es: 'Conoce a las artesanas gunas bordando molas con diseños de tortugas marinas, aves y relatos ancestrales.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Revolución Dule Anniversary', es: 'Aniversario de la Revolución Dule' },
        timing: { en: 'February 25 (Annual)', es: '25 de febrero (Anual)' },
        description: {
          en: 'Community gatherings, historical reenactments, traditional dances, and chicha ceremonies commemorating the 1925 Guna revolution.',
          es: 'Encuentros comunitarios, representaciones históricas y danzas tradicionales conmemorando la revolución de 1925.',
        },
      },
      {
        name: { en: 'Traditional Coming-of-Age & Community Festivals (Inna)', es: 'Ceremonias Tradicionales (Inna)' },
        timing: { en: 'Throughout the year on inhabited islands', es: 'Durante todo el año en islas habitadas' },
        description: {
          en: 'Multi-day celebrations filled with pan-flute music (kammu purrui), traditional dress, and communal feasts hosted by local communities.',
          es: 'Celebraciones comunitarias con música tradicional de flautas, vestimenta típica y convivencia local.',
        },
      },
    ],
    gettingThere: {
      en: 'Most visitors book a 5:00 AM hotel pickup in Casco Viejo via 4×4 SUV (~2.5 hrs over the mountain road to Cartí port), followed by a 25–40 min lancha boat ride. Small charter flights also operate from Albrook (PAC).',
      es: 'Lo más habitual es reservar transporte en 4×4 con recogida en tu hotel (~2.5 h hasta el puerto de Cartí) y luego 30 min en lancha. También hay vuelos chárter desde Albrook (PAC).',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/8844759/pexels-photo-8844759.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Palm trees and traditional beachfront cabañas in Guna Yala (San Blas)',
          es: 'Palmeras y cabañas tradicionales frente al mar en Guna Yala (San Blas)',
        },
        photographer: 'VOLKAN SORKUN',
        pexelsUrl: 'https://www.pexels.com/photo/coconut-trees-on-the-shore-near-nipa-huts-8844759/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/8951333/pexels-photo-8951333.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Crystal-clear turquoise shallows in the San Blas archipelago',
          es: 'Aguas turquesas cristalinas en el archipiélago de San Blas',
        },
        photographer: 'Giselle Chaupis',
        pexelsUrl: 'https://www.pexels.com/photo/palm-trees-on-sea-shore-8951333/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/9122911/pexels-photo-9122911.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Powdery white-sand island surrounded by coral reefs in Guna Yala',
          es: 'Isla de arena blanca rodeada de arrecifes de coral en Guna Yala',
        },
        photographer: 'vianet ramos',
        pexelsUrl: 'https://www.pexels.com/photo/palm-trees-on-beach-9122911/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/6503998/pexels-photo-6503998.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Barefoot island-hopping on calm Caribbean sandbars',
          es: 'Recorriendo tranquilos bancos de arena del Caribe',
        },
        photographer: 'Mary Locuaz',
        pexelsUrl: 'https://www.pexels.com/photo/women-standing-on-seashore-6503998/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/27489373/12152194_1280_720_30fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/27489373/beauty-beauty-in-nature-blue-background-blue-ocean-27489373.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'Aerial HD video of a tiny palm island and turquoise lagoon',
          es: 'Video aéreo HD de una isla de palmeras y laguna turquesa',
        },
        photographer: 'Florian Delée',
        pexelsUrl: 'https://www.pexels.com/video/an-island-with-a-small-boat-and-a-small-island-27489373/',
        durationSeconds: 14,
      },
    ],
  },
  {
    slug: 'bocas-del-toro',
    title: { en: 'Bocas del Toro', es: 'Bocas del Toro' },
    category: { en: 'Caribbean Archipelago & Surf', es: 'Archipiélago Caribeño y Surf' },
    region: { en: 'Bocas del Toro Province · NW Caribbean', es: 'Provincia de Bocas del Toro · Caribe Noroeste' },
    distanceFromCity: { en: '~1 hr flight from Panama City (PAC)', es: '~1 h en avión desde Ciudad de Panamá (PAC)' },
    idealStay: { en: '3–4 nights', es: '3–4 noches' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bocas+del+Toro+Isla+Colon+Panama',
    summary: {
      en: 'A laid-back, colorful Caribbean archipelago of jungle-clad islands, overwater bungalows, world-class surf breaks, bioluminescent bays, and lively Afro-Caribbean culture centered around wooden-stilt Bocas Town on Isla Colón.',
      es: 'Un relajado y colorido archipiélago caribeño de islas selváticas, bungalows sobre el agua, olas de surf de clase mundial, bahías bioluminiscentes y vibrante cultura afrocaribeña en Isla Colón.',
    },
    highlights: [
      { en: 'Overwater Bungalows', es: 'Bungalows Sobre el Agua' },
      { en: 'Surfing & Red Frog Beach', es: 'Surf y Playa Red Frog' },
      { en: 'Dolphin Bay & Zapatillas', es: 'Bahía de Delfines y Zapatillas' },
    ],
    tip: {
      en: 'Water taxis between Isla Colón, Bastimentos, and Carenero cost only a few dollars and run all day—bring reef-safe sunscreen!',
      es: 'Los taxis acuáticos entre Isla Colón, Bastimentos y Carenero cuestan pocos dólares y operan todo el día.',
    },
    history: [
      {
        en: 'Explored by Columbus in 1502 (who gave Almirante Bay and Isla Cristóbal their names), Bocas del Toro blossomed in the 19th century as Afro-Caribbean settlers from Jamaica and Barbados, alongside indigenous Ngäbe-Buglé communities, shaped its distinct English-creole and Spanish heritage.',
        es: 'Explorado por Colón en 1502, Bocas del Toro floreció en el siglo XIX con influencia afroantillana y comunidades indígenas ngäbe-buglé, creando su identidad única bilingüe y caribeña.',
      },
      {
        en: 'In 1899, the United Fruit Company made Bocas del Toro one of Central America’s earliest banana-exporting capitals, leaving behind iconic Victorian-Caribbean wooden architecture that still lines Isla Colón today.',
        es: 'A partir de 1899 se convirtió en un importante polo bananero, dejando su icónica arquitectura caribeña de madera que aún distingue a Isla Colón.',
      },
    ],
    industry: {
      en: 'Eco-tourism and surf hospitality, organic artisanal cacao farming (famous locally crafted chocolate), banana plantations on the mainland (Changuinola), and marine research (home to a Smithsonian Tropical Research Institute station).',
      es: 'Ecoturismo y surf, cultivo artesanal de cacao orgánico, producción bananera en tierra firme e investigación marina (estación del Instituto Smithsonian).',
    },
    entertainment: [
      {
        name: { en: 'Cayos Zapatillas & Isla Bastimentos Marine Park', es: 'Cayos Zapatillas y Parque Marino Bastimentos' },
        detail: {
          en: 'Boat out to two uninhabited postcard-perfect islands protected by coral reefs, spotting bottlenose dolphins in Dolphin Bay and sloths along mangrove channels.',
          es: 'Navega hasta dos islas vírgenes rodeadas de arrecifes, avistando delfines en Bahía de los Delfines y perezosos en los manglares.',
        },
      },
      {
        name: { en: 'Red Frog Beach & Starfish Beach (Playa Estrella)', es: 'Playa Red Frog y Playa Estrella' },
        detail: {
          en: 'Spot tiny crimson poison-dart frogs along the jungle path to Red Frog Beach, or relax in calm clear waters at Playa Estrella on Isla Colón.',
          es: 'Observa diminutas ranas rojas en el sendero a Playa Red Frog o relájate en las aguas tranquilas de Playa Estrella.',
        },
      },
      {
        name: { en: 'Surfing & Overwater Sunset Bars', es: 'Surf y Bares Sobre el Agua' },
        detail: {
          en: 'Catch warm-water waves at Playa Bluff, Paunch, or Carenero Point, then enjoy reggae beats and Caribbean seafood over the water in Bocas Town.',
          es: 'Surfea olas cálidas en Playa Bluff o Carenero y disfruta mariscos caribeños y música reggae sobre el mar.',
        },
      },
      {
        name: { en: 'Organic Cacao Farm Tours', es: 'Tours de Fincas de Cacao Orgánico' },
        detail: {
          en: 'Visit Ngäbe-run jungle farms like Up in the Hill or Oreba Chocolate to taste cacao straight from the pod and learn bean-to-bar chocolate making.',
          es: 'Visita fincas selváticas como Up in the Hill u Oreba para conocer el proceso artesanal del chocolate orgánico.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Feria del Mar (Sea Fair)', es: 'Feria del Mar' },
        timing: { en: 'Mid-September (Annual)', es: 'Mediados de septiembre (Anual)' },
        description: {
          en: 'Isla Colón’s beloved four-day celebration featuring Caribbean street food, water sports, artisan booths, calypso, and reggae concerts.',
          es: 'Celebración de cuatro días en Isla Colón con gastronomía caribeña, deportes acuáticos, calipso y conciertos.',
        },
      },
      {
        name: { en: 'Bocas del Toro Carnival & Surf Competitions', es: 'Carnaval de Bocas y Torneos de Surf' },
        timing: { en: 'February – March (Peak dry/surf season)', es: 'Febrero – marzo (Temporada de surf)' },
        description: {
          en: 'Lively island parades during Carnival plus winter Caribbean swell surf contests along Playa Bluff and Carenero.',
          es: 'Alegres desfiles isleños durante Carnaval y competencias de surf con las mejores olas de la temporada.',
        },
      },
    ],
    gettingThere: {
      en: 'Fly nonstop in ~55 minutes from Panama City’s Albrook Airport (PAC) directly to Isla Colón (BOC) on Air Panama or FlyTrip—the fastest and most scenic route.',
      es: 'Vuela directo en ~55 minutos desde el Aeropuerto de Albrook (PAC) hasta Isla Colón (BOC) con Air Panama o FlyTrip.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/15072766/pexels-photo-15072766.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Colorful wooden waterfront buildings & palm trees in Bocas del Toro',
          es: 'Coloridas casas de madera frente al mar y palmeras en Bocas del Toro',
        },
        photographer: 'Amarilis Lizbeth Urriola Gonzalez',
        pexelsUrl: 'https://www.pexels.com/photo/seaside-town-architecture-15072766/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/14185401/pexels-photo-14185401.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Laid-back Caribbean beach day in Bocas del Toro, Panama',
          es: 'Día relajado de playa caribeña en Bocas del Toro, Panamá',
        },
        photographer: 'Palu Malerba',
        pexelsUrl: 'https://www.pexels.com/photo/a-woman-sunbathing-at-the-beach-14185401/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/9394274/pexels-photo-9394274.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Iconic thatched overwater bungalows over turquoise waters',
          es: 'Bungalows con techo de paja sobre aguas turquesas',
        },
        photographer: 'Asad Photo Maldives',
        pexelsUrl: 'https://www.pexels.com/photo/beach-huts-on-water-9394274/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/33757640/pexels-photo-33757640.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Warm-water Caribbean surf breaks framed by palms',
          es: 'Olas cálidas de surf en el Caribe rodeadas de palmeras',
        },
        photographer: 'Man Fong Wong',
        pexelsUrl: 'https://www.pexels.com/photo/dynamic-surfer-riding-waves-near-tropical-beach-33757640/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/17161182/17161182-hd_1280_720_30fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/17161182/at-the-beach-blue-sky-low-clouds-palms-17161182.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'Drone glide over swaying Caribbean palms and azure waves',
          es: 'Vuelo en dron sobre palmeras caribeñas y olas turquesas',
        },
        photographer: '23 Audiovisual',
        pexelsUrl: 'https://www.pexels.com/video/drone-video-of-palm-trees-by-the-sea-in-yucatan-mexico-17161182/',
        durationSeconds: 8,
      },
    ],
  },
  {
    slug: 'boquete',
    title: { en: 'Boquete Highlands', es: 'Tierras Altas de Boquete' },
    category: { en: 'Cloud Forest & Coffee', es: 'Bosque Nuboso y Café' },
    region: { en: 'Chiriquí Province · Western Highlands', es: 'Provincia de Chiriquí · Tierras Altas' },
    distanceFromCity: { en: '1 hr flight to David (DAV) + 45 min drive', es: '1 h de vuelo a David (DAV) + 45 min en auto' },
    idealStay: { en: '2–3 nights', es: '2–3 noches' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Boquete+Chiriqui+Panama',
    summary: {
      en: 'Tucked in a misty green mountain valley on the slopes of Volcán Barú, Boquete offers spring-like 70°F temperatures, world-record-setting Geisha coffee estates, waterfall hikes, hanging bridges, and lush cloud-forest wildlife.',
      es: 'Ubicado en un valle montañoso en las faldas del Volcán Barú, Boquete ofrece clima primaveral de ~21°C, fincas del famoso café Geisha, cascadas, puentes colgantes y bosques nubosos.',
    },
    highlights: [
      { en: 'Geisha Coffee Estates', es: 'Fincas de Café Geisha' },
      { en: 'Volcán Barú & Waterfalls', es: 'Volcán Barú y Cascadas' },
      { en: 'Spring-Like Climate', es: 'Clima Primaveral' },
    ],
    tip: {
      en: 'Pack a light fleece or rain jacket—Boquete’s crisp mountain mist (bajareque) feels worlds away from Panama City’s coastal heat.',
      es: 'Empaca un abrigo ligero o impermeable para la fresca llovizna de montaña (bajareque).',
    },
    history: [
      {
        en: 'Originally inhabited by indigenous Dorasque and Ngäbe peoples, Boquete was settled as a farming town in the late 1800s by Panamanian pioneers and European immigrants drawn to its fertile volcanic soil and eternal-spring climate.',
        es: 'Originalmente habitado por pueblos originarios, Boquete fue fundado a finales del siglo XIX por pioneros atraídos por su fértil suelo volcánico y clima primaveral.',
      },
      {
        en: 'In 2004, Boquete’s Hacienda La Esmeralda stunned the specialty coffee world when its Geisha varietal shattered international auction records—cementing Boquete as one of the most celebrated coffee terroirs on Earth.',
        es: 'En 2004 el café Geisha de Boquete rompió récords mundiales en subastas internacionales, consolidando la región como uno de los grandes orígenes cafetaleros del planeta.',
      },
    ],
    industry: {
      en: 'World-famous specialty coffee cultivation (Geisha, Catuai, Pacamara), flower and highland vegetable farming, eco-adventure tourism, craft brewing, and a vibrant international retiree/expat community.',
      es: 'Cultivo de café de especialidad (Geisha), floricultura, agricultura de altura, ecoturismo de aventura y cerveza artesanal.',
    },
    entertainment: [
      {
        name: { en: 'Geisha Coffee Tasting Tours', es: 'Catas de Café Geisha' },
        detail: {
          en: 'Tour high-altitude estates like Finca Lerida, Kotowa, or Boquete Tree Trek to walk shaded coffee groves and taste floral, jasmine-noted Geisha pour-overs.',
          es: 'Recorre fincas de altura como Finca Lérida o Kotowa para caminar cafetales y degustar café Geisha.',
        },
      },
      {
        name: { en: 'Lost Waterfalls, Quetzal Trail & Hanging Bridges', es: 'Cascadas Perdidas y Puentes Colgantes' },
        detail: {
          en: 'Hike to three cascading jungle waterfalls, spot resplendent quetzals along Sendero Los Quetzales, or zip-line above the cloud-forest canopy.',
          es: 'Camina hacia tres cascadas en la selva, avista quetzales en el Sendero Los Quetzales o recorre puentes colgantes.',
        },
      },
      {
        name: { en: 'Volcán Barú Sunrise 4×4 Adventure', es: 'Amanecer en el Volcán Barú' },
        detail: {
          en: 'Ascend to Panama’s highest peak (11,398 ft)—on clear dry-season mornings, it is the only spot in the world where you can see both the Pacific Ocean and Caribbean Sea at once.',
          es: 'Sube al punto más alto de Panamá (3,475 m), el único lugar donde en mañanas despejadas se ven el Pacífico y el Caribe a la vez.',
        },
      },
      {
        name: { en: 'Caldera Hot Springs & Local Breweries', es: 'Aguas Termales de Caldera y Cervecerías' },
        detail: {
          en: 'Soak in natural volcanic hot springs in nearby Caldera, then unwind with mountain craft beers at Boquete Brewing Company.',
          es: 'Relájate en pozos termales volcánicos en Caldera y disfruta cervezas artesanales en Boquete Brewing Company.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Feria Internacional de las Flores y del Café', es: 'Feria de las Flores y del Café' },
        timing: { en: 'Mid-January (10 days annually)', es: 'Mediados de enero (10 días anuales)' },
        description: {
          en: 'Boquete’s signature festival transforming the Caldera River fairgrounds into vibrant terraced flower gardens, coffee tastings, orchid displays, and live music.',
          es: 'El festival insignia de Boquete con espectaculares jardines florales, catas de café, orquídeas y música en vivo.',
        },
      },
      {
        name: { en: 'Boquete Jazz & Blues Festival', es: 'Festival de Jazz y Blues de Boquete' },
        timing: { en: 'February (Annual — dry season highlight!)', es: 'Febrero (Anual)' },
        description: {
          en: 'Open-air amphitheater sets featuring international blues and jazz artists framed by mountain views, jam sessions, and local food stalls.',
          es: 'Conciertos al aire libre con artistas internacionales de jazz y blues rodeados de montañas.',
        },
      },
    ],
    gettingThere: {
      en: 'Fly 1 hour from Panama City (PTY or PAC) into Enrique Malek Airport in David (DAV), then take a scenic 45-minute drive uphill on the smooth 4-lane highway to Boquete.',
      es: 'Vuela 1 hora desde Ciudad de Panamá a David (DAV) y luego recorre 45 minutos cuesta arriba por autopista hasta Boquete.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/2380342/pexels-photo-2380342.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Mountain stream winding through lush rainforest in Boquete, Panama',
          es: 'Río de montaña rodeado de bosque tropical en Boquete, Panamá',
        },
        photographer: 'K',
        pexelsUrl: 'https://www.pexels.com/photo/river-between-trees-2380342/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/9246451/pexels-photo-9246451.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Cool emerald highlands & volcanic valleys of Chiriquí (Cerro Punta)',
          es: 'Valles volcánicos y montañas esmeralda de Chiriquí (Cerro Punta)',
        },
        photographer: 'Harley Zapata',
        pexelsUrl: 'https://www.pexels.com/photo/a-mountain-near-green-pasture-9246451/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/30717830/pexels-photo-30717830.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Hand-picking ripe mountain coffee cherries in the highlands',
          es: 'Cosecha manual de cerezas de café maduras en las tierras altas',
        },
        photographer: '1500m Coffee',
        pexelsUrl: 'https://www.pexels.com/photo/farmer-harvesting-ripe-coffee-beans-on-plantation-30717830/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/19593823/pexels-photo-19593823.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Misty cloud-forest canyons and cascading highland waterfalls',
          es: 'Cañones de bosque nuboso entre niebla y cascadas de montaña',
        },
        photographer: 'Ramon Perucho',
        pexelsUrl: 'https://www.pexels.com/photo/clouds-around-deep-forest-in-valley-19593823/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/20207942/20207942-hd_1280_720_24fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/20207942/antioquia-coffee-coffeetrees-colombia-20207942.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'Aerial HD video over lush mountain coffee hills',
          es: 'Video aéreo HD sobre exuberantes colinas cafetaleras',
        },
        photographer: 'Johnny Bermudez',
        pexelsUrl: 'https://www.pexels.com/video/cafe-20207942/',
        durationSeconds: 39,
      },
    ],
  },
  {
    slug: 'david',
    title: { en: 'David', es: 'David' },
    category: { en: 'Capital of Chiriquí', es: 'Capital de Chiriquí' },
    region: { en: 'Chiriquí Province · Western Panama', es: 'Provincia de Chiriquí · Occidente' },
    distanceFromCity: { en: '1 hr flight (DAV) or ~6.5 hrs drive', es: '1 h en avión (DAV) o ~6.5 h en auto' },
    idealStay: { en: '1–2 nights (hub for Chiriquí)', es: '1–2 noches (base en Chiriquí)' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=David+Chiriqui+Panama',
    summary: {
      en: 'Panama’s third-largest city and the proud commercial capital of Chiriquí—the country’s agricultural breadbasket—serving as the sunny gateway to Boquete’s coffee highlands, Pacific beaches like Las Lajas, and the islands of the Gulf of Chiriquí.',
      es: 'La tercera ciudad más grande de Panamá y capital comercial de Chiriquí —el granero agrícola del país— y puerta de entrada soleada hacia Boquete, las playas de Las Lajas y el Golfo de Chiriquí.',
    },
    highlights: [
      { en: 'Agricultural Powerhouse', es: 'Potencia Agrícola' },
      { en: 'Feria de David (March)', es: 'Feria de David (Marzo)' },
      { en: 'Gulf of Chiriquí Gateway', es: 'Puerta al Golfo de Chiriquí' },
    ],
    tip: {
      en: 'David is the easiest rental-car pickup spot for exploring both Boquete’s cloud forests (45 min north) and Boca Chica’s island-hopping coast (50 min east).',
      es: 'David es el mejor punto para alquilar auto y explorar tanto Boquete (45 min al norte) como Boca Chica (50 min al este).',
    },
    history: [
      {
        en: 'Founded in 1602 as San José de David by Spanish governor Juan López de Sequeira, the town grew steadily thanks to fertile lowland pastures, gold-mining routes, and its strategic position along the royal road linking Panama to Costa Rica.',
        es: 'Fundada en 1602 como San José de David, creció gracias a sus fértiles llanuras y su ubicación estratégica en la ruta hacia Centroamérica.',
      },
      {
        en: 'In 1849 it became the capital of Chiriquí Province. Historic Barrio Bolívar preserves its 19th-century stone church tower (Catedral de San José) and colonial roots, while modern David expanded rapidly along the Pan-American Highway.',
        es: 'En 1849 fue designada capital de Chiriquí; su Barrio Bolívar conserva la histórica torre de piedra de la Catedral de San José junto al dinamismo comercial actual.',
      },
    ],
    industry: {
      en: 'Agribusiness and cattle ranching (Chiriquí produces ~80% of Panama’s vegetables, dairy, beef, and rice), regional banking and retail commerce, logistics along the Pan-American Highway, and domestic aviation (Enrique Malek International Airport).',
      es: 'Agroindustria y ganadería (Chiriquí produce ~80% de las hortalizas, lácteos y carne del país), banca regional, comercio y logística.',
    },
    entertainment: [
      {
        name: { en: 'Parque Miguel de Cervantes & Barrio Bolívar', es: 'Parque Cervantes y Barrio Bolívar' },
        detail: {
          en: 'Stroll David’s leafy central square, grab tropical raspados (shaved ice), and admire the stone bell tower of the historic Catedral de San José in Barrio Bolívar.',
          es: 'Pasea por el parque central arbolado, prueba raspados tradicionales y admira la histórica torre de piedra de la Catedral de San José.',
        },
      },
      {
        name: { en: 'Boca Chica & Gulf of Chiriquí Marine Park', es: 'Boca Chica y Parque Marino Golfo de Chiriquí' },
        detail: {
          en: 'Just 50 minutes away, hop a boat to pristine Pacific islands like Isla Gámez and Isla Bolaños for snorkeling, sport fishing, and seasonal humpback whale watching.',
          es: 'A solo 50 minutos, zarpa hacia islas vírgenes como Isla Gámez e Isla Bolaños para snorkel y pesca deportiva.',
        },
      },
      {
        name: { en: 'Playa Las Lajas & Playa La Barqueta', es: 'Playa Las Lajas y Playa La Barqueta' },
        detail: {
          en: 'Drive 30 minutes south to wide volcanic-sand La Barqueta or head east to palm-lined Las Lajas for miles of uncrowded Pacific sunset walks.',
          es: 'Recorre kilómetros de playas pacíficas poco concurridas en La Barqueta o Las Lajas al atardecer.',
        },
      },
      {
        name: { en: 'Local Chiriquí Dining & Plaza Terronal', es: 'Gastronomía Chiricana y Plaza Terronal' },
        detail: {
          en: 'Enjoy grass-fed Chiriquí steaks, traditional sancocho, and breezy shopping and dining at Federal Mall and Plaza Terronal.',
          es: 'Disfruta cortes de carne chiricana, sancocho tradicional y restaurantes en Federal Mall y Plaza Terronal.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Feria Internacional de San José de David', es: 'Feria Internacional de San José de David' },
        timing: { en: 'Mid-March (10 days annually)', es: 'Mediados de marzo (10 días anuales)' },
        description: {
          en: 'Panama’s largest agricultural, cattle, artisan, and commercial fair—drawing hundreds of thousands for rodeos, folkloric parades, local food, and live tipico music.',
          es: 'La feria agropecuaria, artesanal y comercial más grande de Panamá, con cabalgatas, folclore, gastronomía y música típica.',
        },
      },
      {
        name: { en: 'Fiestas Patronales de San José', es: 'Fiestas Patronales de San José' },
        timing: { en: 'March 19 (Annual)', es: '19 de marzo (Anual)' },
        description: {
          en: 'Traditional religious processions, horseback parades (cabalgatas), and festive music celebrating David’s patron saint.',
          es: 'Procesiones tradicionales, cabalgatas y música festiva en honor al patrono de la ciudad.',
        },
      },
    ],
    gettingThere: {
      en: 'Multiple daily 1-hour flights connect Panama City (PTY on Copa Airlines; PAC on Air Panama) directly to David’s Enrique Malek Airport (DAV).',
      es: 'Varios vuelos diarios de 1 hora conectan Ciudad de Panamá (PTY con Copa Airlines; PAC con Air Panama) con el Aeropuerto Enrique Malek (DAV).',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/15063774/pexels-photo-15063774.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Isla Gámez in the Gulf of Chiriquí, a quick boat trip from David',
          es: 'Isla Gámez en el Golfo de Chiriquí, a un corto viaje en lancha desde David',
        },
        photographer: 'Israel Samaniego',
        pexelsUrl: 'https://www.pexels.com/photo/isla-gamez-in-aerial-photography-15063774/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/7786371/pexels-photo-7786371.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Boca Chica coastline & turquoise Pacific bays of Chiriquí',
          es: 'Costa de Boca Chica y bahías turquesas del Pacífico chiricano',
        },
        photographer: 'Israel Samaniego',
        pexelsUrl: 'https://www.pexels.com/photo/aerial-view-of-a-beach-and-a-sea-7786371/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/38574684/pexels-photo-38574684.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Lush green agricultural heartland surrounding David, Chiriquí',
          es: 'Fértiles llanuras agrícolas que rodean a David, Chiriquí',
        },
        photographer: 'Rodolfo Caicedo',
        pexelsUrl: 'https://www.pexels.com/photo/aerial-view-of-farmland-and-red-roofed-buildings-38574684/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/15104444/pexels-photo-15104444.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Dramatic golden Pacific sunset along Panama’s western coast',
          es: 'Atardecer dorado sobre el Pacífico en el occidente panameño',
        },
        photographer: 'Federico González',
        pexelsUrl: 'https://www.pexels.com/photo/beauty-cloudscape-over-the-beach-15104444/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/29793380/12800729_1280_720_30fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/29793380/pexels-photo-29793380.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'Aerial HD video over turquoise Pacific islands & coastline',
          es: 'Video aéreo HD sobre islas turquesas y la costa del Pacífico',
        },
        photographer: 'Stiliyan Dimitrov',
        pexelsUrl: 'https://www.pexels.com/video/tropical-island-aerial-view-under-clear-blue-sky-29793380/',
        durationSeconds: 6,
      },
    ],
  },
  {
    slug: 'santiago',
    title: { en: 'Santiago', es: 'Santiago' },
    category: { en: 'Historic Heartland & Coiba Gateway', es: 'Corazón Histórico y Puerta a Coiba' },
    region: { en: 'Veraguas Province · Central Panama', es: 'Provincia de Veraguas · Centro de Panamá' },
    distanceFromCity: { en: '~3.5 hrs drive west via Pan-American Hwy', es: '~3.5 h en auto por la Interamericana' },
    idealStay: { en: '1–2 nights (or pair with Santa Catalina)', es: '1–2 noches (o combinar con Santa Catalina)' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Santiago+Veraguas+Panama',
    summary: {
      en: 'The historic capital of Veraguas—the only Panamanian province touching both the Pacific and Caribbean oceans—celebrated for its grand Normal School architecture, authentic Panamanian folklore, and as the launching point to Santa Catalina’s surf and UNESCO-listed Coiba National Park.',
      es: 'Capital histórica de Veraguas —la única provincia panameña con costas en ambos océanos— famosa por la Escuela Normal, su auténtico folclore y por ser la puerta hacia el surf de Santa Catalina y el Parque Nacional Coiba (UNESCO).',
    },
    highlights: [
      { en: 'Authentic Panamanian Heartland', es: 'Corazón Auténtico de Panamá' },
      { en: 'Santa Catalina & Coiba Access', es: 'Acceso a Santa Catalina y Coiba' },
      { en: 'Colonial & Republican Landmarks', es: 'Arquitectura Histórica' },
    ],
    tip: {
      en: 'Stop at Santiago Mall or downtown cafés for fresh Panamanian empanadas and chicheme before continuing 1.5 hours south to Santa Catalina’s world-class surf and Coiba diving.',
      es: 'Haz una parada en el centro para probar chicheme y empanadas antes de continuar 1.5 h hacia Santa Catalina y Coiba.',
    },
    history: [
      {
        en: 'Founded in the early 1600s (c. 1621) by settlers from Santa Fe and Montijo, Santiago de Veraguas became an important colonial crossroads for gold mining, ranching, and church administration across western Panama.',
        es: 'Fundada a principios del siglo XVII (c. 1621), Santiago de Veraguas se consolidó como punto clave del comercio, la ganadería y la vida colonial del interior.',
      },
      {
        en: 'In 1938, President Juan Demóstenes Arosemena inaugurated the landmark Escuela Normal Superior in Santiago—a magnificent Spanish-colonial revival campus that trained generations of Panamanian educators and earned Santiago its reputation as Panama’s "City of Teachers."',
        es: 'En 1938 se inauguró la emblemática Escuela Normal Juan Demóstenes Arosemena, joya arquitectónica que formó a generaciones de educadores y dio a Santiago fama nacional.',
      },
    ],
    industry: {
      en: 'Education and regional public services, cattle ranching, rice and sugarcane agriculture, retail commerce serving central Panama, and adventure tourism flowing south toward Santa Catalina and Coiba Island.',
      es: 'Educación, ganadería, agricultura (arroz y caña de azúcar), comercio regional y turismo de aventura hacia Santa Catalina e Isla Coiba.',
    },
    entertainment: [
      {
        name: { en: 'Escuela Normal Juan Demóstenes Arosemena & Cathedral', es: 'Escuela Normal y Catedral Santiago Apóstol' },
        detail: {
          en: 'Admire the grand arches and courtyards of the National Monument Normal School and visit the 18th-century Catedral de Santiago Apóstol overlooking Plaza San Juan de Dios.',
          es: 'Admira los arcos monumentales de la Escuela Normal y la histórica Catedral de Santiago Apóstol frente a la plaza central.',
        },
      },
      {
        name: { en: 'Coiba National Park & Santa Catalina (1.5 hrs south)', es: 'Parque Nacional Coiba y Santa Catalina' },
        detail: {
          en: 'Use Santiago as your base to reach Santa Catalina—Central America’s premier surf break and departure point for diving with manta rays, reef sharks, and turtles at UNESCO-protected Coiba Island.',
          es: 'Desde Santiago accede a Santa Catalina, famosa por sus olas de surf y excursiones de buceo a la reserva marina de Isla Coiba (UNESCO).',
        },
      },
      {
        name: { en: 'Santa Fe Highlands & Waterfalls (1 hr north)', es: 'Tierras Altas y Cascadas de Santa Fe' },
        detail: {
          en: 'Drive an hour north into cool misty mountains for organic coffee, orchid nurseries, river tubing, and uncrowded jungle waterfall hikes like Alto de Piedra.',
          es: 'A una hora al norte descubre montañas frescas, café orgánico, orquídeas y cascadas vírgenes en Santa Fe.',
        },
      },
      {
        name: { en: 'Parque Acuático & Local Fonda Cuisine', es: 'Fondas Tradicionales y Vida Local' },
        detail: {
          en: 'Experience genuine interiorano hospitality with slow-simmered sancocho, tamales, fresh queso blanco, and lively weekend música típica.',
          es: 'Disfruta la hospitalidad interiorana con sancocho, tamales, queso blanco fresco y música típica de fin de semana.',
        },
      },
    ],
    localEvents: [
      {
        name: { en: 'Feria de Veraguas (Soná / Santiago Regional Fairs)', es: 'Ferias de Veraguas y Exposiciones' },
        timing: { en: 'February – March (Dry Season)', es: 'Febrero – marzo (Temporada seca)' },
        description: {
          en: 'Dry-season agricultural showcases, horseback parades, folkloric pollera dancers, and accordion-driven música típica concerts across Veraguas.',
          es: 'Exhibiciones agropecuarias de verano, cabalgatas, conjuntos típicos y bailes de pollera en toda la provincia.',
        },
      },
      {
        name: { en: 'Fiestas Patronales de Santiago Apóstol', es: 'Fiestas Patronales de Santiago Apóstol' },
        timing: { en: 'July 25 (Annual)', es: '25 de julio (Anual)' },
        description: {
          en: 'Santiago’s biggest hometown celebration honoring Saint James with colorful street processions, fireworks, traditional cuisine, and live music.',
          es: 'La mayor celebración patronal de Santiago con procesiones, fuegos artificiales, gastronomía típica y conciertos.',
        },
      },
    ],
    gettingThere: {
      en: 'An easy ~3.5-hour drive west from Panama City along the 4-lane Pan-American Highway (crossing the Bridge of the Americas or Centennial Bridge), or frequent express coach buses from Albrook Terminal.',
      es: 'Un viaje cómodo de ~3.5 horas al oeste desde Ciudad de Panamá por la carretera Panamericana, o en bus expreso desde la Terminal de Albrook.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/39246086/pexels-photo-39246086.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Untouched Pacific beaches of Veraguas near Santa Catalina & Coiba',
          es: 'Playas vírgenes del Pacífico en Veraguas cerca de Santa Catalina y Coiba',
        },
        photographer: 'Bruno Storchi Bergmann',
        pexelsUrl: 'https://www.pexels.com/photo/serene-beach-with-fallen-tree-in-panama-39246086/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/11887252/pexels-photo-11887252.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Classic Spanish colonial church & palm-lined town square architecture',
          es: 'Clásica iglesia colonial española y plaza arbolada con palmeras',
        },
        photographer: 'Mehmet Turgut Kirkgoz',
        pexelsUrl: 'https://www.pexels.com/photo/facade-of-the-church-of-the-holy-trinity-trinidad-cuba-11887252/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/31356361/pexels-photo-31356361.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Emerald rainforest waterfalls of the Santa Fe highlands north of Santiago',
          es: 'Cascadas selváticas en las tierras altas de Santa Fe al norte de Santiago',
        },
        photographer: 'Galih Suryana Putra',
        pexelsUrl: 'https://www.pexels.com/photo/serene-waterfall-in-lush-forest-setting-31356361/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/38942924/pexels-photo-38942924.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Sunset surf sessions at nearby Santa Catalina, Veraguas',
          es: 'Sesiones de surf al atardecer en Santa Catalina, Veraguas',
        },
        photographer: 'Magda Ehlers',
        pexelsUrl: 'https://www.pexels.com/photo/surfers-at-sunset-riding-the-waves-38942924/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/6981400/6981400-hd_1280_720_25fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/6981400/pexels-photo-6981400.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'HD video of lush tropical waterfalls in the jungle highlands',
          es: 'Video HD de cascadas tropicales en las montañas selváticas',
        },
        photographer: 'Mikhail Nilov',
        pexelsUrl: 'https://www.pexels.com/video/scenic-view-of-a-waterfalls-in-a-jungle-6981400/',
        durationSeconds: 24,
      },
    ],
  },
  {
    slug: 'panama-city-malls',
    title: { en: 'Best Malls in Panama City', es: 'Mejores Malls en Ciudad de Panamá' },
    category: { en: 'Shopping, Dining & AC Escape', es: 'Compras, Gastronomía y Cine' },
    region: { en: 'Panama City · Punta Pacífica, Albrook & Costa del Este', es: 'Ciudad de Panamá · Punta Pacífica, Albrook y Costa del Este' },
    distanceFromCity: { en: '10–25 min Uber from Casco Viejo', es: '10–25 min en Uber desde Casco Viejo' },
    idealStay: { en: '2–4 hours (great midday escape)', es: '2–4 horas (ideal al mediodía)' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Multiplaza+Panama+City',
    summary: {
      en: 'Panama City is Latin America’s premier shopping hub—pairing gleaming luxury malls like Multiplaza Pacific and Town Center Costa del Este with mega-sized Albrook Mall for designer fashion, forgotten wedding attire, VIP cinemas, and air-conditioned afternoon dining.',
      es: 'La Ciudad de Panamá es la capital de compras de Latinoamérica: combina malls de lujo como Multiplaza Pacific y Town Center Costa del Este con el gigantesco Albrook Mall para moda, ropa de boda de último minuto, cines VIP y gastronomía.',
    },
    highlights: [
      { en: 'Multiplaza Luxury Avenue', es: 'Multiplaza Luxury Avenue' },
      { en: 'Albrook Mega-Mall (700+ Stores)', es: 'Albrook Mall (+700 Tiendas)' },
      { en: 'Town Center Costa del Este', es: 'Town Center Costa del Este' },
    ],
    tip: {
      en: 'Need a last-minute dress shoe, linen shirt, or steamer before the wedding? Multiplaza (15 min from Casco Viejo) and Albrook Mall (12 min) have everything under one cool roof.',
      es: '¿Necesitas zapatos, camisa de lino o un retoque de último minuto antes de la boda? Multiplaza y Albrook Mall están a solo 12–15 minutos del Casco Viejo.',
    },
    history: [
      {
        en: 'Thanks to Panama’s century-old role as a global maritime crossroads, low import tariffs, and the U.S. Dollar economy, Panama City evolved into a magnet for regional shoppers traveling from across Central and South America.',
        es: 'Gracias al papel histórico de Panamá como centro comercial global, bajos aranceles y economía dolarizada, la ciudad se convirtió en el principal destino de compras de la región.',
      },
      {
        en: 'Built on the grounds of the former U.S. Albrook Air Force Station in 2003, Albrook Mall became one of the largest shopping centers in the Americas, while Multiplaza Pacific (2004) and open-air Town Center Costa del Este (2018) elevated the city’s luxury and dining scene.',
        es: 'Construido sobre la antigua base aérea de Albrook en 2003, Albrook Mall se convirtió en uno de los centros comerciales más grandes de América, complementado por Multiplaza Pacific y Town Center Costa del Este.',
      },
    ],
    industry: {
      en: 'International retail, luxury fashion houses, duty-free distribution linked to the Colón Free Zone, hospitality, banking, and family entertainment.',
      es: 'Comercio minorista internacional, casas de moda de lujo, distribución regional vinculada a la Zona Libre de Colón, hotelería y entretenimiento.',
    },
    entertainment: [
      {
        name: { en: 'Multiplaza Pacific (Best for Luxury & Upscale Dining)', es: 'Multiplaza Pacific (Lujo y Gastronomía)' },
        detail: {
          en: 'Panama’s premier upscale mall in Punta Pacífica featuring Luxury Avenue (Cartier, Louis Vuitton, Tiffany, Hermes), Zara, Sephora, lively terrace restaurants, and Cinépolis VIP.',
          es: 'El mall de lujo más famoso de Panamá con Luxury Avenue (Cartier, Louis Vuitton, Tiffany), Zara, Sephora, terrazas gastronómicas y Cinépolis VIP.',
        },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Multiplaza+Pacific+Panama+City',
      },
      {
        name: { en: 'Albrook Mall (Largest Mall in Central America)', es: 'Albrook Mall (El Más Grande de Centroamérica)' },
        detail: {
          en: 'Over 700 stores organized into animal-themed corridors (Dinosaur, Penguin, Koala), huge food courts, bowling, arcades, and direct access to Panama’s Metro and national bus terminal.',
          es: 'Más de 700 tiendas organizadas en pasillos temáticos de animales, amplios food courts, boliche y conexión directa con el Metro.',
        },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Albrook+Mall+Panama+City',
      },
      {
        name: { en: 'Town Center Costa del Este (Modern Open-Air Plaza)', es: 'Town Center Costa del Este (Plaza Moderna)' },
        detail: {
          en: 'Breezy indoor-outdoor lifestyle center 20 minutes east with trendy restaurants, rooftop bars, boutique shopping, craft coffee, and luxury Cinépolis screens.',
          es: 'Centro comercial moderno semiabierto con restaurantes de moda, boutiques, cafés de especialidad y salas Cinépolis VIP.',
        },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Town+Center+Costa+del+Este+Panama',
      },
      {
        name: { en: 'Soho City Center & Altaplaza Mall', es: 'Soho City Center y Altaplaza Mall' },
        detail: {
          en: 'Soho (Calle 50) offers a sleek, quiet luxury gallery and gourmet food hall in the banking district; Altaplaza (Centennial) is bright, modern, and popular for cinema nights and dining.',
          es: 'Soho (Calle 50) destaca por su ambiente elegante y gastronomía en el área bancaria; Altaplaza ofrece un espacio moderno con cines y restaurantes.',
        },
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Soho+City+Center+Panama+City',
      },
    ],
    localEvents: [
      {
        name: { en: 'Panama Black Weekend & Dry-Season Sales', es: 'Panama Black Weekend y Temporada de Descuentos' },
        timing: { en: 'September (Black Weekend) & Jan–Feb Clearance Sales', es: 'Septiembre y rebajas de enero–febrero' },
        description: {
          en: 'Major nationwide shopping festivals offering deep discounts across Multiplaza, Albrook Mall, Town Center, and Altaplaza, plus weekend pop-up artisan markets.',
          es: 'Grandes jornadas de descuentos en los principales malls de la ciudad, además de bazares y mercados artesanales de fin de semana.',
        },
      },
      {
        name: { en: 'Weekend Live Music, Fashion Pop-Ups & Food Markets', es: 'Música en Vivo y Mercados Gastronómicos' },
        timing: { en: 'Fridays – Sundays (Year-round)', es: 'Viernes a domingo (Todo el año)' },
        description: {
          en: 'Multiplaza’s Plaza del Sol and Town Center Costa del Este regularly host acoustic music, Panamanian designer pop-ups, and family cultural showcases.',
          es: 'La Plaza del Sol en Multiplaza y Town Center organizan música acústica, pop-ups de diseñadores panameños y eventos culturales.',
        },
      },
    ],
    gettingThere: {
      en: 'Uber is fast and affordable from Casco Viejo: ~12 min ($4–$6) to Albrook Mall, ~15 min ($6–$9) to Multiplaza or Soho, and ~20–25 min ($9–$14) to Town Center Costa del Este.',
      es: 'Uber es rápido y económico desde el Casco Viejo: ~12 min a Albrook Mall, ~15 min a Multiplaza o Soho y ~20–25 min a Town Center Costa del Este.',
    },
    media: [
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/19335728/pexels-photo-19335728.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Sunlit glass-ceiling luxury shopping gallery & upscale boutiques',
          es: 'Galería comercial de lujo con techo de cristal y boutiques exclusivas',
        },
        photographer: 'Masood Aslami',
        pexelsUrl: 'https://www.pexels.com/photo/interior-of-modern-shopping-mall-19335728/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/14840760/pexels-photo-14840760.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Panama City’s gleaming Punta Pacífica & Costa del Este shopping district',
          es: 'El moderno distrito comercial de Punta Pacífica y Costa del Este',
        },
        photographer: 'Luis Quintero',
        pexelsUrl: 'https://www.pexels.com/photo/aerial-shot-of-panama-city-in-panama-14840760/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/37274790/pexels-photo-37274790.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Air-conditioned multi-level atrium & dining promenades',
          es: 'Amplio atrio climatizado de varios niveles y restaurantes',
        },
        photographer: 'Tasso Mitsarakis',
        pexelsUrl: 'https://www.pexels.com/photo/modern-shopping-mall-interior-with-glass-roof-37274790/',
      },
      {
        type: 'image',
        url: 'https://images.pexels.com/photos/2861655/pexels-photo-2861655.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        caption: {
          en: 'Designer storefronts, VIP cinemas, and effortless wedding attire shopping',
          es: 'Tiendas de diseñador, cines VIP y compras cómodas para la boda',
        },
        photographer: 'Magda Ehlers',
        pexelsUrl: 'https://www.pexels.com/photo/photo-of-shopping-mall-2861655/',
      },
      {
        type: 'video',
        url: 'https://videos.pexels.com/video-files/28925823/12518996_1280_720_60fps.mp4',
        posterUrl: 'https://images.pexels.com/videos/28925823/bazaar-shopping-busy-mall-entertainment-korat-28925823.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
        caption: {
          en: 'HD video walkthrough of a bustling multi-level modern mall',
          es: 'Video HD recorriendo un moderno centro comercial de varios niveles',
        },
        photographer: 'LayG Traveller',
        pexelsUrl: 'https://www.pexels.com/video/vibrant-multi-level-shopping-mall-in-thailand-28925823/',
        durationSeconds: 7,
      },
    ],
  },
];

export function getDestinationBySlug(slug: string): PanamaDestination | undefined {
  return PANAMA_DESTINATIONS.find((dest) => dest.slug === slug);
}
