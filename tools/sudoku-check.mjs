// Checks the levels of Plaatjessudoku: node tools/sudoku-check.mjs
import { LEVELS, PICKS, geometry, countSolutions, solvable, makePuzzle, remix } from '../js/puzzle-sudoku.js';
import { HARD } from '../js/puzzle-sudoku-hard.js';
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const [id, L] of Object.entries(LEVELS)) {
  const g = geometry(L), list = HARD[id]; let slow = 0;
  if (list && new Set(list).size !== list.length) fail(id, 'one is there twice');
  for (let k = 0; k < (list ? list.length * 3 : 300); k++) {
    const a = performance.now(), { solution, puzzle } = list ? remix(list[k % list.length], L) : makePuzzle(id); slow = Math.max(slow, performance.now() - a);
    if (solution.some((v) => v < 0) || solution.some((v, i) => g.peers[i].some((j) => solution[j] === v))) fail(id, k, 'wrong solution');
    if (puzzle.some((v, i) => v >= 0 && v !== solution[i])) fail(id, k, 'given is not in the solution');
    if (countSolutions(puzzle, g) !== 1) fail(id, k, 'not one solution');
    if (!solvable(puzzle, g, L.depth)) fail(id, k, 'needs guessing');
    if (list && solvable(puzzle, g, 1)) fail(id, k, 'too easy');
  }
  const rooms = Object.values(PICKS).filter((p) => p.split(' ').length >= L.n).length;
  if (rooms < 5) fail(id, 'too few rooms');
  console.log(id, list ? `${list.length} puzzles, times ${rooms} rooms and shuffled` : 'made on the spot', 'ms at most', Math.round(slow));
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
