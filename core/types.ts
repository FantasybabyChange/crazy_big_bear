export type Role = 'tank' | 'bruiser' | 'healer' | 'ranger' | 'mage' | 'support';

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
}

export type SkillEffect =
  | { type: 'shield'; target: 'ally_all'; power: number }
  | { type: 'multi_hit'; target: 'enemy_front'; hits: number; power: number }
  | { type: 'heal'; target: 'ally_lowest'; power: number }
  | { type: 'pierce'; target: 'enemy_front'; power: number; ignoreDef: number }
  | { type: 'aoe'; target: 'enemy_all'; power: number }
  | { type: 'haste'; target: 'ally_all'; gauge: number; healPower: number };

export interface SkillDef {
  id: string;
  name: string;
  desc: string;
  charge: number;
  effect: SkillEffect;
}

export type UnlockDef =
  | { type: 'initial' }
  | { type: 'milestone'; stage: number }
  | { type: 'shop'; cost: number };

export interface BearDef {
  id: string;
  name: string;
  species: string;
  role: Role;
  desc: string;
  color: string;
  base: Stats;
  skill: SkillDef;
  unlock: UnlockDef;
}

export interface EnemyDef {
  id: string;
  name: string;
  kind: string;
  color: string;
  stats: Stats;
  skill?: SkillDef;
}

export interface StageDef {
  id: number;
  name: string;
  biome: string;
  waves: { id: string; level: number }[][];
  reward: { gold: number };
}

export interface StoryLine {
  speaker: string;
  text: string;
}

export interface GameData {
  bears: Record<string, BearDef>;
  enemies: Record<string, EnemyDef>;
  stages: StageDef[];
  story: Record<string, StoryLine[]>;
}

export interface TeamMember {
  bearId: string;
  level: number;
}

export type BattleEvent =
  | { tick: number; type: 'wave'; wave: number }
  | { tick: number; type: 'attack'; src: string; dst: string; dmg: number; crit: boolean }
  | { tick: number; type: 'skill'; src: string; skill: string; targets: string[]; amounts: number[]; kind: 'damage' | 'heal' | 'shield' | 'haste' }
  | { tick: number; type: 'death'; unit: string }
  | { tick: number; type: 'end'; win: boolean };

export interface BattleUnit {
  id: string;
  name: string;
  side: 'ally' | 'enemy';
  color: string;
  kind: string;
  maxHp: number;
  wave: number;
}

export interface BattleResult {
  win: boolean;
  ticks: number;
  events: BattleEvent[];
  units: BattleUnit[];
}

export interface SaveData {
  version: number;
  gold: number;
  progress: number;
  activeBear: string;
  unlocked: string[];
  levels: Record<string, number>;
  names: Record<string, string>;
  storySeen: string[];
  lastSeen: number;
  speed: number;
  muted: boolean;
}
