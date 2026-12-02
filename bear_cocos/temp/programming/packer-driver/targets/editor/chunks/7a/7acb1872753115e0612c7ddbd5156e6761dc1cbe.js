System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, AudioClip, AudioSource, Component, Node, resources, _dec, _class, _crd, ccclass, MUSIC_CLIPS, SFX_CLIPS, AudioMgr;

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      AudioClip = _cc.AudioClip;
      AudioSource = _cc.AudioSource;
      Component = _cc.Component;
      Node = _cc.Node;
      resources = _cc.resources;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "bf25fEQq3ZDUJvIXfrDmCqi", "AudioMgr", undefined);

      __checkObsolete__(['_decorator', 'AudioClip', 'AudioSource', 'Component', 'Node', 'resources']);

      ({
        ccclass
      } = _decorator);
      MUSIC_CLIPS = ['forest', 'thicket', 'river', 'mist', 'outpost', 'swamp', 'thorns', 'cliff', 'hive', 'golden', 'boss', 'title'];
      SFX_CLIPS = ['hit', 'crit', 'heal', 'shield', 'skill', 'death', 'win', 'lose', 'coin', 'click'];

      _export("AudioMgr", AudioMgr = (_dec = ccclass('AudioMgr'), _dec(_class = class AudioMgr extends Component {
        constructor(...args) {
          super(...args);
          this.music = null;
          this.sfxSrc = null;
          this.clips = new Map();
          this.currentKey = '';
          this.muted = false;
          this.musicOn = true;
          this.sfxOn = true;
          this.unlocked = false;
        }

        onLoad() {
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

        load() {
          const names = [];

          for (const n of MUSIC_CLIPS) {
            names.push(n);
            if (n !== 'boss' && n !== 'title') names.push(`${n}_battle`);
          }

          for (const n of SFX_CLIPS) names.push(`sfx_${n}`);

          const jobs = names.map(n => new Promise(resolve => {
            resources.load(`audio/${n}`, AudioClip, (err, clip) => {
              if (!err && clip) this.clips.set(n, clip);
              resolve();
            });
          }));
          return Promise.all(jobs).then(() => undefined);
        }

        musicVol() {
          return this.muted || !this.musicOn ? 0 : 0.35;
        }

        sfxVol() {
          return this.muted || !this.sfxOn ? 0 : 0.7;
        }

        apply() {
          this.music.volume = this.musicVol();
          this.sfxSrc.volume = this.sfxVol();

          if (this.musicVol() > 0 && this.music.clip && !this.music.playing) {
            this.music.play();
          }

          if (this.musicVol() === 0 && this.music.playing) {
            this.music.pause();
          }
        }

        setMuted(m) {
          this.muted = m;
          this.apply();
        }

        setMusicOn(on) {
          this.musicOn = on;
          this.apply();
        }

        setSfxOn(on) {
          this.sfxOn = on;
          this.apply();
        }

        setScene(biome, battle) {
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

        unlock() {
          this.unlocked = true;
          this.apply();
        }

        sfx(name) {
          if (this.sfxVol() <= 0) return;
          const clip = this.clips.get(`sfx_${name}`);
          if (!clip) return;
          this.sfxSrc.playOneShot(clip, 1);
        }

        get ready() {
          return this.unlocked;
        }

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=7acb1872753115e0612c7ddbd5156e6761dc1cbe.js.map