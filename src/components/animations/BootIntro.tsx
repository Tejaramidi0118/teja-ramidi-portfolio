import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TRMonogram } from '../common/TRMonogram';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const INTRO_SESSION_KEY = 'tr_portfolio_intro_seen';

export function BootIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible || reducedMotion) {
      if (visible) dismiss();
      return;
    }

    const timer = window.setTimeout(() => {
      dismiss();
    }, 1450);

    return () => window.clearTimeout(timer);
  }, [visible, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Portfolio introduction"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B08]"
        >
          {/* Radial emerald pulse */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.15, 2.2], opacity: [0, 0.45, 0] }}
            transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(163,255,133,0.35)_0%,rgba(54,214,122,0.08)_50%,transparent_75%)]"
          />

          {/* Converging geometric lines */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: [0, 0.7, 0.25] }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-px w-64 bg-gradient-to-r from-transparent via-[#D4AF64]/70 to-transparent"
          />
          <motion.div
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: [0, 0.65, 0.2] }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-64 w-px bg-gradient-to-b from-transparent via-[#A3FF85]/60 to-transparent"
          />

          {/* Center TR Monogram */}
          <motion.div
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center gap-3"
          >
            <TRMonogram size={76} animated />
            <motion.span
              initial={{ opacity: 0, letterSpacing: '0.38em' }}
              animate={{ opacity: 0.85, letterSpacing: '0.28em' }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="font-mono-tech text-[11px] uppercase text-[#A5B8AC]"
            >
              Teja Ramidi
            </motion.span>
          </motion.div>

          <button
            type="button"
            onClick={dismiss}
            className="font-mono-tech absolute bottom-8 right-8 rounded-full border border-[#25432D] bg-[#09140D]/80 px-3.5 py-1.5 text-xs text-[#A5B8AC] transition-colors hover:border-[#A3FF85]/60 hover:text-[#F2FFF3]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
