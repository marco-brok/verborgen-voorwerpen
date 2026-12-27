// "Cryptogram": a crossword (js/puzzle-kruis-data.js) whose clues are plays on words. Tested with tools/crypto-check.mjs.
import { WORDS } from './puzzle-crypto-words.js';
import { GRIDS } from './puzzle-crypto-grids.js';
import { read } from './puzzle-kruis-data.js';
export { restore } from './puzzle-kruis-data.js';

export const LEVELS = ['normaal', 'moeilijk'];
// first: the first letter of every word is there; bell: a word that is right says so at once
export const RULES = {
  normaal: { words: 8, size: [11, 11], first: true, bell: true },
  moeilijk: { words: 11, size: [12, 12] },
};
export const maxOf = (level) => GRIDS[level]?.length || 0;
export const whyOf = (word) => WORDS[word].why;
export const puzzle = (level, n) => read(GRIDS[level][n - 1], (word) => WORDS[word].clue);
// The letters that are there from the beginning.
export const gifts = (level, p) => (RULES[level].first ? [...new Set(p.words.map((q) => q.cells[0]))] : []);
