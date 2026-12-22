// Zaak 2: the picture on the menu card, and what it shares with the ending in eendteveel-slot.js.
// This file comes in with the menu, so it is small. SVG strings only, no DOM, no ids. The pond is that of js/scenes/kermis.js.
import { P, L, R, E, G, duck, label, mane, oliebol } from './eendteveel-vormen.js';

const n = (v) => +v.toFixed(1);
export const C = (x, y, r, fill, stroke, w, more) => E(x, y, r, r, fill, stroke, w, more);
export const art = (...s) => `<g stroke-linejoin="round" stroke-linecap="round">${s.join('')}</g>`;
export const faint = (o) => `opacity="${o}"`;

// The baking book, open at its last page: 168 wide and 80 high.
export const book = P('M-76 -26L-5 -33H5L76 -26L83 33L6 41H-6L-83 33Z', '#8a4a2a', '#46210f', 3.4)
  + P('M0 -28Q-34 -42 -71 -31L-77 28Q-36 20 0 35Z', '#fbf0d2', '#7a5a32', 2.6) + P('M0 -28Q34 -42 71 -31L77 28Q36 20 0 35Z', '#fbf0d2', '#7a5a32', 2.6)
  + L('M0 -28V35', '#b99a66', 3) + G(-40, -16, oliebol(10)) + L('M-62 2Q-38 -3 -12 4M-63 11Q-38 6 -12 13M-64 20Q-42 15 -26 19', '#a48a62', 2.2)
  + [[15, -18], [36, -22], [57, -20], [16, 9], [37, 5], [59, 7]].map(([x, y], i) => G(x, y, duck({ ripple: false, ring: i < 5, lock: i > 4 }), 0.54)).join('');

// Fireworks: a round flower of light. A line of no length with a round end is a dot.
export function flower(x, y, r, c, light) {
  const at = (t, a) => `${n(Math.cos(t) * a)} ${n(Math.sin(t) * a)}`, all = (f, off) => Array.from({ length: 12 }, (_, i) => f((i + off) * Math.PI / 6)).join('');
  const rays = (a, b, off) => all((t) => `M${at(t, a)}L${at(t, b)}`, off), dots = (a, off) => all((t) => `M${at(t, a)}h.01`, off);
  return G(x, y, L(rays(r * 0.42, r * 0.8, 0), c, 3.4) + L(dots(r, 0), c, 7) + L(rays(r * 0.2, r * 0.5, 0.5), light, 2.6) + L(dots(r * 0.7, 0.5), light, 4.6) + C(0, 0, 4, light));
}
export const GOLD = ['#ffc94a', '#fff3c4'], ROSE = ['#ff7d7d', '#ffe0d6'], MINT = ['#7fdcb6', '#effff6'];

// A duck of the pond that looks at you, startled or glad. The sixth has no ring, but a lock of hair.
const YELLOW = '#f2c53d', YELLOW_D = '#9a6c10', BEAK = '#e8762a', BEAK_D = '#8a3a0a';
const looks = (x, y, s, turn, { glad, lock, to = 0 }) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">`
  + P('M-19 -9Q-22 9 0 9Q22 9 19 -9Q12 -3 9 -8H-9Q-12 -3 -19 -9Z', YELLOW, YELLOW_D, 2.4) + C(0, -18, 13.5, YELLOW, YELLOW_D, 2.4)
  + (glad ? L('M-9 -20q3.4 -5 6.8 0M2.2 -20q3.4 -5 6.8 0', '#2a1a10', 2.4) + P('M-7.5 -15Q0 -19.5 7.5 -15Q4 -7 0 -7Q-4 -7 -7.5 -15Z', BEAK, BEAK_D, 1.8) + L('M-6.4 -14.4Q0 -11 6.4 -14.4', BEAK_D, 1.6)
    : [-6, 6].map((e) => C(e, -21, 5, '#fff', '#6b4a10', 1.4) + C(e + to, -20.6, 2.5, '#2a1a10')).join('')
      + E(0, -9.6, 4.6, 5.2, BEAK_D) + P('M-7.6 -11Q-5 -16.6 0 -16.6Q5 -16.6 7.6 -11Q0 -14.4 -7.6 -11Z', BEAK, BEAK_D, 1.6) + P('M-4.6 -7Q0 -9.4 4.6 -7Q3 -3.4 0 -3.4Q-3 -3.4 -4.6 -7Z', BEAK, BEAK_D, 1.6))
  + (lock ? G(17, 2, mane('#f4e6c6', 3), 0.52) : C(0, -34, 3.4, 'none', '#dfe2ea', 2.2)) + '</g>';

