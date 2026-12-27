// "Kruiswoordpuzzel": the rules, without a screen (tested with node: tools/kruis-check.mjs).
// A puzzle in puzzle-kruis-grids.js is 'width height word,row,column,direction ...'; direction 0 is across, 1 is down.
import { EASY, PLAIN, HARD } from './puzzle-kruis-words.js';
import { GRIDS } from './puzzle-kruis-grids.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
// tray: only some letters to choose from; bell: a word that is right says so at once
export const RULES = {
  makkelijk: { words: 6, size: [7, 7], lists: [EASY], tray: true, bell: true },
  normaal: { words: 10, size: [10, 10], lists: [PLAIN], bell: true },
  moeilijk: { words: 12, size: [11, 11], lists: [PLAIN, HARD] },
  meester: { words: 14, size: [12, 12], lists: [HARD] },
};
export const maxOf = (level) => GRIDS[level]?.length || 0;
export const clueOf = (word) => EASY[word] || PLAIN[word] || HARD[word];

export function read(text, clue = clueOf) {
  const [w, h, ...rest] = text.split(' '), W = +w, H = +h, sol = Array(W * H).fill('');
  const words = rest.map((q) => {
    const [word, r, c, d] = q.split(','), cells = [...word].map((_, k) => (+d ? (+r + k) * W + +c : +r * W + +c + k));
    [...word].forEach((l, k) => { sol[cells[k]] = l; });
    return { word, clue: clue(word), dir: +d, cells, num: 0 };
  });
  // Numbers as in the newspaper: row by row, a square where a word begins gets the next one.
  const num = {};
  let k = 0;
  sol.forEach((l, i) => { const at = words.filter((q) => q.cells[0] === i); if (at.length) { num[i] = ++k; for (const q of at) q.num = k; } });
  words.sort((a, b) => a.dir - b.dir || a.num - b.num);
  return { w: W, h: H, sol, words, num };
}
export const puzzle = (level, n) => read(GRIDS[level][n - 1]);

// Letters that were kept, as a list, or null when they do not belong to this puzzle.
export function restore(p, text) {
  if (typeof text !== 'string' || text.length !== p.sol.length || !/^[a-z.]*$/.test(text)) return null;
  const val = [...text].map((l) => (l === '.' ? '' : l));
  return val.some((l, i) => l && !p.sol[i]) || val.every((l, i) => l === p.sol[i]) ? null : val;
}
// The letters to choose from for a word: its own and a few others, always in the same order.
export function tray(word) {
  const out = [...new Set(word)];
  let a = 7; for (const l of word) a = (a * 31 + l.charCodeAt(0)) % 100003;
  while (out.length < Math.max(8, new Set(word).size + 2)) { a = (a * 171 + 11) % 100003; const l = 'aeiorstnlkmdbgpvhuwz'[a % 20]; if (!out.includes(l)) out.push(l); }
  return out.sort();
}
