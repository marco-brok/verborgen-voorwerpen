// Generative background music — synthesised live, never a loop.
//
// Every scene has a MOOD: a key, a mode, a tempo and a small band (pad, bass, a lead
// instrument, sometimes soft percussion or a texture). An engine walks a weighted
// chord graph, voices the pads close to the previous chord, and improvises short
// pentatonic phrases (sometimes echoing its last motif, sometimes resting), with
// "sections" every few chords that change the density — so it breathes and never
// repeats, while staying firmly in the background.
//
// It shares audio.js's ONE AudioContext and hangs off its music bus (≈ −22 dB), under
// the same master, so setMuted(true) silences music too. Scheduling is a classic
// lookahead loop: a ~100 ms setTimeout that places notes up to 0.5 s ahead on the
// audio clock. It stops completely while the tab is hidden, the game is paused,
// music is off or the game is muted, and at most 12 voices ever sound at once.
//
// Public API (exactly these): startMusic(mood), stopMusic(), setMusicOn(bool),
// isMusicOn(), pauseMusic(), resumeMusic(). Test hooks hang off
// startMusic.__internals (createEngine, MOODS, stats) — not part of the API.

import { getAudio, isMuted, isUnlocked, onAudioChange, osc, noise, strip, cleanup, mtof } from './audio.js';

const KEY = 'vv:music';
const MAX_VOICES = 12;
const LOOKAHEAD = 0.5;   // seconds scheduled ahead on the audio clock
const TICK = 100;        // ms between scheduler runs

// ---- harmony --------------------------------------------------------------------------------

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MIXO = [0, 2, 4, 5, 7, 9, 10];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];

// Weighted chord-to-chord moves, by scale-degree of the chord root.
const T_MAJOR = { 0: [[3, 3], [5, 3], [1, 2], [4, 1]], 3: [[0, 3], [4, 2], [1, 2], [5, 2]], 5: [[3, 3], [1, 2], [4, 1], [2, 1]], 1: [[4, 3], [3, 2]], 4: [[0, 3], [5, 2], [3, 1]], 2: [[5, 2], [3, 2]] };
const T_DORIAN = { 0: [[3, 3], [6, 2], [2, 2], [4, 1]], 3: [[0, 3], [6, 2], [4, 1]], 6: [[0, 2], [3, 2], [2, 2]], 2: [[3, 2], [6, 2], [0, 1]], 4: [[0, 2], [3, 2]] };
const T_MIXO = { 0: [[6, 3], [3, 3], [4, 1], [5, 1]], 6: [[3, 3], [0, 2]], 3: [[0, 3], [6, 1], [4, 1]], 4: [[0, 2], [3, 2]], 5: [[3, 2], [6, 1]] };
const T_LYDIAN = { 0: [[1, 4], [4, 2], [5, 2]], 1: [[0, 3], [5, 1], [6, 1]], 4: [[0, 2], [1, 2], [5, 1]], 5: [[1, 2], [4, 2], [0, 1]], 6: [[0, 2], [5, 2]] };

