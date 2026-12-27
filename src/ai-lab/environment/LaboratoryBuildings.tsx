import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

function LabBase({
  position,
  accent,
  radius = 3.0,
}: {
  position: [number, number, number];
  accent: string;
  radius?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius + 0.3, 0.24, 24]} />
        <meshStandardMaterial color="#0D1D14" roughness={0.45} metalness={0.65} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]}>
        <ringGeometry args={[radius - 0.12, radius - 0.02, 32]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export function LaboratoryBuildings() {
  const droneRef = useRef<THREE.Group>(null);
  const dishRef = useRef<THREE.Group>(null);
  const cardsRef = useRef<THREE.Group>(null);
  const waveRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const fanRefs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Animated miniature delivery drone takeoff/hover/orbit
    if (droneRef.current) {
      droneRef.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.45;
      droneRef.current.position.x = Math.cos(t * 0.7) * 0.85;
      droneRef.current.position.z = Math.sin(t * 0.7) * 0.85;
      droneRef.current.rotation.y = -t * 0.7;
    }

    // Communication dish slow sweep
    if (dishRef.current) {
      dishRef.current.rotation.y = Math.sin(t * 0.4) * 0.65;
    }

    // StratDeck orbiting cards
    if (cardsRef.current) {
      cardsRef.current.rotation.y += delta * 0.45;
    }

    // EchoMind acoustic wave bars
    if (waveRef.current) {
      waveRef.current.children.forEach((child, idx) => {
        child.scale.y = 0.6 + Math.abs(Math.sin(t * 2.5 + idx * 0.7)) * 1.1;
      });
    }

    // TrustCheck verification scan beam
    if (scanRef.current) {
      scanRef.current.position.y = 1.4 + Math.sin(t * 1.8) * 0.65;
    }

    // MLOps cooling fans
    fanRefs.current.forEach((f) => {
      if (f) f.rotation.z += delta * 5.0;
    });
  });

  return (
    <group>
      {/* 2. NLP LAB (EchoMind) [0, 0, -22] */}
      <group>
        <LabBase position={[0, 0, -22]} accent="#36D67A" />
        <group position={[0, 0.24, -22]}>
          <mesh position={[-1.2, 1.3, 0]}>
            <cylinderGeometry args={[0.25, 0.35, 2.6, 12]} />
            <meshStandardMaterial color="#102519" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[1.2, 1.3, 0]}>
            <cylinderGeometry args={[0.25, 0.35, 2.6, 12]} />
            <meshStandardMaterial color="#102519" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Glass acoustic arch */}
          <mesh position={[0, 2.3, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 2.6, 12]} />
            <meshStandardMaterial color="#143322" metalness={0.6} roughness={0.2} />
          </mesh>
          {/* Animated Waveform Bars */}
          <group ref={waveRef} position={[0, 1.15, 0]}>
            {[-0.6, -0.3, 0, 0.3, 0.6].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]}>
                <boxGeometry args={[0.14, 0.9, 0.14]} />
                <meshStandardMaterial
                  color="#A3FF85"
                  emissive="#36D67A"
                  emissiveIntensity={1.2}
                />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* 3. VERIFICATION LAB (TrustCheck AI & Fake News) [15, 0, -16] */}
      <group>
        <LabBase position={[15, 0, -16]} accent="#A3FF85" />
        <group position={[15, 0.24, -16]} rotation={[0, -Math.PI / 4, 0]}>
          <mesh position={[-1.1, 1.4, 0]}>
            <boxGeometry args={[0.55, 2.8, 1.6]} />
            <meshStandardMaterial color="#102519" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[1.1, 1.4, 0]}>
            <boxGeometry args={[0.55, 2.8, 1.6]} />
            <meshStandardMaterial color="#102519" metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Glass Forensic Screen */}
          <mesh position={[0, 1.45, 0]}>
            <boxGeometry args={[1.6, 1.9, 0.08]} />
            <meshPhysicalMaterial
              color="#0B2216"
              transparent
              opacity={0.65}
              roughness={0.1}
              metalness={0.2}
            />
          </mesh>
          {/* Sweeping Emerald Scan Beam */}
          <mesh ref={scanRef} position={[0, 1.4, 0.08]}>
            <boxGeometry args={[1.55, 0.06, 0.06]} />
            <meshStandardMaterial color="#A3FF85" emissive="#A3FF85" emissiveIntensity={2.0} />
          </mesh>
        </group>
      </group>

      {/* 4. COMPUTER VISION LAB (Sign Language) [22, 0, -2] */}
      <group>
        <LabBase position={[22, 0, -2]} accent="#36D67A" />
        <group position={[22, 0.24, -2]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[1.4, 1.7, 2.5, 8]} />
            <meshStandardMaterial color="#0F2418" metalness={0.7} roughness={0.35} />
          </mesh>
          {/* Optical Lens Aperture */}
          <mesh position={[0, 1.5, 1.35]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.65, 0.12, 12, 32]} />
            <meshStandardMaterial color="#D4AF64" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.5, 1.32]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 0.15, 24]} />
            <meshStandardMaterial color="#36D67A" emissive="#A3FF85" emissiveIntensity={1.1} />
          </mesh>
        </group>
      </group>

      {/* 5. HEALTHCARE AI LAB (PhysioGraph) [18, 0, 14] */}
      <group>
        <LabBase position={[18, 0, 14]} accent="#D4AF64" />
        <group position={[18, 0.24, 14]} rotation={[0, (-Math.PI * 3) / 4, 0]}>
          <mesh position={[0, 1.2, -0.4]}>
            <boxGeometry args={[2.6, 2.4, 1.2]} />
            <meshStandardMaterial color="#102519" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Illuminated Telemetry Screen */}
          <mesh position={[0, 1.45, 0.24]}>
            <boxGeometry args={[2.0, 1.15, 0.06]} />
            <meshStandardMaterial color="#082819" emissive="#36D67A" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 2.55, -0.4]}>
            <boxGeometry args={[1.4, 0.28, 0.8]} />
            <meshStandardMaterial color="#D4AF64" emissive="#D4AF64" emissiveIntensity={0.5} />
          </mesh>
        </group>
      </group>

      {/* 6. REINFORCEMENT LEARNING ARENA (StratDeck) [6, 0, 22] */}
      <group>
        <LabBase position={[6, 0, 22]} accent="#D4AF64" radius={3.3} />
        <group position={[6, 0.24, 22]}>
          {/* Strategy Card Table */}
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[1.55, 1.2, 0.9, 24]} />
            <meshStandardMaterial color="#11261A" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <cylinderGeometry args={[1.4, 1.4, 0.05, 24]} />
            <meshStandardMaterial color="#087443" emissive="#36D67A" emissiveIntensity={0.4} />
          </mesh>
          {/* Orbiting Unbranded Cards */}
          <group ref={cardsRef} position={[0, 1.6, 0]}>
            {[0, 1, 2, 3].map((i) => {
              const a = (i * Math.PI) / 2;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15]}
                  rotation={[0.25, -a, 0]}
                >
                  <boxGeometry args={[0.42, 0.62, 0.04]} />
                  <meshStandardMaterial
                    color="#0B1911"
                    emissive={i % 2 === 0 ? '#D4AF64' : '#A3FF85'}
                    emissiveIntensity={0.55}
                    metalness={0.7}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      </group>

      {/* 7. AGENTIC AI LAB (LifeOS & Monday BI) [-10, 0, 20] */}
      <group>
        <LabBase position={[-10, 0, 20]} accent="#A3FF85" />
        <group position={[-10, 0.24, 20]} rotation={[0, Math.PI * 0.85, 0]}>
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[1.3, 1.5, 2.7, 6]} />
            <meshStandardMaterial color="#0F2318" metalness={0.75} roughness={0.3} />
          </mesh>
          {/* Floating Task Boards */}
          {[-1.1, 1.1].map((x, idx) => (
            <mesh key={idx} position={[x, 1.55, 0.9]} rotation={[0, idx === 0 ? 0.35 : -0.35, 0]}>
              <boxGeometry args={[0.85, 1.1, 0.06]} />
              <meshStandardMaterial
                color="#0A2014"
                emissive="#A3FF85"
                emissiveIntensity={0.45}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* 8. ROBOTICS AND DRONE LAB [-21, 0, 10] */}
      <group>
        <LabBase position={[-21, 0, 10]} accent="#36D67A" />
        <group position={[-21, 0.24, 10]}>
          {/* Helipad Ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[1.2, 1.45, 32]} />
            <meshStandardMaterial color="#D4AF64" emissive="#D4AF64" emissiveIntensity={0.7} />
          </mesh>
          {/* Charging Pylons & Cargo Crates */}
          <mesh position={[-1.8, 0.55, -1.2]}>
            <boxGeometry args={[0.5, 1.1, 0.5]} />
            <meshStandardMaterial color="#102519" metalness={0.7} />
          </mesh>
          <mesh position={[1.7, 0.32, -1.3]}>
            <boxGeometry args={[0.65, 0.65, 0.65]} />
            <meshStandardMaterial color="#D4AF64" roughness={0.5} metalness={0.4} />
          </mesh>

          {/* Animated Miniature Delivery Quadcopter */}
          <group ref={droneRef} position={[0, 1.65, 0]}>
            <mesh>
              <boxGeometry args={[0.6, 0.16, 0.45]} />
              <meshStandardMaterial color="#F2FFF3" metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.16, 0]}>
              <boxGeometry args={[0.32, 0.2, 0.32]} />
              <meshStandardMaterial color="#D4AF64" roughness={0.4} />
            </mesh>
            {[
              [-0.42, 0.1, -0.35],
              [0.42, 0.1, -0.35],
              [-0.42, 0.1, 0.35],
              [0.42, 0.1, 0.35],
            ].map(([rx, ry, rz], i) => (
              <mesh key={i} position={[rx, ry, rz]}>
                <cylinderGeometry args={[0.2, 0.2, 0.03, 12]} />
                <meshStandardMaterial color="#A3FF85" emissive="#36D67A" emissiveIntensity={1.1} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* 9. MLOPS STATION [-22, 0, -6] */}
      <group>
        <LabBase position={[-22, 0, -6]} accent="#36D67A" />
        <group position={[-22, 0.24, -6]} rotation={[0, Math.PI / 2, 0]}>
          {[-0.9, 0, 0.9].map((x, idx) => (
            <group key={idx} position={[x, 1.35, 0]}>
              <mesh>
                <boxGeometry args={[0.7, 2.7, 1.2]} />
                <meshStandardMaterial color="#0D1E15" metalness={0.8} roughness={0.3} />
              </mesh>
              {/* Status LEDs */}
              <mesh position={[0, 0.85, 0.62]}>
                <boxGeometry args={[0.45, 0.08, 0.04]} />
                <meshStandardMaterial
                  color={idx === 1 ? '#D4AF64' : '#A3FF85'}
                  emissive={idx === 1 ? '#D4AF64' : '#A3FF85'}
                  emissiveIntensity={1.4}
                />
              </mesh>
              {/* Spinning Cooling Fan */}
              <mesh
                ref={(el) => {
                  fanRefs.current[idx] = el;
                }}
                position={[0, -0.45, 0.62]}
              >
                <torusGeometry args={[0.22, 0.04, 6, 12]} />
                <meshStandardMaterial color="#36D67A" emissive="#36D67A" emissiveIntensity={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* 10. COMMUNICATION CENTER [-14, 0, -18] */}
      <group>
        <LabBase position={[-14, 0, -18]} accent="#D4AF64" />
        <group position={[-14, 0.24, -18]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.35, 0.75, 2.8, 12]} />
            <meshStandardMaterial color="#102519" metalness={0.8} roughness={0.25} />
          </mesh>
          <group ref={dishRef} position={[0, 2.9, 0]}>
            <mesh rotation={[0.55, 0, 0]}>
              <coneGeometry args={[1.1, 0.65, 24, 1, true]} />
              <meshStandardMaterial
                color="#173825"
                emissive="#087443"
                emissiveIntensity={0.4}
                side={THREE.DoubleSide}
                metalness={0.7}
              />
            </mesh>
            <mesh position={[0, 0.35, 0.35]}>
              <sphereGeometry args={[0.14, 12, 12]} />
              <meshStandardMaterial color="#D4AF64" emissive="#D4AF64" emissiveIntensity={1.5} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
