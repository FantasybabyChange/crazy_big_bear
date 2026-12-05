import { describe, expect, it } from 'vitest';
import heroRaw from '../data/hero.json';
import companionsRaw from '../data/companions.json';
import equipsRaw from '../data/equips.json';
import floorIndexRaw from '../data/floors/index.json';
import f11Raw from '../data/floors/f11.json';
import f10Raw from '../data/floors/f10.json';
import { assembleFloors } from '../core/floor-manifest';
import type { FloorIndex } from '../core/floor-manifest';
import { buildTowerData } from '../core/loader';
import { bestSkillCombo, exploreCurrent, previewCombat, resolveCombat, skipTutorial, step } from '../core/tower';
import { solveFloor } from '../core/solver';
import { tileAt, stateOf, findTile, bossDefeated, emptyFloorState, isExplored, exploreAround, exploreAll } from '../core/floor';
import { CONVEYOR_FILES, TILE_FILES, tileFile } from '../core/tile-art';
import {
  VISION_BASE,
  VISION_DETECT_BONUS,
  VISION_PER_LEVELS,
  availableSkills,
  computeStats,
  equipItem,
  expNeed,
  gainExp,
  hasPassive,
  useDrink,
  visionRadius,
} from '../core/progress';
import {
  START_FLOOR,
  TOWER_SAVE_VERSION,
  cleanName,
  cloneSave,
  defaultSave,
  displayName,
  parseSave,
} from '../core/tower-save';
import type {
  CompanionDef,
  Dir,
  EnemyInst,
  EquipDef,
  FloorDef,
  HeroDef,
  Special,
  TowerGameData,
  TowerSaveData,
  TowerSkillDef,
  TowerStats,
} from '../core/tower-types';

const HERO = heroRaw as unknown as HeroDef;
const COMPANIONS = companionsRaw as unknown as CompanionDef[];
const EQUIPS = equipsRaw as unknown as EquipDef[];
const FLOOR_INDEX = floorIndexRaw as unknown as FloorIndex;
const FLOORS = assembleFloors(FLOOR_INDEX, {
  f11: f11Raw as unknown as FloorDef,
  f10: f10Raw as unknown as FloorDef,
});
const DATA = buildTowerData(HERO, COMPANIONS, EQUIPS, FLOORS);

const stats = (hp: number, atk: number, def: number, qi = 10, hpMax = hp, qiMax = 10): TowerStats => ({
  hp,
  hpMax,
  atk,
  def,
  qi,
  qiMax,
});

const enemy = (hp: number, atk: number, def: number, special: Special[] = [], exp = 10): EnemyInst => ({
  id: 'e',
  kind: 'wolf',
  name: '测试怪',
  hp,
  atk,
  def,
  special,
  exp,
});

const skill = (id: string, kind: TowerSkillDef['kind'], power: number, qiCost: number): TowerSkillDef => ({
  id,
  name: id,
  owner: 'hero',
  kind,
  power,
  qiCost,
});

function mkFloor(grid: string[], extra?: Partial<FloorDef>): FloorDef {
  const base: FloorDef = {
    id: 10,
    biome: 'forest',
    name: '测试层',
    w: grid[0].length,
    h: grid.length,
    grid,
    start: { x: 1, y: 1 },
    entities: [],
    links: {},
    equips: {},
    bossId: 'b',
  };
  return { ...base, ...extra };
}

function mkData(floors: FloorDef[]): TowerGameData {
  return buildTowerData(HERO, COMPANIONS, EQUIPS, floors);
}

function walk(save: TowerSaveData, data: TowerGameData, dirs: Dir[]): TowerSaveData {
  let s = save;
  for (let i = 0; i < dirs.length; i++) {
    const r = step(s, data, dirs[i]);
    expect(r.block).toBe(null);
    expect(r.moved).toBe(true);
    s = r.save;
  }
  return s;
}

const atF10 = (data: TowerGameData = DATA): TowerSaveData => defaultSave(data, 10);
const F10 = DATA.floors['10'];
const F11 = DATA.floors['11'];

const BOSS10 = enemy(120, 26, 10, [], 30);

