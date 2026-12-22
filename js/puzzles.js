// The puzzles on the "Spelen" tab (CONTRACT.md, round 5). Each is a module of its own and is only
// fetched when its card is drawn. One LITERAL import() per puzzle: the service worker's crawler
// (sw.js) finds the files by reading them, so a name built from a variable would not work offline.
export const PUZZLES = [
  { id: 'leg', load: () => import('./puzzle-leg.js') },
  { id: 'memory', load: () => import('./puzzle-memory.js') },
  { id: 'sudoku', load: () => import('./puzzle-sudoku.js') },
];
