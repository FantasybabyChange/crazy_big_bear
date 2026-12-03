import type {
  BlockInfo,
  CombatBlock,
  CombatResult,
  Dir,
  EnemyInst,
  FloorDef,
  FloorState,
  Pos,
  StepResult,
  TileType,
  TowerGameData,
  TowerSaveData,
  TowerSkillDef,
  TowerStats,
  TowerEvent,
} from './tower-types';
import {
  DELTA,
  addOnce,
  bossDefeated,
  cloneFloorState,
  conveyorDir,
  emptyFloorState,
  entityAt,
  exploreAll,
  exploreAround,
  findTile,
  floorOf,
  has,
  inBounds,
  posKey,
  stateOf,
  tileAt,
  xyKey,
} from './floor';
import {
  MEAL_HEAL,
  SUPPLY_HP,
  TEA_HEAL,
  availableSkills,
  computeStats,
  equipItem,
  gainExp,
  hasPassive,
  passiveOwner,
  regenQi,
  visionRadius,
} from './progress';
import { DEFAULT_COMPANION, cloneSave } from './tower-save';

export const DIRS: Dir[] = ['up', 'down', 'left', 'right'];
const MAX_TURNS = 10000;
const MAX_SLIDE = 64;

function combatFail(block: CombatBlock, qiCost: number): CombatResult {
  return { canWin: false, loss: 0, turns: 0, qiCost, myDmg: 0, eDmg: 0, heal: 0, block };
}

export function resolveCombat(
  stats: TowerStats,
  enemy: EnemyInst,
  skills?: TowerSkillDef[],
  owned?: TowerSkillDef[],
): CombatResult {
  const list = skills ?? [];
  let qiCost = 0;
  let dmgBonus = 0;
  let pierce = 0;
  let shield = 0;
  let healPower = 0;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (owned) {
      let ok = false;
      for (let j = 0; j < owned.length; j++) if (owned[j].id === s.id) ok = true;
      if (!ok) return combatFail('owner', 0);
    }
    qiCost += s.qiCost;
    if (s.kind === 'damage') dmgBonus += s.power;
    else if (s.kind === 'pierce') pierce += s.power;
    else if (s.kind === 'shield') shield += s.power;
    else healPower += s.power;
  }
  if (qiCost > stats.qi) return combatFail('qi', qiCost);

  const eDef = Math.max(0, enemy.def - pierce);
  let base = Math.max(0, stats.atk - eDef);
  if (base > 0 && enemy.special.indexOf('solid') >= 0) base = Math.max(1, Math.floor(base / 2));
  const myDmg = base + dmgBonus;
  if (myDmg <= 0) return combatFail('noDamage', qiCost);

  let eDmg = Math.max(0, enemy.atk - stats.def);
  if (enemy.special.indexOf('double') >= 0) eDmg *= 2;
  const vamp = enemy.special.indexOf('vamp') >= 0;
  const vampHeal = vamp ? Math.floor(eDmg * 0.5) : 0;
  if (vamp && vampHeal >= myDmg) return combatFail('vampStall', qiCost);

  const effHp = Math.min(stats.hpMax, stats.hp + healPower);
  const heal = effHp - stats.hp;
  const first = enemy.special.indexOf('first') >= 0;

  let eHp = enemy.hp;
  let loss = first ? eDmg : 0;
  let turns = 0;
  while (eHp > 0 && turns < MAX_TURNS) {
    turns += 1;
    eHp -= myDmg;
    if (eHp <= 0) break;
    loss += eDmg;
    eHp += vampHeal;
  }
  if (eHp > 0) return combatFail('vampStall', qiCost);

  loss = Math.max(0, loss - shield);
  const canWin = loss < effHp;
  return {
    canWin,
    loss,
    turns,
    qiCost,
    myDmg,
    eDmg,
    heal,
    block: canWin ? null : 'lethal',
  };
}

export function bestSkillCombo(
  stats: TowerStats,
  enemy: EnemyInst,
  owned: TowerSkillDef[],
): TowerSkillDef[] {
  const plain = resolveCombat(stats, enemy, [], owned);
  if (plain.canWin) return [];
  const pool = owned.slice(0, 10);
  let best: TowerSkillDef[] | null = null;
  let bestCost = Infinity;
  let bestLoss = Infinity;
  const total = 1 << pool.length;
  for (let mask = 1; mask < total; mask++) {
    const combo: TowerSkillDef[] = [];
    let cost = 0;
    for (let i = 0; i < pool.length; i++) {
      if (mask & (1 << i)) {
        combo.push(pool[i]);
        cost += pool[i].qiCost;
      }
    }
    if (cost > stats.qi || cost > bestCost) continue;
    const r = resolveCombat(stats, enemy, combo, owned);
    if (!r.canWin) continue;
    if (cost < bestCost || (cost === bestCost && r.loss < bestLoss)) {
      best = combo;
      bestCost = cost;
      bestLoss = r.loss;
    }
  }
  return best ?? [];
}

