// The runs of "Knikkerbaan" (js/puzzle-knikker.js) and how a marble rolls. No drawing in here:
// tools/knikker-check.mjs and tools/knikker-make.mjs use it too.
//
// The wall is W x H units, y goes down. Everything is worked out in fixed small steps with + - * / and
// sqrt only (no sin or cos, which differ a hair between browsers), so that a run ends the same everywhere.

import { RUNS } from './puzzle-knikker-runs.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const MAX_N = Math.min(...LEVELS.map((l) => RUNS[l].length)) * 2;
export const W = 10, H = 13, R = 0.28, STEP = 1 / 240;
const G = 14, THICK = 0.11, LONGEST = 12;

// ---- pieces: { t: 'p' plank | 'b' bend | 't' trampoline, x, y (the middle, in halves), a (which way, 0 … 7) } ----
const C = [1, 0.9238795325112867, 0.7071067811865476, 0.3826834323650898, 0];
const cos16 = (k) => { k = ((k % 16) + 16) % 16; return k <= 4 ? C[k] : k <= 8 ? -C[8 - k] : k <= 12 ? -C[k - 8] : C[16 - k]; };
const sin16 = (k) => cos16(k - 4);
// The bend: a quarter of a circle, hollow side to the right, around its own middle.
const BEND = (() => {
  const r = 1.35, out = [];
  for (let k = -4; k <= 4; k++) { const h = k / 2; const lo = Math.floor(h), f = h - lo; const x = cos16(lo) * (1 - f) + cos16(lo + 1) * f, y = sin16(lo) * (1 - f) + sin16(lo + 1) * f, l = Math.sqrt(x * x + y * y); out.push([-r * (x / l) + r * 0.86, r * (y / l)]); }
  return out;
})();
const HALF = { p: 1, t: 0.7 };
export function shape(p) {
  if (p.t === 'b') { const c = cos16(p.a * 2), s = sin16(p.a * 2); return BEND.map(([x, y]) => [p.x + x * c - y * s, p.y + x * s + y * c]); }
  const c = cos16(p.a) * HALF[p.t], s = sin16(p.a) * HALF[p.t];
  return [[p.x - c, p.y - s], [p.x + c, p.y + s]];
}
export const mirror = (p) => ({ ...p, x: W - p.x, a: p.t === 'b' ? (12 - p.a) % 8 : (8 - p.a) % 8 });
// The bucket stands with its rim at y - 0.55.
export const bucketWalls = ({ x, y }) => [[[x - 0.72, y - 0.55], [x - 0.52, y + 0.55]], [[x + 0.72, y - 0.55], [x + 0.52, y + 0.55]], [[x - 0.52, y + 0.55], [x + 0.52, y + 0.55]]];

// ---- reading a run -------------------------------------------------------------------------------
const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const pieces = (s) => (s.match(/.{4}/g) || []).map((q) => ({ t: q[0], x: ABC.indexOf(q[1]) / 2, y: ABC.indexOf(q[2]) / 2, a: +q[3] }));
const spots = (s) => (s.match(/../g) || []).map((q) => ({ x: ABC.indexOf(q[0]) / 4, y: ABC.indexOf(q[1]) / 4 }));
export function read(text) {
  const [from, stars, pegs, fixed, key] = text.split('|'), [start, bucket] = spots(from);
  return { start, bucket, stars: spots(stars), pegs: spots(pegs), fixed: pieces(fixed), key: pieces(key) };
}
export function write(m) {
  const s = (l) => l.map((q) => ABC[q.x * 4] + ABC[q.y * 4]).join(''), p = (l) => l.map((q) => q.t + ABC[q.x * 2] + ABC[q.y * 2] + q.a).join('');
  return [s([m.start, m.bucket]), s(m.stars), s(m.pegs), p(m.fixed), p(m.key)].join('|');
}
// `key` is one way to do it, with every star: the pieces that are in the tray, where they can go.
export function makeRun(level, number) {
  const all = RUNS[level], k = number - 1, m = read(all[k % all.length]);
  if (Math.floor(k / all.length) % 2 === 0) return m;
  return flipped(m);
}
const flip = (q) => ({ ...q, x: W - q.x });
export function flipped(m) {
  return { start: flip(m.start), bucket: flip(m.bucket), stars: m.stars.map(flip), pegs: m.pegs.map(flip), fixed: m.fixed.map(mirror), key: m.key.map(mirror) };
}

