import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { LOOPS, renderLoop, SAMPLE_RATE } from './export-music.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'bear_cocos', 'assets', 'resources', 'audio');

const lamejs = await import('@breezystack/lamejs');
const Mp3Encoder = lamejs.Mp3Encoder || (lamejs.default && lamejs.default.Mp3Encoder);

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

function waveFunc(kind) {
  switch (kind) {
    case 'square': return (p) => (p % 1 < 0.5 ? 1 : -1);
    case 'triangle': return (p) => 4 * Math.abs((p % 1) - 0.5) - 1;
    default: return (p) => Math.sin(2 * Math.PI * p);
  }
}

class Mix {
  constructor(seconds) {
    this.n = Math.ceil(seconds * SAMPLE_RATE);
    this.buf = new Float32Array(this.n);
  }

  note(m, t, dur, type, gain) {
    const w = waveFunc(type);
    const f = midi(m);
    const s0 = Math.floor(t * SAMPLE_RATE);
    const s1 = Math.min(this.n, Math.floor((t + dur) * SAMPLE_RATE));
    const atk = 0.012;
    for (let s = s0; s < s1; s++) {
      const dt = (s - s0) / SAMPLE_RATE;
      const env = dt < atk
        ? 0.0001 + (gain - 0.0001) * (dt / atk)
        : gain * Math.pow(0.0001 / gain, (dt - atk) / Math.max(0.001, dur - atk));
      this.buf[s] += w(dt * f) * env;
    }
  }

  sweep(f0, f1, t, dur, type, gain) {
    const w = waveFunc(type);
    const s0 = Math.floor(t * SAMPLE_RATE);
    const s1 = Math.min(this.n, Math.floor((t + dur) * SAMPLE_RATE));
    let phase = 0;
    for (let s = s0; s < s1; s++) {
      const dt = (s - s0) / SAMPLE_RATE;
      const p = dt / dur;
      const f = f0 * Math.pow(Math.max(20, f1) / f0, p);
      phase += (2 * Math.PI * f) / SAMPLE_RATE;
      const env = gain * Math.pow(0.0001 / gain, p);
      this.buf[s] += w(phase / (2 * Math.PI)) * env;
    }
  }

  noise(t, dur, gain, freq) {
    const s0 = Math.floor(t * SAMPLE_RATE);
    const s1 = Math.min(this.n, Math.floor((t + dur) * SAMPLE_RATE));
    const rc = 1 / (2 * Math.PI * freq);
    const dt = 1 / SAMPLE_RATE;
    const high = freq > 2000;
    const a = high ? rc / (rc + dt) : dt / (rc + dt);
    let y = 0;
    let xPrev = 0;
    for (let s = s0; s < s1; s++) {
      const p = (s - s0) / (s1 - s0);
      const x = Math.random() * 2 - 1;
      y = high ? a * (y + x - xPrev) : y + a * (x - y);
      xPrev = x;
      this.buf[s] += y * gain * Math.pow(0.0001 / gain, p);
    }
  }

  samples() {
    let max = 0;
    for (let i = 0; i < this.n; i++) max = Math.max(max, Math.abs(this.buf[i]));
    const norm = max > 0 ? 0.85 / max : 1;
    const out = new Int16Array(this.n);
    for (let i = 0; i < this.n; i++) {
      const v = Math.tanh(this.buf[i] * norm * 1.2) * 32767;
      out[i] = Math.max(-32768, Math.min(32767, Math.round(v)));
    }
    return out;
  }
}

