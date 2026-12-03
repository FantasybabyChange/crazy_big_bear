import type {
  Dir,
  Entity,
  FloorDef,
  Pos,
  TowerGameData,
  TowerSaveData,
  TowerSkillDef,
  TileType,
} from './tower-types';
import { DIRS, bestSkillCombo, resolveCombat, step } from './tower';
import { bossDefeated, findTile, floorOf, has, posKey, stateOf, xyKey } from './floor';
import { availableSkills, computeStats } from './progress';
import { cloneSave } from './tower-save';

export interface SolveResult {
  solved: boolean;
  moves: number;
  save: TowerSaveData;
  log: string[];
  reason: string | null;
}

interface Path {
  dirs: Dir[];
  save: TowerSaveData;
}

function bfs(
  save: TowerSaveData,
  data: TowerGameData,
  goal: (s: TowerSaveData) => boolean,
  maxNodes: number,
): Path | null {
  const queue: Path[] = [{ dirs: [], save }];
  const seen: Record<string, boolean> = {};
  seen[posKey(save.pos) + '@' + save.floor] = true;
  let head = 0;
  while (head < queue.length && head < maxNodes) {
    const cur = queue[head];
    head += 1;
    for (let i = 0; i < DIRS.length; i++) {
      const r = step(cur.save, data, DIRS[i]);
      if (!r.moved || r.dead) continue;
      const k = posKey(r.save.pos) + '@' + r.save.floor;
      if (seen[k]) continue;
      seen[k] = true;
      const dirs = cur.dirs.concat([DIRS[i]]);
      if (goal(r.save)) return { dirs, save: r.save };
      queue.push({ dirs, save: r.save });
    }
  }
  return null;
}

function picked(s: TowerSaveData, floorId: number, k: string): boolean {
  return has(stateOf(s, floorId).picked, k);
}

function defeated(s: TowerSaveData, floorId: number, id: string): boolean {
  return has(stateOf(s, floorId).defeated, id);
}

function adjacent(p: Pos, t: Pos): boolean {
  return Math.abs(p.x - t.x) + Math.abs(p.y - t.y) === 1;
}

function dirTo(from: Pos, to: Pos): Dir | null {
  if (to.x === from.x && to.y === from.y - 1) return 'up';
  if (to.x === from.x && to.y === from.y + 1) return 'down';
  if (to.y === from.y && to.x === from.x - 1) return 'left';
  if (to.y === from.y && to.x === from.x + 1) return 'right';
  return null;
}

function replay(save: TowerSaveData, data: TowerGameData, dirs: Dir[]): TowerSaveData {
  let s = save;
  for (let i = 0; i < dirs.length; i++) s = step(s, data, dirs[i]).save;
  return s;
}

const SUPPLY_TILES: TileType[] = ['coffee', 'armor', 'lunch', 'cardY', 'cardB', 'cardR', 'equip'];
const DRINK_TILES: TileType[] = ['tea', 'meal'];

function collectTiles(
  save: TowerSaveData,
  data: TowerGameData,
  floor: FloorDef,
  tiles: TileType[],
): Path | null {
  for (let t = 0; t < tiles.length; t++) {
    const spots = findTile(floor, tiles[t]);
    for (let i = 0; i < spots.length; i++) {
      const k = xyKey(spots[i].x, spots[i].y);
      if (picked(save, floor.id, k)) continue;
      const path = bfs(save, data, (s) => picked(s, floor.id, k), 3000);
      if (path) return path;
    }
  }
  return null;
}

function fightEntity(
  save: TowerSaveData,
  data: TowerGameData,
  floor: FloorDef,
  ent: Entity,
  combo: TowerSkillDef[],
): Path | null {
  if (!ent.enemy) return null;
  const path = bfs(save, data, (s) => adjacent(s.pos, ent.pos) && !defeated(s, floor.id, ent.id), 3000);
  if (!path) return null;
  const dir = dirTo(path.save.pos, ent.pos);
  if (!dir) return null;
  const r = step(path.save, data, dir, combo);
  if (!r.moved || r.dead) return null;
  return { dirs: path.dirs.concat([dir]), save: r.save };
}

