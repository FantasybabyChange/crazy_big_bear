import type { BearDef, EnemyDef, StageDef, StoryLine } from '../core/types';
import { LEVEL_CAP, powerScore, soloStats, statsAtLevel, upgradeCost } from '../core/growth';
import { unlockText } from '../core/collection';
import { audio } from './audio';
import { drawCreature, SPECIES_NAMES } from './bearDraw';

const ROLE_NAMES: Record<string, string> = {
  tank: '坦克',
  bruiser: '战士',
  healer: '治疗',
  ranger: '射手',
  mage: '法师',
  support: '辅助',
};

const BIOME_COLORS: Record<string, string> = {
  forest: '#4A8E5F',
  thicket: '#3E7D52',
  river: '#5A8E6F',
  mist: '#6B7866',
  outpost: '#7A7A6A',
  swamp: '#3E5A3E',
  thorns: '#5A4A5A',
  cliff: '#7A8A98',
  hive: '#B8922A',
  golden: '#D8B54A',
};

const BIOME_NAMES: Record<string, string> = {
  forest: '森林',
  thicket: '灌木',
  river: '溪谷',
  mist: '迷雾',
  outpost: '哨卡',
  swamp: '沼泽',
  thorns: '荆棘',
  cliff: '风崖',
  hive: '蜂巢',
  golden: '金巢',
};

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

export function toast(msg: string): void {
  const root = document.getElementById('toast-root')!;
  const t = el('div', 'toast', msg);
  root.appendChild(t);
  setTimeout(() => t.classList.add('out'), 1800);
  setTimeout(() => t.remove(), 2200);
}

export function showModal(title: string, body: string, btnText: string, onClose: () => void): void {
  const root = document.getElementById('modal-root')!;
  root.innerHTML = '';
  const mask = el('div', 'modal-mask');
  const box = el('div', 'modal-box');
  box.appendChild(el('h3', 'modal-title', title));
  box.appendChild(el('p', 'modal-body', body));
  const btn = el('button', 'btn primary', btnText);
  btn.onclick = () => {
    root.innerHTML = '';
    onClose();
  };
  box.appendChild(btn);
  mask.appendChild(box);
  root.appendChild(mask);
}

export function showNameInput(title: string, current: string, onSave: (name: string) => void): void {
  const root = document.getElementById('modal-root')!;
  root.innerHTML = '';
  const mask = el('div', 'modal-mask');
  const box = el('div', 'modal-box');
  box.appendChild(el('h3', 'modal-title', title));
  const input = el('input', 'name-input');
  input.maxLength = 8;
  input.value = current;
  input.placeholder = '留空恢复默认名';
  box.appendChild(input);
  const row = el('div', 'modal-row');
  const cancel = el('button', 'btn', '取消');
  cancel.onclick = () => {
    root.innerHTML = '';
  };
  const ok = el('button', 'btn primary', '保存');
  ok.onclick = () => {
    root.innerHTML = '';
    onSave(input.value);
  };
  row.append(cancel, ok);
  box.appendChild(row);
  mask.appendChild(box);
  root.appendChild(mask);
  input.focus();
  input.select();
}

export class Dialogue {
  private mask = el('div', 'dialogue-mask');
  private speaker = el('div', 'dialogue-speaker');
  private text = el('p', 'dialogue-text');
  private hint = el('div', 'dialogue-hint', '点击继续');
  private lines: StoryLine[] = [];
  private i = 0;
  private chars = 0;
  private timer = 0;
  private onDone: (() => void) | null = null;

  constructor() {
    const box = el('div', 'dialogue-box');
    box.append(this.speaker, this.text, this.hint);
    this.mask.appendChild(box);
    this.mask.style.display = 'none';
    this.mask.addEventListener('click', () => this.advance());
    document.getElementById('dialogue-root')!.appendChild(this.mask);
  }

  play(lines: StoryLine[], onDone: () => void): void {
    this.lines = lines;
    this.i = 0;
    this.onDone = onDone;
    this.mask.style.display = 'flex';
    this.showLine();
  }

  private showLine(): void {
    const l = this.lines[this.i];
    this.speaker.textContent = l.speaker;
    this.text.textContent = '';
    this.chars = 0;
    clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      this.chars++;
      this.text.textContent = l.text.slice(0, this.chars);
      if (this.chars >= l.text.length) clearInterval(this.timer);
    }, 24);
  }

  private advance(): void {
    audio.unlock();
    const l = this.lines[this.i];
    if (this.chars < l.text.length) {
      clearInterval(this.timer);
      this.chars = l.text.length;
      this.text.textContent = l.text;
      return;
    }
    this.i++;
    if (this.i >= this.lines.length) {
      this.mask.style.display = 'none';
      clearInterval(this.timer);
      this.onDone?.();
    } else {
      this.showLine();
    }
  }
}

