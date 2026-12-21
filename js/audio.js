// Tiny synthesised sound effects (WebAudio) — no audio files, no network.
//
// The AudioContext is created lazily on the first user gesture, because browsers
// (iOS Safari in particular) refuse to start audio any other way. Mute is
// remembered in localStorage.

const KEY = 'vv:muted';
let ctx = null;
let master = null;
let muted = false;
try { muted = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

function ac() {
  if (muted) return null;
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); } catch { return null; }
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const isMuted = () => muted;
export function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* ignore */ }
  if (!muted) ac(); // the mute button itself is a user gesture → safe to unlock here
}
export function unlock() { ac(); }

// One enveloped oscillator note.
function note(c, { f, t = 0, d = 0.2, type = 'sine', g = 0.2, f2, filter }) {
  const s = c.currentTime + t;
  const o = c.createOscillator();
  const gn = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, s);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d);
  gn.gain.setValueAtTime(0.0001, s);
  gn.gain.exponentialRampToValueAtTime(g, s + 0.012);
  gn.gain.exponentialRampToValueAtTime(0.0001, s + d);
  let node = o;
  if (filter) {
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = filter;
    o.connect(lp);
    node = lp;
  }
  node.connect(gn).connect(master);
  o.start(s);
  o.stop(s + d + 0.05);
}

const play = (fn) => { const c = ac(); if (c) { try { fn(c); } catch { /* ignore */ } } };

export const find = () => play((c) => {
  note(c, { f: 1046.5, d: 0.32, g: 0.22 });
  note(c, { f: 1568, t: 0.07, d: 0.45, g: 0.17 });
  note(c, { f: 2093, t: 0.14, d: 0.55, type: 'triangle', g: 0.07 });
});

export const miss = () => play((c) => {
  note(c, { f: 180, f2: 110, d: 0.2, type: 'square', g: 0.09, filter: 900 });
  note(c, { f: 150, f2: 95, t: 0.05, d: 0.18, type: 'sawtooth', g: 0.05, filter: 700 });
});

export const hint = () => play((c) => {
  note(c, { f: 520, f2: 1040, d: 0.35, g: 0.12, type: 'triangle' });
  note(c, { f: 780, f2: 1560, t: 0.12, d: 0.4, g: 0.07 });
});

export const lock = () => play((c) => {
  note(c, { f: 220, d: 0.12, type: 'square', g: 0.06, filter: 800 });
  note(c, { f: 180, t: 0.14, d: 0.18, type: 'square', g: 0.06, filter: 800 });
});

export const win = () => play((c) => {
  const seq = [523.25, 659.25, 783.99, 1046.5];
  seq.forEach((f, i) => note(c, { f, t: i * 0.12, d: 0.3, g: 0.18, type: 'triangle' }));
  [523.25, 659.25, 783.99, 1046.5].forEach((f) => note(c, { f, t: 0.55, d: 1.1, g: 0.09 }));
  note(c, { f: 2093, t: 0.55, d: 0.8, g: 0.04 });
});

export const click = () => play((c) => note(c, { f: 900, d: 0.05, g: 0.05, type: 'triangle' }));
