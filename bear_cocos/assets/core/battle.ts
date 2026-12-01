import { mulberry32 } from './rng';
import { soloStats, statsAtLevel, waveHeal } from './growth';
import type { BattleEvent, BattleResult, BattleUnit, GameData, SkillDef, StageDef, TeamMember } from './types';

const TICK_CAP = 500;
const GAUGE_MAX = 100;
const CRIT_CHANCE = 0.12;
const CRIT_MULT = 1.6;
const DEF_K = 150;

interface UnitState {
  id: string;
  name: string;
  side: 'ally' | 'enemy';
  color: string;
  kind: string;
  wave: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  gauge: number;
  shield: number;
  actions: number;
  alive: boolean;
  skill?: SkillDef;
}

function toUnit(u: UnitState): BattleUnit {
  return { id: u.id, name: u.name, side: u.side, color: u.color, kind: u.kind, maxHp: u.maxHp, wave: u.wave };
}

export function simulateBattle(bear: TeamMember, stage: StageDef, data: GameData, seed: number): BattleResult {
  const rng = mulberry32(seed);
  const events: BattleEvent[] = [];
  const units: BattleUnit[] = [];

  const allies: UnitState[] = [];
  const bearDef = data.bears[bear.bearId];
  if (bearDef) {
    const s = soloStats(statsAtLevel(bearDef.base, bear.level));
    const u: UnitState = {
      id: bearDef.id, name: bearDef.name, side: 'ally', color: bearDef.color, kind: bearDef.species, wave: 0,
      hp: s.hp, maxHp: s.hp, atk: s.atk, def: s.def, spd: s.spd,
      gauge: 0, shield: 0, actions: 0, alive: true, skill: bearDef.skill,
    };
    allies.push(u);
    units.push(toUnit(u));
  }

  let waveIdx = -1;
  let enemies: UnitState[] = [];
  const spawnWave = (idx: number, tick: number) => {
    waveIdx = idx;
    enemies = stage.waves[idx].map((e, i) => {
      const def = data.enemies[e.id];
      const s = statsAtLevel(def.stats, e.level);
      const u: UnitState = {
        id: `w${idx}e${i}`, name: def.name, side: 'enemy', color: def.color, kind: def.kind, wave: idx + 1,
        hp: s.hp, maxHp: s.hp, atk: s.atk, def: s.def, spd: s.spd,
        gauge: 0, shield: 0, actions: 0, alive: true, skill: def.skill,
      };
      units.push(toUnit(u));
      return u;
    });
    events.push({ tick, type: 'wave', wave: idx + 1 });
  };

  const foesOf = (u: UnitState) => (u.side === 'ally' ? enemies : allies);
  const friendsOf = (u: UnitState) => (u.side === 'ally' ? allies : enemies);
  const front = (list: UnitState[]) => list.find((x) => x.alive);
  const lowest = (list: UnitState[]) =>
    list.filter((x) => x.alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];

  const damageOf = (a: UnitState, t: UnitState, power: number, ignoreDef: number) => {
    const def = t.def * (1 - ignoreDef);
    return Math.max(1, Math.round(a.atk * power * (1 - def / (def + DEF_K))));
  };

  const hurt = (t: UnitState, amount: number, tick: number) => {
    let rest = amount;
    if (t.shield > 0) {
      const absorbed = Math.min(t.shield, rest);
      t.shield -= absorbed;
      rest -= absorbed;
    }
    t.hp = Math.max(0, t.hp - rest);
    if (t.hp === 0 && t.alive) {
      t.alive = false;
      events.push({ tick, type: 'death', unit: t.id });
    }
  };

  const attack = (u: UnitState, tick: number) => {
    const t = front(foesOf(u));
    if (!t) return;
    const crit = rng() < CRIT_CHANCE;
    const variance = 0.92 + rng() * 0.16;
    const dmg = Math.max(1, Math.round(damageOf(u, t, 1, 0) * variance * (crit ? CRIT_MULT : 1)));
    events.push({ tick, type: 'attack', src: u.id, dst: t.id, dmg, crit });
    hurt(t, dmg, tick);
  };

  const cast = (u: UnitState, tick: number) => {
    const eff = u.skill!.effect;
    const targets: string[] = [];
    const amounts: number[] = [];
    let kind: 'damage' | 'heal' | 'shield' | 'haste' = 'damage';
    switch (eff.type) {
      case 'shield': {
        kind = 'shield';
        for (const t of friendsOf(u).filter((x) => x.alive)) {
          const amt = Math.round(u.def * eff.power);
          t.shield += amt;
          targets.push(t.id);
          amounts.push(amt);
        }
        break;
      }
      case 'multi_hit': {
        for (let h = 0; h < eff.hits; h++) {
          const t = front(foesOf(u));
          if (!t) break;
          const dmg = damageOf(u, t, eff.power, 0);
          targets.push(t.id);
          amounts.push(dmg);
          hurt(t, dmg, tick);
        }
        break;
      }
      case 'heal': {
        kind = 'heal';
        const t = lowest(friendsOf(u));
        if (t) {
          const amt = Math.round(u.atk * eff.power);
          t.hp = Math.min(t.maxHp, t.hp + amt);
          targets.push(t.id);
          amounts.push(amt);
        }
        break;
      }
      case 'pierce': {
        const t = front(foesOf(u));
        if (t) {
          const dmg = damageOf(u, t, eff.power, eff.ignoreDef);
          targets.push(t.id);
          amounts.push(dmg);
          hurt(t, dmg, tick);
        }
        break;
      }
      case 'aoe': {
        for (const t of foesOf(u).filter((x) => x.alive)) {
          const dmg = damageOf(u, t, eff.power, 0);
          targets.push(t.id);
          amounts.push(dmg);
          hurt(t, dmg, tick);
        }
        break;
      }
      case 'haste': {
        kind = 'haste';
        for (const t of friendsOf(u).filter((x) => x.alive)) {
          t.gauge += eff.gauge;
          const amt = Math.round(u.atk * eff.healPower);
          t.hp = Math.min(t.maxHp, t.hp + amt);
          targets.push(t.id);
          amounts.push(amt);
        }
        break;
      }
    }
    events.push({ tick, type: 'skill', src: u.id, skill: u.skill!.name, targets, amounts, kind });
  };

  spawnWave(0, 0);
  let tick = 0;
  let ended = false;
  let win = false;
  while (!ended && tick < TICK_CAP) {
    tick++;
    let waveChanged = false;
    for (const u of [...allies, ...enemies]) {
      if (!u.alive || ended || waveChanged) continue;
      u.gauge += u.spd;
      while (u.gauge >= GAUGE_MAX && u.alive && !ended && !waveChanged) {
        u.gauge -= GAUGE_MAX;
        u.actions++;
        if (u.skill && u.actions % u.skill.charge === 0) cast(u, tick);
        else attack(u, tick);
        if (allies.every((a) => !a.alive)) {
          ended = true;
          win = false;
        } else if (enemies.every((e) => !e.alive)) {
          if (waveIdx >= stage.waves.length - 1) {
            ended = true;
            win = true;
          } else {
            const hero = allies[0];
            if (hero && hero.alive) {
              const before = hero.hp;
              hero.hp = Math.min(hero.maxHp, hero.hp + waveHeal(hero.maxHp));
              const healed = hero.hp - before;
              if (healed > 0) {
                events.push({ tick, type: 'skill', src: hero.id, skill: '波间回复', targets: [hero.id], amounts: [healed], kind: 'heal' });
              }
            }
            spawnWave(waveIdx + 1, tick);
            waveChanged = true;
          }
        }
      }
    }
  }
  events.push({ tick, type: 'end', win });
  return { win, ticks: tick, events, units };
}
