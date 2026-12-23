import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Language, WEDDING_CONFIG } from './data/wedding';
import { getDestinationBySlug } from './data/panamaDestinations';
import {
  fetchMyWeddingProfile,
  signOutWedding,
  WeddingMemberProfile,
} from './lib/authApi';
import { supabase } from './lib/supabase';
import { PrivateGate } from './components/PrivateGate';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StorySection } from './components/StorySection';
import { ScheduleSection } from './components/ScheduleSection';
import { TravelSection } from './components/TravelSection';
import { RegistrySection } from './components/RegistrySection';
import { GallerySection } from './components/GallerySection';
import { GuestBlogSection } from './components/GuestBlogSection';
import { BlogPostDetailPage } from './components/BlogPostDetailPage';
import { UpdatesSection } from './components/UpdatesSection';
import { PanamaGuideSection } from './components/PanamaGuideSection';
import { DestinationDetailPage } from './components/DestinationDetailPage';
import { FaqSection } from './components/FaqSection';
import { RsvpSection } from './components/RsvpSection';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';

const ADMIN_EXIT_KEY = 'pw_admin_exit_override';

function adminOverrideActive(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_EXIT_KEY) === '1';
  } catch {
    return false;
  }
}

function parseDiscoverSlug(hash: string): string | null {
  const prefix = '#discover/';
  if (!hash.startsWith(prefix)) return null;
  const slug = decodeURIComponent(hash.slice(prefix.length)).trim();
  return slug || null;
}

function parseBlogPostId(hash: string): string | null {
  const prefix = '#blog/';
  if (!hash.startsWith(prefix)) return null;
  const id = decodeURIComponent(hash.slice(prefix.length)).trim();
  return id || null;
}

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [hash, setHash] = useState<string>(() => window.location.hash);

  // Strict privacy gate state: no wedding content renders until verified
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [member, setMember] = useState<WeddingMemberProfile | null>(null);
  const [accessDeniedMessage, setAccessDeniedMessage] = useState<string | null>(
    null
  );

  const refreshMembership = useCallback(async () => {
    if (!supabase) {
      setMember(null);
      setAuthChecking(false);
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setMember(null);
      setAuthChecking(false);
      return;
    }

    const profile = await fetchMyWeddingProfile();
    if (!profile) {
      // Signed-in Supabase user is not registered on Allison & Ryan's wedding list
      await signOutWedding();
      setMember(null);
      setAccessDeniedMessage(
        'This account is not linked to an invited wedding guest. Please register using your invitation code or sign in with your wedding account.'
      );
      setAuthChecking(false);
      return;
    }

    if (!profile.is_admin && profile.approved === false) {
      await signOutWedding();
      setMember(null);
      setAccessDeniedMessage(
        'Your registration has been received and is awaiting admin approval from Allison & Ryan. Once approved, you can sign in with your email and password.'
      );
      setAuthChecking(false);
      return;
    }

    setAccessDeniedMessage(null);
    setMember(profile);
    setAuthChecking(false);
  }, []);

  useEffect(() => {
    refreshMembership();

    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setMember(null);
        setAuthChecking(false);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        refreshMembership();
      }
    });

    return () => subscription.unsubscribe();
  }, [refreshMembership]);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  const handleSignOut = async () => {
    await signOutWedding();
    setMember(null);
    window.history.replaceState(null, '', window.location.pathname);
    setHash('');
    window.scrollTo({ top: 0 });
  };

  const openAdmin = () => {
    if (!member?.is_admin) return;
    try {
      window.sessionStorage.removeItem(ADMIN_EXIT_KEY);
    } catch {
      // ignore
    }
    window.location.hash = 'admin';
    setHash('#admin');
    window.scrollTo({ top: 0 });
  };

  const exitAdmin = () => {
    try {
      window.sessionStorage.setItem(ADMIN_EXIT_KEY, '1');
    } catch {
      // ignore
    }
    window.history.replaceState(null, '', window.location.pathname);
    setHash('');
  };

  const openDestination = (slug: string) => {
    const nextHash = `#discover/${slug}`;
    window.location.hash = nextHash;
    setHash(nextHash);
    window.scrollTo({ top: 0 });
  };

  const exitDestination = () => {
    window.location.hash = '#panama';
    setHash('#panama');
    window.setTimeout(() => {
      document.getElementById('panama')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const openBlogPost = (postId: string) => {
    const nextHash = `#blog/${encodeURIComponent(postId)}`;
    window.location.hash = nextHash;
    setHash(nextHash);
    window.scrollTo({ top: 0 });
  };

  const exitBlogPost = () => {
    window.location.hash = '#blog';
    setHash('#blog');
    window.setTimeout(() => {
      document.getElementById('blog')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  // 1. Loading state while checking auth session
  if (authChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-pacific-sunset px-6 text-center text-white">
        <p className="font-serif text-3xl font-bold tracking-[0.18em] text-white">
          {WEDDING_CONFIG.monogram}
        </p>
        <Loader2 className="mt-5 h-6 w-6 animate-spin text-gold-light" />
      </div>
    );
  }

  // 2. Strict Private Gate — blocks ALL routes/URLs/hashes until verified sign-in
  if (!member) {
    return (
      <PrivateGate
        lang={lang}
        onToggleLang={handleToggleLang}
        accessDeniedMessage={accessDeniedMessage}
        onAuthSuccess={refreshMembership}
      />
    );
  }

  // 3. Admin Portal (only accessible to authenticated wedding admins)
  if (hash === '#admin' && member.is_admin && !adminOverrideActive()) {
    return <AdminDashboard onExit={exitAdmin} />;
  }

  // 4. Destination Detail Page (`#discover/<slug>`)
  const discoverSlug = parseDiscoverSlug(hash);
  const activeDestination = discoverSlug
    ? getDestinationBySlug(discoverSlug)
    : undefined;

  if (activeDestination) {
    return (
      <DestinationDetailPage
        destination={activeDestination}
        lang={lang}
        onToggleLang={handleToggleLang}
        onSelectDestination={openDestination}
        onBack={exitDestination}
      />
    );
  }

  // 4b. Full Guest Blog Story Page (`#blog/<postId>`)
  const activeBlogPostId = parseBlogPostId(hash);
  if (activeBlogPostId) {
    return (
      <BlogPostDetailPage
        postId={activeBlogPostId}
        lang={lang}
        member={member}
        onToggleLang={handleToggleLang}
        onOpenPost={openBlogPost}
        onBack={exitBlogPost}
      />
    );
  }

  // 5. Full Authenticated Wedding Website
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <AnnouncementBanner lang={lang} />
      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        memberName={member.full_name}
        onSignOut={handleSignOut}
      />
      <main>
        <Hero lang={lang} />
        <StorySection lang={lang} />
        <ScheduleSection lang={lang} />
        <TravelSection lang={lang} />
        <RegistrySection lang={lang} />
        <GallerySection lang={lang} />
        <GuestBlogSection
          lang={lang}
          member={member}
          onOpenPost={openBlogPost}
        />
        <UpdatesSection lang={lang} />
        <PanamaGuideSection
          lang={lang}
          onSelectDestination={openDestination}
        />
        <FaqSection lang={lang} />
        <RsvpSection lang={lang} />
      </main>
      <Footer
        lang={lang}
        isAdmin={member.is_admin}
        onOpenAdmin={openAdmin}
        onSignOut={handleSignOut}
      />
    </div>
  );
}

export default App;
