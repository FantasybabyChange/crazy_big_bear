export type Dir = 'up' | 'down' | 'left' | 'right';

export interface Pos {
  x: number;
  y: number;
}

export interface TowerStats {
  hp: number;
  hpMax: number;
  atk: number;
  def: number;
  qi: number;
  qiMax: number;
}

export type Special = 'first' | 'double' | 'vamp' | 'solid';

export interface EnemyInst {
  id: string;
  kind: string;
  name: string;
  hp: number;
  atk: number;
  def: number;
  special: Special[];
  exp: number;
}

export type CompanionId = 'chaos' | 'mimi' | 'chuan' | 'huanhuan';

export type Passive = 'brute' | 'push' | 'detect' | 'decode';

export type SkillKind = 'damage' | 'heal' | 'shield' | 'pierce';

export interface TowerSkillDef {
  id: string;
  name: string;
  owner: 'hero' | CompanionId;
  kind: SkillKind;
  power: number;
  qiCost: number;
}

export interface CompanionDef {
  id: CompanionId;
  name: string;
  species: string;
  personality: string;
  passive: Passive;
  skill: TowerSkillDef;
}

export type EquipSlot = 'weapon' | 'armor' | 'trinket';

export interface EquipDef {
  id: string;
  name: string;
  slot: EquipSlot;
  atk?: number;
  def?: number;
  hpMax?: number;
  qiMax?: number;
}

export type TileType =
  | 'floor'
  | 'wall'
  | 'doorY'
  | 'doorB'
  | 'doorR'
  | 'tech'
  | 'gate'
  | 'illusion'
  | 'crack'
  | 'thorn'
  | 'trap'
  | 'conveyor'
  | 'swamp'
  | 'block'
  | 'plate'
  | 'stairsDown'
  | 'stairsUp'
  | 'tea'
  | 'meal'
  | 'coffee'
  | 'armor'
  | 'lunch'
  | 'cardY'
  | 'cardB'
  | 'cardR'
  | 'equip';

export interface Entity {
  id: string;
  kind: 'enemy' | 'boss' | 'companion';
  pos: Pos;
  enemy?: EnemyInst;
  companionId?: CompanionId;
}

export interface FloorDef {
  id: number;
  biome: string;
  name: string;
  w: number;
  h: number;
  grid: string[];
  start: Pos;
  entities: Entity[];
  links: Record<string, string[]>;
  equips: Record<string, string>;
  bossId: string;
  tutorial?: boolean;
  storyPre?: string;
  storyPost?: string;
}

export interface FloorState {
  defeated: string[];
  picked: string[];
  opened: string[];
  broken: string[];
  revealed: string[];
  explored: string[];
  pushed: Record<string, Pos>;
}

export type Gender = 'male' | 'female';

export type FurId =
  | 'brown'
  | 'black'
  | 'polar'
  | 'panda'
  | 'sun'
  | 'sloth'
  | 'spectacled'
  | 'gold';

export type HairId =
  | 'flat'
  | 'ahoge'
  | 'spike'
  | 'part'
  | 'long'
  | 'bun'
  | 'curl'
  | 'mohawk';

export interface Appearance {
  gender: Gender;
  fur: FurId;
  hair: HairId;
}

export interface Supplies {
  coffee: number;
  armor: number;
  lunch: number;
}

export interface TowerSaveData {
  version: number;
  floor: number;
  pos: Pos;
  hp: number;
  qi: number;
  level: number;
  exp: number;
  supplies: Supplies;
  cards: { yellow: number; blue: number; red: number };
  drinks: { tea: number; meal: number };
  equipment: Record<EquipSlot, string | null>;
  companions: CompanionId[];
  heroName: string;
  appearance: Appearance;
  names: Record<string, string>;
  storySeen: string[];
  floors: Record<string, FloorState>;
  muted: boolean;
  musicOn: boolean;
  sfxOn: boolean;
  joystickOpacity: number;
}

export interface HeroDef {
  id: string;
  name: string;
  base: { hpMax: number; atk: number; def: number; qiMax: number };
  growth: {
    hpMax: number;
    atk: number;
    atkEvery: number;
    def: number;
    defEvery: number;
    qiMax: number;
    qiEvery: number;
  };
  levelCap: number;
  expBase: number;
  expStep: number;
  skill: TowerSkillDef;
  appearance: Appearance;
}

export interface TowerGameData {
  hero: HeroDef;
  companions: Record<string, CompanionDef>;
  equips: Record<string, EquipDef>;
  floors: Record<string, FloorDef>;
  skills: TowerSkillDef[];
}

export type CombatBlock = 'noDamage' | 'lethal' | 'vampStall' | 'qi' | 'owner';

export interface CombatResult {
  canWin: boolean;
  loss: number;
  turns: number;
  qiCost: number;
  myDmg: number;
  eDmg: number;
  heal: number;
  block: CombatBlock | null;
}

export type MoveBlock =
  | 'edge'
  | 'wall'
  | 'gate'
  | 'needCard'
  | 'needCompanion'
  | 'combat'
  | 'pushBlocked'
  | 'bossAlive'
  | 'dead';

export interface BlockInfo {
  reason: MoveBlock;
  need?: string;
}

export type TowerEvent =
  | { type: 'move'; to: Pos }
  | { type: 'pickup'; tile: TileType; at: Pos; text: string }
  | { type: 'combat'; enemy: string; loss: number; turns: number; qiCost: number; exp: number }
  | { type: 'levelup'; level: number }
  | { type: 'hurt'; amount: number; source: string }
  | { type: 'door'; tile: TileType; at: Pos }
  | { type: 'break'; at: Pos }
  | { type: 'reveal'; at: Pos }
  | { type: 'push'; from: Pos; to: Pos }
  | { type: 'plate'; at: Pos; gates: string[] }
  | { type: 'slide'; to: Pos }
  | { type: 'rescue'; companionId: CompanionId }
  | { type: 'stairs'; floor: number }
  | { type: 'equip'; id: string }
  | { type: 'dead' };

export interface StepResult {
  save: TowerSaveData;
  events: TowerEvent[];
  moved: boolean;
  block: BlockInfo | null;
  dead: boolean;
}
