// Zaak 1: the drawings. SVG strings only, no DOM; what is evidence for what stands in winterdorpje.js.
//
// The same thing is drawn by the same function everywhere: the white hand on the rail and on the notebook, the
// corner on the runner and on the frame, the bow tie of the professor's portrait, the handwriting on the note and
// in the guest book. That is what makes them evidence: change a shape here, never in one picture only.

import { P, R, C, E, G, art, faint, GOLD, GOLD_D, GOLD_L, WALL, FRESH, DUST, DIAMOND, FH, RIM, diamonds, nail, corner, frame, frameShade, village, crack, lens } from './winterdorpje-menu.js';

const INK = '#2b3a66', FLOUR = '#fffdf6', PAPER = '#ead6a6', NOTE = '#f6e27a', NOTE_D = '#a8902f';
const WOOD = '#7a3f2a', WOOD_D = '#43201a', WOOD_L = '#a2603a', BENCH = '#d4a46b', BENCH_D = '#7d5432';

const n = (v) => +v.toFixed(1);

// ---- handwriting --------------------------------------------------------------------------------------
// Drawn, never set in a font: every device has other fonts, and this is evidence. A letter is a row of points
// (baseline 0, small letters 10 high, loops 19); one smooth line goes through all points of a word, so the letters
// are really joined. They start and end on the baseline. Only o, b, r and w end high; the letter after them comes
// in over the top (the second row). '|' lifts the pen, '!' is a sharp turn, '+' is put on later: a dot, a crossbar.
const LOOP = '0,0 3.8,3 7.6,10.4 8.3,16.4 6.5,19.3 4.5,17 4,9.4', BOWL = '| 9.3,9.2! 6.6,10.1 3.7,8 3,4 5,.1 7.8,1.9 9.2,6.4 9.6,9.8!', IN = '0,0 1.5,.8 3.1,4.4', OVER = '0,8.7 1.5,7.4 3.1,5.8';
const SCRIPT = {
  a: [IN, OVER, `${BOWL} 9.4,2.8 11.4,0`],
  b: [LOOP, '', '4.2,2.4 6.4,0 9.4,2.4 9.8,7 8.2,9.6 7.2,8 9.6,7.3 12.6,8.7'],
  e: ['0,0 3.2,1.8 6.6,5.8 6.8,9 4.9,10.2', '0,8.7 1.4,5.4 3.8,4.2 6.6,6.4 6.8,9 4.9,10.2', '2.9,6.8 3.2,2.2 6.2,0'],
  f: ['', '0,8.7 2.8,8.7 7,12.4 8.3,16.6 6.5,19.3 4.5,17 4,9.4', '3.7,-4 5,-8.6 7,-7 6,-2.4 4,-.2! 8.6,0'],
  g: [IN, OVER, `${BOWL} 9.4,-3 8,-8.6 4.8,-9.2 3.2,-6.8 7.2,-2.8 12,0`],
  i: ['0,0 2.8,2.6 5,10!', '0,8.7 2,7.4 5,10!', '5,2.6 7.2,0', '+ 5.2,14.8'],
  j: ['0,0 2.8,2.6 5,10!', '', '5,-3 3.6,-8.6 .4,-9.2 -1.2,-6.8 2.8,-2.8 8,0', '+ 5.2,14.8'],
  k: [LOOP, '', '3.9,0 | 10,10 7,7.2 4,5! 7.4,4.2 9.2,1.2 11.6,0'],
  l: [LOOP, '', '4.2,2.6 6.4,0'],
  m: ['0,0 2,3.4 3.8,9 5,9.9 6,8', '', '6,0! 6.4,4.6 8.6,9.4 10.6,9.6 11.6,7 11.6,0! 12,4.6 14.2,9.4 16.2,9.6 17.2,7 17.2,2.6 19.4,0'],
  n: ['0,0 2,3.4 3.8,9 5,9.9 6,8', '', '6,0! 6.4,4.6 8.8,9.4 11,9.6 12,7 12,2.6 14.2,0'],
  o: [IN, OVER, '| 6.4,10 3.7,8.2 3,4.2 5.6,0 8.7,2.6 9,7 6.6,10 6,8.2 8.6,7.5 11.4,8.7'],
  r: ['0,0 2.6,3 4.2,10!', '0,8.7 1.8,7.4 4.2,10!', '4.2,0! 4.6,5 6.6,9.3 9.4,8.7'],
  t: ['0,0 3,3 5,15!', '', '5,2.8 7.2,0', '+ 2,10.4 8.6,10.9'],
  u: ['0,0 2.8,2.6 4.8,10!', '0,8.7 2,7.4 4.8,10!', '4.8,3.4 7.4,0 10.4,3.2 12,10! 12,2.8 14.2,0'],
  w: ['0,0 2.6,2.6 4.2,10!', '', '4.4,3.2 6.8,0 9.2,3 10.2,9.6! 10.4,3.2 12.8,0 15.6,3 16,7.4 14.4,9.6 13.4,8 15.8,7.3 18.8,8.7'],
  S: ['11.6,15.4 11,18.4 7.6,19.4 4.2,17.4 4.4,13.4 8.4,10.4 11.6,6.6 10.4,1.6 6,-.2 2,1.4 1.4,4.4 3.6,5', '', '| 8.8,.4 11.6,.1 13.6,0'],
  P: ['5.2,18 5,8 5,2.6 7.6,0 10.4,0', '', '', '+ .8,13.4 1.4,17.4 6,19.4 11.4,17.8 12,12.6 8.4,9.2 5,9.6'],
  B: ['9.4,.2 12.6,.1 14.4,0', '', '', '+ 5,18.4 4.6,9 4.4,.4', '+ .8,14 1.6,17.8 6.6,19.4 11.2,17.4 11,12.8 6.6,10.6! 11.6,9.6 13,5.4 10.4,.8 4.4,.2'],
  L: ['9.6,15.6 9.6,18.8 6.8,19.3 5,16 5.2,7 4,1.4 1.4,.2 .4,2 2.8,2.6 7,.4 11.6,0', '', ''],
  M: ['.4,2.2 1.4,.2 3,1.4 4.4,9 5.6,18.8! 8.8,4.4! 13,18.8! 14.2,9 14.4,2.6 16.6,0', '', ''],
  D: ['9.6,.9 13.2,.1 15.4,0', '', '', '+ 4.8,18 4.4,9 4.2,.6', '+ .6,14.4 1.6,18 6.6,19.4 12.4,16.4 13.8,9 10.4,2 4.2,.2 2,1.6'],
};
// The other hand: big upright letters, each on its own.
const BLOCK = {
  S: '10,14.6 7.2,17.4 2.8,16.4 1.4,12.8 5,9.6 9.6,6.8 10,2.6 5.8,0 .6,2.6', J: '4,17.2 10,17.2! 10,5 7.2,.2 2.6,.4 .8,4.2', A: '0,0 5.6,17.4! 11.2,0 | 2.2,6 9,6',
  K: '1,17.4 1,0 | 10,17.2 1.2,7.4! 10.6,0', M: '0,0 1,17.4! 6.8,6! 12.6,17.4! 13.6,0', E: '9.6,17.2 1,17.2! 1,0! 9.8,0 | 1,9 8,9', V: '0,17.4 5.6,0! 11.2,17.4',
  R: '1,0 1,17.2! 7.4,17 10,13.2 7.4,9 1,8.6! 10.4,0', T: '0,17.2 11.6,17.2 | 5.8,17.2 5.8,0', O: '6,17.4 1.6,14.4 .4,8.6 2,2.6 6,0 10.4,2.6 12,8.6 10.8,14.4 6,17.4', L: '1,17.4 1,0! 9.4,0',
};
const row = (s) => s.trim().split(/\s+/).filter(Boolean).map((q) => { const [x, y] = q.split(','); return [+x, parseFloat(y), y.endsWith('!')]; });

