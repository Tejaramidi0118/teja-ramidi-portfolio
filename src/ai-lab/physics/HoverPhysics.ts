import {
  CAMPUS_STATIONS,
  CAMPUS_WORLD_RADIUS,
  type CampusStation,
  type StationId,
} from '../data/campusStations';

export interface RobotPhysicsState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  pitch: number;
  roll: number;
  liftVelocity: number;
  isBoosting: boolean;
}

export interface MovementInput {
  forward: number; // -1..1
  right: number; // -1..1
  boost: boolean;
  lift: boolean;
}

const ROBOT_RADIUS = 0.65;
const BASE_ACCEL = 28;
const BOOST_MULT = 1.65;
const DAMPING = 7.2;
const MAX_SPEED = 8.5;

export function createInitialRobotState(): RobotPhysicsState {
  return {
    x: 0,
    y: 0,
    z: 4.5,
    vx: 0,
    vz: 0,
    yaw: Math.PI,
    pitch: 0,
    roll: 0,
    liftVelocity: 0,
    isBoosting: false,
  };
}

export function stepRobotPhysics(
  state: RobotPhysicsState,
  input: MovementInput,
  dt: number,
  cameraYaw = 0,
): RobotPhysicsState {
  const clampedDt = Math.min(dt, 0.05);
  const next = { ...state, isBoosting: input.boost };

  // Convert local input (forward/right) into world XZ relative to cameraYaw
  const sinY = Math.sin(cameraYaw);
  const cosY = Math.cos(cameraYaw);
  const worldDirX = input.right * cosY - input.forward * sinY;
  const worldDirZ = -input.right * sinY - input.forward * cosY;

  const len = Math.hypot(worldDirX, worldDirZ);
  const nx = len > 0.001 ? worldDirX / len : 0;
  const nz = len > 0.001 ? worldDirZ / len : 0;

  const accel = BASE_ACCEL * (input.boost ? BOOST_MULT : 1);
  next.vx += nx * accel * clampedDt;
  next.vz += nz * accel * clampedDt;

  // Exponential damping
  const damp = Math.exp(-DAMPING * clampedDt);
  next.vx *= damp;
  next.vz *= damp;

  const maxSpd = MAX_SPEED * (input.boost ? BOOST_MULT : 1);
  const speed = Math.hypot(next.vx, next.vz);
  if (speed > maxSpd) {
    next.vx = (next.vx / speed) * maxSpd;
    next.vz = (next.vz / speed) * maxSpd;
  }

  next.x += next.vx * clampedDt;
  next.z += next.vz * clampedDt;

  // Vertical hover lift (Space)
  if (input.lift && next.y <= 0.05) {
    next.liftVelocity = 3.8;
  }
  next.liftVelocity -= 9.5 * clampedDt;
  next.y += next.liftVelocity * clampedDt;
  if (next.y < 0) {
    next.y = 0;
    next.liftVelocity = 0;
  }

  // Building collision resolution (cylinder push-out)
  for (const station of CAMPUS_STATIONS) {
    const [bx, , bz] = station.position;
    const minDist = station.buildingRadius + ROBOT_RADIUS;
    const dx = next.x - bx;
    const dz = next.z - bz;
    const dist = Math.hypot(dx, dz);
    if (dist < minDist) {
      if (dist > 0.0001) {
        next.x = bx + (dx / dist) * minDist;
        next.z = bz + (dz / dist) * minDist;
      } else {
        next.z = bz + minDist;
      }
      next.vx *= 0.4;
      next.vz *= 0.4;
    }
  }

  // World boundary clamping
  const worldDist = Math.hypot(next.x, next.z);
  const maxWorld = CAMPUS_WORLD_RADIUS - ROBOT_RADIUS;
  if (worldDist > maxWorld) {
    next.x = (next.x / worldDist) * maxWorld;
    next.z = (next.z / worldDist) * maxWorld;
    next.vx *= 0.3;
    next.vz *= 0.3;
  }

  // Orientation & banking
  if (speed > 0.25) {
    const targetYaw = Math.atan2(next.vx, next.vz);
    let diff = targetYaw - next.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    next.yaw += diff * Math.min(1, clampedDt * 10);
    next.pitch = Math.min(0.24, speed * 0.022);
    next.roll = Math.max(-0.22, Math.min(0.22, -diff * 0.35));
  } else {
    next.pitch *= Math.exp(-8 * clampedDt);
    next.roll *= Math.exp(-8 * clampedDt);
  }

  return next;
}

export function findNearestStation(
  x: number,
  z: number,
  maxDistance = 3.2,
): CampusStation | null {
  let best: CampusStation | null = null;
  let bestDist = maxDistance;
  for (const station of CAMPUS_STATIONS) {
    const [ix, , iz] = station.interactionPoint;
    const d = Math.hypot(x - ix, z - iz);
    if (d < bestDist) {
      bestDist = d;
      best = station;
    }
  }
  return best;
}

export function getStationInteractionDistance(x: number, z: number, id: StationId): number {
  const s = CAMPUS_STATIONS.find((st) => st.id === id);
  if (!s) return Infinity;
  return Math.hypot(x - s.interactionPoint[0], z - s.interactionPoint[2]);
}
