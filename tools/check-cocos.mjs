import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, dirname, relative } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COCOS = join(ROOT, 'bear_cocos');
const ASSETS = join(COCOS, 'assets');
const RES = join(ASSETS, 'resources');

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function compressUuid(uuid, reserved = 5) {
  const h = uuid.replace(/-/g, '');
  let s = h.slice(0, reserved);
  for (let i = reserved; i < 32; i += 3) {
    const v = parseInt(h.slice(i, i + 3), 16);
    s += B64[v >> 6] + B64[v & 63];
  }
  return s;
}

let fail = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const bad = (m) => { fail++; console.log(`  FAIL ${m}`); };
const check = (cond, m) => (cond ? ok(m) : bad(m));

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

console.log('1. scene structure');
const scenePath = join(ASSETS, 'main.scene');
check(existsSync(scenePath), 'assets/main.scene exists');
const scene = JSON.parse(readFileSync(scenePath, 'utf8'));
check(Array.isArray(scene) && scene[0].__type__ === 'cc.SceneAsset', 'root is cc.SceneAsset');
let refs = 0;
const scan = (v) => {
  if (Array.isArray(v)) return v.forEach(scan);
  if (v && typeof v === 'object') {
    if (typeof v.__id__ === 'number') {
      refs++;
      if (v.__id__ < 0 || v.__id__ >= scene.length) bad(`dangling __id__ ${v.__id__}`);
    }
    Object.values(v).forEach(scan);
  }
};
scan(scene);
ok(`${scene.length} objects, ${refs} internal refs all in range`);

const nodes = scene.map((o, i) => ({ o, i })).filter((x) => x.o.__type__ === 'cc.Node');
for (const { o, i } of nodes) {
  for (const c of o._children ?? []) {
    const child = scene[c.__id__];
    if (child?._parent?.__id__ !== i) bad(`node ${o._name} child ${c.__id__} parent mismatch`);
  }
  for (const c of o._components ?? []) {
    const comp = scene[c.__id__];
    if (comp?.node?.__id__ !== i) bad(`node ${o._name} component ${c.__id__} node mismatch`);
  }
}
ok('parent/children and component/node back-refs consistent');

const gmMeta = JSON.parse(readFileSync(join(ASSETS, 'scripts/game/GameManager.ts.meta'), 'utf8'));
const gmTypes = [compressUuid(gmMeta.uuid, 5), compressUuid(gmMeta.uuid, 2)];
const gmComp = scene.find((o) => gmTypes.includes(o.__type__));
check(!!gmComp, `GameManager component present (${gmTypes.join(' or ')})`);
const canvas = scene.find((o) => o.__type__ === 'cc.Canvas');
check(!!canvas, 'cc.Canvas present');
const cam = scene.find((o) => o.__type__ === 'cc.Camera');
check(cam && cam._projection === 0 && cam._orthoHeight === 360, 'orthographic camera, orthoHeight 360');
check(canvas && scene[canvas._cameraComponent.__id__] === cam, 'Canvas wired to Camera');
if (gmComp) {
  const rootT = scene[gmComp.node.__id__]._components.map((c) => scene[c.__id__]).find((c) => c.__type__ === 'cc.UITransform');
  check(rootT && rootT._contentSize.width === 1280 && rootT._contentSize.height === 720, 'GameRoot 1280x720');
} else {
  bad('GameRoot size check skipped: GameManager component missing');
}

console.log('2. project settings');
const proj = JSON.parse(readFileSync(join(COCOS, 'settings/v2/packages/project.json'), 'utf8'));
const dr = proj.general?.designResolution;
check(dr && dr.width === 1280 && dr.height === 720 && !dr.fitWidth && !dr.fitHeight, 'designResolution 1280x720 SHOW_ALL');
const eng = JSON.parse(readFileSync(join(COCOS, 'settings/v2/packages/engine.json'), 'utf8'));
const cache = eng.modules.configs.defaultConfig.cache;
for (const m of ['base', '2d', 'ui', 'graphics', 'mask', 'tween', 'audio', 'affine-transform', 'intersection-2d']) {
  check(cache[m]?._value === true, `module ${m} enabled`);
}
for (const m of ['spine-3.8', 'dragon-bones', 'tiled-map', 'video', 'webview', 'particle-2d', 'profiler', 'rich-text', 'physics-2d', 'physics-2d-box2d']) {
  check(cache[m]?._value === false, `module ${m} stripped`);
}
const resMeta = JSON.parse(readFileSync(join(ASSETS, 'resources.meta'), 'utf8'));
check(resMeta.userData?.isBundle === true && resMeta.userData?.bundleName === 'resources', 'resources folder marked as bundle');

