import type { SaveData } from './types';

export const SAVE_KEY = 'crazy_big_bear_save_v1';
export const SAVE_VERSION = 2;
export const DEFAULT_ACTIVE = 'chaos';

export function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    gold: 120,
    progress: 0,
    activeBear: DEFAULT_ACTIVE,
    unlocked: [],
    levels: {},
    names: {},
    storySeen: [],
    lastSeen: Date.now(),
    speed: 1,
    muted: false,
  };
}

function migrateV1(d: Record<string, unknown>): SaveData {
  const base = defaultSave();
  const team = Array.isArray(d.team) ? d.team.filter((x): x is string => typeof x === 'string') : [];
  return {
    ...base,
    gold: typeof d.gold === 'number' ? d.gold : base.gold,
    progress: typeof d.progress === 'number' ? d.progress : base.progress,
    activeBear: team[0] ?? DEFAULT_ACTIVE,
    unlocked: [],
    levels: d.levels && typeof d.levels === 'object' ? (d.levels as Record<string, number>) : {},
    names: d.names && typeof d.names === 'object' ? (d.names as Record<string, string>) : {},
    storySeen: Array.isArray(d.storySeen) ? d.storySeen.filter((x): x is string => typeof x === 'string') : [],
    lastSeen: typeof d.lastSeen === 'number' ? d.lastSeen : base.lastSeen,
    speed: typeof d.speed === 'number' ? d.speed : base.speed,
    muted: typeof d.muted === 'boolean' ? d.muted : false,
  };
}

export function parseSave(raw: string | null): SaveData {
  if (!raw) return defaultSave();
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return defaultSave();
    if (d.version === 1) return migrateV1(d);
    if (d.version !== SAVE_VERSION || !Array.isArray(d.unlocked)) return defaultSave();
    const names = d.names && typeof d.names === 'object' ? d.names : {};
    const unlocked = d.unlocked.filter((x: unknown): x is string => typeof x === 'string');
    const activeBear = typeof d.activeBear === 'string' && d.activeBear ? d.activeBear : DEFAULT_ACTIVE;
    return {
      ...defaultSave(),
      ...d,
      version: SAVE_VERSION,
      activeBear,
      unlocked,
      names,
      muted: typeof d.muted === 'boolean' ? d.muted : false,
    };
  } catch (e) {
    console.warn('save corrupted, reset to default', e);
    return defaultSave();
  }
}

export function levelOf(save: SaveData, bearId: string): number {
  return save.levels[bearId] ?? 1;
}

export function customName(save: SaveData, bearId: string): string | undefined {
  const n = save.names[bearId];
  return n && n.trim() ? n.trim() : undefined;
}