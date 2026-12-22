// Zaak 2: what the case draws over the four rooms, the traces in them, and the photo of 17:00. SVG strings only, no DOM.
// Everything that has to be recognised comes from eendteveel-vormen.js. Who and why stands in eendteveel.js.
//
// UNDER and OVER are in the units of the room; a trace is drawn around the place it has in the case file.

import { P, L, R, E, G, SCARF, COAT, HATS, RACK, SIGNS, duck, mane, scarfEnd, hook, bookBack, oliebol, candle } from './eendteveel-vormen.js';
import { PIP_SVG } from '../pip.js';
import FAIR from '../scenes/kermis.js';

const n = (v) => +v.toFixed(1);
const faint = (o) => `opacity="${o}"`;
const GOLD = '#e2b04a', GOLD_D = '#8a6020', CREAM = '#f4e6c6', RED = '#c4473c', WOOD = '#9a653c', WOOD_D = '#55331e';      // of js/scenes/kermis.js
const SNOW = '#f7fafe', SNOW_D = '#8c9cc6', SNOW_S = '#dbe4f3';

// Letters of a brush: every device has other fonts, and these have to fit on their board. 10 high, y down.
const LETTERS = {
  B: ['M1 0H4Q6.8 0 6.8 2.4T4 4.8H1M4 4.8Q7.4 4.8 7.4 7.4T4 10H1V0', 8.2], C: ['M7.6 1.5Q6.2 0 4.4 0Q.6 0 .6 5T4.4 10Q6.2 10 7.6 8.5', 8.2], D: ['M1 0H3.4Q8 0 8 5T3.4 10H1Z', 8.8],
  E: ['M6.8 0H1V10H6.8M1 4.8H5.8', 7.4], H: ['M1 0V10M7.6 0V10M1 4.9H7.6', 8.6], I: ['M1 0V10', 2], K: ['M1 0V10M7 0L1 6M3.2 4L7.4 10', 7.8], L: ['M1 0V10H6.4', 6.8], M: ['M1 10V0L5.2 6.4L9.4 0V10', 10.4], N: ['M1 10V0L7.6 10V0', 8.6],
  O: ['M4.4 0Q.6 0 .6 5T4.4 10T8.2 5T4.4 0Z', 8.8], P: ['M1 10V0H4Q7.4 0 7.4 2.9T4 5.8H1', 7.8], T: ['M0 0H7.6M3.8 0V10', 7.6], U: ['M1 0V6.2Q1 10 4.2 10T7.4 6.2V0', 8.4],
};
// Middle of the word at (x, y), h high and w wide (0: as it comes), t thick.
function paint(text, x, y, h, w, t, colour) {
  let at = 0;
  const marks = [...text].map((c) => { if (c === ' ') { at += 5; return ''; } const [d, wide] = LETTERS[c], s = `<path d="${d}" transform="translate(${n(at)} 0)"/>`; at += wide + 1.9; return s; }).join('');
  const wide = at - 1.9, ky = h / 10, kx = w ? w / wide : ky;
  return `<g transform="translate(${n(x - wide * kx / 2)} ${n(y - h / 2)}) scale(${kx.toFixed(3)} ${ky.toFixed(3)})" fill="none" stroke="${colour}" stroke-width="${n(t / Math.min(kx, ky))}" stroke-linecap="round" stroke-linejoin="round">${marks}</g>`;
}

// ---- the attic ----------------------------------------------------------------------------------------------------
const STRAW = '#f2d06a', STRAW_L = '#fbe6a0', STRAW_D = '#96691c';
const stalks = (list, c, w) => L(list.map(([x, y, a, b]) => `M${x} ${y}q${n(a / 2 + b * 0.18)} ${n(b / 2 - a * 0.12)} ${a} ${b}`).join(''), c, w);
// The box of the book, on the round rug: where it lay, the straw is still flat.
const LOOSE = 'M-36 12Q-34 19 -40 25M24 12Q28 18 25 26M46 12Q52 16 53 22';
const doos = E(6, 34, 84, 9, '#2a1608', 'none', 0, faint(0.34))
  + G(3, -16, P('M-57 2L-54 -45Q0 -50 55 -46L58 2Z', '#b98450', '#46260f', 2.8) + L('M-55.6 -21Q0 -25 56.4 -22', '#7d4f28', 2) + L('M-49 -39H-34 M20 -40H48 M-50 -10H-38 M30 -9H51', '#d6a66c', 1.8)
    + E(0, -22, 23, 20.5, '#f6e9cc', '#8a5a32', 2) + G(0, -21.5, oliebol(16.5)), 1, -2)
  + P('M-60 -17H60L69 14H-69Z', '#8a5a32', '#46260f', 2.8)
  + P('M-55 -13Q-50 -18 -44 -13Q-36 -19 -28 -14Q-18 -18.5 -10 -14Q2 -19 10 -14Q22 -18.5 30 -14Q40 -19 46 -13Q52 -17 55 -13L64 11Q58 17 52 12.5Q44 18 34 13Q24 17 14 13Q0 18 -12 13Q-24 17.5 -34 13Q-46 18 -52 12.5Q-60 16 -64 11Z', STRAW, STRAW_D, 2)
  + stalks([[-52, -8, 8, 5], [-56, 2, 9, 4], [-60, 8, 12, 1], [-50, 9, 14, 2], [-30, 10, 16, 1], [-6, 10.5, 15, 0.6], [20, 10.4, 14, 0.8], [44, 9, 12, -2], [48, 3, 10, 4], [46, -5, 7, 6], [44, -10, 9, 4], [-46, -11.6, 12, 1], [-22, -12.4, 14, 0.4], [6, -12.2, 13, 0], [28, -12, 12, 0.6]], STRAW_D, 1.5)
  + stalks([[-57, 6, 11, 4], [-42, 11.4, 12, 0.4], [10, 11.8, 12, 0], [50, 7, 11, 1], [49, -1, 8, 3], [-54, -4, 8, 3]], STRAW_L, 2)
  // the hollow
  + P('M-37 -9.6H37L43 7.4H-43Z', '#c79a3c', '#6a4410', 2.4) + P('M-37 -9.6H37L38.6 -5H-34L-38.2 7.4H-43Z', '#7d5316')
  + L('M-26 -1.6H22 M-31 2.4H-6 M4 2.6H33 M-22 5H16', '#a87a28', 1.5)
  // the front, with a few stalks over it
  + P('M-69 14H69V34H-69Z', '#a87040', '#46260f', 2.8) + L('M-66 24H66', '#7d4f28', 2) + L('M-58 19H-30 M6 19H42 M-20 29.4H18', '#cf9c62', 1.8)
  + [[-60, 19], [-60, 29.4], [60, 19], [60, 29.4]].map(([x, y]) => E(x, y, 1.7, 1.7, '#46260f')).join('')
  + L(LOOSE, '#6a4410', 4) + L(LOOSE, STRAW, 2.2);

