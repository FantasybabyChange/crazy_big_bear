import {
  _decorator,
  Component,
  EventKeyboard,
  EventTouch,
  Graphics,
  Input,
  KeyCode,
  Node,
  UITransform,
  Vec2,
  Vec3,
  input,
} from 'cc';
import type { Dir, Pos } from '../../core/tower-types';
import { MapView } from './MapView';
import { T, clickedThisFrame, hex, mkNode, opacity } from './Ui';

const { ccclass } = _decorator;

const TAP_MAX = 16;
const JOY_R = 56;
const JOY_DEAD = 12;
const JOY_INTERVAL = 0.18;

@ccclass('MoveInput')
export class MoveInput extends Component {
  private map: MapView | null = null;
  private onDir: ((d: Dir) => boolean) | null = null;
  private onTap: ((p: Pos) => void) | null = null;
  private touchStart: Vec2 | null = null;
  private keyDir: Record<number, Dir> = {};

  private joyBase: Node | null = null;
  private joyKnob: Node | null = null;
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
    this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
    this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    this.buildJoystick(joyParent);
  }

  onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.onKey, this);
    this.node.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
    this.node.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
    this.node.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    if (this.joyBase) {
      this.joyBase.off(Node.EventType.TOUCH_START, this.onJoyStart, this);
      this.joyBase.off(Node.EventType.TOUCH_MOVE, this.onJoyMove, this);
      this.joyBase.off(Node.EventType.TOUCH_END, this.onJoyEnd, this);
      this.joyBase.off(Node.EventType.TOUCH_CANCEL, this.onJoyEnd, this);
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
    opacity(base, 200);
    const knob = mkNode('knob', base, 56, 56, 0, 0);
    const kg = knob.addComponent(Graphics);
    kg.lineWidth = 3;
    kg.fillColor = hex(T.woodBtn);
    kg.strokeColor = hex(T.goldHi);
    kg.circle(0, 0, 26);
    kg.fill();
    kg.stroke();
    this.joyBase = base;
    this.joyKnob = knob;
    base.on(Node.EventType.TOUCH_START, this.onJoyStart, this);
    base.on(Node.EventType.TOUCH_MOVE, this.onJoyMove, this);
    base.on(Node.EventType.TOUCH_END, this.onJoyEnd, this);
    base.on(Node.EventType.TOUCH_CANCEL, this.onJoyEnd, this);
  }

  private onKey(e: EventKeyboard): void {
    const d = this.keyDir[e.keyCode];
    if (d && this.onDir) this.onDir(d);
  }

  private onTouchStart(e: EventTouch): void {
    const p = e.getUILocation();
    this.touchStart = new Vec2(p.x, p.y);
  }

  private onTouchCancel(): void {
    this.touchStart = null;
  }

  private onTouchEnd(e: EventTouch): void {
    const s = this.touchStart;
    this.touchStart = null;
    if (!s || !this.map || !this.onTap) return;
    if (clickedThisFrame()) return;
    const end = e.getUILocation();
    if (Math.abs(end.x - s.x) > TAP_MAX || Math.abs(end.y - s.y) > TAP_MAX) return;
    const ut = this.node.getComponent(UITransform);
    if (!ut) return;
    const local = ut.convertToNodeSpaceAR(new Vec3(s.x, s.y, 0));
    const cell = this.map.cellAt(local.x, local.y);
    if (cell) this.onTap(cell);
  }

  private joyVec(e: EventTouch): Vec2 | null {
    if (!this.joyBase) return null;
    const ut = this.joyBase.getComponent(UITransform);
    if (!ut) return null;
    const p = e.getUILocation();
    const local = ut.convertToNodeSpaceAR(new Vec3(p.x, p.y, 0));
    return new Vec2(local.x, local.y);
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

  private onJoyStart(e: EventTouch): void {
    this.held = true;
    this.repeatPaused = false;
    const v = this.joyVec(e);
    if (v) this.applyJoy(v);
  }

  private onJoyMove(e: EventTouch): void {
    if (!this.held) return;
    const v = this.joyVec(e);
    if (v) this.applyJoy(v);
  }

  private onJoyEnd(): void {
    this.held = false;
    this.curDir = null;
    this.acc = 0;
    this.repeatPaused = false;
    if (this.joyKnob) this.joyKnob.setPosition(0, 0, 0);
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