describe('tower-combat', () => {
  it('plain loss follows (turns-1) x eDmg', () => {
    const r = resolveCombat(stats(300, 15, 10), BOSS10);
    expect(r.myDmg).toBe(5);
    expect(r.turns).toBe(24);
    expect(r.eDmg).toBe(16);
    expect(r.loss).toBe(368);
    expect(r.canWin).toBe(false);
    expect(r.block).toBe('lethal');
  });

  it('F10 budget example becomes winnable after supplies', () => {
    const r = resolveCombat(stats(300, 19, 12), BOSS10);
    expect(r.myDmg).toBe(9);
    expect(r.turns).toBe(14);
    expect(r.eDmg).toBe(14);
    expect(r.loss).toBe(182);
    expect(r.canWin).toBe(true);
  });

  it('zero damage blocks the move', () => {
    const r = resolveCombat(stats(300, 10, 10), BOSS10);
    expect(r.canWin).toBe(false);
    expect(r.block).toBe('noDamage');
  });

  it('first strike adds one extra enemy turn', () => {
    const r = resolveCombat(stats(300, 19, 12), enemy(120, 26, 10, ['first']));
    expect(r.turns).toBe(14);
    expect(r.loss).toBe(196);
  });

  it('double doubles enemy damage', () => {
    const r = resolveCombat(stats(300, 19, 12), enemy(120, 26, 10, ['double']));
    expect(r.eDmg).toBe(28);
    expect(r.loss).toBe(364);
    expect(r.canWin).toBe(false);
  });

  it('solid halves my damage with floor and min 1', () => {
    const r = resolveCombat(stats(300, 19, 12), enemy(120, 26, 10, ['solid']));
    expect(r.myDmg).toBe(4);
    expect(r.turns).toBe(30);
    expect(r.loss).toBe(406);
  });

  it('vamp extends the fight deterministically', () => {
    const r = resolveCombat(stats(300, 20, 10), enemy(100, 20, 10, ['vamp']));
    expect(r.myDmg).toBe(10);
    expect(r.eDmg).toBe(10);
    expect(r.turns).toBe(19);
    expect(r.loss).toBe(180);
    expect(r.canWin).toBe(true);
  });

  it('vamp stall is unwinnable when heal >= myDmg', () => {
    const r = resolveCombat(stats(300, 15, 10), enemy(100, 20, 10, ['vamp']));
    expect(r.canWin).toBe(false);
    expect(r.block).toBe('vampStall');
  });

  it('first + vamp + double stack in one simulation', () => {
    const r = resolveCombat(stats(2000, 40, 10, 10, 2000), enemy(200, 30, 10, ['first', 'vamp', 'double']));
    expect(r.eDmg).toBe(40);
    expect(r.myDmg).toBe(30);
    expect(r.canWin).toBe(true);
    expect(r.loss).toBe(r.turns * 40);
  });

  it('damage skill raises myDmg and cuts turns', () => {
    const s = skill('d', 'damage', 8, 3);
    const r = resolveCombat(stats(300, 15, 10), BOSS10, [s], [s]);
    expect(r.myDmg).toBe(13);
    expect(r.turns).toBe(10);
    expect(r.loss).toBe(144);
    expect(r.qiCost).toBe(3);
    expect(r.canWin).toBe(true);
  });

  it('pierce skill lowers enemy defence', () => {
    const s = skill('p', 'pierce', 10, 3);
    const r = resolveCombat(stats(300, 15, 10), BOSS10, [s], [s]);
    expect(r.myDmg).toBe(15);
    expect(r.turns).toBe(8);
    expect(r.loss).toBe(112);
  });

  it('shield skill absorbs loss with min 0', () => {
    const s = skill('s', 'shield', 150, 4);
    const r = resolveCombat(stats(300, 19, 12), enemy(200, 30, 10, ['first']), [s], [s]);
    expect(r.loss).toBe(264);
    expect(r.canWin).toBe(true);
    const big = skill('s2', 'shield', 9999, 4);
    expect(resolveCombat(stats(300, 19, 12), BOSS10, [big], [big]).loss).toBe(0);
  });

  it('heal skill raises effective hp up to hpMax', () => {
    const s = skill('h', 'heal', 100, 4);
    const r = resolveCombat(stats(150, 19, 12, 10, 300), BOSS10, [s], [s]);
    expect(r.heal).toBe(100);
    expect(r.canWin).toBe(true);
    const capped = resolveCombat(stats(280, 19, 12, 10, 300), BOSS10, [s], [s]);
    expect(capped.heal).toBe(20);
  });

  it('rejects skills when qi is short', () => {
    const s = skill('d', 'damage', 8, 3);
    const r = resolveCombat(stats(300, 15, 10, 2), BOSS10, [s], [s]);
    expect(r.canWin).toBe(false);
    expect(r.block).toBe('qi');
  });

  it('rejects skills the hero does not own', () => {
    const s = skill('x', 'damage', 8, 3);
    expect(resolveCombat(stats(300, 15, 10), BOSS10, [s], []).block).toBe('owner');
  });

  it('bestSkillCombo picks the cheapest winning combo', () => {
    const owned = [skill('strike', 'damage', 8, 3), skill('shield', 'shield', 60, 4)];
    const combo = bestSkillCombo(stats(300, 15, 10), BOSS10, owned);
    expect(combo).toHaveLength(1);
    expect(combo[0].id).toBe('strike');
  });

  it('bestSkillCombo returns empty when plain already wins', () => {
    expect(bestSkillCombo(stats(300, 19, 12), BOSS10, [skill('strike', 'damage', 8, 3)])).toHaveLength(0);
  });
});

describe('tower-progress', () => {
  it('initial stats match the design draft', () => {
    const s = computeStats(defaultSave(DATA), DATA);
    expect(s).toEqual({ hp: 300, hpMax: 300, atk: 15, def: 10, qi: 10, qiMax: 10 });
  });

  it('supplies add permanent atk/def/hpMax', () => {
    const save = defaultSave(DATA);
    save.supplies = { coffee: 2, armor: 1, lunch: 1 };
    const s = computeStats(save, DATA);
    expect(s.atk).toBe(19);
    expect(s.def).toBe(12);
    expect(s.hpMax).toBe(350);
  });

  it('level 20 plus supplies plus equips reaches the endgame draft', () => {
    const save = defaultSave(DATA);
    save.level = 20;
    save.supplies = { coffee: 30, armor: 30, lunch: 20 };
    equipItem(save, DATA, 'keyboard');
    equipItem(save, DATA, 'chairpad');
    equipItem(save, DATA, 'thermos');
    const s = computeStats(save, DATA);
    expect(s.atk).toBe(92);
    expect(s.def).toBe(85);
    expect(s.hpMax).toBe(1640);
    expect(s.qiMax).toBe(14);
  });

  it('exp curve and level cap', () => {
    expect(expNeed(HERO, 1)).toBe(20);
    expect(expNeed(HERO, 2)).toBe(35);
    const save = defaultSave(DATA);
    expect(gainExp(save, DATA, 19)).toEqual([]);
    expect(save.level).toBe(1);
    expect(gainExp(save, DATA, 1)).toEqual([2]);
    expect(save.exp).toBe(0);
    gainExp(save, DATA, 999999);
    expect(save.level).toBe(20);
    expect(save.exp).toBe(0);
  });

  it('level up refills qi and grants the hpMax delta', () => {
    const save = defaultSave(DATA);
    save.hp = 100;
    save.qi = 0;
    gainExp(save, DATA, 20);
    expect(save.level).toBe(2);
    expect(save.hp).toBe(110);
    expect(save.qi).toBe(computeStats(save, DATA).qiMax);
  });

  it('equipment occupies three slots and replaces', () => {
    const save = defaultSave(DATA);
    equipItem(save, DATA, 'stapler');
    expect(computeStats(save, DATA).atk).toBe(19);
    equipItem(save, DATA, 'keyboard');
    expect(save.equipment.weapon).toBe('keyboard');
    expect(computeStats(save, DATA).atk).toBe(23);
    equipItem(save, DATA, 'headphone');
    expect(computeStats(save, DATA).qiMax).toBe(14);
    expect(equipItem(save, DATA, 'nope')).toBe(false);
  });

  it('drinks heal from inventory and clamp at hpMax', () => {
    const save = defaultSave(DATA);
    save.drinks.tea = 2;
    save.hp = 100;
    expect(useDrink(save, DATA, 'tea')).toBe(100);
    expect(save.hp).toBe(200);
    expect(save.drinks.tea).toBe(1);
    save.hp = 280;
    expect(useDrink(save, DATA, 'tea')).toBe(20);
    expect(save.drinks.tea).toBe(0);
    expect(useDrink(save, DATA, 'tea')).toBe(0);
    save.drinks.meal = 1;
    save.hp = 0;
    expect(useDrink(save, DATA, 'meal')).toBe(300);
  });

  it('only collected companions grant passives and skills', () => {
    const save = defaultSave(DATA);
    expect(hasPassive(save, DATA, 'brute')).toBe(true);
    expect(hasPassive(save, DATA, 'push')).toBe(false);
    expect(availableSkills(save, DATA).map((s) => s.id)).toEqual(['heroStrike', 'chaosShield']);
    save.companions.push('mimi', 'chuan', 'huanhuan');
    expect(hasPassive(save, DATA, 'decode')).toBe(true);
    expect(availableSkills(save, DATA)).toHaveLength(5);
  });
});

