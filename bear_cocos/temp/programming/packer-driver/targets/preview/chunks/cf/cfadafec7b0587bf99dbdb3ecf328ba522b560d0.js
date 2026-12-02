System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, _crd;

  function buildGameData(bears, enemies, stages, story) {
    return {
      bears: Object.fromEntries(bears.map(b => [b.id, b])),
      enemies: Object.fromEntries(enemies.map(e => [e.id, e])),
      stages,
      story
    };
  }

  function _reportPossibleCrUseOfBearDef(extras) {
    _reporterNs.report("BearDef", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEnemyDef(extras) {
    _reporterNs.report("EnemyDef", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGameData(extras) {
    _reporterNs.report("GameData", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStageDef(extras) {
    _reporterNs.report("StageDef", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStoryLine(extras) {
    _reporterNs.report("StoryLine", "./types", _context.meta, extras);
  }

  _export("buildGameData", buildGameData);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "775421+I7VMKp9aQqVikhe6", "loader", undefined);

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=cfadafec7b0587bf99dbdb3ecf328ba522b560d0.js.map