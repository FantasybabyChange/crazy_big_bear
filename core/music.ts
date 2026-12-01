import { mulberry32 } from './rng';

export type LeadWave = 'triangle' | 'square' | 'sine';
export type PadKind = 'none' | 'water' | 'wind' | 'bubble';
export type DrumKind = 'none' | 'light' | 'snare' | 'full';

export interface LoopSpec {
  id: string;
  root: number;
  scale: number[];
  bpm: number;
  lead: LeadWave;
  density: number;
  long: boolean;
  ornament: boolean;
  arp: boolean;
  pad: PadKind;
  drums: DrumKind;
  prog: number[];
  seed: number;
}

export interface LoopData {
  id: string;
  bpm: number;
  lead: LeadWave;
  pad: PadKind;
  drums: DrumKind;
  ornament: boolean;
  long: boolean;
  battle: boolean;
  melody: number[];
  bass: number[];
}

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

export const LOOPS: Record<string, LoopSpec> = {
  forest: { id: 'forest', root: 60, scale: MAJOR, bpm: 96, lead: 'triangle', density: 0.62, long: false, ornament: false, arp: false, pad: 'none', drums: 'none', prog: [0, 4, 5, 3], seed: 101 },
  thicket: { id: 'thicket', root: 67, scale: MAJOR, bpm: 100, lead: 'triangle', density: 0.66, long: false, ornament: true, arp: false, pad: 'none', drums: 'light', prog: [0, 4, 5, 3], seed: 202 },
  river: { id: 'river', root: 65, scale: MAJOR, bpm: 92, lead: 'triangle', density: 0.58, long: false, ornament: false, arp: false, pad: 'water', drums: 'light', prog: [0, 3, 4, 3], seed: 303 },
  mist: { id: 'mist', root: 69, scale: MINOR, bpm: 80, lead: 'sine', density: 0.34, long: true, ornament: false, arp: false, pad: 'none', drums: 'none', prog: [0, 5, 2, 6], seed: 404 },
  outpost: { id: 'outpost', root: 62, scale: DORIAN, bpm: 104, lead: 'square', density: 0.66, long: false, ornament: false, arp: false, pad: 'none', drums: 'snare', prog: [0, 3, 4, 3], seed: 505 },
  swamp: { id: 'swamp', root: 64, scale: MINOR, bpm: 76, lead: 'triangle', density: 0.5, long: false, ornament: false, arp: false, pad: 'bubble', drums: 'light', prog: [0, 5, 2, 6], seed: 606 },
  thorns: { id: 'thorns', root: 71, scale: PHRYGIAN, bpm: 108, lead: 'square', density: 0.68, long: false, ornament: true, arp: false, pad: 'none', drums: 'snare', prog: [0, 1, 5, 1], seed: 707 },
  cliff: { id: 'cliff', root: 62, scale: MAJOR, bpm: 88, lead: 'triangle', density: 0.55, long: false, ornament: false, arp: false, pad: 'wind', drums: 'light', prog: [0, 4, 5, 3], seed: 808 },
  hive: { id: 'hive', root: 64, scale: PHRYGIAN, bpm: 120, lead: 'square', density: 0.9, long: false, ornament: false, arp: true, pad: 'none', drums: 'full', prog: [0, 1, 5, 1], seed: 909 },
  golden: { id: 'golden', root: 72, scale: MAJOR, bpm: 112, lead: 'sine', density: 0.6, long: false, ornament: false, arp: false, pad: 'none', drums: 'light', prog: [0, 4, 5, 3], seed: 1010 },
  boss: { id: 'boss', root: 69, scale: MINOR, bpm: 150, lead: 'square', density: 0.8, long: false, ornament: false, arp: false, pad: 'none', drums: 'full', prog: [0, 5, 2, 6], seed: 1111 },
  title: { id: 'title', root: 60, scale: MAJOR, bpm: 80, lead: 'triangle', density: 0.6, long: false, ornament: false, arp: false, pad: 'none', drums: 'light', prog: [0, 4, 5, 3], seed: 1212 },
};

function degToMidi(root: number, scale: number[], deg: number): number {
  const n = scale.length;
  const oct = Math.floor(deg / n);
  const idx = ((deg % n) + n) % n;
  return root + scale[idx] + 12 * oct;
}

function clampDeg(d: number): number {
  return Math.max(-2, Math.min(9, d));
}

function genPhrase(r: () => number, spec: LoopSpec, startDeg: number, len: number): number[] {
  const out: number[] = [];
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

function vary(r: () => number, degs: number[]): number[] {
  const c = degs.slice();
  for (let k = 0; k < 3; k++) {
    const i = Math.floor(r() * c.length);
    if (c[i] !== REST) c[i] = clampDeg(c[i] + (r() < 0.5 ? -1 : 1));
  }
  return c;
}

function generateMelody(spec: LoopSpec): number[] {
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

function generateBass(spec: LoopSpec): number[] {
  return Array.from({ length: 8 }, (_, bar) => degToMidi(spec.root - 24, spec.scale, spec.prog[bar % spec.prog.length]));
}

function upgradeDrums(d: DrumKind): DrumKind {
  if (d === 'none') return 'light';
  if (d === 'light') return 'snare';
  return 'full';
}

export function getLoop(biome: string, battle: boolean): LoopData {
  const spec = LOOPS[biome] ?? LOOPS.forest;
  const melody = generateMelody(spec);
  const bass = generateBass(spec);
  if (!battle) {
    return { id: spec.id, bpm: spec.bpm, lead: spec.lead, pad: spec.pad, drums: spec.drums, ornament: spec.ornament, long: spec.long, battle: false, melody, bass };
  }
  return {
    id: spec.id,
    bpm: spec.id === 'boss' ? spec.bpm : Math.round(spec.bpm * 1.3),
    lead: 'square',
    pad: spec.pad,
    drums: upgradeDrums(spec.drums),
    ornament: spec.ornament,
    long: false,
    battle: true,
    melody,
    bass,
  };
}