describe('tower-move', () => {
  it('F10 start position and chaos collected', () => {
    const save = atF10();
    expect(save.floor).toBe(10);
    expect(save.pos).toEqual({ x: 1, y: 1 });
    expect(save.companions).toEqual(['chaos']);
  });

  it('walls block without consuming qi', () => {
    const save = atF10();
    const r = step(save, DATA, 'up');
    expect(r.moved).toBe(false);
    expect(r.block?.reason).toBe('wall');
    expect(r.save.qi).toBe(10);
    expect(step(save, DATA, 'left').block?.reason).toBe('wall');
  });

  it('each successful step regenerates one qi up to qiMax', () => {
    const save = atF10();
    save.qi = 0;
    const a = step(save, DATA, 'down');
    expect(a.save.qi).toBe(1);
    const b = step(a.save, DATA, 'right');
    expect(b.save.pos).toEqual({ x: 2, y: 2 });
    expect(b.save.supplies.coffee).toBe(1);
    expect(computeStats(b.save, DATA).atk).toBe(17);
    let s = b.save;
    for (let i = 0; i < 20; i++) {
      s = step(s, DATA, 'left').save;
      s = step(s, DATA, 'right').save;
    }
    expect(s.qi).toBe(10);
  });

  it('coffee pickup is recorded once per coordinate', () => {
    const save = walk(atF10(), DATA, ['right', 'down']);
    expect(stateOf(save, 10).picked.indexOf('2,2')).toBeGreaterThanOrEqual(0);
    const back = walk(save, DATA, ['up', 'down']);
    expect(back.supplies.coffee).toBe(1);
    expect(tileAt(F10, stateOf(back, 10), 2, 2)).toBe('floor');
  });

  it('yellow door needs and consumes a card', () => {
    const atDoor = atF10();
    atDoor.pos = { x: 15, y: 10 };
    atDoor.cards.yellow = 1;
    const noCard = cloneSave(atDoor);
    noCard.cards.yellow = 0;
    expect(step(noCard, DATA, 'down').block?.reason).toBe('needCard');
    const opened = step(atDoor, DATA, 'down');
    expect(opened.moved).toBe(true);
    expect(opened.save.cards.yellow).toBe(0);
    expect(opened.save.pos).toEqual({ x: 15, y: 11 });
    expect(tileAt(F10, stateOf(opened.save, 10), 15, 11)).toBe('floor');
  });

  it('stairs down are gated by the floor boss', () => {
    const save = atF10();
    save.pos = { x: 15, y: 18 };
    expect(step(save, DATA, 'down').block?.reason).toBe('combat');
    save.pos = { x: 15, y: 20 };
    expect(step(save, DATA, 'down').block?.reason).toBe('bossAlive');
  });

  it('boss fight deducts hp, grants exp and levels up', () => {
    const save = atF10();
    save.pos = { x: 15, y: 18 };
    save.supplies = { coffee: 2, armor: 1, lunch: 0 };
    const r = step(save, DATA, 'down');
    expect(r.moved).toBe(true);
    expect(r.save.hp).toBe(128);
    expect(r.save.level).toBe(2);
    expect(r.save.exp).toBe(10);
    expect(bossDefeated(F10, stateOf(r.save, 10))).toBe(true);
    expect(r.events.filter((e) => e.type === 'combat')).toHaveLength(1);
    expect(r.events.filter((e) => e.type === 'levelup')).toHaveLength(1);
  });

  it('skill cast on bump spends qi then regenerates one', () => {
    const save = atF10();
    save.pos = { x: 14, y: 4 };
    save.qi = 10;
    const r = step(save, DATA, 'down', [HERO.skill]);
    expect(r.moved).toBe(true);
    expect(r.save.hp).toBe(284);
    expect(r.save.qi).toBe(8);
    expect(r.save.level).toBe(1);
  });

  it('unwinnable boss blocks the move and keeps state', () => {
    const save = atF10();
    save.pos = { x: 15, y: 18 };
    const r = step(save, DATA, 'down');
    expect(r.moved).toBe(false);
    expect(r.save.hp).toBe(300);
    expect(r.save.pos).toEqual({ x: 15, y: 18 });
    expect(bossDefeated(F10, stateOf(r.save, 10))).toBe(false);
  });

  it('previewCombat matches the settled result', () => {
    const save = atF10();
    save.supplies = { coffee: 2, armor: 1, lunch: 0 };
    const p = previewCombat(save, DATA, BOSS10);
    expect(p.loss).toBe(182);
    expect(p.canWin).toBe(true);
  });
});

