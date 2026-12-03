import type {
  CompanionId,
  EquipSlot,
  HeroDef,
  Passive,
  TowerGameData,
  TowerSaveData,
  TowerSkillDef,
  TowerStats,
} from './tower-types';

export const SUPPLY_ATK = 2;
export const SUPPLY_DEF = 2;
export const SUPPLY_HP = 50;
export const TEA_HEAL = 100;
export const MEAL_HEAL = 300;
export const QI_PER_STEP = 1;
export const VISION_BASE = 2;
export const VISION_PER_LEVELS = 5;
export const VISION_DETECT_BONUS = 2;
export const EQUIP_SLOTS: EquipSlot[] = ['weapon', 'armor', 'trinket'];

export function expNeed(hero: HeroDef, level: number): number {
  return hero.expBase + (level - 1) * hero.expStep;
}

export function baseStats(hero: HeroDef, level: number): { hpMax: number; atk: number; def: number; qiMax: number } {
  const n = level - 1;
  const g = hero.growth;
  return {
    hpMax: hero.base.hpMax + n * g.hpMax,
    atk: hero.base.atk + Math.floor(n / g.atkEvery) * g.atk,
    def: hero.base.def + Math.floor(n / g.defEvery) * g.def,
    qiMax: hero.base.qiMax + Math.floor(n / g.qiEvery) * g.qiMax,
  };
}

export function equipBonus(
  data: TowerGameData,
  save: TowerSaveData,
): { hpMax: number; atk: number; def: number; qiMax: number } {
  const out = { hpMax: 0, atk: 0, def: 0, qiMax: 0 };
  for (let i = 0; i < EQUIP_SLOTS.length; i++) {
    const id = save.equipment[EQUIP_SLOTS[i]];
    if (!id) continue;
    const e = data.equips[id];
    if (!e) continue;
    out.hpMax += e.hpMax ?? 0;
    out.atk += e.atk ?? 0;
    out.def += e.def ?? 0;
    out.qiMax += e.qiMax ?? 0;
  }
  return out;
}

export function computeStats(save: TowerSaveData, data: TowerGameData): TowerStats {
  const b = baseStats(data.hero, save.level);
  const eq = equipBonus(data, save);
  const hpMax = b.hpMax + eq.hpMax + save.supplies.lunch * SUPPLY_HP;
  const qiMax = b.qiMax + eq.qiMax;
  return {
    hp: Math.max(0, Math.min(save.hp, hpMax)),
    hpMax,
    atk: b.atk + eq.atk + save.supplies.coffee * SUPPLY_ATK,
    def: b.def + eq.def + save.supplies.armor * SUPPLY_DEF,
    qi: Math.max(0, Math.min(save.qi, qiMax)),
    qiMax,
  };
}

export function gainExp(save: TowerSaveData, data: TowerGameData, amount: number): number[] {
  const ups: number[] = [];
  const cap = data.hero.levelCap;
  if (save.level >= cap) return ups;
  save.exp += amount;
  while (save.level < cap && save.exp >= expNeed(data.hero, save.level)) {
    save.exp -= expNeed(data.hero, save.level);
    const before = baseStats(data.hero, save.level);
    save.level += 1;
    const after = baseStats(data.hero, save.level);
    save.hp += after.hpMax - before.hpMax;
    ups.push(save.level);
  }
  if (save.level >= cap) save.exp = 0;
  const s = computeStats(save, data);
  save.hp = s.hp;
  if (ups.length > 0) save.qi = s.qiMax;
  return ups;
}

export function equipItem(save: TowerSaveData, data: TowerGameData, id: string): boolean {
  const e = data.equips[id];
  if (!e) return false;
  save.equipment[e.slot] = id;
  const s = computeStats(save, data);
  save.hp = s.hp;
  save.qi = s.qi;
  return true;
}

export function useDrink(save: TowerSaveData, data: TowerGameData, kind: 'tea' | 'meal'): number {
  if (save.drinks[kind] <= 0) return 0;
  const s = computeStats(save, data);
  const amount = kind === 'tea' ? TEA_HEAL : MEAL_HEAL;
  const healed = Math.min(amount, s.hpMax - s.hp);
  if (healed <= 0) return 0;
  save.drinks[kind] -= 1;
  save.hp = s.hp + healed;
  return healed;
}

export function regenQi(save: TowerSaveData, data: TowerGameData): void {
  const s = computeStats(save, data);
  save.qi = Math.min(s.qiMax, save.qi + QI_PER_STEP);
}

export function availableSkills(save: TowerSaveData, data: TowerGameData): TowerSkillDef[] {
  const out: TowerSkillDef[] = [data.hero.skill];
  const ids = Object.keys(data.companions);
  for (let i = 0; i < ids.length; i++) {
    const c = data.companions[ids[i]];
    if (save.companions.indexOf(c.id) >= 0) out.push(c.skill);
  }
  return out;
}

export function skillAvailable(save: TowerSaveData, skill: TowerSkillDef): boolean {
  return skill.owner === 'hero' || save.companions.indexOf(skill.owner as CompanionId) >= 0;
}

export function hasPassive(save: TowerSaveData, data: TowerGameData, passive: Passive): boolean {
  const ids = Object.keys(data.companions);
  for (let i = 0; i < ids.length; i++) {
    const c = data.companions[ids[i]];
    if (c.passive === passive && save.companions.indexOf(c.id) >= 0) return true;
  }
  return false;
}

export function visionRadius(save: TowerSaveData, data: TowerGameData): number {
  const detect = hasPassive(save, data, 'detect') ? VISION_DETECT_BONUS : 0;
  return VISION_BASE + Math.floor(save.level / VISION_PER_LEVELS) + detect;
}

export function passiveOwner(data: TowerGameData, passive: Passive): CompanionId | null {
  const ids = Object.keys(data.companions);
  for (let i = 0; i < ids.length; i++) {
    const c = data.companions[ids[i]];
    if (c.passive === passive) return c.id;
  }
  return null;
}
