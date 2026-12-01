import type { BattleEvent, BattleResult, BattleUnit } from '../core/types';
import { audio } from './audio';
import { drawCreature } from './bearDraw';
import { drawScene } from './scenes';

const TICK_MS = 420;
const ATTACK_MS = 520;
const ALLY_F = { x: 0.26, y: 0.66 };
const ENEMY_F = [
  { x: 0.66, y: 0.52 },
  { x: 0.84, y: 0.52 },
  { x: 0.66, y: 0.8 },
  { x: 0.84, y: 0.8 },
];

interface Sprite {
  u: BattleUnit;
  fx: number;
  fy: number;
  x: number;
  y: number;
  r: number;
  half: number;
  hp: number;
  shield: number;
  alive: boolean;
  atk: number;
  atkKind: 'melee' | 'ranged' | null;
  kb: number;
  kbDir: number;
  flash: number;
  alpha: number;
  dissolve: number;
}

interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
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
  u: number;
  onDone?: () => void;
}

function radiusFor(u: BattleUnit, h: number): number {
  if (u.side === 'ally') return Math.round(h * 0.13);
  if (u.kind === 'wolfking') return Math.round(h * 0.105);
  if (u.kind === 'blackbear') return Math.round(h * 0.095);
  return Math.round(h * 0.085);
}

function lungeOffset(p: number, u: number): number {
  if (p < 0.25) return -6 * u * (p / 0.25);
  if (p < 0.5) return (-6 + 30 * ((p - 0.25) / 0.25)) * u;
  return 24 * u * (1 - (p - 0.5) / 0.5);
}

