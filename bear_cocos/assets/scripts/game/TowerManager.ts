import {
  _decorator,
  Component,
  EventTouch,
  Game,
  HorizontalTextAlignment,
  Input,
  JsonAsset,
  Label,
  Node,
  ResolutionPolicy,
  Sprite,
  SpriteFrame,
  Texture2D,
  Tween,
  UIOpacity,
  UITransform,
  Vec3,
  game,
  input,
  resources,
  tween,
  view,
} from 'cc';
import { bossDefeated, entityAt, floorOf, stateOf } from '../../core/floor';
import { assembleFloors, floorFile } from '../../core/floor-manifest';
import type { FloorIndex } from '../../core/floor-manifest';
import { buildTowerData } from '../../core/loader';
import { EQUIP_SLOTS, availableSkills, computeStats, useDrink } from '../../core/progress';
import { bestSkillCombo, exploreCurrent, previewCombat, skipTutorial, step } from '../../core/tower';
import {
  FUR_IDS,
  GENDER_IDS,
  HAIR_IDS,
  TOWER_SAVE_KEY,
  defaultSave,
  displayName,
  parseSave,
} from '../../core/tower-save';
import { CONVEYOR_FILES, TILE_FILES } from '../../core/tile-art';
import type {
  BlockInfo,
  CompanionDef,
  Dir,
  EnemyInst,
  EquipDef,
  EquipSlot,
  FloorDef,
  HeroDef,
  TileType,
  TowerEvent,
  TowerGameData,
  TowerSaveData,
  TowerSkillDef,
} from '../../core/tower-types';
import { createStorage } from '../platform/storage';
import type { StorageAdapter } from '../platform/storage';
import { CELL, MapView, VIEW_H, VIEW_W } from '../view/MapView';
import { MoveInput } from '../view/MoveInput';
import { T, UiKit, clearNode, hex, mkButton, mkLabel, mkNode, mkRect, onBtn, opacity, whiteFrame } from '../view/Ui';
import type { Btn } from '../view/Ui';
import { AudioMgr } from './AudioMgr';

const { ccclass } = _decorator;
const LEFT = HorizontalTextAlignment.LEFT;

const TOP_H = 96;
const MAP_Y = -48;
const CAPSULE_SAFE_X = 440;

const COMBAT_BLOCK_TEXT: Record<string, string> = {
  noDamage: '攻击不破防',
  lethal: '预计损失超过当前 HP',
  vampStall: '怪吸血回满，耗不死',
  qi: '气力不足',
  owner: '技能未解锁',
};

const CARD_NAMES: Record<string, string> = { yellow: '黄', blue: '蓝', red: '红' };
const SLOT_NAMES: Record<string, string> = { weapon: '武器', armor: '护甲', trinket: '饰品' };
const PASSIVE_TEXT: Record<string, string> = {
  brute: '硬闯：免疫荆棘与陷阱，撞碎裂纹墙',
  push: '稳推：推动重箱压住机关',
  detect: '识破：揭示幻象墙与隐藏陷阱，视野 +2',
  decode: '解码：无需门禁卡开密码门',
};

interface Bar { set: (r: number) => void }

@ccclass('TowerManager')
export class TowerManager extends Component {
  private storage!: StorageAdapter;
  private data!: TowerGameData;
  private save!: TowerSaveData;
  private frames: Record<string, SpriteFrame> = {};
  private audio!: AudioMgr;
  private ui!: UiKit;
  private map!: MapView;
  private moveInput!: MoveInput;
  private ready = false;
  private playing = false;
  private hasSave = false;
  private titleRoot: Node | null = null;
  private titleFx: object[] = [];
  private loadingRoot: Node | null = null;
  private loadingLb: Label | null = null;
  private loadingFill: UITransform | null = null;
  private loadDone = 0;
  private loadTotal = 0;
  private lastDir: Dir = 'down';

  private floorLb!: Label;
  private cardLb!: Label;
  private nameLb!: Label;
  private statLb!: Label;
  private hpLb!: Label;
  private qiLb!: Label;
  private goalLb!: Label;
  private msgLb!: Label;
  private msgO!: UIOpacity;
  private hpBar!: Bar;
  private qiBar!: Bar;
  private menuBtn!: Btn;
  private skipBtn!: Btn;
  private companionRow!: Node;
  private companionKey = '';

