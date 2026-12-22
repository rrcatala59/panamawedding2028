import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, RefreshCw, X } from 'lucide-react';
import {
  decideRegistration,
  listRegistrations,
  RegistrationQueueEntry,
} from '../../lib/adminApi';

interface RegistrationsAdminProps {
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-gold/20 text-ink',
  approved: 'bg-palm/10 text-palm',
  rejected: 'bg-terracotta/15 text-terracotta',
};

export function RegistrationsAdmin({ onError, onStatus }: RegistrationsAdminProps) {
  const [registrations, setRegistrations] = useState<RegistrationQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listRegistrations();
    if (result.error) onError(result.error);
    setRegistrations(result.data);
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDecide = async (entry: RegistrationQueueEntry, approve: boolean) => {
    setBusyId(entry.id);
    const result = await decideRegistration(entry.id, approve);
    setBusyId(null);
    if (result.error) {
      onError(result.error);
      return;
    }
    onStatus(
      approve
        ? `${entry.full_name} approved — they can now sign in.`
        : `${entry.full_name}'s registration was rejected.`
    );
    load();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-palm" />
      </div>
    );
  }

  const pendingCount = registrations.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sand-dark bg-white p-6">
        <h2 className="font-serif text-2xl text-palm">Guest Registrations</h2>
        <p className="mt-1 text-sm text-stone">
          Guests who created an account with an invitation code wait here until an
          admin approves them. Approved guests can sign in and see the private
          site; rejected guests cannot.
        </p>
        <button
          type="button"
          onClick={load}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-palm hover:text-palm-light"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh List
        </button>
      </div>

      {registrations.length === 0 && (
        <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
          No registrations yet. New sign-ups will appear here.
        </p>
      )}

      {registrations.map((entry) => (
        <div
          key={entry.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand-dark bg-white p-6"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h3 className="font-serif text-xl text-palm">{entry.full_name}</h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                  STATUS_STYLES[entry.status] ?? 'bg-sand text-stone'
                }`}
              >
                {entry.status}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-stone">{entry.email}</p>
            <p className="text-xs text-stone">
              {entry.household_name ? `${entry.household_name} · ` : ''}
              Code <span className="font-mono">{entry.invite_code ?? '—'}</span>
              {entry.created_at
                ? ` · requested ${new Date(entry.created_at).toLocaleDateString()}`
                : ''}
            </p>
            {entry.status !== 'pending' && entry.decided_by_email && (
              <p className="mt-0.5 text-xs text-stone">
                {entry.status === 'approved' ? 'Approved' : 'Rejected'} by{' '}
                {entry.decided_by_email}
                {entry.decided_at
                  ? ` on ${new Date(entry.decided_at).toLocaleDateString()}`
                  : ''}
              </p>
            )}
          </div>

          {entry.status === 'pending' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busyId === entry.id}
                onClick={() => handleDecide(entry, true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-palm-light disabled:opacity-60"
              >
                {busyId === entry.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                Approve
              </button>
              <button
                type="button"
                disabled={busyId === entry.id}
                onClick={() => handleDecide(entry, false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-terracotta hover:bg-terracotta/10 disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            </div>
          )}
        </div>
      ))}

      {pendingCount > 0 && (
        <p className="text-xs text-stone">
          {pendingCount} registration{pendingCount === 1 ? '' : 's'} awaiting review.
        </p>
      )}
    </div>
  );
}
