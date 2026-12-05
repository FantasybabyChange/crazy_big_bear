import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD_ROOT = join(ROOT, 'bear_cocos/build');

let fail = 0;
let warns = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const bad = (m) => { fail++; console.log(`  FAIL ${m}`); };
const warn = (m) => { warns++; console.log(`  WARN ${m}`); };
const check = (c, m) => (c ? ok(m) : bad(m));

const PLACEHOLDER_APPIDS = ['wx6ac3f5090a6b99c5', 'wxd1001b264cb4f3a2'];

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const candidates = existsSync(BUILD_ROOT)
  ? readdirSync(BUILD_ROOT)
    .filter((d) => /^wechatgame/.test(d) && existsSync(join(BUILD_ROOT, d, 'game.json')))
    .map((d) => ({ d, t: statSync(join(BUILD_ROOT, d, 'game.json')).mtimeMs }))
    .sort((a, b) => b.t - a.t)
  : [];
const target = process.argv[2] || candidates[0]?.d;
if (!target) { console.log('FAIL no wechatgame build found - build in Cocos Creator first'); process.exit(1); }
const B = join(BUILD_ROOT, target);
console.log(`auditing build/${target}${candidates.length > 1 ? ` (newest of ${candidates.length}: ${candidates.map((c) => c.d).join(', ')})` : ''}`);

console.log('1. package shell');
const game = JSON.parse(readFileSync(join(B, 'game.json'), 'utf8'));
check(/^landscape/.test(game.deviceOrientation ?? ''), `game.json deviceOrientation=${game.deviceOrientation} (must be landscape*)`);
const pc = JSON.parse(readFileSync(join(B, 'project.config.json'), 'utf8'));
check(!PLACEHOLDER_APPIDS.includes(pc.appid), `appid ${pc.appid} is your own (Cocos built-in placeholders cannot upload trial version)`);
const profPath = join(ROOT, 'bear_cocos/profiles/v2/packages/wechatgame.json');
if (existsSync(profPath)) {
  const prof = JSON.parse(readFileSync(profPath, 'utf8'));
  check(pc.appid === prof?.builder?.options?.wechatgame?.appid, `appid matches build profile (${pc.appid})`);
}
let bytes = 0;
for (const f of walk(B)) bytes += statSync(f).size;
check(bytes < 4096 * 1024, `package size ${(bytes / 1024).toFixed(0)}KB < 4096KB`);