// The mood table. key: tonic MIDI note (≈ middle octave); lead: instrument; lo/hi: lead
// range in scale degrees above the key; pent: the degrees the melody may use.
const MOODS = {
  // Main menu: F major, gentle electric-piano, slow and open.
  menu: { key: 65, scale: MAJOR, T: T_MAJOR, pent: [0, 1, 2, 4, 5], bpm: 70, bars: 2, pad: 'warm', cut: 1300, lead: 'ep', lo: 0, hi: 9, density: 0.42, bass: 'hold', perc: null, rev: 0.45, trim: 1 },
  // Kitchen: G major, marimba, a soft brushed shaker, walking pulse.
  keuken: { key: 67, scale: MAJOR, T: T_MAJOR, pent: [0, 1, 2, 4, 5], bpm: 80, bars: 2, pad: 'warm', cut: 1600, lead: 'marimba', lo: -2, hi: 7, density: 0.5, bass: 'pulse', perc: 'brush', rev: 0.38, swing: 0.08, trim: 1.3 },
  // Attic: D dorian, dusty and dreamy — dark pad, a sparse music box, lots of room.
  zolder: { key: 62, scale: DORIAN, T: T_DORIAN, pent: [0, 2, 3, 4, 6], bpm: 64, bars: 2, pad: 'dark', cut: 850, lead: 'musicbox', lo: 4, hi: 13, density: 0.3, bass: 'hold', perc: null, rev: 0.6, trim: 1 },
  // Beach: D lydian, airy and bright — open pad, nylon-ish pluck, waves washing in.
  strand: { key: 62, scale: LYDIAN, T: T_LYDIAN, pent: [0, 1, 2, 4, 5], bpm: 76, bars: 2, pad: 'airy', cut: 2600, lead: 'pluck', lo: 2, hi: 11, density: 0.45, bass: 'hold', perc: null, extra: 'waves', rev: 0.5, trim: 1 },
  // Study: E♭ major, warm and slow — low-passed pad, unhurried electric piano.
  studeerkamer: { key: 63, scale: MAJOR, T: T_MAJOR, pent: [0, 1, 2, 4, 5], bpm: 58, bars: 2, pad: 'warm', cut: 950, lead: 'ep', lo: -1, hi: 7, density: 0.34, bass: 'hold', perc: null, rev: 0.42, trim: 1 },
  // Greenhouse: C major, kalimba drops over a soft pad — organic, light.
  kas: { key: 60, scale: MAJOR, T: T_MAJOR, pent: [0, 1, 2, 4, 5], bpm: 72, bars: 2, pad: 'soft', cut: 1800, lead: 'kalimba', lo: 4, hi: 13, density: 0.48, bass: 'hold', perc: null, rev: 0.5, trim: 1 },
  // Christmas room: B♭ major, soft bells and the odd high twinkle.
  kerstkamer: { key: 58, scale: MAJOR, T: T_MAJOR, pent: [0, 1, 2, 4, 5], bpm: 66, bars: 2, pad: 'warm', cut: 1400, lead: 'bell', lo: 7, hi: 15, density: 0.36, bass: 'hold', perc: null, extra: 'twinkle', rev: 0.55, trim: 1.15 },
  // Market: F mixolydian, a bit livelier — pluck, walking bass, brushes, light swing.
  markt: { key: 65, scale: MIXO, T: T_MIXO, pent: [0, 1, 2, 4, 6], bpm: 90, bars: 1, pad: 'warm', cut: 1500, lead: 'pluck', lo: 0, hi: 9, density: 0.42, bass: 'walk', perc: 'brush', kick: true, rev: 0.35, swing: 0.1, trim: 1.25 },
  // Workshop: E dorian, a muted-pluck ostinato and wood-block ticks — plucky rhythm.
  werkplaats: { key: 64, scale: DORIAN, T: T_DORIAN, pent: [0, 2, 3, 4, 6], bpm: 86, bars: 2, pad: 'dark', cut: 1200, lead: 'marimba', lo: 2, hi: 10, density: 0.28, bass: 'pulse', perc: 'wood', ostinato: true, rev: 0.35, swing: 0.06, trim: 1.12 },
};
const resolveMood = (m) => (MOODS[m] ? m : 'menu');

function pickW(list, rand) {
  let sum = 0;
  for (const [, w] of list) sum += w;
  let r = rand() * sum;
  for (const [v, w] of list) { if ((r -= w) < 0) return v; }
  return list[list.length - 1][0];
}
const pick = (arr, rand) => arr[Math.floor(rand() * arr.length)];

// ---- engine ---------------------------------------------------------------------------------
// One engine = one mood playing. Pure audio-clock scheduling: schedule(until) places every
// event up to `until`, so the live loop and an OfflineAudioContext render share it.

