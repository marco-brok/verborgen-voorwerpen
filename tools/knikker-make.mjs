// The runs of Knikkerbaan (js/puzzle-knikker-runs.js), made beforehand: think of a way for the marble, then take pieces out of it.
//   node tools/knikker-make.mjs bake <level> <milliseconds> <seed> > part.json
//   node tools/knikker-make.mjs pick part.json part.json … > js/puzzle-knikker-runs.js
// Runs that are out keep their number, so do not remake them; and a change to roll() may break them: run tools/knikker-check.mjs.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { W, H, LEVELS, fits, roll, outcome, flipped, read, steady, write } from '../js/puzzle-knikker-data.js';

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const half = (v) => Math.round(v * 2) / 2, quarter = (v) => Math.round(v * 4) / 4;

export function randomPiece(m, others, t, R) {
  for (let k = 0; k < 60; k++) { const p = { t, x: half(R() * W), y: half(1.5 + R() * (H - 1.5)), a: Math.floor(R() * 8) }; if (fits(m, others, p)) return p; }
  return null;
}
// How often does it work without thinking: the pieces anywhere, any way round.
export function luck(m, R, tries) {
  let hit = 0;
  for (let k = 0; k < tries; k++) {
    const placed = [];
    for (const q of m.key) { const p = randomPiece(m, placed, q.t, R); if (p) placed.push(p); }
    if (outcome(m, placed).over === 'in') hit++;
  }
  return hit / tries;
}
const SIZE = { makkelijk: [[2, 1], [3, 1], [3, 2]], normaal: [[3, 2], [4, 2]], moeilijk: [[4, 3], [5, 3]], meester: [[5, 4], [6, 4]] };

