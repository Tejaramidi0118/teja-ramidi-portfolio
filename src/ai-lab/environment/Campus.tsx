import { CAMPUS_STATIONS, type StationId } from '../data/campusStations';
import { CampusGround } from './CampusGround';
import { CentralPlaza } from './CentralPlaza';
import { LaboratoryBuildings } from './LaboratoryBuildings';
import { WorkstationBeacon } from './WorkstationBeacon';

interface CampusProps {
  quality: 'low' | 'medium' | 'high';
  nearestStation: StationId | null;
  visitedStations: StationId[];
  hideLabels?: boolean;
  onInteractStation: (id: StationId) => void;
  onGroundClick: (point: [number, number, number]) => void;
  onEasterEggPortal: () => void;
}

export function Campus({
  quality,
  nearestStation,
  visitedStations,
  hideLabels = false,
  onInteractStation,
  onGroundClick,
  onEasterEggPortal,
}: CampusProps) {
  return (
    <group>
      <CampusGround quality={quality} onGroundClick={onGroundClick} />
      <CentralPlaza />
      <LaboratoryBuildings />

      {CAMPUS_STATIONS.map((station) => (
        <WorkstationBeacon
          key={station.id}
          station={station}
          isNearest={nearestStation === station.id}
          isVisited={visitedStations.includes(station.id)}
          hideLabel={hideLabels}
          onInteract={() => onInteractStation(station.id)}
        />
      ))}

      {/* Hidden Emerald Portal Easter Egg on the far north-east edge */}
      <group
        position={[24, 1.15, -20]}
        rotation={[0, -Math.PI / 4, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onEasterEggPortal();
        }}
      >
        <mesh>
          <torusGeometry args={[0.9, 0.08, 12, 32]} />
          <meshStandardMaterial color="#D4AF64" emissive="#D4AF64" emissiveIntensity={0.8} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.82, 32]} />
          <meshStandardMaterial
            color="#087443"
            emissive="#A3FF85"
            emissiveIntensity={0.9}
            transparent
            opacity={0.5}
          />
        </mesh>
      </group>
    </group>
  );
}
