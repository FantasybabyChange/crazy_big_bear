import bearsRaw from '../data/bears.json';
import enemiesRaw from '../data/enemies.json';
import stagesRaw from '../data/stages.json';
import storyRaw from '../data/story.json';
import { simulateBattle } from '../core/battle';
import { offlineGold, upgradeCost } from '../core/growth';
import { buildGameData } from '../core/loader';
import { customName, levelOf, parseSave, SAVE_KEY } from '../core/save';
import { buyBear, isUnlocked, reconcileUnlocks, setActive, unlockOnClear } from '../core/collection';
import type { BearDef, BattleResult, EnemyDef, StageDef, StoryLine, TeamMember } from '../core/types';
import { LocalStorageAdapter } from '../platform/storage';
import { audio } from './audio';
import { BattleView } from './battleView';
import {
  Dialogue,
  el,
  renderMap,
  renderRoster,
  renderSettings,
  renderUpgrade,
  showBearDetail,
  showModal,
  showNameInput,
  showStagePreview,
  toast,
} from './ui';

const DATA = buildGameData(
  bearsRaw as unknown as BearDef[],
  enemiesRaw as unknown as EnemyDef[],
  stagesRaw as unknown as StageDef[],
  storyRaw as unknown as Record<string, StoryLine[]>,
);

const storage = new LocalStorageAdapter();
const save = parseSave(storage.get(SAVE_KEY));
const SETTINGS_KEY = 'crazy_big_bear_settings_v1';

function loadSettings(): { musicOn: boolean; sfxOn: boolean } {
  try {
    const d = JSON.parse(storage.get(SETTINGS_KEY) || '{}');
    return { musicOn: d.musicOn !== false, sfxOn: d.sfxOn !== false };
  } catch {
    return { musicOn: true, sfxOn: true };
  }
}
const settings = loadSettings();
function persistSettings(): void {
  storage.set(SETTINGS_KEY, JSON.stringify(settings));
}

const app = document.getElementById('app')!;

const topbar = el('header', 'topbar');
const goldEl = el('span', 'gold');
const stageEl = el('span', 'stage-label');
const muteBtn = el('button', 'btn-mute');
topbar.append(el('span', 'game-title', '疯狂大熊'), goldEl, stageEl, muteBtn);

const layout = el('div', 'layout');
const battleCol = el('div', 'battle-col');
const battleWrap = el('div', 'battle-wrap');
const canvas = el('canvas', 'battle-canvas') as HTMLCanvasElement;
const banner = el('div', 'battle-banner');
battleWrap.append(canvas, banner);
const battleBar = el('div', 'battle-bar');
const chipEl = el('span', 'team-chip');
const statusEl = el('div', 'battle-status', '准备战斗');
const speedBtn = el('button', 'btn speed');
const challengeBtn = el('button', 'btn primary challenge');
battleBar.append(chipEl, statusEl, speedBtn, challengeBtn);
battleCol.append(battleWrap, battleBar);

const panel = el('div', 'panel');
const panelTabs = el('div', 'panel-tabs');
const panelBody = el('div', 'panel-body');
panel.append(panelTabs, panelBody);
layout.append(battleCol, panel);

const toastRoot = el('div');
toastRoot.id = 'toast-root';
const modalRoot = el('div');
modalRoot.id = 'modal-root';
const dialogueRoot = el('div');
dialogueRoot.id = 'dialogue-root';
app.append(topbar, layout, toastRoot, modalRoot, dialogueRoot);

const view = new BattleView(canvas, banner, statusEl);
const dialogue = new Dialogue();
type Tab = 'map' | 'roster' | 'upgrade' | 'settings';
let panelTab: Tab = 'map';
let farmTimer = 0;
let challenging = false;

const TABS: { key: Tab; label: string }[] = [
  { key: 'map', label: '地图' },
  { key: 'roster', label: '图鉴' },
  { key: 'upgrade', label: '升级' },
  { key: 'settings', label: '设置' },
];
const tabBtns = new Map<Tab, HTMLButtonElement>();
for (const t of TABS) {
  const b = el('button', 'panel-tab', t.label);
  b.onclick = () => setTab(t.key);
  tabBtns.set(t.key, b);
  panelTabs.appendChild(b);
}

function persist(): void {
  save.lastSeen = Date.now();
  storage.set(SAVE_KEY, JSON.stringify(save));
}

function farmStage(): StageDef {
  const n = Math.min(Math.max(save.progress, 1), DATA.stages.length);
  return DATA.stages[n - 1];
}

function isBoss(s: StageDef): boolean {
  return s.waves.some((w) => w.some((e) => DATA.enemies[e.id]?.kind === 'wolfking'));
}

function activeMember(): TeamMember {
  return { bearId: save.activeBear, level: levelOf(save, save.activeBear) };
}

