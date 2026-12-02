import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, rmSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ASSETS = join(ROOT, 'bear_cocos', 'assets');
const RES = join(ASSETS, 'resources');

const lamejs = await import('@breezystack/lamejs');
const Mp3Encoder = lamejs.Mp3Encoder || (lamejs.default && lamejs.default.Mp3Encoder);

function dirMeta(uuid) {
  return { ver: '1.2.0', importer: 'directory', imported: true, uuid, files: [], subMetas: {}, userData: {} };
}

function ensureDirMeta(dir) {
  const meta = dir + '.meta';
  if (!existsSync(meta)) writeFileSync(meta, JSON.stringify(dirMeta(randomUUID()), null, 2));
}

mkdirSync(RES, { recursive: true });
ensureDirMeta(RES);

function moveFolder(name) {
  const src = join(ASSETS, name);
  const dst = join(RES, name);
  if (existsSync(src) && !existsSync(dst)) {
    renameSync(src, dst);
    if (existsSync(src + '.meta')) renameSync(src + '.meta', dst + '.meta');
  }
}

moveFolder('data');

const spritesSrc = join(ASSETS, 'textures', 'sprites');
const spritesDst = join(RES, 'sprites');
if (existsSync(spritesSrc) && !existsSync(spritesDst)) {
  mkdirSync(join(RES), { recursive: true });
  renameSync(spritesSrc, spritesDst);
  if (existsSync(spritesSrc + '.meta')) renameSync(spritesSrc + '.meta', spritesDst + '.meta');
}
const textures = join(ASSETS, 'textures');
if (existsSync(textures) && readdirSync(textures).length === 0) {
  rmSync(textures, { recursive: true });
  if (existsSync(textures + '.meta')) rmSync(textures + '.meta');
}

const audioDst = join(RES, 'audio');
mkdirSync(audioDst, { recursive: true });
ensureDirMeta(audioDst);

const audioSrc = join(ASSETS, 'audio');
let converted = 0;
if (existsSync(audioSrc)) {
  for (const f of readdirSync(audioSrc)) {
    if (!f.endsWith('.wav')) continue;
    const wav = readFileSync(join(audioSrc, f));
    const sampleRate = wav.readUInt32LE(24);
    const channels = wav.readUInt16LE(22);
    const dataStart = 44;
    const n = (wav.length - dataStart) / 2;
    const samples = new Int16Array(n);
    for (let i = 0; i < n; i++) samples[i] = wav.readInt16LE(dataStart + i * 2);
    const enc = new Mp3Encoder(channels, sampleRate, 64);
    const block = 1152;
    const parts = [];
    for (let i = 0; i < samples.length; i += block) {
      const chunk = samples.subarray(i, i + block);
      const buf = channels === 1 ? enc.encodeBuffer(chunk) : enc.encodeBuffer(chunk, chunk);
      if (buf.length) parts.push(Buffer.from(buf));
    }
    const end = enc.flush();
    if (end.length) parts.push(Buffer.from(end));
    const mp3 = Buffer.concat(parts);
    const name = f.replace(/\.wav$/, '.mp3');
    writeFileSync(join(audioDst, name), mp3);
    const meta = {
      ver: '1.0.0', importer: 'audio-clip', imported: true, uuid: randomUUID(),
      files: ['.json', '.mp3'], subMetas: {}, userData: { downloadMode: 0 },
    };
    writeFileSync(join(audioDst, name + '.meta'), JSON.stringify(meta, null, 2));
    converted++;
    console.log(`  ${name}  ${(mp3.length / 1024).toFixed(0)}KB`);
  }
  rmSync(audioSrc, { recursive: true });
  if (existsSync(audioSrc + '.meta')) rmSync(audioSrc + '.meta');
}

let patched = 0;
for (const f of readdirSync(spritesDst)) {
  if (!f.endsWith('.png.meta')) continue;
  const p = join(spritesDst, f);
  const m = JSON.parse(readFileSync(p, 'utf8'));
  for (const key of Object.keys(m.subMetas || {})) {
    const sub = m.subMetas[key];
    if (sub.importer === 'texture') {
      sub.userData.minfilter = 'nearest';
      sub.userData.magfilter = 'nearest';
    }
    if (sub.importer === 'sprite-frame') {
      const u = sub.userData;
      const w = u.rawWidth;
      const h = u.rawHeight;
      const hw = w / 2;
      const hh = h / 2;
      u.trimType = 'none';
      u.trimX = 0;
      u.trimY = 0;
      u.width = w;
      u.height = h;
      u.offsetX = 0;
      u.offsetY = 0;
      u.packable = false;
      u.vertices = {
        rawPosition: [-hw, -hh, 0, hw, -hh, 0, -hw, hh, 0, hw, hh, 0],
        indexes: [0, 1, 2, 2, 1, 3],
        uv: [0, h, w, h, 0, 0, w, 0],
        nuv: [0, 0, 1, 0, 0, 1, 1, 1],
        minPos: [-hw, -hh, 0],
        maxPos: [hw, hh, 0],
      };
    }
  }
  writeFileSync(p, JSON.stringify(m, null, 2));
  patched++;
}

console.log(`\nDone. mp3=${converted}, sprite metas patched=${patched}`);

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function walkDirs(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      out.push(p);
      walkDirs(p, out);
    }
  }
  return out;
}

let tsMeta = 0;
for (const f of walk(ASSETS)) {
  if (!f.endsWith('.ts') || existsSync(f + '.meta')) continue;
  writeFileSync(f + '.meta', JSON.stringify({
    ver: '4.0.24', importer: 'typescript', imported: true, uuid: randomUUID(),
    files: [], subMetas: {}, userData: {},
  }, null, 2));
  tsMeta++;
  console.log(`  meta + ${f.slice(ASSETS.length + 1)}`);
}
for (const d of walkDirs(ASSETS)) ensureDirMeta(d);
console.log(`script metas created=${tsMeta}`);

console.log('resources tree:');
for (const d of readdirSync(RES)) console.log('  ' + d);
