import { join, dirname } from 'path';
import { writeFileSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { encodePNG } from './png-meta.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'dist', 'title-hd.png');

const W = 1280;
const H = 720;

const C = {
  K: [31, 21, 12],
  D: [27, 42, 32],
  P: [35, 54, 41],
  Cc: [46, 64, 52],
  Hh: [53, 73, 60],
  Wd: [58, 43, 30],
  B: [74, 59, 40],
  V: [42, 31, 18],
  L: [22, 36, 28],
  G: [201, 162, 39],
  Y: [245, 197, 66],
  T: [232, 213, 163],
  M: [168, 184, 160],
  O: [255, 140, 0],
  R: [239, 83, 80],
};
const shade = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const STONE = mix(C.M, C.D, 0.55);
const IRON = shade(C.K, 1.5);
const SMOKE = shade(C.M, 0.45);
const MOSS = shade(C.P, 1.25);

const img = new Float32Array(W * H * 3);
const AA = 0.8;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const covOf = (d, r) => smooth((r - d) / AA + 0.5);

function each(x0, y0, x1, y1, fn) {
  const xa = Math.max(0, Math.floor(x0));
  const ya = Math.max(0, Math.floor(y0));
  const xb = Math.min(W - 1, Math.ceil(x1));
  const yb = Math.min(H - 1, Math.ceil(y1));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) fn(x, y);
}
function over(x, y, cov, col, alpha) {
  const a = cov * alpha;
  if (a <= 0) return;
  const i = (y * W + x) * 3;
  img[i] += (col[0] - img[i]) * a;
  img[i + 1] += (col[1] - img[i + 1]) * a;
  img[i + 2] += (col[2] - img[i + 2]) * a;
}
function add(x, y, cov, col, s) {
  const a = cov * s;
  if (a <= 0) return;
  const i = (y * W + x) * 3;
  img[i] += col[0] * a;
  img[i + 1] += col[1] * a;
  img[i + 2] += col[2] * a;
}
function ellipse(cx, cy, rx, ry, col, alpha, mode) {
  each(cx - rx - AA, cy - ry - AA, cx + rx + AA, cy + ry + AA, (x, y) => {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    const d = Math.sqrt(dx * dx + dy * dy);
    const cov = covOf(d, 1);
    if (mode === 'add') add(x, y, cov, col, alpha);
    else over(x, y, cov, col, alpha);
  });
}
function capsule(x0, y0, x1, y1, r, col, alpha, mode) {
  each(Math.min(x0, x1) - r - AA, Math.min(y0, y1) - r - AA, Math.max(x0, x1) + r + AA, Math.max(y0, y1) + r + AA, (x, y) => {
    const vx = x1 - x0;
    const vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    let t = ((x - x0) * vx + (y - y0) * vy) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = x0 + vx * t;
    const py = y0 + vy * t;
    const d = Math.sqrt((x - px) * (x - px) + (y - py) * (y - py));
    const cov = covOf(d, r);
    if (mode === 'add') add(x, y, cov, col, alpha);
    else over(x, y, cov, col, alpha);
  });
}
function box(x0, y0, x1, y1, col, alpha, mode) {
  each(x0 - AA, y0 - AA, x1 + AA, y1 + AA, (x, y) => {
    const dx = Math.max(x0 - x, 0, x - x1);
    const dy = Math.max(y0 - y, 0, y - y1);
    const d = Math.sqrt(dx * dx + dy * dy);
    const cov = covOf(d, 0);
    if (mode === 'add') add(x, y, cov, col, alpha);
    else over(x, y, cov, col, alpha);
  });
}
function glow(cx, cy, r, col, s) {
  each(cx - r, cy - r, cx + r, cy + r, (x, y) => {
    const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r;
    if (d >= 1) return;
    const f = (1 - d) * (1 - d);
    add(x, y, f, col, s);
  });
}
function cone(ax, ay, angle, half, len, col, s) {
  each(ax - len, ay - len, ax + len, ay + len, (x, y) => {
    const dx = x - ax;
    const dy = y - ay;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > len || dist < 1) return;
    let da = Math.atan2(dy, dx) - angle;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const spread = half * (0.25 + 0.75 * (dist / len));
    if (Math.abs(da) > spread) return;
    const edge = 1 - Math.abs(da) / spread;
    const fall = 1 - dist / len;
    add(x, y, edge * edge * fall * fall, col, s);
  });
}

