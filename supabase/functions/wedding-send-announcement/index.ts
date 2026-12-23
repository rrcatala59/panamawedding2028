/**
 * Supabase Edge Function: wedding-send-announcement
 * Shared project: expatlifepanama (panamawedding2028.com)
 *
 * Sends wedding announcements via the Resend Batch API to registered guests
 * in `public.wedding_guests`. Strictly restricted to authenticated wedding admins.
 *
 * Required Edge Function secrets (NEVER expose with VITE_ prefix):
 *   - SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *   - RESEND_API_KEY
 *
 * Optional Edge Function env overrides:
 *   - RESEND_FROM_EMAIL (default: updates@panamawedding2028.com)
 *   - RESEND_FROM_NAME  (default: Allison & Ryan - Panama Wedding 2028)
 */

import { getCorsHeaders, jsonResponse } from '../_shared/weddingCors.ts';
import {
  createAdminClient,
  verifyWeddingAdmin,
} from '../_shared/weddingAuth.ts';

type AudienceFilter = 'all' | 'attending' | 'pending_rsvp' | 'test';

interface AnnouncementRequestBody {
  subject?: string;
  bodyText?: string;
  bodyHtml?: string;
  postId?: string;
  audience?: AudienceFilter;
  testEmail?: string;
  recipientName?: string;
  replyTo?: string;
}

interface GuestRecipient {
  full_name: string;
  email: string;
}

