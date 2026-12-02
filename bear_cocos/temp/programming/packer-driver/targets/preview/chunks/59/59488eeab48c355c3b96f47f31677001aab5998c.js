System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, _crd;

  function initialUnlocked(data) {
    return Object.values(data.bears).filter(b => b.unlock.type === 'initial').map(b => b.id);
  }

  function milestoneUnlocked(data, progress) {
    return Object.values(data.bears).filter(b => b.unlock.type === 'milestone' && b.unlock.stage <= progress).map(b => b.id);
  }

  function reconcileUnlocks(save, data) {
    var _save$unlocked$;

    var set = new Set(save.unlocked);

    for (var id of initialUnlocked(data)) set.add(id);

    for (var _id of milestoneUnlocked(data, save.progress)) set.add(_id);

    save.unlocked = [...set];
    if (!set.has(save.activeBear)) save.activeBear = (_save$unlocked$ = save.unlocked[0]) != null ? _save$unlocked$ : save.activeBear;
  }

  function isUnlocked(save, bearId) {
    return save.unlocked.includes(bearId);
  }

  function unlockOnClear(save, data, stageId) {
    var added = [];

    for (var b of Object.values(data.bears)) {
      if (b.unlock.type === 'milestone' && b.unlock.stage === stageId && !save.unlocked.includes(b.id)) {
        save.unlocked.push(b.id);
        added.push(b.id);
      }
    }

    return added;
  }

  function buyBear(save, data, bearId) {
    var def = data.bears[bearId];
    if (!def || def.unlock.type !== 'shop') return false;
    if (save.unlocked.includes(bearId) || save.gold < def.unlock.cost) return false;
    save.gold -= def.unlock.cost;
    save.unlocked.push(bearId);
    return true;
  }

  function setActive(save, bearId) {
    if (!save.unlocked.includes(bearId)) return false;
    save.activeBear = bearId;
    return true;
  }

  function unlockText(def) {
    switch (def.unlock.type) {
      case 'initial':
        return '初始解锁';

      case 'milestone':
        return "\u7B2C" + def.unlock.stage + "\u5173\u9996\u901A\u89E3\u9501";

      case 'shop':
        return "\u5546\u5E97 " + def.unlock.cost + " \u91D1\u5E01";
    }
  }

  function _reportPossibleCrUseOfBearDef(extras) {
    _reporterNs.report("BearDef", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGameData(extras) {
    _reporterNs.report("GameData", "./types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSaveData(extras) {
    _reporterNs.report("SaveData", "./types", _context.meta, extras);
  }

  _export({
    initialUnlocked: initialUnlocked,
    milestoneUnlocked: milestoneUnlocked,
    reconcileUnlocks: reconcileUnlocks,
    isUnlocked: isUnlocked,
    unlockOnClear: unlockOnClear,
    buyBear: buyBear,
    setActive: setActive,
    unlockText: unlockText
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "026b7JEZ15MZqfXEHwvbMqC", "collection", undefined);

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=59488eeab48c355c3b96f47f31677001aab5998c.js.map