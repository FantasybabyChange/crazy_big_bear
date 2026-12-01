// 音乐离线渲染脚本：把 core/music.ts 的 12 loops 合成为 WAV 文件
// 用法: node tools/export-music.mjs
// 输出: bear_cocos/assets/audio/*.wav

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'audio');

export const SAMPLE_RATE = 22050;
const BPM_DIV = 4; // 每拍4个16分音符

// ---- 与 core/music.ts 保持一致的常量 ----
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const REST = -999;
const ARP_DEGS = [0, 2, 4, 7, 9, 7, 4, 2];
const TITLE_MELODY = [
  72, 0, 76, 0, 79, 0, 76, 0, 72, 0, 74, 0, 76, 0, 0, 0,
  74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 72, 0, 71, 0, 0, 0,
  72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 79, 0, 76, 0, 0, 0,
  77, 0, 76, 0, 74, 0, 72, 0, 72, 0, 0, 0, 0, 0, 0, 0,
];

export const LOOPS = {
  forest:   { id: 'forest',   root: 60, scale: MAJOR,    bpm: 96,  lead: 'triangle', density: 0.62, long: false, ornament: false, arp: false, pad: 'none',   drums: 'none',  prog: [0, 4, 5, 3], seed: 101 },
  thicket:  { id: 'thicket',  root: 67, scale: MAJOR,    bpm: 100, lead: 'triangle', density: 0.66, long: false, ornament: true,  arp: false, pad: 'none',   drums: 'light', prog: [0, 4, 5, 3], seed: 202 },
  river:    { id: 'river',    root: 65, scale: MAJOR,    bpm: 92,  lead: 'triangle', density: 0.58, long: false, ornament: false, arp: false, pad: 'water',  drums: 'light', prog: [0, 3, 4, 3], seed: 303 },
  mist:     { id: 'mist',     root: 69, scale: MINOR,    bpm: 80,  lead: 'sine',     density: 0.34, long: true,  ornament: false, arp: false, pad: 'none',   drums: 'none',  prog: [0, 5, 2, 6], seed: 404 },
  outpost:  { id: 'outpost',  root: 62, scale: DORIAN,   bpm: 104, lead: 'square',   density: 0.66, long: false, ornament: false, arp: false, pad: 'none',   drums: 'snare', prog: [0, 3, 4, 3], seed: 505 },
  swamp:    { id: 'swamp',    root: 64, scale: MINOR,    bpm: 76,  lead: 'triangle', density: 0.5,  long: false, ornament: false, arp: false, pad: 'bubble', drums: 'light', prog: [0, 5, 2, 6], seed: 606 },
  thorns:   { id: 'thorns',   root: 71, scale: PHRYGIAN, bpm: 108, lead: 'square',   density: 0.68, long: false, ornament: true,  arp: false, pad: 'none',   drums: 'snare', prog: [0, 1, 5, 1], seed: 707 },
  cliff:    { id: 'cliff',    root: 62, scale: MAJOR,    bpm: 88,  lead: 'triangle', density: 0.55, long: false, ornament: false, arp: false, pad: 'wind',   drums: 'light', prog: [0, 4, 5, 3], seed: 808 },
  hive:     { id: 'hive',     root: 64, scale: PHRYGIAN, bpm: 120, lead: 'square',   density: 0.9,  long: false, ornament: false, arp: true,  pad: 'none',   drums: 'full',  prog: [0, 1, 5, 1], seed: 909 },
  golden:   { id: 'golden',   root: 72, scale: MAJOR,    bpm: 112, lead: 'sine',     density: 0.6,  long: false, ornament: false, arp: false, pad: 'none',   drums: 'light', prog: [0, 4, 5, 3], seed: 1010 },
  boss:     { id: 'boss',     root: 69, scale: MINOR,    bpm: 150, lead: 'square',   density: 0.8,  long: false, ornament: false, arp: false, pad: 'none',   drums: 'full',  prog: [0, 5, 2, 6], seed: 1111 },
  title:    { id: 'title',    root: 60, scale: MAJOR,    bpm: 80,  lead: 'triangle', density: 0.6,  long: false, ornament: false, arp: false, pad: 'none',   drums: 'light', prog: [0, 4, 5, 3], seed: 1212 },
};

// ---- 随机数（与 core/rng.ts 一致）----
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- 旋律生成（与 core/music.ts 一致）----
function degToMidi(root, scale, deg) {
  const n = scale.length;
  const oct = Math.floor(deg / n);
  const idx = ((deg % n) + n) % n;
  return root + scale[idx] + 12 * oct;
}

function clampDeg(d) { return Math.max(-2, Math.min(9, d)); }

