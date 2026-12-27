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

export function DroneEnvironment({ preset, quality, dimmed }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-4, -0.6, -1),
          new THREE.Vector3(-1.8, 0.9, -2.5),
          new THREE.Vector3(0.5, -0.2, -3.2),
          new THREE.Vector3(2.8, 1.1, -2.2),
          new THREE.Vector3(4.5, 0.1, -1.5),
        ],
        false,
      ),
    [],
  );

  const tubeGeo = useMemo(() => {
    const segments = quality === 'low' ? 32 : 64;
    return new THREE.TubeGeometry(curve, segments, 0.022, 6, false);
  }, [curve, quality]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    const speed = dimmed ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y = pointer.x * 0.1;
      groupRef.current.rotation.x = pointer.y * 0.06;
    }
    if (beaconRef.current) {
      const u = (t * 0.16 * speed) % 1;
      const pos = curve.getPointAt(u);
      beaconRef.current.position.copy(pos);
    }
  });

  const opacityScale = dimmed ? 0.35 : 1;

  return (
    <group ref={groupRef}>
      {/* Terrain grid plane */}
      <mesh position={[0, -2.1, -3]} rotation={[-Math.PI / 2.1, 0, 0]}>
        <planeGeometry args={[16, 12, 18, 14]} />
        <meshBasicMaterial color={preset.secondaryColor} wireframe transparent opacity={0.1 * opacityScale} />
      </mesh>
      {/* Flight corridor spline */}
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial color={preset.primaryColor} transparent opacity={0.42 * opacityScale} />
      </mesh>
      {/* Moving waypoint beacon */}
      <mesh ref={beaconRef}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshBasicMaterial color={preset.accentColor} transparent opacity={0.88 * opacityScale} />
      </mesh>
    </group>
  );
}
