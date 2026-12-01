let P = 4;
let WIDTH = 160;
let HEIGHT = 90;
let GROUND_Y = 36;

type Ctx = CanvasRenderingContext2D;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const X = (x: number) => Math.round((x * WIDTH) / 105);
const Y = (y: number) => Math.round((y * HEIGHT) / 80);

function px(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
}

function sky(ctx: Ctx, bands: string[]): void {
  const n = bands.length;
  for (let i = 0; i < n; i++) {
    const y0 = Math.round((GROUND_Y * i) / n);
    const y1 = Math.round((GROUND_Y * (i + 1)) / n);
    px(ctx, 0, y0, WIDTH, y1 - y0, bands[i]);
  }
}

function sun(ctx: Ctx, x: number, y: number, color: string): void {
  const rows = [2, 4, 6, 6, 4, 2];
  rows.forEach((w, i) => px(ctx, x - w / 2, y + i, w, 1, color));
}

function mountain(ctx: Ctx, x: number, h: number, color: string): void {
  const hh = Math.max(4, Math.round(h * 0.55));
  for (let i = 0; i < hh; i++) {
    const w = (hh - i) * 2;
    px(ctx, x - w / 2, GROUND_Y - 1 - i, w, 1, color);
  }
}

function pine(ctx: Ctx, x: number, h: number, leaf: string, trunk: string): void {
  px(ctx, x - 1, GROUND_Y - 3, 2, 3, trunk);
  for (let i = 0; i < 3; i++) {
    const w = 8 - i * 2;
    const y = GROUND_Y - 3 - i * 4;
    for (let r = 0; r < 4; r++) {
      const rw = Math.max(2, w - r * 2);
      px(ctx, x - rw / 2, y - r, rw, 1, leaf);
    }
  }
}

function oak(ctx: Ctx, x: number, canopy: string, trunk: string): void {
  px(ctx, x - 1, GROUND_Y - 6, 2, 6, trunk);
  px(ctx, x - 5, GROUND_Y - 12, 10, 5, canopy);
  px(ctx, x - 3, GROUND_Y - 14, 6, 2, canopy);
  px(ctx, x - 7, GROUND_Y - 10, 2, 3, canopy);
  px(ctx, x + 5, GROUND_Y - 10, 2, 3, canopy);
}

function deadTree(ctx: Ctx, x: number, color: string): void {
  px(ctx, x - 1, GROUND_Y - 12, 2, 12, color);
  px(ctx, x - 4, GROUND_Y - 10, 3, 1, color);
  px(ctx, x + 1, GROUND_Y - 8, 4, 1, color);
  px(ctx, x - 3, GROUND_Y - 13, 1, 3, color);
  px(ctx, x + 3, GROUND_Y - 11, 1, 3, color);
}

function ground(ctx: Ctx, edge: string, field: string, speckle: string): void {
  px(ctx, 0, GROUND_Y, WIDTH, 1, edge);
  px(ctx, 0, GROUND_Y + 1, WIDTH, HEIGHT - GROUND_Y - 1, field);
  for (let x = 0; x < WIDTH; x++) {
    for (let y = GROUND_Y + 2; y < HEIGHT; y++) {
      if ((x * 7 + y * 13) % 11 === 0) px(ctx, x, y, 1, 1, speckle);
    }
  }
  for (let x = 2; x < WIDTH; x += 7) {
    px(ctx, x, GROUND_Y + 4 + ((x * 13) % (HEIGHT - GROUND_Y - 8)), 2, 1, edge);
  }
}

function water(ctx: Ctx, y: number, h: number, color: string, sparkle: string, t: number): void {
  px(ctx, 0, y, WIDTH, h, color);
  const drift = Math.floor(t * 3) % 4;
  for (let x = 3; x < WIDTH; x += 9) {
    px(ctx, x + ((y * 3 + drift) % 4), y + 1 + ((x / 9) % (h - 1)), 3, 1, sparkle);
  }
}

function torch(ctx: Ctx, x: number, y: number, t: number): void {
  px(ctx, x, y + 2, 1, 6, '#6B4A2A');
  const f = Math.floor(t * 8) % 2;
  px(ctx, x - 1, y - f, 3, 2, '#F5A623');
  px(ctx, x, y - 1 - f, 1, 1, '#FFE9A8');
}

