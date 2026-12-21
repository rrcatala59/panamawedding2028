import { FormEvent, useState } from 'react';
import { CheckCircle2, Heart, Loader2 } from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import { submitGuestRsvp } from '../lib/weddingDb';

interface RsvpSectionProps {
  lang: Language;
}

interface RsvpFormState {
  fullName: string;
  email: string;
  phoneOptional: string;
  inviteCode: string;
  attending: 'yes' | 'no';
  mealChoice: string;
  dietaryNotes: string;
  flightInfo: string;
}

const STORAGE_KEY = 'panamawedding2028_rsvp_v2';

const MEAL_OPTIONS = [
  {
    value: 'Panamanian Corvina (Sea Bass)',
    label: { en: 'Panamanian Corvina (Sea Bass)', es: 'Corvina Panameña' },
  },
  {
    value: 'Herb-Crusted Beef Tenderloin',
    label: { en: 'Herb-Crusted Beef Tenderloin', es: 'Lomito a las Hierbas' },
  },
  {
    value: 'Tropical Plant-Based Tasting',
    label: { en: 'Tropical Plant-Based Tasting', es: 'Menú Vegetariano Tropical' },
  },
];

function loadSavedRsvp(): RsvpFormState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RsvpFormState;
  } catch {
    return null;
  }
}