describe('tower-mechanism', () => {
  const corridor = (ch: string) => mkFloor(['#######', '#..' + ch + '..#', '#.....#', '#######']);

  it('thorn hurts without chaos and is immune with chaos', () => {
    const data = mkData([corridor('^')]);
    const lone = atF10(data);
    lone.companions = [];
    expect(walk(lone, data, ['right', 'right']).hp).toBe(290);
    expect(walk(atF10(data), data, ['right', 'right']).hp).toBe(300);
  });

  it('trap hurts once, chaos immunes, chuan reveals safely', () => {
    const data = mkData([corridor('X')]);
    const lone = atF10(data);
    lone.companions = [];
    const hurt = walk(lone, data, ['right', 'right']);
    expect(hurt.hp).toBe(280);
    expect(stateOf(hurt, 10).revealed.indexOf('3,1')).toBeGreaterThanOrEqual(0);
    expect(walk(hurt, data, ['left', 'right']).hp).toBe(280);
    const chuan = atF10(data);
    chuan.companions = ['chuan'];
    expect(walk(chuan, data, ['right', 'right']).hp).toBe(300);
    expect(walk(atF10(data), data, ['right', 'right']).hp).toBe(300);
  });

  it('crack wall needs chaos brute', () => {
    const data = mkData([corridor('C')]);
    const lone = atF10(data);
    lone.companions = [];
    const r = step(walk(lone, data, ['right']), data, 'right');
    expect(r.block?.reason).toBe('needCompanion');
    expect(r.block?.need).toBe('chaos');
    const ok = walk(atF10(data), data, ['right', 'right']);
    expect(ok.pos).toEqual({ x: 3, y: 1 });
    expect(stateOf(ok, 10).broken.indexOf('3,1')).toBeGreaterThanOrEqual(0);
  });

  it('illusion wall needs chuan detect', () => {
    const data = mkData([corridor('I')]);
    const lone = atF10(data);
    lone.companions = [];
    expect(step(walk(lone, data, ['right']), data, 'right').block?.need).toBe('chuan');
    const chuan = atF10(data);
    chuan.companions = ['chuan'];
    const ok = walk(chuan, data, ['right', 'right']);
    expect(ok.pos).toEqual({ x: 3, y: 1 });
    expect(stateOf(ok, 10).revealed.indexOf('3,1')).toBeGreaterThanOrEqual(0);
  });

  it('tech door needs huanhuan decode and no card', () => {
    const data = mkData([corridor('T')]);
    const lone = atF10(data);
    lone.companions = [];
    expect(step(walk(lone, data, ['right']), data, 'right').block?.need).toBe('huanhuan');
    const huan = atF10(data);
    huan.companions = ['huanhuan'];
    const ok = walk(huan, data, ['right', 'right']);
    expect(ok.pos).toEqual({ x: 3, y: 1 });
    expect(ok.cards.yellow).toBe(0);
  });

  it('closed gate blocks and opened gate passes', () => {
    const data = mkData([corridor('G')]);
    const save = atF10(data);
    expect(step(walk(save, data, ['right']), data, 'right').block?.reason).toBe('gate');
    const opened = cloneSave(save);
    opened.floors['10'] = { defeated: [], picked: [], opened: ['3,1'], broken: [], revealed: [], explored: [], pushed: {} };
    expect(walk(opened, data, ['right', 'right']).pos).toEqual({ x: 3, y: 1 });
  });

  it('block push needs mimi and opens the linked gate on a plate', () => {
    const floor = mkFloor(
      ['#########', '#.......#', '#.P.O.G.#', '#.......#', '#########'],
      { links: { '4,2': ['6,2'] } },
    );
    const data = mkData([floor]);
    const lone = atF10(data);
    lone.companions = [];
    expect(step(walk(lone, data, ['down']), data, 'right').block?.need).toBe('mimi');
    const mimi = atF10(data);
    mimi.companions = ['mimi'];
    const pushed = walk(mimi, data, ['down', 'right', 'right']);
    expect(pushed.pos).toEqual({ x: 3, y: 2 });
    const st = stateOf(pushed, 10);
    expect(st.pushed['2,2']).toEqual({ x: 4, y: 2 });
    expect(st.opened.indexOf('6,2')).toBeGreaterThanOrEqual(0);
    expect(tileAt(floor, st, 6, 2)).toBe('floor');
    expect(tileAt(floor, st, 2, 2)).toBe('floor');
    expect(tileAt(floor, st, 3, 2)).toBe('floor');
    expect(tileAt(floor, st, 4, 2)).toBe('block');
  });

  it('hero stepping on a plate also opens linked gates', () => {
    const floor = mkFloor(['#######', '#..O.G#', '#######'], { links: { '3,1': ['5,1'] } });
    const data = mkData([floor]);
    const save = walk(atF10(data), data, ['right', 'right']);
    expect(save.pos).toEqual({ x: 3, y: 1 });
    expect(stateOf(save, 10).opened.indexOf('5,1')).toBeGreaterThanOrEqual(0);
  });

  it('push into a wall is blocked', () => {
    const data = mkData([mkFloor(['#######', '#...P##', '#######'])]);
    const save = atF10(data);
    save.companions = ['mimi'];
    expect(step(walk(save, data, ['right', 'right']), data, 'right').block?.reason).toBe('pushBlocked');
  });

  it('conveyor chains along its arrows and slides do not regen qi', () => {
    const data = mkData([mkFloor(['#########', '#.......#', '#..RRR..#', '#.......#', '#########'])]);
    const save = atF10(data);
    save.qi = 0;
    const r = step(walk(save, data, ['down', 'right']), data, 'right');
    expect(r.save.pos).toEqual({ x: 6, y: 2 });
    expect(r.events.filter((e) => e.type === 'slide')).toHaveLength(3);
    expect(r.save.qi).toBe(3);
  });

  it('swamp slides out along the entry direction', () => {
    const data = mkData([mkFloor(['#######', '#.....#', '#..~..#', '#..~..#', '#.....#', '#######'])]);
    const r = step(walk(atF10(data), data, ['right', 'right']), data, 'down');
    expect(r.save.pos).toEqual({ x: 3, y: 4 });
    expect(r.events.filter((e) => e.type === 'slide')).toHaveLength(2);
  });

  it('slide stops before walls', () => {
    const data = mkData([mkFloor(['#######', '#.....#', '#..~..#', '#..#..#', '#######'])]);
    const r = step(walk(atF10(data), data, ['right', 'right']), data, 'down');
    expect(r.save.pos).toEqual({ x: 3, y: 2 });
  });

  it('rescuing a companion adds its passive and skill once', () => {
    const floor = mkFloor(['#######', '#.....#', '#######'], {
      entities: [{ id: 'c1', kind: 'companion', pos: { x: 3, y: 1 }, companionId: 'mimi' }],
    });
    const data = mkData([floor]);
    const r = step(walk(atF10(data), data, ['right']), data, 'right');
    expect(r.save.companions.indexOf('mimi')).toBeGreaterThanOrEqual(0);
    expect(hasPassive(r.save, data, 'push')).toBe(true);
    expect(r.events.filter((e) => e.type === 'rescue')).toHaveLength(1);
    const again = walk(r.save, data, ['left', 'right']);
    expect(again.companions.filter((c) => c === 'mimi')).toHaveLength(1);
  });

  it('equipment tile equips from the floor map', () => {
    const floor = mkFloor(['#######', '#..E..#', '#######'], { equips: { '3,1': 'keyboard' } });
    const data = mkData([floor]);
    const save = walk(atF10(data), data, ['right', 'right']);
    expect(save.equipment.weapon).toBe('keyboard');
    expect(computeStats(save, data).atk).toBe(23);
  });

  it('lethal hazard sets dead and clamps hp', () => {
    const data = mkData([corridor('^')]);
    const save = atF10(data);
    save.companions = [];
    save.hp = 5;
    const r = step(walk(save, data, ['right']), data, 'right');
    expect(r.dead).toBe(true);
    expect(r.save.hp).toBe(0);
    expect(step(r.save, data, 'left').block?.reason).toBe('dead');
  });
});

