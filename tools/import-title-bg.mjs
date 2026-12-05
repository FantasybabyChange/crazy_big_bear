import { readFileSync, existsSync, statSync, readdirSync, rmSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { writeImage, imageSize } from './png-meta.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ASSETS = join(ROOT, 'bear_cocos', 'assets');
const RES = join(ASSETS, 'resources');
const OUT_DIR = join(RES, 'bg');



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
    console.error('usage: npm run bg:import -- <path-to-title-bg.png|jpg>');
    console.error('  HD 16:9 PNG/JPEG, >=960x540 (recommend 2560x1440 master; quantize/downscale to fit the 2MB asset budget)');
    process.exit(1);
  }
  const srcPath = resolve(src);
  if (!existsSync(srcPath)) { console.error(`file not found: ${srcPath}`); process.exit(1); }
  const buf = readFileSync(srcPath);
  let dims;
  try { dims = imageSize(buf); } catch (e) { console.error(`invalid image: ${e.message}`); process.exit(1); }
  const { w, h, ext } = dims;
  if (w < 960 || h < 540) { console.error(`HD title bg must be >=960x540, got ${w}x${h}`); process.exit(1); }
  if (w * 9 !== h * 16) { console.error(`HD title bg must be exactly 16:9, got ${w}x${h} (ratio ${(w / h).toFixed(4)}); use 2560x1440 / 1920x1080 / 1280x720 / 960x540`); process.exit(1); }
  if (buf.length > 400 * 1024) { console.error(`title bg ${Math.round(buf.length / 1024)}KB exceeds the 400KB bg budget (2MB assets / 4MB wechat main package); quantize to <=160 colors and/or downscale to 960x540`); process.exit(1); }

  const out = writeImage(OUT_DIR, 'title-bg', buf, w, h, 'linear', ext);
  for (const other of ['png', 'jpg']) {
    if (other === ext) continue;
    rmSync(join(OUT_DIR, `title-bg.${other}`), { force: true });
    rmSync(join(OUT_DIR, `title-bg.${other}.meta`), { force: true });
  }
  const bgKb = statSync(out).size / 1024;
  console.log(`  imported title-bg.${ext} (${w}x${h}, linear filter, ${bgKb.toFixed(0)}KB, uuid preserved)`);
  console.log(`  -> ${out}`);

  const assets = sizeOf(join(RES, 'audio')) + sizeOf(join(RES, 'sprites')) + sizeOf(join(RES, 'tiles')) + sizeOf(OUT_DIR) + sizeOf(join(RES, 'data')) + sizeOf(join(ASSETS, 'scripts')) + sizeOf(join(ASSETS, 'core'));
  const assetsKb = assets / 1024;
  console.log(`  assets total now ${assetsKb.toFixed(0)}KB (budget 2048KB; wechat main package 4096KB incl. trimmed engine)`);
  if (assets >= 2048 * 1024) {
    console.log('  WARNING: over the 2MB asset budget; check:cocos package-size gate will FAIL.');
    console.log('  Compress the image (tinypng/pngquant, or JPEG q80-85) or downscale to 1280x720; audio already ~1493KB.');
    console.log('  If still over, compress audio or move title-bg to a wechat subpackage (follow-up decision).');
  } else {
    console.log('  ok: under the 2MB asset budget.');
  }
  console.log('\nDone. Run npm run check:cocos to verify.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