function createEngine(g, moodId, { voices = [], rand = Math.random, stats = { live: 0, created: 0, peak: 0 } } = {}) {
  const id = resolveMood(moodId);
  const M = MOODS[id];
  const c = g.ctx;
  const out = c.createGain();
  out.gain.value = 0;
  out.connect(g.musicBus);
  const trim = c.createGain(); // per-mood loudness trim, so every scene sits at one level
  trim.gain.value = M.trim;
  trim.connect(out);

  const beat = 60 / M.bpm;
  const s8 = beat / 2;
  const spc = 8 * M.bars;                 // eighth-note steps per chord
  const deg2midi = (d) => M.key + 12 * Math.floor(d / 7) + M.scale[((d % 7) + 7) % 7];
  const bassBase = M.key - 24 >= 36 ? -14 : -7; // in degrees: two octaves down, or one if that's too low

  let step = 0, next = 0, running = false;
  let chord = 0, chordN = 0, tones = [], padNotes = [];
  let section = null, phrase = null, motif = null, leadDeg = Math.round((M.lo + M.hi) / 2);
  const ost = { pat: null, i: 0 };

  // ---- voice bookkeeping (shared registry across engines) ----
  function active(t) { let n = 0; for (const v of voices) if (v.start <= t + 0.001 && v.end > t) n++; return n; }
  function room(t, prio) { return active(t) < (prio >= 2 ? MAX_VOICES : MAX_VOICES - 2); }
  function voice(t, prio, build) {
    if (!room(t, prio)) return false;
    const built = build();
    const parts = built.parts.filter(Boolean); // a partial above Nyquist is simply skipped
    const { nodes } = built;
    if (!parts.length) { for (const n of nodes) { try { n.disconnect(); } catch { /* */ } } return false; }
    const end = Math.max(...parts.map((p) => p.end));
    const v = { start: t, end, eng: api, parts };
    voices.push(v);
    stats.live++; stats.created++;
    const n = active(t);
    if (n > stats.peak) stats.peak = n;
    cleanup(parts, nodes, () => { stats.live--; });
    return true;
  }
  const chan = (t, pan) => strip(g, trim, t, { pan });

  // ---- instruments ----
  const INST = {
    pad(t, m, dur, vel, pan) {
      return voice(t, 3, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        const w = M.pad === 'airy' ? 'soft' : M.pad === 'soft' ? 'soft' : 'warm';
        const a = Math.min(1.6, dur * 0.3);
        const hold = Math.max(0.1, dur - a);
        const lvl = 0.085 * vel * (M.pad === 'airy' ? 0.85 : 1);
        const cut = M.cut * (0.85 + rand() * 0.3);
        const parts = [
          osc(g, inp, { t, f, wave: w, detune: -7, a, hold, d: 1.6, lvl, lp: cut, q: 0.4 }),
          osc(g, inp, { t, f, wave: w, detune: 6, a, hold, d: 1.6, lvl: lvl * 0.8, lp: cut, q: 0.4 }),
        ];
        if (M.pad === 'airy') parts.push(osc(g, inp, { t, f: f * 2, type: 'sine', a: a * 1.2, hold, d: 1.6, lvl: lvl * 0.25 }));
        return { parts, nodes };
      });
    },
    bass(t, m, dur, vel) {
      return voice(t, 2, () => {
        const { inp, nodes } = chan(t, 0);
        const f = mtof(m);
        return { nodes, parts: [
          osc(g, inp, { t, f, type: 'sine', a: 0.03, hold: Math.max(0, dur - 0.03), d: 0.5, lvl: 0.32 * vel }),
          osc(g, inp, { t, f, type: 'triangle', a: 0.02, hold: Math.max(0, dur * 0.3), d: 0.4, lvl: 0.1 * vel, lp: 420, q: 0.5 }),
        ] };
      });
    },
    ep(t, m, dur, vel, pan) {
      // Two-operator FM: a mellow, slightly bell-ish electric piano.
      return voice(t, 1, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        const d = 1.6 + dur * 0.3;
        const car = osc(g, inp, { t, f, type: 'sine', a: 0.006, d, lvl: 0.15 * vel });
        const mod = c.createOscillator();
        mod.frequency.setValueAtTime(f, t);
        const mg = c.createGain();
        mg.gain.setValueAtTime(f * 1.4 * vel, t);
        mg.gain.setTargetAtTime(f * 0.15, t, 0.25);
        mod.connect(mg).connect(car.src.frequency);
        mod.start(t);
        mod.stop(car.end);
        const tine = osc(g, inp, { t, f: f * 4, type: 'sine', a: 0.002, d: 0.12, lvl: 0.025 * vel });
        return { nodes, parts: [car, { src: mod, nodes: [mod, mg], end: car.end }, tine] };
      });
    },
    pluck(t, m, dur, vel, pan, muted = false) {
      return voice(t, muted ? 0 : 1, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        const d = muted ? 0.16 : 0.9;
        return { nodes, parts: [
          osc(g, inp, { t, f, type: 'triangle', a: 0.003, d, lvl: (muted ? 0.11 : 0.16) * vel, lp: Math.min(9000, f * (muted ? 4 : 8)), lp2: f * 1.5, lpT: d * 0.6, q: 0.8 }),
          osc(g, inp, { t, f: f * 2, type: 'sine', a: 0.002, d: d * 0.35, lvl: 0.03 * vel }),
        ] };
      });
    },
    marimba(t, m, dur, vel, pan) {
      return voice(t, 1, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        return { nodes, parts: [
          osc(g, inp, { t, f, type: 'sine', a: 0.003, d: 0.75, lvl: 0.2 * vel }),
          osc(g, inp, { t, f: f * 4, type: 'sine', a: 0.002, d: 0.08, lvl: 0.05 * vel }),
        ] };
      });
    },
    kalimba(t, m, dur, vel, pan) {
      return voice(t, 1, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        return { nodes, parts: [
          osc(g, inp, { t, f, type: 'sine', a: 0.003, d: 1.2, lvl: 0.16 * vel }),
          osc(g, inp, { t, f: f * 5.4, type: 'sine', a: 0.002, d: 0.1, lvl: 0.035 * vel }),
        ] };
      });
    },
    musicbox(t, m, dur, vel, pan) {
      return voice(t, 1, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        return { nodes, parts: [
          osc(g, inp, { t, f, type: 'sine', a: 0.003, d: 1.5, lvl: 0.12 * vel }),
          osc(g, inp, { t, f: f * 2, type: 'sine', a: 0.002, d: 0.5, lvl: 0.03 * vel }),
          osc(g, inp, { t, f: f * 5.04, type: 'sine', a: 0.001, d: 0.06, lvl: 0.015 * vel }),
        ] };
      });
    },
    bell(t, m, dur, vel, pan, prio = 1) {
      return voice(t, prio, () => {
        const { inp, nodes } = chan(t, pan);
        const f = mtof(m);
        return { nodes, parts: [
          osc(g, inp, { t, f, type: 'sine', a: 0.004, d: 2.6, lvl: 0.11 * vel }),
          osc(g, inp, { t, f: f * 2.0, type: 'sine', a: 0.003, d: 1.6, lvl: 0.035 * vel }),
          osc(g, inp, { t, f: f * 2.76, type: 'sine', a: 0.002, d: 1.0, lvl: 0.04 * vel }),
          osc(g, inp, { t, f: f * 5.4, type: 'sine', a: 0.001, d: 0.35, lvl: 0.012 * vel }),
        ] };
      });
    },
    shaker(t, vel, pan) {
      return voice(t, 0, () => {
        const { inp, nodes } = chan(t, pan);
        return { nodes, parts: [noise(g, inp, { t, d: 0.06, a: 0.008, lvl: 0.06 * vel, type: 'highpass', f: 5500, q: 0.6 })] };
      });
    },
    brush(t, vel, pan) {
      return voice(t, 0, () => {
        const { inp, nodes } = chan(t, pan);
        return { nodes, parts: [noise(g, inp, { t, d: 0.16, a: 0.025, lvl: 0.045 * vel, type: 'bandpass', f: 2800, f2: 2000, q: 0.7 })] };
      });
    },
    kick(t, vel) {
      return voice(t, 0, () => {
        const { inp, nodes } = chan(t, 0);
        return { nodes, parts: [osc(g, inp, { t, f: 110, f2: 48, glide: 0.12, type: 'sine', a: 0.004, d: 0.22, lvl: 0.2 * vel })] };
      });
    },
    wood(t, vel, pan) {
      return voice(t, 0, () => {
        const { inp, nodes } = chan(t, pan);
        return { nodes, parts: [
          osc(g, inp, { t, f: 820, f2: 780, type: 'sine', a: 0.001, d: 0.05, lvl: 0.1 * vel }),
          noise(g, inp, { t, d: 0.02, a: 0.001, lvl: 0.02 * vel, type: 'bandpass', f: 2400, q: 3 }),
        ] };
      });
    },
    waves(t, len, pan) {
      return voice(t, 1, () => {
        const { inp, nodes } = chan(t, pan);
        return { nodes, parts: [noise(g, inp, { t, a: len * 0.4, hold: len * 0.15, d: len * 0.45, lvl: 0.05, type: 'lowpass', f: 400, f2: 1400, fT: len * 0.5, q: 0.5 })] };
      });
    },
  };

  // ---- harmony & phrasing ----
  function newSection() {
    section = {
      lead: rand() < 0.82,
      density: M.density * pick([0.6, 0.9, 1, 1.2], rand),
      bass: rand() < 0.88,
      perc: rand() < 0.75,
      answer: rand() < 0.6, // does the 2nd bar of a chord answer the 1st?
    };
    ost.pat = pick([[1, 0, 1, 1, 0, 1, 1, 0], [1, 1, 0, 1, 1, 0, 1, 0], [1, 0, 1, 0, 1, 1, 0, 1], [1, 0, 0, 1, 0, 0, 1, 0]], rand);
  }

  function newChord(t) {
    if (chordN > 0) chord = pickW(M.T[chord] || M.T[0], rand);
    if (chordN % 4 === 0) newSection();
    chordN++;
    // Seventh-ish (no root: the bass has it) or plain triad, voiced close to the last chord.
    const seventh = rand() < 0.5;
    tones = seventh ? [chord + 2, chord + 4, chord + 6] : [chord, chord + 2, chord + 4];
    const center = M.key + 4 + (rand() * 4 - 2);
    const prev = padNotes;
    padNotes = tones.map((d, i) => {
      const pc = deg2midi(d);
      let best = pc, bd = Infinity;
      for (let k = -3; k <= 3; k++) {
        const m = pc + 12 * k;
        const target = prev[i] != null ? (prev[i] * 0.6 + center * 0.4) : center + (i - 1) * 4;
        const dd = Math.abs(m - target);
        if (dd < bd) { bd = dd; best = m; }
      }
      return best;
    });
    const dur = spc * s8;
    padNotes.forEach((m, i) => INST.pad(t + i * 0.03, m, dur, 0.85 + rand() * 0.15, [-0.35, 0.05, 0.35][i]));
    if (M.extra === 'waves' && rand() < 0.55) INST.waves(t + rand() * dur * 0.5, 6 + rand() * 4, rand() * 1.2 - 0.6);
  }

  function nearestDeg(from, allowed) {
    let best = from, bd = Infinity;
    for (let d = M.lo; d <= M.hi; d++) {
      if (!allowed(((d % 7) + 7) % 7)) continue;
      const dd = Math.abs(d - from) + rand() * 0.1;
      if (dd < bd) { bd = dd; best = d; }
    }
    return best;
  }
  const isPent = (pc) => M.pent.includes(pc);
  const isChord = (pc) => tones.some((d) => ((d % 7) + 7) % 7 === pc);

  function makePhrase(barInChord) {
    if (!section.lead) return null;
    const p = barInChord === 0 ? 0.88 : (section.answer ? 0.55 : 0.2);
    if (rand() > p) return null;
    let rhythm;
    if (motif && rand() < 0.4) {
      rhythm = motif.slice();
      if (rand() < 0.5) { const i = 2 + Math.floor(rand() * 6); rhythm[i] = rhythm[i] ? 0 : 1; }
    } else {
      rhythm = Array.from({ length: 8 }, (_, i) => (rand() < section.density * (i % 2 === 0 ? 1.25 : 0.55) ? 1 : 0));
      if (!rhythm.some(Boolean)) rhythm[Math.floor(rand() * 3) * 2] = 1;
      rhythm[7] = rand() < 0.15 ? 1 : 0; // phrases mostly leave a breath at the end
      motif = rhythm;
    }
    return rhythm;
  }

  function leadNote(t, inBar) {
    if (!phrase || !phrase[inBar]) return;
    const strong = inBar % 4 === 0;
    if (strong || rand() < 0.3) {
      leadDeg = nearestDeg(leadDeg + (rand() < 0.5 ? -1 : 1), isChord);
    } else {
      let mv = pick([-2, -1, -1, -1, 1, 1, 1, 2], rand);
      if (leadDeg + mv > M.hi || leadDeg + mv < M.lo) mv = -mv;
      leadDeg = nearestDeg(leadDeg + mv, isPent);
    }
    let len = 1;
    while (inBar + len < 8 && !phrase[inBar + len] && len < 4) len++;
    const vel = (strong ? 0.95 : 0.75) * (0.85 + rand() * 0.15);
    const pan = (rand() * 0.5 - 0.25);
    INST[M.lead](t + rand() * 0.012, deg2midi(leadDeg), len * s8, vel, pan);
  }

  function bassStep(t, s, inBar) {
    if (!section.bass) return;
    const root = deg2midi(chord + bassBase);
    const fifth = deg2midi(chord + 4 + bassBase);
    if (M.bass === 'hold') {
      if (s === 0) INST.bass(t, root, spc * s8 * 0.92, 0.9);
      else if (M.bars === 2 && s === 12 && rand() < 0.3) INST.bass(t, fifth, beat * 1.5, 0.6);
    } else if (M.bass === 'pulse') {
      if (inBar === 0) INST.bass(t, root, beat * 1.7, 0.9);
      else if (inBar === 4 && rand() < 0.65) INST.bass(t, rand() < 0.7 ? root : fifth, beat * 1.3, 0.7);
      else if (inBar === 7 && rand() < 0.15) INST.bass(t, fifth, beat * 0.4, 0.5);
    } else if (M.bass === 'walk') {
      if (inBar % 2) return;
      const third = deg2midi(chord + 2 + bassBase);
      const sixth = deg2midi(chord + 5 + bassBase);
      const seq = [root, pick([third, fifth], rand), fifth, pick([sixth, root + 12, third], rand)];
      if (inBar === 0 || rand() < 0.8) INST.bass(t, seq[inBar / 2], beat * 0.85, inBar === 0 ? 0.9 : 0.65);
    }
  }

  function percStep(t, inBar) {
    if (!M.perc || !section.perc) return;
    const pan = (inBar % 2 ? 0.3 : -0.2);
    if (M.perc === 'brush') {
      if (inBar % 2 === 1 && rand() < 0.5 * (section.density / M.density)) INST.shaker(t, 0.5 + rand() * 0.5, pan);
      if ((inBar === 2 || inBar === 6) && rand() < 0.4) INST.brush(t, 0.6 + rand() * 0.4, -pan);
      if (M.kick && inBar === 0 && rand() < 0.55) INST.kick(t, 0.8);
    } else if (M.perc === 'wood') {
      if ((inBar === 2 || inBar === 6) && rand() < 0.6) INST.wood(t, 0.6 + rand() * 0.4, pan);
      if (inBar % 2 === 1 && rand() < 0.3) INST.shaker(t, 0.4 + rand() * 0.3, -pan);
    }
  }

  function ostStep(t, inBar) {
    if (!M.ostinato || !ost.pat || !ost.pat[inBar]) return;
    const arp = [padNotes[0], padNotes[1], padNotes[2], padNotes[1]].map((m) => m + 12);
    const m = arp[ost.i++ % arp.length];
    INST.pluck(t, m, s8, 0.6 + (inBar === 0 ? 0.3 : rand() * 0.2), ost.i % 2 ? 0.35 : -0.35, true);
  }

  function extraStep(t, inBar) {
    if (M.extra === 'twinkle' && inBar === 5 && rand() < 0.22) {
      INST.bell(t, deg2midi(pick(tones, rand) + 14), beat, 0.35, rand() * 1.2 - 0.6, 0);
    }
  }

  function doStep(t) {
    const s = step % spc;
    const inBar = s % 8;
    if (s === 0) newChord(t);
    if (inBar === 0) phrase = makePhrase(Math.floor(s / 8));
    const tt = t + (inBar % 2 ? (M.swing || 0) * s8 : 0);
    // Drop voices that can no longer overlap anything we schedule from here on.
    for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < t - 0.01) voices.splice(i, 1);
    bassStep(tt, s, inBar);
    leadNote(tt, inBar);
    percStep(tt, inBar);
    ostStep(tt, inBar);
    extraStep(tt, inBar);
    step++;
  }

  function ramp(to, t, dur) {
    const p = out.gain;
    p.cancelScheduledValues(t);
    p.setValueAtTime(p.value, t);
    p.linearRampToValueAtTime(to, t + Math.max(0.02, dur));
  }

  const api = {
    mood: id,
    get running() { return running; },
    get next() { return next; },
    out,
    start(t, fade = 2) { next = t; step = 0; running = true; ramp(1, t, fade); },
    schedule(until) {
      if (!running) return;
      while (next < until) { doStep(next); next += s8; }
    },
    // Fall silent over `fade` s and cut this engine's ringing voices right after.
    pause(t, fade = 0.4) {
      running = false;
      ramp(0, t, fade);
      const at = t + fade + 0.03;
      for (const v of voices) {
        if (v.eng !== api || v.end <= at) continue;
        for (const p of v.parts) { try { p.src.stop(at); } catch { /* already stopped */ } }
        v.end = at;
      }
    },
    // Pick up again at the start of a fresh chord (ringing pads were cut on pause).
    resume(t, fade = 1) {
      step = Math.ceil(step / spc) * spc;
      next = t;
      running = true;
      ramp(1, t, fade);
    },
    dispose() { try { trim.disconnect(); out.disconnect(); } catch { /* ignore */ } },
  };
  return api;
}