// Opa Jan's sketch: five ducks with a ring, and under each of them its sign. The light of the window lies over it and takes
// most of the contrast away, so everything is darker here than it should look.
const inked = (svg, k) => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${n(w * k)}"`).replace(/#9a6c10|#8a3a0a/g, '#3d2208').replace(/#c9ccd6/g, '#35242c').replace(/#5a3418/g, '#2a1206');
const schets = R(-45, -34, 96, 74, '#2a1608', 'none', 0, 3).replace('/>', ' opacity=".4"/>')
  + R(-48, -37, 96, 74, '#5e3517', '#180c04', 3, 3) + R(-43.4, -32.4, 86.8, 64.8, 'none', '#a06a34', 2.2, 1)
  + P('M-40 -29H40V29H-40Z', '#e0bb74', '#241204', 2) + P('M-40 -29H-24Q-27 -17 -40 -15Z M40 29H21Q25 18 40 14Z', '#c59a50') + L('M0 -28V28', '#c59a50', 1.2)
  + ['oliebol', 'paard', 'spook', 'hengel', 'hoed'].map((id, i) => G(-30.6 + i * 15.4, -4, inked(duck({ ripple: false, body: '#f7c21c' }), 1.3), 0.38) + G(-30.8 + i * 15.4, 14.6, inked(SIGNS[id], 1.3), 0.148)).join('');

// Torn off the sheet of the ghost, right through one of its eyes. Line for line the strip on its card, in the units of that card
// (the corner of the brass fitting is at 212,44); it hangs on the fitting of the chest, and the point goes through it.
const STRIP = 'M172 44L196 34L214 42L238 30L262 40L302 32L296 58L303 74L297 86L291 109L319 129L290 156L317 182L297 212L303 230L292 246L298 268L278 260L264 284L246 264L228 288L212 268L192 284L178 266Q184 236 172 206Q160 172 172 136Q182 100 170 72Q168 56 172 44Z';
const lap = G(-51.6, -11.4, G(14, 12, P(STRIP, '#120c10').replace('/>', ' opacity=".3"/>')) + P(STRIP, '#f7f4ee') + P('M192 62Q188 150 203 272L211 272L219 276Q202 160 204 56ZM250 40Q238 110 246 150Q236 210 247 264L257 273Q246 214 256 152Q248 106 262 42Z', '#e8e4ee') + L(STRIP, '#625a75', 11)
  + P('M297 86L291 109L319 129L290 156L317 182L297 212C268 212 250 184 250 149C250 114 268 86 297 86Z', '#241d33') + L('M297 86L291 109L319 129L290 156L317 182L297 212', '#625a75', 11)
  + P('M174 66Q198 58 226 72Q200 92 174 66Z', '#4b4460') + L('M206 84Q216 104 213 134M194 84Q185 100 186 122M218 74Q234 82 246 98', '#b3acc4', 7) + P('M182 70L203 34L218 72Q199 82 182 70Z', '#dcb04c', '#6a4a14', 8), 0.215);