function needCompanion(data: TowerGameData, passive: 'brute' | 'push' | 'detect' | 'decode'): BlockInfo {
  const owner = passiveOwner(data, passive);
  return { reason: 'needCompanion', need: owner ?? undefined };
}

function applyCell(
  next: TowerSaveData,
  data: TowerGameData,
  floor: FloorDef,
  st: FloorState,
  x: number,
  y: number,
  events: TowerEvent[],
): void {
  const k = xyKey(x, y);
  const tile = tileAt(floor, st, x, y);
  const at: Pos = { x, y };
  const brute = hasPassive(next, data, 'brute');
  const detect = hasPassive(next, data, 'detect');

  if (tile === 'thorn') {
    if (!brute) {
      next.hp -= 10;
      events.push({ type: 'hurt', amount: 10, source: 'thorn' });
    }
    return;
  }
  if (tile === 'trap') {
    if (detect || brute) {
      addOnce(st.revealed, k);
      events.push({ type: 'reveal', at });
    } else {
      addOnce(st.revealed, k);
      next.hp -= 20;
      events.push({ type: 'hurt', amount: 20, source: 'trap' });
    }
    return;
  }
  if (tile === 'plate') {
    triggerPlate(floor, st, x, y, events);
    return;
  }
  if (tile === 'tea' || tile === 'meal' || tile === 'coffee' || tile === 'armor' || tile === 'lunch'
    || tile === 'cardY' || tile === 'cardB' || tile === 'cardR' || tile === 'equip') {
    if (has(st.picked, k)) return;
    addOnce(st.picked, k);
    let text = '';
    if (tile === 'tea') {
      next.drinks.tea += 1;
      text = '奶茶 +1（HP+' + TEA_HEAL + '）';
    } else if (tile === 'meal') {
      next.drinks.meal += 1;
      text = '大餐 +1（HP+' + MEAL_HEAL + '）';
    } else if (tile === 'coffee') {
      next.supplies.coffee += 1;
      text = '浓咖啡 攻+2';
    } else if (tile === 'armor') {
      next.supplies.armor += 1;
      text = '劳保护具 防+2';
    } else if (tile === 'lunch') {
      next.supplies.lunch += 1;
      next.hp += SUPPLY_HP;
      text = '便当 HP上限+50';
    } else if (tile === 'cardY') {
      next.cards.yellow += 1;
      text = '黄门禁卡 +1';
    } else if (tile === 'cardB') {
      next.cards.blue += 1;
      text = '蓝门禁卡 +1';
    } else if (tile === 'cardR') {
      next.cards.red += 1;
      text = '红门禁卡 +1';
    } else {
      const id = floor.equips[k];
      if (id && equipItem(next, data, id)) {
        events.push({ type: 'equip', id });
        text = data.equips[id] ? data.equips[id].name : id;
      }
    }
    events.push({ type: 'pickup', tile, at, text });
  }
}

function triggerPlate(floor: FloorDef, st: FloorState, x: number, y: number, events: TowerEvent[]): void {
  const gates = floor.links[xyKey(x, y)];
  if (!gates || gates.length === 0) return;
  for (let i = 0; i < gates.length; i++) addOnce(st.opened, gates[i]);
  events.push({ type: 'plate', at: { x, y }, gates: gates.slice() });
}

function slidePassable(
  floor: FloorDef,
  st: FloorState,
  next: TowerSaveData,
  x: number,
  y: number,
): boolean {
  if (!inBounds(floor, x, y)) return false;
  if (entityAt(floor, st, next, x, y)) return false;
  const t = tileAt(floor, st, x, y);
  if (t === 'wall' || t === 'block' || t === 'gate') return false;
  if (t === 'doorY' || t === 'doorB' || t === 'doorR' || t === 'tech') return false;
  if (t === 'illusion' || t === 'crack') return false;
  if (t === 'stairsDown' || t === 'stairsUp') return false;
  return true;
}

