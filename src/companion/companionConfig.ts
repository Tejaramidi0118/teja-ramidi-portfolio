import { ENABLE_NEXUS_COMPANION } from '../cinematic/shared/featureFlags';

export { ENABLE_NEXUS_COMPANION };

export const COMPANION_STORAGE_KEY = 'tr_nexus_companion_prefs_v1';
export const COMPANION_GREETING_SESSION_KEY = 'tr_nexus_greeted_v1';

export const COMPANION_TIMINGS = {
  entranceMs: 1150,
  greetingBubbleMs: 2500,
  reactionBubbleMs: 3200,
  sleepAfterMs: 30_000,
  lowPowerAfterMs: 60_000,
  portalDurationMs: 850,
  maxUnsolicitedBubblesPerSession: 4,
} as const;

export const PROJECT_COMPANION_ACCENTS: Record<string, string> = {
  echomind: '#22D3EE', // Cyan
  'trustcheck-ai': '#36D67A', // Emerald
  stratdeck: '#D4AF64', // Gold
  physiograph: '#14B8A6', // Teal
  lifeos: '#3B82F6', // Blue
  'drone-delivery-system': '#F59E0B', // Amber
  'sign-language-translation': '#7DD3FC', // Ice blue
  'urban-heat-island': '#6EE7B7', // Mint
};

export const DEFAULT_COMPANION_ACCENT = '#A3FF85';

export const COMPANION_MESSAGES = {
  greeting: "Hey, I'm NEXUS!",
  projects: 'Want to explore what Teja has built?',
  skills: "There's a lot to discover here.",
  about: 'Tracing the journey so far.',
  aiLab: 'Ready to visit my world?',
  contact: "Let's get connected.",
  resume: 'Happy exploring!',
  emailCopied: 'Email copied!',
} as const;

export function getCompanionSize(viewportWidth: number): number {
  if (viewportWidth < 768) return 68; // Mobile: 55-70px
  if (viewportWidth < 1024) return 90; // Tablet: 75-90px
  return 124; // Desktop: ~112px visual robot height with breathing room
}
