import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface NexusPortalProps {
  active: boolean;
}

export function NexusPortal({ active }: NexusPortalProps) {
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.35 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#050B08]/75 backdrop-blur-sm"
        >
          <motion.div
            initial={reducedMotion ? false : { scale: 0.3, opacity: 0.3 }}
            animate={{ scale: [0.4, 1.15, 1.6], opacity: [0.4, 0.95, 0] }}
            transition={{ duration: reducedMotion ? 0.1 : 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="h-56 w-56 rounded-full border-2 border-[#A3FF85]/70 shadow-[0_0_90px_rgba(163,255,133,0.5)]"
            style={{
              background:
                'radial-gradient(circle, rgba(163,255,133,0.3) 0%, rgba(54,214,122,0.12) 45%, rgba(5,11,8,0) 72%)',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
