import { supabase } from './supabase';

// ----------------------------------------------------------------------------
// Row types unified onto the `wedding_`-prefixed schema (shared `expatlifepanama` DB)
// ----------------------------------------------------------------------------

export interface EventRow {
  id: string;
  title: string;
  event_date: string;
  venue_name: string | null;
  venue_address: string | null;
  map_url: string | null;
  dress_code: string | null;
  description: string | null;
  sort_order: number;
}

export interface GuestRow {
  id: string;
  household_id: string | null;
  first_name: string;
  last_name: string;
  email: string | null;
  is_plus_one: boolean;
  approved: boolean;
  created_at?: string;
}

export interface HouseholdRow {
  id: string;
  household_name: string;
  access_code: string | null;
  max_plus_ones: number;
  notes: string | null;
}

export type RsvpStatus = 'pending' | 'attending' | 'declined';

export interface RsvpRow {
  id: string;
  guest_id: string;
  event_id: string;
  status: RsvpStatus;
  meal_choice: string | null;
  dietary_restrictions: string | null;
  song_request: string | null;
  updated_at: string;
}

export interface RegistryItemRow {
  id: string;
  title: string;
  category: string | null;
  external_url: string | null;
  image_url: string | null;
  price: number | null;
  is_claimed: boolean;
}

export interface SiteBannerRow {
  id: number;
  enabled: boolean;
  message_en: string;
  message_es: string;
  link_url: string | null;
  link_label: string | null;
}

export const MEAL_OPTIONS = [
  'Panamanian Corvina (Sea Bass)',
  'Herb-Crusted Beef Tenderloin',
  'Tropical Plant-Based Tasting',
] as const;

export const RSVP_STATUSES: RsvpStatus[] = ['attending', 'declined', 'pending'];

// Internal DB shapes for wedding_events / wedding_guests / wedding_rsvps
interface RawWeddingEventRow {
  id: string;
  title: string;
  starts_at: string;
  location: string;
  venue_address: string | null;
  map_url: string | null;
  dress_code: string | null;
  description: string | null;
  sort_order: number | null;
}

interface RawWeddingGuestRow {
  id: string;
  household_id: string | null;
  full_name: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  is_plus_one: boolean | null;
  approved: boolean | null;
  registered_at: string | null;
}

interface RawWeddingRsvpRow {
  id: string;
  guest_id: string;
  event_id: string | null;
  attending: boolean;
  status: RsvpStatus | null;
  meal_choice: string | null;
  dietary_notes: string | null;
  song_request: string | null;
  updated_at: string;
}

function mapEventRow(row: RawWeddingEventRow): EventRow {
  return {
    id: row.id,
    title: row.title,
    event_date: row.starts_at,
    venue_name: row.location || null,
    venue_address: row.venue_address ?? null,
    map_url: row.map_url ?? null,
    dress_code: row.dress_code ?? null,
    description: row.description ?? null,
    sort_order: row.sort_order ?? 0,
  };
}

function mapGuestRow(row: RawWeddingGuestRow): GuestRow {
  const parts = (row.full_name ?? '').trim().split(/\s+/);
  const fallbackFirst = parts[0] ?? '';
  const fallbackLast = parts.slice(1).join(' ');
  return {
    id: row.id,
    household_id: row.household_id,
    first_name: row.first_name || fallbackFirst,
    last_name: row.last_name ?? fallbackLast,
    email: row.email ?? null,
    is_plus_one: Boolean(row.is_plus_one),
    approved: row.approved ?? true,
    created_at: row.registered_at ?? undefined,
  };
}

function mapRsvpRow(row: RawWeddingRsvpRow): RsvpRow {
  return {
    id: row.id,
    guest_id: row.guest_id,
    event_id: row.event_id ?? '',
    status: row.status ?? (row.attending ? 'attending' : 'declined'),
    meal_choice: row.meal_choice ?? null,
    dietary_restrictions: row.dietary_notes ?? null,
    song_request: row.song_request ?? null,
    updated_at: row.updated_at,
  };
}

