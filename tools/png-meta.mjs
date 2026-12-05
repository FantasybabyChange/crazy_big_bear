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

  const stride = width * 4;
  const raw = Buffer.alloc(height * (1 + stride));
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const row = y * (1 + stride);
    raw[row] = 4;
    for (let i = 0; i < stride; i++) {
      const si = y * stride + i;
      const a = i >= 4 ? rgba[si - 4] : 0;
      const b = y > 0 ? rgba[si - stride] : 0;
      const c = y > 0 && i >= 4 ? rgba[si - stride - 4] : 0;
      raw[row + 1 + i] = (rgba[si] - paeth(a, b, c)) & 255;
    }
  }

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function imageSize(buf) {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  let isPng = buf.length >= 24;
  for (let i = 0; isPng && i < 8; i++) if (buf[i] !== sig[i]) isPng = false;
  if (isPng) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), ext: 'png' };
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let off = 2;
    while (off + 9 < buf.length) {
      if (buf[off] !== 0xff) { off++; continue; }
      const marker = buf[off + 1];
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { w: buf.readUInt16BE(off + 7), h: buf.readUInt16BE(off + 5), ext: 'jpg' };
      }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { off += 2; continue; }
      off += 2 + buf.readUInt16BE(off + 2);
    }
    throw new Error('JPEG SOF marker not found');
  }
  throw new Error('not a PNG or JPEG');
}

export function imageMeta(uuid, name, w, h, filter = 'nearest', ext = 'png') {
  const hw = w / 2;
  const hh = h / 2;
  return {
    ver: '1.0.27',
    importer: 'image',
    imported: true,
    uuid,
    files: ['.json', `.${ext}`],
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
      hasAlpha: ext === 'png',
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

export function writeImage(outDir, name, buf, w, h, filter = 'nearest', ext = 'png') {
  ensureDirMeta(outDir);
  const imgPath = join(outDir, `${name}.${ext}`);
  const metaPath = imgPath + '.meta';
  writeFileSync(imgPath, buf);
  let uuid = randomUUID();
  if (existsSync(metaPath)) {
    const old = JSON.parse(readFileSync(metaPath, 'utf8'));
    if (old.uuid) uuid = old.uuid;
  }
  writeFileSync(metaPath, JSON.stringify(imageMeta(uuid, name, w, h, filter, ext), null, 2));
  return imgPath;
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
