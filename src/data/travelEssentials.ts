import { LocalizedText } from './wedding';

export interface EssentialPhoto {
  id: string;
  url: string;
  label: LocalizedText;
  caption: LocalizedText;
  photographer: string;
  pexelsUrl: string;
}

export interface EssentialStat {
  value: string;
  label: LocalizedText;
}

export interface EssentialDetailBlock {
  title: LocalizedText;
  items: LocalizedText[];
}

export interface TravelEssentialGuide {
  id: 'weather' | 'currency' | 'passport';
  eyebrow: LocalizedText;
  title: LocalizedText;
  intro: LocalizedText;
  stats: EssentialStat[];
  photos: EssentialPhoto[];
  details: EssentialDetailBlock[];
  tip: LocalizedText;
}

export const TRAVEL_ESSENTIAL_GUIDES: TravelEssentialGuide[] = [
  {
    id: 'weather',
    eyebrow: {
      en: 'April Climate & Packing Guide',
      es: 'Clima en Abril y Qué Empacar',
    },
    title: {
      en: 'April Weather & What to Expect',
      es: 'El Clima en Abril y Qué Esperar',
    },
    intro: {
      en: 'Our tentative celebration is April 10, 2028 — over a year away, so there is no rush to pack or book yet. April sits at the warm, golden end of Panama’s dry season (verano) transitioning into the lush green season, offering sunny skies, ocean breezes, and balmy tropical evenings.',
      es: 'Nuestra fecha tentativa es el 10 de abril de 2028 — falta más de un año, así que no hay prisa. Abril marca el cierre soleado de la temporada seca (verano) en Panamá, con cielos luminosos, brisa marina y noches tropicales cálidas.',
    },
    stats: [
      {
        value: '88°–90°F',
        label: { en: 'Avg High (31°–32°C)', es: 'Máxima Prom. (31°–32°C)' },
      },
      {
        value: '75°–77°F',
        label: { en: 'Warm Evenings (24°–25°C)', es: 'Noches (24°–25°C)' },
      },
      {
        value: '~80%',
        label: { en: 'Tropical Humidity', es: 'Humedad Tropical' },
      },
      {
        value: 'Late Verano',
        label: { en: 'Dry-to-Green Transition', es: 'Fin de Temporada Seca' },
      },
    ],
    photos: [
      {
        id: 'weather-sun',
        url: 'https://images.pexels.com/photos/6910147/pexels-photo-6910147.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Sunny Tropical Skies', es: 'Días Soleados Tropicales' },
        caption: {
          en: 'Bright sunny mornings and early afternoons are typical in early April across Panama City.',
          es: 'Mañanas y tardes soleadas y luminosas son lo habitual a principios de abril en Ciudad de Panamá.',
        },
        photographer: 'alexandre saraiva carniato',
        pexelsUrl:
          'https://www.pexels.com/photo/green-palm-trees-near-sea-6910147/',
      },
      {
        id: 'weather-evenings',
        url: 'https://images.pexels.com/photos/27176323/pexels-photo-27176323.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Warm Coastal Evenings', es: 'Atardeceres y Noches Cálidas' },
        caption: {
          en: 'Sunset breezes bring comfortable mid-70s°F evenings — ideal for outdoor rooftops and courtyard dining.',
          es: 'La brisa marina ofrece noches agradables (~24°C), ideales para terrazas y cenas al aire libre.',
        },
        photographer: 'Helena Lopes',
        pexelsUrl:
          'https://www.pexels.com/photo/refreshing-cocktails-by-the-pool-at-sunset-27176323/',
      },
      {
        id: 'weather-showers',
        url: 'https://images.pexels.com/photos/11335150/pexels-photo-11335150.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Passing Afternoon Showers', es: 'Lloviznas Pasajeras' },
        caption: {
          en: 'Later in April, occasional brief tropical showers cool things off for 15–30 minutes before the sun returns.',
          es: 'Hacia finales de abril pueden aparecer lluvias breves de 15–30 min que refrescan el ambiente.',
        },
        photographer: 'Alexey Demidov',
        pexelsUrl:
          'https://www.pexels.com/photo/water-droplets-on-green-leaf-11335150/',
      },
    ],
    details: [
      {
        title: { en: 'What April Feels Like', es: 'Cómo Se Siente Abril' },
        items: [
          {
            en: 'Early April stays mostly sunny and dry; brief afternoon showers grow more common late in the month.',
            es: 'Principios de abril suele ser soleado y seco; las lluvias breves vespertinas aumentan hacia fin de mes.',
          },
          {
            en: 'Humidity hovers near 80%, so afternoons can feel like the low-to-mid 90s°F.',
            es: 'La humedad ronda el 80%, por lo que la sensación térmica en la tarde puede superar los 33°C.',
          },
          {
            en: 'UV index is strong near the equator — midday shade, hats, and hydration make exploring easy.',
            es: 'El sol ecuatorial es intenso: sombrero, sombra al mediodía e hidratación ayudan muchísimo.',
          },
        ],
      },
      {
        title: { en: 'What to Pack for the Wedding', es: 'Qué Empacar para la Boda' },
        items: [
          {
            en: 'Breathable linen, silk, chiffon, or cotton outfits for Tropical Formal & Resort Casual events.',
            es: 'Telas frescas como lino, seda, gasa o algodón para eventos Formal Tropical y Resort Casual.',
          },
          {
            en: 'Block heels, wedges, dressy flats, or loafers — Casco Viejo’s charming streets are historic cobblestones.',
            es: 'Tacón ancho, cuñas, sandalias elegantes o mocasines cómodos para las calles empedradas del Casco Viejo.',
          },
          {
            en: 'Sunglasses, reef-safe SPF 30+ sunscreen, and a light swimsuit for hotel pools or island day trips.',
            es: 'Gafas de sol, protector solar SPF 30+ biodegradable y traje de baño para piscinas o islas.',
          },
        ],
      },
      {
        title: { en: 'Smart Extras & Side Trips', es: 'Extras Útiles y Excursiones' },
        items: [
          {
            en: 'Tuck a compact travel umbrella into your day bag just in case a quick tropical shower rolls through.',
            es: 'Lleva un paraguas compacto en tu bolso por si cae un chubasco tropical pasajero.',
          },
          {
            en: 'Bring a light shawl or blazer — Panama City malls, taxis, and hotels keep air conditioning brisk!',
            es: 'Empaca un chal o chaqueta ligera: los malls, taxis y hoteles suelen tener aire acondicionado fuerte.',
          },
          {
            en: 'Heading to Boquete’s coffee highlands? Pack a light fleece for crisp ~68°F (20°C) mountain mornings.',
            es: 'Si visitas Boquete, lleva un abrigo ligero para mañanas frescas de montaña (~20°C).',
          },
        ],
      },
    ],
    tip: {
      en: 'Insider Tip: Most hotels and Casco Viejo restaurants move seamlessly between open-air courtyards and cool A/C lounges — breathable layers keep you comfortable all day and night.',
      es: 'Consejo Local: La mayoría de los hoteles y restaurantes combinan patios al aire libre con salones con A/C; vestir en capas frescas es la clave.',
    },
  },
  {
    id: 'currency',
    eyebrow: {
      en: 'Money, Time Zone & Power',
      es: 'Moneda, Hora y Electricidad',
    },
    title: {
      en: 'Currency, Payments & Daily Essentials',
      es: 'Moneda, Pagos y Datos Prácticos',
    },
    intro: {
      en: 'Traveling from Rhode Island or anywhere in the U.S. is remarkably simple: Panama uses the U.S. Dollar as everyday paper currency, plugs are identical to U.S. outlets, and the clock barely changes.',
      es: 'Viajar a Panamá es comodísimo: el país usa el Dólar Estadounidense (USD) en billetes, los enchufes son iguales a los de EE. UU. y la diferencia horaria es mínima.',
    },
    stats: [
      {
        value: 'USD $',
        label: { en: '1:1 With Balboa (B/.)', es: '1:1 Con el Balboa (B/.)' },
      },
      {
        value: 'UTC-5',
        label: { en: '1 hr Behind EDT in April', es: '1 h Menos Que EDT en Abril' },
      },
      {
        value: '7% ITBMS',
        label: { en: 'Standard Sales Tax', es: 'Impuesto de Ventas' },
      },
      {
        value: '120V',
        label: { en: 'Standard U.S. Plugs (A/B)', es: 'Enchufes Tipo A/B (EE. UU.)' },
      },
    ],
    photos: [
      {
        id: 'currency-usd',
        url: 'https://images.pexels.com/photos/40222112/pexels-photo-40222112.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'U.S. Dollar Bills', es: 'Billetes de Dólar (USD)' },
        caption: {
          en: 'No currency exchange needed — regular U.S. $1, $5, $10, and $20 bills are accepted everywhere.',
          es: 'No necesitas cambiar divisas: los billetes de USD $1, $5, $10 y $20 se aceptan en todo el país.',
        },
        photographer: 'DΛVΞ GΛRCIΛ',
        pexelsUrl:
          'https://www.pexels.com/photo/closeup-of-stacked-us-dollar-banknotes-40222112/',
      },
      {
        id: 'currency-coins',
        url: 'https://images.pexels.com/photos/8442429/pexels-photo-8442429.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Balboa & Gold $1 Coins', es: 'Monedas de Balboa y $1' },
        caption: {
          en: 'Panamanian Balboa coins circulate alongside U.S. coins at 1:1 value — including the gold $1 “Martinelli” coin.',
          es: 'Las monedas panameñas circulan 1:1 junto con las de EE. UU., incluyendo la popular moneda dorada de $1.',
        },
        photographer: 'Zlaťáky.cz',
        pexelsUrl:
          'https://www.pexels.com/photo/close-up-photo-of-gold-round-coins-8442429/',
      },
      {
        id: 'currency-card',
        url: 'https://images.pexels.com/photos/11344562/pexels-photo-11344562.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Cards & Tap-to-Pay', es: 'Tarjetas y Pago Sin Contacto' },
        caption: {
          en: 'Visa, Mastercard, and Apple Pay are widely accepted in hotels, malls, Uber, and Casco Viejo restaurants.',
          es: 'Visa, Mastercard y Apple Pay se aceptan ampliamente en hoteles, malls, Uber y restaurantes.',
        },
        photographer: 'Towfiqu barbhuiya',
        pexelsUrl:
          'https://www.pexels.com/photo/close-up-shot-of-a-point-of-sale-machine-11344562/',
      },
    ],
    details: [
      {
        title: { en: 'Dollars & Panamanian Balboas', es: 'Dólares y Balboas' },
        items: [
          {
            en: 'Panama has used the U.S. Dollar since 1904 at a fixed 1:1 peg with the Panamanian Balboa (B/.).',
            es: 'Panamá utiliza el Dólar desde 1904 en paridad fija 1:1 con el Balboa (B/.).',
          },
          {
            en: 'There are no Balboa paper bills — ATMs dispense crisp U.S. dollars.',
            es: 'No existen billetes de Balboa: los cajeros automáticos entregan billetes USD.',
          },
          {
            en: 'Local coins match U.S. sizes (1¢, 5¢, 10¢, 25¢, $1). Spend Balboa coins before flying home since U.S. banks won’t exchange them.',
            es: 'Las monedas locales tienen el mismo tamaño y valor; gasta tus monedas panameñas antes de regresar.',
          },
        ],
      },
      {
        title: { en: 'Cards, Small Bills & Tipping', es: 'Tarjetas, Efectivo y Propinas' },
        items: [
          {
            en: 'Carry small crisp bills ($1s, $5s, $10s, $20s) for street taxis, mola crafts, and San Blas island fees — $50s/$100s can be hard to break.',
            es: 'Lleva billetes pequeños ($1, $5, $10, $20) para taxis, artesanías y excursiones; los de $50 o $100 son difíciles de cambiar.',
          },
          {
            en: 'Standard restaurant tipping is 10% for good service (check receipts to see if “propina sugerida” is listed).',
            es: 'La propina habitual en restaurantes es 10% (revisa la factura para confirmar si ya aparece como sugerida).',
          },
          {
            en: 'Sales tax (ITBMS) is 7% on most items and 10% on alcohol and hotel stays.',
            es: 'El impuesto ITBMS es 7% en compras generales y 10% en alcohol y hospedaje.',
          },
        ],
      },
      {
        title: { en: 'Time Zone, Power & Water', es: 'Hora, Enchufes y Agua' },
        items: [
          {
            en: 'Panama stays on UTC-5 year-round (no daylight saving) — matching EST in winter and just 1 hour behind Providence EDT in April.',
            es: 'Panamá mantiene UTC-5 todo el año: igual a EST en invierno y solo 1 hora menos que EDT en abril.',
          },
          {
            en: 'Electrical outlets are standard U.S. 120V Type A/B — no travel adapter or voltage converter required.',
            es: 'Los enchufes son estándar estadounidense 120V (Tipo A/B): no requieres adaptador.',
          },
          {
            en: 'Tap water in Panama City is treated and safe to drink; stick to bottled water when visiting outer islands.',
            es: 'El agua potable en Ciudad de Panamá es segura; en islas y zonas rurales prefiere agua embotellada.',
          },
        ],
      },
    ],
    tip: {
      en: 'Insider Tip: Notify your bank before traveling (or turn on mobile card alerts) so international tap-to-pay and Uber charges go through smoothly with zero holds.',
      es: 'Consejo Local: Avisa a tu banco antes de viajar o activa las notificaciones de tu tarjeta para que tus pagos en Panamá funcionen sin bloqueos.',
    },
  },
  {
    id: 'passport',
    eyebrow: {
      en: 'Immigration & Customs Procedures',
      es: 'Migración, Pasaporte y Aduana',
    },
    title: {
      en: 'Passport & Entry Requirements',
      es: 'Requisitos de Pasaporte y Entrada',
    },
    intro: {
      en: 'Entering Panama as a U.S. citizen is smooth and visa-free. Having your documents organized ahead of time makes gliding through Migración and Customs at Tocumen (PTY) effortless.',
      es: 'Ingresar a Panamá como ciudadano estadounidense es ágil y sin visa. Llevar tus documentos organizados facilita pasar rápidamente por Migración y Aduana en Tocumen (PTY).',
    },
    stats: [
      {
        value: '180 Days',
        label: { en: 'Visa-Free · U.S. Citizens', es: 'Sin Visa · Ciudadanos EE. UU.' },
      },
      {
        value: '6 Months',
        label: { en: 'Recommended Validity', es: 'Vigencia Recomendada' },
      },
      {
        value: '$500',
        label: { en: 'Proof of Funds Rule', es: 'Solvencia Económica' },
      },
      {
        value: '$10,000',
        label: { en: 'Cash Declaration Limit', es: 'Límite Sin Declarar' },
      },
    ],
    photos: [
      {
        id: 'passport-book',
        url: 'https://images.pexels.com/photos/32227477/pexels-photo-32227477.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'U.S. Passport Book', es: 'Libreta de Pasaporte' },
        caption: {
          en: 'A physical U.S. passport book is required for all international flights (Passport Cards are not accepted).',
          es: 'Se requiere pasaporte físico vigente para volar internacionalmente (no sirve la Passport Card).',
        },
        photographer: 'DΛVΞ GΛRCIΛ',
        pexelsUrl:
          'https://www.pexels.com/photo/us-passport-with-travel-essentials-on-airline-seat-32227477/',
      },
      {
        id: 'passport-stamp',
        url: 'https://images.pexels.com/photos/4922356/pexels-photo-4922356.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Immigration & Entry Stamp', es: 'Migración y Sello de Entrada' },
        caption: {
          en: 'Be sure an immigration officer stamps your passport on arrival and keep at least one blank visa page open.',
          es: 'Verifica que el oficial estampe tu sello de entrada al llegar y lleva al menos una página libre.',
        },
        photographer: 'Ekaterina Belinskaya',
        pexelsUrl:
          'https://www.pexels.com/photo/person-holding-an-opened-passport-4922356/',
      },
      {
        id: 'passport-customs',
        url: 'https://images.pexels.com/photos/3693017/pexels-photo-3693017.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        label: { en: 'Baggage Claim & Customs', es: 'Equipaje y Aduana' },
        caption: {
          en: 'After picking up your luggage, breeze through customs — declare only if carrying over US$10,000 in cash.',
          es: 'Tras recoger tu equipaje pasarás por aduana; solo declara si llevas más de US$10,000 en efectivo.',
        },
        photographer: 'Markus Winkler',
        pexelsUrl:
          'https://www.pexels.com/photo/a-luggage-conveyor-inside-airport-3693017/',
      },
    ],
    details: [
      {
        title: { en: 'Before You Fly Checklist', es: 'Lista Antes de Volar' },
        items: [
          {
            en: 'Carry a valid U.S. passport book — U.S. Passport Cards cannot be used for international air travel.',
            es: 'Lleva tu libreta de pasaporte vigente; la Passport Card no es válida para vuelos internacionales.',
          },
          {
            en: 'Panama legally requires 3+ months validity, but airlines strongly recommend 6+ months plus 1 blank stamp page.',
            es: 'Panamá exige 3+ meses de vigencia, pero las aerolíneas recomiendan 6+ meses y una página libre.',
          },
          {
            en: 'Keep your return or onward flight confirmation and hotel address handy (digital or printed).',
            es: 'Ten a mano tu boleto de regreso y la dirección de tu hotel (en el celular o impreso).',
          },
        ],
      },
      {
        title: { en: 'At Immigration (Migración · PTY)', es: 'En Migración (PTY)' },
        items: [
          {
            en: 'U.S. citizens enter visa-free for up to 180 days; check for your entry stamp before leaving the booth.',
            es: 'Los ciudadanos de EE. UU. ingresan sin visa hasta 180 días; revisa tu sello antes de retirarte.',
          },
          {
            en: 'First-time arrivals complete a quick biometric photo and fingerprint scan at the counter.',
            es: 'Al ingresar se toma una fotografía biométrica y huella dactilar rápida en ventanilla.',
          },
          {
            en: 'Proof of funds rule: Panama requires access to at least US$500 (a major credit card, bank app, or cash qualifies if asked).',
            es: 'Solvencia económica: se exige demostrar al menos US$500 (basta con tarjeta de crédito, app bancaria o efectivo).',
          },
        ],
      },
      {
        title: { en: 'Customs & Local Travel Tips', es: 'Aduana y Consejos en Panamá' },
        items: [
          {
            en: 'Complete the traveler customs declaration if prompted by your airline or airport signage.',
            es: 'Completa la declaración de aduana electrónica o física si te la solicitan al llegar.',
          },
          {
            en: 'Only cash or valuables over US$10,000 must be declared; avoid packing fresh fruit, meats, or plants.',
            es: 'Solo debes declarar efectivo mayor a US$10,000; evita traer frutas frescas, carnes o plantas.',
          },
          {
            en: 'Planning a San Blas (Guna Yala) day trip? Bring your physical passport — it is required at the border checkpoint! Emergency: 911.',
            es: '¿Vas a San Blas? Lleva tu pasaporte físico (obligatorio en el retén de Guna Yala). Emergencias: 911.',
          },
        ],
      },
    ],
    tip: {
      en: 'Insider Tip: Non-U.S. passport holders should verify visa requirements with their nearest Panamanian consulate well before travel. Save a clear photo of your passport ID page on your phone.',
      es: 'Consejo Local: Invitados con pasaporte distinto al de EE. UU. deben verificar si requieren visa. Guarda una foto legible de la página principal de tu pasaporte en tu celular.',
    },
  },
];
