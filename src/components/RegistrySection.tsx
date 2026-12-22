import { useEffect, useState } from 'react';
import { ExternalLink, Gift, Heart, Plane } from 'lucide-react';
import { Language } from '../data/wedding';
import { fetchRegistryItems, RegistryItemRow } from '../lib/householdApi';

interface RegistrySectionProps {
  lang: Language;
}

export function RegistrySection({ lang }: RegistrySectionProps) {
  const [items, setItems] = useState<RegistryItemRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchRegistryItems().then((rows) => {
      if (active) {
        setItems(rows);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  return (
    <section id="registry" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            {t('Registry', 'Mes de Regalos')}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
            {t('Registry Hub', 'Centro de Regalos')}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
          <p className="text-base leading-relaxed text-stone">
            {t(
              'Your presence in Panama is the greatest gift. If you would like to celebrate us with something more, browse the stores below or contribute to our honeymoon fund.',
              'Tu presencia en Panamá es el mejor regalo. Si deseas celebrarnos con algo más, visita las tiendas abajo o contribuye a nuestro fondo de luna de miel.'
            )}
          </p>
        </div>

        <div className="mt-14 rounded-3xl bg-pacific-sunset p-8 text-white shadow-lift sm:p-12">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <div className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/15">
              <Plane className="h-8 w-8 text-gold-light" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
                {t('Honeymoon Fund', 'Fondo de Luna de Miel')}
              </p>
              <h3 className="mt-2 font-serif text-3xl font-bold leading-snug">
                {t(
                  'Help us island-hop the San Blas archipelago',
                  'Ayúdanos a recorrer el archipiélago de San Blas'
                )}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90">
                {t(
                  'Rather than traditional gifts, we are saving for a week of sailing, snorkeling, and exploring the San Blas islands and Boquete highlands after the wedding.',
                  'En lugar de regalos tradicionales, estamos ahorrando para una semana de vela, snorkel y montañas en San Blas y Boquete después de la boda.'
                )}
              </p>
            </div>
            <a
              href="https://www.honeyfund.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink shadow-md transition-colors hover:bg-sand"
            >
              <Heart className="h-4 w-4 text-coral-500" />
              {t('Contribute', 'Contribuir')}
            </a>
          </div>
        </div>

        <div className="mt-14">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <h3 className="font-serif text-3xl font-normal text-palm sm:text-4xl">
              {t('Our Favorite Stores', 'Nuestras Tiendas Favoritas')}
            </h3>
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-stone">
              <Gift className="h-4 w-4 text-gold" />
              {t('Browse anytime', 'Visita cuando quieras')}
            </span>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-sand-dark bg-sand/50"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="mt-8 text-center text-sm text-stone">
              {t(
                'Registry details are coming soon — check back shortly!',
                'Los detalles del registro llegan pronto — ¡vuelve pronto!'
              )}
            </p>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.external_url ?? '#registry'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-sand-dark bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div>
                    <span className="rounded-full bg-palm/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-palm">
                      {item.category ?? t('Registry', 'Registro')}
                    </span>
                    <h4 className="mt-4 font-serif text-2xl font-medium text-palm">
                      {item.title}
                    </h4>
                    {item.price !== null && (
                      <p className="mt-1 text-sm text-stone">
                        {t('from', 'desde')} ${item.price.toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-sand-dark pt-4">
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-palm transition-colors group-hover:text-gold">
                      {item.is_claimed
                        ? t('View Registry', 'Ver Registro')
                        : t('Shop This Store', 'Ver Tienda')}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-gold" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
