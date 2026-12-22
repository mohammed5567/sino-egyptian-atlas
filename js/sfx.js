/* Sound effects made on the fly with the Web Audio API: no audio files to download.
   Notes come from the Chinese pentatonic scale, so everything sounds in tune together. */
const SFX = (() => {
  let ctx = null;
  const audio = () => {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  function tone(freq, { at = 0, dur = .15, type = "sine", vol = .16, slide = 0, attack = .012 } = {}) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + .05);
  }

  function noise({ at = 0, dur = .2, vol = .12, freq = 900 } = {}) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + at;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }

  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];
  const play = fn => (...a) => { if (!Prefs.get("sfx")) return; try { fn(...a); } catch (e) {} };

  return {
    tap: play(() => tone(1318.5, { dur: .05, type: "triangle", vol: .05 })),
    flip: play(() => { noise({ dur: .09, vol: .06, freq: 2400 }); tone(440, { dur: .08, type: "triangle", vol: .05, slide: 1.5 }); }),
    good: play(() => { tone(783.99, { dur: .12, type: "triangle" }); tone(1174.66, { at: .08, dur: .24, type: "triangle" }); }),
    bad: play(() => { tone(233, { dur: .25, type: "sawtooth", vol: .06, slide: .72 }); tone(220, { at: .02, dur: .25, type: "square", vol: .03, slide: .7 }); }),
    combo: play((n = 1) => { const f = PENTA[Math.min(n, PENTA.length - 1)]; tone(f, { dur: .16, type: "triangle", vol: .12 }); tone(f * 2, { at: .03, dur: .12, vol: .04 }); }),
    pop: play(() => { tone(880, { dur: .08, vol: .12, slide: 2 }); noise({ dur: .12, vol: .08, freq: 3000 }); }),
    hit: play(() => { tone(110, { dur: .35, type: "square", vol: .1, slide: .45 }); noise({ dur: .3, vol: .18, freq: 300 }); }),
    win: play(() => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, { at: i * .085, dur: .38, type: "triangle", vol: .12 }))),
    lose: play(() => [392, 349.23, 293.66, 261.63].forEach((f, i) => tone(f, { at: i * .14, dur: .32, type: "triangle", vol: .1 }))),
    stamp: play(() => { noise({ dur: .14, vol: .22, freq: 220 }); tone(150, { dur: .18, type: "square", vol: .06, slide: .6 }); }),
    gong: play(() => {
      [[98, .22], [147.8, .12], [233, .08], [311, .05], [415, .03]].forEach(([f, v]) => tone(f, { dur: 2.6, vol: v, attack: .004, slide: .985 }));
      noise({ dur: .25, vol: .06, freq: 600 });
    })
  };
})();
