import { FormEvent, useMemo, useState } from 'react';
import {
  Heart,
  Loader2,
  Search,
  Users,
} from 'lucide-react';
import { Language, UI_COPY } from '../data/wedding';
import {
  fetchRsvpsForGuests,
  findHouseholdsByName,
  HouseholdMatch,
  MEAL_OPTIONS,
  RsvpRow,
  RsvpStatus,
  RsvpCellInput,
  saveRsvpCells,
} from '../lib/householdApi';

interface RsvpSectionProps {
  lang: Language;
}

interface GuestRsvpState {
  status: RsvpStatus;
  mealChoice: string;
  dietaryRestrictions: string;
}

type HouseholdFormState = Record<string, Record<string, GuestRsvpState>>;

const STATUS_OPTIONS: { value: RsvpStatus; label: { en: string; es: string } }[] = [
  { value: 'attending', label: { en: 'Attending', es: 'Asistiré' } },
  { value: 'declined', label: { en: 'Declined', es: 'No podré' } },
];

function buildInitialForm(
  match: HouseholdMatch,
  events: { id: string }[],
  existing: RsvpRow[]
): HouseholdFormState {
  const form: HouseholdFormState = {};
  for (const guest of match.guests) {
    form[guest.id] = {};
    for (const event of events) {
      const current = existing.find(
        (r) => r.guest_id === guest.id && r.event_id === event.id
      );
      form[guest.id][event.id] = {
        status: current?.status ?? 'pending',
        mealChoice: current?.meal_choice ?? MEAL_OPTIONS[0],
        dietaryRestrictions: current?.dietary_restrictions ?? '',
      };
    }
  }
  return form;
}

