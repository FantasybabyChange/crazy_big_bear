System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, mulberry32, _crd, MAJOR, MINOR, DORIAN, PHRYGIAN, REST, ARP_DEGS, TITLE_MELODY, LOOPS;

  function degToMidi(root, scale, deg) {
    const n = scale.length;
    const oct = Math.floor(deg / n);
    const idx = (deg % n + n) % n;
    return root + scale[idx] + 12 * oct;
  }

  function clampDeg(d) {
    return Math.max(-2, Math.min(9, d));
  }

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
      return Array.from({
        length: 64
      }, (_, i) => degToMidi(spec.root, spec.scale, ARP_DEGS[i % ARP_DEGS.length]));
    }

    const r = (_crd && mulberry32 === void 0 ? (_reportPossibleCrUseOfmulberry({
      error: Error()
    }), mulberry32) : mulberry32)(spec.seed);
    const motif = genPhrase(r, spec, 2, 16);
    const a2 = vary(r, motif);
    const b = genPhrase(r, spec, 5, 16);
    const a3 = vary(r, motif);
    a3[14] = 0;
    a3[15] = REST;
    const degs = [...motif, ...a2, ...b, ...a3];
    return degs.map(d => d === REST ? 0 : degToMidi(spec.root, spec.scale, d));
  }

  function generateBass(spec) {
    return Array.from({
      length: 8
    }, (_, bar) => degToMidi(spec.root - 24, spec.scale, spec.prog[bar % spec.prog.length]));
  }

  function upgradeDrums(d) {
    if (d === 'none') return 'light';
    if (d === 'light') return 'snare';
    return 'full';
  }

  function getLoop(biome, battle) {
    var _LOOPS$biome;

    const spec = (_LOOPS$biome = LOOPS[biome]) != null ? _LOOPS$biome : LOOPS.forest;
    const melody = generateMelody(spec);
    const bass = generateBass(spec);

    if (!battle) {
      return {
        id: spec.id,
        bpm: spec.bpm,
        lead: spec.lead,
        pad: spec.pad,
        drums: spec.drums,
        ornament: spec.ornament,
        long: spec.long,
        battle: false,
        melody,
        bass
      };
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
      bass
    };
  }

  function _reportPossibleCrUseOfmulberry(extras) {
    _reporterNs.report("mulberry32", "./rng", _context.meta, extras);
  }

  _export("getLoop", getLoop);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      mulberry32 = _unresolved_2.mulberry32;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "de276DYZdFMG7zp6Dyt9G07", "music", undefined);

      MAJOR = [0, 2, 4, 5, 7, 9, 11];
      MINOR = [0, 2, 3, 5, 7, 8, 10];
      DORIAN = [0, 2, 3, 5, 7, 9, 10];
      PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
      REST = -999;
      ARP_DEGS = [0, 2, 4, 7, 9, 7, 4, 2];
      TITLE_MELODY = [72, 0, 76, 0, 79, 0, 76, 0, 72, 0, 74, 0, 76, 0, 0, 0, 74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 72, 0, 71, 0, 0, 0, 72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 79, 0, 76, 0, 0, 0, 77, 0, 76, 0, 74, 0, 72, 0, 72, 0, 0, 0, 0, 0, 0, 0];

      _export("LOOPS", LOOPS = {
        forest: {
          id: 'forest',
          root: 60,
          scale: MAJOR,
          bpm: 96,
          lead: 'triangle',
          density: 0.62,
          long: false,
          ornament: false,
          arp: false,
          pad: 'none',
          drums: 'none',
          prog: [0, 4, 5, 3],
          seed: 101
        },
        thicket: {
          id: 'thicket',
          root: 67,
          scale: MAJOR,
          bpm: 100,
          lead: 'triangle',
          density: 0.66,
          long: false,
          ornament: true,
          arp: false,
          pad: 'none',
          drums: 'light',
          prog: [0, 4, 5, 3],
          seed: 202
        },
        river: {
          id: 'river',
          root: 65,
          scale: MAJOR,
          bpm: 92,
          lead: 'triangle',
          density: 0.58,
          long: false,
          ornament: false,
          arp: false,
          pad: 'water',
          drums: 'light',
          prog: [0, 3, 4, 3],
          seed: 303
        },
        mist: {
          id: 'mist',
          root: 69,
          scale: MINOR,
          bpm: 80,
          lead: 'sine',
          density: 0.34,
          long: true,
          ornament: false,
          arp: false,
          pad: 'none',
          drums: 'none',
          prog: [0, 5, 2, 6],
          seed: 404
        },
        outpost: {
          id: 'outpost',
          root: 62,
          scale: DORIAN,
          bpm: 104,
          lead: 'square',
          density: 0.66,
          long: false,
          ornament: false,
          arp: false,
          pad: 'none',
          drums: 'snare',
          prog: [0, 3, 4, 3],
          seed: 505
        },
        swamp: {
          id: 'swamp',
          root: 64,
          scale: MINOR,
          bpm: 76,
          lead: 'triangle',
          density: 0.5,
          long: false,
          ornament: false,
          arp: false,
          pad: 'bubble',
          drums: 'light',
          prog: [0, 5, 2, 6],
          seed: 606
        },
        thorns: {
          id: 'thorns',
          root: 71,
          scale: PHRYGIAN,
          bpm: 108,
          lead: 'square',
          density: 0.68,
          long: false,
          ornament: true,
          arp: false,
          pad: 'none',
          drums: 'snare',
          prog: [0, 1, 5, 1],
          seed: 707
        },
        cliff: {
          id: 'cliff',
          root: 62,
          scale: MAJOR,
          bpm: 88,
          lead: 'triangle',
          density: 0.55,
          long: false,
          ornament: false,
          arp: false,
          pad: 'wind',
          drums: 'light',
          prog: [0, 4, 5, 3],
          seed: 808
        },
        hive: {
          id: 'hive',
          root: 64,
          scale: PHRYGIAN,
          bpm: 120,
          lead: 'square',
          density: 0.9,
          long: false,
          ornament: false,
          arp: true,
          pad: 'none',
          drums: 'full',
          prog: [0, 1, 5, 1],
          seed: 909
        },
        golden: {
          id: 'golden',
          root: 72,
          scale: MAJOR,
          bpm: 112,
          lead: 'sine',
          density: 0.6,
          long: false,
          ornament: false,
          arp: false,
          pad: 'none',
          drums: 'light',
          prog: [0, 4, 5, 3],
          seed: 1010
        },
        boss: {
          id: 'boss',
          root: 69,
          scale: MINOR,
          bpm: 150,
          lead: 'square',
          density: 0.8,
          long: false,
          ornament: false,
          arp: false,
          pad: 'none',
          drums: 'full',
          prog: [0, 5, 2, 6],
          seed: 1111
        },
        title: {
          id: 'title',
          root: 60,
          scale: MAJOR,
          bpm: 80,
          lead: 'triangle',
          density: 0.6,
          long: false,
          ornament: false,
          arp: false,
          pad: 'none',
          drums: 'light',
          prog: [0, 4, 5, 3],
          seed: 1212
        }
      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=e15fa8a3e1af61a5d30021a4da4a44476274960c.js.map