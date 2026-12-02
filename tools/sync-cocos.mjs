import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, rmSync } from 'fs';
import { join, dirname, relative } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'bear_cocos', 'assets');

const PAIRS = [
  { src: join(ROOT, 'core'), dst: join(ASSETS, 'core'), ext: '.ts', ver: '4.0.24', importer: 'typescript', files: [] },
  { src: join(ROOT, 'data'), dst: join(ASSETS, 'resources', 'data'), ext: '.json', ver: '2.0.1', importer: 'json', files: ['.json'] },
];

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

let copied = 0;
let metaCreated = 0;
let orphanRemoved = 0;
let unchanged = 0;

const norm = (b) => b.toString('utf8').replace(/\r\n/g, '\n');

for (const { src, dst, ext, ver, importer, files } of PAIRS) {
  mkdirSync(dst, { recursive: true });
  const srcFiles = walk(src).filter((f) => f.endsWith(ext));
  const names = new Set(srcFiles.map((f) => relative(src, f)));

  for (const f of srcFiles) {
    const name = relative(src, f);
    const target = join(dst, name);
    const buf = readFileSync(f);
    if (existsSync(target) && norm(readFileSync(target)) === norm(buf)) { unchanged++; continue; }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, buf);
    copied++;
    console.log(`  sync ${name}`);
    const meta = target + '.meta';
    if (!existsSync(meta)) {
      writeFileSync(meta, JSON.stringify({ ver, importer, imported: true, uuid: randomUUID(), files, subMetas: {}, userData: {} }, null, 2));
      metaCreated++;
      console.log(`  meta + ${name}`);
    }
  }

  for (const f of walk(dst).filter((x) => x.endsWith(ext))) {
    const name = relative(dst, f);
    if (names.has(name)) continue;
    rmSync(f);
    if (existsSync(f + '.meta')) rmSync(f + '.meta');
    orphanRemoved++;
    console.log(`  orphan - ${name}`);
  }
}

console.log(`\nDone. copied=${copied} metaCreated=${metaCreated} orphanRemoved=${orphanRemoved} unchanged=${unchanged}`);
console.log('Existing .meta uuids preserved. Run npm run check:cocos to verify drift.');
