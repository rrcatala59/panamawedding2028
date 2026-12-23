import { supabase } from './supabase';

export interface WeddingPostRow {
  id: string;
  title: string;
  slug: string;
  body: string;
  published: boolean;
  created_at: string;
}

export interface WeddingEventRow {
  id: string;
  title: string;
  starts_at: string;
  location: string;
  category: string;
  description: string;
  rsvp_deadline: string | null;
}

export interface WeddingPhotoRow {
  id: string;
  album: string;
  object_key: string;
  public_url: string;
  caption: string | null;
  uploaded_by_email: string | null;
  approved: boolean;
  created_at: string;
}

export interface WeddingGuestRow {
  id: string;
  full_name: string;
  first_name?: string | null;
  last_name?: string | null;
  email: string | null;
  address_optional: string | null;
  phone_optional: string | null;
  invite_code: string | null;
  household_id?: string | null;
  auth_user_id?: string | null;
  approved?: boolean;
  registered_at: string;
}

export interface WeddingRsvpRow {
  id: string;
  guest_id: string;
  attending: boolean;
  meal_choice: string | null;
  dietary_notes: string | null;
  flight_info: string | null;
  updated_at: string;
}

export async function fetchPublishedPosts(): Promise<WeddingPostRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_posts')
    .select('id, title, slug, body, published, created_at')
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('Could not fetch wedding_posts:', error.message);
    return [];
  }
  return (data ?? []) as WeddingPostRow[];
}

export async function fetchWeddingEvents(): Promise<WeddingEventRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_events')
    .select('id, title, starts_at, location, category, description, rsvp_deadline')
    .order('starts_at', { ascending: true });

  if (error) {
    console.warn('Could not fetch wedding_events:', error.message);
    return [];
  }
  return (data ?? []) as WeddingEventRow[];
}

export async function fetchApprovedPhotos(): Promise<WeddingPhotoRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('wedding_photos')
    .select('id, album, object_key, public_url, caption, uploaded_by_email, approved, created_at')
    .eq('approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('Could not fetch wedding_photos:', error.message);
    return [];
  }
  return (data ?? []) as WeddingPhotoRow[];
}

export interface SubmitRsvpInput {
  fullName: string;
  email: string;
  attending: boolean;
  mealChoice?: string;
  dietaryNotes?: string;
  flightInfo?: string;
  phoneOptional?: string;
  addressOptional?: string;
  inviteCode?: string;
}

export async function submitGuestRsvp(
  input: SubmitRsvpInput
): Promise<{ savedRemotely: boolean; error?: string }> {
  if (!supabase) {
    return { savedRemotely: false };
  }

  const { error } = await supabase.rpc('wedding_submit_rsvp', {
    p_full_name: input.fullName,
    p_email: input.email,
    p_attending: input.attending,
    p_meal_choice: input.mealChoice || null,
    p_dietary_notes: input.dietaryNotes || null,
    p_flight_info: input.flightInfo || null,
    p_phone_optional: input.phoneOptional || null,
    p_address_optional: input.addressOptional || null,
    p_invite_code: input.inviteCode || null,
  });

  if (error) {
    return { savedRemotely: false, error: error.message };
  }

  return { savedRemotely: true };
}
