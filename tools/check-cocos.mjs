import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, dirname, relative } from 'path';
import { fileURLToPath } from 'url';
import { imageSize } from './png-meta.mjs';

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

const LEGACY_TYPES = ['e1cecZjz45FNrpXoBbijNMP', 'e1zsZjz45FNrpXoBbijNMP'];
const LEGACY_FILES = ['scripts/game/GameManager.ts', 'scripts/view/BattleView.ts', 'scripts/view/Background.ts'];
let legacyBad = 0;
for (const rel of LEGACY_FILES) {
  for (const p of [join(ASSETS, rel), join(ASSETS, rel + '.meta')]) {
    if (existsSync(p)) { bad(`legacy placement file must stay deleted: ${relative(ASSETS, p)}`); legacyBad++; }
  }
}
if (scene.some((o) => LEGACY_TYPES.includes(o.__type__))) { bad('legacy GameManager component must not reappear in main.scene'); legacyBad++; }
check(legacyBad === 0, 'legacy placement entry physically removed (GameManager/BattleView/Background + metas + scene component)');
const tmMeta = JSON.parse(readFileSync(join(ASSETS, 'scripts/game/TowerManager.ts.meta'), 'utf8'));
const tmTypes = [compressUuid(tmMeta.uuid, 5), compressUuid(tmMeta.uuid, 2)];
const tmComp = scene.find((o) => tmTypes.includes(o.__type__));
check(!!tmComp, `TowerManager component present (${tmTypes.join(' or ')})`);
const managerComps = scene.filter((o) => tmTypes.includes(o.__type__) || LEGACY_TYPES.includes(o.__type__));
check(managerComps.length === 1, `exactly one game manager component in scene (found ${managerComps.length})`);
check(!!tmComp && tmComp._enabled === true, 'TowerManager is the only entry and is enabled');
const canvas = scene.find((o) => o.__type__ === 'cc.Canvas');
check(!!canvas, 'cc.Canvas present');
const cam = scene.find((o) => o.__type__ === 'cc.Camera');
check(cam && cam._projection === 0 && cam._orthoHeight === 360, 'orthographic camera, orthoHeight 360');
check(canvas && scene[canvas._cameraComponent.__id__] === cam, 'Canvas wired to Camera');
if (tmComp) {
  const rootNode = scene[tmComp.node.__id__];
  const rootT = rootNode._components.map((c) => scene[c.__id__]).find((c) => c.__type__ === 'cc.UITransform');
  check(rootT && rootT._contentSize.width === 1280 && rootT._contentSize.height === 720, 'GameRoot 1280x720');
  check(rootNode._components.length === 2, `GameRoot carries only UITransform + TowerManager (found ${rootNode._components.length})`);
} else {
  bad('GameRoot size check skipped: TowerManager component missing');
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
const { SPRITES } = await import('./export-sprites.mjs');
for (const n of Object.keys(SPRITES)) wanted.add(`sprites/${n}/spriteFrame`);
let legacyDataBad = 0;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const n of ['bears', 'enemies', 'stages', 'story']) {
    if (src.includes(`data/${n}`)) { bad(`assets code must not load legacy placement data: ${relative(ASSETS, f)} -> data/${n}`); legacyDataBad++; }
  }
}
check(legacyDataBad === 0, 'no assets code loads bears/enemies/stages/story (those JSONs stay only for the frozen preview)');
for (const n of ['hero', 'companions', 'equips']) wanted.add(`data/${n}`);
const floorIndex = JSON.parse(readFileSync(join(ROOT, 'data/floors/index.json'), 'utf8'));
wanted.add('data/floors/index');
for (const id of floorIndex.order) wanted.add(`data/floors/f${id}`);
wanted.add('bg/title-bg/spriteFrame');

