import { AnimatePresence, motion } from 'framer-motion';
import { Brain, Code2, Database, Sparkles, Wrench } from 'lucide-react';
import { useState } from 'react';
import { ShuffleText } from '../components/animations/ShuffleText';
import { skillCategories } from '../data/skills';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MOTION_EASE } from '../utils/motion';

const CATEGORY_ICONS: Record<string, typeof Code2> = {
  programming: Code2,
  'ai-ml': Brain,
  genai: Sparkles,
  data: Database,
  tools: Wrench,
};

export function SkillsPage() {
  const reducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const activeCategory = skillCategories[activeIdx] ?? skillCategories[0];

  return (
    <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 pt-24 pb-32 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#D4AF64]" />
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D4AF64] uppercase">
              Engineering Capabilities
            </span>
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F2FFF3] sm:text-5xl">
            <ShuffleText text="Technical Skills" />
            <span className="text-[#A3FF85]">.</span>
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#A5B8AC]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#A3FF85]" />
            Applied in Projects
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D4AF64]" />
            Actively Exploring
          </span>
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {skillCategories.map((cat, idx) => {
          const Icon = CATEGORY_ICONS[cat.id] ?? Code2;
          const selected = idx === activeIdx;
          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
              whileHover={reducedMotion ? undefined : { y: -3 }}
              className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                selected
                  ? 'glass-surface-elevated border-[#A3FF85]/70 shadow-[0_16px_40px_-14px_rgba(163,255,133,0.3)]'
                  : 'glass-surface border-[#25432D] opacity-75 hover:opacity-100'
              }`}
            >
              <Icon className={`h-6 w-6 ${selected ? 'text-[#A3FF85]' : 'text-[#A5B8AC]'}`} />
              <p className="mt-3 font-display text-sm font-semibold text-[#F2FFF3]">{cat.title}</p>
              <p className="font-mono-tech mt-0.5 text-[11px] text-[#6E8577]">
                {cat.skills.length} items
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Live Readout Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory.id}
          initial={reducedMotion ? false : { opacity: 0, y: 14, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -10, filter: 'blur(6px)' }}
          transition={{ duration: 0.28, ease: MOTION_EASE }}
          className="glass-surface-elevated mt-6 rounded-2xl border border-[#25432D] p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[#25432D]/80 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#A3FF85]">
                {activeCategory.title}
              </h2>
              <p className="mt-1 text-sm text-[#A5B8AC]">{activeCategory.subtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeCategory.skills.map((skill) => (
              <div
                key={skill.name}
                className="rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 transition-colors hover:border-[#A3FF85]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-medium text-[#F2FFF3]">
                    {skill.name}
                  </span>
                  <span
                    className={`font-mono-tech rounded-full px-2 py-0.5 text-[10px] uppercase ${
                      skill.status === 'Learning'
                        ? 'border border-[#D4AF64]/45 bg-[#D4AF64]/10 text-[#D4AF64]'
                        : 'border border-[#36D67A]/35 bg-[#102519] text-[#A3FF85]'
                    }`}
                  >
                    {skill.status}
                  </span>
                </div>
                {skill.context && (
                  <p className="mt-1.5 text-xs text-[#A5B8AC]">{skill.context}</p>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
