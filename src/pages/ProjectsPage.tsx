import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Github,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { emitCompanionReaction } from '../companion/hooks/usePageReactions';
import { PortalEffect } from '../cinematic/multiverse/PortalEffect';
import { getUniversePreset } from '../cinematic/multiverse/presets/universePresets';
import { ENABLE_PROJECT_MULTIVERSE } from '../cinematic/shared/featureFlags';
import { ShuffleText } from '../components/animations/ShuffleText';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { CaseStudyModal } from '../components/projects/CaseStudyModal';

const MultiverseCanvas = lazy(() => import('../cinematic/multiverse/MultiverseCanvas'));
import { projects } from '../data/projects';
import { githubUsername } from '../data/social';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';

const CATEGORIES: Array<'All Projects' | ProjectCategory> = [
  'All Projects',
  'Generative AI',
  'Computer Vision',
  'Full-Stack AI',
  'Machine Learning',
  'Deep Learning',
  'Reinforcement Learning',
  'Software Engineering',
  'Data Engineering',
];

export function ProjectsPage() {
  const reducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<'All Projects' | ProjectCategory>('All Projects');
  const [activeIndex, setActiveIndex] = useState(() => {
    if (typeof window === 'undefined') return 0;
    const slug = new URLSearchParams(window.location.search).get('project');
    if (!slug) return 0;
    const idx = projects.findIndex((p) => p.id === slug);
    return idx >= 0 ? idx : 0;
  });
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(() => {
    if (typeof window === 'undefined') return null;
    const slug = new URLSearchParams(window.location.search).get('project');
    if (!slug) return null;
    return projects.find((p) => p.id === slug) ?? null;
  });

  const dragStartX = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All Projects') return projects;
    return projects.filter((p) => p.categories.includes(activeCategory));
  }, [activeCategory]);

  // Only show categories that have actual projects
  const availableCategories = useMemo(
    () =>
      CATEGORIES.filter(
        (cat) => cat === 'All Projects' || projects.some((p) => p.categories.includes(cat)),
      ),
    [],
  );

  const total = filteredProjects.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const activeProject = total > 0 ? filteredProjects[safeIndex] : null;
  const activePreset = useMemo(
    () => getUniversePreset(activeProject?.id),
    [activeProject?.id],
  );

  useEffect(() => {
    if (activeProject?.id) {
      emitCompanionReaction({ type: 'project', id: activeProject.id });
    }
  }, [activeProject?.id]);

  const scopedUniverseStyle = useMemo(
    () =>
      ENABLE_PROJECT_MULTIVERSE
        ? ({
            '--universe-primary': activePreset.primaryColor,
            '--universe-secondary': activePreset.secondaryColor,
            '--universe-accent': activePreset.accentColor,
          } as CSSProperties)
        : undefined,
    [activePreset],
  );

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  useEffect(() => {
    setActiveIndex(0);
  }, [activeCategory]);

  useEffect(() => {
    const onSelectProject = (e: Event) => {
      const detail = (e as CustomEvent<{ projectId?: string; openModal?: boolean }>).detail;
      if (!detail?.projectId) return;
      setActiveCategory('All Projects');
      const idx = projects.findIndex((p) => p.id === detail.projectId);
      if (idx >= 0) {
        setActiveIndex(idx);
        if (detail.openModal) {
          setSelectedProject(projects[idx]);
        }
      }
    };
    window.addEventListener('nexus:select-project', onSelectProject);
    return () => window.removeEventListener('nexus:select-project', onSelectProject);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject) return;
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext, selectedProject]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || dragStartY.current === null) return;
    const dx = e.clientX - dragStartX.current;
    const dy = e.clientY - dragStartY.current;
    dragStartX.current = null;
    dragStartY.current = null;

    // 50px horizontal swipe threshold while preserving vertical scroll
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const getSlotClass = (idx: number) => {
    if (total === 1) return 'is-now';
    const diff = (idx - safeIndex + total) % total;
    if (diff === 0) return 'is-now';
    if (diff === 1) return 'is-next';
    if (diff === total - 1) return 'is-prev';
    if (diff === 2 && total >= 5) return 'is-next-2';
    if (diff === total - 2 && total >= 5) return 'is-prev-2';
    return 'is-hidden';
  };

  return (
    <section
      style={scopedUniverseStyle}
      data-active-universe={ENABLE_PROJECT_MULTIVERSE ? activePreset.id : undefined}
      className="relative mx-auto min-h-screen max-w-6xl px-4 pt-20 pb-36 sm:px-6 sm:pt-24 lg:px-8"
    >
      {ENABLE_PROJECT_MULTIVERSE && (
        <>
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <MultiverseCanvas
                activeProjectId={activeProject?.id}
                dimmed={selectedProject !== null}
              />
            </Suspense>
          </ErrorBoundary>
          <PortalEffect accentColor={activePreset.primaryColor} />
        </>
      )}

      {/* Header & Category Tabs */}
      <div className="relative z-10 mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#D4AF64]" />
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D4AF64] uppercase">
              Selected Engineering Work
            </span>
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F2FFF3] sm:text-5xl">
            <ShuffleText text="Projects" />
            <span className="text-[#A3FF85]">.</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {ENABLE_PROJECT_MULTIVERSE && total > 0 && (
            <div
              className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#25432D] bg-[#09140D]/80 px-3.5 py-2 text-[11px] tracking-[0.16em] text-[#A5B8AC] uppercase backdrop-blur-md"
              title={activePreset.subtitle}
            >
              <span
                className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
                style={{ backgroundColor: activePreset.primaryColor }}
              />
              <span>
                Universe {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
              <span className="hidden text-[#F2FFF3] sm:inline">· {activePreset.name}</span>
            </div>
          )}

          <a
            href={`https://github.com/${githubUsername}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#25432D] bg-[#09140D]/80 px-4 py-2 text-xs font-medium text-[#D8FFC9] transition-colors hover:border-[#A3FF85]/60"
          >
            <Github className="h-3.5 w-3.5 text-[#A3FF85]" />
            <span>View All on GitHub</span>
          </a>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        className="relative z-10 mb-6 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Project categories"
      >
        {availableCategories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85] shadow-[0_0_20px_-8px_rgba(163,255,133,0.45)]'
                  : 'border-[#25432D] bg-[#09140D]/70 text-[#A5B8AC] hover:border-[#36D67A]/50 hover:text-[#F2FFF3]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 5-Slot Interactive Cascade Carousel */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        className="relative z-10 mx-auto h-[480px] w-full select-none sm:h-[500px]"
        aria-roledescription="carousel"
        aria-label="Featured projects carousel"
      >
        {filteredProjects.map((project, idx) => {
          const slot = getSlotClass(idx);
          const isActive = slot === 'is-now';
          const isPrev = slot === 'is-prev';
          const isNext = slot === 'is-next';
          const isPrev2 = slot === 'is-prev-2';
          const isNext2 = slot === 'is-next-2';

          let xTransform = '-50%';
          let scale = 0.3;
          let opacity = 0;
          let zIndex = 1;
          let filter = 'grayscale(1) brightness(0.35)';

          if (isActive) {
            xTransform = '-50%';
            scale = 1;
            opacity = 1;
            zIndex = 5;
            filter = 'none';
          } else if (isNext) {
            xTransform = '18%';
            scale = 0.62;
            opacity = 0.68;
            zIndex = 4;
            filter = 'grayscale(0.75) brightness(0.55)';
          } else if (isPrev) {
            xTransform = '-118%';
            scale = 0.62;
            opacity = 0.68;
            zIndex = 4;
            filter = 'grayscale(0.75) brightness(0.55)';
          } else if (isNext2) {
            xTransform = '64%';
            scale = 0.42;
            opacity = 0.3;
            zIndex = 2;
          } else if (isPrev2) {
            xTransform = '-164%';
            scale = 0.42;
            opacity = 0.3;
            zIndex = 2;
          }

          return (
            <motion.article
              key={project.id}
              onClick={() => {
                if (isPrev || isPrev2) goPrev();
                else if (isNext || isNext2) goNext();
              }}
              animate={{
                opacity,
                scale,
                filter,
                x: xTransform,
                y: '-50%',
              }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.68,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                zIndex,
                pointerEvents: slot === 'is-hidden' ? 'none' : 'auto',
              }}
              className={`glass-surface-elevated w-[min(480px,88vw)] overflow-hidden rounded-2xl border transition-colors ${
                isActive
                  ? 'border-[#A3FF85]/50 shadow-[0_30px_80px_-20px_rgba(54,214,122,0.28)]'
                  : 'border-[#25432D] cursor-pointer'
              }`}
            >
              {/* 16:9 Cover */}
              <div className="relative aspect-video w-full overflow-hidden border-b border-[#25432D]">
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  draggable={false}
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    isActive ? 'hover:scale-105' : ''
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B08]/85 via-transparent to-transparent" />
                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between">
                  <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#25432D] bg-[#050B08]/85 px-2.5 py-0.5 text-[10px] text-[#D8FFC9]">
                    {(project.status === 'Live' || project.status === 'Live & Deployed') && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A3FF85] shadow-[0_0_8px_#A3FF85]" />
                    )}
                    {project.status}
                  </span>
                  {project.isCollaborative && (
                    <span className="font-mono-tech rounded-full border border-[#D4AF64]/45 bg-[#050B08]/85 px-2.5 py-0.5 text-[10px] text-[#D4AF64]">
                      Collaborative
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-6">
                <span className="font-mono-tech text-[11px] tracking-wider text-[#D4AF64] uppercase">
                  {project.subtitle}
                </span>
                <h2 className="mt-1.5 font-display text-xl font-semibold text-[#F2FFF3] sm:text-2xl">
                  {project.shortTitle}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A5B8AC]">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 7).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech rounded-md border border-[#25432D] bg-[#050B08]/80 px-2 py-0.5 text-[10px] text-[#A5B8AC]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#25432D]/70 pt-4">
                  <button
                    type="button"
                    disabled={!isActive}
                    onClick={() => isActive && setSelectedProject(project)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#A3FF85] px-4 py-1.5 text-xs font-semibold text-[#050B08] transition-colors hover:bg-[#D8FFC9] cursor-pointer disabled:opacity-50"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isActive ? 0 : -1}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF64]/45 bg-[#09140D] px-2.5 py-1.5 text-xs text-[#D4AF64] transition-colors hover:border-[#D4AF64]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Live</span>
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isActive ? 0 : -1}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#25432D] bg-[#050B08]/80 px-2.5 py-1.5 text-xs text-[#A5B8AC] transition-colors hover:border-[#A3FF85]/50 hover:text-[#F2FFF3]"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Carousel Controls & Indicator */}
      <div className="relative z-10 mt-6 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous project"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#25432D] bg-[#09140D]/80 text-[#F2FFF3] transition-colors hover:border-[#A3FF85]/60 hover:text-[#A3FF85] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <span className="font-mono-tech text-xs tracking-widest text-[#A5B8AC]">
          {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next project"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#25432D] bg-[#09140D]/80 text-[#F2FFF3] transition-colors hover:border-[#A3FF85]/60 hover:text-[#A3FF85] cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <CaseStudyModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