describe('tower-save', () => {
  it('default save uses version 4', () => {
    const save = defaultSave(DATA);
    expect(save.version).toBe(TOWER_SAVE_VERSION);
    expect(TOWER_SAVE_VERSION).toBe(4);
    expect(save.heroName).toBe('super bear');
    expect(save.appearance).toEqual({ gender: 'male', fur: 'gold', hair: 'flat' });
    expect(save.joystickOpacity).toBe(0.9);
  });

  it('roundtrips through JSON', () => {
    const save = defaultSave(DATA);
    save.supplies = { coffee: 2, armor: 1, lunch: 1 };
    save.companions.push('mimi');
    save.equipment.weapon = 'keyboard';
    save.appearance = { gender: 'female', fur: 'polar', hair: 'bun' };
    save.floors['10'] = {
      defeated: ['boss10'],
      picked: ['2,2'],
      opened: ['6,7'],
      broken: [],
      revealed: [],
      explored: ['1,1', '2,2'],
      pushed: { '2,2': { x: 3, y: 2 } },
    };
    expect(parseSave(JSON.stringify(save), DATA)).toEqual(save);
  });

  it('corrupt or foreign saves fall back to default', () => {
    expect(parseSave(null, DATA)).toEqual(defaultSave(DATA));
    expect(parseSave('{oops', DATA).version).toBe(4);
    expect(parseSave('{"version":2}', DATA).floor).toBe(11);
    expect(parseSave('[]', DATA).hp).toBe(300);
  });

  it('guards hostile field values', () => {
    const save = parseSave(
      '{"version":4,"level":999,"hp":"x","companions":["chaos","ghost",7],"appearance":{"fur":"neon","hair":"nope","gender":"female"},"cards":{"yellow":-5},"joystickOpacity":9}',
      DATA,
    );
    expect(save.level).toBe(20);
    expect(save.hp).toBe(300);
    expect(save.companions).toEqual(['chaos']);
    expect(save.appearance.fur).toBe('gold');
    expect(save.appearance.hair).toBe('flat');
    expect(save.appearance.gender).toBe('female');
    expect(save.cards.yellow).toBe(0);
    expect(save.joystickOpacity).toBe(1);
  });

  it('clamps joystick opacity and defaults missing values', () => {
    expect(parseSave('{"version":4}', DATA).joystickOpacity).toBe(0.9);
    expect(parseSave('{"version":4,"joystickOpacity":0}', DATA).joystickOpacity).toBe(0.1);
    expect(parseSave('{"version":4,"joystickOpacity":"x"}', DATA).joystickOpacity).toBe(0.9);
  });

  it('cloneSave is deep enough to mutate safely', () => {
    const a = defaultSave(DATA);
    const b = cloneSave(a);
    b.companions.push('mimi');
    b.supplies.coffee = 9;
    b.pos.x = 5;
    expect(a.companions).toEqual(['chaos']);
    expect(a.supplies.coffee).toBe(0);
    expect(a.pos.x).toBe(1);
  });

  it('names are trimmed, capped at 8 chars and fall back to canon', () => {
    expect(cleanName('   ')).toBe(undefined);
    expect(cleanName('  大熊  ')).toBe('大熊');
    expect(cleanName('123456789')).toBe('12345678');
    const save = defaultSave(DATA);
    expect(displayName(save, DATA, 'hero')).toBe('super bear');
    save.heroName = '打工熊';
    expect(displayName(save, DATA, 'hero')).toBe('打工熊');
    expect(displayName(save, DATA, 'mimi')).toBe('强熊');
    save.names.mimi = '老强';
    expect(displayName(save, DATA, 'mimi')).toBe('老强');
  });
});