const CENTER_X0 = 470;
const CENTER_X1 = 810;
function centerMask(x) {
  if (x < CENTER_X0 - 60 || x > CENTER_X1 + 60) return 1;
  if (x >= CENTER_X0 && x <= CENTER_X1) return 0.18;
  if (x < CENTER_X0) return 0.18 + 0.82 * smooth((CENTER_X0 - x) / 60);
  return 0.18 + 0.82 * smooth((x - CENTER_X1) / 60);
}

for (let y = 0; y < H; y++) {
  const t = y / H;
  const top = shade(STONE, 0.5);
  const mid = shade(STONE, 0.75);
  const bot = shade(C.D, 0.8);
  const col = t < 0.5 ? mix(top, mid, t / 0.5) : mix(mid, bot, (t - 0.5) / 0.5);
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    img[i] = col[0];
    img[i + 1] = col[1];
    img[i + 2] = col[2];
  }
}
glow(700, 520, 420, C.O, 0.16);
glow(1150, 620, 300, C.O, 0.12);

function gear(cx, cy, r, col) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    box(cx + Math.cos(a) * r - 5, cy + Math.sin(a) * r - 5, cx + Math.cos(a) * r + 5, cy + Math.sin(a) * r + 5, col, 1);
  }
  ellipse(cx, cy, r, r, col, 1);
  ellipse(cx, cy, r * 0.62, r * 0.62, shade(col, 0.6), 1);
  ellipse(cx, cy, r * 0.2, r * 0.2, col, 1);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    capsule(cx, cy, cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, r * 0.1, col, 1);
  }
}
function chainV(x, y0, y1) {
  for (let y = y0; y < y1; y += 16) {
    ellipse(x, y, 5, 8, IRON, 1);
    ellipse(x, y, 2.5, 5, shade(STONE, 0.6), 1);
  }
  capsule(x, y1, x + 10, y1 + 16, 4, IRON, 1);
  capsule(x + 10, y1 + 16, x + 2, y1 + 26, 4, IRON, 1);
}
function smokePlume(x, y0, drift, red) {
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const px = x + drift * t * t * 90;
    const py = y0 - t * 190;
    const r = 18 + t * 52;
    const col = red && i < 3 ? mix(C.R, SMOKE, 0.4 + t * 0.6) : SMOKE;
    ellipse(px, py, r, r * 0.8, col, 0.6 - t * 0.34);
  }
}
function torch(x, y) {
  box(x - 3, y, x + 3, y + 26, IRON, 1);
  box(x - 7, y + 22, x + 7, y + 30, shade(C.B, 1), 1);
  ellipse(x, y - 6, 7, 12, C.O, 0.9, 'add');
  ellipse(x, y - 10, 4, 8, C.Y, 0.9, 'add');
  glow(x, y - 6, 60, C.O, 0.3);
  cone(x, y - 6, -Math.PI / 2, 0.4, 120, C.O, 0.1);
}
function catwalk(x0, x1, y) {
  box(x0, y, x1, y + 8, IRON, 1);
  box(x0, y - 16, x1, y - 13, shade(IRON, 1.2), 1);
  for (let x = x0; x < x1; x += 26) box(x, y - 16, x + 3, y, shade(IRON, 1.1), 1);
  for (let x = x0 + 14; x < x1; x += 64) {
    capsule(x, y - 2, x, y - 16, 3, shade(C.K, 1.2), 1);
    ellipse(x, y - 19, 3.4, 3.4, shade(C.K, 1.2), 1);
  }
}
function furnace(x, y, w, h) {
  box(x - 4, y - 4, x + w + 4, y + h + 4, IRON, 1);
  box(x, y, x + w, y + h, mix(C.O, C.R, 0.2), 0.95, 'add');
  box(x, y, x + w, y + h * 0.4, mix(C.Y, C.O, 0.5), 0.85, 'add');
  glow(x + w / 2, y + h / 2, w * 1.6, C.O, 0.3);
}
function gothicWindow(x, y, w, h) {
  box(x, y, x + w, y + h, IRON, 1);
  box(x + 3, y + 6, x + w - 3, y + h, mix(C.O, C.R, 0.3), 0.8, 'add');
  capsule(x + w / 2, y + 6, x + w / 2, y - 6, w * 0.32, mix(C.O, C.R, 0.3), 0.7, 'add');
  box(x + w / 2 - 1.5, y, x + w / 2 + 1.5, y + h, IRON, 1);
}