const SFX = {
  hit: (m) => { m.noise(0, 0.08, 0.25, 1200); m.sweep(180, 90, 0, 0.08, 'square', 0.2); return 0.14; },
  crit: (m) => { m.noise(0, 0.1, 0.35, 1800); m.sweep(320, 140, 0, 0.1, 'square', 0.25); return 0.16; },
  heal: (m) => { [72, 76, 79].forEach((n, i) => m.note(n, i * 0.07, 0.12, 'sine', 0.2)); return 0.32; },
  shield: (m) => { m.note(55, 0, 0.18, 'triangle', 0.25); m.note(62, 0.05, 0.15, 'triangle', 0.18); return 0.26; },
  skill: (m) => { m.sweep(300, 620, 0, 0.12, 'square', 0.16); return 0.18; },
  death: (m) => { m.noise(0, 0.15, 0.3, 400); m.sweep(100, 40, 0, 0.2, 'sine', 0.25); return 0.26; },
  win: (m) => { [60, 64, 67, 72].forEach((n, i) => m.note(n, i * 0.11, 0.2, 'square', 0.2)); return 0.6; },
  lose: (m) => { [64, 60, 57, 52].forEach((n, i) => m.note(n, i * 0.14, 0.22, 'triangle', 0.22)); return 0.72; },
  coin: (m) => { m.note(88, 0, 0.06, 'square', 0.15); m.note(93, 0.06, 0.1, 'square', 0.15); return 0.22; },
  click: (m) => { m.note(84, 0, 0.04, 'square', 0.1); return 0.1; },
};

const DRUM_UP = { none: 'light', light: 'snare', snare: 'full', full: 'full' };

function battleSpec(spec) {
  return { ...spec, bpm: Math.round(spec.bpm * 1.3), lead: 'square', drums: DRUM_UP[spec.drums] };
}

function encodeMp3(samples, kbps) {
  const enc = new Mp3Encoder(1, SAMPLE_RATE, kbps);
  const parts = [];
  for (let i = 0; i < samples.length; i += 1152) {
    const buf = enc.encodeBuffer(samples.subarray(i, i + 1152));
    if (buf.length) parts.push(Buffer.from(buf));
  }
  const end = enc.flush();
  if (end.length) parts.push(Buffer.from(end));
  return Buffer.concat(parts);
}

function writeClip(name, samples, kbps) {
  const mp3 = encodeMp3(samples, kbps);
  writeFileSync(join(OUT_DIR, `${name}.mp3`), mp3);
  const metaPath = join(OUT_DIR, `${name}.mp3.meta`);
  let uuid = randomUUID();
  if (existsSync(metaPath)) {
    try { uuid = JSON.parse(readFileSync(metaPath, 'utf8')).uuid || uuid; } catch { /* keep new */ }
  }
  const meta = {
    ver: '1.0.0', importer: 'audio-clip', imported: true, uuid,
    files: ['.json', '.mp3'], subMetas: {}, userData: { downloadMode: 0 },
  };
  writeFileSync(metaPath, JSON.stringify(meta, null, 2));
  return mp3.length;
}

mkdirSync(OUT_DIR, { recursive: true });

let total = 0;
let count = 0;

for (const [name, spec] of Object.entries(LOOPS)) {
  const bytes = writeClip(name, renderLoop(spec), 64);
  total += bytes; count++;
  console.log(`  ${name}.mp3  ${(bytes / 1024).toFixed(0)}KB`);
}

for (const [name, spec] of Object.entries(LOOPS)) {
  if (name === 'boss' || name === 'title') continue;
  const bytes = writeClip(`${name}_battle`, renderLoop(battleSpec(spec)), 48);
  total += bytes; count++;
  console.log(`  ${name}_battle.mp3  ${(bytes / 1024).toFixed(0)}KB`);
}

for (const [name, fn] of Object.entries(SFX)) {
  const mix = new Mix(0.1);
  const seconds = fn(mix);
  const m = new Mix(seconds);
  fn(m);
  const bytes = writeClip(`sfx_${name}`, m.samples(), 64);
  total += bytes; count++;
  console.log(`  sfx_${name}.mp3  ${(bytes / 1024).toFixed(1)}KB`);
}

console.log(`\nDone. ${count} clips, ${(total / 1024 / 1024).toFixed(2)}MB -> ${OUT_DIR}`);
