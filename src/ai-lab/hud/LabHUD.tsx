import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bot,
  Compass,
  Layers,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  Send,
  Settings,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { TRMonogram } from '../../components/common/TRMonogram';
import {
  runLocalAssistant,
  validateToolCall,
  type AssistantResponse,
} from '../assistant/AssistantEngine';
import { labAudio } from '../audio/LabAudio';
import { CAMPUS_STATIONS, getStationById, type StationId } from '../data/campusStations';
import { computeAStarPath } from '../navigation/Pathfinding';
import {
  LAB_ACHIEVEMENTS,
  useLabStore,
  type QualityPreset,
  type TourType,
} from '../stores/useLabStore';

interface ChatMessage {
  role: 'user' | 'nexus';
  text: string;
  mode?: string;
  sources?: string[];
}

const SUGGESTED_QUESTIONS = [
  'Take me to the reinforcement learning laboratory.',
  'Show me Teja’s strongest NLP project.',
  'Which projects use PyTorch?',
  'Compare EchoMind and TrustCheck AI.',
  'Give me a guided tour.',
];

interface LabHUDProps {
  robotPos: [number, number, number];
  onExitToClassic: () => void;
  onResetRobot: () => void;
  onFastTravel: (stationId: StationId) => void;
  onJoystickMove: (x: number, y: number) => void;
  onBoostToggle: (active: boolean) => void;
}

