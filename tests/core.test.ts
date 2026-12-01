import { describe, expect, it } from 'vitest';
import bearsRaw from '../data/bears.json';
import enemiesRaw from '../data/enemies.json';
import stagesRaw from '../data/stages.json';
import storyRaw from '../data/story.json';
import { simulateBattle } from '../core/battle';
import { buildGameData } from '../core/loader';
import { LEVEL_CAP, offlineGold, soloStats, statsAtLevel, upgradeCost, waveHeal } from '../core/growth';
import { customName, DEFAULT_ACTIVE, defaultSave, levelOf, parseSave, SAVE_VERSION } from '../core/save';
import { buyBear, initialUnlocked, isUnlocked, reconcileUnlocks, setActive, unlockOnClear, unlockText } from '../core/collection';
import type { BearDef, EnemyDef, GameData, StageDef, StoryLine } from '../core/types';
import { SPECIES_NAMES, SPRITES } from '../preview/bearDraw';

const DATA = buildGameData(
  bearsRaw as unknown as BearDef[],
  enemiesRaw as unknown as EnemyDef[],
  stagesRaw as unknown as StageDef[],
  storyRaw as unknown as Record<string, StoryLine[]>,
);

const solo = (bearId: string, level = 1) => ({ bearId, level });
const seeds = [1, 2, 3, 7, 42, 99];

describe('battle', () => {
  it('same seed produces identical events', () => {
    const a = simulateBattle(solo('chaos'), DATA.stages[2], DATA, 42);
    const b = simulateBattle(solo('chaos'), DATA.stages[2], DATA, 42);
    expect(a.events).toEqual(b.events);
    expect(a.win).toBe(b.win);
  });

  it('applies solo buff to the active bear', () => {
    const r = simulateBattle(solo('chaos'), DATA.stages[0], DATA, 42);
    const ally = r.units.find((u) => u.side === 'ally')!;
    expect(ally.maxHp).toBe(Math.round(620 * 2.2));
    expect(r.units.filter((u) => u.side === 'ally')).toHaveLength(1);
  });

  it('stage 1 winnable at level 1', () => {
    for (const seed of seeds) {
      expect(simulateBattle(solo('chaos'), DATA.stages[0], DATA, seed).win).toBe(true);
    }
  });

  it('stage 5 boss winnable at level 6', () => {
    for (const seed of seeds) {
      expect(simulateBattle(solo('chaos', 6), DATA.stages[4], DATA, seed).win).toBe(true);
    }
  });

  it('stage 10 not winnable at level 1', () => {
    for (const seed of seeds) {
      expect(simulateBattle(solo('chaos'), DATA.stages[9], DATA, seed).win).toBe(false);
    }
  });

  it('stage 10 winnable at level 12', () => {
    for (const seed of seeds) {
      expect(simulateBattle(solo('chaos', 12), DATA.stages[9], DATA, seed).win).toBe(true);
    }
  });

  it('always terminates with an end event', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const r = simulateBattle(solo('chaos', 3), DATA.stages[4], DATA, seed);
      expect(r.ticks).toBeLessThanOrEqual(500);
      expect(r.events[r.events.length - 1].type).toBe('end');
    }
  });

  it('heals between waves', () => {
    const r = simulateBattle(solo('chaos', 6), DATA.stages[4], DATA, 7);
    expect(r.events.some((e) => e.type === 'skill' && e.skill === '波间回复' && e.kind === 'heal')).toBe(true);
  });

  it('healer casts heal skill', () => {
    const r = simulateBattle(solo('mimi', 3), DATA.stages[1], DATA, 7);
    expect(r.events.some((e) => e.type === 'skill' && e.skill === '蜂蜜疗愈' && e.kind === 'heal')).toBe(true);
  });

  it('tank casts shield skill', () => {
    const r = simulateBattle(solo('chaos', 3), DATA.stages[1], DATA, 7);
    expect(r.events.some((e) => e.type === 'skill' && e.skill === '坚壁守护' && e.kind === 'shield')).toBe(true);
  });

  it('mage aoe hits multiple targets', () => {
    const r = simulateBattle(solo('lvlv', 3), DATA.stages[0], DATA, 3);
    const aoes = r.events.filter((e) => e.type === 'skill' && e.skill === '暴风雪');
    expect(aoes.length).toBeGreaterThan(0);
    expect(aoes.some((e) => e.type === 'skill' && e.targets.length >= 2)).toBe(true);
  });

  it('multi-wave stage emits wave events', () => {
    const r = simulateBattle(solo('chaos', 6), DATA.stages[4], DATA, 7);
    expect(r.events.filter((e) => e.type === 'wave')).toHaveLength(2);
  });
});

