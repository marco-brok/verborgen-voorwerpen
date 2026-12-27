// Lays the crosswords: node tools/kruis-make.mjs > js/puzzle-kruis-grids.js   (about half a minute)
// Puzzles that are out may not change: only add to the lists.
import { EASY, PLAIN, HARD } from '../js/puzzle-kruis-words.js';
import { LEVELS, RULES } from '../js/puzzle-kruis-data.js';
let a = 20261227; const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MANY = { makkelijk: 40, normaal: 40, moeilijk: 30, meester: 25 }, used = {}, N = 40;
// How well a word fits: -1 not, else the number of crossings.
function fits(g, word, r, c, d) {
  const at = (y, x) => g.get(y * N + x), dy = d ? 1 : 0, dx = d ? 0 : 1; let cross = 0, last = false;                // `last`: two in a row would be a piece of a word that lies the same way
  if (at(r - dy, c - dx) || at(r + dy * word.length, c + dx * word.length)) return -1;
  for (let k = 0; k < word.length; k++) {
    const y = r + dy * k, x = c + dx * k, l = at(y, x);
    if (l) { if (l !== word[k] || last) return -1; cross++; last = true; continue; }
    last = false;
    if (at(y + dx, x + dy) || at(y - dx, x - dy)) return -1;
  }
  return cross;
}
function lay(L, pool) {
  const g = new Map(), words = [], box = [99, 99, -1, -1], [mw, mh] = L.size; let cross = 0;
  const put = (word, r, c, d) => { [...word].forEach((l, k) => g.set((r + (d ? k : 0)) * N + c + (d ? 0 : k), l)); words.push([word, r, c, d]); Object.assign(box, grow(word, r, c, d)); };
  const grow = (word, r, c, d) => [Math.min(box[0], r), Math.min(box[1], c), Math.max(box[2], r + (d ? word.length - 1 : 0)), Math.max(box[3], c + (d ? 0 : word.length - 1))];
  const first = pool.slice(0, 12).sort((x, y) => y.length - x.length).find((w) => w.length <= mw); put(first, 20, 14, 0);
  while (words.length < L.words) {
    let best = null; const across = words.filter((q) => !q[3]).length;
    pool.forEach((word, rank) => {
      if (words.some((q) => q[0] === word)) return;
      for (const [cell, l] of g) for (let k = 0; k < word.length; k++) if (word[k] === l) for (const d of [0, 1]) {
        const r = Math.floor(cell / N) - (d ? k : 0), c = cell % N - (d ? 0 : k), n = fits(g, word, r, c, d);
        if (n < 1 || n === word.length) continue;
        const b = grow(word, r, c, d), h = b[2] - b[0] + 1, w = b[3] - b[1] + 1;
        if (h > mh || w > mw) continue;
        const score = n * 14 - w * h * 0.35 - rank * 0.2 - (d ? words.length - across : across) * 0.8 + word.length * 0.5 + R() * 4;
        if (!best || score > best.score) best = { score, word, r, c, d, n };
      }
    });
    if (!best) return null;
    cross += best.n; put(best.word, best.r, best.c, best.d);
  }
  return { w: box[3] - box[1] + 1, h: box[2] - box[0] + 1, cross, words: words.map(([q, r, c, d]) => [q, r - box[0], c - box[1], d]) };
}
let out = '// Laid by tools/kruis-make.mjs, checked by tools/kruis-check.mjs. Never change one that is out: somebody may be halfway.\nexport const GRIDS = {\n';
for (const level of LEVELS) {
  const L = RULES[level], recent = []; out += `  ${level}: [\n`;
  for (let n = 1; n <= MANY[level]; n++) {
    const long = level === 'makkelijk' ? Math.min(7, 4 + Math.floor(n / 8)) : 12, small = new Set(recent.slice(-3).flat());
    let best = null;
    for (let t = 0; t < 120 || (!best && t < 3000); t++) {
      const pool = L.lists.flatMap((list, k) => { const q = Object.keys(list).filter((w) => w.length <= Math.min(long, L.size[0]) && !small.has(w)); return q.map((w) => [(used[w] || 0) * 3 + R() * 5 + k * 0, w]).sort((x, y) => x[0] - y[0]).slice(0, Math.ceil(80 / L.lists.length)); }).sort((x, y) => x[0] - y[0]).map((e) => e[1]);
      const p = lay(L, pool); if (!p) continue;
      const score = p.cross * 3 - p.w * p.h * 0.25 - p.words.reduce((s, q) => s + (used[q[0]] || 0), 0) * 1.5; if (!best || score > best.score) best = { ...p, score };
    }
    if (!best) throw new Error(`${level} ${n}`);
    for (const q of best.words) used[q[0]] = (used[q[0]] || 0) + 1;
    recent.push(best.words.map((q) => q[0]));
    out += `    '${best.w} ${best.h} ${best.words.map((q) => q.join()).join(' ')}',\n`;
  }
  out += '  ],\n';
}
process.stdout.write(out + '};\n');
