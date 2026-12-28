import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface NexusSpeechBubbleProps {
  text: string | null;
  alignRight?: boolean;
}

export function NexusSpeechBubble({ text, alignRight = true }: NexusSpeechBubbleProps) {
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {text && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.95 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className={`pointer-events-none absolute bottom-full mb-2 w-max max-w-[210px] rounded-xl border border-[#A3FF85]/45 bg-[#050B08]/92 px-3 py-1.5 text-[11px] font-medium leading-snug text-[#D8FFC9] shadow-[0_12px_30px_rgba(0,0,0,0.65)] backdrop-blur-md ${
            alignRight ? 'right-0' : 'left-0'
          }`}
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
