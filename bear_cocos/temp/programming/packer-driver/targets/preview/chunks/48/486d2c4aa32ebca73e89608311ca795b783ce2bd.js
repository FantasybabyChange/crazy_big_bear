System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, _crd, SAVE_KEY, SAVE_VERSION, DEFAULT_ACTIVE;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function defaultSave() {
    return {
      version: SAVE_VERSION,
      gold: 120,
      progress: 0,
      activeBear: DEFAULT_ACTIVE,
      unlocked: [],
      levels: {},
      names: {},
      storySeen: [],
      lastSeen: Date.now(),
      speed: 1,
      muted: false
    };
  }

  function migrateV1(d) {
    var _team$;

    var base = defaultSave();
    var team = Array.isArray(d.team) ? d.team.filter(x => typeof x === 'string') : [];
    return _extends({}, base, {
      gold: typeof d.gold === 'number' ? d.gold : base.gold,
      progress: typeof d.progress === 'number' ? d.progress : base.progress,
      activeBear: (_team$ = team[0]) != null ? _team$ : DEFAULT_ACTIVE,
      unlocked: [],
      levels: d.levels && typeof d.levels === 'object' ? d.levels : {},
      names: d.names && typeof d.names === 'object' ? d.names : {},
      storySeen: Array.isArray(d.storySeen) ? d.storySeen.filter(x => typeof x === 'string') : [],
      lastSeen: typeof d.lastSeen === 'number' ? d.lastSeen : base.lastSeen,
      speed: typeof d.speed === 'number' ? d.speed : base.speed,
      muted: typeof d.muted === 'boolean' ? d.muted : false
    });
  }

  function parseSave(raw) {
    if (!raw) return defaultSave();

    try {
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return defaultSave();
      if (d.version === 1) return migrateV1(d);
      if (d.version !== SAVE_VERSION || !Array.isArray(d.unlocked)) return defaultSave();
      var names = d.names && typeof d.names === 'object' ? d.names : {};
      var unlocked = d.unlocked.filter(x => typeof x === 'string');
      var activeBear = typeof d.activeBear === 'string' && d.activeBear ? d.activeBear : DEFAULT_ACTIVE;
      return _extends({}, defaultSave(), d, {
        version: SAVE_VERSION,
        activeBear,
        unlocked,
        names,
        muted: typeof d.muted === 'boolean' ? d.muted : false
      });
    } catch (e) {
      console.warn('save corrupted, reset to default', e);
      return defaultSave();
    }
  }

  function levelOf(save, bearId) {
    var _save$levels$bearId;

    return (_save$levels$bearId = save.levels[bearId]) != null ? _save$levels$bearId : 1;
  }

  function customName(save, bearId) {
    var n = save.names[bearId];
    return n && n.trim() ? n.trim() : undefined;
  }

  function _reportPossibleCrUseOfSaveData(extras) {
    _reporterNs.report("SaveData", "./types", _context.meta, extras);
  }

  _export({
    defaultSave: defaultSave,
    parseSave: parseSave,
    levelOf: levelOf,
    customName: customName
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "b1512ro+B5OtqRCq7gi9mZM", "save", undefined);

      _export("SAVE_KEY", SAVE_KEY = 'crazy_big_bear_save_v1');

      _export("SAVE_VERSION", SAVE_VERSION = 2);

      _export("DEFAULT_ACTIVE", DEFAULT_ACTIVE = 'chaos');

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=486d2c4aa32ebca73e89608311ca795b783ce2bd.js.map