function make(level, R) {
  const [total, tray] = SIZE[level][Math.floor(R() * SIZE[level].length)];
  const m = { start: { x: half(1 + R() * (W - 2)), y: 0.75 }, bucket: { x: -9, y: -9 }, stars: [], pegs: [], fixed: [], key: [] };
  const way = [];
  const follow = () => { const s = roll(m, way), pts = [], hit = new Set(); let last = 0; while (!s.over) { const b = s.step(); if (b && typeof b.n === 'number' && b.n >= 0) { hit.add(b.n); last = pts.length; } pts.push([s.x, s.y, s.t]); } return { s, pts, hit, last }; };
  for (let k = 0; k < total; k++) {
    const { pts, last } = follow(), far = pts.filter((p, i) => i > last + 25 && p[1] > 1.8 && p[1] < H - 2.6);
    if (far.length < 5) return null;
    let put = null;
    for (let q = 0; q < 25 && !put; q++) {
      const at = far[Math.floor(R() ** 1.5 * far.length)], u = R(), t = u < 0.6 ? 'p' : u < 0.82 ? 'b' : 't';
      const p = { t, x: half(at[0] + (R() - 0.5) * 1.6), y: half(at[1] + 0.3 + R() * 0.6), a: Math.floor(R() * 8) };
      if (t === 'p' && p.a === 0) continue;
      if (!fits(m, way, p)) continue;
      way.push(p);
      const f = follow();
      if (f.hit.size === way.length && f.s.over !== 'still' && f.s.over !== 'long') put = p; else way.pop();
    }
    if (!put) return null;
  }
  // The bucket where the marble comes down after the last piece.
  const { pts, last } = follow();
  const down = pts.filter((p, i) => i > last + 40 && p[1] > H * 0.6 && p[1] < H - 0.9 && pts[i - 1][1] < p[1] - 0.004);
  if (!down.length) return null;
  const at = down[Math.floor(R() * down.length)];
  m.bucket = { x: quarter(at[0]), y: R() < 0.6 ? H - 0.75 : quarter(at[1] + 0.4) };
  if (m.bucket.y === H - 0.75) { const low = pts.find((p, i) => i > last && p[1] > H - 1.2); if (!low) return null; m.bucket.x = quarter(low[0]); }
  if (m.bucket.x < 1 || m.bucket.x > W - 1 || m.bucket.y > H - 0.6) return null;
  // Every piece has to go together with the bucket, and with what is not on the way.
  for (let i = 0; i < way.length; i++) if (!fits(m, way.filter((_, j) => j !== i), way[i])) return null;
  let f = follow();
  if (f.s.over !== 'in' || f.hit.size !== total || f.s.t < 1.6 || f.s.t > 9) return null;
  for (let k = Math.floor(R() * (level === 'makkelijk' ? 2 : 4)); k > 0; k--) {
    const q = { x: half(0.5 + R() * (W - 1)), y: half(2 + R() * (H - 4.5)) };
    if (f.pts.every((p) => Math.hypot(p[0] - q.x, p[1] - q.y) > 0.75) && way.every((p) => fits({ ...m, pegs: [q] }, [], p)) && Math.hypot(q.x - m.bucket.x, q.y - m.bucket.y) > 1.7) m.pegs.push(q);
  }
  // Two stars on the way, away from each other and from the pieces.
  for (let q = 0; q < 60 && m.stars.length < 2; q++) {
    const p = f.pts[Math.floor((0.18 + R() * 0.8) * f.pts.length)], s = { x: quarter(p[0]), y: quarter(p[1]) };
    if (s.y < 2 || s.x < 0.5 || s.x > W - 0.5 || m.stars.some((o) => Math.hypot(o.x - s.x, o.y - s.y) < 2) || Math.hypot(s.x - m.bucket.x, s.y - m.bucket.y) < 1.6 || m.pegs.some((o) => Math.hypot(o.x - s.x, o.y - s.y) < 0.8)) continue;
    if (way.every((o) => fits({ ...m, stars: [s] }, [], o))) m.stars.push(s);
  }
  if (m.stars.length < 2) return null;
  // Planks in the way of other ideas, most of them around the bucket. They are never touched on this way.
  const [least, most] = { makkelijk: [0, 0], normaal: [1, 3], moeilijk: [3, 5], meester: [4, 7] }[level], block = [];
  for (let k = least + Math.floor(R() * (most - least + 1)), q = 0; k > 0 && q < 120; q++) {
    const by = R() < 0.6, x = by ? m.bucket.x + (R() - 0.5) * 6 : R() * W, y = by ? m.bucket.y - 0.8 - R() * 3.4 : 2 + R() * (H - 4);
    const p = { t: R() < 0.8 ? 'p' : 'b', x: half(x), y: half(y), a: Math.floor(R() * 8) };
    if (!fits(m, [...way, ...block], p)) continue;
    const s = outcome({ ...m, fixed: [...block, p] }, way);
    if (s.over !== 'in' || s.x !== f.s.x || s.t !== f.s.t) continue;
    block.push(p); k--;
  }
  if (block.length < least) return null;
  // Which pieces go into the tray: each of them has to matter.
  const order = way.map((p) => [R(), p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  m.key = order.slice(0, tray); m.fixed = [...order.slice(tray), ...block];
  const good = outcome(m, m.key);
  if (good.over !== 'in' || good.got.length !== 2) return null;
  if (outcome(m, []).over === 'in' || m.key.some((_, i) => tray > 1 && outcome(m, m.key.filter((__, j) => j !== i)).over === 'in')) return null;
  return m;
}
function bake([level, ms, seed]) {
  const R = rng(seed * 7919 + LEVELS.indexOf(level) * 101), t0 = Date.now(), out = [];
  while (Date.now() - t0 < ms) { const m = make(level, R); if (m && steady(m)) out.push({ level, luck: luck(m, R, 1500), tray: m.key.length, kinds: m.key.map((p) => p.t).sort().join(''), b: write(m) }); }
  return out;
}

const PLAN = {
  makkelijk: [[(m) => m.tray === 1 && m.kinds === 'p', 0.006, 0.2, 15], [(m) => m.tray === 1, 0.003, 0.1, 45], [(m) => m.tray === 2, 0.004, 0.1, 90]],
  normaal: [[() => true, 0.0013, 0.04, 150]],
  moeilijk: [[() => true, 0.0006, 0.02, 150]],
  meester: [[() => true, 0, 0.012, 150]],
};
function pick(files) {
  const all = files.flatMap((f) => JSON.parse(fs.readFileSync(f))).filter((m) => { const r = read(m.b); return steady(r) && steady(flipped(r)) && outcome(flipped(r), []).over !== 'in'; });
  let text = '// Written by tools/knikker-make.mjs: the runs of Knikkerbaan, see read() in puzzle-knikker-data.js.\nexport const RUNS = {\n';
  for (const [level, parts] of Object.entries(PLAN)) {
    const used = new Set(), list = [];
    for (const [is, lo, hi, want] of parts) {
      const fit = all.filter((m) => m.level === level && is(m) && m.luck >= lo && m.luck <= hi && !used.has(m.b)).sort((a, b) => b.luck - a.luck || a.b.localeCompare(b.b)), n = Math.min(want, fit.length);
      const some = Array.from({ length: n }, (_, i) => fit[Math.floor((i * fit.length) / n)]);
      some.forEach((m) => used.add(m.b)); list.push(...some);
      console.error(level, 'of', fit.length, 'took', n, 'luck', some[0]?.luck, some[n >> 1]?.luck, some.at(-1)?.luck);
    }
    text += `  ${level}: '${list.map((m) => m.b).join(' ')}'.split(' '),\n`;
  }
  return `${text}};\n`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [what, ...rest] = process.argv.slice(2);
  if (what === 'bake') console.log(JSON.stringify(bake([rest[0], +rest[1], +rest[2]])));
  if (what === 'pick') console.log(pick(rest).trimEnd());
}