export function RsvpSection({ lang }: RsvpSectionProps) {
  const saved = loadSavedRsvp();

  const [form, setForm] = useState<RsvpFormState>(
    saved ?? {
      fullName: '',
      email: '',
      phoneOptional: '',
      inviteCode: '',
      attending: 'yes',
      mealChoice: MEAL_OPTIONS[0].value,
      dietaryNotes: '',
      flightInfo: '',
    }
  );
  const [submitted, setSubmitted] = useState<boolean>(Boolean(saved));
  const [submitting, setSubmitting] = useState(false);
  const [syncedRemote, setSyncedRemote] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage errors in private mode
    }

    const result = await submitGuestRsvp({
      fullName: form.fullName,
      email: form.email,
      phoneOptional: form.phoneOptional,
      inviteCode: form.inviteCode,
      attending: form.attending === 'yes',
      mealChoice: form.attending === 'yes' ? form.mealChoice : undefined,
      dietaryNotes: form.attending === 'yes' ? form.dietaryNotes : undefined,
      flightInfo: form.attending === 'yes' ? form.flightInfo : undefined,
    });

    setSyncedRemote(result.savedRemotely);
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <section id="rsvp" className="bg-palm py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">
            {UI_COPY.rsvp.eyebrow[lang]}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-ivory sm:text-5xl">
            {UI_COPY.rsvp.heading[lang]}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
          <p className="mx-auto max-w-xl text-base leading-relaxed text-ivory/80">
            {UI_COPY.rsvp.intro[lang]}
          </p>
        </div>

        <div className="mt-12 rounded-3xl bg-ivory p-7 text-ink shadow-2xl sm:p-11">
          {submitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-palm/10 text-palm">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-serif text-3xl text-palm">
                {form.attending === 'yes'
                  ? lang === 'en'
                    ? `We can’t wait to celebrate with you, ${form.fullName}!`
                    : `¡Nos emociona celebrar contigo, ${form.fullName}!`
                  : lang === 'en'
                  ? `Thank you for letting us know, ${form.fullName}.`
                  : `Gracias por avisarnos, ${form.fullName}.`}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone">
                {form.attending === 'yes'
                  ? lang === 'en'
                    ? syncedRemote
                      ? `Your RSVP has been recorded in our guest list. Watch ${form.email} for updates from updates@panamawedding2028.com.`
                      : `Your RSVP has been saved on this device. Watch ${form.email} for updates from Allison & Ryan.`
                    : syncedRemote
                    ? `Tu confirmación fue registrada en nuestra lista. Enviaremos novedades a ${form.email}.`
                    : `Tu confirmación ha sido guardada en este dispositivo. Enviaremos novedades a ${form.email}.`
                  : lang === 'en'
                  ? 'You will be dearly missed in Panama, and we look forward to raising a glass together soon in Providence.'
                  : 'Te extrañaremos mucho en Panamá y esperamos brindar juntos muy pronto.'}
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-7 rounded-full border border-palm/30 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-palm transition-colors hover:bg-palm hover:text-ivory"
              >
                {lang === 'en' ? 'Update RSVP' : 'Editar Confirmación'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                  >
                    {lang === 'en' ? 'Full Name' : 'Nombre Completo'} *
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    placeholder={
                      lang === 'en' ? 'e.g. Jordan Miller' : 'ej. Jordan Miller'
                    }
                    className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rsvp-email"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                  >
                    {lang === 'en' ? 'Email Address' : 'Correo Electrónico'} *
                  </label>
                  <input
                    id="rsvp-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rsvp-code"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                  >
                    {lang === 'en'
                      ? 'Invite Code (If Provided)'
                      : 'Código de Invitación (Opcional)'}
                  </label>
                  <input
                    id="rsvp-code"
                    type="text"
                    value={form.inviteCode}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        inviteCode: e.target.value,
                      }))
                    }
                    placeholder="PW28-XXXXXX"
                    className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rsvp-phone"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                  >
                    {lang === 'en' ? 'Phone (Optional)' : 'Teléfono (Opcional)'}
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    value={form.phoneOptional}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        phoneOptional: e.target.value,
                      }))
                    }
                    placeholder="+1 (401) 555-0199"
                    className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                  {lang === 'en' ? 'Will you attend?' : '¿Nos acompañarás?'} *
                </span>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, attending: 'yes' }))
                    }
                    className={`rounded-xl border px-4 py-3.5 text-sm font-medium transition-all ${
                      form.attending === 'yes'
                        ? 'border-palm bg-palm text-ivory shadow-sm'
                        : 'border-sand-dark bg-white text-stone hover:border-palm/50'
                    }`}
                  >
                    {lang === 'en'
                      ? 'Joyfully Accepts'
                      : 'Sí, asistiré con alegría'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, attending: 'no' }))
                    }
                    className={`rounded-xl border px-4 py-3.5 text-sm font-medium transition-all ${
                      form.attending === 'no'
                        ? 'border-palm bg-palm text-ivory shadow-sm'
                        : 'border-sand-dark bg-white text-stone hover:border-palm/50'
                    }`}
                  >
                    {lang === 'en'
                      ? 'Regretfully Declines'
                      : 'Lamentablemente no podré asistir'}
                  </button>
                </div>
              </div>

              {form.attending === 'yes' && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="rsvp-meal"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                      >
                        {lang === 'en' ? 'Meal Choice' : 'Preferencia de Menú'}
                      </label>
                      <select
                        id="rsvp-meal"
                        value={form.mealChoice}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            mealChoice: e.target.value,
                          }))
                        }
                        className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none focus:border-palm"
                      >
                        {MEAL_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="rsvp-dietary"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                      >
                        {lang === 'en'
                          ? 'Dietary Notes / Allergies'
                          : 'Notas Alimentarias / Alergias'}
                      </label>
                      <input
                        id="rsvp-dietary"
                        type="text"
                        value={form.dietaryNotes}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            dietaryNotes: e.target.value,
                          }))
                        }
                        placeholder={
                          lang === 'en'
                            ? 'Gluten-free, shellfish allergy...'
                            : 'Sin gluten, alergias...'
                        }
                        className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none focus:border-palm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rsvp-flight"
                      className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                    >
                      {lang === 'en'
                        ? 'Flight & Arrival Info (Optional — can update later)'
                        : 'Información de Vuelo (Opcional)'}
                    </label>
                    <input
                      id="rsvp-flight"
                      type="text"
                      value={form.flightInfo}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          flightInfo: e.target.value,
                        }))
                      }
                      placeholder={
                        lang === 'en'
                          ? 'e.g. Copa CM479 from BOS → PTY arriving Feb 17, staying at La Compañía'
                          : 'ej. Copa desde BOS → PTY llegando el 17 de feb'
                      }
                      className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none focus:border-palm"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-palm px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-ivory shadow-md transition-colors hover:bg-palm-light disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {lang === 'en' ? 'Saving RSVP...' : 'Guardando...'}
                  </>
                ) : (
                  <>
                    <Heart className="h-4 w-4 text-gold-light" />
                    {lang === 'en' ? 'Send RSVP' : 'Enviar Confirmación'}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
