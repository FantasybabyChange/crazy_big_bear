import {
  _decorator,
  Component,
  EventKeyboard,
  EventTouch,
  Graphics,
  Input,
  KeyCode,
  Node,
  Tween,
  UIOpacity,
  UITransform,
  Vec2,
  Vec3,
  input,
  tween,
} from 'cc';
import type { Dir, Pos } from '../../core/tower-types';
import { MapView } from './MapView';
import { T, clickedThisFrame, hex, mkNode, opacity } from './Ui';

const { ccclass } = _decorator;

const TAP_MAX = 16;
const JOY_R = 56;
const JOY_DEAD = 12;
const JOY_INTERVAL = 0.18;
const JOY_HALF_X = 640;

@ccclass('MoveInput')
export class MoveInput extends Component {
  private map: MapView | null = null;
  private onDir: ((d: Dir) => boolean) | null = null;
  private onTap: ((p: Pos) => void) | null = null;
  private touchStart: Vec2 | null = null;
  private keyDir: Record<number, Dir> = {};
  private active = false;

  private joyBase: Node | null = null;
  private joyKnob: Node | null = null;
  private joyOpacity = 0.6;
  private joyActive = false;
  private held = false;
  private curDir: Dir | null = null;
  private acc = 0;
  private repeatPaused = false;

  init(map: MapView, onDir: (d: Dir) => boolean, onTap: (p: Pos) => void, joyParent: Node): void {
    this.map = map;
    this.onDir = onDir;
    this.onTap = onTap;
    this.keyDir[KeyCode.ARROW_UP] = 'up';
    this.keyDir[KeyCode.ARROW_DOWN] = 'down';
    this.keyDir[KeyCode.ARROW_LEFT] = 'left';
    this.keyDir[KeyCode.ARROW_RIGHT] = 'right';
    this.keyDir[KeyCode.KEY_W] = 'up';
    this.keyDir[KeyCode.KEY_S] = 'down';
    this.keyDir[KeyCode.KEY_A] = 'left';
    this.keyDir[KeyCode.KEY_D] = 'right';
    input.on(Input.EventType.KEY_DOWN, this.onKey, this);
    this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
    input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    this.buildJoystick(joyParent);
  }

  onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.onKey, this);
    this.node.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
    input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
  }

  setActive(v: boolean): void {
    this.active = v;
    this.touchStart = null;
    if (!v && this.joyActive) this.hideJoy(true);
  }

  setJoyOpacity(v: number): void {
    this.joyOpacity = Math.max(0.1, Math.min(1, v));
    if (this.joyBase && this.joyActive) {
      const o = this.joyBase.getComponent(UIOpacity);
      if (o) o.opacity = Math.round(this.joyOpacity * 255);
    }
  }

  private buildJoystick(parent: Node): void {
    const base = mkNode('joystick', parent, 160, 160, 0, 0);
    const g = base.addComponent(Graphics);
    g.lineWidth = 3;
    g.fillColor = hex(T.bgCard);
    g.strokeColor = hex(T.gold);
    g.circle(0, 0, 70);
    g.fill();
    g.stroke();
    const knob = mkNode('knob', base, 56, 56, 0, 0);
    const kg = knob.addComponent(Graphics);
    kg.lineWidth = 3;
    kg.fillColor = hex(T.woodBtn);
    kg.strokeColor = hex(T.goldHi);
    kg.circle(0, 0, 26);
    kg.fill();
    kg.stroke();
    base.active = false;
    this.joyBase = base;
    this.joyKnob = knob;
  }

  private onKey(e: EventKeyboard): void {
    if (!this.active) return;
    const d = this.keyDir[e.keyCode];
    if (d && this.onDir) this.onDir(d);
  }

  private localOf(e: EventTouch): Vec3 | null {
    const ut = this.node.getComponent(UITransform);
    if (!ut) return null;
    const p = e.getUILocation();
    return ut.convertToNodeSpaceAR(new Vec3(p.x, p.y, 0));
  }

  private onTouchStart(e: EventTouch): void {
    if (!this.active) return;
    const p = e.getUILocation();
    if (p.x < JOY_HALF_X) {
      const local = this.localOf(e);
      if (!local || !this.joyBase) return;
      this.touchStart = null;
      this.joyActive = true;
      this.held = true;
      this.curDir = null;
      this.acc = 0;
      this.repeatPaused = false;
      this.joyBase.setPosition(local.x, local.y, 0);
      this.joyBase.active = true;
      if (this.joyKnob) this.joyKnob.setPosition(0, 0, 0);
      const o = opacity(this.joyBase, 0);
      Tween.stopAllByTarget(o);
      o.opacity = Math.round(this.joyOpacity * 255);
    } else {
      this.touchStart = new Vec2(p.x, p.y);
    }
  }

  private onTouchMove(e: EventTouch): void {
    if (!this.joyActive || !this.held || !this.joyBase) return;
    const local = this.localOf(e);
    if (!local) return;
    const bp = this.joyBase.position;
    this.applyJoy(new Vec2(local.x - bp.x, local.y - bp.y));
  }

  private onTouchEnd(e: EventTouch): void {
    if (this.joyActive) {
      this.hideJoy(false);
      return;
    }
    const s = this.touchStart;
    this.touchStart = null;
    if (!this.active || !s || !this.map || !this.onTap) return;
    if (clickedThisFrame()) return;
    const end = e.getUILocation();
    if (Math.abs(end.x - s.x) > TAP_MAX || Math.abs(end.y - s.y) > TAP_MAX) return;
    const ut = this.node.getComponent(UITransform);
    if (!ut) return;
    const local = ut.convertToNodeSpaceAR(new Vec3(s.x, s.y, 0));
    const cell = this.map.cellAt(local.x, local.y);
    if (cell) this.onTap(cell);
  }

  private onTouchCancel(): void {
    this.touchStart = null;
    if (this.joyActive) this.hideJoy(true);
  }

  private hideJoy(immediate: boolean): void {
    this.joyActive = false;
    this.held = false;
    this.curDir = null;
    this.acc = 0;
    this.repeatPaused = false;
    if (this.joyKnob) this.joyKnob.setPosition(0, 0, 0);
    if (!this.joyBase) return;
    const o = this.joyBase.getComponent(UIOpacity);
    if (immediate || !o) {
      this.joyBase.active = false;
      return;
    }
    Tween.stopAllByTarget(o);
    tween(o)
      .to(0.18, { opacity: 0 })
      .call(() => {
        if (this.joyBase) this.joyBase.active = false;
      })
      .start();
  }

  private applyJoy(v: Vec2): void {
    if (!this.joyKnob) return;
    const dist = Math.sqrt(v.x * v.x + v.y * v.y);
    if (dist <= JOY_DEAD) {
      this.joyKnob.setPosition(0, 0, 0);
      this.curDir = null;
      return;
    }
    const k = Math.min(dist, JOY_R) / dist;
    this.joyKnob.setPosition(v.x * k, v.y * k, 0);
    const dir: Dir = Math.abs(v.x) >= Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : v.y > 0 ? 'up' : 'down';
    if (dir !== this.curDir) {
      this.curDir = dir;
      this.acc = 0;
      this.repeatPaused = false;
      if (this.onDir) this.onDir(dir);
    }
  }

  update(dt: number): void {
    if (!this.held || !this.curDir || this.repeatPaused || !this.onDir) return;
    this.acc += dt;
    while (this.acc >= JOY_INTERVAL) {
      this.acc -= JOY_INTERVAL;
      const moved = this.onDir(this.curDir);
      if (!moved) {
        this.repeatPaused = true;
        break;
      }
    }
  }
}