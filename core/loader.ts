import type { BearDef, EnemyDef, GameData, StageDef, StoryLine } from './types';

export function buildGameData(
  bears: BearDef[],
  enemies: EnemyDef[],
  stages: StageDef[],
  story: Record<string, StoryLine[]>,
): GameData {
  return {
    bears: Object.fromEntries(bears.map((b) => [b.id, b])),
    enemies: Object.fromEntries(enemies.map((e) => [e.id, e])),
    stages,
    story,
  };
}
