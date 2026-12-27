import { motion } from 'framer-motion';
import { ArrowRight, Compass, Layers, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ShuffleText } from '../components/animations/ShuffleText';
import { TRMonogram } from '../components/common/TRMonogram';
import { personalInfo } from '../data/personal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { PREFERRED_EXPERIENCE_KEY } from '../shared/config/features';
import { MOTION_EASE } from '../utils/motion';

interface ExperienceSelectorProps {
  onSelectClassic: () => void;
  onSelectLab: () => void;
}

export function ExperienceSelector({ onSelectClassic, onSelectLab }: ExperienceSelectorProps) {
  const reducedMotion = useReducedMotion();
  const [rememberChoice, setRememberChoice] = useState(() => {
    try {
      return Boolean(localStorage.getItem(PREFERRED_EXPERIENCE_KEY));
    } catch {
      return false;
    }
  });

  const handleChoose = (mode: 'classic' | 'lab') => {
    try {
      if (rememberChoice) {
        localStorage.setItem(PREFERRED_EXPERIENCE_KEY, mode);
      } else {
        localStorage.removeItem(PREFERRED_EXPERIENCE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    if (mode === 'classic') onSelectClassic();
    else onSelectLab();
  };

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-14 sm:px-6 lg:px-8">
      {/* Subtle Emerald Radial Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[540px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(54,214,122,0.11)_0%,rgba(8,116,67,0.04)_50%,transparent_72%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: MOTION_EASE }}
          className="text-center"
        >
          <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-[#25432D] bg-[#09140D]/85 px-4 py-1.5 backdrop-blur-md">
            <TRMonogram size={24} animated />
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D4AF64] uppercase">
              {personalInfo.headline}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F2FFF3] sm:text-6xl">
            <ShuffleText text={personalInfo.name.toUpperCase()} />
          </h1>

          <p className="mt-3 text-base text-[#A5B8AC] sm:text-lg">
            Choose how you want to explore my work.
          </p>
        </motion.div>

        {/* Two Experience Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1 — Classic Portfolio */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: MOTION_EASE }}
            whileHover={reducedMotion ? undefined : { y: -5 }}
            onClick={() => handleChoose('classic')}
            className="glass-surface-elevated group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-[#25432D] p-6 transition-all duration-300 hover:border-[#A3FF85]/60 hover:shadow-[0_28px_70px_-20px_rgba(54,214,122,0.26)] sm:p-7"
          >
            <div>
              {/* Lightweight Preview */}
              <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-2xl border border-[#25432D] bg-[#050B08]">
                <img
                  src="/images/projects/trustcheck-ai.webp"
                  alt="Preview of Teja Ramidi Classic Portfolio"
                  className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050B08] via-[#050B08]/35 to-transparent" />
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[#25432D] bg-[#050B08]/85 px-3 py-1 font-mono-tech text-[10px] text-[#D8FFC9]">
                  <Layers className="h-3 w-3 text-[#A3FF85]" />
                  <span>EDITORIAL · 5 PAGES</span>
                </div>
              </div>

              <h2 className="font-display text-2xl font-bold text-[#F2FFF3] group-hover:text-[#A3FF85]">
                Classic Portfolio
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A5B8AC]">
                Explore my projects, skills, education and professional journey through a focused
                portfolio experience.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#25432D]/70 pt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleChoose('classic');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#A3FF85]/55 bg-[#102519] px-5 py-2.5 text-xs font-semibold text-[#D8FFC9] transition-colors group-hover:bg-[#A3FF85] group-hover:text-[#050B08] cursor-pointer"
              >
                <span>View Portfolio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-tech text-[11px] text-[#6E8577]">/classic</span>
            </div>
          </motion.article>

          {/* Card 2 — Interactive AI Lab */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: MOTION_EASE }}
            whileHover={reducedMotion ? undefined : { y: -5 }}
            onClick={() => handleChoose('lab')}
            className="glass-surface-elevated group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-[#25432D] p-6 transition-all duration-300 hover:border-[#D4AF64]/70 hover:shadow-[0_28px_70px_-20px_rgba(212,175,100,0.24)] sm:p-7"
          >
            <div>
              {/* Lightweight Preview */}
              <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-2xl border border-[#25432D] bg-[#050B08]">
                <img
                  src="/images/projects/lifeos.webp"
                  alt="Preview of Teja Ramidi Interactive 3D AI Lab"
                  className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050B08] via-[#050B08]/35 to-transparent" />
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF64]/45 bg-[#050B08]/85 px-3 py-1 font-mono-tech text-[10px] text-[#D4AF64]">
                  <Sparkles className="h-3 w-3" />
                  <span>3D CAMPUS · NEXUS ROBOT</span>
                </div>
              </div>

              <h2 className="font-display text-2xl font-bold text-[#F2FFF3] group-hover:text-[#D4AF64]">
                Interactive AI Lab
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A5B8AC]">
                Control a robot, explore my research campus and experience the intelligent systems I
                build.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#25432D]/70 pt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleChoose('lab');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#A3FF85] px-5 py-2.5 text-xs font-semibold text-[#050B08] transition-colors group-hover:bg-[#D8FFC9] cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Enter AI Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-tech text-[11px] text-[#6E8577]">/lab</span>
            </div>
          </motion.article>
        </div>

        {/* Remember Choice Toggle */}
        <div className="mt-8 flex items-center justify-center gap-2.5 text-xs text-[#A5B8AC]">
          <label className="inline-flex cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={rememberChoice}
              onChange={(e) => {
                const checked = e.target.checked;
                setRememberChoice(checked);
                if (!checked) {
                  try {
                    localStorage.removeItem(PREFERRED_EXPERIENCE_KEY);
                  } catch {
                    // Ignore storage errors
                  }
                }
              }}
              className="h-4 w-4 rounded border-[#25432D] bg-[#09140D] accent-[#A3FF85]"
            />
            <span>Remember my choice for next visit</span>
          </label>
        </div>
      </div>
    </section>
  );
}
