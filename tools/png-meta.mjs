import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { randomUUID } from 'crypto';
import { deflateSync } from 'zlib';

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
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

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

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function imageMeta(uuid, name, w, h, filter = 'nearest') {
  const hw = w / 2;
  const hh = h / 2;
  return {
    ver: '1.0.27',
    importer: 'image',
    imported: true,
    uuid,
    files: ['.json', '.png'],
    subMetas: {
      '6c48a': {
        importer: 'texture',
        uuid: `${uuid}@6c48a`,
        displayName: name,
        id: '6c48a',
        name: 'texture',
        userData: {
          wrapModeS: 'clamp-to-edge',
          wrapModeT: 'clamp-to-edge',
          imageUuidOrDatabaseUri: uuid,
          isUuid: true,
          visible: false,
          minfilter: filter,
          magfilter: filter,
          mipfilter: 'none',
          anisotropy: 0,
        },
        ver: '1.0.22',
        imported: true,
        files: ['.json'],
        subMetas: {},
      },
      f9941: {
        importer: 'sprite-frame',
        uuid: `${uuid}@f9941`,
        displayName: name,
        id: 'f9941',
        name: 'spriteFrame',
        userData: {
          trimThreshold: 1,
          rotated: false,
          offsetX: 0,
          offsetY: 0,
          trimX: 0,
          trimY: 0,
          width: w,
          height: h,
          rawWidth: w,
          rawHeight: h,
          borderTop: 0,
          borderBottom: 0,
          borderLeft: 0,
          borderRight: 0,
          packable: false,
          pixelsToUnit: 100,
          pivotX: 0.5,
          pivotY: 0.5,
          meshType: 0,
          vertices: {
            rawPosition: [-hw, -hh, 0, hw, -hh, 0, -hw, hh, 0, hw, hh, 0],
            indexes: [0, 1, 2, 2, 1, 3],
            uv: [0, h, w, h, 0, 0, w, 0],
            nuv: [0, 0, 1, 0, 0, 1, 1, 1],
            minPos: [-hw, -hh, 0],
            maxPos: [hw, hh, 0],
          },
          isUuid: true,
          imageUuidOrDatabaseUri: `${uuid}@6c48a`,
          atlasUuid: '',
          trimType: 'none',
        },
        ver: '1.0.12',
        imported: true,
        files: ['.json'],
        subMetas: {},
      },
    },
    userData: {
      type: 'sprite-frame',
      fixAlphaTransparencyArtifacts: false,
      hasAlpha: true,
      redirect: `${uuid}@6c48a`,
    },
  };
}

export function dirMeta(uuid) {
  return { ver: '1.2.0', importer: 'directory', imported: true, uuid, files: [], subMetas: {}, userData: {} };
}

export function ensureDirMeta(dir) {
  mkdirSync(dir, { recursive: true });
  const meta = dir + '.meta';
  if (!existsSync(meta)) writeFileSync(meta, JSON.stringify(dirMeta(randomUUID()), null, 2));
}

export function writeImage(outDir, name, png, w, h, filter = 'nearest') {
  ensureDirMeta(outDir);
  const pngPath = join(outDir, `${name}.png`);
  const metaPath = pngPath + '.meta';
  writeFileSync(pngPath, png);
  let uuid = randomUUID();
  if (existsSync(metaPath)) {
    const old = JSON.parse(readFileSync(metaPath, 'utf8'));
    if (old.uuid) uuid = old.uuid;
  }
  writeFileSync(metaPath, JSON.stringify(imageMeta(uuid, name, w, h, filter), null, 2));
  return pngPath;
}

export function rasterize(def, scale = 1) {
  const w = 16 * scale;
  const h = 16 * scale;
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
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const i = ((y * scale + sy) * w + (x * scale + sx)) * 4;
          rgba[i] = r;
          rgba[i + 1] = g;
          rgba[i + 2] = b;
          rgba[i + 3] = 255;
        }
      }
    }
  }
  return { w, h, rgba };
}

export function validateArt(label, defs) {
  const problems = [];
  for (const [name, def] of Object.entries(defs)) {
    if (def.map.length !== 16) problems.push(`${label}/${name}: ${def.map.length} rows, expected 16`);
    def.map.forEach((row, y) => {
      if (row.length !== 16) problems.push(`${label}/${name} row ${y}: ${row.length} chars, expected 16`);
      for (const ch of row) {
        if (ch === '.') continue;
        if (!def.palette[ch]) problems.push(`${label}/${name} row ${y}: char '${ch}' not in palette`);
      }
    });
    for (const [ch, hex] of Object.entries(def.palette)) {
      if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) problems.push(`${label}/${name}: palette ${ch}='${hex}' not #RRGGBB`);
    }
  }
  return problems;
}

export function flipV(map) {
  return map.slice().reverse();
}

export function rotateCW(map) {
  const out = [];
  for (let x = 0; x < 16; x++) {
    let row = '';
    for (let y = 15; y >= 0; y--) row += map[y][x];
    out.push(row);
  }
  return out;
}

export function rotateCCW(map) {
  const out = [];
  for (let x = 15; x >= 0; x--) {
    let row = '';
    for (let y = 0; y < 16; y++) row += map[y][x];
    out.push(row);
  }
  return out;
}

export { dirname, join };
