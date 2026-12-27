import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { AdaptiveQualityLevel } from '../../shared/useAdaptiveQuality';
import type { UniversePreset } from '../presets/universePresets';

interface EnvironmentProps {
  preset: UniversePreset;
  quality: AdaptiveQualityLevel;
  dimmed: boolean;
}

export function LifeOSEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const nodeCount = quality === 'high' ? 14 : quality === 'medium' ? 10 : 6;
  const nodes = useMemo(() => {
    return Array.from({ length: nodeCount }, (_, i) => {
      const a = (i / nodeCount) * Math.PI * 2;
      const r = 2.6 + (i % 3) * 0.55;
      return [Math.cos(a) * r, Math.sin(a * 2) * 0.6, Math.sin(a) * r] as const;
    });
  }, [nodeCount]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    const speed = dimmed ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.08 * speed + pointer.x * 0.14;
      groupRef.current.rotation.x = pointer.y * 0.08;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.18 * speed;
    if (ring2Ref.current) ring2Ref.current.rotation.x = -t * 0.14 * speed;
  });

  const opacityScale = dimmed ? 0.35 : 1;

  return (
    <group ref={groupRef} position={[0, 0, -2.6]}>
      <mesh>
        <octahedronGeometry args={[0.95, 0]} />
        <meshBasicMaterial color={preset.primaryColor} wireframe transparent opacity={0.28 * opacityScale} />
      </mesh>
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[2.7, 0.015, 10, 72]} />
        <meshBasicMaterial color={preset.secondaryColor} transparent opacity={0.28 * opacityScale} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, 0.5, 0]}>
        <torusGeometry args={[3.5, 0.012, 10, 72]} />
        <meshBasicMaterial color={preset.primaryColor} transparent opacity={0.2 * opacityScale} />
      </mesh>
      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? preset.primaryColor : preset.secondaryColor}
            transparent
            opacity={0.7 * opacityScale}
          />
        </mesh>
      ))}
    </group>
  );
}
