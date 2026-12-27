// "Bubblepop": the rules, without a screen (tested with node: tools/bubbel-check.mjs).
// Bubbles hang from the ceiling in rows that lie in each other's hollows. A shot sticks where it hits; three or more of one
// colour that touch pop, and what then hangs loose falls down. Everything gone: done.
//
// Measures are in bubbles: one is 1 wide, a row is ROW high. A field: { w, rows: [[colour or 0]], shift }, where row r lies half a
// bubble to the right (and is one shorter) when r + shift is odd. Colours are 1 to 6; RAINBOW goes with everything.
export const W = 9, ROW = 0.866, LOW = 12, HEIGHT = LOW * ROW + 2.35;            // LOW: rows that fit above the line
export const GUN = [W / 2, HEIGHT - 0.95], RAINBOW = 7, SPEED = 0.08;
export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const MAX_N = 300;
// colours; rows to begin with; so many shots in a row without a pop bring a new row (0: never), at
// most so many times, so that every game comes to an end; how far the aim line shows
export const RULES = {
  makkelijk: { colours: 3, rows: [4, 6], push: 0, most: 0, line: 40, clump: 0.34 },
  normaal: { colours: 4, rows: [6, 8], push: 7, most: 4, line: 40, clump: 0.24 },
  moeilijk: { colours: 5, rows: [7, 8], push: 6, most: 6, line: 9, clump: 0.16 },
  meester: { colours: 6, rows: [8, 9], push: 5, most: 8, line: 5, clump: 0.1 },
};

// Whole numbers only, so that a level is the same one on every device.
export function random(seed) {
  let a = seed | 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.state = () => a;
  return f;
}
export const width = (f, r) => W - ((r + f.shift) & 1);
export const xy = (f, r, c) => [c + 0.5 + ((r + f.shift) & 1) / 2, 0.5 + r * ROW];
export function around(f, r, c) {
  const o = (r + f.shift) & 1 ? 0 : -1;
  return [[r, c - 1], [r, c + 1], [r - 1, c + o], [r - 1, c + o + 1], [r + 1, c + o], [r + 1, c + o + 1]].filter(([a, b]) => a >= 0 && b >= 0 && b < width(f, a));
}
const at = (f, r, c) => f.rows[r]?.[c] || 0;
export const coloursOf = (f) => [...new Set(f.rows.flat())].filter((c) => c && c < RAINBOW).sort();
export const count = (f) => f.rows.reduce((a, r) => a + r.filter(Boolean).length, 0);
const trim = (f) => { while (f.rows.length && !f.rows[f.rows.length - 1].some(Boolean)) f.rows.pop(); return f; };

function group(f, r, c, colour) {
  const out = [[r, c]], seen = new Set([r * 16 + c]);
  for (let i = 0; i < out.length; i++) for (const [a, b] of around(f, ...out[i])) if (!seen.has(a * 16 + b) && at(f, a, b) === colour) { seen.add(a * 16 + b); out.push([a, b]); }
  return out;
}
function loose(f) {
  const held = new Set(), list = [];
  (f.rows[0] || []).forEach((v, c) => { if (v) { held.add(c); list.push([0, c]); } });
  for (let i = 0; i < list.length; i++) for (const [a, b] of around(f, ...list[i])) if (!held.has(a * 16 + b) && at(f, a, b)) { held.add(a * 16 + b); list.push([a, b]); }
  return f.rows.flatMap((row, r) => row.flatMap((v, c) => (v && !held.has(r * 16 + c) ? [[r, c]] : [])));
}

