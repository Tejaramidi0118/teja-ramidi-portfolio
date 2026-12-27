import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface TimelineParticlesProps {
  curvePoints: [number, number, number][];
  isMobile: boolean;
}

export function TimelineParticles({ curvePoints, isMobile }: TimelineParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const count = isMobile ? 90 : 180;

  const { geometry, material, speeds, offsets } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      curvePoints.map((p) => new THREE.Vector3(...p)),
      false,
      'catmullrom',
      0.5,
    );

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const off = new Float32Array(count);

    const gold = new THREE.Color('#D4AF64');
    const emerald = new THREE.Color('#A3FF85');

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const pt = curve.getPointAt(t);
      const spread = 1.6;
      positions[i * 3] = pt.x + (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = pt.y + (Math.random() - 0.5) * spread;
      positions[i * 3 + 2] = pt.z + (Math.random() - 0.5) * 2.0;

      const c = t < 0.38 ? gold : emerald;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      spd[i] = 0.25 + Math.random() * 0.45;
      off[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: isMobile ? 0.06 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return { geometry: geo, material: mat, speeds: spd, offsets: off };
  }, [curvePoints, count, isMobile]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const y = pos.getY(i);
      pos.setY(i, y + Math.sin(t * speeds[i] + offsets[i]) * 0.0018);
    }
    pos.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
