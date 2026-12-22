/**
 * Supabase Edge Function: wedding-register-guest
 * Shared project: expatlifepanama (panamawedding2028.com)
 *
 * Validates an invited guest's Invitation Code + Last Name or Email, creates
 * their Supabase Auth email/password account (with email_confirm: true so
 * they can enter the private wedding site immediately), and links/updates
 * their profile (full_name, email, phone_optional, address_optional, auth_user_id)
 * in `public.wedding_guests`.
 */

import { getCorsHeaders, jsonResponse } from '../_shared/weddingCors.ts';
import { createAdminClient } from '../_shared/weddingAuth.ts';

interface RegisterGuestBody {
  inviteCode?: string;
  identifier?: string;
  fullName?: string;
  email?: string;
  password?: string;
  phoneOptional?: string;
  addressOptional?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const body = (await req.json()) as RegisterGuestBody;

    const inviteCode = (body.inviteCode ?? '').trim().toUpperCase();
    const identifier = (body.identifier ?? '').trim();
    const fullName = (body.fullName ?? '').trim();
    const email = (body.email ?? '').trim().toLowerCase();
    const password = body.password ?? '';
    const phoneOptional = (body.phoneOptional ?? '').trim() || null;
    const addressOptional = (body.addressOptional ?? '').trim() || null;

    if (!inviteCode || !identifier) {
      return jsonResponse(
        req,
        { error: 'Invitation code and last name or email are required.' },
        400
      );
    }

    if (!fullName || fullName.length < 2) {
      return jsonResponse(req, { error: 'Please enter your full name.' }, 400);
    }

    if (!email || !email.includes('@')) {
      return jsonResponse(req, { error: 'Please enter a valid email address.' }, 400);
    }

    if (password.length < 8) {
      return jsonResponse(
        req,
        { error: 'Password must be at least 8 characters long.' },
        400
      );
    }

    const supabaseAdmin = createAdminClient();

    // 1. Validate invitation code + last name / email via DB RPC
    const { data: verification, error: verifyErr } = await supabaseAdmin.rpc(
      'wedding_verify_invite',
      {
        p_code: inviteCode,
        p_identifier: identifier,
      }
    );

    if (verifyErr) {
      return jsonResponse(
        req,
        { error: `Invite verification failed: ${verifyErr.message}` },
        500
      );
    }

    const match = verification as {
      valid?: boolean;
      already_registered?: boolean;
      reason?: string;
      guest_id?: string | null;
      household_id?: string | null;
    } | null;

    if (!match?.valid) {
      return jsonResponse(
        req,
        {
          error:
            match?.reason ??
            'Invalid invitation code or name/email. Please check your invitation.',
          alreadyRegistered: Boolean(match?.already_registered),
        },
        403
      );
    }

    // 2. Ensure email isn't already linked to another wedding guest account
    const { data: existingByEmail } = await supabaseAdmin
      .from('wedding_guests')
      .select('id, auth_user_id')
      .ilike('email', email)
      .maybeSingle();

    if (
      existingByEmail &&
      existingByEmail.auth_user_id &&
      existingByEmail.id !== match.guest_id
    ) {
      return jsonResponse(
        req,
        {
          error:
            'An account with this email is already registered. Please sign in with your email and password.',
        },
        409
      );
    }

    // 3. Create Supabase Auth user with email confirmed immediately
    const { data: created, error: createErr } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: {
          wedding_guest: true,
        },
        user_metadata: {
          full_name: fullName,
        },
      });

    if (createErr || !created.user) {
      const msg = createErr?.message ?? 'Could not create account.';
      const status = msg.toLowerCase().includes('already') ? 409 : 400;
      return jsonResponse(
        req,
        {
          error:
            status === 409
              ? 'An account with this email already exists. Please switch to Sign In.'
              : msg,
        },
        status
      );
    }

    const userId = created.user.id;
    const nameParts = fullName.split(/\s+/);
    const firstName = nameParts[0] ?? fullName;
    const lastName = nameParts.slice(1).join(' ');

    // 4. Link auth_user_id and save contact info in public.wedding_guests
    if (match.guest_id) {
      const { error: updateErr } = await supabaseAdmin
        .from('wedding_guests')
        .update({
          auth_user_id: userId,
          full_name: fullName,
          first_name: firstName,
          last_name: lastName,
          email,
          phone_optional: phoneOptional,
          address_optional: addressOptional,
          approved: false,
        })
        .eq('id', match.guest_id);

      if (updateErr) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
        return jsonResponse(
          req,
          { error: `Failed to link guest profile: ${updateErr.message}` },
          500
        );
      }
    } else {
      const { error: insertErr } = await supabaseAdmin
        .from('wedding_guests')
        .insert({
          auth_user_id: userId,
          household_id: match.household_id ?? null,
          full_name: fullName,
          first_name: firstName,
          last_name: lastName,
          email,
          phone_optional: phoneOptional,
          address_optional: addressOptional,
          invite_code: `${inviteCode}-${userId.slice(0, 4).toUpperCase()}`,
          is_plus_one: false,
          approved: false,
        });

      if (insertErr) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
        return jsonResponse(
          req,
          { error: `Failed to create guest profile: ${insertErr.message}` },
          500
        );
      }
    }

    // 5. Queue the registration for admin approval
    let householdName: string | null = match.household_name ?? null;
    let guestId: string | null = match.guest_id ?? null;

    if (!guestId) {
      const { data: linkedGuest } = await supabaseAdmin
        .from('wedding_guests')
        .select('id')
        .eq('auth_user_id', userId)
        .maybeSingle();
      guestId = linkedGuest?.id ?? null;
    }

    if (!householdName && match.household_id) {
      const { data: hh } = await supabaseAdmin
        .from('wedding_households')
        .select('household_name')
        .eq('id', match.household_id)
        .maybeSingle();
      householdName = hh?.household_name ?? null;
    }

    await supabaseAdmin.from('wedding_registrations').insert({
      guest_id: guestId,
      email,
      full_name: fullName,
      invite_code: inviteCode,
      household_name: householdName,
      status: 'pending',
    });

    return jsonResponse(
      req,
      {
        registered: true,
        email,
        fullName,
      },
      201
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse(req, { error: message }, 500);
  }
});
