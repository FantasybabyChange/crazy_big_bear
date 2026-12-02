import { _decorator, Color, Component, Graphics, Label, Node, Sprite, SpriteFrame, UIOpacity, UITransform } from 'cc';
import type { BattleEvent, BattleResult, BattleUnit } from '../../core/types';
import { Background } from './Background';
import { hex, mkLabel, mkNode, mkRect, opacity, rgba } from './Ui';

const { ccclass } = _decorator;

const TICK_MS = 420;
const ATTACK_MS = 520;
const ALLY_F = { x: 0.26, y: 0.66 };
const ENEMY_F = [
  { x: 0.66, y: 0.52 },
  { x: 0.84, y: 0.52 },
  { x: 0.66, y: 0.8 },
  { x: 0.84, y: 0.8 },
];

interface UnitView {
  u: BattleUnit;
  x: number;
  y: number;
  half: number;
  hp: number;
  shield: number;
  alive: boolean;
  atk: number;
  atkKind: 'melee' | 'ranged' | null;
  kb: number;
  kbDir: number;
  flash: number;
  dissolve: number;
  root: Node;
  sprite: Sprite;
  op: UIOpacity;
  hpFill: Node;
  shieldBar: Node;
  nameLb: Label;
  bw: number;
}

interface Floater {
  node: Node;
  op: UIOpacity;
  y: number;
  life: number;
}

interface Fx {
  type: 'burst' | 'proj' | 'ring' | 'heal' | 'bubble';
  x: number;
  y: number;
  x1: number;
  y1: number;
  t: number;
  life: number;
  color: string;
  n: number;
  onDone?: () => void;
}

function lungeOffset(p: number, u: number): number {
  if (p < 0.25) return -6 * u * (p / 0.25);
  if (p < 0.5) return (-6 + 30 * ((p - 0.25) / 0.25)) * u;
  return 24 * u * (1 - (p - 0.5) / 0.5);
}

@ccclass('BattleView')
export class BattleView extends Component {
  private W = 940;
  private H = 616;
  private u = 1.7;
  private shakeNode: Node = null!;
  private unitLayer: Node = null!;
  private floaterLayer: Node = null!;
  private fxG: Graphics = null!;
  private bg: Background = null!;
  private bannerLb: Label = null!;
  private statusLb: Label | null = null;
  private units = new Map<string, UnitView>();
  private floaters: Floater[] = [];
  private fx: Fx[] = [];
  private frames: Record<string, SpriteFrame> = {};
  private result: BattleResult | null = null;
  private totalWaves = 1;
  private idx = 0;
  private clock = 0;
  private shake = 0;
  private hitstop = 0;
  private running = false;
  private speed = 1;
  private doneDelay = -1;
  private bannerDelay = 0;
  private onDone: (() => void) | null = null;
  private sfxFn: (name: string) => void = () => undefined;

  onLoad(): void {
    const ut = this.node.getComponent(UITransform)!;
    this.W = ut.width;
    this.H = ut.height;
    this.u = this.H / 360;
    this.shakeNode = mkNode('shake', this.node, this.W, this.H, 0, 0);
    const bgNode = mkNode('bg', this.shakeNode, this.W, this.H, 0, 0);
    this.bg = bgNode.addComponent(Background);
    this.unitLayer = mkNode('units', this.shakeNode, this.W, this.H, 0, 0);
    const fxNode = mkNode('fx', this.shakeNode, this.W, this.H, 0, 0);
    this.fxG = fxNode.addComponent(Graphics);
    this.floaterLayer = mkNode('floaters', this.shakeNode, this.W, this.H, 0, 0);
    this.bannerLb = mkLabel(this.node, '', 34, '#F5C542', 0, this.H / 2 - 56, {
      w: this.W,
      bold: true,
      outline: 3,
    });
    this.bannerLb.node.active = false;
  }

  setFrames(frames: Record<string, SpriteFrame>): void {
    this.frames = frames;
  }

  setStatus(lb: Label | null): void {
    this.statusLb = lb;
  }

  setSfx(fn: (name: string) => void): void {
    this.sfxFn = fn;
  }

  setSpeed(s: number): void {
    this.speed = s;
  }

  stop(): void {
    this.running = false;
    this.doneDelay = -1;
    this.onDone = null;
  }

  private fx2x(fx: number): number {
    return (fx - 0.5) * this.W;
  }

  private fy2y(fy: number): number {
    return (0.5 - fy) * this.H;
  }

