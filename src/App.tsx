import { useEffect, useState } from 'react';
import { Language } from './data/wedding';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StorySection } from './components/StorySection';
import { ScheduleSection } from './components/ScheduleSection';
import { TravelSection } from './components/TravelSection';
import { GallerySection } from './components/GallerySection';
import { UpdatesSection } from './components/UpdatesSection';
import { PanamaGuideSection } from './components/PanamaGuideSection';
import { FaqSection } from './components/FaqSection';
import { RsvpSection } from './components/RsvpSection';
import { RegistrySection } from './components/RegistrySection';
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

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [isAdminView, setIsAdminView] = useState<boolean>(
    () => window.location.hash === '#admin' && !adminOverrideActive()
  );

  useEffect(() => {
    const syncHash = () =>
      setIsAdminView(
        window.location.hash === '#admin' && !adminOverrideActive()
      );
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
    setIsAdminView(true);
    window.scrollTo({ top: 0 });
  };

  const exitAdmin = () => {
    try {
      window.sessionStorage.setItem(ADMIN_EXIT_KEY, '1');
    } catch {
      // ignore
    }
    window.history.replaceState(null, '', window.location.pathname);
    setIsAdminView(false);
  };

  if (isAdminView) {
    return <AdminDashboard onExit={exitAdmin} />;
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
        <GallerySection lang={lang} />
        <UpdatesSection lang={lang} />
        <PanamaGuideSection lang={lang} />
        <FaqSection lang={lang} />
        <RegistrySection lang={lang} />
        <RsvpSection lang={lang} />
      </main>
      <Footer lang={lang} onOpenAdmin={openAdmin} />
    </div>
  );
}

export default App;
