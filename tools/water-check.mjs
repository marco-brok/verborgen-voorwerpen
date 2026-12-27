// node tools/water-check.mjs [level] [from] [to]: every garden is whole, has exactly one solution, and can be found by thinking.
import * as D from '../js/puzzle-water-data.js';
import { BOARDS } from '../js/puzzle-water-boards.js';
import { count, think } from './water-make.mjs';

const only = process.argv[2]; let bad = 0; const seen = new Set();
const fail = (...m) => { bad++; if (bad < 12) console.log('FAIL', ...m); };
for (const level of D.LEVELS) {
  if (only && only !== 'all' && level !== only) continue;
  const own = BOARDS[level].length, a = +(process.argv[3] || 1), b = +(process.argv[4] || own), hard = [];
  for (let n = a; n <= b; n++) {
    const g = D.makeGarden(level, n), cells = g.paths.flat(), ends = new Map();
    if (JSON.stringify(g) !== JSON.stringify(D.makeGarden(level, n))) fail(level, n, 'not the same twice');
    if (new Set(cells).size !== cells.length || cells.length + g.stones.size !== g.n ** 2 || cells.some((i) => !(i >= 0 && i < g.n ** 2))) fail(level, n, 'squares');
    if (new Set(g.kinds).size !== g.paths.length) fail(level, n, 'kinds');
    g.paths.forEach((p, k) => { ends.set(p[0], k + 1); ends.set(p.at(-1), k + 1); if (p.length < 3 || p.some((c, s) => s && !D.near(g.n, p[s - 1], c))) fail(level, n, 'pipe', k); });
    if (!D.valid(g, g.paths) || !D.state(g, g.paths).won) fail(level, n, 'solution does not win');
    if (count(g.n, ends, g.stones) !== 1) fail(level, n, 'not one solution');       // a sweep over all fillings
    const t = think(g.n, ends, g.stones);                                              // and a second way: by deduction only
    if (t < 0 || t >= 1000) fail(level, n, 'needs guessing');
    hard.push(t);
    // hints alone, over a mess
    let laid = g.paths.map(() => []), h = 0;
    for (let k = 0; k < g.paths.length; k++) laid = D.lay(laid, k, g.paths[(k + 1) % g.paths.length].slice(1, 3).length ? [g.paths[k][0]] : []);
    while (!D.state(g, laid).won && h++ < 20) { const k = D.hintFor(g, laid); laid = D.lay(laid, k, g.paths[k]); if (!D.valid(g, laid)) fail(level, n, 'hint state'); }
    if (h > g.paths.length) fail(level, n, 'hints', h);
    const id = level + JSON.stringify(g.paths); if (seen.has(id)) fail(level, n, 'twice'); seen.add(id);
  }
  const mean = (l) => (l.reduce((x, y) => x + y, 0) / l.length).toFixed(1);
  console.log(level, `${a}-${b}`, 'thinking per fifth:', [0, 1, 2, 3, 4].map((q) => mean(hard.slice((q * hard.length) / 5, ((q + 1) * hard.length) / 5))).join(' '), 'bad', bad);
}
process.exitCode = bad ? 1 : 0;
