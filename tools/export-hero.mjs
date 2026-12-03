import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { encodePNG, rasterize, writeImage, validateArt } from './png-meta.mjs';
import { HERO_LAYERS, FUR_IDS, HAIR_IDS, GENDER_IDS } from './art/hero.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'resources', 'sprites', 'hero');

function main() {
  const problems = validateArt('hero', HERO_LAYERS);
  const expected = [];
  for (const f of FUR_IDS) expected.push(`body-${f}`);
  for (const h of HAIR_IDS) expected.push(`hair-${h}`);
  for (const g of GENDER_IDS) expected.push(`gender-${g}`);
  for (const name of expected) {
    if (!HERO_LAYERS[name]) problems.push(`missing hero layer '${name}'`);
  }
  for (const name of Object.keys(HERO_LAYERS)) {
    if (!expected.includes(name)) problems.push(`unexpected hero layer '${name}'`);
  }
  if (problems.length) {
    for (const p of problems) console.error(`  ART FAIL ${p}`);
    process.exit(1);
  }

  for (const [name, def] of Object.entries(HERO_LAYERS)) {
    const { w, h, rgba } = rasterize(def);
    writeImage(OUT_DIR, name, encodePNG(w, h, rgba), w, h);
    console.log(`  ${name}.png (${w}x${h})`);
  }

  console.log(`\nDone. ${Object.keys(HERO_LAYERS).length} hero layers exported to ${OUT_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
