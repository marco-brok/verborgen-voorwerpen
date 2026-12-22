// Zaak 2, the pictures of the ending (400 by 400) and the loose piece. SVG strings only, no DOM, no ids.
//
// The pond is that of js/scenes/kermis.js, from nearby, in the snow and just before midnight. The loose piece is the
// sixth duck: GAP is where it belongs, and there END.whole has it, at the same size and to the unit. Behind the pond stand
// the six it is all about: five together and Milo apart, and after twelve he is in the middle.
import { P, L, R, E, G, COAT, SIGNS, duck, label } from './eendteveel-vormen.js';
import { C, GOLD, ROSE, MINT, art, faint, book, flower } from './eendteveel-menu.js';
import { GUESTS } from './eendteveel-faces.js';
import { TRACES } from './eendteveel-kamers.js';
import { PIP_SVG } from '../pip.js';

const n = (v) => +v.toFixed(1);
const NIGHT = '#262456', DARK = '#1b1942', SNOW = '#f3f7fd', SNOW_D = '#8c9cc6', FIELD = '#9fb0da', SHADE = '#6f7fb4';
const WATER = '#2f7391', WATER_D = '#17425a', LIGHT = '#8fd0e0', LAMP = '#ffe08a', RIM = '#ead9b0', RIM_D = '#8a6020';

// ---- the ducks -------------------------------------------------------------------------------------------------
// Large, the lines of a duck would be far thicker than everything round it.
const fine = (svg, s) => svg.replace(/stroke-width="2(\.4)?"/g, `stroke-width="${n((2.4 + 0.5 * s) / s)}"`);
const swim = (x, y, s, flip, o = {}) => `<g transform="translate(${x} ${y}) scale(${flip * s} ${s})">${fine(duck({ ripple: false, ...o }), s)}</g>`;
const wave = (x, y, s) => E(x, n(y + 5 * s), n(23 * s), n(7 * s), LIGHT, 'none', 0, faint(0.4));
const FIVE = [[200, 190, 2.05, 1], [107, 207, 2.2, -1], [293, 207, 2.2, 1], [91, 279, 2.45, -1], [309, 279, 2.45, 1]];
// The place of the sixth. The middle of a duck lies a little above its water line.
const SIX = [200, 336, 3.4, 1], MIDDLE = 26;
export const GAP = { x: SIX[0], y: SIX[1] - MIDDLE };

// ---- the night -------------------------------------------------------------------------------------------------
const SKY = [[44, 40, 34, ...GOLD], [356, 40, 34, ...ROSE], [293, 27, 22, ...MINT], [107, 27, 22, '#c7a2f2', '#f4eaff']];
// The same in the water, upside down and flat.
const MIRROR = [[162, 239, 26, ...GOLD], [240, 239, 26, ...ROSE], [201, 223, 17, ...MINT]];
const bulbs = (list) => list.map(([x, y]) => C(x, y, 5, LAMP, 'none', 0, faint(0.25)) + C(x, y, 2.4, LAMP)).join('');
const WHEEL = Array.from({ length: 11 }, (_, i) => [n(332 + Math.cos(Math.PI * (1 + i / 10)) * 46), n(124 - Math.sin(Math.PI * i / 10) * 46)]);

// The tower has a clock, because everything here waits for twelve.
const tower = (late) => P('M179 120V14L200 -7L221 14V120Z', DARK) + C(200, 24, 15, '#ffe9a8', RIM_D, 3) + L('M200 13v2.2M200 35v-2.2M189 24h2.2M211 24h-2.2', '#5a3a22', 2.4)
  + L('M200 24V16.2', '#5a3a22', 3.6) + L(late ? 'M200 24V13.4' : 'M200 24L194.7 14.8', '#5a3a22', 2.4);
const night = (late) => R(-5, -5, 410, 135, NIGHT) + (late ? SKY.map((f) => flower(...f)).join('') : L('M24 18h.01M120 24h.01M158 12h.01M246 18h.01M286 30h.01M376 14h.01M18 74h.01M66 58h.01M388 66h.01M96 44h.01M262 48h.01', '#cfd3f2', 3) + L('M62 34h.01M236 32h.01M330 20h.01M96 14h.01M300 52h.01', '#fff', 5.6))
  + L('M286 124A46 46 0 0 1 378 124M332 124L293 100M332 124L312 82M332 124L352 82M332 124L371 100', '#4a478c', 4) + bulbs(WHEEL)
  + P('M14 124V106L74 80L134 106V124Z', DARK) + bulbs([14, 34, 54, 74, 94, 114, 134].map((x) => [x, 106])) + tower(late);

