// Checks the words and the crosswords: node tools/kruis-check.mjs
import { EASY, PLAIN, HARD } from '../js/puzzle-kruis-words.js';
import { LEVELS, RULES, maxOf, puzzle, restore, tray } from '../js/puzzle-kruis-data.js';
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
const seen = {};
for (const list of [EASY, PLAIN, HARD]) for (const [w, c] of Object.entries(list)) {
  if (!/^[a-z]{3,12}$/.test(w) || w.includes('ij')) fail('word', w);
  if (!c || c.length > 70 || c === 'x') fail('clue', w, c);
  if (seen[w]) fail('twice', w);
  if (seen[c]) fail('same clue', w);
  if (new RegExp(`\\b${w}\\b`, 'i').test(c)) fail('gives itself away', w, c);
  seen[w] = seen[c] = true;
}
for (const level of LEVELS) {
  const L = RULES[level], use = {}; let cross = 0, cells = 0, area = 0;
  for (let n = 1; n <= maxOf(level); n++) {
    const p = puzzle(level, n), at = (r, c) => (r >= 0 && c >= 0 && r < p.h && c < p.w ? p.sol[r * p.w + c] : '');
    if (p.words.length !== L.words) fail(level, n, 'words', p.words.length);
    if (p.w > L.size[0] || p.h > L.size[1]) fail(level, n, 'too big');
    if (new Set(p.words.map((q) => q.word)).size !== p.words.length) fail(level, n, 'a word twice');
    for (const q of p.words) { use[q.word] = (use[q.word] || 0) + 1; if (!q.clue) fail(level, n, 'no clue', q.word); if (q.cells.map((i) => p.sol[i]).join('') !== q.word) fail(level, n, 'does not cross well', q.word); if (L.tray && [...q.word].some((l) => !tray(q.word).includes(l))) fail('tray', q.word); }
    // Every two letters that touch belong to a word.
    const runs = [];
    for (const d of [0, 1]) for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) { if (!at(r, c) || at(r - d, c - 1 + d)) continue; let s = ''; for (let k = 0; at(r + d * k, c + (1 - d) * k); k++) s += at(r + d * k, c + (1 - d) * k); if (s.length > 1) runs.push(s + d); }
    if (runs.sort().join() !== p.words.map((q) => q.word + q.dir).sort().join()) fail(level, n, 'letters that make no word', runs.join());
    // All in one piece.
    const from = [p.words[0]], got = new Set(from); for (const q of from) for (const x of p.words) if (!got.has(x) && x.cells.some((i) => q.cells.includes(i))) { got.add(x); from.push(x); }
    if (got.size !== p.words.length) fail(level, n, 'in pieces');
    const half = p.sol.map((l, i) => (l && i % 2 ? l : '.')).join(''); if (!restore(p, half)) fail(level, n, 'cannot be kept');
    cross += p.words.reduce((a, q) => a + q.cells.length, 0) - p.sol.filter(Boolean).length; cells += p.sol.filter(Boolean).length; area += p.w * p.h;
  }
  const v = Object.values(use); console.log(level, maxOf(level), 'puzzles, different words', v.length, 'used at most', Math.max(...v), 'crossings each', (cross / maxOf(level)).toFixed(1), 'filled', Math.round(cells / area * 100) + '%');
}
console.log('words', Object.keys(EASY).length, Object.keys(PLAIN).length, Object.keys(HARD).length, 'bad', bad);
process.exit(bad ? 1 : 0);
