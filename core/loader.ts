import type { BearDef, EnemyDef, GameData, StageDef, StoryLine } from './types';
import type { CompanionDef, EquipDef, FloorDef, HeroDef, TowerGameData, TowerSkillDef } from './tower-types';

export function buildGameData(
  bears: BearDef[],
  enemies: EnemyDef[],
  stages: StageDef[],
  story: Record<string, StoryLine[]>,
): GameData {
  return {
    bears: bears.reduce<Record<string, BearDef>>((m, b) => { m[b.id] = b; return m; }, {}),
    enemies: enemies.reduce<Record<string, EnemyDef>>((m, e) => { m[e.id] = e; return m; }, {}),
    stages,
    story,
  };
}

export function buildTowerData(
  hero: HeroDef,
  companions: CompanionDef[],
  equips: EquipDef[],
  floors: FloorDef[],
): TowerGameData {
  const skills: TowerSkillDef[] = [hero.skill];
  for (let i = 0; i < companions.length; i++) skills.push(companions[i].skill);
  return {
    hero,
    companions: companions.reduce<Record<string, CompanionDef>>((m, c) => { m[c.id] = c; return m; }, {}),
    equips: equips.reduce<Record<string, EquipDef>>((m, e) => { m[e.id] = e; return m; }, {}),
    floors: floors.reduce<Record<string, FloorDef>>((m, f) => { m[String(f.id)] = f; return m; }, {}),
    skills,
  };
}
