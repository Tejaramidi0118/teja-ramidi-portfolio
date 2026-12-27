import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  List,
  Sparkles,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects';
import {
  timelineFinale,
  timelineMilestones,
  type TimelineProjectRef,
} from '../../data/timeline';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { PageId, ProjectItem } from '../../types/portfolio';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { MagneticButton } from '../common/MagneticButton';
import { CaseStudyModal } from '../projects/CaseStudyModal';
import { MilestoneDetails } from './MilestoneDetails';

const TimelineScene = lazy(() => import('./TimelineScene'));

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('webgl2')));
  } catch {
    return false;
  }
}

interface JourneyTimelineProps {
  onNavigate: (page: PageId) => void;
}

export function JourneyTimeline({ onNavigate }: JourneyTimelineProps) {
  const reducedMotion = useReducedMotion();
  const [webgl] = useState(() => hasWebGL());
  const [standardView, setStandardView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFinale, setIsFinale] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const totalSteps = timelineMilestones.length; // 0..5 milestones, step 6 = finale

  const goToStep = useCallback(
    (idx: number) => {
      if (idx >= totalSteps) {
        setIsFinale(true);
        setActiveIndex(totalSteps - 1);
        stepRefs.current[totalSteps]?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
        return;
      }
      const clamped = Math.max(0, Math.min(totalSteps - 1, idx));
      setIsFinale(false);
      setActiveIndex(clamped);
      stepRefs.current[clamped]?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    },
    [reducedMotion, totalSteps],
  );

  // Scroll-driven step synchronization (uses native IntersectionObserver, no conflicting scroll library)
  useEffect(() => {
    if (standardView) return;
    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            if (idx === totalSteps) {
              setIsFinale(true);
              setActiveIndex(totalSteps - 1);
            } else {
              setIsFinale(false);
              setActiveIndex(idx);
            }
          }
        },
        { rootMargin: '-35% 0px -35% 0px', threshold: 0.1 },
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [standardView, totalSteps]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedProject) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        const current = isFinale ? totalSteps : activeIndex;
        if (current < totalSteps) goToStep(current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        const current = isFinale ? totalSteps : activeIndex;
        if (current > 0) goToStep(current - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, isFinale, goToStep, selectedProject, totalSteps]);

  const handleOpenProject = (ref: TimelineProjectRef) => {
    if (ref.projectId) {
      const found = projects.find((p) => p.id === ref.projectId);
      if (found) {
        setSelectedProject(found);
        return;
      }
    }
    if (ref.repoUrl) {
      window.open(ref.repoUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const use3D = webgl && !reducedMotion && !standardView;
  const currentMilestone = timelineMilestones[activeIndex] ?? timelineMilestones[0];

  return (
    <div className="relative">
      {/* Top Experimental Mode Controls */}
      <div className="pointer-events-none fixed top-16 right-0 left-0 z-30 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:top-20 sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <Compass className="h-4 w-4 text-[#D4AF64]" />
          <span className="font-mono-tech text-xs tracking-[0.2em] text-[#D4AF64] uppercase">
            Interactive Journey Timeline
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStandardView((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#25432D] bg-[#09140D]/85 px-3.5 py-1.5 font-mono-tech text-[11px] text-[#D8FFC9] transition-colors hover:border-[#A3FF85]/60 cursor-pointer"
        >
          <List className="h-3.5 w-3.5 text-[#A3FF85]" />
          <span>{standardView ? '3D Timeline View' : 'Skip / Standard View'}</span>
        </button>
      </div>

      {use3D ? (
        <div className="relative">
          {/* Sticky 3D Viewport & Floating Glass HUD */}
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            <ErrorBoundary
              fallback={
                <div className="flex h-full items-center justify-center text-sm text-[#A5B8AC]">
                  3D timeline unavailable; switch to Standard View above.
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono-tech text-xs tracking-widest text-[#A3FF85] uppercase">
                    Weaving emerald timeline...
                  </div>
                }
              >
                <TimelineScene
                  activeIndex={activeIndex}
                  isFinale={isFinale}
                  onSelectMilestone={(idx) => goToStep(idx)}
                />
              </Suspense>
            </ErrorBoundary>

            {/* Floating Glass Overlay */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-4 pt-28 pb-28 sm:px-8 lg:px-12">
              <div className="mx-auto flex w-full max-w-6xl flex-1 items-center">
                {!isFinale ? (
                  <MilestoneDetails
                    milestone={currentMilestone}
                    onOpenProject={handleOpenProject}
                  />
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-surface-elevated pointer-events-auto mx-auto max-w-xl rounded-3xl border border-[#A3FF85]/45 p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
                  >
                    <Sparkles className="mx-auto h-6 w-6 text-[#A3FF85]" />
                    <h2 className="mt-4 font-display text-4xl font-bold text-[#F2FFF3] sm:text-5xl">
                      {timelineFinale.heading}
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-[#A5B8AC]">
                      {timelineFinale.supportingText}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                      <MagneticButton onClick={() => onNavigate('projects')} variant="primary">
                        Explore Projects
                      </MagneticButton>
                      <MagneticButton onClick={() => onNavigate('contact')} variant="secondary">
                        Connect With Me
                      </MagneticButton>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Timeline Controls & Progress Bar */}
              <div className="pointer-events-auto mx-auto flex w-full max-w-2xl items-center justify-between gap-3 rounded-full border border-[#25432D] bg-[#050B08]/85 px-4 py-2 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => goToStep((isFinale ? totalSteps : activeIndex) - 1)}
                  disabled={!isFinale && activeIndex === 0}
                  aria-label="Previous milestone"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#25432D] text-[#F2FFF3] transition-colors hover:border-[#A3FF85]/60 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-center gap-2" role="tablist" aria-label="Timeline milestones">
                  {timelineMilestones.map((m, idx) => {
                    const active = !isFinale && idx === activeIndex;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Milestone ${m.step}`}
                        onClick={() => goToStep(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          active
                            ? 'w-7 bg-[#A3FF85]'
                            : idx < activeIndex || isFinale
                              ? 'w-2 bg-[#D4AF64]/75'
                              : 'w-2 bg-[#25432D] hover:bg-[#36D67A]/60'
                        }`}
                      />
                    );
                  })}
                  <button
                    type="button"
                    aria-label="Final convergence"
                    onClick={() => goToStep(totalSteps)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isFinale ? 'w-7 bg-[#A3FF85]' : 'w-2 bg-[#25432D] hover:bg-[#A3FF85]/60'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => goToStep((isFinale ? totalSteps : activeIndex) + 1)}
                  disabled={isFinale}
                  aria-label="Next milestone"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#25432D] text-[#F2FFF3] transition-colors hover:border-[#A3FF85]/60 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {activeIndex === 0 && !isFinale && (
              <div className="pointer-events-none absolute bottom-20 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 font-mono-tech text-[10px] tracking-widest text-[#6E8577] uppercase sm:flex">
                <span>Scroll to travel</span>
                <ArrowDown className="h-3 w-3 animate-bounce" />
              </div>
            )}
          </div>

          {/* Native Scroll Track Driving Timeline Progress */}
          <div className="pointer-events-none relative -mt-[50vh]">
            {timelineMilestones.map((m, idx) => (
              <div
                key={m.id}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                className="h-[72vh]"
                aria-hidden="true"
              />
            ))}
            <div
              ref={(el) => {
                stepRefs.current[totalSteps] = el;
              }}
              className="h-[72vh]"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        /* Accessible Standard / Reduced-Motion / Non-WebGL Fallback */
        <div className="mx-auto max-w-4xl space-y-5 px-4 pt-32 pb-10 sm:px-6 lg:px-8">
          {timelineMilestones.map((m) => (
            <article
              key={m.id}
              className="glass-surface-elevated rounded-2xl border border-[#25432D] p-6"
            >
              <span className="font-mono-tech text-xs tracking-wider text-[#D4AF64] uppercase">
                {m.label}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#F2FFF3]">{m.heading}</h2>
              <p className="mt-1 text-sm font-medium text-[#A3FF85]">{m.subtitle}</p>
              <p className="mt-2 text-sm text-[#A5B8AC]">{m.description}</p>
              {m.projects && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {m.projects.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handleOpenProject(p)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#A3FF85]/45 bg-[#102519] px-3 py-1 text-xs text-[#D8FFC9] cursor-pointer"
                    >
                      <span>{p.label}</span>
                      <ArrowUpRight className="h-3 w-3 text-[#A3FF85]" />
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <CaseStudyModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
