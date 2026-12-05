declare module 'cc' {
  export class Vec2 { constructor(x?: number, y?: number); x: number; y: number; }
  export class Vec3 { constructor(x?: number, y?: number, z?: number); x: number; y: number; z: number; }
  export class Size { constructor(w?: number, h?: number); width: number; height: number; }
  export class Rect { constructor(x?: number, y?: number, w?: number, h?: number); x: number; y: number; width: number; height: number; }
  export class Color {
    constructor(r?: number, g?: number, b?: number, a?: number);
    r: number; g: number; b: number; a: number;
  }
  export class Quat { constructor(x?: number, y?: number, z?: number, w?: number); }

  export const Layers: { Enum: { UI_2D: number; NONE: number; DEFAULT: number } };
  export enum HorizontalTextAlignment { LEFT, CENTER, RIGHT }
  export enum VerticalTextAlignment { TOP, CENTER, BOTTOM }
  export enum Overflow { NONE, CLAMP, SHRINK, RESIZE_HEIGHT }

  export class EventTouch {
    target: Node;
    propagationStopped: boolean;
    preventSwallow(): void;
    getUILocation(): Vec2;
    getID(): number;
  }

  export enum KeyCode {
    ARROW_LEFT = 37,
    ARROW_UP = 38,
    ARROW_RIGHT = 39,
    ARROW_DOWN = 40,
    KEY_A = 65,
    KEY_D = 68,
    KEY_S = 83,
    KEY_W = 87,
  }

  export class EventKeyboard {
    keyCode: KeyCode;
  }

  export class Component {
    node: Node;
    enabled: boolean;
    name: string;
    onLoad?(): void;
    start?(): void;
    update?(dt: number): void;
    lateUpdate?(dt: number): void;
    onDestroy?(): void;
    onEnable?(): void;
    onDisable?(): void;
    schedule(cb: () => void, interval?: number, repeat?: number, delay?: number): void;
    scheduleOnce(cb: () => void, delay?: number): void;
    unschedule(cb: () => void): void;
    unscheduleAllCallbacks(): void;
    getComponent<T extends Component>(t: new () => T): T | null;
    addComponent<T extends Component>(t: new () => T): T;
  }

  export class Node {
    constructor(name?: string);
    name: string;
    layer: number;
    active: boolean;
    parent: Node | null;
    children: Node[];
    position: Vec3;
    scale: Vec3;
    addChild(child: Node): void;
    removeChild(child: Node): void;
    removeFromParent(): void;
    destroy(): boolean;
    destroyAllChildren(): void;
    setPosition(x: number, y: number, z?: number): void;
    setScale(x: number, y: number, z?: number): void;
    setSiblingIndex(i: number): void;
    getSiblingIndex(): number;
    getComponent<T extends Component>(t: new () => T): T | null;
    getComponentInChildren<T extends Component>(t: new () => T): T | null;
    addComponent<T extends Component>(t: new () => T): T;
    on(type: string, cb: (e: any) => void, target?: any): void;
    off(type: string, cb?: (e: any) => void, target?: any): void;
    once(type: string, cb: (e: any) => void, target?: any): void;
    emit(type: string, ...args: any[]): void;
    static EventType: { TOUCH_START: string; TOUCH_END: string; TOUCH_MOVE: string; TOUCH_CANCEL: string };
  }

  export class UITransform extends Component {
    width: number;
    height: number;
    anchorX: number;
    anchorY: number;
    contentSize: Size;
    anchorPoint: Vec2;
    setContentSize(w: number | Size, h?: number): void;
    setAnchorPoint(x: number | Vec2, y?: number): void;
    getBoundingBox(): Rect;
    convertToNodeSpaceAR(worldPoint: Vec3, out?: Vec3): Vec3;
  }

  export class TextureBase {
    setFilters(min: number, mag: number): void;
    width: number;
    height: number;
  }
  export class Texture2D extends TextureBase {
    reset(info: { width: number; height: number; format?: number }): void;
    uploadData(data: Uint8Array | ArrayBufferView): void;
    static PixelFormat: { RGBA8888: number; RGB888: number };
    static Filter: { NEAREST: number; LINEAR: number };
  }
  export class SpriteFrame {
    texture: TextureBase;
    rect: Rect;
    originalSize: Size;
  }
  export class Sprite extends Component {
    spriteFrame: SpriteFrame | null;
    color: Color;
    sizeMode: number;
    type: number;
    static SizeMode: { CUSTOM: number; TRIMMED: number; RAW: number };
    static Type: { SIMPLE: number; SLICED: number; TILED: number; FILLED: number };
  }
  export class Label extends Component {
    string: string;
    fontSize: number;
    lineHeight: number;
    color: Color;
    horizontalAlign: HorizontalTextAlignment;
    verticalAlign: VerticalTextAlignment;
    overflow: Overflow;
    enableWrapText: boolean;
    isBold: boolean;
    enableOutline: boolean;
    outlineColor: Color;
    outlineWidth: number;
    cacheMode: number;
  }
  export class Button extends Component {
    interactable: boolean;
    transition: number;
    zoomScale: number;
    duration: number;
    target: Node | null;
    static Transition: { NONE: number; COLOR: number; SPRITE: number; SCALE: number };
    static EventType: { CLICK: string };
  }
  export class EditBox extends Component {
    string: string;
    placeholder: string;
    maxLength: number;
    textLabel: Label | null;
    placeholderLabel: Label | null;
    backgroundImage: SpriteFrame | null;
    inputMode: number;
    inputFlag: number;
    static InputMode: { ANY: number; EMAIL_ADDR: number; NUMERIC: number; PHONE_NUMBER: number; URL: number; DECIMAL: number; SINGLE_LINE: number };
  }
  export class Mask extends Component {}
  export class Layout extends Component {
    type: number;
    resizeMode: number;
    spacingX: number;
    spacingY: number;
    paddingTop: number;
    paddingBottom: number;
    paddingLeft: number;
    paddingRight: number;
    updateLayout(): void;
    static Type: { NONE: number; HORIZONTAL: number; VERTICAL: number; GRID: number };
    static ResizeMode: { NONE: number; CONTAINER: number; CHILDREN: number };
  }
  export class ScrollView extends Component {
    content: Node | null;
    vertical: boolean;
    horizontal: boolean;
    inertia: boolean;
    brake: number;
    elastic: boolean;
    scrollToTop(t?: number): void;
    scrollToBottom(t?: number): void;
  }
  export class Widget extends Component {}
  export class Canvas extends Component {}
  export class UIOpacity extends Component { opacity: number; }
  export class Graphics extends Component {
    lineWidth: number;
    fillColor: Color;
    strokeColor: Color;
    clear(): void;
    moveTo(x: number, y: number): void;
    lineTo(x: number, y: number): void;
    rect(x: number, y: number, w: number, h: number): void;
    roundRect(x: number, y: number, w: number, h: number, r: number): void;
    circle(cx: number, cy: number, r: number): void;
    fill(): void;
    stroke(): void;
    fillRect(x: number, y: number, w: number, h: number): void;
    close(): void;
  }
  export class Tween<T> {
    to(d: number, props: any, opts?: any): Tween<T>;
    by(d: number, props: any, opts?: any): Tween<T>;
    delay(d: number): Tween<T>;
    call(cb: () => void): Tween<T>;
    union(fromId?: number): Tween<T>;
    repeatForever(embedTween?: Tween<T>): Tween<T>;
    start(): Tween<T>;
    stop(): Tween<T>;
    static stopAllByTarget(target: any): void;
  }
  export function tween<T>(target: T): Tween<T>;

  export class AudioClip {}
  export class AudioSource extends Component {
    clip: AudioClip | null;
    loop: boolean;
    volume: number;
    playOnAwake: boolean;
    readonly playing: boolean;
    state: number;
    play(): void;
    pause(): void;
    stop(): void;
    playOneShot(clip: AudioClip, volumeScale?: number): void;
  }
  export class JsonAsset { json: any; }
  export class Asset {}

  export const resources: {
    load<T>(path: string, type: new () => T, cb: (err: Error | null, asset: T) => void): void;
    load(path: string, cb: (err: Error | null, asset: Asset) => void): void;
  };
  export const director: { getTotalFrames(): number };
  export class ResolutionPolicy {
    static EXACT_FIT: number;
    static NO_BORDER: number;
    static SHOW_ALL: number;
    static FIXED_HEIGHT: number;
    static FIXED_WIDTH: number;
  }
  export const view: {
    setDesignResolutionSize(w: number, h: number, policy: number | ResolutionPolicy): void;
    getDesignResolutionSize(): Size;
    getVisibleSize(): Size;
  };
  export const game: {
    on(type: string, cb: (...a: any[]) => void, target?: any): void;
    off(type: string, cb?: (...a: any[]) => void, target?: any): void;
  };
  export const Game: { EVENT_HIDE: string; EVENT_SHOW: string };
  export const input: {
    on(type: string, cb: (...a: any[]) => void, target?: any): void;
    off(type: string, cb?: (...a: any[]) => void, target?: any): void;
    once(type: string, cb: (...a: any[]) => void, target?: any): void;
  };
  export const Input: { EventType: { TOUCH_START: string; TOUCH_END: string; TOUCH_MOVE: string; TOUCH_CANCEL: string; KEY_DOWN: string; KEY_UP: string } };
  export const _decorator: {
    ccclass(name?: string): (target: any) => void;
    property(...args: any[]): any;
  };
}
