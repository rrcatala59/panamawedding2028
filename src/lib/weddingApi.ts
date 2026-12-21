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
 *   1. Requests a presigned R2 PUT URL (admin JWT or validated guest email + inviteCode).
 *   2. Uploads file bytes directly to Cloudflare R2 (`panamawedding-photos`).
 *   3. Records metadata in `public.wedding_photos` with public URL under `https://photos.panamawedding2028.com`.
 */
export async function uploadWeddingPhoto(
  file: File,
  options: UploadWeddingPhotoOptions = {}
): Promise<RecordedWeddingPhoto> {
  const signed = await requestSignedPhotoUpload(file, options);

  const putResponse = await fetch(signed.uploadUrl, {
    method: signed.method,
    headers: signed.headers,
    body: file,
  });

  if (!putResponse.ok) {
    throw new Error(`Photo upload to R2 failed (${putResponse.status}).`);
  }

  const client = getSupabaseClient();
  const headers = await getAuthHeaders();

  const { data, error } = await client.functions.invoke<{ photo: RecordedWeddingPhoto }>(
    'wedding-photo-upload-sign',
    {
      headers,
      body: {
        step: 'record',
        objectKey: signed.objectKey,
        album: signed.album,
        caption: options.caption,
        autoApprove: options.autoApprove,
        guestEmail: options.guestEmail,
        inviteCode: options.inviteCode,
      },
    }
  );

  if (error || !data?.photo) {
    throw new Error(error?.message ?? 'Photo uploaded to R2, but saving metadata failed.');
  }

  return data.photo;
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

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to send wedding announcement.');
  }

  return data;
}
