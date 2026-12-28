import { create } from 'zustand';
import type { StationId } from '../data/campusStations';

export type QualityPreset = 'auto' | 'low' | 'medium' | 'high';
export type TourType = 'quick' | 'full' | 'ai-engineer';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export const LAB_ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-steps', title: 'First Steps', description: 'Pilot NEXUS for the first time.' },
  { id: 'ai-explorer', title: 'AI Explorer', description: 'Visit all 10 campus destinations.' },
  { id: 'language-specialist', title: 'Language Specialist', description: 'Explore EchoMind in the NLP Lab.' },
  { id: 'truth-seeker', title: 'Truth Seeker', description: 'Explore the Verification Lab.' },
  { id: 'strategic-thinker', title: 'Strategic Thinker', description: 'Try the StratDeck RL experiment.' },
  { id: 'flight-commander', title: 'Flight Commander', description: 'Run the Drone Delivery simulation.' },
  { id: 'agent-architect', title: 'Agent Architect', description: 'Explore the Agentic AI Lab.' },
  { id: 'researcher', title: 'Researcher', description: 'Explore PhysioGraph in Healthcare AI.' },
  { id: 'infra-engineer', title: 'Infrastructure Engineer', description: 'Run the MLOps Pipeline demo.' },
  { id: 'campus-graduate', title: 'Campus Graduate', description: 'Complete a guided campus tour.' },
];

const STORAGE_KEY = 'tr_ai_lab_progress_v1';

interface PersistedLabState {
  visitedStations: StationId[];
  unlockedAchievements: string[];
  quality: QualityPreset;
  batterySaver: boolean;
  muted: boolean;
  volume: number;
  musicVolume: number;
}

function loadPersisted(): PersistedLabState {
  const defaults: PersistedLabState = {
    visitedStations: ['central-command'],
    unlockedAchievements: [],
    quality: 'auto',
    batterySaver: false,
    muted: true, // Muted by default per spec
    volume: 0.35,
    musicVolume: 0.2, // 20% default soundtrack volume
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<PersistedLabState>) };
  } catch {
    return defaults;
  }
}

