// Lays the cryptograms: node tools/crypto-make.mjs > js/puzzle-crypto-grids.js. Puzzles that are out may not change.
import { WORDS } from '../js/puzzle-crypto-words.js';
import { LEVELS, RULES } from '../js/puzzle-crypto-data.js';
import { lay, random } from './kruis-lay.mjs';
const R = random(2026), MANY = { normaal: 16, moeilijk: 12 }, used = {}, all = Object.keys(WORDS);
let out = '// Laid by tools/crypto-make.mjs, checked by tools/crypto-check.mjs. Never change one that is out: somebody may be halfway.\nexport const GRIDS = {\n';
for (const level of LEVELS) {
  const L = RULES[level]; out += `  ${level}: [\n`;
  for (let n = 1; n <= MANY[level]; n++) {
    let best = null;
    for (let t = 0; t < 60 || (!best && t < 3000); t++) {
      const pool = all.filter((w) => w.length <= L.size[0]).map((w) => [(used[w] || 0) * 4 + R() * 3, w]).sort((x, y) => x[0] - y[0]).slice(0, 70).map((e) => e[1]), p = lay(L, pool, R);
      if (!p) continue;
      const score = p.cross * 3 - p.w * p.h * 0.2 - p.words.reduce((s, q) => s + (used[q[0]] || 0), 0) * 3; if (!best || score > best.score) best = { ...p, score };
    }
    if (!best) throw new Error(`${level} ${n}`);
    for (const q of best.words) used[q[0]] = (used[q[0]] || 0) + 1;
    out += `    '${best.w} ${best.h} ${best.words.map((q) => q.join()).join(' ')}',\n`;
  }
  out += '  ],\n';
}
process.stdout.write(out + '};\n');
