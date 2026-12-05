import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { SPRITES, encodePNG } from './export-sprites.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'store');
const PREVIEW = join(ROOT, 'dist');

const SIZE = 144;
const SCALE = Number(process.argv[2]) || 4;
const BOX = 18;
const CELL = BOX * SCALE;
const BORDER = 3;

const FIELD = '#F5C542';
const INK = '#1F150C';

const LINEUP = ['brown', 'panda', 'sun', 'spectacled'];

function rgb(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

function buildLayers(kind) {
  const def = SPRITES[kind];
  const mask = [];
  const color = [];
  for (let y = 0; y < BOX; y++) {
    const mr = [];
    const cr = [];
    for (let x = 0; x < BOX; x++) {
      const sy = y - 1;
      const sx = x - 1;
      let hit = false;
      let c = null;
      if (sy >= 0 && sy < 16 && sx >= 0 && sx < 16) {
        const ch = def.map[sy][sx];
        if (ch !== '.' && def.palette[ch]) { hit = true; c = rgb(def.palette[ch]); }
      }
      mr.push(hit);
      cr.push(c);
    }
    mask.push(mr);
    color.push(cr);
  }
  const outline = [];
  for (let y = 0; y < BOX; y++) {
    const row = [];
    for (let x = 0; x < BOX; x++) {
      let v = false;
      for (let dy = -1; dy <= 1 && !v; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && ny < BOX && nx >= 0 && nx < BOX && mask[ny][nx]) { v = true; break; }
        }
      }
      row.push(v && !mask[y][x]);
    }
    outline.push(row);
  }
  return { mask, color, outline };
}

export function render(size, scale) {
  const cell = BOX * scale;
  const margin = Math.round((size - 2 * cell) / 3);
  const border = Math.max(1, Math.round(BORDER * size / SIZE));
  const buf = Buffer.alloc(size * size * 4);
  const field = rgb(FIELD);
  const ink = rgb(INK);
  const put = (x, y, c) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255;
  };

  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) put(x, y, field);

  const layers = LINEUP.map(buildLayers);
  for (let i = 0; i < layers.length; i++) {
    const ox = margin + (i % 2) * (cell + margin);
    const oy = margin + Math.floor(i / 2) * (cell + margin);
    const L = layers[i];
    for (let by = 0; by < BOX; by++) {
      for (let bx = 0; bx < BOX; bx++) {
        const c = L.mask[by][bx] ? L.color[by][bx] : (L.outline[by][bx] ? ink : null);
        if (!c) continue;
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) put(ox + bx * scale + sx, oy + by * scale + sy, c);
      }
    }
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x < border || y < border || x >= size - border || y >= size - border) put(x, y, ink);
    }
  }
  return buf;
}

function main() {
  mkdirSync(OUT, { recursive: true });
  mkdirSync(PREVIEW, { recursive: true });

  const icon = encodePNG(SIZE, SIZE, render(SIZE, SCALE));
  writeFileSync(join(OUT, 'icon-144.png'), icon);
  console.log(`store/icon-144.png  ${SIZE}x${SIZE}  ${(icon.length / 1024).toFixed(1)}KB`);

  const big = encodePNG(SIZE * 3, SIZE * 3, render(SIZE * 3, SCALE * 3));
  writeFileSync(join(PREVIEW, `icon-preview-s${SCALE}.png`), big);
  console.log(`dist/icon-preview-s${SCALE}.png  ${SIZE * 3}x${SIZE * 3}  ${(big.length / 1024).toFixed(1)}KB`);
  console.log(`lineup: ${LINEUP.join(' / ')}  scale=${SCALE}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