let spritePathBad = 0;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/resources\.load\(\s*`((?:sprites|tiles)\/[^`]+)`/g)) {
    if (!m[1].endsWith('/spriteFrame')) { bad(`sprite load path missing /spriteFrame: ${m[1]} (${relative(ASSETS, f)})`); spritePathBad++; }
  }
}
check(spritePathBad === 0, 'all sprite load paths use /spriteFrame sub-asset suffix');
let drBad = 0;
for (const f of files) {
  if (/view\.setDesignResolutionSize\(/.test(readFileSync(f, 'utf8')) && !f.endsWith('TowerManager.ts')) { bad(`only TowerManager may set the design resolution: ${relative(ASSETS, f)}`); drBad++; }
}
check(drBad === 0, 'TowerManager is the sole setDesignResolutionSize caller (wechat builder emits NO_BORDER which crops fixed 1280x720 UI)');
const tm = readFileSync(join(ASSETS, 'scripts/game/TowerManager.ts'), 'utf8');
check(/view\.setDesignResolutionSize\(1280,\s*720,\s*ResolutionPolicy\.SHOW_ALL\)/.test(tm), 'TowerManager forces SHOW_ALL (sole entry; wechat builder emits NO_BORDER)');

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
  const hit = ['.json', '.mp3', '.png', '.jpg'].some((e) => existsSync(base + e));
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

for (const f of all.filter((x) => x.endsWith('.png.meta') || x.endsWith('.jpg.meta'))) {
  const m = JSON.parse(readFileSync(f, 'utf8'));
  const tex = m.subMetas['6c48a'];
  const sf = m.subMetas.f9941;
  const rel = relative(ASSETS, f).split('\\').join('/');
  const allowLinear = rel === 'resources/bg/title-bg.png.meta' || rel === 'resources/bg/title-bg.jpg.meta';
  const filterOk = allowLinear
    ? (tex.userData.minfilter === 'nearest' || tex.userData.minfilter === 'linear') && (tex.userData.magfilter === 'nearest' || tex.userData.magfilter === 'linear')
    : tex.userData.minfilter === 'nearest' && tex.userData.magfilter === 'nearest';
  if (!filterOk) bad(`filter must be 'nearest' (HD title-bg may be 'linear'; 3.8.8 TextureFilter has no POINT, 'point' yields NaN sampler -> invisible sprite): ${relative(ASSETS, f)}`);
  if (sf.name !== 'spriteFrame') bad(`spriteFrame sub-asset name wrong: ${relative(ASSETS, f)}`);
  if (sf.userData.trimType !== 'none') bad(`trimType not none: ${relative(ASSETS, f)}`);
  if (sf.userData.width !== sf.userData.rawWidth || sf.userData.height !== sf.userData.rawHeight) bad(`trimmed size: ${relative(ASSETS, f)}`);
}
ok('all sprites nearest-filtered (HD title-bg may be linear), trimType none, untrimmed');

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
const tiles = existsSync(join(RES, 'tiles')) ? sizeOf(join(RES, 'tiles')) : 0;
const bg = existsSync(join(RES, 'bg')) ? sizeOf(join(RES, 'bg')) : 0;
const data = sizeOf(join(RES, 'data'));
const code = sizeOf(join(ASSETS, 'scripts')) + sizeOf(join(ASSETS, 'core'));
const kb = (n) => `${(n / 1024).toFixed(0)}KB`;
console.log(`  audio ${kb(audio)}  sprites ${kb(sprites)}  tiles ${kb(tiles)}  bg ${kb(bg)}  data ${kb(data)}  code ${kb(code)}`);
const assets = audio + sprites + tiles + bg + data + code;
console.log(`  assets total ${kb(assets)}; wechat main package limit 4096KB`);
check(assets < 2048 * 1024, 'assets under 2MB, leaves room for trimmed engine');

console.log('6. tile & hero art integrity');
const { TILES, TILE_LEGEND } = await import('./art/tiles.mjs');
const { HERO_LAYERS, FUR_IDS, HAIR_IDS, GENDER_IDS } = await import('./art/hero.mjs');
const { validateArt } = await import('./png-meta.mjs');

const artProblems = validateArt('tiles', TILES).concat(validateArt('hero', HERO_LAYERS), validateArt('sprites', SPRITES));
for (const p of artProblems) bad(`art: ${p}`);
check(artProblems.length === 0, 'all char art is 16x16 with palette-covered chars');

const tileArtSrc = readFileSync(join(ROOT, 'core/tile-art.ts'), 'utf8');
const parseMap = (name) => {
  const block = tileArtSrc.match(new RegExp(`${name}[^=]*=\\s*\\{([\\s\\S]*?)\\n\\}`))[1];
  const out = {};
  for (const m of block.matchAll(/([A-Za-z]+)\s*:\s*'([^']+)'/g)) out[m[1]] = m[2];
  return out;
};
const TILE_FILE = parseMap('TILE_FILES');
const CONV_FILE = parseMap('CONVEYOR_FILES');
const floorSrc = readFileSync(join(ROOT, 'core/floor.ts'), 'utf8');
const charsBlock = floorSrc.match(/TILE_CHARS[^=]*=\s*\{([\s\S]*?)\n\}/)[1];
const conveyorBlock = floorSrc.match(/CONVEYOR_CHARS[^=]*=\s*\{([\s\S]*?)\n\}/)[1];
const coreLegend = {};
for (const m of charsBlock.matchAll(/(?:'([^']+)'|([A-Za-z]))\s*:\s*'([^']+)'/g)) coreLegend[m[1] ?? m[2]] = m[3];
const coreConveyor = {};
for (const m of conveyorBlock.matchAll(/([A-Za-z])\s*:\s*'([^']+)'/g)) coreConveyor[m[1]] = m[2];

let legendBad = 0;
const coreChars = Object.keys(coreLegend);
const artChars = Object.keys(TILE_LEGEND);
if (coreChars.length !== artChars.length) { bad(`legend char count drift: core ${coreChars.length} vs art ${artChars.length}`); legendBad++; }
for (const ch of coreChars) {
  const type = coreLegend[ch];
  const file = type === 'conveyor' ? CONV_FILE[coreConveyor[ch]] : TILE_FILE[type];
  if (!file) { bad(`no tile file mapping for TileType '${type}' (legend '${ch}')`); legendBad++; continue; }
  if (TILE_LEGEND[ch] !== file) { bad(`legend '${ch}': art maps '${TILE_LEGEND[ch]}' but core TileType '${type}' needs '${file}'`); legendBad++; }
  if (!TILES[file]) { bad(`tile art missing: ${file}`); legendBad++; }
}
check(legendBad === 0, `${coreChars.length} legend chars agree between core/floor.ts and art/tiles.mjs (${Object.keys(TILES).length} tiles)`);

const typesSrc = readFileSync(join(ROOT, 'core/tower-types.ts'), 'utf8');
const unionOf = (name) => {
  const block = typesSrc.match(new RegExp(`export type ${name} =([\\s\\S]*?);`))[1];
  const out = [];
  for (const m of block.matchAll(/'([^']+)'/g)) out.push(m[1]);
  return out;
};
let idBad = 0;
for (const [label, ids, coreIds] of [['fur', FUR_IDS, unionOf('FurId')], ['hair', HAIR_IDS, unionOf('HairId')], ['gender', GENDER_IDS, unionOf('Gender')]]) {
  if (ids.join(',') !== coreIds.join(',')) { bad(`${label} ids drift: art [${ids}] vs core [${coreIds}]`); idBad++; }
}
check(idBad === 0, 'hero fur/hair/gender ids match core/tower-types.ts unions');

const tileTypes = unionOf('TileType');
let tileMapBad = 0;
for (const t of tileTypes) if (!TILE_FILE[t]) { bad(`TILE_FILES missing TileType '${t}'`); tileMapBad++; }
for (const t of Object.keys(TILE_FILE)) if (tileTypes.indexOf(t) < 0) { bad(`TILE_FILES has unknown TileType '${t}'`); tileMapBad++; }
for (const ch of Object.keys(coreConveyor)) if (!CONV_FILE[coreConveyor[ch]]) { bad(`CONVEYOR_FILES missing dir '${coreConveyor[ch]}'`); tileMapBad++; }
check(tileMapBad === 0, `core/tile-art.ts TILE_FILES covers all ${tileTypes.length} TileTypes + ${Object.keys(coreConveyor).length} conveyor dirs (single source for MapView and this gate)`);

const expectedFiles = [];
for (const n of Object.keys(TILES)) expectedFiles.push([join(RES, 'tiles', `${n}.png`), `tiles/${n}`]);
for (const n of Object.keys(HERO_LAYERS)) expectedFiles.push([join(RES, 'sprites', 'hero', `${n}.png`), `sprites/hero/${n}`]);
for (const n of Object.keys(SPRITES)) expectedFiles.push([join(RES, 'sprites', `${n}.png`), `sprites/${n}`]);
let pngBad = 0;
for (const [p, label] of expectedFiles) {
  if (!existsSync(p)) { bad(`png missing: ${label} (run npm run tiles:cocos / hero:cocos / sprites:cocos)`); pngBad++; continue; }
  const buf = readFileSync(p);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w !== 16 || h !== 16) { bad(`png not 16x16: ${label} is ${w}x${h}`); pngBad++; }
}
check(pngBad === 0, `${expectedFiles.length} pngs present and 16x16 (29 tiles + 18 hero layers + ${Object.keys(SPRITES).length} sprites)`);

const entityKinds = [];
const floorsData = [];
for (const id of floorIndex.order) floorsData.push(JSON.parse(readFileSync(join(ROOT, `data/floors/f${id}.json`), 'utf8')));
for (const f of floorsData) for (const e of f.entities) if (e.enemy) entityKinds.push(e.enemy.kind);
let bossBad = 0;
for (const k of entityKinds) if (!SPRITES[k]) { bad(`entity sprite missing for kind '${k}'`); bossBad++; }
check(bossBad === 0, `${entityKinds.length} floor entity kinds have sprites`);

console.log('7. fog of war & fullscreen layout');
const saveSrc = readFileSync(join(ROOT, 'core/tower-save.ts'), 'utf8');
check(/TOWER_SAVE_VERSION = 4/.test(saveSrc), 'tower save version bumped to 4 (explored field added)');
check(/explored: strList\(o\.explored\)/.test(saveSrc), 'parseSave guards explored via strList (corrupt save must not crash)');
const progSrc = readFileSync(join(ROOT, 'core/progress.ts'), 'utf8');
check(/export function visionRadius/.test(progSrc), 'visionRadius exported (base 2 + level/5 + detect bonus 2)');
check(/VISION_BASE = 2/.test(progSrc) && /VISION_PER_LEVELS = 5/.test(progSrc) && /VISION_DETECT_BONUS = 2/.test(progSrc), 'VISION_BASE/PER_LEVELS/DETECT_BONUS constants present');
check(/export function isExplored/.test(floorSrc) && /export function exploreAround/.test(floorSrc), 'isExplored + exploreAround exported from core/floor');
check(/explored: \[\]/.test(floorSrc), 'emptyFloorState seeds explored');
const towerSrc = readFileSync(join(ROOT, 'core/tower.ts'), 'utf8');
check(/export function exploreCurrent/.test(towerSrc), 'exploreCurrent exported');
const exploreCalls = (towerSrc.match(/exploreCurrent\(/g) ?? []).length;
check(exploreCalls >= 6, `exploreCurrent called on every state-changing branch (found ${exploreCalls}, need >=6: definition + rescue/combat/stairsDown/stairsUp/move)`);
const typesSrc2 = readFileSync(join(ROOT, 'core/tower-types.ts'), 'utf8');
check(/explored: string\[\]/.test(typesSrc2), 'FloorState.explored declared');

const mvSrc = readFileSync(join(ASSETS, 'scripts/view/MapView.ts'), 'utf8');
check(/export const VIEW_W = 22/.test(mvSrc) && /export const VIEW_H = 11/.test(mvSrc), 'MapView viewport 22x11 cells (1232x616 @ CELL 56, two-row top HUD band takes 96px)');
check(/export const CELL = 56/.test(mvSrc), 'CELL = 56 (F6: bigger tiles, F11 21x11 still fits one screen)');
check(/isExplored\(st, x, y\) &&/.test(mvSrc), 'tile render culls unexplored cells (fog)');
check(/x >= x0 && x < x0 \+ VIEW_W/.test(mvSrc) && /y >= y0 && y < y0 \+ VIEW_H/.test(mvSrc), 'tile render culls out-of-viewport cells (no Mask, world larger than viewport)');
check(/if \(!isExplored\(st, e\.pos\.x, e\.pos\.y\)\) continue;/.test(mvSrc), 'entity render culls unexplored cells');
check(/this\.camX = Math\.min\(maxX, Math\.max\(0, pos\.x - Math\.floor\(VIEW_W \/ 2\)\)\)/.test(mvSrc), 'camera clamped to whole cells (integer snap keeps pixels crisp)');
check(/setContentSize\(VIEW_W \* CELL, VIEW_H \* CELL\)/.test(mvSrc), 'MapView node sized to viewport, not full world');

check(/VIEW_W \* CELL, VIEW_H \* CELL, 0, MAP_Y/.test(tm), 'TowerManager places map at 1232x616 viewport below the two-row top HUD band (layout F6)');
check(/private showMenu\(\)/.test(tm) && /private showEquip\(\)/.test(tm) && /private showInventory\(\)/.test(tm) && /private showCompanions\(\)/.test(tm) && /private showHelp\(\)/.test(tm), 'equipment/inventory/companions/help moved into modal popups (no persistent right panel)');
check(/private showMenu\(\): void \{\s*if \(!this\.ready\) return;/.test(tm) && /private doMove\(dir: Dir, skills\?: TowerSkillDef\[\]\): boolean \{\s*if \(!this\.ready \|\| !this\.playing\) return false;/.test(tm) && /private doSkipTutorial\(\): void \{\s*if \(!this\.ready \|\| !this\.playing\) return;/.test(tm), 'every touch entry point guards ready: menuBtn is live from buildRoot before loadAll resolves, so tapping it during the slow on-device asset load read this.save.muted of undefined (MiniProgramError)');
check(/const toggles: \{ btn: Btn; skill: TowerSkillDef \}\[\]/.test(tm) && /availableSkills/.test(tm), 'skills are toggleable buttons inside the combat popup, rebuilt from availableSkills');
check(!/skillRow/.test(tm), 'persistent skill row removed (skills pop up on monster bump)');
check(/private showCombatPreview/.test(tm) && /bestSkillCombo/.test(tm), 'bump-enemy shows combat preview with recommended skill combo preselected');
check(/exploreCurrent\(this\.save, this\.data\)/.test(tm), 'TowerManager lights spawn area on boot and reset');
const miSrc = readFileSync(join(ASSETS, 'scripts/view/MoveInput.ts'), 'utf8');
check(!/onTap|cellAt|clickedThisFrame|TAP_MAX|JOY_HALF_X/.test(miSrc) && !/private doTap/.test(tm), 'tap-to-move removed: MoveInput has no tap path and TowerManager has no doTap (fixed joystick + keys only)');

const f10 = floorsData.find((f) => f.id === 10);
check(!!f10 && f10.w === 31 && f10.h === 23, 'F10 enlarged to 31x23 (713 cells, camera-follow exploration)');
check(!!f10 && f10.grid.length === 23 && f10.grid.every((r) => r.length === 31), 'F10 grid rows all 31 chars, 23 rows');

console.log('8. F11 tutorial floor');
check(/START_FLOOR = 11/.test(saveSrc), 'START_FLOOR moved to 11 (tutorial floor is the new entry point)');
check(/export function defaultSave\(data: TowerGameData, startFloor: number = START_FLOOR\)/.test(saveSrc), 'defaultSave takes an optional startFloor so F10 fixtures stay addressable');
check(/tutorial\?: boolean/.test(typesSrc2), 'FloorDef.tutorial declared');
check(/export function exploreAll/.test(floorSrc), 'exploreAll exported (tutorial floor has no fog)');
check(/function resetProgress\(next: TowerSaveData, data: TowerGameData\)/.test(towerSrc), 'resetProgress defined');
check(/if \(from\.tutorial\) resetProgress\(next, data\)/.test(towerSrc), 'descend resets progress when leaving the tutorial floor (F10 budget math preserved)');
check(/next\.companions = \[DEFAULT_COMPANION\]/.test(towerSrc) && /next\.floors = \{\}/.test(towerSrc), 'resetProgress clears companions/floors back to the opening state');
check(!/next\.heroName|next\.appearance|next\.names|next\.muted/.test(towerSrc), 'resetProgress keeps identity fields (heroName/appearance/names/muted) untouched');
check(/export function skipTutorial\(save: TowerSaveData, data: TowerGameData\): TowerSaveData \| null/.test(towerSrc), 'skipTutorial exported and nullable');
check(/if \(f\.tutorial\) \{\s*exploreAll\(f, st\);/.test(towerSrc), 'exploreCurrent lights the whole tutorial floor');
check(/if \(!floor\.tutorial && !bossDefeated\(floor, st\)\)/.test(towerSrc), 'stairsDown boss gate skipped on tutorial floors');

check(/const spanX = Math\.min\(this\.gw, VIEW_W\)/.test(mvSrc) && /const spanY = Math\.min\(this\.gh, VIEW_H\)/.test(mvSrc), 'MapView centres maps smaller than the viewport (F11 minimap must not sit in the top-left corner)');
check(/this\.ox = -\(this\.camX \+ \(spanX - 1\) \/ 2\) \* CELL/.test(mvSrc) && /this\.oy = \(this\.camY \+ \(spanY - 1\) \/ 2\) \* CELL/.test(mvSrc), 'camera offset uses the clamped span so large maps keep the original follow behaviour');

check(/skipTutorial/.test(tm) && /private doSkipTutorial\(\)/.test(tm), 'TowerManager wires skipTutorial');
check(/private skipBtn!: Btn/.test(tm) && /this\.skipBtn\.node\.active = !!floor\.tutorial/.test(tm), 'skip button only visible on tutorial floors');
check(/if \(floor\.tutorial\) \{\s*this\.goalLb\.string/.test(tm), 'HUD goal text switches to the tutorial objective');
check(/F11 教学层出生点/.test(tm) && /F11 教学层全图点亮/.test(tm), 'reset/death/help copy points at F11, not the stale F10');

const solverSrc = readFileSync(join(ROOT, 'core/solver.ts'), 'utf8');
check(/const stairsOpen = bossDefeated\(floor, st\) \|\| !!floor\.tutorial/.test(solverSrc), 'solver treats tutorial stairs as open (no boss to defeat)');
check(/if \(!floor\.tutorial\) return \{ solved: false, moves, save, log, reason: 'stairsUnreachable' \}/.test(solverSrc), 'solver still hard-fails unreachable stairs on normal floors, falls through to pickups on tutorial');
check(/s\.floor !== floor\.id \|\| \(s\.pos\.x === goal\.x && s\.pos\.y === goal\.y\)/.test(solverSrc), 'stairs goal accepts a floor change (stepping on stairs descends immediately when the lower floor exists)');
check(/const combo = bestSkillCombo\(stats, en, owned\)/.test(solverSrc) && /fightEntity\(save, data, floor, bestMob, bestCombo\)/.test(solverSrc), 'solver mob branch uses skills, so skill-gated teaching enemies are reachable');

const f11 = floorsData.find((f) => f.id === 11);
check(!!f11 && f11.tutorial === true && f11.bossId === '', 'F11 present, flagged tutorial, no boss');
check(!!f11 && f11.w === 21 && f11.h === 11, 'F11 is a 21x11 minimap (231 cells, fits inside the 22x11 viewport)');
check(!!f11 && f11.grid.length === 11 && f11.grid.every((r) => r.length === 21), 'F11 grid rows all 21 chars, 11 rows');
check(!!f11 && f11.biome === 'golden' && f11.start.x === 1 && f11.start.y === 1, 'F11 reuses the golden biome and starts at 1,1');
const teach = f11 ? f11.entities.find((e) => e.id === 'e11a') : null;
check(!!teach && teach.enemy.hp === 60 && teach.enemy.atk === 21 && teach.enemy.def === 13 && teach.enemy.exp === 0, 'teaching enemy 60/21/13 exp0: bare loss 319 (lethal), heroStrike loss 55 (forces skill use, grants no level)');
check(!!teach && teach.pos.x === 5 && teach.pos.y === 4 && f11.grid[4][5] === '.', 'teaching enemy sits on the only passage between the two teaching bands');
check(floorsData[0].id === 11 && floorsData.some((f) => f.id === 10), 'floor index ordered F11 then F10');

console.log('9. layout F2: two-row top HUD band, dynamic joystick, in-band icons, combat-popup skills');
check(/const TOP_H = 96/.test(tm) && /const MAP_Y = -48/.test(tm), 'two-row top HUD band 96px, map centre MAP_Y=-48 (720-96=624, map 616 centred with 4px gaps)');
check(/mkNode\('topBar', root, 1280, TOP_H, 0, 312\)/.test(tm), 'topBar spans full width at the top edge (HUD lives in the black band, not over the map)');
check(/mkLabel\(bar, '', 15, T\.goldHi, -555, 24/.test(tm) && /mkLabel\(bar, '', 15, T\.goldHi, -540, -24/.test(tm), 'row1 holds floor label, row2 holds the hero stat block on the left');
check(/mkLabel\(bar, '', 12, T\.textDim, 120, -24/.test(tm) && /mkNode\('companions', bar, 140, 40, CAPSULE_SAFE_X - 80, -24\)/.test(tm), 'keycards stay left of the divider, companion portraits sit left of the capsule safe zone');
check(/const CAPSULE_SAFE_X = 440/.test(tm) && /CAPSULE_SAFE_X - 30/.test(tm) && /CAPSULE_SAFE_X - 78/.test(tm) && /CAPSULE_SAFE_X - 80/.test(tm), 'right HUD cluster (menu/skip/companions) is offset left of the WeChat capsule safe zone so the native capsule never covers tappable buttons');
check(/mkLabel\(bar, '', 12, T\.green, 140, 24, \{ w: 190/.test(tm), 'goal label narrowed and shifted left so row1 right ends before the capsule safe zone');
check(/mkRect\(bar, 1280, TOP_H, 0, 0, T\.ink, 'bg'\)/.test(tm) && /mkRect\(bar, 1280, TOP_H \/ 2, 0, TOP_H \/ 4, T\.bgPanel, 'row1bg'\)/.test(tm), 'row1 (floor/goal/menu row) uses the green panel colour, row2 stays pure black (F5)');
check(!/T\.gold, 'edge'/.test(tm) && !/T\.gold, 'divider'/.test(tm), 'no drawn divider lines: rows are separated by colour blocks only (F5)');
const bgJpg = join(RES, 'bg', 'title-bg.jpg');
const bgPng = join(RES, 'bg', 'title-bg.png');
const bgPath = existsSync(bgJpg) ? bgJpg : bgPng;
const bgBuf = existsSync(bgPath) ? readFileSync(bgPath) : null;
const bgDims = bgBuf ? imageSize(bgBuf) : { w: 0, h: 0 };
const bgW = bgDims.w;
const bgH = bgDims.h;
const bgPixel = bgW === 160 && bgH === 90;
const bgHd = bgW >= 960 && bgH >= 540 && bgW * 9 === bgH * 16;
check(!!bgBuf && (bgPixel || bgHd), `title background is 160x90 pixel placeholder (x8) or >=960x540 16:9 HD import (got ${bgW}x${bgH})`);
check(!bgBuf || bgBuf.length <= 400 * 1024, `title bg ${bgBuf ? Math.round(bgBuf.length / 1024) : 0}KB within the 400KB bg budget (2MB assets / 4MB wechat main package incl. ~1.5MB engine + ~1.5MB audio)`);
const bgFilter = bgBuf ? JSON.parse(readFileSync(bgPath + '.meta', 'utf8')).subMetas['6c48a'].userData.minfilter : '';
check(bgHd ? bgFilter === 'linear' : bgFilter === 'nearest', `title-bg filter matches source: HD=linear, pixel placeholder=nearest (got ${bgFilter})`);
check(/loadFrame\('bg:title', 'bg\/title-bg\/spriteFrame'\)/.test(tm) && /this\.frames\['bg:title'\]/.test(tm), 'title screen paints the fullscreen background sprite (F7 pixel placeholder / F8 HD import)');
check(!/PANEL_W|MAP_X|mkNode\('panel'/.test(tm), 'left panel removed (layout F is a full-width map)');
check(/private buildJoystick/.test(miSrc) && /TOUCH_MOVE/.test(miSrc) && /JOY_INTERVAL/.test(miSrc), 'MoveInput builds a virtual joystick with touch-move tracking and auto-repeat');
check(/joyBase\.setPosition/.test(miSrc) && /joyBase\.active = true/.test(miSrc) && /joyBase\.active = false/.test(miSrc) && !/joyCX|joyCY|JOY_MARGIN/.test(miSrc), 'dynamic joystick: hidden by default, spawns at fingertip on press (setPosition + active=true), hides on release (active=false), no fixed centre');
check(/local\.x >= 0/.test(miSrc), 'joystick only spawns on the left half of the map (local.x < 0); right-half presses are ignored');
check(/\bg\.lineWidth = 2/.test(miSrc) && /g\.circle\(0, 0, 70\);\s*g\.stroke\(\);/.test(miSrc) && !/\bg\.fill\(\)/.test(miSrc), 'joystick base is an outline-only thin ring (no solid fill) so it never blocks the map view');
check(/kg\.lineWidth = 2/.test(miSrc) && /kg\.fillColor = new Color\(kc\.r, kc\.g, kc\.b, 40\)/.test(miSrc) && /kg\.stroke\(\)/.test(miSrc), 'joystick knob is a thin ring with a faint translucent fill (minimal outline style, not a solid disc)');
check(/setJoyOpacity/.test(miSrc) && /setActive/.test(miSrc), 'joystick opacity is configurable and input is gated by the playing state');
check(/!this\.active \|\| this\.held/.test(miSrc) && /joyTouchId/.test(miSrc) && /getID\(\)/.test(miSrc) && /input\.on\(Input\.EventType\.TOUCH_START/.test(miSrc), 'spawn gated by playing + not-already-held, uses global input touch events and tracks one touch id so drag never leaks to other fingers');
check(/update\(dt: number\)/.test(miSrc) && /repeatPaused/.test(miSrc), 'joystick auto-repeat runs in update and pauses when a step is blocked (no toast spam)');
check(!/SWIPE_MIN/.test(miSrc), 'swipe-to-move removed (dynamic joystick + keys replace it)');
check(/onDir: \(d: Dir\) => boolean/.test(miSrc) && /private doMove\(dir: Dir, skills\?: TowerSkillDef\[\]\): boolean/.test(tm), 'doMove reports moved so the joystick can stop repeating on block');
check(/private playing = false/.test(tm) && /private showTitle\(\)/.test(tm) && /private startGame\(fresh: boolean\)/.test(tm), 'title screen gates gameplay behind a playing flag (no abrupt cold start)');
check(/this\.hasSave = !!raw/.test(tm) && /继续冒险/.test(tm) && /开始游戏/.test(tm), 'title offers continue when a save exists, fresh start otherwise');
check(/mkLabel\(t, '快跑啊大熊'/.test(tm) && /mkLabel\(t, '血汗工厂'/.test(tm) && !/疯狂大熊/.test(tm) && !/heroPreview/.test(tm), 'title renamed to 快跑啊大熊 / 血汗工厂 and the calm pixel hero preview is removed');
check(/mkLabel\(t, '血汗工厂', 28, T\.blood/.test(tm) && /'blood'/.test(tm) && /blood: '#8A0F0F'/.test(uiSrc) && /'ember'/.test(tm) && /repeatForever\(\)/.test(tm) && /private stopTitleFx\(\)/.test(tm) && !/'alarm'/.test(tm), 'title subtitle 28px blood-red with static drips; embers-only fx restored with tween cleanup (fullscreen alarm pulse stays removed after freeze)');
const rfCount = (tm.match(/\.repeatForever\(\)/g) || []).length;
const unionRfCount = (tm.match(/\.union\(\)\.repeatForever\(\)/g) || []).length;
check(rfCount === 2 && unionRfCount === rfCount, 'every repeatForever is preceded by union(): 3.8.8 repeatForever after .call() pops the instant action into Repeat(call, MAX_SAFE_INTEGER), whose zero-duration inner never advances _nextDt -> ~9e15-iteration while loop in one frame = hard freeze');
check(/private showLoading\(\): void \{/.test(tm) && /private hideLoading\(\): void \{/.test(tm) && /this\.showLoading\(\);/.test(tm) && /this\.hideLoading\(\);/.test(tm) && /private track<T>\(p: Promise<T>\): Promise<T>/.test(tm) && /mkNode\('loading', this\.node, 1280, 720, 0, 0\)/.test(tm) && /资源加载失败，请重启小游戏/.test(tm), 'boot shows a fullscreen loading overlay with progress until every tracked resource settles; load failure keeps the overlay with a restart hint (no live menu over an undefined save)');
check(/this\.audio\.setScene\('title', false\);/.test(tm), 'title screen starts the title music loop (setScene used to be called only from in-game refresh, leaving the pre-game page silent)');
const musicSrc = readFileSync(join(ROOT, 'core/music.ts'), 'utf8');
check(/title: \{ id: 'title', root: 5\d, scale: MINOR, bpm: 6\d, lead: 'sine'/.test(musicSrc) && /title: \{[^}]*pad: 'wind', drums: 'none'/.test(musicSrc), 'title loop darkened (low minor root, slow bpm, sine lead, wind pad, no drums)');
check(/private mkPortrait\(/.test(tm) && /private renderCompanions\(\)/.test(tm) && /private companionRow!: Node/.test(tm), 'companion portraits reuse species sprites in HUD row2 right');
check(/this\.mkPortrait\(box, c\.id/.test(tm), 'companion popup shows portraits alongside passive/skill text');
check(/floatText\(p: Pos/.test(mvSrc) && /burst\(p: Pos/.test(mvSrc) && /lunge\(dir: Dir/.test(mvSrc), 'MapView exposes cell-anchored float text, hit burst and hero lunge vfx');
check(/private banner\(text: string, color: string\)/.test(tm) && /this\.map\.burst\(this\.save\.pos/.test(tm) && /this\.map\.floatText\(this\.save\.pos/.test(tm), 'combat triggers burst + damage float + skill-name banner so skill use is visible');
check(/private playEvents\(events: TowerEvent\[\], use: TowerSkillDef\[\]\)/.test(tm) && /use\.map\(\(s\) => s\.name\)\.join/.test(tm), 'playEvents receives the used skills and banners their names');
check(/按住左半屏浮现摇杆拖动连走/.test(tm), 'help copy describes the dynamic left-half spawn joystick control scheme');
check(/private showMsg\(text: string\)/.test(tm) && /Tween\.stopAllByTarget\(this\.msgO\)/.test(tm), 'event feed floats on the map bottom row and fades out (no permanent text over the play area)');
check(/mkButton\(bar, '≡', 40, 40, CAPSULE_SAFE_X - 30, 24/.test(tm) && /mkButton\(bar, '跳', 40, 40, CAPSULE_SAFE_X - 78, 24/.test(tm), 'menu and skip shrink to 40x40 icons in HUD row1, left of the capsule safe zone');
check(/joystickOpacity: Math\.max\(0\.1, Math\.min\(1, num\(d\.joystickOpacity, 0\.9\)\)\)/.test(saveSrc), 'parseSave clamps joystickOpacity to 0.1..1 with 0.9 default');
check(/摇杆透明度/.test(tm) && /setJoyOpacity\(v\)/.test(tm), 'menu popup exposes joystick opacity presets');
check(/返回主界面/.test(tm) && /this\.playing = false; this\.ui\.closeModal\(\); this\.showTitle\(\)/.test(tm), 'menu can return to the title screen (persist + playing=false + closeModal + showTitle)');
check(/get modalActive/.test(uiSrc), 'UiKit exposes modalActive so moves are ignored while a popup is open');
check(/if \(!skills\) \{/.test(tm) && /this\.showCombatPreview\(ent\.enemy, dir\)/.test(tm), 'bumping a monster opens the combat popup instead of fighting bare (skills chosen there)');

console.log('10. P1 layered floor data + terminology rename');
const FLOORS_DIR = join(ROOT, 'data/floors');
check(!existsSync(join(ROOT, 'data/floors.json')), 'monolithic data/floors.json removed (one file per floor + index)');
check(existsSync(join(FLOORS_DIR, 'index.json')), 'data/floors/index.json manifest present');
check(floorIndex.version === 1 && Array.isArray(floorIndex.order) && floorIndex.order.length > 0, 'index declares version 1 and a non-empty order');
let layerBad = 0;
const layerNames = new Set();
for (const id of floorIndex.order) {
  const name = `f${id}`;
  layerNames.add(`${name}.json`);
  const p = join(FLOORS_DIR, `${name}.json`);
  if (!existsSync(p)) { bad(`floor file missing for index id ${id}: data/floors/${name}.json`); layerBad++; continue; }
  const f = JSON.parse(readFileSync(p, 'utf8'));
  if (Array.isArray(f)) { bad(`floor file must hold one FloorDef object, not an array: ${name}.json`); layerBad++; }
  if (f.id !== id) { bad(`floor id mismatch: ${name}.json declares ${f.id}, index says ${id}`); layerBad++; }
  if (!Array.isArray(f.grid) || f.grid.length !== f.h || !f.grid.every((r) => r.length === f.w)) { bad(`floor grid does not match w/h: ${name}.json`); layerBad++; }
}
for (const f of readdirSync(FLOORS_DIR)) {
  if (f === 'index.json') continue;
  if (!layerNames.has(f)) { bad(`orphan floor file not listed in index: data/floors/${f}`); layerBad++; }
}
check(layerBad === 0, `${floorIndex.order.length} floor files match the index one-to-one (id + grid w/h verified, no orphans)`);

const manifestSrc = readFileSync(join(ROOT, 'core/floor-manifest.ts'), 'utf8');
check(/export interface FloorIndex/.test(manifestSrc) && /export const FLOOR_INDEX_VERSION = 1/.test(manifestSrc), 'core/floor-manifest declares FloorIndex + FLOOR_INDEX_VERSION');
check(/export function floorFile\(id: number\): string/.test(manifestSrc) && /return 'f' \+ id;/.test(manifestSrc), 'floorFile is the single naming convention shared by loader, tests and this gate');
check(/export function assembleFloors\(index: FloorIndex, files: Record<string, FloorDef>\): FloorDef\[\]/.test(manifestSrc), 'assembleFloors keeps the FloorDef[] contract so buildTowerData is unchanged');
check(/out\.push\(f\);/.test(manifestSrc) && !/\[\.\.\./.test(manifestSrc), 'assembleFloors builds the array with a for-loop push (no spread, wechat ES5 safe)');
check(/duplicate floor in index/.test(manifestSrc) && /floor file missing/.test(manifestSrc) && /floor id mismatch/.test(manifestSrc), 'assembleFloors rejects duplicate/missing/mismatched floors instead of silently dropping them');
check(/floors: floors\.reduce/.test(readFileSync(join(ROOT, 'core/loader.ts'), 'utf8')), 'buildTowerData signature untouched (preview also imports core/loader)');

check(/loadJson<FloorIndex>\('data\/floors\/index'\)/.test(tm), 'TowerManager loads the floor index first');
check(/'data\/floors\/' \+ floorFile\(index\.order\[i\]\)/.test(tm) && /assembleFloors\(index, files\)/.test(tm), 'TowerManager loads each floor file in parallel then assembles via core/floor-manifest');
check(!/loadJson<FloorDef\[\]>\('data\/floors'\)/.test(tm), 'TowerManager no longer loads the removed monolithic floors array');
const testSrc = readFileSync(join(ROOT, 'tests/tower.test.ts'), 'utf8');
check(/from '\.\.\/data\/floors\/index\.json'/.test(testSrc) && /from '\.\.\/data\/floors\/f11\.json'/.test(testSrc) && /from '\.\.\/data\/floors\/f10\.json'/.test(testSrc), 'tests import the index plus each floor file (adding a floor = adding one import)');
check(/assembleFloors\(FLOOR_INDEX, \{/.test(testSrc) && !/from '\.\.\/data\/floors\.json'/.test(testSrc), 'tests assemble floors through the same core path as the runtime');

const LEGACY = String.fromCharCode(0x9b54, 0x5854);
let termBad = 0;
for (const f of compiled) {
  if (readFileSync(f, 'utf8').includes(LEGACY)) { bad(`legacy tower term still in compiled code: ${relative(ASSETS, f)}`); termBad++; }
}
for (const dir of ['core', 'data', 'tests', 'tools', 'preview', 'platform']) {
  const p = join(ROOT, dir);
  if (!existsSync(p)) continue;
  for (const f of walk(p)) {
    if (!/\.(ts|mjs|json)$/.test(f)) continue;
    if (readFileSync(f, 'utf8').includes(LEGACY)) { bad(`legacy tower term still in ${relative(ROOT, f)}`); termBad++; }
  }
}
check(termBad === 0, 'legacy tower term gone from all code/data/tests/tools (current wording is sweatshop / grid-exploration)');
check(/mkLabel\(t, '血汗工厂', 28/.test(tm) && /清空当前血汗工厂进度/.test(tm) && /清空血汗工厂进度/.test(tm), 'title subtitle and reset popups use the renamed wording');

const docTargets = [
  ['docs/GDD.md', null],
  ['docs/STYLE.md', null],
  ['docs/PORTING.md', null],
  ['docs/DESIGN.md', '## 讨论记录'],
  ['docs/TECH.md', '### 10.10'],
];
let docBad = 0;
for (const [rel, boundary] of docTargets) {
  const lines = readFileSync(join(ROOT, rel), 'utf8').split('\n');
  let end = lines.length;
  if (boundary) {
    const idx = lines.findIndex((l) => l.startsWith(boundary));
    if (idx < 0) { bad(`${rel}: history boundary '${boundary}' not found`); docBad++; continue; }
    end = idx;
  }
  if (lines.slice(0, end).join('\n').includes(LEGACY)) { bad(`${rel}: legacy term still in the current section`); docBad++; }
  if (boundary && !lines.slice(end).join('\n').includes(LEGACY)) { bad(`${rel}: historical section lost its original wording`); docBad++; }
}
const decisions = readFileSync(join(ROOT, 'docs/DECISIONS.md'), 'utf8');
if (!decisions.includes(LEGACY)) { bad('docs/DECISIONS.md: historical decisions must keep the original wording'); docBad++; }
if (!/术语改名/.test(decisions)) { bad('docs/DECISIONS.md: terminology rename decision not recorded'); docBad++; }
check(docBad === 0, 'docs renamed in current sections only; DECISIONS / DESIGN 讨论记录 / TECH 10.10+ keep the original term');

console.log('11. disabled-component onLoad guard (Cocos 3.8.8 onLoad is NOT gated by _enabled)');
let guardBad = 0;
for (const [name, src] of [['TowerManager', tm]]) {
  const m = src.match(/onLoad\(\): void \{\n([\s\S]*?)\n  \}/);
  if (!m) { bad(`${name}: onLoad body not found`); guardBad++; continue; }
  const body = m[1];
  const gi = body.indexOf('if (!this.enabled) return;');
  const first = body.split('\n').find((l) => l.trim().length > 0) ?? '';
  if (!/^\s*if \(!this\.enabled\) return;\s*$/.test(first)) {
    bad(`${name}.onLoad must start with 'if (!this.enabled) return;' (engine node-activator.ts:210-222 invokes onLoad regardless of _enabled)`);
    guardBad++;
  }
  for (const side of ['view.setDesignResolutionSize', 'this.buildRoot()', 'addComponent(AudioMgr)', 'input.on(', 'game.on(', 'this.loadAll()']) {
    const si = body.indexOf(side);
    if (si >= 0 && (gi < 0 || si < gi)) { bad(`${name}.onLoad runs ${side} before the enabled guard`); guardBad++; }
  }
  const audioCount = (src.match(/addComponent\(AudioMgr\)/g) ?? []).length;
  if (audioCount !== 1) { bad(`${name} must create exactly one AudioMgr (found ${audioCount}); two instances overlap music`); guardBad++; }
  if (!/private persist\(\): void \{\n\s*if \(!this\.save\) return;/.test(src)) {
    bad(`${name}.persist must null-guard this.save: onDestroy still fires for a disabled component because onLoad set IsOnLoadCalled`);
    guardBad++;
  }
}
check(guardBad === 0, 'the sole entry self-guards onLoad and persist (3.8.8 onLoad ignores _enabled, so a disabled component would still build UI/audio)');
let audioSites = 0;
for (const f of files) audioSites += (readFileSync(f, 'utf8').match(/addComponent\(AudioMgr\)/g) ?? []).length;
check(audioSites === 1, `exactly one AudioMgr instantiation site in the whole assets/scripts tree (found ${audioSites}); two instances overlap music`);
check(/onLoad\(\): void \{\n\s*if \(!this\.enabled\) return;/.test(tm), 'TowerManager keeps the enabled self-guard (defensive: any future disabled component must not build a second UI)');

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
