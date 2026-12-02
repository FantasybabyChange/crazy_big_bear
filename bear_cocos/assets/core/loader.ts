import type { BearDef, EnemyDef, GameData, StageDef, StoryLine } from './types';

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
