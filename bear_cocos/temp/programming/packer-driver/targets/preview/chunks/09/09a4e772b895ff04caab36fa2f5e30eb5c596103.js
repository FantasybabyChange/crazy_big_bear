System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2", "__unresolved_3", "__unresolved_4", "__unresolved_5", "__unresolved_6", "__unresolved_7", "__unresolved_8", "__unresolved_9"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, Component, Game, HorizontalTextAlignment, Input, JsonAsset, Node, Sprite, SpriteFrame, Texture2D, UITransform, game, input, resources, simulateBattle, buyBear, isUnlocked, reconcileUnlocks, setActive, unlockOnClear, unlockText, LEVEL_CAP, offlineGold, powerScore, soloStats, statsAtLevel, upgradeCost, buildGameData, SAVE_KEY, customName, levelOf, parseSave, createStorage, BattleView, T, UiKit, clearNode, clickedThisFrame, hex, mkButton, mkLabel, mkNode, mkRect, mkScroll, onBtn, setBtnEnabled, AudioMgr, _dec, _class, _crd, ccclass, SETTINGS_KEY, LEFT, RIGHT, SPRITES, ROLE_NAMES, SPECIES_NAMES, BIOME_NAMES, BIOME_COLORS, TABS, GameManager;

  function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }

  function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }

  function _reportPossibleCrUseOfsimulateBattle(extras) {
    _reporterNs.report("simulateBattle", "../../core/battle", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuyBear(extras) {
    _reporterNs.report("buyBear", "../../core/collection", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisUnlocked(extras) {
    _reporterNs.report("isUnlocked", "../../core/collection", _context.meta, extras);
  }

  function _reportPossibleCrUseOfreconcileUnlocks(extras) {
    _reporterNs.report("reconcileUnlocks", "../../core/collection", _context.meta, extras);
  }

  function _reportPossibleCrUseOfsetActive(extras) {
    _reporterNs.report("setActive", "../../core/collection", _context.meta, extras);
  }

  function _reportPossibleCrUseOfunlockOnClear(extras) {
    _reporterNs.report("unlockOnClear", "../../core/collection", _context.meta, extras);
  }

  function _reportPossibleCrUseOfunlockText(extras) {
    _reporterNs.report("unlockText", "../../core/collection", _context.meta, extras);
  }

  function _reportPossibleCrUseOfLEVEL_CAP(extras) {
    _reporterNs.report("LEVEL_CAP", "../../core/growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfofflineGold(extras) {
    _reporterNs.report("offlineGold", "../../core/growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpowerScore(extras) {
    _reporterNs.report("powerScore", "../../core/growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfsoloStats(extras) {
    _reporterNs.report("soloStats", "../../core/growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfstatsAtLevel(extras) {
    _reporterNs.report("statsAtLevel", "../../core/growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfupgradeCost(extras) {
    _reporterNs.report("upgradeCost", "../../core/growth", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuildGameData(extras) {
    _reporterNs.report("buildGameData", "../../core/loader", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSAVE_KEY(extras) {
    _reporterNs.report("SAVE_KEY", "../../core/save", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcustomName(extras) {
    _reporterNs.report("customName", "../../core/save", _context.meta, extras);
  }

  function _reportPossibleCrUseOflevelOf(extras) {
    _reporterNs.report("levelOf", "../../core/save", _context.meta, extras);
  }

  function _reportPossibleCrUseOfparseSave(extras) {
    _reporterNs.report("parseSave", "../../core/save", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBearDef(extras) {
    _reporterNs.report("BearDef", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleResult(extras) {
    _reporterNs.report("BattleResult", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEnemyDef(extras) {
    _reporterNs.report("EnemyDef", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGameData(extras) {
    _reporterNs.report("GameData", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSaveData(extras) {
    _reporterNs.report("SaveData", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStageDef(extras) {
    _reporterNs.report("StageDef", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStoryLine(extras) {
    _reporterNs.report("StoryLine", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTeamMember(extras) {
    _reporterNs.report("TeamMember", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcreateStorage(extras) {
    _reporterNs.report("createStorage", "../platform/storage", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStorageAdapter(extras) {
    _reporterNs.report("StorageAdapter", "../platform/storage", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleView(extras) {
    _reporterNs.report("BattleView", "../view/BattleView", _context.meta, extras);
  }

  function _reportPossibleCrUseOfT(extras) {
    _reporterNs.report("T", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfUiKit(extras) {
    _reporterNs.report("UiKit", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfclearNode(extras) {
    _reporterNs.report("clearNode", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfclickedThisFrame(extras) {
    _reporterNs.report("clickedThisFrame", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfhex(extras) {
    _reporterNs.report("hex", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkButton(extras) {
    _reporterNs.report("mkButton", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkLabel(extras) {
    _reporterNs.report("mkLabel", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkNode(extras) {
    _reporterNs.report("mkNode", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkRect(extras) {
    _reporterNs.report("mkRect", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkScroll(extras) {
    _reporterNs.report("mkScroll", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfonBtn(extras) {
    _reporterNs.report("onBtn", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfsetBtnEnabled(extras) {
    _reporterNs.report("setBtnEnabled", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBtn(extras) {
    _reporterNs.report("Btn", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfScroll(extras) {
    _reporterNs.report("Scroll", "../view/Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfAudioMgr(extras) {
    _reporterNs.report("AudioMgr", "./AudioMgr", _context.meta, extras);
  }

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      Component = _cc.Component;
      Game = _cc.Game;
      HorizontalTextAlignment = _cc.HorizontalTextAlignment;
      Input = _cc.Input;
      JsonAsset = _cc.JsonAsset;
      Node = _cc.Node;
      Sprite = _cc.Sprite;
      SpriteFrame = _cc.SpriteFrame;
      Texture2D = _cc.Texture2D;
      UITransform = _cc.UITransform;
      game = _cc.game;
      input = _cc.input;
      resources = _cc.resources;
    }, function (_unresolved_2) {
      simulateBattle = _unresolved_2.simulateBattle;
    }, function (_unresolved_3) {
      buyBear = _unresolved_3.buyBear;
      isUnlocked = _unresolved_3.isUnlocked;
      reconcileUnlocks = _unresolved_3.reconcileUnlocks;
      setActive = _unresolved_3.setActive;
      unlockOnClear = _unresolved_3.unlockOnClear;
      unlockText = _unresolved_3.unlockText;
    }, function (_unresolved_4) {
      LEVEL_CAP = _unresolved_4.LEVEL_CAP;
      offlineGold = _unresolved_4.offlineGold;
      powerScore = _unresolved_4.powerScore;
      soloStats = _unresolved_4.soloStats;
      statsAtLevel = _unresolved_4.statsAtLevel;
      upgradeCost = _unresolved_4.upgradeCost;
    }, function (_unresolved_5) {
      buildGameData = _unresolved_5.buildGameData;
    }, function (_unresolved_6) {
      SAVE_KEY = _unresolved_6.SAVE_KEY;
      customName = _unresolved_6.customName;
      levelOf = _unresolved_6.levelOf;
      parseSave = _unresolved_6.parseSave;
    }, function (_unresolved_7) {
      createStorage = _unresolved_7.createStorage;
    }, function (_unresolved_8) {
      BattleView = _unresolved_8.BattleView;
    }, function (_unresolved_9) {
      T = _unresolved_9.T;
      UiKit = _unresolved_9.UiKit;
      clearNode = _unresolved_9.clearNode;
      clickedThisFrame = _unresolved_9.clickedThisFrame;
      hex = _unresolved_9.hex;
      mkButton = _unresolved_9.mkButton;
      mkLabel = _unresolved_9.mkLabel;
      mkNode = _unresolved_9.mkNode;
      mkRect = _unresolved_9.mkRect;
      mkScroll = _unresolved_9.mkScroll;
      onBtn = _unresolved_9.onBtn;
      setBtnEnabled = _unresolved_9.setBtnEnabled;
    }, function (_unresolved_10) {
      AudioMgr = _unresolved_10.AudioMgr;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "e1cecZjz45FNrpXoBbijNMP", "GameManager", undefined);

      __checkObsolete__(['_decorator', 'Component', 'Game', 'HorizontalTextAlignment', 'Input', 'JsonAsset', 'Label', 'Node', 'Sprite', 'SpriteFrame', 'Texture2D', 'UITransform', 'game', 'input', 'resources']);

      ({
        ccclass
      } = _decorator);
      SETTINGS_KEY = 'crazy_big_bear_settings_v1';
      LEFT = HorizontalTextAlignment.LEFT;
      RIGHT = HorizontalTextAlignment.RIGHT;
      SPRITES = ['bat', 'black', 'blackbear', 'boar', 'brown', 'panda', 'polar', 'sloth', 'spectacled', 'sun', 'wolf', 'wolfking'];
      ROLE_NAMES = {
        tank: '坦克',
        bruiser: '战士',
        healer: '治疗',
        ranger: '射手',
        mage: '法师',
        support: '辅助'
      };
      SPECIES_NAMES = {
        brown: '棕熊',
        panda: '大熊猫',
        polar: '北极熊',
        black: '亚洲黑熊',
        sun: '马来熊',
        sloth: '懒熊',
        spectacled: '眼镜熊'
      };
      BIOME_NAMES = {
        forest: '森林',
        thicket: '灌木',
        river: '溪谷',
        mist: '迷雾',
        outpost: '哨卡',
        swamp: '沼泽',
        thorns: '荆棘',
        cliff: '风崖',
        hive: '蜂巢',
        golden: '金巢'
      };
      BIOME_COLORS = {
        forest: '#4A8E5F',
        thicket: '#3E7D52',
        river: '#5A8E6F',
        mist: '#6B7866',
        outpost: '#7A7A6A',
        swamp: '#3E5A3E',
        thorns: '#5A4A5A',
        cliff: '#7A8A98',
        hive: '#B8922A',
        golden: '#D8B54A'
      };
      TABS = [{
        key: 'map',
        label: '地图'
      }, {
        key: 'roster',
        label: '图鉴'
      }, {
        key: 'upgrade',
        label: '升级'
      }, {
        key: 'settings',
        label: '设置'
      }];

      _export("GameManager", GameManager = (_dec = ccclass('GameManager'), _dec(_class = class GameManager extends Component {
        constructor() {
          super(...arguments);
          this.storage = void 0;
          this.data = void 0;
          this.save = void 0;
          this.settings = {
            musicOn: true,
            sfxOn: true
          };
          this.frames = {};
          this.audio = void 0;
          this.view = void 0;
          this.ui = void 0;
          this.goldLb = void 0;
          this.stageLb = void 0;
          this.muteBtn = void 0;
          this.chipBorder = void 0;
          this.chipLb = void 0;
          this.statusLb = void 0;
          this.speedBtn = void 0;
          this.challengeBtn = void 0;
          this.panelScroll = void 0;
          this.tabBtns = new Map();
          this.panelTab = 'map';
          this.farmDelay = -1;
          this.challenging = false;
          this.ready = false;
        }

        onLoad() {
          this.storage = (_crd && createStorage === void 0 ? (_reportPossibleCrUseOfcreateStorage({
            error: Error()
          }), createStorage) : createStorage)();
          this.save = (_crd && parseSave === void 0 ? (_reportPossibleCrUseOfparseSave({
            error: Error()
          }), parseSave) : parseSave)(this.storage.get(_crd && SAVE_KEY === void 0 ? (_reportPossibleCrUseOfSAVE_KEY({
            error: Error()
          }), SAVE_KEY) : SAVE_KEY));
          this.loadSettings();
          this.buildRoot();
          this.audio = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('audio', this.node, 0, 0, 0, 0).addComponent(_crd && AudioMgr === void 0 ? (_reportPossibleCrUseOfAudioMgr({
            error: Error()
          }), AudioMgr) : AudioMgr);
          input.on(Input.EventType.TOUCH_START, this.unlockAudio, this);
          game.on(Game.EVENT_HIDE, this.persist, this);
          this.loadAll().then(() => {
            this.ready = true;
            this.boot();
          }).catch(err => console.error('resource load failed', err));
        }

        onDestroy() {
          this.persist();
          input.off(Input.EventType.TOUCH_START, this.unlockAudio, this);
          game.off(Game.EVENT_HIDE, this.persist, this);
        }

        update(dt) {
          if (this.farmDelay > 0) {
            this.farmDelay -= dt * 1000;

            if (this.farmDelay <= 0) {
              this.farmDelay = -1;
              this.startFarm();
            }
          }
        }

        unlockAudio() {
          if (this.audio) this.audio.unlock();
        }

        buildRoot() {
          var root = this.node;
          root.getComponent(UITransform).setContentSize(1280, 720);
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(root, 1280, 720, 0, 0, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).bgDeep, 'bg');
          var top = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('topbar', root, 1280, 48, 0, 336);
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(top, 1280, 48, 0, 0, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).bgPanel, 'bg');
          (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(top, '疯狂大熊', 22, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).goldHi, -540, 0, {
            w: 200,
            align: LEFT,
            bold: true
          });
          this.goldLb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(top, '', 18, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).gold, -300, 0, {
            w: 180,
            align: LEFT,
            bold: true
          });
          this.stageLb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(top, '', 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).textDim, -60, 0, {
            w: 400,
            align: LEFT
          });
          this.muteBtn = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
            error: Error()
          }), mkButton) : mkButton)(top, '声音 开', 120, 36, 560, 0, {
            size: 15
          });
          (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
            error: Error()
          }), onBtn) : onBtn)(this.muteBtn, () => this.toggleMute());
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(top, 1280, 2, 0, -24, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).ink, 'line');
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(root, 944, 620, -170, 4, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).ink, 'battleFrame');
          var bv = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('battleView', root, 940, 616, -170, 4);
          this.view = bv.addComponent(_crd && BattleView === void 0 ? (_reportPossibleCrUseOfBattleView({
            error: Error()
          }), BattleView) : BattleView);
          var bar = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('battleBar', root, 940, 56, -170, -332);
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(bar, 940, 56, 0, 0, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).bgPanel, 'bg');
          var chip = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('chip', bar, 250, 40, -330, 0);
          this.chipBorder = (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(chip, 250, 40, 0, 0, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).gold, 'border');
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(chip, 246, 36, 0, 0, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).bgCard, 'inner');
          this.chipLb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(chip, '', 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).textHi, 0, 0, {
            w: 236,
            bold: true
          });
          this.statusLb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(bar, '准备战斗', 16, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).text, -70, 0, {
            w: 260,
            align: LEFT
          });
          this.speedBtn = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
            error: Error()
          }), mkButton) : mkButton)(bar, '速度 x1', 100, 40, 150, 0, {
            size: 15
          });
          (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
            error: Error()
          }), onBtn) : onBtn)(this.speedBtn, () => this.cycleSpeed());
          this.challengeBtn = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
            error: Error()
          }), mkButton) : mkButton)(bar, '挑战', 250, 40, 330, 0, {
            primary: true,
            size: 15
          });
          (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
            error: Error()
          }), onBtn) : onBtn)(this.challengeBtn, () => this.challenge());
          this.view.setStatus(this.statusLb);
          this.view.setSfx(n => this.audio.sfx(n));
          var panel = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('panel', root, 340, 672, 470, -24);
          (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(panel, 340, 672, 0, 0, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).bgPanel, 'bg');
          TABS.forEach((t, i) => {
            var b = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
              error: Error()
            }), mkButton) : mkButton)(panel, t.label, 78, 36, -126 + i * 84, 312, {
              size: 15
            });
            (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
              error: Error()
            }), onBtn) : onBtn)(b, () => this.setTab(t.key));
            this.tabBtns.set(t.key, b);
          });
          this.panelScroll = (_crd && mkScroll === void 0 ? (_reportPossibleCrUseOfmkScroll({
            error: Error()
          }), mkScroll) : mkScroll)(panel, 340, 616, 0, -28);
          this.ui = new (_crd && UiKit === void 0 ? (_reportPossibleCrUseOfUiKit({
            error: Error()
          }), UiKit) : UiKit)(root, 1280, 720);
        }

        loadJson(path) {
          return new Promise((resolve, reject) => {
            resources.load(path, JsonAsset, (err, asset) => {
              if (err || !asset) reject(err != null ? err : new Error("missing " + path));else resolve(asset.json);
            });
          });
        }

        loadFrame(name) {
          return new Promise(resolve => {
            resources.load("sprites/" + name + "/spriteFrame", SpriteFrame, (err, sf) => {
              if (err || !sf) {
                console.error('sprite load failed', name, err);
                resolve();
                return;
              }

              var tex = sf.texture;
              if (tex && tex.setFilters) tex.setFilters(Texture2D.Filter.NEAREST, Texture2D.Filter.NEAREST);
              this.frames[name] = sf;
              resolve();
            });
          });
        }

        loadAll() {
          var _this = this;

          return _asyncToGenerator(function* () {
            var [bears, enemies, stages, story] = yield Promise.all([_this.loadJson('data/bears'), _this.loadJson('data/enemies'), _this.loadJson('data/stages'), _this.loadJson('data/story')]);
            _this.data = (_crd && buildGameData === void 0 ? (_reportPossibleCrUseOfbuildGameData({
              error: Error()
            }), buildGameData) : buildGameData)(bears, enemies, stages, story);
            yield Promise.all(SPRITES.map(n => _this.loadFrame(n)));
            yield _this.audio.load();

            _this.view.setFrames(_this.frames);
          })();
        }

        loadSettings() {
          try {
            var d = JSON.parse(this.storage.get(SETTINGS_KEY) || '{}');
            this.settings.musicOn = d.musicOn !== false;
            this.settings.sfxOn = d.sfxOn !== false;
          } catch (_unused) {
            this.settings = {
              musicOn: true,
              sfxOn: true
            };
          }
        }

        persistSettings() {
          this.storage.set(SETTINGS_KEY, JSON.stringify(this.settings));
        }

        persist() {
          if (!this.save) return;
          this.save.lastSeen = Date.now();
          this.storage.set(_crd && SAVE_KEY === void 0 ? (_reportPossibleCrUseOfSAVE_KEY({
            error: Error()
          }), SAVE_KEY) : SAVE_KEY, JSON.stringify(this.save));
        }

        farmStage() {
          var n = Math.min(Math.max(this.save.progress, 1), this.data.stages.length);
          return this.data.stages[n - 1];
        }

        isBoss(s) {
          return s.waves.some(w => w.some(e => {
            var _this$data$enemies$e$;

            return ((_this$data$enemies$e$ = this.data.enemies[e.id]) == null ? void 0 : _this$data$enemies$e$.kind) === 'wolfking';
          }));
        }

        activeMember() {
          return {
            bearId: this.save.activeBear,
            level: (_crd && levelOf === void 0 ? (_reportPossibleCrUseOflevelOf({
              error: Error()
            }), levelOf) : levelOf)(this.save, this.save.activeBear)
          };
        }

        seed() {
          return Math.random() * 0x7fffffff | 0;
        }

        nameFor(id) {
          var _ref, _ref2, _this$data$bears$id;

          return (_ref = (_ref2 = (_crd && customName === void 0 ? (_reportPossibleCrUseOfcustomName({
            error: Error()
          }), customName) : customName)(this.save, id)) != null ? _ref2 : (_this$data$bears$id = this.data.bears[id]) == null ? void 0 : _this$data$bears$id.name) != null ? _ref : id;
        }

        displayNames() {
          var out = {};

          for (var id of Object.keys(this.data.bears)) out[id] = this.nameFor(id);

          return out;
        }

        withNames(result) {
          for (var u of result.units) {
            if (u.side === 'ally') u.name = this.nameFor(u.id);
          }

          return result;
        }

        storyLines(key) {
          var _this$data$story$key;

          var lines = (_this$data$story$key = this.data.story[key]) != null ? _this$data$story$key : [];
          var renames = Object.keys(this.data.bears).map(id => ({
            canon: this.data.bears[id].name,
            custom: (_crd && customName === void 0 ? (_reportPossibleCrUseOfcustomName({
              error: Error()
            }), customName) : customName)(this.save, id)
          })).filter(r => r.custom);
          if (!renames.length) return lines;
          return lines.map(l => {
            var speaker = l.speaker;
            var text = l.text;

            for (var r of renames) {
              if (speaker === r.canon) speaker = r.custom;
              text = text.split(r.canon).join(r.custom);
            }

            return {
              speaker,
              text
            };
          });
        }

        boot() {
          (_crd && reconcileUnlocks === void 0 ? (_reportPossibleCrUseOfreconcileUnlocks({
            error: Error()
          }), reconcileUnlocks) : reconcileUnlocks)(this.save, this.data);
          this.audio.setMuted(this.save.muted);
          this.audio.setMusicOn(this.settings.musicOn);
          this.audio.setSfxOn(this.settings.sfxOn);
          this.audio.setScene('title', false);
          this.view.setSpeed(this.save.speed);
          this.renderMute();
          this.renderTopbar();
          this.renderBattleBar();
          this.renderTabs();
          this.renderPanel();
          var elapsed = Date.now() - this.save.lastSeen;
          var gain = (_crd && offlineGold === void 0 ? (_reportPossibleCrUseOfofflineGold({
            error: Error()
          }), offlineGold) : offlineGold)(this.farmStage().reward.gold, elapsed);

          var intro = () => {
            if (!this.save.storySeen.includes('1-pre')) {
              this.save.storySeen.push('1-pre');
              this.persist();
              this.ui.dialoguePlay(this.storyLines('1-pre'), () => this.startFarm());
            } else {
              this.startFarm();
            }
          };

          if (gain > 0 && elapsed > 90000) {
            this.save.gold += gain;
            this.persist();
            this.renderTopbar();
            var mins = Math.floor(Math.min(elapsed / 60000, 480));
            this.ui.modal('离线收益', "\u79BB\u5F00\u7684 " + mins + " \u5206\u949F\u91CC\uFF0C\u5C0F\u718A\u4EEC\u6302\u673A\u8D5A\u5230\u4E86 " + gain + " \u91D1\u5E01\u3002", '收下', intro);
          } else {
            intro();
          }
        }

        stopFarm() {
          this.farmDelay = -1;
          this.view.stop();
        }

        startFarm() {
          if (this.challenging || !this.ready) return;
          var stage = this.farmStage();
          this.audio.setScene(stage.biome, false);
          var result = this.withNames((_crd && simulateBattle === void 0 ? (_reportPossibleCrUseOfsimulateBattle({
            error: Error()
          }), simulateBattle) : simulateBattle)(this.activeMember(), stage, this.data, this.seed()));
          this.view.play(result, this.save.speed, () => {
            this.save.gold += stage.reward.gold;
            this.audio.sfx('coin');
            this.persist();
            this.renderTopbar();
            this.farmDelay = 1500 / this.save.speed;
          }, stage.biome);
        }

        challenge() {
          if (!this.ready) return;
          var n = this.save.progress + 1;

          if (n > this.data.stages.length) {
            this.ui.toast('第一章已通关');
            return;
          }

          this.stopFarm();
          this.challenging = true;
          this.audio.unlock();
          var stage = this.data.stages[n - 1];
          this.audio.setScene(this.isBoss(stage) ? 'boss' : stage.biome, true);
          this.renderBattleBar();

          var run = () => {
            var result = this.withNames((_crd && simulateBattle === void 0 ? (_reportPossibleCrUseOfsimulateBattle({
              error: Error()
            }), simulateBattle) : simulateBattle)(this.activeMember(), stage, this.data, this.seed()));
            this.statusLb.string = "\u6311\u6218 \xB7 \u7B2C" + n + "\u5173 " + stage.name;
            this.view.play(result, this.save.speed, () => {
              this.challenging = false;

              if (result.win) {
                this.save.progress = n;
                var newly = (_crd && unlockOnClear === void 0 ? (_reportPossibleCrUseOfunlockOnClear({
                  error: Error()
                }), unlockOnClear) : unlockOnClear)(this.save, this.data, n);
                var bonus = stage.reward.gold * 3;
                this.save.gold += bonus;
                this.audio.sfx('coin');
                this.persist();
                this.renderTopbar();
                this.renderBattleBar();
                this.renderPanel();
                if (newly.length) this.ui.toast("\u89E3\u9501\u65B0\u718A\uFF1A" + newly.map(id => this.data.bears[id].name).join('、'));
                var postKey = n + "-post";

                if (this.data.story[postKey] && !this.save.storySeen.includes(postKey)) {
                  this.save.storySeen.push(postKey);
                  this.persist();
                  this.ui.dialoguePlay(this.storyLines(postKey), () => {
                    this.ui.toast("\u9996\u901A\u5956\u52B1 +" + bonus + " \u91D1\u5E01");
                    this.startFarm();
                  });
                } else {
                  this.ui.toast("\u901A\u5173\uFF01\u9996\u901A\u5956\u52B1 +" + bonus + " \u91D1\u5E01");
                  this.startFarm();
                }
              } else {
                this.ui.toast('战败了，去升级小熊再来挑战');
                this.renderBattleBar();
                this.startFarm();
              }
            }, stage.biome);
          };

          var preKey = n + "-pre";

          if (this.data.story[preKey] && !this.save.storySeen.includes(preKey)) {
            this.save.storySeen.push(preKey);
            this.persist();
            this.ui.dialoguePlay(this.storyLines(preKey), run);
          } else {
            run();
          }
        }

        cycleSpeed() {
          var steps = [1, 2, 4];
          this.save.speed = steps[(steps.indexOf(this.save.speed) + 1) % steps.length];
          this.view.setSpeed(this.save.speed);
          this.persist();
          this.renderBattleBar();
          if (this.panelTab === 'settings') this.renderPanel();
        }

        toggleMute() {
          this.save.muted = !this.save.muted;
          this.audio.setMuted(this.save.muted);
          this.persist();
          this.renderMute();
          if (this.panelTab === 'settings') this.renderPanel();
        }

        doSetActive(id) {
          if (!(_crd && setActive === void 0 ? (_reportPossibleCrUseOfsetActive({
            error: Error()
          }), setActive) : setActive)(this.save, id)) return;
          this.persist();
          this.ui.toast("\u51FA\u6218\uFF1A" + this.nameFor(id));
          this.renderPanel();
          this.renderBattleBar();
        }

        doBuy(id) {
          if (!(_crd && buyBear === void 0 ? (_reportPossibleCrUseOfbuyBear({
            error: Error()
          }), buyBear) : buyBear)(this.save, this.data, id)) {
            this.ui.toast('金币不足');
            return;
          }

          this.persist();
          this.audio.sfx('coin');
          this.ui.toast("\u5DF2\u8D2D\u4E70\uFF1A" + this.data.bears[id].name);
          this.renderPanel();
          this.renderTopbar();
        }

        doUpgrade(id) {
          var lv = (_crd && levelOf === void 0 ? (_reportPossibleCrUseOflevelOf({
            error: Error()
          }), levelOf) : levelOf)(this.save, id);
          var cost = (_crd && upgradeCost === void 0 ? (_reportPossibleCrUseOfupgradeCost({
            error: Error()
          }), upgradeCost) : upgradeCost)(lv);
          if (lv >= (_crd && LEVEL_CAP === void 0 ? (_reportPossibleCrUseOfLEVEL_CAP({
            error: Error()
          }), LEVEL_CAP) : LEVEL_CAP)) return;

          if (this.save.gold < cost) {
            this.ui.toast('金币不足');
            return;
          }

          this.save.gold -= cost;
          this.save.levels[id] = lv + 1;
          this.persist();
          this.renderPanel();
          this.renderTopbar();
          this.renderBattleBar();
          this.ui.toast(this.nameFor(id) + " \u5347\u5230 Lv." + (lv + 1));
        }

        doRename(id) {
          this.ui.nameInput("\u7ED9" + this.data.bears[id].name + "\u6539\u540D", this.nameFor(id), v => {
            var t = v.trim().slice(0, 8);

            if (t) {
              this.save.names[id] = t;
              this.ui.toast("\u540D\u5B57\u5DF2\u4FDD\u5B58\uFF1A" + t);
            } else {
              delete this.save.names[id];
              this.ui.toast('已恢复默认名');
            }

            this.persist();
            this.renderPanel();
            this.renderBattleBar();
          });
        }

        renderMute() {
          this.muteBtn.label.string = this.save.muted ? '声音 关' : '声音 开';
        }

        renderTopbar() {
          this.goldLb.string = "\u91D1\u5E01 " + this.save.gold;
          var s = this.farmStage();
          this.stageLb.string = "\u6302\u673A\u4E2D \xB7 \u7B2C" + s.id + "\u5173 " + s.name;
        }

        renderBattleBar() {
          var b = this.data.bears[this.save.activeBear];
          this.chipLb.string = "\u51FA\u6218 " + this.nameFor(this.save.activeBear) + " Lv." + (_crd && levelOf === void 0 ? (_reportPossibleCrUseOflevelOf({
            error: Error()
          }), levelOf) : levelOf)(this.save, this.save.activeBear);
          if (b) this.chipBorder.getComponent(Sprite).color = (_crd && hex === void 0 ? (_reportPossibleCrUseOfhex({
            error: Error()
          }), hex) : hex)(b.color);
          this.speedBtn.label.string = "\u901F\u5EA6 x" + this.save.speed;
          var next = this.save.progress + 1;
          this.challengeBtn.label.string = next <= this.data.stages.length ? "\u6311\u6218\u7B2C" + next + "\u5173 " + this.data.stages[next - 1].name : '第一章已通关';
          (_crd && setBtnEnabled === void 0 ? (_reportPossibleCrUseOfsetBtnEnabled({
            error: Error()
          }), setBtnEnabled) : setBtnEnabled)(this.challengeBtn, next <= this.data.stages.length && !this.challenging);
        }

        renderTabs() {
          for (var [k, b] of this.tabBtns) {
            var on = k === this.panelTab;
            b.face.getComponent(Sprite).color = (_crd && hex === void 0 ? (_reportPossibleCrUseOfhex({
              error: Error()
            }), hex) : hex)(on ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).gold : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).woodBtn);
            b.label.color = (_crd && hex === void 0 ? (_reportPossibleCrUseOfhex({
              error: Error()
            }), hex) : hex)(on ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).ink : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textHi);
          }
        }

        setTab(t) {
          this.panelTab = t;
          this.renderTabs();
          this.renderPanel();
        }

        portrait(parent, kind, size, x, y) {
          var _ref3, _this$frames$kind;

          var n = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('portrait', parent, size, size, x, y);
          var sp = n.addComponent(Sprite);
          sp.sizeMode = Sprite.SizeMode.CUSTOM;
          sp.spriteFrame = (_ref3 = (_this$frames$kind = this.frames[kind]) != null ? _this$frames$kind : this.frames.brown) != null ? _ref3 : null;
        }

        panelRow(h, color) {
          return (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(this.panelScroll.content, 324, h, 0, 0, color, 'row');
        }

        panelHead(title, extra) {
          var head = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('head', this.panelScroll.content, 324, 32, 0, 0);
          (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(head, title, 18, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).goldHi, -52, 0, {
            w: 220,
            align: LEFT,
            bold: true
          });
          (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(head, extra, 14, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).textDim, 110, 0, {
            w: 104,
            align: RIGHT
          });
        }

        renderPanel() {
          if (!this.ready) return;
          (_crd && clearNode === void 0 ? (_reportPossibleCrUseOfclearNode({
            error: Error()
          }), clearNode) : clearNode)(this.panelScroll.content);
          if (this.panelTab === 'map') this.renderMap();else if (this.panelTab === 'roster') this.renderRoster();else if (this.panelTab === 'upgrade') this.renderUpgrade();else this.renderSettings();
          this.scheduleOnce(() => this.panelScroll.sv.scrollToTop(0), 0);
        }

        renderMap() {
          var _this2 = this;

          var stages = this.data.stages;
          this.panelHead('地图 · 第一章', Math.min(this.save.progress, stages.length) + "/" + stages.length);

          var _loop = function _loop(s) {
            var _BIOME_COLORS$s$biome, _BIOME_NAMES$s$biome;

            var state = s.id <= _this2.save.progress ? 'cleared' : s.id === _this2.save.progress + 1 ? 'current' : 'locked';

            var row = _this2.panelRow(64, state === 'current' ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).bgCardHi : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).bgCard);

            (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
              error: Error()
            }), mkRect) : mkRect)(row, 14, 14, -146, 0, (_BIOME_COLORS$s$biome = BIOME_COLORS[s.biome]) != null ? _BIOME_COLORS$s$biome : '#4A8E5F', 'dot');
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, "\u7B2C" + s.id + "\u5173 " + s.name, 16, state === 'locked' ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textHi, -24, 12, {
              w: 200,
              align: LEFT,
              bold: true
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, ((_BIOME_NAMES$s$biome = BIOME_NAMES[s.biome]) != null ? _BIOME_NAMES$s$biome : s.biome) + " \xB7 " + s.waves.length + " \u6CE2", 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, -24, -12, {
              w: 200,
              align: LEFT
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, state === 'cleared' ? '已通' : state === 'current' ? '当前' : '锁定', 14, state === 'cleared' ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).green : state === 'current' ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).goldHi : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, 126, 0, {
              w: 60,
              align: RIGHT,
              bold: true
            });
            row.on(Node.EventType.TOUCH_END, () => {
              if ((_crd && clickedThisFrame === void 0 ? (_reportPossibleCrUseOfclickedThisFrame({
                error: Error()
              }), clickedThisFrame) : clickedThisFrame)()) return;

              _this2.showStagePreview(s, state);
            });
          };

          for (var s of stages) {
            _loop(s);
          }
        }

        renderRoster() {
          var _this3 = this;

          var bears = Object.values(this.data.bears);
          var names = this.displayNames();
          this.panelHead('图鉴 · 出战', this.save.unlocked.length + "/" + bears.length);

          var _loop2 = function _loop2(b) {
            var _SPECIES_NAMES$b$spec;

            var owned = (_crd && isUnlocked === void 0 ? (_reportPossibleCrUseOfisUnlocked({
              error: Error()
            }), isUnlocked) : isUnlocked)(_this3.save, b.id);
            var active = b.id === _this3.save.activeBear;

            var row = _this3.panelRow(108, active ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).bgCardHi : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).bgCard);

            _this3.portrait(row, b.species, 48, -130, 10);

            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, owned ? names[b.id] : '？？？', 16, owned ? (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textHi : (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, -16, 34, {
              w: 180,
              align: LEFT,
              bold: true
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, (_SPECIES_NAMES$b$spec = SPECIES_NAMES[b.species]) != null ? _SPECIES_NAMES$b$spec : b.species, 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, -16, 14, {
              w: 180,
              align: LEFT
            });

            if (owned) {
              var s = (_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
                error: Error()
              }), statsAtLevel) : statsAtLevel)(b.base, (_crd && levelOf === void 0 ? (_reportPossibleCrUseOflevelOf({
                error: Error()
              }), levelOf) : levelOf)(_this3.save, b.id));
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(row, "\u6218\u529B " + (_crd && powerScore === void 0 ? (_reportPossibleCrUseOfpowerScore({
                error: Error()
              }), powerScore) : powerScore)(s), 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).gold, -26, -8, {
                w: 140,
                align: LEFT
              });

              if (active) {
                (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                  error: Error()
                }), mkLabel) : mkLabel)(row, '出战中', 14, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                  error: Error()
                }), T) : T).green, 104, -28, {
                  w: 104,
                  bold: true
                });
              } else {
                var use = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
                  error: Error()
                }), mkButton) : mkButton)(row, '设为出战', 104, 34, 104, -28, {
                  size: 14
                });
                (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
                  error: Error()
                }), onBtn) : onBtn)(use, () => _this3.doSetActive(b.id));
              }
            } else {
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(row, (_crd && unlockText === void 0 ? (_reportPossibleCrUseOfunlockText({
                error: Error()
              }), unlockText) : unlockText)(b), 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).textDim, -26, -8, {
                w: 140,
                align: LEFT
              });

              if (b.unlock.type === 'shop') {
                var buy = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
                  error: Error()
                }), mkButton) : mkButton)(row, "\u8D2D\u4E70 " + b.unlock.cost + "\u5E01", 104, 34, 104, -28, {
                  size: 13,
                  disabled: _this3.save.gold < b.unlock.cost
                });
                (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
                  error: Error()
                }), onBtn) : onBtn)(buy, () => _this3.doBuy(b.id));
              }
            }

            row.on(Node.EventType.TOUCH_END, () => {
              if ((_crd && clickedThisFrame === void 0 ? (_reportPossibleCrUseOfclickedThisFrame({
                error: Error()
              }), clickedThisFrame) : clickedThisFrame)()) return;

              _this3.openDetail(b.id);
            });
          };

          for (var b of bears) {
            _loop2(b);
          }
        }

        renderUpgrade() {
          var _this4 = this;

          var names = this.displayNames();
          var bears = Object.values(this.data.bears).filter(b => (_crd && isUnlocked === void 0 ? (_reportPossibleCrUseOfisUnlocked({
            error: Error()
          }), isUnlocked) : isUnlocked)(this.save, b.id));
          this.panelHead('升级小熊', "\u91D1\u5E01 " + this.save.gold);

          var _loop3 = function _loop3(b) {
            var lv = (_crd && levelOf === void 0 ? (_reportPossibleCrUseOflevelOf({
              error: Error()
            }), levelOf) : levelOf)(_this4.save, b.id);
            var s = (_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
              error: Error()
            }), statsAtLevel) : statsAtLevel)(b.base, lv);

            var row = _this4.panelRow(72, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).bgCard);

            _this4.portrait(row, b.species, 40, -134, 0);

            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, names[b.id] + "  Lv." + lv, 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textHi, -29, 14, {
              w: 160,
              align: LEFT,
              bold: true
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, "\u751F\u547D" + s.hp + " \u653B\u51FB" + s.atk + " \u9632\u5FA1" + s.def + " \u901F\u5EA6" + s.spd, 12, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, -29, -10, {
              w: 160,
              align: LEFT
            });
            var cost = (_crd && upgradeCost === void 0 ? (_reportPossibleCrUseOfupgradeCost({
              error: Error()
            }), upgradeCost) : upgradeCost)(lv);
            var btn = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
              error: Error()
            }), mkButton) : mkButton)(row, lv >= (_crd && LEVEL_CAP === void 0 ? (_reportPossibleCrUseOfLEVEL_CAP({
              error: Error()
            }), LEVEL_CAP) : LEVEL_CAP) ? '已满级' : "\u5347\u7EA7 " + cost + "\u5E01", 96, 36, 108, 0, {
              size: 13,
              disabled: lv >= (_crd && LEVEL_CAP === void 0 ? (_reportPossibleCrUseOfLEVEL_CAP({
                error: Error()
              }), LEVEL_CAP) : LEVEL_CAP) || _this4.save.gold < cost
            });
            (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
              error: Error()
            }), onBtn) : onBtn)(btn, () => _this4.doUpgrade(b.id));
          };

          for (var b of bears) {
            _loop3(b);
          }
        }

        renderSettings() {
          this.panelHead('设置', '');

          var toggle = (label, on, cb) => {
            var row = this.panelRow(52, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).bgCard);
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(row, label, 16, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textHi, -70, 0, {
              w: 160,
              align: LEFT
            });
            var b = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
              error: Error()
            }), mkButton) : mkButton)(row, on ? '开' : '关', 80, 36, 110, 0, {
              size: 15,
              primary: on
            });
            (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
              error: Error()
            }), onBtn) : onBtn)(b, cb);
          };

          toggle('音乐', this.settings.musicOn, () => {
            this.settings.musicOn = !this.settings.musicOn;
            this.audio.setMusicOn(this.settings.musicOn);
            this.persistSettings();
            this.renderPanel();
          });
          toggle('音效', this.settings.sfxOn, () => {
            this.settings.sfxOn = !this.settings.sfxOn;
            this.audio.setSfxOn(this.settings.sfxOn);
            this.persistSettings();
            this.renderPanel();
          });
          toggle('总静音', this.save.muted, () => this.toggleMute());
          var row = this.panelRow(52, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).bgCard);
          (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(row, '默认速度', 16, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).textHi, -70, 0, {
            w: 160,
            align: LEFT
          });
          [1, 2, 4].forEach((s, i) => {
            var b = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
              error: Error()
            }), mkButton) : mkButton)(row, "x" + s, 52, 36, 18 + i * 58, 0, {
              size: 14,
              primary: this.save.speed === s
            });
            (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
              error: Error()
            }), onBtn) : onBtn)(b, () => {
              this.save.speed = s;
              this.view.setSpeed(s);
              this.persist();
              this.renderBattleBar();
              this.renderPanel();
            });
          });
          var note = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('note', this.panelScroll.content, 324, 76, 0, 0);
          (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(note, '音乐/音效分离关闭互不影响；总静音覆盖全部。速度即时生效并存档。', 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
            error: Error()
          }), T) : T).textDim, 0, 0, {
            w: 308,
            wrap: true,
            align: LEFT
          });
        }

        showStagePreview(stage, state) {
          this.ui.detail(box => {
            var _BIOME_NAMES$stage$bi;

            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(box, "\u7B2C" + stage.id + "\u5173 " + stage.name, 24, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).goldHi, 0, 150, {
              w: 520,
              bold: true
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(box, ((_BIOME_NAMES$stage$bi = BIOME_NAMES[stage.biome]) != null ? _BIOME_NAMES$stage$bi : stage.biome) + " \xB7 \u5956\u52B1 " + stage.reward.gold + " \u91D1\u5E01", 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, 0, 116, {
              w: 520
            });
            stage.waves.forEach((wave, i) => {
              var counts = new Map();

              for (var e of wave) {
                var _counts$get;

                var cur = (_counts$get = counts.get(e.id)) != null ? _counts$get : {
                  n: 0,
                  level: e.level
                };
                cur.n++;
                counts.set(e.id, cur);
              }

              var line = [...counts.entries()].map(_ref4 => {
                var _this$data$enemies$id, _this$data$enemies$id2;

                var [id, c] = _ref4;
                return ((_this$data$enemies$id = (_this$data$enemies$id2 = this.data.enemies[id]) == null ? void 0 : _this$data$enemies$id2.name) != null ? _this$data$enemies$id : id) + "\xD7" + c.n + " Lv." + c.level;
              }).join('、');
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, "\u7B2C" + (i + 1) + "\u6CE2\uFF1A" + line, 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).text, 0, 76 - i * 30, {
                w: 540,
                align: LEFT
              });
            });

            if (state === 'current') {
              var btn = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
                error: Error()
              }), mkButton) : mkButton)(box, '挑战此关', 220, 48, 0, -130, {
                primary: true
              });
              (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
                error: Error()
              }), onBtn) : onBtn)(btn, () => {
                this.ui.closeModal();
                this.challenge();
              });
            } else {
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, state === 'cleared' ? '已通关，可挂机刷金币' : '通关上一关后解锁', 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).textDim, 0, -130, {
                w: 520
              });
            }
          }, 380);
        }

        openDetail(id) {
          var b = this.data.bears[id];
          if (!b) return;
          var owned = (_crd && isUnlocked === void 0 ? (_reportPossibleCrUseOfisUnlocked({
            error: Error()
          }), isUnlocked) : isUnlocked)(this.save, id);
          var lv = (_crd && levelOf === void 0 ? (_reportPossibleCrUseOflevelOf({
            error: Error()
          }), levelOf) : levelOf)(this.save, id);
          var name = this.nameFor(id);
          var isActive = this.save.activeBear === id;
          this.ui.detail(box => {
            var _SPECIES_NAMES$b$spec2, _ROLE_NAMES$b$role;

            this.portrait(box, b.species, 72, -230, 150);
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(box, owned ? name : '？？？', 24, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textHi, 30, 172, {
              w: 380,
              align: LEFT,
              bold: true
            });
            if (owned && name !== b.name) (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(box, "\u539F\u540D " + b.name, 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, 30, 148, {
              w: 380,
              align: LEFT
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(box, ((_SPECIES_NAMES$b$spec2 = SPECIES_NAMES[b.species]) != null ? _SPECIES_NAMES$b$spec2 : b.species) + " \xB7 " + ((_ROLE_NAMES$b$role = ROLE_NAMES[b.role]) != null ? _ROLE_NAMES$b$role : b.role), 14, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).textDim, 30, 126, {
              w: 380,
              align: LEFT
            });
            (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
              error: Error()
            }), mkLabel) : mkLabel)(box, b.desc, 14, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
              error: Error()
            }), T) : T).text, 0, 88, {
              w: 540,
              wrap: true,
              align: LEFT
            });

            if (owned) {
              var cur = (_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
                error: Error()
              }), statsAtLevel) : statsAtLevel)(b.base, lv);
              var nxt = (_crd && statsAtLevel === void 0 ? (_reportPossibleCrUseOfstatsAtLevel({
                error: Error()
              }), statsAtLevel) : statsAtLevel)(b.base, Math.min(_crd && LEVEL_CAP === void 0 ? (_reportPossibleCrUseOfLEVEL_CAP({
                error: Error()
              }), LEVEL_CAP) : LEVEL_CAP, lv + 1));
              var solo = (_crd && soloStats === void 0 ? (_reportPossibleCrUseOfsoloStats({
                error: Error()
              }), soloStats) : soloStats)(cur);
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, "\u5C5E\u6027 Lv." + lv + " \xB7 \u6218\u529B " + (_crd && powerScore === void 0 ? (_reportPossibleCrUseOfpowerScore({
                error: Error()
              }), powerScore) : powerScore)(cur), 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).goldHi, 0, 52, {
                w: 540,
                align: LEFT,
                bold: true
              });
              var rows = [['生命', cur.hp, nxt.hp], ['攻击', cur.atk, nxt.atk], ['防御', cur.def, nxt.def], ['速度', cur.spd, nxt.spd]];
              rows.forEach((_ref5, i) => {
                var [label, c, n] = _ref5;
                (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                  error: Error()
                }), mkLabel) : mkLabel)(box, label + " " + c + (lv < (_crd && LEVEL_CAP === void 0 ? (_reportPossibleCrUseOfLEVEL_CAP({
                  error: Error()
                }), LEVEL_CAP) : LEVEL_CAP) ? " \u2192 " + n : ''), 14, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                  error: Error()
                }), T) : T).text, 0, 26 - i * 22, {
                  w: 540,
                  align: LEFT
                });
              });
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, "\u51FA\u6218\u5F3A\u5316 \u751F\u547D" + solo.hp + " \u653B\u51FB" + solo.atk + " \u901F\u5EA6" + solo.spd + "\uFF08\u6CE2\u95F4\u56DE 30%\uFF09", 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).green, 0, -64, {
                w: 540,
                wrap: true,
                align: LEFT
              });
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, b.skill.name + "\uFF08\u6BCF " + b.skill.charge + " \u6B21\u884C\u52A8\uFF09", 15, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).goldHi, 0, -96, {
                w: 540,
                align: LEFT,
                bold: true
              });
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, b.skill.desc, 13, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).textDim, 0, -120, {
                w: 540,
                wrap: true,
                align: LEFT
              });
              var use = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
                error: Error()
              }), mkButton) : mkButton)(box, isActive ? '出战中' : '设为出战', 200, 46, -110, -180, {
                primary: true,
                disabled: isActive
              });
              (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
                error: Error()
              }), onBtn) : onBtn)(use, () => {
                this.ui.closeModal();
                this.doSetActive(b.id);
              });
              var rename = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
                error: Error()
              }), mkButton) : mkButton)(box, '改名', 160, 46, 110, -180);
              (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
                error: Error()
              }), onBtn) : onBtn)(rename, () => {
                this.ui.closeModal();
                this.doRename(b.id);
              });
            } else {
              (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
                error: Error()
              }), mkLabel) : mkLabel)(box, (_crd && unlockText === void 0 ? (_reportPossibleCrUseOfunlockText({
                error: Error()
              }), unlockText) : unlockText)(b), 16, (_crd && T === void 0 ? (_reportPossibleCrUseOfT({
                error: Error()
              }), T) : T).textDim, 0, 40, {
                w: 540,
                wrap: true
              });

              if (b.unlock.type === 'shop') {
                var buy = (_crd && mkButton === void 0 ? (_reportPossibleCrUseOfmkButton({
                  error: Error()
                }), mkButton) : mkButton)(box, "\u8D2D\u4E70 " + b.unlock.cost + " \u91D1\u5E01", 240, 48, 0, -180, {
                  primary: true,
                  disabled: this.save.gold < b.unlock.cost
                });
                (_crd && onBtn === void 0 ? (_reportPossibleCrUseOfonBtn({
                  error: Error()
                }), onBtn) : onBtn)(buy, () => {
                  this.ui.closeModal();
                  this.doBuy(b.id);
                });
              }
            }
          }, 460);
        }

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=09a4e772b895ff04caab36fa2f5e30eb5c596103.js.map