function hexWall(ctx: Ctx, fill: string, edge: string): void {
  const rows = Math.ceil(GROUND_Y / 7) + 1;
  const cols = Math.ceil(WIDTH / 8) + 1;
  for (let ry = 0; ry < rows; ry++) {
    for (let cx = 0; cx < cols; cx++) {
      const x = cx * 8 + (ry % 2 ? 4 : 0);
      const y = ry * 7;
      px(ctx, x + 1, y, 6, 1, edge);
      px(ctx, x, y + 1, 8, 4, edge);
      px(ctx, x + 1, y + 5, 6, 1, edge);
      px(ctx, x + 1, y + 1, 6, 4, fill);
    }
  }
}

function brambles(ctx: Ctx, color: string, thorn: string): void {
  for (let x = 0; x < WIDTH; x += 6) {
    px(ctx, x, GROUND_Y - 3, 4, 1, color);
    px(ctx, x + 2, GROUND_Y - 5, 3, 1, color);
    px(ctx, x + 4, GROUND_Y - 7, 1, 4, color);
    px(ctx, x + 1, GROUND_Y - 6, 1, 1, thorn);
    px(ctx, x + 5, GROUND_Y - 4, 1, 1, thorn);
  }
}

function fence(ctx: Ctx, x0: number, x1: number, color: string): void {
  for (let x = x0; x <= x1; x += 6) px(ctx, x, GROUND_Y - 7, 2, 7, color);
  px(ctx, x0, GROUND_Y - 5, x1 - x0 + 2, 1, color);
}

function bubbles(ctx: Ctx, color: string, t: number): void {
  const spots = [
    [12, 30],
    [34, 45],
    [58, 60],
    [80, 38],
    [95, 70],
  ];
  spots.forEach(([x, y], i) => {
    const rise = Math.floor((t * 2 + i) % 4);
    px(ctx, X(x), Y(y) - rise, 1, 1, color);
  });
}

function wind(ctx: Ctx, color: string, t: number): void {
  const d = Math.floor(t * 6) % 8;
  px(ctx, X(8) + d, 4, X(14), 1, color);
  px(ctx, X(60) - d, 8, X(18), 1, color);
  px(ctx, X(24) + d, 12, X(12), 1, color);
  px(ctx, X(76) - d, 6, X(14), 1, color);
}

function cloud(ctx: Ctx, x: number, y: number, w: number, color: string): void {
  px(ctx, x, y + 1, w, 2, color);
  px(ctx, x + 2, y, w - 4, 1, color);
  px(ctx, x + 1, y + 3, w - 2, 1, color);
}

function rock(ctx: Ctx, x: number, y: number, s: number, body: string, hi: string): void {
  px(ctx, x, y + 1, s, s - 1, body);
  px(ctx, x + 1, y, s - 2, 1, body);
  px(ctx, x + 1, y + 1, Math.max(1, s - 3), 1, hi);
}

function bush(ctx: Ctx, x: number, y: number, s: number, body: string, hi: string): void {
  px(ctx, x, y + 1, s, 2, body);
  px(ctx, x + 1, y, s - 2, 1, body);
  px(ctx, x + 1, y + 1, 1, 1, hi);
  px(ctx, x + s - 2, y + 2, 1, 1, hi);
}

function tuft(ctx: Ctx, x: number, y: number, color: string, sway: number): void {
  px(ctx, x + sway, y - 2, 1, 2, color);
  px(ctx, x + 1, y - 3, 1, 3, color);
  px(ctx, x + 2 - sway, y - 2, 1, 2, color);
}

interface Ambient {
  cloud: string | null;
  particle: string;
  mode: 'leaf' | 'firefly' | 'snow' | 'ember' | 'pollen' | 'mist';
  fg: string;
  fgHi: string;
}