export function portrait(color: string, kind = 'bear', size = 56): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = size * dpr;
  c.height = size * dpr;
  c.style.width = `${size}px`;
  c.style.height = `${size}px`;
  const ctx = c.getContext('2d')!;
  ctx.scale(dpr, dpr);
  drawCreature(ctx, kind, color, size / 2, size / 2, size * 0.42);
  return c;
}

function panelHead(title: string, extra?: HTMLElement): HTMLElement {
  const head = el('div', 'panel-head');
  head.appendChild(el('h2', '', title));
  if (extra) head.appendChild(extra);
  return head;
}

export interface RosterHandlers {
  onSetActive(id: string): void;
  onBuy(id: string): void;
  onRename(id: string): void;
  onDetail(id: string): void;
}

export function renderRoster(
  container: HTMLElement,
  bears: BearDef[],
  unlocked: string[],
  activeBear: string,
  levels: Record<string, number>,
  names: Record<string, string>,
  gold: number,
  handlers: RosterHandlers,
): void {
  container.innerHTML = '';
  container.appendChild(panelHead('图鉴 · 出战', el('span', 'select-count', `${unlocked.length}/${bears.length}`)));

  const grid = el('div', 'bear-grid');
  for (const b of bears) {
    const owned = unlocked.includes(b.id);
    const card = el('div', `bear-card${owned ? '' : ' locked'}${b.id === activeBear ? ' active' : ''}`);
    card.appendChild(portrait(b.color, b.species, 48));
    card.appendChild(el('div', 'bear-name', owned ? (names[b.id] ?? b.name) : '？？？'));
    card.appendChild(el('div', 'bear-species', SPECIES_NAMES[b.species] ?? b.species));
    if (owned) {
      const s = statsAtLevel(b.base, levels[b.id] ?? 1);
      card.appendChild(el('div', 'bear-stats', `战力 ${powerScore(s)}`));
      if (b.id === activeBear) {
        card.appendChild(el('div', 'bear-active', '出战中'));
      } else {
        const use = el('button', 'btn-use', '设为出战');
        use.onclick = (e) => {
          e.stopPropagation();
          handlers.onSetActive(b.id);
        };
        card.appendChild(use);
      }
    } else {
      card.appendChild(el('div', 'bear-lock', unlockText(b)));
      if (b.unlock.type === 'shop') {
        const buy = el('button', 'btn-buy', `购买 ${b.unlock.cost}币`);
        buy.disabled = gold < b.unlock.cost;
        buy.onclick = (e) => {
          e.stopPropagation();
          handlers.onBuy(b.id);
        };
        card.appendChild(buy);
      }
    }
    card.onclick = () => handlers.onDetail(b.id);
    grid.appendChild(card);
  }
  container.appendChild(grid);
}

export interface BearDetailHandlers {
  onSetActive(id: string): void;
  onRename(id: string): void;
  onBuy(id: string): void;
}

