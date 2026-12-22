// Synthesised sound (WebAudio) — no audio files, no network, no dependencies.
//
// ONE AudioContext for the whole game, built lazily: browsers (iOS Safari in
// particular) refuse to start audio before a user gesture, so nothing is created
// until unlock() / a sound / setMuted(false) is called from one. Mute is
// remembered in localStorage and silences EVERYTHING, music included (music.js
// hangs its bus under the same master and listens to the same mute state).
//
// Signal flow (built by createGraph, which takes ANY BaseAudioContext so the exact
// same synthesis can be rendered with an OfflineAudioContext in tests):
//
//   sfx voices ──► sfxBus ─────────────┐
//        └──► (send) ─► reverb ─► wet ─┤
//   music.js ──► musicBus ─────────────┼─► master ─► limiter ─► destination
//                  └──► musicSend ─► reverb
//
// The reverb is one ConvolverNode fed an impulse made from decaying, slowly
// darkening noise — cheap, warm and shared by everything. The limiter is a safety
// net only: the levels below are set so that it practically never engages.

const KEY = 'vv:muted';
const MASTER = 0.8;               // master gain when unmuted
export const MUSIC_LEVEL = 0.079; // ≈ −22 dB: the music bus sits well under the SFX

let ctx = null;
let G = null;            // the live graph
let muted = false;
let unlocked = false;    // a user gesture has asked for audio at least once
let suspendTimer = 0;
const listeners = new Set();
try { muted = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

// ---- graph ------------------------------------------------------------------------------

// Small deterministic PRNG, so offline renders are reproducible.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function impulse(c, seconds, rand) {
  const sr = c.sampleRate, n = Math.floor(sr * seconds);
  const buf = c.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    const pre = Math.floor(sr * 0.012); // a few ms of pre-delay keeps the dry note clear
    for (let i = pre; i < n; i++) {
      const x = (i - pre) / (n - pre);
      // Exponential decay through a one-pole low-pass whose coefficient falls over
      // time, so the tail darkens as it dies (like a real room) and never fizzes.
      const k = 0.55 - 0.45 * x;
      lp += k * ((rand() * 2 - 1) - lp);
      d[i] = lp * Math.pow(1 - x, 2.2) * Math.exp(-3.2 * x);
    }
  }
  return buf;
}

function wave(c, harmonics) {
  const real = new Float32Array(harmonics.length + 1);
  const imag = new Float32Array(harmonics.length + 1);
  harmonics.forEach((h, i) => { imag[i + 1] = h; });
  return c.createPeriodicWave(real, imag);
}

// Builds the bus structure on any (Offline)AudioContext. Exported for tests.
export function createGraph(c, { seed = 7 } = {}) {
  const rand = rng(seed);
  const limiter = c.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.knee.value = 4;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.2;
  limiter.connect(c.destination);

  const master = c.createGain();
  master.gain.value = MASTER;
  master.connect(limiter);

  const reverb = c.createConvolver();
  reverb.buffer = impulse(c, 2.6, rand);
  const wet = c.createGain();
  wet.gain.value = 0.55;
  reverb.connect(wet).connect(master);

  const sfxBus = c.createGain();
  sfxBus.gain.value = 1.4;
  sfxBus.connect(master);

  const musicBus = c.createGain();
  musicBus.gain.value = MUSIC_LEVEL;
  musicBus.connect(master);
  const musicSend = c.createGain();
  musicSend.gain.value = 0.4;
  musicBus.connect(musicSend).connect(reverb);

  // 2 s of white noise, shared by every noisy sound (looped from random offsets).
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = rand() * 2 - 1;

  const waves = {
    warm: wave(c, [1, 0.42, 0.2, 0.1, 0.05, 0.025]),
    soft: wave(c, [1, 0.18, 0.06]),
    reed: wave(c, [1, 0.3, 0.35, 0.12, 0.1, 0.04, 0.03]),
  };
  const panOK = typeof c.createStereoPanner === 'function';
  return { ctx: c, master, limiter, reverb, sfxBus, musicBus, musicSend, noise: nb, waves, panOK, rand };
}

// ---- voice helpers (shared with music.js) -------------------------------------------------

