import {
  _decorator,
  Component,
  Game,
  HorizontalTextAlignment,
  Input,
  JsonAsset,
  Label,
  ResolutionPolicy,
  SpriteFrame,
  Texture2D,
  UITransform,
  game,
  input,
  resources,
  view,
} from 'cc';
import { bossDefeated, entityAt, floorOf, stateOf } from '../../core/floor';
import { buildTowerData } from '../../core/loader';
import { computeStats } from '../../core/progress';
import { previewCombat, step } from '../../core/tower';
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
  EquipDef,
  FloorDef,
  HeroDef,
  Pos,
  TileType,
  TowerEvent,
  TowerGameData,
  TowerSaveData,
} from '../../core/tower-types';
import { createStorage } from '../platform/storage';
import type { StorageAdapter } from '../platform/storage';
import { MapView } from '../view/MapView';
import { MoveInput } from '../view/MoveInput';
import { T, UiKit, mkButton, mkLabel, mkNode, mkRect, onBtn } from '../view/Ui';
import type { Btn } from '../view/Ui';
import { AudioMgr } from './AudioMgr';

const { ccclass } = _decorator;
const LEFT = HorizontalTextAlignment.LEFT;

const COMBAT_BLOCK_TEXT: Record<string, string> = {
  noDamage: '攻击不破防',
  lethal: '预计损失超过当前 HP',
  vampStall: '怪吸血回满，耗不死',
  qi: '气力不足',
  owner: '技能未解锁',
};

