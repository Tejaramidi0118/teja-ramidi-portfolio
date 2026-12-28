import { Compass, FileText } from 'lucide-react';
import { personalInfo } from '../../data/personal';
import { ENABLE_AI_LAB } from '../../shared/config/features';
import type { PageId } from '../../types/portfolio';
import { TRMonogram } from '../common/TRMonogram';

interface TopBarProps {
  onNavigate: (page: PageId) => void;
  onEnterLab?: () => void;
}

export function TopBar({ onNavigate, onEnterLab }: TopBarProps) {
  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-40 px-4 pt-4 sm:px-8 sm:pt-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Teja Ramidi — Home"
          className="pointer-events-auto group flex items-center gap-2.5 rounded-full border border-[#25432D]/80 bg-[#09140D]/75 px-3 py-1.5 backdrop-blur-md transition-colors hover:border-[#A3FF85]/50 cursor-pointer"
        >
          <TRMonogram
            size={28}
            animated
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <span className="hidden font-display text-xs font-semibold tracking-widest text-[#F2FFF3] uppercase sm:inline">
            {personalInfo.name}
          </span>
        </button>

        <div className="pointer-events-auto flex items-center gap-2.5">
          {ENABLE_AI_LAB && onEnterLab && (
            <button
              type="button"
              onClick={onEnterLab}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF64]/45 bg-[#09140D]/80 px-3.5 py-2 text-xs font-medium text-[#D4AF64] backdrop-blur-md transition-colors hover:border-[#D4AF64] hover:bg-[#D4AF64]/10 cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Lab</span>
            </button>
          )}
          {personalInfo.resumeUrl && (
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#25432D] bg-[#09140D]/75 px-3.5 py-2 text-xs font-medium text-[#D8FFC9] backdrop-blur-md transition-colors hover:border-[#A3FF85]/60"
            >
              <FileText className="h-3.5 w-3.5 text-[#A3FF85]" />
              <span>Resume</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 rounded-full border border-[#A3FF85]/45 bg-[#102519]/85 px-4 py-2 text-xs font-medium text-[#D8FFC9] backdrop-blur-md transition-all hover:border-[#A3FF85] hover:bg-[#A3FF85]/15 cursor-pointer"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3FF85]" />
            <span>Let&apos;s connect</span>
          </button>
        </div>
      </div>
    </header>
  );
}
