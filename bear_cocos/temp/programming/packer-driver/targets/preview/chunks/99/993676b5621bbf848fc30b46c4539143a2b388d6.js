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
    var rng = (_crd && mulberry32 === void 0 ? (_reportPossibleCrUseOfmulberry({
      error: Error()
    }), mulberry32) : mulberry32)(seed);
    var events = [];
    var units = [];
    var allies = [];
    var bearDef = data.bears[bear.bearId];

    if (bearDef) {
      var s = (_crd && soloStats === void 0 ? (_reportPossibleCrUseOfsoloStats({
        error: Error()
      }), soloStats) : soloStats)((_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
        error: Error()
      }), statsAtLevel) : statsAtLevel)(bearDef.base, bear.level));
      var u = {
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

    var waveIdx = -1;
    var enemies = [];

    var spawnWave = (idx, tick) => {
      waveIdx = idx;
      enemies = stage.waves[idx].map((e, i) => {
        var def = data.enemies[e.id];
        var s = (_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
          error: Error()
        }), statsAtLevel) : statsAtLevel)(def.stats, e.level);
        var u = {
          id: "w" + idx + "e" + i,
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

    var foesOf = u => u.side === 'ally' ? enemies : allies;

    var friendsOf = u => u.side === 'ally' ? allies : enemies;

    var front = list => list.find(x => x.alive);

    var lowest = list => list.filter(x => x.alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];

    var damageOf = (a, t, power, ignoreDef) => {
      var def = t.def * (1 - ignoreDef);
      return Math.max(1, Math.round(a.atk * power * (1 - def / (def + DEF_K))));
    };

    var hurt = (t, amount, tick) => {
      var rest = amount;

      if (t.shield > 0) {
        var absorbed = Math.min(t.shield, rest);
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

    var attack = (u, tick) => {
      var t = front(foesOf(u));
      if (!t) return;
      var crit = rng() < CRIT_CHANCE;
      var variance = 0.92 + rng() * 0.16;
      var dmg = Math.max(1, Math.round(damageOf(u, t, 1, 0) * variance * (crit ? CRIT_MULT : 1)));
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

    var cast = (u, tick) => {
      var eff = u.skill.effect;
      var targets = [];
      var amounts = [];
      var kind = 'damage';

      switch (eff.type) {
        case 'shield':
          {
            kind = 'shield';

            for (var t of friendsOf(u).filter(x => x.alive)) {
              var amt = Math.round(u.def * eff.power);
              t.shield += amt;
              targets.push(t.id);
              amounts.push(amt);
            }

            break;
          }

        case 'multi_hit':
          {
            for (var h = 0; h < eff.hits; h++) {
              var _t = front(foesOf(u));

              if (!_t) break;
              var dmg = damageOf(u, _t, eff.power, 0);
              targets.push(_t.id);
              amounts.push(dmg);
              hurt(_t, dmg, tick);
            }

            break;
          }

        case 'heal':
          {
            kind = 'heal';

            var _t2 = lowest(friendsOf(u));

            if (_t2) {
              var _amt = Math.round(u.atk * eff.power);

              _t2.hp = Math.min(_t2.maxHp, _t2.hp + _amt);
              targets.push(_t2.id);
              amounts.push(_amt);
            }

            break;
          }

        case 'pierce':
          {
            var _t3 = front(foesOf(u));

            if (_t3) {
              var _dmg = damageOf(u, _t3, eff.power, eff.ignoreDef);

              targets.push(_t3.id);
              amounts.push(_dmg);
              hurt(_t3, _dmg, tick);
            }

            break;
          }

        case 'aoe':
          {
            for (var _t4 of foesOf(u).filter(x => x.alive)) {
              var _dmg2 = damageOf(u, _t4, eff.power, 0);

              targets.push(_t4.id);
              amounts.push(_dmg2);
              hurt(_t4, _dmg2, tick);
            }

            break;
          }

        case 'haste':
          {
            kind = 'haste';

            for (var _t5 of friendsOf(u).filter(x => x.alive)) {
              _t5.gauge += eff.gauge;

              var _amt2 = Math.round(u.atk * eff.healPower);

              _t5.hp = Math.min(_t5.maxHp, _t5.hp + _amt2);
              targets.push(_t5.id);
              amounts.push(_amt2);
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
    var tick = 0;
    var ended = false;
    var win = false;

    while (!ended && tick < TICK_CAP) {
      tick++;
      var waveChanged = false;

      for (var _u of [...allies, ...enemies]) {
        if (!_u.alive || ended || waveChanged) continue;
        _u.gauge += _u.spd;

        while (_u.gauge >= GAUGE_MAX && _u.alive && !ended && !waveChanged) {
          _u.gauge -= GAUGE_MAX;
          _u.actions++;
          if (_u.skill && _u.actions % _u.skill.charge === 0) cast(_u, tick);else attack(_u, tick);

          if (allies.every(a => !a.alive)) {
            ended = true;
            win = false;
          } else if (enemies.every(e => !e.alive)) {
            if (waveIdx >= stage.waves.length - 1) {
              ended = true;
              win = true;
            } else {
              var hero = allies[0];

              if (hero && hero.alive) {
                var before = hero.hp;
                hero.hp = Math.min(hero.maxHp, hero.hp + (_crd && waveHeal === void 0 ? (_reportPossibleCrUseOfwaveHeal({
                  error: Error()
                }), waveHeal) : waveHeal)(hero.maxHp));
                var healed = hero.hp - before;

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