box(0, 0, 300, H, shade(STONE, 0.8), 1);
for (let y = 0; y < H; y += 46) {
  box(0, y, 300, y + 3, shade(STONE, 0.6), 1);
  const off = (y / 46) % 2 === 0 ? 40 : 90;
  for (let x = off; x < 300; x += 90) box(x, y, x + 3, y + 46, shade(STONE, 0.6), 1);
}
ellipse(210, 250, 120, 200, shade(STONE, 0.5), 1);
ellipse(210, 250, 96, 176, shade(C.D, 0.7), 1);
for (const [mx, my, mr] of [[40, 90, 30], [120, 40, 26], [20, 300, 34], [90, 420, 30], [30, 560, 36], [150, 120, 22]]) {
  ellipse(mx, my, mr, mr * 0.7, MOSS, 0.5);
}
torch(60, 120);
torch(250, 190);
box(0, 620, 430, H, shade(STONE, 0.55), 1);
box(0, 620, 430, 632, shade(STONE, 0.8), 1);
for (const [rx, ry, rr] of [[330, 640, 20], [390, 660, 26], [60, 650, 18], [200, 668, 22]]) {
  ellipse(rx, ry, rr, rr * 0.6, shade(STONE, 0.7), 1);
}

box(560, 140, 596, 240, shade(STONE, 0.6), 1);
box(640, 120, 676, 240, shade(STONE, 0.55), 1);
box(720, 160, 752, 240, shade(STONE, 0.6), 1);
box(552, 136, 604, 152, IRON, 1);
box(632, 116, 684, 132, IRON, 1);
box(712, 156, 760, 172, IRON, 1);
smokePlume(578, 140, 1, true);
smokePlume(658, 120, 1.4, true);
smokePlume(736, 160, 0.8, false);
box(470, 240, 880, 560, shade(STONE, 0.5), 1);
box(470, 240, 880, 252, shade(STONE, 0.7), 1);
for (const wx of [500, 560, 620, 680, 740, 800]) gothicWindow(wx, 300, 34, 70);
for (const wx of [520, 600, 680, 760]) gothicWindow(wx, 420, 30, 56);
gear(620, 470, 56, IRON);
gear(706, 520, 38, shade(IRON, 1.15));
gear(540, 520, 30, shade(IRON, 0.9));
furnace(600, 500, 70, 46);
furnace(760, 470, 56, 40);
furnace(480, 520, 48, 36);
catwalk(430, 900, 470);
catwalk(450, 900, 560);
catwalk(470, 900, 620);
box(880, 240, 900, 620, shade(STONE, 0.55), 1);
capsule(880, 300, 940, 340, 8, IRON, 1);
capsule(940, 340, 940, 420, 8, IRON, 1);

box(900, 320, 1280, 356, IRON, 1);
box(900, 316, 1280, 322, shade(IRON, 1.3), 1);
box(960, 288, 1160, 318, shade(IRON, 1.1), 1);
for (let i = 0; i < 8; i++) ellipse(980 + i * 24, 302, 6, 6, i % 3 === 0 ? C.R : C.Y, 0.7, 'add');
box(1000, 356, 1100, 720, shade(STONE, 0.5), 1);
box(1000, 356, 1010, 720, shade(STONE, 0.7), 1);
gear(1160, 620, 78, IRON);
gear(1250, 560, 44, shade(IRON, 1.1));
capsule(1240, 356, 1240, 480, 10, IRON, 1);
capsule(1240, 480, 1270, 520, 10, IRON, 1);
chainV(470, 0, 260);
chainV(520, 0, 320);
chainV(860, 0, 240);
chainV(1240, 0, 200);
chainV(940, 0, 150);

