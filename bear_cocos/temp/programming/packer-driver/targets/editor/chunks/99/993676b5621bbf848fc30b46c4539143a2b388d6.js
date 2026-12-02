System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, mulberry32, soloStats, statsAtLevel, waveHeal, _crd, TICK_CAP, GAUGE_MAX, CRIT_CHANCE, CRIT_MULT, DEF_K;

  function toUnit(u) {
    return {
      id: u.id,
      name: u.name,
      side: u.side,
      color: u.color,
      kind: u.kind,
      maxHp: u.maxHp,
      wave: u.wave
    };
  }

  function simulateBattle(bear, stage, data, seed) {
    const rng = (_crd && mulberry32 === void 0 ? (_reportPossibleCrUseOfmulberry({
      error: Error()
    }), mulberry32) : mulberry32)(seed);
    const events = [];
    const units = [];
    const allies = [];
    const bearDef = data.bears[bear.bearId];

    if (bearDef) {
      const s = (_crd && soloStats === void 0 ? (_reportPossibleCrUseOfsoloStats({
        error: Error()
      }), soloStats) : soloStats)((_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
        error: Error()
      }), statsAtLevel) : statsAtLevel)(bearDef.base, bear.level));
      const u = {
        id: bearDef.id,
        name: bearDef.name,
        side: 'ally',
        color: bearDef.color,
        kind: bearDef.species,
        wave: 0,
        hp: s.hp,
        maxHp: s.hp,
        atk: s.atk,
        def: s.def,
        spd: s.spd,
        gauge: 0,
        shield: 0,
        actions: 0,
        alive: true,
        skill: bearDef.skill
      };
      allies.push(u);
      units.push(toUnit(u));
    }

    let waveIdx = -1;
    let enemies = [];

    const spawnWave = (idx, tick) => {
      waveIdx = idx;
      enemies = stage.waves[idx].map((e, i) => {
        const def = data.enemies[e.id];
        const s = (_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
          error: Error()
        }), statsAtLevel) : statsAtLevel)(def.stats, e.level);
        const u = {
          id: `w${idx}e${i}`,
          name: def.name,
          side: 'enemy',
          color: def.color,
          kind: def.kind,
          wave: idx + 1,
          hp: s.hp,
          maxHp: s.hp,
          atk: s.atk,
          def: s.def,
          spd: s.spd,
          gauge: 0,
          shield: 0,
          actions: 0,
          alive: true,
          skill: def.skill
        };
        units.push(toUnit(u));
        return u;
      });
      events.push({
        tick,
        type: 'wave',
        wave: idx + 1
      });
    };

    const foesOf = u => u.side === 'ally' ? enemies : allies;

    const friendsOf = u => u.side === 'ally' ? allies : enemies;

    const front = list => list.find(x => x.alive);

    const lowest = list => list.filter(x => x.alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];

    const damageOf = (a, t, power, ignoreDef) => {
      const def = t.def * (1 - ignoreDef);
      return Math.max(1, Math.round(a.atk * power * (1 - def / (def + DEF_K))));
    };

    const hurt = (t, amount, tick) => {
      let rest = amount;

      if (t.shield > 0) {
        const absorbed = Math.min(t.shield, rest);
        t.shield -= absorbed;
        rest -= absorbed;
      }

      t.hp = Math.max(0, t.hp - rest);

      if (t.hp === 0 && t.alive) {
        t.alive = false;
        events.push({
          tick,
          type: 'death',
          unit: t.id
        });
      }
    };

    const attack = (u, tick) => {
      const t = front(foesOf(u));
      if (!t) return;
      const crit = rng() < CRIT_CHANCE;
      const variance = 0.92 + rng() * 0.16;
      const dmg = Math.max(1, Math.round(damageOf(u, t, 1, 0) * variance * (crit ? CRIT_MULT : 1)));
      events.push({
        tick,
        type: 'attack',
        src: u.id,
        dst: t.id,
        dmg,
        crit
      });
      hurt(t, dmg, tick);
    };

    const cast = (u, tick) => {
      const eff = u.skill.effect;
      const targets = [];
      const amounts = [];
      let kind = 'damage';

      switch (eff.type) {
        case 'shield':
          {
            kind = 'shield';

            for (const t of friendsOf(u).filter(x => x.alive)) {
              const amt = Math.round(u.def * eff.power);
              t.shield += amt;
              targets.push(t.id);
              amounts.push(amt);
            }

            break;
          }

        case 'multi_hit':
          {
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

        case 'heal':
          {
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

        case 'pierce':
          {
            const t = front(foesOf(u));

            if (t) {
              const dmg = damageOf(u, t, eff.power, eff.ignoreDef);
              targets.push(t.id);
              amounts.push(dmg);
              hurt(t, dmg, tick);
            }

            break;
          }

        case 'aoe':
          {
            for (const t of foesOf(u).filter(x => x.alive)) {
              const dmg = damageOf(u, t, eff.power, 0);
              targets.push(t.id);
              amounts.push(dmg);
              hurt(t, dmg, tick);
            }

            break;
          }

        case 'haste':
          {
            kind = 'haste';

            for (const t of friendsOf(u).filter(x => x.alive)) {
              t.gauge += eff.gauge;
              const amt = Math.round(u.atk * eff.healPower);
              t.hp = Math.min(t.maxHp, t.hp + amt);
              targets.push(t.id);
              amounts.push(amt);
            }

            break;
          }
      }

      events.push({
        tick,
        type: 'skill',
        src: u.id,
        skill: u.skill.name,
        targets,
        amounts,
        kind
      });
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
          if (u.skill && u.actions % u.skill.charge === 0) cast(u, tick);else attack(u, tick);

          if (allies.every(a => !a.alive)) {
            ended = true;
            win = false;
          } else if (enemies.every(e => !e.alive)) {
            if (waveIdx >= stage.waves.length - 1) {
              ended = true;
              win = true;
            } else {
              const hero = allies[0];

              if (hero && hero.alive) {
                const before = hero.hp;
                hero.hp = Math.min(hero.maxHp, hero.hp + (_crd && waveHeal === void 0 ? (_reportPossibleCrUseOfwaveHeal({
                  error: Error()
                }), waveHeal) : waveHeal)(hero.maxHp));
                const healed = hero.hp - before;

                if (healed > 0) {
                  events.push({
                    tick,
                    type: 'skill',
                    src: hero.id,
                    skill: '波间回复',
                    targets: [hero.id],
                    amounts: [healed],
                    kind: 'heal'
                  });
                }
              }

              spawnWave(waveIdx + 1, tick);
              waveChanged = true;
            }
          }
        }
      }
    }

    events.push({
      tick,
      type: 'end',
      win
    });
    return {
      win,
      ticks: tick,
      events,
      units
    };
  }

  function _reportPossibleCrUseOfmulberry(extras) {
    _reporterNs.report("mulberry32", "./rng", _context.meta, extras);
  }

  function _reportPossibleCrUseOfsoloStats(extras) {
    _reporterNs.report("soloStats", "./growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfstatsAtLevel(extras) {
    _reporterNs.report("statsAtLevel", "./growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfwaveHeal(extras) {
    _reporterNs.report("waveHeal", "./growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleEvent(extras) {
    _reporterNs.report("BattleEvent", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleResult(extras) {
    _reporterNs.report("BattleResult", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleUnit(extras) {
    _reporterNs.report("BattleUnit", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGameData(extras) {
    _reporterNs.report("GameData", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSkillDef(extras) {
    _reporterNs.report("SkillDef", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStageDef(extras) {
    _reporterNs.report("StageDef", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTeamMember(extras) {
    _reporterNs.report("TeamMember", "./types", _context.meta, extras);
  }

  _export("simulateBattle", simulateBattle);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      mulberry32 = _unresolved_2.mulberry32;
    }, function (_unresolved_3) {
      soloStats = _unresolved_3.soloStats;
      statsAtLevel = _unresolved_3.statsAtLevel;
      waveHeal = _unresolved_3.waveHeal;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "36030Q17mxF6KNiJrwL2/Y4", "battle", undefined);

      TICK_CAP = 500;
      GAUGE_MAX = 100;
      CRIT_CHANCE = 0.12;
      CRIT_MULT = 1.6;
      DEF_K = 150;

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=993676b5621bbf848fc30b46c4539143a2b388d6.js.map