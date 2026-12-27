import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface EnergyStreamProps {
  points: [number, number, number][];
  colorA: string;
  colorB: string;
  radius?: number;
  filamentOffsets?: [number, number, number][];
  progress?: number;
}

const STREAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STREAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float reveal = smoothstep(uProgress + 0.08, uProgress - 0.04, vUv.x);
    float flow = 0.55 + 0.45 * sin(vUv.x * 26.0 - uTime * 2.2);
    float pulse = 0.75 + 0.25 * sin(vUv.x * 8.0 - uTime * 1.1);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.9, vUv.x) * 0.7 + 0.3 * flow);
    float alpha = reveal * (0.38 + 0.62 * flow * pulse) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function EnergyStream({
  points,
  colorA,
  colorB,
  radius = 0.045,
  filamentOffsets = [
    [0, 0, 0],
    [0.06, 0.04, 0],
    [-0.05, -0.04, 0],
  ],
  progress = 1,
}: EnergyStreamProps) {
  const materialsRef = useRef<THREE.ShaderMaterial[]>([]);

  const { geometries, materials } = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    const mats: THREE.ShaderMaterial[] = [];

    filamentOffsets.forEach((offset, idx) => {
      const shifted = points.map(
        (p) => new THREE.Vector3(p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]),
      );
      const curve = new THREE.CatmullRomCurve3(shifted, false, 'catmullrom', 0.5);
      const geo = new THREE.TubeGeometry(curve, 120, idx === 0 ? radius : radius * 0.52, 8, false);
      const mat = new THREE.ShaderMaterial({
        vertexShader: STREAM_VERTEX,
        fragmentShader: STREAM_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: idx * 1.7 },
          uProgress: { value: progress },
          uColorA: { value: new THREE.Color(colorA) },
          uColorB: { value: new THREE.Color(colorB) },
          uOpacity: { value: idx === 0 ? 0.92 : 0.48 },
        },
      });
      geos.push(geo);
      mats.push(mat);
    });

    return { geometries: geos, materials: mats };
  }, [points, colorA, colorB, radius, filamentOffsets, progress]);

  materialsRef.current = materials;

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((_, delta) => {
    materialsRef.current.forEach((mat) => {
      mat.uniforms.uTime.value += delta;
      mat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        mat.uniforms.uProgress.value,
        progress,
        0.1,
      );
    });
  });

  return (
    <group>
      {geometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={materials[idx]} />
      ))}
    </group>
  );
}
