import { supabase } from './supabase';

// ----------------------------------------------------------------------------
// Row types for the household-centric wedding tables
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

// ----------------------------------------------------------------------------
// Public site fetchers (anon-safe through RLS)
// ----------------------------------------------------------------------------

export async function fetchSiteBanner(): Promise<SiteBannerRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('site_banner')
    .select('id, enabled, message_en, message_es, link_url, link_label')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    console.warn('Could not fetch site_banner:', error.message);
    return null;
  }
  return (data as SiteBannerRow | null) ?? null;
}

export async function fetchEvents(): Promise<EventRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('events')
    .select(
      'id, title, event_date, venue_name, venue_address, map_url, dress_code, description, sort_order'
    )
    .order('sort_order', { ascending: true });

  if (error) {
    console.warn('Could not fetch events:', error.message);
    return [];
  }
  return (data ?? []) as EventRow[];
}

export async function fetchRegistryItems(): Promise<RegistryItemRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('registry_items')
    .select('id, title, category, external_url, image_url, price, is_claimed')
    .order('title', { ascending: true });

  if (error) {
    console.warn('Could not fetch registry_items:', error.message);
    return [];
  }
  return (data ?? []) as RegistryItemRow[];
}

// ----------------------------------------------------------------------------
// Household RSVP lookup + save (guest side)
// ----------------------------------------------------------------------------

export interface HouseholdMatch {
  household: HouseholdRow;
  guests: GuestRow[];
}

interface GuestWithHousehold extends GuestRow {
  households: HouseholdRow | HouseholdRow[] | null;
}

export async function findHouseholdsByName(
  firstName: string,
  lastName: string
): Promise<HouseholdMatch[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('guests')
    .select(
      'id, household_id, first_name, last_name, email, is_plus_one, households:household_id(id, household_name, access_code, max_plus_ones, notes)'
    )
    .ilike('first_name', `${firstName.trim()}%`)
    .ilike('last_name', `${lastName.trim()}%`)
    .limit(50);

  if (error) {
    console.warn('Household lookup failed:', error.message);
    throw new Error(error.message);
  }

  const rows = (data ?? []) as GuestWithHousehold[];
  const byHousehold = new Map<string, HouseholdMatch>();

  for (const row of rows) {
    const household = Array.isArray(row.households)
      ? row.households[0]
      : row.households;
    if (!household) continue;

    const match = byHousehold.get(household.id) ?? {
      household,
      guests: [],
    };
    match.guests.push({
      id: row.id,
      household_id: row.household_id,
      first_name: row.first_name,
      last_name: row.last_name,
      email: row.email,
      is_plus_one: row.is_plus_one,
    });
    byHousehold.set(household.id, match);
  }

  return Array.from(byHousehold.values());
}

export async function fetchRsvpsForGuests(guestIds: string[]): Promise<RsvpRow[]> {
  if (!supabase || guestIds.length === 0) return [];
  const { data, error } = await supabase
    .from('rsvps')
    .select(
      'id, guest_id, event_id, status, meal_choice, dietary_restrictions, song_request, updated_at'
    )
    .in('guest_id', guestIds);

  if (error) {
    console.warn('Could not fetch rsvps:', error.message);
    return [];
  }
  return (data ?? []) as RsvpRow[];
}

export interface RsvpCellInput {
  guestId: string;
  eventId: string;
  status: RsvpStatus;
  mealChoice: string | null;
  dietaryRestrictions: string | null;
  existingId?: string;
}

export async function saveRsvpCells(cells: RsvpCellInput[]): Promise<{
  saved: boolean;
  error?: string;
}> {
  if (!supabase) return { saved: false, error: 'Supabase is not configured.' };

  try {
    for (const cell of cells) {
      const payload = {
        guest_id: cell.guestId,
        event_id: cell.eventId,
        status: cell.status,
        meal_choice: cell.mealChoice,
        dietary_restrictions: cell.dietaryRestrictions,
        updated_at: new Date().toISOString(),
      };

      const { error } = cell.existingId
        ? await supabase.from('rsvps').update(payload).eq('id', cell.existingId)
        : await supabase.from('rsvps').insert(payload);

      if (error) throw error;
    }
    return { saved: true };
  } catch (err) {
    return {
      saved: false,
      error: err instanceof Error ? err.message : 'Failed to save RSVPs.',
    };
  }
}

// ----------------------------------------------------------------------------
// Admin fetchers + mutations (RLS scopes to wedding admins)
// ----------------------------------------------------------------------------

export async function fetchAdminRsvpData(): Promise<{
  households: HouseholdRow[];
  guests: GuestRow[];
  events: EventRow[];
  rsvps: RsvpRow[];
  error?: string;
}> {
  if (!supabase) {
    return { households: [], guests: [], events: [], rsvps: [], error: 'Supabase is not configured.' };
  }

  const [hhRes, gRes, eRes, rRes] = await Promise.all([
    supabase.from('households').select('*').order('household_name'),
    supabase
      .from('guests')
      .select('id, household_id, first_name, last_name, email, is_plus_one, created_at')
      .order('created_at', { ascending: true }),
    supabase.from('events').select('*').order('sort_order', { ascending: true }),
    supabase.from('rsvps').select('*').order('updated_at', { ascending: false }),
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
    guests: (gRes.data ?? []) as GuestRow[],
    events: (eRes.data ?? []) as EventRow[],
    rsvps: (rRes.data ?? []) as RsvpRow[],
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
        .from('households')
        .update({
          household_name: input.household_name,
          access_code: input.access_code,
          max_plus_ones: input.max_plus_ones,
          notes: input.notes,
        })
        .eq('id', input.id)
    : await supabase.from('households').insert(input);
  return { error: error?.message };
}

export async function deleteHousehold(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase.from('households').delete().eq('id', id);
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
  const { error } = await supabase.from('guests').insert(input);
  return { error: error?.message };
}

export async function deleteGuest(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase.from('guests').delete().eq('id', id);
  return { error: error?.message };
}

export async function updateSiteBanner(
  patch: Partial<Omit<SiteBannerRow, 'id'>>
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('site_banner')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', 1);
  return { error: error?.message };
}
