System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, Button, Color, EditBox, HorizontalTextAlignment, Label, Layers, Layout, Mask, Node, Overflow, Rect, ScrollView, Sprite, SpriteFrame, Texture2D, Tween, UIOpacity, UITransform, VerticalTextAlignment, director, tween, UiKit, _crd, clickFrame, T, colorCache, WF;

  function clickedThisFrame() {
    return clickFrame === director.getTotalFrames();
  }

  function hex(s) {
    let c = colorCache.get(s);
    if (c) return c;
    const v = s.replace('#', '');
    c = new Color(parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16), 255);
    colorCache.set(s, c);
    return c;
  }

  function whiteFrame() {
    if (WF) return WF;
    const tex = new Texture2D();
    tex.reset({
      width: 4,
      height: 4,
      format: Texture2D.PixelFormat.RGBA8888
    });
    const data = new Uint8Array(4 * 4 * 4);
    data.fill(255);
    tex.uploadData(data);
    tex.setFilters(Texture2D.Filter.NEAREST, Texture2D.Filter.NEAREST);
    const sf = new SpriteFrame();
    sf.texture = tex;
    sf.rect = new Rect(0, 0, 4, 4);
    WF = sf;
    return WF;
  }

  function rgba(s, a) {
    const c = hex(s);
    return new Color(c.r, c.g, c.b, Math.max(0, Math.min(255, Math.round(a * 255))));
  }

  function mkNode(name, parent, w = 0, h = 0, x = 0, y = 0) {
    var _n$getComponent;

    const n = new Node(name);
    n.layer = Layers.Enum.UI_2D;
    parent.addChild(n);
    const ut = (_n$getComponent = n.getComponent(UITransform)) != null ? _n$getComponent : n.addComponent(UITransform);
    ut.setContentSize(w, h);
    n.setPosition(x, y, 0);
    return n;
  }

  function mkRect(parent, w, h, x, y, color, name = 'rect') {
    const n = mkNode(name, parent, w, h, x, y);
    const sp = n.addComponent(Sprite);
    sp.sizeMode = Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = whiteFrame();
    sp.color = hex(color);
    return n;
  }

  function mkLabel(parent, text, size, color, x = 0, y = 0, opts = {}) {
    var _opts$w, _opts$align, _opts$bold;

    const w = (_opts$w = opts.w) != null ? _opts$w : 0;
    const h = size + 6;
    const n = mkNode('label', parent, w || Math.max(1, text.length * size), h, x, y);
    const lb = n.addComponent(Label);
    lb.string = text;
    lb.fontSize = size;
    lb.lineHeight = size + 4;
    lb.color = hex(color);
    lb.horizontalAlign = (_opts$align = opts.align) != null ? _opts$align : HorizontalTextAlignment.CENTER;
    lb.verticalAlign = VerticalTextAlignment.CENTER;
    lb.isBold = (_opts$bold = opts.bold) != null ? _opts$bold : false;

    if (opts.wrap && w > 0) {
      lb.enableWrapText = true;
      lb.overflow = Overflow.RESIZE_HEIGHT;
    } else {
      lb.enableWrapText = false;
      lb.overflow = Overflow.NONE;
    }

    if (opts.outline) {
      var _opts$outlineColor;

      lb.enableOutline = true;
      lb.outlineWidth = opts.outline;
      lb.outlineColor = hex((_opts$outlineColor = opts.outlineColor) != null ? _opts$outlineColor : '#14100A');
    }

    return lb;
  }

  function mkButton(parent, text, w, h, x, y, opts = {}) {
    var _opts$primary, _opts$size, _opts$disabled;

    const primary = (_opts$primary = opts.primary) != null ? _opts$primary : false;
    const root = mkNode('btn', parent, w, h, x, y);
    mkRect(root, w, h, 0, -3, T.woodDark, 'shadow');
    const face = mkRect(root, w, h, 0, 0, primary ? T.gold : T.woodBtn, 'face');
    const lb = mkLabel(face, text, (_opts$size = opts.size) != null ? _opts$size : 16, primary ? T.ink : T.textHi, 0, 0, {
      w,
      bold: true
    });
    const button = root.addComponent(Button);
    button.transition = Button.Transition.SCALE;
    button.zoomScale = 0.94;
    button.duration = 0.06;
    button.target = face;
    const btn = {
      node: root,
      face,
      label: lb,
      button,
      primary
    };
    setBtnEnabled(btn, !((_opts$disabled = opts.disabled) != null ? _opts$disabled : false));
    return btn;
  }

  function setBtnEnabled(btn, on) {
    btn.button.interactable = on;
    const sp = btn.face.getComponent(Sprite);

    if (on) {
      sp.color = hex(btn.primary ? T.gold : T.woodBtn);
      btn.label.color = hex(btn.primary ? T.ink : T.textHi);
    } else {
      sp.color = hex(T.bgCard);
      btn.label.color = hex(T.textDim);
    }
  }

  function onBtn(btn, cb) {
    btn.node.on(Button.EventType.CLICK, () => {
      clickFrame = director.getTotalFrames();
      cb();
    }, btn.node);
  }

  function clearNode(n) {
    n.destroyAllChildren();
  }

  function mkScroll(parent, w, h, x, y) {
    var _content$getComponent;

    const root = mkNode('scroll', parent, w, h, x, y);
    const view = mkNode('view', root, w, h, 0, 0);
    view.addComponent(Mask);
    const content = mkNode('content', view, w, h, 0, h / 2);
    ((_content$getComponent = content.getComponent(UITransform)) != null ? _content$getComponent : content.addComponent(UITransform)).anchorY = 1;
    const layout = content.addComponent(Layout);
    layout.type = Layout.Type.VERTICAL;
    layout.resizeMode = Layout.ResizeMode.CONTAINER;
    layout.spacingY = 8;
    layout.paddingTop = 8;
    layout.paddingBottom = 8;
    layout.paddingLeft = 8;
    layout.paddingRight = 8;
    const sv = root.addComponent(ScrollView);
    sv.content = content;
    sv.vertical = true;
    sv.horizontal = false;
    sv.inertia = true;
    sv.brake = 0.6;
    sv.elastic = true;
    return {
      root,
      view,
      content,
      sv
    };
  }

  function opacity(n, v) {
    let o = n.getComponent(UIOpacity);
    if (!o) o = n.addComponent(UIOpacity);
    o.opacity = v;
    return o;
  }

  _export({
    clickedThisFrame: clickedThisFrame,
    hex: hex,
    whiteFrame: whiteFrame,
    rgba: rgba,
    mkNode: mkNode,
    mkRect: mkRect,
    mkLabel: mkLabel,
    mkButton: mkButton,
    setBtnEnabled: setBtnEnabled,
    onBtn: onBtn,
    clearNode: clearNode,
    mkScroll: mkScroll,
    opacity: opacity,
    UiKit: void 0
  });

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      Button = _cc.Button;
      Color = _cc.Color;
      EditBox = _cc.EditBox;
      HorizontalTextAlignment = _cc.HorizontalTextAlignment;
      Label = _cc.Label;
      Layers = _cc.Layers;
      Layout = _cc.Layout;
      Mask = _cc.Mask;
      Node = _cc.Node;
      Overflow = _cc.Overflow;
      Rect = _cc.Rect;
      ScrollView = _cc.ScrollView;
      Sprite = _cc.Sprite;
      SpriteFrame = _cc.SpriteFrame;
      Texture2D = _cc.Texture2D;
      Tween = _cc.Tween;
      UIOpacity = _cc.UIOpacity;
      UITransform = _cc.UITransform;
      VerticalTextAlignment = _cc.VerticalTextAlignment;
      director = _cc.director;
      tween = _cc.tween;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "20923di+TlPtKALjbTXlqli", "Ui", undefined);

      __checkObsolete__(['Button', 'Color', 'EditBox', 'HorizontalTextAlignment', 'Label', 'Layers', 'Layout', 'Mask', 'Node', 'Overflow', 'Rect', 'ScrollView', 'Sprite', 'SpriteFrame', 'Texture2D', 'Tween', 'UIOpacity', 'UITransform', 'VerticalTextAlignment', 'director', 'tween']);

      clickFrame = -1;

      _export("T", T = {
        bgDeep: '#1B2A20',
        bgPanel: '#233629',
        bgCard: '#2E4034',
        bgCardHi: '#35493C',
        wood: '#3A2B1E',
        woodBtn: '#4A3B28',
        woodDark: '#2A1F12',
        ink: '#1F150C',
        lineCard: '#16241C',
        gold: '#C9A227',
        goldHi: '#F5C542',
        text: '#E8D5A3',
        textHi: '#F2EFE6',
        textDim: '#A8B8A0',
        green: '#7DCE82',
        blue: '#7FB3D5',
        orange: '#FF8C00',
        red: '#EF5350'
      });

      colorCache = new Map();
      WF = null;

      _export("UiKit", UiKit = class UiKit {
        constructor(root, w, h) {
          this.toastRoot = void 0;
          this.modalRoot = void 0;
          this.dialogueRoot = void 0;
          this.dialogueMask = null;
          this.dialogueState = null;
          this.dialogueLines = [];
          this.dialogueIdx = 0;
          this.dialogueChars = 0;
          this.dialogueText = null;
          this.dialogueSpeaker = null;
          this.dialogueDone = null;
          this.toastRoot = mkNode('toastRoot', root, w, h, 0, 0);
          this.modalRoot = mkNode('modalRoot', root, w, h, 0, 0);
          this.dialogueRoot = mkNode('dialogueRoot', root, w, h, 0, 0);
        }

        toast(msg) {
          const size = 18;
          const w = Math.min(760, msg.length * size + 48);
          const n = mkNode('toast', this.toastRoot, w, 44, 0, 250);
          mkRect(n, w, 44, 0, 0, T.wood, 'bg');
          mkRect(n, w, 2, 0, -22, T.gold, 'line');
          mkLabel(n, msg, size, T.textHi, 0, 0, {
            w,
            bold: true
          });
          const o = opacity(n, 0);
          tween(o).to(0.12, {
            opacity: 255
          }).delay(1.7).to(0.3, {
            opacity: 0
          }).call(() => n.destroy()).start();
        }

        closeModal() {
          clearNode(this.modalRoot);
        }

        mask() {
          clearNode(this.modalRoot);
          const m = mkRect(this.modalRoot, 1280, 720, 0, 0, '#000000', 'mask');
          m.getComponent(Sprite).color = new Color(0, 0, 0, 170);
          return m;
        }

        modal(title, body, btnText, onClose) {
          const m = this.mask();
          const box = mkRect(m, 560, 260, 0, 0, T.bgCard, 'box');
          mkRect(box, 560, 3, 0, 128, T.gold, 'line');
          mkLabel(box, title, 24, T.goldHi, 0, 92, {
            w: 520,
            bold: true
          });
          mkLabel(box, body, 18, T.text, 0, 16, {
            w: 500,
            wrap: true
          });
          const btn = mkButton(box, btnText, 200, 48, 0, -84, {
            primary: true
          });
          onBtn(btn, () => {
            this.closeModal();
            onClose();
          });
        }

        nameInput(title, current, onSave) {
          const m = this.mask();
          const box = mkRect(m, 520, 280, 0, 0, T.bgCard, 'box');
          mkRect(box, 520, 3, 0, 138, T.gold, 'line');
          mkLabel(box, title, 22, T.goldHi, 0, 104, {
            w: 480,
            bold: true
          });
          const field = mkNode('field', box, 440, 52, 0, 30);
          const eb = field.addComponent(EditBox);
          const textLb = mkLabel(field, '', 20, T.textHi, 0, 0, {
            w: 424,
            align: HorizontalTextAlignment.LEFT
          });
          const phLb = mkLabel(field, '留空恢复默认名', 18, T.textDim, 0, 0, {
            w: 424,
            align: HorizontalTextAlignment.LEFT
          });
          eb.textLabel = textLb;
          eb.placeholderLabel = phLb;
          eb.backgroundImage = whiteFrame();
          const bg = field.getComponent(Sprite);

          if (bg) {
            bg.type = Sprite.Type.SIMPLE;
            bg.sizeMode = Sprite.SizeMode.CUSTOM;
            bg.color = hex(T.bgDeep);
          }

          field.getComponent(UITransform).setContentSize(440, 52);
          eb.maxLength = 8;
          eb.inputMode = EditBox.InputMode.SINGLE_LINE;
          eb.placeholder = '留空恢复默认名';
          eb.string = current;
          mkLabel(box, '最多 8 个字，留空恢复默认名', 14, T.textDim, 0, -18, {
            w: 460
          });
          const cancel = mkButton(box, '取消', 150, 46, -90, -88);
          const ok = mkButton(box, '保存', 150, 46, 90, -88, {
            primary: true
          });
          onBtn(cancel, () => this.closeModal());
          onBtn(ok, () => {
            const v = eb.string;
            this.closeModal();
            onSave(v);
          });
        }

        detail(build, h = 460) {
          const m = this.mask();
          const box = mkRect(m, 600, h, 0, 0, T.bgCard, 'box');
          mkRect(box, 600, 3, 0, h / 2 - 2, T.gold, 'line');

          const close = () => this.closeModal();

          const x = mkButton(box, '×', 40, 40, 272, h / 2 - 30, {
            size: 22
          });
          onBtn(x, close);
          m.on(Node.EventType.TOUCH_END, e => {
            if (e.target === m) close();
          });
          build(box, close);
        }

        dialoguePlay(lines, onDone) {
          if (!lines || !lines.length) {
            onDone();
            return;
          }

          clearNode(this.dialogueRoot);
          this.dialogueLines = lines;
          this.dialogueIdx = 0;
          this.dialogueDone = onDone;
          const m = mkRect(this.dialogueRoot, 1280, 720, 0, 0, '#000000', 'mask');
          m.getComponent(Sprite).color = new Color(0, 0, 0, 120);
          this.dialogueMask = m;
          const box = mkRect(m, 1120, 190, 0, -230, T.wood, 'box');
          mkRect(box, 1120, 3, 0, 93, T.gold, 'line');
          this.dialogueSpeaker = mkLabel(box, '', 22, T.goldHi, -520, 62, {
            w: 1040,
            align: HorizontalTextAlignment.LEFT,
            bold: true
          });
          this.dialogueText = mkLabel(box, '', 20, T.textHi, 0, -6, {
            w: 1040,
            wrap: true,
            align: HorizontalTextAlignment.LEFT
          });
          mkLabel(box, '点击继续', 14, T.textDim, 480, -72, {
            w: 120
          });
          m.on(Node.EventType.TOUCH_END, () => this.dialogueAdvance());
          this.dialogueShowLine();
        }

        dialogueShowLine() {
          const l = this.dialogueLines[this.dialogueIdx];
          if (!l || !this.dialogueText || !this.dialogueSpeaker) return;
          this.dialogueSpeaker.string = l.speaker;
          this.dialogueText.string = '';
          this.dialogueChars = 0;
          if (this.dialogueState) Tween.stopAllByTarget(this.dialogueState);
          const st = {
            n: 0
          };
          this.dialogueState = st;
          const full = l.text;
          tween(st).to(full.length * 0.024, {
            n: full.length
          }, {
            onUpdate: () => {
              this.dialogueChars = Math.floor(st.n);
              if (this.dialogueText) this.dialogueText.string = full.slice(0, this.dialogueChars);
            }
          }).call(() => {
            this.dialogueChars = full.length;
            if (this.dialogueText) this.dialogueText.string = full;
          }).start();
        }

        dialogueAdvance() {
          const l = this.dialogueLines[this.dialogueIdx];
          if (!l) return;

          if (this.dialogueChars < l.text.length) {
            if (this.dialogueState) Tween.stopAllByTarget(this.dialogueState);
            this.dialogueChars = l.text.length;
            if (this.dialogueText) this.dialogueText.string = l.text;
            return;
          }

          this.dialogueIdx++;

          if (this.dialogueIdx >= this.dialogueLines.length) {
            clearNode(this.dialogueRoot);
            this.dialogueMask = null;
            const cb = this.dialogueDone;
            this.dialogueDone = null;
            cb == null || cb();
          } else {
            this.dialogueShowLine();
          }
        }

        get dialogueActive() {
          return this.dialogueMask !== null;
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=fbbb6d1bf83eb325a3568207eb84be976d7f804b.js.map