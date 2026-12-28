import { useEffect, useRef, useState } from 'react';
import type { PageId } from '../../types/portfolio';
import {
  COMPANION_GREETING_SESSION_KEY,
  COMPANION_MESSAGES,
  COMPANION_TIMINGS,
  DEFAULT_COMPANION_ACCENT,
  PROJECT_COMPANION_ACCENTS,
} from '../companionConfig';
import type { CompanionState } from '../NexusStateMachine';

export interface CompanionReactionDetail {
  type: 'project' | 'milestone' | 'skill' | 'email-copied' | 'resume';
  id?: string;
}

export function emitCompanionReaction(detail: CompanionReactionDetail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CompanionReactionDetail>('nexus:reaction', { detail }));
}

interface UsePageReactionsOptions {
  enabled: boolean;
  activePage: PageId;
  introComplete: boolean;
  returningFromLab: boolean;
  speechDisabled: boolean;
  setState: (next: CompanionState) => void;
}

export function usePageReactions({
  enabled,
  activePage,
  introComplete,
  returningFromLab,
  speechDisabled,
  setState,
}: UsePageReactionsOptions) {
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [accentColor, setAccentColor] = useState<string>(DEFAULT_COMPANION_ACCENT);

  const speechCountRef = useRef(0);
  const bubbleTimerRef = useRef<number>(0);
  const stateTimerRef = useRef<number>(0);
  const greetedRef = useRef(false);

  const showBubble = (text: string, duration: number = COMPANION_TIMINGS.reactionBubbleMs) => {
    if (speechDisabled) return;
    if (speechCountRef.current >= COMPANION_TIMINGS.maxUnsolicitedBubblesPerSession) return;
    speechCountRef.current += 1;
    window.clearTimeout(bubbleTimerRef.current);
    setSpeechText(text);
    bubbleTimerRef.current = window.setTimeout(() => {
      setSpeechText(null);
    }, duration);
  };

  const pulseState = (tempState: CompanionState, durationMs: number) => {
    setState(tempState);
    window.clearTimeout(stateTimerRef.current);
    stateTimerRef.current = window.setTimeout(() => {
      setState('idle');
    }, durationMs);
  };

  // Entrance & first session greeting after Classic intro finishes
  useEffect(() => {
    if (!enabled || !introComplete || greetedRef.current) return;
    greetedRef.current = true;

    const alreadyGreeted = (() => {
      try {
        return sessionStorage.getItem(COMPANION_GREETING_SESSION_KEY) === '1';
      } catch {
        return false;
      }
    })();

    if (returningFromLab) {
      pulseState('entering', COMPANION_TIMINGS.entranceMs);
      return;
    }

    if (!alreadyGreeted) {
      try {
        sessionStorage.setItem(COMPANION_GREETING_SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setState('entering');
      window.clearTimeout(stateTimerRef.current);
      stateTimerRef.current = window.setTimeout(() => {
        setState('greeting');
        if (!speechDisabled) {
          setSpeechText(COMPANION_MESSAGES.greeting);
          window.clearTimeout(bubbleTimerRef.current);
          bubbleTimerRef.current = window.setTimeout(
            () => setSpeechText(null),
            COMPANION_TIMINGS.greetingBubbleMs,
          );
        }
        stateTimerRef.current = window.setTimeout(() => setState('idle'), 1400);
      }, 950);
    } else {
      pulseState('entering', 800);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, introComplete, returningFromLab]);

  // Page-specific reactions & accent reset when leaving Projects
  useEffect(() => {
    if (!enabled || !introComplete) return;

    if (activePage !== 'projects') {
      setAccentColor(DEFAULT_COMPANION_ACCENT);
    }

    if (activePage === 'projects') {
      pulseState('curious', 1200);
      showBubble(COMPANION_MESSAGES.projects);
    } else if (activePage === 'skills') {
      pulseState('thinking', 1200);
      showBubble(COMPANION_MESSAGES.skills);
    } else if (activePage === 'about') {
      pulseState('looking', 1100);
    } else if (activePage === 'contact') {
      pulseState('greeting', 1200);
      showBubble(COMPANION_MESSAGES.contact);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePage, enabled, introComplete]);

  // Listen for fine-grained UI events (project change, milestone, email copy, resume)
  useEffect(() => {
    if (!enabled) return;
    const onReaction = (e: Event) => {
      const detail = (e as CustomEvent<CompanionReactionDetail>).detail;
      if (!detail) return;
      if (detail.type === 'project') {
        const nextAccent =
          (detail.id && PROJECT_COMPANION_ACCENTS[detail.id]) || DEFAULT_COMPANION_ACCENT;
        setAccentColor(nextAccent);
        pulseState('curious', 900);
      } else if (detail.type === 'milestone') {
        pulseState('curious', 850);
      } else if (detail.type === 'skill') {
        pulseState('thinking', 950);
      } else if (detail.type === 'email-copied') {
        pulseState('happy', 1400);
        showBubble(COMPANION_MESSAGES.emailCopied, 2200);
      } else if (detail.type === 'resume') {
        pulseState('celebrating', 1500);
        showBubble(COMPANION_MESSAGES.resume, 2200);
      }
    };

    window.addEventListener('nexus:reaction', onReaction);
    return () => {
      window.removeEventListener('nexus:reaction', onReaction);
      window.clearTimeout(bubbleTimerRef.current);
      window.clearTimeout(stateTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, speechDisabled]);

  return {
    speechText,
    setSpeechText,
    accentColor,
  };
}
