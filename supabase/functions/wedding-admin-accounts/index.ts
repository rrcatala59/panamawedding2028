/**
 * Supabase Edge Function: wedding-admin-accounts
 * Shared project: expatlifepanama (panamawedding2028.com)
 *
 * Authenticated wedding-admin only. Uses SUPABASE_SERVICE_ROLE_KEY to manage
 * Supabase Auth accounts for the admin panel:
 *
 *  - action: "provision"  -> create an admin Auth account (email + password)
 *                            and register them in public.wedding_admin_users
 *  - action: "set_password" -> set a new password on an existing account
 *                              (admins may change their own; master may change
 *                              any non-master account; master's own password
 *                              is changeable by the master only)
 *  - action: "disable"    -> sign the account out everywhere + deactivate
 *                            and permanently remove it from the directory
 *
 * Registration approve/reject is handled client-side via the
 * wedding_approve_registration / wedding_reject_registration RPCs. *
 * Master-admin rules are enforced server-side via DB RPCs + explicit checks.
 */

import { getCorsHeaders, jsonResponse } from '../_shared/weddingCors.ts';
import { createAdminClient, verifyWeddingAdmin } from '../_shared/weddingAuth.ts';

interface AdminAccountsBody {
  action?: string;
  email?: string;
  fullName?: string;
  password?: string;
  role?: string;
}

interface AdminDirectoryRow {
  id: string;
  email: string;
  full_name: string;
  role: 'master_admin' | 'admin';
  is_active: boolean;
  auth_user_id: string | null;
}

async function getAdminDirectory(
  supabaseAdmin: ReturnType<typeof createAdminClient>
): Promise<AdminDirectoryRow[]> {
  const { data, error } = await supabaseAdmin
    .from('wedding_admin_users')
    .select('id, email, full_name, role, is_active, auth_user_id');
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminDirectoryRow[];
}