  onLoad(): void {
    if (!this.enabled) return;
    view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL);
    this.storage = createStorage();
    this.buildRoot();
    this.audio = mkNode('audio', this.node, 0, 0, 0, 0).addComponent(AudioMgr);
    input.on(Input.EventType.TOUCH_START, this.unlockAudio, this);
    game.on(Game.EVENT_HIDE, this.persist, this);
    this.showLoading();
    this.loadAll()
      .then(() => {
        const raw = this.storage.get(TOWER_SAVE_KEY);
        this.save = parseSave(raw, this.data);
        this.hasSave = !!raw;
        this.ready = true;
        this.hideLoading();
        this.showTitle();
      })
      .catch((err) => {
        console.error('tower resource load failed', err);
        if (this.loadingLb) this.loadingLb.string = '资源加载失败，请重启小游戏';
      });
  }

  private showLoading(): void {
    const t = mkNode('loading', this.node, 1280, 720, 0, 0);
    this.loadingRoot = t;
    mkRect(t, 1280, 720, 0, 0, T.ink, 'bg');
    mkLabel(t, '快跑啊大熊', 40, T.goldHi, 0, 60, { w: 900, bold: true, outline: 3 });
    this.loadingLb = mkLabel(t, '加载中 0%', 18, T.textDim, 0, -10, { w: 900 });
    mkRect(t, 320, 8, 0, -50, T.bgPanel, 'barBg');
    const fill = mkRect(t, 320, 8, -160, -50, T.goldHi, 'barFill');
    const ut = fill.getComponent(UITransform)!;
    ut.anchorX = 0;
    ut.setContentSize(0, 8);
    this.loadingFill = ut;
    const swallow = (e: EventTouch) => {
      e.propagationStopped = true;
    };
    t.on(Node.EventType.TOUCH_START, swallow, this);
    t.on(Node.EventType.TOUCH_END, swallow, this);
  }

  private hideLoading(): void {
    if (this.loadingRoot) {
      this.loadingRoot.removeFromParent();
      this.loadingRoot.destroy();
      this.loadingRoot = null;
    }
    this.loadingLb = null;
    this.loadingFill = null;
  }

  private bumpLoad(): void {
    this.loadDone++;
    const r = this.loadTotal > 0 ? Math.min(1, this.loadDone / this.loadTotal) : 0;
    if (this.loadingLb) this.loadingLb.string = `加载中 ${Math.round(r * 100)}%`;
    if (this.loadingFill) this.loadingFill.setContentSize(320 * r, 8);
  }

  private track<T>(p: Promise<T>): Promise<T> {
    return p.then(
      (v) => {
        this.bumpLoad();
        return v;
      },
      (e) => {
        this.bumpLoad();
        throw e;
      },
    );
  }

  onDestroy(): void {
    this.persist();
    input.off(Input.EventType.TOUCH_START, this.unlockAudio, this);
    game.off(Game.EVENT_HIDE, this.persist, this);
  }

  private unlockAudio(): void {
    if (this.audio) this.audio.unlock();
  }

  private mkBar(parent: Node, w: number, h: number, x: number, y: number, fill: string): Bar {
    mkRect(parent, w, h, x, y, T.ink, 'barBg');
    const f = mkRect(parent, w, h, x - w / 2, y, fill, 'barFill');
    const ut = f.getComponent(UITransform)!;
    ut.anchorX = 0;
    return { set: (r: number) => ut.setContentSize(Math.max(0, Math.min(1, r)) * w, h) };
  }

  private buildRoot(): void {
    const root = this.node;
    root.getComponent(UITransform)!.setContentSize(1280, 720);
    mkRect(root, 1280, 720, 0, 0, T.ink, 'bg');

    const mv = mkNode('mapView', root, VIEW_W * CELL, VIEW_H * CELL, 0, MAP_Y);
    this.map = mv.addComponent(MapView);
    this.moveInput = mv.addComponent(MoveInput);

    const bar = mkNode('topBar', root, 1280, TOP_H, 0, 312);
    mkRect(bar, 1280, TOP_H, 0, 0, T.ink, 'bg');
    mkRect(bar, 1280, TOP_H / 2, 0, TOP_H / 4, T.bgPanel, 'row1bg');

    this.floorLb = mkLabel(bar, '', 15, T.goldHi, -555, 24, { w: 170, bold: true, align: LEFT });
    this.goalLb = mkLabel(bar, '', 12, T.green, 140, 24, { w: 190, align: LEFT });
    this.menuBtn = mkButton(bar, '≡', 40, 40, CAPSULE_SAFE_X - 30, 24, { size: 22 });
    onBtn(this.menuBtn, () => this.showMenu());
    this.skipBtn = mkButton(bar, '跳', 40, 40, CAPSULE_SAFE_X - 78, 24, { size: 16 });
    onBtn(this.skipBtn, () => this.doSkipTutorial());
    this.skipBtn.node.active = false;

    this.nameLb = mkLabel(bar, '', 15, T.goldHi, -540, -24, { w: 160, bold: true });
    this.statLb = mkLabel(bar, '', 13, T.text, -360, -24, { w: 170 });
    this.hpBar = this.mkBar(bar, 150, 14, -180, -24, T.green);
    this.hpLb = mkLabel(bar, '', 11, T.textHi, -180, -24, { w: 150 });
    this.qiBar = this.mkBar(bar, 110, 10, -30, -24, T.blue);
    this.qiLb = mkLabel(bar, '', 10, T.textHi, -30, -24, { w: 110 });
    this.cardLb = mkLabel(bar, '', 12, T.textDim, 120, -24, { w: 160 });
    this.companionRow = mkNode('companions', bar, 140, 40, CAPSULE_SAFE_X - 80, -24);

    this.moveInput.init((d) => this.doMove(d), mv);

    this.msgLb = mkLabel(root, '', 13, T.textHi, 0, -336, { w: 1000, wrap: true, align: LEFT, outline: 2 });
    this.msgO = opacity(this.msgLb.node, 0);

    this.ui = new UiKit(root, 1280, 720);
  }

  private showMsg(text: string): void {
    this.msgLb.string = text;
    Tween.stopAllByTarget(this.msgO);
    this.msgO.opacity = 255;
    tween(this.msgO).delay(2).to(0.4, { opacity: 0 }).start();
  }

  private loadJson<T>(path: string): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      resources.load(path, JsonAsset, (err, asset) => {
        if (err || !asset) reject(err ?? new Error(`missing ${path}`));
        else resolve(asset.json as T);
      });
    });
  }

  private loadFrame(key: string, path: string): Promise<void> {
    return new Promise<void>((resolve) => {
      resources.load(path, SpriteFrame, (err, sf) => {
        if (err || !sf) {
          console.error('sprite load failed', path, err);
          resolve();
          return;
        }
        const tex = sf.texture as Texture2D;
        if (tex && tex.setFilters) tex.setFilters(Texture2D.Filter.NEAREST, Texture2D.Filter.NEAREST);
        this.frames[key] = sf;
        resolve();
      });
    });
  }

  private tileNames(): string[] {
    const out: string[] = [];
    const add = (n: string) => {
      if (out.indexOf(n) < 0) out.push(n);
    };
    const keys = Object.keys(TILE_FILES);
    for (let i = 0; i < keys.length; i++) add(TILE_FILES[keys[i] as TileType]);
    const ck = Object.keys(CONVEYOR_FILES);
    for (let i = 0; i < ck.length; i++) add(CONVEYOR_FILES[ck[i]]);
    return out;
  }

  private entityKinds(): string[] {
    const out: string[] = [];
    const add = (n: string) => {
      if (n && out.indexOf(n) < 0) out.push(n);
    };
    const fk = Object.keys(this.data.floors);
    for (let i = 0; i < fk.length; i++) {
      const f = this.data.floors[fk[i]];
      for (let j = 0; j < f.entities.length; j++) {
        const e = f.entities[j];
        if (e.enemy) add(e.enemy.kind);
      }
    }
    const ck = Object.keys(this.data.companions);
    for (let i = 0; i < ck.length; i++) add(this.data.companions[ck[i]].species);
    return out;
  }

  private async loadAll(): Promise<void> {
    this.loadTotal = 4;
    const [hero, companions, equips, index] = await Promise.all([
      this.track(this.loadJson<HeroDef>('data/hero')),
      this.track(this.loadJson<CompanionDef[]>('data/companions')),
      this.track(this.loadJson<EquipDef[]>('data/equips')),
      this.track(this.loadJson<FloorIndex>('data/floors/index')),
    ]);
    this.loadTotal += index.order.length;
    const floorJobs: Promise<FloorDef>[] = [];
    for (let i = 0; i < index.order.length; i++) {
      floorJobs.push(this.track(this.loadJson<FloorDef>('data/floors/' + floorFile(index.order[i]))));
    }
    const loaded = await Promise.all(floorJobs);
    const files: Record<string, FloorDef> = {};
    for (let i = 0; i < loaded.length; i++) files[floorFile(index.order[i])] = loaded[i];
    this.data = buildTowerData(hero, companions, equips, assembleFloors(index, files));

    const tiles = this.tileNames();
    const kinds = this.entityKinds();
    this.loadTotal += tiles.length + FUR_IDS.length + HAIR_IDS.length + GENDER_IDS.length + kinds.length + 2;
    const jobs: Promise<void>[] = [];
    for (let i = 0; i < tiles.length; i++) jobs.push(this.track(this.loadFrame('tile:' + tiles[i], `tiles/${tiles[i]}/spriteFrame`)));
    for (let i = 0; i < FUR_IDS.length; i++) jobs.push(this.track(this.loadFrame('hero:body-' + FUR_IDS[i], `sprites/hero/body-${FUR_IDS[i]}/spriteFrame`)));
    for (let i = 0; i < HAIR_IDS.length; i++) jobs.push(this.track(this.loadFrame('hero:hair-' + HAIR_IDS[i], `sprites/hero/hair-${HAIR_IDS[i]}/spriteFrame`)));
    for (let i = 0; i < GENDER_IDS.length; i++) jobs.push(this.track(this.loadFrame('hero:gender-' + GENDER_IDS[i], `sprites/hero/gender-${GENDER_IDS[i]}/spriteFrame`)));
    for (let i = 0; i < kinds.length; i++) jobs.push(this.track(this.loadFrame('ent:' + kinds[i], `sprites/${kinds[i]}/spriteFrame`)));
    jobs.push(this.track(this.loadFrame('bg:title', 'bg/title-bg/spriteFrame')));
    await Promise.all(jobs);
    await this.track(this.audio.load());
    this.map.setFrames(this.frames);
  }

  private mkPortrait(parent: Node, owner: string, size: number, x: number, y: number): Node {
    const n = mkNode('portrait', parent, size, size, x, y);
    const sp = n.addComponent(Sprite);
    sp.sizeMode = Sprite.SizeMode.CUSTOM;
    let key = '';
    if (owner === 'hero') key = 'hero:body-' + this.save.appearance.fur;
    else {
      const c = this.data.companions[owner];
      key = c ? 'ent:' + c.species : '';
    }
    const sf = key ? this.frames[key] : null;
    if (sf) sp.spriteFrame = sf;
    else {
      sp.spriteFrame = whiteFrame();
      sp.color = hex(T.bgCardHi);
    }
    return n;
  }

  private stopTitleFx(): void {
    for (let i = 0; i < this.titleFx.length; i++) Tween.stopAllByTarget(this.titleFx[i]);
    this.titleFx = [];
  }

  private showTitle(): void {
    const root = this.node;
    this.stopTitleFx();
    if (this.titleRoot) {
      this.titleRoot.removeFromParent();
      this.titleRoot.destroy();
      this.titleRoot = null;
    }
    const t = mkNode('title', root, 1280, 720, 0, 0);
    this.titleRoot = t;
    const bgN = mkNode('bg', t, 1280, 720, 0, 0);
    const bgSp = bgN.addComponent(Sprite);
    bgSp.sizeMode = Sprite.SizeMode.CUSTOM;
    const bgSf = this.frames['bg:title'];
    if (bgSf) bgSp.spriteFrame = bgSf;
    else {
      bgSp.spriteFrame = whiteFrame();
      bgSp.color = hex(T.bgDeep);
    }
    const swallow = (e: EventTouch) => {
      e.propagationStopped = true;
    };
    t.on(Node.EventType.TOUCH_START, swallow, this);
    t.on(Node.EventType.TOUCH_END, swallow, this);
    for (let i = 0; i < 14; i++) {
      const ex = -620 + ((i * 173) % 1240);
      const drift = ((i * 37) % 60) - 30;
      const dur = 3 + ((i * 53) % 30) / 10;
      const delay = (i * 0.37) % 3;
      const em = mkRect(t, 3, 3, ex, -380, i % 3 === 0 ? T.goldHi : T.orange, 'ember');
      const eo = opacity(em, 0);
      this.titleFx.push(em, eo);
      tween(em).delay(delay).to(dur, { position: new Vec3(ex + drift, 380, 0) }).call(() => { em.setPosition(ex, -380, 0); }).union().repeatForever().start();
      tween(eo).delay(delay).to(dur * 0.2, { opacity: 210 }).to(dur * 0.6, { opacity: 150 }).to(dur * 0.2, { opacity: 0 }).union().repeatForever().start();
    }
    mkLabel(t, '快跑啊大熊', 54, T.goldHi, 0, 210, { w: 900, bold: true, outline: 3 });
    mkLabel(t, '血汗工厂', 28, T.blood, 0, 160, { w: 900, bold: true, outline: 2 });
    const drips: Array<[number, number, number]> = [[-34, 2, 10], [-8, 3, 16], [20, 2, 7], [42, 2, 12]];
    for (let i = 0; i < drips.length; i++) {
      const d = drips[i];
      mkRect(t, d[1], d[2], d[0], 145 - d[2] / 2, T.blood, 'blood');
    }
    mkRect(t, 3, 3, -8, 127, T.blood, 'blood');
    mkRect(t, 2, 2, -46, 134, T.blood, 'blood');
    mkRect(t, 2, 2, 30, 130, T.blood, 'blood');
    let y = -60;
    if (this.hasSave) {
      const cont = mkButton(t, '继续冒险', 280, 54, 0, y, { primary: true, size: 20 });
      onBtn(cont, () => this.startGame(false));
      y -= 66;
      const fresh = mkButton(t, '重新开始', 280, 48, 0, y, { size: 17 });
      onBtn(fresh, () => this.ui.modal('重新开始', '清空当前血汗工厂进度，从 F11 教学层重新出发。', '确认重开', () => this.startGame(true)));
      y -= 60;
    } else {
      const start = mkButton(t, '开始游戏', 280, 54, 0, y, { primary: true, size: 20 });
      onBtn(start, () => this.startGame(true));
      y -= 66;
    }
    const help = mkButton(t, '玩法说明', 280, 48, 0, y, { size: 17 });
    onBtn(help, () => this.showHelp());
    y -= 60;
    const sound = mkButton(t, '声音 ' + (this.save.muted ? '关' : '开'), 280, 48, 0, y, { size: 17 });
    onBtn(sound, () => {
      this.toggleMute();
      this.showTitle();
    });
    this.audio.setScene('title', false);
    this.moveInput.setActive(false);
    this.ui.toastRoot.setSiblingIndex(root.children.length - 1);
    this.ui.modalRoot.setSiblingIndex(root.children.length - 1);
    this.ui.dialogueRoot.setSiblingIndex(root.children.length - 1);
  }

  private startGame(fresh: boolean): void {
    if (fresh) this.save = defaultSave(this.data);
    exploreCurrent(this.save, this.data);
    this.persist();
    this.playing = true;
    this.moveInput.setActive(true);
    this.moveInput.setJoyOpacity(this.save.joystickOpacity);
    this.stopTitleFx();
    if (this.titleRoot) {
      this.titleRoot.removeFromParent();
      this.titleRoot.destroy();
      this.titleRoot = null;
    }
    this.audio.setMuted(this.save.muted);
    this.audio.setMusicOn(this.save.musicOn);
    this.audio.setSfxOn(this.save.sfxOn);
    this.companionKey = '';
    this.refresh();
    const f = floorOf(this.data, this.save.floor);
    if (f && f.tutorial) this.showMsg('教学层：按住左半屏浮现摇杆拖动移动，撞怪弹出技能选择');
  }

  private persist(): void {
    if (!this.save) return;
    this.storage.set(TOWER_SAVE_KEY, JSON.stringify(this.save));
  }

  private refresh(): void {
    const floor = floorOf(this.data, this.save.floor);
    if (!floor) return;
    const st = stateOf(this.save, floor.id);
    this.map.render(floor, st, this.save, this.data);
    this.audio.setScene(floor.biome, false);
    this.skipBtn.node.active = !!floor.tutorial;
    this.renderHud(floor);
    this.renderCompanions();
  }

  private renderHud(floor: FloorDef): void {
    const s = computeStats(this.save, this.data);
    const c = this.save.cards;
    this.floorLb.string = `F${floor.id} ${floor.name}`;
    this.cardLb.string = `门禁卡 黄${c.yellow} 蓝${c.blue} 红${c.red}`;
    this.nameLb.string = displayName(this.save, this.data, 'hero');
    this.statLb.string = `Lv.${this.save.level}   攻 ${s.atk}   防 ${s.def}`;
    this.hpLb.string = `HP ${s.hp}/${s.hpMax}`;
    this.qiLb.string = `气力 ${s.qi}/${s.qiMax}`;
    this.hpBar.set(s.hpMax > 0 ? s.hp / s.hpMax : 0);
    this.qiBar.set(s.qiMax > 0 ? s.qi / s.qiMax : 0);
    const st = stateOf(this.save, floor.id);
    if (floor.tutorial) {
      this.goalLb.string = '目标：教学练手，然后下楼';
    } else if (bossDefeated(floor, st)) {
      this.goalLb.string = '目标：走楼梯下行';
    } else {
      let bossName = 'Boss';
      for (let i = 0; i < floor.entities.length; i++) {
        const e = floor.entities[i];
        if (e.id === floor.bossId && e.enemy) bossName = e.enemy.name;
      }
      this.goalLb.string = `目标：击败 ${bossName} 后下楼`;
    }
  }

  private renderCompanions(): void {
    const ids = this.save.companions;
    const key = ids.join(',');
    if (key === this.companionKey) return;
    this.companionKey = key;
    clearNode(this.companionRow);
    if (!ids.length) return;
    const size = 30;
    const gap = 6;
    const total = ids.length * size + (ids.length - 1) * gap;
    let x = -total / 2 + size / 2;
    for (let i = 0; i < ids.length; i++) {
      this.mkPortrait(this.companionRow, ids[i], size, x, 0);
      x += size + gap;
    }
  }

  private blockText(b: BlockInfo | null): string {
    if (!b) return '走不动';
    if (b.reason === 'edge') return '到边界了';
    if (b.reason === 'wall') return '前面是墙';
    if (b.reason === 'gate') return '联动门未开，先找开关';
    if (b.reason === 'needCard') return `缺${CARD_NAMES[b.need ?? ''] ?? ''}门禁卡`;
    if (b.reason === 'needCompanion') return `需要 ${b.need ? displayName(this.save, this.data, b.need) : '同伴'} 的被动`;
    if (b.reason === 'pushBlocked') return '重箱推不动';
    if (b.reason === 'bossAlive') return 'Boss 未击败，楼梯封锁';
    if (b.reason === 'dead') return 'HP 归零';
    if (b.reason === 'combat') return `打不过：${COMBAT_BLOCK_TEXT[b.need ?? ''] ?? b.need ?? ''}`;
    return '走不动';
  }

  private doMove(dir: Dir, skills?: TowerSkillDef[]): boolean {
    if (!this.ready || !this.playing) return false;
    if (this.ui.modalActive || this.ui.dialogueActive) return false;
    this.lastDir = dir;
    if (!skills) {
      const floor = floorOf(this.data, this.save.floor);
      if (floor) {
        const st = stateOf(this.save, floor.id);
        const nx = this.save.pos.x + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0);
        const ny = this.save.pos.y + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
        const ent = entityAt(floor, st, this.save, nx, ny);
        if (ent && ent.enemy) {
          this.showCombatPreview(ent.enemy, dir);
          return false;
        }
      }
    }
    const use = skills ?? [];
    const r = step(this.save, this.data, dir, use);
    if (!r.moved) {
      this.audio.sfx('click');
      this.ui.toast(this.blockText(r.block));
      return false;
    }
    this.save = r.save;
    this.persist();
    this.refresh();
    this.playEvents(r.events, use);
    if (r.dead) {
      this.ui.modal('你被抬走了', 'HP 归零，本档重来：回到 F11 教学层出生点。', '重开本档', () => this.resetSave());
    }
    return true;
  }

  private showCombatPreview(enemy: EnemyInst, dir: Dir | null): void {
    const stats = computeStats(this.save, this.data);
    const owned = availableSkills(this.save, this.data);
    const plain = previewCombat(this.save, this.data, enemy);
    const combo = bestSkillCombo(stats, enemy, owned);
    const chosen: TowerSkillDef[] = combo.slice();
    this.ui.detail((box, close) => {
      mkLabel(box, enemy.name, 22, T.goldHi, 0, 196, { w: 560, bold: true });
      mkLabel(box, `HP ${enemy.hp}   攻 ${enemy.atk}   防 ${enemy.def}`, 16, T.text, 0, 164, { w: 560 });
      const plainText = plain.canWin
        ? `裸装可胜：损失 HP ${plain.loss}（${plain.turns} 回合）`
        : `裸装不可胜：${COMBAT_BLOCK_TEXT[plain.block ?? ''] ?? plain.block ?? ''}`;
      mkLabel(box, plainText, 15, plain.canWin ? T.green : T.red, 0, 134, { w: 560 });
      const toggles: { btn: Btn; skill: TowerSkillDef }[] = [];
      const resultLb = mkLabel(box, '', 15, T.text, 0, 34, { w: 560 });
      const update = () => {
        const pv = chosen.length ? previewCombat(this.save, this.data, enemy, chosen) : plain;
        if (pv.canWin) {
          resultLb.string = chosen.length
            ? `用技能后：损失 HP ${pv.loss}（${pv.turns} 回合，耗气 ${pv.qiCost}）`
            : '无需技能即可应对';
          resultLb.color = hex(T.green);
        } else {
          resultLb.string = `当前选择不可胜：${COMBAT_BLOCK_TEXT[pv.block ?? ''] ?? pv.block ?? ''}`;
          resultLb.color = hex(T.red);
        }
        for (let i = 0; i < toggles.length; i++) {
          const t = toggles[i];
          const on = chosen.some((s) => s.id === t.skill.id);
          t.btn.face.getComponent(Sprite)!.color = hex(on ? T.goldHi : T.woodBtn);
          t.btn.label.color = hex(on ? T.ink : T.textHi);
        }
      };
      if (owned.length) {
        mkLabel(box, '技能（点选叠加，进攻时结算耗气）', 13, T.textDim, 0, 104, { w: 560 });
        const bw = 108;
        const gap = 8;
        const total = owned.length * bw + (owned.length - 1) * gap;
        let x = -total / 2 + bw / 2;
        for (let i = 0; i < owned.length; i++) {
          const sk = owned[i];
          const btn = mkButton(box, `${sk.name} ${sk.qiCost}气`, bw, 40, x, 68, { size: 12 });
          onBtn(btn, () => {
            const idx = chosen.findIndex((s) => s.id === sk.id);
            if (idx >= 0) chosen.splice(idx, 1);
            else chosen.push(sk);
            update();
          });
          toggles.push({ btn, skill: sk });
          x += bw + gap;
        }
      }
      update();
      mkLabel(box, `当前气力 ${stats.qi}/${stats.qiMax}`, 13, T.textDim, 0, -14, { w: 560 });
      if (dir) {
        const fight = mkButton(box, '进攻', 200, 48, -110, -60, { primary: true });
        onBtn(fight, () => {
          close();
          this.doMove(dir, chosen.slice());
        });
      } else {
        mkLabel(box, '走近一格才能进攻', 14, T.textDim, -110, -60, { w: 220 });
      }
      const back = mkButton(box, '返回', 200, 48, 110, -60);
      onBtn(back, close);
    }, 460);
  }

  private banner(text: string, color: string): void {
    const n = mkNode('banner', this.node, 0, 0, 0, 210);
    mkLabel(n, text, 26, color, 0, 0, { bold: true, outline: 3 });
    const o = opacity(n, 0);
    tween(o)
      .to(0.1, { opacity: 255 })
      .delay(0.7)
      .to(0.3, { opacity: 0 })
      .call(() => n.destroy())
      .start();
  }

  private playEvents(events: TowerEvent[], use: TowerSkillDef[]): void {
    const lines: string[] = [];
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev.type === 'pickup') {
        lines.push(ev.text);
        this.audio.sfx('coin');
        this.map.floatText(ev.at, ev.text, T.green);
      } else if (ev.type === 'combat') {
        lines.push(`击败 ${ev.enemy} · 损失 HP ${ev.loss} · ${ev.turns} 回合`);
        this.audio.sfx('hit');
        this.map.burst(this.save.pos, T.red);
        this.map.floatText(this.save.pos, `-${ev.loss}`, T.red);
        this.map.lunge(this.lastDir);
        if (use.length) this.banner(use.map((s) => s.name).join(' + '), T.goldHi);
      } else if (ev.type === 'levelup') {
        lines.push(`升级 Lv.${ev.level}`);
        this.audio.sfx('win');
        this.banner(`升级 Lv.${ev.level}`, T.goldHi);
      } else if (ev.type === 'hurt') {
        lines.push(`${ev.source === 'thorn' ? '荆棘' : '陷阱'} -${ev.amount} HP`);
        this.audio.sfx('lose');
        this.map.floatText(this.save.pos, `-${ev.amount}`, T.orange);
      } else if (ev.type === 'door') {
        lines.push('门禁卡开门');
        this.audio.sfx('click');
      } else if (ev.type === 'break') {
        lines.push('chaos 撞碎裂纹墙');
        this.audio.sfx('crit');
        this.map.burst(ev.at, T.textDim);
      } else if (ev.type === 'reveal') {
        lines.push('识破幻象 / 陷阱');
        this.audio.sfx('skill');
      } else if (ev.type === 'push') {
        lines.push('推动重箱');
        this.audio.sfx('click');
      } else if (ev.type === 'plate') {
        lines.push('开关触发，联动门打开');
        this.audio.sfx('shield');
      } else if (ev.type === 'rescue') {
        lines.push(`营救 ${displayName(this.save, this.data, ev.companionId)}`);
        this.audio.sfx('win');
        this.banner(`营救 ${displayName(this.save, this.data, ev.companionId)}`, T.green);
      } else if (ev.type === 'stairs') {
        lines.push(`进入 F${ev.floor}`);
        this.banner(`进入 F${ev.floor}`, T.blue);
      } else if (ev.type === 'equip') {
        const e = this.data.equips[ev.id];
        lines.push(`装备 ${e ? e.name : ev.id}`);
        this.audio.sfx('coin');
      } else if (ev.type === 'dead') {
        lines.push('HP 归零');
        this.audio.sfx('death');
      }
    }
    if (lines.length) this.showMsg(lines.slice(-3).join('\n'));
  }

  private showMenu(): void {
    if (!this.ready) return;
    this.ui.detail((box) => {
      mkLabel(box, '菜单', 22, T.goldHi, 0, 225, { w: 560, bold: true });
      const items: { label: string; act: () => void }[] = [
        { label: '装备', act: () => this.showEquip() },
        { label: '背包', act: () => this.showInventory() },
        { label: '同伴', act: () => this.showCompanions() },
        { label: '操作说明', act: () => this.showHelp() },
        { label: '声音 ' + (this.save.muted ? '关' : '开'), act: () => { this.toggleMute(); this.showMenu(); } },
        { label: '重开本档', act: () => this.confirmReset() },
        { label: '返回主界面', act: () => { this.persist(); this.playing = false; this.ui.closeModal(); this.showTitle(); } },
      ];
      let y = 170;
      for (const it of items) {
        const b = mkButton(box, it.label, 260, 46, 0, y, { size: 16 });
        onBtn(b, it.act);
        y -= 54;
      }
      mkLabel(box, '摇杆透明度', 15, T.textDim, 0, -204, { w: 560 });
      const presets = [0.3, 0.6, 0.9];
      for (let i = 0; i < presets.length; i++) {
        const v = presets[i];
        const b = mkButton(box, `${Math.round(v * 100)}%`, 90, 36, (i - 1) * 100, -244, { size: 14 });
        const on = Math.abs(this.save.joystickOpacity - v) < 0.01;
        b.face.getComponent(Sprite)!.color = hex(on ? T.goldHi : T.woodBtn);
        b.label.color = hex(on ? T.ink : T.textHi);
        onBtn(b, () => {
          this.save.joystickOpacity = v;
          this.moveInput.setJoyOpacity(v);
          this.persist();
          this.showMenu();
        });
      }
    }, 584);
  }

  private showEquip(): void {
    this.ui.detail((box) => {
      mkLabel(box, '装备', 22, T.goldHi, 0, 165, { w: 560, bold: true });
      let y = 110;
      for (let i = 0; i < EQUIP_SLOTS.length; i++) {
        const slot: EquipSlot = EQUIP_SLOTS[i];
        const id = this.save.equipment[slot];
        const e = id ? this.data.equips[id] : null;
        mkLabel(box, `${SLOT_NAMES[slot]}：${e ? e.name : '空'}`, 18, T.text, 0, y, { w: 520, align: LEFT });
        if (e) {
          const parts: string[] = [];
          if (e.atk) parts.push('攻+' + e.atk);
          if (e.def) parts.push('防+' + e.def);
          if (e.hpMax) parts.push('HP上限+' + e.hpMax);
          if (e.qiMax) parts.push('气力上限+' + e.qiMax);
          mkLabel(box, parts.join('  '), 14, T.textDim, 0, y - 24, { w: 520, align: LEFT });
        }
        y -= 62;
      }
      mkLabel(box, '拾取装备自动穿戴，同槽替换', 14, T.textDim, 0, y - 6, { w: 520 });
    }, 400);
  }

  private showInventory(): void {
    this.ui.detail((box) => {
      mkLabel(box, '背包', 22, T.goldHi, 0, 175, { w: 560, bold: true });
      const d = this.save.drinks;
      const sup = this.save.supplies;
      const c = this.save.cards;
      mkLabel(box, `奶茶 ${d.tea}（使用 HP+100）`, 17, T.text, -60, 120, { w: 360, align: LEFT });
      const tea = mkButton(box, '喝', 90, 40, 200, 120, { size: 15, disabled: d.tea <= 0 });
      onBtn(tea, () => this.drink('tea'));
      mkLabel(box, `大餐 ${d.meal}（使用 HP+300）`, 17, T.text, -60, 66, { w: 360, align: LEFT });
      const meal = mkButton(box, '吃', 90, 40, 200, 66, { size: 15, disabled: d.meal <= 0 });
      onBtn(meal, () => this.drink('meal'));
      mkLabel(box, `浓咖啡 ${sup.coffee}（攻+2）  劳保护具 ${sup.armor}（防+2）`, 15, T.textDim, 0, 16, { w: 520, align: LEFT });
      mkLabel(box, `便当 ${sup.lunch}（HP上限+50）`, 15, T.textDim, 0, -12, { w: 520, align: LEFT });
      mkLabel(box, `门禁卡 黄${c.yellow} 蓝${c.blue} 红${c.red}`, 15, T.textDim, 0, -40, { w: 520, align: LEFT });
      mkLabel(box, '咖啡 / 护具 / 便当拾取即永久生效', 13, T.textDim, 0, -80, { w: 520 });
    }, 420);
  }

  private drink(kind: 'tea' | 'meal'): void {
    const healed = useDrink(this.save, this.data, kind);
    if (healed <= 0) {
      this.ui.toast('HP 已满或没有库存');
      return;
    }
    this.persist();
    this.refresh();
    this.audio.sfx('coin');
    this.ui.toast(`回复 HP ${healed}`);
    this.showInventory();
  }

  private showCompanions(): void {
    this.ui.detail((box) => {
      mkLabel(box, '同伴', 22, T.goldHi, 0, 195, { w: 560, bold: true });
      const ids = Object.keys(this.data.companions);
      let y = 140;
      let shown = 0;
      for (let i = 0; i < ids.length; i++) {
        const c = this.data.companions[ids[i]];
        if (this.save.companions.indexOf(c.id) < 0) continue;
        shown += 1;
        this.mkPortrait(box, c.id, 44, -230, y - 12);
        mkLabel(box, displayName(this.save, this.data, c.id), 18, T.goldHi, 20, y, { w: 460, align: LEFT, bold: true });
        mkLabel(box, PASSIVE_TEXT[c.passive] ?? c.passive, 14, T.text, 20, y - 24, { w: 460, align: LEFT });
        mkLabel(box, `技能：${c.skill.name}（${c.skill.qiCost} 气）`, 14, T.textDim, 20, y - 46, { w: 460, align: LEFT });
        y -= 84;
      }
      if (shown === 0) mkLabel(box, '尚未营救任何同伴', 16, T.textDim, 0, 100, { w: 520 });
    }, 470);
  }

  private showHelp(): void {
    this.ui.detail((box) => {
      mkLabel(box, '操作说明', 22, T.goldHi, 0, 195, { w: 560, bold: true });
      const lines = [
        '移动：按住左半屏浮现摇杆拖动连走 / 方向键 WASD',
        '撞怪弹出战斗预览，点选技能后进攻',
        '每主动走一步回 1 气力，被挡与滑行不回',
        '技能不常驻：战斗弹窗内点选叠加，结算耗气，命中有飘字与横幅',
        '战争迷雾：走过的区域永久点亮，视野随等级与川宝扩大',
        'F11 教学层全图点亮，收获不带入 F10，可随时跳过',
        '门禁卡开门，裂纹墙靠 chaos，幻象墙靠川宝，密码门靠幻幻',
        '击败本层 Boss 后才能走楼梯下行（教学层除外）',
        '菜单 ≡ 内可调摇杆透明度',
      ];
      let y = 140;
      for (const ln of lines) {
        mkLabel(box, ln, 15, T.text, 0, y, { w: 540, align: LEFT, wrap: true });
        y -= 44;
      }
    }, 470);
  }

  private toggleMute(): void {
    this.save.muted = !this.save.muted;
    this.audio.setMuted(this.save.muted);
    this.persist();
  }

  private doSkipTutorial(): void {
    if (!this.ready || !this.playing) return;
    const next = skipTutorial(this.save, this.data);
    if (!next) {
      this.ui.toast('当前不在教学层');
      return;
    }
    this.save = next;
    this.companionKey = '';
    this.persist();
    this.refresh();
    this.audio.sfx('click');
    this.showMsg('已跳过教学，进入 F10');
    this.ui.toast('教学收获不带入 F10，全新开局');
  }

  private confirmReset(): void {
    this.ui.modal('重开本档', '清空血汗工厂进度，回到 F11 教学层出生点。放置版存档不受影响。', '确认重开', () => this.resetSave());
  }

  private resetSave(): void {
    this.save = defaultSave(this.data);
    this.moveInput.setJoyOpacity(this.save.joystickOpacity);
    this.companionKey = '';
    exploreCurrent(this.save, this.data);
    this.persist();
    this.refresh();
    this.showMsg('已重开，从 F11 教学层出发');
    this.ui.toast('已重开本档');
  }
}