// A smooth line through all points; a sharp turn stops the curve there.
function smooth(p) {
  if (p.length < 2) return `M${n(p[0][0])} ${n(p[0][1])}h.1`;
  const d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) || 1);
  const way = (i, j) => {      // the direction in point i, for the piece between i and j
    const turn = i === 0 || i === p.length - 1 || p[i][2], a = turn ? Math.min(i, j) : i - 1, b = turn ? Math.max(i, j) : i + 1;
    const l = turn ? d[a] : d[a] + d[i];
    return [(p[b][0] - p[a][0]) / l, (p[b][1] - p[a][1]) / l];
  };
  let s = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = way(i, i + 1), b = way(i + 1, i), c = d[i] * .36, [x, y] = p[i], [u, v] = p[i + 1];
    s += `C${n(x + a[0] * c)} ${n(y + a[1] * c)} ${n(u - b[0] * c)} ${n(v - b[1] * c)} ${n(u)} ${n(v)}`;
  }
  return s;
}
// Both hands give [path, width]. x, y is where the baseline starts, k the size.
const SLANT = .3;
function script(text, x, y, k) {
  const put = ([a, b, c], at) => [x + (at + a + b * SLANT) * k, y - b * k, c];
  let at = 0, high = false, line = [], d = '';
  const lift = (tail) => { if (line.length) { if (tail && !high) line.push(put([2.6, 2], at)); d += smooth(line); } line = []; };
  for (const ch of text) {
    if (/[ .!]/.test(ch)) {
      lift(true); high = false;
      if (ch !== ' ') d += smooth([put([4, .6], at)]);
      if (ch === '!') d += smooth([put([4, 18], at), put([4, 5.4], at)]);
      at += ch === ' ' ? 8 : 5;
      continue;
    }
    const [low, over, rest, ...marks] = SCRIPT[ch];
    if (/[A-Z]/.test(ch)) lift();
    const strokes = `${(high && over) || low} ${rest}`.split('|').map(row);
    strokes.forEach((s, i) => { if (i) lift(); const q = s.map((p) => put(p, at)); if (line.length && !i) q.shift(); line.push(...q); });
    for (const m of marks) d += smooth(row(m.slice(1)).map((p) => put(p, at)));
    const last = strokes.flat().pop();
    at += last[0]; high = last[1] > 5;
  }
  lift(true);
  return [d, at * k];
}
function block(text, x, y, k) {
  let at = 0, d = '', i = 0;
  for (const ch of text) {
    if (ch === ' ') { at += 9; continue; }
    if (ch === '.') { d += smooth([[x + at * k, y - .6 * k]]); at += 5; continue; }
    const lines = BLOCK[ch].split('|').map(row), up = [.5, -.4, .3, -.6, .6][i++ % 5];      // not a font: a little uneven
    d += lines.map((s) => smooth(s.map(([a, b, c]) => [x + (at + a) * k, y - (b + up) * k, c]))).join('');
    at += Math.max(...lines.flat().map((p) => p[0])) + 5.5;
  }
  return [d, (at - 5.5) * k];
}
const pen = (d, w = 4.8) => P(d, 'none', INK, w);

