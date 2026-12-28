import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { CAMPUS_STATIONS, CAMPUS_WORLD_RADIUS } from '../data/campusStations';

interface CampusGroundProps {
  quality: 'low' | 'medium' | 'high';
  onGroundClick?: (point: [number, number, number]) => void;
}

export function CampusGround({ quality, onGroundClick }: CampusGroundProps) {
  const treeCount = quality === 'low' ? 10 : 18;
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);

  const treePositions = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + 0.18;
      const r = i % 2 === 0 ? 11.5 : 27.5;
      pts.push([Math.cos(angle) * r, 0, Math.sin(angle) * r]);
    }
    return pts;
  }, [treeCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    treePositions.forEach(([x, , z], idx) => {
      if (trunkRef.current) {
        dummy.position.set(x, 0.55, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(idx, dummy.matrix);
      }
      if (crownRef.current) {
        dummy.position.set(x, 1.55, z);
        dummy.scale.set(1, 1.25, 1);
        dummy.updateMatrix();
        crownRef.current.setMatrixAt(idx, dummy.matrix);
      }
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (crownRef.current) crownRef.current.instanceMatrix.needsUpdate = true;
  }, [treePositions]);

  // Radial walkways connecting Central Command to each outer station
  const walkways = useMemo(() => {
    return CAMPUS_STATIONS.filter((s) => s.id !== 'central-command').map((station) => {
      const [x, , z] = station.position;
      const len = Math.sqrt(x * x + z * z) - 3.0;
      const angle = Math.atan2(x, z);
      return {
        id: station.id,
        midX: (x / Math.sqrt(x * x + z * z)) * (len / 2 + 1.5),
        midZ: (z / Math.sqrt(x * x + z * z)) * (len / 2 + 1.5),
        length: len,
        angle,
        color: station.accentColor,
      };
    });
  }, []);

  return (
    <group>
      {/* Main Dark Obsidian Campus Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow={quality !== 'low'}
        onClick={(e) => {
          if (onGroundClick) {
            e.stopPropagation();
            onGroundClick([e.point.x, 0, e.point.z]);
          }
        }}
      >
        <circleGeometry args={[CAMPUS_WORLD_RADIUS + 4, 64]} />
        <meshStandardMaterial color="#060E09" roughness={0.85} metalness={0.2} />
      </mesh>

      {/* Subtle Campus Grid Ring */}
      <gridHelper
        args={[CAMPUS_WORLD_RADIUS * 2, 32, '#1D3A27', '#0D1F15']}
        position={[0, 0.002, 0]}
      />

      {/* Outer Perimeter Energy Curb */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[CAMPUS_WORLD_RADIUS - 0.18, CAMPUS_WORLD_RADIUS, 96]} />
        <meshStandardMaterial
          color="#36D67A"
          emissive="#087443"
          emissiveIntensity={0.6}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Radial Emerald/Gold Walkways */}
      {walkways.map((w) => (
        <group key={w.id} position={[w.midX, 0.015, w.midZ]} rotation={[0, w.angle, 0]}>
          <mesh>
            <boxGeometry args={[1.65, 0.03, w.length]} />
            <meshStandardMaterial color="#0B1911" roughness={0.55} metalness={0.4} />
          </mesh>
          {/* Glowing Edge Trim */}
          <mesh position={[-0.78, 0.02, 0]}>
            <boxGeometry args={[0.05, 0.02, w.length]} />
            <meshStandardMaterial
              color={w.color}
              emissive={w.color}
              emissiveIntensity={0.75}
            />
          </mesh>
          <mesh position={[0.78, 0.02, 0]}>
            <boxGeometry args={[0.05, 0.02, w.length]} />
            <meshStandardMaterial
              color={w.color}
              emissive={w.color}
              emissiveIntensity={0.75}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced Stylized Futuristic Trees */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, treeCount]}>
        <cylinderGeometry args={[0.1, 0.15, 1.1, 8]} />
        <meshStandardMaterial color="#213428" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, treeCount]}>
        <octahedronGeometry args={[0.68, 1]} />
        <meshStandardMaterial
          color="#0C3D25"
          emissive="#087443"
          emissiveIntensity={0.35}
          roughness={0.5}
        />
      </instancedMesh>
    </group>
  );
}
