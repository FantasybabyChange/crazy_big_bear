import { readFileSync, existsSync, statSync, readdirSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { writeImage } from './png-meta.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ASSETS = join(ROOT, 'bear_cocos', 'assets');
const RES = join(ASSETS, 'resources');
const OUT_DIR = join(RES, 'bg');

function readIHDR(buf) {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length < 24) throw new Error('file too short to be a PNG');
  for (let i = 0; i < 8; i++) if (buf[i] !== sig[i]) throw new Error('not a PNG (bad signature)');
  if (buf.toString('ascii', 12, 16) !== 'IHDR') throw new Error('first PNG chunk is not IHDR');
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

function sizeOf(dir) {
  if (!existsSync(dir)) return 0;
  let total = 0;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) total += sizeOf(p);
    else if (!f.endsWith('.meta')) total += statSync(p).size;
  }
  return total;
}

function main() {
  const src = process.argv[2];
  if (!src) {
    console.error('usage: npm run bg:import -- <path-to-title-bg.png>');
    console.error('  HD 16:9 PNG, >=1280x720 (recommend 2560x1440 master; compress to fit the 2MB asset budget)');
    process.exit(1);
  }
  const srcPath = resolve(src);
  if (!existsSync(srcPath)) { console.error(`file not found: ${srcPath}`); process.exit(1); }
  const buf = readFileSync(srcPath);
  let dims;
  try { dims = readIHDR(buf); } catch (e) { console.error(`invalid PNG: ${e.message}`); process.exit(1); }
  const { w, h } = dims;
  if (w < 1280 || h < 720) { console.error(`HD title bg must be >=1280x720, got ${w}x${h}`); process.exit(1); }
  if (w * 9 !== h * 16) { console.error(`HD title bg must be exactly 16:9, got ${w}x${h} (ratio ${(w / h).toFixed(4)}); use 2560x1440 / 1920x1080 / 1280x720`); process.exit(1); }

  const out = writeImage(OUT_DIR, 'title-bg', buf, w, h, 'linear');
  const bgKb = statSync(out).size / 1024;
  console.log(`  imported title-bg.png (${w}x${h}, linear filter, ${bgKb.toFixed(0)}KB, uuid preserved)`);
  console.log(`  -> ${out}`);

  const assets = sizeOf(join(RES, 'audio')) + sizeOf(join(RES, 'sprites')) + sizeOf(join(RES, 'tiles')) + sizeOf(OUT_DIR) + sizeOf(join(RES, 'data')) + sizeOf(join(ASSETS, 'scripts')) + sizeOf(join(ASSETS, 'core'));
  const assetsKb = assets / 1024;
  console.log(`  assets total now ${assetsKb.toFixed(0)}KB (budget 2048KB; wechat main package 4096KB incl. trimmed engine)`);
  if (assets >= 2048 * 1024) {
    console.log('  WARNING: over the 2MB asset budget; check:cocos package-size gate will FAIL.');
    console.log('  Compress the PNG (tinypng/pngquant) or downscale to 1280x720; audio already ~1493KB.');
    console.log('  If still over, compress audio or move title-bg to a wechat subpackage (follow-up decision).');
  } else {
    console.log('  ok: under the 2MB asset budget.');
  }
  console.log('\nDone. Run npm run check:cocos to verify.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