const AMBIENT: Record<string, Ambient> = {
  river: { cloud: '#FFFFFF', particle: '#BFE3F0', mode: 'mist', fg: '#3E7D52', fgHi: '#6BAF7A' },
  mist: { cloud: '#C4CCD0', particle: '#D8DDE0', mode: 'mist', fg: '#5A6755', fgHi: '#8A9784' },
  outpost: { cloud: '#FAEBC8', particle: '#F5A623', mode: 'ember', fg: '#6B6B5A', fgHi: '#9A9A8A' },
  swamp: { cloud: null, particle: '#7DCE82', mode: 'firefly', fg: '#2C4A2C', fgHi: '#5A7D5A' },
  thorns: { cloud: '#DCD0E4', particle: '#8A5A8A', mode: 'leaf', fg: '#4A3A4A', fgHi: '#7A6A7A' },
  cliff: { cloud: '#E8F0F8', particle: '#FFFFFF', mode: 'snow', fg: '#6A7A88', fgHi: '#9AAAB8' },
  hive: { cloud: null, particle: '#F5C542', mode: 'pollen', fg: '#8A6A10', fgHi: '#D8B23A' },
  golden: { cloud: '#FCEFD0', particle: '#FFFFFF', mode: 'pollen', fg: '#A8823A', fgHi: '#F5D78A' },
  thicket: { cloud: '#FFFFFF', particle: '#E8A0BF', mode: 'leaf', fg: '#2E6B42', fgHi: '#5A9E6F' },
  forest: { cloud: '#FFFFFF', particle: '#7DCE82', mode: 'leaf', fg: '#3E7D52', fgHi: '#6BAF7A' },
};

function ambient(ctx: Ctx, biome: string, t: number): void {
  const a = AMBIENT[biome] ?? AMBIENT.forest;
  if (a.cloud) {
    const span = WIDTH + 24;
    const c1 = ((t * 1.2) % span) - 12;
    const c2 = ((t * 0.7 + span * 0.5) % span) - 12;
    cloud(ctx, c1, Math.round(GROUND_Y * 0.25), 14, a.cloud);
    cloud(ctx, c2, Math.round(GROUND_Y * 0.5), 10, a.cloud);
  }
  const midY = GROUND_Y + Math.round((HEIGHT - GROUND_Y) * 0.3);
  rock(ctx, X(18), midY, 4, a.fg, a.fgHi);
  bush(ctx, X(46), midY + 3, 5, a.fg, a.fgHi);
  rock(ctx, X(82), midY + 1, 3, a.fg, a.fgHi);
  bush(ctx, X(64), GROUND_Y + 3, 4, a.fg, a.fgHi);
  const fgY = HEIGHT - 2;
  for (let x = 1; x < WIDTH; x += 5) {
    const sway = Math.round(Math.sin(t * 2 + x * 0.7));
    tuft(ctx, x, fgY, a.fgHi, sway);
  }
  rock(ctx, X(8), HEIGHT - 4, 5, a.fg, a.fgHi);
  rock(ctx, X(92), HEIGHT - 5, 6, a.fg, a.fgHi);
  for (let i = 0; i < 10; i++) {
    const seed = i * 37;
    let x = (seed * 13) % WIDTH;
    let y = GROUND_Y + ((seed * 7) % (HEIGHT - GROUND_Y));
    if (a.mode === 'leaf') {
      x = (x + Math.floor(t * 4 + i * 3)) % WIDTH;
      y = GROUND_Y + ((y - GROUND_Y + Math.floor(t * 3)) % (HEIGHT - GROUND_Y));
    } else if (a.mode === 'snow') {
      x = (x + Math.round(Math.sin(t + i) * 2) + WIDTH) % WIDTH;
      y = GROUND_Y + ((y - GROUND_Y + Math.floor(t * 4)) % (HEIGHT - GROUND_Y));
    } else if (a.mode === 'ember' || a.mode === 'pollen') {
      y = GROUND_Y + ((y - GROUND_Y - Math.floor(t * 3) + (HEIGHT - GROUND_Y) * 4) % (HEIGHT - GROUND_Y));
      x = (x + Math.round(Math.sin(t * 1.5 + i) * 2) + WIDTH) % WIDTH;
    } else if (a.mode === 'firefly') {
      x = (x + Math.round(Math.sin(t * 0.8 + i * 2) * 3) + WIDTH) % WIDTH;
      y = GROUND_Y + ((y - GROUND_Y + Math.round(Math.cos(t * 0.6 + i) * 2) + (HEIGHT - GROUND_Y)) % (HEIGHT - GROUND_Y));
      if (Math.floor(t * 2 + i) % 3 === 0) continue;
    } else {
      x = (x + Math.floor(t * 2)) % WIDTH;
    }
    px(ctx, x, y, 1, 1, a.particle);
  }
}

