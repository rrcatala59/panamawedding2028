import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Mail,
  Pencil,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '../../lib/supabase';
import { WeddingGuestRow, WeddingRsvpRow } from '../../lib/weddingDb';
import {
  EmailRecipientGuest,
  sendPersonalizedEmailsToGuests,
} from '../../lib/weddingApi';

interface GuestListAdminProps {
  guests: WeddingGuestRow[];
  rsvps: WeddingRsvpRow[];
  adminEmail: string;
  onRefresh: () => Promise<void> | void;
  onStatus: (message: string) => void;
  onError: (message: string) => void;
}

type GuestFilter = 'all' | 'pending_approval' | 'approved' | 'registered' | 'attending';

const INVITE_TEMPLATE = {
  subject: "You're Invited! Allison & Ryan's Panama Wedding 2028",
  body: `We are so excited to invite you to celebrate our wedding in Panama City on April 10, 2028!\n\nTo access our private wedding website, travel guide, hotel map, guest blog, and RSVP, please register using your personal invitation code:\n\nWebsite: https://panamawedding2028.com\nInvitation Code: {{invite_code}}\n\nWe can't wait to celebrate with you!`,
};

const APPROVAL_TEMPLATE = {
  subject: 'Your Account Is Approved — Panama Wedding 2028!',
  body: `Great news! Your registration for Allison & Ryan's Panama Wedding 2028 has been approved.\n\nYou can now sign in anytime at https://panamawedding2028.com with your email and password to view wedding details, Panama guides, hotels, photos, and RSVP.\n\nSee you in Panama!`,
};

function makeInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PW28-${suffix}`;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? fullName.trim(),
    lastName: parts.slice(1).join(' '),
  };
}

export function GuestListAdmin({
  guests,
  rsvps,
  adminEmail,
  onRefresh,
  onStatus,
  onError,
}: GuestListAdminProps) {
  const composerRef = useRef<HTMLDivElement | null>(null);

  // Add Guest form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCode, setNewCode] = useState(makeInviteCode);
  const [newApproved, setNewApproved] = useState(true);
  const [newSendInvite, setNewSendInvite] = useState(false);
  const [adding, setAdding] = useState(false);

  // Bulk import
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkApproved, setBulkApproved] = useState(true);
  const [bulkSaving, setBulkSaving] = useState(false);

  // Filters & search
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<GuestFilter>('all');

  // Row states
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  // Email composer state
  const [showComposer, setShowComposer] = useState(false);
  const [emailSubject, setEmailSubject] = useState(INVITE_TEMPLATE.subject);
  const [emailBody, setEmailBody] = useState(INVITE_TEMPLATE.body);
  const [sendingEmail, setSendingEmail] = useState(false);

  const rsvpByGuestId = useMemo(
    () => new Map(rsvps.map((r) => [r.guest_id, r])),
    [rsvps]
  );

  const counts = useMemo(() => {
    const pendingApproval = guests.filter((g) => g.approved === false).length;
    const approved = guests.filter((g) => g.approved !== false).length;
    const registered = guests.filter((g) => Boolean(g.auth_user_id)).length;
    const attending = guests.filter(
      (g) => rsvpByGuestId.get(g.id)?.attending === true
    ).length;
    return { pendingApproval, approved, registered, attending };
  }, [guests, rsvpByGuestId]);

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guests.filter((guest) => {
      if (filter === 'pending_approval' && guest.approved !== false) return false;
      if (filter === 'approved' && guest.approved === false) return false;
      if (filter === 'registered' && !guest.auth_user_id) return false;
      if (filter === 'attending' && !rsvpByGuestId.get(guest.id)?.attending) {
        return false;
      }

      if (!q) return true;
      return (
        guest.full_name.toLowerCase().includes(q) ||
        (guest.email ?? '').toLowerCase().includes(q) ||
        (guest.phone_optional ?? '').toLowerCase().includes(q) ||
        (guest.invite_code ?? '').toLowerCase().includes(q)
      );
    });
  }, [guests, search, filter, rsvpByGuestId]);

  const selectedRecipients = useMemo<EmailRecipientGuest[]>(() => {
    return guests
      .filter((g) => selectedIds.has(g.id) && Boolean(g.email?.trim()))
      .map((g) => ({
        id: g.id,
        full_name: g.full_name,
        email: (g.email ?? '').trim().toLowerCase(),
        invite_code: g.invite_code,
      }));
  }, [guests, selectedIds]);

  const openComposer = () => {
    setShowComposer(true);
    window.setTimeout(() => {
      composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const toggleSelected = (guestId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(guestId)) next.delete(guestId);
      else next.add(guestId);
      return next;
    });
  };

  const selectGuests = (list: WeddingGuestRow[]) => {
    const next = new Set<string>();
    for (const g of list) {
      if (g.email?.trim()) next.add(g.id);
    }
    setSelectedIds(next);
  };

  const handleCopyCode = async (guest: WeddingGuestRow) => {
    if (!guest.invite_code) return;
    try {
      await navigator.clipboard.writeText(guest.invite_code);
      setCopiedId(guest.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onError('Could not copy invite code.');
    }
  };

  const handleAddGuest = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAdding(true);
    onError('');
    onStatus('');

    const fullName = newName.trim();
    const email = newEmail.trim().toLowerCase();
    const phone = newPhone.trim() || null;
    const address = newAddress.trim() || null;
    const inviteCode = (newCode.trim() || makeInviteCode()).toUpperCase();
    const { firstName, lastName } = splitName(fullName);

    const { data: inserted, error } = await supabase
      .from('wedding_guests')
      .insert({
        full_name: fullName,
        first_name: firstName,
        last_name: lastName,
        email,
        phone_optional: phone,
        address_optional: address,
        invite_code: inviteCode,
        approved: newApproved,
      })
      .select('id, full_name, email, invite_code')
      .single();

    if (error) {
      setAdding(false);
      onError(error.message);
      return;
    }

    let emailNote = '';
    if (newSendInvite && inserted) {
      const res = await sendPersonalizedEmailsToGuests(
        [
          {
            id: inserted.id,
            full_name: inserted.full_name,
            email: inserted.email ?? email,
            invite_code: inserted.invite_code,
          },
        ],
        INVITE_TEMPLATE.subject,
        INVITE_TEMPLATE.body
      );
      if (res.failedCount > 0) {
        onError(`Guest saved, but email failed: ${res.errors.join(' | ')}`);
      } else {
        emailNote = ` and invitation sent from updates@panamawedding2028.com`;
      }
    }

    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewAddress('');
    setNewCode(makeInviteCode());
    setNewApproved(true);
    setNewSendInvite(false);
    setAdding(false);
    onStatus(`Added ${fullName} (code ${inviteCode})${emailNote}.`);
    await onRefresh();
  };

  const handleBulkImport = async () => {
    if (!supabase) return;
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      onError('Paste at least one guest line: Full Name, email@example.com, +1 555-0100');
      return;
    }

    setBulkSaving(true);
    onError('');
    onStatus('');

    const rows = lines.map((line) => {
      const parts = line.split(/[,\t;]+/).map((p) => p.trim());
      const fullName = parts[0] || 'Guest';
      const email = (parts[1] || '').toLowerCase() || null;
      const phone = parts[2] || null;
      const customCode = (parts[3] || '').toUpperCase() || makeInviteCode();
      const { firstName, lastName } = splitName(fullName);
      return {
        full_name: fullName,
        first_name: firstName,
        last_name: lastName,
        email,
        phone_optional: phone,
        invite_code: customCode,
        approved: bulkApproved,
      };
    });

    const { error } = await supabase.from('wedding_guests').insert(rows);
    setBulkSaving(false);

    if (error) {
      onError(`Bulk import failed: ${error.message}`);
      return;
    }

    setBulkText('');
    setShowBulk(false);
    onStatus(`Added ${rows.length} guest(s) with unique invite codes.`);
    await onRefresh();
  };

  const handleToggleApprove = async (guest: WeddingGuestRow) => {
    if (!supabase) return;
    const nextApproved = guest.approved === false;
    setApprovingId(guest.id);
    onError('');

    const { error } = await supabase
      .from('wedding_guests')
      .update({ approved: nextApproved })
      .eq('id', guest.id);

    if (error) {
      setApprovingId(null);
      onError(error.message);
      return;
    }

    // Keep wedding_registrations queue synchronized with guest approval status
    const syncPayload = {
      status: nextApproved ? 'approved' : 'pending',
      decided_by_email: nextApproved ? adminEmail.toLowerCase() : null,
      decided_at: nextApproved ? new Date().toISOString() : null,
    };

    const byGuest = await supabase
      .from('wedding_registrations')
      .update(syncPayload)
      .eq('guest_id', guest.id);

    if (byGuest.error && guest.email) {
      await supabase
        .from('wedding_registrations')
        .update(syncPayload)
        .ilike('email', guest.email);
    } else if (guest.email) {
      await supabase
        .from('wedding_registrations')
        .update(syncPayload)
        .ilike('email', guest.email);
    }

    setApprovingId(null);
    onStatus(
      nextApproved
        ? `${guest.full_name} approved — they can now sign in to panamawedding2028.com.`
        : `${guest.full_name} set to pending approval.`
    );
    await onRefresh();
  };

  const startEdit = (guest: WeddingGuestRow) => {
    setEditingId(guest.id);
    setEditName(guest.full_name);
    setEditEmail(guest.email ?? '');
    setEditPhone(guest.phone_optional ?? '');
    setEditCode(guest.invite_code ?? '');
  };

  const saveEdit = async (guest: WeddingGuestRow) => {
    if (!supabase || !editName.trim()) return;
    setEditSaving(true);
    const { firstName, lastName } = splitName(editName.trim());

    const { error } = await supabase
      .from('wedding_guests')
      .update({
        full_name: editName.trim(),
        first_name: firstName,
        last_name: lastName,
        email: editEmail.trim().toLowerCase() || null,
        phone_optional: editPhone.trim() || null,
        invite_code: editCode.trim().toUpperCase() || null,
      })
      .eq('id', guest.id);

    setEditSaving(false);
    if (error) {
      onError(error.message);
      return;
    }

    setEditingId(null);
    onStatus(`Updated ${editName.trim()}.`);
    await onRefresh();
  };

  const handleDeleteGuest = async (guest: WeddingGuestRow) => {
    if (!supabase) return;
    if (!window.confirm(`Remove ${guest.full_name} from the guest list?`)) return;

    const { error } = await supabase
      .from('wedding_guests')
      .delete()
      .eq('id', guest.id);

    if (error) {
      onError(error.message);
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(guest.id);
      return next;
    });
    onStatus(`Removed ${guest.full_name}.`);
    await onRefresh();
  };

  const handleQuickEmailSingle = (guest: WeddingGuestRow) => {
    if (!guest.email?.trim()) {
      onError(`${guest.full_name} does not have an email address yet.`);
      return;
    }
    setSelectedIds(new Set([guest.id]));
    if (guest.approved === false || guest.auth_user_id) {
      setEmailSubject(APPROVAL_TEMPLATE.subject);
      setEmailBody(APPROVAL_TEMPLATE.body);
    } else {
      setEmailSubject(INVITE_TEMPLATE.subject);
      setEmailBody(INVITE_TEMPLATE.body);
    }
    openComposer();
  };

  const handleSendSelectedEmails = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedRecipients.length === 0) {
      onError('Check the Email box next to at least one guest first.');
      return;
    }
    if (!emailSubject.trim() || !emailBody.trim()) {
      onError('Subject and message are required.');
      return;
    }

    setSendingEmail(true);
    onError('');
    onStatus('');

    const result = await sendPersonalizedEmailsToGuests(
      selectedRecipients,
      emailSubject.trim(),
      emailBody.trim()
    );

    setSendingEmail(false);

    if (result.failedCount > 0 && result.errors.length > 0) {
      onError(result.errors.join(' | '));
    }

    if (result.sentCount > 0) {
      onStatus(
        `Sent ${result.sentCount} email(s) from ${result.from}` +
          (result.failedCount > 0 ? ` (${result.failedCount} failed).` : '.')
      );
      if (result.failedCount === 0) {
        setSelectedIds(new Set());
        setShowComposer(false);
      }
    }
  };

  const handleExportXlsx = () => {
    if (guests.length === 0) {
      onError('No guests to export yet.');
      return;
    }

    const rows = guests.map((guest) => {
      const rsvp = rsvpByGuestId.get(guest.id);
      return {
        'Full Name': guest.full_name,
        Email: guest.email ?? '',
        'Tel Number': guest.phone_optional ?? '',
        'Invite Code': guest.invite_code ?? '',
        Approved: guest.approved === false ? 'Pending' : 'Approved',
        'Registered Account': guest.auth_user_id ? 'Yes' : 'No',
        RSVP: rsvp ? (rsvp.attending ? 'Attending' : 'Declined') : 'Pending',
        'Meal Choice': rsvp?.meal_choice ?? '',
        'Dietary Notes': rsvp?.dietary_notes ?? '',
        'Flight Info': rsvp?.flight_info ?? '',
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 24 },
      { wch: 28 },
      { wch: 18 },
      { wch: 16 },
      { wch: 12 },
      { wch: 18 },
      { wch: 12 },
      { wch: 24 },
      { wch: 24 },
      { wch: 24 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Guest List');
    XLSX.writeFile(workbook, 'complete-guest-list.xlsx');
  };

  return (
    <div className="space-y-6">
      {/* Add Guest Card */}
      <form
        onSubmit={handleAddGuest}
        className="rounded-2xl border border-sand-dark bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
              <UserPlus className="h-5 w-5 text-gold" />
              Add Guest to Complete Guest List
            </h2>
            <p className="mt-0.5 text-xs text-stone">
              Emails are sent from{' '}
              <strong className="text-palm">updates@panamawedding2028.com</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowBulk((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark bg-sand/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-palm hover:border-palm"
            >
              <Upload className="h-3.5 w-3.5" />
              {showBulk ? 'Hide Bulk Paste' : 'Bulk Paste Guests'}
            </button>
            <button
              type="button"
              onClick={handleExportXlsx}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-palm hover:border-palm"
            >
              <Download className="h-3.5 w-3.5" />
              Export XLSX
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Full Name *"
            className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
          />
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Email Address *"
            className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
          />
          <input
            type="tel"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="Tel Number"
            className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              placeholder="Invite Code"
              className="min-w-0 flex-1 rounded-xl border border-sand-dark px-3.5 py-2.5 font-mono text-sm uppercase outline-none focus:border-palm"
            />
            <button
              type="button"
              onClick={() => setNewCode(makeInviteCode())}
              title="Generate new invite code"
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-sand-dark bg-sand/50 px-3 text-palm hover:bg-sand"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder="Address (optional)"
            className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5 text-xs text-ink">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={newApproved}
                onChange={(e) => setNewApproved(e.target.checked)}
                className="h-4 w-4 accent-palm"
              />
              Approve guest (allow sign-in)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={newSendInvite}
                onChange={(e) => setNewSendInvite(e.target.checked)}
                className="h-4 w-4 accent-coral-500"
              />
              Email invite code now (from updates@panamawedding2028.com)
            </label>
          </div>

          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
          >
            {adding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save Guest
          </button>
        </div>
      </form>

      {/* Bulk Import Panel */}
      {showBulk && (
        <div className="rounded-2xl border border-gold/40 bg-sand/50 p-6">
          <h3 className="font-serif text-xl text-palm">Bulk Paste Guest List</h3>
          <p className="mt-1 text-xs text-stone">
            Paste one guest per line:{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-palm">
              Full Name, email@example.com, +1 401-555-0100
            </code>{' '}
            (phone and custom 4th invite code column are optional — blank invite
            codes auto-generate as <code>PW28-XXXXXX</code>).
          </p>
          <textarea
            rows={5}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={`Jordan Miller, jordan@example.com, +1 401-555-0123\nMaria Lopez, maria@example.com, +507 6000-1234`}
            className="mt-3 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 font-mono text-xs outline-none focus:border-palm"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={bulkApproved}
                onChange={(e) => setBulkApproved(e.target.checked)}
                className="h-4 w-4 accent-palm"
              />
              Mark all imported guests as Approved
            </label>
            <button
              type="button"
              onClick={handleBulkImport}
              disabled={bulkSaving}
              className="inline-flex items-center gap-2 rounded-full bg-palm px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-palm-light disabled:opacity-60"
            >
              {bulkSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Import Guests
            </button>
          </div>
        </div>
      )}

      {/* Search, Filter & Email Selection Toolbar */}
      <div className="space-y-4 rounded-2xl border border-sand-dark bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, tel number, or invite code..."
              className="w-full rounded-full border border-sand-dark bg-sand/30 py-2 pl-10 pr-4 text-sm outline-none focus:border-palm focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${guests.length})` },
                {
                  id: 'pending_approval',
                  label: `Pending Approval (${counts.pendingApproval})`,
                },
                { id: 'approved', label: `Approved (${counts.approved})` },
                { id: 'registered', label: `Registered (${counts.registered})` },
                { id: 'attending', label: `Attending (${counts.attending})` },
              ] as Array<{ id: GuestFilter; label: string }>
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  filter === pill.id
                    ? pill.id === 'pending_approval' && counts.pendingApproval > 0
                      ? 'bg-coral-500 text-white'
                      : 'bg-palm text-ivory'
                    : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-dark/70 pt-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone">
            <span className="font-semibold text-palm">
              {selectedRecipients.length} guest(s) checked for email
            </span>
            <button
              type="button"
              onClick={() => selectGuests(filteredGuests)}
              className="rounded-full border border-sand-dark px-2.5 py-1 text-[11px] font-medium text-palm hover:bg-sand"
            >
              Check Visible
            </button>
            <button
              type="button"
              onClick={() =>
                selectGuests(guests.filter((g) => g.approved === false))
              }
              className="rounded-full border border-sand-dark px-2.5 py-1 text-[11px] font-medium text-palm hover:bg-sand"
            >
              Check Pending
            </button>
            <button
              type="button"
              onClick={() =>
                selectGuests(guests.filter((g) => g.approved !== false))
              }
              className="rounded-full border border-sand-dark px-2.5 py-1 text-[11px] font-medium text-palm hover:bg-sand"
            >
              Check Approved
            </button>
            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedIds(new Set());
                  setShowComposer(false);
                }}
                className="rounded-full px-2.5 py-1 text-[11px] font-medium text-terracotta hover:bg-terracotta/10"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openComposer}
            disabled={selectedRecipients.length === 0}
            className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm transition-colors hover:bg-coral-600 disabled:opacity-45"
          >
            <Mail className="h-3.5 w-3.5" />
            Compose &amp; Send Email ({selectedRecipients.length})
          </button>
        </div>
      </div>

      {/* Inline Email Composer Box */}
      {(showComposer || selectedRecipients.length > 0) && (
        <div
          ref={composerRef}
          className="rounded-2xl border-2 border-coral-400/50 bg-coral-50/60 p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-coral-600">
                From: Allison &amp; Ryan - Panama Wedding 2028 &lt;updates@panamawedding2028.com&gt;
              </p>
              <h3 className="mt-1 font-serif text-2xl text-palm">
                Send Email to Checked Guests ({selectedRecipients.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="rounded-full p-1.5 text-stone hover:bg-white hover:text-palm"
              aria-label="Hide composer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {selectedRecipients.map((r) => (
              <span
                key={r.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark bg-white px-2.5 py-1 text-[11px] text-palm"
              >
                <span className="font-medium">{r.full_name}</span>
                <span className="text-stone">({r.email})</span>
                <button
                  type="button"
                  onClick={() => toggleSelected(r.id)}
                  className="text-stone hover:text-terracotta"
                  aria-label={`Remove ${r.full_name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmailSubject(INVITE_TEMPLATE.subject);
                setEmailBody(INVITE_TEMPLATE.body);
              }}
              className="rounded-full border border-palm/30 bg-white px-3.5 py-1 text-[11px] font-semibold text-palm hover:bg-palm hover:text-ivory"
            >
              Template: Invite + Code
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailSubject(APPROVAL_TEMPLATE.subject);
                setEmailBody(APPROVAL_TEMPLATE.body);
              }}
              className="rounded-full border border-palm/30 bg-white px-3.5 py-1 text-[11px] font-semibold text-palm hover:bg-palm hover:text-ivory"
            >
              Template: Approval Welcome
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailSubject('');
                setEmailBody('');
              }}
              className="rounded-full border border-sand-dark bg-white px-3.5 py-1 text-[11px] font-semibold text-stone hover:text-palm"
            >
              Blank Custom Email
            </button>
          </div>

          <form onSubmit={handleSendSelectedEmails} className="mt-4 space-y-3">
            <input
              type="text"
              required
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Email Subject *"
              className="w-full rounded-xl border border-sand-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-palm"
            />
            <textarea
              rows={5}
              required
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              placeholder="Write your message... Use {{first_name}}, {{full_name}}, or {{invite_code}} to personalize."
              className="w-full rounded-xl border border-sand-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-palm"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-stone">
                Placeholders auto-fill per guest:{' '}
                <code>{'{{first_name}}'}</code>, <code>{'{{full_name}}'}</code>,{' '}
                <code>{'{{invite_code}}'}</code>
              </p>
              <button
                type="submit"
                disabled={sendingEmail || selectedRecipients.length === 0}
                className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm hover:bg-coral-600 disabled:opacity-60"
              >
                {sendingEmail ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Send Email to {selectedRecipients.length} Guest(s)
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Complete Guest List Table */}
      <div className="overflow-x-auto rounded-2xl border border-sand-dark bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand-dark bg-sand/60 text-[11px] font-semibold uppercase tracking-wider text-stone">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Tel Number</th>
              <th className="px-4 py-3">Invite Code</th>
              <th className="px-4 py-3 text-center">Approve</th>
              <th className="px-4 py-3 text-center">Email</th>
              <th className="px-4 py-3">RSVP</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-dark/60">
            {filteredGuests.map((guest) => {
              const rsvp = rsvpByGuestId.get(guest.id);
              const isApproved = guest.approved !== false;
              const isCheckedForEmail = selectedIds.has(guest.id);
              const hasEmail = Boolean(guest.email?.trim());
              const isEditing = editingId === guest.id;

              return (
                <tr
                  key={guest.id}
                  className={
                    !isApproved
                      ? 'bg-coral-50/45'
                      : isCheckedForEmail
                      ? 'bg-sand/35'
                      : 'hover:bg-sand/20'
                  }
                >
                  {/* Name */}
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full min-w-[140px] rounded-lg border border-palm px-2 py-1 text-xs"
                      />
                    ) : (
                      <div>
                        <span className="font-medium text-palm">
                          {guest.full_name}
                        </span>
                        {guest.auth_user_id && (
                          <span className="ml-2 rounded-full bg-palm/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-palm">
                            Registered
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  {/* Email */}
                  <td className="px-4 py-3 text-xs text-stone">
                    {isEditing ? (
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full min-w-[160px] rounded-lg border border-palm px-2 py-1 text-xs"
                      />
                    ) : (
                      guest.email || '—'
                    )}
                  </td>

                  {/* Tel Number */}
                  <td className="px-4 py-3 text-xs text-stone whitespace-nowrap">
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full min-w-[120px] rounded-lg border border-palm px-2 py-1 text-xs"
                      />
                    ) : (
                      guest.phone_optional || '—'
                    )}
                  </td>

                  {/* Invite Code */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                        className="w-28 rounded-lg border border-palm px-2 py-1 font-mono text-xs uppercase"
                      />
                    ) : guest.invite_code ? (
                      <button
                        type="button"
                        onClick={() => handleCopyCode(guest)}
                        title="Click to copy invite code"
                        className="inline-flex items-center gap-1 rounded-md bg-sand px-2 py-1 font-mono text-xs font-semibold text-palm hover:bg-sand-dark"
                      >
                        {guest.invite_code}
                        {copiedId === guest.id ? (
                          <Check className="h-3 w-3 text-palm" />
                        ) : (
                          <Copy className="h-3 w-3 text-stone" />
                        )}
                      </button>
                    ) : (
                      <span className="text-xs text-stone">—</span>
                    )}
                  </td>

                  {/* Approve Checkbox */}
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand-dark bg-white px-2.5 py-1 text-[11px] font-semibold">
                      {approvingId === guest.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-palm" />
                      ) : (
                        <input
                          type="checkbox"
                          checked={isApproved}
                          onChange={() => handleToggleApprove(guest)}
                          aria-label={`Approve ${guest.full_name}`}
                          className="h-4 w-4 cursor-pointer accent-palm"
                        />
                      )}
                      <span className={isApproved ? 'text-palm' : 'text-coral-600'}>
                        {isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </label>
                  </td>

                  {/* Send Email Checkbox + Quick Button */}
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isCheckedForEmail}
                        disabled={!hasEmail}
                        onChange={() => toggleSelected(guest.id)}
                        title={
                          hasEmail
                            ? `Select ${guest.full_name} to send email`
                            : 'No email address saved'
                        }
                        aria-label={`Select ${guest.full_name} for email`}
                        className="h-4 w-4 cursor-pointer accent-coral-500 disabled:cursor-not-allowed disabled:opacity-40"
                      />
                      <button
                        type="button"
                        disabled={!hasEmail}
                        onClick={() => handleQuickEmailSingle(guest)}
                        title={`Email ${guest.full_name} now`}
                        aria-label={`Email ${guest.full_name}`}
                        className="rounded-lg p-1 text-palm transition-colors hover:bg-coral-500 hover:text-white disabled:opacity-30"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>

                  {/* RSVP */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    {rsvp ? (
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          rsvp.attending
                            ? 'bg-palm/10 text-palm'
                            : 'bg-terracotta/15 text-terracotta'
                        }`}
                      >
                        {rsvp.attending ? 'Attending' : 'Declined'}
                      </span>
                    ) : (
                      <span className="text-xs text-stone">Pending</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={editSaving}
                          onClick={() => saveEdit(guest)}
                          className="rounded-lg bg-palm px-2.5 py-1 text-[11px] font-semibold text-ivory hover:bg-palm-light"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-sand-dark px-2 py-1 text-[11px] text-stone hover:text-palm"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(guest)}
                          aria-label={`Edit ${guest.full_name}`}
                          className="rounded-lg p-1.5 text-stone hover:bg-sand hover:text-palm"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGuest(guest)}
                          aria-label={`Delete ${guest.full_name}`}
                          className="rounded-lg p-1.5 text-stone hover:bg-terracotta/10 hover:text-terracotta"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {filteredGuests.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-stone">
                  {guests.length === 0
                    ? 'No guests added yet. Add a guest above or use Bulk Paste Guests.'
                    : 'No guests match your current search or filter.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
