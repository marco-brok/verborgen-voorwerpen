// Makes the car parks of Parkeerplaats (js/puzzle-parkeer-parks.js).
//   node tools/parkeer-make.mjs bake <ms> <seed> > part.json     (run several side by side, with different seeds)
//   node tools/parkeer-make.mjs climb <ms> <seed> > part.json    (the same, for Meester)
//   node tools/parkeer-make.mjs pick part*.json > js/puzzle-parkeer-parks.js
import { readFileSync } from 'node:fs';
import { read, write, start, search, solved, solve, SIZE } from '../js/puzzle-parkeer-data.js';

const WANT = 100;
// moves needed, and how many cars there are
const LEVEL = { makkelijk: { moves: [2, 5], cars: [4, 8] }, normaal: { moves: [6, 10], cars: [6, 11] }, moeilijk: { moves: [11, 15], cars: [8, 13] }, meester: { moves: [16, 50], cars: [9, 14] } };

function bake(ms, seed) {
  let a = seed * 7919;
  const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (n) => Math.floor(R() * n), out = { makkelijk: [], normaal: [], moeilijk: [], meester: [] }, t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const g = Array(36).fill(0), cars = [], put = (c) => {
      const cells = Array.from({ length: c.len }, (_, j) => (c.h ? c.line * SIZE + c.at + j : (c.at + j) * SIZE + c.line));
      if (cells.some((i) => g[i])) return;
      cells.forEach((i) => { g[i] = 1; }); cars.push(c);
    };
    put({ h: true, line: 2, len: 2, at: int(3) });
    const want = 4 + int(10);
    for (let t = 0; t < 60 && cars.length < want; t++) {
      const len = R() < 0.3 ? 3 : 2, h = R() < 0.45, line = int(SIZE);
      if (h && line === 2) continue;                                           // it could never get past the red one
      put({ h, line, len, at: int(SIZE - len + 1) });
    }
    const all = search(cars, start(cars), { all: true, limit: 12000 });
    if (!all || !all.outs.length) continue;
    // From every way out at once: how far is each state from it?
    const id = new Map(all.list.map((s, i) => [s.join(''), i])), far = new Int16Array(all.list.length).fill(-1), q = all.outs.slice();
    q.forEach((i) => { far[i] = 0; });
    for (let i = 0; i < q.length; i++) for (let k = 0, s = all.list[q[i]]; k < cars.length; k++) {
      for (const d of [-1, 1]) for (let r = s.slice(); ;) { r = r.slice(); r[k] += d; const j = id.get(r.join('')); if (j === undefined) break; if (far[j] < 0) { far[j] = far[q[i]] + 1; q.push(j); } }
    }
    const top = far[q.at(-1)];
    for (const [level, L] of Object.entries(LEVEL)) {
      if (cars.length < L.cars[0] || cars.length > L.cars[1] || top < L.moves[0]) continue;
      if (level !== 'meester' && out[level].length > 1500) continue;
      const aim = level === 'meester' ? top : L.moves[0] + int(Math.min(top, L.moves[1]) - L.moves[0] + 1);
      const fits = q.filter((i) => far[i] === aim && all.list[i][0] <= 2);
      if (!fits.length) continue;
      const s = all.list[fits[int(fits.length)]], lot = cars.map((c, k) => ({ ...c, at: s[k] }));
      out[level].push([write(lot), aim, all.list.length]);
    }
  }
  return out;
}