console.log('3. resources referenced by code');
const files = walk(join(ASSETS, 'scripts')).filter((f) => f.endsWith('.ts'));
const wanted = new Set();
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/resources\.load\(\s*[`'"]([^`'"]+)[`'"]/g)) {
    if (!m[1].includes('${')) wanted.add(m[1]);
  }
}
const audioNames = [];
const am = readFileSync(join(ASSETS, 'scripts/game/AudioMgr.ts'), 'utf8');
const musicBlock = am.match(/MUSIC_CLIPS = \[([\s\S]*?)\]/)[1];
const sfxBlock = am.match(/SFX_CLIPS = \[([\s\S]*?)\]/)[1];
for (const m of musicBlock.matchAll(/'([^']+)'/g)) {
  audioNames.push(m[1]);
  if (m[1] !== 'boss' && m[1] !== 'title') audioNames.push(`${m[1]}_battle`);
}
for (const m of sfxBlock.matchAll(/'([^']+)'/g)) audioNames.push(`sfx_${m[1]}`);
for (const n of audioNames) wanted.add(`audio/${n}`);
const gm = readFileSync(join(ASSETS, 'scripts/game/GameManager.ts'), 'utf8');
const spriteBlock = gm.match(/SPRITES = \[([\s\S]*?)\]/)[1];
for (const m of spriteBlock.matchAll(/'([^']+)'/g)) wanted.add(`sprites/${m[1]}/spriteFrame`);
for (const n of ['bears', 'enemies', 'stages', 'story']) wanted.add(`data/${n}`);