// ---- the fair at dusk ---------------------------------------------------------------------------------------------
// What Sjaak wants, on the front of the prize stall.
const sign = G(368, 853, R(-49, -20, 100, 42, '#3a1a14', 'none', 0, 4).replace('/>', ' opacity=".3"/>') + R(-50, -21, 100, 42, '#f3e2b4', '#7a4a26', 3, 4)
  + paint('IK KOOP', -9.6, -9.2, 11, 55, 2.5, '#7a241f') + paint('OUDE BOEKEN', 0, 9.4, 11, 88, 2.5, '#7a241f')
  + G(34, -9.6, P('M-9 -5.6Q-4 -7.6 0 -5Q4 -7.6 9 -5.6V5Q4 3 0 5.6Q-4 3 -9 5Z', '#fffaf0', '#5a3a22', 1.8) + L('M0 -5V5.4', '#5a3a22', 1.4)) + E(-45.4, -16.4, 1.6, 1.6, '#5a3a22') + E(45.4, -16.4, 1.6, 1.6, '#5a3a22'), 1, -1.5);

// Milo in his booth: the boy of the room with ear muffs round his neck and a pencil behind his ear.
const milo = L('M474.6 642Q472.6 635.4 477.6 633.6 M499.4 642Q501.4 635.4 496.4 633.6', '#3b3a4a', 3.6) + L('M474.8 641Q473.6 636 477 634.4 M499.2 641Q500.4 636 497 634.4', '#7d7b92', 1.4) + [[475, 646], [499, 646]].map(([x, y]) => E(x, y, 5.8, 6.4, '#3a9a94', '#1b5450', 1.6) + L(`M${x - 2} ${y - 2.6}q1.6 1.6 0 3.4M${x + 2} ${y - 1}q-1.4 1.8 .4 3.4`, '#7cc9c2', 1.1)).join('')
  + G(500.8, 617, P('M-1.9 -9H1.9V7L0 11.4L-1.9 7Z', '#f0c23c', '#5a3a12', 1.3) + R(-1.9, -11.4, 3.8, 3.4, '#e593a8', '#5a3a12', 1) + P('M-0.8 9.4H0.8L0 11.4Z', '#2a1a20'), 1, 28);

// The sixth duck. Its own outline is as thin as that of the others: a dark line round it keeps it off the rim. The water
// under it is so faint because it would be part of the dark picture in the tray otherwise.
const BODY = duck().match(/d="(M-18 [^"]+)"/)?.[1] || '';
const eend = `<g transform="scale(1.05)">${E(0, 4, 24, 7.4, '#dff3f7', 'none', 0, faint(0.31))}${P(BODY, 'none', '#5a3a08', 4.2)}${duck({ ring: false, lock: true, note: true, ripple: false })}</g>`;