// A channel strip: input → (pan) → dest, plus a reverb send. Returns its input.
export function strip(g, dest, t, { pan = 0, rev = 0 } = {}) {
  const c = g.ctx;
  const inp = c.createGain();
  const nodes = [inp];
  let out = inp;
  if (pan && g.panOK) {
    const p = c.createStereoPanner();
    p.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t);
    inp.connect(p);
    out = p;
    nodes.push(p);
  }
  out.connect(dest);
  if (rev > 0) {
    const s = c.createGain();
    s.gain.value = rev;
    out.connect(s).connect(g.reverb);
    nodes.push(s);
  }
  return { inp, nodes };
}

// One enveloped oscillator into `into`. Soft attack, exponential-ish decay.
// Returns { src, nodes, end }.
export function osc(g, into, o) {
  const c = g.ctx;
  const {
    t, f, f2, glide, type = 'sine', wave: w, a = 0.008, hold = 0, d = 0.3, lvl = 0.1,
    lp, lp2, lpT, q = 0.7, detune = 0,
  } = o;
  const s = c.createOscillator();
  const ny = c.sampleRate * 0.45; // keep every partial well under Nyquist (no aliasing, no clamping)
  if (f > ny) return null;
  if (w && g.waves[w]) s.setPeriodicWave(g.waves[w]); else s.type = type;
  s.frequency.setValueAtTime(f, t);
  if (f2) s.frequency.exponentialRampToValueAtTime(Math.min(f2, ny), t + (glide ?? d));
  if (detune) s.detune.setValueAtTime(detune, t);
  const env = c.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(lvl, t + a);
  const ds = t + a + hold;
  if (hold) env.gain.setValueAtTime(lvl, ds);
  // τ = d/4: −35 dB at d; we stop at 1.6·d (≈ −55 dB) so the cut is inaudible.
  env.gain.setTargetAtTime(0, ds, d / 4);
  const nodes = [s, env];
  let n = s;
  if (lp) {
    const fl = c.createBiquadFilter();
    fl.type = 'lowpass';
    fl.Q.value = q;
    fl.frequency.setValueAtTime(lp, t);
    if (lp2) fl.frequency.exponentialRampToValueAtTime(lp2, t + (lpT ?? d));
    s.connect(fl);
    n = fl;
    nodes.push(fl);
  }
  n.connect(env).connect(into);
  const end = ds + d * 1.6 + 0.02;
  s.start(t);
  s.stop(end);
  return { src: s, nodes, end };
}

// A burst of filtered noise. Returns { src, nodes, end }.
export function noise(g, into, o) {
  const c = g.ctx;
  const { t, d = 0.2, a = 0.005, hold = 0, lvl = 0.05, type = 'bandpass', f = 2000, f2, q = 1, fT } = o;
  const s = c.createBufferSource();
  s.buffer = g.noise;
  s.loop = true;
  const fl = c.createBiquadFilter();
  fl.type = type;
  fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + (fT ?? d));
  const env = c.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(lvl, t + a);
  if (hold) env.gain.setValueAtTime(lvl, t + a + hold);
  env.gain.setTargetAtTime(0, t + a + hold, d / 4);
  s.connect(fl).connect(env).connect(into);
  const end = t + a + hold + d * 1.6 + 0.02;
  s.start(t, g.rand() * 1.5);
  s.stop(end);
  return { src: s, nodes: [s, fl, env], end };
}

// Disconnects a voice's whole node chain once ALL its sources have ended, so
// nothing lingers in the graph (and nothing grows over a long session).
export function cleanup(parts, extra = [], onDone) {
  parts = parts.filter(Boolean); // osc() returns null for a partial above Nyquist
  let left = parts.length;
  if (!left) { for (const n of extra) { try { n.disconnect(); } catch { /* */ } } if (onDone) onDone(); return; }
  const all = extra.concat(...parts.map((p) => p.nodes));
  for (const p of parts) {
    p.src.onended = () => {
      if (--left > 0) return;
      for (const n of all) { try { n.disconnect(); } catch { /* already */ } }
      if (onDone) onDone();
    };
  }
}

export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---- the sound effects --------------------------------------------------------------------
// Each takes (g, t, ...args): the graph and the audio-clock start time, so the
// offline test renders exactly what the game plays.

function chime(g, t, midi, { lvl = 0.12, pan = 0, rev = 0.3, d = 0.9, bright = 1 } = {}) {
  // A soft glass/celesta tone: fundamental + octave + a quick inharmonic glint.
  const { inp, nodes } = strip(g, g.sfxBus, t, { pan, rev });
  const f = mtof(midi);
  cleanup([
    osc(g, inp, { t, f, d, lvl, a: 0.006 }),
    osc(g, inp, { t, f: f * 2, d: d * 0.55, lvl: lvl * 0.28 * bright, a: 0.004 }),
    osc(g, inp, { t, f: f * 4.07, d: d * 0.18, lvl: lvl * 0.1 * bright, a: 0.002 }),
  ], nodes);
}