// ---- where a piece may be --------------------------------------------------------------------------
function near(ax, ay, bx, by, px, py) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + dx * t - px, y = ay + dy * t - py;
  return Math.sqrt(x * x + y * y);
}
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function apart(a, b) {
  let least = 99;
  for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) {
    const p = a[i - 1], q = a[i], r = b[j - 1], s = b[j];
    if (cross(p, q, r) * cross(p, q, s) < 0 && cross(r, s, p) * cross(r, s, q) < 0) return 0;
    least = Math.min(least, near(...p, ...q, ...r), near(...p, ...q, ...s), near(...r, ...s, ...p), near(...r, ...s, ...q));
  }
  return least;
}
const toSpot = (a, s) => { let d = 99; for (let i = 1; i < a.length; i++) d = Math.min(d, near(...a[i - 1], ...a[i], s.x, s.y)); return d; };
export function fits(m, others, p) {
  const s = shape(p);
  if (s.some(([x, y]) => x < 0.12 || x > W - 0.12 || y < 1.5 || y > H - 0.12)) return false;
  if (toSpot(s, m.start) < 0.8 || m.pegs.some((q) => toSpot(s, q) < 0.4) || m.stars.some((q) => toSpot(s, q) < 0.42)) return false;
  if (toSpot(s, m.bucket) < 0.95 || bucketWalls(m.bucket).some((w) => apart(s, w) < 0.3)) return false;
  return [...m.fixed, ...others].every((o) => apart(s, shape(o)) >= 0.27);
}

// ---- the marble ------------------------------------------------------------------------------------
// roll(run, placed) → { x, y, t, got: [star], over: '' | 'in' | 'floor' | 'still' | 'long', step() }.
// step() goes 1/240 s on and returns what was bumped into, if anything: { what, n, hard }.
export function roll(m, placed) {
  const segs = [];
  const add = (pts, what, n) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay; segs.push({ ax, ay, dx, dy, l: dx * dx + dy * dy, what, n, reach: R + (what === 'bucket' ? 0.06 : THICK) }); } };
  m.fixed.forEach((p, n) => add(shape(p), p.t, -1 - n));
  placed.forEach((p, n) => add(shape(p), p.t, n));
  bucketWalls(m.bucket).forEach((w) => add(w, 'bucket', null));
  for (const q of m.pegs) segs.push({ ax: q.x, ay: q.y, dx: 0, dy: 0, l: 0, what: 'peg', n: null, reach: R + 0.2 });
  let vx = 0, vy = 0, still = 0;
  const s = { x: m.start.x, y: m.start.y, t: 0, got: [], over: '', step };
  function step() {
    if (s.over) return null;
    let bump = null;
    vy += G * STEP;
    s.x += vx * STEP; s.y += vy * STEP; s.t += STEP;
    for (const g of segs) {
      const px = s.x - g.ax, py = s.y - g.ay;
      let t = g.l ? (px * g.dx + py * g.dy) / g.l : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = px - g.dx * t, ny = py - g.dy * t, dd = nx * nx + ny * ny;
      if (dd >= g.reach * g.reach || dd === 0) continue;
      const d = Math.sqrt(dd), ux = nx / d, uy = ny / d, vn = vx * ux + vy * uy;
      s.x += ux * (g.reach - d); s.y += uy * (g.reach - d);
      if (vn >= 0) continue;
      let out;
      if (g.what === 't') out = Math.min(11, Math.max(7.5, -vn * 1.02));
      else out = vn > -0.9 ? 0 : -vn * (g.what === 'peg' ? 0.55 : g.what === 'bucket' ? 0.2 : 0.34);
      const tx = vx - vn * ux, ty = vy - vn * uy, drag = 1 - 0.25 * STEP;
      vx = tx * drag + out * ux; vy = ty * drag + out * uy;
      if (!bump || -vn > bump.hard) bump = { what: g.what, n: g.n, hard: -vn };
    }
    if (s.x < R) { s.x = R; if (vx < 0) { bump ||= { what: 'side', n: null, hard: -vx }; vx = -vx * 0.6; } }
    if (s.x > W - R) { s.x = W - R; if (vx > 0) { bump ||= { what: 'side', n: null, hard: vx }; vx = -vx * 0.6; } }
    m.stars.forEach((q, i) => { const dx = q.x - s.x, dy = q.y - s.y; if (dx * dx + dy * dy < 0.36 && !s.got.includes(i)) s.got.push(i); });
    const bx = s.x - m.bucket.x, by = s.y - m.bucket.y;
    if (bx < 0.6 && bx > -0.6 && by > -0.25 && by < 0.5) s.over = 'in';
    else if (s.y > H + 0.6) s.over = 'floor';
    else {
      still = vx * vx + vy * vy < 0.05 ? still + STEP : 0;
      if (still > 0.7) s.over = 'still'; else if (s.t > LONGEST) s.over = 'long';
    }
    return bump;
  }
  return s;
}
export function outcome(m, placed) { const s = roll(m, placed); while (!s.over) s.step(); return s; }

// Not by a hair: it also works mirrored, with the pieces put down in another order, and with the marble a little aside.
export function steady(m) {
  const good = (r, key) => { const s = outcome(r, key); return s.over === 'in' && s.got.length === m.stars.length; }, f = flipped(m);
  return good(f, f.key) && good(f, f.key.slice().reverse()) && good(m, m.key.slice().reverse())
    && [-1e-3, -1e-5, -1e-8, 1e-8, 1e-5, 1e-3].every((d) => good({ ...m, start: { ...m.start, x: m.start.x + d } }, m.key));
}
