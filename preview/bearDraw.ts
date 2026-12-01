export const SPECIES_NAMES: Record<string, string> = {
  brown: '棕熊',
  panda: '大熊猫',
  polar: '北极熊',
  black: '亚洲黑熊',
  sun: '马来熊',
  sloth: '懒熊',
  spectacled: '眼镜熊',
};

interface SpriteDef {
  map: string[];
  palette: Record<string, string>;
}

const BROWN: SpriteDef = {
  map: [
    '................',
    '..BB........BB..',
    '.BIIB......BIIB.',
    '.BIIB......BIIB.',
    '..BBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBB.',
    '.BBNBBBBBBBBNBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBMMMMMMBBBB.',
    '.BBBBMMNNMMBBBB.',
    '.BBBBMMMMMMBBBB.',
    '..BBBBBBBBBBBB..',
    '..BBBBBBBBBBBB..',
    '..DBBBBBBBBBBD..',
    '..DD........DD..',
    '................',
  ],
  palette: { B: '#8B5A2B', I: '#C89B6A', M: '#C89B6A', N: '#26160C', D: '#5E3A1A' },
};

const PANDA: SpriteDef = {
  map: [
    '................',
    '..NN........NN..',
    '.NNNN......NNNN.',
    '.NNNN......NNNN.',
    '..WWWWWWWWWWWW..',
    '.WWWWWWWWWWWWWW.',
    '.WNNWWWWWWWWNNW.',
    '.WNWWWWWWWWWWNW.',
    '.WWWWWWWWWWWWWW.',
    '.WWWWWWNNWWWWWW.',
    '.WWWWWWWWWWWWWW.',
    '..WWWWWWWWWWWW..',
    '..NWWWWWWWWWWN..',
    '..NNWWWWWWWWNN..',
    '..NN........NN..',
    '................',
  ],
  palette: { W: '#F2EFE6', N: '#20242A' },
};

const POLAR: SpriteDef = {
  map: [
    '................',
    '...WW......WW...',
    '..WLLW....WLLW..',
    '..WLLW....WLLW..',
    '..WWWWWWWWWWWW..',
    '.WWWWWWWWWWWWWW.',
    '.WWNWWWWWWWWNWW.',
    '.WWWWWWWWWWWWWW.',
    '.WWWWLLLLLLWWWW.',
    '.WWWWLLNNLLWWWW.',
    '.WWWWWLLLLWWWWW.',
    '..WWWWWWWWWWWW..',
    '..WWWWWWWWWWWW..',
    '..LWWWWWWWWWWL..',
    '..LL........LL..',
    '................',
  ],
  palette: { W: '#E8F0F2', L: '#B9CFD6', N: '#2A3438' },
};

const BLACK: SpriteDef = {
  map: [
    '................',
    '..DD........DD..',
    '.DIID......DIID.',
    '.DIID......DIID.',
    '..DDDDDDDDDDDD..',
    '.DDDDDDDDDDDDDD.',
    '.DDNDDDDDDDDNDD.',
    '.DDDDDDDDDDDDDD.',
    '.DDDDTTTTTTDDDD.',
    '.DDDDTTNNTTDDDD.',
    '.DDDDTTTTTTDDDD.',
    '..DDDDDDDDDDDD..',
    '..DDDWWWWWWDDD..',
    '..DDDDWWWWDDDD..',
    '..DD........DD..',
    '................',
  ],
  palette: { D: '#2E2A28', I: '#6B5A4A', T: '#C9A87C', N: '#120D0A', W: '#F2EFE6' },
};

const SUN: SpriteDef = {
  map: [
    '................',
    '.BBB........BBB.',
    'BIIIB......BIIIB',
    'BIIIB......BIIIB',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBNBBBBBBBBNBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBTTTTTTBBBB.',
    '.BBBBTTNNTTBBBB.',
    '..BBBBTTTTBBBB..',
    '..BBBOOOOOOBBB..',
    '..BBBOOOOOOBBB..',
    '..DBBBBBBBBBBD..',
    '..DD........DD..',
    '................',
  ],
  palette: { B: '#4A3222', I: '#8A6A4A', T: '#C9A87C', O: '#E8912A', N: '#1A120C', D: '#2E1F14' },
};