export function solveFloor(
  data: TowerGameData,
  start: TowerSaveData,
  floorId: number,
  maxMoves: number,
): SolveResult {
  let save = cloneSave(start);
  const log: string[] = [];
  let moves = 0;
  let rounds = 0;

  while (moves < maxMoves && rounds < 400) {
    rounds += 1;
    const floor = floorOf(data, save.floor);
    if (!floor) return { solved: false, moves, save, log, reason: 'noFloor' };
    if (save.floor !== floorId) return { solved: true, moves, save, log, reason: null };
    const st = stateOf(save, floor.id);
    const stairs = findTile(floor, 'stairsDown');

    const stairsOpen = bossDefeated(floor, st) || !!floor.tutorial;
    if (stairsOpen) {
      if (stairs.length === 0) return { solved: true, moves, save, log, reason: null };
      const goal = stairs[0];
      if (save.pos.x === goal.x && save.pos.y === goal.y) {
        return { solved: true, moves, save, log, reason: null };
      }
      const path = bfs(save, data, (s) => s.floor !== floor.id || (s.pos.x === goal.x && s.pos.y === goal.y), 3000);
      if (path) {
        save = path.save;
        moves += path.dirs.length;
        log.push('stairs ' + path.dirs.length);
        continue;
      }
      if (!floor.tutorial) return { solved: false, moves, save, log, reason: 'stairsUnreachable' };
    }

    const supply = collectTiles(save, data, floor, SUPPLY_TILES);
    if (supply) {
      save = supply.save;
      moves += supply.dirs.length;
      log.push('supply ' + supply.dirs.length);
      continue;
    }

    const boss = floor.entities.filter((e) => e.id === floor.bossId)[0];
    if (boss && boss.enemy) {
      const stats = computeStats(save, data);
      const owned = availableSkills(save, data);
      const combo = bestSkillCombo(stats, boss.enemy, owned);
      const res = resolveCombat(stats, boss.enemy, combo, owned);
      if (res.canWin) {
        const path = fightEntity(save, data, floor, boss, combo);
        if (path) {
          save = path.save;
          moves += path.dirs.length;
          log.push('boss loss=' + res.loss + ' qi=' + res.qiCost + ' moves=' + path.dirs.length);
          continue;
        }
      }
    }

    const mobs = floor.entities.filter((e) => e.kind === 'enemy' && !has(st.defeated, e.id) && e.enemy);
    let bestMob: Entity | null = null;
    let bestCombo: TowerSkillDef[] = [];
    let bestLoss = Infinity;
    for (let i = 0; i < mobs.length; i++) {
      const stats = computeStats(save, data);
      const owned = availableSkills(save, data);
      const en = mobs[i].enemy as NonNullable<Entity['enemy']>;
      const combo = bestSkillCombo(stats, en, owned);
      const r = resolveCombat(stats, en, combo, owned);
      if (r.canWin && r.loss < bestLoss) {
        bestLoss = r.loss;
        bestMob = mobs[i];
        bestCombo = combo;
      }
    }
    if (bestMob) {
      const path = fightEntity(save, data, floor, bestMob, bestCombo);
      if (path) {
        save = path.save;
        moves += path.dirs.length;
        log.push('mob ' + bestMob.id + ' loss=' + bestLoss);
        continue;
      }
    }

    const drink = collectTiles(save, data, floor, DRINK_TILES);
    if (drink) {
      save = drink.save;
      moves += drink.dirs.length;
      log.push('drink ' + drink.dirs.length);
      continue;
    }

    return { solved: false, moves, save, log, reason: 'stuck' };
  }
  return { solved: false, moves, save, log, reason: 'budget' };
}

export function replayPath(save: TowerSaveData, data: TowerGameData, dirs: Dir[]): TowerSaveData {
  return replay(save, data, dirs);
}