function genPhrase(r, spec, startDeg, len) {
  const out = [];
  let deg = startDeg;
  for (let i = 0; i < len; i++) {
    const strong = i % 2 === 0;
    const p = spec.density * (strong ? 1 : 0.5);
    if (r() < p) {
      const roll = r();
      const mag = roll < 0.62 ? 1 : roll < 0.9 ? 2 : 3;
      const dir = r() < 0.5 ? -1 : 1;
      deg = clampDeg(deg + mag * dir);
      out.push(deg);
    } else {
      out.push(REST);
    }
  }
  return out;
}

function vary(r, degs) {
  const c = degs.slice();
  for (let k = 0; k < 3; k++) {
    const i = Math.floor(r() * c.length);
    if (c[i] !== REST) c[i] = clampDeg(c[i] + (r() < 0.5 ? -1 : 1));
  }
  return c;
}

function generateMelody(spec) {
  if (spec.id === 'title') return TITLE_MELODY.slice();
  if (spec.arp) {
    return Array.from({ length: 64 }, (_, i) => degToMidi(spec.root, spec.scale, ARP_DEGS[i % ARP_DEGS.length]));
  }
  const r = mulberry32(spec.seed);
  const motif = genPhrase(r, spec, 2, 16);
  const a2 = vary(r, motif);
  const b = genPhrase(r, spec, 5, 16);
  const a3 = vary(r, motif);
  a3[14] = 0;
  a3[15] = REST;
  const degs = [...motif, ...a2, ...b, ...a3];
  return degs.map((d) => (d === REST ? 0 : degToMidi(spec.root, spec.scale, d)));
}

function generateBass(spec) {
  return Array.from({ length: 8 }, (_, bar) => degToMidi(spec.root - 24, spec.scale, spec.prog[bar % spec.prog.length]));
}

// ---- 波形合成 ----
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function waveFunc(kind) {
  switch (kind) {
    case 'square':   return (t) => (t % 1 < 0.5 ? 1 : -1);
    case 'triangle': return (t) => 4 * Math.abs((t % 1) - 0.5) - 1;
    case 'sine':
    default:         return (t) => Math.sin(2 * Math.PI * t);
  }
}

