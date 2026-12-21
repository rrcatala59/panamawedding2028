import { useEffect, useState } from 'react';
import { Language } from './data/wedding';
import { getDestinationBySlug } from './data/panamaDestinations';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StorySection } from './components/StorySection';
import { ScheduleSection } from './components/ScheduleSection';
import { TravelSection } from './components/TravelSection';
import { RegistrySection } from './components/RegistrySection';
import { GallerySection } from './components/GallerySection';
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

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [hash, setHash] = useState<string>(() => window.location.hash);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  const openAdmin = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_EXIT_KEY);
    } catch {
      // private mode — deep link still works for this session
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

  if (hash === '#admin' && !adminOverrideActive()) {
    return <AdminDashboard onExit={exitAdmin} />;
  }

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

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <AnnouncementBanner lang={lang} />
      <Navbar lang={lang} onToggleLang={handleToggleLang} />
      <main>
        <Hero lang={lang} />
        <StorySection lang={lang} />
        <ScheduleSection lang={lang} />
        <TravelSection lang={lang} />
        <RegistrySection lang={lang} />
        <GallerySection lang={lang} />
        <UpdatesSection lang={lang} />
        <PanamaGuideSection
          lang={lang}
          onSelectDestination={openDestination}
        />
        <FaqSection lang={lang} />
        <RsvpSection lang={lang} />
      </main>
      <Footer lang={lang} onOpenAdmin={openAdmin} />
    </div>
  );
}

export default App;
