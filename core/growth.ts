import type { Stats } from './types';

export const LEVEL_CAP = 50;
export const OFFLINE_CAP_MINUTES = 480;

export const SOLO_HP = 2.2;
export const SOLO_ATK = 1.3;
export const SOLO_SPD = 1.3;
export const WAVE_HEAL_RATIO = 0.3;

export function statsAtLevel(base: Stats, level: number): Stats {
  const k = 1 + 0.12 * (level - 1);
  return {
    hp: Math.round(base.hp * k),
    atk: Math.round(base.atk * k),
    def: Math.round(base.def * k),
    spd: Math.round(base.spd * k),
  };
}

export function soloStats(s: Stats): Stats {
  return {
    hp: Math.round(s.hp * SOLO_HP),
    atk: Math.round(s.atk * SOLO_ATK),
    def: s.def,
    spd: Math.round(s.spd * SOLO_SPD),
  };
}

export function waveHeal(maxHp: number): number {
  return Math.round(maxHp * WAVE_HEAL_RATIO);
}

export function upgradeCost(level: number): number {
  return Math.round((20 * Math.pow(level, 1.35)) / 5) * 5;
}

export function offlineGold(rewardPerWin: number, elapsedMs: number): number {
  const minutes = Math.min(Math.max(0, elapsedMs / 60000), OFFLINE_CAP_MINUTES);
  return Math.floor((minutes * rewardPerWin) / 5);
}

export function powerScore(s: Stats): number {
  return Math.round(s.hp / 5 + s.atk * 2 + s.def * 1.5 + s.spd);
}
