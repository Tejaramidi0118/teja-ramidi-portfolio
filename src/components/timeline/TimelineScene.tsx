import { Float } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { timelineMilestones } from '../../data/timeline';
import { EnergyStream } from './EnergyStream';
import { MilestoneNode } from './MilestoneNode';
import { TimelineBranch } from './TimelineBranch';
import { TimelineCamera } from './TimelineCamera';
import { TimelineParticles } from './TimelineParticles';

interface TimelineSceneProps {
  activeIndex: number;
  isFinale: boolean;
  onSelectMilestone: (index: number) => void;
}

function ConvergenceCore({ active }: { active: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.45;
      meshRef.current.rotation.x += delta * 0.15;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.3;
    }
  });

  return (
    <Float speed={1.5} floatIntensity={0.4}>
      <group position={[0, 0.2, -39]}>
        <mesh ref={meshRef}>
          <icosahedronGeometry args={[0.75, 0]} />
          <meshPhysicalMaterial
            color="#087443"
            emissive="#A3FF85"
            emissiveIntensity={active ? 1.15 : 0.45}
            roughness={0.15}
            metalness={0.25}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={ringRef} rotation={[0.8, 0.3, 0]}>
          <torusGeometry args={[1.3, 0.02, 16, 72]} />
          <meshStandardMaterial
            color="#D4AF64"
            emissive="#D4AF64"
            emissiveIntensity={active ? 1.1 : 0.4}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>
    </Float>
  );
}

export default function TimelineScene({
  activeIndex,
  isFinale,
  onSelectMilestone,
}: TimelineSceneProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('resize', check);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const primaryPoints = useMemo<[number, number, number][]>(
    () => [
      [0, 0.2, 2],
      ...timelineMilestones.map((m) => m.position),
      [0, 0.2, -39],
    ],
    [],
  );

  // Branch paths forking off Milestones 03, 04, 05 and converging at -39
  const mlBranch = useMemo<[number, number, number][]>(
    () => [
      [-1.2, 0.45, -14],
      [0.6, 1.1, -17.5],
      [1.8, 0.9, -21],
      [2.2, 1.4, -27],
      [0.9, 0.7, -34],
      [0, 0.2, -39],
    ],
    [],
  );

  const advBranch = useMemo<[number, number, number][]>(
    () => [
      [-1.2, 0.45, -14],
      [-2.1, -0.1, -20],
      [-1.6, -0.4, -28],
      [-1.2, -0.8, -33],
      [0, 0.2, -39],
    ],
    [],
  );

  const genAiBranch = useMemo<[number, number, number][]>(
    () => [
      [1.8, 0.9, -21],
      [0.8, -0.6, -26],
      [-0.4, -0.2, -31],
      [0, 0.15, -35],
      [0, 0.2, -39],
    ],
    [],
  );

  const progress = isFinale ? 1 : Math.min(1, (activeIndex + 1.2) / timelineMilestones.length);
  const targetPos: [number, number, number] = isFinale
    ? [0, 0.2, -39]
    : (timelineMilestones[activeIndex]?.position ?? [0, 0.2, 0]);

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={tabHidden ? 'never' : 'always'}
      camera={{ position: [0, 0.6, 5.2], fov: 46 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <fog attach="fog" args={['#050B08', 6, 26]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 4, 4]} intensity={1.8} color="#D4AF64" />
      <pointLight position={[-3, -2, -16]} intensity={2.0} color="#36D67A" />
      <pointLight position={[0, 2, -36]} intensity={2.4} color="#A3FF85" />

      <TimelineCamera targetPosition={targetPos} />

      {/* Golden Primary Timeline */}
      <EnergyStream
        points={primaryPoints}
        colorA="#D4AF64"
        colorB="#A3FF85"
        radius={0.052}
        progress={progress}
      />

      {/* Emerald Technical Branches */}
      <TimelineBranch
        points={mlBranch}
        highlighted={activeIndex === 3 || hoveredIdx === 3}
        progress={activeIndex >= 2 ? 1 : 0.15}
      />
      <TimelineBranch
        points={advBranch}
        highlighted={activeIndex === 4 || hoveredIdx === 4}
        progress={activeIndex >= 3 ? 1 : 0.05}
      />
      <TimelineBranch
        points={genAiBranch}
        highlighted={activeIndex === 5 || hoveredIdx === 5 || isFinale}
        progress={activeIndex >= 4 || isFinale ? 1 : 0.05}
      />

      {/* Interactive Milestone Nodes */}
      {timelineMilestones.map((m, idx) => (
        <MilestoneNode
          key={m.id}
          position={m.position}
          label={m.label}
          step={m.step}
          theme={m.theme}
          isActive={!isFinale && idx === activeIndex}
          isVisited={isFinale || idx < activeIndex}
          onSelect={() => onSelectMilestone(idx)}
          onHoverChange={(h) => setHoveredIdx(h ? idx : null)}
        />
      ))}

      <ConvergenceCore active={isFinale || activeIndex === 5} />
      <TimelineParticles curvePoints={primaryPoints} isMobile={isMobile} />
    </Canvas>
  );
}
