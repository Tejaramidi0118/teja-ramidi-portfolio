import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { projects } from '../data/projects';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { PageId } from '../types/portfolio';
import { emitCompanionReaction } from './hooks/usePageReactions';

export interface FastTrackStop {
  id: string;
  step: string;
  title: string;
  badge: string;
  summary: string;
  page: PageId;
  projectId?: string;
}

export const FAST_TRACK_STOPS: FastTrackStop[] = [
  {
    id: 'education',
    step: '01 / 05',
    title: 'Education & AI Focus',
    badge: 'Amrita Vishwa Vidyapeetham',
    summary:
      'B.Tech CSE (Artificial Intelligence). Building practical systems across LLMs, RAG, Graph Neural Networks, and Reinforcement Learning.',
    page: 'about',
  },
  {
    id: 'echomind',
    step: '02 / 05',
    title: 'EchoMind',
    badge: 'Live & Deployed · NLP & RAG',
    summary:
      'Collaborative multilingual emotion-aware journaling combining XLM-RoBERTa, speech emotion signals, and 3-source Supabase pgvector RAG.',
    page: 'projects',
    projectId: 'echomind',
  },
  {
    id: 'physiograph',
    step: '03 / 05',
    title: 'PhysioGraph',
    badge: 'Final Year Project · GNN + TCN',
    summary:
      'Explainable spatio-temporal Graph Attention + Causal TCN on MIMIC-IV achieving 82.64% AUROC across 845,689 retrospective windows.',
    page: 'projects',
    projectId: 'physiograph',
  },
  {
    id: 'trustcheck',
    step: '04 / 05',
    title: 'TrustCheck AI',
    badge: 'Live · Multimodal Forensics',
    summary:
      'Full-stack claim verification and AI-media screening platform built with FastAPI, React, Groq, Gemini, Frontier/GPTTrace, and Supabase.',
    page: 'projects',
    projectId: 'trustcheck-ai',
  },
  {
    id: 'connect',
    step: '05 / 05',
    title: 'Connect & Repositories',
    badge: 'Warangal, India · Open to Opportunities',
    summary:
      'Reach out directly via Gmail, inspect source code on GitHub (@Tejaramidi0118), or connect on LinkedIn and LeetCode.',
    page: 'contact',
  },
];

const AUTO_STEP_MS = 6000;

interface RecruiterFastTrackProps {
  active: boolean;
  alignRight: boolean;
  openDownward: boolean;
  onNavigate: (page: PageId) => void;
  onClose: () => void;
}

export function RecruiterFastTrack({
  active,
  alignRight,
  openDownward,
  onNavigate,
  onClose,
}: RecruiterFastTrackProps) {
  const reducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const currentStop = FAST_TRACK_STOPS[stepIndex] ?? FAST_TRACK_STOPS[0];
  const linkedProject = currentStop.projectId
    ? projects.find((p) => p.id === currentStop.projectId) ?? null
    : null;

  const activateStop = useCallback(
    (idx: number) => {
      const stop = FAST_TRACK_STOPS[idx];
      if (!stop) return;
      onNavigate(stop.page);
      if (stop.projectId) {
        window.setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent('nexus:select-project', {
              detail: { projectId: stop.projectId, openModal: false },
            }),
          );
          emitCompanionReaction({ type: 'project', id: stop.projectId });
        }, 80);
      }
    },
    [onNavigate],
  );

  // Start at step 0 whenever tour opens
  useEffect(() => {
    if (!active) return;
    setStepIndex(0);
    setAutoPlay(!reducedMotion);
    activateStop(0);
  }, [active, reducedMotion, activateStop]);

  // Auto-advance every 6s (5 * 6s = 30s total) unless paused
  useEffect(() => {
    if (!active || !autoPlay) return;
    const timer = window.setTimeout(() => {
      if (stepIndex < FAST_TRACK_STOPS.length - 1) {
        const next = stepIndex + 1;
        setStepIndex(next);
        activateStop(next);
      } else {
        setAutoPlay(false);
      }
    }, AUTO_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [active, autoPlay, stepIndex, activateStop]);

  // Escape to exit tour
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(FAST_TRACK_STOPS.length - 1, idx));
    setStepIndex(clamped);
    activateStop(clamped);
  };

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          role="dialog"
          aria-label="30-second recruiter fast-track tour"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute z-50 w-72 rounded-2xl border border-[#A3FF85]/45 bg-[#050B08]/95 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:w-80 ${
            alignRight ? 'right-0' : 'left-0'
          } ${openDownward ? 'top-full mt-2' : 'bottom-full mb-2'}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#A3FF85]" />
              <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#A3FF85] uppercase">
                Recruiter Fast-Track · {currentStop.step}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit recruiter fast-track"
              className="rounded-lg p-1 text-[#A5B8AC] hover:bg-[#102519] hover:text-[#F2FFF3] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-2.5 flex gap-1">
            {FAST_TRACK_STOPS.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                aria-label={`Jump to ${stop.title}`}
                onClick={() => {
                  setAutoPlay(false);
                  goTo(idx);
                }}
                className={`h-1 flex-1 rounded-full transition-colors cursor-pointer ${
                  idx <= stepIndex ? 'bg-[#A3FF85]' : 'bg-[#25432D]'
                }`}
              />
            ))}
          </div>

          {/* Body */}
          <div className="mt-3">
            <span className="font-mono-tech text-[10px] tracking-wider text-[#D4AF64] uppercase">
              {currentStop.badge}
            </span>
            <h3 className="mt-1 font-display text-base font-bold text-[#F2FFF3]">
              {currentStop.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A5B8AC]">{currentStop.summary}</p>
          </div>

          {/* Contextual Project Actions */}
          {linkedProject && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  window.dispatchEvent(
                    new CustomEvent('nexus:select-project', {
                      detail: { projectId: linkedProject.id, openModal: true },
                    }),
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#A3FF85] px-3 py-1 text-[11px] font-semibold text-[#050B08] hover:bg-[#D8FFC9] cursor-pointer"
              >
                <BookOpen className="h-3 w-3" />
                <span>Open Case Study</span>
              </button>
              {linkedProject.liveUrl && (
                <a
                  href={linkedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#D4AF64]/50 px-2.5 py-1 text-[11px] text-[#D4AF64] hover:border-[#D4AF64]"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          )}

          {/* Controls */}
          <div className="mt-3.5 flex items-center justify-between border-t border-[#25432D]/80 pt-2.5">
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono-tech text-[10px] text-[#A5B8AC] hover:bg-[#102519] hover:text-[#F2FFF3] cursor-pointer"
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{autoPlay ? 'Pause' : 'Auto'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => {
                  setAutoPlay(false);
                  goTo(stepIndex - 1);
                }}
                aria-label="Previous fast-track stop"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#25432D] text-[#F2FFF3] hover:border-[#A3FF85]/60 disabled:opacity-35 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>

              {stepIndex < FAST_TRACK_STOPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    goTo(stepIndex + 1);
                  }}
                  aria-label="Next fast-track stop"
                  className="inline-flex items-center gap-1 rounded-full border border-[#A3FF85]/50 bg-[#102519] px-2.5 py-1 text-[11px] font-medium text-[#A3FF85] hover:bg-[#A3FF85]/15 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-full bg-[#A3FF85] px-3 py-1 text-[11px] font-semibold text-[#050B08] hover:bg-[#D8FFC9] cursor-pointer"
                >
                  <span>Done</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