const E = (cx, cy, rx, ry) => ({ t: 'e', cx, cy, rx, ry });
const Cap = (x0, y0, x1, y1, r) => ({ t: 'c', x0, y0, x1, y1, r });
function covAt(shapes, x, y, ox, oy) {
  let cov = 0;
  for (const s of shapes) {
    let d;
    if (s.t === 'e') {
      const dx = (x + ox - s.cx) / s.rx;
      const dy = (y + oy - s.cy) / s.ry;
      d = Math.sqrt(dx * dx + dy * dy);
      cov = Math.max(cov, covOf(d, 1));
    } else {
      const vx = s.x1 - s.x0;
      const vy = s.y1 - s.y0;
      const len2 = vx * vx + vy * vy || 1;
      let t = ((x + ox - s.x0) * vx + (y + oy - s.y0) * vy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = s.x0 + vx * t;
      const py = s.y0 + vy * t;
      d = Math.sqrt((x + ox - px) * (x + ox - px) + (y + oy - py) * (y + oy - py));
      cov = Math.max(cov, covOf(d, s.r));
    }
  }
  return cov;
}
function bboxOf(shapes) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of shapes) {
    if (s.t === 'e') { x0 = Math.min(x0, s.cx - s.rx); x1 = Math.max(x1, s.cx + s.rx); y0 = Math.min(y0, s.cy - s.ry); y1 = Math.max(y1, s.cy + s.ry); }
    else { x0 = Math.min(x0, s.x0 - s.r, s.x1 - s.r); x1 = Math.max(x1, s.x0 + s.r, s.x1 + s.r); y0 = Math.min(y0, s.y0 - s.r, s.y1 - s.r); y1 = Math.max(y1, s.y0 + s.r, s.y1 + s.r); }
  }
  return [x0, y0, x1, y1];
}
function paintFigure(shapes, base, litCol, shadCol, rimCol, band) {
  const [x0, y0, x1, y1] = bboxOf(shapes);
  each(x0 - 4, y0 - 4, x1 + 4, y1 + 4, (x, y) => {
    const cov = covAt(shapes, x, y, 0, 0);
    if (cov <= 0) return;
    over(x, y, cov, base, 1);
    const lit = Math.max(0, cov - covAt(shapes, x, y, -band, band));
    if (lit > 0) add(x, y, lit, litCol, 0.5);
    const shad = Math.max(0, cov - covAt(shapes, x, y, band, -band));
    if (shad > 0) over(x, y, shad, shadCol, 0.5);
    const rim = Math.max(0, covAt(shapes, x, y, -3, 3) - cov);
    if (rim > 0) add(x, y, rim, rimCol, 0.9);
  });
}