describe('growth', () => {
  it('stats scale with level', () => {
    const base = { hp: 100, atk: 50, def: 20, spd: 100 };
    expect(statsAtLevel(base, 1)).toEqual(base);
    const s10 = statsAtLevel(base, 10);
    expect(s10.hp).toBe(208);
    expect(s10.atk).toBe(104);
  });

  it('solo buff scales hp/atk/spd but not def', () => {
    const s = soloStats({ hp: 100, atk: 50, def: 20, spd: 100 });
    expect(s).toEqual({ hp: 220, atk: 65, def: 20, spd: 130 });
  });

  it('wave heal is 30% of max hp', () => {
    expect(waveHeal(1000)).toBe(300);
  });

  it('upgrade cost increases', () => {
    expect(upgradeCost(2)).toBeGreaterThan(upgradeCost(1));
    expect(upgradeCost(10)).toBeGreaterThan(upgradeCost(5));
  });

  it('offline gold capped at 480 minutes', () => {
    expect(offlineGold(100, 10 * 60000)).toBe(200);
    expect(offlineGold(100, 99999 * 60000)).toBe(9600);
    expect(offlineGold(100, -1000)).toBe(0);
  });

  it('level cap defined', () => {
    expect(LEVEL_CAP).toBe(50);
  });
});

describe('save', () => {
  it('roundtrip', () => {
    const s = defaultSave();
    s.gold = 999;
    s.activeBear = 'chuan';
    s.unlocked = ['chaos', 'chuan'];
    s.levels['chuan'] = 5;
    const parsed = parseSave(JSON.stringify(s));
    expect(parsed.gold).toBe(999);
    expect(parsed.activeBear).toBe('chuan');
    expect(parsed.unlocked).toEqual(['chaos', 'chuan']);
    expect(levelOf(parsed, 'chuan')).toBe(5);
    expect(levelOf(parsed, 'mimi')).toBe(1);
  });

  it('corrupt save falls back to default', () => {
    expect(parseSave('{bad json').gold).toBe(defaultSave().gold);
    expect(parseSave(null).activeBear).toBe(DEFAULT_ACTIVE);
    expect(parseSave('{"version":99}').version).toBe(SAVE_VERSION);
  });

  it('migrates v1 team to v2 activeBear', () => {
    const v1 = JSON.stringify({ version: 1, gold: 300, progress: 8, team: ['chuan', 'mimi'], levels: { chuan: 4 }, names: { chuan: '小红' } });
    const s = parseSave(v1);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.activeBear).toBe('chuan');
    expect(s.gold).toBe(300);
    expect(s.progress).toBe(8);
    expect(levelOf(s, 'chuan')).toBe(4);
    expect(customName(s, 'chuan')).toBe('小红');
    expect(s.unlocked).toEqual([]);
  });

  it('custom names override and blank reverts', () => {
    const s = defaultSave();
    s.names['chuan'] = '小红';
    expect(customName(s, 'chuan')).toBe('小红');
    expect(customName(s, 'mimi')).toBeUndefined();
    s.names['mimi'] = '   ';
    expect(customName(s, 'mimi')).toBeUndefined();
  });

  it('parseSave guards invalid fields', () => {
    expect(parseSave('{"version":2,"unlocked":[],"names":null}').names).toEqual({});
    expect(parseSave('{"version":2,"unlocked":[],"muted":"yes"}').muted).toBe(false);
    expect(parseSave('{"version":2,"unlocked":"nope"}').unlocked).toEqual([]);
    expect(parseSave('{"version":2,"unlocked":[1,"chaos"]}').unlocked).toEqual(['chaos']);
  });
});