export function RsvpSection({ lang }: RsvpSectionProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [matches, setMatches] = useState<HouseholdMatch[] | null>(null);
  const [selected, setSelected] = useState<HouseholdMatch | null>(null);
  const [events, setEvents] = useState<{ id: string; title: string }[]>([]);
  const [existingRsvps, setExistingRsvps] = useState<RsvpRow[]>([]);
  const [form, setForm] = useState<HouseholdFormState>({});
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadHousehold = async (match: HouseholdMatch) => {
    setSelected(match);
    setSavedOk(false);
    setSaveError(null);
    const guestIds = match.guests.map((g) => g.id);
    const [eventRows, rsvpRows] = await Promise.all([
      import('../lib/householdApi').then((m) => m.fetchEvents()),
      fetchRsvpsForGuests(guestIds),
    ]);
    setEvents(eventRows.map((e) => ({ id: e.id, title: e.title })));
    setExistingRsvps(rsvpRows);
    setForm(buildInitialForm(match, eventRows, rsvpRows));
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setSearchError(null);
    setMatches(null);
    setSelected(null);
    setSavedOk(false);

    try {
      const found = await findHouseholdsByName(firstName, lastName);
      if (found.length === 0) {
        setSearchError(
          lang === 'en'
            ? 'We could not find a household with that name. Double-check the spelling or email us at updates@panamawedding2028.com.'
            : 'No encontramos un hogar con ese nombre. Verifica la ortografía o escríbenos a updates@panamawedding2028.com.'
        );
      } else if (found.length === 1) {
        await loadHousehold(found[0]);
      }
      setMatches(found);
    } catch (err) {
      setSearchError(
        err instanceof Error
          ? err.message
          : lang === 'en'
          ? 'Something went wrong. Please try again.'
          : 'Algo salió mal. Inténtalo de nuevo.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setSaveError(null);

    const cells: RsvpCellInput[] = [];
    for (const guest of selected.guests) {
      for (const event of events) {
        const state = form[guest.id]?.[event.id];
        if (!state) continue;
        const existing = existingRsvps.find(
          (r) => r.guest_id === guest.id && r.event_id === event.id
        );
        cells.push({
          guestId: guest.id,
          eventId: event.id,
          status: state.status,
          mealChoice: state.status === 'attending' ? state.mealChoice : null,
          dietaryRestrictions:
            state.status === 'attending' && state.dietaryRestrictions.trim()
              ? state.dietaryRestrictions.trim()
              : null,
          existingId: existing?.id,
        });
      }
    }

    const result = await saveRsvpCells(cells);
    if (result.saved) {
      setSavedOk(true);
      const refreshed = await fetchRsvpsForGuests(
        selected.guests.map((g) => g.id)
      );
      setExistingRsvps(refreshed);
    } else {
      setSaveError(result.error ?? 'Failed to save.');
    }
    setSaving(false);
  };

  const summary = useMemo(() => {
    if (!selected) return { attending: 0, declined: 0, total: 0 };
    let attending = 0;
    let declined = 0;
    for (const guest of selected.guests) {
      for (const event of events) {
        const status = form[guest.id]?.[event.id]?.status;
        if (status === 'attending') attending++;
        else if (status === 'declined') declined++;
      }
    }
    return { attending, declined, total: selected.guests.length * events.length };
  }, [selected, events, form]);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  return (
    <section id="rsvp" className="bg-palm py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-4xl px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">
            {UI_COPY.rsvp.eyebrow[lang]}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal text-ivory sm:text-5xl">
            {UI_COPY.rsvp.heading[lang]}
          </h2>
          <div className="mx-auto my-6 h-px w-28 hairline-gold" />
          <p className="mx-auto max-w-xl text-base leading-relaxed text-ivory/80">
            {t(
              'Enter your first and last name to find your household, then reply for each member and each wedding event.',
              'Ingresa tu nombre y apellido para encontrar tu hogar, y responde para cada miembro y evento.'
            )}
          </p>
        </div>

        <div className="mt-12 rounded-3xl bg-ivory p-7 text-ink shadow-2xl sm:p-11">
          {!selected ? (
            <>
              <form onSubmit={handleSearch} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rsvp-first"
                      className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                    >
                      {t('First Name', 'Nombre')}
                    </label>
                    <input
                      id="rsvp-first"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder={t('e.g. Jordan', 'ej. Jordan')}
                      className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rsvp-last"
                      className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm"
                    >
                      {t('Last Name', 'Apellido')}
                    </label>
                    <input
                      id="rsvp-last"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder={t('e.g. Miller', 'ej. Miller')}
                      className="mt-2 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                    />
                  </div>
                </div>

                {searchError && (
                  <p className="rounded-xl bg-terracotta/10 px-4 py-3 text-sm text-terracotta">
                    {searchError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={searching}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-palm px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-ivory shadow-md transition-colors hover:bg-palm-light disabled:opacity-60"
                >
                  {searching ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  {t('Find My Household', 'Buscar Mi Hogar')}
                </button>
              </form>

              {matches && matches.length > 1 && (
                <div className="mt-8 border-t border-sand-dark pt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                    {t('Multiple households found — choose yours:', 'Encontramos varios hogares — elige el tuyo:')}
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {matches.map((m) => (
                      <button
                        key={m.household.id}
                        type="button"
                        onClick={() => loadHousehold(m)}
                        className="rounded-xl border border-sand-dark bg-white px-4 py-3.5 text-left transition-colors hover:border-palm"
                      >
                        <span className="flex items-center gap-2 text-sm font-medium text-palm">
                          <Users className="h-4 w-4 text-gold" />
                          {m.household.household_name}
                        </span>
                        <span className="mt-1 block text-xs text-stone">
                          {m.guests
                            .map((g) => `${g.first_name} ${g.last_name}`)
                            .join(', ')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-3xl text-palm">
                    {selected.household.household_name}
                  </h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone">
                    {t('Household RSVP', 'Confirmación del Hogar')} ·{' '}
                    {selected.guests.length}{' '}
                    {t(selected.guests.length === 1 ? 'guest' : 'guests', selected.guests.length === 1 ? 'invitado' : 'invitados')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setMatches(null);
                    setFirstName('');
                    setLastName('');
                  }}
                  className="rounded-full border border-palm/30 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-palm transition-colors hover:bg-palm hover:text-ivory"
                >
                  {t('Switch Household', 'Cambiar Hogar')}
                </button>
              </div>

              {savedOk && (
                <div className="mt-6 rounded-xl border border-palm/20 bg-palm/10 px-4 py-3 text-sm text-palm">
                  {t(
                    'Your RSVPs have been saved. Thank you!',
                    '¡Tus confirmaciones fueron guardadas. Gracias!'
                  )}
                </div>
              )}
              {saveError && (
                <div className="mt-6 rounded-xl border border-terracotta/30 bg-terracotta/10 px-4 py-3 text-sm text-terracotta">
                  {saveError}
                </div>
              )}

              <div className="mt-8 space-y-8">
                {selected.guests.map((guest) => (
                  <div
                    key={guest.id}
                    className="rounded-2xl border border-sand-dark bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-serif text-2xl text-palm">
                        {guest.first_name} {guest.last_name}
                        {guest.is_plus_one && (
                          <span className="ml-2 rounded-full bg-gold/20 px-2.5 py-0.5 align-middle text-[11px] font-semibold uppercase tracking-wider text-ink">
                            {t('+1', '+1')}
                          </span>
                        )}
                      </h4>
                    </div>

                    <div className="mt-4 space-y-5">
                      {events.map((event) => {
                        const state = form[guest.id]?.[event.id];
                        if (!state) return null;
                        return (
                          <div
                            key={event.id}
                            className="rounded-xl bg-sand/50 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-medium text-ink">
                                {event.title}
                              </p>
                              <div className="flex gap-2">
                                {STATUS_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      setForm((prev) => ({
                                        ...prev,
                                        [guest.id]: {
                                          ...prev[guest.id],
                                          [event.id]: {
                                            ...state,
                                            status: opt.value,
                                          },
                                        },
                                      }))
                                    }
                                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                                      state.status === opt.value
                                        ? opt.value === 'attending'
                                          ? 'bg-palm text-ivory'
                                          : 'bg-terracotta text-ivory'
                                        : 'border border-sand-dark bg-white text-stone hover:border-palm/50'
                                    }`}
                                  >
                                    {opt.label[lang]}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {state.status === 'attending' && (
                              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                <select
                                  value={state.mealChoice}
                                  onChange={(e) =>
                                    setForm((prev) => ({
                                      ...prev,
                                      [guest.id]: {
                                        ...prev[guest.id],
                                        [event.id]: {
                                          ...state,
                                          mealChoice: e.target.value,
                                        },
                                      },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-sand-dark bg-white px-3 py-2 text-sm outline-none focus:border-palm"
                                >
                                  {MEAL_OPTIONS.map((meal) => (
                                    <option key={meal} value={meal}>
                                      {meal}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={state.dietaryRestrictions}
                                  onChange={(e) =>
                                    setForm((prev) => ({
                                      ...prev,
                                      [guest.id]: {
                                        ...prev[guest.id],
                                        [event.id]: {
                                          ...state,
                                          dietaryRestrictions: e.target.value,
                                        },
                                      },
                                    }))
                                  }
                                  placeholder={t(
                                    'Dietary notes / allergies',
                                    'Notas alimentarias / alergias'
                                  )}
                                  className="w-full rounded-lg border border-sand-dark bg-white px-3 py-2 text-sm outline-none focus:border-palm"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center gap-4 border-t border-sand-dark pt-6 sm:flex-row sm:justify-between">
                <p className="text-xs text-stone">
                  {t(
                    `${summary.attending} attending · ${summary.declined} declined of ${summary.total} total replies`,
                    `${summary.attending} asistirán · ${summary.declined} no podrán de ${summary.total} respuestas`
                  )}
                </p>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-palm px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-ivory shadow-md transition-colors hover:bg-palm-light disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Heart className="h-4 w-4 text-gold-light" />
                  )}
                  {t('Save RSVPs', 'Guardar Confirmaciones')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
