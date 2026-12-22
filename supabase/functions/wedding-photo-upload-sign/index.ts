/**
 * Supabase Edge Function: wedding-photo-upload-sign
 * Shared project: expatlifepanama (panamawedding2028.com)
 *
 * Signs short-lived Cloudflare R2 PUT URLs targeting bucket `panamawedding-photos`
 * with public URLs served under `https://photos.panamawedding2028.com`, and records
 * uploaded metadata into `public.wedding_photos`.
 *
 * Required Edge Function secrets (NEVER expose with VITE_ prefix):
 *   - SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *   - R2_ACCOUNT_ID
 *   - R2_ACCESS_KEY_ID
 *   - R2_SECRET_ACCESS_KEY
 *
 * Optional Edge Function env overrides:
 *   - R2_BUCKET (default: panamawedding-photos)
 *   - R2_PUBLIC_BASE_URL (default: https://photos.panamawedding2028.com)
 */

import { getCorsHeaders, jsonResponse } from '../_shared/weddingCors.ts';
import {
  createAdminClient,
  verifyWeddingAdmin,
  verifyWeddingGuest,
} from '../_shared/weddingAuth.ts';
import { signR2PutUrl } from '../_shared/r2Signer.ts';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/avif': 'avif',
};

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
const SIGNED_URL_TTL_SECONDS = 300; // 5 minutes

