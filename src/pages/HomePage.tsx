import { AnimatePresence, motion } from 'framer-motion';
import { FileText, RotateCcw, Sparkles } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ENABLE_CINEMATIC_INTRO } from '../cinematic/shared/featureFlags';
import { ShuffleText } from '../components/animations/ShuffleText';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { MagneticButton } from '../components/common/MagneticButton';
import { EmeraldCoreFallback } from '../components/three/EmeraldCoreFallback';
import { personalInfo } from '../data/personal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { PageId } from '../types/portfolio';
import { MOTION_EASE } from '../utils/motion';

const EmeraldCoreCanvas = lazy(() => import('../components/three/EmeraldCoreCanvas'));

function hasWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

export function HomePage({
  onNavigate,
  onReplayIntro,
}: {
  onNavigate: (page: PageId) => void;
  onReplayIntro?: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [webglSupported, setWebglSupported] = useState(false);

  useEffect(() => {
    setWebglSupported(hasWebGLSupport());
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % personalInfo.roles.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [reducedMotion]);

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-20 pb-28 sm:pt-24 sm:pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(54,214,122,0.1)_0%,rgba(8,116,67,0.04)_50%,transparent_72%)] blur-2xl"
      />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column */}
        <div className="relative z-10 lg:col-span-7">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: MOTION_EASE }}
            className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#25432D] bg-[#09140D]/80 px-3.5 py-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF64]" />
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#A5B8AC] uppercase">
              Hello, I&apos;m
            </span>
          </motion.div>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 24, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.78, delay: 0.08, ease: MOTION_EASE }}
            className="font-display text-5xl font-bold tracking-tight text-[#F2FFF3] sm:text-6xl lg:text-7xl"
          >
            <ShuffleText text={personalInfo.name} delay={120} />
            <span className="text-[#A3FF85]">.</span>
          </motion.h1>

          <div className="mt-4 flex h-10 items-center overflow-hidden sm:h-12">
            <AnimatePresence mode="wait">
              <motion.p
                key={personalInfo.roles[roleIndex]}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: MOTION_EASE }}
                className="font-display text-xl font-medium text-[#A3FF85] sm:text-2xl"
              >
                {personalInfo.roles[roleIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: MOTION_EASE }}
            className="mt-4 max-w-xl text-base leading-relaxed text-[#A5B8AC] sm:text-lg"
          >
            {personalInfo.heroSupportingText}
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28, ease: MOTION_EASE }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton onClick={() => onNavigate('projects')} variant="primary">
              Explore Projects
            </MagneticButton>

            {personalInfo.resumeUrl && (
              <MagneticButton
                href={personalInfo.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <FileText className="h-4 w-4 text-[#A3FF85]" />
                <span>View Resume</span>
              </MagneticButton>
            )}
          </motion.div>

          {ENABLE_CINEMATIC_INTRO && onReplayIntro && !reducedMotion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45, ease: MOTION_EASE }}
              className="mt-5"
            >
              <button
                type="button"
                onClick={onReplayIntro}
                className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-[#A5B8AC]/80 uppercase transition-colors hover:text-[#A3FF85] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Replay intro</span>
              </button>
            </motion.div>
          )}
        </div>

        {/* Right Column: The Emerald Core */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: MOTION_EASE }}
          className="relative h-[320px] w-full sm:h-[400px] lg:col-span-5 lg:h-[470px]"
        >
          <div className="pointer-events-none absolute inset-4 rounded-full border border-[#25432D]/40" />
          {webglSupported && !reducedMotion ? (
            <ErrorBoundary fallback={<EmeraldCoreFallback />}>
              <Suspense fallback={<EmeraldCoreFallback />}>
                <EmeraldCoreCanvas />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <EmeraldCoreFallback />
          )}
        </motion.div>
      </div>
    </section>
  );
}
