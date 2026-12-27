// The warehouses of Pakhuis (js/puzzle-pakhuis-rooms.js), made beforehand: put the crates where they belong, then PULL
// them away as far as they go. So every one can be done, and the fewest pushes are known.
//   node tools/pakhuis-make.mjs bake <level> <milliseconds> <seed> > part.json
//   node tools/pakhuis-make.mjs pick part.json … > js/puzzle-pakhuis-rooms.js
import fs from 'node:fs';
import { exploreNow, LEVELS } from '../js/puzzle-pakhuis-data.js';

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// wide, high (with the walls), crates, blocks of wall inside
const SIZE = { makkelijk: [[6, 6, 1, 2], [6, 7, 2, 3], [7, 7, 2, 4]], normaal: [[7, 7, 2, 5], [7, 8, 3, 6]], moeilijk: [[8, 8, 3, 9], [7, 9, 3, 8], [8, 8, 4, 8]], meester: [[8, 9, 4, 12], [8, 8, 4, 10]] };

function make(level, R) {
  const list = SIZE[level], [w0, h0, crates, blocks] = list[Math.floor(R() * list.length)], w = w0, h = h0, N = w * h, wall = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (i < w || i >= N - w || i % w === 0 || i % w === w - 1) wall[i] = 1;
  for (let k = 0; k < blocks; k++) { const x = 1 + Math.floor(R() * (w - 2)), y = 1 + Math.floor(R() * (h - 2)); wall[y * w + x] = 1; if (R() < 0.35 && x < w - 2) { wall[y * w + x + 1] = 1; k++; } }
  const floor = []; for (let i = 0; i < N; i++) if (!wall[i]) floor.push(i);
  // One room, without dead ends of a single square.
  const seen = new Set([floor[0]]), q = [floor[0]]; for (const i of q) for (const d of [-w, 1, w, -1]) if (!wall[i + d] && !seen.has(i + d)) { seen.add(i + d); q.push(i + d); }
  if (seen.size !== floor.length || floor.some((i) => [-w, 1, w, -1].filter((d) => !wall[i + d]).length < 2)) return null;
  let big = 0; for (const i of floor) if (!wall[i + 1] && !wall[i + w] && !wall[i + w + 1]) big++;
  if (big > (level === 'makkelijk' ? 14 : 12)) return null;
  const goals = []; let at = floor[Math.floor(R() * floor.length)];
  while (goals.length < crates) { if (!goals.includes(at) && !wall[at]) goals.push(at); const near = [-w, 1, w, -1].map((d) => at + d).filter((i) => !wall[i] && !goals.includes(i)); at = near.length && R() < 0.75 ? near[Math.floor(R() * near.length)] : floor[Math.floor(R() * floor.length)]; }
  const b = exploreNow({ w, h, wall, goals }, 60000);
  if (!b || b.depth < 3) return null;
  const pickOne = b.last[Math.floor(R() * b.last.length)], [c, p, k] = pickOne;
  // Walk the way back: how often another crate, how often another direction. That is what makes it a puzzle.
  let turns = 0, changes = 0, lastCrate = -1, lastDir = 0, from = k; const path = [k]; while ((from = b.seen.get(from))) path.push(from);
  const read = (t) => [...t].map((x) => x.charCodeAt(0));
  for (let i = 1; i < path.length; i++) { const A = read(path[i - 1]).slice(0, -1), B = read(path[i]).slice(0, -1), a = A.find((v) => !B.includes(v)), z = B.find((v) => !A.includes(v)); if (a !== lastCrate && lastCrate !== -1) changes++; else if (z - a !== lastDir) turns++; lastCrate = z; lastDir = z - a; }
  if (c.every((i) => goals.includes(i)) || c.filter((i) => goals.includes(i)).length > crates / 2) return null;
  let text = ''; for (let i = 0; i < N; i++) { const g = goals.includes(i), box = c.includes(i); text += wall[i] ? '#' : box ? (g ? '*' : '$') : i === p ? (g ? '+' : '@') : g ? '.' : '-'; if (i % w === w - 1 && i < N - 1) text += '/'; }
  return { level, w, h, crates, pushes: b.depth, changes, turns, hard: +(b.depth + changes * 4 + turns * 1.5 + Math.log2(b.seen.size)).toFixed(1), b: text };
}
function bake([level, ms, seed]) { const R = rng(seed * 7919 + LEVELS.indexOf(level) * 101), t0 = Date.now(), out = []; while (Date.now() - t0 < ms) { const m = make(level, R); if (m && m.hard >= { makkelijk: 6, normaal: 34, moeilijk: 60, meester: 88 }[level]) out.push(m); } return out; }

// How hard (see `hard` above) and how many of each kind.
const PLAN = {
  makkelijk: [[(m) => m.crates === 1 && m.changes === 0, 6, 12, 15], [(m) => m.crates === 2, 11, 34, 135]],
  normaal: [[(m) => m.crates === 2, 34, 52, 60], [(m) => m.crates === 3, 38, 66, 90]],
  moeilijk: [[(m) => m.crates >= 3, 60, 100, 150]],
  meester: [[(m) => m.crates === 4, 88, 170, 150]],
};
// The same one mirrored or turned is the same one.
function same(plan) {
  let r = plan.split('/').map((x) => [...x]); const all = [];
  for (let k = 0; k < 8; k++) { all.push(r.map((x) => x.join('')).join('/')); r = r.map((x) => x.slice().reverse()); if (k % 2) r = r[0].map((_, x) => r.map((y) => y[x])); }
  return all.sort()[0];
}
function pick(files) {
  const all = files.flatMap((f) => JSON.parse(fs.readFileSync(f)));
  let text = '// Written by tools/pakhuis-make.mjs: the warehouses of Pakhuis, see read() in puzzle-pakhuis-data.js.\nexport const ROOMS = {\n';
  const used = new Set();
  for (const [level, parts] of Object.entries(PLAN)) {
    const list = [];
    for (const [is, lo, hi, want] of parts) {
      const fit = all.filter((m) => m.level === level && is(m) && m.hard >= lo && m.hard <= hi).sort((a, b) => a.hard - b.hard || a.b.localeCompare(b.b)).filter((m) => { const k = same(m.b); if (used.has(k)) return false; used.add(k); return true; }), n = Math.min(want, fit.length);
      // Even steps in how hard they are, not in how many there are of a kind: that would be mostly easy ones.
      const some = [], left = fit.slice();
      for (let i = 0; i < n; i++) { const aim = lo + ((fit[fit.length - 1].hard - lo) * i) / n; let q = 0; while (q < left.length - (n - i) && left[q].hard < aim) q++; some.push(left[q]); left.splice(0, q + 1); }
      list.push(...some);
      console.error(level, 'of', fit.length, 'took', n, 'hard', some[0]?.hard, some[n >> 1]?.hard, some[n - 1]?.hard, 'pushes', some[0]?.pushes, some[n >> 1]?.pushes, some[n - 1]?.pushes);
    }
    text += `  ${level}: '${list.map((m) => `${m.pushes}:${m.b}`).join(' ')}'.split(' '),\n`;
  }
  return `${text}};\n`;
}
const [what, ...rest] = process.argv.slice(2);
if (what === 'bake') console.log(JSON.stringify(bake([rest[0], +rest[1], +rest[2]])));
if (what === 'pick') console.log(pick(rest).trimEnd());
