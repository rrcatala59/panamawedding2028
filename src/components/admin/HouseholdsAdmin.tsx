import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Loader2, Plus, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  deleteGuest,
  deleteHousehold,
  fetchAdminRsvpData,
  EventRow,
  GuestRow,
  HouseholdRow,
  insertGuest,
  RsvpRow,
  RsvpStatus,
  RSVP_STATUSES,
  setAdminGuestEventRsvp,
  upsertHousehold,
} from '../../lib/householdApi';

interface HouseholdsAdminProps {
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}

type AdminData = Awaited<ReturnType<typeof fetchAdminRsvpData>>;

export function HouseholdsAdmin({ onError, onStatus }: HouseholdsAdminProps) {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);

  const [hhName, setHhName] = useState('');
  const [hhCode, setHhCode] = useState('');
  const [hhPlusOnes, setHhPlusOnes] = useState(0);
  const [hhNotes, setHhNotes] = useState('');
  const [hhSaving, setHhSaving] = useState(false);

  const [guestHouseholdId, setGuestHouseholdId] = useState('');
  const [guestFirst, setGuestFirst] = useState('');
  const [guestLast, setGuestLast] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPlusOne, setGuestPlusOne] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const result = await fetchAdminRsvpData();
    if (result.error) onError(result.error);
    setData(result);
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const guestsByHousehold = useMemo(() => {
    const map = new Map<string, GuestRow[]>();
    for (const guest of data?.guests ?? []) {
      if (!guest.household_id) continue;
      const list = map.get(guest.household_id) ?? [];
      list.push(guest);
      map.set(guest.household_id, list);
    }
    return map;
  }, [data]);

  const rsvpByGuestEvent = useMemo(() => {
    const map = new Map<string, RsvpRow>();
    for (const r of data?.rsvps ?? []) {
      map.set(`${r.guest_id}:${r.event_id}`, r);
    }
    return map;
  }, [data]);

  const approvedGuestCount = useMemo(
    () => (data?.guests ?? []).filter((g) => g.approved).length,
    [data]
  );

  const handleExportApprovedXlsx = () => {
    if (!data) return;
    const approvedGuests = data.guests.filter((g) => g.approved);
    if (approvedGuests.length === 0) {
      onError('No approved guests to export yet.');
      return;
    }

    const rsvpByGuestEvent = new Map(
      data.rsvps.map((r) => [`${r.guest_id}:${r.event_id}`, r])
    );

    const rows = approvedGuests.map((guest) => {
      const household = data.households.find((h) => h.id === guest.household_id);
      const guestRsvps = data.rsvps.filter((r) => r.guest_id === guest.id);
      const attendingEvents = data.events
        .filter((ev) => rsvpByGuestEvent.get(`${guest.id}:${ev.id}`)?.status === 'attending')
        .map((ev) => ev.title);
      return {
        Household: household?.household_name ?? '',
        'First Name': guest.first_name,
        'Last Name': guest.last_name,
        Email: guest.email ?? '',
        'Plus One': guest.is_plus_one ? 'Yes' : 'No',
        'Events Attending': attendingEvents.join(', '),
        'Meal Choice':
          guestRsvps.find((r) => r.meal_choice)?.meal_choice ?? '',
        'Dietary Restrictions':
          guestRsvps.find((r) => r.dietary_restrictions)?.dietary_restrictions ?? '',
        'Song Request':
          guestRsvps.find((r) => r.song_request)?.song_request ?? '',
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 24 }, { wch: 14 }, { wch: 16 }, { wch: 28 }, { wch: 10 },
      { wch: 48 }, { wch: 30 }, { wch: 28 }, { wch: 24 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Approved Guests');
    XLSX.writeFile(workbook, 'approved-guest-list.xlsx');
  };

  const handleAddHousehold = async () => {
    if (!hhName.trim()) return;
    setHhSaving(true);
    const { error } = await upsertHousehold({
      household_name: hhName.trim(),
      access_code: hhCode.trim().toUpperCase() || null,
      max_plus_ones: hhPlusOnes,
      notes: hhNotes.trim() || null,
    });
    setHhSaving(false);
    if (error) {
      onError(error);
      return;
    }
    onStatus(`Household "${hhName.trim()}" saved.`);
    setHhName('');
    setHhCode('');
    setHhPlusOnes(0);
    setHhNotes('');
    loadData();
  };

  const handleDeleteHousehold = async (household: HouseholdRow) => {
    const guestCount = (guestsByHousehold.get(household.id) ?? []).length;
    if (
      !window.confirm(
        `Delete household "${household.household_name}" and its ${guestCount} guest(s)? Their RSVPs will be removed too.`
      )
    ) {
      return;
    }
    const { error } = await deleteHousehold(household.id);
    if (error) {
      onError(error);
      return;
    }
    onStatus('Household deleted.');
    loadData();
  };

  const handleAddGuest = async () => {
    if (!guestHouseholdId || !guestFirst.trim() || !guestLast.trim()) return;
    const { error } = await insertGuest({
      household_id: guestHouseholdId,
      first_name: guestFirst.trim(),
      last_name: guestLast.trim(),
      email: guestEmail.trim().toLowerCase() || null,
      is_plus_one: guestPlusOne,
    });
    if (error) {
      onError(error);
      return;
    }
    onStatus('Guest added.');
    setGuestFirst('');
    setGuestLast('');
    setGuestEmail('');
    setGuestPlusOne(false);
    loadData();
  };

  const handleSetRsvpStatus = async (
    guestId: string,
    event: EventRow,
    status: RsvpStatus
  ) => {
    const key = `${guestId}:${event.id}`;
    const existing = rsvpByGuestEvent.get(key);

    const { error } = await setAdminGuestEventRsvp({
      existingId: existing?.id,
      guestId,
      eventId: event.id,
      status,
    });

    if (error) {
      onError(error);
      return;
    }
    loadData();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-palm" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddHousehold();
          }}
          className="rounded-2xl border border-sand-dark bg-white p-6"
        >
          <h2 className="font-serif text-2xl text-palm">Add Household</h2>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <input
              type="text"
              required
              value={hhName}
              onChange={(e) => setHhName(e.target.value)}
              placeholder="Household name (e.g. Miller Family) *"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm sm:col-span-2"
            />
            <input
              type="text"
              value={hhCode}
              onChange={(e) => setHhCode(e.target.value)}
              placeholder="Access code (e.g. MILLER28)"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 font-mono text-sm outline-none focus:border-palm"
            />
            <input
              type="number"
              min={0}
              value={hhPlusOnes}
              onChange={(e) => setHhPlusOnes(Number(e.target.value))}
              placeholder="Max plus-ones"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
            <input
              type="text"
              value={hhNotes}
              onChange={(e) => setHhNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm sm:col-span-2"
            />
          </div>
          <button
            type="submit"
            disabled={hhSaving}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
          >
            {hhSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save Household
          </button>
        </form>

        <div className="flex flex-col justify-center rounded-2xl border border-sand-dark bg-white p-6">
          <h2 className="font-serif text-2xl text-palm">Export Guest List</h2>
          <p className="mt-1 text-sm text-stone">
            Download every approved guest ({approvedGuestCount}) with their
            household, RSVPs, and meal choices as an Excel spreadsheet.
          </p>
          <button
            type="button"
            onClick={handleExportApprovedXlsx}
            disabled={approvedGuestCount === 0}
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            Download Approved Guests (XLSX)
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddGuest();
          }}
          className="rounded-2xl border border-sand-dark bg-white p-6"
        >
          <h2 className="font-serif text-2xl text-palm">Add Guest to Household</h2>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <select
              required
              value={guestHouseholdId}
              onChange={(e) => setGuestHouseholdId(e.target.value)}
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm sm:col-span-2"
            >
              <option value="">Choose household *</option>
              {(data?.households ?? []).map((h) => (
                <option key={h.id} value={h.id}>
                  {h.household_name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={guestFirst}
              onChange={(e) => setGuestFirst(e.target.value)}
              placeholder="First name *"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
            <input
              type="text"
              required
              value={guestLast}
              onChange={(e) => setGuestLast(e.target.value)}
              placeholder="Last name *"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
            <input
              type="email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="Email (optional)"
              className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
            <label className="flex items-center gap-2 text-sm text-stone">
              <input
                type="checkbox"
                checked={guestPlusOne}
                onChange={(e) => setGuestPlusOne(e.target.checked)}
                className="h-4 w-4 accent-palm"
              />
              Plus-one
            </label>
          </div>
          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light"
          >
            <Plus className="h-3.5 w-3.5" />
            Save Guest
          </button>
        </form>
      </div>

      <div className="space-y-6">
        {(data?.households ?? []).map((household) => {
          const householdGuests = guestsByHousehold.get(household.id) ?? [];
          return (
            <div
              key={household.id}
              className="rounded-2xl border border-sand-dark bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-dark bg-sand/40 px-6 py-4">
                <div>
                  <h3 className="font-serif text-2xl text-palm">
                    {household.household_name}
                  </h3>
                  <p className="text-xs text-stone">
                    Code <span className="font-mono font-semibold">{household.access_code ?? '—'}</span>
                    {' · '}{household.max_plus_ones} plus-ones allowed
                    {household.notes ? ` · ${household.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteHousehold(household)}
                  aria-label="Delete household"
                  className="rounded-lg p-2 text-stone hover:bg-terracotta/10 hover:text-terracotta"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-wider text-stone">
                    <tr>
                      <th className="px-4 py-2.5">Guest</th>
                      {data?.events.map((ev) => (
                        <th key={ev.id} className="px-4 py-2.5">
                          {ev.title}
                        </th>
                      ))}
                      <th className="px-4 py-2.5 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-dark/50">
                    {householdGuests.map((guest) => (
                      <tr key={guest.id}>
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-palm">
                            {guest.first_name} {guest.last_name}
                            {guest.is_plus_one && ' (+1)'}
                          </div>
                          {guest.email && (
                            <div className="text-xs text-stone">{guest.email}</div>
                          )}
                        </td>
                        {data?.events.map((ev) => {
                          const rsvp = rsvpByGuestEvent.get(`${guest.id}:${ev.id}`);
                          return (
                            <td key={ev.id} className="px-4 py-2.5">
                              <select
                                value={rsvp?.status ?? 'pending'}
                                onChange={(e) =>
                                  handleSetRsvpStatus(
                                    guest.id,
                                    ev,
                                    e.target.value as RsvpStatus
                                  )
                                }
                                className={`rounded-full border px-3 py-1 text-xs font-medium outline-none ${
                                  rsvp?.status === 'attending'
                                    ? 'border-palm bg-palm/10 text-palm'
                                    : rsvp?.status === 'declined'
                                    ? 'border-terracotta bg-terracotta/10 text-terracotta'
                                    : 'border-sand-dark bg-white text-stone'
                                }`}
                              >
                                {RSVP_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s.charAt(0).toUpperCase() + s.slice(1)}
                                  </option>
                                ))}
                              </select>
                            </td>
                          );
                        })}
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Remove ${guest.first_name} ${guest.last_name}?`)) return;
                              const { error } = await deleteGuest(guest.id);
                              if (error) onError(error);
                              else {
                                onStatus('Guest removed.');
                                loadData();
                              }
                            }}
                            aria-label="Remove guest"
                            className="rounded-lg p-1.5 text-stone hover:bg-terracotta/10 hover:text-terracotta"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {householdGuests.length === 0 && (
                      <tr>
                        <td
                          colSpan={2 + (data?.events.length ?? 0)}
                          className="px-4 py-6 text-center text-xs text-stone"
                        >
                          No guests in this household yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {(data?.households.length ?? 0) === 0 && (
          <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
            No households yet. Add your first household above.
          </p>
        )}
      </div>
    </div>
  );
}
