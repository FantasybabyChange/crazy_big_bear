import { getLoop, type LoopData } from '../core/music';

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timer = 0;
  private step = 0;
  private nextTime = 0;
  private loop: LoopData = getLoop('forest', false);
  private sceneKey = 'forest|calm';
  private muted = false;
  private musicOn = true;
  private sfxOn = true;

  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicOn ? 0.22 : 0;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.sfxOn ? 0.5 : 0;
      this.sfxBus.connect(this.master);
      this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.2, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.nextTime = this.ctx.currentTime + 0.1;
      this.timer = window.setInterval(() => this.schedule(), 90);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => undefined);
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.6;
  }

  setMusicOn(on: boolean): void {
    this.musicOn = on;
    if (this.musicBus) this.musicBus.gain.value = on ? 0.22 : 0;
  }

  setSfxOn(on: boolean): void {
    this.sfxOn = on;
    if (this.sfxBus) this.sfxBus.gain.value = on ? 0.5 : 0;
  }

  setScene(biome: string, battle: boolean): void {
    const key = `${biome}|${battle ? 'battle' : 'calm'}`;
    if (key !== this.sceneKey) {
      this.sceneKey = key;
      this.loop = getLoop(biome, battle);
      this.step = 0;
    }
  }

  private schedule(): void {
    if (!this.ctx) return;
    const spb = 60 / this.loop.bpm / 2;
    while (this.nextTime < this.ctx.currentTime + 0.25) {
      this.playStep(this.step, this.nextTime, spb);
      this.nextTime += spb;
      this.step = (this.step + 1) % 64;
    }
  }

  private playStep(step: number, t: number, spb: number): void {
    const lp = this.loop;
    const bus = this.musicBus!;
    const m = lp.melody[step];
    if (m) {
      const dur = spb * (lp.long ? 3.2 : 1.8);
      const gain = lp.lead === 'sine' ? 0.22 : lp.battle ? 0.16 : 0.2;
      if (lp.ornament) {
        this.note(m - 1, t, 0.04, lp.lead, 0.08, bus);
        this.note(m, t + 0.035, dur, lp.lead, gain, bus);
      } else {
        this.note(m, t, dur, lp.lead, gain, bus);
      }
    }
    const bar = Math.floor(step / 8);
    if (step % 8 === 0 || (lp.battle && step % 8 === 4)) {
      this.note(lp.bass[bar], t, spb * (lp.battle ? 1.5 : 3), 'triangle', 0.22, bus);
    }
    this.drums(step, t, lp.drums, bus);
    if (step % 8 === 0) this.pad(t, spb, lp.pad, bus);
    if (lp.pad === 'bubble' && (step % 8 === 2 || step % 8 === 6)) {
      this.sweep(300, 120, t, 0.1, 'sine', 0.06, bus);
    }
  }

  private drums(step: number, t: number, kind: LoopData['drums'], bus: GainNode): void {
    if (kind === 'none') return;
    const b = step % 8;
    if (kind === 'light') {
      if (b === 0) this.kick(t, bus);
      if (step % 2 === 1) this.noise(t, 0.03, 0.04, 6000, bus);
      return;
    }
    if (kind === 'snare') {
      if (b === 0 || b === 4) this.kick(t, bus);
      if (b === 4) this.noise(t, 0.09, 0.12, 1800, bus);
      if (step % 2 === 1) this.noise(t, 0.03, 0.04, 6000, bus);
      return;
    }
    if (b === 0 || b === 4 || b === 6) this.kick(t, bus);
    if (b === 4) this.noise(t, 0.1, 0.16, 1600, bus);
    if (step % 2 === 1) this.noise(t, 0.03, 0.05, 6000, bus);
    if (b === 2 || b === 7) this.noise(t, 0.02, 0.03, 7000, bus);
  }

  private pad(t: number, spb: number, kind: LoopData['pad'], bus: GainNode): void {
    if (kind === 'water') this.noise(t, spb * 6, 0.05, 700, bus);
    else if (kind === 'wind') this.noise(t, spb * 7, 0.04, 500, bus);
  }

  private note(m: number, t: number, dur: number, type: OscillatorType, gain: number, bus: GainNode): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = midi(m);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private sweep(f0: number, f1: number, t: number, dur: number, type: OscillatorType, gain: number, bus: GainNode): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private noise(t: number, dur: number, gain: number, freq: number, bus: GainNode): void {
    if (!this.ctx || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = freq > 2000 ? 'highpass' : 'lowpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(bus);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  private kick(t: number, bus: GainNode): void {
    this.sweep(120, 45, t, 0.12, 'sine', 0.3, bus);
  }

  sfx(name: string): void {
    if (!this.ctx || !this.sfxBus || !this.sfxOn) return;
    const t = this.ctx.currentTime;
    const bus = this.sfxBus;
    switch (name) {
      case 'hit':
        this.noise(t, 0.08, 0.25, 1200, bus);
        this.sweep(180, 90, t, 0.08, 'square', 0.2, bus);
        break;
      case 'crit':
        this.noise(t, 0.1, 0.35, 1800, bus);
        this.sweep(320, 140, t, 0.1, 'square', 0.25, bus);
        break;
      case 'heal':
        [72, 76, 79].forEach((m, i) => this.note(m, t + i * 0.07, 0.12, 'sine', 0.2, bus));
        break;
      case 'shield':
        this.note(55, t, 0.18, 'triangle', 0.25, bus);
        this.note(62, t + 0.05, 0.15, 'triangle', 0.18, bus);
        break;
      case 'skill':
        this.sweep(300, 620, t, 0.12, 'square', 0.16, bus);
        break;
      case 'death':
        this.noise(t, 0.15, 0.3, 400, bus);
        this.sweep(100, 40, t, 0.2, 'sine', 0.25, bus);
        break;
      case 'win':
        [60, 64, 67, 72].forEach((m, i) => this.note(m, t + i * 0.11, 0.2, 'square', 0.2, bus));
        break;
      case 'lose':
        [64, 60, 57, 52].forEach((m, i) => this.note(m, t + i * 0.14, 0.22, 'triangle', 0.22, bus));
        break;
      case 'coin':
        this.note(88, t, 0.06, 'square', 0.15, bus);
        this.note(93, t + 0.06, 0.1, 'square', 0.15, bus);
        break;
      case 'click':
        this.note(84, t, 0.04, 'square', 0.1, bus);
        break;
    }
  }
}

export const audio = new AudioEngine();
