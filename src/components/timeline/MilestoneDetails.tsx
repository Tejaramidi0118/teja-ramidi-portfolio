import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { TimelineMilestone, TimelineProjectRef } from '../../data/timeline';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MOTION_EASE } from '../../utils/motion';

interface MilestoneDetailsProps {
  milestone: TimelineMilestone;
  onOpenProject: (ref: TimelineProjectRef) => void;
}

export function MilestoneDetails({ milestone, onOpenProject }: MilestoneDetailsProps) {
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={milestone.id}
        initial={reducedMotion ? false : { opacity: 0, y: 18, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={reducedMotion ? undefined : { opacity: 0, y: -12, filter: 'blur(6px)' }}
        transition={{ duration: 0.42, ease: MOTION_EASE }}
        className={`glass-surface-elevated pointer-events-auto w-full max-w-md rounded-2xl border border-[#25432D] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] ${
          milestone.align === 'right' ? 'lg:ml-auto' : 'lg:mr-auto'
        }`}
      >
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-[#D4AF64]" />
          <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#D4AF64] uppercase">
            {milestone.label}
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold tracking-tight text-[#F2FFF3] sm:text-3xl">
          {milestone.heading}
        </h2>

        <p className="mt-1.5 text-sm font-medium text-[#A3FF85]">{milestone.subtitle}</p>

        <p className="mt-3 text-sm leading-relaxed text-[#A5B8AC]">{milestone.description}</p>

        {milestone.specializations && milestone.specializations.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {milestone.specializations.map((spec) => (
              <span
                key={spec}
                className="font-mono-tech rounded-md border border-[#25432D] bg-[#050B08]/80 px-2.5 py-1 text-[11px] text-[#D8FFC9]"
              >
                {spec}
              </span>
            ))}
          </div>
        )}

        {milestone.projects && milestone.projects.length > 0 && (
          <div className="mt-5 border-t border-[#25432D]/70 pt-4">
            <p className="font-mono-tech mb-2 text-[10px] tracking-wider text-[#6E8577] uppercase">
              Related Projects
            </p>
            <div className="flex flex-wrap gap-2">
              {milestone.projects.map((proj) => (
                <button
                  key={proj.label}
                  type="button"
                  onClick={() => onOpenProject(proj)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A3FF85]/45 bg-[#102519]/90 px-3 py-1.5 text-xs font-medium text-[#D8FFC9] transition-colors hover:border-[#A3FF85] hover:bg-[#A3FF85]/15 cursor-pointer"
                >
                  <span>{proj.label}</span>
                  <ArrowUpRight className="h-3 w-3 text-[#A3FF85]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
