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

export function EchoMindEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const waveRef = useRef<THREE.Points>(null);

  const count = quality === 'high' ? 260 : quality === 'medium' ? 150 : 80;

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const x = ((i / count) - 0.5) * 11;
      const z = ((i % 9) - 4) * 0.6 - 2;
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = z;
      base[i * 2] = x;
      base[i * 2 + 1] = z;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, basePositions: base };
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
      groupRef.current.rotation.y = pointer.x * 0.12;
      groupRef.current.rotation.x = pointer.y * 0.08;
    }
    if (waveRef.current) {
      const attr = waveRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const x = basePositions[i * 2];
        const z = basePositions[i * 2 + 1];
        const y =
          Math.sin(x * 0.75 + t * 1.15 * speed) * 0.65 +
          Math.cos(z * 1.1 + t * 0.85 * speed) * 0.35;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }
  });

  const opacityScale = dimmed ? 0.35 : 1;

  return (
    <group ref={groupRef} position={[0, -0.2, -2.5]}>
      {/* Harmonic acoustic rings */}
      {[1.8, 2.7, 3.6].map((radius, idx) => (
        <mesh key={radius} rotation={[Math.PI / 2.4 + idx * 0.14, idx * 0.22, 0]}>
          <torusGeometry args={[radius, 0.012, 12, 72]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? preset.primaryColor : preset.secondaryColor}
            transparent
            opacity={(0.24 - idx * 0.04) * opacityScale}
          />
        </mesh>
      ))}

      <points ref={waveRef} geometry={geometry}>
        <pointsMaterial
          color={preset.accentColor}
          size={0.055}
          transparent
          opacity={0.58 * opacityScale}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