console.log('2. compiled script (ES5 target semantics)');
const idx = readFileSync(join(B, 'assets/main/index.js'), 'utf8');
check(!/\[\]\.concat\(/.test(idx), 'no [].concat( spread-transpile artifact (iterator spread would silently break)');
check(/Array\.from\(/.test(idx), 'Array.from present (iterator-safe conversion)');
check(/setDesignResolutionSize\(1280,\s*720/.test(idx), 'runtime SHOW_ALL override present (builder emits NO_BORDER)');
const settings = JSON.parse(readFileSync(join(B, 'src/settings.json'), 'utf8'));
console.log(`  info builder designResolution.policy=${settings?.screen?.designResolution?.policy} (1=NO_BORDER expected; runtime override compensates)`);

console.log('3. sprite asset integrity (texture resolvable)');
const spriteDir = join(ROOT, 'bear_cocos/assets/resources/sprites');
const names = readdirSync(spriteDir).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));
const bgDir = join(ROOT, 'bear_cocos/assets/resources/bg');
const bgFiles = existsSync(bgDir) ? readdirSync(bgDir).filter((f) => /\.(png|jpe?g)$/i.test(f)) : [];
const bgBase = bgFiles.length === 1 ? bgFiles[0].replace(/\.(png|jpe?g)$/i, '') : '';
const cfg = JSON.parse(readFileSync(join(B, 'assets/resources/config.json'), 'utf8'));
const uuidIndex = new Map(cfg.uuids.map((u, i) => [u, i]));
const packFile = new Map();
for (const [file, indices] of Object.entries(cfg.packs ?? {})) {
  for (const i of indices) packFile.set(i, file);
}
const importDir = join(B, 'assets/resources/import');
const byName = new Map();
for (const f of walk(importDir)) {
  const rel = f.slice(importDir.length + 1).replace(/\\/g, '/');
  byName.set(rel.split('/').pop(), f);
}
const packedCache = new Map();
function readPacked(file) {
  if (!packedCache.has(file)) {
    const hit = [...byName.entries()].find(([n]) => n === `${file}.json`);
    packedCache.set(file, hit ? JSON.parse(readFileSync(hit[1], 'utf8')) : null);
  }
  return packedCache.get(file);
}
function textureBase(compressedUuid) {
  const i = uuidIndex.get(compressedUuid);
  if (i === undefined) return { err: 'uuid not declared in bundle config' };
  const pf = packFile.get(i);
  if (pf) {
    const packed = readPacked(pf);
    if (!packed) return { err: `pack file ${pf}.json missing` };
    const bases = (packed.data ?? []).map((d) => d[0]);
    return { bases };
  }
  const standalone = [...byName.entries()].find(([n]) => n.startsWith(compressedUuid.split('@')[0]) && n.includes('@6c48a'));
  if (!standalone) return { err: 'texture json missing (neither packed nor standalone)' };
  const j = JSON.parse(readFileSync(standalone[1], 'utf8'));
  return { bases: [Array.isArray(j) ? j[5]?.[0]?.base : j?.content?.base] };
}

let spriteCount = 0;
let spriteBad = 0;
let spriteWarn = 0;
let bgCount = 0;
let bgBad = 0;
const builtNames = new Set();
for (const [file, f] of byName) {
  if (!file.endsWith('@f9941.json')) continue;
  const sf = JSON.parse(readFileSync(f, 'utf8'));
  const sfName = sf?.[5]?.[0]?.name ?? file;
  const isBg = !!bgBase && sfName === bgBase;
  if (isBg) bgCount++; else { spriteCount++; builtNames.add(sfName); }
  const texUuid = sf?.[1]?.[0];
  if (!texUuid || !texUuid.includes('@6c48a')) { bad(`${isBg ? 'bg' : 'sprite'} ${sfName}: _textureSource dependency missing`); if (isBg) bgBad++; else spriteBad++; continue; }
  const r = textureBase(texUuid);
  if (r.err) { bad(`${isBg ? 'bg' : 'sprite'} ${sfName}: ${r.err}`); if (isBg) bgBad++; else spriteBad++; continue; }
  const invalid = r.bases.filter((b) => typeof b !== 'string' || /NaN|undefined/.test(b));
  if (invalid.length && !isBg) {
    warn(`sprite ${sfName}: meta sampler base "${invalid[0]}" invalid, runtime setFilters(NEAREST) compensates - set meta filter to 'nearest' and reimport`);
    spriteWarn++;
  }
}
for (const n of names) if (!builtNames.has(n)) bad(`source sprite ${n} absent from build`);
check(spriteCount === names.length, `${names.length} spriteFrame assets in build (found ${spriteCount})`);
check(spriteBad === 0, 'every sprite texture resolvable (dependency + json present)');
if (spriteWarn) console.log(`  info ${spriteWarn} sprite(s) rely on runtime filter override; reimport after meta fix to clear`);
const nativeFiles = walk(join(B, 'assets/resources/native'));
const baseName = (p) => p.replace(/\\/g, '/').split('/').pop();
const pngs = nativeFiles.filter((f) => f.endsWith('.png'));
check(pngs.length === names.length, `${names.length} native png present (found ${pngs.length})`);

const packKeys = Object.keys(cfg.packs ?? {});
let packMissing = 0;
for (const pf of packKeys) {
  if (!byName.has(`${pf}.json`)) { bad(`config.packs references ${pf}.json but that merge file is absent from import/ (device: readFile:fail no such file)`); packMissing++; }
}
check(packMissing === 0, `all ${packKeys.length} config.packs merge files present in import/`);

console.log('3b. title background (HD image)');
check(bgFiles.length === 1, `exactly one bg source image (found ${bgFiles.length})`);
check(bgCount === 1, `bg spriteFrame "${bgBase}" in build (found ${bgCount})`);
check(bgBad === 0, 'bg texture resolvable (dependency + pack/standalone json present)');
const bgPath = `bg/${bgBase}/spriteFrame`;
const bgEntry = Object.entries(cfg.paths).find(([, v]) => v[0] === bgPath);
check(!!bgEntry, `bundle path exposed: ${bgPath}`);
if (bgEntry) {
  const bgUuid = cfg.uuids[Number(bgEntry[0])].split('@')[0];
  const hit = nativeFiles.filter((f) => baseName(f).startsWith(bgUuid));
  check(hit.length === 1, `bg native image present (${bgUuid}.*, found ${hit.length})`);
}

console.log('4. bundle path exposure');
const paths = Object.values(cfg.paths).map((v) => v[0]);
let missing = 0;
for (const n of names) {
  if (!paths.includes(`sprites/${n}/spriteFrame`)) { bad(`bundle path missing: sprites/${n}/spriteFrame`); missing++; }
}
check(missing === 0, `${names.length} source sprites all exposed as bundle paths`);
let dataMissing = 0;
for (const n of ['bears', 'enemies', 'stages', 'story']) {
  if (!paths.includes(`data/${n}`)) { bad(`bundle path missing: data/${n}`); dataMissing++; }
}
check(dataMissing === 0, '4 data json exposed as bundle paths');

console.log(fail === 0 ? `\nBUILD AUDIT PASSED${warns ? ` (${warns} warning(s))` : ''}` : `\n${fail} BUILD AUDIT FAILURE(S)`);
process.exit(fail === 0 ? 0 : 1);