// The pile is fresh. The steam of the room comes and goes and is as light as the wall behind it; this stays.
const WISP = 'M0 0C-10 -8 -10 -17 -1 -24C7 -31 7 -39 0 -44C-6 -48 -12.6 -43 -9.6 -37.6C-7.4 -34.4 -3 -36.6 -4 -40';
const wisp = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${L(WISP, '#8597b6', 7.4)}${L(WISP, '#fff', 4.2)}</g>`;
const steam = wisp(1226, 718, 1, 0.94) + wisp(1262, 708, -0.96, 0.8) + wisp(1300, 718, 1, 0.94);

// A suitcase that does not close any more. The sleeve is of the shirt he wears.
const grip = 'M-8 -14V-18Q-8 -21 -5 -21H5Q8 -21 8 -18V-14';
const koffer = E(3, 18, 33, 4, '#140f26', 'none', 0, faint(0.35)) + L(grip, '#2c170a', 5) + L(grip, '#8a5a32', 2)
  + P('M20 -9Q30 -13 33.4 -4Q35.4 3 34.4 9L25 10Q25 4 23.4 0Q22 -3 18 -2Z', '#6f97c8', '#2c4668', 2) + L('M27 -7.4Q30.4 -2 29.8 5', '#4c74a8', 1.6) + P('M24 9.4L35.4 8.4L36 13.4L24.6 14.6Z', '#fbf4e4', '#2c4668', 1.6)
  + P('M-25 -2H25V12.6Q25 17 20.6 17H-20.6Q-25 17 -25 12.6Z', '#935a33', '#3b1f0d', 2.4) + P('M-24.6 -3Q-14 -7 -4 -4.4T24.6 -5V1.4Q0 4 -24.6 1.4Z', '#fbf4e4', '#8f7f62', 1.4)
  + P('M-26 -3V-9Q-26 -13.6 -21 -14.2Q0 -18 21 -14.6Q26 -13.8 26 -9.6V-6.4Q0 -0.6 -26 -3Z', '#a5673a', '#3b1f0d', 2.4) + L('M-9 -13.2Q6 -14.8 20 -12', '#c99260', 1.8)
  + P('M-26 -7.6V-9Q-26 -13.6 -20.6 -14.2Q-20.6 -8.6 -26 -7.6ZM26 -8V-9.6Q26 -13.8 20.6 -14.6Q20.6 -9 26 -8ZM-25 11V12.6Q-25 17 -19.6 17Q-19.6 12 -25 11ZM25 11V12.6Q25 17 19.6 17Q19.6 12 25 11Z', '#c99a5c', '#3b1f0d', 1.6)
  + P('M-17.6 -15H-11V17H-17.6Z', '#5a2f18', '#2c170a', 1.8) + R(-19.4, 0, 10, 7.4, 'none', GOLD, 2.2, 1.4)
  + L('M5 -19.6Q14 -15 5 -5', '#f0dfb4', 1.6) + G(6, 4.4, P('M-13 -7H13V-2.4A2.5 2.5 0 0 0 13 2.4V7H-13V2.4A2.5 2.5 0 0 0 -13 -2.4Z', '#fbf1d6', '#5a3a22', 1.7) + paint('MILO', 0, 0, 6.6, 15.4, 1.6, '#2b3a66'), 1, 5);

// ---- Oma's living room --------------------------------------------------------------------------------------------
// Hung as on the photos: `shelf` in eendteveel-vormen.js.
const rack = R(1368, 428, 212, 9, WOOD, '#3a1e0c', 2, 3) + RACK.map((id, i) => G(1388 + i * 43, 436.4, hook + G(0, id === 'veer' || id === 'regen' ? -3 : 3, HATS[id]), 0.56)).join('');
const stub = E(1435, 370, 17, 17, 'url(#kerstkamer-lampglow)') + G(1435, 391, candle(24), 0.58);      // the glow of the two candles on the mantelpiece

// ---- the fair again, under the snow -------------------------------------------------------------------------------
// Snow on an edge that runs from left to right through pts: t thick on top (thin at both ends), and hanging down between the
// points, each time as deep as `deep` says.
function cap(pts, t, deep) {
  const k = pts.length - 1, up = pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(k, i + 1)], l = Math.hypot(bx - ax, by - ay), f = t * Math.min(1, 0.45 + Math.min(i, k - i) * 0.4);
    return [x + (by - ay) / l * f, y - (bx - ax) / l * f];
  });
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}Q${n(up[0][0] - 3)} ${n(up[0][1])} ${n((up[0][0] + up[1][0]) / 2)} ${n((up[0][1] + up[1][1]) / 2)}`;
  for (let i = 1; i < k; i++) d += `Q${n(up[i][0])} ${n(up[i][1])} ${n((up[i][0] + up[i + 1][0]) / 2)} ${n((up[i][1] + up[i + 1][1]) / 2)}`;
  d += `Q${n(up[k][0] + 3)} ${n(up[k][1])} ${n(pts[k][0])} ${n(pts[k][1])}`;
  for (let i = k; i > 0; i--) {
    const [ax, ay] = pts[i], [bx, by] = pts[i - 1], l = Math.hypot(bx - ax, by - ay), q = 2 * deep[i % deep.length];
    const mx = (ax + bx) / 2 + (by - ay) / l * q, my = (ay + by) / 2 - (bx - ax) / l * q;
    d += `Q${n(mx)} ${n(my)} ${n(bx)} ${n(by)}`;
  }
  return P(`${d}Z`, SNOW, SNOW_D, 2.2);
}
// Points on a curve (one control point), from a to b.
const curve = ([ax, ay], [cx, cy], [bx, by], k) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return [(1 - t) ** 2 * ax + 2 * t * (1 - t) * cx + t * t * bx, (1 - t) ** 2 * ay + 2 * t * (1 - t) * cy + t * t * by]; });
const level = (x0, x1, y, step) => { const s = []; for (let x = x0; x <= x1 + 1; x += step) s.push([x, y]); return s; };

// What stands or hangs in front of the snow comes back over it, straight from the drawing of the room: so the snow ends exactly
// at its outline. The shadows there are made for dark cobbles; on snow they are blue. Should that drawing ever change so that a
// piece is not found, then no snow falls on the square: nobody may get lost under it.
let lost = false;
const part = (a, b) => { const i = FAIR.background.indexOf(a), k = FAIR.background.indexOf(b, i + 1); if (i < 0 || k < 0) lost = true; return lost ? '' : FAIR.background.slice(i, k); };
const standing = (a, b) => part(a, b).replace(/fill="#140f26" opacity="[\d.]+"/g, 'fill="#aebbdc"');

// The merry-go-round, the two awnings (round a warm bulb it melts), the wagon, the booth, the board of the ghost train, the
// helter-skelter, the chair swing and the high striker; then the flags and the lamps that hang in front of those.
const caps = cap([...curve([512, 446], [656, 388], [800, 276], 9), ...curve([800, 276], [944, 388], [1088, 446], 9).slice(1)], 9, [5, 8, 6, 9])
  + cap(level(14, 440, 391, 30), 11, [5, 7, 4, 6]) + cap(level(1180, 1592, 431, 29), 11, [6, 4, 7, 5])
  + cap([[1203, 262], ...curve([1206, 255], [1224, 223], [1300, 222], 3), [1350, 222], [1400, 222], [1450, 222], ...curve([1500, 222], [1576, 223], [1598, 258], 3)], 12, [6, 9, 5, 7])
  + cap([...curve([434, 566], [452, 552], [487, 512], 3), ...curve([487, 512], [522, 552], [540, 566], 3).slice(1)], 8, [4, 6])
  + cap(level(30, 339, 187, 28), 8, [3, 5, 2.6, 4]) + cap([...curve([462, 254], [474, 222], [503, 200], 3), ...curve([503, 200], [532, 222], [544, 254], 3).slice(1)], 6, [4, 6])
  + cap(curve([984, 312], [1046, 236], [1108, 312], 8), 6, [4, 6, 3]) + [[1003, 242], [980, 318], [642, 351], [605, 281], [597, 202], [995, 163]].map(([x, y]) => { const d = `M${x - 13} ${y + 10}Q${x} ${y - 1} ${x + 13} ${y + 10}`; return L(d, SNOW_D, 7) + L(d, SNOW, 4); }).join('') + cap([...curve([1102, 254], [1102, 214], [1128, 214], 5).slice(1), ...curve([1128, 214], [1154, 214], [1154, 254], 5).slice(1, 5)], 6, [3, 4])
  + part('<path d="M-10 78 Q', '<path d="M424 130 Q') + part('<path d="M424 160 Q', '<path d="M1040 300 Q')
  + L('M1040 300Q1068.3 286.1 1096.6 260', '#2a2140', 2.4) + part('<rect x="1056.7" y="288.8"', '<rect x="1096.1"');

