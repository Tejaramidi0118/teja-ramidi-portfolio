import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ENABLE_UNIVERSE_PORTALS } from '../shared/featureFlags';

interface PortalEffectProps {
  accentColor?: string;
}

/**
 * Subtle emerald portal iris reveal when entering the Projects Multiverse.
 * Never blocks pointer events and respects reduced-motion + feature flags.
 */
export function PortalEffect({ accentColor = '#36D67A' }: PortalEffectProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(
    () => ENABLE_UNIVERSE_PORTALS && !reducedMotion,
  );

  useEffect(() => {
    if (!ENABLE_UNIVERSE_PORTALS || reducedMotion) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.85, scale: 0.92 }}
          animate={{ opacity: 0, scale: 1.08 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center overflow-hidden"
        >
          <div
            className="h-[68vmin] w-[68vmin] rounded-full border"
            style={{
              borderColor: `${accentColor}55`,
              background: `radial-gradient(circle, ${accentColor}1f 0%, rgba(5,11,8,0) 70%)`,
              boxShadow: `0 0 80px ${accentColor}28`,
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
