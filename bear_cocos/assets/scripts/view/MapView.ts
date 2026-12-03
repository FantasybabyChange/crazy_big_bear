import { _decorator, Component, Node, Sprite, SpriteFrame, UITransform } from 'cc';
import type { FloorDef, FloorState, Pos, TowerGameData, TowerSaveData } from '../../core/tower-types';
import { has } from '../../core/floor';
import { tileFile } from '../../core/tile-art';
import { mkNode } from './Ui';

const { ccclass } = _decorator;

export const CELL = 48;
const HERO_PARTS = ['body', 'hair', 'gender'];

@ccclass('MapView')
export class MapView extends Component {
  private frames: Record<string, SpriteFrame> = {};
  private tileLayer!: Node;
  private entLayer!: Node;
  private heroLayer!: Node;
  private heroParts: Sprite[] = [];
  private cells: Sprite[] = [];
  private entPool: Node[] = [];
  private cellKeys: string[] = [];
  private heroKey = '';
  private gw = 0;
  private gh = 0;
  private dirty = true;

  onLoad(): void {
    this.tileLayer = mkNode('tiles', this.node, 0, 0, 0, 0);
    this.entLayer = mkNode('entities', this.node, 0, 0, 0, 0);
    this.heroLayer = mkNode('hero', this.node, CELL, CELL, 0, 0);
    for (let i = 0; i < HERO_PARTS.length; i++) {
      const n = mkNode(HERO_PARTS[i], this.heroLayer, CELL, CELL, 0, 0);
      const sp = n.addComponent(Sprite);
      sp.sizeMode = Sprite.SizeMode.CUSTOM;
      this.heroParts.push(sp);
    }
  }

  setFrames(frames: Record<string, SpriteFrame>): void {
    this.frames = frames;
    this.dirty = true;
    this.heroKey = '';
  }

  render(floor: FloorDef, st: FloorState, save: TowerSaveData, data: TowerGameData): void {
    if (floor.w !== this.gw || floor.h !== this.gh) this.buildCells(floor.w, floor.h);
    for (let y = 0; y < floor.h; y++) {
      for (let x = 0; x < floor.w; x++) {
        const i = y * this.gw + x;
        const key = 'tile:' + tileFile(floor, st, x, y);
        if (!this.dirty && this.cellKeys[i] === key) continue;
        this.cellKeys[i] = key;
        const sf = this.frames[key];
        if (sf) this.cells[i].spriteFrame = sf;
      }
    }
    this.dirty = false;
    this.renderEntities(floor, st, save, data);
    this.renderHero(save);
  }

  cellAt(lx: number, ly: number): Pos | null {
    if (this.gw === 0 || this.gh === 0) return null;
    const x = Math.floor((lx + (this.gw * CELL) / 2) / CELL);
    const y = Math.floor(((this.gh * CELL) / 2 - ly) / CELL);
    if (x < 0 || y < 0 || x >= this.gw || y >= this.gh) return null;
    return { x, y };
  }

  cellCenter(p: Pos): { x: number; y: number } {
    return { x: this.px(p.x), y: this.py(p.y) };
  }

  private px(x: number): number {
    return (x - (this.gw - 1) / 2) * CELL;
  }

  private py(y: number): number {
    return ((this.gh - 1) / 2 - y) * CELL;
  }

  private buildCells(w: number, h: number): void {
    this.tileLayer.destroyAllChildren();
    this.cells = [];
    this.cellKeys = [];
    this.gw = w;
    this.gh = h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = mkNode('cell', this.tileLayer, CELL, CELL, this.px(x), this.py(y));
        const sp = n.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        this.cells.push(sp);
        this.cellKeys.push('');
      }
    }
    this.node.getComponent(UITransform)!.setContentSize(w * CELL, h * CELL);
    this.dirty = true;
  }

  private renderEntities(floor: FloorDef, st: FloorState, save: TowerSaveData, data: TowerGameData): void {
    let used = 0;
    for (let i = 0; i < floor.entities.length; i++) {
      const e = floor.entities[i];
      let kind = '';
      if (e.kind === 'companion') {
        const cid = e.companionId;
        if (!cid || save.companions.indexOf(cid) >= 0) continue;
        const c = data.companions[cid];
        kind = c ? c.species : 'brown';
      } else {
        if (has(st.defeated, e.id)) continue;
        kind = e.enemy ? e.enemy.kind : 'wolf';
      }
      const sf = this.frames['ent:' + kind];
      if (!sf) continue;
      let n = this.entPool[used];
      if (!n) {
        n = mkNode('ent', this.entLayer, CELL, CELL, 0, 0);
        const sp = n.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        this.entPool.push(n);
      }
      n.getComponent(Sprite)!.spriteFrame = sf;
      n.setPosition(this.px(e.pos.x), this.py(e.pos.y), 0);
      n.active = true;
      used += 1;
    }
    for (let i = used; i < this.entPool.length; i++) this.entPool[i].active = false;
  }

  private renderHero(save: TowerSaveData): void {
    const a = save.appearance;
    const key = a.gender + '/' + a.fur + '/' + a.hair;
    if (key !== this.heroKey) {
      this.heroKey = key;
      const names = ['body-' + a.fur, 'hair-' + a.hair, 'gender-' + a.gender];
      for (let i = 0; i < this.heroParts.length; i++) {
        const sf = this.frames['hero:' + names[i]];
        if (sf) this.heroParts[i].spriteFrame = sf;
      }
    }
    this.heroLayer.setPosition(this.px(save.pos.x), this.py(save.pos.y), 0);
  }
}