const blind = R(456, 594, 62, 68, '#e7d3a4', GOLD_D, 3, 6) + L('M462 612H512 M462 628H512 M462 644H512', '#cdb27c', 1.6) + R(453, 591, 68, 8, WOOD, WOOD_D, 2.2, 3) + R(458, 652, 58, 6, WOOD, WOOD_D, 1.8, 2)
  + paint('DICHT', 487, 627, 14, 45, 3.6, '#7a241f') + L('M487 658V666', '#5a3a22', 1.6) + E(487, 669, 3, 3, 'none', '#5a3a22', 1.8);

// Snow on a visitor of kermis.js, `person(x, y, { s })`; the scene rounds s to one decimal. The bobble of a hat comes out on
// top. arms: 1 left, -1 right.
const onHat = (w) => P('M-25.6 -178.6Q-27 -184 -23.6 -190Q-16.6 -203.6 0 -204Q16.6 -203.6 23.6 -190Q27 -184 25.6 -178.6Q21.6 -174.6 17 -179.6Q13 -184.4 8.4 -181.6Q4 -177.4 -.4 -182.4Q-5 -187 -9.4 -182Q-13.4 -176.6 -17.6 -181Q-21.6 -174.8 -25.6 -178.6Z', SNOW, SNOW_D, w)
  + E(0, -203, 7, 7, CREAM, '#2a1a20', 1.6) + P('M-7.6 -204.4Q-7 -212.4 0 -212.6Q7 -212.4 7.6 -204.4Q4.6 -201.6 2.2 -205Q0 -207.6 -2.4 -204.6Q-5 -201.8 -7.6 -204.4Z', SNOW, SNOW_D, w);
const onHair = (w) => P('M-20.6 -178Q-20 -185 -15 -188.6Q-8 -192.8 0 -192.4Q8 -192.8 15 -188.6Q20 -185 20.6 -178Q17 -175 13.4 -180.4Q10 -185.4 6 -183.6Q2 -180 -2 -183.4Q-6.4 -186 -10 -180.4Q-13.6 -175 -20.6 -178Z', SNOW, SNOW_D, w);
const onBack = (w) => P('M-21 -170Q-21.6 -178 -16 -183.6Q-9 -190 0 -190Q9 -190 16 -183.6Q21.6 -178 21 -170Q17.4 -165.6 13 -171Q8.6 -176.6 4.2 -172.4Q0 -168 -4.4 -173Q-9 -178 -13 -171.6Q-17 -165.6 -21 -170Z', SNOW, SNOW_D, w);
const SHOULDER = 'M-18.6 -139.6Q-29 -139.8 -35.2 -131Q-39.8 -124 -39.8 -117Q-37.8 -112.8 -35.2 -116.8Q-33.6 -125.4 -27.4 -129.4Q-23 -132.2 -18.6 -132.4Z';
const snowed = (x, y, s, head, arms) => `<g transform="translate(${x} ${y}) scale(${s})">${arms.map((k) => `<g transform="scale(${k} 1)">${P(SHOULDER, SNOW, SNOW_D, n(1.7 / s))}</g>`).join('')}${head(n(2 / s))}</g>`;
// On a ball with its middle at (x, y).
const lump = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r})">${P('M-.9 -.34Q-1 -.62 -.76 -.84Q-.42 -1.2 0 -1.2Q.42 -1.2 .76 -.84Q1 -.62 .9 -.34Q.7 -.12 .5 -.36Q.3 -.62 .08 -.42Q-.12 -.2 -.32 -.44Q-.54 -.66 -.7 -.34Q-.8 -.2 -.9 -.34Z', SNOW, SNOW_D, (2 / r).toFixed(3))}</g>`;

