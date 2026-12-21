import { useEffect, useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { Language, UI_COPY, WEDDING_CONFIG } from '../data/wedding';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
}

export function Navbar({ lang, onToggleLang }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#story', label: UI_COPY.nav.story[lang] },
    { href: '#weekend', label: UI_COPY.nav.weekend[lang] },
    { href: '#travel', label: UI_COPY.nav.travel[lang] },
    { href: '#gallery', label: UI_COPY.nav.gallery[lang] },
    { href: '#registry', label: lang === 'en' ? 'Registry' : 'Regalos' },
    { href: '#updates', label: UI_COPY.nav.updates[lang] },
    { href: '#faq', label: UI_COPY.nav.faq[lang] },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-ivory/95 text-ink shadow-sm backdrop-blur-md border-b border-sand-dark/60'
          : 'bg-gradient-to-b from-palm/70 via-palm/30 to-transparent text-ivory'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a
          href="#top"
          className="font-serif text-xl tracking-[0.18em] uppercase transition-opacity hover:opacity-80"
        >
          {WEDDING_CONFIG.monogram}
        </a>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:text-gold"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle language"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors ${
              scrolled
                ? 'border-sand-dark text-stone hover:border-palm hover:text-palm'
                : 'border-ivory/35 text-ivory/90 hover:border-ivory hover:text-ivory'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'ES' : 'EN'}</span>
          </button>

          <a
            href="#rsvp"
            className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
              scrolled
                ? 'bg-palm text-ivory hover:bg-palm-light'
                : 'bg-ivory text-palm hover:bg-sand'
            }`}
          >
            {UI_COPY.nav.rsvp[lang]}
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle language"
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider ${
              scrolled || mobileOpen
                ? 'border-sand-dark text-ink'
                : 'border-ivory/40 text-ivory'
            }`}
          >
            <Globe className="h-3 w-3" />
            {lang === 'en' ? 'ES' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="p-2"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-sand-dark/60 bg-ivory px-6 py-6 lg:hidden">
          <nav className="flex flex-col gap-4">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium uppercase tracking-[0.16em] text-ink hover:text-gold"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#rsvp"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center rounded-full bg-palm px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory"
            >
              {UI_COPY.nav.rsvp[lang]}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
