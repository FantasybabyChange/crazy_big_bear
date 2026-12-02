System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, _crd, LEVEL_CAP, OFFLINE_CAP_MINUTES, SOLO_HP, SOLO_ATK, SOLO_SPD, WAVE_HEAL_RATIO;

  function statsAtLevel(base, level) {
    const k = 1 + 0.12 * (level - 1);
    return {
      hp: Math.round(base.hp * k),
      atk: Math.round(base.atk * k),
      def: Math.round(base.def * k),
      spd: Math.round(base.spd * k)
    };
  }

  function soloStats(s) {
    return {
      hp: Math.round(s.hp * SOLO_HP),
      atk: Math.round(s.atk * SOLO_ATK),
      def: s.def,
      spd: Math.round(s.spd * SOLO_SPD)
    };
  }

  function waveHeal(maxHp) {
    return Math.round(maxHp * WAVE_HEAL_RATIO);
  }

  function upgradeCost(level) {
    return Math.round(20 * Math.pow(level, 1.35) / 5) * 5;
  }

  function offlineGold(rewardPerWin, elapsedMs) {
    const minutes = Math.min(Math.max(0, elapsedMs / 60000), OFFLINE_CAP_MINUTES);
    return Math.floor(minutes * rewardPerWin / 5);
  }

  function powerScore(s) {
    return Math.round(s.hp / 5 + s.atk * 2 + s.def * 1.5 + s.spd);
  }

  function _reportPossibleCrUseOfStats(extras) {
    _reporterNs.report("Stats", "./types", _context.meta, extras);
  }

  _export({
    statsAtLevel: statsAtLevel,
    soloStats: soloStats,
    waveHeal: waveHeal,
    upgradeCost: upgradeCost,
    offlineGold: offlineGold,
    powerScore: powerScore
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "42434ohrdVDeZc4T6HOmgvH", "growth", undefined);

      _export("LEVEL_CAP", LEVEL_CAP = 50);

      _export("OFFLINE_CAP_MINUTES", OFFLINE_CAP_MINUTES = 480);

      _export("SOLO_HP", SOLO_HP = 2.2);

      _export("SOLO_ATK", SOLO_ATK = 1.3);

      _export("SOLO_SPD", SOLO_SPD = 1.3);

      _export("WAVE_HEAL_RATIO", WAVE_HEAL_RATIO = 0.3);

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=d514769004de29fe451c5ad48a84c548c16a7d97.js.map