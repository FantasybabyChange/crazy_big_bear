import { join, dirname } from 'path';
import { rmSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { encodePNG, writeImage } from './png-meta.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'resources', 'bg');

const W = 160;
const H = 90;

const PALETTE = {
  K: '#1F150C',
  D: '#1B2A20',
  P: '#233629',
  C: '#2E4034',
  H: '#35493C',
  W: '#3A2B1E',
  B: '#4A3B28',
  V: '#2A1F12',
  L: '#16241C',
  G: '#C9A227',
  Y: '#F5C542',
  T: '#E8D5A3',
  M: '#A8B8A0',
  O: '#FF8C00',
  R: '#EF5350',
};

const grid = [];
for (let y = 0; y < H; y++) grid.push(new Array(W).fill('D'));

function set(x, y, ch) {
  if (x >= 0 && y >= 0 && x < W && y < H) grid[y][x] = ch;
}

function rect(x0, y0, w, h, ch) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, ch);
}

for (let y = 6; y < 63; y += 4) {
  rect(0, y, W, 1, 'L');
  const off = (y / 4) % 2 === 0 ? 8 : 0;
  for (let x = off; x < W; x += 16) set(x, y + 1, 'L');
}

rect(0, 0, W, 6, 'K');
rect(0, 4, W, 2, 'V');

const lamps = [24, 80, 136];
for (const lx of lamps) {
  rect(lx, 6, 1, 4, 'V');
  rect(lx - 3, 10, 7, 2, 'B');
  rect(lx - 4, 12, 9, 1, 'V');
  rect(lx - 1, 13, 3, 1, 'Y');
}
for (const lx of lamps) rect(lx - 2, 14, 5, 1, 'G');
for (const lx of [24, 136]) {
  for (let y = 15; y < 45; y++) {
    const hw = 2 + Math.floor((y - 15) / 3);
    rect(lx - hw, y, hw * 2 + 1, 1, 'W');
  }
}
for (let y = 15; y < 31; y++) {
  const hw = 1 + Math.floor((y - 15) / 4);
  rect(80 - hw, y, hw * 2 + 1, 1, 'V');
}

rect(0, 16, 53, 3, 'B');
rect(108, 16, 52, 3, 'B');
for (let x = 0; x < W; x += 20) {
  if (x > 52 && x < 108) continue;
  rect(x, 15, 2, 5, 'V');
}
for (const vx of [44, 116]) {
  rect(vx, 14, 3, 3, 'G');
  set(vx + 1, 15, 'R');
}
for (const dx of [8, 152]) {
  rect(dx, 19, 2, 44, 'B');
  for (let y = 24; y < 63; y += 12) rect(dx - 1, y, 4, 2, 'V');
}

function vat(x0, x1) {
  const cx = Math.floor((x0 + x1) / 2);
  rect(cx - 1, 20, 3, 8, 'B');
  rect(x0 + 2, 28, x1 - x0 - 3, 2, 'H');
  rect(x0, 30, x1 - x0 + 1, 30, 'C');
  rect(x0, 30, 2, 30, 'H');
  rect(x1 - 1, 30, 2, 30, 'V');
  for (const by of [36, 46, 56]) rect(x0, by, x1 - x0 + 1, 1, 'V');
  rect(cx - 3, 40, 7, 13, 'G');
  rect(cx - 3, 40, 7, 2, 'Y');
  set(cx - 1, 45, 'O');
  set(cx + 1, 49, 'O');
  rect(x0 + 4, 32, 5, 4, 'H');
  set(x0 + 6, 33, 'R');
  rect(x0 + 2, 60, 3, 3, 'V');
  rect(x1 - 4, 60, 3, 3, 'V');
}
vat(14, 40);
vat(120, 146);

rect(0, 71, W, 19, 'K');
rect(0, 76, W, 1, 'V');
rect(0, 82, W, 1, 'V');
rect(0, 63, W, 1, 'V');
rect(0, 64, W, 6, 'K');
for (let x = 4; x < W; x += 8) rect(x, 67, 2, 2, 'B');
rect(0, 70, W, 1, 'V');
for (let x = 12; x < W; x += 24) rect(x, 71, 2, 3, 'V');
for (const jx of [12, 36, 124, 148]) {
  rect(jx, 58, 6, 5, 'G');
  rect(jx, 57, 6, 1, 'Y');
  set(jx + 1, 59, 'T');
}

rect(18, 74, 13, 4, 'W');
rect(130, 74, 13, 4, 'W');
set(22, 75, 'Y');
set(135, 76, 'Y');

rect(0, 0, 3, H, 'K');
rect(W - 3, 0, 3, H, 'K');
rect(0, H - 2, W, 2, 'K');

const rgba = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const hex = PALETTE[grid[y][x]];
    const i = (y * W + x) * 4;
    rgba[i] = parseInt(hex.slice(1, 3), 16);
    rgba[i + 1] = parseInt(hex.slice(3, 5), 16);
    rgba[i + 2] = parseInt(hex.slice(5, 7), 16);
    rgba[i + 3] = 255;
  }
}

function main() {
  writeImage(OUT_DIR, 'title-bg', encodePNG(W, H, rgba), W, H);
  rmSync(join(OUT_DIR, 'title-bg.jpg'), { force: true });
  rmSync(join(OUT_DIR, 'title-bg.jpg.meta'), { force: true });
  console.log(`  title-bg.png (${W}x${H}, display x8 = 1280x720)`);
  console.log(`\nDone. exported to ${OUT_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