function companion(cx, baseY, h, kind) {
  const lean = h * 0.10;
  const hipY = baseY - h * 0.34;
  const shY = baseY - h * 0.60;
  const shX = cx + lean;
  const hdX = cx + lean * 1.4;
  const hdY = baseY - h * 0.78;
  const hr = h * 0.17;
  ellipse(cx, baseY + 3, h * 0.28, 6, C.K, 0.5);
  const shapes = [
    Cap(cx, hipY, shX, shY, h * 0.20),
    E(hdX, hdY, hr, hr * 0.94),
    E(hdX - hr * 0.72, hdY - hr * 0.80, hr * 0.36, hr * 0.36),
    E(hdX + hr * 0.72, hdY - hr * 0.80, hr * 0.36, hr * 0.36),
    Cap(cx + h * 0.10, hipY, cx + h * 0.20, baseY, h * 0.075),
    Cap(cx - h * 0.10, hipY, cx - h * 0.18, baseY, h * 0.075),
    Cap(shX, shY, shX + h * 0.26, shY - h * 0.10, h * 0.065),
    Cap(shX - h * 0.06, shY, cx - h * 0.22, hipY + h * 0.10, h * 0.065),
  ];
  const body = kind === 'panda' ? shade(C.T, 0.62) : kind === 'spectacled' ? shade(C.B, 1.2) : shade(C.B, kind === 'sun' ? 1.4 : 1.55);
  paintFigure(shapes, body, shade(C.Y, 0.5), shade(C.K, 1.1), C.Y, Math.max(8, h * 0.10));
  if (kind === 'panda') {
    ellipse(hdX - hr * 0.72, hdY - hr * 0.80, hr * 0.36, hr * 0.36, C.K, 0.95);
    ellipse(hdX + hr * 0.72, hdY - hr * 0.80, hr * 0.36, hr * 0.36, C.K, 0.95);
    ellipse(hdX - hr * 0.34, hdY - hr * 0.05, hr * 0.26, hr * 0.30, C.K, 0.9);
    ellipse(hdX + hr * 0.34, hdY - hr * 0.05, hr * 0.26, hr * 0.30, C.K, 0.9);
  }
  ellipse(hdX + hr * 0.16, hdY + hr * 0.32, hr * 0.44, hr * 0.32, shade(C.T, 0.82), 0.92);
  ellipse(hdX - hr * 0.30, hdY - hr * 0.10, hr * 0.10, hr * 0.12, kind === 'panda' ? C.T : C.K, 0.95);
  ellipse(hdX + hr * 0.30, hdY - hr * 0.10, hr * 0.10, hr * 0.12, kind === 'panda' ? C.T : C.K, 0.95);
  if (kind === 'sun') ellipse(cx + lean * 0.4, hipY - h * 0.06, h * 0.13, h * 0.16, C.O, 0.9);
  if (kind === 'spectacled') {
    ellipse(hdX - hr * 0.30, hdY - hr * 0.10, hr * 0.22, hr * 0.18, shade(C.T, 0.85), 0.9);
    ellipse(hdX + hr * 0.30, hdY - hr * 0.10, hr * 0.22, hr * 0.18, shade(C.T, 0.85), 0.9);
    ellipse(hdX - hr * 0.30, hdY - hr * 0.10, hr * 0.10, hr * 0.12, C.K, 0.95);
    ellipse(hdX + hr * 0.30, hdY - hr * 0.10, hr * 0.10, hr * 0.12, C.K, 0.95);
  }
  const fx = shX + h * 0.26;
  const fy = shY - h * 0.10;
  if (kind === 'brown') {
    capsule(fx, fy - h * 0.30, fx, fy + h * 0.16, h * 0.03, shade(C.B, 1.2), 1);
    box(fx - h * 0.10, fy - h * 0.34, fx + h * 0.10, fy - h * 0.20, shade(IRON, 1.3), 1);
  }
  if (kind === 'panda') {
    capsule(fx, fy - h * 0.26, fx, fy + h * 0.12, h * 0.03, shade(C.B, 1.2), 1);
    box(fx - h * 0.09, fy - h * 0.32, fx + h * 0.09, fy - h * 0.20, shade(IRON, 1.4), 1);
  }
  if (kind === 'sun') capsule(fx - h * 0.06, fy - h * 0.30, fx + h * 0.10, fy + h * 0.14, h * 0.02, shade(C.B, 1.3), 1);
  if (kind === 'spectacled') {
    box(fx - 6, fy - 8, fx + 6, fy + 8, shade(C.V, 1.2), 1);
    glow(fx, fy, 22, C.Y, 0.5);
    ellipse(fx, fy, 4, 6, C.Y, 0.9, 'add');
  }
}
function cloakedHero(cx, baseY, h) {
  ellipse(cx, baseY + 3, h * 0.30, 6, C.K, 0.55);
  const shapes = [
    Cap(cx, baseY - h * 0.30, cx + h * 0.04, baseY - h * 0.66, h * 0.22),
    E(cx + h * 0.04, baseY - h * 0.76, h * 0.16, h * 0.17),
    Cap(cx - h * 0.16, baseY - h * 0.60, cx - h * 0.24, baseY - h * 0.05, h * 0.10),
    Cap(cx + h * 0.16, baseY - h * 0.60, cx + h * 0.26, baseY - h * 0.05, h * 0.10),
    Cap(cx - h * 0.08, baseY - h * 0.30, cx - h * 0.10, baseY, h * 0.07),
    Cap(cx + h * 0.08, baseY - h * 0.30, cx + h * 0.12, baseY, h * 0.07),
  ];
  paintFigure(shapes, shade(C.V, 1.25), shade(C.M, 0.3), shade(C.K, 0.9), shade(C.M, 0.5), Math.max(8, h * 0.10));
  ellipse(cx + h * 0.06, baseY - h * 0.76, h * 0.10, h * 0.11, shade(C.K, 0.7), 0.95);
  capsule(cx + h * 0.26, baseY - h * 0.95, cx + h * 0.26, baseY - h * 0.05, h * 0.022, shade(C.B, 1.3), 1);
  capsule(cx + h * 0.26, baseY - h * 0.95, cx + h * 0.30, baseY - h * 1.02, h * 0.035, shade(IRON, 1.4), 1);
}
companion(96, 646, 152, 'brown');
companion(180, 652, 170, 'panda');
companion(258, 648, 150, 'sun');
companion(330, 654, 150, 'spectacled');
cloakedHero(404, 660, 176);

