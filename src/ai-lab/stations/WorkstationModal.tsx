import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { educationList } from '../../data/education';
import { personalInfo } from '../../data/personal';
import { skillCategories } from '../../data/skills';
import { socialLinks } from '../../data/social';
import { MOTION_EASE } from '../../utils/motion';
import { getStationById, type StationId } from '../data/campusStations';
import { getLabProjectById } from '../data/labProjects';
import { ExperimentRunner } from '../experiments/ExperimentRunner';
import { useLabStore } from '../stores/useLabStore';

interface WorkstationModalProps {
  stationId: StationId | null;
  onClose: () => void;
  onOpenProjectInClassic: (projectId: string) => void;
}

export function WorkstationModal({
  stationId,
  onClose,
  onOpenProjectInClassic,
}: WorkstationModalProps) {
  const activeProjectId = useLabStore((s) => s.activeProjectId);
  const setActiveProjectId = useLabStore((s) => s.setActiveProjectId);
  const activeTab = useLabStore((s) => s.activeTab);
  const setActiveTab = useLabStore((s) => s.setActiveTab);
  const [copied, setCopied] = useState(false);

  const station = stationId ? getStationById(stationId) : undefined;
  const projectList = (station?.projectIds ?? [])
    .map((id) => getLabProjectById(id))
    .filter((p) => p !== undefined);

  const currentProject =
    projectList.find((p) => p.id === activeProjectId) ?? projectList[0] ?? null;

  useEffect(() => {
    if (!stationId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stationId, onClose]);

  const handleCopyEmail = async () => {
    if (!personalInfo.email) return;
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <AnimatePresence>
      {station && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={station.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B08]/82 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: MOTION_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface-elevated relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#25432D] p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close workstation"
              className="sticky top-0 float-right z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#25432D] bg-[#09140D] text-[#A5B8AC] hover:border-[#A3FF85]/60 hover:text-[#F2FFF3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="font-mono-tech text-xs tracking-[0.2em] text-[#D4AF64] uppercase">
              {station.tagline}
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#F2FFF3] sm:text-3xl">
              {station.name}
            </h2>

            {/* CENTRAL COMMAND: About, Education, Skills & Resume */}
            {station.kind === 'plaza' && (
              <div className="mt-6 space-y-6 text-sm text-[#A5B8AC]">
                <div className="space-y-3">
                  {personalInfo.aboutParagraphs.map((p, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-display text-base font-semibold text-[#F2FFF3]">
                    <GraduationCap className="h-4 w-4 text-[#A3FF85]" />
                    <span>Education</span>
                  </h3>
                  <div className="space-y-2.5">
                    {educationList.map((edu) => (
                      <div
                        key={edu.id}
                        className="rounded-xl border border-[#25432D] bg-[#050B08]/75 p-3.5"
                      >
                        <p className="font-display font-semibold text-[#F2FFF3]">
                          {edu.institution}
                        </p>
                        <p className="mt-0.5 text-xs text-[#A3FF85]">{edu.credential}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-display text-base font-semibold text-[#F2FFF3]">
                    Technical Capabilities
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {skillCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className="rounded-xl border border-[#25432D] bg-[#050B08]/75 p-3"
                      >
                        <p className="font-mono-tech text-xs text-[#D4AF64] uppercase">
                          {cat.title}
                        </p>
                        <p className="mt-1 text-xs text-[#D8FFC9]">
                          {cat.skills.map((s) => s.name).join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {personalInfo.resumeUrl && (
                  <a
                    href={personalInfo.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#A3FF85] px-4 py-2 text-xs font-semibold text-[#050B08]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>View Resume</span>
                  </a>
                )}
              </div>
            )}

            {/* COMMUNICATION CENTER: Contact & Socials */}
            {station.kind === 'comms' && (
              <div className="mt-6 space-y-5">
                <p className="text-sm text-[#A5B8AC]">
                  Connect with {personalInfo.name} directly across GitHub, LinkedIn, LeetCode, or
                  Gmail.
                </p>

                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((link) => {
                    const Icon =
                      link.id === 'github'
                        ? Github
                        : link.id === 'linkedin'
                          ? Linkedin
                          : link.id === 'leetcode'
                            ? Code2
                            : Mail;
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[#25432D] bg-[#09140D] px-4 py-2 text-xs font-medium text-[#F2FFF3] hover:border-[#A3FF85]/60"
                      >
                        <Icon className="h-4 w-4 text-[#A3FF85]" />
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#6E8577]" />
                      </a>
                    );
                  })}

                  {personalInfo.email && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF64]/45 bg-[#102519] px-4 py-2 text-xs font-medium text-[#D4AF64] cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-[#A3FF85]" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Email copied!' : `Copy ${personalInfo.email}`}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* PROJECT LABS */}
            {station.kind === 'lab' && currentProject && (
              <div className="mt-5 space-y-5">
                {/* Multi-project selector if lab houses 2 projects */}
                {projectList.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {projectList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveProjectId(p.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                          currentProject.id === p.id
                            ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                            : 'border-[#25432D] text-[#A5B8AC]'
                        }`}
                      >
                        {p.shortTitle}
                      </button>
                    ))}
                  </div>
                )}

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-[#25432D] pb-3">
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'architecture', label: 'Architecture' },
                      ...(station.experimentIds.length > 0
                        ? [{ id: 'experiment' as const, label: 'Experiment' }]
                        : []),
                      ...(currentProject.githubUrl
                        ? [{ id: 'source' as const, label: 'Source Code' }]
                        : []),
                    ] as Array<{
                      id: 'overview' | 'architecture' | 'experiment' | 'source';
                      label: string;
                    }>
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-[#102519] text-[#A3FF85]'
                          : 'text-[#A5B8AC] hover:text-[#F2FFF3]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'overview' && (
                  <div className="space-y-4 text-sm text-[#A5B8AC]">
                    <div className="overflow-hidden rounded-xl border border-[#25432D]">
                      <img
                        src={currentProject.image}
                        alt={currentProject.imageAlt}
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#F2FFF3]">
                      {currentProject.title}
                    </h3>
                    <p>{currentProject.description}</p>
                    <div>
                      <p className="font-mono-tech text-xs text-[#D4AF64] uppercase">
                        Problem &amp; Solution
                      </p>
                      <p className="mt-1">{currentProject.caseStudy.problemStatement}</p>
                      <p className="mt-1.5 text-[#D8FFC9]">{currentProject.caseStudy.solution}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {currentProject.technologies.slice(0, 8).map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-tech rounded-md border border-[#25432D] bg-[#050B08] px-2 py-0.5 text-[11px] text-[#D8FFC9]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'architecture' && (
                  <div className="space-y-4 text-sm text-[#A5B8AC]">
                    <p className="rounded-xl border border-[#25432D] bg-[#050B08]/80 p-4 font-mono-tech text-xs text-[#D8FFC9]">
                      {currentProject.caseStudy.architecture}
                    </p>
                    <div>
                      <p className="font-mono-tech text-xs text-[#D4AF64] uppercase">
                        My Contribution
                      </p>
                      <p className="mt-1">{currentProject.caseStudy.contribution}</p>
                    </div>
                    {currentProject.caseStudy.results && (
                      <div>
                        <p className="font-mono-tech text-xs text-[#A3FF85] uppercase">
                          Verified Evaluation Results
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[#D8FFC9]">
                          {currentProject.caseStudy.results.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'experiment' && (
                  <ExperimentRunner
                    experimentId={
                      currentProject.id === 'fake-news-detection'
                        ? 'fakenews'
                        : currentProject.id === 'monday-bi-agent'
                          ? 'mondaybi'
                          : (station.experimentIds[0] ?? 'echomind')
                    }
                  />
                )}

                {activeTab === 'source' && currentProject.githubUrl && (
                  <div className="space-y-4 text-sm text-[#A5B8AC]">
                    <p>
                      Inspect the full source code, documentation, and commit history for{' '}
                      <strong className="text-[#F2FFF3]">{currentProject.shortTitle}</strong> on
                      GitHub.
                    </p>
                    <a
                      href={currentProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#A3FF85]/60 bg-[#102519] px-4 py-2 text-xs font-semibold text-[#A3FF85]"
                    >
                      <Github className="h-4 w-4" />
                      <span>Open GitHub Repository</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#25432D] pt-4">
                  <div className="flex flex-wrap gap-2">
                    {currentProject.liveUrl && (
                      <a
                        href={currentProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#A3FF85] px-4 py-2 text-xs font-semibold text-[#050B08]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Demo</span>
                      </a>
                    )}
                    {currentProject.githubUrl && (
                      <a
                        href={currentProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#25432D] bg-[#09140D] px-4 py-2 text-xs text-[#D8FFC9]"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProjectInClassic(currentProject.id)}
                    className="font-mono-tech text-xs text-[#A5B8AC] underline hover:text-[#A3FF85] cursor-pointer"
                  >
                    Open in Classic Portfolio
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