function seed(): number {
  return (Math.random() * 0x7fffffff) | 0;
}

function nameFor(id: string): string {
  return customName(save, id) ?? DATA.bears[id]?.name ?? id;
}

function displayNames(): Record<string, string> {
  return Object.fromEntries(Object.keys(DATA.bears).map((id) => [id, nameFor(id)]));
}

function withNames(result: BattleResult): BattleResult {
  for (const u of result.units) {
    if (u.side === 'ally') u.name = nameFor(u.id);
  }
  return result;
}

function storyLines(key: string): StoryLine[] {
  const lines = DATA.story[key];
  const renames = Object.keys(DATA.bears)
    .map((id) => ({ canon: DATA.bears[id].name, custom: customName(save, id) }))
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

function renderTopbar(): void {
  goldEl.textContent = `金币 ${save.gold}`;
  const s = farmStage();
  stageEl.textContent = `挂机中 · 第${s.id}关 ${s.name}`;
}

function renderMute(): void {
  muteBtn.textContent = save.muted ? '声音 关' : '声音 开';
}

muteBtn.onclick = () => {
  save.muted = !save.muted;
  audio.setMuted(save.muted);
  persist();
  renderMute();
  if (panelTab === 'settings') renderPanel();
};

function renderBattleBar(): void {
  const b = DATA.bears[save.activeBear];
  chipEl.textContent = `出战 ${nameFor(save.activeBear)} Lv.${levelOf(save, save.activeBear)}`;
  if (b) chipEl.style.borderColor = b.color;
  speedBtn.textContent = `速度 x${save.speed}`;
  const next = save.progress + 1;
  challengeBtn.textContent = next <= DATA.stages.length ? `挑战第${next}关 ${DATA.stages[next - 1].name}` : '第一章已通关';
  challengeBtn.disabled = next > DATA.stages.length || challenging;
}

speedBtn.onclick = cycleSpeed;
challengeBtn.onclick = challenge;

function renderTabs(): void {
  for (const [key, b] of tabBtns) b.classList.toggle('active', key === panelTab);
}

function setTab(t: Tab): void {
  panelTab = t;
  renderTabs();
  renderPanel();
}

function doSetActive(id: string): void {
  if (!setActive(save, id)) return;
  persist();
  toast(`出战：${nameFor(id)}`);
  renderPanel();
  renderBattleBar();
}

function doBuy(id: string): void {
  if (!buyBear(save, DATA, id)) {
    toast('金币不足');
    return;
  }
  persist();
  audio.sfx('coin');
  toast(`已购买：${DATA.bears[id].name}`);
  renderPanel();
  renderTopbar();
}

function doRename(id: string): void {
  showNameInput(`给${DATA.bears[id].name}改名`, nameFor(id), (v) => {
    const t = v.trim().slice(0, 8);
    if (t) {
      save.names[id] = t;
      toast(`名字已保存：${t}`);
    } else {
      delete save.names[id];
      toast('已恢复默认名');
    }
    persist();
    renderPanel();
    renderBattleBar();
  });
}

function openDetail(id: string): void {
  const b = DATA.bears[id];
  if (!b) return;
  showBearDetail(
    b,
    { level: levelOf(save, id), name: nameFor(id), isActive: save.activeBear === id, owned: isUnlocked(save, id), gold: save.gold },
    { onSetActive: doSetActive, onRename: doRename, onBuy: doBuy },
  );
}

function renderPanel(): void {
  if (panelTab === 'map') {
    renderMap(panelBody, DATA.stages, save.progress, {
      onPreview: (s) => {
        const state = s.id <= save.progress ? 'cleared' : s.id === save.progress + 1 ? 'current' : 'locked';
        showStagePreview(s, DATA.enemies, { state }, { onChallenge: () => challenge() });
      },
    });
  } else if (panelTab === 'roster') {
    renderRoster(panelBody, Object.values(DATA.bears), save.unlocked, save.activeBear, save.levels, displayNames(), save.gold, {
      onSetActive: doSetActive,
      onBuy: doBuy,
      onRename: doRename,
      onDetail: openDetail,
    });
  } else if (panelTab === 'upgrade') {
    renderUpgrade(panelBody, Object.values(DATA.bears).filter((b) => isUnlocked(save, b.id)), save.levels, save.gold, displayNames(), {
      onUpgrade: (id) => {
        const lv = levelOf(save, id);
        const cost = upgradeCost(lv);
        if (save.gold < cost) {
          toast('金币不足');
          return;
        }
        save.gold -= cost;
        save.levels[id] = lv + 1;
        persist();
        renderPanel();
        renderTopbar();
        renderBattleBar();
        toast(`${nameFor(id)} 升到 Lv.${lv + 1}`);
      },
    });
  } else {
    renderSettings(panelBody, { musicOn: settings.musicOn, sfxOn: settings.sfxOn, muted: save.muted, speed: save.speed }, {
      onMusic: (on) => {
        settings.musicOn = on;
        audio.setMusicOn(on);
        persistSettings();
        renderPanel();
      },
      onSfx: (on) => {
        settings.sfxOn = on;
        audio.setSfxOn(on);
        persistSettings();
        renderPanel();
      },
      onMute: (muted) => {
        save.muted = muted;
        audio.setMuted(muted);
        persist();
        renderMute();
        renderPanel();
      },
      onSpeed: (s) => {
        save.speed = s;
        view.setSpeed(s);
        persist();
        renderBattleBar();
        renderPanel();
      },
    });
  }
}

function stopFarm(): void {
  clearTimeout(farmTimer);
  view.stop();
}

function startFarm(): void {
  if (challenging) return;
  const stage = farmStage();
  audio.setScene(stage.biome, false);
  const result = withNames(simulateBattle(activeMember(), stage, DATA, seed()));
  view.play(result, save.speed, () => {
    save.gold += stage.reward.gold;
    audio.sfx('coin');
    persist();
    renderTopbar();
    farmTimer = window.setTimeout(startFarm, 1500 / save.speed);
  }, stage.biome);
}

function challenge(): void {
  const n = save.progress + 1;
  if (n > DATA.stages.length) {
    toast('第一章已通关');
    return;
  }
  stopFarm();
  challenging = true;
  audio.unlock();
  const stage = DATA.stages[n - 1];
  audio.setScene(isBoss(stage) ? 'boss' : stage.biome, true);
  renderBattleBar();
  const run = () => {
    const result = withNames(simulateBattle(activeMember(), stage, DATA, seed()));
    statusEl.textContent = `挑战 · 第${n}关 ${stage.name}`;
    view.play(result, save.speed, () => {
      challenging = false;
      if (result.win) {
        save.progress = n;
        const newly = unlockOnClear(save, DATA, n);
        const bonus = stage.reward.gold * 3;
        save.gold += bonus;
        audio.sfx('coin');
        persist();
        renderTopbar();
        renderBattleBar();
        renderPanel();
        if (newly.length) toast(`解锁新熊：${newly.map((id) => DATA.bears[id].name).join('、')}`);
        const postKey = `${n}-post`;
        const post = DATA.story[postKey];
        if (post && !save.storySeen.includes(postKey)) {
          save.storySeen.push(postKey);
          persist();
          dialogue.play(storyLines(postKey), () => {
            toast(`首通奖励 +${bonus} 金币`);
            startFarm();
          });
        } else {
          toast(`通关！首通奖励 +${bonus} 金币`);
          startFarm();
        }
      } else {
        toast('战败了，去升级小熊再来挑战');
        renderBattleBar();
        startFarm();
      }
    }, stage.biome);
  };
  const preKey = `${n}-pre`;
  const pre = DATA.story[preKey];
  if (pre && !save.storySeen.includes(preKey)) {
    save.storySeen.push(preKey);
    persist();
    dialogue.play(storyLines(preKey), run);
  } else {
    run();
  }
}

function cycleSpeed(): void {
  const steps = [1, 2, 4];
  save.speed = steps[(steps.indexOf(save.speed) + 1) % steps.length];
  view.setSpeed(save.speed);
  persist();
  renderBattleBar();
  if (panelTab === 'settings') renderPanel();
}

function boot(): void {
  reconcileUnlocks(save, DATA);
  audio.setMuted(save.muted);
  audio.setMusicOn(settings.musicOn);
  audio.setSfxOn(settings.sfxOn);
  audio.setScene('title', false);
  renderMute();
  renderTopbar();
  renderBattleBar();
  renderTabs();
  renderPanel();
  const elapsed = Date.now() - save.lastSeen;
  const gain = offlineGold(farmStage().reward.gold, elapsed);
  const intro = () => {
    if (!save.storySeen.includes('1-pre')) {
      save.storySeen.push('1-pre');
      persist();
      dialogue.play(storyLines('1-pre'), startFarm);
    } else {
      startFarm();
    }
  };
  if (gain > 0 && elapsed > 90000) {
    save.gold += gain;
    persist();
    renderTopbar();
    const mins = Math.floor(Math.min(elapsed / 60000, 480));
    showModal('离线收益', `离开的 ${mins} 分钟里，小熊们挂机赚到了 ${gain} 金币。`, '收下', intro);
  } else {
    intro();
  }
}

const STAGE_W = 1280;
const STAGE_H = 720;
function fitStage(): void {
  const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  app.style.transform = `translate(-50%, -50%) scale(${s})`;
}
window.addEventListener('resize', fitStage);
fitStage();

document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('beforeunload', persist);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) persist();
});

boot();