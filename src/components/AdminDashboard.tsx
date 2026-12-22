import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Mail,
  Newspaper,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  WeddingEventRow,
  WeddingGuestRow,
  WeddingPhotoRow,
  WeddingPostRow,
  WeddingRsvpRow,
} from '../lib/weddingDb';
import {
  AnnouncementAudience,
  sendWeddingAnnouncement,
  uploadWeddingPhoto,
} from '../lib/weddingApi';
import { HouseholdsAdmin } from './admin/HouseholdsAdmin';
import { RsvpSummaries } from './admin/RsvpSummaries';
import { BannerAdmin } from './admin/BannerAdmin';
import { RegistrationsAdmin } from './admin/RegistrationsAdmin';
import { AdminsAdmin } from './admin/AdminsAdmin';
import { GuestBlogAdmin } from './admin/GuestBlogAdmin';
import { PasswordInput } from './PasswordInput';

interface AdminDashboardProps {
  onExit: () => void;
}

type AdminTab = 'households' | 'summaries' | 'banner' | 'guests' | 'photos' | 'posts' | 'events' | 'announcements' | 'registrations' | 'guestblog' | 'admins';

function makeInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PW28-${suffix}`;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function AdminDashboard({ onExit }: AdminDashboardProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authMode, setAuthMode] = useState<'password' | 'magic'>('password');
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin data state
  const [activeTab, setActiveTab] = useState<AdminTab>('guests');
  const [loadingData, setLoadingData] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [guests, setGuests] = useState<WeddingGuestRow[]>([]);
  const [rsvps, setRsvps] = useState<WeddingRsvpRow[]>([]);
  const [photos, setPhotos] = useState<WeddingPhotoRow[]>([]);
  const [posts, setPosts] = useState<WeddingPostRow[]>([]);
  const [events, setEvents] = useState<WeddingEventRow[]>([]);

  // Guest add form
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestCode, setNewGuestCode] = useState(makeInviteCode);

  // Admin photo upload form
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoAlbum, setPhotoAlbum] = useState('engagement');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);

  // Post form
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postPublished, setPostPublished] = useState(true);

  // Event form
  const [eventTitle, setEventTitle] = useState('');
  const [eventStartsAt, setEventStartsAt] = useState('2028-04-10T17:00');
  const [eventLocation, setEventLocation] = useState('');
  const [eventCategory, setEventCategory] = useState('ceremony');
  const [eventDescription, setEventDescription] = useState('');

  // Announcement form
  const [announceSubject, setAnnounceSubject] = useState('');
  const [announceBody, setAnnounceBody] = useState('');
  const [announceAudience, setAnnounceAudience] =
    useState<AnnouncementAudience>('test');
  const [announceSending, setAnnounceSending] = useState(false);
  // TEMPORARY: remove once Resend email credentials are verified
  const [testEmailSending, setTestEmailSending] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!supabase || !session) return;
    setLoadingData(true);
    setErrorBanner(null);

    const [guestsRes, rsvpsRes, photosRes, postsRes, eventsRes] =
      await Promise.all([
        supabase
          .from('wedding_guests')
          .select('*')
          .order('registered_at', { ascending: false }),
        supabase
          .from('wedding_rsvps')
          .select('*')
          .order('updated_at', { ascending: false }),
        supabase
          .from('wedding_photos')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('wedding_posts')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('wedding_events')
          .select('*')
          .order('starts_at', { ascending: true }),
      ]);

    if (guestsRes.error) {
      setErrorBanner(
        `Could not load admin tables (${guestsRes.error.message}). Confirm your signed-in email (${session.user.email}) is added to public.wedding_admins.`
      );
    }

    setGuests((guestsRes.data ?? []) as WeddingGuestRow[]);
    setRsvps((rsvpsRes.data ?? []) as WeddingRsvpRow[]);
    setPhotos((photosRes.data ?? []) as WeddingPhotoRow[]);
    setPosts((postsRes.data ?? []) as WeddingPostRow[]);
    setEvents((eventsRes.data ?? []) as WeddingEventRow[]);
    setLoadingData(false);
  }, [session]);

  useEffect(() => {
    if (session) {
      loadAdminData();
    }
  }, [session, loadAdminData]);

  const rsvpByGuestId = useMemo(
    () => new Map(rsvps.map((r) => [r.guest_id, r])),
    [rsvps]
  );

  const stats = useMemo(() => {
    const attending = rsvps.filter((r) => r.attending).length;
    const declined = rsvps.filter((r) => !r.attending).length;
    const pendingPhotos = photos.filter((p) => !p.approved).length;
    const publishedPosts = posts.filter((p) => p.published).length;
    return {
      totalGuests: guests.length,
      attending,
      declined,
      pendingPhotos,
      publishedPosts,
    };
  }, [guests, rsvps, photos, posts]);

  // Pending registration count for the tab badge (loaded independently so the
  // badge is fresh even before the Registrations tab is opened)
  const [pendingRegistrations, setPendingRegistrations] = useState(0);
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    supabase
      ?.rpc('wedding_list_registrations')
      .then(({ data }) => {
        if (!cancelled) {
          const rows = (data ?? []) as Array<{ status?: string }> | null;
          setPendingRegistrations(
            (rows ?? []).filter((r) => r.status === 'pending').length
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError(null);
    setAuthMessage(null);

    if (authMode === 'magic') {
      const { error } = await supabase.auth.signInWithOtp({
        email: loginEmail.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/#admin`,
        },
      });
      if (error) {
        setAuthError(error.message);
      } else {
        setAuthMessage('Check your email for a one-click admin sign-in link.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) setAuthError(error.message);
    }

    setAuthLoading(false);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleAddGuest = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorBanner(null);
    setStatusBanner(null);

    const { error } = await supabase.from('wedding_guests').insert({
      full_name: newGuestName.trim(),
      email: newGuestEmail.trim().toLowerCase(),
      phone_optional: newGuestPhone.trim() || null,
      invite_code: newGuestCode.trim() || makeInviteCode(),
    });

    if (error) {
      setErrorBanner(error.message);
      return;
    }

    setNewGuestName('');
    setNewGuestEmail('');
    setNewGuestPhone('');
    setNewGuestCode(makeInviteCode());
    setStatusBanner('Guest added to wedding_guests.');
    loadAdminData();
  };

  const handleDeleteGuest = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('wedding_guests').delete().eq('id', id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    loadAdminData();
  };

  const handleApprovePhoto = async (id: string, approved: boolean) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('wedding_photos')
      .update({ approved })
      .eq('id', id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    setStatusBanner(approved ? 'Photo approved and live in gallery.' : 'Photo moved to pending.');
    loadAdminData();
  };

  const handleDeletePhoto = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('wedding_photos').delete().eq('id', id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    loadAdminData();
  };

  const handleAdminPhotoUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!photoFile) return;
    setPhotoUploading(true);
    setErrorBanner(null);
    setStatusBanner(null);

    try {
      await uploadWeddingPhoto(photoFile, {
        album: photoAlbum,
        caption: photoCaption.trim() || undefined,
        autoApprove: true,
      });
      setPhotoFile(null);
      setPhotoCaption('');
      setStatusBanner('Photo uploaded to Cloudflare R2 and published to gallery!');
      loadAdminData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorBanner(null);
    setStatusBanner(null);

    const slug = `${slugify(postTitle) || 'update'}-${Date.now().toString(36).slice(-4)}`;
    const { error } = await supabase.from('wedding_posts').insert({
      title: postTitle.trim(),
      slug,
      body: postBody.trim(),
      published: postPublished,
    });

    if (error) {
      setErrorBanner(error.message);
      return;
    }

    setPostTitle('');
    setPostBody('');
    setStatusBanner('Wedding update saved.');
    loadAdminData();
  };

  const handleTogglePost = async (post: WeddingPostRow) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('wedding_posts')
      .update({ published: !post.published })
      .eq('id', post.id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    loadAdminData();
  };

  const handleDeletePost = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('wedding_posts').delete().eq('id', id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    loadAdminData();
  };

  const handleCreateEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorBanner(null);
    setStatusBanner(null);

    const { error } = await supabase.from('wedding_events').insert({
      title: eventTitle.trim(),
      starts_at: new Date(eventStartsAt).toISOString(),
      location: eventLocation.trim(),
      category: eventCategory.trim() || 'general',
      description: eventDescription.trim(),
    });

    if (error) {
      setErrorBanner(error.message);
      return;
    }

    setEventTitle('');
    setEventLocation('');
    setEventDescription('');
    setStatusBanner('Event added to wedding_events.');
    loadAdminData();
  };

  const handleDeleteEvent = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('wedding_events').delete().eq('id', id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    loadAdminData();
  };

  const handleSendAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setAnnounceSending(true);
    setErrorBanner(null);
    setStatusBanner(null);

    try {
      const result = await sendWeddingAnnouncement({
        subject: announceSubject.trim(),
        bodyText: announceBody.trim(),
        audience: announceAudience,
        testEmail:
          announceAudience === 'test' ? session?.user.email ?? undefined : undefined,
      });

      if (result.failedCount > 0 && result.errors?.length) {
        setErrorBanner(result.errors.join(' | '));
      }

      setStatusBanner(
        `Sent ${result.sentCount} email(s) from ${result.from}` +
          (result.failedCount > 0 ? ` (${result.failedCount} failed)` : '.')
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to send announcement.'
      );
    } finally {
      setAnnounceSending(false);
    }
  };

  // TEMPORARY: remove once Resend email credentials are verified
  const handleSendTestEmail = async () => {
    setTestEmailSending(true);
    setErrorBanner(null);
    setStatusBanner(null);

    try {
      const result = await sendWeddingAnnouncement({
        audience: 'test',
        testEmail: 'rcatala@me.com',
        subject: "Welcome to Allison & Ryan's Panama Wedding 2028!",
        bodyText:
          "Welcome to Allison & Ryan's Panama Wedding 2028!\n\nThis test email confirms that your Resend API credentials and DNS settings for updates@panamawedding2028.com are working properly.",
      });

      if (result.failedCount > 0 || result.sentCount === 0) {
        setErrorBanner(
          result.errors?.join(' | ') ||
            result.message ||
            'Email failed to send.'
        );
        return;
      }

      const resendId = result.batchIds?.[0];
      setStatusBanner(
        `Test welcome email sent to rcatala@me.com from ${result.from}` +
          (resendId ? ` (Resend ID: ${resendId}).` : '.')
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to send test email.'
      );
    } finally {
      setTestEmailSending(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory p-6">
        <div className="max-w-md rounded-2xl border border-sand-dark bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-3xl text-palm">Supabase Not Configured</h1>
          <p className="mt-3 text-sm text-stone">
            Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code> to use
            the Admin Portal.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="mt-6 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory"
          >
            Back to Website
          </button>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <Loader2 className="h-7 w-7 animate-spin text-palm" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-palm px-6 py-12 text-ivory">
        <div className="w-full max-w-md rounded-3xl bg-ivory p-8 text-ink shadow-2xl sm:p-10">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-stone hover:text-palm"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </button>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            panamawedding2028.com
          </p>
          <h1 className="mt-1 font-serif text-4xl text-palm">Admin Portal</h1>
          <p className="mt-2 text-sm text-stone">
            Sign in with your authorized wedding admin account to manage guests,
            photos, updates, and announcements.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-sand p-1">
            <button
              type="button"
              onClick={() => setAuthMode('password')}
              className={`rounded-lg py-2 text-xs font-semibold uppercase tracking-wider ${
                authMode === 'password'
                  ? 'bg-palm text-ivory'
                  : 'text-stone hover:text-palm'
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('magic')}
              className={`rounded-lg py-2 text-xs font-semibold uppercase tracking-wider ${
                authMode === 'magic'
                  ? 'bg-palm text-ivory'
                  : 'text-stone hover:text-palm'
              }`}
            >
              Magic Link
            </button>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="allison@example.com"
                className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm outline-none focus:border-palm"
              />
            </div>

            {authMode === 'password' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                  Password
                </label>
                <PasswordInput
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  wrapperClassName="mt-1.5"
                  className="w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm outline-none focus:border-palm"
                />
              </div>
            )}

            {authError && (
              <p className="rounded-xl bg-terracotta/10 px-4 py-2.5 text-xs text-terracotta">
                {authError}
              </p>
            )}
            {authMessage && (
              <p className="rounded-xl bg-palm/10 px-4 py-2.5 text-xs text-palm">
                {authMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-palm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-palm-light disabled:opacity-60"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {authMode === 'password' ? 'Sign In' : 'Send Magic Link'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="border-b border-sand-dark bg-palm text-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 px-3.5 py-1.5 text-xs uppercase tracking-wider text-ivory/90 hover:border-gold-light hover:text-gold-light"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Site
            </button>
            <div>
              <h1 className="font-serif text-2xl tracking-wide">
                Allison &amp; Ryan · Admin
              </h1>
              <p className="text-[11px] text-gold-light">{session.user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* TEMPORARY: remove once Resend email credentials are verified */}
            <button
              type="button"
              onClick={handleSendTestEmail}
              disabled={testEmailSending}
              title="Send a test welcome email to rcatala@me.com"
              className="inline-flex items-center gap-1.5 rounded-full bg-coral-500 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-coral-600 disabled:opacity-60"
            >
              {testEmailSending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Mail className="h-3.5 w-3.5" />
              )}
              Test Email
            </button>
            <button
              type="button"
              onClick={loadAdminData}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 px-3.5 py-1.5 text-xs uppercase tracking-wider hover:border-ivory"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full bg-ivory/15 px-3.5 py-1.5 text-xs uppercase tracking-wider hover:bg-ivory/25"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Registered Guests', value: stats.totalGuests },
            { label: 'Attending RSVPs', value: stats.attending },
            { label: 'Pending Photos', value: stats.pendingPhotos },
            { label: 'Published Updates', value: stats.publishedPosts },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-sand-dark bg-white p-5"
            >
              <p className="text-xs uppercase tracking-[0.16em] text-stone">
                {stat.label}
              </p>
              <p className="mt-1 font-serif text-4xl text-palm">{stat.value}</p>
            </div>
          ))}
        </div>

        {statusBanner && (
          <div className="mt-6 rounded-xl border border-palm/20 bg-palm/10 px-4 py-3 text-sm text-palm">
            {statusBanner}
          </div>
        )}
        {errorBanner && (
          <div className="mt-6 rounded-xl border border-terracotta/30 bg-terracotta/10 px-4 py-3 text-sm text-terracotta">
            {errorBanner}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-sand-dark pb-4">
          {[
            { id: 'registrations' as const, label: `Registrations${pendingRegistrations > 0 ? ` (${pendingRegistrations})` : ''}`, icon: UserPlus },
            { id: 'guestblog' as const, label: 'Guest Blog & Q&A', icon: Newspaper },
            { id: 'households' as const, label: 'Households & Guests', icon: Users },
            { id: 'summaries' as const, label: 'RSVP Summaries & Export', icon: Users },
            { id: 'banner' as const, label: 'Banner', icon: Newspaper },
            { id: 'guests' as const, label: 'Legacy Guest List', icon: Users },
            { id: 'photos' as const, label: `Photos (${stats.pendingPhotos} pending)`, icon: ImageIcon },
            { id: 'posts' as const, label: 'Updates', icon: Newspaper },
            { id: 'events' as const, label: 'Events', icon: CalendarPlus },
            { id: 'announcements' as const, label: 'Email Guests', icon: Mail },
            { id: 'admins' as const, label: 'Admins & Passwords', icon: UserPlus },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  activeTab === tab.id
                    ? 'bg-palm text-ivory'
                    : 'border border-sand-dark bg-white text-stone hover:border-palm hover:text-palm'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Registrations approval queue */}
        {activeTab === 'registrations' && (
          <div className="mt-8">
            <RegistrationsAdmin
              onError={setErrorBanner}
              onStatus={setStatusBanner}
            />
          </div>
        )}

        {/* Tab: Guest blog moderation */}
        {activeTab === 'guestblog' && (
          <div className="mt-8">
            <GuestBlogAdmin
              onError={setErrorBanner}
              onStatus={setStatusBanner}
            />
          </div>
        )}

        {/* Tab: Households & Guests */}
        {activeTab === 'households' && (
          <div className="mt-8">
            <HouseholdsAdmin
              onError={setErrorBanner}
              onStatus={setStatusBanner}
            />
          </div>
        )}

        {/* Tab: RSVP Summaries & CSV export */}
        {activeTab === 'summaries' && (
          <div className="mt-8">
            <RsvpSummaries onError={setErrorBanner} />
          </div>
        )}

        {/* Tab: Announcement banner */}
        {activeTab === 'banner' && (
          <div className="mt-8">
            <BannerAdmin
              onError={setErrorBanner}
              onStatus={setStatusBanner}
            />
          </div>
        )}

        {/* Tab: Admins & Passwords */}
        {activeTab === 'admins' && session && (
          <div className="mt-8">
            <AdminsAdmin
              session={session}
              onError={setErrorBanner}
              onStatus={setStatusBanner}
            />
          </div>
        )}

        {/* Tab 1: Guests & RSVPs */}
        {activeTab === 'guests' && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleAddGuest}
              className="rounded-2xl border border-sand-dark bg-white p-6"
            >
              <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
                <UserPlus className="h-5 w-5 text-gold" />
                Add Guest &amp; Invite Code
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  required
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="email"
                  required
                  value={newGuestEmail}
                  onChange={(e) => setNewGuestEmail(e.target.value)}
                  placeholder="Email *"
                  className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="tel"
                  value={newGuestPhone}
                  onChange={(e) => setNewGuestPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="text"
                  value={newGuestCode}
                  onChange={(e) => setNewGuestCode(e.target.value)}
                  placeholder="Invite Code"
                  className="rounded-xl border border-sand-dark px-3.5 py-2.5 font-mono text-sm outline-none focus:border-palm"
                />
              </div>
              <button
                type="submit"
                className="mt-4 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light"
              >
                Save Guest
              </button>
            </form>

            <div className="overflow-x-auto rounded-2xl border border-sand-dark bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-sand-dark bg-sand/50 text-xs uppercase tracking-wider text-stone">
                  <tr>
                    <th className="px-4 py-3">Guest</th>
                    <th className="px-4 py-3">Invite Code</th>
                    <th className="px-4 py-3">RSVP</th>
                    <th className="px-4 py-3">Meal &amp; Dietary</th>
                    <th className="px-4 py-3">Flight Info</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-dark/60">
                  {guests.map((guest) => {
                    const rsvp = rsvpByGuestId.get(guest.id);
                    return (
                      <tr key={guest.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium text-palm">
                            {guest.full_name}
                          </div>
                          <div className="text-xs text-stone">{guest.email}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-palm">
                          {guest.invite_code ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          {rsvp ? (
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                rsvp.attending
                                  ? 'bg-palm/10 text-palm'
                                  : 'bg-terracotta/15 text-terracotta'
                              }`}
                            >
                              {rsvp.attending ? 'Attending' : 'Declined'}
                            </span>
                          ) : (
                            <span className="text-xs text-stone">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-stone">
                          <div>{rsvp?.meal_choice ?? '—'}</div>
                          {rsvp?.dietary_notes && (
                            <div className="italic">{rsvp.dietary_notes}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-stone">
                          {rsvp?.flight_info ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(guest.id)}
                            aria-label="Delete guest"
                            className="rounded-lg p-1.5 text-stone hover:bg-terracotta/10 hover:text-terracotta"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {guests.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-sm text-stone"
                      >
                        No registered guests yet. Add your first guest above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Photos */}
        {activeTab === 'photos' && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleAdminPhotoUpload}
              className="rounded-2xl border border-sand-dark bg-white p-6"
            >
              <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
                <Upload className="h-5 w-5 text-gold" />
                Upload Photo Directly to R2 (Auto-Approved)
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/avif"
                  required
                  onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                  className="rounded-xl border border-sand-dark px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={photoAlbum}
                  onChange={(e) => setPhotoAlbum(e.target.value)}
                  placeholder="Album (e.g. engagement)"
                  className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Caption (optional)"
                  className="rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
              </div>
              <button
                type="submit"
                disabled={photoUploading}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
              >
                {photoUploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Upload &amp; Publish
              </button>
            </form>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-2xl border border-sand-dark bg-white"
                >
                  <img
                    src={photo.public_url}
                    alt={photo.caption ?? photo.album}
                    className="aspect-[4/3] w-full object-cover bg-sand"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          photo.approved
                            ? 'bg-palm/10 text-palm'
                            : 'bg-gold/20 text-ink'
                        }`}
                      >
                        {photo.approved ? 'Approved' : 'Pending'}
                      </span>
                      <span className="text-xs text-stone">{photo.album}</span>
                    </div>
                    {photo.caption && (
                      <p className="mt-2 text-sm text-ink">{photo.caption}</p>
                    )}
                    {photo.uploaded_by_email && (
                      <p className="mt-1 text-xs text-stone">
                        By {photo.uploaded_by_email}
                      </p>
                    )}
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleApprovePhoto(photo.id, !photo.approved)
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-palm px-3 py-1.5 text-xs font-semibold text-ivory hover:bg-palm-light"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {photo.approved ? 'Unpublish' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        aria-label="Delete photo"
                        className="rounded-full border border-terracotta/30 p-1.5 text-terracotta hover:bg-terracotta/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {photos.length === 0 && (
                <p className="col-span-full py-8 text-center text-sm text-stone">
                  No photos uploaded yet.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Posts */}
        {activeTab === 'posts' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreatePost}
              className="rounded-2xl border border-sand-dark bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-2xl text-palm">New Wedding Update</h2>
              <div className="mt-4 space-y-4">
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Update title *"
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <textarea
                  rows={6}
                  required
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Write your update for guests..."
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <label className="flex items-center gap-2 text-sm text-stone">
                  <input
                    type="checkbox"
                    checked={postPublished}
                    onChange={(e) => setPostPublished(e.target.checked)}
                    className="h-4 w-4 accent-palm"
                  />
                  Publish immediately on homepage
                </label>
                <button
                  type="submit"
                  className="w-full rounded-full bg-palm px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light"
                >
                  Save Update
                </button>
              </div>
            </form>

            <div className="space-y-4 lg:col-span-7">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl border border-sand-dark bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          post.published
                            ? 'bg-palm/10 text-palm'
                            : 'bg-sand text-stone'
                        }`}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                      <h3 className="mt-2 font-serif text-2xl text-palm">
                        {post.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePost(post)}
                        className="rounded-full border border-sand-dark px-3 py-1 text-xs font-medium text-palm hover:border-palm"
                      >
                        {post.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        aria-label="Delete post"
                        className="rounded-lg p-1.5 text-stone hover:text-terracotta"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm text-stone">
                    {post.body}
                  </p>
                </div>
              ))}
              {posts.length === 0 && (
                <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
                  No wedding posts yet.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Events */}
        {activeTab === 'events' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateEvent}
              className="rounded-2xl border border-sand-dark bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-2xl text-palm">Add Wedding Event</h2>
              <div className="mt-4 space-y-3.5">
                <input
                  type="text"
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="Event title *"
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="datetime-local"
                  required
                  value={eventStartsAt}
                  onChange={(e) => setEventStartsAt(e.target.value)}
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Location (e.g. Casco Viejo, Panama City) *"
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <input
                  type="text"
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value)}
                  placeholder="Category (welcome, ceremony, brunch, providence)"
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <textarea
                  rows={3}
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  placeholder="Description & attire notes..."
                  className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-palm px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light"
                >
                  Save Event
                </button>
              </div>
            </form>

            <div className="space-y-4 lg:col-span-7">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-sand-dark bg-white p-6"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                      {ev.category} · {new Date(ev.starts_at).toLocaleString()}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl text-palm">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-stone">{ev.location}</p>
                    {ev.description && (
                      <p className="mt-2 text-sm text-stone">{ev.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    aria-label="Delete event"
                    className="rounded-lg p-1.5 text-stone hover:text-terracotta"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {events.length === 0 && (
                <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
                  No custom events saved in Supabase yet (homepage shows the default
                  Early 2028 itinerary until you add events here).
                </p>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Email Guests via Resend */}
        {activeTab === 'announcements' && (
          <div className="mt-8 max-w-2xl space-y-6">
            {/* TEMPORARY: remove once Resend email credentials are verified */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-coral-400/40 bg-coral-50 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-600">
                  Resend Credentials Check
                </p>
                <p className="mt-1 text-sm text-ink">
                  Sends a welcome test email to <strong>rcatala@me.com</strong> via Resend.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={testEmailSending}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-coral-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm transition-colors hover:bg-coral-600 disabled:opacity-60"
              >
                {testEmailSending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Mail className="h-3.5 w-3.5" />
                )}
                Test Email
              </button>
            </div>

          <form
            onSubmit={handleSendAnnouncement}
            className="rounded-2xl border border-sand-dark bg-white p-7"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Resend · updates@panamawedding2028.com
            </p>
            <h2 className="mt-1 font-serif text-3xl text-palm">
              Send Guest Announcement
            </h2>
            <p className="mt-2 text-sm text-stone">
              Send a branded update email to registered guests in{' '}
              <code>wedding_guests</code>. Tip: send a <strong>Test to Myself</strong>{' '}
              first before emailing all guests.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                  Audience
                </label>
                <select
                  value={announceAudience}
                  onChange={(e) =>
                    setAnnounceAudience(e.target.value as AnnouncementAudience)
                  }
                  className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm outline-none focus:border-palm"
                >
                  <option value="test">
                    Test to Myself ({session.user.email})
                  </option>
                  <option value="all">
                    All Registered Guests ({stats.totalGuests})
                  </option>
                  <option value="attending">
                    Confirmed Attending Only ({stats.attending})
                  </option>
                  <option value="pending_rsvp">
                    Guests Without RSVP Yet
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={announceSubject}
                  onChange={(e) => setAnnounceSubject(e.target.value)}
                  placeholder="Hotel Block Now Open for Panama 2028!"
                  className="mt-1.5 w-full rounded-xl border border-sand-dark px-4 py-3 text-sm outline-none focus:border-palm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
                  Message *
                </label>
                <textarea
                  rows={7}
                  required
                  value={announceBody}
                  onChange={(e) => setAnnounceBody(e.target.value)}
                  placeholder="Write your update for guests..."
                  className="mt-1.5 w-full rounded-xl border border-sand-dark px-4 py-3 text-sm outline-none focus:border-palm"
                />
              </div>

              <button
                type="submit"
                disabled={announceSending}
                className="inline-flex items-center gap-2 rounded-full bg-palm px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-palm-light disabled:opacity-60"
              >
                {announceSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 text-gold-light" />
                )}
                {announceAudience === 'test'
                  ? 'Send Test Email'
                  : 'Send Announcement'}
              </button>
            </div>
          </form>
          </div>
        )}
      </main>
    </div>
  );
}
