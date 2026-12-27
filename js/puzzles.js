// The puzzles on the "Spelen" tab (CONTRACT.md, round 5). Each is a module of its own and is only
// fetched when its card is drawn. One LITERAL import() per puzzle: the service worker's crawler
// (sw.js) finds the files by reading them, so a name built from a variable would not work offline.
// `kids`: which of the two rows on the tab it stands in, the one for everybody or the one to think about.
// `mini`: not a puzzle but a quick game of skill; those have a part of the tab for themselves (Minigames).
export const PUZZLES = [
  { id: 'kleur', kids: true, load: () => import('./puzzle-kleur.js') },
  { id: 'weg', kids: true, load: () => import('./puzzle-weg.js') },
  { id: 'punten', kids: true, load: () => import('./puzzle-punten.js') },
  { id: 'doolhof', kids: true, load: () => import('./puzzle-doolhof.js') },
  { id: 'memory', kids: true, load: () => import('./puzzle-memory.js') },
  { id: 'opruim', kids: true, load: () => import('./puzzle-opruim.js') },
  { id: 'schaduw', kids: true, load: () => import('./puzzle-schaduw.js') },
  { id: 'samen', kids: true, load: () => import('./puzzle-samen.js') },
  { id: 'knikker', kids: true, load: () => import('./puzzle-knikker.js') },
  { id: 'parkeer', kids: true, load: () => import('./puzzle-parkeer.js') },
  { id: 'robot', kids: true, load: () => import('./puzzle-robot.js') },
  { id: 'spoor', load: () => import('./puzzle-spoor.js') },
  { id: 'water', load: () => import('./puzzle-water.js') },
  { id: 'spiegel', load: () => import('./puzzle-spiegel.js') },
  { id: 'pakhuis', load: () => import('./puzzle-pakhuis.js') },
  { id: 'rugzak', load: () => import('./puzzle-rugzak.js') },
  { id: 'leg', load: () => import('./puzzle-leg.js') },
  { id: 'kruis', load: () => import('./puzzle-kruis.js') },
  { id: 'crypto', load: () => import('./puzzle-crypto.js') },
  { id: 'sudoku', load: () => import('./puzzle-sudoku.js') },
  { id: 'bubbel', mini: true, load: () => import('./puzzle-bubbel.js') },
  { id: 'gieten', mini: true, load: () => import('./puzzle-gieten.js') },
  { id: 'pong', mini: true, load: () => import('./puzzle-pong.js') },
];