function runSlide(
  next: TowerSaveData,
  data: TowerGameData,
  floor: FloorDef,
  st: FloorState,
  entryDir: Dir,
  events: TowerEvent[],
): void {
  const seen: string[] = [];
  let guard = 0;
  while (guard < MAX_SLIDE) {
    guard += 1;
    const cur = tileAt(floor, st, next.pos.x, next.pos.y);
    let sd: Dir | null = null;
    if (cur === 'conveyor') sd = conveyorDir(floor, next.pos.x, next.pos.y);
    else if (cur === 'swamp') sd = entryDir;
    if (!sd) break;
    const k = posKey(next.pos);
    if (has(seen, k)) break;
    seen.push(k);
    const nx = next.pos.x + DELTA[sd].x;
    const ny = next.pos.y + DELTA[sd].y;
    if (!slidePassable(floor, st, next, nx, ny)) break;
    next.pos = { x: nx, y: ny };
    applyCell(next, data, floor, st, nx, ny, events);
    events.push({ type: 'slide', to: { x: nx, y: ny } });
    if (next.hp <= 0) break;
  }
}

function resetProgress(next: TowerSaveData, data: TowerGameData): void {
  const b = data.hero.base;
  next.hp = b.hpMax;
  next.qi = b.qiMax;
  next.level = 1;
  next.exp = 0;
  next.supplies = { coffee: 0, armor: 0, lunch: 0 };
  next.cards = { yellow: 0, blue: 0, red: 0 };
  next.drinks = { tea: 0, meal: 0 };
  next.equipment = { weapon: null, armor: null, trinket: null };
  next.companions = [DEFAULT_COMPANION];
  next.floors = {};
  next.storySeen = [];
}

function descend(
  next: TowerSaveData,
  data: TowerGameData,
  from: FloorDef,
  targetId: number,
  events: TowerEvent[],
): boolean {
  const tf = floorOf(data, targetId);
  if (!tf) return false;
  const arrive: TileType = targetId < from.id ? 'stairsUp' : 'stairsDown';
  const spots = findTile(tf, arrive);
  if (from.tutorial) resetProgress(next, data);
  next.floor = targetId;
  next.pos = spots.length > 0 ? { x: spots[0].x, y: spots[0].y } : { x: tf.start.x, y: tf.start.y };
  if (!next.floors[String(targetId)]) next.floors[String(targetId)] = emptyFloorState();
  events.push({ type: 'stairs', floor: targetId });
  return true;
}

export function exploreCurrent(save: TowerSaveData, data: TowerGameData): void {
  const f = floorOf(data, save.floor);
  if (!f) return;
  const key = String(f.id);
  const st = save.floors[key] ?? emptyFloorState();
  save.floors[key] = st;
  if (f.tutorial) {
    exploreAll(f, st);
    return;
  }
  exploreAround(f, st, save.pos, visionRadius(save, data));
}

export function skipTutorial(save: TowerSaveData, data: TowerGameData): TowerSaveData | null {
  const f = floorOf(data, save.floor);
  if (!f || !f.tutorial) return null;
  const target = floorOf(data, f.id - 1);
  if (!target) return null;
  const next = cloneSave(save);
  const events: TowerEvent[] = [];
  if (!descend(next, data, f, target.id, events)) return null;
  exploreCurrent(next, data);
  return next;
}