function savePersisted(state: PersistedLabState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

interface LabStore extends PersistedLabState {
  nearestStation: StationId | null;
  activeStation: StationId | null;
  activeProjectId: string | null;
  activeTab: 'overview' | 'architecture' | 'experiment' | 'source';
  mapOpen: boolean;
  assistantOpen: boolean;
  autoNavTarget: StationId | null;
  autoNavPath: [number, number, number][];
  tourActive: boolean;
  tourPaused: boolean;
  tourType: TourType | null;
  tourIndex: number;
  nexusMessage: string;
  toastAchievement: AchievementDef | null;
  easterEggPortalFound: boolean;
  danceTriggerCount: number;

  setNearestStation: (id: StationId | null) => void;
  openStation: (id: StationId, projectId?: string | null) => void;
  closeStation: () => void;
  setActiveProjectId: (id: string | null) => void;
  setActiveTab: (tab: 'overview' | 'architecture' | 'experiment' | 'source') => void;
  setMapOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
  startAutoNav: (target: StationId, path: [number, number, number][]) => void;
  cancelAutoNav: () => void;
  startTour: (type: TourType) => void;
  setTourPaused: (paused: boolean) => void;
  setTourIndex: (idx: number) => void;
  stopTour: () => void;
  setNexusMessage: (msg: string) => void;
  unlockAchievement: (id: string) => void;
  dismissToast: () => void;
  markVisited: (id: StationId) => void;
  setQuality: (q: QualityPreset) => void;
  setBatterySaver: (b: boolean) => void;
  setMuted: (m: boolean) => void;
  setVolume: (v: number) => void;
  setMusicVolume: (v: number) => void;
  triggerDance: () => void;
  markPortalFound: () => void;
  resetProgress: () => void;
}

const initial = loadPersisted();

export const useLabStore = create<LabStore>((set, get) => ({
  ...initial,
  nearestStation: null,
  activeStation: null,
  activeProjectId: null,
  activeTab: 'overview',
  mapOpen: false,
  assistantOpen: false,
  autoNavTarget: null,
  autoNavPath: [],
  tourActive: false,
  tourPaused: false,
  tourType: null,
  tourIndex: 0,
  nexusMessage: "Welcome to Teja's AI Lab. Use WASD or click anywhere to explore.",
  toastAchievement: null,
  easterEggPortalFound: false,
  danceTriggerCount: 0,

  setNearestStation: (id) => set({ nearestStation: id }),

  openStation: (id, projectId = null) => {
    get().markVisited(id);
    if (id === 'verification-lab') get().unlockAchievement('truth-seeker');
    if (id === 'agentic-lab') get().unlockAchievement('agent-architect');
    if (id === 'healthcare-lab') get().unlockAchievement('researcher');
    if (id === 'nlp-lab') get().unlockAchievement('language-specialist');
    set({
      activeStation: id,
      activeProjectId: projectId,
      activeTab: 'overview',
      mapOpen: false,
    });
  },

  closeStation: () => set({ activeStation: null }),

  setActiveProjectId: (id) => set({ activeProjectId: id }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  setMapOpen: (open) => set({ mapOpen: open }),

  setAssistantOpen: (open) => set({ assistantOpen: open }),

  startAutoNav: (target, path) =>
    set({
      autoNavTarget: target,
      autoNavPath: path,
      mapOpen: false,
      activeStation: null,
    }),

  cancelAutoNav: () => set({ autoNavTarget: null, autoNavPath: [] }),

  startTour: (type) =>
    set({
      tourActive: true,
      tourPaused: false,
      tourType: type,
      tourIndex: 0,
      mapOpen: false,
      activeStation: null,
    }),

  setTourPaused: (paused) => set({ tourPaused: paused }),

  setTourIndex: (idx) => set({ tourIndex: idx }),

  stopTour: () => set({ tourActive: false, tourPaused: false, tourType: null, tourIndex: 0 }),

  setNexusMessage: (msg) => set({ nexusMessage: msg }),

  unlockAchievement: (id) => {
    const state = get();
    if (state.unlockedAchievements.includes(id)) return;
    const def = LAB_ACHIEVEMENTS.find((a) => a.id === id) ?? null;
    const updated = [...state.unlockedAchievements, id];
    savePersisted({
      visitedStations: state.visitedStations,
      unlockedAchievements: updated,
      quality: state.quality,
      batterySaver: state.batterySaver,
      muted: state.muted,
      volume: state.volume,
      musicVolume: state.musicVolume,
    });
    set({ unlockedAchievements: updated, toastAchievement: def });
  },

  dismissToast: () => set({ toastAchievement: null }),

  markVisited: (id) => {
    const state = get();
    if (state.visitedStations.includes(id)) return;
    const updated = [...state.visitedStations, id];
    savePersisted({
      visitedStations: updated,
      unlockedAchievements: state.unlockedAchievements,
      quality: state.quality,
      batterySaver: state.batterySaver,
      muted: state.muted,
      volume: state.volume,
      musicVolume: state.musicVolume,
    });
    set({ visitedStations: updated });
    if (updated.length >= 10) {
      get().unlockAchievement('ai-explorer');
    }
  },

  setQuality: (quality) => {
    const s = get();
    savePersisted({
      visitedStations: s.visitedStations,
      unlockedAchievements: s.unlockedAchievements,
      quality,
      batterySaver: s.batterySaver,
      muted: s.muted,
      volume: s.volume,
      musicVolume: s.musicVolume,
    });
    set({ quality });
  },

  setBatterySaver: (batterySaver) => {
    const s = get();
    savePersisted({
      visitedStations: s.visitedStations,
      unlockedAchievements: s.unlockedAchievements,
      quality: s.quality,
      batterySaver,
      muted: s.muted,
      volume: s.volume,
      musicVolume: s.musicVolume,
    });
    set({ batterySaver });
  },

  setMuted: (muted) => {
    const s = get();
    savePersisted({
      visitedStations: s.visitedStations,
      unlockedAchievements: s.unlockedAchievements,
      quality: s.quality,
      batterySaver: s.batterySaver,
      muted,
      volume: s.volume,
      musicVolume: s.musicVolume,
    });
    set({ muted });
  },

  setVolume: (volume) => {
    const s = get();
    savePersisted({
      visitedStations: s.visitedStations,
      unlockedAchievements: s.unlockedAchievements,
      quality: s.quality,
      batterySaver: s.batterySaver,
      muted: s.muted,
      volume,
      musicVolume: s.musicVolume,
    });
    set({ volume });
  },

  setMusicVolume: (musicVolume) => {
    const clamped = Math.max(0, Math.min(1, musicVolume));
    const s = get();
    savePersisted({
      visitedStations: s.visitedStations,
      unlockedAchievements: s.unlockedAchievements,
      quality: s.quality,
      batterySaver: s.batterySaver,
      muted: s.muted,
      volume: s.volume,
      musicVolume: clamped,
    });
    set({ musicVolume: clamped });
  },

  triggerDance: () => set((s) => ({ danceTriggerCount: s.danceTriggerCount + 1 })),

  markPortalFound: () => set({ easterEggPortalFound: true }),

  resetProgress: () => {
    const reset: PersistedLabState = {
      visitedStations: ['central-command'],
      unlockedAchievements: [],
      quality: get().quality,
      batterySaver: get().batterySaver,
      muted: get().muted,
      volume: get().volume,
      musicVolume: get().musicVolume,
    };
    savePersisted(reset);
    set({ ...reset, toastAchievement: null, easterEggPortalFound: false });
  },
}));