describe('tower-fog', () => {
  it('vision radius grows with level and chuan detect', () => {
    const save = defaultSave(DATA);
    expect(visionRadius(save, DATA)).toBe(VISION_BASE);
    save.level = 5;
    expect(visionRadius(save, DATA)).toBe(VISION_BASE + 1);
    save.level = 10;
    expect(visionRadius(save, DATA)).toBe(VISION_BASE + 2);
    save.level = 20;
    expect(visionRadius(save, DATA)).toBe(VISION_BASE + 4);
    save.companions.push('chuan');
    expect(visionRadius(save, DATA)).toBe(VISION_BASE + 4 + VISION_DETECT_BONUS);
    expect(VISION_PER_LEVELS).toBe(5);
  });

  it('exploreAround lights a square clipped to bounds', () => {
    const f = DATA.floors['10'];
    const st = emptyFloorState();
    exploreAround(f, st, { x: 1, y: 1 }, 2);
    expect(isExplored(st, 1, 1)).toBe(true);
    expect(isExplored(st, 3, 3)).toBe(true);
    expect(isExplored(st, 0, 0)).toBe(true);
    expect(isExplored(st, 4, 1)).toBe(false);
    expect(st.explored.indexOf('-1,1')).toBe(-1);
  });

  it('exploreCurrent lights the spawn on boot', () => {
    const save = atF10();
    expect(stateOf(save, 10).explored).toHaveLength(0);
    exploreCurrent(save, DATA);
    expect(isExplored(stateOf(save, 10), 1, 1)).toBe(true);
    expect(isExplored(stateOf(save, 10), 3, 3)).toBe(true);
  });

  it('a successful step lights the destination neighbourhood', () => {
    const save = atF10();
    exploreCurrent(save, DATA);
    const r = step(save, DATA, 'down');
    expect(r.moved).toBe(true);
    expect(isExplored(stateOf(r.save, 10), 1, 2)).toBe(true);
    expect(isExplored(stateOf(r.save, 10), 1, 4)).toBe(true);
  });

  it('descending lights the new floor', () => {
    const lower = mkFloor(['#######', '#..<..#', '#.....#', '#######'], { id: 9 });
    const upper = mkFloor(['#######', '#..>..#', '#.....#', '#######'], { id: 10 });
    const data = mkData([upper, lower]);
    const save = atF10(data);
    save.floors['10'] = { defeated: ['b'], picked: [], opened: [], broken: [], revealed: [], explored: [], pushed: {} };
    save.pos = { x: 2, y: 1 };
    const r = step(save, data, 'right');
    expect(r.save.floor).toBe(9);
    expect(isExplored(stateOf(r.save, 9), 3, 1)).toBe(true);
  });

  it('explored survives save roundtrip and cloneSave is deep', () => {
    const save = atF10();
    exploreCurrent(save, DATA);
    const parsed = parseSave(JSON.stringify(save), DATA);
    expect(parsed.floors['10'].explored).toEqual(save.floors['10'].explored);
    const clone = cloneSave(save);
    clone.floors['10'].explored.push('99,99');
    expect(save.floors['10'].explored.indexOf('99,99')).toBe(-1);
  });

  it('corrupt explored field falls back to empty list', () => {
    const save = parseSave('{"version":4,"floors":{"10":{"explored":"nope"}}}', DATA);
    expect(save.floors['10'].explored).toEqual([]);
  });
});