// ---- things that come back ---------------------------------------------------------------------------------
// The white hand: a print and not a glove, so no outline, bare folds as the inside of a hand has them, and dust
// around it. Round 0,0, about 122 by 134, fingers up, the thumb on the left. The folds are holes, so whatever it is on
// shows through. js/speurbord.js hangs it on the cork as well.
const oval = (x, y, a, b) => `M${n(x - a)} ${n(y)}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const fold = (r, y) => `M${-r} ${n(y)}Q0 ${n(y - 2.8)} ${r} ${n(y)}Q0 ${n(y - 5.6)} ${-r} ${n(y)}Z`;
const fingers = [[-20, 4, -13, 17, 47], [-3, -2, -3, 17.6, 55], [14.5, 0, 8, 17, 50], [30, 9, 22, 15, 39], [-20, 42, -56, 19, 48]].map(([x, y, a, w, l], i) => {
  const r = w / 2;
  return [`translate(${x} ${y}) rotate(${a})`, `M${-r} 8L${n(.7 - r)} ${n(r - l)}A${n(r - .7)} ${n(r + .6)} 0 0 1 ${n(r - .7)} ${n(r - l)}L${r} 8Z`, i === 4 ? fold(6, -l * .5) : fold(5.4, -l * .28) + fold(5, -l * .58)];
});
const PALM = 'M-29 6Q-24-5 -4-6Q24-8 37 9Q42 34 30 50Q17 63 -5 60Q-27 56 -32 38Z';
const FOLDS = 'M34 14.5Q16 22 1 8Q14 27.6 34 14.5ZM-26 17Q-2 13 21 36Q-3 20.4 -26 17ZM-23 20Q3 26 2 55Q-3 31 -23 20Z' + oval(12, 48, 2.2, 1.4) + oval(10, 38, 1.4, 1) + oval(26, 31, 1.7, 1.2) + oval(-20, 44, 1.8, 1.2) + oval(-13, 3, 1.6, 1) + oval(20, 3, 1.4, 1);
const print = (paint, bare) => fingers.map(([t, d, f]) => P(d + (bare && f), paint, '', 0, ` transform="${t}"${bare}`)).join('') + P(PALM + (bare && FOLDS), paint, '', 0, bare);
export const PRINT = `<g stroke="${FLOUR}" stroke-width="6" stroke-linejoin="round" opacity=".3">${print('none', '')}</g>` + print(FLOUR, ' fill-rule="evenodd"')
  + [[-56, 0], [-40, -44], [-26, -62], [42, -46], [56, -6], [46, 30], [-44, 54], [32, 62], [-8, -68], [24, -66]].map(([x, y], i) => C(x, y, 1.2 + (i % 3) * .7, FLOUR)).join('');

// The bow tie, line for line the one in the professor's portrait (js/pip.js), its knot at 0,0.
const BOW = P('M0 0L-20-8L-18 12ZM0 0L20-8L18 12Z', '#3f7d5a', '#27543b') + C(0, 1, 5, '#27543b');

// Gold that lets go: thin crooked scales.
const SCALES = ['M-6 1L-2-4L4-3L6 2L0 4Z', 'M-7 0L0-3.4L7-1L1 3.4Z', 'M-4-5L5-1L-1 5Z'];
const flakes = (list, w = 1) => list.map(([x, y, s, a], i) => G(`translate(${x} ${y}) rotate(${a}) scale(${s})`, P(SCALES[i % 3], ['#f0bf3c', '#ffe594', '#dba52c'][i % 3], '#7a5410', w / s))).join('');
const twinkle = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, P('M0-10Q1-1 10 0Q1 1 0 10Q-1 1 -10 0Q-1-1 0-10Z', '#fff6cf'));

// The parcel, 76 by 84: the painting with paper round it. Bottom left is the corner that hit the floor. Nothing on it is white.
const BLUE = '#2c4373', BLUE_D = '#15223f', BLUE_L = '#4d69a6';
const FLAT = ' stroke-linecap="butt"';
const parcel = (w) => P('M-38-42H38V42H-19L-24 37L-30 37L-32 30L-38 25Z', BLUE, BLUE_D, w) + P('M-38 25L-27 21L-32 30ZM-24 37L-27 21L-30 37Z', '#3d578d', '', 0) + P('M-38 25L-27 21L-19 42M-32 30L-27 21L-24 37M-27 21L-17 13M-27 21L-30 9', 'none', BLUE_D, w * .5)
  + P('M-32-24L-20-36M-32-13L-9-36', 'none', BLUE_L, w * 1.1) + P('M34-38V38', 'none', '#22365f', w * 1.6)
  + P('M0-43V43M-39-2H39', 'none', '#1f4430', 6.8, FLAT) + P('M0-43V43M-39-2H39', 'none', '#3f7d5a', 6.8 - w * 1.3, FLAT) + G('translate(1 3)', P('M0 0L-20-8L-18 12ZM0 0L20-8L18 12Z', BLUE_D, BLUE_D, 2.5, faint(.55))) + BOW;

// ---- in the rooms -------------------------------------------------------------------------------------------
export const DEFS = {
  // The wallpaper runs from dark to light over the whole wall, so a patch of it needs the measure of the wall.
  museum: '<linearGradient id="wd-wall" gradientUnits="userSpaceOnUse" x1="0" y1="186" x2="0" y2="386"><stop offset="0" stop-color="#6a2227"/><stop offset="1" stop-color="#8a3336"/></linearGradient>',
  werkplaats: '', bakkerij: '',
};

// The plate and the cameo beside the painting hang over its shadow, so they are drawn again, as js/scenes/museum.js does it.
const BESIDE = C(702, 248, 17, '#efe6d2', '#7d6e50', 2) + C(702, 248, 12, 'none', '#8a3a3c') + [0, 60, 120, 180, 240, 300].map((a) => G(`translate(702 248) rotate(${a})`, E(0, -5.5, 2.6, 4.5, '#8a3a3c'))).join('') + C(702, 248, 2.5, GOLD)
  + E(704, 290, 15, 19, GOLD, GOLD_D) + E(704, 290, 10, 14, '#e6d7b0') + P('M710 302q0-8 -5-8q6-4 2-12q-7-6 -10 2l-3 4 3 1q0 6 5 5q-5 2 -5 8Z', '#3a2a22');

// A film of sawdust, bare where the painting lay, and the scales it left there. Round 0,0, about 122 by 54. The bare place
// has no outline: with one it is a plank.
const BARE = 'M-31-15L-39 16H41L33-15Z', DUSTY = `M-54 7Q-58-12 -38-19Q-20-24 4-22Q34-25 48-17Q57-6 54 11Q50 23 22 24Q-8 28 -34 24Q-52 21 -54 7Z${BARE}`, THIN = `M-61 6Q-65-9 -50-18Q-34-26 -8-24Q20-27 48-22Q63-12 60 9Q57 26 30 28Q4 33 -30 29Q-58 26 -61 6Z${BARE}`;
const grit = [[-59, -10], [-57, 21], [-46, -21], [52, -19], [58, -8], [56, 20], [44, 28], [-12, 32], [-46, 29], [20, 31], [-22, -6], [18, 7], [6, -10]].map(([x, y], i) => C(x, y, .7 + (i % 3) * .45, '#a87238')).join('');
const bed = P(THIN, '#b98247', '', 0, `${faint(.38)} fill-rule="evenodd"`) + P(DUSTY, '#c08a4d', '', 0, `${faint(.72)} fill-rule="evenodd"`) + grit;

export const UNDER = {
  museum: P('M600 210.75H690V315H600Z', 'url(#wd-wall) #792a2e') + P(diamonds(600, 212, 690, 314), DIAMOND, '', 0, faint(.45))
    // the tip of the cord sticks out over the ledge
    + R(641, 206, 6, 4, '#bcae93') + P('M641 210H649', 'none', '#857760', 1.5, FLAT) + R(646, 206, 3, 4, '#cbb995') + P('M646 206V210H649', 'none', '#857760', 1.2, FLAT) + BESIDE,
  // The blank note goes too: once the written one is found, the board is bare there.
  werkplaats: P('M978 326H1027V373H978Z', '#c89c66') + `<g opacity=".85">${[324, 346, 368].map((y) => [982, 1004, 1026].map((x) => C(x, y, 2.6, '#6a4a2a')).join('')).join('')}</g>`
    + G('translate(1094 567)', bed, flakes([[-41, 6, .9, 20], [-36, 19, 1, -10], [-46, 14, .7, 60], [-25, 20, .8, 10], [-33, 9, .6, 80], [-8, 19, .6, 0], [-44, -6, .6, 100], [14, 20, .7, 30], [45, 2, .7, 80], [-27, 2, .55, 10], [36, -19, .6, 20], [-6, -19, .55, -20], [40, 18, .55, 50]], .9)),
  bakkerij: '',
};

// The place of the painting: the paper kept its colour there. The diamonds stop where it stops.
const PLACE = R(-37, -40, 74, 82, FRESH) + P('M-33-5L-28 2L-33 9L-37 3.4V.6ZM13-5l5 7-5 7-5-7ZM-15-40H-5L-10-33ZM31-40H37V-34.4L36-33ZM-13.6 42L-10 37L-6.4 42ZM32.4 42L36 37L37 38.4V42Z', '#c4696a', '', 0, faint(.8)) + R(-37, -40, 74, 82, 'none', DUST, 1.3, 1) + nail(0, -46, 1.15);
const TEXT = ['Lijm gebruikt.', 'Morgen krijg', 'je nieuwe.', 'Dank je wel!'];
// What sits on somebody's own thing, in the room and when it is given back: everything the baker touches turns white.
const dab = (list, w = 1) => `<g fill="${FLOUR}" stroke="#d9c9b0" stroke-width="${w}">${list.map(([x, y, a, b, turn]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${turn} ${x} ${y})"/>`).join('')}</g>`;
export const MARKS = {
  museum: { appel: `${dab([[-15, 6, 7.5, 10, 18], [8, -3, 5.5, 8.5, -10], [21, 1, 5, 8, -16]])}<path d="M-19 1q5-3 8 1M-20 6q6-4 10 1M-19 11q5-3 8 0" fill="none" stroke="#c9b9a0" stroke-width="1.4" stroke-linecap="round"/>` },
  bakkerij: {
    garde: dab([[.6, -27.4, 5.4, 2.9, -8], [.8, -20.6, 5.4, 2.9, -8], [.6, -13.8, 5.2, 2.7, -8]]),
    stroopwafel: dab([[-9.5, 8, 6.4, 8.4, 28], [7, -10.5, 4.6, 7, 24], [15.5, -3, 4.2, 6.6, 34]]),
    ei: dab([[-6.6, 9, 4.6, 6, 22], [6.6, -5.4, 3.5, 5.4, 14], [10.6, 2.6, 3, 4.8, 20]]),
  },
};

export const TRACES = {
  plek: art(PLACE),
  hoekje: art(G('rotate(14) scale(.26) translate(-44 46)', corner(8.6)), flakes([[-16, -7, .6, 20], [-14, -18, .5, 70]], .9), twinkle(-4.6, -7, .6)),
  hand: art(G('scale(.35) rotate(184)', `<g stroke="#4a2a1c" stroke-width="14" opacity=".34">${print('none', '')}</g>`, PRINT)),      // the rim: in the tray a white print comes on a light button
  boek: art(E(0, 50, 26, 5, '#241612', '', 0, faint(.3)), P('M-20 50Q-17 43 -6 41V-4H6V41Q17 43 20 50Z', WOOD, WOOD_D, 2.4), P('M-38-5L-32-33H32L38-5V1H-38Z', '#8e4a28', WOOD_D, 2.4), P('M-38-5H38', 'none', WOOD_D, 1.6),
    P('M0-7Q-14-12 -31-8L-26-33Q-12-37 0-32Q12-37 26-33L31-8Q14-12 0-7ZV-32', PAPER, '#6b5a3b', 1.8), P('M-22-28h15M-23-23h15M-24-18h15M-24-13h13', 'none', '#a08f6a', 1.2),
    P('M4.6-26.6q1.6-5 2.6-.6t2.4 .2 2.4-.2 2.4-.2M5-23.4v2.8m2.4-2.8v2.8m2.4-2.8v2.8m2.4-2.8v2.8m2.4-2.8v2.8M4.6-15.4q1.6-5 2.6-.6t2.4 .2 2.4-.2m2.4 0q1.6-4.6 2.6-.6t2.4 0 2.4-.2 2.4-.2M5-12.6v2.8m2.4-2.8v2.8m2.4-2.8v2.8m2.4-2.8v2.8m5-3v2.8m2.4-2.8v2.8m2.4-2.8v2.8', 'none', INK, 1.1), E(21.5, -28.6, 2.6, 3.2, '#fff')),
  briefje: art(G('rotate(4)', R(-21, -19.6, 46, 45, '#5e4022'), R(-23, -22, 46, 44, NOTE, '#9a8430', 2),
    P(TEXT.map((t, i) => script(t, -20.5, -12 + i * 9.4, .29)[0]).join(''), 'none', INK, 1), flakes([[18.5, 17.2, .62, 20]], 1.1))),
  lijm: art(P('M-8.6 19.6V-9Q0-15.6 8.6-9V19.6Z', '#f4efe3', '#6e675a', 1.9), P('M5.6-7V17.6', 'none', '#d3cbb8', 1.8), P('M-3-11.6L0-27L3-11.6Z', '#e0702b', '#8a3f12', 1.4), R(-6.4, -1, 12.8, 14, '#f0c03a', '#a8801a', 1), P('M-2.4 1.4a3 3 0 1 0 2.4 4.8a3.4 3.4 0 0 1 -2.4 -4.8Z', INK), P('M1 11.4V8.6a2 2 0 0 1 4 0V11.4Z', '#a8432a')),
  pakje: art(E(1, 43, 42, 4.5, '#2a120c', '', 0, faint(.35)), G('rotate(-3)', parcel(2.4))),
};

// ---- the evidence cards (400 by 300) -------------------------------------------------------------------------
const waves = (x, y, w) => P(`M${x} ${y}q5-8 10 0t10 0${' 10 0 10 0'.repeat(Math.max(0, Math.round(w / 20) - 1))}`, 'none', '#ee7a1e', 5);
const ruler = (x, y, w) => P(`M${x} ${y}h${Math.round(w)}`, 'none', '#2f86d8', 5);

// The thumb of somebody with flour on her hands, on the page beside her name.
const thumb = G('translate(262 42) rotate(12)', P('M-19 8Q-22-22 0-27Q22-22 19 8Q14 29 0 29Q-14 29 -19 8Z', '#c7ab6c', '', 0, `${faint(.7)} transform="translate(2 2.5)"`), P('M-19 8Q-22-22 0-27Q22-22 19 8Q14 29 0 29Q-14 29 -19 8Z', '#fff'),
  P('M-12 14Q-15-14 0-18Q15-14 12 14M-6 20Q-9-6 0-9Q9-6 6 20M0 0V22', 'none', '#d9c08a', 2.2), [[-28, -16], [27, -20], [30, 8], [-27, 20], [16, 36]].map(([x, y], i) => C(x, y, 1.4 + i % 2, '#fff')).join(''));

const SIZE = 2.36;      // of the writing on both cards
const NAMES = [['Saar', script], ['SJAAK', block], ['Prof. Bloem', script], ['MEVR. TOL', block]];
const book = (help) => art(R(0, 0, 400, 300, '#8e4a28'), P('M0 9Q24 7 44 14V288Q24 292 0 290Z', '#d9c08a', '#6b5a3b'), P('M0 52H22M0 104H26M0 156H20M0 208H26M0 260H18', 'none', '#b39a62', 3),
  P('M44 12Q66 2 92 4H391V297H92Q66 298 44 290Z', '#cdb57c', '#6b5a3b', 3), P('M44 12Q66 2 92 4H386V292H92Q66 294 44 290Z', PAPER, '#6b5a3b', 2.4), P('M52 12Q60 150 52 286', 'none', '#cdb57c', 7),
  NAMES.map(([t, hand], i) => { const y = 63 + i * 69, [d, w] = hand(t, 70, y, SIZE); return P(`M62 ${y + 10}H380`, 'none', '#cfb67c', 1.8) + (help ? (hand === script ? waves(75, y + 11, w) : ruler(70, y + 11, w)) : '') + pen(d); }).join(''), thumb);

const holes = (d) => { let s = ''; for (let x = 12; x < 400; x += 94) for (const y of [-6, 88, 182, 276]) s += C(x + d, y, 11, '#7d5a34'); return s; };
const note = (help) => art(R(0, 0, 400, 300, '#c89c66'), holes(0), G('rotate(-1.2 200 150)', R(16, 13, 378, 284, '#7a5530', '', 0, 3), R(11, 6, 378, 284, NOTE, NOTE_D, 3, 2),
  TEXT.map((t, i) => { const [d, w] = script(t, 36, 60 + i * 69, SIZE); return (help ? waves(40, 71 + i * 69, w) : '') + pen(d); }).join(''), flakes([[356, 262, 2.6, 12]], 2)));

const grain = (y0, y1, c) => { let d = ''; for (let y = y0, i = 0; y < y1; y += 17, i++) d += `M${-20 + (i % 3) * 30} ${y}Q${120 + (i % 2) * 60} ${y - 3} 420 ${y + (i % 2) * 2}`; return P(d, 'none', c, 2); };
const bread = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, P('M-20 8Q-24-10 -8-11Q0-14 8-11Q24-10 20 8Q0 11 -20 8Z', '#d9943c', '#7a4a18', 2.4 / s), P('M-9-6l5 8M0-7l5 8M9-6l4 7', 'none', '#f6d190', 2.4 / s));
const log = (x, y, r) => C(x, y, r, '#c99358', '#5c381c', 4) + C(x, y, r * .66, 'none', '#a87440', 2.5) + C(x, y, r * .34, 'none', '#8a5a2a', 3);

export const CARDS = {
  plek: art(G('translate(-1351 -498) scale(2.4)', R(550, 200, 200, 140, WALL), P(diamonds(550, 214, 750, 345), DIAMOND, '', 0, faint(.5)), R(540, 196, 220, 14, '#bcae93', '#857760', 1.4),
    R(490, 231, 104, 108, DUST), R(486, 226, 104, 108, '#6e4426', '#341c10', 1.6, 2), P('M580 236V330', 'none', GOLD_L, 2), R(500, 238, 76, 86, '#4a5a50', '#341c10', 1.4), C(590, 226, 5.4, '#6e4426', '#341c10', 1.4), R(540, 331, 220, 12, WOOD, WOOD_D, 1.6), P('M540 334H760', 'none', WOOD_L, 1.6), BESIDE, G('translate(645 262)', PLACE))),
  hoekje: art(R(0, 0, 400, 300, '#8a3a36'), P('M44 0L-24 300M396 0L342 300', 'none', GOLD, 8), P('M70 0L4 300M372 0L318 300', 'none', '#7a2f2d', 3), G('translate(92 238) rotate(-9)', G('scale(1.62)', P('M4 6L4-112L48-112L52-42L121-42L121 6Z', '#5e2222', '', 0, faint(.6)), corner(2.2),
    P('M6-88L18-92L20-76L10-68L4-74ZM58-34L78-38L88-30L74-22L62-24ZM8-40L20-44L18-30L10-28Z', '#8a4a26', GOLD_D, 1.2))), flakes([[232, 74, 2.5, 10], [266, 40, 2, 60], [292, 96, 2.8, -20], [214, 26, 1.7, 0], [330, 60, 2.1, 40], [322, 138, 2.4, 80], [352, 204, 2.6, 10], [300, 262, 2.2, -30], [250, 118, 1.6, 30], [360, 104, 1.6, 0], [214, 268, 1.7, 20]], 2), twinkle(82, 214, 1.5)),
  hand: art(R(0, 0, 400, 300, WALL), P('M60 4l12 17-12 17-12-17ZM200 4l12 17-12 17-12-17ZM340 4l12 17-12 17-12-17Z', DIAMOND, '', 0, faint(.5)), [46, 200, 354].map((x) => P(`M${x - 9} 310V268Q${x - 9} 256 ${x - 14} 246H${x + 14}Q${x + 9} 256 ${x + 9} 268V310Z`, GOLD, GOLD_D, 3)).join(''),
    R(-10, 36, 420, 216, WOOD, WOOD_D, 5, 8), P('M0 50H400', 'none', WOOD_L, 9), P('M0 96Q90 88 190 98T400 92M0 166Q120 176 230 164T400 170M0 224Q110 216 220 226T400 220', 'none', '#6a3422', 3), G('translate(206 142) scale(1.62) rotate(184)', PRINT)),
  boek: book(), briefje: note(),
  lijm: art(R(0, 0, 400, 300, '#4a776b'), P('M70 0V96M168 0V96M266 0V96M364 0V96', 'none', '#33594f', 4), R(-10, 92, 420, 220, BENCH, BENCH_D, 4), grain(112, 300, '#c08f58'), P('M250 0H400V300H130Z', '#fff1b8', '', 0, faint(.2)),
    G('translate(276 206) scale(1.94)', bed, flakes([[-41, 6, .9, 20], [-36, 19, 1, -10], [-48, 13, .8, 60], [-24, 20, .8, 10], [-32, 9, .7, 80], [-8, 20, .7, 0], [-44, -7, .7, 100], [14, 20, .8, 30], [45, 2, .8, 80], [-26, 1, .6, 10], [36, -19, .7, 20], [-6, -19, .6, -20], [43, 18, .6, 50]], 1)),
    E(88, 284, 60, 9, '#6a4420', '', 0, faint(.4)), P('M36 284V112Q36 92 62 84H110Q136 92 136 112V284Z', '#f4efe3', '#6e675a', 4), P('M124 112V270', 'none', '#d3cbb8', 7), R(66, 66, 40, 20, '#e0702b', '#8a3f12', 3.4, 4), P('M72 66L83 14H89L100 66Z', '#e0702b', '#8a3f12', 3.4), P('M81 58L86 28', 'none', '#f6a56a', 4),
    R(46, 124, 80, 134, '#f4c94a', '#a8801a', 3, 5), P('M70 138a16 16 0 1 0 14 25a17.4 17.4 0 0 1 -14 -25Z', INK), C(106, 154, 12.5, '#fff8e2', INK, 3), P('M106 146V154L111 158', 'none', INK, 2.8), P('M56 180H116', 'none', '#a8801a', 2),
    P('M55 250V216Q55 190 86 190Q117 190 117 216V250Z', '#b5563a', '#6f2a1c', 3), P('M66 250V222Q66 204 86 204Q106 204 106 222V250Z', '#ffb43c', '#6f2a1c', 2.6), bread(86, 238, .84)),
  boekje: art(R(0, 0, 400, 300, '#b98652'), grain(20, 300, '#a57343'), E(202, 154, 184, 140, '#5e3a1c', '', 0, faint(.35)), R(20, 10, 366, 274, '#e9d9b0', '#4a2a14', 3, 12), R(14, 8, 366, 274, '#8a5632', '#4a2a14', 4, 12), P('M58 10V280', 'none', '#6e4224', 5), R(70, 20, 298, 250, 'none', '#a87048', 2.5, 8),
    [36, 84, 132, 180, 228, 262].map((y) => R(4, y, 30, 9, '#c9ced2', '#4b5458', 2.4, 4.5)).join(''), G('translate(330 58)', C(0, 0, 19, '#6e4224'), lens(19, 1)), G('translate(214 152) scale(1.72)', PRINT)),
  pakje: art(R(0, 0, 400, 300, '#b0533a'), P('M0 40H400M0 262H400', 'none', '#e0b090', 3), R(10, -20, 380, 298, '#3a1c12', '#6f2a1c', 6, 20), log(42, 92, 44), log(358, 92, 44), log(46, 212, 52), log(354, 212, 52), R(-6, 282, 412, 24, '#96563c', '#6f3a28', 3), E(204, 286, 140, 9, '#1d0d08', '', 0, faint(.45)), G('translate(202 147) rotate(-2) scale(3.24)', parcel(1.1))),
};
export const HELP = { boek: book(true), briefje: note(true) };

// ---- the ending (400 by 400): the painting on its paper, on the table of the bakery ---------------------------
const PX = 55, PY = 37;
const table = R(0, 0, 400, 400, '#b98652') + grain(10, 400, '#a57343') + P('M14 16L384 5L395 386L6 395Z', BLUE, BLUE_D, 3) + P('M30 6L34 394M372 5L366 388M14 40L390 30M6 372L394 366', 'none', '#223560', 2.5);
const painting = (...more) => art(table, G(`translate(${PX} ${PY})`, frameShade(BLUE_D, true), R(RIM - 9, RIM - 9, 218, 250, '#d9c79a', '#8a7448', 2), G(`translate(${RIM} ${RIM})`, village(2.8)), frame(3.2, true), crack(3), ...more));
// A little crooked, glued is never quite straight. GAP.rest leaves the loose piece exactly so: nothing jumps when this picture takes over.
const MENDED = G(`translate(-3.5 ${FH + 2.9}) rotate(-4)`, corner(3.2));
export const GAP = { x: PX + 43, y: PY + FH - 45, rest: 'translate(-4%, 0) rotate(-4deg)' };
// The middle window as the magnifier shows it: somebody is home. The glass itself is .eind-loep (css/zaak.css), so this
// fills the whole square, and what matters stays within 200 of the middle, for the glass is round.
const someone = P('M-46 74Q-46 34 -14 30H14Q46 34 46 74Z', '#4a8a72', '#24493b', 3) + P('M30 44Q50 40 52 6', 'none', '#24493b', 21) + P('M30 44Q50 40 52 6', 'none', '#4a8a72', 15) + P('M43-2Q40-22 45-23Q48-23 49-12Q49-29 53-29Q57-29 56-12Q59-26 63-24Q66-22 62-6Q68-10 69-6Q68 4 60 6Q46 8 43-2Z', '#f3c8a4', '#a8704a', 2.6)
  + P('M-20 30Q0 44 20 30V22H-20Z', '#e2b04a', '#8a6420', 3) + E(0, 2, 27, 28, '#f3c8a4', '#a8704a', 3) + P('M-30-6Q-30-38 0-38Q30-38 30-6Q0-16 -30-6Z', '#c8453c', '#7d2620', 3) + P('M-31-4Q0-16 31-4', 'none', '#f7ecd6', 8) + C(0, -42, 8, '#f7ecd6', '#b9a88a', 2.4)
  + E(-10, 4, 3.2, 4, '#3a2418') + E(10, 4, 3.2, 4, '#3a2418') + P('M-9 14Q0 24 9 14', 'none', '#a8463f', 3.4) + E(-17, 12, 5, 3.4, '#e8877a', '', 0, faint(.7)) + E(17, 12, 5, 3.4, '#e8877a', '', 0, faint(.7));
const closeUp = R(-150, -150, 300, 300, '#c6963f') + P('M-150-92H150M-150-56H150M-150-20H150M-150 16H150M-150 52H150M-150 88H150', 'none', '#a87a2c', 2.5) + R(96, -150, 60, 300, '#5f7a6a', '#3a2a22', 4)
  + R(-68, -66, 136, 142, '#fbe79a', '', 0) + P('M-68-66H68V-20Q0 0 -68-20Z', '#fff3c0') + G('translate(0 10)', someone) + P('M-68-66H-34Q-38-20 -54 4Q-61 10 -68 6ZM68-66H34Q38-46 58-34H68Z', '#d9694f', '#8a3220', 2.6) + P('M-58-64Q-56-30 -62 4M-46-64Q-46-34 -56-4M56-64Q58-50 62-36', 'none', '#b5482f', 2)
  + P('M0-66V-44M-68-44H68', 'none', '#5a3a22', 6) + R(-68, -66, 136, 142, 'none', '#5a3a22', 9, 2) + R(-80, 76, 160, 13, '#7a5230', '#3a2418', 3, 3) + P('M-82 78Q-80 66 -58 68Q-30 62 0 68Q34 62 60 68Q82 66 82 78Q40 74 0 78Q-40 75 -82 78Z', '#f7fafb', '#8fa2b4', 2.4)
  + P('M-150-150H150V-104Q138-92 126-104Q112-80 98-102Q76-92 62-106Q46-86 32-104Q10-94 -6-106Q-24-78 -38-104Q-58-94 -74-106Q-92-84 -106-104Q-128-94 -150-108Z', '#f4f6f8', '#6a7080', 3) + P('M-150 112Q-90 100 -20 110T150 106V150H-150Z', '#e8eef2', '#a9bac8', 2.5)
  + [[-108, -60], [-92, 20], [-118, 60], [84, -70], [-90, -84], [110, -40], [118, 40], [88, 58], [-112, -14]].map(([x, y], i) => C(x, y, 4 + i % 3, '#fff')).join('');
export const END = {
  gap: painting(),
  whole: painting(MENDED),
  window: art(G('translate(200 200) scale(1.4)', closeUp)),
  corner: art(G('translate(-43 45)', corner(3.2))),
};
