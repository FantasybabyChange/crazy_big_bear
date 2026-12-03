import { _decorator, Component, Node, Sprite, SpriteFrame, UITransform } from 'cc';
import type { FloorDef, FloorState, Pos, TowerGameData, TowerSaveData } from '../../core/tower-types';
import { has, isExplored } from '../../core/floor';
import { tileFile } from '../../core/tile-art';
import { mkNode } from './Ui';

const { ccclass } = _decorator;

export const CELL = 48;
export const VIEW_W = 26;
export const VIEW_H = 15;
const HERO_PARTS = ['body', 'hair', 'gender'];

@ccclass('MapView')
export class MapView extends Component {
  private frames: Record<string, SpriteFrame> = {};
  private world!: Node;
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
  private camX = 0;
  private camY = 0;
  private ox = 0;
  private oy = 0;
  private dirty = true;

  onLoad(): void {
    this.world = mkNode('world', this.node, 0, 0, 0, 0);
    this.tileLayer = mkNode('tiles', this.world, 0, 0, 0, 0);
    this.entLayer = mkNode('entities', this.world, 0, 0, 0, 0);
    this.heroLayer = mkNode('hero', this.world, CELL, CELL, 0, 0);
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
    this.updateCamera(save.pos);
    const x0 = this.camX;
    const y0 = this.camY;
    for (let y = 0; y < floor.h; y++) {
      for (let x = 0; x < floor.w; x++) {
        const i = y * this.gw + x;
        const vis = isExplored(st, x, y) && x >= x0 && x < x0 + VIEW_W && y >= y0 && y < y0 + VIEW_H;
        const key = vis ? 'tile:' + tileFile(floor, st, x, y) : 'hidden';
        if (!this.dirty && this.cellKeys[i] === key) continue;
        this.cellKeys[i] = key;
        const cell = this.cells[i];
        if (vis) {
          cell.node.active = true;
          const sf = this.frames[key];
          if (sf) cell.spriteFrame = sf;
        } else {
          cell.node.active = false;
        }
      }
    }
    this.dirty = false;
    this.renderEntities(floor, st, save, data);
    this.renderHero(save);
  }

  cellAt(lx: number, ly: number): Pos | null {
    if (this.gw === 0 || this.gh === 0) return null;
    const x = Math.round((lx - this.ox) / CELL);
    const y = Math.round((this.oy - ly) / CELL);
    if (x < 0 || y < 0 || x >= this.gw || y >= this.gh) return null;
    return { x, y };
  }

  cellCenter(p: Pos): { x: number; y: number } {
    return { x: p.x * CELL + this.ox, y: -p.y * CELL + this.oy };
  }

  private updateCamera(pos: Pos): void {
    const maxX = Math.max(0, this.gw - VIEW_W);
    const maxY = Math.max(0, this.gh - VIEW_H);
    this.camX = Math.min(maxX, Math.max(0, pos.x - Math.floor(VIEW_W / 2)));
    this.camY = Math.min(maxY, Math.max(0, pos.y - Math.floor(VIEW_H / 2)));
    const spanX = Math.min(this.gw, VIEW_W);
    const spanY = Math.min(this.gh, VIEW_H);
    this.ox = -(this.camX + (spanX - 1) / 2) * CELL;
    this.oy = (this.camY + (spanY - 1) / 2) * CELL;
    this.world.setPosition(this.ox, this.oy, 0);
  }

  private buildCells(w: number, h: number): void {
    this.tileLayer.destroyAllChildren();
    this.cells = [];
    this.cellKeys = [];
    this.gw = w;
    this.gh = h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = mkNode('cell', this.tileLayer, CELL, CELL, x * CELL, -y * CELL);
        const sp = n.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        n.active = false;
        this.cells.push(sp);
        this.cellKeys.push('');
      }
    }
    this.node.getComponent(UITransform)!.setContentSize(VIEW_W * CELL, VIEW_H * CELL);
    this.dirty = true;
  }

  private renderEntities(floor: FloorDef, st: FloorState, save: TowerSaveData, data: TowerGameData): void {
    let used = 0;
    for (let i = 0; i < floor.entities.length; i++) {
      const e = floor.entities[i];
      if (!isExplored(st, e.pos.x, e.pos.y)) continue;
      if (e.pos.x < this.camX || e.pos.x >= this.camX + VIEW_W) continue;
      if (e.pos.y < this.camY || e.pos.y >= this.camY + VIEW_H) continue;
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
      n.setPosition(e.pos.x * CELL, -e.pos.y * CELL, 0);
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
    this.heroLayer.setPosition(save.pos.x * CELL, -save.pos.y * CELL, 0);
  }
}
