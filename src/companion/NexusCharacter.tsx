import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { usePageVisibility } from '../cinematic/shared/usePageVisibility';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { stepCompanionAnimation } from './NexusAnimations';
import type { NexusControllerState } from './NexusController';
import type { CompanionState } from './NexusStateMachine';
import type { CursorTrackingData } from './hooks/useCursorTracking';

interface NexusMeshProps {
  controllerRef: React.MutableRefObject<NexusControllerState>;
  stateRef: React.MutableRefObject<CompanionState>;
  cursorRef: React.MutableRefObject<CursorTrackingData>;
  dragVxRef: React.MutableRefObject<{ vx: number; vy: number }>;
  accentColor: string;
  reducedMotion: boolean;
}

function NexusMiniMesh({
  controllerRef,
  stateRef,
  cursorRef,
  dragVxRef,
  accentColor,
  reducedMotion,
}: NexusMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const antennaRef = useRef<THREE.Group>(null);
  const thrusterRef = useRef<THREE.Mesh>(null);
  const antennaTipRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const ctrl = controllerRef.current;

    stepCompanionAnimation(
      ctrl,
      {
        state: stateRef.current,
        pointerX: cursorRef.current.nx,
        pointerY: cursorRef.current.ny,
        pointerNear: cursorRef.current.near,
        dragVx: dragVxRef.current.vx,
        reducedMotion,
      },
      t,
      delta,
    );

    if (rootRef.current) {
      rootRef.current.rotation.y = ctrl.bodyYaw;
      const portalScale =
        stateRef.current === 'portal' ? Math.max(0.05, 1 - ctrl.portalProgress * 0.9) : 1;
      rootRef.current.scale.setScalar(portalScale);
    }

    if (bodyRef.current) {
      bodyRef.current.position.y = ctrl.hoverY;
      bodyRef.current.rotation.x = ctrl.bodyPitch;
      bodyRef.current.rotation.z = ctrl.bodyRoll;
    }

    if (headRef.current) {
      headRef.current.rotation.y = ctrl.headYaw;
      headRef.current.rotation.x = ctrl.headPitch;
    }

    if (leftEyeRef.current) {
      leftEyeRef.current.scale.set(ctrl.eyeScaleX, ctrl.eyeScaleY, 1);
      leftEyeRef.current.rotation.z = ctrl.leftEyeTilt;
    }
    if (rightEyeRef.current) {
      rightEyeRef.current.scale.set(ctrl.eyeScaleX, ctrl.eyeScaleY, 1);
      rightEyeRef.current.rotation.z = ctrl.rightEyeTilt;
    }

    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = ctrl.leftArmZ;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = ctrl.rightArmZ + ctrl.rightArmWave;
    }
    if (antennaRef.current) {
      antennaRef.current.rotation.z = ctrl.antennaZ;
    }

    if (thrusterRef.current) {
      const mat = thrusterRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = ctrl.thrusterIntensity;
      mat.emissive.set(accentColor);
      mat.color.set(accentColor);
    }
    if (antennaTipRef.current) {
      const mat = antennaTipRef.current.material as THREE.MeshStandardMaterial;
      mat.emissive.set(accentColor);
      mat.color.set(accentColor);
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.08, 0]}>
      {/* Ground Hover Glow Disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.52, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.22} />
      </mesh>

      <group ref={bodyRef}>
        {/* White Ceramic Torso */}
        <mesh>
          <capsuleGeometry args={[0.32, 0.22, 8, 16]} />
          <meshStandardMaterial color="#F2FFF3" roughness={0.25} metalness={0.15} />
        </mesh>

        {/* Golden Collar Detail */}
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.028, 8, 24]} />
          <meshStandardMaterial color="#D4AF64" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Head / Faceplate + Eyes + Antenna */}
        <group ref={headRef}>
          <mesh position={[0, 0.26, 0.14]}>
            <boxGeometry args={[0.5, 0.3, 0.26]} />
            <meshStandardMaterial color="#050B08" roughness={0.12} metalness={0.8} />
          </mesh>

          <mesh ref={leftEyeRef} position={[-0.11, 0.27, 0.285]}>
            <boxGeometry args={[0.125, 0.115, 0.02]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.11, 0.27, 0.285]}>
            <boxGeometry args={[0.125, 0.115, 0.02]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>

          <group ref={antennaRef} position={[0, 0.52, -0.02]}>
            <mesh>
              <cylinderGeometry args={[0.016, 0.022, 0.26, 8]} />
              <meshStandardMaterial color="#D4AF64" metalness={0.8} />
            </mesh>
            <mesh ref={antennaTipRef} position={[0, 0.15, 0]}>
              <sphereGeometry args={[0.052, 10, 10]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={1.8}
              />
            </mesh>
          </group>
        </group>

        {/* Articulated Shoulder-Pivoted Arms with Bright Ceramic & Accent Bands */}
        <group ref={leftArmRef} position={[-0.38, 0.1, 0]} rotation={[0, 0, 0.28]}>
          <mesh position={[-0.04, -0.1, 0]}>
            <capsuleGeometry args={[0.07, 0.22, 6, 10]} />
            <meshStandardMaterial color="#C8DDD0" metalness={0.45} roughness={0.28} />
          </mesh>
          <mesh position={[-0.04, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.072, 0.016, 8, 16]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.38, 0.1, 0]} rotation={[0, 0, -0.28]}>
          <mesh position={[0.04, -0.1, 0]}>
            <capsuleGeometry args={[0.07, 0.22, 6, 10]} />
            <meshStandardMaterial color="#C8DDD0" metalness={0.45} roughness={0.28} />
          </mesh>
          <mesh position={[0.04, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.072, 0.016, 8, 16]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
          </mesh>
        </group>

        {/* Glowing Hover Thruster */}
        <mesh ref={thrusterRef} position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.05, 10, 24]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

function LowPowerTicker({ active }: { active: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => invalidate(), 150);
    return () => window.clearInterval(id);
  }, [active, invalidate]);
  return null;
}

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

