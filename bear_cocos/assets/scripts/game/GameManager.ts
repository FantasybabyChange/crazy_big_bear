// GameManager — 游戏主控制器
// 替代 preview/main.ts，挂载在 Cocos 场景根节点上
// 负责：初始化数据、管理存档、驱动挂机/挑战循环

import { _decorator, Component, Node, Label, Button, Sprite, AudioSource, Prefab, instantiate, Canvas, UITransform, Color, Layers } from 'cc';
import { simulateBattle } from '../core/battle';
import { offlineGold, upgradeCost, levelOf } from '../core/growth';
import { buildGameData } from '../core/loader';
import { parseSave, SAVE_KEY, customName } from '../core/save';
import { buyBear, isUnlocked, reconcileUnlocks, setActive, unlockOnClear } from '../core/collection';
import type { BearDef, BattleResult, EnemyDef, GameData, SaveData, StageDef, StoryLine, TeamMember } from '../core/types';
import { createStorage, StorageAdapter } from '../platform/storage';

const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
  @property(Label)
  goldLabel: Label = null!;

  @property(Label)
  stageLabel: Label = null!;

  @property(Label)
  statusLabel: Label = null!;

  @property(Button)
  challengeButton: Button = null!;

  @property(Button)
  speedButton: Button = null!;

  @property(AudioSource)
  musicSource: AudioSource = null!;

  @property(AudioSource)
  sfxSource: AudioSource = null!;

  private storage!: StorageAdapter;
  private data!: GameData;
  private save!: SaveData;
  private settings = { musicOn: true, sfxOn: true };
  private farmTimer = 0;
  private challenging = false;

  // 数据 JSON — 在 Cocos 中通过 resources.load 或直接 import
  // 这里用占位符，实际从 assets/scripts/data/ 导入
  private bearsRaw: BearDef[] = [];
  private enemiesRaw: EnemyDef[] = [];
  private stagesRaw: StageDef[] = [];
  private storyRaw: Record<string, StoryLine[]> = {};

  onLoad(): void {
    this.storage = createStorage();
    this.initData();
    this.save = parseSave(this.storage.get(SAVE_KEY));
    this.loadSettings();
    this.boot();
  }

  onDestroy(): void {
    this.persist();
    clearTimeout(this.farmTimer);
  }

  // ---- 数据初始化 ----

  private initData(): void {
    // TODO: 从 Cocos resources 或 import 加载 JSON 数据
    // 目前从 core/data 的 JSON 文件直接 import
    this.data = buildGameData(this.bearsRaw, this.enemiesRaw, this.stagesRaw, this.storyRaw);
  }

  private loadSettings(): void {
    try {
      const d = JSON.parse(this.storage.get('crazy_big_bear_settings_v1') || '{}');
      this.settings.musicOn = d.musicOn !== false;
      this.settings.sfxOn = d.sfxOn !== false;
    } catch {
      // defaults
    }
  }

  private persistSettings(): void {
    this.storage.set('crazy_big_bear_settings_v1', JSON.stringify(this.settings));
  }

  // ---- 存档 ----

  private persist(): void {
    this.save.lastSeen = Date.now();
    this.storage.set(SAVE_KEY, JSON.stringify(this.save));
  }

  // ---- 游戏逻辑 ----

  private boot(): void {
    reconcileUnlocks(this.save, this.data);
    this.renderTopbar();
    this.renderBattleBar();

    // 离线收益
    const elapsed = Date.now() - this.save.lastSeen;
    const gain = offlineGold(this.farmStage().reward.gold, elapsed);
    if (gain > 0 && elapsed > 90000) {
      this.save.gold += gain;
      this.persist();
      this.renderTopbar();
      // TODO: 显示离线收益弹窗
      console.log(`离线收益 +${gain} 金币`);
    }

    this.startFarm();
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

  // ---- 挂机循环 ----

  private startFarm(): void {
    if (this.challenging) return;
    const stage = this.farmStage();
    const result = this.withNames(simulateBattle(this.activeMember(), stage, this.data, this.seed()));
    // TODO: 播放战斗动画，完成后回调
    this.onBattleEnd(result, stage);
  }

  private onBattleEnd(result: BattleResult, stage: StageDef): void {
    this.save.gold += stage.reward.gold;
    this.persist();
    this.renderTopbar();
    this.farmTimer = setTimeout(() => this.startFarm(), 1500 / this.save.speed) as unknown as number;
  }

  // ---- 挑战 ----

  public challenge(): void {
    const n = this.save.progress + 1;
    if (n > this.data.stages.length) {
      console.log('第一章已通关');
      return;
    }
    clearTimeout(this.farmTimer);
    this.challenging = true;
    const stage = this.data.stages[n - 1];
    this.renderBattleBar();

    const run = () => {
      const result = this.withNames(simulateBattle(this.activeMember(), stage, this.data, this.seed()));
      // TODO: 播放战斗动画
      this.onChallengeEnd(result, stage, n);
    };

    // TODO: 前置剧情
    run();
  }

  private onChallengeEnd(result: BattleResult, stage: StageDef, n: number): void {
    this.challenging = false;
    if (result.win) {
      this.save.progress = n;
      const newly = unlockOnClear(this.save, this.data, n);
      const bonus = stage.reward.gold * 3;
      this.save.gold += bonus;
      this.persist();
      this.renderTopbar();
      this.renderBattleBar();
      if (newly.length) console.log(`解锁新熊：${newly.map((id) => this.data.bears[id].name).join('、')}`);
      // TODO: 后置剧情
      this.startFarm();
    } else {
      console.log('战败了');
      this.renderBattleBar();
      this.startFarm();
    }
  }

  // ---- UI 更新 ----

  private renderTopbar(): void {
    if (this.goldLabel) this.goldLabel.string = `金币 ${this.save.gold}`;
    const s = this.farmStage();
    if (this.stageLabel) this.stageLabel.string = `挂机中 · 第${s.id}关 ${s.name}`;
  }

  private renderBattleBar(): void {
    if (this.statusLabel) {
      const name = this.nameFor(this.save.activeBear);
      const lv = levelOf(this.save, this.save.activeBear);
      this.statusLabel.string = `出战 ${name} Lv.${lv}`;
    }
    if (this.speedButton) {
      const lbl = this.speedButton.node.getComponent(Label);
      if (lbl) lbl.string = `速度 x${this.save.speed}`;
    }
  }

  // ---- 工具 ----

  private withNames(result: BattleResult): BattleResult {
    for (const u of result.units) {
      if (u.side === 'ally') u.name = this.nameFor(u.id);
    }
    return result;
  }

  // ---- 公开操作（绑定按钮事件）----

  public cycleSpeed(): void {
    const steps = [1, 2, 4];
    this.save.speed = steps[(steps.indexOf(this.save.speed) + 1) % steps.length];
    this.persist();
    this.renderBattleBar();
  }

  public doSetActive(id: string): void {
    if (!setActive(this.save, id)) return;
    this.persist();
    this.renderBattleBar();
  }

  public doBuy(id: string): void {
    if (!buyBear(this.save, this.data, id)) {
      console.log('金币不足');
      return;
    }
    this.persist();
    this.renderTopbar();
  }

  public doUpgrade(id: string): void {
    const lv = levelOf(this.save, id);
    const cost = upgradeCost(lv);
    if (this.save.gold < cost) {
      console.log('金币不足');
      return;
    }
    this.save.gold -= cost;
    this.save.levels[id] = lv + 1;
    this.persist();
    this.renderTopbar();
    this.renderBattleBar();
  }
}
