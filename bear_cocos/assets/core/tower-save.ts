import type {
  Appearance,
  CompanionId,
  FloorState,
  FurId,
  Gender,
  HairId,
  TowerGameData,
  TowerSaveData,
} from './tower-types';
import { cloneFloorState } from './floor';

export const TOWER_SAVE_KEY = 'crazy_big_bear_tower_v1';
export const TOWER_SAVE_VERSION = 4;
export const DEFAULT_COMPANION: CompanionId = 'chaos';
export const START_FLOOR = 11;
export const NAME_MAX = 8;

export const FUR_IDS: FurId[] = ['brown', 'black', 'polar', 'panda', 'sun', 'sloth', 'spectacled', 'gold'];
export const HAIR_IDS: HairId[] = ['flat', 'ahoge', 'spike', 'part', 'long', 'bun', 'curl', 'mohawk'];
export const GENDER_IDS: Gender[] = ['male', 'female'];
const COMPANIONS: CompanionId[] = ['chaos', 'mimi', 'chuan', 'huanhuan'];

export function defaultSave(data: TowerGameData, startFloor: number = START_FLOOR): TowerSaveData {
  const floor = data.floors[String(startFloor)];
  const b = data.hero.base;
  return {
    version: TOWER_SAVE_VERSION,
    floor: startFloor,
    pos: floor ? { x: floor.start.x, y: floor.start.y } : { x: 1, y: 1 },
    hp: b.hpMax,
    qi: b.qiMax,
    level: 1,
    exp: 0,
    supplies: { coffee: 0, armor: 0, lunch: 0 },
    cards: { yellow: 0, blue: 0, red: 0 },
    drinks: { tea: 0, meal: 0 },
    equipment: { weapon: null, armor: null, trinket: null },
    companions: [DEFAULT_COMPANION],
    heroName: data.hero.name,
    appearance: { ...data.hero.appearance },
    names: {},
    storySeen: [],
    floors: {},
    muted: false,
    musicOn: true,
    sfxOn: true,
    joystickOpacity: 0.9,
  };
}

export function cloneSave(s: TowerSaveData): TowerSaveData {
  const floors: Record<string, FloorState> = {};
  const keys = Object.keys(s.floors);
  for (let i = 0; i < keys.length; i++) floors[keys[i]] = cloneFloorState(s.floors[keys[i]]);
  return {
    ...s,
    pos: { x: s.pos.x, y: s.pos.y },
    supplies: { ...s.supplies },
    cards: { ...s.cards },
    drinks: { ...s.drinks },
    equipment: { ...s.equipment },
    companions: s.companions.slice(),
    appearance: { ...s.appearance },
    names: { ...s.names },
    storySeen: s.storySeen.slice(),
    floors,
  };
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && isFinite(v) ? v : fallback;
}

function strMap(v: unknown): Record<string, string> {
  if (!v || typeof v !== 'object') return {};
  const src = v as Record<string, unknown>;
  const out: Record<string, string> = {};
  const keys = Object.keys(src);
  for (let i = 0; i < keys.length; i++) {
    if (typeof src[keys[i]] === 'string') out[keys[i]] = src[keys[i]] as string;
  }
  return out;
}

function parseAppearance(v: unknown, fallback: Appearance): Appearance {
  if (!v || typeof v !== 'object') return { ...fallback };
  const a = v as Record<string, unknown>;
  const gender: Gender = a.gender === 'female' ? 'female' : 'male';
  const fur = FUR_IDS.indexOf(a.fur as FurId) >= 0 ? (a.fur as FurId) : fallback.fur;
  const hair = HAIR_IDS.indexOf(a.hair as HairId) >= 0 ? (a.hair as HairId) : fallback.hair;
  return { gender, fur, hair };
}

