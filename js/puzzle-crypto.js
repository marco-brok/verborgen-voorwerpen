// "Cryptogram": a crossword in which every clue is a play on words. A numbered puzzle (see CONTRACT.md, round 5). The board is
// in puzzle-kruis-play.js, the words with clue and explanation in puzzle-crypto-words.js, the puzzles in puzzle-crypto-grids.js.

import { LEVELS, RULES, maxOf, puzzle, restore, gifts, whyOf } from './puzzle-crypto-data.js';
import { make } from './puzzle-kruis-play.js';

const THEMES = [
  { id: 'hersens', name: 'Hersenkrakers', mood: 'studeerkamer' },
  { id: 'thee', name: 'Bij een kop thee', mood: 'keuken' },
  { id: 'regen', name: 'Regenachtige middag', mood: 'zolder' },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M4 31h13.300v13H4z" fill="#fffaf0"/><path d="M17.300 31h13.400v13H17.300z" fill="#ffd23c"/><path d="M30.700 31H44v13H30.700z" fill="#fffaf0"/><path d="M24 4a10.500 10.500 0 0 0-6 19.100V26h12v-2.900A10.500 10.500 0 0 0 24 4z" fill="#ffe98a"/><path d="M21 11.500a3.200 3.200 0 1 1 4.600 2.900c-1.200.6-1.600 1.300-1.600 2.600" fill="none"/><path d="M24 20.700v.1" fill="none" stroke-width="3"/><path d="M8.500 37.500h4.300M35.200 37.500h4.300M24 35.300v4.400M21.800 37.500h4.400" fill="none"/></g></svg>`;

const NAMES = { normaal: 'Normaal', moeilijk: 'Moeilijk' };
const ABOUT = { normaal: '8 woorden, eerste letters cadeau', moeilijk: '11 woorden, zonder cadeautjes' };

export const info = {
  id: 'crypto',
  title: 'Cryptogram',
  tagline: 'Niets is wat het lijkt: elke vraag is een woordgrap.',
  icon: ICON,
};

export const medals = [
  { id: 'crypto', name: 'Doordenker', how: 'Los een Cryptogram op.', icon: 'check' },
  { id: 'cryptoster', name: 'Tussen de regels', how: 'Haal 3 sterren in 5 cryptogrammen bij Moeilijk.', icon: 'star' },
];

export const create = make({
  id: 'crypto', name: 'Cryptogram', sub: 'Elke vraag is een woordgrap. Denk dus een beetje scheef.', stay: 5,
  LEVELS, RULES, NAMES, ABOUT, THEMES, maxOf, puzzle, restore, gifts, whyOf,
  awards: (level, full) => ['crypto', full >= 5 && level === 'moeilijk' && 'cryptoster'].filter(Boolean),
});