// The square, up to the walls: left of the prize stall and behind the merry-go-round, further away and darker; then what lies in
// the light of the lamps.
const far = P('M-10 620H8.8V798.5Q6.5 799 6.5 802V812Q6.5 815 8.8 815.5V900H-10ZM531.4 616Q540 608 548.4 613V620L546.6 628Q545.4 637 546 644L548.6 648.6V704.5H537Q532 704.5 531.4 710ZM531.4 722Q532 727.6 537 727.6H538.6V743.4A5.8 5.8 0 0 0 538.6 754.6V772.8H531.4ZM1057.6 618Q1068 605 1082 611Q1096 602 1108.5 612V800H1077.2V772.8H1061.5V754.4A5.8 5.8 0 0 0 1061.5 743.6V727.5H1064Q1069.5 727.5 1069.5 722V710Q1069.5 704.5 1064 704.5H1051.5V645.4L1056.6 643.9Q1060.8 642 1060.2 634Z'
  + 'M1147.5 612Q1160 604 1171 611V666.7Q1164.8 666.7 1164.8 672V688Q1164.8 693.2 1171 693.2V699Q1163 699 1163 704V716.7L1147.5 748ZM1153.5 753.3L1163 733.6V737Q1163 741 1167 741H1178.8V770.6Q1170.5 770.6 1170.5 776V783Q1170.5 787.5 1178.8 787.5V800H1158.8L1165.7 768.5H1147.5V755.1A4 4 0 0 0 1153.5 753.9ZM1595.2 620H1610V900H1595.2V863L1597 849H1595.2V787.5Q1597.5 787 1597.5 784V774Q1597.5 771 1595.2 770.5Z', '#a9b7da')
  + L('M531.4 616Q540 608 548.4 613M1057.6 618Q1068 605 1082 611Q1096 602 1108.5 612M1147.5 612Q1160 604 1171 611', SNOW_D, 2) + L('M1064 660q9 -5 18 0 M1088 690q8 -4 16 0 M1151 656q6 -4 12 0 M534 668q5 -4 10 0', '#93a3cc', 2);
const field = P('M-10 893.2H443.2V815.5Q445.5 815 445.5 812V793.5H531.4V789.2H1077.2L1092.4 792L1097.2 797.5H1159.2L1161 790H1178.8V895.2H1595.2V880H1610V1010H-10Z', SNOW_S)
  + [[-40, 480, 893.2, 50], [532, 1092, 789.2, 56], [1130, 1640, 895.2, 50]].map(([a, b, y, h]) => P(`M${a} ${y}A${(b - a) / 2} ${h} 0 0 0 ${b} ${y}Z`, '#ecf1f9')).join('');
const dents = [[640, 824, 26], [667, 827, 20], [652, 835, 22], [790, 818, 22], [816, 820, 26], [1136, 826, 24], [1158, 829, 16], [240, 932, 22], [264, 934, 24], [1330, 926, 24], [1356, 929, 20], [1342, 937, 22]]
  .map(([x, y, w]) => P(`M${x - w / 2} ${y}Q${x - w * 0.46} ${n(y - w * 0.24)} ${x} ${n(y - w * 0.24)}T${x + w / 2} ${y}Q${x + w * 0.4} ${n(y + w * 0.13)} ${x} ${n(y + w * 0.13)}T${x - w / 2} ${y}Z`, '#c5d1e9')).join('')
  + L('M596 812q9 -5 18 0 M716 838q9 -5 18 0 M756 808q7 -4 14 0 M900 806q8 -4 16 0 M980 812q8 -4 16 0 M1142 852q7 -4 14 0 M296 928q9 -4 18 0 M184 938q8 -4 16 0 M396 940q9 -5 18 0 M462 914q9 -5 18 0 M1180 934q8 -4 16 0 M1262 922q9 -5 18 0 M1398 940q8 -4 16 0 M1588 926q7 -4 14 0', '#b4c1df', 2);
const heap = (x0, x1, y, k) => { const w = (x1 - x0) / k; let d = `M${x0} ${y}`; for (let i = 0; i < k; i++) d += `Q${n(x0 + w * (i + 0.5))} ${y - [15, 21, 12, 18, 24][(i + k) % 5]} ${n(x0 + w * (i + 1))} ${i === k - 1 ? y : y - 3}`; return P(`${d}Q${(x0 + x1) / 2} ${y + Math.min(14, (x1 - x0) / 8)} ${x0} ${y}Z`, SNOW) + L(d, SNOW_D, 2); };

// Snow on the round rim of the pond (outside 178 by 46, inside 158 by 36), from one place to another: 40 steps for the whole
// round, 0 is on the right and 10 in front. The back half lies behind the ducks, the front half over everything. The line runs
// through the middles of the points, so that where the halves overlap they are the same.
const ring = (a, b, rx, ry, cy, wave) => Array.from({ length: b - a + 1 }, (_, i) => { const w = wave[(a + i + 40) % 40 % wave.length], r = (a + i) * Math.PI / 20; return [690 + (rx + w * 0.4) * Math.cos(r), cy + (ry + w) * Math.sin(r)]; });
const soft = (pts) => pts.slice(1).map(([x, y], i) => { const [a, b] = pts[i]; return `${i ? `Q${n(a)} ${n(b)} ` : ''}${n((a + x) / 2)} ${n((b + y) / 2)}`; }).join('');
const rim = (a, b) => { const out = ring(a, b, 179, 46, 889, [3, 6, 2, 8, 3, 5]), inn = ring(a, b, 159, 34, 891, [-2, -5, -3, -4, -1]);
  return P(`M${soft(out)}L${soft([...inn].reverse())}Z`, SNOW) + L(`M${soft(out)}M${soft(inn)}`, SNOW_D, 2.2); };