export function showBearDetail(
  bear: BearDef,
  opts: { level: number; name: string; isActive: boolean; owned: boolean; gold: number },
  handlers: BearDetailHandlers,
): void {
  const root = document.getElementById('modal-root')!;
  root.innerHTML = '';
  const mask = el('div', 'modal-mask');
  const box = el('div', 'modal-box detail');
  const close = el('button', 'modal-close', '×');
  close.onclick = () => {
    root.innerHTML = '';
  };
  box.appendChild(close);

  const top = el('div', 'detail-top');
  top.appendChild(portrait(bear.color, bear.species, 72));
  const title = el('div', 'detail-title');
  title.appendChild(el('div', 'detail-name', opts.owned ? opts.name : '？？？'));
  if (opts.owned && opts.name !== bear.name) title.appendChild(el('div', 'bear-orig', `原名 ${bear.name}`));
  title.appendChild(el('div', 'bear-species', `${SPECIES_NAMES[bear.species] ?? bear.species} · ${ROLE_NAMES[bear.role] ?? bear.role}`));
  top.appendChild(title);
  box.appendChild(top);

  box.appendChild(el('p', 'detail-desc', bear.desc));

  if (opts.owned) {
    const lv = opts.level;
    const cur = statsAtLevel(bear.base, lv);
    const nxt = statsAtLevel(bear.base, Math.min(LEVEL_CAP, lv + 1));
    const solo = soloStats(cur);
    const stats = el('div', 'detail-stats');
    stats.appendChild(el('div', 'detail-stats-head', `属性 Lv.${lv} · 战力 ${powerScore(cur)}`));
    const rows: [string, number, number][] = [
      ['生命', cur.hp, nxt.hp],
      ['攻击', cur.atk, nxt.atk],
      ['防御', cur.def, nxt.def],
      ['速度', cur.spd, nxt.spd],
    ];
    for (const [label, c, n] of rows) {
      stats.appendChild(el('div', 'detail-stat-row', `${label} ${c}${lv < LEVEL_CAP ? ` → ${n}` : ''}`));
    }
    stats.appendChild(el('div', 'detail-solo', `出战强化 生命${solo.hp} 攻击${solo.atk} 速度${solo.spd}（波间回 30%）`));
    box.appendChild(stats);

    const skill = el('div', 'detail-skill');
    skill.appendChild(el('div', 'detail-skill-name', `${bear.skill.name}（每 ${bear.skill.charge} 次行动）`));
    skill.appendChild(el('div', 'detail-skill-desc', bear.skill.desc));
    box.appendChild(skill);

    const row = el('div', 'modal-row');
    const use = el('button', 'btn primary', opts.isActive ? '出战中' : '设为出战');
    use.disabled = opts.isActive;
    use.onclick = () => {
      root.innerHTML = '';
      handlers.onSetActive(bear.id);
    };
    const rename = el('button', 'btn', '改名');
    rename.onclick = () => {
      root.innerHTML = '';
      handlers.onRename(bear.id);
    };
    row.append(use, rename);
    box.appendChild(row);
  } else {
    box.appendChild(el('div', 'detail-locked', unlockText(bear)));
    if (bear.unlock.type === 'shop') {
      const buy = el('button', 'btn primary', `购买 ${bear.unlock.cost} 金币`);
      buy.disabled = opts.gold < bear.unlock.cost;
      buy.onclick = () => {
        root.innerHTML = '';
        handlers.onBuy(bear.id);
      };
      box.appendChild(buy);
    }
  }

  mask.appendChild(box);
  mask.addEventListener('click', (e) => {
    if (e.target === mask) root.innerHTML = '';
  });
  root.appendChild(mask);
}

export interface UpgradeHandlers {
  onUpgrade(id: string): void;
}

export function renderUpgrade(
  container: HTMLElement,
  bears: BearDef[],
  levels: Record<string, number>,
  gold: number,
  names: Record<string, string>,
  handlers: UpgradeHandlers,
): void {
  container.innerHTML = '';
  container.appendChild(panelHead('升级小熊', el('span', 'gold-inline', `金币 ${gold}`)));

  for (const b of bears) {
    const lv = levels[b.id] ?? 1;
    const s = statsAtLevel(b.base, lv);
    const row = el('div', 'upgrade-row');
    row.appendChild(portrait(b.color, b.species, 40));
    const info = el('div', 'upgrade-info');
    info.appendChild(el('div', 'upgrade-name', `${names[b.id] ?? b.name}  Lv.${lv}`));
    info.appendChild(el('div', 'upgrade-stats', `生命${s.hp} 攻击${s.atk} 防御${s.def} 速度${s.spd}`));
    row.appendChild(info);
    const cost = upgradeCost(lv);
    const btn = el('button', 'btn-up', lv >= LEVEL_CAP ? '已满级' : `升级 ${cost}币`);
    btn.disabled = lv >= LEVEL_CAP || gold < cost;
    btn.onclick = () => handlers.onUpgrade(b.id);
    row.appendChild(btn);
    container.appendChild(row);
  }
}

export interface MapHandlers {
  onPreview(stage: StageDef): void;
}

export function renderMap(
  container: HTMLElement,
  stages: StageDef[],
  progress: number,
  handlers: MapHandlers,
): void {
  container.innerHTML = '';
  container.appendChild(panelHead('地图 · 第一章', el('span', 'select-count', `${Math.min(progress, stages.length)}/${stages.length}`)));

  const path = el('div', 'map-path');
  for (const s of stages) {
    const state = s.id <= progress ? 'cleared' : s.id === progress + 1 ? 'current' : 'locked';
    const node = el('div', `map-node ${state}`);
    const dot = el('div', 'map-dot');
    dot.style.background = BIOME_COLORS[s.biome] ?? '#4A8E5F';
    node.appendChild(dot);
    const info = el('div', 'map-info');
    info.appendChild(el('div', 'map-name', `第${s.id}关 ${s.name}`));
    info.appendChild(el('div', 'map-biome', `${BIOME_NAMES[s.biome] ?? s.biome} · ${s.waves.length} 波`));
    node.appendChild(info);
    node.appendChild(el('div', 'map-state', state === 'cleared' ? '已通' : state === 'current' ? '当前' : '锁定'));
    node.onclick = () => handlers.onPreview(s);
    path.appendChild(node);
  }
  container.appendChild(path);
}