export function LabHUD({
  robotPos,
  onExitToClassic,
  onResetRobot,
  onFastTravel,
  onJoystickMove,
  onBoostToggle,
}: LabHUDProps) {
  const nearestStation = useLabStore((s) => s.nearestStation);
  const openStation = useLabStore((s) => s.openStation);
  const visitedStations = useLabStore((s) => s.visitedStations);
  const unlockedAchievements = useLabStore((s) => s.unlockedAchievements);
  const toastAchievement = useLabStore((s) => s.toastAchievement);
  const dismissToast = useLabStore((s) => s.dismissToast);
  const mapOpen = useLabStore((s) => s.mapOpen);
  const setMapOpen = useLabStore((s) => s.setMapOpen);
  const assistantOpen = useLabStore((s) => s.assistantOpen);
  const setAssistantOpen = useLabStore((s) => s.setAssistantOpen);
  const autoNavTarget = useLabStore((s) => s.autoNavTarget);
  const startAutoNav = useLabStore((s) => s.startAutoNav);
  const cancelAutoNav = useLabStore((s) => s.cancelAutoNav);
  const tourActive = useLabStore((s) => s.tourActive);
  const tourPaused = useLabStore((s) => s.tourPaused);
  const tourIndex = useLabStore((s) => s.tourIndex);
  const startTour = useLabStore((s) => s.startTour);
  const setTourPaused = useLabStore((s) => s.setTourPaused);
  const setTourIndex = useLabStore((s) => s.setTourIndex);
  const stopTour = useLabStore((s) => s.stopTour);
  const quality = useLabStore((s) => s.quality);
  const setQuality = useLabStore((s) => s.setQuality);
  const batterySaver = useLabStore((s) => s.batterySaver);
  const setBatterySaver = useLabStore((s) => s.setBatterySaver);
  const muted = useLabStore((s) => s.muted);
  const setMuted = useLabStore((s) => s.setMuted);
  const volume = useLabStore((s) => s.volume);
  const setVolume = useLabStore((s) => s.setVolume);
  const musicVolume = useLabStore((s) => s.musicVolume);
  const setMusicVolume = useLabStore((s) => s.setMusicVolume);
  const activeStation = useLabStore((s) => s.activeStation);
  const resetProgress = useLabStore((s) => s.resetProgress);
  const setNexusMessage = useLabStore((s) => s.setNexusMessage);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [freqBands, setFreqBands] = useState<number[]>([0, 0, 0, 0, 0]);
  const [chatInput, setChatInput] = useState('');

  // Synchronize HUD visualizer with Web Audio API AnalyserNode
  useEffect(() => {
    if (muted) {
      setFreqBands([0, 0, 0, 0, 0]);
      return;
    }
    let rafId = 0;
    const tick = () => {
      setFreqBands(labAudio.getFrequencyBands(5));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [muted]);

  const handleToggleAudio = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) {
      labAudio.pauseMusic();
    } else {
      labAudio.startMusic(musicVolume, Boolean(activeStation));
    }
  };
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'nexus',
      text: "Hi, I'm NEXUS. Ask me about Teja's projects, PyTorch work, education, or ask me to navigate anywhere on campus.",
      mode: 'Local Command Mode',
    },
  ]);

  const nearestObj = nearestStation ? getStationById(nearestStation) : null;

  const navigateAStar = (targetId: StationId) => {
    const dest = getStationById(targetId);
    if (!dest) return;
    const path = computeAStarPath(robotPos, dest.interactionPoint);
    startAutoNav(targetId, path);
    setNexusMessage(`Navigating to ${dest.name}...`);
  };

  const executeAssistantResponse = (res: AssistantResponse) => {
    if (!res.toolCall || !validateToolCall(res.toolCall)) return;
    const call = res.toolCall;
    if (call.tool === 'navigateToStation') {
      navigateAStar(call.stationId);
    } else if (call.tool === 'openProject') {
      navigateAStar(call.stationId);
    } else if (call.tool === 'openCampusMap') {
      setMapOpen(true);
    } else if (call.tool === 'showEducation' || call.tool === 'showResume') {
      navigateAStar('central-command');
    } else if (call.tool === 'showContact') {
      navigateAStar('comms-center');
    } else if (call.tool === 'startGuidedTour') {
      startTour('ai-engineer');
    } else if (call.tool === 'stopNavigation') {
      cancelAutoNav();
      stopTour();
    } else if (call.tool === 'returnToPlaza') {
      navigateAStar('central-command');
    }
  };

  const handleSendChat = (textOverride?: string) => {
    const q = (textOverride ?? chatInput).trim();
    if (!q) return;
    const res = runLocalAssistant(q);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'nexus', text: res.text, mode: res.mode, sources: res.sources },
    ]);
    if (!textOverride) setChatInput('');
    executeAssistantResponse(res);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-3">
        {/* Top Left: TR Monogram & AI Lab Identity */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#25432D] bg-[#050B08]/85 px-3.5 py-2 backdrop-blur-md">
          <TRMonogram size={28} />
          <div>
            <p className="font-display text-xs font-bold tracking-wider text-[#F2FFF3] uppercase">
              Teja&apos;s AI Lab
            </p>
            <p className="font-mono-tech text-[10px] text-[#A3FF85]">
              {visitedStations.length}/10 Labs · {unlockedAchievements.length}/10 Badges
            </p>
          </div>
        </div>

        {/* Top Right: Audio, Settings, Map, Classic Portfolio */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#25432D] bg-[#050B08]/85 px-2.5 text-[#A5B8AC] backdrop-blur-md hover:border-[#A3FF85]/60 hover:text-[#A3FF85] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#A3FF85]" />}
            <span
              data-testid="lab-audio-visualizer"
              aria-hidden="true"
              className="flex h-4 items-end gap-0.5"
            >
              {freqBands.map((val, idx) => (
                <span
                  key={idx}
                  className="w-0.5 rounded-full transition-[height] duration-75"
                  style={{
                    height: muted ? '3px' : `${Math.max(3, Math.round(val * 16))}px`,
                    backgroundColor: muted ? '#25432D' : '#A3FF85',
                  }}
                />
              ))}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen((p) => !p)}
            aria-label="Quality and tour settings"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#25432D] bg-[#050B08]/85 text-[#A5B8AC] backdrop-blur-md hover:border-[#A3FF85]/60 hover:text-[#A3FF85] cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#25432D] bg-[#050B08]/85 px-3 py-2 text-xs font-medium text-[#D8FFC9] backdrop-blur-md hover:border-[#A3FF85]/60 cursor-pointer"
          >
            <MapIcon className="h-3.5 w-3.5 text-[#A3FF85]" />
            <span className="hidden sm:inline">Map (M)</span>
          </button>

          <button
            type="button"
            onClick={onExitToClassic}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF64]/50 bg-[#102519]/90 px-3.5 py-2 text-xs font-semibold text-[#D4AF64] backdrop-blur-md hover:border-[#D4AF64] cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Classic Portfolio</span>
          </button>
        </div>
      </div>

      {/* ACHIEVEMENT TOAST */}
      <AnimatePresence>
        {toastAchievement && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="pointer-events-auto mx-auto flex items-center gap-3 rounded-2xl border border-[#D4AF64]/60 bg-[#050B08]/95 px-4 py-2.5 shadow-xl backdrop-blur-md"
          >
            <Award className="h-5 w-5 text-[#D4AF64]" />
            <div className="text-xs">
              <p className="font-mono-tech text-[10px] text-[#D4AF64] uppercase">
                Achievement Unlocked
              </p>
              <p className="font-display font-semibold text-[#F2FFF3]">{toastAchievement.title}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss achievement"
              className="text-[#6E8577] hover:text-[#F2FFF3] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM HUD ROW */}
      <div className="flex items-end justify-between gap-3 pb-[env(safe-area-inset-bottom)]">
        {/* Bottom Left: Controls Legend (Desktop) + Touch Pad (Mobile) */}
        <div className="pointer-events-auto">
          <div className="hidden rounded-2xl border border-[#25432D] bg-[#050B08]/80 px-3.5 py-2.5 font-mono-tech text-[10px] text-[#A5B8AC] backdrop-blur-md md:block">
            <p className="text-[#D8FFC9]">
              <strong className="text-[#A3FF85]">WASD / Arrows</strong> Move ·{' '}
              <strong className="text-[#A3FF85]">Shift</strong> Boost ·{' '}
              <strong className="text-[#A3FF85]">Space</strong> Lift
            </p>
            <p className="mt-1">
              <strong className="text-[#D4AF64]">E</strong> Interact ·{' '}
              <strong className="text-[#D4AF64]">M</strong> Map ·{' '}
              <strong className="text-[#D4AF64]">R</strong> Reset
            </p>
          </div>

          {/* Mobile D-Pad & Boost */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[#25432D] bg-[#050B08]/85 p-1.5 backdrop-blur-md">
              <span />
              <button
                type="button"
                aria-label="Move forward"
                onPointerDown={() => onJoystickMove(0, 1)}
                onPointerUp={() => onJoystickMove(0, 0)}
                onPointerLeave={() => onJoystickMove(0, 0)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102519] text-xs text-[#A3FF85]"
              >
                ▲
              </button>
              <span />
              <button
                type="button"
                aria-label="Move left"
                onPointerDown={() => onJoystickMove(-1, 0)}
                onPointerUp={() => onJoystickMove(0, 0)}
                onPointerLeave={() => onJoystickMove(0, 0)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102519] text-xs text-[#A3FF85]"
              >
                ◀
              </button>
              <button
                type="button"
                aria-label="Move backward"
                onPointerDown={() => onJoystickMove(0, -1)}
                onPointerUp={() => onJoystickMove(0, 0)}
                onPointerLeave={() => onJoystickMove(0, 0)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102519] text-xs text-[#A3FF85]"
              >
                ▼
              </button>
              <button
                type="button"
                aria-label="Move right"
                onPointerDown={() => onJoystickMove(1, 0)}
                onPointerUp={() => onJoystickMove(0, 0)}
                onPointerLeave={() => onJoystickMove(0, 0)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102519] text-xs text-[#A3FF85]"
              >
                ▶
              </button>
            </div>
            <button
              type="button"
              aria-label="Boost"
              onPointerDown={() => onBoostToggle(true)}
              onPointerUp={() => onBoostToggle(false)}
              onPointerLeave={() => onBoostToggle(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF64]/60 bg-[#102519]/90 text-[#D4AF64]"
            >
              <Zap className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom Center: Contextual Prompt / Auto-Nav / Tour Controls */}
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          {(autoNavTarget || tourActive) && (
            <div className="flex items-center gap-2 rounded-full border border-[#A3FF85]/50 bg-[#050B08]/90 px-3.5 py-1.5 text-xs text-[#D8FFC9] backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 animate-spin text-[#A3FF85]" />
              <span>
                {tourActive
                  ? `Guided Tour (${tourIndex + 1})`
                  : `Auto-navigating to ${getStationById(autoNavTarget!)?.name}`}
              </span>
              {tourActive && (
                <>
                  <button
                    type="button"
                    onClick={() => setTourPaused(!tourPaused)}
                    aria-label={tourPaused ? 'Resume tour' : 'Pause tour'}
                    className="text-[#A3FF85] cursor-pointer"
                  >
                    {tourPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTourIndex(tourIndex + 1)}
                    aria-label="Skip destination"
                    className="text-[#D4AF64] cursor-pointer"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  cancelAutoNav();
                  stopTour();
                }}
                className="font-mono-tech text-[10px] text-[#A5B8AC] underline hover:text-[#F2FFF3] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {nearestObj && (
            <button
              type="button"
              onClick={() => {
                labAudio.playInteract(volume, muted);
                openStation(nearestObj.id);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#A3FF85] px-5 py-2.5 text-xs font-bold text-[#050B08] shadow-[0_0_24px_rgba(163,255,133,0.5)] transition-transform hover:scale-105 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Explore {nearestObj.name} (E)</span>
            </button>
          )}
        </div>

        {/* Bottom Right: NEXUS Assistant Toggle */}
        <div className="pointer-events-auto">
          <button
            type="button"
            onClick={() => setAssistantOpen(!assistantOpen)}
            aria-label="Open NEXUS AI Assistant"
            className="inline-flex items-center gap-2 rounded-full border border-[#A3FF85]/55 bg-[#102519]/90 px-4 py-2.5 text-xs font-semibold text-[#A3FF85] shadow-lg backdrop-blur-md hover:bg-[#A3FF85]/15 cursor-pointer"
          >
            <Bot className="h-4 w-4" />
            <span className="hidden sm:inline">NEXUS Assistant</span>
          </button>
        </div>
      </div>

      {/* QUALITY & TOUR SETTINGS POPOVER */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="pointer-events-auto fixed top-16 right-4 z-40 w-72 rounded-2xl border border-[#25432D] bg-[#050B08]/95 p-4 text-xs shadow-2xl backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display font-semibold text-[#F2FFF3]">Lab Controls</span>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="text-[#6E8577] hover:text-[#F2FFF3] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="font-mono-tech mb-1.5 text-[10px] text-[#D4AF64] uppercase">
              Graphics Quality
            </p>
            <div className="mb-3 grid grid-cols-4 gap-1">
              {(['auto', 'low', 'medium', 'high'] as QualityPreset[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`rounded-lg border py-1 font-mono-tech text-[10px] uppercase cursor-pointer ${
                    quality === q
                      ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                      : 'border-[#25432D] text-[#A5B8AC]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <label className="mb-3 flex items-center justify-between text-[#A5B8AC]">
              <span>Battery-Saving Mode</span>
              <input
                type="checkbox"
                checked={batterySaver}
                onChange={(e) => setBatterySaver(e.target.checked)}
                className="accent-[#A3FF85]"
              />
            </label>

            <label className="mb-3 block text-[#A5B8AC]">
              <span>Music Volume ({Math.round(musicVolume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
                className="mt-1 w-full accent-[#A3FF85]"
              />
            </label>

            <label className="mb-3 block text-[#A5B8AC]">
              <span>SFX Volume ({Math.round(volume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="mt-1 w-full accent-[#A3FF85]"
              />
            </label>

            <p className="font-mono-tech mb-1.5 text-[10px] text-[#D4AF64] uppercase">
              Guided Tours
            </p>
            <div className="mb-3 grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'quick', label: 'Quick' },
                  { id: 'full', label: 'Full' },
                  { id: 'ai-engineer', label: 'AI Eng' },
                ] as Array<{ id: TourType; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    startTour(t.id);
                    setSettingsOpen(false);
                  }}
                  className="rounded-lg border border-[#25432D] bg-[#09140D] py-1.5 text-[11px] text-[#D8FFC9] hover:border-[#A3FF85]/60 cursor-pointer"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[#25432D] pt-2.5">
              <button
                type="button"
                onClick={() => {
                  onResetRobot();
                  setSettingsOpen(false);
                }}
                className="inline-flex items-center gap-1 text-[#A5B8AC] hover:text-[#A3FF85] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset NEXUS</span>
              </button>
              <button
                type="button"
                onClick={resetProgress}
                className="text-[#D4AF64] hover:underline cursor-pointer"
              >
                Reset Badges
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EXPANDED CAMPUS MAP & ACHIEVEMENTS MODAL */}
      <AnimatePresence>
        {mapOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Campus Map and Directory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMapOpen(false)}
            className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050B08]/85 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="glass-surface-elevated max-h-[86vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#25432D] p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <span className="font-mono-tech text-xs text-[#D4AF64] uppercase">
                    Interactive Campus Directory
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#F2FFF3]">
                    AI Research Campus Map
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMapOpen(false)}
                  aria-label="Close campus map"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#25432D] text-[#A5B8AC] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CAMPUS_STATIONS.map((s) => {
                  const visited = visitedStations.includes(s.id);
                  return (
                    <div
                      key={s.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#25432D] bg-[#050B08]/80 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-[10px] text-[#D4AF64] uppercase">
                            {s.shortName}
                          </span>
                          <span
                            className={`font-mono-tech text-[10px] ${
                              visited ? 'text-[#A3FF85]' : 'text-[#6E8577]'
                            }`}
                          >
                            {visited ? 'Visited' : 'Unvisited'}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-semibold text-[#F2FFF3]">
                          {s.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#A5B8AC]">{s.tagline}</p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigateAStar(s.id)}
                          className="rounded-lg bg-[#A3FF85] px-2.5 py-1 text-[11px] font-semibold text-[#050B08] cursor-pointer"
                        >
                          Navigate (A*)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onFastTravel(s.id);
                            setMapOpen(false);
                          }}
                          className="rounded-lg border border-[#25432D] px-2.5 py-1 text-[11px] text-[#D8FFC9] cursor-pointer"
                        >
                          Fast Travel
                        </button>
                        <button
                          type="button"
                          onClick={() => openStation(s.id)}
                          className="rounded-lg border border-[#D4AF64]/45 px-2.5 py-1 text-[11px] text-[#D4AF64] cursor-pointer"
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Achievements Progress */}
              <div className="mt-6 border-t border-[#25432D] pt-5">
                <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-[#F2FFF3]">
                  <Award className="h-4 w-4 text-[#D4AF64]" />
                  <span>
                    Exploration Achievements ({unlockedAchievements.length}/
                    {LAB_ACHIEVEMENTS.length})
                  </span>
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {LAB_ACHIEVEMENTS.map((ach) => {
                    const unlocked = unlockedAchievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`rounded-xl border p-2.5 text-[11px] ${
                          unlocked
                            ? 'border-[#A3FF85]/50 bg-[#102519]/80 text-[#D8FFC9]'
                            : 'border-[#25432D]/70 bg-[#050B08]/60 text-[#6E8577]'
                        }`}
                      >
                        <p className="font-semibold">{ach.title}</p>
                        <p className="mt-0.5 text-[10px] opacity-80">{ach.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NEXUS ASSISTANT CHAT PANEL */}
      <AnimatePresence>
        {assistantOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="pointer-events-auto fixed right-4 bottom-20 z-40 flex h-[440px] w-[min(360px,92vw)] flex-col overflow-hidden rounded-2xl border border-[#25432D] bg-[#050B08]/95 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-[#25432D] px-4 py-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#A3FF85]" />
                <div>
                  <p className="font-display text-xs font-bold text-[#F2FFF3]">NEXUS Guide</p>
                  <p className="font-mono-tech text-[9px] text-[#D4AF64]">Local Command Mode</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMessages(messages.slice(0, 1))}
                  className="font-mono-tech text-[10px] text-[#6E8577] hover:text-[#F2FFF3] cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  aria-label="Close assistant"
                  className="text-[#6E8577] hover:text-[#F2FFF3] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-2.5 ${
                    m.role === 'user'
                      ? 'ml-6 bg-[#102519] text-[#F2FFF3]'
                      : 'mr-4 border border-[#25432D] bg-[#09140D] text-[#A5B8AC]'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  {m.sources && m.sources.length > 0 && (
                    <p className="mt-1.5 font-mono-tech text-[9px] text-[#6E8577]">
                      Sources: {m.sources.join(', ')}
                    </p>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendChat(q)}
                    className="rounded-full border border-[#25432D] bg-[#09140D] px-2.5 py-1 text-[10px] text-[#D8FFC9] hover:border-[#A3FF85]/60 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="flex items-center gap-2 border-t border-[#25432D] p-2.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask NEXUS or request a lab..."
                className="flex-1 rounded-xl border border-[#25432D] bg-[#09140D] px-3 py-2 text-xs text-[#F2FFF3] placeholder:text-[#6E8577]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#A3FF85] text-[#050B08] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
