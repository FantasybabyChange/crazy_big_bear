import {
  _decorator,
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
const JOY_TOUCH_R = 96;
const JOY_MARGIN = 130;

@ccclass('MoveInput')
export class MoveInput extends Component {
  private onDir: ((d: Dir) => boolean) | null = null;
  private keyDir: Record<number, Dir> = {};
  private active = false;

  private joyBase: Node | null = null;
  private joyKnob: Node | null = null;
  private joyOpacity = 0.6;
  private joyCX = 0;
  private joyCY = 0;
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
    if (this.joyBase) {
      this.joyBase.active = v;
      if (v) {
        const o = this.joyBase.getComponent(UIOpacity);
        if (o) o.opacity = Math.round(this.joyOpacity * 255);
      }
    }
    if (!v) this.releaseJoy();
  }

  setJoyOpacity(v: number): void {
    this.joyOpacity = Math.max(0.1, Math.min(1, v));
    if (this.joyBase && this.active) {
      const o = this.joyBase.getComponent(UIOpacity);
      if (o) o.opacity = Math.round(this.joyOpacity * 255);
    }
  }

  private buildJoystick(parent: Node): void {
    const ut = parent.getComponent(UITransform);
    const w = ut ? ut.contentSize.width : 0;
    const h = ut ? ut.contentSize.height : 0;
    this.joyCX = -w / 2 + JOY_MARGIN;
    this.joyCY = -h / 2 + JOY_MARGIN;
    const base = mkNode('joystick', parent, JOY_TOUCH_R * 2, JOY_TOUCH_R * 2, this.joyCX, this.joyCY);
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
    opacity(base, Math.round(this.joyOpacity * 255));
    base.active = this.active;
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
    if (!local) return;
    const dx = local.x - this.joyCX;
    const dy = local.y - this.joyCY;
    if (Math.sqrt(dx * dx + dy * dy) > JOY_TOUCH_R) return;
    this.joyTouchId = e.getID();
    this.held = true;
    this.curDir = null;
    this.acc = 0;
    this.repeatPaused = false;
    this.applyJoy(new Vec2(dx, dy));
  }

  private onTouchMove(e: EventTouch): void {
    if (!this.held || e.getID() !== this.joyTouchId) return;
    const local = this.localOf(e);
    if (!local) return;
    this.applyJoy(new Vec2(local.x - this.joyCX, local.y - this.joyCY));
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
