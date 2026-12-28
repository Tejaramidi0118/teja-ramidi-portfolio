import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { BootIntro } from './components/animations/BootIntro';
import { PortfolioAssembly } from './cinematic/intro/PortfolioAssembly';
import {
  ENABLE_CINEMATIC_INTRO,
  ENABLE_NEXUS_COMPANION,
} from './cinematic/shared/featureFlags';
import { EmeraldParticleNetwork } from './components/animations/EmeraldParticleNetwork';
import GlowCursor from './components/animations/GlowCursor';
import { PageTransition } from './components/animations/PageTransition';
import { NavDock } from './components/navigation/NavDock';
import { SocialRail } from './components/navigation/SocialRail';
import { TopBar } from './components/navigation/TopBar';
import { ExperienceSelector } from './experience-selector/ExperienceSelector';
import { SeoHead } from './components/seo/SeoHead';
import { useReducedMotion } from './hooks/useReducedMotion';
import {
  ENABLE_AI_LAB,
  PREFERRED_EXPERIENCE_KEY,
  type ExperienceMode,
} from './shared/config/features';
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

const AILabApp = lazy(() => import('./ai-lab/AILabApp'));
const NexusCompanion = lazy(() => import('./companion/NexusCompanion'));

const VALID_PAGES: PageId[] = ['home', 'about', 'skills', 'projects', 'contact'];

const pages: Record<Exclude<PageId, 'certificates'>, PageComponent> = {
  home: HomePage,
  about: AboutPage,
  skills: SkillsPage,
  projects: ProjectsPage,
  contact: ContactPage,
};

function parseRoute(): { mode: ExperienceMode; page: PageId } {
  if (typeof window === 'undefined') {
    return { mode: ENABLE_AI_LAB ? 'selector' : 'classic', page: 'home' };
  }
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();

  if (ENABLE_AI_LAB && (path === 'lab' || path.startsWith('lab/'))) {
    return { mode: 'lab', page: 'home' };
  }

  if (path === 'classic') {
    return { mode: 'classic', page: 'home' };
  }

  if (path.startsWith('classic/')) {
    const sub = path.slice('classic/'.length);
    if (sub === 'connect') return { mode: 'classic', page: 'contact' };
    if (VALID_PAGES.includes(sub as PageId)) return { mode: 'classic', page: sub as PageId };
    return { mode: 'classic', page: 'home' };
  }

  if (VALID_PAGES.includes(path as PageId)) {
    return { mode: 'classic', page: path as PageId };
  }

  if (path === 'connect') {
    return { mode: 'classic', page: 'contact' };
  }

  if (!ENABLE_AI_LAB) {
    return { mode: 'classic', page: 'home' };
  }

  try {
    const pref = localStorage.getItem(PREFERRED_EXPERIENCE_KEY);
    if (pref === 'classic') return { mode: 'classic', page: 'home' };
    if (pref === 'lab') return { mode: 'lab', page: 'home' };
  } catch {
    // Ignore storage errors
  }

  return { mode: 'selector', page: 'home' };
}

export function App() {
  const reducedMotion = useReducedMotion();
  const initial = useMemo(() => parseRoute(), []);
  const [mode, setMode] = useState<ExperienceMode>(initial.mode);
  const [activePage, setActivePage] = useState<PageId>(initial.page);
  const [introReplayToken, setIntroReplayToken] = useState(0);
  const [introComplete, setIntroComplete] = useState(
    () => !ENABLE_CINEMATIC_INTRO || reducedMotion || initial.mode !== 'classic' || initial.page !== 'home',
  );
  const [returningFromLab, setReturningFromLab] = useState(false);

  const handleReplayIntro = useCallback(() => {
    setMode('classic');
    setActivePage('home');
    setIntroComplete(false);
    setIntroReplayToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (reducedMotion || mode === 'lab') return;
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
  }, [reducedMotion, mode]);

  useEffect(() => {
    if (mode !== 'classic') return;
    const preload = () => {
      void import('./pages/ProjectsPage');
      void import('./pages/AboutPage');
      void import('./pages/SkillsPage');
      void import('./pages/ContactPage');
    };
    const timer = window.setTimeout(preload, 600);
    return () => window.clearTimeout(timer);
  }, [mode]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute();
      setMode(next.mode);
      setActivePage(next.page);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const enterClassic = useCallback((page: PageId = 'home') => {
    setMode('classic');
    setActivePage(page);
    const slug = page === 'contact' ? 'connect' : page;
    const targetUrl = page === 'home' ? '/classic' : `/classic/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ mode: 'classic', page }, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const enterLab = useCallback(() => {
    if (!ENABLE_AI_LAB) return;
    setMode('lab');
    if (window.location.pathname !== '/lab') {
      window.history.pushState({ mode: 'lab' }, '', '/lab');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const changePage = useCallback((page: PageId) => {
    if (page === 'certificates') return;
    setMode('classic');
    setActivePage(page);
    const slug = page === 'contact' ? 'connect' : page;
    const targetUrl = page === 'home' ? '/classic' : `/classic/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ mode: 'classic', page }, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const ActivePage = useMemo(
    () => pages[activePage === 'certificates' ? 'home' : activePage],
    [activePage],
  );

  if (mode === 'lab' && ENABLE_AI_LAB) {
    return (
      <>
        <SeoHead mode={mode} activePage={activePage} />
        <Suspense
          fallback={
            <div className="emerald-atmosphere flex min-h-screen items-center justify-center font-mono-tech text-xs tracking-widest text-[#A3FF85] uppercase">
              Initializing 3D AI Research Campus...
            </div>
          }
        >
          <AILabApp
            onExitToClassic={(page = 'home') => {
              setReturningFromLab(true);
              setIntroComplete(true);
              enterClassic(page);
            }}
            onOpenProjectInClassic={(projectId) => {
              setMode('classic');
              setActivePage('projects');
              const targetUrl = `/classic/projects?project=${encodeURIComponent(projectId)}`;
              window.history.pushState({ mode: 'classic', page: 'projects' }, '', targetUrl);
            }}
          />
        </Suspense>
      </>
    );
  }

  return (
    <div className="emerald-atmosphere relative min-h-screen text-[#F2FFF3]">
      <SeoHead mode={mode} activePage={activePage} />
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

      {mode === 'selector' && ENABLE_AI_LAB ? (
        <main id="main-content" className="relative z-20">
          <ExperienceSelector
            onSelectClassic={() => enterClassic('home')}
            onSelectLab={enterLab}
          />
        </main>
      ) : (
        <>
          <TopBar onNavigate={changePage} onEnterLab={enterLab} />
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
          {ENABLE_NEXUS_COMPANION && (
            <Suspense fallback={null}>
              <NexusCompanion
                activePage={activePage}
                introComplete={introComplete}
                returningFromLab={returningFromLab}
                onNavigate={changePage}
                onEnterLab={enterLab}
              />
            </Suspense>
          )}
        </>
      )}

      {ENABLE_CINEMATIC_INTRO ? (
        <PortfolioAssembly
          active={mode === 'classic' && activePage === 'home'}
          replayToken={introReplayToken}
          onComplete={() => setIntroComplete(true)}
        />
      ) : (
        <BootIntro />
      )}
    </div>
  );
}

export default App;
