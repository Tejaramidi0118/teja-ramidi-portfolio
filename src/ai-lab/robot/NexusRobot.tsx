import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { RobotPhysicsState } from '../physics/HoverPhysics';

interface NexusRobotProps {
  physicsRef: React.MutableRefObject<RobotPhysicsState>;
  speechBubble: string | null;
  danceCount: number;
}

export function NexusRobot({ physicsRef, speechBubble, danceCount }: NexusRobotProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const thrusterRef = useRef<THREE.Mesh>(null);
  const antennaRef = useRef<THREE.Mesh>(null);
  const lastDanceRef = useRef(0);
  const danceTimerRef = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const p = physicsRef.current;

    if (danceCount !== lastDanceRef.current) {
      lastDanceRef.current = danceCount;
      danceTimerRef.current = 2.2;
    }
    if (danceTimerRef.current > 0) {
      danceTimerRef.current = Math.max(0, danceTimerRef.current - delta);
    }

    if (rootRef.current) {
      rootRef.current.position.set(p.x, p.y, p.z);
      rootRef.current.rotation.y = p.yaw + (danceTimerRef.current > 0 ? Math.sin(t * 14) * 0.5 : 0);
    }

    if (bodyRef.current) {
      const hoverBob = Math.sin(t * 2.6) * 0.08 + (danceTimerRef.current > 0 ? Math.abs(Math.sin(t * 10)) * 0.25 : 0);
      bodyRef.current.position.y = 0.72 + hoverBob;
      bodyRef.current.rotation.x = p.pitch;
      bodyRef.current.rotation.z = p.roll;
    }

    // Periodic eye blink
    const blinkCycle = t % 4.2;
    const eyeScaleY = blinkCycle > 4.05 ? 0.12 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    // Thruster intensity
    if (thrusterRef.current) {
      const mat = thrusterRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = p.isBoosting ? 2.4 : 1.1 + Math.sin(t * 6) * 0.2;
    }

    // Antenna sway
    if (antennaRef.current) {
      antennaRef.current.rotation.z = Math.sin(t * 3.1) * 0.12 - p.roll * 0.5;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Ground Shadow / Hover Glow Disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.52, 24]} />
        <meshBasicMaterial color="#36D67A" transparent opacity={0.22} />
      </mesh>

      <group ref={bodyRef} position={[0, 0.72, 0]}>
        {/* Rounded White Ceramic Torso */}
        <mesh castShadow>
          <capsuleGeometry args={[0.32, 0.22, 8, 16]} />
          <meshStandardMaterial color="#F2FFF3" roughness={0.25} metalness={0.15} />
        </mesh>

        {/* Golden Collar Detail */}
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.028, 8, 24]} />
          <meshStandardMaterial color="#D4AF64" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Black Glass Faceplate */}
        <mesh position={[0, 0.26, 0.14]}>
          <boxGeometry args={[0.46, 0.26, 0.26]} />
          <meshStandardMaterial color="#050B08" roughness={0.12} metalness={0.8} />
        </mesh>

        {/* Expressive Emerald Digital Eyes */}
        <mesh ref={leftEyeRef} position={[-0.1, 0.27, 0.28]}>
          <boxGeometry args={[0.09, 0.08, 0.02]} />
          <meshStandardMaterial color="#A3FF85" emissive="#A3FF85" emissiveIntensity={1.8} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.1, 0.27, 0.28]}>
          <boxGeometry args={[0.09, 0.08, 0.02]} />
          <meshStandardMaterial color="#A3FF85" emissive="#A3FF85" emissiveIntensity={1.8} />
        </mesh>

        {/* Articulated Side Arms */}
        <mesh position={[-0.4, 0.02, 0]} rotation={[0, 0, 0.25]}>
          <capsuleGeometry args={[0.065, 0.22, 6, 10]} />
          <meshStandardMaterial color="#102519" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0.4, 0.02, 0]} rotation={[0, 0, -0.25]}>
          <capsuleGeometry args={[0.065, 0.22, 6, 10]} />
          <meshStandardMaterial color="#102519" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Retractable Antenna */}
        <mesh ref={antennaRef} position={[0, 0.52, -0.02]}>
          <cylinderGeometry args={[0.015, 0.02, 0.28, 8]} />
          <meshStandardMaterial color="#D4AF64" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.68, -0.02]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#A3FF85" emissive="#A3FF85" emissiveIntensity={1.6} />
        </mesh>

        {/* Glowing Emerald Hover Thruster */}
        <mesh ref={thrusterRef} position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.05, 10, 24]} />
          <meshStandardMaterial color="#36D67A" emissive="#A3FF85" emissiveIntensity={1.2} />
        </mesh>

        {/* Short Contextual Speech Bubble */}
        {speechBubble && (
          <Html center position={[0, 1.05, 0]} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
            <div className="w-max max-w-[220px] rounded-xl border border-[#A3FF85]/45 bg-[#050B08]/92 px-3 py-1.5 text-center text-[11px] leading-snug text-[#D8FFC9] shadow-xl backdrop-blur-md">
              {speechBubble}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
