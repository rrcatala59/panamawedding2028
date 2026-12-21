import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { Language } from '../data/wedding';
import { fetchSiteBanner, SiteBannerRow } from '../lib/householdApi';

const DISMISS_KEY = 'panamawedding2028_banner_dismissed_at';
const DISMISS_TTL_MS = 1000 * 60 * 60 * 12;

export function AnnouncementBanner({ lang }: { lang: Language }) {
  const [banner, setBanner] = useState<SiteBannerRow | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSiteBanner().then((row) => {
      if (active) setBanner(row);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DISMISS_KEY);
      if (raw && Date.now() - Number(raw) < DISMISS_TTL_MS) {
        setDismissed(true);
      }
    } catch {
      // private mode — just show the banner
    }
  }, []);

  if (!banner || !banner.enabled || dismissed) return null;

  const message = lang === 'es' ? banner.message_es : banner.message_en;
  if (!message) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative z-50 bg-terracotta px-10 py-2.5 text-center text-xs font-medium tracking-wide text-ivory sm:text-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2.5 px-6">
        <Megaphone className="h-4 w-4 shrink-0 text-gold-light" />
        <p className="leading-snug">
          {message}
          {banner.link_url && (
            <a
              href={banner.link_url}
              className="ml-2 font-semibold uppercase tracking-wider underline decoration-gold-light/70 underline-offset-2 hover:text-gold-light"
            >
              {banner.link_label || (lang === 'en' ? 'Learn more' : 'Ver más')}
            </a>
          )}
        </p>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ivory/70 transition-colors hover:bg-ivory/15 hover:text-ivory"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
