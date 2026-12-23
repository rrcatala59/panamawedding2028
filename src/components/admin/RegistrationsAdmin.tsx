import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, Mail, Phone, RefreshCw, X } from 'lucide-react';
import {
  decideRegistration,
  listRegistrations,
  RegistrationQueueEntry,
} from '../../lib/adminApi';
import { supabase } from '../../lib/supabase';
import { sendPersonalizedEmailsToGuests } from '../../lib/weddingApi';

interface RegistrationsAdminProps {
  adminEmail?: string;
  onUpdated?: () => Promise<void> | void;
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}

interface UnifiedRegistrationItem extends RegistrationQueueEntry {
  source: 'queue' | 'guest_only';
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-coral-500/15 text-coral-600',
  approved: 'bg-palm/10 text-palm',
  rejected: 'bg-terracotta/15 text-terracotta',
};

const WELCOME_SUBJECT = 'Your Account Is Approved — Panama Wedding 2028!';
const WELCOME_BODY = `Great news! Your registration for Allison & Ryan's Panama Wedding 2028 has been approved.\n\nYou can now sign in anytime at https://panamawedding2028.com with your email and password to view wedding details, Panama travel guides, hotels, photos, and RSVP.\n\nWe can't wait to celebrate in Panama!`;

export function RegistrationsAdmin({
  adminEmail = '',
  onUpdated,
  onError,
  onStatus,
}: RegistrationsAdminProps) {
  const [items, setItems] = useState<UnifiedRegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [queueRes, guestsRes] = await Promise.all([
      listRegistrations(),
      supabase
        ? supabase
            .from('wedding_guests')
            .select(
              'id, full_name, email, phone_optional, invite_code, approved, auth_user_id, registered_at'
            )
            .order('registered_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (queueRes.error) onError(queueRes.error);

    const guestRows = (guestsRes.data ?? []) as Array<{
      id: string;
      full_name: string;
      email: string | null;
      phone_optional: string | null;
      invite_code: string | null;
      approved: boolean | null;
      auth_user_id: string | null;
      registered_at: string | null;
    }>;

    const guestByEmail = new Map(
      guestRows
        .filter((g) => Boolean(g.email))
        .map((g) => [g.email!.toLowerCase(), g])
    );

    const merged: UnifiedRegistrationItem[] = [];
    const seenEmails = new Set<string>();
    const seenGuestIds = new Set<string>();

    for (const r of queueRes.data) {
      const emailKey = (r.email ?? '').toLowerCase();
      const linkedGuest = guestByEmail.get(emailKey);
      if (emailKey) seenEmails.add(emailKey);
      if (r.guest_id) seenGuestIds.add(r.guest_id);
      if (linkedGuest?.id) seenGuestIds.add(linkedGuest.id);

      merged.push({
        ...r,
        guest_id: r.guest_id ?? linkedGuest?.id ?? null,
        phone_optional: r.phone_optional ?? linkedGuest?.phone_optional ?? null,
        source: 'queue',
      });
    }

    // Surface any unapproved wedding_guests rows that aren't in wedding_registrations
    for (const g of guestRows) {
      const emailKey = (g.email ?? '').toLowerCase();
      if (g.approved === false && !seenGuestIds.has(g.id) && !seenEmails.has(emailKey)) {
        merged.push({
          id: `guest:${g.id}`,
          guest_id: g.id,
          email: g.email ?? '',
          full_name: g.full_name,
          phone_optional: g.phone_optional,
          invite_code: g.invite_code,
          household_name: null,
          status: 'pending',
          decided_by_email: null,
          decided_at: null,
          created_at: g.registered_at,
          source: 'guest_only',
        });
      }
    }

    setItems(merged);
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDecide = async (
    entry: UnifiedRegistrationItem,
    approve: boolean,
    sendWelcomeEmail = false
  ) => {
    setBusyId(entry.id);
    onError('');

    if (entry.source === 'queue') {
      const result = await decideRegistration(entry.id, approve);
      if (result.error) {
        setBusyId(null);
        onError(result.error);
        return;
      }
    }

    // Ensure wedding_guests.approved stays in sync (handles guest_only + legacy queue entries)
    if (supabase) {
      if (entry.guest_id) {
        await supabase
          .from('wedding_guests')
          .update({ approved: approve })
          .eq('id', entry.guest_id);
      } else if (entry.email) {
        await supabase
          .from('wedding_guests')
          .update({ approved: approve })
          .ilike('email', entry.email);
      }
      if (entry.source === 'guest_only' && approve && adminEmail) {
        await supabase
          .from('wedding_registrations')
          .update({
            status: 'approved',
            decided_by_email: adminEmail.toLowerCase(),
            decided_at: new Date().toISOString(),
          })
          .ilike('email', entry.email);
      }
    }

    let emailSuffix = '';
    if (approve && sendWelcomeEmail && entry.email) {
      const res = await sendPersonalizedEmailsToGuests(
        [
          {
            id: entry.guest_id ?? entry.id,
            full_name: entry.full_name,
            email: entry.email,
            invite_code: entry.invite_code,
          },
        ],
        WELCOME_SUBJECT,
        WELCOME_BODY
      );
      if (res.failedCount > 0) {
        onError(
          `${entry.full_name} approved, but welcome email failed: ${res.errors.join(' | ')}`
        );
      } else {
        emailSuffix = ' and welcome email sent from updates@panamawedding2028.com';
      }
    }

    setBusyId(null);
    onStatus(
      approve
        ? `${entry.full_name} approved — they can now sign in${emailSuffix}.`
        : `${entry.full_name}'s registration was rejected.`
    );
    await load();
    if (onUpdated) await onUpdated();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-palm" />
      </div>
    );
  }

  const pendingCount = items.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sand-dark bg-white p-6">
        <h2 className="font-serif text-2xl text-palm">
          Guest Registration Approvals
        </h2>
        <p className="mt-1 text-sm text-stone">
          Guests who registered with their invitation/RSVP code appear here until
          approved. You can approve them directly or approve and send a welcome
          email from <strong className="text-palm">updates@panamawedding2028.com</strong>.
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

      {items.length === 0 && (
        <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
          No pending registrations right now. New sign-ups will appear here.
        </p>
      )}

      {items.map((entry) => (
        <div
          key={entry.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand-dark bg-white p-6 shadow-sm"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-serif text-xl text-palm">{entry.full_name}</h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                  STATUS_STYLES[entry.status] ?? 'bg-sand text-stone'
                }`}
              >
                {entry.status}
              </span>
              {entry.source === 'guest_only' && (
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-semibold uppercase text-stone">
                  From Guest List
                </span>
              )}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-stone">
              <span>{entry.email || 'No email'}</span>
              {entry.phone_optional && (
                <span className="inline-flex items-center gap-1 text-xs">
                  <Phone className="h-3 w-3 text-gold" />
                  {entry.phone_optional}
                </span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-stone">
              {entry.household_name ? `${entry.household_name} · ` : ''}
              Invite Code:{' '}
              <span className="font-mono font-semibold text-palm">
                {entry.invite_code ?? '—'}
              </span>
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

          <div className="flex flex-wrap items-center gap-2">
            {entry.status !== 'approved' && (
              <>
                <button
                  type="button"
                  disabled={busyId === entry.id}
                  onClick={() => handleDecide(entry, true, false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-palm px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-palm-light disabled:opacity-60"
                >
                  {busyId === entry.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Approve
                </button>
                {entry.email && (
                  <button
                    type="button"
                    disabled={busyId === entry.id}
                    onClick={() => handleDecide(entry, true, true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-coral-500 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-coral-600 disabled:opacity-60"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Approve &amp; Email
                  </button>
                )}
              </>
            )}

            {entry.status === 'pending' && (
              <button
                type="button"
                disabled={busyId === entry.id}
                onClick={() => handleDecide(entry, false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-terracotta hover:bg-terracotta/10 disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            )}
          </div>
        </div>
      ))}

      {pendingCount > 0 && (
        <p className="text-xs font-medium text-coral-600">
          {pendingCount} registration{pendingCount === 1 ? '' : 's'} awaiting approval.
        </p>
      )}
    </div>
  );
}