let spritePathBad = 0;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/resources\.load\(\s*`(sprites\/[^`]+)`/g)) {
    if (!m[1].endsWith('/spriteFrame')) { bad(`sprite load path missing /spriteFrame: ${m[1]} (${relative(ASSETS, f)})`); spritePathBad++; }
  }
}
check(spritePathBad === 0, 'all sprite load paths use /spriteFrame sub-asset suffix');
check(/view\.setDesignResolutionSize\(1280,\s*720,\s*ResolutionPolicy\.SHOW_ALL\)/.test(gm), 'GameManager forces SHOW_ALL (wechat builder emits NO_BORDER which crops fixed 1280x720 UI)');

let spreadBad = 0;
const compiled = files.concat(walk(join(ASSETS, 'core')).filter((f) => f.endsWith('.ts')));
for (const f of compiled) {
  const src = readFileSync(f, 'utf8');
  src.split('\n').forEach((ln, i) => {
    if (/\[\.\.\./.test(ln)) {
      bad(`array spread breaks wechat ES5 loose build ([].concat does not expand iterators), use Array.from/concat: ${relative(ASSETS, f)}:${i + 1}`);
      spreadBad++;
    }
  });
}
check(spreadBad === 0, 'no array-literal spread in scripts+core (wechat ES5 loose transpile turns [...iterable] into [].concat)');

let builtinBad = 0;
const builtinRe = /Object\.fromEntries|Object\.hasOwn|\.flatMap\s*\(|\.flat\s*\(|\.replaceAll\s*\(|\.matchAll\s*\(|\.trimStart\s*\(|\.trimEnd\s*\(|Promise\.allSettled|Promise\.any\s*\(|structuredClone|queueMicrotask|WeakRef|FinalizationRegistry|BigInt|TextEncoder|TextDecoder|\(\?<[=!]|\bat\s*\(/;
for (const f of compiled) {
  const src = readFileSync(f, 'utf8');
  src.split('\n').forEach((ln, i) => {
    if (builtinRe.test(ln)) {
      bad(`ES2019+ builtin/regex not polyfilled by wechat build (babel transpiles syntax only): ${relative(ASSETS, f)}:${i + 1}`);
      builtinBad++;
    }
  });
}
check(builtinBad === 0, 'no ES2019+ builtins or lookbehind regex in scripts+core (polyfills.bundle covers Symbol/Map/includes/globalThis only)');

const norm = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
function checkCopy(srcDir, dstDir, ext, label) {
  let drift = 0;
  const names = new Set();
  for (const f of walk(srcDir).filter((x) => x.endsWith(ext))) {
    const name = relative(srcDir, f);
    names.add(name);
    const copy = join(dstDir, name);
    if (!existsSync(copy)) { bad(`${label} copy missing: ${name} (run npm run sync:cocos)`); drift++; continue; }
    if (norm(f) !== norm(copy)) { bad(`${label} copy drift: ${name} (run npm run sync:cocos)`); drift++; }
  }
  for (const f of walk(dstDir).filter((x) => x.endsWith(ext))) {
    const name = relative(dstDir, f);
    if (!names.has(name)) { bad(`${label} copy orphan: ${name} (run npm run sync:cocos)`); drift++; }
  }
  check(drift === 0, `${label} verbatim copy of root ${relative(ROOT, srcDir)} (line endings ignored, no orphans)`);
}
checkCopy(join(ROOT, 'core'), join(ASSETS, 'core'), '.ts', 'assets/core');
checkCopy(join(ROOT, 'data'), join(RES, 'data'), '.json', 'assets/resources/data');

const profilePath = join(COCOS, 'profiles/v2/packages/wechatgame.json');
if (existsSync(profilePath)) {
  const prof = JSON.parse(readFileSync(profilePath, 'utf8'));
  check(/^landscape/.test(prof?.builder?.options?.wechatgame?.orientation ?? ''), 'wechatgame build profile orientation=landscape* (local file, skipped when absent)');
}

let missing = 0;
for (const w of [...wanted].sort()) {
  if (w.includes('*')) continue;
  const rel = w.endsWith('/spriteFrame') ? w.slice(0, -'/spriteFrame'.length) : w;
  const base = join(RES, rel);
  const hit = ['.json', '.mp3', '.png'].some((e) => existsSync(base + e));
  if (!hit) { bad(`resource missing: ${w}`); missing++; }
}
check(missing === 0, `${wanted.size} resource paths all resolve under assets/resources`);

console.log('4. asset meta integrity');
const all = walk(ASSETS);
const uuids = new Map();
let metaCount = 0;
for (const f of all) {
  if (f.endsWith('.meta')) {
    metaCount++;
    const m = JSON.parse(readFileSync(f, 'utf8'));
    if (!m.uuid) bad(`no uuid: ${relative(ASSETS, f)}`);
    if (uuids.has(m.uuid)) bad(`duplicate uuid ${m.uuid}: ${relative(ASSETS, f)}`);
    uuids.set(m.uuid, f);
    const target = f.slice(0, -5);
    if (!existsSync(target)) bad(`orphan meta: ${relative(ASSETS, f)}`);
  } else if (!existsSync(f + '.meta')) {
    bad(`missing meta: ${relative(ASSETS, f)}`);
  }
}
ok(`${metaCount} metas, uuids unique, no orphans`);

const dirs = [];
const walkDirs = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { dirs.push(p); walkDirs(p); }
  }
};
walkDirs(ASSETS);
let dirMissing = 0;
for (const d of dirs) if (!existsSync(d + '.meta')) { bad(`missing dir meta: ${relative(ASSETS, d)}`); dirMissing++; }
check(dirMissing === 0, `${dirs.length} asset directories all have metas`);

for (const f of all.filter((x) => x.endsWith('.png.meta'))) {
  const m = JSON.parse(readFileSync(f, 'utf8'));
  const tex = m.subMetas['6c48a'];
  const sf = m.subMetas.f9941;
  if (tex.userData.minfilter !== 'nearest' || tex.userData.magfilter !== 'nearest') bad(`filter must be 'nearest' (3.8.8 TextureFilter has no POINT; 'point' yields undefined -> NaN sampler -> invisible sprite): ${relative(ASSETS, f)}`);
  if (sf.name !== 'spriteFrame') bad(`spriteFrame sub-asset name wrong: ${relative(ASSETS, f)}`);
  if (sf.userData.trimType !== 'none') bad(`trimType not none: ${relative(ASSETS, f)}`);
  if (sf.userData.width !== sf.userData.rawWidth || sf.userData.height !== sf.userData.rawHeight) bad(`trimmed size: ${relative(ASSETS, f)}`);
}
ok('all sprites nearest-filtered, trimType none, full 16x16');

const dts = all.filter((f) => f.endsWith('.d.ts'));
check(dts.length === 0, `no .d.ts inside assets (breaks Cocos script compile)${dts.length ? ': ' + dts.map((f) => relative(ASSETS, f)).join(', ') : ''}`);
const uiSrc = readFileSync(join(ASSETS, 'scripts/view/Ui.ts'), 'utf8');
const mkNodeBody = uiSrc.match(/export function mkNode[\s\S]*?\n}/);
check(mkNodeBody && /addComponent\(UITransform\)/.test(mkNodeBody[0]), 'mkNode ensures UITransform (new Node() never adds it)');
let orderBad = 0;
for (const f of files) {
  const lines = readFileSync(f, 'utf8').split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    if (/\.spriteFrame\s*=/.test(lines[i]) && /sizeMode\s*=\s*Sprite\.SizeMode\.CUSTOM/.test(lines[i + 1])) {
      bad(`sizeMode CUSTOM must precede spriteFrame assignment: ${relative(ASSETS, f)}:${i + 1}`);
      orderBad++;
    }
  }
}
check(orderBad === 0, 'sprite sizeMode set before spriteFrame (TRIMMED default collapses node size)');

console.log('5. package size estimate');
const sizeOf = (d) => walk(d).filter((f) => !f.endsWith('.meta')).reduce((a, f) => a + statSync(f).size, 0);
const audio = sizeOf(join(RES, 'audio'));
const sprites = sizeOf(join(RES, 'sprites'));
const data = sizeOf(join(RES, 'data'));
const code = sizeOf(join(ASSETS, 'scripts')) + sizeOf(join(ASSETS, 'core'));
const kb = (n) => `${(n / 1024).toFixed(0)}KB`;
console.log(`  audio ${kb(audio)}  sprites ${kb(sprites)}  data ${kb(data)}  code ${kb(code)}`);
const assets = audio + sprites + data + code;
console.log(`  assets total ${kb(assets)}; wechat main package limit 4096KB`);
check(assets < 2048 * 1024, 'assets under 2MB, leaves room for trimmed engine');

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
