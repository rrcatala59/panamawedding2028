import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { fetchAdminRsvpData, MEAL_OPTIONS } from '../../lib/householdApi';

interface RsvpSummariesProps {
  onError: (message: string) => void;
}

export function RsvpSummaries({ onError }: RsvpSummariesProps) {
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchAdminRsvpData>> | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchAdminRsvpData();
    if (result.error) onError(result.error);
    setData(result);
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const eventSummaries = useMemo(() => {
    if (!data) return [];
    return data.events.map((event) => {
      const eventRsvps = data.rsvps.filter((r) => r.event_id === event.id);
      const attending = eventRsvps.filter((r) => r.status === 'attending').length;
      const declined = eventRsvps.filter((r) => r.status === 'declined').length;
      const pending = eventRsvps.filter((r) => r.status === 'pending').length;
      const meals = MEAL_OPTIONS.map((meal) => ({
        meal,
        count: eventRsvps.filter((r) => r.status === 'attending' && r.meal_choice === meal).length,
      }));
      return { event, attending, declined, pending, meals, total: eventRsvps.length };
    });
  }, [data]);

  const handleExportCsv = () => {
    if (!data) return;
    const header = [
      'Household',
      'First Name',
      'Last Name',
      'Email',
      'Plus One',
      'Event',
      'Status',
      'Meal Choice',
      'Dietary Restrictions',
      'Song Request',
      'Updated At',
    ];
    const rows: string[][] = [header];

    for (const guest of data.guests) {
      const household = data.households.find((h) => h.id === guest.household_id);
      for (const event of data.events) {
        const rsvp = data.rsvps.find(
          (r) => r.guest_id === guest.id && r.event_id === event.id
        );
        rows.push([
          household?.household_name ?? '',
          guest.first_name,
          guest.last_name,
          guest.email ?? '',
          guest.is_plus_one ? 'Yes' : 'No',
          event.title,
          rsvp?.status ?? 'pending',
          rsvp?.meal_choice ?? '',
          rsvp?.dietary_restrictions ?? '',
          rsvp?.song_request ?? '',
          rsvp?.updated_at ?? '',
        ]);
      }
    }

    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            const escaped = String(cell).replace(/"/g, '""');
            return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
          })
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wedding-guest-list.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <p className="py-8 text-center text-sm text-stone">Loading summaries…</p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-5 lg:grid-cols-3">
        {eventSummaries.map((summary) => (
          <div
            key={summary.event.id}
            className="rounded-2xl border border-sand-dark bg-white p-6"
          >
            <h3 className="font-serif text-2xl text-palm">{summary.event.title}</h3>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold">
              {new Date(summary.event.event_date).toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-palm/10 px-2 py-3">
                <p className="font-serif text-3xl text-palm">{summary.attending}</p>
                <p className="text-[11px] uppercase tracking-wider text-palm">Attending</p>
              </div>
              <div className="rounded-xl bg-terracotta/10 px-2 py-3">
                <p className="font-serif text-3xl text-terracotta">{summary.declined}</p>
                <p className="text-[11px] uppercase tracking-wider text-terracotta">Declined</p>
              </div>
              <div className="rounded-xl bg-sand px-2 py-3">
                <p className="font-serif text-3xl text-stone">{summary.pending}</p>
                <p className="text-[11px] uppercase tracking-wider text-stone">Pending</p>
              </div>
            </div>
            <div className="mt-4 space-y-1 border-t border-sand-dark pt-4">
              {summary.meals.map((meal) => (
                <div key={meal.meal} className="flex justify-between text-xs text-stone">
                  <span>{meal.meal}</span>
                  <span className="font-semibold text-palm">{meal.count}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleExportCsv}
        className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light"
      >
        <Download className="h-4 w-4" />
        Export Guest List to CSV
      </button>
    </div>
  );
}
