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

export function VisionEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const count = quality === 'high' ? 140 : quality === 'medium' ? 90 : 50;

  const { geometry, lineGeo } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.6 + (i % 4) * 0.25;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const lGeo = new THREE.BufferGeometry();
    const linePts: number[] = [];
    for (let i = 0; i < Math.min(21, count - 1); i++) {
      linePts.push(
        positions[i * 3],
        positions[i * 3 + 1],
        positions[i * 3 + 2],
        positions[(i + 1) * 3],
        positions[(i + 1) * 3 + 1],
        positions[(i + 1) * 3 + 2],
      );
    }
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
    return { geometry: geo, lineGeo: lGeo };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      lineGeo.dispose();
    };
  }, [geometry, lineGeo]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    const speed = dimmed ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.1 * speed + pointer.x * 0.15;
      groupRef.current.rotation.x = pointer.y * 0.08;
    }
  });

  const opacityScale = dimmed ? 0.35 : 1;

  return (
    <group ref={groupRef} position={[0, 0, -2.5]}>
      <points geometry={geometry}>
        <pointsMaterial
          color={preset.primaryColor}
          size={0.07}
          transparent
          opacity={0.62 * opacityScale}
          sizeAttenuation
        />
      </points>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color={preset.secondaryColor} transparent opacity={0.28 * opacityScale} />
      </lineSegments>
      <mesh>
        <boxGeometry args={[4.4, 3.2, 4.4]} />
        <meshBasicMaterial color={preset.accentColor} wireframe transparent opacity={0.08 * opacityScale} />
      </mesh>
    </group>
  );
}
