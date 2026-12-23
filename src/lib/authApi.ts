import { getSupabaseClient, supabase } from './supabase';

export interface WeddingMemberProfile {
  user_id: string;
  is_admin: boolean;
  guest_id: string | null;
  full_name: string;
  email: string;
  phone_optional: string | null;
  address_optional: string | null;
  household_id: string | null;
  invite_code: string | null;
  approved?: boolean;
}

export interface InviteVerificationResult {
  valid: boolean;
  already_registered?: boolean;
  reason?: string;
  guest_id?: string | null;
  household_id?: string | null;
  household_name?: string | null;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string | null;
  phone_optional?: string | null;
  address_optional?: string | null;
}

export async function fetchMyWeddingProfile(): Promise<WeddingMemberProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('wedding_get_my_profile');
  if (error) {
    console.warn('Could not load wedding profile:', error.message);
    return null;
  }
  return (data as WeddingMemberProfile | null) ?? null;
}

export async function verifyInvitation(
  inviteCode: string,
  identifier: string
): Promise<InviteVerificationResult> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc('wedding_verify_invite', {
    p_code: inviteCode.trim(),
    p_identifier: identifier.trim(),
  });

  if (error) {
    throw new Error(error.message);
  }

  return (data as InviteVerificationResult) ?? {
    valid: false,
    reason: 'Could not verify invitation.',
  };
}

export interface RegisterInvitedGuestInput {
  inviteCode: string;
  identifier: string;
  fullName: string;
  email: string;
  password: string;
  phoneOptional?: string;
  addressOptional?: string;
}

export async function registerInvitedGuest(
  input: RegisterInvitedGuestInput
): Promise<void> {
  const client = getSupabaseClient();

  const { data, error } = await client.functions.invoke<{
    registered?: boolean;
    error?: string;
  }>('wedding-register-guest', {
    body: {
      inviteCode: input.inviteCode.trim().toUpperCase(),
      identifier: input.identifier.trim(),
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      phoneOptional: input.phoneOptional?.trim() || undefined,
      addressOptional: input.addressOptional?.trim() || undefined,
    },
  });

  if (error) {
    // Try to extract server JSON error body when Edge Function returns 4xx
    const fallbackMessage =
      (data as { error?: string } | null)?.error ??
      error.message ??
      'Could not complete registration.';
    throw new Error(fallbackMessage);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  // Immediately sign in with the newly created email & password
  const { error: signInErr } = await client.auth.signInWithPassword({
    email: input.email.trim().toLowerCase(),
    password: input.password,
  });

  if (signInErr) {
    throw new Error(signInErr.message);
  }
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) {
    throw new Error(error.message);
  }
}

export async function signOutWedding(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}
