import type { FloorDef, FloorState, TileType } from './tower-types';
import { conveyorDir, has, rawTile, tileAt, xyKey } from './floor';

export const TILE_FILES: Record<TileType, string> = {
  floor: 'floor',
  wall: 'wall',
  doorY: 'door-y',
  doorB: 'door-b',
  doorR: 'door-r',
  tech: 'tech',
  gate: 'gate',
  illusion: 'illusion',
  crack: 'crack',
  thorn: 'thorn',
  trap: 'trap',
  conveyor: 'conveyor-u',
  swamp: 'swamp',
  block: 'block',
  plate: 'plate',
  stairsDown: 'stairs-down',
  stairsUp: 'stairs-up',
  tea: 'tea',
  meal: 'meal',
  coffee: 'coffee',
  armor: 'armor',
  lunch: 'lunch',
  cardY: 'card-y',
  cardB: 'card-b',
  cardR: 'card-r',
  equip: 'equip',
};

export const CONVEYOR_FILES: Record<string, string> = {
  up: 'conveyor-u',
  down: 'conveyor-d',
  left: 'conveyor-l',
  right: 'conveyor-r',
};

export function tileFile(floor: FloorDef, st: FloorState, x: number, y: number): string {
  const raw = rawTile(floor, x, y);
  if (raw === 'trap') return has(st.revealed, xyKey(x, y)) ? TILE_FILES.trap : TILE_FILES.floor;
  const t = tileAt(floor, st, x, y);
  if (t === 'conveyor') {
    const d = conveyorDir(floor, x, y);
    return d ? CONVEYOR_FILES[d] : TILE_FILES.conveyor;
  }
  return TILE_FILES[t];
}