function isMasterEmail(directory: AdminDirectoryRow[], email: string): boolean {
  return directory.some(
    (a) => a.email === email.toLowerCase().trim() && a.role === 'master_admin'
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const body = (await req.json()) as AdminAccountsBody;
    const supabaseAdmin = createAdminClient();

    const authCheck = await verifyWeddingAdmin(req, supabaseAdmin);
    if (!authCheck.isAuthenticated || !authCheck.user) {
      return jsonResponse(req, { error: 'Sign in required.' }, 401);
    }
    if (!authCheck.isAdmin) {
      return jsonResponse(req, { error: 'Wedding admin access required.' }, 403);
    }

    const callerEmail = (authCheck.user.email ?? '').toLowerCase().trim();
    const directory = await getAdminDirectory(supabaseAdmin);
    const callerIsMaster = isMasterEmail(directory, callerEmail);
    const action = body.action ?? '';

    // ------------------------------------------------------------------
    // provision: create admin Auth account + directory row
    // ------------------------------------------------------------------
    if (action === 'provision') {
      const email = (body.email ?? '').trim().toLowerCase();
      const fullName = (body.fullName ?? '').trim();
      const password = body.password ?? '';
      const role = body.role === 'master_admin' ? 'master_admin' : 'admin';

      if (!email.includes('@') || fullName.length < 2) {
        return jsonResponse(req, { error: 'Valid email and full name are required.' }, 400);
      }
      if (password.length < 8) {
        return jsonResponse(req, { error: 'Password must be at least 8 characters.' }, 400);
      }
      if (role === 'master_admin' && !callerIsMaster) {
        return jsonResponse(req, { error: 'Only the master admin can create another master admin.' }, 403);
      }

      const { data: created, error: createErr } =
        await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          app_metadata: { wedding_admin: true, role: 'wedding_admin' },
          user_metadata: { full_name: fullName },
        });

      if (createErr || !created.user) {
        const msg = createErr?.message ?? 'Could not create admin account.';
        const status = msg.toLowerCase().includes('already') ? 409 : 400;
        return jsonResponse(req, { error: msg }, status);
      }

      const { error: dbErr } = await supabaseAdmin
        .from('wedding_admin_users')
        .upsert({
          email,
          full_name: fullName,
          role,
          is_active: true,
          invited_by_email: callerEmail,
          auth_user_id: created.user.id,
        }, { onConflict: 'email' });

      if (dbErr) {
        await supabaseAdmin.auth.admin.deleteUser(created.user.id);
        return jsonResponse(req, { error: `Failed to register admin: ${dbErr.message}` }, 500);
      }

      await supabaseAdmin
        .from('wedding_admins')
        .upsert({ email }, { onConflict: 'email' });

      return jsonResponse(req, { created: true, email, role }, 201);
    }

    // ------------------------------------------------------------------
    // set_password: change password on an existing admin Auth account
    // ------------------------------------------------------------------
    if (action === 'set_password') {
      const newPassword = body.password ?? '';
      if (newPassword.length < 8) {
        return jsonResponse(req, { error: 'Password must be at least 8 characters.' }, 400);
      }

      const targetEmail = (body.email ?? '').trim().toLowerCase();
      const changingSelf = targetEmail === callerEmail;

      if (!changingSelf) {
        if (!callerIsMaster) {
          return jsonResponse(req, { error: 'You can only change your own password.' }, 403);
        }
        const target = directory.find((a) => a.email === targetEmail);
        if (!target) {
          return jsonResponse(req, { error: 'That account is not a wedding admin.' }, 404);
        }
      }

      // Resolve the target Auth account without scanning the whole user
      // directory (that scan fails on this shared project). Self password
      // changes use the caller's own id; the master resolves other admins
      // via the stored auth_user_id on their directory row.
      const targetAuthUserId = changingSelf
        ? authCheck.user.id
        : directory.find((a) => a.email === targetEmail)?.auth_user_id ?? null;

      if (!targetAuthUserId) {
        return jsonResponse(
          req,
          { error: 'No sign-in account found for that admin email yet. Use Add Admin to create one first.' },
          404
        );
      }

      const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(
        targetAuthUserId,
        { password: newPassword }
      );
      if (updateErr) {
        return jsonResponse(req, { error: updateErr.message }, 500);
      }

      return jsonResponse(req, { updated: true, email: targetEmail });
    }

    // ------------------------------------------------------------------
    // disable: deactivate + sign out an admin (never the master)
    // ------------------------------------------------------------------
    if (action === 'disable') {
      const targetEmail = (body.email ?? '').trim().toLowerCase();
      if (!callerIsMaster) {
        return jsonResponse(req, { error: 'Only the master admin can disable accounts.' }, 403);
      }
      if (targetEmail === callerEmail) {
        return jsonResponse(req, { error: 'You cannot disable your own account.' }, 400);
      }
      const target = directory.find((a) => a.email === targetEmail);
      if (!target) {
        return jsonResponse(req, { error: 'That account is not a wedding admin.' }, 404);
      }
      if (target.role === 'master_admin') {
        return jsonResponse(req, { error: 'The master admin account can never be disabled.' }, 403);
      }

      // Resolve by the stored directory id — no directory-wide scan.
      const storedUserId = target.auth_user_id;
      if (storedUserId) {
        await supabaseAdmin.auth.admin.updateUserById(storedUserId, {
          app_metadata: { wedding_admin: false },
        });
        await supabaseAdmin.auth.admin.signOut(storedUserId);
      }

      await supabaseAdmin
        .from('wedding_admin_users')
        .update({ is_active: false })
        .eq('email', targetEmail);
      await supabaseAdmin.from('wedding_admins').delete().eq('email', targetEmail);

      return jsonResponse(req, { disabled: true, email: targetEmail });
    }

    return jsonResponse(req, { error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse(req, { error: message }, 500);
  }
});
