import type { Dir, Entity, FloorDef, FloorState, Pos, TileType, TowerGameData, TowerSaveData } from './tower-types';

export const TILE_CHARS: Record<string, TileType> = {
  '#': 'wall',
  '.': 'floor',
  '>': 'stairsDown',
  '<': 'stairsUp',
  '1': 'doorY',
  '2': 'doorB',
  '3': 'doorR',
  T: 'tech',
  I: 'illusion',
  C: 'crack',
  G: 'gate',
  O: 'plate',
  P: 'block',
  '^': 'thorn',
  X: 'trap',
  '~': 'swamp',
  U: 'conveyor',
  D: 'conveyor',
  L: 'conveyor',
  R: 'conveyor',
  h: 'tea',
  H: 'meal',
  a: 'coffee',
  d: 'armor',
  l: 'lunch',
  y: 'cardY',
  b: 'cardB',
  r: 'cardR',
  E: 'equip',
};

export const CONVEYOR_CHARS: Record<string, Dir> = {
  U: 'up',
  D: 'down',
  L: 'left',
  R: 'right',
};

export const DELTA: Record<Dir, Pos> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function xyKey(x: number, y: number): string {
  return x + ',' + y;
}

export function posKey(p: Pos): string {
  return xyKey(p.x, p.y);
}

export function parseKey(k: string): Pos {
  const parts = k.split(',');
  return { x: Number(parts[0]), y: Number(parts[1]) };
}

export function has(list: string[], k: string): boolean {
  return list.indexOf(k) >= 0;
}

export function addOnce(list: string[], k: string): void {
  if (!has(list, k)) list.push(k);
}

export function emptyFloorState(): FloorState {
  return { defeated: [], picked: [], opened: [], broken: [], revealed: [], explored: [], pushed: {} };
}

export function isExplored(st: FloorState, x: number, y: number): boolean {
  return has(st.explored, xyKey(x, y));
}

export function exploreAround(floor: FloorDef, st: FloorState, pos: Pos, radius: number): void {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = pos.x + dx;
      const y = pos.y + dy;
      if (inBounds(floor, x, y)) addOnce(st.explored, xyKey(x, y));
    }
  }
}

export function exploreAll(floor: FloorDef, st: FloorState): void {
  for (let y = 0; y < floor.h; y++) {
    for (let x = 0; x < floor.w; x++) addOnce(st.explored, xyKey(x, y));
  }
}

export function stateOf(save: TowerSaveData, floorId: number): FloorState {
  const st = save.floors[String(floorId)];
  return st ?? emptyFloorState();
}

export function floorOf(data: TowerGameData, floorId: number): FloorDef | null {
  return data.floors[String(floorId)] ?? null;
}

export function inBounds(floor: FloorDef, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < floor.w && y < floor.h;
}

export function charAt(floor: FloorDef, x: number, y: number): string {
  if (!inBounds(floor, x, y)) return '#';
  const row = floor.grid[y];
  return row.charAt(x) || '#';
}

export function rawTile(floor: FloorDef, x: number, y: number): TileType {
  return TILE_CHARS[charAt(floor, x, y)] ?? 'wall';
}

export function conveyorDir(floor: FloorDef, x: number, y: number): Dir | null {
  return CONVEYOR_CHARS[charAt(floor, x, y)] ?? null;
}

function blockMovedTo(st: FloorState, x: number, y: number): boolean {
  const keys = Object.keys(st.pushed);
  for (let i = 0; i < keys.length; i++) {
    const p = st.pushed[keys[i]];
    if (p.x === x && p.y === y) return true;
  }
  return false;
}

export const PICKUP_TILES: TileType[] = [
  'tea',
  'meal',
  'coffee',
  'armor',
  'lunch',
  'cardY',
  'cardB',
  'cardR',
  'equip',
];

export function isPickup(t: TileType): boolean {
  return PICKUP_TILES.indexOf(t) >= 0;
}

export function tileAt(floor: FloorDef, st: FloorState, x: number, y: number): TileType {
  if (!inBounds(floor, x, y)) return 'wall';
  const k = xyKey(x, y);
  const raw = rawTile(floor, x, y);
  if (isPickup(raw) && has(st.picked, k)) return 'floor';
  if (raw === 'block') return st.pushed[k] ? 'floor' : 'block';
  if (raw === 'crack' && has(st.broken, k)) return 'floor';
  if (raw === 'illusion' && has(st.revealed, k)) return 'floor';
  if (raw === 'trap' && has(st.revealed, k)) return 'floor';
  if (raw === 'doorY' || raw === 'doorB' || raw === 'doorR' || raw === 'tech' || raw === 'gate') {
    if (has(st.opened, k)) return 'floor';
  }
  if (blockMovedTo(st, x, y)) return 'block';
  return raw;
}

export function entityAt(
  floor: FloorDef,
  st: FloorState,
  save: TowerSaveData,
  x: number,
  y: number,
): Entity | null {
  for (let i = 0; i < floor.entities.length; i++) {
    const e = floor.entities[i];
    if (e.pos.x !== x || e.pos.y !== y) continue;
    if (e.kind === 'companion') {
      if (e.companionId && save.companions.indexOf(e.companionId) >= 0) continue;
      return e;
    }
    if (has(st.defeated, e.id)) continue;
    return e;
  }
  return null;
}

export function findTile(floor: FloorDef, tile: TileType): Pos[] {
  const out: Pos[] = [];
  for (let y = 0; y < floor.h; y++) {
    for (let x = 0; x < floor.w; x++) {
      if (rawTile(floor, x, y) === tile) out.push({ x, y });
    }
  }
  return out;
}

export function bossDefeated(floor: FloorDef, st: FloorState): boolean {
  return has(st.defeated, floor.bossId);
}

export function cloneFloorState(st: FloorState): FloorState {
  const pushed: Record<string, Pos> = {};
  const keys = Object.keys(st.pushed);
  for (let i = 0; i < keys.length; i++) {
    pushed[keys[i]] = { x: st.pushed[keys[i]].x, y: st.pushed[keys[i]].y };
  }
  return {
    defeated: st.defeated.slice(),
    picked: st.picked.slice(),
    opened: st.opened.slice(),
    broken: st.broken.slice(),
    revealed: st.revealed.slice(),
    explored: st.explored.slice(),
    pushed,
  };
}