  private radiusFor(u: BattleUnit): number {
    if (u.side === 'ally') return Math.round(this.H * 0.13);
    if (u.kind === 'wolfking') return Math.round(this.H * 0.105);
    if (u.kind === 'blackbear') return Math.round(this.H * 0.095);
    return Math.round(this.H * 0.085);
  }

  private frameFor(kind: string): SpriteFrame | null {
    return this.frames[kind] ?? this.frames.brown ?? null;
  }

  private makeUnit(u: BattleUnit, fx: number, fy: number): UnitView {
    const r = this.radiusFor(u);
    const half = (16 * Math.max(1, Math.round((r * 2) / 16))) / 2;
    const x = this.fx2x(fx);
    const y = this.fy2y(fy);
    const root = mkNode(u.id, this.unitLayer, half * 2, half * 2, x, y);
    const spNode = mkNode('sprite', root, half * 2, half * 2, 0, 0);
    const sprite = spNode.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    sprite.spriteFrame = this.frameFor(u.kind);
    const op = opacity(root, 255);

    const bw = 48 * this.u;
    const bh = Math.max(4, 5 * this.u);
    const hpBg = mkRect(root, bw, bh, 0, half + 8 * this.u, '#000000', 'hpbg');
    hpBg.getComponent(Sprite)!.color = rgba('#000000', 0.45);
    const hpFill = mkRect(hpBg, bw, bh, -bw / 2, 0, '#66BB6A', 'hpfill');
    hpFill.getComponent(UITransform)!.anchorX = 0;
    const shieldBar = mkRect(root, bw, 2 * this.u, -bw / 2, half + 11 * this.u, '#7FB3D5', 'shield');
    shieldBar.getComponent(UITransform)!.anchorX = 0;
    shieldBar.active = false;

    const nameLb = mkLabel(root, u.name, Math.max(11, Math.round(11 * this.u)), '#F2EFE6', 0, -(half + 13 * this.u), {
      w: half * 2 + 60,
      bold: true,
      outline: Math.max(2, Math.round(2 * this.u)),
    });

    return {
      u, x, y, half, hp: u.maxHp, shield: 0, alive: true, atk: -1, atkKind: null,
      kb: 0, kbDir: 1, flash: 0, dissolve: 0,
      root, sprite, op, hpFill, shieldBar, nameLb, bw,
    };
  }

  private restack(): void {
    const list = Array.from(this.units.values()).sort((a, b) => b.y - a.y);
    list.forEach((v, i) => v.root.setSiblingIndex(i));
  }

  play(result: BattleResult, speed: number, onDone: () => void, biome = 'forest'): void {
    this.stop();
    this.result = result;
    this.totalWaves = Math.max(1, ...result.units.filter((x) => x.side === 'enemy').map((x) => x.wave));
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
    result.units.filter((x) => x.side === 'ally').forEach((x) => {
      this.units.set(x.id, this.makeUnit(x, ALLY_F.x, ALLY_F.y));
    });
    this.restack();
    this.running = true;
  }

  private spawnWave(n: number): void {
    for (const [id, v] of Array.from(this.units)) {
      if (v.u.side === 'enemy') {
        v.root.destroy();
        this.units.delete(id);
      }
    }
    const list = this.result!.units.filter((x) => x.side === 'enemy' && x.wave === n);
    list.forEach((x, i) => {
      const f = ENEMY_F[i % ENEMY_F.length];
      this.units.set(x.id, this.makeUnit(x, f.x, f.y));
    });
    this.restack();
    const boss = list.find((x) => x.kind === 'wolfking');
    if (boss) {
      this.banner(`BOSS · ${boss.name}`, 1400);
      this.sfxFn('crit');
    } else {
      this.banner(`第 ${n} 波`, 1100);
    }
    if (this.statusLb) this.statusLb.string = `第 ${n} / ${this.totalWaves} 波`;
  }

  private banner(text: string, ms: number): void {
    this.bannerLb.string = text;
    this.bannerLb.node.active = true;
    this.bannerDelay = ms;
  }

  private floater(x: number, y: number, text: string, color: string, size: number): void {
    const jitter = (Math.random() * 16 - 8) * this.u;
    const lb = mkLabel(this.floaterLayer, text, Math.round(size * this.u), color, x + jitter, y, {
      bold: true,
      outline: Math.max(2, Math.round(2 * this.u)),
      outlineColor: '#000000',
    });
    this.floaters.push({ node: lb.node, op: opacity(lb.node, 255), y, life: 800 });
  }

