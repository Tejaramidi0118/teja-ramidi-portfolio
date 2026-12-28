import { Bot } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { PageId } from '../types/portfolio';
import {
  COMPANION_TIMINGS,
  ENABLE_NEXUS_COMPANION,
  getCompanionSize,
} from './companionConfig';
import { NexusCharacter } from './NexusCharacter';
import { createNexusController } from './NexusController';
import { NexusPortal } from './NexusPortal';
import { NexusQuickMenu } from './NexusQuickMenu';
import { NexusSpeechBubble } from './NexusSpeechBubble';
import { RecruiterFastTrack } from './RecruiterFastTrack';
import { canTransitionState, type CompanionState } from './NexusStateMachine';
import { useCompanionDrag } from './hooks/useCompanionDrag';
import { useCompanionIdle } from './hooks/useCompanionIdle';
import { useCompanionPreferences } from './hooks/useCompanionPreferences';
import { useCursorTracking } from './hooks/useCursorTracking';
import { usePageReactions } from './hooks/usePageReactions';

export interface NexusCompanionProps {
  activePage: PageId;
  introComplete: boolean;
  returningFromLab: boolean;
  onNavigate: (page: PageId) => void;
  onEnterLab: () => void;
}

export function NexusCompanion({
  activePage,
  introComplete,
  returningFromLab,
  onNavigate,
  onEnterLab,
}: NexusCompanionProps) {
  const reducedMotion = useReducedMotion();
  const { prefs, setHidden, setSpeechDisabled, setPosition } = useCompanionPreferences();

  const [size, setSize] = useState(() =>
    typeof window !== 'undefined' ? getCompanionSize(window.innerWidth) : 108,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [fastTrackOpen, setFastTrackOpen] = useState(false);
  const [portalActive, setPortalActive] = useState(false);

  const anchorRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef(createNexusController());
  const stateRef = useRef<CompanionState>(prefs.hidden ? 'hidden' : 'idle');

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<number>(0);

  const transitionState = useCallback((next: CompanionState) => {
    if (canTransitionState(stateRef.current, next) || next === 'idle') {
      stateRef.current = next;
    }
  }, []);

  useEffect(() => {
    const onResize = () => setSize(getCompanionSize(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const enabled = ENABLE_NEXUS_COMPANION && !prefs.hidden && introComplete;

  const cursorRef = useCursorTracking(enabled && !menuOpen, anchorRef);

  const { sleeping, lowPower } = useCompanionIdle(
    enabled,
    useCallback(() => transitionState('sleeping'), [transitionState]),
    useCallback(() => {
      transitionState('waking');
      window.setTimeout(() => transitionState('idle'), 700);
    }, [transitionState]),
  );

  const {
    pos,
    velocityRef,
    onPointerDown,
    onPointerMove,
    finishDrag,
    resetPosition,
  } = useCompanionDrag({
    size,
    savedPosition: prefs.position,
    onSavePosition: setPosition,
    onDragStart: useCallback(() => {
      setMenuOpen(false);
      transitionState('dragged');
    }, [transitionState]),
    onDragEnd: useCallback(() => {
      transitionState('returning');
      window.setTimeout(() => transitionState('idle'), 450);
    }, [transitionState]),
  });

  const { speechText, setSpeechText, accentColor } = usePageReactions({
    enabled,
    activePage,
    introComplete,
    returningFromLab,
    speechDisabled: prefs.speechDisabled,
    setState: transitionState,
  });

  const handleEnterLabPortal = () => {
    transitionState('portal');
    setPortalActive(true);
    window.setTimeout(() => {
      setPortalActive(false);
      onEnterLab();
    }, COMPANION_TIMINGS.portalDurationMs);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const wasDrag = finishDrag(e);
    if (wasDrag) return;

    // Differentiate single click, double-click (reset), triple-click (spin), 5-tap (dance)
    clickCountRef.current += 1;
    window.clearTimeout(clickTimerRef.current);

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      controllerRef.current.danceTimer = 2.4;
      transitionState('celebrating');
      window.setTimeout(() => transitionState('idle'), 2400);
      return;
    }

    clickTimerRef.current = window.setTimeout(() => {
      const count = clickCountRef.current;
      clickCountRef.current = 0;
      if (count === 1) {
        setSpeechText(null);
        setMenuOpen((prev) => !prev);
      } else if (count === 2) {
        setMenuOpen(false);
        resetPosition();
      } else if (count >= 3) {
        controllerRef.current.spinAngle = Math.PI * 2;
        transitionState('happy');
        window.setTimeout(() => transitionState('idle'), 900);
      }
    }, 260);
  };

  if (!ENABLE_NEXUS_COMPANION || !introComplete) return null;

  if (prefs.hidden) {
    return (
      <button
        type="button"
        onClick={() => {
          setHidden(false);
          transitionState('entering');
          window.setTimeout(() => transitionState('idle'), 900);
        }}
        aria-label="Show NEXUS companion"
        className="fixed right-4 bottom-20 z-30 inline-flex items-center gap-1.5 rounded-full border border-[#25432D] bg-[#050B08]/85 px-3 py-1.5 font-mono-tech text-[10px] tracking-wider text-[#A5B8AC] uppercase backdrop-blur-md transition-colors hover:border-[#A3FF85]/60 hover:text-[#A3FF85] md:bottom-5 cursor-pointer"
      >
        <Bot className="h-3 w-3 text-[#A3FF85]" />
        <span>Show NEXUS</span>
      </button>
    );
  }

  const alignRight =
    typeof window !== 'undefined' ? pos.x > window.innerWidth / 2 : true;
  const openDownward = typeof window !== 'undefined' ? pos.y < 320 : false;

  return (
    <>
      <NexusPortal active={portalActive} />

      <div
        ref={anchorRef}
        data-testid="nexus-companion"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          width: size,
          height: size,
          touchAction: 'none',
        }}
        className="fixed top-0 left-0 z-30 select-none"
      >
        <NexusSpeechBubble
          text={menuOpen || fastTrackOpen ? null : speechText}
          alignRight={alignRight}
        />

        <RecruiterFastTrack
          active={fastTrackOpen}
          alignRight={alignRight}
          openDownward={openDownward}
          onNavigate={onNavigate}
          onClose={() => {
            setFastTrackOpen(false);
            transitionState('idle');
          }}
        />

        <NexusQuickMenu
          open={menuOpen}
          alignRight={alignRight}
          openDownward={openDownward}
          speechDisabled={prefs.speechDisabled}
          onClose={() => setMenuOpen(false)}
          onStartFastTrack={() => {
            setSpeechText(null);
            setFastTrackOpen(true);
            transitionState('happy');
          }}
          onNavigate={onNavigate}
          onEnterLab={handleEnterLabPortal}
          onResetPosition={resetPosition}
          onToggleSpeech={() => setSpeechDisabled(!prefs.speechDisabled)}
          onHide={() => setHidden(true)}
        />

        <button
          type="button"
          aria-label="NEXUS AI companion — click for quick navigation, drag to move"
          aria-expanded={menuOpen}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setMenuOpen((prev) => !prev);
            }
          }}
          className="group relative h-full w-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF85] cursor-grab active:cursor-grabbing"
        >
          <NexusCharacter
            size={size}
            sleeping={sleeping}
            lowPower={lowPower}
            controllerRef={controllerRef}
            stateRef={stateRef}
            cursorRef={cursorRef}
            dragVxRef={velocityRef}
            accentColor={accentColor}
            reducedMotion={reducedMotion}
          />
        </button>
      </div>
    </>
  );
}

export default NexusCompanion;
