import { Line } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { LabCameraRig } from './camera/LabCameraRig';
import { getStationById, type StationId } from './data/campusStations';
import { Campus } from './environment/Campus';
import { computeAStarPath } from './navigation/Pathfinding';
import {
  createInitialRobotState,
  findNearestStation,
  stepRobotPhysics,
  type RobotPhysicsState,
} from './physics/HoverPhysics';
import { NexusRobot } from './robot/NexusRobot';
import { useLabStore, type TourType } from './stores/useLabStore';

const TOUR_ROUTES: Record<TourType, StationId[]> = {
  quick: ['nlp-lab', 'verification-lab', 'rl-arena', 'comms-center'],
  full: [
    'central-command',
    'nlp-lab',
    'verification-lab',
    'vision-lab',
    'healthcare-lab',
    'rl-arena',
    'agentic-lab',
    'drone-lab',
    'mlops-station',
    'comms-center',
  ],
  'ai-engineer': ['nlp-lab', 'verification-lab', 'healthcare-lab', 'rl-arena', 'agentic-lab'],
};

interface SimulationControllerProps {
  physicsRef: React.MutableRefObject<RobotPhysicsState>;
  keysRef: React.MutableRefObject<Record<string, boolean>>;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  boostBtnRef: React.MutableRefObject<boolean>;
  cameraYawRef: React.MutableRefObject<number>;
  onPositionTick: (pos: [number, number, number]) => void;
}