// Back to front: the square, heaps against the walls, the visitors, the pond, the table, the corners, and a drift in front in
// which it all stands with its feet.
const ground = far + field + dents + heap(556, 1045, 793, 9) + heap(62, 442, 897, 7) + heap(1161, 1406, 898, 5) + heap(1424, 1612, 898, 4) + heap(1114, 1178, 801, 2)
  + P('M1181 852H1192V872H1181Z', GOLD) + L('M1180 852V872M1193 852V872', GOLD_D, 2.4) + L('M1196 852V872', GOLD, 3)
  + standing('<g transform="translate(1086 884)', '<path d="M575 781') + snowed(494, 884, 1, onHat, [1, -1]) + snowed(544, 878, 0.6, onHat, [1, -1]) + snowed(1086, 884, 0.9, onHair, [1])
  + standing('<ellipse cx="690" cy="962"', '<g transform="translate(588 890)') + rim(19, 41) + part('<g transform="translate(588 890)', '<ellipse cx="980" cy="970"')
  + standing('<ellipse cx="980" cy="970"', '<g transform="translate(1090 992)') + cap(level(884, 1080, 863, 28), 6, [3, 5, 2, 4])
  + standing('<ellipse cx="90" cy="992"', '<g transform="translate(196 902)') + lump(122, 939, 17)
  + cap(level(212, 368, 908, 26), 6, [2, 3, 1.6]) + cap(level(212, 368, 940, 26), 6, [2, 1.4, 3]) + cap(level(1440, 1572, 912, 22), 7, [3, 5, 2.4]) + cap(level(101, 161, 956, 20), 6, [2, 3])
  + P('M1099 905Q1098 890 1129 888Q1160 890 1159 905Q1155 914 1148 911Q1142 918 1134 914Q1126 920 1118 914Q1108 917 1099 905Z', SNOW, SNOW_D, 2)
  + P('M-10 1010V964Q30 978 90 977Q150 982 200 968Q250 966 292 975Q350 978 400 960Q460 940 514 938A178 44 0 0 0 866 938Q880 948 900 962Q940 975 990 973Q1060 973 1096 962Q1130 968 1160 962Q1190 948 1250 948Q1330 950 1390 968Q1450 982 1520 981Q1570 978 1610 956V1010Z', SNOW, SNOW_D, 2.2)
  + P('M-10 1010V992Q60 984 130 996T280 990Q380 982 470 978Q560 1000 690 1000Q820 1000 900 984Q1000 990 1090 984Q1180 972 1270 974Q1380 984 1470 996Q1560 996 1610 984V1010Z', SNOW_S);

// Hanging still in the air: the players look for things here. None on a face, and none on the horse.
const AVOID = [[676, 612, 76], [494, 730, 30], [544, 778, 22], [1086, 735, 30], [487, 627, 36], [1132, 742, 16], [342, 853, 34], [394, 853, 34]];
const flakes = Array.from({ length: 72 }, (_, i) => [n((i * 0.7548777 + 0.31) % 1 * 1590 + 5), n((i * 0.5698403 + 0.12) % 1 * (i % 3 ? 930 : 420) + 10), [2.6, 3.8, 3, 4.8, 3.2][i % 5]]).filter(([x, y]) => AVOID.every(([a, b, r]) => Math.hypot(x - a, y - b) > r)).map(([x, y, r]) => E(x, y, r, r, '#fff')).join('');
// On the rim of the pond, and on whatever stands in front.
const front = rim(-1, 21) + cap(level(320, 356, 920, 12), 5, [2, 1.4]) + P('M1078.6 846Q1079 839.4 1090 839.2Q1101 839.4 1101.4 846Q1096 850.6 1090 848.6Q1084 851 1078.6 846Z', SNOW, SNOW_D, 1.8)
  + lump(166, 925, 15) + lump(82, 963, 14) + lump(1192, 902, 13) + snowed(398, 1076, 0.9, onHat, [1, -1]) + snowed(1224, 1070, 1, onBack, [1, -1]) + snowed(1300, 1062, 0.6, onHat, [1, -1]);

// The brown horse on which Pip sat: line for line the one of the room, down to where its saddle begins. The last shape is not
// to be seen: the question names its green cloth, so a tap on that counts too.
const COATS = ['#c98a55', '#70421f'];
const paard = G(34, 50, P('M-11 -10.4L-22 -6L-40 -44Q-44 -56 -30 -56L-20 -52L-6 -22.4L-10.8 -21.4Z', COATS[0]) + L('M-11.4 -10.2L-22 -6L-40 -44Q-44 -56 -30 -56L-20 -52L-6.6 -23.4', COATS[1], 2.6)
  + P('M-30 -54Q-48 -58 -64 -38Q-66 -26 -54 -28L-34 -38Z', COATS[0], COATS[1], 2.6) + P('M-36 -55l2 -13 8 11', COATS[0], COATS[1], 2) + E(-44, -44, 2.6, 2.6, '#2a1a20') + L('M-58 -36L-44 -30M-52 -46L-44 -30L-30 -30L-11.6 -20.8', RED, 2.6)
  + mane(CREAM, 3) + P('M-10 -20Q8 -28 26 -20L30 8Q10 18 -12 10Z', '#000').replace('/>', ' fill-opacity="0"/>'), 1.1);

