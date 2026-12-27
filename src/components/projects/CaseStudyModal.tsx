import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, X } from 'lucide-react';
import { useEffect } from 'react';
import type { ProjectItem } from '../../types/portfolio';
import { MOTION_EASE } from '../../utils/motion';

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function CaseStudyModal({ project, onClose }: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B08]/88 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface-elevated relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#25432D] p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="sticky top-0 float-right z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#25432D] bg-[#09140D] text-[#A5B8AC] transition-colors hover:border-[#A3FF85]/60 hover:text-[#F2FFF3]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="font-mono-tech rounded-full border border-[#36D67A]/40 bg-[#102519] px-3 py-1 text-xs text-[#A3FF85]">
                {project.status}
              </span>
              {project.isCollaborative && (
                <span className="font-mono-tech rounded-full border border-[#D4AF64]/45 bg-[#D4AF64]/10 px-3 py-1 text-xs text-[#D4AF64]">
                  Collaborative Project
                </span>
              )}
              {project.categories.map((cat) => (
                <span
                  key={cat}
                  className="font-mono-tech rounded-full border border-[#25432D] bg-[#09140D] px-2.5 py-0.5 text-[11px] text-[#A5B8AC]"
                >
                  {cat}
                </span>
              ))}
            </div>

            <h3
              id="case-study-title"
              className="font-display text-2xl font-bold text-[#F2FFF3] sm:text-3xl"
            >
              {project.title}
            </h3>
            <p className="mt-2 text-sm text-[#D4AF64]">{project.subtitle}</p>

            {/* 16:9 Project Cover Image */}
            <div className="relative my-6 overflow-hidden rounded-xl border border-[#25432D]">
              <img
                src={project.image}
                alt={project.imageAlt}
                className="aspect-video w-full object-cover"
              />
              {project.isConceptualArtwork && (
                <span className="font-mono-tech absolute right-3 bottom-3 rounded-md border border-[#25432D] bg-[#050B08]/85 px-2 py-0.5 text-[10px] text-[#A5B8AC]">
                  Conceptual Artwork
                </span>
              )}
            </div>

            {project.disclaimer && (
              <div className="mb-6 rounded-xl border border-[#D4AF64]/35 bg-[#09140D] p-3.5 text-xs text-[#A5B8AC]">
                {project.disclaimer}
              </div>
            )}

            <div className="space-y-5 text-sm leading-relaxed text-[#A5B8AC]">
              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  Problem Statement
                </h4>
                <p className="mt-1.5">{project.caseStudy.problemStatement}</p>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  Solution
                </h4>
                <p className="mt-1.5">{project.caseStudy.solution}</p>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  Key Features
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {project.caseStudy.keyFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-[#D8FFC9]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A3FF85]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  Technical Architecture
                </h4>
                <p className="mt-1.5 rounded-xl border border-[#25432D] bg-[#050B08]/80 p-3.5 font-mono-tech text-xs text-[#D8FFC9]">
                  {project.caseStudy.architecture}
                </p>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  My Contribution
                </h4>
                <p className="mt-1.5">{project.caseStudy.contribution}</p>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  Challenges
                </h4>
                <p className="mt-1.5">{project.caseStudy.challenges}</p>
              </div>

              {project.caseStudy.results && project.caseStudy.results.length > 0 && (
                <div>
                  <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                    Evaluation Results
                  </h4>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[#D8FFC9]">
                    {project.caseStudy.results.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="font-display text-sm font-semibold tracking-wider text-[#F2FFF3] uppercase">
                  Technologies
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech rounded-lg border border-[#25432D] bg-[#09140D] px-2.5 py-1 text-xs text-[#D8FFC9]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {(project.githubUrl || project.liveUrl) && (
              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#25432D] pt-5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#A3FF85]/60 bg-[#102519] px-4 py-2 text-xs font-medium text-[#A3FF85] transition-colors hover:bg-[#A3FF85]/15"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#D4AF64]/60 bg-[#09140D] px-4 py-2 text-xs font-medium text-[#D4AF64] transition-colors hover:bg-[#D4AF64]/15"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