function sparkle(g, t, { lvl = 0.03, d = 0.5, f = 6000, f2 = 9000, pan = 0 } = {}) {
  const { inp, nodes } = strip(g, g.sfxBus, t, { pan, rev: 0.5 });
  cleanup([noise(g, inp, { t, d, lvl, type: 'bandpass', f, f2, q: 6, a: 0.02 })], nodes);
}

function pad(g, t, midis, { lvl = 0.05, a = 0.25, hold = 0.4, d = 1.4, lp = 1800, rev = 0.5 } = {}) {
  midis.forEach((m, i) => {
    const { inp, nodes } = strip(g, g.sfxBus, t, { pan: (i % 2 ? 0.3 : -0.3), rev });
    const f = mtof(m);
    cleanup([
      osc(g, inp, { t, f, wave: 'warm', detune: -6, a, hold, d, lvl, lp, q: 0.5 }),
      osc(g, inp, { t, f, wave: 'warm', detune: 7, a, hold, d, lvl: lvl * 0.8, lp, q: 0.5 }),
    ], nodes);
  });
}

// Pairs from the C-major pentatonic, so repeated finds never sound identical.
const FIND_PAIRS = [[84, 91], [86, 93], [88, 96], [84, 88]];
let findIx = 0;

export const SFX = {
  find(g, t) {
    const [a, b] = FIND_PAIRS[findIx++ % FIND_PAIRS.length];
    chime(g, t, a, { lvl: 0.13, pan: -0.15, d: 0.7 });
    chime(g, t + 0.075, b, { lvl: 0.1, pan: 0.18, d: 1.0 });
    sparkle(g, t + 0.05, { lvl: 0.018, d: 0.35 });
  },

  miss(g, t) {
    // A soft, muted "bonk" — felt more than heard; never a buzzer.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.12 });
    cleanup([
      osc(g, inp, { t, f: 210, f2: 140, glide: 0.18, type: 'triangle', d: 0.22, lvl: 0.16, lp: 700, a: 0.004 }),
      osc(g, inp, { t: t + 0.06, f: 165, f2: 120, glide: 0.2, type: 'triangle', d: 0.24, lvl: 0.1, lp: 600, a: 0.006 }),
      noise(g, inp, { t, d: 0.06, lvl: 0.04, type: 'lowpass', f: 500, q: 0.7, a: 0.002 }),
    ], nodes);
  },

  hint(g, t) {
    // A little magical rising shimmer.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.5 });
    cleanup([noise(g, inp, { t, d: 0.7, a: 0.25, lvl: 0.035, type: 'bandpass', f: 900, f2: 5200, fT: 0.6, q: 3 })], nodes);
    [79, 84, 88, 91, 96].forEach((m, i) => chime(g, t + 0.05 + i * 0.07, m, {
      lvl: 0.06 + i * 0.006, pan: -0.4 + i * 0.2, d: 0.8, rev: 0.45,
    }));
  },

  lock(g, t) {
    // Two soft wooden knocks, gently downward: "not yet".
    [[0, 330], [0.15, 262]].forEach(([dt, f], i) => {
      const { inp, nodes } = strip(g, g.sfxBus, t + dt, { pan: i ? 0.12 : -0.12, rev: 0.15 });
      cleanup([
        osc(g, inp, { t: t + dt, f, f2: f * 0.94, type: 'sine', d: 0.16, lvl: 0.16, a: 0.003 }),
        osc(g, inp, { t: t + dt, f: f * 2.7, d: 0.05, lvl: 0.04, a: 0.002 }),
        noise(g, inp, { t: t + dt, d: 0.03, lvl: 0.03, f: 1800, q: 2, a: 0.001 }),
      ], nodes);
    });
  },

  win(g, t) {
    // Rising arpeggio → warm chord swell → bells twinkling into the reverb.
    [72, 76, 79, 84, 88].forEach((m, i) => chime(g, t + i * 0.1, m, {
      lvl: 0.1, pan: -0.5 + i * 0.25, d: 1.1, rev: 0.4,
    }));
    pad(g, t + 0.45, [60, 64, 67, 72], { lvl: 0.04, a: 0.35, hold: 0.6, d: 2.0, lp: 2200 });
    const b = strip(g, g.sfxBus, t + 0.45, {});
    cleanup([osc(g, b.inp, { t: t + 0.45, f: mtof(48), d: 1.8, a: 0.05, lvl: 0.12 })], b.nodes);
    [91, 96, 93, 100, 98].forEach((m, i) => chime(g, t + 0.6 + i * 0.16 + (i % 2) * 0.03, m, {
      lvl: 0.04, pan: i % 2 ? 0.45 : -0.45, d: 1.2, rev: 0.6,
    }));
    sparkle(g, t + 0.5, { lvl: 0.025, d: 1.2, f: 5000, f2: 10000 });
  },

  click(g, t) {
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.06 });
    cleanup([
      osc(g, inp, { t, f: 1320, f2: 1100, glide: 0.04, d: 0.05, lvl: 0.07, a: 0.002 }),
      noise(g, inp, { t, d: 0.015, lvl: 0.018, type: 'highpass', f: 3500, q: 0.7, a: 0.001 }),
    ], nodes);
  },

  tick(g, t) {
    const { inp, nodes } = strip(g, g.sfxBus, t, {});
    cleanup([osc(g, inp, { t, f: 2600, d: 0.02, lvl: 0.03, a: 0.001 })], nodes);
  },

  combo(g, t, n = 2) {
    // n = 2, 3, 4…: a quick run up the pentatonic, ending higher each step; from 4 on
    // a shimmer joins in, from 5 an extra high bell.
    const k = Math.max(2, Math.min(Math.floor(n) || 2, 9));
    const PENTA = [0, 2, 4, 7, 9];
    const at = (i) => Math.min(100, 74 + 12 * Math.floor(i / 5) + PENTA[i % 5]); // D5 up, capped at E7
    const top = k + 1;
    const count = Math.min(k, 5);
    for (let i = 0; i < count; i++) {
      chime(g, t + i * 0.055, at(top - count + 1 + i), {
        lvl: 0.07 + i * 0.008, pan: -0.3 + (0.6 * i) / Math.max(1, count - 1), d: 0.55, rev: 0.35,
        bright: 1 + (k - 2) * 0.15,
      });
    }
    const end = t + count * 0.055;
    chime(g, end, at(top + 2), { lvl: 0.05, d: 0.9, rev: 0.5, bright: 1.3 });
    if (k >= 4) sparkle(g, t + 0.05, { lvl: 0.012 + 0.004 * (k - 4), d: 0.5 + 0.08 * k, f: 4500, f2: 11000 });
    if (k >= 5) chime(g, end + 0.08, at(top + 4), { lvl: 0.03, d: 1.0, rev: 0.6, pan: 0.4 });
  },

  whoosh(g, t) {
    // Soft air moving left → right.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.25 });
    let to = inp;
    const extra = nodes.slice();
    if (g.panOK) {
      const pn = g.ctx.createStereoPanner();
      pn.pan.setValueAtTime(-0.6, t);
      pn.pan.linearRampToValueAtTime(0.6, t + 0.5);
      pn.connect(inp);
      to = pn;
      extra.push(pn);
    }
    cleanup([
      noise(g, to, { t, a: 0.22, d: 0.45, lvl: 0.12, type: 'bandpass', f: 350, f2: 2400, fT: 0.35, q: 1.2 }),
      noise(g, to, { t: t + 0.05, a: 0.2, d: 0.4, lvl: 0.05, type: 'bandpass', f: 1200, f2: 4500, fT: 0.35, q: 2 }),
    ], extra);
  },

  star(g, t, i = 0) {
    // One per earned star, rising: E6 → G6 → C7; the third one blooms.
    const k = Math.max(0, Math.min(Math.floor(i) || 0, 2));
    const m = [76, 79, 84][k];
    const pan = (k - 1) * 0.35;
    chime(g, t, m, { lvl: 0.11 + k * 0.015, pan, d: 1.2 + k * 0.3, rev: 0.45 });
    chime(g, t + 0.03, m + 12, { lvl: 0.035, pan, d: 0.8, rev: 0.5 });
    sparkle(g, t + 0.02, { lvl: 0.012 + k * 0.006, d: 0.4 + k * 0.2, pan });
    if (k === 2) {
      chime(g, t + 0.12, 91, { lvl: 0.05, pan: 0.4, d: 1.4, rev: 0.6 });
      chime(g, t + 0.2, 96, { lvl: 0.035, pan: -0.3, d: 1.6, rev: 0.6 });
    }
  },

  streak(g, t) {
    // A warm little flourish: grace-note run into a sustained major third.
    [74, 76, 79].forEach((m, i) => chime(g, t + i * 0.045, m, { lvl: 0.06, d: 0.35, pan: -0.25 + i * 0.12, rev: 0.3 }));
    const s = t + 0.15;
    chime(g, s, 84, { lvl: 0.1, d: 1.0, pan: -0.1, rev: 0.4 });
    chime(g, s + 0.02, 88, { lvl: 0.08, d: 1.1, pan: 0.15, rev: 0.4 });
    pad(g, s, [60, 67, 76], { lvl: 0.03, a: 0.12, hold: 0.15, d: 0.9, lp: 2000, rev: 0.4 });
  },

  // ---- the board of a case (js/speurbord.js) ----

  stamp(g, t) {
    // Something soft and heavy lands on paper: a card, a rubber stamp.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.1 });
    cleanup([
      osc(g, inp, { t, f: 128, f2: 58, glide: 0.1, d: 0.26, lvl: 0.21, a: 0.003 }),
      osc(g, inp, { t, f: 240, f2: 130, glide: 0.06, type: 'triangle', d: 0.1, lvl: 0.055, lp: 700, a: 0.002 }),
      noise(g, inp, { t, d: 0.09, lvl: 0.07, type: 'lowpass', f: 620, f2: 260, q: 0.6, a: 0.002 }),
      noise(g, inp, { t: t + 0.012, d: 0.05, lvl: 0.018, f: 2100, q: 0.8, a: 0.004 }),   // the paper gives a little
    ], nodes);
  },

  pencil(g, t) {
    // Two quick strokes, there and back. Each is a few grains rather than one even hiss.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.05 });
    const parts = [];
    [[0, 2300, 3300], [0.17, 3000, 2000]].forEach(([dt, f, f2]) => {
      for (let i = 0; i < 4; i++) {
        const k = i / 3, at = t + dt + i * 0.03;
        parts.push(noise(g, inp, { t: at, d: 0.05, a: 0.012, lvl: 0.05 + 0.03 * Math.sin(k * Math.PI), f: f + (f2 - f) * k, q: 1.5 }));
      }
      parts.push(noise(g, inp, { t: t + dt, d: 0.1, a: 0.02, hold: 0.04, lvl: 0.02, type: 'lowpass', f: 900, q: 0.6 }));   // the board under it
    });
    cleanup(parts, nodes);
  },

  pin(g, t) {
    // A drawing pin into cork: a tiny tick with something soft behind it.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.06 });
    cleanup([
      osc(g, inp, { t, f: 1750, f2: 1300, glide: 0.02, d: 0.035, lvl: 0.045, a: 0.001 }),
      osc(g, inp, { t: t + 0.006, f: 310, f2: 210, glide: 0.04, d: 0.07, lvl: 0.082, a: 0.002 }),
      noise(g, inp, { t, d: 0.03, lvl: 0.026, type: 'lowpass', f: 1400, q: 0.7, a: 0.001 }),
    ], nodes);
  },

  clunk(g, t) {
    // The corner on its frame: wood meets wood, then it snaps in.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.18 });
    const s = t + 0.085;
    cleanup([
      osc(g, inp, { t, f: 236, f2: 190, glide: 0.05, type: 'triangle', d: 0.14, lvl: 0.115, lp: 1100, a: 0.002 }),
      noise(g, inp, { t, d: 0.04, lvl: 0.032, f: 900, q: 1, a: 0.001 }),
      osc(g, inp, { t: s, f: 164, f2: 140, glide: 0.06, d: 0.2, lvl: 0.135, a: 0.002 }),
      osc(g, inp, { t: s, f: 1480, d: 0.09, lvl: 0.036, a: 0.001 }),
      osc(g, inp, { t: s, f: 1480 * 2.76, d: 0.05, lvl: 0.014, a: 0.001 }),
      noise(g, inp, { t: s, d: 0.03, lvl: 0.03, type: 'highpass', f: 2600, q: 0.7, a: 0.001 }),
    ], nodes);
  },

  plons(g, t) {
    // Something of wood is set down on the water: a push, the bubble that comes back up, and a few drops.
    const { inp, nodes } = strip(g, g.sfxBus, t, { rev: 0.24 });
    const drops = [[0.3, 640, 0.03], [0.42, 860, 0.022], [0.6, 720, 0.014]];
    cleanup([
      osc(g, inp, { t, f: 230, f2: 92, glide: 0.09, d: 0.2, lvl: 0.15, a: 0.004 }),
      noise(g, inp, { t, d: 0.34, lvl: 0.075, type: 'lowpass', f: 2400, f2: 420, q: 0.5, a: 0.014 }),
      noise(g, inp, { t: t + 0.05, d: 0.3, lvl: 0.02, f: 3600, f2: 1800, q: 0.7, a: 0.05 }),
      osc(g, inp, { t: t + 0.11, f: 210, f2: 560, glide: 0.11, d: 0.17, lvl: 0.1, a: 0.012 }),
      ...drops.map(([dt, f, lvl]) => osc(g, inp, { t: t + dt, f, f2: f * 1.7, glide: 0.05, d: 0.08, lvl, a: 0.005 })),
    ], nodes);
  },
};

