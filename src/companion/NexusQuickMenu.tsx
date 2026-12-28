import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Code2,
  EyeOff,
  FileText,
  FolderCode,
  Mail,
  MessageSquareOff,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { personalInfo } from '../data/personal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { PageId } from '../types/portfolio';
import { emitCompanionReaction } from './hooks/usePageReactions';

interface NexusQuickMenuProps {
  open: boolean;
  alignRight: boolean;
  openDownward: boolean;
  speechDisabled: boolean;
  onClose: () => void;
  onStartFastTrack: () => void;
  onNavigate: (page: PageId) => void;
  onEnterLab: () => void;
  onResetPosition: () => void;
  onToggleSpeech: () => void;
  onHide: () => void;
}

export function NexusQuickMenu({
  open,
  alignRight,
  openDownward,
  speechDisabled,
  onClose,
  onStartFastTrack,
  onNavigate,
  onEnterLab,
  onResetPosition,
  onToggleSpeech,
  onHide,
}: NexusQuickMenuProps) {
  const reducedMotion = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const actions = [
    { label: 'Explore Projects', icon: FolderCode, onClick: () => { onNavigate('projects'); onClose(); } },
    { label: 'View Skills', icon: Code2, onClick: () => { onNavigate('skills'); onClose(); } },
    { label: 'About Teja', icon: User, onClick: () => { onNavigate('about'); onClose(); } },
    ...(personalInfo.resumeUrl
      ? [
          {
            label: 'View Resume',
            icon: FileText,
            onClick: () => {
              emitCompanionReaction({ type: 'resume' });
              if (personalInfo.resumeUrl) {
                window.open(personalInfo.resumeUrl, '_blank', 'noopener,noreferrer');
              }
              onClose();
            },
          },
        ]
      : []),
    { label: 'Enter AI Lab', icon: Bot, highlight: true, onClick: () => { onClose(); onEnterLab(); } },
    { label: 'Connect With Teja', icon: Mail, onClick: () => { onNavigate('contact'); onClose(); } },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={menuRef}
          role="dialog"
          aria-label="NEXUS quick navigation menu"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: openDownward ? -8 : 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: openDownward ? -6 : 6 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className={`absolute z-50 w-60 rounded-2xl border border-[#25432D] bg-[#050B08]/95 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl ${
            alignRight ? 'right-0' : 'left-0'
          } ${openDownward ? 'top-full mt-2' : 'bottom-full mb-2'}`}
        >
          <p className="mb-2 px-2 font-display text-xs font-semibold text-[#F2FFF3]">
            Hey! Where would you like to go?
          </p>

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartFastTrack();
            }}
            className="mb-2 flex w-full items-center gap-2.5 rounded-xl bg-[#A3FF85] px-2.5 py-2 text-left text-xs font-semibold text-[#050B08] transition-colors hover:bg-[#D8FFC9] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>30s Recruiter Fast-Track</span>
          </button>

          <div className="space-y-1">
            {actions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                    item.highlight
                      ? 'border border-[#A3FF85]/35 bg-[#102519] text-[#A3FF85] hover:bg-[#A3FF85]/15'
                      : 'text-[#D8FFC9] hover:bg-[#102519]/80 hover:text-[#A3FF85]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#A3FF85]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-[#25432D]/80 pt-2">
            <button
              type="button"
              onClick={() => {
                onResetPosition();
                onClose();
              }}
              title="Reset NEXUS position"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] text-[#A5B8AC] hover:bg-[#102519] hover:text-[#F2FFF3] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={onToggleSpeech}
              title={speechDisabled ? 'Enable speech bubbles' : 'Mute speech bubbles'}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] text-[#A5B8AC] hover:bg-[#102519] hover:text-[#F2FFF3] cursor-pointer"
            >
              <MessageSquareOff className="h-3 w-3" />
              <span>{speechDisabled ? 'Speech Off' : 'Mute Tips'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onHide();
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] text-[#A5B8AC] hover:bg-[#102519] hover:text-[#D4AF64] cursor-pointer"
            >
              <EyeOff className="h-3 w-3" />
              <span>Hide</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
