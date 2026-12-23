import { ArrowUp, Lock, LogOut, Mail } from 'lucide-react';
import { Language, WEDDING_CONFIG } from '../data/wedding';
import { SiteLegalBar } from './SiteLegalBar';

interface FooterProps {
  lang: Language;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onSignOut: () => void;
}

export function Footer({ lang, isAdmin, onOpenAdmin, onSignOut }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#14324A] py-14 text-ivory/85">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-serif text-2xl tracking-[0.16em] text-ivory">
            {WEDDING_CONFIG.couple.display}
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gold-light">
            {WEDDING_CONFIG.weekendDisplay[lang]} · {WEDDING_CONFIG.domain}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs tracking-wider">
          <a
            href={`mailto:${WEDDING_CONFIG.email}`}
            className="inline-flex items-center gap-1.5 text-ivory/80 transition-colors hover:text-gold-light"
          >
            <Mail className="h-3.5 w-3.5" />
            {WEDDING_CONFIG.email}
          </a>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory/75 transition-colors hover:border-gold-light hover:text-gold-light"
            >
              <Lock className="h-3 w-3" />
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory/75 transition-colors hover:border-gold-light hover:text-gold-light"
          >
            <LogOut className="h-3 w-3" />
            {lang === 'en' ? 'Sign Out' : 'Salir'}
          </button>

          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory/90 transition-colors hover:border-gold-light hover:text-gold-light"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            {lang === 'en' ? 'Back to Top' : 'Subir'}
          </a>
        </div>
      </div>

      <div className="mt-8">
        <SiteLegalBar lang={lang} variant="dark" />
      </div>
    </footer>
  );
}
