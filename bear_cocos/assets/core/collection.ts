import type { BearDef, GameData, SaveData } from './types';

export function initialUnlocked(data: GameData): string[] {
  return Object.values(data.bears).filter((b) => b.unlock.type === 'initial').map((b) => b.id);
}

export function milestoneUnlocked(data: GameData, progress: number): string[] {
  return Object.values(data.bears)
    .filter((b) => b.unlock.type === 'milestone' && b.unlock.stage <= progress)
    .map((b) => b.id);
}

export function reconcileUnlocks(save: SaveData, data: GameData): void {
  const set = new Set(save.unlocked);
  for (const id of initialUnlocked(data)) set.add(id);
  for (const id of milestoneUnlocked(data, save.progress)) set.add(id);
  save.unlocked = Array.from(set);
  if (!set.has(save.activeBear)) save.activeBear = save.unlocked[0] ?? save.activeBear;
}

export function isUnlocked(save: SaveData, bearId: string): boolean {
  return save.unlocked.includes(bearId);
}

export function unlockOnClear(save: SaveData, data: GameData, stageId: number): string[] {
  const added: string[] = [];
  for (const b of Object.values(data.bears)) {
    if (b.unlock.type === 'milestone' && b.unlock.stage === stageId && !save.unlocked.includes(b.id)) {
      save.unlocked.push(b.id);
      added.push(b.id);
    }
  }
  return added;
}

export function buyBear(save: SaveData, data: GameData, bearId: string): boolean {
  const def = data.bears[bearId];
  if (!def || def.unlock.type !== 'shop') return false;
  if (save.unlocked.includes(bearId) || save.gold < def.unlock.cost) return false;
  save.gold -= def.unlock.cost;
  save.unlocked.push(bearId);
  return true;
}

export function setActive(save: SaveData, bearId: string): boolean {
  if (!save.unlocked.includes(bearId)) return false;
  save.activeBear = bearId;
  return true;
}

export function unlockText(def: BearDef): string {
  switch (def.unlock.type) {
    case 'initial':
      return '初始解锁';
    case 'milestone':
      return `第${def.unlock.stage}关首通解锁`;
    case 'shop':
      return `商店 ${def.unlock.cost} 金币`;
  }
}