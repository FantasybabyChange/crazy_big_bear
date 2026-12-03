import {
  _decorator,
  Component,
  EventKeyboard,
  EventTouch,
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
import { clickedThisFrame } from './Ui';

const { ccclass } = _decorator;

const SWIPE_MIN = 20;

@ccclass('MoveInput')
export class MoveInput extends Component {
  private map: MapView | null = null;
  private onDir: ((d: Dir) => void) | null = null;
  private onTap: ((p: Pos) => void) | null = null;
  private touchStart: Vec2 | null = null;
  private keyDir: Record<number, Dir> = {};

  init(map: MapView, onDir: (d: Dir) => void, onTap: (p: Pos) => void): void {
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
  }

  onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.onKey, this);
    this.node.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
    this.node.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
    this.node.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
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
    if (!s || !this.map) return;
    if (clickedThisFrame()) return;
    const end = e.getUILocation();
    const dx = end.x - s.x;
    const dy = end.y - s.y;
    if (Math.abs(dx) < SWIPE_MIN && Math.abs(dy) < SWIPE_MIN) {
      const ut = this.node.getComponent(UITransform);
      if (!ut || !this.onTap) return;
      const local = ut.convertToNodeSpaceAR(new Vec3(s.x, s.y, 0));
      const cell = this.map.cellAt(local.x, local.y);
      if (cell) this.onTap(cell);
      return;
    }
    if (!this.onDir) return;
    if (Math.abs(dx) >= Math.abs(dy)) this.onDir(dx > 0 ? 'right' : 'left');
    else this.onDir(dy > 0 ? 'up' : 'down');
  }
}
