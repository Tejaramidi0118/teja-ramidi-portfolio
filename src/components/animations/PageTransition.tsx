import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function PageTransition({ activeKey }: { activeKey: string }) {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) return null;

  return (
    <motion.div
      key={activeKey}
      initial={{ opacity: 0.95, clipPath: 'inset(0 0 0 0)' }}
      animate={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.82, ease: [0.16, 1, 0.3, 1] }}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden bg-[#050B08]"
    >
      {/* Subtle emerald energy texture */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(163,255,133,0.16)_0%,rgba(54,214,122,0.06)_45%,transparent_75%)]" />
      {/* Scanning light bar */}
      <motion.div
        initial={{ top: '100%' }}
        animate={{ top: '-10%' }}
        transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#A3FF85] to-transparent shadow-[0_0_24px_rgba(163,255,133,0.85)]"
      />
    </motion.div>
  );
}