const CARD_NAMES: Record<string, string> = { yellow: '黄', blue: '蓝', red: '红' };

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

  private floorLb!: Label;
  private cardLb!: Label;
  private nameLb!: Label;
  private statLb!: Label;
  private qiLb!: Label;
  private goalLb!: Label;
  private msgLb!: Label;
  private muteBtn!: Btn;

  onLoad(): void {
    view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL);
    this.storage = createStorage();
    this.buildRoot();
    this.audio = mkNode('audio', this.node, 0, 0, 0, 0).addComponent(AudioMgr);
    input.on(Input.EventType.TOUCH_START, this.unlockAudio, this);
    game.on(Game.EVENT_HIDE, this.persist, this);
    this.loadAll()
      .then(() => {
        this.save = parseSave(this.storage.get(TOWER_SAVE_KEY), this.data);
        this.ready = true;
        this.boot();
      })
      .catch((err) => console.error('tower resource load failed', err));
  }

  onDestroy(): void {
    this.persist();
    input.off(Input.EventType.TOUCH_START, this.unlockAudio, this);
    game.off(Game.EVENT_HIDE, this.persist, this);
  }

  private unlockAudio(): void {
    if (this.audio) this.audio.unlock();
  }

  private buildRoot(): void {
    const root = this.node;
    root.getComponent(UITransform)!.setContentSize(1280, 720);
    mkRect(root, 1280, 720, 0, 0, T.bgDeep, 'bg');

    const top = mkNode('topbar', root, 1280, 48, 0, 336);
    mkRect(top, 1280, 48, 0, 0, T.bgPanel, 'bg');
    mkLabel(top, '疯狂大熊 · 魔塔', 22, T.goldHi, -510, 0, { w: 260, align: LEFT, bold: true });
    this.floorLb = mkLabel(top, '', 16, T.textHi, -230, 0, { w: 300, align: LEFT });
    this.cardLb = mkLabel(top, '', 15, T.textDim, 90, 0, { w: 300, align: LEFT });
    this.muteBtn = mkButton(top, '声音 开', 120, 36, 560, 0, { size: 15 });
    onBtn(this.muteBtn, () => this.toggleMute());
    mkRect(top, 1280, 2, 0, -24, T.ink, 'line');

    mkRect(root, 660, 660, -310, -24, T.ink, 'mapFrame');
    const mv = mkNode('mapView', root, 624, 624, -310, -24);
    this.map = mv.addComponent(MapView);
    this.moveInput = mv.addComponent(MoveInput);
    this.moveInput.init(this.map, (d) => this.doMove(d), (p) => this.doTap(p));

    const panel = mkNode('panel', root, 560, 672, 360, -24);
    mkRect(panel, 560, 672, 0, 0, T.bgPanel, 'bg');
    this.nameLb = mkLabel(panel, '', 22, T.goldHi, 0, 300, { w: 520, bold: true });
    this.statLb = mkLabel(panel, '', 16, T.text, 0, 262, { w: 520, align: LEFT });
    this.qiLb = mkLabel(panel, '', 14, T.textDim, 0, 232, { w: 520, align: LEFT });
    this.goalLb = mkLabel(panel, '', 15, T.green, 0, 196, { w: 520, align: LEFT });
    this.msgLb = mkLabel(panel, '方向键 / WASD / 滑动 / 点相邻格移动', 14, T.textDim, 0, 120, { w: 520, wrap: true, align: LEFT });
    mkRect(panel, 520, 2, 0, 40, T.ink, 'line');
    mkLabel(panel, '移动', 16, T.goldHi, 0, -40, { w: 520, bold: true });

    const pad: { d: Dir; label: string; x: number; y: number }[] = [
      { d: 'up', label: '↑', x: 0, y: -108 },
      { d: 'down', label: '↓', x: 0, y: -252 },
      { d: 'left', label: '←', x: -72, y: -180 },
      { d: 'right', label: '→', x: 72, y: -180 },
    ];
    for (const p of pad) {
      const b = mkButton(panel, p.label, 72, 72, p.x, p.y, { size: 26 });
      onBtn(b, () => this.doMove(p.d));
    }
    mkLabel(panel, '点怪只看预览，撞怪才结算', 12, T.textDim, -60, -308, { w: 320, align: LEFT });
    const reset = mkButton(panel, '重开本档', 120, 36, 210, -300, { size: 14 });
    onBtn(reset, () => this.confirmReset());

    this.ui = new UiKit(root, 1280, 720);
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
    const [hero, companions, equips, floors] = await Promise.all([
      this.loadJson<HeroDef>('data/hero'),
      this.loadJson<CompanionDef[]>('data/companions'),
      this.loadJson<EquipDef[]>('data/equips'),
      this.loadJson<FloorDef[]>('data/floors'),
    ]);
    this.data = buildTowerData(hero, companions, equips, floors);

    const jobs: Promise<void>[] = [];
    const tiles = this.tileNames();
    for (let i = 0; i < tiles.length; i++) jobs.push(this.loadFrame('tile:' + tiles[i], `tiles/${tiles[i]}/spriteFrame`));
    for (let i = 0; i < FUR_IDS.length; i++) jobs.push(this.loadFrame('hero:body-' + FUR_IDS[i], `sprites/hero/body-${FUR_IDS[i]}/spriteFrame`));
    for (let i = 0; i < HAIR_IDS.length; i++) jobs.push(this.loadFrame('hero:hair-' + HAIR_IDS[i], `sprites/hero/hair-${HAIR_IDS[i]}/spriteFrame`));
    for (let i = 0; i < GENDER_IDS.length; i++) jobs.push(this.loadFrame('hero:gender-' + GENDER_IDS[i], `sprites/hero/gender-${GENDER_IDS[i]}/spriteFrame`));
    const kinds = this.entityKinds();
    for (let i = 0; i < kinds.length; i++) jobs.push(this.loadFrame('ent:' + kinds[i], `sprites/${kinds[i]}/spriteFrame`));
    await Promise.all(jobs);
    await this.audio.load();
    this.map.setFrames(this.frames);
  }

  private boot(): void {
    this.audio.setMuted(this.save.muted);
    this.audio.setMusicOn(this.save.musicOn);
    this.audio.setSfxOn(this.save.sfxOn);
    this.renderMute();
    this.refresh();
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
    this.renderHud(floor);
  }

  private renderHud(floor: FloorDef): void {
    const s = computeStats(this.save, this.data);
    const c = this.save.cards;
    const d = this.save.drinks;
    const sup = this.save.supplies;
    this.floorLb.string = `F${floor.id} ${floor.name}`;
    this.cardLb.string = `门禁卡 黄${c.yellow} 蓝${c.blue} 红${c.red}`;
    this.nameLb.string = displayName(this.save, this.data, 'hero');
    this.statLb.string = `Lv.${this.save.level}  HP ${s.hp}/${s.hpMax}  攻 ${s.atk}  防 ${s.def}`;
    this.qiLb.string = `气力 ${s.qi}/${s.qiMax}  奶茶${d.tea} 大餐${d.meal}  咖啡${sup.coffee} 护具${sup.armor} 便当${sup.lunch}`;
    const st = stateOf(this.save, floor.id);
    if (bossDefeated(floor, st)) {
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

  private renderMute(): void {
    this.muteBtn.label.string = this.save.muted ? '声音 关' : '声音 开';
  }

  private toggleMute(): void {
    this.save.muted = !this.save.muted;
    this.audio.setMuted(this.save.muted);
    this.persist();
    this.renderMute();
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

  private doMove(dir: Dir): void {
    if (!this.ready) return;
    const r = step(this.save, this.data, dir);
    if (!r.moved) {
      this.audio.sfx('click');
      this.ui.toast(this.blockText(r.block));
      return;
    }
    this.save = r.save;
    this.persist();
    this.refresh();
    this.playEvents(r.events);
    if (r.dead) {
      this.ui.modal('你被抬走了', 'HP 归零，本档重来：回到 F10 出生点。', '重开本档', () => this.resetSave());
    }
  }

  private doTap(p: Pos): void {
    if (!this.ready) return;
    const floor = floorOf(this.data, this.save.floor);
    if (!floor) return;
    const dx = p.x - this.save.pos.x;
    const dy = p.y - this.save.pos.y;
    if (Math.abs(dx) + Math.abs(dy) !== 1) {
      this.ui.toast('只能走相邻一格，远处用滑动或方向键');
      return;
    }
    const st = stateOf(this.save, floor.id);
    const ent = entityAt(floor, st, this.save, p.x, p.y);
    if (ent && ent.enemy) {
      const r = previewCombat(this.save, this.data, ent.enemy);
      this.ui.toast(r.canWin
        ? `${ent.enemy.name}：可战胜，预计损失 HP ${r.loss}（${r.turns} 回合）`
        : `${ent.enemy.name}：不可战胜 · ${COMBAT_BLOCK_TEXT[r.block ?? ''] ?? r.block ?? ''}`);
      return;
    }
    const dir: Dir = dx === 1 ? 'right' : dx === -1 ? 'left' : dy === 1 ? 'down' : 'up';
    this.doMove(dir);
  }

  private playEvents(events: TowerEvent[]): void {
    const lines: string[] = [];
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev.type === 'pickup') {
        lines.push(ev.text);
        this.audio.sfx('coin');
      } else if (ev.type === 'combat') {
        lines.push(`击败 ${ev.enemy} · 损失 HP ${ev.loss} · ${ev.turns} 回合`);
        this.audio.sfx('hit');
      } else if (ev.type === 'levelup') {
        lines.push(`升级 Lv.${ev.level}`);
        this.audio.sfx('win');
      } else if (ev.type === 'hurt') {
        lines.push(`${ev.source === 'thorn' ? '荆棘' : '陷阱'} -${ev.amount} HP`);
        this.audio.sfx('lose');
      } else if (ev.type === 'door') {
        lines.push('门禁卡开门');
        this.audio.sfx('click');
      } else if (ev.type === 'break') {
        lines.push('chaos 撞碎裂纹墙');
        this.audio.sfx('crit');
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
      } else if (ev.type === 'stairs') {
        lines.push(`进入 F${ev.floor}`);
      } else if (ev.type === 'equip') {
        const e = this.data.equips[ev.id];
        lines.push(`装备 ${e ? e.name : ev.id}`);
        this.audio.sfx('coin');
      } else if (ev.type === 'dead') {
        lines.push('HP 归零');
        this.audio.sfx('death');
      }
    }
    this.msgLb.string = lines.length ? lines.slice(-4).join('\n') : '移动';
  }

  private confirmReset(): void {
    this.ui.modal('重开本档', '清空魔塔进度，回到 F10 出生点。放置版存档不受影响。', '确认重开', () => this.resetSave());
  }

  private resetSave(): void {
    this.save = defaultSave(this.data);
    this.persist();
    this.refresh();
    this.msgLb.string = '已重开，从 F10 出生点出发';
    this.ui.toast('已重开本档');
  }
}