describe('tower-tutorial', () => {
  const TEACH = F11.entities[0].enemy as EnemyInst;

  it('F11 is the tutorial floor and the new start', () => {
    expect(START_FLOOR).toBe(11);
    expect(F11.tutorial).toBe(true);
    expect(F11.bossId).toBe('');
    expect(F11.w).toBe(21);
    expect(F11.h).toBe(11);
    expect(F11.grid).toHaveLength(11);
    for (const row of F11.grid) expect(row).toHaveLength(21);
    expect(defaultSave(DATA).floor).toBe(11);
    expect(defaultSave(DATA).pos).toEqual({ x: 1, y: 1 });
    expect(F10.tutorial).toBe(undefined);
  });

  it('exploreCurrent lights the whole tutorial floor', () => {
    const save = defaultSave(DATA);
    exploreCurrent(save, DATA);
    const st = stateOf(save, 11);
    expect(st.explored).toHaveLength(231);
    expect(isExplored(st, 20, 10)).toBe(true);
    expect(isExplored(st, 3, 9)).toBe(true);
  });

  it('exploreAll is idempotent and stays in bounds', () => {
    const st = emptyFloorState();
    exploreAll(F11, st);
    exploreAll(F11, st);
    expect(st.explored).toHaveLength(231);
    expect(st.explored.indexOf('-1,0')).toBe(-1);
    expect(st.explored.indexOf('21,0')).toBe(-1);
    expect(st.explored.indexOf('0,11')).toBe(-1);
  });

  it('the teaching enemy is unwinnable bare but winnable with the hero skill', () => {
    const s = computeStats(defaultSave(DATA), DATA);
    const bare = resolveCombat(s, TEACH);
    expect(bare.myDmg).toBe(2);
    expect(bare.turns).toBe(30);
    expect(bare.loss).toBe(319);
    expect(bare.canWin).toBe(false);
    expect(bare.block).toBe('lethal');
    const skilled = resolveCombat(s, TEACH, [HERO.skill], [HERO.skill]);
    expect(skilled.myDmg).toBe(10);
    expect(skilled.turns).toBe(6);
    expect(skilled.loss).toBe(55);
    expect(skilled.qiCost).toBe(3);
    expect(skilled.canWin).toBe(true);
  });

  it('bestSkillCombo recommends the cheapest hero skill on F11', () => {
    const save = defaultSave(DATA);
    const combo = bestSkillCombo(computeStats(save, DATA), TEACH, availableSkills(save, DATA));
    expect(combo.map((s) => s.id)).toEqual(['heroStrike']);
  });

  it('bumping the teaching enemy without a skill is blocked', () => {
    const save = defaultSave(DATA);
    save.pos = { x: 5, y: 3 };
    const r = step(save, DATA, 'down');
    expect(r.moved).toBe(false);
    expect(r.block?.reason).toBe('combat');
    expect(r.save.hp).toBe(300);
    const ok = step(save, DATA, 'down', [HERO.skill]);
    expect(ok.moved).toBe(true);
    expect(ok.save.hp).toBe(245);
    expect(ok.save.pos).toEqual({ x: 5, y: 4 });
    expect(ok.save.level).toBe(1);
    expect(ok.save.exp).toBe(0);
  });

  it('tutorial stairs are not gated by a boss', () => {
    const save = defaultSave(DATA);
    save.pos = { x: 4, y: 9 };
    const r = step(save, DATA, 'left');
    expect(r.block).toBe(null);
    expect(r.save.floor).toBe(10);
    expect(r.save.pos).toEqual({ x: 1, y: 1 });
  });

  it('descending from the tutorial resets progress but keeps identity', () => {
    const save = defaultSave(DATA);
    save.heroName = '打工熊';
    save.appearance = { gender: 'female', fur: 'polar', hair: 'bun' };
    save.names.mimi = '老强';
    save.muted = true;
    save.musicOn = false;
    save.sfxOn = false;
    save.joystickOpacity = 0.9;
    save.level = 3;
    save.exp = 12;
    save.hp = 120;
    save.supplies = { coffee: 2, armor: 1, lunch: 1 };
    save.cards = { yellow: 1, blue: 1, red: 1 };
    save.drinks = { tea: 2, meal: 1 };
    save.companions.push('mimi');
    equipItem(save, DATA, 'keyboard');
    save.storySeen.push('intro');
    save.floors['11'] = {
      defeated: ['e11a'],
      picked: ['7,6'],
      opened: ['17,8'],
      broken: [],
      revealed: [],
      explored: ['1,1'],
      pushed: {},
    };
    save.pos = { x: 4, y: 9 };
    const s = step(save, DATA, 'left').save;
    expect(s.floor).toBe(10);
    expect(s.level).toBe(1);
    expect(s.exp).toBe(0);
    expect(s.hp).toBe(300);
    expect(s.qi).toBe(10);
    expect(s.supplies).toEqual({ coffee: 0, armor: 0, lunch: 0 });
    expect(s.cards).toEqual({ yellow: 0, blue: 0, red: 0 });
    expect(s.drinks).toEqual({ tea: 0, meal: 0 });
    expect(s.equipment).toEqual({ weapon: null, armor: null, trinket: null });
    expect(s.companions).toEqual(['chaos']);
    expect(s.storySeen).toEqual([]);
    expect(s.floors['11']).toBe(undefined);
    expect(s.heroName).toBe('打工熊');
    expect(s.appearance).toEqual({ gender: 'female', fur: 'polar', hair: 'bun' });
    expect(s.names.mimi).toBe('老强');
    expect(s.muted).toBe(true);
    expect(s.musicOn).toBe(false);
    expect(s.sfxOn).toBe(false);
    expect(s.joystickOpacity).toBe(0.9);
  });

  it('skipTutorial jumps straight to F10 with a fresh save', () => {
    const save = defaultSave(DATA);
    save.supplies.coffee = 3;
    save.level = 5;
    const next = skipTutorial(save, DATA);
    expect(next).not.toBe(null);
    expect(next!.floor).toBe(10);
    expect(next!.pos).toEqual({ x: 1, y: 1 });
    expect(next!.level).toBe(1);
    expect(next!.supplies.coffee).toBe(0);
    expect(isExplored(stateOf(next!, 10), 1, 1)).toBe(true);
    expect(save.level).toBe(5);
    expect(save.floor).toBe(11);
  });

  it('skipTutorial returns null off the tutorial floor or without a lower floor', () => {
    expect(skipTutorial(atF10(), DATA)).toBe(null);
    const solo = mkData([mkFloor(['#####', '#.>.#', '#####'], { id: 11, tutorial: true, bossId: '' })]);
    expect(skipTutorial(defaultSave(solo), solo)).toBe(null);
  });

  it('F11 is solvable end to end and lands on a reset F10', () => {
    const r = solveFloor(DATA, defaultSave(DATA), 11, 20000);
    expect(r.reason).toBe(null);
    expect(r.solved).toBe(true);
    expect(r.save.floor).toBe(10);
    expect(r.save.pos).toEqual({ x: 1, y: 1 });
    expect(r.save.level).toBe(1);
    expect(r.save.hp).toBe(300);
    expect(r.save.supplies).toEqual({ coffee: 0, armor: 0, lunch: 0 });
    expect(r.save.cards).toEqual({ yellow: 0, blue: 0, red: 0 });
    expect(r.log.join('|')).toContain('mob e11a loss=55');
  });
});

