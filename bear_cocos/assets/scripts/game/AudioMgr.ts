import { _decorator, AudioClip, AudioSource, Component, Node, resources } from 'cc';

const { ccclass } = _decorator;

const MUSIC_CLIPS = [
  'forest', 'thicket', 'river', 'mist', 'outpost', 'swamp', 'thorns', 'cliff', 'hive', 'golden', 'boss', 'title',
];
const SFX_CLIPS = ['hit', 'crit', 'heal', 'shield', 'skill', 'death', 'win', 'lose', 'coin', 'click'];

@ccclass('AudioMgr')
export class AudioMgr extends Component {
  private music: AudioSource = null!;
  private sfxSrc: AudioSource = null!;
  private clips = new Map<string, AudioClip>();
  private currentKey = '';
  private muted = false;
  private musicOn = true;
  private sfxOn = true;
  private unlocked = false;

  onLoad(): void {
    const mn = new Node('music');
    mn.layer = this.node.layer;
    this.node.addChild(mn);
    this.music = mn.addComponent(AudioSource);
    this.music.loop = true;
    this.music.playOnAwake = false;
    const sn = new Node('sfx');
    sn.layer = this.node.layer;
    this.node.addChild(sn);
    this.sfxSrc = sn.addComponent(AudioSource);
    this.sfxSrc.loop = false;
    this.sfxSrc.playOnAwake = false;
  }

  load(): Promise<void> {
    const names: string[] = [];
    for (const n of MUSIC_CLIPS) {
      names.push(n);
      if (n !== 'boss' && n !== 'title') names.push(`${n}_battle`);
    }
    for (const n of SFX_CLIPS) names.push(`sfx_${n}`);
    const jobs = names.map((n) => new Promise<void>((resolve) => {
      resources.load(`audio/${n}`, AudioClip, (err, clip) => {
        if (!err && clip) this.clips.set(n, clip);
        resolve();
      });
    }));
    return Promise.all(jobs).then(() => undefined);
  }

  private musicVol(): number {
    return this.muted || !this.musicOn ? 0 : 0.35;
  }

  private sfxVol(): number {
    return this.muted || !this.sfxOn ? 0 : 0.7;
  }

  private apply(): void {
    this.music.volume = this.musicVol();
    this.sfxSrc.volume = this.sfxVol();
    if (this.musicVol() > 0 && this.music.clip && !this.music.playing) {
      this.music.play();
    }
    if (this.musicVol() === 0 && this.music.playing) {
      this.music.pause();
    }
  }

  setMuted(m: boolean): void {
    this.muted = m;
    this.apply();
  }

  setMusicOn(on: boolean): void {
    this.musicOn = on;
    this.apply();
  }

  setSfxOn(on: boolean): void {
    this.sfxOn = on;
    this.apply();
  }

  setScene(biome: string, battle: boolean): void {
    let key = biome;
    if (battle && this.clips.has(`${biome}_battle`)) key = `${biome}_battle`;
    if (!this.clips.has(key)) key = 'forest';
    if (key === this.currentKey) {
      this.apply();
      return;
    }
    this.currentKey = key;
    const clip = this.clips.get(key);
    if (!clip) return;
    this.music.stop();
    this.music.clip = clip;
    this.music.loop = true;
    this.apply();
  }

  unlock(): void {
    this.unlocked = true;
    this.apply();
  }

  sfx(name: string): void {
    if (this.sfxVol() <= 0) return;
    const clip = this.clips.get(`sfx_${name}`);
    if (!clip) return;
    this.sfxSrc.playOneShot(clip, 1);
  }

  get ready(): boolean {
    return this.unlocked;
  }
}