// ---- live controller ---------------------------------------------------------------------------

let musicOn = true;
try { musicOn = localStorage.getItem(KEY) !== '0'; } catch { /* private mode */ }
let want = null;          // requested mood (null = no music)
let paused = false;
let eng = null;
let timer = 0;
const voices = [];
const stats = { live: 0, created: 0, peak: 0 };

const hidden = () => typeof document !== 'undefined' && document.hidden;
const canPlay = () => !!want && musicOn && !paused && !isMuted() && isUnlocked() && !hidden();

function retire(e, t, fade) {
  e.pause(t, fade);
  setTimeout(() => e.dispose(), (fade + 1) * 1000);
}

function tick() {
  timer = 0;
  if (!eng || !eng.running) return;
  const g = getAudio();
  if (!g) return;
  const now = g.ctx.currentTime;
  // The timer can be starved (a long frame, a throttled tab): never fire a backlog
  // of notes in one burst — skip ahead to a fresh chord instead.
  if (eng.next < now - 0.25) eng.resume(now + 0.05, 0.3);
  eng.schedule(now + LOOKAHEAD);
  for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < now - 0.1) voices.splice(i, 1);
  timer = setTimeout(tick, TICK);
}

function reconcile(fade) {
  // With an engine alive the context already exists; otherwise only build it once
  // a gesture has unlocked audio and we are allowed to make sound.
  const g = eng || (isUnlocked() && !isMuted()) ? getAudio() : null;
  const now = g ? g.ctx.currentTime : 0;
  if (!canPlay() || !g) {
    if (eng && g) {
      if (!want || eng.mood !== resolveMood(want)) { retire(eng, now, fade); eng = null; }
      else if (eng.running) eng.pause(now, fade);
    }
    clearTimeout(timer); timer = 0;
    return;
  }
  const id = resolveMood(want);
  if (eng && eng.mood !== id) { retire(eng, now, fade); eng = null; }
  if (!eng) {
    eng = createEngine(g, id, { voices, stats });
    eng.start(now + 0.06, Math.max(fade, 1.5)); // a new mood always eases in
  } else if (!eng.running) {
    eng.resume(now + 0.06, Math.min(fade, 1.2));
  }
  if (!timer) tick();
}

onAudioChange((type) => {
  if (type === 'mute') reconcile(0.05);       // the master already fades; just stop scheduling
  else if (type === 'visibility') reconcile(0.3);
  else reconcile(2);                          // 'ready' / 'unlock': a queued startMusic begins
});

// mood: 'menu' or a scene id; anything unknown plays the menu mood. Calling it with a
// different mood crossfades over ~2 s; with the same mood it does nothing. Safe to call
// before any user gesture: it waits for the first unlock().
export function startMusic(mood) { want = mood || 'menu'; reconcile(2); }
export function stopMusic() { want = null; reconcile(2); }
export function setMusicOn(on) {
  musicOn = !!on;
  try { localStorage.setItem(KEY, musicOn ? '1' : '0'); } catch { /* ignore */ }
  reconcile(0.8);
}
export const isMusicOn = () => musicOn;
export function pauseMusic() { paused = true; reconcile(0.4); }
export function resumeMusic() { paused = false; reconcile(1.2); }

// Test hooks (not API): offline rendering and live voice accounting.
startMusic.__internals = { createEngine, MOODS, stats, voices, get engine() { return eng; } };
