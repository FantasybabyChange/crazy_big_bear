System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, Component, Graphics, Sprite, UITransform, hex, mkNode, mkRect, _dec, _class, _crd, ccclass, AMBIENT, Background;

  function _reportPossibleCrUseOfhex(extras) {
    _reporterNs.report("hex", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkNode(extras) {
    _reporterNs.report("mkNode", "./Ui", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmkRect(extras) {
    _reporterNs.report("mkRect", "./Ui", _context.meta, extras);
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
      Graphics = _cc.Graphics;
      Sprite = _cc.Sprite;
      UITransform = _cc.UITransform;
    }, function (_unresolved_2) {
      hex = _unresolved_2.hex;
      mkNode = _unresolved_2.mkNode;
      mkRect = _unresolved_2.mkRect;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "6f68cZYwE1Fyp+J7ifg6vhM", "Background", undefined);

      __checkObsolete__(['_decorator', 'Component', 'Graphics', 'Node', 'Sprite', 'UITransform']);

      ({
        ccclass
      } = _decorator);
      AMBIENT = {
        river: {
          cloud: '#FFFFFF',
          particle: '#BFE3F0',
          mode: 'mist',
          fg: '#3E7D52',
          fgHi: '#6BAF7A'
        },
        mist: {
          cloud: '#C4CCD0',
          particle: '#D8DDE0',
          mode: 'mist',
          fg: '#5A6755',
          fgHi: '#8A9784'
        },
        outpost: {
          cloud: '#FAEBC8',
          particle: '#F5A623',
          mode: 'ember',
          fg: '#6B6B5A',
          fgHi: '#9A9A8A'
        },
        swamp: {
          cloud: null,
          particle: '#7DCE82',
          mode: 'firefly',
          fg: '#2C4A2C',
          fgHi: '#5A7D5A'
        },
        thorns: {
          cloud: '#DCD0E4',
          particle: '#8A5A8A',
          mode: 'leaf',
          fg: '#4A3A4A',
          fgHi: '#7A6A7A'
        },
        cliff: {
          cloud: '#E8F0F8',
          particle: '#FFFFFF',
          mode: 'snow',
          fg: '#6A7A88',
          fgHi: '#9AAAB8'
        },
        hive: {
          cloud: null,
          particle: '#F5C542',
          mode: 'pollen',
          fg: '#8A6A10',
          fgHi: '#D8B23A'
        },
        golden: {
          cloud: '#FCEFD0',
          particle: '#FFFFFF',
          mode: 'pollen',
          fg: '#A8823A',
          fgHi: '#F5D78A'
        },
        thicket: {
          cloud: '#FFFFFF',
          particle: '#E8A0BF',
          mode: 'leaf',
          fg: '#2E6B42',
          fgHi: '#5A9E6F'
        },
        forest: {
          cloud: '#FFFFFF',
          particle: '#7DCE82',
          mode: 'leaf',
          fg: '#3E7D52',
          fgHi: '#6BAF7A'
        }
      };

      _export("Background", Background = (_dec = ccclass('Background'), _dec(_class = class Background extends Component {
        constructor(...args) {
          super(...args);
          this.g = null;
          this.W = 940;
          this.H = 616;
          this.P = 7;
          this.GW = 134;
          this.GH = 88;
          this.GY = 35;
          this.cur = '';
          this.biome = 'forest';
          this.time = 0;
          this.cloudNodes = [];
          this.particleNodes = [];
          this.ambient = AMBIENT.forest;
        }

        onLoad() {
          var _this$node$getCompone;

          const ut = this.node.getComponent(UITransform);
          this.W = ut.width;
          this.H = ut.height;
          this.P = Math.max(4, Math.min(12, Math.round(this.H / 90)));
          this.GW = Math.max(40, Math.round(this.W / this.P));
          this.GH = Math.max(30, Math.round(this.H / this.P));
          this.GY = Math.round(this.GH * 0.4);
          this.g = (_this$node$getCompone = this.node.getComponent(Graphics)) != null ? _this$node$getCompone : this.node.addComponent(Graphics);
          this.g.lineWidth = 2;
          this.buildAmbientNodes();
          this.setBiome('forest');
        }

        X(x) {
          return Math.round(x * this.GW / 105);
        }

        Y(y) {
          return Math.round(y * this.GH / 80);
        }

        begin(color) {
          if (color === this.cur) return;
          if (this.cur) this.g.fill();
          this.cur = color;
          this.g.fillColor = (_crd && hex === void 0 ? (_reportPossibleCrUseOfhex({
            error: Error()
          }), hex) : hex)(color);
        }

        flush() {
          if (this.cur) {
            this.g.fill();
            this.cur = '';
          }
        }

        px(x, y, w, h, color) {
          this.begin(color);
          const P = this.P;
          this.g.rect(Math.round(x * P) - this.W / 2, this.H / 2 - Math.round((y + h) * P), Math.round(w * P), Math.round(h * P));
        }

        sky(bands) {
          const n = bands.length;

          for (let i = 0; i < n; i++) {
            const y0 = Math.round(this.GY * i / n);
            const y1 = Math.round(this.GY * (i + 1) / n);
            this.px(0, y0, this.GW, y1 - y0, bands[i]);
          }
        }

        sun(x, y, color) {
          const rows = [2, 4, 6, 6, 4, 2];
          rows.forEach((w, i) => this.px(x - w / 2, y + i, w, 1, color));
        }

        mountain(x, h, color) {
          const hh = Math.max(4, Math.round(h * 0.55));

          for (let i = 0; i < hh; i++) {
            const w = (hh - i) * 2;
            this.px(x - w / 2, this.GY - 1 - i, w, 1, color);
          }
        }

        pine(x, h, leaf, trunk) {
          this.px(x - 1, this.GY - 3, 2, 3, trunk);

          for (let i = 0; i < 3; i++) {
            const w = 8 - i * 2;
            const y = this.GY - 3 - i * 4;

            for (let r = 0; r < 4; r++) {
              const rw = Math.max(2, w - r * 2);
              this.px(x - rw / 2, y - r, rw, 1, leaf);
            }
          }
        }

        oak(x, canopy, trunk) {
          this.px(x - 1, this.GY - 6, 2, 6, trunk);
          this.px(x - 5, this.GY - 12, 10, 5, canopy);
          this.px(x - 3, this.GY - 14, 6, 2, canopy);
          this.px(x - 7, this.GY - 10, 2, 3, canopy);
          this.px(x + 5, this.GY - 10, 2, 3, canopy);
        }

        deadTree(x, color) {
          this.px(x - 1, this.GY - 12, 2, 12, color);
          this.px(x - 4, this.GY - 10, 3, 1, color);
          this.px(x + 1, this.GY - 8, 4, 1, color);
          this.px(x - 3, this.GY - 13, 1, 3, color);
          this.px(x + 3, this.GY - 11, 1, 3, color);
        }

        ground(edge, field, speckle) {
          this.px(0, this.GY, this.GW, 1, edge);
          this.px(0, this.GY + 1, this.GW, this.GH - this.GY - 1, field);

          for (let x = 0; x < this.GW; x++) {
            for (let y = this.GY + 2; y < this.GH; y++) {
              if ((x * 7 + y * 13) % 11 === 0) this.px(x, y, 1, 1, speckle);
            }
          }

          for (let x = 2; x < this.GW; x += 7) {
            this.px(x, this.GY + 4 + x * 13 % (this.GH - this.GY - 8), 2, 1, edge);
          }
        }

        water(y, h, color, sparkle) {
          this.px(0, y, this.GW, h, color);

          for (let x = 3; x < this.GW; x += 9) {
            this.px(x + y * 3 % 4, y + 1 + x / 9 % (h - 1), 3, 1, sparkle);
          }
        }

        torch(x, y) {
          this.px(x, y + 2, 1, 6, '#6B4A2A');
          this.px(x - 1, y, 3, 2, '#F5A623');
          this.px(x, y - 1, 1, 1, '#FFE9A8');
        }

        hexWall(fill, edge) {
          const rows = Math.ceil(this.GY / 7) + 1;
          const cols = Math.ceil(this.GW / 8) + 1;

          for (let ry = 0; ry < rows; ry++) {
            for (let cx = 0; cx < cols; cx++) {
              const x = cx * 8 + (ry % 2 ? 4 : 0);
              const y = ry * 7;
              this.px(x + 1, y, 6, 1, edge);
              this.px(x, y + 1, 8, 4, edge);
              this.px(x + 1, y + 5, 6, 1, edge);
              this.px(x + 1, y + 1, 6, 4, fill);
            }
          }
        }

        brambles(color, thorn) {
          for (let x = 0; x < this.GW; x += 6) {
            this.px(x, this.GY - 3, 4, 1, color);
            this.px(x + 2, this.GY - 5, 3, 1, color);
            this.px(x + 4, this.GY - 7, 1, 4, color);
            this.px(x + 1, this.GY - 6, 1, 1, thorn);
            this.px(x + 5, this.GY - 4, 1, 1, thorn);
          }
        }

        fence(x0, x1, color) {
          for (let x = x0; x <= x1; x += 6) this.px(x, this.GY - 7, 2, 7, color);

          this.px(x0, this.GY - 5, x1 - x0 + 2, 1, color);
        }

        bubbles(color) {
          const spots = [[12, 30], [34, 45], [58, 60], [80, 38], [95, 70]];
          spots.forEach(([x, y]) => this.px(this.X(x), this.Y(y), 1, 1, color));
        }

        wind(color) {
          this.px(this.X(8), 4, this.X(14), 1, color);
          this.px(this.X(60), 8, this.X(18), 1, color);
          this.px(this.X(24), 12, this.X(12), 1, color);
          this.px(this.X(76), 6, this.X(14), 1, color);
        }

        rock(x, y, s, body, hi) {
          this.px(x, y + 1, s, s - 1, body);
          this.px(x + 1, y, s - 2, 1, body);
          this.px(x + 1, y + 1, Math.max(1, s - 3), 1, hi);
        }

        bush(x, y, s, body, hi) {
          this.px(x, y + 1, s, 2, body);
          this.px(x + 1, y, s - 2, 1, body);
          this.px(x + 1, y + 1, 1, 1, hi);
          this.px(x + s - 2, y + 2, 1, 1, hi);
        }

        tuft(x, y, color) {
          this.px(x, y - 2, 1, 2, color);
          this.px(x + 1, y - 3, 1, 3, color);
          this.px(x + 2, y - 2, 1, 2, color);
        }

        ambientStatic() {
          const a = this.ambient;
          const midY = this.GY + Math.round((this.GH - this.GY) * 0.3);
          this.rock(this.X(18), midY, 4, a.fg, a.fgHi);
          this.bush(this.X(46), midY + 3, 5, a.fg, a.fgHi);
          this.rock(this.X(82), midY + 1, 3, a.fg, a.fgHi);
          this.bush(this.X(64), this.GY + 3, 4, a.fg, a.fgHi);
          const fgY = this.GH - 2;

          for (let x = 1; x < this.GW; x += 5) this.tuft(x, fgY, a.fgHi);

          this.rock(this.X(8), this.GH - 4, 5, a.fg, a.fgHi);
          this.rock(this.X(92), this.GH - 5, 6, a.fg, a.fgHi);
        }

        gridPos(x, y) {
          return [x * this.P - this.W / 2, this.H / 2 - y * this.P];
        }

        buildAmbientNodes() {
          const layer = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
            error: Error()
          }), mkNode) : mkNode)('ambient', this.node, this.W, this.H, 0, 0);

          for (let i = 0; i < 2; i++) {
            const c = (_crd && mkNode === void 0 ? (_reportPossibleCrUseOfmkNode({
              error: Error()
            }), mkNode) : mkNode)(`cloud${i}`, layer, 0, 0, 0, 0);
            this.cloudNodes.push(c);
          }

          for (let i = 0; i < 10; i++) {
            const p = (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
              error: Error()
            }), mkRect) : mkRect)(layer, this.P, this.P, 0, 0, '#FFFFFF', `p${i}`);
            this.particleNodes.push(p);
          }
        }

        cloudRects(c, w, color) {
          c.destroyAllChildren();
          const P = this.P;
          const parts = [[0, 1, w, 2], [2, 0, w - 4, 1], [1, 3, w - 2, 1]];

          for (const [gx, gy, gw, gh] of parts) {
            (_crd && mkRect === void 0 ? (_reportPossibleCrUseOfmkRect({
              error: Error()
            }), mkRect) : mkRect)(c, gw * P, gh * P, (gx + gw / 2) * P, -(gy + gh / 2) * P, color, 'c');
          }
        }

        setBiome(biome) {
          var _AMBIENT$biome;

          this.biome = biome;
          this.ambient = (_AMBIENT$biome = AMBIENT[biome]) != null ? _AMBIENT$biome : AMBIENT.forest;
          this.g.clear();
          this.cur = '';

          const X = v => this.X(v);

          const Y = v => this.Y(v);

          const GY = this.GY;

          switch (biome) {
            case 'river':
              this.sky(['#7EC8E3', '#9AD7EA', '#BFE6F0', '#DFF3F7']);
              this.sun(X(88), 6, '#FFE9A8');
              this.mountain(X(20), 14, '#7FBF9A');
              this.mountain(X(70), 18, '#6BAF8A');
              this.pine(X(8), 10, '#3E7D52', '#6B4A2A');
              this.pine(X(97), 11, '#3E7D52', '#6B4A2A');
              this.water(GY - 3, 3, '#4A90B8', '#BFE3F0');
              this.px(X(20), GY - 3, 1, 3, '#3E7D52');
              this.px(X(22), GY - 2, 1, 2, '#3E7D52');
              this.px(X(74), GY - 3, 1, 3, '#3E7D52');
              this.ground('#6BAF7A', '#5A8E6F', '#4A7D5F');
              break;

            case 'mist':
              this.sky(['#8A97A0', '#9AA7AE', '#AAB5BB', '#BAC3C7']);
              this.sun(X(84), 8, '#D8DDE0');
              this.mountain(X(30), 16, '#7A8790');
              this.mountain(X(80), 12, '#6E7B84');
              this.deadTree(X(12), '#4A4A48');
              this.deadTree(X(92), '#4A4A48');
              this.px(0, 8, X(40), 2, '#C4CCD0');
              this.px(X(55), 11, X(50), 2, '#C4CCD0');
              this.px(X(10), GY, X(60), 2, '#C4CCD0');
              this.ground('#8A9784', '#6B7866', '#5A6755');
              break;

            case 'outpost':
              this.sky(['#E8B48A', '#EFC9A0', '#F5DDB8', '#FAEBC8']);
              this.sun(X(86), 10, '#F5A623');
              this.mountain(X(16), 18, '#8A7A6A');
              this.mountain(X(88), 14, '#7A6A5A');
              this.fence(X(30), X(72), '#6B4A2A');
              this.torch(X(26), 8);
              this.torch(X(78), 8);
              this.ground('#9A9A8A', '#7A7A6A', '#6B6B5A');
              break;

            case 'swamp':
              this.sky(['#7A8C7A', '#8A9C88', '#9AAC96', '#AABCA4']);
              this.sun(X(82), 8, '#D8D8A8');
              this.deadTree(X(10), '#3E3E32');
              this.deadTree(X(94), '#3E3E32');
              this.oak(X(50), '#4A6B4A', '#3E3E32');
              this.water(GY - 3, 3, '#3E5A4A', '#5A7D68');
              this.bubbles('#7DCE82');
              this.ground('#5A7D5A', '#3E5A3E', '#2C4A2C');
              break;

            case 'thorns':
              this.sky(['#B8A8C8', '#C4B4D2', '#D0C0DC', '#DCD0E4']);
              this.sun(X(86), 8, '#F0E6F5');
              this.mountain(X(24), 14, '#8A7A9A');
              this.mountain(X(76), 18, '#7A6A8A');
              this.deadTree(X(14), '#3E2A3E');
              this.deadTree(X(90), '#3E2A3E');
              this.brambles('#3E2A3E', '#8A5A8A');
              this.ground('#7A6A7A', '#5A4A5A', '#4A3A4A');
              break;

            case 'cliff':
              this.sky(['#6A8CB8', '#7E9CC4', '#92ACD0', '#A6BCDC']);
              this.sun(X(88), 6, '#F5F0D8');
              this.mountain(X(18), 26, '#D8E0E8');
              this.mountain(X(52), 20, '#C4D0DC');
              this.mountain(X(86), 24, '#D8E0E8');
              this.wind('#E8F0F8');
              this.pine(X(8), 8, '#3E6B52', '#5A4A3A');
              this.pine(X(98), 8, '#3E6B52', '#5A4A3A');
              this.ground('#9AAAB8', '#7A8A98', '#6A7A88');
              break;

            case 'hive':
              this.sky(['#8A6A3A', '#9A7A44', '#AA8A4E', '#BA9A58']);
              this.hexWall('#C9A227', '#6B4F10');
              this.px(X(20), Y(62), 2, 4, '#F5C542');
              this.px(X(60), Y(60), 2, 6, '#F5C542');
              this.px(X(88), Y(63), 2, 3, '#F5C542');
              this.ground('#D8B23A', '#B8922A', '#8A6A10');
              break;

            case 'golden':
              this.sky(['#F5D78A', '#F8E0A0', '#FAE8B8', '#FCEFD0']);
              this.sun(X(52), 4, '#FFF3C4');
              this.hexWall('#FFE9A8', '#C9A227');
              this.px(X(14), Y(24), 1, 1, '#FFFFFF');
              this.px(X(70), Y(18), 1, 1, '#FFFFFF');
              this.px(X(92), Y(40), 1, 1, '#FFFFFF');
              this.px(X(34), Y(52), 1, 1, '#FFFFFF');
              this.ground('#F5D78A', '#D8B54A', '#A8823A');
              break;

            case 'thicket':
              this.sky(['#6BB8D8', '#8ACCE4', '#AEDCEE', '#D2ECF5']);
              this.sun(X(90), 6, '#FFE9A8');
              this.mountain(X(40), 16, '#5A9E6F');
              this.pine(X(6), 12, '#2E6B42', '#6B4A2A');
              this.pine(X(16), 9, '#3E7D52', '#6B4A2A');
              this.pine(X(88), 12, '#2E6B42', '#6B4A2A');
              this.pine(X(98), 10, '#3E7D52', '#6B4A2A');
              this.oak(X(30), '#5A9E6F', '#6B4A2A');
              this.oak(X(74), '#4A8E5F', '#6B4A2A');
              this.px(X(46), Y(70), 1, 1, '#E8A0BF');
              this.px(X(62), Y(70), 1, 1, '#F4D03F');
              this.ground('#5A9E6F', '#3E7D52', '#2E6B42');
              break;

            default:
              this.sky(['#7EC8E3', '#9AD7EA', '#BFE6F0', '#DFF3F7']);
              this.sun(X(88), 6, '#FFE9A8');
              this.mountain(X(14), 12, '#7FBF9A');
              this.mountain(X(78), 16, '#6BAF8A');
              this.pine(X(6), 10, '#3E7D52', '#6B4A2A');
              this.pine(X(98), 11, '#3E7D52', '#6B4A2A');
              this.oak(X(26), '#5A9E6F', '#6B4A2A');
              this.px(X(40), Y(70), 1, 1, '#E8A0BF');
              this.px(X(66), Y(70), 1, 1, '#F4D03F');
              this.px(X(84), Y(70), 1, 1, '#E8A0BF');
              this.ground('#6BAF7A', '#4A8E5F', '#3E7D52');
              break;
          }

          this.ambientStatic();
          this.flush();
          const a = this.ambient;
          this.cloudNodes.forEach((c, i) => {
            c.active = !!a.cloud;
            if (a.cloud) this.cloudRects(c, i === 0 ? 14 : 10, a.cloud);
          });
          this.particleNodes.forEach(p => {
            p.getComponent(UITransform).setContentSize(this.P, this.P);
            p.getComponent(Sprite).color = (_crd && hex === void 0 ? (_reportPossibleCrUseOfhex({
              error: Error()
            }), hex) : hex)(a.particle);
          });
          this.time = 0;
          this.updateAmbient(0);
        }

        updateAmbient(dt) {
          this.time += dt;
          const t = this.time;
          const a = this.ambient;
          const P = this.P;
          const GW = this.GW;
          const GH = this.GH;
          const GY = this.GY;

          if (a.cloud) {
            const span = GW + 24;
            const c1 = t * 1.2 % span - 12;
            const c2 = (t * 0.7 + span * 0.5) % span - 12;
            const ys = [Math.round(GY * 0.25), Math.round(GY * 0.5)];
            const xs = [c1, c2];
            this.cloudNodes.forEach((c, i) => {
              const [nx, ny] = this.gridPos(xs[i], ys[i]);
              c.setPosition(nx, ny, 0);
            });
          }

          for (let i = 0; i < this.particleNodes.length; i++) {
            const seed = i * 37;
            let x = seed * 13 % GW;
            let y = GY + seed * 7 % (GH - GY);
            let visible = true;

            if (a.mode === 'leaf') {
              x = (x + Math.floor(t * 4 + i * 3)) % GW;
              y = GY + (y - GY + Math.floor(t * 3)) % (GH - GY);
            } else if (a.mode === 'snow') {
              x = (x + Math.round(Math.sin(t + i) * 2) + GW) % GW;
              y = GY + (y - GY + Math.floor(t * 4)) % (GH - GY);
            } else if (a.mode === 'ember' || a.mode === 'pollen') {
              y = GY + (y - GY - Math.floor(t * 3) + (GH - GY) * 4) % (GH - GY);
              x = (x + Math.round(Math.sin(t * 1.5 + i) * 2) + GW) % GW;
            } else if (a.mode === 'firefly') {
              x = (x + Math.round(Math.sin(t * 0.8 + i * 2) * 3) + GW) % GW;
              y = GY + (y - GY + Math.round(Math.cos(t * 0.6 + i) * 2) + (GH - GY)) % (GH - GY);
              if (Math.floor(t * 2 + i) % 3 === 0) visible = false;
            } else {
              x = (x + Math.floor(t * 2)) % GW;
            }

            const n = this.particleNodes[i];
            n.active = visible;
            const [nx, ny] = this.gridPos(x, y);
            n.setPosition(nx + P / 2, ny - P / 2, 0);
          }
        }

        update(dt) {
          this.updateAmbient(dt);
        }

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=ead453e58cc37a923fc39efc6c79eacfce17ae0c.js.map