const SLOTH: SpriteDef = {
  map: [
    '................',
    '..D.D......D.D..',
    '.DDDDD....DDDDD.',
    '.DDDDDDDDDDDDDD.',
    'DDDDDDDDDDDDDDDD',
    '.DDNDDDDDDDDNDD.',
    '.DDDDDDDDDDDDDD.',
    '.DDDMMMMMMMMDDD.',
    '.DDDMMNMMNMMDDD.',
    '.DDDMMMMMMMMDDD.',
    '.DDDDMMMMMMDDDD.',
    '..DDDDDDDDDDDD..',
    '.DDDDDDDDDDDDDD.',
    '..D.DDDDDDDD.D..',
    '..DD........DD..',
    '................',
  ],
  palette: { D: '#3B332C', M: '#D8C9A8', N: '#171310' },
};

const SPECTACLED: SpriteDef = {
  map: [
    '................',
    '..DD........DD..',
    '.DIID......DIID.',
    '.DIID......DIID.',
    '..DDDDDDDDDDDD..',
    '.DDDDDDDDDDDDDD.',
    '.DTTNDDDDDDNTTD.',
    '.DTTDDDDDDDDTTD.',
    '.DDDDTTTTTTDDDD.',
    '.DDDDTTNNTTDDDD.',
    '.DDDDTTTTTTDDDD.',
    '..DDDDDDDDDDDD..',
    '..DDDTTTTTTDDD..',
    '..DDDDTTTTDDDD..',
    '..DD........DD..',
    '................',
  ],
  palette: { D: '#4A3A2A', I: '#8A6A4A', T: '#D8B878', N: '#1A120C' },
};

const WOLF: SpriteDef = {
  map: [
    '................',
    '.D.D........D.D.',
    '.DDD........DDD.',
    '.DDDD......DDDD.',
    '..BBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBB.',
    '.BBNBBBBBBBBNBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBLLLLLLBBBB.',
    '.BBBBLLNNLLBBBB.',
    '.BBBBWLNNLWBBBB.',
    '..BBBBLLLLBBBB..',
    '..BBBBBBBBBBBB..',
    '..DBBBBBBBBBBD..',
    '..DD........DD..',
    '................',
  ],
  palette: { B: '#6B7B8C', D: '#46525E', L: '#A8B4BE', N: '#1E242A', W: '#F2EFE6' },
};

const BOAR: SpriteDef = {
  map: [
    '................',
    '..DD........DD..',
    '.DDDD......DDDD.',
    '..BBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBB.',
    '.BBNBBBBBBBBNBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBDDDDDDBBBB.',
    '.BBBDDNDDNDDBBB.',
    '.BBBBDDDDDDBBBB.',
    '.BWBBBBBBBBBBWB.',
    '..BBBBBBBBBBBB..',
    '..BBBBBBBBBBBB..',
    '..DBBBBBBBBBBD..',
    '..DD........DD..',
    '................',
  ],
  palette: { B: '#7D5A44', D: '#5A3E2C', N: '#2A1C12', W: '#F2EFE6' },
};

const BAT: SpriteDef = {
  map: [
    '................',
    '.D..D......D..D.',
    '.DD.DD....DD.DD.',
    '.DDD.DDDDDD.DDD.',
    '.DDDDDBBBBDDDDD.',
    '..DDDBRBBRBDDD..',
    '..DDBBBBBBBBDD..',
    '...DBBWBBWBD....',
    '...DBBBBBBBD....',
    '....DBBBBBD.....',
    '.....DBBBD......',
    '......DDD.......',
    '................',
    '................',
    '................',
    '................',
  ],
  palette: { D: '#3E3348', B: '#5B4B6B', R: '#E74C3C', W: '#F2EFE6' },
};

