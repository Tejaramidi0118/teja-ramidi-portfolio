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

export function PhysioGraphEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const count = quality === 'high' ? 220 : quality === 'medium' ? 130 : 75;

  const { geometry, baseX } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const xs = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = ((i / count) - 0.5) * 11;
      const lane = (i % 3) - 1;
      positions[i * 3] = x;
      positions[i * 3 + 1] = lane * 1.1;
      positions[i * 3 + 2] = -2.5 - Math.abs(lane) * 0.6;
      xs[i] = x;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, baseX: xs };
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
      groupRef.current.rotation.y = pointer.x * 0.1;
      groupRef.current.rotation.x = pointer.y * 0.06;
    }
    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const lane = (i % 3) - 1;
        const x = baseX[i];
        const y = lane * 1.1 + Math.sin(x * 1.2 + t * 1.4 * speed + lane) * 0.35;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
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
          opacity={0.56 * opacityScale}
          sizeAttenuation
        />
      </points>
      <mesh position={[0, 0, -3.5]} rotation={[0.2, 0.3, 0]}>
        <torusGeometry args={[3.2, 0.012, 10, 80]} />
        <meshBasicMaterial color={preset.secondaryColor} transparent opacity={0.18 * opacityScale} />
      </mesh>
    </group>
  );
}
