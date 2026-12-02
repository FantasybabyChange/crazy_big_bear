System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, Color, Component, Graphics, Sprite, UITransform, Background, hex, mkLabel, mkNode, mkRect, opacity, rgba, _dec, _class, _crd, ccclass, TICK_MS, ATTACK_MS, ALLY_F, ENEMY_F, BattleView;

  function lungeOffset(p, u) {
    if (p < 0.25) return -6 * u * (p / 0.25);
    if (p < 0.5) return (-6 + 30 * ((p - 0.25) / 0.25)) * u;
    return 24 * u * (1 - (p - 0.5) / 0.5);
  }

  function _reportPossibleCrUseOfBattleEvent(extras) {
    _reporterNs.report("BattleEvent", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleResult(extras) {
    _reporterNs.report("BattleResult", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBattleUnit(extras) {
    _reporterNs.report("BattleUnit", "../../core/types", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBackground(extras) {
    _reporterNs.report("Background", "./Background", _context.meta, extras);
  }

  function _reportPossibleCrUseOfhex(extras) {
    _reporterNs.report("hex", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkLabel(extras) {
    _reporterNs.report("mkLabel", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkNode(extras) {
    _reporterNs.report("mkNode", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkRect(extras) {
    _reporterNs.report("mkRect", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfopacity(extras) {
    _reporterNs.report("opacity", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfrgba(extras) {
    _reporterNs.report("rgba", "./Ui", _context.meta, extras);
  }

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      Color = _cc.Color;
      Component = _cc.Component;
      Graphics = _cc.Graphics;
      Sprite = _cc.Sprite;
      UITransform = _cc.UITransform;
    }, function (_unresolved_2) {
      Background = _unresolved_2.Background;
    }, function (_unresolved_3) {
      hex = _unresolved_3.hex;
      mkLabel = _unresolved_3.mkLabel;
      mkNode = _unresolved_3.mkNode;
      mkRect = _unresolved_3.mkRect;
      opacity = _unresolved_3.opacity;
      rgba = _unresolved_3.rgba;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "1815fYsrkxFc43KBdlBnHKQ", "BattleView", undefined);

      __checkObsolete__(['_decorator', 'Color', 'Component', 'Graphics', 'Label', 'Node', 'Sprite', 'SpriteFrame', 'UIOpacity', 'UITransform']);

      ({
        ccclass
      } = _decorator);
      TICK_MS = 420;
      ATTACK_MS = 520;
      ALLY_F = {
        x: 0.26,
        y: 0.66
      };
      ENEMY_F = [{
        x: 0.66,
        y: 0.52
      }, {
        x: 0.84,
        y: 0.52
      }, {
        x: 0.66,
        y: 0.8
      }, {
        x: 0.84,
        y: 0.8
      }];

      _export("BattleView", BattleView = (_dec = ccclass('BattleView'), _dec(_class = class BattleView extends Component {
        constructor() {
          super(...arguments);
          this.W = 940;
          this.H = 616;
          this.u = 1.7;
          this.shakeNode = null;
          this.unitLayer = null;
          this.floaterLayer = null;
          this.fxG = null;
          this.bg = null;
          this.bannerLb = null;
          this.statusLb = null;
          this.units = new Map();
          this.floaters = [];
          this.fx = [];
          this.frames = {};
          this.result = null;
          this.totalWaves = 1;
          this.idx = 0;
          this.clock = 0;
          this.shake = 0;
          this.hitstop = 0;
          this.running = false;
          this.speed = 1;
          this.doneDelay = -1;
          this.bannerDelay = 0;
          this.onDone = null;

          this.sfxFn = () => undefined;
        }

        onLoad() {
          var ut = this.node.getComponent(UITransform);
          this.W = ut.width;
          this.H = ut.height;
          this.u = this.H / 360;
          this.shakeNode = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('shake', this.node, this.W, this.H, 0, 0);
          var bgNode = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('bg', this.shakeNode, this.W, this.H, 0, 0);
          this.bg = bgNode.addComponent(_crd && Background === void 0 ? (_reportPossibleCrUseOfBackground({
            error: Error()
          }), Background) : Background);
          this.unitLayer = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('units', this.shakeNode, this.W, this.H, 0, 0);
          var fxNode = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('fx', this.shakeNode, this.W, this.H, 0, 0);
          this.fxG = fxNode.addComponent(Graphics);
          this.floaterLayer = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('floaters', this.shakeNode, this.W, this.H, 0, 0);
          this.bannerLb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(this.node, '', 34, '#F5C542', 0, this.H / 2 - 56, {
            w: this.W,
            bold: true,
            outline: 3
          });
          this.bannerLb.node.active = false;
        }

        setFrames(frames) {
          this.frames = frames;
        }

        setStatus(lb) {
          this.statusLb = lb;
        }

        setSfx(fn) {
          this.sfxFn = fn;
        }

        setSpeed(s) {
          this.speed = s;
        }

        stop() {
          this.running = false;
          this.doneDelay = -1;
          this.onDone = null;
        }

        fx2x(fx) {
          return (fx - 0.5) * this.W;
        }

        fy2y(fy) {
          return (0.5 - fy) * this.H;
        }

        radiusFor(u) {
          if (u.side === 'ally') return Math.round(this.H * 0.13);
          if (u.kind === 'wolfking') return Math.round(this.H * 0.105);
          if (u.kind === 'blackbear') return Math.round(this.H * 0.095);
          return Math.round(this.H * 0.085);
        }

        frameFor(kind) {
          var _ref, _this$frames$kind;

          return (_ref = (_this$frames$kind = this.frames[kind]) != null ? _this$frames$kind : this.frames.brown) != null ? _ref : null;
        }

        makeUnit(u, fx, fy) {
          var r = this.radiusFor(u);
          var half = 16 * Math.max(1, Math.round(r * 2 / 16)) / 2;
          var x = this.fx2x(fx);
          var y = this.fy2y(fy);
          var root = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)(u.id, this.unitLayer, half * 2, half * 2, x, y);
          var spNode = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('sprite', root, half * 2, half * 2, 0, 0);
          var sprite = spNode.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = this.frameFor(u.kind);
          var op = (_crd && opacity === void 0 ? (_reportPossibleCrUseOfopacity({
            error: Error()
          }), opacity) : opacity)(root, 255);
          var bw = 48 * this.u;
          var bh = Math.max(4, 5 * this.u);
          var hpBg = (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(root, bw, bh, 0, half + 8 * this.u, '#000000', 'hpbg');
          hpBg.getComponent(Sprite).color = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
            error: Error()
          }), rgba) : rgba)('#000000', 0.45);
          var hpFill = (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(hpBg, bw, bh, -bw / 2, 0, '#66BB6A', 'hpfill');
          hpFill.getComponent(UITransform).anchorX = 0;
          var shieldBar = (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
            error: Error()
          }), mkRect) : mkRect)(root, bw, 2 * this.u, -bw / 2, half + 11 * this.u, '#7FB3D5', 'shield');
          shieldBar.getComponent(UITransform).anchorX = 0;
          shieldBar.active = false;
          var nameLb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(root, u.name, Math.max(11, Math.round(11 * this.u)), '#F2EFE6', 0, -(half + 13 * this.u), {
            w: half * 2 + 60,
            bold: true,
            outline: Math.max(2, Math.round(2 * this.u))
          });
          return {
            u,
            x,
            y,
            half,
            hp: u.maxHp,
            shield: 0,
            alive: true,
            atk: -1,
            atkKind: null,
            kb: 0,
            kbDir: 1,
            flash: 0,
            dissolve: 0,
            root,
            sprite,
            op,
            hpFill,
            shieldBar,
            nameLb,
            bw
          };
        }

        restack() {
          var list = [...this.units.values()].sort((a, b) => b.y - a.y);
          list.forEach((v, i) => v.root.setSiblingIndex(i));
        }

        play(result, speed, onDone, biome) {
          if (biome === void 0) {
            biome = 'forest';
          }

          this.stop();
          this.result = result;
          this.totalWaves = Math.max(1, ...result.units.filter(x => x.side === 'enemy').map(x => x.wave));
          this.idx = 0;
          this.clock = 0;
          this.hitstop = 0;
          this.shake = 0;
          this.speed = speed;
          this.onDone = onDone;
          this.doneDelay = -1;
          this.bannerDelay = 0;
          this.bannerLb.node.active = false;
          this.units.clear();
          this.unitLayer.destroyAllChildren();
          this.floaterLayer.destroyAllChildren();
          this.floaters = [];
          this.fx = [];
          this.fxG.clear();
          this.bg.setBiome(biome);
          result.units.filter(x => x.side === 'ally').forEach(x => {
            this.units.set(x.id, this.makeUnit(x, ALLY_F.x, ALLY_F.y));
          });
          this.restack();
          this.running = true;
        }

        spawnWave(n) {
          for (var [id, v] of [...this.units]) {
            if (v.u.side === 'enemy') {
              v.root.destroy();
              this.units.delete(id);
            }
          }

          var list = this.result.units.filter(x => x.side === 'enemy' && x.wave === n);
          list.forEach((x, i) => {
            var f = ENEMY_F[i % ENEMY_F.length];
            this.units.set(x.id, this.makeUnit(x, f.x, f.y));
          });
          this.restack();
          var boss = list.find(x => x.kind === 'wolfking');

          if (boss) {
            this.banner("BOSS \xB7 " + boss.name, 1400);
            this.sfxFn('crit');
          } else {
            this.banner("\u7B2C " + n + " \u6CE2", 1100);
          }

          if (this.statusLb) this.statusLb.string = "\u7B2C " + n + " / " + this.totalWaves + " \u6CE2";
        }

        banner(text, ms) {
          this.bannerLb.string = text;
          this.bannerLb.node.active = true;
          this.bannerDelay = ms;
        }

        floater(x, y, text, color, size) {
          var jitter = (Math.random() * 16 - 8) * this.u;
          var lb = (_crd && mkLabel === void 0 ? (_reportPossibleCrUseOfmkLabel({
            error: Error()
          }), mkLabel) : mkLabel)(this.floaterLayer, text, Math.round(size * this.u), color, x + jitter, y, {
            bold: true,
            outline: Math.max(2, Math.round(2 * this.u)),
            outlineColor: '#000000'
          });
          this.floaters.push({
            node: lb.node,
            op: (_crd && opacity === void 0 ? (_reportPossibleCrUseOfopacity({
              error: Error()
            }), opacity) : opacity)(lb.node, 255),
            y,
            life: 800
          });
        }

        burst(x, y, color, n) {
          this.fx.push({
            type: 'burst',
            x,
            y,
            x1: x,
            y1: y,
            t: 0,
            life: 300,
            color,
            n
          });
        }

        apply(e) {
          switch (e.type) {
            case 'wave':
              this.spawnWave(e.wave);
              break;

            case 'attack':
              {
                var s = this.units.get(e.src);
                var t = this.units.get(e.dst);
                var ranged = !!s && s.u.kind === 'bat';

                if (s) {
                  s.atk = 0;
                  s.atkKind = ranged ? 'ranged' : 'melee';
                }

                var impact = () => {
                  if (!t) return;
                  t.flash = 1;
                  t.hp = Math.max(0, t.hp - e.dmg);
                  t.kb = 1;
                  t.kbDir = s ? Math.sign(t.x - s.x) || 1 : 1;
                  this.floater(t.x, t.y + t.half + 14 * this.u, "-" + e.dmg, e.crit ? '#FF8C00' : '#FFFFFF', e.crit ? 18 : 14);
                  this.burst(t.x, t.y, e.crit ? '#FF8C00' : '#FFE9A8', e.crit ? 12 : 6);

                  if (e.crit) {
                    this.hitstop = 90;
                    this.shake = 5 * this.u;
                  } else {
                    this.shake = Math.max(this.shake, 2 * this.u);
                  }

                  this.sfxFn(e.crit ? 'crit' : 'hit');
                };

                if (ranged && s && t) {
                  this.fx.push({
                    type: 'proj',
                    x: s.x,
                    y: s.y,
                    x1: t.x,
                    y1: t.y,
                    t: 0,
                    life: 240,
                    color: '#C9A227',
                    n: 0,
                    onDone: impact
                  });
                } else {
                  impact();
                }

                break;
              }

            case 'skill':
              {
                var _s = this.units.get(e.src);

                if (_s) this.banner(_s.u.name + " \xB7 " + e.skill, 800);
                e.targets.forEach((id, i) => {
                  var t = this.units.get(id);
                  if (!t) return;
                  var amt = e.amounts[i];

                  if (e.kind === 'damage') {
                    t.flash = 1;
                    t.hp = Math.max(0, t.hp - amt);
                    t.kb = 1;
                    t.kbDir = _s ? Math.sign(t.x - _s.x) || 1 : 1;
                    this.floater(t.x, t.y + t.half + 14 * this.u, "-" + amt, '#FFD24A', 16);
                    this.fx.push({
                      type: 'ring',
                      x: t.x,
                      y: t.y,
                      x1: t.x,
                      y1: t.y,
                      t: 0,
                      life: 420,
                      color: '#FFD24A',
                      n: 0
                    });
                    this.burst(t.x, t.y, '#FFD24A', 10);
                    this.hitstop = 60;
                    this.shake = 4 * this.u;
                  } else if (e.kind === 'heal') {
                    t.hp = Math.min(t.u.maxHp, t.hp + amt);
                    this.floater(t.x, t.y + t.half + 14 * this.u, "+" + amt, '#7DCE82', 16);
                    this.fx.push({
                      type: 'heal',
                      x: t.x,
                      y: t.y,
                      x1: t.x,
                      y1: t.y,
                      t: 0,
                      life: 600,
                      color: '#7DCE82',
                      n: 0
                    });
                  } else if (e.kind === 'shield') {
                    t.shield += amt;
                    this.floater(t.x, t.y + t.half + 14 * this.u, "\u76FE+" + amt, '#7FB3D5', 13);
                    this.fx.push({
                      type: 'bubble',
                      x: t.x,
                      y: t.y,
                      x1: t.x,
                      y1: t.y,
                      t: 0,
                      life: 700,
                      color: '#7FB3D5',
                      n: 0
                    });
                  } else {
                    t.hp = Math.min(t.u.maxHp, t.hp + amt);
                    this.floater(t.x, t.y + t.half + 14 * this.u, "+" + amt, '#A9DFBF', 13);
                    this.fx.push({
                      type: 'heal',
                      x: t.x,
                      y: t.y,
                      x1: t.x,
                      y1: t.y,
                      t: 0,
                      life: 600,
                      color: '#A9DFBF',
                      n: 0
                    });
                  }
                });
                this.sfxFn(e.kind === 'heal' ? 'heal' : e.kind === 'shield' ? 'shield' : 'skill');
                break;
              }

            case 'death':
              {
                var _s2 = this.units.get(e.unit);

                if (_s2) {
                  _s2.alive = false;
                  _s2.hp = 0;
                }

                this.sfxFn('death');
                break;
              }

            case 'end':
              this.banner(e.win ? '胜利！' : '战败…', 1100);
              if (this.statusLb) this.statusLb.string = e.win ? '战斗胜利' : '战斗失败';
              this.sfxFn(e.win ? 'win' : 'lose');
              break;
          }
        }

        update(dt) {
          if (!this.running || !this.result) return;
          var ms = Math.min(100, dt * 1000);
          var sdt = ms * this.speed;
          this.shake = Math.max(0, this.shake - sdt * 0.02);

          if (this.hitstop > 0) {
            this.hitstop -= ms;
          } else {
            this.clock += sdt;
            var targetTick = this.clock / TICK_MS;
            var events = this.result.events;

            while (this.idx < events.length && events[this.idx].tick <= targetTick) {
              this.apply(events[this.idx++]);
            }
          }

          if (this.bannerDelay > 0) {
            this.bannerDelay -= sdt;
            if (this.bannerDelay <= 0) this.bannerLb.node.active = false;
          }

          for (var s of this.units.values()) {
            if (s.atk >= 0) {
              s.atk += sdt / ATTACK_MS;

              if (s.atk >= 1) {
                s.atk = -1;
                s.atkKind = null;
              }
            }

            s.kb = Math.max(0, s.kb - sdt * 0.004);
            s.flash = Math.max(0, s.flash - sdt * 0.003);
            if (!s.alive) s.dissolve = Math.min(1, s.dissolve + sdt * 0.003);
            this.renderUnit(s);
          }

          for (var f of this.floaters) {
            f.life -= sdt;
            f.y += sdt * 0.035;
            f.node.setPosition(f.node.position.x, f.y, 0);
            f.op.opacity = Math.max(0, Math.min(255, Math.round(f.life / 500 * 255)));
          }

          this.floaters = this.floaters.filter(f => {
            if (f.life > 0) return true;
            f.node.destroy();
            return false;
          });
          var done = [];

          for (var _f of this.fx) {
            _f.t += sdt;
            if (_f.t >= _f.life) done.push(_f);
          }

          this.fx = this.fx.filter(f => f.t < f.life);

          for (var _f2 of done) _f2.onDone == null || _f2.onDone();

          this.drawFx();

          if (this.shake > 0.2) {
            this.shakeNode.setPosition((Math.random() * 2 - 1) * this.shake, (Math.random() * 2 - 1) * this.shake, 0);
          } else {
            this.shakeNode.setPosition(0, 0, 0);
          }

          if (this.idx >= this.result.events.length && this.doneDelay === -1) {
            this.doneDelay = 900 / this.speed;
          }

          if (this.doneDelay > 0) {
            this.doneDelay -= ms;

            if (this.doneDelay <= 0) {
              this.running = false;
              var cb = this.onDone;
              this.onDone = null;
              cb == null || cb();
            }
          }
        }

        renderUnit(s) {
          var off = 0;
          var dir = s.u.side === 'ally' ? 1 : -1;

          if (s.atk >= 0 && s.atkKind === 'melee') {
            off = lungeOffset(s.atk, this.u) * dir;
          } else if (s.atk >= 0 && s.atkKind === 'ranged') {
            off = -4 * this.u * Math.sin(s.atk * Math.PI) * dir;
          }

          off += s.kbDir * s.kb * 10 * this.u;
          s.root.setPosition(s.x + off, s.y, 0);
          var f = s.flash;
          s.sprite.color = new Color(255, Math.round(255 - 110 * f), Math.round(255 - 110 * f), 255);
          s.op.opacity = Math.round((1 - s.dissolve) * 255);
          var sc = 1 - 0.25 * s.dissolve;
          s.root.setScale(sc, sc, 1);
          var ratio = Math.max(0, s.hp / s.u.maxHp);
          s.hpFill.getComponent(UITransform).setContentSize(s.bw * ratio, s.hpFill.getComponent(UITransform).height);
          s.hpFill.getComponent(Sprite).color = (_crd && hex === void 0 ? (_reportPossibleCrUseOfhex({
            error: Error()
          }), hex) : hex)(ratio > 0.5 ? '#66BB6A' : ratio > 0.25 ? '#FFA726' : '#EF5350');
          s.hpFill.active = s.alive;
          s.nameLb.node.active = s.alive;

          if (s.shield > 0 && s.alive) {
            s.shieldBar.active = true;
            var ut = s.shieldBar.getComponent(UITransform);
            ut.setContentSize(s.bw * Math.min(1, s.shield / s.u.maxHp), ut.height);
          } else {
            s.shieldBar.active = false;
          }
        }

        drawFx() {
          var g = this.fxG;
          g.clear();
          var u = this.u;

          for (var f of this.fx) {
            var p = Math.min(1, f.t / f.life);

            if (f.type === 'burst') {
              g.fillColor = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
                error: Error()
              }), rgba) : rgba)(f.color, 1 - p);

              for (var i = 0; i < f.n; i++) {
                var a = i / f.n * Math.PI * 2;
                var d = p * 20 * u;
                var sz = Math.max(1, (1 - p) * 3 * u);
                g.rect(f.x + Math.cos(a) * d - sz / 2, f.y + Math.sin(a) * d - sz / 2, sz, sz);
              }

              g.fill();
            } else if (f.type === 'proj') {
              var x = f.x + (f.x1 - f.x) * p;
              var y = f.y + (f.y1 - f.y) * p;

              var _sz = 3 * u;

              g.fillColor = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
                error: Error()
              }), rgba) : rgba)(f.color, 0.9);
              g.rect(x - _sz / 2, y - _sz / 2, _sz, _sz);
              g.fill();
              var tx = f.x + (f.x1 - f.x) * Math.max(0, p - 0.12);
              var ty = f.y + (f.y1 - f.y) * Math.max(0, p - 0.12);
              g.fillColor = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
                error: Error()
              }), rgba) : rgba)(f.color, 0.4);
              g.rect(tx - _sz / 4, ty - _sz / 4, _sz / 2, _sz / 2);
              g.fill();
            } else if (f.type === 'ring') {
              g.strokeColor = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
                error: Error()
              }), rgba) : rgba)(f.color, 1 - p);
              g.lineWidth = 3 * u;
              g.circle(f.x, f.y, Math.max(0.1, p * 28 * u));
              g.stroke();
            } else if (f.type === 'heal') {
              g.fillColor = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
                error: Error()
              }), rgba) : rgba)(f.color, 1 - p);

              for (var _i = 0; _i < 4; _i++) {
                var _a = _i / 4 * Math.PI * 2 + p;

                var _d = 14 * u;

                var _x = f.x + Math.cos(_a) * _d;

                var _y = f.y + Math.sin(_a) * _d + p * 22 * u;

                var _sz2 = 2 * u;

                g.rect(_x - _sz2 / 2, _y - _sz2 * 1.5, _sz2, _sz2 * 3);
                g.rect(_x - _sz2 * 1.5, _y - _sz2 / 2, _sz2 * 3, _sz2);
              }

              g.fill();
            } else {
              g.strokeColor = (_crd && rgba === void 0 ? (_reportPossibleCrUseOfrgba({
                error: Error()
              }), rgba) : rgba)(f.color, (1 - p) * 0.8);
              g.lineWidth = 2 * u;
              g.circle(f.x, f.y, 26 * u * (1 + p * 0.15));
              g.stroke();
            }
          }
        }

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=ed27f389e2d2ead22dd46a22ef978b8da4ad88d0.js.map