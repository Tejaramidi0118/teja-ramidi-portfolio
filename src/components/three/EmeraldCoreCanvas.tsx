import { Float, Line, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function NeuralRing({
  radius,
  tilt,
  speed,
  color,
  opacity = 0.55,
}: {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  color: string;
  opacity?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * speed;
  });

  return (
    <mesh ref={ref} rotation={tilt}>
      <torusGeometry args={[radius, 0.014, 16, 96]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.75}
        transparent
        opacity={opacity}
        roughness={0.25}
        metalness={0.7}
      />
    </mesh>
  );
}

function NeuralLattice({ nodeCount }: { nodeCount: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const { nodes, edges } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.95 + (i % 3) * 0.22;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi),
        ),
      );
    }

    const segs: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 1.65) {
          segs.push([pts[i], pts[j]]);
        }
      }
    }
    return { nodes: pts, edges: segs };
  }, [nodeCount]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.14;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      state.pointer.y * 0.22,
      0.04,
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      -state.pointer.x * 0.18,
      0.04,
    );
  });

  return (
    <group ref={groupRef}>
      {edges.map(([a, b], idx) => (
        <Line
          key={idx}
          points={[a, b]}
          color={idx % 4 === 0 ? '#D4AF64' : '#36D67A'}
          lineWidth={0.85}
          transparent
          opacity={0.28}
        />
      ))}

      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[idx % 3 === 0 ? 0.052 : 0.036, 12, 12]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? '#D4AF64' : '#A3FF85'}
            emissive={idx % 3 === 0 ? '#D4AF64' : '#A3FF85'}
            emissiveIntensity={1.1}
          />
        </mesh>
      ))}
    </group>
  );
}

function CoreSculpture({ isMobile }: { isMobile: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.28;
      coreRef.current.rotation.x += delta * 0.1;
      const pulse = 1 + Math.sin(t * 1.6) * 0.03;
      coreRef.current.scale.setScalar(pulse);
    }
    if (wireRef.current) {
      wireRef.current.rotation.y -= delta * 0.18;
      wireRef.current.rotation.z += delta * 0.08;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.45}>
      <group>
        {/* Inner Faceted Emerald Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.92, 0]} />
          <meshPhysicalMaterial
            color="#087443"
            emissive="#36D67A"
            emissiveIntensity={0.52}
            roughness={0.14}
            metalness={0.2}
            transmission={0.35}
            thickness={1.2}
            clearcoat={1}
          />
        </mesh>

        {/* Runic Wireframe Cage */}
        <mesh ref={wireRef}>
          <octahedronGeometry args={[1.28, 0]} />
          <meshStandardMaterial
            color="#D4AF64"
            emissive="#D4AF64"
            emissiveIntensity={0.35}
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>

        {/* Orbital Rings */}
        <NeuralRing radius={1.62} tilt={[0.9, 0.3, 0]} speed={0.22} color="#A3FF85" opacity={0.55} />
        <NeuralRing radius={1.88} tilt={[-0.75, 0.55, 0.4]} speed={-0.16} color="#D4AF64" opacity={0.48} />
        <NeuralRing radius={2.15} tilt={[0.2, -0.8, 0.2]} speed={0.11} color="#36D67A" opacity={0.32} />

        {/* Neural Network Lattice */}
        <NeuralLattice nodeCount={isMobile ? 12 : 18} />

        {/* Emerald Energy Particles */}
        <Sparkles
          count={isMobile ? 28 : 55}
          scale={5.2}
          size={isMobile ? 1.8 : 2.3}
          speed={0.35}
          opacity={0.65}
          color="#A3FF85"
        />
      </group>
    </Float>
  );
}

export default function EmeraldCoreCanvas() {
  const [isMobile, setIsMobile] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('resize', check);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={tabHidden ? 'never' : 'always'}
      camera={{ position: [0, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 4, 4]} intensity={2.4} color="#A3FF85" />
      <pointLight position={[-4, -3, 2]} intensity={1.4} color="#D4AF64" />
      <pointLight position={[0, -4, -3]} intensity={1.1} color="#087443" />
      <CoreSculpture isMobile={isMobile} />
    </Canvas>
  );
}
