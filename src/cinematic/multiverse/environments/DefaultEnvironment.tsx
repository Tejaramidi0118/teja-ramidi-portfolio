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

export function DefaultEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const count = quality === 'high' ? 180 : quality === 'medium' ? 110 : 60;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 8;
      const r = 1.8 + (i % 9) * 0.42;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = ((i % 13) - 6) * 0.42;
      positions[i * 3 + 2] = Math.sin(a) * r - 2.4;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    const speed = dimmed ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.05 * speed + pointer.x * 0.12;
      groupRef.current.rotation.x = pointer.y * 0.06;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y = -t * 0.04 * speed;
    }
  });

  const opacityScale = dimmed ? 0.35 : 1;

  return (
    <group ref={groupRef}>
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          color={preset.primaryColor}
          size={0.052}
          transparent
          opacity={0.52 * opacityScale}
          sizeAttenuation
        />
      </points>
      <mesh position={[0, 0, -2.6]} rotation={[Math.PI / 2.3, 0.2, 0]}>
        <torusGeometry args={[3.1, 0.012, 10, 72]} />
        <meshBasicMaterial color={preset.secondaryColor} transparent opacity={0.2 * opacityScale} />
      </mesh>
    </group>
  );
}