const RESEND_BATCH_LIMIT = 100;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildBrandedHtml(
  guestName: string,
  subject: string,
  contentHtml: string
): string {
  const firstName = escapeHtml(guestName.split(/\s+/)[0] || 'Friend');
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FAF7F2;font-family:Georgia,serif;color:#1F2421;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E4DACB;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#1B3B2B;padding:28px 32px;text-align:center;">
                <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#D4B788;">
                  Allison &amp; Ryan · Panama 2028
                </p>
                <h1 style="margin:10px 0 0;font-size:26px;font-weight:normal;color:#FAF7F2;">
                  ${escapeHtml(subject)}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#3A413D;">
                <p style="margin-top:0;">Hi ${firstName},</p>
                ${contentHtml}
                <p style="margin-bottom:0;margin-top:28px;color:#1B3B2B;">
                  With love,<br/>
                  <strong>Allison &amp; Ryan</strong>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background:#F2ECE1;padding:18px 32px;text-align:center;font-family:Arial,sans-serif;font-size:12px;color:#5C635E;">
                <a href="https://panamawedding2028.com" style="color:#1B3B2B;text-decoration:none;font-weight:bold;">
                  panamawedding2028.com
                </a>
                &nbsp;·&nbsp; Providence, RI to Panama City, Panama
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function textToParagraphsHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph.trim()).replace(/\n/g, '<br/>')}</p>`)
    .join('\n');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const supabaseAdmin = createAdminClient();

    // 1. Strictly require an authenticated wedding admin
    const adminCheck = await verifyWeddingAdmin(req, supabaseAdmin);
    if (!adminCheck.isAuthenticated) {
      return jsonResponse(req, { error: 'Authentication required.' }, 401);
    }
    if (!adminCheck.isAdmin) {
      return jsonResponse(req, { error: 'Forbidden. Wedding admin access required.' }, 403);
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      return jsonResponse(
        req,
        { error: 'RESEND_API_KEY is not configured in Edge Function secrets.' },
        500
      );
    }

    const rawFromEmail = (
      Deno.env.get('RESEND_FROM_EMAIL') ?? 'updates@panamawedding2028.com'
    ).trim();
    const fromEmail =
      rawFromEmail.match(/<([^>]+)>/)?.[1]?.trim() ||
      rawFromEmail ||
      'updates@panamawedding2028.com';

    const rawFromName = (
      Deno.env.get('RESEND_FROM_NAME') ?? 'Allison & Ryan - Panama Wedding 2028'
    ).trim();
    // Strip non-ASCII chars (like middle dots), angle brackets, and quotes so
    // email clients (Apple Mail / iCloud) never render garbled MIME-encoded text.
    const fromName =
      rawFromName
        .replace(/[^\x20-\x7E]/g, '')
        .replace(/[<>"]/g, '')
        .replace(/\s+/g, ' ')
        .trim() || 'Allison & Ryan - Panama Wedding 2028';

    const fromHeader = `${fromName} <${fromEmail}>`;

    const body = (await req.json()) as AnnouncementRequestBody;
    const audience: AudienceFilter = body.audience ?? 'all';
    const replyTo = (body.replyTo ?? fromEmail).trim();

    let subject = (body.subject ?? '').trim();
    let bodyText = (body.bodyText ?? '').trim();
    let bodyHtml = (body.bodyHtml ?? '').trim();

    // Optional: hydrate announcement content from wedding_posts
    if (body.postId && (!subject || (!bodyText && !bodyHtml))) {
      const { data: post, error: postError } = await supabaseAdmin
        .from('wedding_posts')
        .select('title, body')
        .eq('id', body.postId)
        .maybeSingle();

      if (postError || !post) {
        return jsonResponse(req, { error: 'Referenced wedding_posts entry not found.' }, 404);
      }

      if (!subject) subject = post.title;
      if (!bodyText && !bodyHtml) bodyText = post.body;
    }

    if (!subject) {
      return jsonResponse(req, { error: 'Announcement subject is required.' }, 400);
    }
    if (!bodyText && !bodyHtml) {
      return jsonResponse(
        req,
        { error: 'Provide either bodyText, bodyHtml, or a valid postId.' },
        400
      );
    }

    // 2. Resolve recipients from public.wedding_guests
    let recipients: GuestRecipient[] = [];

    if (audience === 'test') {
      const testEmail = (body.testEmail ?? adminCheck.user?.email ?? '').trim().toLowerCase();
      if (!testEmail) {
        return jsonResponse(req, { error: 'testEmail is required for test sends.' }, 400);
      }
      const recipientName = (body.recipientName ?? '').trim() || 'Admin Preview';
      recipients = [{ full_name: recipientName, email: testEmail }];
    } else {
      const { data: guests, error: guestsError } = await supabaseAdmin
        .from('wedding_guests')
        .select('id, full_name, email');

      if (guestsError) {
        return jsonResponse(
          req,
          { error: `Failed to load wedding_guests: ${guestsError.message}` },
          500
        );
      }

      let filteredGuests = guests ?? [];

      if (audience === 'attending' || audience === 'pending_rsvp') {
        const { data: rsvps, error: rsvpError } = await supabaseAdmin
          .from('wedding_rsvps')
          .select('guest_id, attending');

        if (rsvpError) {
          return jsonResponse(
            req,
            { error: `Failed to load wedding_rsvps: ${rsvpError.message}` },
            500
          );
        }

        const rsvpByGuest = new Map<string, boolean>();
        for (const row of rsvps ?? []) {
          const prev = rsvpByGuest.get(row.guest_id) ?? false;
          rsvpByGuest.set(row.guest_id, prev || Boolean(row.attending));
        }

        filteredGuests = filteredGuests.filter((guest) => {
          if (audience === 'attending') {
            return rsvpByGuest.get(guest.id) === true;
          }
          return !rsvpByGuest.has(guest.id);
        });
      }

      // Deduplicate by lowercase email (skip plus-ones with no email)
      const seen = new Set<string>();
      for (const guest of filteredGuests) {
        const normalized = (guest.email ?? '').trim().toLowerCase();
        if (!normalized || seen.has(normalized)) continue;
        seen.add(normalized);
        recipients.push({ full_name: guest.full_name, email: normalized });
      }
    }

    if (recipients.length === 0) {
      return jsonResponse(req, {
        audience,
        sentCount: 0,
        failedCount: 0,
        message: 'No matching registered guests found.',
      });
    }

    // 3. Send individualized emails via Resend Batch API (max 100 per batch)
    const innerHtml = bodyHtml || textToParagraphsHtml(bodyText);
    const plainFallback = bodyText || bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    let sentCount = 0;
    let failedCount = 0;
    const batchIds: string[] = [];
    const errors: string[] = [];

    for (let i = 0; i < recipients.length; i += RESEND_BATCH_LIMIT) {
      const chunk = recipients.slice(i, i + RESEND_BATCH_LIMIT);
      const payload = chunk.map((recipient) => ({
        from: fromHeader,
        to: [recipient.email],
        reply_to: replyTo,
        subject,
        html: buildBrandedHtml(recipient.full_name, subject, innerHtml),
        text: `Hi ${recipient.full_name.split(/\s+/)[0] || 'Friend'},\n\n${plainFallback}\n\nWith love,\nAllison & Ryan\nhttps://panamawedding2028.com`,
      }));

      const resendRes = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!resendRes.ok) {
        const errorBody = await resendRes.text();
        failedCount += chunk.length;
        errors.push(`Batch ${Math.floor(i / RESEND_BATCH_LIMIT) + 1} failed (${resendRes.status}): ${errorBody}`);
        continue;
      }

      const result = (await resendRes.json()) as { data?: Array<{ id: string }> };
      const ids = (result.data ?? []).map((item) => item.id);
      batchIds.push(...ids);
      sentCount += chunk.length;
    }

    return jsonResponse(req, {
      audience,
      from: fromHeader,
      sentCount,
      failedCount,
      batchIds,
      errors,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse(req, { error: message }, 500);
  }
});