// ----------------------------------------------------------------------------
// Public site fetchers (anon-safe through wedding_* RLS)
// ----------------------------------------------------------------------------

export async function fetchSiteBanner(): Promise<SiteBannerRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('wedding_site_banner')
    .select('id, enabled, message_en, message_es, link_url, link_label')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    console.warn('Could not fetch wedding_site_banner:', error.message);
    return null;
  }
  return (data as SiteBannerRow | null) ?? null;
}

export async function fetchEvents(): Promise<EventRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_events')
    .select(
      'id, title, starts_at, location, venue_address, map_url, dress_code, description, sort_order'
    )
    .order('sort_order', { ascending: true })
    .order('starts_at', { ascending: true });

  if (error) {
    console.warn('Could not fetch wedding_events:', error.message);
    return [];
  }
  return ((data ?? []) as RawWeddingEventRow[]).map(mapEventRow);
}

export async function fetchRegistryItems(): Promise<RegistryItemRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_registry_items')
    .select('id, title, category, external_url, image_url, price, is_claimed')
    .order('title', { ascending: true });

  if (error) {
    console.warn('Could not fetch wedding_registry_items:', error.message);
    return [];
  }
  return (data ?? []) as RegistryItemRow[];
}

// ----------------------------------------------------------------------------
// Household RSVP lookup + save (guest side — via scoped SECURITY DEFINER RPCs)
// ----------------------------------------------------------------------------

export interface HouseholdMatch {
  household: HouseholdRow;
  guests: GuestRow[];
  rsvps: RsvpRow[];
}

interface RpcHouseholdMatch {
  household: {
    id: string;
    household_name: string;
    max_plus_ones: number;
  };
  guests: Array<{
    id: string;
    household_id: string | null;
    first_name: string;
    last_name: string;
    is_plus_one: boolean;
  }>;
  rsvps: Array<{
    id: string;
    guest_id: string;
    event_id: string;
    status: RsvpStatus;
    meal_choice: string | null;
    dietary_notes: string | null;
    song_request: string | null;
    updated_at: string;
  }>;
}

export async function findHouseholdsByName(
  firstName: string,
  lastName: string
): Promise<HouseholdMatch[]> {
  if (!supabase) return [];

  const { data, error } = await supabase.rpc('wedding_find_households', {
    p_first_name: firstName.trim(),
    p_last_name: lastName.trim(),
  });

  if (error) {
    console.warn('Household lookup failed:', error.message);
    throw new Error(error.message);
  }

  const rows = (data ?? []) as RpcHouseholdMatch[];
  return rows.map((entry) => ({
    household: {
      id: entry.household.id,
      household_name: entry.household.household_name,
      access_code: null,
      max_plus_ones: entry.household.max_plus_ones ?? 0,
      notes: null,
    },
    guests: (entry.guests ?? []).map((g) => ({
      id: g.id,
      household_id: g.household_id,
      first_name: g.first_name,
      last_name: g.last_name,
      email: null,
      is_plus_one: Boolean(g.is_plus_one),
      approved: true,
    })),
    rsvps: (entry.rsvps ?? []).map((r) => ({
      id: r.id,
      guest_id: r.guest_id,
      event_id: r.event_id,
      status: r.status,
      meal_choice: r.meal_choice,
      dietary_restrictions: r.dietary_notes,
      song_request: r.song_request,
      updated_at: r.updated_at,
    })),
  }));
}

export interface RsvpCellInput {
  guestId: string;
  eventId: string;
  status: RsvpStatus;
  mealChoice: string | null;
  dietaryRestrictions: string | null;
  songRequest?: string | null;
}

export async function saveRsvpCells(
  householdId: string,
  cells: RsvpCellInput[]
): Promise<{ saved: boolean; error?: string }> {
  if (!supabase) return { saved: false, error: 'Supabase is not configured.' };

  const { error } = await supabase.rpc('wedding_save_household_rsvps', {
    p_household_id: householdId,
    p_cells: cells,
  });

  if (error) {
    return { saved: false, error: error.message };
  }

  return { saved: true };
}