interface NexusCharacterProps extends NexusMeshProps {
  size: number;
  sleeping: boolean;
  lowPower: boolean;
}

export function NexusCharacter({
  size,
  sleeping,
  lowPower,
  accentColor,
  ...meshProps
}: NexusCharacterProps) {
  const isVisible = usePageVisibility();
  const reducedMotion = useReducedMotion();
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    setWebgl(checkWebGL());
  }, []);

  const frameloop = !isVisible ? 'never' : lowPower || reducedMotion ? 'demand' : 'always';

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Subtle contact shadow & thruster glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 h-3 w-12 rounded-full blur-md transition-colors duration-500"
        style={{
          backgroundColor: accentColor,
          opacity: sleeping ? 0.16 : 0.36,
        }}
      />

      {sleeping && (
        <span
          aria-hidden="true"
          className="font-mono-tech pointer-events-none absolute -top-2 right-1 animate-pulse text-[10px] text-[#A3FF85]/80"
        >
          zZ
        </span>
      )}

      {webgl ? (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.16, 2.08], fov: 35 }}
          frameloop={frameloop}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
          style={{ background: 'transparent', width: '100%', height: '100%' }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[2, 3, 3]} intensity={1.35} color="#F2FFF3" />
          <pointLight position={[-1.5, -0.5, 2]} intensity={0.7} color={accentColor} />
          <NexusMiniMesh
            {...meshProps}
            accentColor={accentColor}
            reducedMotion={reducedMotion}
          />
          <LowPowerTicker active={isVisible && (lowPower || reducedMotion)} />
        </Canvas>
      ) : (
        /* Graceful Non-WebGL Fallback */
        <div
          className="flex h-4/5 w-4/5 flex-col items-center justify-center rounded-full border border-[#D4AF64]/60 bg-[#F2FFF3]/95 shadow-lg"
          aria-hidden="true"
        >
          <div className="flex h-5 w-9 items-center justify-center gap-1.5 rounded-md bg-[#050B08]">
            <span className="h-2 w-2 rounded-xs" style={{ backgroundColor: accentColor }} />
            <span className="h-2 w-2 rounded-xs" style={{ backgroundColor: accentColor }} />
          </div>
        </div>
      )}
    </div>
  );
}