function SimulationController({
  physicsRef,
  keysRef,
  joystickRef,
  boostBtnRef,
  cameraYawRef,
  onPositionTick,
}: SimulationControllerProps) {
  const activeStation = useLabStore((s) => s.activeStation);
  const nearestStation = useLabStore((s) => s.nearestStation);
  const setNearestStation = useLabStore((s) => s.setNearestStation);
  const autoNavPath = useLabStore((s) => s.autoNavPath);
  const autoNavTarget = useLabStore((s) => s.autoNavTarget);
  const cancelAutoNav = useLabStore((s) => s.cancelAutoNav);
  const openStation = useLabStore((s) => s.openStation);
  const unlockAchievement = useLabStore((s) => s.unlockAchievement);
  const tourActive = useLabStore((s) => s.tourActive);
  const tourPaused = useLabStore((s) => s.tourPaused);
  const tourType = useLabStore((s) => s.tourType);
  const tourIndex = useLabStore((s) => s.tourIndex);
  const setTourIndex = useLabStore((s) => s.setTourIndex);
  const stopTour = useLabStore((s) => s.stopTour);
  const startAutoNav = useLabStore((s) => s.startAutoNav);
  const setNexusMessage = useLabStore((s) => s.setNexusMessage);

  const hasMovedRef = useRef(false);
  const waypointIdxRef = useRef(0);
  const lastNearestRef = useRef<StationId | null>(null);
  const tickTimerRef = useRef(0);

  useEffect(() => {
    waypointIdxRef.current = 0;
  }, [autoNavPath]);

  // Tour progression driver
  useEffect(() => {
    if (!tourActive || tourPaused || !tourType) return;
    const route = TOUR_ROUTES[tourType];
    if (tourIndex >= route.length) {
      unlockAchievement('campus-graduate');
      setNexusMessage('Guided tour complete! Feel free to explore freely.');
      stopTour();
      return;
    }
    const targetId = route[tourIndex];
    const dest = getStationById(targetId);
    if (!dest) return;
    const p = physicsRef.current;
    const path = computeAStarPath([p.x, p.y, p.z], dest.interactionPoint);
    startAutoNav(targetId, path);
    setNexusMessage(`Tour stop ${tourIndex + 1}/${route.length}: ${dest.name}`);
  }, [
    tourActive,
    tourPaused,
    tourType,
    tourIndex,
    physicsRef,
    startAutoNav,
    stopTour,
    unlockAchievement,
    setNexusMessage,
  ]);

  useFrame((_, delta) => {
    if (activeStation) return; // Pause robot movement while modal is open

    const k = keysRef.current;
    let forward = (k['KeyW'] || k['ArrowUp'] ? 1 : 0) - (k['KeyS'] || k['ArrowDown'] ? 1 : 0);
    let right = (k['KeyD'] || k['ArrowRight'] ? 1 : 0) - (k['KeyA'] || k['ArrowLeft'] ? 1 : 0);
    if (Math.abs(joystickRef.current.x) > 0.1 || Math.abs(joystickRef.current.y) > 0.1) {
      right = joystickRef.current.x;
      forward = joystickRef.current.y;
    }

    const manualActive = Math.abs(forward) > 0.05 || Math.abs(right) > 0.05;
    if (manualActive) {
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        unlockAchievement('first-steps');
      }
      if (autoNavTarget) {
        cancelAutoNav();
        if (tourActive) stopTour();
      }
    }

    let input = {
      forward,
      right,
      boost: Boolean(k['ShiftLeft'] || k['ShiftRight'] || boostBtnRef.current),
      lift: Boolean(k['Space']),
    };

    // Autonomous A* path following when no manual input
    if (!manualActive && autoNavPath.length > 0 && waypointIdxRef.current < autoNavPath.length) {
      const wp = autoNavPath[waypointIdxRef.current];
      const dx = wp[0] - physicsRef.current.x;
      const dz = wp[2] - physicsRef.current.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.85) {
        waypointIdxRef.current += 1;
        if (waypointIdxRef.current >= autoNavPath.length) {
          const arrivedTarget = autoNavTarget;
          cancelAutoNav();
          if (tourActive) {
            setTourIndex(tourIndex + 1);
          } else if (arrivedTarget) {
            openStation(arrivedTarget);
          }
        }
      } else {
        // Convert world vector to camera-relative input
        const yaw = cameraYawRef.current;
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        const dirX = dx / dist;
        const dirZ = dz / dist;
        input = {
          right: dirX * cosY - dirZ * sinY,
          forward: -(dirX * sinY + dirZ * cosY),
          boost: dist > 6,
          lift: false,
        };
      }
    }

    physicsRef.current = stepRobotPhysics(
      physicsRef.current,
      input,
      delta,
      cameraYawRef.current,
    );

    const nearest = findNearestStation(physicsRef.current.x, physicsRef.current.z);
    const nextId = nearest?.id ?? null;
    if (nextId !== lastNearestRef.current) {
      lastNearestRef.current = nextId;
      if (nextId !== nearestStation) {
        setNearestStation(nextId);
      }
    }

    tickTimerRef.current += delta;
    if (tickTimerRef.current > 0.25) {
      tickTimerRef.current = 0;
      onPositionTick([physicsRef.current.x, physicsRef.current.y, physicsRef.current.z]);
    }
  });

  return null;
}

interface AILabSceneProps {
  physicsRef: React.MutableRefObject<RobotPhysicsState>;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  boostBtnRef: React.MutableRefObject<boolean>;
  onPositionTick: (pos: [number, number, number]) => void;
}

