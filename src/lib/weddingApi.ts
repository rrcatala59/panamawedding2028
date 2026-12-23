import { getSupabaseClient } from './supabase';

export interface SignedPhotoUploadResponse {
  uploadUrl: string;
  method: 'PUT';
  headers: Record<string, string>;
  objectKey: string;
  publicUrl: string;
  album: string;
  approved: boolean;
  expiresIn: number;
}

export interface RecordedWeddingPhoto {
  id: string;
  album: string;
  object_key: string;
  public_url: string;
  caption: string | null;
  approved: boolean;
  created_at: string;
}

export interface UploadWeddingPhotoOptions {
  album?: string;
  caption?: string;
  /** Honored only when the caller is signed in as an authenticated wedding admin. */
  autoApprove?: boolean;
  /** Required for non-admin guest uploads to validate against wedding_guests. */
  guestEmail?: string;
  inviteCode?: string;
}

export type AnnouncementAudience = 'all' | 'attending' | 'pending_rsvp' | 'test';

export interface SendAnnouncementPayload {
  subject?: string;
  bodyText?: string;
  bodyHtml?: string;
  postId?: string;
  audience?: AnnouncementAudience;
  testEmail?: string;
  recipientName?: string;
  replyTo?: string;
}

export interface SendAnnouncementResult {
  audience: AnnouncementAudience;
  from: string;
  sentCount: number;
  failedCount: number;
  batchIds?: string[];
  errors?: string[];
  message?: string;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const client = getSupabaseClient();
  const {
    data: { session },
  } = await client.auth.getSession();

  return session?.access_token
    ? { Authorization: `Bearer ${session.access_token}` }
    : {};
}

/**
 * Step 1 helper: Requests a short-lived Cloudflare R2 presigned PUT URL
 * from the `wedding-photo-upload-sign` Edge Function.
 */
export async function requestSignedPhotoUpload(
  file: File,
  options: UploadWeddingPhotoOptions = {}
): Promise<SignedPhotoUploadResponse> {
  const client = getSupabaseClient();
  const headers = await getAuthHeaders();

  const { data, error } = await client.functions.invoke<SignedPhotoUploadResponse>(
    'wedding-photo-upload-sign',
    {
      headers,
      body: {
        step: 'sign',
        filename: file.name,
        contentType: file.type,
        fileSize: file.size,
        album: options.album ?? 'guests',
        caption: options.caption,
        autoApprove: options.autoApprove,
        guestEmail: options.guestEmail,
        inviteCode: options.inviteCode,
      },
    }
  );

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to sign R2 photo upload.');
  }

  return data;
}

/**
 * End-to-end photo upload helper:
 *   1. Compresses the photo in the browser (keeps payloads small so the
 *      server-side upload succeeds within function body limits).
 *   2. Uploads via the server-side "upload" step (browser → Edge Function → R2),
 *      which avoids R2 bucket CORS restrictions that break browser-to-R2 PUTs.
 */
export async function uploadWeddingPhoto(
  file: File,
  options: UploadWeddingPhotoOptions = {}
): Promise<RecordedWeddingPhoto> {
  const client = getSupabaseClient();
  const headers = await getAuthHeaders();

  const prepared = await prepareImageFile(file);
  const fileB64 = await fileToBase64(prepared.file);

  const { data, error } = await client.functions.invoke<{
    photo?: RecordedWeddingPhoto;
    error?: string;
  }>('wedding-photo-upload-sign', {
    headers,
    body: {
      step: 'upload',
      filename: prepared.file.name,
      contentType: prepared.file.type,
      fileB64,
      album: options.album ?? 'guests',
      caption: options.caption,
      autoApprove: options.autoApprove,
      guestEmail: options.guestEmail,
      inviteCode: options.inviteCode,
    },
  });

  if (error || !data?.photo) {
    throw new Error(error?.message ?? data?.error ?? 'Photo upload failed.');
  }
  return data.photo;
}

export interface PreparedImage {
  file: File;
  /** True when the original bytes were re-encoded (downscaled / JPEG). */
  recompressed: boolean;
}

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB after compression
const MAX_EDGE_PX = 2200;

/**
 * Downscale + re-encode any image above the safe payload size. Keeps
 * orientation metadata via createImageBitmap's imageOrientation option.
 */
