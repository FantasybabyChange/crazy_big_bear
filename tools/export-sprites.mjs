// 精灵图导出脚本：把 bearDraw.ts 的字符画批量生成 PNG
// 用法: node tools/export-sprites.mjs
// 输出: bear_cocos/assets/textures/sprites/*.png

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { deflateSync } from 'zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'resources', 'sprites');

// ---- 精灵定义（与 preview/bearDraw.ts 保持一致）----

export const SPRITES = {
  brown: {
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
  },
  panda: {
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
  },
  polar: {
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
  },
  black: {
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
  },
  sun: {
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
  },
  sloth: {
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
  },
  spectacled: {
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
  },
  wolf: {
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
  },
  boar: {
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
  },
  bat: {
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
  },
  blackbear: {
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
  },
  wolfking: {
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
  },
};

// ---- PNG 编码（无依赖，纯 Node 实现）----

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[i] = c;
    }
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

export function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // 像素数据：每行前加 filter byte (0)
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0;
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = y * (1 + width * 4) + 1 + x * 4;
      raw[di] = rgba[si];
      raw[di + 1] = rgba[si + 1];
      raw[di + 2] = rgba[si + 2];
      raw[di + 3] = rgba[si + 3];
    }
  }

  const compressed = deflateSync(raw);

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- 主逻辑 ----

function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const SCALE = 1; // 16x16 原始尺寸，Cocos 里再缩放

  for (const [kind, def] of Object.entries(SPRITES)) {
    const w = 16 * SCALE;
    const h = 16 * SCALE;
    const rgba = Buffer.alloc(w * h * 4);

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const ch = def.map[y][x];
        if (ch === '.') continue;
        const hex = def.palette[ch];
        if (!hex) continue;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        for (let sy = 0; sy < SCALE; sy++) {
          for (let sx = 0; sx < SCALE; sx++) {
            const px = x * SCALE + sx;
            const py = y * SCALE + sy;
            const i = (py * w + px) * 4;
            rgba[i] = r;
            rgba[i + 1] = g;
            rgba[i + 2] = b;
            rgba[i + 3] = 255;
          }
        }
      }
    }

    const png = encodePNG(w, h, rgba);
    const outPath = join(OUT_DIR, `${kind}.png`);
    writeFileSync(outPath, png);
    console.log(`  ${kind}.png (${w}x${h})`);
  }

  console.log(`\nDone. ${Object.keys(SPRITES).length} sprites exported to ${OUT_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