export default function AILabScene({
  physicsRef,
  joystickRef,
  boostBtnRef,
  onPositionTick,
}: AILabSceneProps) {
  const quality = useLabStore((s) => s.quality);
  const batterySaver = useLabStore((s) => s.batterySaver);
  const nearestStation = useLabStore((s) => s.nearestStation);
  const activeStation = useLabStore((s) => s.activeStation);
  const mapOpen = useLabStore((s) => s.mapOpen);
  const visitedStations = useLabStore((s) => s.visitedStations);
  const autoNavPath = useLabStore((s) => s.autoNavPath);
  const nexusMessage = useLabStore((s) => s.nexusMessage);
  const danceTriggerCount = useLabStore((s) => s.danceTriggerCount);
  const openStation = useLabStore((s) => s.openStation);
  const startAutoNav = useLabStore((s) => s.startAutoNav);
  const setMapOpen = useLabStore((s) => s.setMapOpen);
  const markPortalFound = useLabStore((s) => s.markPortalFound);
  const triggerDance = useLabStore((s) => s.triggerDance);
  const setNexusMessage = useLabStore((s) => s.setNexusMessage);

  const keysRef = useRef<Record<string, boolean>>({});
  const cameraYawRef = useRef(0);
  const zoomRef = useRef(13.5);
  const [tabHidden, setTabHidden] = useState(false);

  const resolvedQuality: 'low' | 'medium' | 'high' =
    batterySaver || quality === 'low'
      ? 'low'
      : quality === 'high'
        ? 'high'
        : typeof window !== 'undefined' && window.innerWidth < 768
          ? 'low'
          : 'medium';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'KeyE' && nearestStation && !activeStation) {
        openStation(nearestStation);
      } else if (e.code === 'KeyM') {
        setMapOpen(!useLabStore.getState().mapOpen);
      } else if (e.code === 'KeyR') {
        physicsRef.current = createInitialRobotState();
        cameraYawRef.current = 0;
        zoomRef.current = 13.5;
        setNexusMessage('Returned to Central Command.');
      } else if (e.code === 'KeyF' && nearestStation) {
        openStation(nearestStation);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onVis = () => setTabHidden(document.hidden);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [nearestStation, activeStation, openStation, setMapOpen, physicsRef, setNexusMessage]);

  const focusedStationObj = activeStation ? getStationById(activeStation) : null;

  return (
    <Canvas
      shadows={resolvedQuality !== 'low'}
      dpr={resolvedQuality === 'low' ? 1 : [1, 1.5]}
      frameloop={tabHidden ? 'never' : 'always'}
      camera={{ position: [0, 11, 16], fov: 46 }}
      gl={{ antialias: resolvedQuality !== 'low', powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <color attach="background" args={['#050B08']} />
      <fog attach="fog" args={['#050B08', 24, 54]} />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[14, 22, 12]}
        intensity={1.35}
        color="#D8FFC9"
        castShadow={resolvedQuality !== 'low'}
      />
      <pointLight position={[0, 6, 0]} intensity={1.8} color="#A3FF85" />
      <pointLight position={[-12, 5, -14]} intensity={1.2} color="#D4AF64" />

      <SimulationController
        physicsRef={physicsRef}
        keysRef={keysRef}
        joystickRef={joystickRef}
        boostBtnRef={boostBtnRef}
        cameraYawRef={cameraYawRef}
        onPositionTick={onPositionTick}
      />

      <LabCameraRig
        physicsRef={physicsRef}
        cameraYawRef={cameraYawRef}
        zoomRef={zoomRef}
        focusedTarget={focusedStationObj ? focusedStationObj.position : null}
      />

      <Campus
        quality={resolvedQuality}
        nearestStation={nearestStation}
        visitedStations={visitedStations}
        hideLabels={Boolean(activeStation || mapOpen)}
        onInteractStation={(id) => openStation(id)}
        onGroundClick={(pt) => {
          const p = physicsRef.current;
          const path = computeAStarPath([p.x, p.y, p.z], pt);
          startAutoNav('central-command', path);
        }}
        onEasterEggPortal={() => {
          markPortalFound();
          triggerDance();
          setNexusMessage('Secret Emerald Portal discovered! NEXUS dance mode activated.');
        }}
      />

      {/* Illuminated A* Path Preview */}
      {autoNavPath.length >= 2 && (
        <Line
          points={autoNavPath.map((pt) => new THREE.Vector3(pt[0], 0.14, pt[2]))}
          color="#A3FF85"
          lineWidth={2.5}
          transparent
          opacity={0.75}
        />
      )}

      <NexusRobot
        physicsRef={physicsRef}
        speechBubble={activeStation || mapOpen ? null : nexusMessage}
        danceCount={danceTriggerCount}
      />
    </Canvas>
  );
}