// ----------------------------------------------------------------------------
// Admin fetchers + mutations (RLS scopes strictly to wedding_is_admin())
// ----------------------------------------------------------------------------

export async function fetchAdminRsvpData(): Promise<{
  households: HouseholdRow[];
  guests: GuestRow[];
  events: EventRow[];
  rsvps: RsvpRow[];
  error?: string;
}> {
  if (!supabase) {
    return {
      households: [],
      guests: [],
      events: [],
      rsvps: [],
      error: 'Supabase is not configured.',
    };
  }

  const [hhRes, gRes, eRes, rRes] = await Promise.all([
    supabase
      .from('wedding_households')
      .select('id, household_name, access_code, max_plus_ones, notes')
      .order('household_name'),
    supabase
      .from('wedding_guests')
      .select(
        'id, household_id, full_name, first_name, last_name, email, is_plus_one, approved, registered_at'
      )
      .order('registered_at', { ascending: true }),
    supabase
      .from('wedding_events')
      .select(
        'id, title, starts_at, location, venue_address, map_url, dress_code, description, sort_order'
      )
      .order('sort_order', { ascending: true })
      .order('starts_at', { ascending: true }),
    supabase
      .from('wedding_rsvps')
      .select(
        'id, guest_id, event_id, attending, status, meal_choice, dietary_notes, song_request, updated_at'
      )
      .order('updated_at', { ascending: false }),
  ]);

  const firstError = hhRes.error ?? gRes.error ?? eRes.error ?? rRes.error;
  if (firstError) {
    return {
      households: [],
      guests: [],
      events: [],
      rsvps: [],
      error: firstError.message,
    };
  }

  return {
    households: (hhRes.data ?? []) as HouseholdRow[],
    guests: ((gRes.data ?? []) as RawWeddingGuestRow[]).map(mapGuestRow),
    events: ((eRes.data ?? []) as RawWeddingEventRow[]).map(mapEventRow),
    rsvps: ((rRes.data ?? []) as RawWeddingRsvpRow[])
      .filter((r) => Boolean(r.event_id))
      .map(mapRsvpRow),
  };
}

export async function upsertHousehold(input: {
  id?: string;
  household_name: string;
  access_code: string | null;
  max_plus_ones: number;
  notes: string | null;
}): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = input.id
    ? await supabase
        .from('wedding_households')
        .update({
          household_name: input.household_name,
          access_code: input.access_code,
          max_plus_ones: input.max_plus_ones,
          notes: input.notes,
        })
        .eq('id', input.id)
    : await supabase.from('wedding_households').insert(input);
  return { error: error?.message };
}

export async function deleteHousehold(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('wedding_households')
    .delete()
    .eq('id', id);
  return { error: error?.message };
}

export async function insertGuest(input: {
  household_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  is_plus_one: boolean;
}): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const full_name = `${input.first_name.trim()} ${input.last_name.trim()}`.trim();
  const { error } = await supabase.from('wedding_guests').insert({
    household_id: input.household_id,
    full_name,
    first_name: input.first_name.trim(),
    last_name: input.last_name.trim(),
    email: input.email,
    is_plus_one: input.is_plus_one,
  });
  return { error: error?.message };
}

export async function deleteGuest(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase.from('wedding_guests').delete().eq('id', id);
  return { error: error?.message };
}

export async function setAdminGuestEventRsvp(input: {
  existingId?: string;
  guestId: string;
  eventId: string;
  status: RsvpStatus;
}): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const payload = {
    guest_id: input.guestId,
    event_id: input.eventId,
    attending: input.status === 'attending',
    status: input.status,
    updated_at: new Date().toISOString(),
  };

  const { error } = input.existingId
    ? await supabase
        .from('wedding_rsvps')
        .update(payload)
        .eq('id', input.existingId)
    : await supabase.from('wedding_rsvps').insert(payload);

  return { error: error?.message };
}

export async function updateSiteBanner(
  patch: Partial<Omit<SiteBannerRow, 'id'>>
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('wedding_site_banner')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', 1);
  return { error: error?.message };
}