// A row to put in: each bubble rather like one it touches.
function fresh(f, r, colours, clump, R) {
  const n = width(f, r), row = [];
  for (let c = 0; c < n; c++) {
    const near = [row[c - 1], ...around(f, r, c).filter(([a]) => a !== r).map(([a, b]) => at(f, a, b))].filter((v) => v && v < RAINBOW);
    row.push(near.length && R() < clump ? near[Math.floor(R() * near.length)] : colours[Math.floor(R() * colours.length)]);
  }
  return row;
}
const SHAPES = [
  () => true, () => true,
  (r, c, n, h) => Math.abs(c - (n - 1) / 2) <= (h - r) * 0.9 + 0.5,                                         // a point
  (r, c, n, h) => Math.abs(c - (n - 1) / 2) >= r * 0.8 - 1,                                                 // an arch
  (r, c, n, h) => r < 2 || c % 4 < 2,                                                                       // icicles
  (r, c, n) => r < 1 || Math.abs(c - (n - 1) / 2) > 1,                                                      // a gap in the middle
  (r, c, n, h) => (r < h / 2 ? true : (c + r) % 5 < 3),                                                     // ragged
];
export function makeLevel(level, n) {
  const L = RULES[level], R = random(n * 7919 + LEVELS.indexOf(level) * 104729 + 17), f = { shift: n & 1, rows: [] };
  const grow = Math.min(1, (n - 1) / 40), h = L.rows[0] + Math.round((L.rows[1] - L.rows[0]) * grow * R() + (level === 'makkelijk' ? 0 : grow * 0.3));
  const colours = Array.from({ length: 6 }, (_, i) => i + 1).sort(() => 0).map((c) => [R(), c]).sort((a, b) => a[0] - b[0]).map((e) => e[1]).slice(0, L.colours);
  for (let r = 0; r < Math.min(h, L.rows[1]); r++) f.rows.push(fresh(f, r, colours, L.clump, R));
  // The ceiling holds everything up: no long stretch of one colour there, or one shot brings it all down.
  for (let c = 1; c < f.rows[0].length; c++) if (f.rows[0][c] === f.rows[0][c - 1] && (c < 2 || f.rows[0][c - 1] === f.rows[0][c - 2] || R() < 0.7)) f.rows[0][c] = colours[(colours.indexOf(f.rows[0][c]) + 1 + Math.floor(R() * (colours.length - 1))) % colours.length];
  const shape = SHAPES[n < 3 ? 0 : Math.floor(R() * SHAPES.length)];
  f.rows = f.rows.map((row, r) => row.map((v, c) => (shape(r, c, row.length, h) ? v : 0)));
  for (const [r, c] of loose(f)) f.rows[r][c] = 0;
  trim(f);
  const s = { f, seed: R.state(), now: 0, next: 0, shots: 0, dry: 0, came: 0, big: 0 };
  return deal(deal(s));
}
// The next bubble moves up, and a new one of a colour that is still there comes behind it.
function deal(s) {
  const R = random(s.seed), left = coloursOf(s.f), pick = () => left[Math.floor(R() * left.length)] || 1;
  let now = s.next, next = pick();
  if (now && now !== RAINBOW && !left.includes(now)) now = pick();                 // no use any more
  return { ...s, now, next, seed: R.state() };
}