// ---- before: the merry-go-round hangs over the pond -----------------------------------------------------------------
const CREAM = '#f4e6c6', CREAM_D = '#8a6020';
const valance = Array.from({ length: 9 }, (_, i) => P(`M${i * 50 - 25} 14h50q-4 32 -25 32t-25 -32Z`, i % 2 ? CREAM : '#c4473c', i % 2 ? '#b99f6c' : '#7a241f', 3) + C(i * 50, 46, 5, '#e2b04a', CREAM_D, 2)).join('')
  + R(-6, -6, 412, 22, '#8fc9ae', '#3f7c66', 3) + Array.from({ length: 17 }, (_, i) => C(i * 25, 5, 4.4, '#ffe79a', '#a8761f', 1.4)).join('');
const open = art(R(0, 0, 400, 300, '#4b4a88'), P('M0 74Q120 60 230 72T400 66V130H0Z', '#7b639c'), valance,
  E(200, 172, 236, 78, CREAM, CREAM_D, 4), E(200, 176, 218, 68, '#5fa9b8', '#2f6a7a', 4), L('M36 168q9 -5 18 0M346 170q9 -5 18 0M112 192q9 -5 18 0M300 200q9 -5 18 0M58 200q9 -5 18 0M166 178q9 -5 18 0', '#bfe7ef', 3),
  [[92, 140, -4], [146, 133, 3], [200, 138, 0], [254, 132, -3], [308, 140, 4]].map(([x, y, turn], i) => E(x, y + 6, 32, 8, '#bfe7ef', 'none', 0, faint(0.5)) + looks(x, y, 1.32, turn, { to: [0.8, 0.5, 0.3, 0, -0.6][i] })).join(''),
  G(226, 214, duck({ ring: false, note: true, ripple: false }), 2.5),
  P('M-40 196Q200 250 440 196V310H-40Z', CREAM, CREAM_D, 4), P('M-40 223Q200 277 440 223V310H-40Z', '#9a653c', '#55331e', 4), L('M40 236V300M96 246V300M152 252V300M208 254V300M264 251V300M320 244V300M372 233V300', '#55331e', 3));

// ---- after: past twelve ------------------------------------------------------------------------------------------------
const done = art(R(0, 0, 400, 300, '#262456'), flower(52, 66, 40, ...GOLD), flower(350, 60, 38, ...ROSE), flower(204, 26, 22, ...MINT),
  P('M-5 169Q90 150 200 160T405 152V305H-5Z', '#c3cfec', '#8c9cc6', 3), G(200, 124, book, 1.5), P('M-5 193Q100 176 200 186T405 182V305H-5Z', '#f3f7fd', '#a9b7da', 3),
  [75, 125, 175, 225, 275, 325].map((x, i) => E(x, 212 + i % 2 * 5, 29, 7, '#b9c6e6') + looks(x, 205 + i % 2 * 5, 1.24, [-4, 3, -2, 3, -3, 4][i], { glad: true, lock: i === 3 })).join(''),
  L('M20 246Q60 238 104 244M250 238Q300 232 356 240', '#c3cfec', 4), E(158, 276, 42, 9, '#b9c6e6'), G(150, 262, label(), 0.8, -9),
  L('M112 52h.01M22 130h.01M284 40h.01M384 122h.01M20 30h.01M152 40h.01M368 218h.01M40 220h.01M344 128h.01M60 134h.01', '#fff', 7), L('M90 28h.01M262 22h.01M390 24h.01M16 176h.01M386 170h.01M300 268h.01M62 274h.01', '#fff', 5));

export const MENU = { open, done };