export function renderLoop(spec) {
  const melody = generateMelody(spec);
  const bass = generateBass(spec);

  const stepDur = 60 / spec.bpm / BPM_DIV; // 每个16分音符的秒数
  const totalSteps = 64; // 旋律长度
  const totalSeconds = stepDur * totalSteps + 0.5; // 加尾巴余量
  const nSamples = Math.ceil(totalSeconds * SAMPLE_RATE);
  const buf = new Float32Array(nSamples);

  const leadWave = waveFunc(spec.lead);
  const melodyVol = 0.35;

  // 旋律
  for (let i = 0; i < totalSteps; i++) {
    const midi = melody[i];
    if (!midi || midi <= 0) continue;
    const freq = midiToFreq(midi);
    const start = Math.floor(i * stepDur * SAMPLE_RATE);
    const noteLen = spec.long ? stepDur * 2 : stepDur;
    const end = Math.min(nSamples, Math.floor(start + noteLen * SAMPLE_RATE));
    for (let s = start; s < end; s++) {
      const t = (s - start) / SAMPLE_RATE;
      const env = Math.min(1, t * 30) * Math.exp(-t * (spec.long ? 2 : 8));
      buf[s] += leadWave(t * freq) * melodyVol * env;
    }
    // 装饰音
    if (spec.ornament && i + 1 < totalSteps && melody[i + 1] <= 0) {
      const ornStart = Math.floor((i + 0.5) * stepDur * SAMPLE_RATE);
      const ornFreq = midiToFreq(midi + 2);
      const ornEnd = Math.min(nSamples, Math.floor(ornStart + stepDur * 0.5 * SAMPLE_RATE));
      for (let s = ornStart; s < ornEnd; s++) {
        const t = (s - ornStart) / SAMPLE_RATE;
        buf[s] += leadWave(t * ornFreq) * melodyVol * 0.3 * Math.exp(-t * 15);
      }
    }
  }

  // 贝斯（每小节1个音，持续4拍）
  const bassWave = waveFunc('triangle');
  const barSteps = 16;
  for (let bar = 0; bar < 8; bar++) {
    const midi = bass[bar % bass.length];
    if (!midi || midi <= 0) continue;
    const freq = midiToFreq(midi);
    const start = Math.floor(bar * barSteps * stepDur * SAMPLE_RATE);
    const end = Math.min(nSamples, Math.floor(start + barSteps * stepDur * SAMPLE_RATE));
    for (let s = start; s < end; s++) {
      const t = (s - start) / SAMPLE_RATE;
      const env = Math.min(1, t * 20) * Math.exp(-t * 1.5);
      buf[s] += bassWave(t * freq) * 0.25 * env;
    }
  }

  // Pad（水声/风声/气泡）
  if (spec.pad !== 'none') {
    const padVol = 0.08;
    const padFreq = midiToFreq(spec.root - 12);
    for (let s = 0; s < nSamples; s++) {
      const t = s / SAMPLE_RATE;
      let pad = 0;
      if (spec.pad === 'water') {
        pad = Math.sin(2 * Math.PI * padFreq * t + Math.sin(t * 0.5) * 2) * 0.5;
      } else if (spec.pad === 'wind') {
        pad = Math.sin(2 * Math.PI * padFreq * t) * Math.sin(t * 0.3) * 0.6;
      } else if (spec.pad === 'bubble') {
        pad = Math.sin(2 * Math.PI * padFreq * t + Math.sin(t * 3) * 4) * 0.3;
      }
      buf[s] += pad * padVol;
    }
  }

  // 鼓组
  if (spec.drums !== 'none') {
    const stepSamples = Math.floor(stepDur * SAMPLE_RATE);
    for (let i = 0; i < totalSteps; i++) {
      const s0 = Math.floor(i * stepDur * SAMPLE_RATE);
      // kick: 每4步打一次
      if (i % 4 === 0) {
        const kickLen = Math.floor(0.08 * SAMPLE_RATE);
        for (let s = 0; s < kickLen && s0 + s < nSamples; s++) {
          const t = s / SAMPLE_RATE;
          buf[s0 + s] += Math.sin(2 * Math.PI * (80 - t * 200) * t) * 0.3 * Math.exp(-t * 30);
        }
      }
      // snare/hat
      if (spec.drums === 'snare' || spec.drums === 'full') {
        if (i % 8 === 4) {
          const snLen = Math.floor(0.06 * SAMPLE_RATE);
          for (let s = 0; s < snLen && s0 + s < nSamples; s++) {
            const t = s / SAMPLE_RATE;
            buf[s0 + s] += (Math.random() * 2 - 1) * 0.15 * Math.exp(-t * 40);
          }
        }
      }
      if (spec.drums === 'light' || spec.drums === 'snare' || spec.drums === 'full') {
        if (i % 2 === 1) {
          const hatLen = Math.floor(0.02 * SAMPLE_RATE);
          for (let s = 0; s < hatLen && s0 + s < nSamples; s++) {
            const t = s / SAMPLE_RATE;
            buf[s0 + s] += (Math.random() * 2 - 1) * 0.08 * Math.exp(-t * 100);
          }
        }
      }
    }
  }

  // 归一化 + 软限幅
  let maxVal = 0;
  for (let i = 0; i < nSamples; i++) maxVal = Math.max(maxVal, Math.abs(buf[i]));
  const norm = maxVal > 0 ? 0.85 / maxVal : 1;
  const out = new Int16Array(nSamples);
  for (let i = 0; i < nSamples; i++) {
    const v = Math.tanh(buf[i] * norm * 1.2) * 32767;
    out[i] = Math.max(-32768, Math.min(32767, Math.round(v)));
  }

  return out;
}

// ---- WAV 编码 ----
function encodeWAV(samples) {
  const n = samples.length;
  const dataSize = n * 2;
  const buf = Buffer.alloc(44 + dataSize);
  // RIFF header
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  // fmt chunk
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);        // chunk size
  buf.writeUInt16LE(1, 20);         // PCM
  buf.writeUInt16LE(1, 22);         // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32);         // block align
  buf.writeUInt16LE(16, 34);        // bits per sample
  // data chunk
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(samples[i], 44 + i * 2);
  }
  return buf;
}

// ---- 主逻辑 ----
const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('export-music.mjs');
if (isMain) {
  mkdirSync(OUT_DIR, { recursive: true });

  console.log(`Rendering ${Object.keys(LOOPS).length} loops to WAV (${SAMPLE_RATE}Hz)...\n`);

  for (const [name, spec] of Object.entries(LOOPS)) {
    const samples = renderLoop(spec);
    const wav = encodeWAV(samples);
    const outPath = join(OUT_DIR, `${name}.wav`);
    writeFileSync(outPath, wav);
    const secs = (samples.length / SAMPLE_RATE).toFixed(1);
    const kb = (wav.length / 1024).toFixed(0);
    console.log(`  ${name}.wav  ${secs}s  ${kb}KB`);
  }

  console.log(`\nDone. ${Object.keys(LOOPS).length} loops exported to ${OUT_DIR}`);
}