export class BattleView {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private fitObserver: ResizeObserver | null = null;
  private dpr = 1;
  private W = 640;
  private H = 360;
  private sprites = new Map<string, Sprite>();
  private floaters: Floater[] = [];
  private fx: Fx[] = [];
  private result: BattleResult | null = null;
  private totalWaves = 1;
  private idx = 0;
  private clock = 0;
  private time = 0;
  private shake = 0;
  private running = false;
  private speed = 1;
  private raf = 0;
  private last = 0;
  private doneTimer = -1;
  private bannerTimer = 0;
  private hitstop = 0;
  private biome = 'forest';
  private onDone: (() => void) | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    private bannerEl: HTMLElement,
    private statusEl: HTMLElement,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.fit();
    const col = canvas.parentElement?.parentElement;
    if (col && typeof ResizeObserver !== 'undefined') {
      this.fitObserver = new ResizeObserver(() => this.fit());
      this.fitObserver.observe(col);
    }
    window.addEventListener('resize', () => this.fit());
  }

  private fit(): void {
    const wrap = this.canvas.parentElement;
    const col = wrap?.parentElement;
    if (!wrap || !col) return;
    const bar = col.querySelector('.battle-bar') as HTMLElement | null;
    const w = Math.max(320, col.clientWidth);
    const h = Math.max(240, col.clientHeight - (bar ? bar.offsetHeight : 0) - 10);
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    for (const s of this.sprites.values()) {
      s.x = s.fx * this.W;
      s.y = s.fy * this.H;
      s.r = radiusFor(s.u, this.H);
      s.half = (16 * Math.max(1, Math.round((s.r * 2) / 16))) / 2;
    }
    if (!this.running) this.draw();
  }

  setSpeed(s: number): void {
    this.speed = s;
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.doneTimer);
    this.doneTimer = -1;
  }

  private makeSprite(u: BattleUnit, fx: number, fy: number): Sprite {
    const r = radiusFor(u, this.H);
    const half = (16 * Math.max(1, Math.round((r * 2) / 16))) / 2;
    return {
      u, fx, fy, x: fx * this.W, y: fy * this.H, r, half,
      hp: u.maxHp, shield: 0, alive: true, atk: -1, atkKind: null, kb: 0, kbDir: 1, flash: 0, alpha: 1, dissolve: 0,
    };
  }

  play(result: BattleResult, speed: number, onDone: () => void, biome = 'forest'): void {
    this.stop();
    this.result = result;
    this.biome = biome;
    this.totalWaves = Math.max(1, ...result.units.filter((u) => u.side === 'enemy').map((u) => u.wave));
    this.idx = 0;
    this.clock = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.speed = speed;
    this.onDone = onDone;
    this.sprites.clear();
    this.floaters = [];
    this.fx = [];
    const allies = result.units.filter((u) => u.side === 'ally');
    allies.forEach((u) => {
      this.sprites.set(u.id, this.makeSprite(u, ALLY_F.x, ALLY_F.y));
    });
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(100, now - this.last);
      this.last = now;
      this.update(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private spawnWave(n: number): void {
    for (const [id, s] of this.sprites) {
      if (s.u.side === 'enemy') this.sprites.delete(id);
    }
    const list = this.result!.units.filter((u) => u.side === 'enemy' && u.wave === n);
    list.forEach((u, i) => {
      const f = ENEMY_F[i % ENEMY_F.length];
      this.sprites.set(u.id, this.makeSprite(u, f.x, f.y));
    });
    const boss = list.find((u) => u.kind === 'wolfking');
    if (boss) {
      this.banner(`BOSS · ${boss.name}`, 'boss');
      audio.sfx('crit');
    } else {
      this.banner(`第 ${n} 波`, 'wave');
    }
    this.statusEl.textContent = `第 ${n} / ${this.totalWaves} 波`;
  }

  private floater(x: number, y: number, text: string, color: string, size: number): void {
    const u = this.H / 360;
    this.floaters.push({ x: x + (Math.random() * 16 - 8) * u, y, text, color, size: Math.round(size * u), life: 800 });
  }

  private burst(x: number, y: number, color: string, n: number): void {
    this.fx.push({ type: 'burst', x, y, x1: x, y1: y, t: 0, life: 300, color, n, u: this.H / 360 });
  }

  private banner(text: string, cls: string): void {
    this.bannerEl.textContent = text;
    this.bannerEl.className = `battle-banner show ${cls}`;
    clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => {
      this.bannerEl.className = 'battle-banner';
    }, cls === 'skill' ? 800 : cls === 'boss' ? 1400 : 1100);
  }

  private apply(e: BattleEvent): void {
    const u = this.H / 360;
    switch (e.type) {
      case 'wave':
        this.spawnWave(e.wave);
        break;
      case 'attack': {
        const s = this.sprites.get(e.src);
        const t = this.sprites.get(e.dst);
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
          this.floater(t.x, t.y - t.half - 14 * u, `-${e.dmg}`, e.crit ? '#FF8C00' : '#FFFFFF', e.crit ? 18 : 14);
          this.burst(t.x, t.y, e.crit ? '#FF8C00' : '#FFE9A8', e.crit ? 12 : 6);
          if (e.crit) {
            this.hitstop = 90;
            this.shake = 5 * u;
          } else {
            this.shake = Math.max(this.shake, 2 * u);
          }
          audio.sfx(e.crit ? 'crit' : 'hit');
        };
        if (ranged && s && t) {
          this.fx.push({ type: 'proj', x: s.x, y: s.y, x1: t.x, y1: t.y, t: 0, life: 240, color: '#C9A227', n: 0, u, onDone: impact });
        } else {
          impact();
        }
        break;
      }
      case 'skill': {
        const s = this.sprites.get(e.src);
        if (s) this.banner(`${s.u.name} · ${e.skill}`, 'skill');
        e.targets.forEach((id, i) => {
          const t = this.sprites.get(id);
          if (!t) return;
          const amt = e.amounts[i];
          if (e.kind === 'damage') {
            t.flash = 1;
            t.hp = Math.max(0, t.hp - amt);
            t.kb = 1;
            t.kbDir = s ? Math.sign(t.x - s.x) || 1 : 1;
            this.floater(t.x, t.y - t.half - 14 * u, `-${amt}`, '#FFD24A', 16);
            this.fx.push({ type: 'ring', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 420, color: '#FFD24A', n: 0, u });
            this.burst(t.x, t.y, '#FFD24A', 10);
            this.hitstop = 60;
            this.shake = 4 * u;
          } else if (e.kind === 'heal') {
            t.hp = Math.min(t.u.maxHp, t.hp + amt);
            this.floater(t.x, t.y - t.half - 14 * u, `+${amt}`, '#7DCE82', 16);
            this.fx.push({ type: 'heal', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 600, color: '#7DCE82', n: 0, u });
          } else if (e.kind === 'shield') {
            t.shield += amt;
            this.floater(t.x, t.y - t.half - 14 * u, `盾+${amt}`, '#7FB3D5', 13);
            this.fx.push({ type: 'bubble', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 700, color: '#7FB3D5', n: 0, u });
          } else {
            t.hp = Math.min(t.u.maxHp, t.hp + amt);
            this.floater(t.x, t.y - t.half - 14 * u, `+${amt}`, '#A9DFBF', 13);
            this.fx.push({ type: 'heal', x: t.x, y: t.y, x1: t.x, y1: t.y, t: 0, life: 600, color: '#A9DFBF', n: 0, u });
          }
        });
        audio.sfx(e.kind === 'heal' ? 'heal' : e.kind === 'shield' ? 'shield' : 'skill');
        break;
      }
      case 'death': {
        const s = this.sprites.get(e.unit);
        if (s) {
          s.alive = false;
          s.hp = 0;
        }
        audio.sfx('death');
        break;
      }
      case 'end':
        this.banner(e.win ? '胜利！' : '战败…', e.win ? 'win' : 'lose');
        this.statusEl.textContent = e.win ? '战斗胜利' : '战斗失败';
        audio.sfx(e.win ? 'win' : 'lose');
        break;
    }
  }

  private update(dt: number): void {
    const sdt = dt * this.speed;
    this.time += sdt / 1000;
    this.shake = Math.max(0, this.shake - sdt * 0.02);
    if (this.hitstop > 0) {
      this.hitstop -= dt;
    } else {
      this.clock += sdt;
      const targetTick = this.clock / TICK_MS;
      const events = this.result!.events;
      while (this.idx < events.length && events[this.idx].tick <= targetTick) {
        this.apply(events[this.idx++]);
      }
    }
    for (const s of this.sprites.values()) {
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
    }
    for (const f of this.floaters) {
      f.life -= sdt;
      f.y -= sdt * 0.035;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    const done: Fx[] = [];
    for (const f of this.fx) {
      f.t += sdt;
      if (f.t >= f.life) done.push(f);
    }
    this.fx = this.fx.filter((f) => f.t < f.life);
    for (const f of done) f.onDone?.();
    if (this.idx >= this.result!.events.length && this.doneTimer === -1) {
      this.doneTimer = window.setTimeout(() => {
        this.running = false;
        this.onDone?.();
      }, 900 / this.speed);
    }
  }

  private drawUnit(s: Sprite): void {
    const ctx = this.ctx;
    const u = this.H / 360;
    let off = 0;
    if (s.atk >= 0 && s.atkKind === 'melee') {
      off = lungeOffset(s.atk, u) * (s.u.side === 'ally' ? 1 : -1);
    } else if (s.atk >= 0 && s.atkKind === 'ranged') {
      off = -4 * u * Math.sin(s.atk * Math.PI) * (s.u.side === 'ally' ? 1 : -1);
    }
    off += s.kbDir * s.kb * 10 * u;
    drawCreature(ctx, s.u.kind, s.u.color, s.x + off, s.y, s.r, s.alpha, s.flash, s.dissolve);
    if (!s.alive) return;
    ctx.globalAlpha = 1;
    ctx.font = `bold ${Math.max(11, Math.round(11 * u))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3 * u;
    ctx.strokeStyle = 'rgba(20,16,10,0.7)';
    ctx.strokeText(s.u.name, s.x, s.y + s.half + 13 * u);
    ctx.fillStyle = '#F2EFE6';
    ctx.fillText(s.u.name, s.x, s.y + s.half + 13 * u);
    const bw = 48 * u;
    const bh = Math.max(4, 5 * u);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(s.x - bw / 2, s.y - s.half - 8 * u, bw, bh);
    const ratio = Math.max(0, s.hp / s.u.maxHp);
    ctx.fillStyle = ratio > 0.5 ? '#66BB6A' : ratio > 0.25 ? '#FFA726' : '#EF5350';
    ctx.fillRect(s.x - bw / 2, s.y - s.half - 8 * u, bw * ratio, bh);
    if (s.shield > 0) {
      ctx.fillStyle = '#7FB3D5';
      ctx.fillRect(s.x - bw / 2, s.y - s.half - 11 * u, bw * Math.min(1, s.shield / s.u.maxHp), 2 * u);
    }
  }

  private drawFx(f: Fx): void {
    const ctx = this.ctx;
    const p = Math.min(1, f.t / f.life);
    const u = f.u;
    ctx.save();
    if (f.type === 'burst') {
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = f.color;
      for (let i = 0; i < f.n; i++) {
        const a = (i / f.n) * Math.PI * 2;
        const d = p * 20 * u;
        const sz = Math.max(1, (1 - p) * 3 * u);
        ctx.fillRect(f.x + Math.cos(a) * d - sz / 2, f.y + Math.sin(a) * d - sz / 2, sz, sz);
      }
    } else if (f.type === 'proj') {
      const x = f.x + (f.x1 - f.x) * p;
      const y = f.y + (f.y1 - f.y) * p;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = f.color;
      const sz = 3 * u;
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      ctx.globalAlpha = 0.4;
      const tx = f.x + (f.x1 - f.x) * Math.max(0, p - 0.12);
      const ty = f.y + (f.y1 - f.y) * Math.max(0, p - 0.12);
      ctx.fillRect(tx - sz / 4, ty - sz / 4, sz / 2, sz / 2);
    } else if (f.type === 'ring') {
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(f.x, f.y, p * 28 * u, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.type === 'heal') {
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = f.color;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + p;
        const d = 14 * u;
        const x = f.x + Math.cos(a) * d;
        const y = f.y + Math.sin(a) * d - p * 22 * u;
        const sz = 2 * u;
        ctx.fillRect(x - sz / 2, y - sz * 1.5, sz, sz * 3);
        ctx.fillRect(x - sz * 1.5, y - sz / 2, sz * 3, sz);
      }
    } else if (f.type === 'bubble') {
      ctx.globalAlpha = (1 - p) * 0.8;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 26 * u * (1 + p * 0.15), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private draw(): void {
    const ctx = this.ctx;
    const u = this.H / 360;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#1B2A20';
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() * 2 - 1) * this.shake, (Math.random() * 2 - 1) * this.shake);
    }
    drawScene(ctx, this.biome, this.W, this.H, this.time);
    const sorted = [...this.sprites.values()].sort((a, b) => a.y - b.y);
    for (const s of sorted) this.drawUnit(s);
    for (const f of this.fx) this.drawFx(f);
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 500));
      ctx.font = `bold ${f.size}px sans-serif`;
      ctx.lineWidth = 3 * u;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