// Random parks are seldom hard, so for Meester: change one car at a time and keep what became harder, or as hard.
function climb(ms, seed) {
  let a = seed * 104729;
  const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (n) => Math.floor(R() * n), out = { makkelijk: [], normaal: [], moeilijk: [], meester: [] }, t0 = Date.now();
  const cells = (c) => Array.from({ length: c.len }, (_, j) => (c.h ? c.line * SIZE + c.at + j : (c.at + j) * SIZE + c.line));
  const free = (cars, c) => { const g = new Set(cars.flatMap(cells)); return cells(c).every((i) => !g.has(i)); };
  const some = () => { const len = R() < 0.3 ? 3 : 2, h = R() < 0.45; let line = int(SIZE); if (h && line === 2) line = 3; return { h, line, len, at: int(SIZE - len + 1) }; };
  // The hardest place to begin with these cars.
  const hardest = (cars) => {
    const all = search(cars, start(cars), { all: true, limit: 9000 });
    if (!all?.outs.length) return null;
    const id = new Map(all.list.map((s, i) => [s.join(''), i])), far = new Int16Array(all.list.length).fill(-1), q = all.outs.slice();
    q.forEach((i) => { far[i] = 0; });
    for (let i = 0; i < q.length; i++) for (let k = 0, s = all.list[q[i]]; k < cars.length; k++) for (const d of [-1, 1]) for (let r = s.slice(); ;) { r = r.slice(); r[k] += d; const j = id.get(r.join('')); if (j === undefined) break; if (far[j] < 0) { far[j] = far[q[i]] + 1; q.push(j); } }
    const last = q.at(-1);
    return { top: far[last], cars: cars.map((c, k) => ({ ...c, at: all.list[last][k] })), states: all.list.length };
  };
  while (Date.now() - t0 < ms) {
    let cars = [{ h: true, line: 2, len: 2, at: int(3) }];
    for (let t = 0; t < 40 && cars.length < 9 + int(3); t++) { const c = some(); if (free(cars, c)) cars.push(c); }
    let now = hardest(cars);
    if (!now) continue;
    const goal = 18 + int(12);
    for (let miss = 0; miss < 250 && now.top < goal && Date.now() - t0 < ms;) {
      let next = now.cars.slice();
      const what = R();
      if (what < 0.6 || next.length > 12) next.splice(1 + int(next.length - 1), 1);
      if (what > 0.15) { const c = some(); if (!free(next, c)) continue; next.push(c); }
      if (next.length < 8 || next.length > 13) continue;
      const h = hardest(next);
      if (h && h.top >= now.top) { miss = h.top > now.top ? 0 : miss + 1; now = h; } else miss++;
    }
    if (now.top >= LEVEL.meester.moves[0] && now.cars[0].at <= 3) out.meester.push([write(now.cars), now.top, now.states]);
  }
  return out;
}

function pick(files) {
  const parts = files.map((f) => JSON.parse(readFileSync(f, 'utf8'))), lines = [];
  for (const [level, L] of Object.entries(LEVEL)) {
    const seen = new Set(), by = new Map();
    for (const [text, best, states] of parts.flatMap((p) => Object.values(p).flat())) {
      if (best < L.moves[0] || best > L.moves[1]) continue;
      // The same cars in the same lines are the same puzzle in disguise.
      const like = read(text).map((c) => `${+c.h}${c.line}${c.len}`).sort().join(' ');
      if (seen.has(like)) continue;
      seen.add(like);
      if (!by.has(best)) by.set(best, []);
      by.get(best).push([text, best, states]);
    }
    // As many of each number of moves as there are, taken in turns; then from few moves to many, but not a straight line up.
    const queues = [...by].sort((a, b) => b[0] - a[0]).map((e) => e[1]), take = [];
    while (take.length < WANT && queues.some((x) => x.length)) for (const x of queues) if (x.length && take.length < WANT) take.push(x.shift());
    take.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    const wave = take.map((t, i) => [i + ((i * 7) % 11) * (i < 8 ? 0 : 2.5), t]).sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    console.error(level, 'of', seen.size, 'took', wave.length, 'moves', wave[0]?.[1], 'to', Math.max(...wave.map((t) => t[1])), 'cars', Math.min(...wave.map((t) => read(t[0]).length)), Math.max(...wave.map((t) => read(t[0]).length)));
    lines.push(`  ${level}: [\n${wave.map(([t, b]) => `    ['${t}', ${b}],`).join('\n')}\n  ],`);
  }
  return `// The car parks of Parkeerplaats, made by tools/parkeer-make.mjs: [the park, the fewest moves]. Never change or reorder\n// them once they are out: number 12 is the same one for everybody.\nexport const PARKS = {\n${lines.join('\n')}\n};\n`;
}
const [, , cmd, ...rest] = process.argv;
if (cmd === 'bake') console.log(JSON.stringify(bake(+rest[0], +rest[1])));
if (cmd === 'climb') console.log(JSON.stringify(climb(+rest[0], +rest[1])));
if (cmd === 'pick') process.stdout.write(pick(rest));
