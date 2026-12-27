import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TRMonogram } from '../../components/common/TRMonogram';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ENABLE_CINEMATIC_INTRO } from '../shared/featureFlags';
import { ParticleConvergence } from './ParticleConvergence';

export const CLASSIC_INTRO_KEY = 'tr_classic_intro_seen_v1';

interface PortfolioAssemblyProps {
  active: boolean;
  replayToken: number;
  onComplete: () => void;
}

export function PortfolioAssembly({
  active,
  replayToken,
  onComplete,
}: PortfolioAssemblyProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);
  const visibleRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const dismiss = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    try {
      sessionStorage.setItem(CLASSIC_INTRO_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    visibleRef.current = false;
    setVisible(false);
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    if (!ENABLE_CINEMATIC_INTRO || reducedMotion || !active) {
      if (visibleRef.current) dismiss();
      return;
    }

    const alreadySeen = (() => {
      try {
        return sessionStorage.getItem(CLASSIC_INTRO_KEY) === '1';
      } catch {
        return false;
      }
    })();

    if (alreadySeen && replayToken === 0) {
      onCompleteRef.current();
      return;
    }

    visibleRef.current = true;
    setVisible(true);
    setElapsedMs(0);
    startRef.current = performance.now();

    const step = (now: number) => {
      const ms = now - startRef.current;
      setElapsedMs(ms);
      if (ms >= 2900) {
        dismiss();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);

    return () => cancelAnimationFrame(rafRef.current);
  }, [active, replayToken, reducedMotion, dismiss]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, dismiss]);

  const statusLabel =
    elapsedMs < 800
      ? 'Initializing environment'
      : elapsedMs < 1450
        ? 'Loading identity'
        : 'Assembling interface';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Portfolio self-building introduction"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 overflow-hidden bg-[#050B08]"
        >
          <ParticleConvergence elapsedMs={elapsedMs} />

          {/* Stage 4: Temporary Wireframe Interface Construction Outlines */}
          {elapsedMs >= 1150 && elapsedMs <= 2450 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.65, 0] }}
              transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 mx-auto max-w-6xl px-6 pt-28 pb-24"
            >
              <div className="grid h-full grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="rounded-3xl border border-dashed border-[#A3FF85]/35 lg:col-span-7" />
                <div className="rounded-full border border-dashed border-[#D4AF64]/30 lg:col-span-5" />
              </div>
            </motion.div>
          )}

          {/* Stage 2-3: Central TR Monogram Convergence & Pulse */}
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0.55, opacity: 0, filter: 'blur(14px)' }}
              animate={{
                scale: elapsedMs > 1800 ? 0.92 : 1,
                opacity: elapsedMs > 2350 ? 0 : 1,
                filter: 'blur(0px)',
              }}
              transition={{ duration: 0.65, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center gap-4"
            >
              {/* Emerald Energy Pulse Ring */}
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 1.5, 2.3], opacity: [0, 0.45, 0] }}
                transition={{ duration: 1.2, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute -inset-6 rounded-full border border-[#A3FF85]/50"
              />

              <TRMonogram size={82} animated />

              <span className="font-mono-tech text-[11px] tracking-[0.26em] text-[#A5B8AC] uppercase">
                {statusLabel}
              </span>
            </motion.div>
          </div>

          <button
            type="button"
            onClick={dismiss}
            className="font-mono-tech fixed right-6 bottom-6 z-20 rounded-full border border-[#25432D] bg-[#09140D]/90 px-4 py-2 text-xs text-[#D8FFC9] transition-colors hover:border-[#A3FF85] cursor-pointer"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