export function drawScene(ctx: Ctx, biome: string, w: number, h: number, t = 0): void {
  P = clamp(Math.round(h / 90), 4, 12);
  WIDTH = Math.max(40, Math.round(w / P));
  HEIGHT = Math.max(30, Math.round(h / P));
  GROUND_Y = Math.round(HEIGHT * 0.4);
  ctx.imageSmoothingEnabled = false;
  switch (biome) {
    case 'river':
      sky(ctx, ['#7EC8E3', '#9AD7EA', '#BFE6F0', '#DFF3F7']);
      sun(ctx, X(88), 6, '#FFE9A8');
      mountain(ctx, X(20), 14, '#7FBF9A');
      mountain(ctx, X(70), 18, '#6BAF8A');
      pine(ctx, X(8), 10, '#3E7D52', '#6B4A2A');
      pine(ctx, X(97), 11, '#3E7D52', '#6B4A2A');
      water(ctx, GROUND_Y - 3, 3, '#4A90B8', '#BFE3F0', t);
      px(ctx, X(20), GROUND_Y - 3, 1, 3, '#3E7D52');
      px(ctx, X(22), GROUND_Y - 2, 1, 2, '#3E7D52');
      px(ctx, X(74), GROUND_Y - 3, 1, 3, '#3E7D52');
      ground(ctx, '#6BAF7A', '#5A8E6F', '#4A7D5F');
      break;
    case 'mist':
      sky(ctx, ['#8A97A0', '#9AA7AE', '#AAB5BB', '#BAC3C7']);
      sun(ctx, X(84), 8, '#D8DDE0');
      mountain(ctx, X(30), 16, '#7A8790');
      mountain(ctx, X(80), 12, '#6E7B84');
      deadTree(ctx, X(12), '#4A4A48');
      deadTree(ctx, X(92), '#4A4A48');
      px(ctx, 0, 8, X(40), 2, '#C4CCD0');
      px(ctx, X(55), 11, X(50), 2, '#C4CCD0');
      px(ctx, X(10), GROUND_Y, X(60), 2, '#C4CCD0');
      ground(ctx, '#8A9784', '#6B7866', '#5A6755');
      break;
    case 'outpost':
      sky(ctx, ['#E8B48A', '#EFC9A0', '#F5DDB8', '#FAEBC8']);
      sun(ctx, X(86), 10, '#F5A623');
      mountain(ctx, X(16), 18, '#8A7A6A');
      mountain(ctx, X(88), 14, '#7A6A5A');
      fence(ctx, X(30), X(72), '#6B4A2A');
      torch(ctx, X(26), 8, t);
      torch(ctx, X(78), 8, t);
      ground(ctx, '#9A9A8A', '#7A7A6A', '#6B6B5A');
      break;
    case 'swamp':
      sky(ctx, ['#7A8C7A', '#8A9C88', '#9AAC96', '#AABCA4']);
      sun(ctx, X(82), 8, '#D8D8A8');
      deadTree(ctx, X(10), '#3E3E32');
      deadTree(ctx, X(94), '#3E3E32');
      oak(ctx, X(50), '#4A6B4A', '#3E3E32');
      water(ctx, GROUND_Y - 3, 3, '#3E5A4A', '#5A7D68', t);
      bubbles(ctx, '#7DCE82', t);
      ground(ctx, '#5A7D5A', '#3E5A3E', '#2C4A2C');
      break;
    case 'thorns':
      sky(ctx, ['#B8A8C8', '#C4B4D2', '#D0C0DC', '#DCD0E4']);
      sun(ctx, X(86), 8, '#F0E6F5');
      mountain(ctx, X(24), 14, '#8A7A9A');
      mountain(ctx, X(76), 18, '#7A6A8A');
      deadTree(ctx, X(14), '#3E2A3E');
      deadTree(ctx, X(90), '#3E2A3E');
      brambles(ctx, '#3E2A3E', '#8A5A8A');
      ground(ctx, '#7A6A7A', '#5A4A5A', '#4A3A4A');
      break;
    case 'cliff':
      sky(ctx, ['#6A8CB8', '#7E9CC4', '#92ACD0', '#A6BCDC']);
      sun(ctx, X(88), 6, '#F5F0D8');
      mountain(ctx, X(18), 26, '#D8E0E8');
      mountain(ctx, X(52), 20, '#C4D0DC');
      mountain(ctx, X(86), 24, '#D8E0E8');
      wind(ctx, '#E8F0F8', t);
      pine(ctx, X(8), 8, '#3E6B52', '#5A4A3A');
      pine(ctx, X(98), 8, '#3E6B52', '#5A4A3A');
      ground(ctx, '#9AAAB8', '#7A8A98', '#6A7A88');
      break;
    case 'hive':
      sky(ctx, ['#8A6A3A', '#9A7A44', '#AA8A4E', '#BA9A58']);
      hexWall(ctx, '#C9A227', '#6B4F10');
      px(ctx, X(20), Y(62), 2, 4, '#F5C542');
      px(ctx, X(60), Y(60), 2, 6, '#F5C542');
      px(ctx, X(88), Y(63), 2, 3, '#F5C542');
      ground(ctx, '#D8B23A', '#B8922A', '#8A6A10');
      break;
    case 'golden':
      sky(ctx, ['#F5D78A', '#F8E0A0', '#FAE8B8', '#FCEFD0']);
      sun(ctx, X(52), 4, '#FFF3C4');
      hexWall(ctx, '#FFE9A8', '#C9A227');
      px(ctx, X(14), Y(24), 1, 1, '#FFFFFF');
      px(ctx, X(70), Y(18), 1, 1, '#FFFFFF');
      px(ctx, X(92), Y(40), 1, 1, '#FFFFFF');
      px(ctx, X(34), Y(52), 1, 1, '#FFFFFF');
      ground(ctx, '#F5D78A', '#D8B54A', '#A8823A');
      break;
    case 'thicket':
      sky(ctx, ['#6BB8D8', '#8ACCE4', '#AEDCEE', '#D2ECF5']);
      sun(ctx, X(90), 6, '#FFE9A8');
      mountain(ctx, X(40), 16, '#5A9E6F');
      pine(ctx, X(6), 12, '#2E6B42', '#6B4A2A');
      pine(ctx, X(16), 9, '#3E7D52', '#6B4A2A');
      pine(ctx, X(88), 12, '#2E6B42', '#6B4A2A');
      pine(ctx, X(98), 10, '#3E7D52', '#6B4A2A');
      oak(ctx, X(30), '#5A9E6F', '#6B4A2A');
      oak(ctx, X(74), '#4A8E5F', '#6B4A2A');
      px(ctx, X(46), Y(70), 1, 1, '#E8A0BF');
      px(ctx, X(62), Y(70), 1, 1, '#F4D03F');
      ground(ctx, '#5A9E6F', '#3E7D52', '#2E6B42');
      break;
    default:
      sky(ctx, ['#7EC8E3', '#9AD7EA', '#BFE6F0', '#DFF3F7']);
      sun(ctx, X(88), 6, '#FFE9A8');
      mountain(ctx, X(14), 12, '#7FBF9A');
      mountain(ctx, X(78), 16, '#6BAF8A');
      pine(ctx, X(6), 10, '#3E7D52', '#6B4A2A');
      pine(ctx, X(98), 11, '#3E7D52', '#6B4A2A');
      oak(ctx, X(26), '#5A9E6F', '#6B4A2A');
      px(ctx, X(40), Y(70), 1, 1, '#E8A0BF');
      px(ctx, X(66), Y(70), 1, 1, '#F4D03F');
      px(ctx, X(84), Y(70), 1, 1, '#E8A0BF');
      ground(ctx, '#6BAF7A', '#4A8E5F', '#3E7D52');
      break;
  }
  ambient(ctx, biome, t);
}