// Where a shot goes: { path: [[x, y]] with a corner at every wall, cell: [r, c] }. `dir` is [dx, dy], dy up is negative.
export function fly(f, dir, most = Infinity) {
  const len = Math.hypot(...dir); let dx = dir[0] / len * SPEED, dy = dir[1] / len * SPEED, [x, y] = GUN, gone = 0;
  const path = [[x, y]], full = f.rows.flatMap((row, r) => row.flatMap((v, c) => (v ? [xy(f, r, c)] : [])));
  if (dy > -0.004) return null;
  for (;;) {
    x += dx; y += dy; gone += SPEED;
    if (x < 0.5 || x > W - 0.5) { x = x < 0.5 ? 1 - x : 2 * W - 1 - x; dx = -dx; path.push([x, y]); }
    if (gone >= most) { path.push([x, y]); return { path, cell: null }; }
    if (y <= 0.5 || full.some(([a, b]) => (a - x) * (a - x) + (b - y) * (b - y) < 0.77)) break;
  }
  // The nearest free place that touches something (or the ceiling).
  let cell = null, best = Infinity;
  for (let r = 0; r <= f.rows.length; r++) for (let c = 0; c < width(f, r); c++) {
    if (at(f, r, c) || (r && !around(f, r, c).some(([a, b]) => at(f, a, b)))) continue;
    const [a, b] = xy(f, r, c), d = (a - x) * (a - x) + (b - y) * (b - y);
    if (d < best) { best = d; cell = [r, c]; }
  }
  path.push(xy(f, ...cell));
  return { path, cell };
}
// The shot sticks. { s, popped, fell: [[r, c, colour]], row: a new row came, done, full }
export function land(s, [r, c], level) {
  const f = { shift: s.f.shift, rows: s.f.rows.map((q) => q.slice()) };
  while (f.rows.length <= r) f.rows.push(Array(width(f, f.rows.length)).fill(0));
  let colour = s.now;
  if (colour === RAINBOW) {
    // The colour it touches most of.
    let best = [];
    for (const [a, b] of around(f, r, c)) { const v = at(f, a, b); if (!v) continue; f.rows[r][c] = v; const g = group(f, r, c, v); if (g.length > best.length) { best = g; colour = v; } }
    if (colour === RAINBOW) colour = coloursOf(s.f)[0] || 1;
  }
  f.rows[r][c] = colour;
  const same = group(f, r, c, colour), pops = same.length >= 3 || (s.now === RAINBOW && same.length > 1), take = (list) => list.map(([a, b]) => { const v = f.rows[a][b]; f.rows[a][b] = 0; return [a, b, v]; });
  const popped = pops ? take(same) : [], fell = pops ? take(loose(f)) : [], all = popped.length + fell.length;
  trim(f);
  let t = { ...s, f, shots: s.shots + 1, dry: pops ? 0 : s.dry + 1, big: Math.max(s.big, all) }, row = false;
  if (!f.rows.length) return { s: t, colour, popped, fell, row, done: true, full: false };
  const L = RULES[level];
  if (t.came < L.most && t.dry >= L.push) { t = push(t, L); row = true; }
  t = deal(t);
  if (all >= 10) t.next = RAINBOW;                                              // a present for a big one
  return { s: t, colour, popped, fell, row, done: false, full: t.f.rows.length > LOW };
}
function push(s, L) {
  const R = random(s.seed), f = { shift: 1 - s.f.shift, rows: [[], ...s.f.rows] };
  f.rows[0] = fresh(f, 0, coloursOf(s.f), L.clump, R);
  return { ...s, f, dry: 0, came: s.came + 1, seed: R.state() };
}
export const swap = (s) => ({ ...s, now: s.next, next: s.now });
// Too full: the lowest rows go, so that there is room again.
export function relief(s) {
  const f = { shift: s.f.shift, rows: s.f.rows.slice(0, LOW - 5) };
  return { ...s, f: trim(f), dry: 0 };
}
export const fails = (s) => s.f.rows.length > LOW;

// The best shot: { dir, swap }. Looks at many ways to aim, with both bubbles.
export function advise(s, step = 2) {
  let best = null;
  for (const other of [false, true]) {
    const q = other ? swap(s) : s, seen = new Set();
    for (let a = 8; a <= 172; a += step) {
      const dir = [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)], { cell, path } = fly(q.f, dir), id = cell.join();
      if (seen.has(id)) continue;
      seen.add(id);
      // Worth: what goes; else how much of the same it touches, and rather high up.
      const r = land(q, cell, 'makkelijk'), gone = r.popped.length + r.fell.length;
      const near = around(q.f, ...cell).filter(([x, y]) => at(q.f, x, y) === q.now).length;
      const worth = (r.done ? 1000 : 0) + gone * 10 + (gone ? 5 : near * 4 - cell[0] * 0.8) - (other ? 1.5 : 0) - path.length * 0.2;
      if (!best || worth > best.worth) best = { worth, dir, swap: other, cell };
    }
  }
  return best;
}
// A saved game, checked: null when it cannot be right.
export function restore(v) {
  const whole = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
  if (!v || !v.f || !Array.isArray(v.f.rows) || !whole(v.f.shift, 0, 1) || !whole(v.now, 1, RAINBOW) || !whole(v.next, 1, RAINBOW) || !Number.isInteger(v.seed) || ![v.shots, v.dry, v.came, v.big].every((n) => whole(n, 0, 1e6))) return null;
  if (!v.f.rows.length || v.f.rows.length > LOW + 1 || !v.f.rows.every((r, i) => Array.isArray(r) && r.length === width(v.f, i) && r.every((c) => whole(c, 0, 6)))) return null;
  return loose(v.f).length ? null : { f: { shift: v.f.shift, rows: v.f.rows.map((r) => r.slice()) }, seed: v.seed, now: v.now, next: v.next, shots: v.shots, dry: v.dry, came: v.came, big: v.big };
}
