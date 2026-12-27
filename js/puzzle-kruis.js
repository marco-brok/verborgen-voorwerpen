// "Kruiswoordpuzzel": a Dutch crossword. A numbered puzzle (see CONTRACT.md, round 5). The board is in puzzle-kruis-play.js,
// the words are in puzzle-kruis-words.js, the puzzles in puzzle-kruis-grids.js.

import { LEVELS, RULES, maxOf, puzzle, restore } from './puzzle-kruis-data.js';
import { make } from './puzzle-kruis-play.js';

const THEMES = [
  { id: 'ochtend', name: 'Bij het ontbijt', mood: 'keuken' },
  { id: 'trein', name: 'In de trein', mood: 'station' },
  { id: 'strand', name: 'Op het strand', mood: 'strand' },
  { id: 'avond', name: 'Bij de open haard', mood: 'studeerkamer' },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#fffaf0" stroke="#3b2a20" stroke-width="2.200"><path d="M4 18h40v12H4z"/><path d="M17.300 5h13.400v38H17.300z"/></g><path d="M17.300 18h13.400v12H17.300z" fill="#ffd23c" stroke="#3b2a20" stroke-width="2.200"/><g fill="none" stroke="#3b2a20" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M21 27.500l3-7.500 3 7.500M22 25.200h4"/><path d="M8.500 20.500v7h4"/><path d="M22 8.500v6M22 8.500h2.500a1.500 1.500 0 0 1 0 3H22M25 11.500a1.500 1.500 0 0 1 0 3h-3"/><path d="M36 20.500h4M38 20.500v7"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '6 korte woorden', normaal: '10 woorden', moeilijk: '12 woorden', meester: '14 lastige woorden' };

export const info = {
  id: 'kruis',
  title: 'Kruiswoord\u00ADpuzzel',                                             // may break there on a narrow tile
  tagline: 'Raad de woorden en vul ze in.',
  icon: ICON,
};

export const medals = [
  { id: 'kruis', name: 'Eerste woorden', how: 'Los een Kruiswoordpuzzel op.', icon: 'check' },
  { id: 'kruisster', name: 'Woordenkenner', how: 'Haal 3 sterren in 5 kruiswoordpuzzels bij Moeilijk.', icon: 'star' },
  { id: 'kruismeester', name: 'Wandelend woordenboek', how: 'Haal 3 sterren in 5 kruiswoordpuzzels bij Meester.', icon: 'star' },
];

export const create = make({
  id: 'kruis', name: 'Kruiswoordpuzzel', sub: 'Raad de woorden. Waar ze kruisen delen ze een letter.', stay: 10,
  LEVELS, RULES, NAMES, ABOUT, THEMES, maxOf, puzzle, restore,
  awards: (level, full) => ['kruis', full >= 5 && level === 'moeilijk' && 'kruisster', full >= 5 && level === 'meester' && 'kruismeester'].filter(Boolean),
});