// ---- who stands behind it ------------------------------------------------------------------------------------------
// Portraits, less than half as large: their lines a little thicker, only not the stripes of a scarf. y is where the snow begins.
const bold = (svg) => svg.replace(/stroke-width="([\d.]+)"/g, (all, w) => (w > 9 ? all : `stroke-width="${n(w * 1.45)}"`));
const guest = (mood) => ([who, x, y, s = 0.48]) => G(n(x - 100 * s), n(y - 160 * s), bold(GUESTS[mood][who]), s);
// An arm round somebody: the sleeve comes from behind, the hand lies on the shoulder.
const hand = (x, y, turn, flip, sleeve, skin) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${flip} 1)">${P('M4 -8H26V9H4Z', ...sleeve, 2) + P('M6 -7Q-8 -10 -12 -3Q-13 5 -4 8L6 7Z', ...skin, 2) + L('M-10.6 0.6L-4 0M-8.6 5L-3 3.6', skin[1], 1.4)}</g>`;
const WAITING = [['floor', 35, 181, 0.5], ['wil', 91, 140], ['oma', 147, 122, 0.47], ['bram', 205, 121], ['sjaak', 263, 127, 0.47]], ALONE = ['milo', 366, 184, 0.5];
// The suitcase of the fair, with a larger label over its own: here the name has to be read by itself.
const suitcase = G(315, 125, TRACES.koffer, 0.95) + G(320.6, 129.4, P('M-16.4 -8.6H16.4V-2.4A2.4 2.4 0 0 0 16.4 2.4V8.6H-16.4V2.4A2.4 2.4 0 0 0 -16.4 -2.4Z', '#fbf1d6', '#5a3a22', 2) + L('M-11.2 4V-4L-8 0.8L-4.8 -4V4M-1.4 -4V4M2 -4V4H5.4', '#2b3a66', 2) + E(9.4, 0, 2.4, 4, 'none', '#2b3a66', 2), 1, 5);
const MIDDLE_ONE = ['milo', 230, 118, 0.5], PARTY = [['floor', 36, 181, 0.5], ['wil', 97, 138], ['oma', 162, 119], ['bram', 300, 137, 0.5], ['sjaak', 363, 181, 0.5]];
const guests = (whole) => (whole
  ? guest('glad')(MIDDLE_ONE) + hand(257, 113.5, -9, 1, COAT, ['#f0bf9b', '#ad744e']) + hand(203, 113.5, 9, -1, ['#8c5a86', '#64395f'], ['#f7d3b4', '#c98f6c']) + PARTY.map(guest('glad')).join('')
  : WAITING.map(guest('still')).join('') + suitcase + guest('still')(ALONE));

// ---- the pond ---------------------------------------------------------------------------------------------------
const round = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
// Snow on something round: a ring of soft heaps, none of them the same.
function heaps(x, y, a, b, k, out) {
  const at = (t, r = 1) => `${n(x + Math.cos(t) * a * r)} ${n(y + Math.sin(t) * b * r)}`, turn = (i) => i * 2 * Math.PI / k;
  return `M${at(0)}${Array.from({ length: k }, (_, i) => `Q${at(turn(i + 0.5), 1 + out * (0.7 + (i * 7 % 5) * 0.16))} ${at(turn(i + 1))}`).join('')}Z`;
}
const open = (d) => P(d[0] + d[1], ...d.slice(2)).replace('<path', '<path fill-rule="evenodd"');
// Nowhere on a face.
const FLAKES = 'M388 262h.01M14 300h.01M376 330h.01M150 146h.01M272 160h.01M122 394h.01', SMALL = 'M150 268h.01M248 268h.01M130 378h.01M236 391h.01M14 212h.01M391 218h.01';