function sanitizeSlug(input: string, fallback: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

interface SignRequestBody {
  step?: 'sign' | 'record';
  filename?: string;
  contentType?: string;
  fileSize?: number;
  album?: string;
  caption?: string;
  autoApprove?: boolean;
  // Guest validation credentials (required when caller is not an authenticated admin)
  guestEmail?: string;
  inviteCode?: string;
  // Used when step === 'record' after completing the R2 PUT
  objectKey?: string;
  // Used when step === 'upload': base64 file bytes (browser-to-R2 direct PUT
  // fails with "Failed to fetch" when the R2 bucket lacks a CORS policy)
  fileB64?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const body = (await req.json()) as SignRequestBody;
    const step = body.step ?? 'sign';

    const supabaseAdmin = createAdminClient();

    // 1. Authorize caller: authenticated wedding admin, authenticated registered guest, OR inviteCode fallback
    const adminCheck = await verifyWeddingAdmin(req, supabaseAdmin);
    let uploaderEmail = '';
    let isAdmin = false;

    if (adminCheck.isAdmin && adminCheck.user?.email) {
      isAdmin = true;
      uploaderEmail = adminCheck.user.email.toLowerCase();
    } else if (adminCheck.isAuthenticated && adminCheck.user) {
      // Registered guest signed in via email + password
      const { data: linkedGuest } = await supabaseAdmin
        .from('wedding_guests')
        .select('id, email')
        .eq('auth_user_id', adminCheck.user.id)
        .maybeSingle();

      if (!linkedGuest) {
        return jsonResponse(
          req,
          { error: 'Unauthorized. Your account is not linked to an invited wedding guest.' },
          403
        );
      }
      uploaderEmail = (linkedGuest.email ?? adminCheck.user.email ?? '').toLowerCase();
    } else {
      const guest = await verifyWeddingGuest(
        supabaseAdmin,
        body.guestEmail ?? '',
        body.inviteCode ?? ''
      );
      if (!guest) {
        return jsonResponse(
          req,
          {
            error:
              'Unauthorized. Sign in with your wedding account or provide a valid guest email and invite code.',
          },
          401
        );
      }
      uploaderEmail = guest.email.toLowerCase();
    }

    const r2Bucket = Deno.env.get('R2_BUCKET') ?? 'panamawedding-photos';
    const publicBaseUrl = (
      Deno.env.get('R2_PUBLIC_BASE_URL') ?? 'https://photos.panamawedding2028.com'
    ).replace(/\/+$/, '');

    const album = sanitizeSlug(body.album ?? 'guests', 'guests');
    const caption = (body.caption ?? '').trim().slice(0, 500) || null;
    // Guests can never self-approve; only verified admins can auto-approve.
    const approved = isAdmin ? Boolean(body.autoApprove) : false;

    // Step 1.5: server-side upload of base64 file bytes to R2, then record.
    // Used when the browser cannot PUT directly to R2 (bucket CORS policy).
    if (step === 'upload') {
      const r2AccountIdU = Deno.env.get('R2_ACCOUNT_ID');
      // Prefer whichever secret actually holds a 32-char R2 Access Key ID,
      // guarding against a value pasted into the wrong-named secret.
      const r2Candidates = [
        Deno.env.get('R2_ACCESS_KEY_ID'),
        Deno.env.get('R2_ACCESS_KEY'),
      ].filter((v): v is string => Boolean(v));
      const r2AccessKeyIdU =
        r2Candidates.find((v) => /^[a-f0-9]{32}$/i.test(v.trim())) ??
        r2Candidates[0] ??
        '';
      const r2SecretAccessKeyU = Deno.env.get('R2_SECRET_ACCESS_KEY') ?? '';
      if (!r2AccountIdU || !r2AccessKeyIdU || !r2SecretAccessKeyU) {
        return jsonResponse(
          req,
          { error: 'R2 storage secrets are not configured on the server.' },
          500
        );
      }
      // R2 Secret Access Keys are exactly 64 hex characters.
      if (!/^[a-f0-9]{64}$/i.test(r2SecretAccessKeyU.trim())) {
        return jsonResponse(
          req,
          {
            error: `The R2_SECRET_ACCESS_KEY secret is invalid (length ${r2SecretAccessKeyU.trim().length}). It must be the 64-character Secret Access Key that pairs with the Access Key ID.`,
          },
          500
        );
      }
      // R2 Access Key IDs are exactly 32 hex characters. A different length
      // means the wrong value was pasted (e.g. the secret key or another token).
      if (!/^[a-f0-9]{32}$/i.test(r2AccessKeyIdU.trim())) {
        return jsonResponse(
          req,
          {
            error: `The R2 Access Key ID secret is invalid (length ${r2AccessKeyIdU.trim().length}). It must be the 32-character Access Key ID from a Cloudflare R2 API token — not the Secret Access Key. Update the secret named R2_ACCESS_KEY_ID.`,
          },
          500
        );
      }
      const contentType = (body.contentType ?? '').trim().toLowerCase();
      const ext = ALLOWED_MIME_TYPES[contentType];
      if (!ext) {
        return jsonResponse(
          req,
          { error: `Unsupported contentType. Allowed types: ${Object.keys(ALLOWED_MIME_TYPES).join(', ')}` },
          400
        );
      }

      const fileB64 = body.fileB64 ?? '';
      const paddedB64 = fileB64.includes(',')
        ? fileB64.slice(fileB64.indexOf(',') + 1)
        : fileB64;
      const binary = atob(paddedB64);
      if (binary.length <= 0 || binary.length > MAX_FILE_SIZE_BYTES) {
        return jsonResponse(
          req,
          { error: `File size must be between 1 byte and ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB.` },
          400
        );
      }

      const now = new Date();
      const yyyy = String(now.getUTCFullYear());
      const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
      const uploadKey = `${album}/${yyyy}/${mm}/${crypto.randomUUID()}.${ext}`;
      const putUrl = await signR2PutUrl({
        accountId: r2AccountIdU,
        accessKeyId: r2AccessKeyIdU,
        secretAccessKey: r2SecretAccessKeyU,
        bucket: r2Bucket,
        objectKey: uploadKey,
        contentType,
        expiresInSeconds: SIGNED_URL_TTL_SECONDS,
      });

      const putRes = await fetch(putUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: Uint8Array.from(binary, (c) => c.charCodeAt(0)),
      });
      if (!putRes.ok) {
        const detail = await putRes.text().catch(() => '');
        const hint =
          putRes.status === 403
            ? ` R2 rejected the credentials. Check in Bolt → database icon → Secrets: (1) R2_SECRET_ACCESS_KEY is the 64-character Secret Access Key that pairs with the 32-character Access Key ID from the SAME Cloudflare R2 token; (2) R2_ACCOUNT_ID is your Cloudflare Account ID (dash.cloudflare.com, right side of the R2 page); (3) that R2 token has Object Read & Write permission on the "${r2Bucket}" bucket.`
            : '';
        return jsonResponse(
          req,
          { error: `R2 upload failed (${putRes.status}). ${detail.slice(0, 200)}${hint}` },
          502
        );
      }

      const publicUrl = `${publicBaseUrl}/${uploadKey}`;
      const { data: photo, error: insertError } = await supabaseAdmin
        .from('wedding_photos')
        .insert({
          album,
          object_key: uploadKey,
          public_url: publicUrl,
          caption,
          uploaded_by_email: uploaderEmail,
          approved,
        })
        .select('id, album, object_key, public_url, caption, approved, created_at')
        .single();

      if (insertError) {
        return jsonResponse(
          req,
          { error: `Failed to save photo record: ${insertError.message}` },
          500
        );
      }

      return jsonResponse(req, { photo }, 201);
    }

    // Step 2: Record completed R2 upload in public.wedding_photos
    if (step === 'record') {
      const objectKey = (body.objectKey ?? '').trim().replace(/^\/+/, '');
      if (
        !objectKey ||
        objectKey.includes('..') ||
        !/^[a-z0-9-_]+\/\d{4}\/\d{2}\/[a-z0-9-]+\.[a-z0-9]+$/i.test(objectKey)
      ) {
        return jsonResponse(req, { error: 'Invalid objectKey.' }, 400);
      }

      const publicUrl = `${publicBaseUrl}/${objectKey}`;
      const { data: photo, error: insertError } = await supabaseAdmin
        .from('wedding_photos')
        .insert({
          album,
          object_key: objectKey,
          public_url: publicUrl,
          caption,
          uploaded_by_email: uploaderEmail,
          approved,
        })
        .select('id, album, object_key, public_url, caption, approved, created_at')
        .single();

      if (insertError) {
        return jsonResponse(
          req,
          { error: `Failed to save photo record: ${insertError.message}` },
          500
        );
      }

      return jsonResponse(req, { photo }, 201);
    }

    // Step 1 (default): Validate file metadata and return a presigned R2 PUT URL
    const contentType = (body.contentType ?? '').trim().toLowerCase();
    const ext = ALLOWED_MIME_TYPES[contentType];
    if (!ext) {
      return jsonResponse(
        req,
        {
          error: `Unsupported contentType. Allowed types: ${Object.keys(ALLOWED_MIME_TYPES).join(', ')}`,
        },
        400
      );
    }

    const fileSize = Number(body.fileSize ?? 0);
    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_FILE_SIZE_BYTES) {
      return jsonResponse(
        req,
        {
          error: `File size must be between 1 byte and ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB.`,
        },
        400
      );
    }

    const r2AccountId = Deno.env.get('R2_ACCOUNT_ID');
    const r2AccessKeyIdCandidates = [
      Deno.env.get('R2_ACCESS_KEY_ID'),
      Deno.env.get('R2_ACCESS_KEY'),
    ].filter((v): v is string => Boolean(v));
    const r2AccessKeyId =
      r2AccessKeyIdCandidates.find((v) => /^[a-f0-9]{32}$/i.test(v.trim())) ??
      r2AccessKeyIdCandidates[0] ??
      '';
    const r2SecretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY');

    if (!r2AccountId || !r2AccessKeyId || !r2SecretAccessKey) {
      return jsonResponse(
        req,
        { error: 'R2 storage secrets are not configured on the server.' },
        500
      );
    }

    const now = new Date();
    const yyyy = String(now.getUTCFullYear());
    const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
    const objectKey = `${album}/${yyyy}/${mm}/${crypto.randomUUID()}.${ext}`;
    const publicUrl = `${publicBaseUrl}/${objectKey}`;

    const uploadUrl = await signR2PutUrl({
      accountId: r2AccountId,
      accessKeyId: r2AccessKeyId,
      secretAccessKey: r2SecretAccessKey,
      bucket: r2Bucket,
      objectKey,
      contentType,
      expiresInSeconds: SIGNED_URL_TTL_SECONDS,
    });

    return jsonResponse(req, {
      uploadUrl,
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      objectKey,
      publicUrl,
      album,
      approved,
      expiresIn: SIGNED_URL_TTL_SECONDS,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse(req, { error: message }, 500);
  }
});
