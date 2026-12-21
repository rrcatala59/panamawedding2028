import { createClient, SupabaseClient, User } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

export function createAdminClient(): SupabaseClient {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get('authorization') ?? '';
  if (!authHeader.toLowerCase().startsWith('bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

export interface AdminCheckResult {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: User | null;
}

/**
 * Verifies the caller's Supabase JWT using auth.getUser() and checks
 * wedding admin status via app_metadata claims OR public.wedding_admins.
 * Never trusts user_metadata.
 */
export async function verifyWeddingAdmin(
  req: Request,
  supabaseAdmin: SupabaseClient
): Promise<AdminCheckResult> {
  const token = extractBearerToken(req);
  if (!token) {
    return { isAuthenticated: false, isAdmin: false, user: null };
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user || data.user.is_anonymous) {
    return { isAuthenticated: false, isAdmin: false, user: null };
  }

  const user = data.user;
  const appMeta = (user.app_metadata ?? {}) as Record<string, unknown>;
  const hasAdminClaim =
    appMeta.role === 'wedding_admin' ||
    appMeta.wedding_admin === true ||
    String(appMeta.wedding_admin ?? '').toLowerCase() === 'true';

  if (hasAdminClaim) {
    return { isAuthenticated: true, isAdmin: true, user };
  }

  const normalizedEmail = (user.email ?? '').trim().toLowerCase();
  if (!normalizedEmail) {
    return { isAuthenticated: true, isAdmin: false, user };
  }

  const { data: adminRow, error: adminErr } = await supabaseAdmin
    .from('wedding_admins')
    .select('email')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (adminErr) {
    throw new Error(`Failed to check wedding_admins: ${adminErr.message}`);
  }

  return {
    isAuthenticated: true,
    isAdmin: Boolean(adminRow),
    user,
  };
}

export interface VerifiedGuest {
  id: string;
  full_name: string;
  email: string;
}

/**
 * Validates a guest upload identity using email + invite_code against
 * public.wedding_guests (service_role lookup; never exposes other guests).
 */
export async function verifyWeddingGuest(
  supabaseAdmin: SupabaseClient,
  guestEmail: string,
  inviteCode: string
): Promise<VerifiedGuest | null> {
  const normalizedEmail = guestEmail.trim().toLowerCase();
  const normalizedCode = inviteCode.trim();

  if (!normalizedEmail || !normalizedCode) {
    return null;
  }

  const { data, error } = await supabaseAdmin
    .from('wedding_guests')
    .select('id, full_name, email, invite_code')
    .ilike('email', normalizedEmail)
    .eq('invite_code', normalizedCode)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    full_name: data.full_name,
    email: data.email,
  };
}
