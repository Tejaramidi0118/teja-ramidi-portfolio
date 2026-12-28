import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';

interface MilestoneNodeProps {
  position: [number, number, number];
  label: string;
  step: string;
  theme: 'gold' | 'transition' | 'emerald' | 'convergence';
  isActive: boolean;
  isVisited: boolean;
  onSelect: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

export function MilestoneNode({
  position,
  label,
  step,
  theme,
  isActive,
  isVisited,
  onSelect,
  onHoverChange,
}: MilestoneNodeProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const primaryColor =
    theme === 'gold' ? '#D4AF64' : theme === 'transition' ? '#A3FF85' : '#36D67A';
  const emissiveColor = isActive || hovered ? '#A3FF85' : primaryColor;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (isActive ? 0.9 : 0.35);
      const targetScale = isActive ? 1.28 + Math.sin(t * 3) * 0.08 : hovered ? 1.18 : isVisited ? 0.88 : 0.95;
      coreRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.5;
      ringRef.current.rotation.x = Math.sin(t * 0.6) * 0.35;
    }
  });

  return (
    <group position={position}>
      {/* Interactive Core Node */}
      <mesh
        ref={coreRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHoverChange?.(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHoverChange?.(false);
          document.body.style.cursor = '';
        }}
      >
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color={emissiveColor}
          emissive={emissiveColor}
          emissiveIntensity={isActive ? 1.8 : hovered ? 1.4 : isVisited ? 0.45 : 0.8}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      {/* Orbital Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.42, 0.015, 12, 48]} />
        <meshStandardMaterial
          color={theme === 'gold' ? '#D4AF64' : '#A3FF85'}
          emissive={theme === 'gold' ? '#D4AF64' : '#A3FF85'}
          emissiveIntensity={isActive || hovered ? 1.2 : 0.4}
          transparent
          opacity={isActive ? 0.9 : isVisited ? 0.35 : 0.6}
        />
      </mesh>

      {/* Subtle Hover Label */}
      {hovered && !isActive && (
        <Html center position={[0, 0.65, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-lg border border-[#A3FF85]/50 bg-[#050B08]/95 px-2.5 py-1 font-mono-tech text-[10px] text-[#D8FFC9] shadow-lg">
            {step} · {label.split('—')[1]?.trim() ?? label}
          </div>
        </Html>
      )}
    </group>
  );
}
