// Zaak 1: the picture on the menu card, and the drawings it shares with winterdorpje-art.js.
// This file comes in with the menu, so it is small; the rest of the art waits until the case is opened.
// SVG strings only, no DOM. The painting, its frame and the wallpaper are those of js/scenes/museum.js, drawn larger.

const n = (v) => Math.round(v * 10) / 10;
const ink = (stroke, w) => (stroke ? ` stroke="${stroke}" stroke-width="${n(w)}"` : '');
export const P = (d, fill = 'none', stroke = '', w = 2.5, more = '') => `<path d="${d}" fill="${fill}"${ink(stroke, w)}${more}/>`;
export const R = (x, y, w, h, fill, stroke = '', sw = 2.5, rx = 0, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${ink(stroke, sw)}${more}/>`;
export const C = (x, y, r, fill, stroke = '', w = 2.5, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${ink(stroke, w)}${more}/>`;
export const E = (x, y, rx, ry, fill, stroke = '', w = 2.5, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${ink(stroke, w)}${more}/>`;
export const G = (t, ...s) => `<g transform="${t}">${s.join('')}</g>`;
export const art = (...s) => `<g stroke-linejoin="round" stroke-linecap="round">${s.join('')}</g>`;
export const faint = (o) => ` opacity="${o}"`;

export const GOLD = '#c3a052', GOLD_D = '#7a5c22', GOLD_L = '#ecd58e', WALL = '#772a2f', FRESH = '#a24e52', DUST = '#551a20', DIAMOND = '#a04a48';

// The diamonds of the wallpaper, at their places in the room.
export function diamonds(x0, y0, x1, y1) {
  let d = '';
  for (let i = 0, y = 222; y < 370; y += 42, i++) for (let x = i % 2 ? 14 : 37; x < 1600; x += 46) if (x > x0 && x < x1 && y > y0 && y < y1) d += `M${x} ${y - 7}l5 7-5 7-5-7Z`;
  return d;
}
export const nail = (x, y, k = 1) => G(`translate(${x} ${y}) scale(${k})`, C(.6, 1.4, 3.4, DUST), C(0, 0, 2.9, '#efe2bd', '#3a1214', 1.4), C(-.8, -.8, .8, '#fff'));

// ---- the frame: 296 by 328 with a rim of 48, four times the one in the room. Bottom left is where it broke.
export const FW = 296, FH = 328, RIM = 48;
// The broken edges, seen from that corner. The frame and the loose piece share them, so they fit.
const UP = [[0, -112], [12, -123], [24, -113], [37, -124], [48, -115]], ALONG = [[121, -48], [111, -36], [123, -24], [112, -12], [119, 0]];
const poly = (p, dy = 0) => p.map(([x, y]) => `${x} ${y + dy}`).join('L');
const knob = (x, y, w) => C(x, y, 20, GOLD, GOLD_D, w) + P(`M${x - 11} ${y - 4}q2-8 11-8`, 'none', GOLD_L, w * 1.2);

// The loose piece, from the corner of the frame. w is how thick the lines come out.
export const corner = (w = 3) => P(`M${poly([...UP, [RIM, -RIM], ...ALONG, [0, 0]])}Z`, GOLD, GOLD_D, w) + P('M24-110V-24H112', 'none', GOLD_L, Math.max(5, w * .9))
  + P('M40-112V-40H112', 'none', GOLD_D, w * .45) + [46, 70, 94].map((x) => C(x, -10, 5, GOLD_D)).join('') + knob(0, 0, w);

const rim = (broken) => (broken ? `M0 0H${FW}V${FH}H119L${poly([...ALONG].reverse(), FH)}H${FW - RIM}V${RIM}H${RIM}V${FH - 115}L${poly([...UP].reverse(), FH)}Z`
  : `M0 0H${FW}V${FH}H0ZM${RIM} ${RIM}V${FH - RIM}H${FW - RIM}V${RIM}Z`);
export function frame(w = 3, broken = false) {
  const beads = (y, c, x) => { let s = ''; for (; x < FW - 30; x += 24) s += C(x, y, 5, c); return s; };
  return P(rim(broken), GOLD, GOLD_D, w, ' fill-rule="evenodd"')
    + P(broken ? `M24 ${FH - 120}V24H${FW - 24}V${FH - 24}H126` : `M24 24H${FW - 24}V${FH - 24}H24Z`, 'none', GOLD_L, Math.max(5, w * .9))
    + P(broken ? `M40 ${FH - 122}V40H${FW - 40}V${FH - 40}H122` : `M40 40H${FW - 40}V${FH - 40}H40Z`, 'none', GOLD_D, w * .45)
    + beads(10, GOLD_L, 40) + beads(FH - 10, GOLD_D, broken ? 142 : 40)
    + knob(0, 0, w) + knob(FW, 0, w) + knob(FW, FH, w) + (broken ? '' : knob(0, FH, w));
}
export const frameShade = (c, broken) => P(rim(broken), c, '', 0, ' fill-rule="evenodd" transform="translate(6 9)"');

// ---- the painting: 200 by 232. Three houses, three yellow windows, two fir trees, snow.
export function village(w = 2.5) {
  const house = (x, c) => R(x - 40, 111, 80, 57, c, '#3a2a22', w) + P(`M${x - 52} 119L${x} 60l52 59Z`, '#f4f6f8', '#6a7080', w)
    + R(x - 12, 131, 24, 25, '#f6e08a', '#3a2a22', w) + P(`M${x} 131v9M${x - 12} 140h24`, 'none', '#8a6424', w * .7);
  const tree = (x) => P(`M${x} 79l-12 37h5l-9 35h5l-8 39h38l-8-39h5l-9-35h5Z`, '#3f5f52', '#26403a', w * .8) + P(`M${x - 6} 118q6 5 12 0M${x - 8} 153q8 6 16 0`, 'none', '#dfe8ec', w);
  const flakes = [[22, 26], [58, 12], [84, 38], [40, 52], [122, 20], [150, 44], [176, 16], [188, 60], [108, 58], [12, 62], [66, 70], [164, 74], [136, 66], [96, 14]];
  return R(0, 0, 200, 232, '#8a9ab4') + P('M0 100Q50 84 100 98T200 92V170H0Z', '#9fafc4')
    + house(40, '#a8503a') + house(88, '#c6963f') + house(144, '#5f7a6a')
    + P('M0 164Q34 156 74 165T150 164T200 160V232H0Z', '#e8eef2') + P('M0 200Q60 186 112 200T200 194M30 220Q90 208 150 220', 'none', '#c6d3de', w)
    + tree(14) + tree(182) + flakes.map(([x, y]) => C(x, y, 4, '#fff')).join('');
}
// Cracked and glued: a thin dark line through the upper rim, with a pale seam of glue.
export const crack = (w = 3) => P('M206-1L214 14L203 26L213 38L206 49', 'none', '#f7ecc9', w * 2.1) + P('M206-1L214 14L203 26L213 38L206 49', 'none', '#4a3210', w * .8);

// ---- the menu card (400 by 300). It gets cut to all kinds of shapes: what matters is in the middle.
const side = (x, inner) => G(`translate(${x} 58)`, R(5, 7, 150, 184, DUST), R(0, 0, 150, 184, GOLD, GOLD_D, 3, 3), R(11, 11, 128, 162, 'none', GOLD_L, 4, 2), R(22, 22, 106, 140, '#aac3c6', GOLD_D),
  inner, [[0, 0], [150, 0], [0, 184], [150, 184]].map(([a, b]) => C(a, b, 10, GOLD, GOLD_D, 3)).join(''));
const hills = R(23, 23, 104, 138, '#b9cdd6') + P('M23 128L58 50L84 108L104 74L127 118V161H23Z', '#6d7a8a') + P('M46 76L58 50L70 76L62 72L57 80Z', '#f4f6f4') + R(23, 128, 104, 33, '#5f7a4a') + P('M100 150L108 104L116 150ZM76 152L83 116L90 152Z', '#2f4f3a');
const ship = R(23, 23, 104, 78, '#c9c0b0') + R(23, 100, 104, 61, '#40697a') + P('M60 96V36M88 96V46', 'none', '#3a2418', 3) + P('M34 96H112L104 118H44Z', '#5a2e1e', '#2a140c')
  + P('M44 44Q60 50 76 44V64Q60 70 44 64ZM42 70Q60 76 78 70V90Q60 96 42 90ZM78 54Q90 59 102 54V72Q90 77 78 72Z', '#f1e8cf', '#8a7a5a', 2) + P('M32 132q8-5 16 0t16 0M70 146q8-5 16 0t16 0', 'none', '#cfe0dc');
const picture = (...middle) => art(R(0, 0, 400, 300, WALL), G('translate(-1090 -390) scale(2)', P(diamonds(530, 190, 760, 370), DIAMOND, '', 0, faint(.5))),
  R(-4, -4, 408, 30, '#eadfc4', '#857760', 3), R(-4, 26, 408, 12, '#bcae93', '#857760'), side(-62, hills), side(312, ship), ...middle);
export const lens = (r, w) => P(`M${r * .7} ${r * .7}L${r * 1.5} ${r * 1.5}`, 'none', '#2e140c', r * .4) + P(`M${r * .9} ${r * .9}L${r * 1.48} ${r * 1.48}`, 'none', '#8a5236', r * .24)
  + C(0, 0, r, 'none', '#5e4514', r * .12 + w * 2.4) + C(0, 0, r, 'none', '#d8b45c', r * .12);

export const MENU = {
  open: picture(R(132, 74, 136, 150, FRESH, DUST, 2.5, 2), nail(200, 57, 2), G('translate(196 142)', C(0, 0, 52, '#c98a86', '', 0, faint(.55)), lens(52, 2.6)),
    P('M178 128Q178 110 196 110T214 127Q214 138 203 144Q196 148 196 157', 'none', '#ffd65c', 11), C(196, 174, 6.6, '#ffd65c')),
  done: picture(G('translate(121 59) scale(.535)', P('M148-34L40 0M148-34L256 0', 'none', '#3a1214', 5), frameShade(DUST), G(`translate(${RIM} ${RIM})`, village(5)), frame(5.5, true), crack(4),
    G(`translate(-3 ${FH + 3}) rotate(-5)`, corner(5.5)))),
};
