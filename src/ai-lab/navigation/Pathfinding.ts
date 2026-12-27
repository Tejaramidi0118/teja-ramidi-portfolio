import { CAMPUS_STATIONS, CAMPUS_WORLD_RADIUS } from '../data/campusStations';

const GRID_STEP = 1.5; // 1.5 world units per cell
const HALF_EXTENT = Math.ceil(CAMPUS_WORLD_RADIUS / GRID_STEP);
const GRID_SIZE = HALF_EXTENT * 2 + 1;

function worldToGrid(wx: number, wz: number): [number, number] {
  const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(wx / GRID_STEP) + HALF_EXTENT));
  const gz = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(wz / GRID_STEP) + HALF_EXTENT));
  return [gx, gz];
}

function gridToWorld(gx: number, gz: number): [number, number, number] {
  return [(gx - HALF_EXTENT) * GRID_STEP, 0, (gz - HALF_EXTENT) * GRID_STEP];
}

export function isCellWalkable(gx: number, gz: number): boolean {
  const [wx, , wz] = gridToWorld(gx, gz);
  if (Math.hypot(wx, wz) > CAMPUS_WORLD_RADIUS - 0.8) return false;
  for (const s of CAMPUS_STATIONS) {
    const d = Math.hypot(wx - s.position[0], wz - s.position[2]);
    if (d < s.buildingRadius + 0.85) return false;
  }
  return true;
}

function findNearestWalkable(gx: number, gz: number): [number, number] {
  if (isCellWalkable(gx, gz)) return [gx, gz];
  for (let r = 1; r <= 6; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE && isCellWalkable(nx, nz)) {
          return [nx, nz];
        }
      }
    }
  }
  return [gx, gz];
}

export function computeAStarPath(
  start: [number, number, number],
  goal: [number, number, number],
): [number, number, number][] {
  const [sgx, sgz] = findNearestWalkable(...worldToGrid(start[0], start[2]));
  const [ggx, ggz] = findNearestWalkable(...worldToGrid(goal[0], goal[2]));

  if (sgx === ggx && sgz === ggz) {
    return [goal];
  }

  const key = (x: number, z: number) => `${x},${z}`;
  const open: Array<{ x: number; z: number; f: number }> = [{ x: sgx, z: sgz, f: 0 }];
  const cameFrom = new Map<string, [number, number]>();
  const gScore = new Map<string, number>([[key(sgx, sgz), 0]]);
  const closed = new Set<string>();

  const dirs: Array<[number, number, number]> = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    const cKey = key(current.x, current.z);
    if (current.x === ggx && current.z === ggz) {
      const path: [number, number, number][] = [];
      let curr: [number, number] | undefined = [ggx, ggz];
      while (curr) {
        path.unshift(gridToWorld(curr[0], curr[1]));
        curr = cameFrom.get(key(curr[0], curr[1]));
      }
      // Replace final waypoint with exact goal
      if (path.length > 0) path[path.length - 1] = goal;
      return path;
    }

    closed.add(cKey);
    const currG = gScore.get(cKey) ?? Infinity;

    for (const [dx, dz, cost] of dirs) {
      const nx = current.x + dx;
      const nz = current.z + dz;
      if (nx < 0 || nx >= GRID_SIZE || nz < 0 || nz >= GRID_SIZE) continue;
      const nKey = key(nx, nz);
      if (closed.has(nKey) || !isCellWalkable(nx, nz)) continue;

      const tentativeG = currG + cost;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, [current.x, current.z]);
        gScore.set(nKey, tentativeG);
        const h = Math.hypot(ggx - nx, ggz - nz);
        const existing = open.find((o) => o.x === nx && o.z === nz);
        if (existing) existing.f = tentativeG + h;
        else open.push({ x: nx, z: nz, f: tentativeG + h });
      }
    }
  }

  return [goal];
}
