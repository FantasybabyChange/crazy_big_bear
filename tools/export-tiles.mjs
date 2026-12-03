import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { encodePNG, rasterize, writeImage, validateArt } from './png-meta.mjs';
import { TILES, TILE_LEGEND } from './art/tiles.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'resources', 'tiles');

function main() {
  const problems = validateArt('tiles', TILES);
  for (const [ch, name] of Object.entries(TILE_LEGEND)) {
    if (!TILES[name]) problems.push(`legend '${ch}' -> missing tile '${name}'`);
  }
  for (const name of Object.keys(TILES)) {
    if (!Object.values(TILE_LEGEND).includes(name)) problems.push(`tile '${name}' not reachable from any legend char`);
  }
  if (problems.length) {
    for (const p of problems) console.error(`  ART FAIL ${p}`);
    process.exit(1);
  }

  for (const [name, def] of Object.entries(TILES)) {
    const { w, h, rgba } = rasterize(def);
    writeImage(OUT_DIR, name, encodePNG(w, h, rgba), w, h);
    console.log(`  ${name}.png (${w}x${h})`);
  }

  console.log(`\nDone. ${Object.keys(TILES).length} tiles exported to ${OUT_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
