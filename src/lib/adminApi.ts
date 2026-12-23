import { getSupabaseClient } from './supabase';

// ----------------------------------------------------------------------------
// Admin directory + registration queue + guest-blog moderation helpers.
// All reads/writes flow through wedding_-prefixed SECURITY DEFINER RPCs so the
// master-admin hierarchy is enforced by the database, never the client.
// ----------------------------------------------------------------------------

export interface AdminDirectoryEntry {
  id: string;
  email: string;
  full_name: string;
  role: 'master_admin' | 'admin';
  is_active: boolean;
  created_at: string | null;
}

export interface RegistrationQueueEntry {
  id: string;
  guest_id?: string | null;
  email: string;
  full_name: string;
  phone_optional?: string | null;
  invite_code: string | null;
  household_name: string | null;
  status: 'pending' | 'approved' | 'rejected';
  decided_by_email: string | null;
  decided_at: string | null;
  created_at: string | null;
}

export interface AdminRpcResult<T> {
  data: T;
  error?: string;
}

async function callRpc<T>(fn: string, args: Record<string, unknown>): Promise<AdminRpcResult<T>> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc(fn, args);
  if (error) return { data: null as T, error: error.message };
  return { data: (data as T) ?? (null as T) };
}

export async function listAdminUsers(): Promise<AdminRpcResult<AdminDirectoryEntry[]>> {
  const result = await callRpc<AdminDirectoryEntry[]>('wedding_list_admin_users', {});
  // Non-admins get null back from the RPC
  return { ...result, data: result.data ?? [] };
}

export async function createAdminUser(input: {
  email: string;
  fullName: string;
  role: 'master_admin' | 'admin';
}): Promise<AdminRpcResult<{ success?: boolean; error?: string }>> {
  return callRpc('wedding_create_admin_user', {
    p_email: input.email.trim().toLowerCase(),
    p_full_name: input.fullName.trim(),
    p_role: input.role,
  });
}

export async function updateAdminUser(input: {
  id: string;
  role?: 'master_admin' | 'admin' | null;
  fullName?: string | null;
  isActive?: boolean | null;
}): Promise<AdminRpcResult<{ success?: boolean; error?: string }>> {
  return callRpc('wedding_update_admin_user', {
    p_id: input.id,
    p_role: input.role ?? null,
    p_full_name: input.fullName ?? null,
    p_is_active: input.isActive ?? null,
  });
}

export async function deleteAdminUser(
  id: string
): Promise<AdminRpcResult<{ success?: boolean; error?: string }>> {
  return callRpc('wedding_delete_admin_user', { p_id: id });
}

export async function listRegistrations(): Promise<AdminRpcResult<RegistrationQueueEntry[]>> {
  const result = await callRpc<RegistrationQueueEntry[]>('wedding_list_registrations', {});
  return { ...result, data: result.data ?? [] };
}

export async function decideRegistration(
  registrationId: string,
  approve: boolean
): Promise<AdminRpcResult<{ status?: string; error?: string }>> {
  return callRpc(
    approve ? 'wedding_approve_registration' : 'wedding_reject_registration',
    { p_registration_id: registrationId }
  );
}

// ----------------------------------------------------------------------------
// Auth-account provisioning via the wedding-admin-accounts edge function
// (service role required to create users / set passwords).
// ----------------------------------------------------------------------------

export async function provisionAdminAccount(input: {
  email: string;
  fullName: string;
  password: string;
  role: 'master_admin' | 'admin';
}): Promise<{ error?: string }> {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke<{
    created?: boolean;
    error?: string;
  }>('wedding-admin-accounts', {
    body: {
      action: 'provision',
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      password: input.password,
      role: input.role,
    },
  });

  if (error) {
    return { error: (data as { error?: string } | null)?.error ?? error.message };
  }
  if (data?.error) return { error: data.error };
  return {};
}

export async function setAdminPassword(input: {
  email: string;
  password: string;
}): Promise<{ error?: string }> {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke<{ updated?: boolean; error?: string }>(
    'wedding-admin-accounts',
    {
      body: {
        action: 'set_password',
        email: input.email.trim().toLowerCase(),
        password: input.password,
      },
    }
  );

  if (error) {
    return { error: (data as { error?: string } | null)?.error ?? error.message };
  }
  if (data?.error) return { error: data.error };
  return {};
}

export async function disableAdminAccount(email: string): Promise<{ error?: string }> {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke<{ disabled?: boolean; error?: string }>(
    'wedding-admin-accounts',
    { body: { action: 'disable', email: email.trim().toLowerCase() } }
  );

  if (error) {
    return { error: (data as { error?: string } | null)?.error ?? error.message };
  }
  if (data?.error) return { error: data.error };
  return {};
}

// ----------------------------------------------------------------------------
// Guest-blog moderation (wedding_blog_posts.approved)
// ----------------------------------------------------------------------------

export async function setBlogPostApproval(
  postId: string,
  approved: boolean
): Promise<AdminRpcResult<{ status?: string; error?: string }>> {
  return callRpc('wedding_set_blog_post_approval', {
    p_post_id: postId,
    p_approved: approved,
  });
}