export function step(
  save: TowerSaveData,
  data: TowerGameData,
  dir: Dir,
  skills?: TowerSkillDef[],
): StepResult {
  const next = cloneSave(save);
  const events: TowerEvent[] = [];
  const fail = (block: BlockInfo): StepResult => ({ save: next, events, moved: false, block, dead: false });

  if (next.hp <= 0) return fail({ reason: 'dead' });
  const floor = floorOf(data, next.floor);
  if (!floor) return fail({ reason: 'edge' });
  const st = cloneFloorState(stateOf(next, floor.id));
  next.floors[String(floor.id)] = st;

  const d = DELTA[dir];
  const tx = next.pos.x + d.x;
  const ty = next.pos.y + d.y;
  if (!inBounds(floor, tx, ty)) return fail({ reason: 'edge' });
  const k = xyKey(tx, ty);
  const target: Pos = { x: tx, y: ty };

  const ent = entityAt(floor, st, next, tx, ty);
  if (ent) {
    if (ent.kind === 'companion' && ent.companionId) {
      if (next.companions.indexOf(ent.companionId) < 0) next.companions.push(ent.companionId);
      events.push({ type: 'rescue', companionId: ent.companionId });
      next.pos = target;
      events.push({ type: 'move', to: target });
      applyCell(next, data, floor, st, tx, ty, events);
      regenQi(next, data);
      exploreCurrent(next, data);
      return { save: next, events, moved: true, block: null, dead: next.hp <= 0 };
    }
    if (ent.enemy) {
      const stats = computeStats(next, data);
      const res = resolveCombat(stats, ent.enemy, skills, availableSkills(next, data));
      if (!res.canWin) return fail({ reason: 'combat', need: res.block ?? undefined });
      next.qi = stats.qi - res.qiCost;
      next.hp = stats.hp + res.heal - res.loss;
      addOnce(st.defeated, ent.id);
      events.push({
        type: 'combat',
        enemy: ent.enemy.name,
        loss: res.loss,
        turns: res.turns,
        qiCost: res.qiCost,
        exp: ent.enemy.exp,
      });
      const ups = gainExp(next, data, ent.enemy.exp);
      for (let i = 0; i < ups.length; i++) events.push({ type: 'levelup', level: ups[i] });
      next.pos = target;
      events.push({ type: 'move', to: target });
      applyCell(next, data, floor, st, tx, ty, events);
      regenQi(next, data);
      exploreCurrent(next, data);
      return { save: next, events, moved: true, block: null, dead: next.hp <= 0 };
    }
  }

  const tile = tileAt(floor, st, tx, ty);

  if (tile === 'wall') return fail({ reason: 'wall' });
  if (tile === 'gate') return fail({ reason: 'gate' });
  if (tile === 'illusion') {
    if (!hasPassive(next, data, 'detect')) return fail(needCompanion(data, 'detect'));
    addOnce(st.revealed, k);
    events.push({ type: 'reveal', at: target });
  } else if (tile === 'crack') {
    if (!hasPassive(next, data, 'brute')) return fail(needCompanion(data, 'brute'));
    addOnce(st.broken, k);
    events.push({ type: 'break', at: target });
  } else if (tile === 'doorY' || tile === 'doorB' || tile === 'doorR') {
    const ck = tile === 'doorY' ? 'yellow' : tile === 'doorB' ? 'blue' : 'red';
    if (next.cards[ck] <= 0) return fail({ reason: 'needCard', need: ck });
    next.cards[ck] -= 1;
    addOnce(st.opened, k);
    events.push({ type: 'door', tile, at: target });
  } else if (tile === 'tech') {
    if (!hasPassive(next, data, 'decode')) return fail(needCompanion(data, 'decode'));
    addOnce(st.opened, k);
    events.push({ type: 'door', tile, at: target });
  } else if (tile === 'block') {
    if (!hasPassive(next, data, 'push')) return fail(needCompanion(data, 'push'));
    const bx = tx + d.x;
    const by = ty + d.y;
    const bt = tileAt(floor, st, bx, by);
    if (!inBounds(floor, bx, by)) return fail({ reason: 'pushBlocked' });
    if (bt !== 'floor' && bt !== 'plate') return fail({ reason: 'pushBlocked' });
    if (entityAt(floor, st, next, bx, by)) return fail({ reason: 'pushBlocked' });
    let origin = k;
    const pkeys = Object.keys(st.pushed);
    for (let i = 0; i < pkeys.length; i++) {
      const p = st.pushed[pkeys[i]];
      if (p.x === tx && p.y === ty) {
        origin = pkeys[i];
        break;
      }
    }
    st.pushed[origin] = { x: bx, y: by };
    events.push({ type: 'push', from: target, to: { x: bx, y: by } });
    if (bt === 'plate') triggerPlate(floor, st, bx, by, events);
  } else if (tile === 'stairsDown') {
    if (!floor.tutorial && !bossDefeated(floor, st)) return fail({ reason: 'bossAlive' });
    if (descend(next, data, floor, floor.id - 1, events)) {
      regenQi(next, data);
      exploreCurrent(next, data);
      return { save: next, events, moved: true, block: null, dead: false };
    }
  } else if (tile === 'stairsUp') {
    if (descend(next, data, floor, floor.id + 1, events)) {
      regenQi(next, data);
      exploreCurrent(next, data);
      return { save: next, events, moved: true, block: null, dead: false };
    }
  }

  next.pos = target;
  events.push({ type: 'move', to: target });
  applyCell(next, data, floor, st, tx, ty, events);
  if (tile === 'conveyor' || tile === 'swamp') runSlide(next, data, floor, st, dir, events);
  regenQi(next, data);
  exploreCurrent(next, data);
  if (next.hp <= 0) {
    next.hp = 0;
    events.push({ type: 'dead' });
    return { save: next, events, moved: true, block: null, dead: true };
  }
  return { save: next, events, moved: true, block: null, dead: false };
}

export function previewCombat(
  save: TowerSaveData,
  data: TowerGameData,
  enemy: EnemyInst,
  skills?: TowerSkillDef[],
): CombatResult {
  return resolveCombat(computeStats(save, data), enemy, skills, availableSkills(save, data));
}
