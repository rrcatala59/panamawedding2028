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
 *   1. First tries the server-side "upload" step (browser → Edge Function → R2),
 *      which avoids R2 bucket CORS restrictions that break browser-to-R2 PUTs.
 *   2. Falls back to the original presigned PUT flow if the function cannot
 *      accept large bodies.
 */
export async function uploadWeddingPhoto(
  file: File,
  options: UploadWeddingPhotoOptions = {}
): Promise<RecordedWeddingPhoto> {
  const client = getSupabaseClient();
  const headers = await getAuthHeaders();

  try {
    const fileB64 = await fileToBase64(file);
    const { data, error } = await client.functions.invoke<{
      photo?: RecordedWeddingPhoto;
      error?: string;
    }>('wedding-photo-upload-sign', {
      headers,
      body: {
        step: 'upload',
        filename: file.name,
        contentType: file.type,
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
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    const isOversize =
      msg.includes('body size') ||
      msg.includes('payload too large') ||
      msg.includes('request entity too large');
    if (!isOversize) {
      throw err instanceof Error ? err : new Error('Photo upload failed.');
    }
  }

  // Fallback: original presigned PUT flow (requires R2 bucket CORS policy)
  const signed = await requestSignedPhotoUpload(file, options);

  const putResponse = await fetch(signed.uploadUrl, {
    method: signed.method,
    headers: signed.headers,
    body: file,
  });

  if (!putResponse.ok) {
    throw new Error(`Photo upload to R2 failed (${putResponse.status}).`);
  }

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

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to send wedding announcement.');
  }

  return data;
}
