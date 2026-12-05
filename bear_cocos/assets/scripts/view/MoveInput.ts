import {
  _decorator,
  Color,
  Component,
  EventKeyboard,
  EventTouch,
  Graphics,
  Input,
  KeyCode,
  Node,
  UIOpacity,
  UITransform,
  Vec2,
  Vec3,
  input,
} from 'cc';
import type { Dir } from '../../core/tower-types';
import { T, hex, mkNode, opacity } from './Ui';

const { ccclass } = _decorator;

const JOY_R = 56;
const JOY_DEAD = 12;
const JOY_INTERVAL = 0.18;

@ccclass('MoveInput')
export class MoveInput extends Component {
  private onDir: ((d: Dir) => boolean) | null = null;
  private keyDir: Record<number, Dir> = {};
  private active = false;

  private joyBase: Node | null = null;
  private joyKnob: Node | null = null;
  private joyOpacity = 0.9;
  private joyTouchId = -1;
  private held = false;
  private curDir: Dir | null = null;
  private acc = 0;
  private repeatPaused = false;

  init(onDir: (d: Dir) => boolean, joyParent: Node): void {
    this.onDir = onDir;
    this.keyDir[KeyCode.ARROW_UP] = 'up';
    this.keyDir[KeyCode.ARROW_DOWN] = 'down';
    this.keyDir[KeyCode.ARROW_LEFT] = 'left';
    this.keyDir[KeyCode.ARROW_RIGHT] = 'right';
    this.keyDir[KeyCode.KEY_W] = 'up';
    this.keyDir[KeyCode.KEY_S] = 'down';
    this.keyDir[KeyCode.KEY_A] = 'left';
    this.keyDir[KeyCode.KEY_D] = 'right';
    input.on(Input.EventType.KEY_DOWN, this.onKey, this);
    input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
    input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    this.buildJoystick(joyParent);
  }

  onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.onKey, this);
    input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
    input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
  }

  setActive(v: boolean): void {
    this.active = v;
    if (!v) this.releaseJoy();
    else if (this.joyBase) this.joyBase.active = false;
  }

  setJoyOpacity(v: number): void {
    this.joyOpacity = Math.max(0.1, Math.min(1, v));
    if (this.joyBase && this.joyBase.active) {
      const o = this.joyBase.getComponent(UIOpacity);
      if (o) o.opacity = Math.round(this.joyOpacity * 255);
    }
  }

  private buildJoystick(parent: Node): void {
    const base = mkNode('joystick', parent, 160, 160, 0, 0);
    const g = base.addComponent(Graphics);
    g.lineWidth = 2;
    g.strokeColor = hex(T.textHi);
    g.circle(0, 0, 70);
    g.stroke();
    const knob = mkNode('knob', base, 56, 56, 0, 0);
    const kg = knob.addComponent(Graphics);
    kg.lineWidth = 2;
    const kc = hex(T.textHi);
    kg.fillColor = new Color(kc.r, kc.g, kc.b, 40);
    kg.strokeColor = hex(T.textHi);
    kg.circle(0, 0, 26);
    kg.fill();
    kg.stroke();
    opacity(base, Math.round(this.joyOpacity * 255));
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
    if (!this.active || this.held) return;
    const local = this.localOf(e);
    if (!local || local.x >= 0) return;
    if (!this.joyBase) return;
    this.joyBase.setPosition(local.x, local.y, 0);
    this.joyBase.active = true;
    const o = this.joyBase.getComponent(UIOpacity);
    if (o) o.opacity = Math.round(this.joyOpacity * 255);
    this.joyTouchId = e.getID();
    this.held = true;
    this.curDir = null;
    this.acc = 0;
    this.repeatPaused = false;
    this.applyJoy(new Vec2(0, 0));
  }

  private onTouchMove(e: EventTouch): void {
    if (!this.held || e.getID() !== this.joyTouchId || !this.joyBase) return;
    const local = this.localOf(e);
    if (!local) return;
    this.applyJoy(new Vec2(local.x - this.joyBase.position.x, local.y - this.joyBase.position.y));
  }

  private onTouchEnd(e: EventTouch): void {
    if (e.getID() !== this.joyTouchId) return;
    this.releaseJoy();
  }

  private onTouchCancel(e: EventTouch): void {
    if (e.getID() !== this.joyTouchId) return;
    this.releaseJoy();
  }

  private releaseJoy(): void {
    this.held = false;
    this.joyTouchId = -1;
    this.curDir = null;
    this.acc = 0;
    this.repeatPaused = false;
    if (this.joyKnob) this.joyKnob.setPosition(0, 0, 0);
    if (this.joyBase) this.joyBase.active = false;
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