function lantern(x, y) {
  capsule(x, y - 16, x, y - 6, 2, IRON, 1);
  box(x - 9, y - 6, x + 9, y + 14, IRON, 1);
  box(x - 6, y - 3, x + 6, y + 11, C.R, 0.9, 'add');
  glow(x, y + 4, 46, C.R, 0.5);
}
function mastiffBoss(cx, baseY, h) {
  const shY = baseY - h * 0.62;
  const hdY = baseY - h * 0.84;
  const shapes = [
    Cap(cx, baseY - h * 0.30, cx, shY, h * 0.16),
    E(cx, shY, h * 0.26, h * 0.15),
    E(cx - h * 0.10, shY + h * 0.02, h * 0.10, h * 0.08),
    E(cx + h * 0.10, shY + h * 0.02, h * 0.10, h * 0.08),
    E(cx, hdY, h * 0.16, h * 0.13),
    E(cx - h * 0.10, hdY + h * 0.08, h * 0.09, h * 0.07),
    E(cx + h * 0.10, hdY + h * 0.08, h * 0.09, h * 0.07),
    E(cx, hdY + h * 0.10, h * 0.08, h * 0.06),
    E(cx - h * 0.13, hdY - h * 0.10, h * 0.04, h * 0.06),
    E(cx + h * 0.13, hdY - h * 0.10, h * 0.04, h * 0.06),
    Cap(cx - h * 0.24, shY, cx - h * 0.34, baseY - h * 0.30, h * 0.09),
    Cap(cx + h * 0.24, shY, cx + h * 0.34, baseY - h * 0.30, h * 0.09),
    Cap(cx - h * 0.10, baseY - h * 0.30, cx - h * 0.12, baseY, h * 0.09),
    Cap(cx + h * 0.10, baseY - h * 0.30, cx + h * 0.12, baseY, h * 0.09),
  ];
  paintFigure(shapes, shade(C.B, 1.3), shade(C.Y, 0.4), shade(C.K, 1.0), C.R, Math.max(10, h * 0.10));
  ellipse(cx, hdY + h * 0.05, h * 0.10, h * 0.07, shade(C.K, 1.2), 0.9);
  ellipse(cx - h * 0.07, hdY - h * 0.03, h * 0.03, h * 0.03, C.R, 0.95, 'add');
  ellipse(cx + h * 0.07, hdY - h * 0.03, h * 0.03, h * 0.03, C.R, 0.95, 'add');
  capsule(cx - h * 0.24, shY - h * 0.06, cx + h * 0.24, shY + h * 0.10, h * 0.03, IRON, 1);
  capsule(cx - h * 0.24, shY + h * 0.10, cx + h * 0.24, shY - h * 0.06, h * 0.03, IRON, 1);
  for (let i = 0; i < 5; i++) ellipse(cx - h * 0.24 + i * h * 0.12, shY - h * 0.06 + (i % 2) * h * 0.16, h * 0.02, h * 0.02, shade(IRON, 1.5), 1);
  lantern(cx - h * 0.34, baseY - h * 0.26);
  lantern(cx + h * 0.34, baseY - h * 0.26);
  chainV(cx - h * 0.30, 0, shY - h * 0.02);
  chainV(cx + h * 0.30, 0, shY - h * 0.02);
}
function horseKnight(cx, baseY, h) {
  const shY = baseY - h * 0.60;
  const hdY = baseY - h * 0.86;
  const shapes = [
    Cap(cx, baseY - h * 0.28, cx, shY, h * 0.20),
    E(cx, shY, h * 0.22, h * 0.14),
    E(cx, hdY, h * 0.08, h * 0.10),
    Cap(cx, hdY, cx - h * 0.16, hdY + h * 0.10, h * 0.05),
    E(cx - h * 0.04, hdY - h * 0.14, h * 0.025, h * 0.06),
    E(cx + h * 0.04, hdY - h * 0.14, h * 0.025, h * 0.06),
    Cap(cx - h * 0.20, shY, cx - h * 0.26, baseY - h * 0.30, h * 0.07),
    Cap(cx + h * 0.20, shY, cx + h * 0.26, baseY - h * 0.30, h * 0.07),
    Cap(cx - h * 0.08, baseY - h * 0.28, cx - h * 0.10, baseY, h * 0.07),
    Cap(cx + h * 0.08, baseY - h * 0.28, cx + h * 0.10, baseY, h * 0.07),
  ];
  paintFigure(shapes, shade(STONE, 0.9), shade(C.M, 0.5), shade(C.K, 1.0), shade(C.M, 0.6), Math.max(8, h * 0.09));
  capsule(cx + h * 0.06, hdY - h * 0.12, cx + h * 0.10, shY, h * 0.04, shade(C.K, 1.2), 1);
  capsule(cx + h * 0.26, baseY - h * 0.30, cx + h * 0.42, baseY - h * 0.70, h * 0.022, shade(C.M, 0.8), 1);
}
mastiffBoss(1010, 318, 240);
horseKnight(1180, 318, 250);