// ---- live context ---------------------------------------------------------------------------

const hidden = () => typeof document !== 'undefined' && document.hidden;

function emit(type) { for (const fn of listeners) { try { fn(type); } catch { /* ignore */ } } }

// Subscribe to 'ready' (context built), 'unlock', 'mute' and 'visibility'. Used by music.js.
export function onAudioChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

function ensure() {
  if (!G) {
    const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!C) return null;
    try { ctx = new C({ latencyHint: 'interactive' }); } catch {
      try { ctx = new C(); } catch { return null; }
    }
    G = createGraph(ctx, { seed: (Math.random() * 1e9) | 0 });
    if (muted) G.master.gain.value = 0;
    queueMicrotask(() => emit('ready'));
  }
  if (!muted && !hidden() && ctx.state !== 'running') ctx.resume().catch(() => {});
  return G;
}

// The shared context and its buses: { ctx, master, musicBus, musicSend, reverb, sfxBus, … },
// built lazily; null if WebAudio is unavailable. Before any user gesture the context
// would start suspended, so music.js waits for isUnlocked() before calling this.
export function getAudio() { return ensure(); }
export const isUnlocked = () => unlocked;

function ac() {
  if (muted) return null;
  unlocked = true;
  return ensure();
}

export const isMuted = () => muted;
export function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* ignore */ }
  clearTimeout(suspendTimer);
  if (G) {
    const now = ctx.currentTime;
    const p = G.master.gain;
    p.cancelScheduledValues(now);
    p.setValueAtTime(p.value, now);
    p.setTargetAtTime(muted ? 0 : MASTER, now, 0.03);
  }
  if (muted) {
    // Nothing should keep the audio thread busy while muted.
    if (ctx) suspendTimer = setTimeout(() => { if (muted && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 250);
  } else {
    ac(); // the mute button itself is a user gesture → safe to unlock here
  }
  emit('mute');
}
export function unlock() { unlocked = true; if (!muted) ensure(); emit('unlock'); }

const play = (fn) => {
  const g = ac();
  if (!g) return;
  try { fn(g, g.ctx.currentTime + 0.01); } catch { /* never let sound break the game */ }
};

export const find = () => play((g, t) => SFX.find(g, t));
export const miss = () => play((g, t) => SFX.miss(g, t));
export const hint = () => play((g, t) => SFX.hint(g, t));
export const lock = () => play((g, t) => SFX.lock(g, t));
export const win = () => play((g, t) => SFX.win(g, t));
export const click = () => play((g, t) => SFX.click(g, t));
export const tick = () => play((g, t) => SFX.tick(g, t));
export const combo = (n = 2) => play((g, t) => SFX.combo(g, t, n));
export const whoosh = () => play((g, t) => SFX.whoosh(g, t));
export const star = (i = 0) => play((g, t) => SFX.star(g, t, i));
export const streak = () => play((g, t) => SFX.streak(g, t));
export const stamp = () => play((g, t) => SFX.stamp(g, t));
export const pencil = () => play((g, t) => SFX.pencil(g, t));
export const pin = () => play((g, t) => SFX.pin(g, t));
export const clunk = () => play((g, t) => SFX.clunk(g, t));
export const plons = () => play((g, t) => SFX.plons(g, t));

// Battery: a hidden tab needs no running audio thread. Music stops scheduling on
// the same event (music.js), so suspending a moment later loses nothing.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    emit('visibility');
    if (!ctx) return;
    clearTimeout(suspendTimer);
    if (document.hidden) {
      suspendTimer = setTimeout(() => { if (document.hidden && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 600);
    } else if (!muted) {
      ctx.resume().catch(() => {});
    }
  });
}
