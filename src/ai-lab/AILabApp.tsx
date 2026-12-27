import { lazy, Suspense, useRef, useState } from 'react';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { PageId } from '../types/portfolio';
import { CAMPUS_STATIONS, getStationById, type StationId } from './data/campusStations';
import { LabHUD } from './hud/LabHUD';
import { createInitialRobotState } from './physics/HoverPhysics';
import { WorkstationModal } from './stations/WorkstationModal';
import { useLabStore } from './stores/useLabStore';

const AILabScene = lazy(() => import('./AILabScene'));

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('webgl2')));
  } catch {
    return false;
  }
}

export interface AILabAppProps {
  onExitToClassic: (page?: PageId) => void;
  onOpenProjectInClassic: (projectId: string) => void;
}

function Lab2DFallback({ onExitToClassic }: { onExitToClassic: () => void }) {
  const openStation = useLabStore((s) => s.openStation);
  return (
    <div className="emerald-atmosphere min-h-screen px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono-tech text-xs text-[#D4AF64] uppercase">
              2D Campus Directory Fallback
            </p>
            <h1 className="font-display text-3xl font-bold text-[#F2FFF3]">
              Teja&apos;s AI Research Campus
            </h1>
          </div>
          <button
            type="button"
            onClick={onExitToClassic}
            className="rounded-full border border-[#A3FF85]/60 bg-[#102519] px-4 py-2 text-xs font-semibold text-[#A3FF85]"
          >
            Classic Portfolio
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAMPUS_STATIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => openStation(s.id)}
              className="glass-surface-elevated rounded-2xl border border-[#25432D] p-5 text-left transition-colors hover:border-[#A3FF85]/60 cursor-pointer"
            >
              <span className="font-mono-tech text-[10px] text-[#D4AF64] uppercase">
                {s.shortName}
              </span>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#F2FFF3]">{s.name}</h2>
              <p className="mt-1 text-xs text-[#A5B8AC]">{s.tagline}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AILabApp({ onExitToClassic, onOpenProjectInClassic }: AILabAppProps) {
  const reducedMotion = useReducedMotion();
  const [webgl] = useState(() => hasWebGL());
  const physicsRef = useRef(createInitialRobotState());
  const joystickRef = useRef({ x: 0, y: 0 });
  const boostBtnRef = useRef(false);
  const [robotPos, setRobotPos] = useState<[number, number, number]>([0, 0, 4.5]);

  const activeStation = useLabStore((s) => s.activeStation);
  const closeStation = useLabStore((s) => s.closeStation);
  const markVisited = useLabStore((s) => s.markVisited);

  const handleResetRobot = () => {
    physicsRef.current = createInitialRobotState();
    setRobotPos([0, 0, 4.5]);
  };

  const handleFastTravel = (stationId: StationId) => {
    const dest = getStationById(stationId);
    if (!dest) return;
    const [ix, , iz] = dest.interactionPoint;
    physicsRef.current = {
      ...physicsRef.current,
      x: ix,
      y: 0,
      z: iz,
      vx: 0,
      vz: 0,
    };
    setRobotPos([ix, 0, iz]);
    markVisited(stationId);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050B08] text-[#F2FFF3]">
      {webgl && !reducedMotion ? (
        <>
          <ErrorBoundary fallback={<Lab2DFallback onExitToClassic={() => onExitToClassic('home')} />}>
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center font-mono-tech text-xs tracking-widest text-[#A3FF85] uppercase">
                  Loading 3D AI Research Campus...
                </div>
              }
            >
              <AILabScene
                physicsRef={physicsRef}
                joystickRef={joystickRef}
                boostBtnRef={boostBtnRef}
                onPositionTick={setRobotPos}
              />
            </Suspense>
          </ErrorBoundary>

          <LabHUD
            robotPos={robotPos}
            onExitToClassic={() => onExitToClassic('home')}
            onResetRobot={handleResetRobot}
            onFastTravel={handleFastTravel}
            onJoystickMove={(x, y) => {
              joystickRef.current = { x, y };
            }}
            onBoostToggle={(active) => {
              boostBtnRef.current = active;
            }}
          />
        </>
      ) : (
        <Lab2DFallback onExitToClassic={() => onExitToClassic('home')} />
      )}

      <WorkstationModal
        stationId={activeStation}
        onClose={closeStation}
        onOpenProjectInClassic={onOpenProjectInClassic}
      />
    </div>
  );
}