// ---- the photo of 17:00 -------------------------------------------------------------------------------------------
// Whoever stands beside the camera, in the glass of the big mirror (ellipse 800,548, 27.5 by 35.5): line for line the one on the
// card (`inGlass` in eendteveel-kaarten.js), with less in it. The awning hangs over the top, so its edge and two knobs come along.
const GLASS = '<clipPath id="et-glas"><ellipse rx="27.6" ry="35.6"/></clipPath><clipPath id="et-onder"><path d="M-42 60V-55Q-36 -29 -21 -29Q-6 -29 0 -55Q6.4 -29 21.4 -29Q36.4 -29 42.4 -55V60Z"/></clipPath>';
const drop = (x, y) => G(x, y, P('M0 -5Q3.8 0 3.3 2.2A3.3 3.3 0 0 1 -3.3 2.2Q-3.8 0 0 -5Z', '#f2fbfd', '#22586a', 1.3));
const someone = P('M-31 48L-25.6 -4Q-26 -21 -14 -27L-9 -34H1L6 -28.6Q13.4 -26 12 -15L6.4 2L8 48Z', COAT[0], COAT[1], 1.8) + L('M-16.4 -6Q-18 14 -17 40M2.6 -27Q0 -4 .6 40', COAT[1], 1.3)
  // the arm he had in the water
  + G(12, 3.4, P('M-4.8 -2L-5.6 8V14A1.4 1.4 0 0 0 -2.8 14V15.6A1.4 1.4 0 0 0 0 15.6V15A1.4 1.4 0 0 0 2.8 15V13A1.3 1.3 0 0 0 5.4 13V7L8 10.4A1.4 1.4 0 0 0 10.2 8.6L6 1.4L4.8 -2Z', '#f0c49c', '#8a5638', 1.5), 1.02, 27)
  + P('M6 -29.4Q21.6 -27 26.8 -14Q29 -6 24 -1.4L16.8 8L6.4 0L13 -7.6Q11 -12.6 6 -15Z', COAT[0], COAT[1], 1.8) + P('M27.4 -12Q28.6 -5.6 24 -1.4L16.8 8L6.4 0L13 -7.6Q20 -13.4 27.4 -12Z', '#26121e', COAT[1], 1.5)
  + G(-13, -31, scarfEnd(11.8, 50, 5), 1, 3) + ['M-19 -36L-7.6 -29.2V-50H-19Z', 'M-7.6 -29.2H-1.4V-50H-7.6Z', 'M-1.4 -29.2L10 -36V-50H-1.4Z'].map((d, i) => P(d, SCARF[i % 2])).join('') + L('M-19 -36Q-14 -31.6 -7.6 -29.2Q-4.5 -28.4 -1.4 -29.2Q5 -31.6 10 -36', COAT[1], 1.5)
  + drop(-1.6, 27) + drop(9.6, 25.4) + drop(19.6, 14.6);
const mirror = `<g transform="translate(800 548)">${GLASS}<g clip-path="url(#et-glas)"><g clip-path="url(#et-onder)">${E(0, 0, 28, 36, '#cfe4ee')}${someone}${L('M-23.4 3Q-23.6 -8 -19.6 -17', '#fff', 2.4)}</g></g></g>` + [779, 821.4].map((x) => E(x, 521, 4, 4, GOLD, GOLD_D, 1)).join('');

// He keeps his balance with his wings, so the folded one is left out of his drawing.
const WING = P('M6 -4Q-2 -26 -24 -33Q-22 -28 -19 -25Q-28 -27 -34 -25Q-29 -20 -24 -18Q-32 -17 -36 -13Q-26 -9 -20 -8Q-26 -5 -28 -1Q-12 6 4 6Z', '#1b2b45', '#090d14', 2.2) + P('M-3 -14Q-12 -24 -22 -30Q-19 -25 -15 -20Q-24 -24 -30 -23.6Q-24 -18 -14 -14Q-24 -15 -31 -13Q-20 -9 -8 -8Z', '#2491a0') + P('M4 -4Q0 -13 -7 -13Q-12 -10 -10 -4Q-4 2 3 1Z', '#fbf8f0');
const FOLDED = ['M11 -5 C16 3', 'M9 -4 C12 1', 'M-4 9 C-10 12', 'M4 9 C-1 12'];
const pip = G(722, 601, `<g transform="scale(-.725 .725)">${G(12, -6, WING, 0.8, 34)}${PIP_SVG.split('\n').filter((l) => !FOLDED.some((d) => l.includes(d))).join('')}${G(1, 1, WING)}</g>`);

export const DEFS = { zolder: '', kermis: '', kamer: '', kermislaat: '' };
export const UNDER = { zolder: '', kermis: sign + milo + steam, kamer: rack + stub, kermislaat: sign + blind + caps + (lost ? '' : ground) };
export const OVER = { kermislaat: front + flakes };
export const TRACES = { doos, schets, lap, eend, koffer, boek: G(0, 31, bookBack(30, 61)), paard };
export const FLIP = { fotos: ['', G(640, 868, eend) + pip + mirror] };
