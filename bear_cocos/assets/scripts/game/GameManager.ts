import {
  _decorator,
  Component,
  Game,
  HorizontalTextAlignment,
  Input,
  JsonAsset,
  Label,
  Layout,
  Node,
  ResolutionPolicy,
  Sprite,
  SpriteFrame,
  Texture2D,
  UITransform,
  game,
  input,
  resources,
  view,
} from 'cc';
import { simulateBattle } from '../../core/battle';
import { buyBear, isUnlocked, reconcileUnlocks, setActive, unlockOnClear, unlockText } from '../../core/collection';
import { LEVEL_CAP, offlineGold, powerScore, soloStats, statsAtLevel, upgradeCost } from '../../core/growth';
import { buildGameData } from '../../core/loader';
import { SAVE_KEY, customName, levelOf, parseSave } from '../../core/save';
import type { BearDef, BattleResult, EnemyDef, GameData, SaveData, StageDef, StoryLine, TeamMember } from '../../core/types';
import { createStorage } from '../platform/storage';
import type { StorageAdapter } from '../platform/storage';
import { BattleView } from '../view/BattleView';
import { T, UiKit, clearNode, clickedThisFrame, hex, mkButton, mkLabel, mkNode, mkRect, mkScroll, onBtn, setBtnEnabled } from '../view/Ui';
import type { Btn, Scroll } from '../view/Ui';
import { AudioMgr } from './AudioMgr';

const { ccclass } = _decorator;

const SETTINGS_KEY = 'crazy_big_bear_settings_v1';
const LEFT = HorizontalTextAlignment.LEFT;
const RIGHT = HorizontalTextAlignment.RIGHT;

const SPRITES = [
  'bat', 'black', 'blackbear', 'boar', 'brown', 'panda',
  'polar', 'sloth', 'spectacled', 'sun', 'wolf', 'wolfking',
];

const ROLE_NAMES: Record<string, string> = {
  tank: '坦克', bruiser: '战士', healer: '治疗', ranger: '射手', mage: '法师', support: '辅助',
};

const SPECIES_NAMES: Record<string, string> = {
  brown: '棕熊', panda: '大熊猫', polar: '北极熊', black: '亚洲黑熊',
  sun: '马来熊', sloth: '懒熊', spectacled: '眼镜熊',
};

const BIOME_NAMES: Record<string, string> = {
  forest: '森林', thicket: '灌木', river: '溪谷', mist: '迷雾', outpost: '哨卡',
  swamp: '沼泽', thorns: '荆棘', cliff: '风崖', hive: '蜂巢', golden: '金巢',
};

const BIOME_COLORS: Record<string, string> = {
  forest: '#4A8E5F', thicket: '#3E7D52', river: '#5A8E6F', mist: '#6B7866', outpost: '#7A7A6A',
  swamp: '#3E5A3E', thorns: '#5A4A5A', cliff: '#7A8A98', hive: '#B8922A', golden: '#D8B54A',
};

type Tab = 'map' | 'roster' | 'upgrade' | 'settings';

const TABS: { key: Tab; label: string }[] = [
  { key: 'map', label: '地图' },
  { key: 'roster', label: '图鉴' },
  { key: 'upgrade', label: '升级' },
  { key: 'settings', label: '设置' },
];

@ccclass('GameManager')
export class GameManager extends Component {
  private storage!: StorageAdapter;
  private data!: GameData;
  private save!: SaveData;
  private settings = { musicOn: true, sfxOn: true };
  private frames: Record<string, SpriteFrame> = {};
  private audio!: AudioMgr;
  private view!: BattleView;
  private ui!: UiKit;

  private goldLb!: Label;
  private stageLb!: Label;
  private muteBtn!: Btn;
  private chipBorder!: Node;
  private chipLb!: Label;
  private statusLb!: Label;
  private speedBtn!: Btn;
  private challengeBtn!: Btn;
  private panelScroll!: Scroll;
  private tabBtns = new Map<Tab, Btn>();