describe('tower-solver', () => {
  it('F10 grid is 31x23 and uses only known legend chars', () => {
    const f = F10;
    expect(f.grid).toHaveLength(23);
    const legal = '#.><123TICGOP^X~UDLRhHadlybrE';
    for (const row of f.grid) {
      expect(row).toHaveLength(31);
      for (const ch of row) expect(legal.indexOf(ch)).toBeGreaterThanOrEqual(0);
    }
  });

  it('F10 boss is unwinnable fresh but the floor is solvable', () => {
    const fresh = atF10();
    expect(previewCombat(fresh, DATA, BOSS10).canWin).toBe(false);
    const r = solveFloor(DATA, fresh, 10, 20000);
    expect(r.reason).toBe(null);
    expect(r.solved).toBe(true);
    expect(r.save.supplies.coffee).toBe(2);
    expect(r.save.supplies.armor).toBe(1);
    expect(r.save.cards.yellow).toBe(0);
    expect(r.save.hp).toBeGreaterThan(0);
    expect(r.save.pos).toEqual({ x: 15, y: 21 });
    expect(bossDefeated(F10, stateOf(r.save, 10))).toBe(true);
    expect(r.log.join('|')).toContain('boss loss=');
  });

  it('solver is deterministic across runs', () => {
    const a = solveFloor(DATA, atF10(), 10, 20000);
    const b = solveFloor(DATA, atF10(), 10, 20000);
    expect(a.moves).toBe(b.moves);
    expect(a.log).toEqual(b.log);
    expect(a.save).toEqual(b.save);
  });

  it('hero default skill alone clears the F10 boss from a fresh save', () => {
    const r = previewCombat(atF10(), DATA, BOSS10, [HERO.skill]);
    expect(r.canWin).toBe(true);
    expect(r.loss).toBe(144);
    expect(r.qiCost).toBe(3);
  });

  it('stairs down lead to the next floor once it exists', () => {
    const lower = mkFloor(['#######', '#..<..#', '#.....#', '#######'], { id: 9 });
    const upper = mkFloor(['#######', '#..>..#', '#.....#', '#######'], { id: 10 });
    const data = mkData([upper, lower]);
    const save = atF10(data);
    save.floors['10'] = { defeated: ['b'], picked: [], opened: [], broken: [], revealed: [], explored: [], pushed: {} };
    save.pos = { x: 2, y: 1 };
    const r = step(save, data, 'right');
    expect(r.moved).toBe(true);
    expect(r.save.floor).toBe(9);
    expect(r.save.pos).toEqual({ x: 3, y: 1 });
    expect(findTile(lower, 'stairsUp')).toHaveLength(1);
  });
});

describe('tile-art visual mapping', () => {
  const ART_FILES = [
    'floor', 'wall', 'door-y', 'door-b', 'door-r', 'tech', 'gate', 'illusion', 'crack',
    'thorn', 'trap', 'conveyor-u', 'conveyor-d', 'conveyor-l', 'conveyor-r', 'swamp',
    'block', 'plate', 'stairs-down', 'stairs-up', 'tea', 'meal', 'coffee', 'armor',
    'lunch', 'card-y', 'card-b', 'card-r', 'equip',
  ];

  it('TILE_FILES covers every TileType and resolves to the 29 exported art files', () => {
    const types = Object.keys(TILE_FILES);
    expect(types).toHaveLength(26);
    const files: string[] = [];
    for (const t of types) {
      const f = TILE_FILES[t as keyof typeof TILE_FILES];
      expect(ART_FILES).toContain(f);
      if (files.indexOf(f) < 0) files.push(f);
    }
    for (const d of Object.keys(CONVEYOR_FILES)) {
      const f = CONVEYOR_FILES[d];
      expect(ART_FILES).toContain(f);
      if (files.indexOf(f) < 0) files.push(f);
    }
    expect(files.sort()).toEqual(ART_FILES.slice().sort());
  });

  it('hidden trap looks like floor, revealed trap shows the trap marker', () => {
    const f = mkFloor(['#####', '#.X.#', '#####']);
    const st = emptyFloorState();
    expect(tileFile(f, st, 2, 1)).toBe('floor');
    st.revealed.push('2,1');
    expect(tileFile(f, st, 2, 1)).toBe('trap');
  });

  it('illusion looks like wall art until revealed, then floor', () => {
    const f = mkFloor(['#####', '#.I.#', '#####']);
    const st = emptyFloorState();
    expect(tileFile(f, st, 2, 1)).toBe('illusion');
    st.revealed.push('2,1');
    expect(tileFile(f, st, 2, 1)).toBe('floor');
  });

  it('conveyor picks the art matching its grid direction', () => {
    const f = mkFloor(['#######', '#.UDLR#', '#######']);
    const st = emptyFloorState();
    expect(tileFile(f, st, 2, 1)).toBe('conveyor-u');
    expect(tileFile(f, st, 3, 1)).toBe('conveyor-d');
    expect(tileFile(f, st, 4, 1)).toBe('conveyor-l');
    expect(tileFile(f, st, 5, 1)).toBe('conveyor-r');
  });

  it('pushed block vacates its origin and occupies the destination', () => {
    const f = mkFloor(['######', '#.P..#', '######']);
    const st = emptyFloorState();
    expect(tileFile(f, st, 2, 1)).toBe('block');
    st.pushed['2,1'] = { x: 3, y: 1 };
    expect(tileFile(f, st, 2, 1)).toBe('floor');
    expect(tileFile(f, st, 3, 1)).toBe('block');
  });

  it('picked pickup / opened door / broken crack all render as floor', () => {
    const f = mkFloor(['#######', '#.a1C.#', '#######']);
    const st = emptyFloorState();
    expect(tileFile(f, st, 2, 1)).toBe('coffee');
    expect(tileFile(f, st, 3, 1)).toBe('door-y');
    expect(tileFile(f, st, 4, 1)).toBe('crack');
    st.picked.push('2,1');
    st.opened.push('3,1');
    st.broken.push('4,1');
    expect(tileFile(f, st, 2, 1)).toBe('floor');
    expect(tileFile(f, st, 3, 1)).toBe('floor');
    expect(tileFile(f, st, 4, 1)).toBe('floor');
  });

  it('every F10 cell resolves to a known art file', () => {
    const f = DATA.floors['10'];
    const st = stateOf(atF10(), 10);
    for (let y = 0; y < f.h; y++) {
      for (let x = 0; x < f.w; x++) {
        expect(ART_FILES).toContain(tileFile(f, st, x, y));
      }
    }
    expect(tileFile(f, st, 0, 0)).toBe('wall');
    expect(tileFile(f, st, 1, 1)).toBe('floor');
    expect(tileFile(f, st, 15, 21)).toBe('stairs-down');
  });
});