describe('collection', () => {
  it('initial unlocked is the four starter bears', () => {
    const ids = initialUnlocked(DATA);
    expect(ids).toHaveLength(4);
    for (const id of ['chaos', 'chuan', 'mimi', 'huanhuan']) expect(ids).toContain(id);
  });

  it('reconcile grants initial and milestone by progress', () => {
    const s = defaultSave();
    reconcileUnlocks(s, DATA);
    expect(s.unlocked).toHaveLength(4);
    expect(isUnlocked(s, 'smallK')).toBe(false);
    s.progress = 8;
    reconcileUnlocks(s, DATA);
    expect(isUnlocked(s, 'smallK')).toBe(true);
    expect(isUnlocked(s, 'lvlv')).toBe(false);
    s.progress = 11;
    reconcileUnlocks(s, DATA);
    expect(isUnlocked(s, 'lvlv')).toBe(true);
  });

  it('reconcile fixes invalid activeBear', () => {
    const s = defaultSave();
    s.activeBear = 'nonexistent';
    reconcileUnlocks(s, DATA);
    expect(s.unlocked).toContain(s.activeBear);
  });

  it('unlockOnClear grants milestone bear once', () => {
    const s = defaultSave();
    reconcileUnlocks(s, DATA);
    expect(unlockOnClear(s, DATA, 8)).toEqual(['smallK']);
    expect(unlockOnClear(s, DATA, 8)).toEqual([]);
  });

  it('setActive only for unlocked bears', () => {
    const s = defaultSave();
    reconcileUnlocks(s, DATA);
    expect(setActive(s, 'chuan')).toBe(true);
    expect(s.activeBear).toBe('chuan');
    expect(setActive(s, 'smallK')).toBe(false);
  });

  it('buyBear deducts gold and unlocks shop bear', () => {
    const shopBear: BearDef = {
      id: 'shopbear', name: '商店熊', species: 'brown', role: 'tank', desc: '', color: '#000000',
      base: { hp: 100, atk: 10, def: 10, spd: 100 },
      skill: { id: 's', name: 's', desc: '', charge: 4, effect: { type: 'shield', target: 'ally_all', power: 1 } },
      unlock: { type: 'shop', cost: 500 },
    };
    const mock: GameData = { bears: { shopbear: shopBear }, enemies: {}, stages: [], story: {} };
    const s = defaultSave();
    s.gold = 600;
    expect(buyBear(s, mock, 'shopbear')).toBe(true);
    expect(s.gold).toBe(100);
    expect(isUnlocked(s, 'shopbear')).toBe(true);
    expect(buyBear(s, mock, 'shopbear')).toBe(false);
    s.gold = 100;
    const s2 = defaultSave();
    expect(buyBear(s2, mock, 'shopbear')).toBe(false);
  });

  it('unlockText describes conditions', () => {
    expect(unlockText(DATA.bears['chaos'])).toBe('初始解锁');
    expect(unlockText(DATA.bears['smallK'])).toBe('第8关首通解锁');
    const shopBear: BearDef = { ...DATA.bears['chaos'], unlock: { type: 'shop', cost: 500 } };
    expect(unlockText(shopBear)).toBe('商店 500 金币');
  });
});

describe('sprites', () => {
  it('every sprite map is 16x16 with palette-covered chars', () => {
    for (const [kind, def] of Object.entries(SPRITES)) {
      expect(def.map.length, kind).toBe(16);
      def.map.forEach((row, y) => {
        expect(row.length, `${kind} row ${y}`).toBe(16);
        for (const ch of row) {
          if (ch === '.') continue;
          expect(def.palette[ch], `${kind} row ${y} char ${ch}`).toBeTruthy();
        }
      });
    }
  });

  it('all bear species and enemy kinds have sprites', () => {
    for (const b of Object.values(DATA.bears)) {
      expect(SPRITES[b.species], b.id).toBeTruthy();
      expect(SPECIES_NAMES[b.species], b.id).toBeTruthy();
    }
    for (const e of Object.values(DATA.enemies)) {
      expect(SPRITES[e.kind], e.id).toBeTruthy();
    }
  });
});