  private panelTab: Tab = 'map';
  private farmDelay = -1;
  private challenging = false;
  private ready = false;

  onLoad(): void {
    if (!this.enabled) return;
    view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL);
    this.storage = createStorage();
    this.save = parseSave(this.storage.get(SAVE_KEY));
    this.loadSettings();
    this.buildRoot();
    this.audio = mkNode('audio', this.node, 0, 0, 0, 0).addComponent(AudioMgr);
    input.on(Input.EventType.TOUCH_START, this.unlockAudio, this);
    game.on(Game.EVENT_HIDE, this.persist, this);
    this.loadAll()
      .then(() => {
        this.ready = true;
        this.boot();
      })
      .catch((err) => console.error('resource load failed', err));
  }

  onDestroy(): void {
    this.persist();
    input.off(Input.EventType.TOUCH_START, this.unlockAudio, this);
    game.off(Game.EVENT_HIDE, this.persist, this);
  }

  update(dt: number): void {
    if (this.farmDelay > 0) {
      this.farmDelay -= dt * 1000;
      if (this.farmDelay <= 0) {
        this.farmDelay = -1;
        this.startFarm();
      }
    }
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
    mkLabel(top, '疯狂大熊', 22, T.goldHi, -540, 0, { w: 200, align: LEFT, bold: true });
    this.goldLb = mkLabel(top, '', 18, T.gold, -300, 0, { w: 180, align: LEFT, bold: true });
    this.stageLb = mkLabel(top, '', 15, T.textDim, -60, 0, { w: 400, align: LEFT });
    this.muteBtn = mkButton(top, '声音 开', 120, 36, 560, 0, { size: 15 });
    onBtn(this.muteBtn, () => this.toggleMute());
    mkRect(top, 1280, 2, 0, -24, T.ink, 'line');

    mkRect(root, 944, 620, -170, 4, T.ink, 'battleFrame');
    const bv = mkNode('battleView', root, 940, 616, -170, 4);
    this.view = bv.addComponent(BattleView);

    const bar = mkNode('battleBar', root, 940, 56, -170, -332);
    mkRect(bar, 940, 56, 0, 0, T.bgPanel, 'bg');
    const chip = mkNode('chip', bar, 250, 40, -330, 0);
    this.chipBorder = mkRect(chip, 250, 40, 0, 0, T.gold, 'border');
    mkRect(chip, 246, 36, 0, 0, T.bgCard, 'inner');
    this.chipLb = mkLabel(chip, '', 15, T.textHi, 0, 0, { w: 236, bold: true });
    this.statusLb = mkLabel(bar, '准备战斗', 16, T.text, -70, 0, { w: 260, align: LEFT });
    this.speedBtn = mkButton(bar, '速度 x1', 100, 40, 150, 0, { size: 15 });
    onBtn(this.speedBtn, () => this.cycleSpeed());
    this.challengeBtn = mkButton(bar, '挑战', 250, 40, 330, 0, { primary: true, size: 15 });
    onBtn(this.challengeBtn, () => this.challenge());
    this.view.setStatus(this.statusLb);
    this.view.setSfx((n) => this.audio.sfx(n));

    const panel = mkNode('panel', root, 340, 672, 470, -24);
    mkRect(panel, 340, 672, 0, 0, T.bgPanel, 'bg');
    TABS.forEach((t, i) => {
      const b = mkButton(panel, t.label, 78, 36, -126 + i * 84, 312, { size: 15 });
      onBtn(b, () => this.setTab(t.key));
      this.tabBtns.set(t.key, b);
    });
    this.panelScroll = mkScroll(panel, 340, 616, 0, -28);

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

  private loadFrame(name: string): Promise<void> {
    return new Promise<void>((resolve) => {
      resources.load(`sprites/${name}/spriteFrame`, SpriteFrame, (err, sf) => {
        if (err || !sf) {
          console.error('sprite load failed', name, err);
          resolve();
          return;
        }
        const tex = sf.texture as Texture2D;
        if (tex && tex.setFilters) tex.setFilters(Texture2D.Filter.NEAREST, Texture2D.Filter.NEAREST);
        this.frames[name] = sf;
        resolve();
      });
    });
  }

  private async loadAll(): Promise<void> {
    const [bears, enemies, stages, story] = await Promise.all([
      this.loadJson<BearDef[]>('data/bears'),
      this.loadJson<EnemyDef[]>('data/enemies'),
      this.loadJson<StageDef[]>('data/stages'),
      this.loadJson<Record<string, StoryLine[]>>('data/story'),
    ]);
    this.data = buildGameData(bears, enemies, stages, story);
    await Promise.all(SPRITES.map((n) => this.loadFrame(n)));
    await this.audio.load();
    this.view.setFrames(this.frames);
  }

  private loadSettings(): void {
    try {
      const d = JSON.parse(this.storage.get(SETTINGS_KEY) || '{}');
      this.settings.musicOn = d.musicOn !== false;
      this.settings.sfxOn = d.sfxOn !== false;
    } catch {
      this.settings = { musicOn: true, sfxOn: true };
    }
  }

  private persistSettings(): void {
    this.storage.set(SETTINGS_KEY, JSON.stringify(this.settings));
  }

  private persist(): void {
    if (!this.save) return;
    this.save.lastSeen = Date.now();
    this.storage.set(SAVE_KEY, JSON.stringify(this.save));
  }

  private farmStage(): StageDef {
    const n = Math.min(Math.max(this.save.progress, 1), this.data.stages.length);
    return this.data.stages[n - 1];
  }

  private isBoss(s: StageDef): boolean {
    return s.waves.some((w) => w.some((e) => this.data.enemies[e.id]?.kind === 'wolfking'));
  }

  private activeMember(): TeamMember {
    return { bearId: this.save.activeBear, level: levelOf(this.save, this.save.activeBear) };
  }

  private seed(): number {
    return (Math.random() * 0x7fffffff) | 0;
  }

  private nameFor(id: string): string {
    return customName(this.save, id) ?? this.data.bears[id]?.name ?? id;
  }

  private displayNames(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const id of Object.keys(this.data.bears)) out[id] = this.nameFor(id);
    return out;
  }

  private withNames(result: BattleResult): BattleResult {
    for (const u of result.units) {
      if (u.side === 'ally') u.name = this.nameFor(u.id);
    }
    return result;
  }

  private storyLines(key: string): StoryLine[] {
    const lines = this.data.story[key] ?? [];
    const renames = Object.keys(this.data.bears)
      .map((id) => ({ canon: this.data.bears[id].name, custom: customName(this.save, id) }))
      .filter((r) => r.custom);
    if (!renames.length) return lines;
    return lines.map((l) => {
      let speaker = l.speaker;
      let text = l.text;
      for (const r of renames) {
        if (speaker === r.canon) speaker = r.custom!;
        text = text.split(r.canon).join(r.custom!);
      }
      return { speaker, text };
    });
  }

  private boot(): void {
    reconcileUnlocks(this.save, this.data);
    this.audio.setMuted(this.save.muted);
    this.audio.setMusicOn(this.settings.musicOn);
    this.audio.setSfxOn(this.settings.sfxOn);
    this.audio.setScene('title', false);
    this.view.setSpeed(this.save.speed);
    this.renderMute();
    this.renderTopbar();
    this.renderBattleBar();
    this.renderTabs();
    this.renderPanel();

    const elapsed = Date.now() - this.save.lastSeen;
    const gain = offlineGold(this.farmStage().reward.gold, elapsed);
    const intro = () => {
      if (!this.save.storySeen.includes('1-pre')) {
        this.save.storySeen.push('1-pre');
        this.persist();
        this.ui.dialoguePlay(this.storyLines('1-pre'), () => this.startFarm());
      } else {
        this.startFarm();
      }
    };
    if (gain > 0 && elapsed > 90000) {
      this.save.gold += gain;
      this.persist();
      this.renderTopbar();
      const mins = Math.floor(Math.min(elapsed / 60000, 480));
      this.ui.modal('离线收益', `离开的 ${mins} 分钟里，小熊们挂机赚到了 ${gain} 金币。`, '收下', intro);
    } else {
      intro();
    }
  }

  private stopFarm(): void {
    this.farmDelay = -1;
    this.view.stop();
  }

  private startFarm(): void {
    if (this.challenging || !this.ready) return;
    const stage = this.farmStage();
    this.audio.setScene(stage.biome, false);
    const result = this.withNames(simulateBattle(this.activeMember(), stage, this.data, this.seed()));
    this.view.play(result, this.save.speed, () => {
      this.save.gold += stage.reward.gold;
      this.audio.sfx('coin');
      this.persist();
      this.renderTopbar();
      this.farmDelay = 1500 / this.save.speed;
    }, stage.biome);
  }

  private challenge(): void {
    if (!this.ready) return;
    const n = this.save.progress + 1;
    if (n > this.data.stages.length) {
      this.ui.toast('第一章已通关');
      return;
    }
    this.stopFarm();
    this.challenging = true;
    this.audio.unlock();
    const stage = this.data.stages[n - 1];
    this.audio.setScene(this.isBoss(stage) ? 'boss' : stage.biome, true);
    this.renderBattleBar();

    const run = () => {
      const result = this.withNames(simulateBattle(this.activeMember(), stage, this.data, this.seed()));
      this.statusLb.string = `挑战 · 第${n}关 ${stage.name}`;
      this.view.play(result, this.save.speed, () => {
        this.challenging = false;
        if (result.win) {
          this.save.progress = n;
          const newly = unlockOnClear(this.save, this.data, n);
          const bonus = stage.reward.gold * 3;
          this.save.gold += bonus;
          this.audio.sfx('coin');
          this.persist();
          this.renderTopbar();
          this.renderBattleBar();
          this.renderPanel();
          if (newly.length) this.ui.toast(`解锁新熊：${newly.map((id) => this.data.bears[id].name).join('、')}`);
          const postKey = `${n}-post`;
          if (this.data.story[postKey] && !this.save.storySeen.includes(postKey)) {
            this.save.storySeen.push(postKey);
            this.persist();
            this.ui.dialoguePlay(this.storyLines(postKey), () => {
              this.ui.toast(`首通奖励 +${bonus} 金币`);
              this.startFarm();
            });
          } else {
            this.ui.toast(`通关！首通奖励 +${bonus} 金币`);
            this.startFarm();
          }
        } else {
          this.ui.toast('战败了，去升级小熊再来挑战');
          this.renderBattleBar();
          this.startFarm();
        }
      }, stage.biome);
    };

    const preKey = `${n}-pre`;
    if (this.data.story[preKey] && !this.save.storySeen.includes(preKey)) {
      this.save.storySeen.push(preKey);
      this.persist();
      this.ui.dialoguePlay(this.storyLines(preKey), run);
    } else {
      run();
    }
  }

  private cycleSpeed(): void {
    const steps = [1, 2, 4];
    this.save.speed = steps[(steps.indexOf(this.save.speed) + 1) % steps.length];
    this.view.setSpeed(this.save.speed);
    this.persist();
    this.renderBattleBar();
    if (this.panelTab === 'settings') this.renderPanel();
  }

  private toggleMute(): void {
    this.save.muted = !this.save.muted;
    this.audio.setMuted(this.save.muted);
    this.persist();
    this.renderMute();
    if (this.panelTab === 'settings') this.renderPanel();
  }

  private doSetActive(id: string): void {
    if (!setActive(this.save, id)) return;
    this.persist();
    this.ui.toast(`出战：${this.nameFor(id)}`);
    this.renderPanel();
    this.renderBattleBar();
  }

  private doBuy(id: string): void {
    if (!buyBear(this.save, this.data, id)) {
      this.ui.toast('金币不足');
      return;
    }
    this.persist();
    this.audio.sfx('coin');
    this.ui.toast(`已购买：${this.data.bears[id].name}`);
    this.renderPanel();
    this.renderTopbar();
  }

  private doUpgrade(id: string): void {
    const lv = levelOf(this.save, id);
    const cost = upgradeCost(lv);
    if (lv >= LEVEL_CAP) return;
    if (this.save.gold < cost) {
      this.ui.toast('金币不足');
      return;
    }
    this.save.gold -= cost;
    this.save.levels[id] = lv + 1;
    this.persist();
    this.renderPanel();
    this.renderTopbar();
    this.renderBattleBar();
    this.ui.toast(`${this.nameFor(id)} 升到 Lv.${lv + 1}`);
  }

  private doRename(id: string): void {
    this.ui.nameInput(`给${this.data.bears[id].name}改名`, this.nameFor(id), (v) => {
      const t = v.trim().slice(0, 8);
      if (t) {
        this.save.names[id] = t;
        this.ui.toast(`名字已保存：${t}`);
      } else {
        delete this.save.names[id];
        this.ui.toast('已恢复默认名');
      }
      this.persist();
      this.renderPanel();
      this.renderBattleBar();
    });
  }

  private renderMute(): void {
    this.muteBtn.label.string = this.save.muted ? '声音 关' : '声音 开';
  }

  private renderTopbar(): void {
    this.goldLb.string = `金币 ${this.save.gold}`;
    const s = this.farmStage();
    this.stageLb.string = `挂机中 · 第${s.id}关 ${s.name}`;
  }

  private renderBattleBar(): void {
    const b = this.data.bears[this.save.activeBear];
    this.chipLb.string = `出战 ${this.nameFor(this.save.activeBear)} Lv.${levelOf(this.save, this.save.activeBear)}`;
    if (b) this.chipBorder.getComponent(Sprite)!.color = hex(b.color);
    this.speedBtn.label.string = `速度 x${this.save.speed}`;
    const next = this.save.progress + 1;
    this.challengeBtn.label.string = next <= this.data.stages.length
      ? `挑战第${next}关 ${this.data.stages[next - 1].name}`
      : '第一章已通关';
    setBtnEnabled(this.challengeBtn, next <= this.data.stages.length && !this.challenging);
  }

  private renderTabs(): void {
    for (const [k, b] of this.tabBtns) {
      const on = k === this.panelTab;
      b.face.getComponent(Sprite)!.color = hex(on ? T.gold : T.woodBtn);
      b.label.color = hex(on ? T.ink : T.textHi);
    }
  }

  private setTab(t: Tab): void {
    this.panelTab = t;
    this.renderTabs();
    this.renderPanel();
  }

  private portrait(parent: Node, kind: string, size: number, x: number, y: number): void {
    const n = mkNode('portrait', parent, size, size, x, y);
    const sp = n.addComponent(Sprite);
    sp.sizeMode = Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = this.frames[kind] ?? this.frames.brown ?? null;
  }

  private panelRow(h: number, color: string): Node {
    return mkRect(this.panelScroll.content, 324, h, 0, 0, color, 'row');
  }

  private panelHead(title: string, extra: string): void {
    const head = mkNode('head', this.panelScroll.content, 324, 32, 0, 0);
    mkLabel(head, title, 18, T.goldHi, -52, 0, { w: 220, align: LEFT, bold: true });
    mkLabel(head, extra, 14, T.textDim, 110, 0, { w: 104, align: RIGHT });
  }

  private renderPanel(): void {
    if (!this.ready) return;
    clearNode(this.panelScroll.content);
    if (this.panelTab === 'map') this.renderMap();
    else if (this.panelTab === 'roster') this.renderRoster();
    else if (this.panelTab === 'upgrade') this.renderUpgrade();
    else this.renderSettings();
    this.scheduleOnce(() => {
      this.panelScroll.content.getComponent(Layout)?.updateLayout();
      this.panelScroll.sv.scrollToTop(0);
    }, 0);
  }

  private renderMap(): void {
    const stages = this.data.stages;
    this.panelHead('地图 · 第一章', `${Math.min(this.save.progress, stages.length)}/${stages.length}`);
    for (const s of stages) {
      const state = s.id <= this.save.progress ? 'cleared' : s.id === this.save.progress + 1 ? 'current' : 'locked';
      const row = this.panelRow(64, state === 'current' ? T.bgCardHi : T.bgCard);
      mkRect(row, 14, 14, -146, 0, BIOME_COLORS[s.biome] ?? '#4A8E5F', 'dot');
      mkLabel(row, `第${s.id}关 ${s.name}`, 16, state === 'locked' ? T.textDim : T.textHi, -24, 12, { w: 200, align: LEFT, bold: true });
      mkLabel(row, `${BIOME_NAMES[s.biome] ?? s.biome} · ${s.waves.length} 波`, 13, T.textDim, -24, -12, { w: 200, align: LEFT });
      mkLabel(row, state === 'cleared' ? '已通' : state === 'current' ? '当前' : '锁定', 14,
        state === 'cleared' ? T.green : state === 'current' ? T.goldHi : T.textDim, 126, 0, { w: 60, align: RIGHT, bold: true });
      row.on(Node.EventType.TOUCH_END, () => {
        if (clickedThisFrame()) return;
        this.showStagePreview(s, state);
      });
    }
  }

  private renderRoster(): void {
    const bears = Object.values(this.data.bears);
    const names = this.displayNames();
    this.panelHead('图鉴 · 出战', `${this.save.unlocked.length}/${bears.length}`);
    for (const b of bears) {
      const owned = isUnlocked(this.save, b.id);
      const active = b.id === this.save.activeBear;
      const row = this.panelRow(108, active ? T.bgCardHi : T.bgCard);
      this.portrait(row, b.species, 48, -130, 10);
      mkLabel(row, owned ? names[b.id] : '？？？', 16, owned ? T.textHi : T.textDim, -16, 34, { w: 180, align: LEFT, bold: true });
      mkLabel(row, SPECIES_NAMES[b.species] ?? b.species, 13, T.textDim, -16, 14, { w: 180, align: LEFT });
      if (owned) {
        const s = statsAtLevel(b.base, levelOf(this.save, b.id));
        mkLabel(row, `战力 ${powerScore(s)}`, 13, T.gold, -26, -8, { w: 140, align: LEFT });
        if (active) {
          mkLabel(row, '出战中', 14, T.green, 104, -28, { w: 104, bold: true });
        } else {
          const use = mkButton(row, '设为出战', 104, 34, 104, -28, { size: 14 });
          onBtn(use, () => this.doSetActive(b.id));
        }
      } else {
        mkLabel(row, unlockText(b), 13, T.textDim, -26, -8, { w: 140, align: LEFT });
        if (b.unlock.type === 'shop') {
          const buy = mkButton(row, `购买 ${b.unlock.cost}币`, 104, 34, 104, -28, { size: 13, disabled: this.save.gold < b.unlock.cost });
          onBtn(buy, () => this.doBuy(b.id));
        }
      }
      row.on(Node.EventType.TOUCH_END, () => {
        if (clickedThisFrame()) return;
        this.openDetail(b.id);
      });
    }
  }

  private renderUpgrade(): void {
    const names = this.displayNames();
    const bears = Object.values(this.data.bears).filter((b) => isUnlocked(this.save, b.id));
    this.panelHead('升级小熊', `金币 ${this.save.gold}`);
    for (const b of bears) {
      const lv = levelOf(this.save, b.id);
      const s = statsAtLevel(b.base, lv);
      const row = this.panelRow(72, T.bgCard);
      this.portrait(row, b.species, 40, -134, 0);
      mkLabel(row, `${names[b.id]}  Lv.${lv}`, 15, T.textHi, -29, 14, { w: 160, align: LEFT, bold: true });
      mkLabel(row, `生命${s.hp} 攻击${s.atk} 防御${s.def} 速度${s.spd}`, 12, T.textDim, -29, -10, { w: 160, align: LEFT });
      const cost = upgradeCost(lv);
      const btn = mkButton(row, lv >= LEVEL_CAP ? '已满级' : `升级 ${cost}币`, 96, 36, 108, 0, {
        size: 13,
        disabled: lv >= LEVEL_CAP || this.save.gold < cost,
      });
      onBtn(btn, () => this.doUpgrade(b.id));
    }
  }

  private renderSettings(): void {
    this.panelHead('设置', '');
    const toggle = (label: string, on: boolean, cb: () => void) => {
      const row = this.panelRow(52, T.bgCard);
      mkLabel(row, label, 16, T.textHi, -70, 0, { w: 160, align: LEFT });
      const b = mkButton(row, on ? '开' : '关', 80, 36, 110, 0, { size: 15, primary: on });
      onBtn(b, cb);
    };
    toggle('音乐', this.settings.musicOn, () => {
      this.settings.musicOn = !this.settings.musicOn;
      this.audio.setMusicOn(this.settings.musicOn);
      this.persistSettings();
      this.renderPanel();
    });
    toggle('音效', this.settings.sfxOn, () => {
      this.settings.sfxOn = !this.settings.sfxOn;
      this.audio.setSfxOn(this.settings.sfxOn);
      this.persistSettings();
      this.renderPanel();
    });
    toggle('总静音', this.save.muted, () => this.toggleMute());

    const row = this.panelRow(52, T.bgCard);
    mkLabel(row, '默认速度', 16, T.textHi, -70, 0, { w: 160, align: LEFT });
    [1, 2, 4].forEach((s, i) => {
      const b = mkButton(row, `x${s}`, 52, 36, 18 + i * 58, 0, { size: 14, primary: this.save.speed === s });
      onBtn(b, () => {
        this.save.speed = s;
        this.view.setSpeed(s);
        this.persist();
        this.renderBattleBar();
        this.renderPanel();
      });
    });

    const note = mkNode('note', this.panelScroll.content, 324, 76, 0, 0);
    mkLabel(note, '音乐/音效分离关闭互不影响；总静音覆盖全部。速度即时生效并存档。', 13, T.textDim, 0, 0, { w: 308, wrap: true, align: LEFT });
  }

  private showStagePreview(stage: StageDef, state: string): void {
    this.ui.detail((box) => {
      mkLabel(box, `第${stage.id}关 ${stage.name}`, 24, T.goldHi, 0, 150, { w: 520, bold: true });
      mkLabel(box, `${BIOME_NAMES[stage.biome] ?? stage.biome} · 奖励 ${stage.reward.gold} 金币`, 15, T.textDim, 0, 116, { w: 520 });
      stage.waves.forEach((wave, i) => {
        const counts = new Map<string, { n: number; level: number }>();
        for (const e of wave) {
          const cur = counts.get(e.id) ?? { n: 0, level: e.level };
          cur.n++;
          counts.set(e.id, cur);
        }
        const line = Array.from(counts.entries())
          .map(([id, c]) => `${this.data.enemies[id]?.name ?? id}×${c.n} Lv.${c.level}`)
          .join('、');
        mkLabel(box, `第${i + 1}波：${line}`, 15, T.text, 0, 76 - i * 30, { w: 540, align: LEFT });
      });
      if (state === 'current') {
        const btn = mkButton(box, '挑战此关', 220, 48, 0, -130, { primary: true });
        onBtn(btn, () => {
          this.ui.closeModal();
          this.challenge();
        });
      } else {
        mkLabel(box, state === 'cleared' ? '已通关，可挂机刷金币' : '通关上一关后解锁', 15, T.textDim, 0, -130, { w: 520 });
      }
    }, 380);
  }

  private openDetail(id: string): void {
    const b = this.data.bears[id];
    if (!b) return;
    const owned = isUnlocked(this.save, id);
    const lv = levelOf(this.save, id);
    const name = this.nameFor(id);
    const isActive = this.save.activeBear === id;
    this.ui.detail((box) => {
      this.portrait(box, b.species, 72, -230, 150);
      mkLabel(box, owned ? name : '？？？', 24, T.textHi, 30, 172, { w: 380, align: LEFT, bold: true });
      if (owned && name !== b.name) mkLabel(box, `原名 ${b.name}`, 13, T.textDim, 30, 148, { w: 380, align: LEFT });
      mkLabel(box, `${SPECIES_NAMES[b.species] ?? b.species} · ${ROLE_NAMES[b.role] ?? b.role}`, 14, T.textDim, 30, 126, { w: 380, align: LEFT });
      mkLabel(box, b.desc, 14, T.text, 0, 88, { w: 540, wrap: true, align: LEFT });
      if (owned) {
        const cur = statsAtLevel(b.base, lv);
        const nxt = statsAtLevel(b.base, Math.min(LEVEL_CAP, lv + 1));
        const solo = soloStats(cur);
        mkLabel(box, `属性 Lv.${lv} · 战力 ${powerScore(cur)}`, 15, T.goldHi, 0, 52, { w: 540, align: LEFT, bold: true });
        const rows: [string, number, number][] = [
          ['生命', cur.hp, nxt.hp], ['攻击', cur.atk, nxt.atk], ['防御', cur.def, nxt.def], ['速度', cur.spd, nxt.spd],
        ];
        rows.forEach(([label, c, n], i) => {
          mkLabel(box, `${label} ${c}${lv < LEVEL_CAP ? ` → ${n}` : ''}`, 14, T.text, 0, 26 - i * 22, { w: 540, align: LEFT });
        });
        mkLabel(box, `出战强化 生命${solo.hp} 攻击${solo.atk} 速度${solo.spd}（波间回 30%）`, 13, T.green, 0, -64, { w: 540, wrap: true, align: LEFT });
        mkLabel(box, `${b.skill.name}（每 ${b.skill.charge} 次行动）`, 15, T.goldHi, 0, -96, { w: 540, align: LEFT, bold: true });
        mkLabel(box, b.skill.desc, 13, T.textDim, 0, -120, { w: 540, wrap: true, align: LEFT });
        const use = mkButton(box, isActive ? '出战中' : '设为出战', 200, 46, -110, -180, { primary: true, disabled: isActive });
        onBtn(use, () => {
          this.ui.closeModal();
          this.doSetActive(b.id);
        });
        const rename = mkButton(box, '改名', 160, 46, 110, -180);
        onBtn(rename, () => {
          this.ui.closeModal();
          this.doRename(b.id);
        });
      } else {
        mkLabel(box, unlockText(b), 16, T.textDim, 0, 40, { w: 540, wrap: true });
        if (b.unlock.type === 'shop') {
          const buy = mkButton(box, `购买 ${b.unlock.cost} 金币`, 240, 48, 0, -180, { primary: true, disabled: this.save.gold < b.unlock.cost });
          onBtn(buy, () => {
            this.ui.closeModal();
            this.doBuy(b.id);
          });
        }
      }
    }, 460);
  }
}