export function parseSave(raw: string | null, data: TowerGameData): TowerSaveData {
  const base = defaultSave(data);
  if (!raw) return base;
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    if (d.version !== TOWER_SAVE_VERSION) return base;
    const floors: Record<string, FloorState> = {};
    if (d.floors && typeof d.floors === 'object') {
      const src = d.floors as Record<string, unknown>;
      const keys = Object.keys(src);
      for (let i = 0; i < keys.length; i++) {
        const f = src[keys[i]];
        if (!f || typeof f !== 'object') continue;
        const o = f as Record<string, unknown>;
        floors[keys[i]] = {
          defeated: strList(o.defeated),
          picked: strList(o.picked),
          opened: strList(o.opened),
          broken: strList(o.broken),
          revealed: strList(o.revealed),
          explored: strList(o.explored),
          pushed: posMap(o.pushed),
        };
      }
    }
    const cards = d.cards && typeof d.cards === 'object' ? d.cards : {};
    const drinks = d.drinks && typeof d.drinks === 'object' ? d.drinks : {};
    const supplies = d.supplies && typeof d.supplies === 'object' ? d.supplies : {};
    const equipment = d.equipment && typeof d.equipment === 'object' ? d.equipment : {};
    const pos = d.pos && typeof d.pos === 'object' ? d.pos : base.pos;
    return {
      ...base,
      floor: num(d.floor, base.floor),
      pos: { x: num(pos.x, base.pos.x), y: num(pos.y, base.pos.y) },
      hp: num(d.hp, base.hp),
      qi: num(d.qi, base.qi),
      level: Math.max(1, Math.min(data.hero.levelCap, num(d.level, 1))),
      exp: Math.max(0, num(d.exp, 0)),
      supplies: {
        coffee: Math.max(0, num(supplies.coffee, 0)),
        armor: Math.max(0, num(supplies.armor, 0)),
        lunch: Math.max(0, num(supplies.lunch, 0)),
      },
      cards: {
        yellow: Math.max(0, num(cards.yellow, 0)),
        blue: Math.max(0, num(cards.blue, 0)),
        red: Math.max(0, num(cards.red, 0)),
      },
      drinks: {
        tea: Math.max(0, num(drinks.tea, 0)),
        meal: Math.max(0, num(drinks.meal, 0)),
      },
      equipment: {
        weapon: typeof equipment.weapon === 'string' ? equipment.weapon : null,
        armor: typeof equipment.armor === 'string' ? equipment.armor : null,
        trinket: typeof equipment.trinket === 'string' ? equipment.trinket : null,
      },
      companions: strList(d.companions).filter((x): x is CompanionId => COMPANIONS.indexOf(x as CompanionId) >= 0),
      heroName: typeof d.heroName === 'string' && d.heroName.trim() ? d.heroName : base.heroName,
      appearance: parseAppearance(d.appearance, base.appearance),
      names: strMap(d.names),
      storySeen: strList(d.storySeen),
      floors,
      muted: typeof d.muted === 'boolean' ? d.muted : false,
      musicOn: typeof d.musicOn === 'boolean' ? d.musicOn : true,
      sfxOn: typeof d.sfxOn === 'boolean' ? d.sfxOn : true,
      joystickOpacity: Math.max(0.1, Math.min(1, num(d.joystickOpacity, 0.9))),
    };
  } catch (e) {
    console.warn('tower save corrupted, reset to default', e);
    return base;
  }
}

function strList(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

function posMap(v: unknown): Record<string, { x: number; y: number }> {
  const out: Record<string, { x: number; y: number }> = {};
  if (!v || typeof v !== 'object') return out;
  const src = v as Record<string, unknown>;
  const keys = Object.keys(src);
  for (let i = 0; i < keys.length; i++) {
    const p = src[keys[i]];
    if (!p || typeof p !== 'object') continue;
    const o = p as Record<string, unknown>;
    out[keys[i]] = { x: num(o.x, 0), y: num(o.y, 0) };
  }
  return out;
}

export function cleanName(raw: string): string | undefined {
  const n = raw.trim();
  if (!n) return undefined;
  return n.length > NAME_MAX ? n.slice(0, NAME_MAX) : n;
}

export function displayName(save: TowerSaveData, data: TowerGameData, id: string): string {
  if (id === 'hero') {
    if (!save.heroName || save.heroName === data.hero.name) return data.hero.name;
    return cleanName(save.heroName) ?? data.hero.name;
  }
  const c = data.companions[id];
  const canon = c ? c.name : id;
  const raw = save.names[id];
  if (!raw || raw === canon) return canon;
  return cleanName(raw) ?? canon;
}
