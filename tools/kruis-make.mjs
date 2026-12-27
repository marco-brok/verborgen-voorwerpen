// Lays the crosswords: node tools/kruis-make.mjs > js/puzzle-kruis-grids.js   (about half a minute)
// Puzzles that are out may not change: only add to the lists.
import { EASY, PLAIN, HARD } from '../js/puzzle-kruis-words.js';
import { lay, random } from './kruis-lay.mjs';
import { LEVELS, RULES } from '../js/puzzle-kruis-data.js';
const R = random(20261227);
const MANY = { makkelijk: 40, normaal: 40, moeilijk: 30, meester: 25 }, used = {};
let out = '// Laid by tools/kruis-make.mjs, checked by tools/kruis-check.mjs. Never change one that is out: somebody may be halfway.\nexport const GRIDS = {\n';
for (const level of LEVELS) {
  const L = RULES[level], recent = []; out += `  ${level}: [\n`;
  for (let n = 1; n <= MANY[level]; n++) {
    const long = level === 'makkelijk' ? Math.min(7, 4 + Math.floor(n / 8)) : 12, small = new Set(recent.slice(-3).flat());
    let best = null;
    for (let t = 0; t < 120 || (!best && t < 3000); t++) {
      const pool = L.lists.flatMap((list, k) => { const q = Object.keys(list).filter((w) => w.length <= Math.min(long, L.size[0]) && !small.has(w)); return q.map((w) => [(used[w] || 0) * 3 + R() * 5 + k * 0, w]).sort((x, y) => x[0] - y[0]).slice(0, Math.ceil(80 / L.lists.length)); }).sort((x, y) => x[0] - y[0]).map((e) => e[1]);
      const p = lay(L, pool, R); if (!p) continue;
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