export async function prepareImageFile(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return { file, recompressed: false };
  }
  if (file.size <= MAX_UPLOAD_BYTES) {
    return { file, recompressed: false };
  }

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: 'from-image',
    });
    const scale = Math.min(1, MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return { file, recompressed: false };
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    let quality = 0.82;
    let blob: Blob | null = null;
    for (let i = 0; i < 4 && quality >= 0.4; i++) {
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality)
      );
      if (blob && blob.size <= MAX_UPLOAD_BYTES) break;
      quality -= 0.14;
    }
    if (!blob || blob.size > MAX_UPLOAD_BYTES) {
      return { file, recompressed: false };
    }

    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    return {
      file: new File([blob], name, { type: 'image/jpeg' }),
      recompressed: true,
    };
  } catch {
    return { file, recompressed: false };
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read the photo file.'));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Could not read the photo file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Admin-only helper: Triggers the `wedding-send-announcement` Edge Function
 * to email registered guests in `wedding_guests` via Resend (`updates@panamawedding2028.com`).
 */
export async function sendWeddingAnnouncement(
  payload: SendAnnouncementPayload
): Promise<SendAnnouncementResult> {
  const client = getSupabaseClient();
  const headers = await getAuthHeaders();

  if (!headers.Authorization) {
    throw new Error('You must be signed in as a wedding admin to send announcements.');
  }

  const { data, error } = await client.functions.invoke<SendAnnouncementResult>(
    'wedding-send-announcement',
    {
      headers,
      body: payload,
    }
  );

  if (error) {
    let detail = error.message;
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try {
        const parsed = (await ctx.json()) as { error?: string };
        if (parsed?.error) detail = parsed.error;
      } catch {
        // leave default error.message
      }
    }
    throw new Error(detail || 'Failed to send wedding announcement.');
  }

  if (!data) {
    throw new Error('Failed to send wedding announcement.');
  }

  return data;
}

export interface EmailRecipientGuest {
  id: string;
  full_name: string;
  email: string;
  invite_code?: string | null;
}

export interface PersonalizedEmailBatchResult {
  from: string;
  sentCount: number;
  failedCount: number;
  errors: string[];
}

function applyGuestTemplate(
  template: string,
  guest: EmailRecipientGuest
): string {
  const fullName = guest.full_name.trim() || 'Friend';
  const firstName = fullName.split(/\s+/)[0] || 'Friend';
  const inviteCode = (guest.invite_code ?? '').trim() || '(pending)';
  return template
    .replace(/\{\{\s*full_name\s*\}\}/gi, fullName)
    .replace(/\{\{\s*first_name\s*\}\}/gi, firstName)
    .replace(/\{\{\s*invite_code\s*\}\}/gi, inviteCode)
    .replace(/\{\{\s*email\s*\}\}/gi, guest.email.trim());
}

/**
 * Sends individualized emails strictly to the explicitly selected guests via
 * `wedding-send-announcement` (from `updates@panamawedding2028.com`), using
 * `audience: 'test'` + `testEmail` so unchecked guests are never emailed.
 */
export async function sendPersonalizedEmailsToGuests(
  guests: EmailRecipientGuest[],
  subjectTemplate: string,
  bodyTemplate: string
): Promise<PersonalizedEmailBatchResult> {
  let sentCount = 0;
  let failedCount = 0;
  let from = 'Allison & Ryan - Panama Wedding 2028 <updates@panamawedding2028.com>';
  const errors: string[] = [];

  for (const guest of guests) {
    const email = (guest.email ?? '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      failedCount += 1;
      errors.push(`${guest.full_name}: missing valid email address.`);
      continue;
    }

    try {
      const result = await sendWeddingAnnouncement({
        audience: 'test',
        testEmail: email,
        recipientName: guest.full_name,
        subject: applyGuestTemplate(subjectTemplate, guest),
        bodyText: applyGuestTemplate(bodyTemplate, guest),
      });

      if (result.from) from = result.from;

      if (result.failedCount > 0 || result.sentCount === 0) {
        failedCount += 1;
        errors.push(
          `${guest.full_name} (${email}): ${
            result.errors?.join('; ') || result.message || 'Send failed.'
          }`
        );
      } else {
        sentCount += 1;
      }
    } catch (err) {
      failedCount += 1;
      errors.push(
        `${guest.full_name} (${email}): ${
          err instanceof Error ? err.message : 'Unexpected send error.'
        }`
      );
    }
  }

  return { from, sentCount, failedCount, errors };
}