for (let i = 0; i < 40; i++) {
  const x = (i * 173) % W;
  const y = 120 + ((i * 97) % 520);
  const m = centerMask(x);
  ellipse(x, y, 1.4, 1.4, C.O, 0.2 * m, 'add');
}
for (const [fy, fa] of [[360, 0.12], [480, 0.14], [600, 0.14]]) {
  ellipse(640, fy, 720, 44, shade(C.M, 0.35), fa);
}
ellipse(680, 560, 300, 90, shade(C.M, 0.3), 0.16);
ellipse(230, 660, 320, 70, shade(C.M, 0.35), 0.38);
ellipse(120, 610, 220, 55, shade(C.M, 0.32), 0.26);
ellipse(360, 640, 180, 60, shade(C.M, 0.32), 0.24);

for (let y = 0; y < H; y++) {
  for (let x = CENTER_X0 - 60; x < CENTER_X1 + 60; x++) {
    const m = 1 - centerMask(x);
    if (m <= 0) continue;
    const i = (y * W + x) * 3;
    const col = shade(C.D, 0.6);
    const a = 0.55 * m;
    img[i] += (col[0] - img[i]) * a;
    img[i + 1] += (col[1] - img[i + 1]) * a;
    img[i + 2] += (col[2] - img[i + 2]) * a;
  }
}

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const l = (0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2]) / 255;
    const sh = smooth((0.35 - l) / 0.35) * 0.16;
    const hi = smooth((l - 0.55) / 0.45) * 0.10;
    if (sh > 0) {
      img[i] += (C.D[0] - img[i]) * sh;
      img[i + 1] += (C.D[1] - img[i + 1]) * sh;
      img[i + 2] += (C.D[2] - img[i + 2]) * sh;
    }
    if (hi > 0) {
      img[i] += (C.O[0] - img[i]) * hi;
      img[i + 1] += (C.O[1] - img[i + 1]) * hi;
      img[i + 2] += (C.O[2] - img[i + 2]) * hi;
    }
    const nx = (x - W / 2) / (W / 2);
    const ny = (y - H / 2) / (H / 2);
    const d = Math.sqrt(nx * nx + ny * ny);
    const v = smooth((d - 0.62) / 0.55);
    const f = 1 - 0.5 * v;
    img[i] *= f;
    img[i + 1] *= f;
    img[i + 2] *= f;
  }
}

const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  rgba[i * 4] = Math.max(0, Math.min(255, Math.round(img[i * 3])));
  rgba[i * 4 + 1] = Math.max(0, Math.min(255, Math.round(img[i * 3 + 1])));
  rgba[i * 4 + 2] = Math.max(0, Math.min(255, Math.round(img[i * 3 + 2])));
  rgba[i * 4 + 3] = 255;
}

function main() {
  writeFileSync(OUT, encodePNG(W, H, rgba));
  console.log(`  title-hd preview (${W}x${H}) -> ${OUT}`);
  console.log('  install: npm run bg:import -- dist/title-hd.png');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
