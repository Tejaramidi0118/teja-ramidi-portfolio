import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { CampusStation } from '../data/campusStations';

interface WorkstationBeaconProps {
  station: CampusStation;
  isNearest: boolean;
  isVisited: boolean;
  hideLabel?: boolean;
  onInteract: () => void;
}

export function WorkstationBeacon({
  station,
  isNearest,
  isVisited,
  hideLabel = false,
  onInteract,
}: WorkstationBeaconProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (isNearest ? 1.4 : 0.45);
    }
    if (orbRef.current) {
      orbRef.current.position.y = 1.05 + Math.sin(t * 2.4) * 0.08;
    }
  });

  const [ix, , iz] = station.interactionPoint;

  return (
    <group position={[ix, 0, iz]}>
      {/* Ground Interaction Pad */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
      >
        <ringGeometry args={[0.72, 0.88, 32]} />
        <meshStandardMaterial
          color={isNearest ? '#A3FF85' : isVisited ? '#36D67A' : '#D4AF64'}
          emissive={isNearest ? '#A3FF85' : isVisited ? '#36D67A' : '#D4AF64'}
          emissiveIntensity={isNearest ? 1.5 : 0.55}
        />
      </mesh>

      {/* Pedestal */}
      <mesh
        position={[0, 0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
      >
        <cylinderGeometry args={[0.18, 0.28, 0.8, 12]} />
        <meshStandardMaterial color="#102519" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Floating Beacon Crystal */}
      <mesh ref={orbRef} position={[0, 1.05, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color={isNearest ? '#A3FF85' : station.accentColor}
          emissive={isNearest ? '#A3FF85' : station.accentColor}
          emissiveIntensity={isNearest ? 1.8 : 0.9}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.84, 0]}>
        <torusGeometry args={[0.26, 0.015, 8, 24]} />
        <meshStandardMaterial color="#D4AF64" emissive="#D4AF64" emissiveIntensity={0.8} />
      </mesh>

      {/* Floating Station Label / Interaction Prompt */}
      {!hideLabel && (
        <Html
          center
          position={[0, 1.65, 0]}
          distanceFactor={14}
          zIndexRange={[1, 10]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`whitespace-nowrap rounded-xl border px-3 py-1 text-center backdrop-blur-md transition-all ${
              isNearest
                ? 'border-[#A3FF85] bg-[#050B08]/95 text-[#A3FF85] shadow-[0_0_20px_rgba(163,255,133,0.35)]'
                : 'border-[#25432D] bg-[#050B08]/80 text-[#D8FFC9]'
            }`}
          >
            <p className="font-display text-[11px] font-semibold">{station.name}</p>
            {isNearest && (
              <p className="font-mono-tech text-[9px] tracking-wider text-[#D4AF64] uppercase">
                Press E to explore
              </p>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
