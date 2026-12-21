import { useEffect, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { fetchPublishedPosts, WeddingPostRow } from '../lib/weddingDb';

interface UpdatesSectionProps {
  lang: Language;
}

export function UpdatesSection({ lang }: UpdatesSectionProps) {
  const [posts, setPosts] = useState<WeddingPostRow[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublishedPosts().then((rows) => {
      if (active) setPosts(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="updates" className="bg-sand py-24 sm:py-28">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            {UI_COPY.updates.eyebrow[lang]}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-palm sm:text-5xl">
            {UI_COPY.updates.heading[lang]}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
          <p className="text-base leading-relaxed text-stone">
            {UI_COPY.updates.intro[lang]}
          </p>
        </div>

        {posts.length > 0 ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-2xl border border-sand-dark bg-ivory p-7 shadow-sm"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                    {new Date(post.created_at).toLocaleDateString(
                      lang === 'es' ? 'es-PA' : 'en-US',
                      { month: 'long', day: 'numeric', year: 'numeric' }
                    )}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-normal text-palm">
                    {post.title}
                  </h3>
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-stone">
                    {post.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-sand-dark bg-ivory p-8 text-center shadow-sm">
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-palm/10 text-palm">
              <Newspaper className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-serif text-2xl text-palm">
              {lang === 'en'
                ? 'Welcome to panamawedding2028.com!'
                : '¡Bienvenidos a panamawedding2028.com!'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              {lang === 'en'
                ? 'We are finalizing hotel blocks, flight recommendations from Providence & Boston, and weekend venues in Panama City. RSVP below to stay on our updates@panamawedding2028.com email list!'
                : 'Estamos finalizando los bloques de hoteles, consejos de vuelo desde Providence y Boston, y detalles del fin de semana en Ciudad de Panamá. ¡Confirma tu asistencia abajo para recibir nuestras actualizaciones!'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