  private burst(x: number, y: number, color: string, n: number): void {
    this.fx.push({ type: 'burst', x, y, x1: x, y1: y, t: 0, life: 300, color, n });
  }

  private apply(e: BattleEvent): void {
    switch (e.type) {
      case 'wave':
        this.spawnWave(e.wave);
        break;
      case 'attack': {
        const s = this.units.get(e.src);
        const t = this.units.get(e.dst);
        const ranged = !!s && s.u.kind === 'bat';
        if (s) {
          s.atk = 0;
          s.atkKind = ranged ? 'ranged' : 'melee';
        }
        const impact = () => {
          if (!t) return;
          t.flash = 1;
          t.hp = Math.max(0, t.hp - e.dmg);
          t.kb = 1;
          t.kbDir = s ? Math.sign(t.x - s.x) || 1 : 1;
          this.floater(t.x, t.y + t.half + 14 * this.u, `-${e.dmg}`, e.crit ? '#FF8C00' : '#FFFFFF', e.crit ? 18 : 14);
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
          this.fx.push({ type: 'proj', x: s.x, y: s.y, x1: t.x, y1: t.y, t: 0, life: 240, color: '#C9A227', n: 0, onDone: impact });
        } else {
          impact();
        }
        break;
      }
      case 'skill': {
        const s = this.units.get(e.src);
        if (s) this.banner(`${s.u.name} · ${e.skill}`, 800);
        e.targets.forEach((id, i) => {
          const t = this.units.get(id);
          if (!t) return;
          const amt = e.amounts[i];
          if (e.kind === 'damage') {
            t.flash = 1;
            t.hp = Math.max(0, t.hp - amt);
            t.kb = 1;
            t.kbDir = s ? Math.sign(t.x - s.x) || 1 : 1;
            this.floater(t.x, t.y + t.half + 14 * this.u, `-${amt}`, '#FFD24A', 16);
            this.fx.push({ type: 'ring', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 420, color: '#FFD24A', n: 0 });
            this.burst(t.x, t.y, '#FFD24A', 10);
            this.hitstop = 60;
            this.shake = 4 * this.u;
          } else if (e.kind === 'heal') {
            t.hp = Math.min(t.u.maxHp, t.hp + amt);
            this.floater(t.x, t.y + t.half + 14 * this.u, `+${amt}`, '#7DCE82', 16);
            this.fx.push({ type: 'heal', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 600, color: '#7DCE82', n: 0 });
          } else if (e.kind === 'shield') {
            t.shield += amt;
            this.floater(t.x, t.y + t.half + 14 * this.u, `盾+${amt}`, '#7FB3D5', 13);
            this.fx.push({ type: 'bubble', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 700, color: '#7FB3D5', n: 0 });
          } else {
            t.hp = Math.min(t.u.maxHp, t.hp + amt);
            this.floater(t.x, t.y + t.half + 14 * this.u, `+${amt}`, '#A9DFBF', 13);
            this.fx.push({ type: 'heal', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 600, color: '#A9DFBF', n: 0 });
          }
        });
        this.sfxFn(e.kind === 'heal' ? 'heal' : e.kind === 'shield' ? 'shield' : 'skill');
        break;
      }
      case 'death': {
        const s = this.units.get(e.unit);
        if (s) {
          s.alive = false;
          s.hp = 0;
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

  update(dt: number): void {
    if (!this.running || !this.result) return;
    const ms = Math.min(100, dt * 1000);
    const sdt = ms * this.speed;
    this.shake = Math.max(0, this.shake - sdt * 0.02);
    if (this.hitstop > 0) {
      this.hitstop -= ms;
    } else {
      this.clock += sdt;
      const targetTick = this.clock / TICK_MS;
      const events = this.result.events;
      while (this.idx < events.length && events[this.idx].tick <= targetTick) {
        this.apply(events[this.idx++]);
      }
    }

    if (this.bannerDelay > 0) {
      this.bannerDelay -= sdt;
      if (this.bannerDelay <= 0) this.bannerLb.node.active = false;
    }

    for (const s of this.units.values()) {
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

    for (const f of this.floaters) {
      f.life -= sdt;
      f.y += sdt * 0.035;
      f.node.setPosition(f.node.position.x, f.y, 0);
      f.op.opacity = Math.max(0, Math.min(255, Math.round((f.life / 500) * 255)));
    }
    this.floaters = this.floaters.filter((f) => {
      if (f.life > 0) return true;
      f.node.destroy();
      return false;
    });

    const done: Fx[] = [];
    for (const f of this.fx) {
      f.t += sdt;
      if (f.t >= f.life) done.push(f);
    }
    this.fx = this.fx.filter((f) => f.t < f.life);
    for (const f of done) f.onDone?.();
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
        const cb = this.onDone;
        this.onDone = null;
        cb?.();
      }
    }
  }

  private renderUnit(s: UnitView): void {
    let off = 0;
    const dir = s.u.side === 'ally' ? 1 : -1;
    if (s.atk >= 0 && s.atkKind === 'melee') {
      off = lungeOffset(s.atk, this.u) * dir;
    } else if (s.atk >= 0 && s.atkKind === 'ranged') {
      off = -4 * this.u * Math.sin(s.atk * Math.PI) * dir;
    }
    off += s.kbDir * s.kb * 10 * this.u;
    s.root.setPosition(s.x + off, s.y, 0);

    const f = s.flash;
    s.sprite.color = new Color(255, Math.round(255 - 110 * f), Math.round(255 - 110 * f), 255);
    s.op.opacity = Math.round((1 - s.dissolve) * 255);
    const sc = 1 - 0.25 * s.dissolve;
    s.root.setScale(sc, sc, 1);

    const ratio = Math.max(0, s.hp / s.u.maxHp);
    s.hpFill.getComponent(UITransform)!.setContentSize(s.bw * ratio, s.hpFill.getComponent(UITransform)!.height);
    s.hpFill.getComponent(Sprite)!.color = hex(ratio > 0.5 ? '#66BB6A' : ratio > 0.25 ? '#FFA726' : '#EF5350');
    s.hpFill.active = s.alive;
    s.nameLb.node.active = s.alive;
    if (s.shield > 0 && s.alive) {
      s.shieldBar.active = true;
      const ut = s.shieldBar.getComponent(UITransform)!;
      ut.setContentSize(s.bw * Math.min(1, s.shield / s.u.maxHp), ut.height);
    } else {
      s.shieldBar.active = false;
    }
  }

  private drawFx(): void {
    const g = this.fxG;
    g.clear();
    const u = this.u;
    for (const f of this.fx) {
      const p = Math.min(1, f.t / f.life);
      if (f.type === 'burst') {
        g.fillColor = rgba(f.color, 1 - p);
        for (let i = 0; i < f.n; i++) {
          const a = (i / f.n) * Math.PI * 2;
          const d = p * 20 * u;
          const sz = Math.max(1, (1 - p) * 3 * u);
          g.rect(f.x + Math.cos(a) * d - sz / 2, f.y + Math.sin(a) * d - sz / 2, sz, sz);
        }
        g.fill();
      } else if (f.type === 'proj') {
        const x = f.x + (f.x1 - f.x) * p;
        const y = f.y + (f.y1 - f.y) * p;
        const sz = 3 * u;
        g.fillColor = rgba(f.color, 0.9);
        g.rect(x - sz / 2, y - sz / 2, sz, sz);
        g.fill();
        const tx = f.x + (f.x1 - f.x) * Math.max(0, p - 0.12);
        const ty = f.y + (f.y1 - f.y) * Math.max(0, p - 0.12);
        g.fillColor = rgba(f.color, 0.4);
        g.rect(tx - sz / 4, ty - sz / 4, sz / 2, sz / 2);
        g.fill();
      } else if (f.type === 'ring') {
        g.strokeColor = rgba(f.color, 1 - p);
        g.lineWidth = 3 * u;
        g.circle(f.x, f.y, Math.max(0.1, p * 28 * u));
        g.stroke();
      } else if (f.type === 'heal') {
        g.fillColor = rgba(f.color, 1 - p);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + p;
          const d = 14 * u;
          const x = f.x + Math.cos(a) * d;
          const y = f.y + Math.sin(a) * d + p * 22 * u;
          const sz = 2 * u;
          g.rect(x - sz / 2, y - sz * 1.5, sz, sz * 3);
          g.rect(x - sz * 1.5, y - sz / 2, sz * 3, sz);
        }
        g.fill();
      } else {
        g.strokeColor = rgba(f.color, (1 - p) * 0.8);
        g.lineWidth = 2 * u;
        g.circle(f.x, f.y, 26 * u * (1 + p * 0.15));
        g.stroke();
      }
    }
  }
}