const BLACKBEAR: SpriteDef = {
  map: [
    '................',
    '..DD........DD..',
    '.DIID......DIID.',
    '.DIID......DIID.',
    '..DDDDDDDDDDDD..',
    '.DDDDDDDDDDDDRD.',
    '.DDNDDDDDDDDNRD.',
    '.DDDDDDDDDDDDRD.',
    '.DDDDTTTTTTDDDD.',
    '.DDDDTTNNTTDDDD.',
    '.DDDDTTTTTTDDDD.',
    '..DDDDDDDDDDDD..',
    '..DDDWWWWWWDDD..',
    '..DDDDWWWWDDDD..',
    '..DD........DD..',
    '................',
  ],
  palette: { D: '#2E2A28', I: '#6B5A4A', T: '#C9A87C', N: '#120D0A', W: '#F2EFE6', R: '#C0392B' },
};

const WOLFKING: SpriteDef = {
  map: [
    '....O.OOOO.O....',
    '.D.D........D.D.',
    '.DDD........DDD.',
    '.DDDD......DDDD.',
    '..BBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBB.',
    '.BBRBBBBBBBBRBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBLLLLLLBBBB.',
    '.BBBBLLNNLLBBBB.',
    '.BBBBWLNNLWBBBB.',
    '.DBBBBLLLLBBBBD.',
    '.DDBBBBBBBBBBDD.',
    '..DBBBBBBBBBBD..',
    '..DD........DD..',
    '................',
  ],
  palette: { B: '#4A4E69', D: '#2E3148', L: '#8A8FA8', R: '#E74C3C', W: '#F2EFE6', O: '#C9A227', N: '#1E242A' },
};

export const SPRITES: Record<string, SpriteDef> = {
  brown: BROWN,
  panda: PANDA,
  polar: POLAR,
  black: BLACK,
  sun: SUN,
  sloth: SLOTH,
  spectacled: SPECTACLED,
  wolf: WOLF,
  boar: BOAR,
  bat: BAT,
  blackbear: BLACKBEAR,
  wolfking: WOLFKING,
};

const cache = new Map<string, { norm: HTMLCanvasElement; white: HTMLCanvasElement }>();
const dissolveNoise = new Map<string, number[]>();

function noiseFor(kind: string): number[] {
  let n = dissolveNoise.get(kind);
  if (!n) {
    n = Array.from({ length: 256 }, () => Math.random());
    dissolveNoise.set(kind, n);
  }
  return n;
}

function build(kind: string): { norm: HTMLCanvasElement; white: HTMLCanvasElement } {
  const def = SPRITES[kind] ?? BROWN;
  const norm = document.createElement('canvas');
  norm.width = 16;
  norm.height = 16;
  const nctx = norm.getContext('2d')!;
  const white = document.createElement('canvas');
  white.width = 16;
  white.height = 16;
  const wctx = white.getContext('2d')!;
  def.map.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const color = def.palette[ch];
      if (!color) continue;
      nctx.fillStyle = color;
      nctx.fillRect(x, y, 1, 1);
      wctx.fillStyle = '#FFFFFF';
      wctx.fillRect(x, y, 1, 1);
    }
  });
  return { norm, white };
}

export function drawCreature(
  ctx: CanvasRenderingContext2D,
  kind: string,
  _color: string,
  x: number,
  y: number,
  r: number,
  alpha = 1,
  flash = 0,
  dissolve = 0,
): void {
  const def = SPRITES[kind] ?? BROWN;
  const scale = Math.max(1, Math.round((r * 2) / 16));
  const px = 16 * scale;
  const ox = Math.round(x - px / 2);
  const oy = Math.round(y - px / 2);
  if (dissolve > 0) {
    if (dissolve >= 1) return;
    const noise = noiseFor(kind);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = alpha;
    def.map.forEach((row, yy) => {
      for (let xx = 0; xx < row.length; xx++) {
        const ch = row[xx];
        if (ch === '.') continue;
        const color = def.palette[ch];
        if (!color) continue;
        if (noise[yy * 16 + xx] > dissolve) {
          ctx.fillStyle = color;
          ctx.fillRect(ox + xx * scale, oy + yy * scale, scale, scale);
        }
      }
    });
    ctx.restore();
    return;
  }
  let entry = cache.get(kind);
  if (!entry) {
    entry = build(kind);
    cache.set(kind, entry);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;
  ctx.drawImage(entry.norm, ox, oy, px, px);
  if (flash > 0) {
    ctx.globalAlpha = alpha * flash * 0.8;
    ctx.drawImage(entry.white, ox, oy, px, px);
  }
  ctx.restore();
}
