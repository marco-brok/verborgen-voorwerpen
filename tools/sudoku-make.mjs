// Looks for Plaatjessudoku's that cannot be done with singles alone: node tools/sudoku-make.mjs <level> <seconds> <seed> <at least>
// Prints one puzzle per line: how many steps need more, how many givens, the puzzle. js/puzzle-sudoku-hard.js was made of these.
import { LEVELS, geometry, nextStep, solvable, makePuzzle } from '../js/puzzle-sudoku.js';
const [, , level, secs = 40, seed = 1, least = 2] = process.argv, L = LEVELS[level], g = geometry(L);
let a = seed * 7919; const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export function steps(p) { const w = p.slice(); let k = 0; for (let l = w.filter((v) => v < 0).length; l; l--) { const s = nextStep(w, g, 2); if (s.strikes.length) k++; w[s.cell] = s.value; } return k; }
const end = Date.now() + secs * 1000, all = [...Array(g.size).keys()];
LEVELS.start = { ...L, givens: L.n === 6 ? 9 : 19, depth: 2 };
while (Date.now() < end) {
  const { solution, puzzle } = makePuzzle('start', R);
  let best = puzzle, k = steps(best);
  for (let t = 0; t < (L.n === 6 ? 140 : 110) && Date.now() < end; t++) {
    const p = best.slice();
    for (const i of mix(all.filter((i) => p[i] < 0)).slice(0, 2 + Math.floor(R() * 3))) p[i] = solution[i];
    for (const i of mix(all.filter((i) => p[i] >= 0))) { const v = p[i]; p[i] = -1; if (!solvable(p, g, 2)) p[i] = v; }
    const q = steps(p); if (q >= k) { best = p; k = q; }
  }
  if (k >= least) console.log(k, best.filter((v) => v >= 0).length, best.map((v) => (v < 0 ? '.' : v)).join(''));
}