export interface StagePreviewHandlers {
  onChallenge(stage: StageDef): void;
}

export function showStagePreview(
  stage: StageDef,
  enemies: Record<string, EnemyDef>,
  opts: { state: 'cleared' | 'current' | 'locked' },
  handlers: StagePreviewHandlers,
): void {
  const root = document.getElementById('modal-root')!;
  root.innerHTML = '';
  const mask = el('div', 'modal-mask');
  const box = el('div', 'modal-box detail');
  const close = el('button', 'modal-close', '×');
  close.onclick = () => {
    root.innerHTML = '';
  };
  box.appendChild(close);
  box.appendChild(el('h3', 'modal-title', `第${stage.id}关 ${stage.name}`));
  box.appendChild(el('div', 'detail-skill-desc', `${BIOME_NAMES[stage.biome] ?? stage.biome} · 奖励 ${stage.reward.gold} 金币`));

  const waves = el('div', 'preview-waves');
  stage.waves.forEach((wave, i) => {
    const counts = new Map<string, { n: number; level: number }>();
    for (const e of wave) {
      const cur = counts.get(e.id) ?? { n: 0, level: e.level };
      cur.n++;
      counts.set(e.id, cur);
    }
    const line = [...counts.entries()]
      .map(([id, c]) => `${enemies[id]?.name ?? id}×${c.n} Lv.${c.level}`)
      .join('、');
    waves.appendChild(el('div', 'preview-wave', `第${i + 1}波：${line}`));
  });
  box.appendChild(waves);

  if (opts.state === 'current') {
    const btn = el('button', 'btn primary', '挑战此关');
    btn.onclick = () => {
      root.innerHTML = '';
      handlers.onChallenge(stage);
    };
    box.appendChild(btn);
  } else {
    box.appendChild(el('div', 'detail-locked', opts.state === 'cleared' ? '已通关，可挂机刷金币' : '通关上一关后解锁'));
  }

  mask.appendChild(box);
  mask.addEventListener('click', (e) => {
    if (e.target === mask) root.innerHTML = '';
  });
  root.appendChild(mask);
}

export interface SettingsPrefs {
  musicOn: boolean;
  sfxOn: boolean;
  muted: boolean;
  speed: number;
}

export interface SettingsHandlers {
  onMusic(on: boolean): void;
  onSfx(on: boolean): void;
  onMute(muted: boolean): void;
  onSpeed(speed: number): void;
}

function toggleRow(label: string, on: boolean, onToggle: () => void): HTMLElement {
  const row = el('div', 'setting-row');
  row.appendChild(el('span', 'setting-label', label));
  const btn = el('button', `setting-toggle${on ? ' on' : ''}`, on ? '开' : '关');
  btn.onclick = onToggle;
  row.appendChild(btn);
  return row;
}

export function renderSettings(
  container: HTMLElement,
  prefs: SettingsPrefs,
  handlers: SettingsHandlers,
): void {
  container.innerHTML = '';
  container.appendChild(panelHead('设置'));
  container.appendChild(toggleRow('音乐', prefs.musicOn, () => handlers.onMusic(!prefs.musicOn)));
  container.appendChild(toggleRow('音效', prefs.sfxOn, () => handlers.onSfx(!prefs.sfxOn)));
  container.appendChild(toggleRow('总静音', prefs.muted, () => handlers.onMute(!prefs.muted)));

  const speedRow = el('div', 'setting-row');
  speedRow.appendChild(el('span', 'setting-label', '默认速度'));
  const group = el('div', 'setting-speed');
  for (const s of [1, 2, 4]) {
    const b = el('button', `setting-toggle${prefs.speed === s ? ' on' : ''}`, `x${s}`);
    b.onclick = () => handlers.onSpeed(s);
    group.appendChild(b);
  }
  speedRow.appendChild(group);
  container.appendChild(speedRow);

  container.appendChild(el('div', 'setting-note', '音乐/音效分离关闭互不影响；总静音覆盖全部。速度即时生效并存档。'));
}