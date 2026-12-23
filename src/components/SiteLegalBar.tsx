import { Language } from '../data/wedding';

interface SiteLegalBarProps {
  lang?: Language;
  variant?: 'dark' | 'light' | 'translucent';
  className?: string;
}

export function SiteLegalBar({
  lang = 'en',
  variant = 'dark',
  className = '',
}: SiteLegalBarProps) {
  const isEs = lang === 'es';

  const textTone =
    variant === 'light'
      ? 'text-stone'
      : variant === 'translucent'
      ? 'text-ivory/80'
      : 'text-ivory/75';

  const subtleTone =
    variant === 'light'
      ? 'text-stone/85'
      : variant === 'translucent'
      ? 'text-ivory/70'
      : 'text-ivory/60';

  const linkTone =
    variant === 'light'
      ? 'font-semibold text-palm underline decoration-gold/70 underline-offset-2 transition-colors hover:text-coral-600'
      : 'font-semibold text-gold-light underline decoration-gold-light/60 underline-offset-2 transition-colors hover:text-white';

  const dividerTone =
    variant === 'light'
      ? 'border-sand-dark'
      : variant === 'translucent'
      ? 'border-ivory/20'
      : 'border-white/10';

  return (
    <div className={`border-t ${dividerTone} ${textTone} ${className}`}>
      <div className="mx-auto max-w-6xl space-y-2.5 px-6 py-5 text-center sm:text-left">
        <div className="flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
          <p>
            {isEs
              ? '© 2026–2028 Allison y Ryan · panamawedding2028.com. Todos los derechos reservados.'
              : '© 2026–2028 Allison & Ryan · panamawedding2028.com. All rights reserved.'}
          </p>
          <p>
            {isEs ? 'Creado por: ' : 'Created by: '}
            <a
              href="https://webdesignofmiami.com"
              target="_blank"
              rel="noopener noreferrer"
              className={linkTone}
            >
              webdesignofmiami.com
            </a>
          </p>
        </div>

        <p className={`text-[11px] leading-relaxed ${subtleTone}`}>
          {isEs
            ? 'Sitio web privado exclusivo para familiares y amigos invitados. Los horarios de eventos, tarifas de hoteles, datos del aeropuerto e información de viaje y entrada se ofrecen únicamente con fines informativos y están sujetos a cambios sin previo aviso; confirma siempre reservaciones y requisitos directamente con aerolíneas, hoteles y autoridades oficiales. Fotografías y videos representativos cortesía de Pexels.'
            : 'Private website for invited family & friends only. Event schedules, hotel rates, airport details, and travel or entry information are provided for general informational purposes and are subject to change without notice; please confirm reservations and travel requirements directly with airlines, hotels, and official authorities. Representative photography and video courtesy of Pexels.'}
        </p>
      </div>
    </div>
  );
}
