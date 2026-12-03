// 精灵图导出脚本：把字符画批量生成 PNG + Cocos image meta
// 用法: node tools/export-sprites.mjs
// 输出: bear_cocos/assets/resources/sprites/*.png

import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { encodePNG, rasterize, writeImage, validateArt } from './png-meta.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'resources', 'sprites');

// ---- 精灵定义（与 preview/bearDraw.ts 保持一致）----

export const SPRITES = {
  brown: {
    map: [
      '................',
      '..BB........BB..',
      '.BIIB......BIIB.',
      '.BIIB......BIIB.',
      '..BBBBBBBBBBBB..',
      '.BBBBBBBBBBBBBB.',
      '.BBNBBBBBBBBNBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBBBMMMMMMBBBB.',
      '.BBBBMMNNMMBBBB.',
      '.BBBBMMMMMMBBBB.',
      '..BBBBBBBBBBBB..',
      '..BBBBBBBBBBBB..',
      '..DBBBBBBBBBBD..',
      '..DD........DD..',
      '................',
    ],
    palette: { B: '#8B5A2B', I: '#C89B6A', M: '#C89B6A', N: '#26160C', D: '#5E3A1A' },
  },
  panda: {
    map: [
      '................',
      '..NN........NN..',
      '.NNNN......NNNN.',
      '.NNNN......NNNN.',
      '..WWWWWWWWWWWW..',
      '.WWWWWWWWWWWWWW.',
      '.WNNWWWWWWWWNNW.',
      '.WNWWWWWWWWWWNW.',
      '.WWWWWWWWWWWWWW.',
      '.WWWWWWNNWWWWWW.',
      '.WWWWWWWWWWWWWW.',
      '..WWWWWWWWWWWW..',
      '..NWWWWWWWWWWN..',
      '..NNWWWWWWWWNN..',
      '..NN........NN..',
      '................',
    ],
    palette: { W: '#F2EFE6', N: '#20242A' },
  },
  polar: {
    map: [
      '................',
      '...WW......WW...',
      '..WLLW....WLLW..',
      '..WLLW....WLLW..',
      '..WWWWWWWWWWWW..',
      '.WWWWWWWWWWWWWW.',
      '.WWNWWWWWWWWNWW.',
      '.WWWWWWWWWWWWWW.',
      '.WWWWLLLLLLWWWW.',
      '.WWWWLLNNLLWWWW.',
      '.WWWWWLLLLWWWWW.',
      '..WWWWWWWWWWWW..',
      '..WWWWWWWWWWWW..',
      '..LWWWWWWWWWWL..',
      '..LL........LL..',
      '................',
    ],
    palette: { W: '#E8F0F2', L: '#B9CFD6', N: '#2A3438' },
  },
  black: {
    map: [
      '................',
      '..DD........DD..',
      '.DIID......DIID.',
      '.DIID......DIID.',
      '..DDDDDDDDDDDD..',
      '.DDDDDDDDDDDDDD.',
      '.DDNDDDDDDDDNDD.',
      '.DDDDDDDDDDDDDD.',
      '.DDDDTTTTTTDDDD.',
      '.DDDDTTNNTTDDDD.',
      '.DDDDTTTTTTDDDD.',
      '..DDDDDDDDDDDD..',
      '..DDDWWWWWWDDD..',
      '..DDDDWWWWDDDD..',
      '..DD........DD..',
      '................',
    ],
    palette: { D: '#2E2A28', I: '#6B5A4A', T: '#C9A87C', N: '#120D0A', W: '#F2EFE6' },
  },
  sun: {
    map: [
      '................',
      '.BBB........BBB.',
      'BIIIB......BIIIB',
      'BIIIB......BIIIB',
      '.BBBBBBBBBBBBBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBNBBBBBBBBNBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBBBTTTTTTBBBB.',
      '.BBBBTTNNTTBBBB.',
      '..BBBBTTTTBBBB..',
      '..BBBOOOOOOBBB..',
      '..BBBOOOOOOBBB..',
      '..DBBBBBBBBBBD..',
      '..DD........DD..',
      '................',
    ],
    palette: { B: '#4A3222', I: '#8A6A4A', T: '#C9A87C', O: '#E8912A', N: '#1A120C', D: '#2E1F14' },
  },
  sloth: {
    map: [
      '................',
      '..D.D......D.D..',
      '.DDDDD....DDDDD.',
      '.DDDDDDDDDDDDDD.',
      'DDDDDDDDDDDDDDDD',
      '.DDNDDDDDDDDNDD.',
      '.DDDDDDDDDDDDDD.',
      '.DDDMMMMMMMMDDD.',
      '.DDDMMNMMNMMDDD.',
      '.DDDMMMMMMMMDDD.',
      '.DDDDMMMMMMDDDD.',
      '..DDDDDDDDDDDD..',
      '.DDDDDDDDDDDDDD.',
      '..D.DDDDDDDD.D..',
      '..DD........DD..',
      '................',
    ],
    palette: { D: '#3B332C', M: '#D8C9A8', N: '#171310' },
  },
  spectacled: {
    map: [
      '................',
      '..DD........DD..',
      '.DIID......DIID.',
      '.DIID......DIID.',
      '..DDDDDDDDDDDD..',
      '.DDDDDDDDDDDDDD.',
      '.DTTNDDDDDDNTTD.',
      '.DTTDDDDDDDDTTD.',
      '.DDDDTTTTTTDDDD.',
      '.DDDDTTNNTTDDDD.',
      '.DDDDTTTTTTDDDD.',
      '..DDDDDDDDDDDD..',
      '..DDDTTTTTTDDD..',
      '..DDDDTTTTDDDD..',
      '..DD........DD..',
      '................',
    ],
    palette: { D: '#4A3A2A', I: '#8A6A4A', T: '#D8B878', N: '#1A120C' },
  },
  wolf: {
    map: [
      '................',
      '.D.D........D.D.',
      '.DDD........DDD.',
      '.DDDD......DDDD.',
      '..BBBBBBBBBBBB..',
      '.BBBBBBBBBBBBBB.',
      '.BBNBBBBBBBBNBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBBBLLLLLLBBBB.',
      '.BBBBLLNNLLBBBB.',
      '.BBBBWLNNLWBBBB.',
      '..BBBBLLLLBBBB..',
      '..BBBBBBBBBBBB..',
      '..DBBBBBBBBBBD..',
      '..DD........DD..',
      '................',
    ],
    palette: { B: '#6B7B8C', D: '#46525E', L: '#A8B4BE', N: '#1E242A', W: '#F2EFE6' },
  },
  boar: {
    map: [
      '................',
      '..DD........DD..',
      '.DDDD......DDDD.',
      '..BBBBBBBBBBBB..',
      '.BBBBBBBBBBBBBB.',
      '.BBNBBBBBBBBNBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBBBDDDDDDBBBB.',
      '.BBBDDNDDNDDBBB.',
      '.BBBBDDDDDDBBBB.',
      '.BWBBBBBBBBBBWB.',
      '..BBBBBBBBBBBB..',
      '..BBBBBBBBBBBB..',
      '..DBBBBBBBBBBD..',
      '..DD........DD..',
      '................',
    ],
    palette: { B: '#7D5A44', D: '#5A3E2C', N: '#2A1C12', W: '#F2EFE6' },
  },
  bat: {
    map: [
      '................',
      '.D..D......D..D.',
      '.DD.DD....DD.DD.',
      '.DDD.DDDDDD.DDD.',
      '.DDDDDBBBBDDDDD.',
      '..DDDBRBBRBDDD..',
      '..DDBBBBBBBBDD..',
      '...DBBWBBWBD....',
      '...DBBBBBBBD....',
      '....DBBBBBD.....',
      '.....DBBBD......',
      '......DDD.......',
      '................',
      '................',
      '................',
      '................',
    ],
    palette: { D: '#3E3348', B: '#5B4B6B', R: '#E74C3C', W: '#F2EFE6' },
  },
  blackbear: {
    map: [
      '................',
      '..DD........DD..',
      '.DIID......DIID.',
      '.DIID......DIID.',
      '..DDDDDDDDDDDD..',
      '.DDDDDDDDDDDDRD.',
      '.DDNDDDDDDDDNRD.',
      '.DDDDDDDDDDDDRD.',
      '.DDDDTTTTTTDDDD.',
      '.DDDDTTNNTTDDDD.',
      '.DDDDTTTTTTDDDD.',
      '..DDDDDDDDDDDD..',
      '..DDDWWWWWWDDD..',
      '..DDDDWWWWDDDD..',
      '..DD........DD..',
      '................',
    ],
    palette: { D: '#2E2A28', I: '#6B5A4A', T: '#C9A87C', N: '#120D0A', W: '#F2EFE6', R: '#C0392B' },
  },
  wolfking: {
    map: [
      '....O.OOOO.O....',
      '.D.D........D.D.',
      '.DDD........DDD.',
      '.DDDD......DDDD.',
      '..BBBBBBBBBBBB..',
      '.BBBBBBBBBBBBBB.',
      '.BBRBBBBBBBBRBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBBBLLLLLLBBBB.',
      '.BBBBLLNNLLBBBB.',
      '.BBBBWLNNLWBBBB.',
      '.DBBBBLLLLBBBBD.',
      '.DDBBBBBBBBBBDD.',
      '..DBBBBBBBBBBD..',
      '..DD........DD..',
      '................',
    ],
    palette: { B: '#4A4E69', D: '#2E3148', L: '#8A8FA8', R: '#E74C3C', W: '#F2EFE6', O: '#C9A227', N: '#1E242A' },
  },
  boss10: {
    map: [
      '................',
      '..BB........BB..',
      '.BMMB......BMMB.',
      '..BBBBBBBBBBBB..',
      '.BBBBBBBBBBBBBB.',
      '.BBNBBBBBBBBNBB.',
      '.BBBBBBBBBBBBBB.',
      '.BBBBMMMMMMBBBB.',
      '.BBBBMMNNMMBBBB.',
      '..SSSSSSSSSSSS..',
      '.SSSWWWWWWWWSSS.',
      '.SSSWWRRRRWWSSS.',
      '.GSSWWRRRRWWSSG.',
      '.SSSWWHHHHWWSSS.',
      '..DD........DD..',
      '................',
    ],
    palette: { B: '#8B5A2B', M: '#C89B6A', N: '#1F150C', S: '#2A2A2E', W: '#E8E4D8', R: '#C0392B', G: '#C9A227', H: '#F5C542', D: '#2A1F12' },
  },
};

export { encodePNG } from './png-meta.mjs';

// ---- 主逻辑 ----

function main() {
  const problems = validateArt('sprites', SPRITES);
  if (problems.length) {
    for (const p of problems) console.error(`  ART FAIL ${p}`);
    process.exit(1);
  }

  for (const [kind, def] of Object.entries(SPRITES)) {
    const { w, h, rgba } = rasterize(def);
    writeImage(OUT_DIR, kind, encodePNG(w, h, rgba), w, h);
    console.log(`  ${kind}.png (${w}x${h})`);
  }

  console.log(`\nDone. ${Object.keys(SPRITES).length} sprites exported to ${OUT_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
