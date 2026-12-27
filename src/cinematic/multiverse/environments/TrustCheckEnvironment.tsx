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

export function TrustCheckEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const scanPlaneRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const count = quality === 'high' ? 220 : quality === 'medium' ? 130 : 70;

  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 6;
      const radius = 2.4 + (i % 7) * 0.48;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = ((i % 15) - 7) * 0.38;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 2.2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
    };
  }, [particleGeo]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    const speed = dimmed ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.08 * speed + pointer.x * 0.14;
      groupRef.current.rotation.x = pointer.y * 0.08;
    }
    if (scanPlaneRef.current) {
      scanPlaneRef.current.position.y = Math.sin(t * 0.9 * speed) * 1.9;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y = -t * 0.05 * speed;
    }
  });

  const opacityScale = dimmed ? 0.35 : 1;

  return (
    <group ref={groupRef} position={[0, 0, -2.5]}>
      {/* Forensic wireframe icosahedron */}
      <mesh rotation={[0.4, 0.2, 0]}>
        <icosahedronGeometry args={[2.3, 1]} />
        <meshBasicMaterial
          color={preset.primaryColor}
          wireframe
          transparent
          opacity={0.14 * opacityScale}
        />
      </mesh>

      {/* Reticle rings */}
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[3.4, 0.014, 12, 84]} />
        <meshBasicMaterial color={preset.accentColor} transparent opacity={0.28 * opacityScale} />
      </mesh>
      <mesh rotation={[Math.PI / 2.8, 0.4, 0]}>
        <torusGeometry args={[4.1, 0.01, 12, 84]} />
        <meshBasicMaterial color={preset.secondaryColor} transparent opacity={0.18 * opacityScale} />
      </mesh>

      {/* Sweeping forensic scan plane */}
      <mesh ref={scanPlaneRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 3.6, 48]} />
        <meshBasicMaterial
          color={preset.primaryColor}
          side={THREE.DoubleSide}
          transparent
          opacity={0.12 * opacityScale}
        />
      </mesh>

      <points ref={pointsRef} geometry={particleGeo}>
        <pointsMaterial
          color={preset.secondaryColor}
          size={0.045}
          transparent
          opacity={0.55 * opacityScale}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