function pond(whole) {
  const [x, y, s] = SIX;
  return art(night(whole), P('M-5 118Q60 108 130 114T270 112T405 118V405H-5Z', FIELD, SHADE, 2.5), L('M0 376Q20 368 44 378', '#c4d0ee', 4),
    E(200, 270, 199, 143, '#6675ab'), guests(whole), E(200, 265, 166, 117, WATER), E(200, 214, 118, 44, '#3f86a2', 'none', 0, faint(0.7)),
    whole ? `<g opacity=".85">${MIRROR.map(([a, b, ...f]) => `<g transform="translate(${a} ${b}) scale(1 -.46)">${flower(0, 0, ...f)}</g>`).join('')}</g>` : L('M168 236q8 -4 16 0M226 226q8 -4 16 0M150 268q9 -4 18 0M236 272q9 -4 18 0M190 254q8 -4 16 0', LIGHT, 2.6),
    FIVE.map((d) => wave(...d)).join(''), whole ? wave(x, y, s) + L(`M${x - 88} ${y + 8}Q${x - 72} ${y + 30} ${x - 28} ${y + 34}M${x + 88} ${y + 8}Q${x + 72} ${y + 30} ${x + 28} ${y + 34}`, LIGHT, 3)
      : E(x, y + 6, 80, 28, 'none', LIGHT, 2.4, faint(0.6)) + E(x, y + 6, 61, 19, '#143c52', '#0d2c40', 3) + L(`M${x - 34} ${y + 4}q17 -7 34 0t34 0`, '#3f86a2', 2.6),
    open([heaps(200, 258, 188, 136, 22, 0.05), round(200, 262, 172, 122), SNOW, SNOW_D, 3]), open([round(200, 262, 171, 121), round(200, 265, 163, 114), RIM, RIM_D, 3]),
    FIVE.map((d) => swim(...d)).join(''), whole ? swim(...SIX, { ring: false, lock: true, grain: true }) + G(328, 364, book, 0.84, 5) : '', G(47, 338, PIP_SVG, 0.86), L(FLAKES, '#fff', 6.4), L(SMALL, '#fff', 4.4));
}

// ---- under the duck ------------------------------------------------------------------------------------------------
// The sixth duck held upside down: its head and its lock hang out under the flat wooden belly. The magnifier is round, so
// what matters stays within 190 of the middle. Cut with a knife: dark in the groove, light on the edge where the lamp falls.
const cut = (svg) => G(2.6, 3.2, svg.replace(/#5a3418/g, '#f6dfb4')) + svg;
const letter = (x, y, turn, d) => G(x, y, L(d, '#5a3418', 11), 1, turn);
const NAME = letter(127, 208, -8, 'M-20 26L-20 -25L0 5L20 -27L21 25') + letter(173, 210, 7, 'M0 -27V26') + letter(205, 206, -7, 'M-12 -26L-10 25L17 23') + letter(260, 210, 9, 'M-15 -13L-6 -25L9 -26L19 -9L17 12L6 25L-10 24L-19 7Z');
const wide = (y) => 146 * Math.sqrt(1 - ((y - 160) / 104) ** 2) - 10;
const GRAIN = [69, 246].map((y) => `M${n(203 - wide(y))} ${y}Q203 ${y - 8} ${n(203 + wide(y))} ${y}`).join('') + [90, 112, 134, 156, 180, 204, 228].map((y, i) => `M${n(203 - wide(y))} ${y}q${i > 3 ? '16 -5 24 -4' : '24 -6 44 -4'}M${n(203 + wide(y))} ${y}q${i > 3 ? '-18 -5 -34 -4' : '-24 -6 -46 -4'}`).join('');
const oval = (a, b, fill, stroke, w) => E(203, 160, a, b, fill, stroke, w);
const under = art(R(-5, -5, 410, 410, WATER_D), L('M20 250Q14 262 18 276M44 330Q56 346 74 356M370 244Q379 226 381 206M236 388Q262 386 284 376', '#2f7391', 4),
  `<g transform="translate(207 199) scale(7.2 -7.2)">${fine(duck({ ripple: false, ring: false, lock: true, grain: true }), 7.2)}</g>`,
  oval(168, 126, '#f2c53d', '#7a5208', 6), oval(146, 104, '#dcb380', '#b5863f', 4), L(GRAIN, '#c4945a', 3), E(318, 118, 10, 6.4, '#c4945a', '#a5763c', 3),
  G(203, 120, cut(SIGNS.kaartje), 1.6), cut(G(15.5, 13, NAME, 0.93)), G(320, 306, L('M-46 0Q-58 10 -52 24Q-46 40 -62 50', '#8a6a3c', 3.6) + label(), 0.78, -14),
  [[74, 218, 6], [92, 238, 4], [286, 78, 5], [272, 66, 3.6], [92, 330, 6], [110, 346, 4], [250, 366, 5]].map(([x, y, r]) => C(x, y, r, '#bfe7ef', '#5b98ab', 2) + C(x - r * 0.3, y - r * 0.3, r * 0.3, '#fff')).join(''));

export const END = {
  gap: pond(false),
  whole: pond(true),
  window: under,
  corner: art(G(0, MIDDLE, swim(0, 0, SIX[2], 1, { ring: false, lock: true, note: true, grain: true }))),
};
