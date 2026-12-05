import { describe, expect, it } from 'vitest';
import { getLoop, LOOPS } from '../core/music';

const IDS = Object.keys(LOOPS);
const inScale = (root: number, scale: number[], n: number) => scale.includes((((n - root) % 12) + 12) % 12);
const rests = (m: number[]) => m.filter((n) => n === 0).length;

describe('music', () => {
  it('has 12 loops', () => {
    expect(IDS).toHaveLength(12);
  });

  it('every loop has 64-step melody and 8-bar bass', () => {
    for (const id of IDS) {
      const lp = getLoop(id, false);
      expect(lp.melody).toHaveLength(64);
      expect(lp.bass).toHaveLength(8);
      expect(lp.bpm).toBeGreaterThan(0);
    }
  });

  it('is deterministic', () => {
    for (const id of IDS) {
      expect(getLoop(id, false).melody).toEqual(getLoop(id, false).melody);
    }
  });

  it('melody and bass notes stay in scale', () => {
    for (const id of IDS) {
      const spec = LOOPS[id];
      const lp = getLoop(id, false);
      for (const n of lp.melody) if (n) expect(inScale(spec.root, spec.scale, n)).toBe(true);
      for (const n of lp.bass) expect(inScale(spec.root - 24, spec.scale, n)).toBe(true);
    }
  });

  it('battle variant speeds up and switches to square, keeps melody', () => {
    for (const id of IDS) {
      if (id === 'boss') continue;
      const calm = getLoop(id, false);
      const battle = getLoop(id, true);
      expect(battle.bpm).toBeGreaterThan(calm.bpm);
      expect(battle.lead).toBe('square');
      expect(battle.melody).toEqual(calm.melody);
      expect(battle.battle).toBe(true);
    }
  });

  it('boss loop keeps 150 bpm and full drums in battle', () => {
    const b = getLoop('boss', true);
    expect(b.bpm).toBe(150);
    expect(b.drums).toBe('full');
    expect(b.lead).toBe('square');
  });

  it('biomes produce distinct melodies', () => {
    const a = getLoop('forest', false).melody.join(',');
    const b = getLoop('thicket', false).melody.join(',');
    const c = getLoop('hive', false).melody.join(',');
    expect(a).not.toBe(b);
    expect(a).not.toBe(c);
    expect(b).not.toBe(c);
  });

  it('hive arpeggio is dense, mist is sparse', () => {
    expect(rests(getLoop('hive', false).melody)).toBeLessThan(8);
    expect(rests(getLoop('mist', false).melody)).toBeGreaterThan(24);
  });

  it('unknown biome falls back to forest', () => {
    expect(getLoop('nope', false).id).toBe('forest');
  });

  it('title loop is dark: low minor register, slow, sparse, no drums', () => {
    const s = LOOPS.title;
    expect(s.bpm).toBeLessThanOrEqual(72);
    expect(s.root).toBeLessThanOrEqual(57);
    expect(s.lead).toBe('sine');
    expect(s.drums).toBe('none');
    expect(s.pad).not.toBe('none');
    expect(s.long).toBe(true);
    const notes = getLoop('title', false).melody.filter((n) => n > 0);
    expect(notes.reduce((a, b) => Math.max(a, b), 0)).toBeLessThanOrEqual(69);
  });
});