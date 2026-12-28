import { Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

export function CentralPlaza() {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.55;
      coreRef.current.rotation.x += delta * 0.18;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.35;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Stepped Metallic Platform */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.8, 0.16, 48]} />
        <meshStandardMaterial color="#0D1E14" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <cylinderGeometry args={[2.6, 2.9, 0.08, 48]} />
        <meshStandardMaterial color="#122B1C" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Golden Concentric Trim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.23, 0]}>
        <ringGeometry args={[2.45, 2.55, 64]} />
        <meshStandardMaterial color="#D4AF64" emissive="#D4AF64" emissiveIntensity={0.65} />
      </mesh>

      {/* Floating Emerald Energy Core / TR Hologram */}
      <Float speed={1.8} floatIntensity={0.35}>
        <group position={[0, 2.05, 0]}>
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.62, 0]} />
            <meshPhysicalMaterial
              color="#087443"
              emissive="#A3FF85"
              emissiveIntensity={0.9}
              roughness={0.15}
              metalness={0.2}
              clearcoat={1}
            />
          </mesh>
          <mesh ref={ringRef} rotation={[1.1, 0.3, 0]}>
            <torusGeometry args={[1.05, 0.02, 12, 64]} />
            <meshStandardMaterial
              color="#D4AF64"
              emissive="#D4AF64"
              emissiveIntensity={0.95}
            />
          </mesh>
        </group>
      </Float>

      {/* Surrounding Directory Pylons */}
      {[0, 1, 2, 3].map((idx) => {
        const angle = (idx * Math.PI) / 2 + Math.PI / 4;
        return (
          <group
            key={idx}
            position={[Math.cos(angle) * 3.5, 0.55, Math.sin(angle) * 3.5]}
            rotation={[0, -angle, 0]}
          >
            <mesh>
              <boxGeometry args={[0.25, 0.9, 0.25]} />
              <meshStandardMaterial color="#102519" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[0.3, 0.08, 0.3]} />
              <meshStandardMaterial color="#A3FF85" emissive="#A3FF85" emissiveIntensity={1.1} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
