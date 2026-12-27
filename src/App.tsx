import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { BootIntro } from './components/animations/BootIntro';
import { PortfolioAssembly } from './cinematic/intro/PortfolioAssembly';
import { ENABLE_CINEMATIC_INTRO } from './cinematic/shared/featureFlags';
import { EmeraldParticleNetwork } from './components/animations/EmeraldParticleNetwork';
import GlowCursor from './components/animations/GlowCursor';
import { PageTransition } from './components/animations/PageTransition';
import { NavDock } from './components/navigation/NavDock';
import { SocialRail } from './components/navigation/SocialRail';
import { TopBar } from './components/navigation/TopBar';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { PageId } from './types/portfolio';

type PageComponent = ComponentType<{
  onNavigate: (page: PageId) => void;
  onReplayIntro?: () => void;
}>;

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const SkillsPage = lazy(() => import('./pages/SkillsPage').then((m) => ({ default: m.SkillsPage })));
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);

const VALID_PAGES: PageId[] = ['home', 'about', 'skills', 'projects', 'contact'];

const pages: Record<Exclude<PageId, 'certificates'>, PageComponent> = {
  home: HomePage,
  about: AboutPage,
  skills: SkillsPage,
  projects: ProjectsPage,
  contact: ContactPage,
};

function getPageFromLocation(): PageId {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (VALID_PAGES.includes(path as PageId)) return path as PageId;
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_PAGES.includes(hash as PageId)) return hash as PageId;
  return 'home';
}

export function App() {
  const reducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PageId>(() => getPageFromLocation());
  const [introReplayToken, setIntroReplayToken] = useState(0);

  const handleReplayIntro = useCallback(() => {
    setActivePage('home');
    setIntroReplayToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const preload = () => {
      void import('./pages/ProjectsPage');
      void import('./pages/AboutPage');
      void import('./pages/SkillsPage');
      void import('./pages/ContactPage');
    };
    const timer = window.setTimeout(preload, 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(getPageFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const changePage = useCallback((page: PageId) => {
    if (page === 'certificates') return;
    setActivePage(page);
    const targetUrl = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ page }, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const ActivePage = useMemo(
    () => pages[activePage === 'certificates' ? 'home' : activePage],
    [activePage],
  );

  return (
    <div className="emerald-atmosphere relative min-h-screen text-[#F2FFF3]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#A3FF85] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#050B08]"
      >
        Skip to content
      </a>

      <EmeraldParticleNetwork />
      <GlowCursor
        className="glow-cursor--viewport"
        color="#A3FF85"
        secondaryColor="#36D67A"
        intensity={0.95}
        trailWidth={1.6}
        linger={1.15}
        glow={0.95}
        hotspot={0.82}
        followSpeed={1}
        grain={0.04}
        clickBurst
        quality="medium"
        theme="dark"
        maxDevicePixelRatio={1.5}
        enabled={!reducedMotion}
      />
      <TopBar onNavigate={changePage} />
      <SocialRail />

      <main id="main-content" className="relative z-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, scale: 0.975, y: 28, filter: 'blur(22px)' }
            }
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={
              reducedMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 1.015,
                    y: -14,
                    filter: 'blur(12px)',
                    transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
                  }
            }
            transition={{ duration: reducedMotion ? 0.01 : 0.82, ease: [0.16, 1, 0.3, 1] }}
          >
            <Suspense
              fallback={
                <div className="font-mono-tech flex min-h-screen items-center justify-center text-xs tracking-widest text-[#A3FF85] uppercase">
                  Initializing view...
                </div>
              }
            >
              <ActivePage onNavigate={changePage} onReplayIntro={handleReplayIntro} />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      <PageTransition activeKey={activePage} />
      <NavDock active={activePage} onChange={changePage} hasCertificates={false} />
      {ENABLE_CINEMATIC_INTRO ? (
        <PortfolioAssembly
          active={activePage === 'home'}
          replayToken={introReplayToken}
          onComplete={() => {}}
        />
      ) : (
        <BootIntro />
      )}
    </div>
  );
}

export default App;
