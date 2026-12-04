import type { FloorDef } from './tower-types';

export interface FloorIndex {
  version: number;
  order: number[];
}

export const FLOOR_INDEX_VERSION = 1;

export function floorFile(id: number): string {
  return 'f' + id;
}

export function assembleFloors(index: FloorIndex, files: Record<string, FloorDef>): FloorDef[] {
  const out: FloorDef[] = [];
  const seen: Record<string, boolean> = {};
  for (let i = 0; i < index.order.length; i++) {
    const id = index.order[i];
    const key = floorFile(id);
    if (seen[key]) throw new Error('duplicate floor in index: ' + key);
    seen[key] = true;
    const f = files[key];
    if (!f) throw new Error('floor file missing: ' + key);
    if (f.id !== id) throw new Error('floor id mismatch: ' + key + ' declares ' + f.id);
    out.push(f);
  }
  return out;
}