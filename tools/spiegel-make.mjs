// Makes the rooms of Spiegelstralen (js/puzzle-spiegel-rooms.js).
//   node tools/spiegel-make.mjs bake <level> <ms> <seed> > part.json
//   node tools/spiegel-make.mjs pick part*.json > js/puzzle-spiegel-rooms.js
import { readFileSync } from 'node:fs';
import { read, trace, ways, solved, wrong } from '../js/puzzle-spiegel-data.js';

const WANT = 150;
// w, h; mirrors in the room; how many the light needs; lamps; blocks; half mirrors; torches; ways to do it at most; turns at least
const L = {
  makkelijk: { size: [[4, 5], [5, 5]], mirrors: [3, 6], used: [2, 4], lamps: [1, 2], blocks: [1, 3], half: [0, 0], torches: 1, ways: 2, flips: [1, 3] },
  normaal: { size: [[6, 6], [6, 7]], mirrors: [8, 11], used: [5, 8], lamps: [2, 3], blocks: [2, 5], half: [0, 0], torches: 1, ways: 1, flips: [3, 6] },
  moeilijk: { size: [[7, 7], [7, 8]], mirrors: [11, 15], used: [8, 12], lamps: [3, 5], blocks: [2, 5], half: [0, 1], torches: 2, ways: 1, flips: [4, 9] },
  meester: { size: [[8, 8], [8, 9]], mirrors: [15, 20], used: [11, 18], lamps: [4, 7], blocks: [2, 6], half: [1, 2], torches: 2, ways: 1, flips: [6, 14] },
};
function bake(level, ms, seed) {
  let a = seed * 7919;
  const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (n) => Math.floor(R() * n), from = ([p, q]) => p + int(q - p + 1), P = L[level], out = [], t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const [w, h] = P.size[int(P.size.length)], g = Array(w * h).fill('.');
    const free = () => { for (;;) { const i = int(w * h); if (g[i] === '.') return i; } };
    for (let t = 0; t < P.torches; t++) {                                       // at the edge, shining inwards
      const side = int(4), at = side === 0 ? (h - 1) * w + int(w) : side === 1 ? int(h) * w : side === 2 ? int(w) : int(h) * w + w - 1;
      g[at] = String(side + t * 4);
    }
    for (let k = from(P.mirrors); k > 0; k--) g[free()] = R() < 0.5 ? 'a' : 'b';
    for (let k = from(P.half); k > 0; k--) g[free()] = R() < 0.5 ? 'c' : 'd';
    for (let k = from(P.blocks); k > 0; k--) g[free()] = '#';
    let room = read(g.join(''), w);
    if (room.torches.length !== P.torches) continue;
    const { segs } = trace(room, room.turns);
    // Lamps where the light goes, rather late than early.
    const spots = [new Map(), new Map()];
    for (const [at, dir, colour, far] of segs) if (g[at] === '.') spots[colour].set(at, Math.max(far, spots[colour].get(at) || 0));
    const want = from(P.lamps); let put = 0;
    for (let t = 0; t < want * 3 && put < want; t++) {
      const c = t % P.torches, list = [...spots[c]].filter(([i]) => g[i] === '.' && !spots[1 - c].has(i)).sort((p, q) => q[1] - p[1]);
      if (!list.length) continue;
      const i = list[put < P.torches ? int(Math.min(2, list.length)) : int(list.length)][0];
      const near = [i - 1, i + 1, i - w, i + w].some((j) => 'xy'.includes(g[j] || '.'));
      if (near) continue;
      g[i] = 'xy'[c]; put++;
    }
    if (put < P.lamps[0] || (P.torches === 2 && !(g.includes('x') && g.includes('y')))) continue;
    room = read(g.join(''), w);
    const all = ways(room, 5000);
    if (!all || all.list.length > P.ways) continue;
    const used = Math.min(...all.list.map((q) => q.filter((t) => t >= 0).length));
    if (used < P.used[0] || used > P.used[1]) continue;
    for (let tries = 0; tries < 20; tries++) {
      for (const m of room.mirrors) { const s = R() < 0.5; g[m] = 'ab'.includes(g[m]) ? (s ? 'a' : 'b') : (s ? 'c' : 'd'); }
      const text = g.join(''), r = read(text, w), q = wrong(r, r.turns);
      // Something must be seen to be dark still, and enough to turn.
      if (solved(r, r.turns) || q.length < P.flips[0] || q.length > P.flips[1]) continue;
      out.push([text, w, q.length, used, all.nodes]);
      break;
    }
  }
  return { [level]: out };
}
function pick(files) {
  const parts = files.map((f) => JSON.parse(readFileSync(f, 'utf8'))), lines = [];
  for (const level of Object.keys(L)) {
    const list = parts.flatMap((p) => p[level] || []).map((r) => ({ r, hard: Math.log2(r[4]) * 2 + r[3] }));
    // An even spread from the easiest to the hardest that were found, without the very ends.
    list.sort((p, q) => p.hard - q.hard);
    const cut = list.slice(Math.floor(list.length * 0.02)), take = Array.from({ length: Math.min(WANT, cut.length) }, (_, i) => cut[Math.floor(i * cut.length / Math.min(WANT, cut.length))]);
    const wave = take.map((t, i) => [i + ((i * 7) % 11) * (i < 8 ? 0 : 2.5), t.r]).sort((p, q) => p[0] - q[0]).map((e) => e[1]);
    console.error(level, 'of', list.length, 'took', wave.length, 'needs', wave[0]?.[3], 'to', Math.max(...wave.map((t) => t[3])), 'nodes', wave[0]?.[4], 'to', Math.max(...wave.map((t) => t[4])));
    lines.push(`  ${level}: [\n${wave.map(([t, w, b]) => `    ['${t}', ${w}, ${b}],`).join('\n')}\n  ],`);
  }
  return `// The rooms of Spiegelstralen, made by tools/spiegel-make.mjs: [the room, its width, the fewest turns]. Never change or\n// reorder them once they are out: number 12 is the same one for everybody.\nexport const ROOMS = {\n${lines.join('\n')}\n};\n`;
}
const [, , cmd, ...rest] = process.argv;
if (cmd === 'bake') console.log(JSON.stringify(bake(rest[0], +rest[1], +rest[2])));
if (cmd === 'pick') process.stdout.write(pick(rest));
