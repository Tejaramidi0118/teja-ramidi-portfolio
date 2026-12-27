import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { AdaptiveQualityLevel } from '../../shared/useAdaptiveQuality';
import type { UniversePreset } from '../presets/universePresets';

interface EnvironmentProps {
  preset: UniversePreset;
  quality: AdaptiveQualityLevel;
  dimmed: boolean;
}

export function StratDeckEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cardsRef = useRef<THREE.Group>(null);

  const cardCount = quality === 'high' ? 8 : quality === 'medium' ? 6 : 4;

  const cardTransforms = useMemo(() => {
    return Array.from({ length: cardCount }, (_, i) => {
      const angle = (i / cardCount) * Math.PI * 2;
      const radius = 3.2 + (i % 2) * 0.6;
      return {
        x: Math.cos(angle) * radius,
        y: ((i % 3) - 1) * 0.7,
        z: Math.sin(angle) * radius - 2.2,
        rotY: -angle + Math.PI / 2,
        rotZ: ((i % 3) - 1) * 0.14,
      };
    });
  }, [cardCount]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    const speed = dimmed ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y = pointer.x * 0.12;
      groupRef.current.rotation.x = pointer.y * 0.08;
    }
    if (cardsRef.current) {
      cardsRef.current.rotation.y = t * 0.1 * speed;
    }
  });

  const opacityScale = dimmed ? 0.35 : 1;

  // Clean up happens automatically for R3F JSX geometries/materials on unmount,
  // and we keep geometry count tiny.
  useEffect(() => () => {}, []);

  return (
    <group ref={groupRef} position={[0, 0, -2]}>
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[3.4, 0.015, 10, 72]} />
        <meshBasicMaterial color={preset.primaryColor} transparent opacity={0.28 * opacityScale} />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[2.1, 0.01, 10, 64]} />
        <meshBasicMaterial color={preset.secondaryColor} transparent opacity={0.2 * opacityScale} />
      </mesh>

      <group ref={cardsRef}>
        {cardTransforms.map((c, idx) => (
          <mesh
            key={idx}
            position={[c.x, c.y, c.z]}
            rotation={[0.1, c.rotY, c.rotZ]}
          >
            <planeGeometry args={[0.85, 1.25]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? preset.primaryColor : preset.secondaryColor}
              wireframe
              transparent
              opacity={0.26 * opacityScale}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
