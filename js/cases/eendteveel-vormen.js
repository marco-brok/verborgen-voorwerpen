// Zaak 2, the shapes that come back in more than one drawing. DATA ONLY: SVG strings, no DOM, no defs, no ids.
//
// The drawings are evidence: what the player has to recognise is drawn HERE, once, and used everywhere else. The lock of
// hair is the mane of `horse()` in js/scenes/kermis.js to the letter, and the duck is `duck()` from the same file.

const O = 'stroke-linejoin="round" stroke-linecap="round"';
export const P = (d, fill = 'none', stroke = 'none', w = 2) => `<path d="${d}" fill="${fill}"${stroke === 'none' ? '' : ` stroke="${stroke}" stroke-width="${w}" ${O}`}/>`;
export const L = (d, stroke, w = 2) => P(d, 'none', stroke, w);
export const R = (x, y, w, h, fill, stroke = 'none', sw = 2, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${stroke === 'none' ? '' : ` stroke="${stroke}" stroke-width="${sw}" ${O}`}/>`;
export const E = (x, y, rx, ry, fill, stroke = 'none', w = 2, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${stroke === 'none' ? '' : ` stroke="${stroke}" stroke-width="${w}"`} ${more}/>`;
export const G = (x, y, inner, s = 1, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${s === 1 ? '' : ` scale(${s})`}">${inner}</g>`;

export const INK = '#2a1a20';
export const SCARF = ['#2f5f9e', '#f6e9cc'];      // broad stripes, for whoever wears it
export const COAT = ['#51323f', '#2e1a22'];       // the two who have that scarf have this coat too

// ---- the lock of hair -------------------------------------------------------------------------------------
export const MANE = 'M-26 -58 Q-6 -52 -6 -34 Q0 -24 4 -18 Q-12 -20 -16 -30 Q-22 -34 -20 -44Z';
export const mane = (fill = '#f4e6c6', w = 2) => P(MANE, fill, INK, w);

// ---- a paper label: string through the hole, a torn side, a clock with both hands on twelve ----------------
// Middle at (0,0), 100 wide and 62 high. The cards write their own words on it and count on this order: paper, hole, clock.
export const label = () => P('M-50 -24 L-38 -31 H42 L50 -20 L45 -11 L51 -2 L45 8 L50 18 L43 31 H-38 L-50 24Z', '#fbf1d6', '#8a6a3c', 2.6)
  + E(-43, 0, 3.2, 3.2, '#8a6a3c')
  + E(2, 0, 22, 22, '#fffdf4', '#5a3a22', 3.4) + [0, 90, 180, 270].map((a) => `<path d="M2 -18.6v4" stroke="#5a3a22" stroke-width="2.6" stroke-linecap="round" transform="rotate(${a} 2 0)"/>`).join('')
  + L('M2 1V-9.2', '#5a3a22', 5) + L('M2 1V-14.5', '#5a3a22', 2.6) + E(2, 0, 2.6, 2.6, '#5a3a22');

// ---- a duck of the pond ------------------------------------------------------------------------------------
// The water line goes through (0,0); it looks to the left. ring: to catch it by. mane: the sixth one. note: the label over its
// neck, so only the top and the tip of the lock show. grain: wood, for the large pictures. ripple: false when it is not in the water.
export function duck({ ring = true, lock = false, note = false, grain = false, ripple = true, body = '#f2c53d' } = {}) {
  return (ripple ? E(0, 4, 23, 7, '#bfe7ef', 'none', 0, 'opacity=".45"') : '')
    + P('M-18 -6 Q-20 8 -2 8 Q18 8 18 -5 L8 -3 Q12 -20 0 -20 Q-11 -20 -8 -6 Q-13 -5 -18 -6Z', body, '#9a6c10', 2)
    + (grain ? L('M-13 1 Q-2 5 13 0 M-9 5 Q0 7 9 4.6 M-4.6 -17 Q0 -18.6 3.6 -16.4 M-6 -9 Q-1 -11 5 -8.6 M-15 -3 Q-10 -1.6 -5 -2.4', '#c08f24', 0.7) : '')
    + P('M-8 -15 l-9 3 8 3z', '#e8762a', '#8a3a0a', 1) + E(-2, -14, 1.7, 1.7, '#2a1a10') + L('M1 -2 q7 4 12 -2', '#9a6c10', 1.6)
    + (ring ? E(6, -20, 3, 3, 'none', '#c9ccd6', 1.6) : '')
    + (lock ? G(12.6, 9.2, mane('#f4e6c6', 2.4), 0.55) : '')
    + (note ? L('M-4 -8 Q3 -3 8 -8', '#8a6a3c', 1) + G(8.5, -8.3, label(), 0.17, 10) : '');
}

// ---- the scarf ---------------------------------------------------------------------------------------------
// A hanging end: its top left at (0,0), w wide, h long, n broad stripes across it and a fringe.
export function scarfEnd(w, h, n = 5, edge = INK) {
  const s = h / n;
  return Array.from({ length: n }, (_, i) => R(0, +(i * s).toFixed(1), w, +(s + 0.4).toFixed(1), SCARF[i % 2])).join('')
    + R(0, 0, w, h, 'none', edge, w * 0.07) + Array.from({ length: 5 }, (_, i) => L(`M${(w * (0.1 + i * 0.2)).toFixed(1)} ${h}v${(w * 0.28).toFixed(1)}`, i % 2 ? SCARF[1] : SCARF[0], w * 0.09)).join('');
}

// ---- what hangs on the coat rack ------------------------------------------------------------------------------
// The hook is at (0,0) and everything hangs down from it: about 62 wide and 84 high. Whoever wears it wears exactly this.
export const HATS = {
  // Bram: a woollen hat with a big ball. Green: the visitors in the fair wear red, blue, yellow and pink ones.
  muts: P('M-29 66 C-32 28 -18 18 0 18 C18 18 32 28 29 66Z', '#4f8a4a', '#24471f', 3) + L('M-24 46 L-14 36 L-5 46 L5 36 L14 46 L24 36', '#f6e9cc', 4)
    + R(-33, 60, 66, 18, '#f6e9cc', '#24471f', 3, 8) + L('M-20 64V74 M-7 64V74 M7 64V74 M20 64V74', '#c9b48a', 2.6) + E(0, 12, 14, 13, '#f6e9cc', '#24471f', 3) + L('M-6 7 Q-2 11 -6 16 M4 5 Q1 11 6 15', '#c9b48a', 2.2),
  // Sjaak: the bowler of his portrait in js/pip.js, with the feather
  veer: P('M-25 58 C-27 20 -12 10 0 10 C12 10 27 20 25 58Z', '#5a3b66', '#38223f', 3) + P('M-25 46 Q0 39 25 46 L25.5 57 Q0 50 -25.5 57Z', '#e8a13a') + E(0, 60, 36, 8, '#5a3b66', '#38223f', 3)
    + P('M17 50 Q26 20 41 16 Q41 36 26 54Z', '#2491a0', '#14606b', 2.4) + L('M21 50 L37 23', '#bfe6ea', 1.8),
  // Floor: the sheet of the ghost, with a strip torn off at one eye
  laken: P('M0 2 C14 6 27 16 28 38 L30 76 Q24 84 18 76 Q12 86 5 77 Q-1 86 -8 77 Q-15 86 -20 76 Q-26 83 -30 75 L-28 38 C-27 16 -14 6 0 2Z', '#f7f4ee', '#8f8a9c', 3)
    + L('M-14 58 Q-12 68 -15 76 M4 56 Q6 66 4 76', '#cbc6d6', 2.4) + E(-11, 34, 7.5, 9.5, '#241d33') + P('M9 24.5 C17 24 20 31 19 37 C18.5 42 14 44 9 43.5 L12 39 L8 35 L12.5 31 L8 28Z', '#241d33') + L('M9 24.5 L8 28 L12.5 31 L8 35 L12 39 L9 43.5', '#8f8a9c', 1.8),
  // Wil: a rain hat with a long back, and the float of a fishing rod hanging from it
  regen: P('M-22 44 C-22 16 -12 10 0 10 C12 10 22 16 22 44Z', '#f0c23c', '#94700f', 3) + L('M0 10V43 M-12 14 Q-14 28 -13 43 M12 14 Q14 28 13 43', '#c79a1e', 2.4)
    + P('M-24 42 Q0 34 24 42 Q36 50 38 72 Q22 58 0 57 Q-14 57 -30 54 Q-30 46 -24 42Z', '#f0c23c', '#94700f', 3)
    + L('M-19 52V62', '#5a3a22', 1.8) + E(-19, 70, 6.5, 8, '#fffdf4', INK, 2.2) + P('M-25.5 70 a6.5 8 0 0 1 13 0Z', '#d9483e', INK, 2.2),
  // Milo: round ear muffs
  oor: L('M-22 52 C-26 -10 26 -10 22 52', '#3b3a4a', 7) + L('M-22 52 C-26 -10 26 -10 22 52', '#7d7b92', 3) + [-22, 22].map((x) => E(x, 60, 14, 16, '#3a9a94', '#1b5450', 3) + L(`M${x - 6} 53 q3 4 0 8 M${x + 4} 51 q-3 4 1 8 M${x - 2} 64 q4 2 6 -1`, '#7cc9c2', 2.2)).join(''),
};
export const hook = P('M-5 -9 h10 v5 h-3 v6 q0 5 -4 5', 'none', '#e2b04a', 3.4);

// ---- the signs under the ducks ------------------------------------------------------------------------------------
// Line drawings of about 90 by 90 around (0,0), as if burnt into wood.
const S = '#5a3418';
const ln = (d, w = 6) => L(d, S, w);
export const SIGNS = {
  oliebol: E(0, 4, 37, 34, 'none', S, 6) + [[-14, -8], [8, -14], [18, 8], [-4, 14], [-20, 14]].map(([x, y], i) => E(x, y, 5, 3.6, S, 'none', 0, `transform="rotate(${i * 40} ${x} ${y})"`)).join('') + ln('M-10 -40 q4 -6 0 -10 M8 -40 q4 -6 0 -10', 4),
  paard: G(43, 44, P('M-22 -6 L-34 -38 M-30 -54 L-20 -52 M-36 -55 l2 -13 8 11', 'none', S, 4.6) + P('M-30 -54 Q-48 -58 -64 -38 Q-66 -26 -54 -28 L-34 -38', 'none', S, 4.6) + E(-44, -44, 2.8, 2.8, S) + P(MANE, S), 1.24),
  spook: ln('M-31 42 Q-37 -42 0 -42 Q37 -42 31 42 L16 30 L5 42 L-6 30 L-17 42Z') + E(-11, -11, 5, 7, S) + E(11, -11, 5, 7, S) + ln('M-9 10 Q0 20 9 10', 5),
  hengel: ln('M-38 42 L22 -40', 7) + ln('M22 -40 Q40 -30 36 6', 3.4) + E(36, 13, 7, 8.5, 'none', S, 5) + ln('M36 22 V32 Q36 43 26 40', 4.4) + E(-22, 20, 8, 8, 'none', S, 5),
  hoed: ln('M-23 18 C-25 -24 -10 -32 0 -32 C10 -32 25 -24 23 18') + ln('M-42 22 Q0 34 42 22 Q36 12 23 14 M-23 14 Q-36 12 -42 22') + ln('M-23 4 Q0 12 23 4', 4.4) + ln('M20 0 Q24 -34 42 -42 Q46 -16 26 4 M24 0 L38 -30', 4.4),
  kaartje: ln('M-42 -26 H42 V-11 A11 11 0 0 0 42 11 V26 H-42 V11 A11 11 0 0 0 -42 -11Z') + `<path d="M14 -20V22" fill="none" stroke="${S}" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="1 9"/>` + ln('M-24 -8 H2 M-24 8 H-6', 5),
};

// ---- the baking book ---------------------------------------------------------------------------------------------
// Its back, as it stands on a shelf: middle of the foot at (0,0). Taller and thicker than any other book there.
export const bookBack = (w = 44, h = 90) => R(-w / 2, -h, w, h, '#8a4a2a', '#46210f', 3, 4) + R(-w / 2 + 3, -h + 9, w - 6, 5, '#e2b04a') + R(-w / 2 + 3, -15, w - 6, 5, '#e2b04a')
  + E(0, -h * 0.68, w * 0.27, w * 0.25, '#c98a3e', '#5a3418', 2.4) + [[-3, -2], [4, 1], [-1, 4]].map(([x, y]) => E(x, -h * 0.68 + y, 1.6, 1.3, '#5a3418')).join('')
  + L(`M${-w / 2 - 1} ${-h * 0.4} H${w / 2 + 1}`, '#f0dfb4', 3.4) + L(`M${w * 0.2} ${-h * 0.4} q6 5 7 11`, '#f0dfb4', 2.4) + G(w * 0.3, -h * 0.17, label(), w / 105, 74);
export const oliebol = (r) => E(0, 0, r, r * 0.92, '#c98a3e', '#6b3d14', r * 0.09) + [[-0.4, -0.2], [0.25, -0.4], [0.5, 0.15], [-0.1, 0.35], [-0.5, 0.4]].map(([x, y]) => E(x * r, y * r, r * 0.12, r * 0.09, '#4a2410')).join('')
  + P(`M${-r * 0.7} ${-r * 0.5} Q${-r * 0.4} ${-r * 1.02} 0 ${-r * 0.92} Q${r * 0.5} ${-r * 0.95} ${r * 0.72} ${-r * 0.5} Q${r * 0.4} ${-r * 0.42} ${r * 0.2} ${-r * 0.6} Q0 ${-r * 0.4} ${-r * 0.25} ${-r * 0.58} Q${-r * 0.5} ${-r * 0.4} ${-r * 0.7} ${-r * 0.5}Z`, '#fffaf0');
export const candle = (h, w = 26) => R(-w / 2, -h, w, h, '#f7ecd2', '#a48a54', 2.6, 5) + P(`M${-w / 2} ${-h + 4} q3 12 7 0 q3 7 6 0Z`, '#e8d8b0') + L(`M0 ${-h}v-6`, '#4a3a2a', 2.4) + P(`M0 ${-h - 24} Q9 ${-h - 12} 0 ${-h - 5} Q-9 ${-h - 12} 0 ${-h - 24}Z`, '#ffb93c', '#d9701c', 2) + P(`M0 ${-h - 16} Q4 ${-h - 10} 0 ${-h - 6} Q-4 ${-h - 10} 0 ${-h - 16}Z`, '#fff3b8');

// ---- a photo of the shelf and the coat rack (0 0 400 300) ------------------------------------------------------------
// candle: its height, 96, 72, 48 or 24. hats: who is inside. book: the baking book stands there. mark: what the photo is known by
// ('vlek' a stain, 'scheur' a tear, 'ezelsoor' a folded corner, 'duim' a thumb before the lens). A photo can be 84 wide on the board,
// so the marks are large, and they lie where nothing hangs on that photo.
export const RACK = ['muts', 'veer', 'laken', 'regen', 'oor'];
export function shelf({ candle: high, hats, book, mark }) {
  const wall = R(0, 0, 400, 300, '#7e2427') + [[40, 60], [120, 30], [200, 60], [280, 30], [360, 60], [80, 150], [240, 150], [0, 215], [160, 215], [320, 215], [80, 285], [240, 285]].map(([x, y]) => P(`M${x} ${y - 17} L${x + 9} ${y} L${x} ${y + 17} L${x - 9} ${y}Z`, '#8e3a30')).join('');
  const row = (x, list) => { let at = x; return list.map(([w, h, c, d]) => { const s = R(at, 138 - h, w, h, c, d, 2.4, 2) + R(at + 2, 138 - h + 9, w - 4, 4, '#dba83c'); at += w; return s; }).join(''); };
  const books = row(112, [[21, 62, '#2b3f63', '#152138'], [24, 72, '#93402f', '#4f1c14'], [22, 66, '#45714f', '#213d29']]) + row(book ? 229 : 183, [[23, 64, '#bd8f38', '#6b4c12'], [25, 60, '#5d3339', '#301519'], [22, 57, '#35614a', '#193225']]);
  const jar = R(338, 98, 36, 40, '#c9a3a4', '#8f9dba', 2.4, 4) + [[348, 110, '#3f8f4a'], [362, 113, '#fff8f0'], [350, 127, '#d8343a'], [364, 128, '#3f8f4a']].map(([x, y, c]) => E(x, y, 6, 6, c)).join('') + R(335, 89, 42, 11, '#ad282e', '#6d1418', 2, 3);
  const top = R(10, 138, 380, 14, '#7a4420', '#3c1d0a', 3, 2) + P('M40 153 v20 l-14 -20Z M360 153 v20 l14 -20Z', '#52290f', '#2f1606', 2);
  const rack = R(16, 180, 368, 15, '#9a653c', '#4a2712', 3, 5) + RACK.map((id, i) => G(52 + i * 74, 194, hook + (hats.includes(id) ? G(0, id === 'veer' || id === 'regen' ? -3 : 3, HATS[id]) : ''))).join('');
  const edge = P('M0 0H400V300H0Z M13 13V287H387V13Z', '#f8f1e0', '#c9bb98', 2).replace('<path', '<path fill-rule="evenodd"') + ({
    vlek: P('M276 252 C272 226 298 220 318 224 C340 214 372 228 368 250 C378 268 352 280 334 274 C316 286 284 278 276 252Z', '#b5702c', '#7a4614', 3) + P('M290 250 C290 236 308 234 322 238 C338 232 354 240 352 252 C352 264 334 266 324 262 C308 268 292 262 290 250Z', '#d9964a')
      + E(382, 226, 8, 7, '#b5702c', '#7a4614', 2.6) + E(262, 276, 6, 5, '#b5702c', '#7a4614', 2.4),
    scheur: P('M300 300 L315 272 L302 254 L322 232 L312 220 L330 202 L325 224 L340 236 L324 256 L337 272 L326 300Z', '#2b1a12', '#fffaf0', 5),
    ezelsoor: P('M400 0V58L342 0Z', '#2b1a12') + P('M342 0L400 58L352 50Z', '#e6dabb', '#a8946a', 2.4),
    duim: `<g transform="translate(387 13) scale(-.8 .8)">${P('M0 0 H26 Q44 24 66 42 Q86 60 74 78 Q60 94 40 78 Q18 58 0 44Z', '#f0b48c', '#a8643c', 3)}${P('M50 46 Q66 52 72 66 Q70 78 60 78 Q50 66 44 58 Q44 48 50 46Z', '#fbdcc6', '#c98a62', 2.4)}${L('M22 34 q7 -2 9 -9 M30 42 q7 -2 9 -9', '#c98a62', 2.4)}</g>`,
  }[mark] || '');
  return wall + books + jar + top + G(70, 138, candle(high)) + (book ? G(206, 138, bookBack(44, 92)) : '') + rack + edge;
}
