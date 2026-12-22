// Het Piratenschip — a cheerful, cluttered pirate ship in late-afternoon light, seen from the side
// and a little from above.
//
// Layout, top to bottom: sky with sun and clouds → three masts with patched sails, a web of rigging,
// pulleys, signal flags and a crow's nest → the raised stern deck with the captain's wheel (left) and
// the cabin wall below it → the main deck with barrels, fruit crates, rope coils, a treasure chest,
// a hammock and a laundry line → the hull with a cut-away that shows the hold → waves with things
// bobbing in them.
//
// Camouflage: rigging, the hold and the loot. Decoys share colour and shape with the hidden things but
// are never a second instance of a hidden kind: no other keys, scissors, spectacles, candles, apples,
// envelopes, clothes pegs, dice, socks, anchors, compasses, telescopes, maps, crowns, fish, crabs,
// starfish, shells or bananas anywhere (the fruit is oranges, lemons, limes and coconuts).

const ID = 'piratenschip';

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(20270102);
const r = (a, b) => a + R() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const n = (v) => Math.round(v * 10) / 10;
const live = (cls, inner, delay) => `<g class="${ID}-${cls}"${delay !== undefined ? ` style="animation-delay:${delay}s"` : ''}>${inner}</g>`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const line = (d, stroke, sw = 2, extra = '') => path(d, 'none', stroke, sw, extra);
const shadow = (x, y, rx, ry, o = 0.22) => ell(x, y, rx, ry, '#2a1408', null, 0, ` opacity="${o}"`);

const C = {
  wood: '#b07d4c', woodL: '#d2a56f', woodLL: '#e3c18e', woodD: '#7a5030', woodDD: '#4e321f',
  teal: '#2f8f90', tealD: '#1d6266', tealL: '#5fb7ad', red: '#b7524a', redD: '#7c3029',
  gold: '#e2ae3f', goldL: '#f6d372', goldD: '#94661d', sail: '#efe2c4', sailD: '#c9b68e',
  rope: '#b99a66', ropeD: '#7d6038', iron: '#4b5058', ironD: '#2b2f35', cream: '#f4ead2',
};

// [x, y, scale, rotate] — spot 0, 1, 2
const SPOTS = {
  sleutel: [[318, 694, 0.5, 90], [1104, 722, 0.46, -16], [634, 871, 0.46, -4]],
  schaar: [[762, 464, 0.46, 90], [98, 643, 0.44, 4], [944, 736, 0.44, -24]],
  bril: [[382, 462, 0.48, 0], [604, 414, 0.5, 14], [1520, 644, 0.46, -6]],
  kaars: [[66, 448, 0.5, 0], [1022, 853, 0.48, 0], [382, 631, 0.48, 0]],
  lepel: [[444, 620, 0.48, 34], [978, 642, 0.46, 74], [66, 776, 0.48, -30]],
  appel: [[561, 668, 0.5, -6], [396, 973, 0.48, 16], [726, 140, 0.48, -8]],
  envelop: [[1470, 400, 0.46, -12], [766, 915, 0.46, 8], [1424, 626, 0.46, 14]],
  wasknijper: [[940, 434, 0.52, 4], [400, 112, 0.52, -8], [718, 786, 0.48, 76]],
  dobbelsteen: [[598, 786, 0.47, 0], [140, 857, 0.46, 0], [868, 925, 0.46, 0]],
  sok: [[1176, 430, 0.52, -6], [182, 446, 0.5, 8], [1008, 910, 0.48, -62]],
  anker: [[1330, 872, 0.45, 6], [656, 534, 0.44, -10], [40, 724, 0.45, 0]],
  kompas: [[150, 330, 0.46, 0], [690, 922, 0.44, 14], [1270, 428, 0.46, 0]],
  verrekijker: [[1304, 171, 0.43, -3], [330, 410, 0.42, 0], [1262, 773, 0.43, -18]],
  schatkaart: [[760, 586, 0.5, -4], [916, 856, 0.46, 6], [1190, 590, 0.5, 0]],
  kroon: [[1060, 672, 0.52, -10], [800, 139, 0.48, 6], [564, 912, 0.48, 14]],
  vis: [[1082, 462, 0.46, 90], [1217, 965, 0.46, -20], [482, 737, 0.48, -8]],
  krab: [[810, 778, 0.45, 0], [222, 866, 0.46, -34], [90, 954, 0.45, -6]],
  zeester: [[1488, 856, 0.45, 12], [1352, 524, 0.45, -14], [276, 776, 0.44, 20]],
  schelp: [[500, 872, 0.45, 0], [46, 638, 0.42, -8], [1508, 786, 0.46, 26]],
  banaan: [[656, 688, 0.48, -14], [704, 867, 0.45, 8], [900, 196, 0.46, -6]],
};
const ALL = Object.values(SPOTS).flat();
// random clutter keeps this far from every hiding place
const clear = (x, y, d = 34) => ALL.every(([sx, sy]) => (sx - x) ** 2 + (sy - y) ** 2 > d * d);

// ---- shared props ---------------------------------------------------------
const p = (d, fill, stroke, sw = 3, extra = '') => path(d, fill, stroke, sw, extra);
// a rope, drawn as a dark line with a lighter core
const rope = (d, w = 4) => line(d, C.ropeD, w) + line(d, C.rope, w * 0.5);
// a barrel standing on its base at (x, y)
function barrel(x, y, w = 70, h = 88, col = C.wood) {
  const t = y - h;
  let g = shadow(x + 6, y, w * 0.66, 9);
  g += path(`M${n(x - w / 2 + 6)} ${n(t)} Q${n(x - w / 2 - 8)} ${n(y - h / 2)} ${n(x - w / 2 + 6)} ${y} H${n(x + w / 2 - 6)} Q${n(x + w / 2 + 8)} ${n(y - h / 2)} ${n(x + w / 2 - 6)} ${n(t)} Z`, col, C.woodDD, 2.6);
  let d = '';
  for (const f of [-0.25, 0, 0.25]) d += `M${n(x + w * f)} ${n(t + 2)} Q${n(x + w * f * 1.35)} ${n(y - h / 2)} ${n(x + w * f)} ${y - 2}`;
  g += line(d, C.woodD, 1.6);
  for (const f of [0.16, 0.8]) g += line(`M${n(x - w / 2 - 1)} ${n(t + h * f)} Q${x} ${n(t + h * f + 9)} ${n(x + w / 2 + 1)} ${n(t + h * f)}`, C.iron, 6);
  g += ell(x, t, w / 2 - 6, 9, C.woodL, C.woodDD, 2.6) + ell(x, t, w / 2 - 15, 5, 'none', C.woodD, 1.4);
  return g;
}
// a coil of rope lying on the deck, seen from above
function coil(x, y, rx, col = C.rope) {
  let g = shadow(x + 4, y + 5, rx + 3, rx * 0.45);
  for (let i = 0; i < 4; i++) g += ell(x, y - i * 1.5, rx - i * rx * 0.2, (rx - i * rx * 0.2) * 0.42, i ? 'none' : col, C.ropeD, 6) + ell(x, y - i * 1.5, rx - i * rx * 0.2, (rx - i * rx * 0.2) * 0.42, 'none', col, 3);
  g += rope(`M${n(x + rx - 2)} ${y} q14 4 10 14 q-2 6 8 8`, 5);
  return g;
}
// wooden crate standing on (x, y): body only
function crate(x, y, w, h, col = C.woodL) {
  return rect(x - w / 2, y - h, w, h, col, C.woodDD, 2.4, 3) +
    line(`M${x - w / 2} ${n(y - h * 0.66)} h${w} M${x - w / 2} ${n(y - h * 0.33)} h${w}`, C.woodD, 1.8) +
    rect(x - w / 2, y - h, 8, h, C.wood, C.woodDD, 1.6) + rect(x + w / 2 - 8, y - h, 8, h, C.wood, C.woodDD, 1.6) +
    [[-w / 2 + 4, -h + 6], [w / 2 - 4, -h + 6], [-w / 2 + 4, -6], [w / 2 - 4, -6]].map(([dx, dy]) => circ(x + dx, y + dy, 1.8, C.ironD)).join('');
}
const orange = (x, y, rr = 13) => circ(x, y, rr, '#e8862e', '#9a4f14', 1.8) + circ(x - rr * 0.35, y - rr * 0.35, rr * 0.24, '#ffd08a') + circ(x + rr * 0.3, y - rr * 0.5, 1.4, '#6f7d2c');
const lemon = (x, y, s = 1, rot = 0) => at(x, y, path('M-16 0 Q-12 -11 0 -11 Q12 -11 16 0 Q12 11 0 11 Q-12 11 -16 0 Z', '#f0cd3c', '#9a7a12', 1.8) + circ(-5, -4, 2.4, '#fff0a0'), s, rot);
const lime = (x, y) => circ(x, y, 10, '#8fb244', '#52701c', 1.8) + circ(x - 3, y - 3, 2.4, '#cfe38a');
const coconut = (x, y, rr = 15) => circ(x, y, rr, '#8a5b34', '#4a2c16', 2) + line(`M${x - rr * 0.6} ${y - rr * 0.3} q${rr * 0.6} -${rr * 0.5} ${rr * 1.2} 0`, '#b98a5a', 2) + circ(x - 3, y + 2, 1.6, '#3a2010') + circ(x + 4, y + 2, 1.6, '#3a2010');
function sack(x, y, w, h, col = '#cbb084') {
  return shadow(x, y, w * 0.6, 6) + path(`M${x - w / 2} ${y} Q${x - w / 2 - 8} ${y - h * 0.6} ${x - w * 0.14} ${y - h * 0.82} L${x - w * 0.2} ${y - h} H${x + w * 0.2} L${x + w * 0.14} ${y - h * 0.82} Q${x + w / 2 + 8} ${y - h * 0.6} ${x + w / 2} ${y} Z`, col, '#80623a', 2.4) +
    line(`M${x - w * 0.16} ${y - h * 0.8} H${x + w * 0.16}`, C.redD, 4) + line(`M${x - w * 0.22} ${y - h * 0.3} q8 -10 6 -22`, '#a98e62', 2);
}
// wooden pulley block on a rope
const pulley = (x, y, s = 1) => at(x, y, line('M0 -18 V-10', C.ropeD, 3) + ell(0, 0, 9, 12, C.wood, C.woodDD, 2.2) + circ(0, 0, 4, C.gold, C.goldD, 1.4) + line('M0 12 V20', C.ropeD, 3), s);
// belaying pin standing in a rail
const pin = (x, y, col = C.woodL) => rect(x - 2.6, y - 16, 5.2, 30, col, C.woodDD, 1.4, 2.5) + rect(x - 4, y - 24, 8, 11, col, C.woodDD, 1.4, 4);
// brass lantern hanging from (x, y) — an oil flame, never a candle
const lantern = (x, y, s = 1) => at(x, y, line('M0 0 V8', C.ironD, 2.4) + path('M-9 16 Q0 4 9 16 Z', C.gold, C.goldD, 1.8) + rect(-10, 16, 20, 24, '#fbe3a0', C.goldD, 2.4, 4) + ell(0, 30, 3.6, 6, '#f59a2a') + line('M-4 16 V40 M4 16 V40', C.goldD, 1.4) + rect(-12, 40, 24, 6, C.gold, C.goldD, 1.6, 2), s);
const coin = (x, y, rr = 7) => ell(x, y, rr, rr * 0.62, pick([C.gold, C.goldL, '#d99c33']), C.goldD, 1.4);
function coinPile(x, y, w, h, count) {
  let g = path(`M${x - w / 2} ${y} Q${x - w * 0.3} ${y - h} ${x} ${y - h} Q${x + w * 0.3} ${y - h} ${x + w / 2} ${y} Z`, '#c8932f', C.goldD, 2);
  for (let i = 0; i < count; i++) {
    const t = r(-0.46, 0.46), top = h * (1 - 3.4 * t * t);
    g += coin(x + t * w, y - r(2, Math.max(3, top)), r(5, 8));
  }
  return g;
}
const gem = (x, y, col, s = 1) => at(x, y, path('M-7 -2 L-3 -7 H3 L7 -2 L0 7 Z', col, '#3a2030', 1.4) + line('M-7 -2 H7', '#ffffff', 1, ' opacity="0.6"'), s);
const goblet = (x, y, s = 1, col = C.gold) => at(x, y, path('M-10 -28 H10 Q10 -13 2 -11 V-3 Q9 -2 9 1 H-9 Q-9 -2 -2 -3 V-11 Q-10 -13 -10 -28 Z', col, C.goldD, 1.8) + line('M-6 -24 q1 8 4 10', '#fff2b8', 2), s);
const bottle = (x, y, col, s = 1, rot = 0) => at(x, y, path('M-9 0 V-27 Q-9 -33 -4 -35 V-47 H4 V-35 Q9 -33 9 -27 V0 Z', col, '#16392f', 1.8) + rect(-4, -51, 8, 6, C.wood, C.woodDD, 1.2) + line('M-5 -26 V-6', '#ffffff', 2, ' opacity="0.45"'), s, rot);
const jug = (x, y, col) => at(x, y, path('M-12 0 Q-18 -18 -7 -28 V-34 H7 V-28 Q18 -18 12 0 Z', col, C.woodDD, 2) + line('M8 -30 q13 2 6 14', C.woodDD, 3) + line('M-12 -14 H12', C.cream, 3));

// ================================================================
// BACKGROUND
// ================================================================
const B = [];
const F = [];

// ---- sky, sun, clouds ----
B.push(rect(0, 0, 1600, 400, `url(#${ID}-sky)`));
B.push(circ(1478, 268, 96, `url(#${ID}-glow)`) + circ(1478, 268, 42, '#ffe9ad'));
const cloud = (x, y, s, o = 0.85) => at(x, y, `<g fill="#fff3df" opacity="${o}">${ell(0, 0, 70, 17, '#fff3df')}${ell(-18, -13, 32, 20, '#fff3df')}${ell(20, -9, 28, 16, '#fff3df')}</g>`, s);
B.push(cloud(330, 100, 1), cloud(1060, 70, 1.15), cloud(470, 250, 0.7, 0.7), cloud(1500, 90, 0.8), cloud(1010, 300, 0.55, 0.6));
B.push(live('cloud', cloud(48, 318, 0.6, 0.7)));
// gulls
const gull = (x, y, s) => at(x, y, line('M-18 0 Q-9 -10 0 0 Q9 -10 18 0', '#5a5560', 3), s);
B.push(live('gull', gull(440, 160, 1) + gull(476, 182, 0.7)), live('gull', gull(1080, 150, 0.8), -5));

// ---- sea, island ----
B.push(rect(0, 360, 1600, 640, `url(#${ID}-sea)`));
B.push(path('M1420 362 Q1470 326 1520 340 Q1560 330 1600 352 V366 H1420 Z', '#5d8a62', '#39603f', 2));
B.push(line('M1500 340 q6 -22 2 -40', '#7a5030', 5) + path('M1502 300 q-24 -10 -34 8 q18 -8 34 -8 q-12 -22 -32 -16 q20 0 32 16 q10 -22 30 -18 q-20 4 -30 18 q22 -8 32 10 q-16 -10 -32 -10 Z', '#4f7f45', '#33582c', 1.6));
{
  let d = '';
  for (let i = 0; i < 90; i++) { const x = r(0, 1600), y = r(372, 470); d += `M${n(x)} ${n(y)} h${n(r(10, 34))}`; }
  B.push(line(d, '#a7dbd0', 2, ' opacity="0.7"'));
}

// ---- sails ----
function patch(x, y, w, h, col, rot = 0) {
  return at(x, y, rect(-w / 2, -h / 2, w, h, col, C.sailD, 1.6, 3) + rect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 'none', '#7d6038', 1.4, 2, ' stroke-dasharray="4 4"'), 1, rot);
}
function sail(d, seams) { return path(d, `url(#${ID}-sail)`, C.sailD, 3) + line(seams, C.sailD, 2, ' opacity="0.8"'); }
// mizzen (left)
B.push(sail('M62 44 H248 Q276 100 254 160 Q160 140 58 164 Q76 100 62 44 Z', 'M108 46 q14 52 2 106 M154 46 q14 52 4 100 M202 46 q14 52 4 104'));
B.push(patch(92, 118, 34, 28, '#d9a08a', -8), patch(216, 82, 30, 32, '#bcd3c6', 6));
// main upper and lower
B.push(sail('M646 8 H878 Q904 62 892 118 Q766 96 632 122 Q660 62 646 8 Z', 'M696 10 q14 46 0 94 M756 10 q10 46 2 92 M824 10 q18 46 4 98'));
B.push(patch(672, 70, 36, 30, '#c98a6a', 10), patch(846, 52, 30, 26, C.sail, -6));
B.push(sail('M584 214 H936 Q968 292 942 370 Q760 342 578 376 Q612 296 584 214 Z', 'M644 216 q18 70 0 140 M710 216 q14 70 4 132 M812 216 q16 70 4 134 M878 216 q22 70 2 146'));
B.push(patch(632, 318, 52, 44, '#d9a08a', -6), patch(876, 262, 44, 46, '#bcd3c6', 7), patch(838, 338, 36, 24, C.sail, -3), patch(690, 248, 30, 34, '#e3c98a', 4));
// fore sail
B.push(sail('M1140 80 H1408 Q1444 188 1416 314 Q1276 280 1132 318 Q1166 196 1140 80 Z', 'M1196 82 q20 110 0 216 M1244 82 q14 110 2 208 M1304 82 q18 110 4 208 M1358 82 q22 110 4 216'));
B.push(patch(1170, 268, 40, 40, '#bcd3c6', -8), patch(1376, 142, 46, 40, '#d9a08a', 8), patch(1340, 270, 36, 30, '#e3c98a', -4));
// a painted smiling sun on the big sail
{
  let d = '';
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; d += `M${n(764 + Math.cos(a) * 42)} ${n(290 + Math.sin(a) * 42)} L${n(764 + Math.cos(a) * 58)} ${n(290 + Math.sin(a) * 58)}`; }
  B.push(line(d, C.red, 7) + circ(764, 290, 34, C.red, C.redD, 3) + circ(752, 282, 4, C.cream) + circ(776, 282, 4, C.cream) + line('M748 298 Q764 314 780 298', C.cream, 4));
}

// ---- masts, yards, rigging ----
function mast(x, top, bottom, w) {
  let g = rect(x - w / 2, top, w, bottom - top, `url(#${ID}-mast)`, C.woodDD, 2.6, 5);
  for (let y = top + 60; y < bottom - 20; y += 96) g += rect(x - w / 2 - 2, y, w + 4, 9, C.iron, C.ironD, 1.4, 2);
  return g;
}
const yard = (x1, x2, y, h = 13) => rect(x1, y - h / 2, x2 - x1, h, C.wood, C.woodDD, 2.4, 6) + line(`M${x1 + 8} ${y - 2} H${x2 - 8}`, C.woodL, 2.4);
// back stays and lifts
{
  let d = 'M150 6 L760 12 M760 12 L1270 22 M1270 22 L1600 470 M150 6 L0 300 M760 12 L440 470 M1270 22 L1010 470 M570 212 L760 90 L950 212 M1128 82 L1270 26 L1420 82 M52 166 L150 20 L262 166';
  B.push(line(d, C.ropeD, 2.6));
}
B.push(mast(150, -10, 520, 22), mast(760, -10, 668, 32), mast(1270, 10, 640, 27));
B.push(yard(48, 262, 44), yard(40, 268, 232, 15), yard(618, 904, 10), yard(560, 958, 212, 15), yard(1122, 1428, 80));
// furled sail on the mizzen boom
for (let x = 58; x < 250; x += 32) B.push(ell(x + 16, 242, 22, 10, C.sail, C.sailD, 2) + line(`M${x + 2} 226 q-4 16 4 28`, C.ropeD, 3));
// shrouds with ratlines
function shrouds(tx, ty, xs, by) {
  let d = '';
  xs.forEach((x) => { d += `M${tx} ${ty} L${x} ${by}`; });
  const a = xs[0], b = xs[xs.length - 1];
  for (let f = 0.14; f < 0.97; f += 0.085) d += `M${n(tx + (a - tx) * f)} ${n(ty + (by - ty) * f)} L${n(tx + (b - tx) * f)} ${n(ty + (by - ty) * f)}`;
  return line(d, C.ropeD, 3) + line(d, C.rope, 1.2);
}
B.push(shrouds(748, 196, [520, 565, 615, 664], 478), shrouds(774, 196, [860, 908, 955, 1002], 478));
B.push(shrouds(1284, 208, [1412, 1458, 1505, 1556], 478), shrouds(1256, 208, [1076, 1124, 1166], 478));
B.push(shrouds(140, 250, [6, 36, 68], 430));
// pulleys
B.push(pulley(588, 232), pulley(930, 236), pulley(1150, 102), pulley(1402, 104), pulley(498, 404), pulley(1546, 413, 0.9), pulley(254, 256, 0.8));
B.push(rope('M668 12 V118 M868 12 V122', 3), pulley(668, 130, 0.8), pulley(868, 134, 0.8));
// signal flags on a long line from mizzen to main mast
B.push(rope('M150 30 Q450 150 750 70', 3.5));
for (let i = 0; i < 13; i++) {
  const t = (i + 0.6) / 14, x = 150 + 600 * t, y = (1 - t) * (1 - t) * 30 + 2 * t * (1 - t) * 150 + t * t * 70;
  if (Math.abs(x - 400) < 30) continue;
  const c1 = [C.red, C.teal, C.gold, C.cream, C.tealD][i % 5], c2 = [C.cream, C.gold, C.red, C.teal, C.goldL][i % 5];
  let g = path(`M${n(x - 14)} ${n(y - 1)} L${n(x + 14)} ${n(y + 2)} L${n(x + 11)} ${n(y + 36)} L${n(x - 13)} ${n(y + 32)} Z`, c1, C.woodDD, 1.8);
  g += i % 3 === 0 ? circ(x - 0.5, y + 17, 7, c2) : i % 3 === 1 ? rect(x - 13, y + 12, 25, 9, c2) : path(`M${n(x - 13)} ${n(y + 22)} L${n(x + 12)} ${n(y + 4)} V${n(y + 14)} L${n(x - 13)} ${n(y + 31)} Z`, c2);
  B.push(g);
}
// pennants at the mast tops
const pennant = (x, y, col, d) => live('flag', path(`M${x} ${y} q28 -6 52 4 q18 8 40 2 q-20 16 -44 10 q-22 -6 -48 4 Z`, col, C.woodDD, 2), d);
B.push(pennant(166, 4, C.red), pennant(776, 3, C.gold, -1.4), pennant(1284, 16, C.teal, -2.6));
// lanterns
B.push(line('M958 212 v10', C.ropeD, 3), live('swing', lantern(958, 220)), line('M1122 80 v26', C.ropeD, 3), live('swing', lantern(1122, 106, 0.9), -2));

// ---- crow's nest and fore top ----
{
  let g = path('M694 150 H826 L812 196 H708 Z', C.wood, C.woodDD, 2.8);
  for (let x = 712; x < 820; x += 18) g += line(`M${x} 152 L${n(760 + (x - 760) * 0.92)} 194`, C.woodD, 2);
  g += rect(690, 147, 140, 10, C.woodL, C.woodDD, 2.4, 4) + line('M700 176 H820', C.red, 7) + rect(712, 194, 96, 8, C.woodD, C.woodDD, 2);
  B.push(g);
  B.push(rect(1206, 202, 130, 12, C.woodL, C.woodDD, 2.4, 3) + line('M1212 202 V178 H1330 V202 M1240 178 V202 M1302 178 V202', C.woodD, 5) + line('M1222 214 L1266 240 M1320 214 L1276 240', C.woodDD, 4));
}
// the ship's parrot on the lower yard
{
  const x = 1004, y = 462;
  B.push(line(`M${x - 24} ${y + 2} H${x + 24} M${x} ${y + 2} V500`, C.woodD, 7));
  B.push(path(`M${x - 6} ${y - 12} L${x - 24} ${y + 34} L${x - 12} ${y + 32} L${x + 2} ${y - 6} Z`, C.teal, C.tealD, 2));
  B.push(live('parrot', ell(x, y - 22, 16, 23, '#c9483c', C.redD, 2.4) + circ(x + 4, y - 48, 14, '#c9483c', C.redD, 2.4) + ell(x - 5, y - 18, 9, 17, C.teal, C.tealD, 2) + circ(x + 8, y - 50, 6.5, C.cream) + circ(x + 9, y - 50, 2.6, '#1a1a1a') + path(`M${x + 16} ${y - 52} q12 2 7 15 q-3 -6 -10 -5 Z`, C.gold, C.goldD, 1.8)));
}

// ---- back bulwark of the main deck ----
B.push(rect(430, 476, 1170, 100, C.wood, C.woodDD, 2.6));
{
  let d = '';
  for (let x = 452; x < 1600; x += 38) d += `M${x} 478 V574`;
  B.push(line(d, C.woodD, 2), line('M430 512 H1600', C.red, 14), line('M430 522 H1600 M430 502 H1600', C.redD, 2));
}
// gun-port style hatches, closed and cheerful
for (const x of [486, 876, 1420]) B.push(rect(x, 530, 44, 36, C.teal, C.tealD, 2.6, 5) + circ(x + 22, 548, 5, C.gold, C.goldD, 1.4));
B.push(rect(424, 466, 1176, 16, C.woodL, C.woodDD, 2.6, 5));
for (const x of [548, 585, 632, 930, 975, 1100, 1148, 1440, 1482, 1530]) B.push(pin(x, 488));
// a fishing net draped on the bulwark
{
  let d = '';
  for (let i = 0; i <= 8; i++) d += `M${1296 + i * 14} 482 q${-18} 36 ${-6} ${66 - Math.abs(4 - i) * 6}`;
  for (let i = 0; i <= 8; i++) d += `M${1296 + i * 14} 482 q${18} 36 ${6} ${66 - Math.abs(4 - i) * 6}`;
  B.push(line(d, '#5f7d72', 2));
  B.push(circ(1300, 546, 8, C.red, C.redD, 2), circ(1402, 540, 7, '#e3c98a', C.ropeD, 2));
}

// cargo being hoisted between mizzen and main mast
B.push(rope('M440 9 V250 M440 250 L404 296 M440 250 L476 296 M440 250 V300', 3.4), pulley(440, 30), circ(440, 9, 5, C.rope, C.ropeD, 2));
B.push(ell(440, 340, 40, 36, '#8a6a48', C.woodDD, 2.4), coconut(424, 340, 15), coconut(452, 346, 15), coconut(440, 320, 14), lime(420, 318), lime(462, 322));
{
  let d = '';
  for (let i = -2; i <= 2; i++) d += `M440 296 Q${440 + i * 34} 330 ${440 + i * 12} 376 M${404 + Math.abs(i) * 4} ${340 + i * 13} Q440 ${352 + i * 16} ${476 - Math.abs(i) * 4} ${340 + i * 13}`;
  B.push(line(d, C.ropeD, 2.4));
}
// a far-off rowing boat and a lighthouse rock
B.push(path('M330 398 H404 Q394 418 366 418 Q340 418 330 398 Z', C.red, C.redD, 2), line('M366 398 V372 M344 396 l-18 16', C.woodDD, 3), path('M368 372 l22 8 -22 8 Z', C.cream, C.sailD, 1.6));
B.push(path('M1186 366 Q1200 348 1222 356 Q1240 346 1254 366 Z', '#7d7a76', '#55524e', 2), path('M1210 352 L1214 316 H1228 L1232 352 Z', C.cream, C.redD, 2), line('M1213 330 H1229 M1212 344 H1230', C.red, 6), rect(1213, 306, 16, 11, C.gold, C.goldD, 1.6, 2), path('M1210 307 L1221 297 L1232 307 Z', C.red, C.redD, 1.6));
// things hung in the rigging and on the bulwark
const bucketHung = (x, y1, y2) => line(`M${x} ${y1} V${y2}`, C.ropeD, 3) + line(`M${x - 16} ${y2 + 16} Q${x} ${y2 - 14} ${x + 16} ${y2 + 16}`, C.iron, 3) + path(`M${x - 18} ${y2 + 14} H${x + 18} L${x + 13} ${y2 + 46} H${x - 13} Z`, C.wood, C.woodDD, 2.4) + line(`M${x - 16} ${y2 + 24} H${x + 16} M${x - 14} ${y2 + 39} H${x + 14}`, C.iron, 4);
const hank = (x, y, col = C.rope) => ell(x, y + 22, 13, 24, 'none', C.ropeD, 8) + ell(x, y + 22, 13, 24, 'none', col, 4.5) + ell(x + 5, y + 24, 9, 22, 'none', C.ropeD, 6) + ell(x + 5, y + 24, 9, 22, 'none', col, 3) + rect(x - 6, y - 4, 14, 12, C.red, C.redD, 1.8, 3);
B.push(bucketHung(912, 214, 290), bucketHung(608, 214, 270), hank(700, 470), hank(826, 470, '#c9ad76'), hank(1360, 470), hank(560, 476), hank(1246, 480, '#c9ad76'));
const buoy = (x, y) => rope(`M${x - 18} 474 L${x} ${y - 24} L${x + 18} 474`, 3) + circ(x, y, 25, 'none', C.cream, 14) + circ(x, y, 32, 'none', C.woodDD, 2) + circ(x, y, 18, 'none', C.woodDD, 2) + line(`M${x} ${y - 31} v13 M${x} ${y + 19} v13 M${x - 31} ${y} h13 M${x + 19} ${y} h13`, C.red, 9);
B.push(buoy(808, 534), buoy(1060, 532));
B.push(line('M652 214 v30', C.ropeD, 3), circ(652, 256, 13, C.red, C.redD, 2.4), line('M639 256 H665', C.cream, 5));

// ---- main deck floor ----
B.push(rect(430, 574, 1170, 230, `url(#${ID}-deck)`, C.woodDD, 2.6));
{
  let d = '', s = '';
  for (let y = 594, k = 0; y < 800; y += 20 + k * 0.8, k++) {
    d += `M430 ${n(y)} H1600`;
    for (let x = 430 + (k % 3) * 60 + r(0, 50); x < 1600; x += r(150, 230)) { d += `M${n(x)} ${n(y)} v${n(-(19 + k * 0.8))}`; s += `M${n(x - 6)} ${n(y - 6)} h0.1 M${n(x + 6)} ${n(y - 6)} h0.1`; }
  }
  B.push(line(d, C.woodD, 1.6, ' opacity="0.7"'), line(s, C.woodDD, 3.2, ' opacity="0.7"'));
}
B.push(rect(430, 574, 1170, 14, '#3a2010', null, 0, 0, ' opacity="0.18"'));
// mast boots
for (const [x, y, w] of [[760, 668, 32], [1270, 640, 27]]) B.push(ell(x, y, w, 10, C.iron, C.ironD, 2.4) + rect(x - w / 2 - 4, y - 24, w + 8, 20, C.red, C.redD, 2.4, 4) + rope(`M${x - w / 2 - 4} ${y - 18} q${w / 2 + 4} 8 ${w + 8} 0`, 4));

// ---- stern: quarterdeck, railing, wheel, cabin ----
B.push(rect(-6, 500, 446, 48, C.woodL, C.woodDD, 2.6));
B.push(line('M0 514 H436 M0 531 H436 M90 500 V514 M250 514 V531 M350 500 V514 M160 531 V546', C.woodD, 1.6));
// back railing
for (let x = 14; x < 440; x += 34) B.push(path(`M${x - 4} 502 Q${x - 10} 470 ${x - 3} 456 Q${x - 7} 440 ${x - 3} 428 H${x + 5} Q${x + 9} 440 ${x + 5} 456 Q${x + 12} 470 ${x + 6} 502 Z`, C.wood, C.woodDD, 1.8));
B.push(rect(-6, 416, 446, 14, C.woodL, C.woodDD, 2.4, 5));
// the captain, friendly, behind the wheel
{
  const x = 246;
  B.push(path(`M${x - 34} 500 Q${x - 38} 392 ${x} 386 Q${x + 38} 392 ${x + 34} 500 Z`, C.cream, '#8a7a5a', 2.4));
  for (let y = 406; y < 500; y += 18) B.push(line(`M${x - 34} ${y} H${x + 34}`, C.teal, 7));
  B.push(circ(x, 362, 28, '#f1c39a', '#a8714a', 2.4));
  B.push(path(`M${x - 30} 352 Q${x - 24} 322 ${x} 322 Q${x + 30} 324 ${x + 30} 354 Q${x} 340 ${x - 30} 352 Z`, C.red, C.redD, 2.4), path(`M${x - 28} 350 l-18 8 14 2 -10 12 20 -14 Z`, C.red, C.redD, 2));
  B.push(circ(x - 10, 360, 3, '#2a1a12') + circ(x + 10, 360, 3, '#2a1a12') + line(`M${x - 11} 374 Q${x} 385 ${x + 11} 374`, '#7c3029', 3) + circ(x - 17, 371, 4, '#e8766a', null, 0, ' opacity="0.6"') + circ(x + 17, 371, 4, '#e8766a', null, 0, ' opacity="0.6"'));
}
// the wheel
{
  const x = 246, y = 450;
  let d = '', k = '';
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.2, c = Math.cos(a), s = Math.sin(a); d += `M${x} ${y} L${n(x + c * 66)} ${n(y + s * 66)}`; k += circ(x + c * 66, y + s * 66, 6.5, C.wood, C.woodDD, 2); }
  B.push(rect(x - 12, y, 24, 62, C.woodD, C.woodDD, 2.4, 4));
  B.push(line(d, C.woodDD, 9) + line(d, C.wood, 5) + k + circ(x, y, 50, 'none', C.woodDD, 14) + circ(x, y, 50, 'none', C.wood, 9) + circ(x, y, 13, C.gold, C.goldD, 2.6) + circ(x, y, 4, C.goldD));
  // hands on the wheel
  B.push(circ(x - 42, y - 26, 9, '#f1c39a', '#a8714a', 2) + circ(x + 42, y - 26, 9, '#f1c39a', '#a8714a', 2));
}
// chart table with an inkpot and a brass bowl
B.push(rect(352, 470, 8, 42, C.woodD, C.woodDD, 2), rect(420, 470, 8, 42, C.woodD, C.woodDD, 2), path('M340 466 H436 L440 478 H336 Z', C.wood, C.woodDD, 2.4), rect(412, 450, 14, 16, '#2c3c54', '#111c2a', 2, 3), line('M419 450 q6 -18 16 -24', C.cream, 4));
// barrel on the quarterdeck
B.push(barrel(62, 540, 70, 70));
// cabin wall under the quarterdeck
B.push(rect(-6, 546, 440, 258, '#9a6a40', C.woodDD, 2.8));
{
  let d = '';
  for (let x = 24; x < 430; x += 32) d += `M${x} 548 V802`;
  B.push(line(d, C.woodD, 2), rect(-6, 546, 440, 14, C.red, C.redD, 2.4), rect(-6, 560, 440, 4, C.gold));
}
// windows
for (const x of [18, 340]) B.push(rect(x, 572, 66, 38, C.tealD, C.gold, 5, 14) + line(`M${x + 22} 574 V608 M${x + 44} 574 V608`, C.gold, 2.6) + line(`M${x + 8} 602 l18 -22`, '#bfe8e0', 3, ' opacity="0.7"'));
// door
B.push(path('M168 802 V626 Q168 582 214 582 Q260 582 260 626 V802 Z', C.teal, C.tealD, 3.4) + line('M190 590 V800 M214 584 V800 M238 590 V800', C.tealD, 2) + circ(214, 628, 17, '#bfe8e0', C.gold, 5) + circ(244, 706, 6, C.gold, C.goldD, 2) + line('M170 660 h26 M170 750 h26', C.iron, 7));
// two long shelves with ship's clutter
const shelf = (x1, x2, y) => rect(x1, y, x2 - x1, 9, C.woodL, C.woodDD, 2, 2) + line(`M${x1 + 10} ${y + 9} l10 14 M${x2 - 10} ${y + 9} l-10 14`, C.woodDD, 4);
B.push(shelf(8, 156, 652), shelf(276, 424, 652));
B.push(jug(20, 650, C.red), goblet(72, 651, 0.9, '#cfd5da'), bottle(134, 652, '#3f8a6c', 0.8));
B.push(bottle(288, 652, '#4f7fa0', 0.75), rect(296, 640, 34, 12, C.sail, C.sailD, 2, 6), jug(408, 650, C.teal), goblet(336, 651, 0.8));
// hooks, coil on the wall, horn, bits of brass
B.push(circ(318, 672, 3.6, C.ironD), circ(354, 672, 3.6, C.ironD), circ(292, 672, 3.6, C.ironD));
B.push(circ(386, 714, 27, 'none', C.ropeD, 9) + circ(386, 714, 27, 'none', C.rope, 5) + circ(386, 714, 18, 'none', C.ropeD, 7) + circ(386, 714, 18, 'none', C.rope, 3.5) + circ(386, 686, 4, C.ironD));
B.push(line('M354 672 v8', C.ropeD, 2.4) + ell(354, 700, 10, 22, 'none', C.ropeD, 7) + ell(354, 700, 10, 22, 'none', C.rope, 4) + rect(348, 676, 13, 10, C.red, C.redD, 1.6, 3));
B.push(line('M292 674 v14', C.ropeD, 2.4) + pulley(292, 704));
B.push(rect(86, 680, 56, 66, C.cream, C.goldD, 5, 3) + path('M92 728 q10 -10 20 0 q10 10 24 -2 V740 H92 Z', C.teal) + path('M100 722 h30 l-6 10 h-18 Z', C.woodD) + path('M114 690 v30 l-18 -4 Z M117 696 l14 20 h-14 Z', C.red) + circ(132, 692, 5, C.gold));
B.push(circ(40, 692, 3.6, C.ironD), line('M40 692 v10', C.ironD, 2.4));
// stairs up to the quarterdeck
B.push(path('M434 548 L512 800 H470 L434 690 Z', C.woodD, C.woodDD, 2.4));
for (let i = 0; i < 8; i++) B.push(rect(430 + i * 9, 556 + i * 31, 44, 12, C.woodL, C.woodDD, 2, 2));
B.push(line('M446 498 L524 776 M446 498 V556 M524 776 V804', C.woodDD, 8), line('M446 498 L524 776', C.wood, 4), circ(446, 494, 9, C.gold, C.goldD, 2));
// things on the deck before the cabin
B.push(sack(34, 800, 54, 60), sack(86, 802, 46, 46, '#b8986a'), coil(146, 790, 30), barrel(330, 802, 56, 68), jug(382, 800, C.gold), coil(232, 794, 24));

// ---- main deck: cargo, back to front ----
// against the bulwark
B.push(barrel(690, 604, 56, 70, '#a26d42'), crate(470, 612, 62, 48), lemon(456, 560, 0.8, -15), lemon(482, 558, 0.8, 20), barrel(905, 600, 54, 66), crate(1188, 640, 74, 40));
B.push(coil(866, 604, 30), sack(948, 618, 48, 56), coil(1062, 598, 28, '#c9ad76'), barrel(1520, 732, 68, 82), barrel(1570, 690, 50, 70, '#9a6a40'));
// bananas hide among lemons and yellow rope; apples among oranges
B.push(shadow(566, 700, 52, 8));
B.push(rect(518, 650, 100, 30, C.woodD, C.woodDD, 2));
for (const [x, y] of [[530, 668], [592, 668], [608, 660], [545, 656], [577, 654]]) B.push(orange(x, y));
F.push(crate(568, 704, 104, 28, C.wood));
B.push(rect(616, 682, 84, 28, C.woodD, C.woodDD, 2));
B.push(lemon(628, 692, 1, -20), lemon(682, 690, 1, 14), lemon(662, 682, 0.9, -40), lime(694, 704), lemon(640, 678, 0.8, 30));
F.push(crate(660, 728, 94, 24));
B.push(orange(506, 700, 11), lime(720, 716), coconut(540, 728), coconut(568, 734, 13));
// basket with leaves and floats where a fish can lie
B.push(shadow(480, 778, 42, 8) + path('M442 744 H520 L508 778 H454 Z', '#c99a58', '#7d582e', 2.4) + line('M448 756 H514 M452 767 H510 M466 746 l4 30 M486 746 v30 M506 746 l-4 30', '#8f6a38', 2));
B.push(ell(481, 743, 40, 9, '#8f6a38', '#6a4a22', 2), path('M450 742 q10 -16 26 -4 q-14 10 -26 4 Z', '#6a9a6a', '#3f6a48', 1.6), path('M486 738 q18 -12 28 4 q-18 6 -28 -4 Z', '#7fa8a0', '#4a7470', 1.6));
F.push(line('M444 746 Q480 756 518 746', '#a87c42', 8), line('M444 746 Q480 756 518 746', '#d9b074', 3));
// the dice barrel
B.push(barrel(818, 722, 62, 72));
B.push(circ(800, 650, 7, C.cream, '#8a7a5a', 1.6), rect(836, 644, 12, 10, C.woodLL, C.woodDD, 1.6, 2));
// more cargo, so no stretch of deck is bare
B.push(crate(1010, 588, 52, 34, C.wood), crate(1002, 556, 40, 24), sack(606, 610, 46, 52, '#b8986a'), coil(548, 626, 30), jug(516, 602, C.teal), bottle(1134, 604, '#3f8a6c', 0.9), bottle(1150, 610, '#4f7fa0', 0.75));
B.push(barrel(1262, 646, 54, 62, '#9a6a40'), crate(1352, 668, 70, 40), lime(1334, 626), lime(1352, 624), lime(1370, 627), lime(1343, 612), lime(1362, 611), sack(1446, 640, 46, 52));
B.push(coil(1208, 700, 30, '#c9ad76'), crate(960, 646, 46, 28), goblet(948, 618, 0.8, '#cfd5da'), coconut(974, 610, 11), path('M990 668 L1010 652 L1016 660 L996 676 Z', C.woodLL, C.woodDD, 2));
B.push(line('M1236 690 L1340 650', C.woodD, 8), line('M1236 690 L1340 650', C.woodL, 3), at(1450, 706, lantern(0, -46, 0.9)), jug(1246, 724, C.red), orange(1270, 718, 11), orange(1286, 724, 10));
B.push(coil(724, 612, 24), crate(770, 604, 44, 30, C.wood), coconut(760, 563, 11), rect(584, 752, 46, 22, C.woodL, C.woodDD, 2.2, 3), line('M592 752 v22 M620 752 v22', C.iron, 4));
B.push(at(560, 782, coin(0, 0, 8) + coin(14, 6, 6)), line('M1100 596 q30 16 6 30 q-20 12 8 24', C.ropeD, 6), line('M1100 596 q30 16 6 30 q-20 12 8 24', C.rope, 3));
// open treasure chest with loot
{
  const x = 1084;
  B.push(shadow(x + 6, 760, 92, 12));
  B.push(path(`M${x - 68} 676 Q${x - 70} 616 ${x} 614 Q${x + 70} 616 ${x + 68} 676 Z`, '#8a4a30', C.woodDD, 3) + path(`M${x - 56} 676 Q${x - 58} 628 ${x} 626 Q${x + 58} 628 ${x + 56} 676 Z`, '#a8423a', C.redD, 2));
  B.push(line(`M${x - 40} 620 v54 M${x + 40} 620 v54`, C.gold, 7));
  B.push(coinPile(x, 712, 134, 46, 46), goblet(x - 44, 684, 0.9), gem(x + 6, 678, '#4fb0a0'), gem(x + 44, 694, '#c94a5a'), gem(x - 20, 696, '#5a7ac0', 0.9));
  B.push(rect(x - 70, 712, 140, 48, '#8a4a30', C.woodDD, 3, 4) + rect(x - 70, 712, 140, 9, C.gold, C.goldD, 2) + line(`M${x - 44} 714 V758 M${x + 44} 714 V758`, C.gold, 9) + rect(x - 11, 714, 22, 24, C.goldL, C.goldD, 2.4, 4) + circ(x, 724, 4, C.woodDD));
  for (let i = 0; i < 16; i++) B.push(coin(x + r(-105, 105), r(762, 778), r(5, 7)));
  B.push(gem(1176, 752, '#5a7ac0'), goblet(992, 772, 1, '#cfd5da'));
}
// the sailor patching a spare sail
{
  const x = 888, y = 668;
  B.push(shadow(x + 10, 748, 90, 14));
  B.push(path(`M${x - 24} 702 Q${x - 28} ${y} ${x} ${y - 4} Q${x + 28} ${y} ${x + 24} 702 Z`, C.teal, C.tealD, 2.4));
  B.push(circ(x, y - 24, 21, '#c98a5e', '#8a5a38', 2.4), path(`M${x - 23} ${y - 30} Q${x} ${y - 62} ${x + 23} ${y - 30} Q${x} ${y - 40} ${x - 23} ${y - 30} Z`, C.gold, C.goldD, 2.4));
  B.push(circ(x - 7, y - 24, 2.4, '#2a1a12') + circ(x + 7, y - 24, 2.4, '#2a1a12') + line(`M${x - 8} ${y - 15} q8 7 16 0`, '#6a2a1a', 2.4));
  B.push(path('M820 708 Q860 688 896 702 Q940 690 988 714 Q996 740 970 752 Q920 764 880 752 Q832 764 814 740 Q806 718 820 708 Z', C.sail, C.sailD, 3));
  B.push(line('M834 716 q30 12 20 34 M904 704 q-10 24 8 48 M952 708 q-6 20 14 36', C.sailD, 2), patch(850, 732, 34, 22, '#d9a08a', -10), patch(962, 728, 26, 22, '#bcd3c6', 8));
  B.push(circ(x - 26, 706, 7, '#c98a5e', '#8a5a38', 1.8), circ(x + 24, 710, 7, '#c98a5e', '#8a5a38', 1.8), line(`M${x - 20} 704 l18 -6`, '#8d959c', 2), line(`M${x - 2} 698 q14 10 26 12`, C.red, 1.8));
}
// bucket and mop
B.push(line('M648 640 L694 766', C.woodD, 6), path('M684 760 q18 -4 26 6 l6 20 q-14 6 -22 0 q-10 8 -24 2 Z', '#d9d2c0', '#8a8272', 2), line('M690 772 l-6 14 M700 770 v18 M708 772 l6 12', '#a8a090', 2));
B.push(shadow(744, 768, 28, 6) + path('M722 730 H766 L760 768 H728 Z', C.wood, C.woodDD, 2.4) + line('M724 742 H764 M727 758 H761', C.iron, 4) + ell(744, 730, 22, 7, '#8fd0c8', C.woodDD, 2.2) + line('M722 730 Q744 700 766 730', C.iron, 3));
B.push(coil(776, 764, 36, '#c9ad76'), coil(1234, 768, 42), coil(640, 774, 24));
// hammock between the fore mast and a post
B.push(line('M1552 540 V706', C.woodD, 9), circ(1552, 540, 8, C.gold, C.goldD, 2));
B.push(rope('M1284 556 L1330 604 M1284 556 L1338 626 M1552 556 L1512 602 M1552 556 L1500 624', 3.4));
B.push(path('M1328 604 Q1418 668 1514 600 Q1500 672 1420 682 Q1346 676 1328 604 Z', C.red, C.redD, 3) + line('M1340 628 Q1420 690 1502 626 M1352 648 Q1420 692 1488 648', C.cream, 5) + ell(1360, 626, 24, 14, C.sail, C.sailD, 2.4, ' transform="rotate(26 1360 626)"'));
B.push(sack(1314, 718, 56, 62), crate(1418, 724, 60, 34, C.wood), coconut(1406, 682, 11), lemon(1430, 684, 0.8, 10));
// the ship's cat asleep
B.push(shadow(1372, 786, 50, 8));
B.push(live('cat', ell(1368, 768, 42, 22, '#e39a4c', '#8a5020', 2.4) + line('M1358 748 q4 12 -2 22 M1376 748 q6 12 0 24 M1394 754 q4 10 -2 18', '#b8702c', 4)));
B.push(circ(1334, 766, 18, '#e39a4c', '#8a5020', 2.4) + path('M1318 758 l-2 -18 14 9 Z M1338 749 l13 -10 0 19 Z', '#e39a4c', '#8a5020', 2.2) + line('M1324 766 q4 4 8 0 M1338 766 q4 4 8 0', '#4a2a10', 2) + circ(1335, 773, 2.4, '#c0605a'));
B.push(line('M1406 774 q18 6 8 16 q-22 8 -54 -2', '#8a5020', 10) + line('M1406 774 q18 6 8 16 q-22 8 -54 -2', '#e39a4c', 6));
B.push(barrel(1188, 756, 40, 46, '#a26d42'), coin(1150, 790), coin(1168, 796), orange(1462, 776, 11), lemon(1488, 786, 0.8, 30), coil(1558, 778, 30));
// laundry line between the masts
B.push(rope('M762 398 Q1010 440 1266 392', 3.6));
const hang = (x, y, w, h, col, stripe) => path(`M${x - w / 2} ${y - 3} L${x + w / 2} ${y + 1} L${x + w / 2 - 3} ${y + h} Q${x} ${y + h + 9} ${x - w / 2 + 4} ${y + h - 3} Z`, col, C.woodDD, 2) + (stripe ? line(`M${x - w / 2 + 3} ${y + h * 0.4} H${x + w / 2 - 3} M${x - w / 2 + 3} ${y + h * 0.66} H${x + w / 2 - 3}`, stripe, 5) : '') + line(`M${x - w / 2} ${y - 2} L${x + w / 2} ${y + 2}`, C.woodDD, 3);
B.push(path('M794 404 l16 -4 16 6 16 -2 10 16 -12 8 -5 -6 v36 h-34 v-34 l-7 4 -10 -10 Z', C.teal, C.tealD, 2.2), hang(892, 418, 38, 40, C.cream, C.red));
B.push(path('M1026 420 h40 l5 54 h-16 l-6 -34 -8 34 h-18 Z', '#6a7fa8', '#3a4a6c', 2.2), hang(1122, 418, 34, 30, C.gold), hang(1226, 400, 36, 46, C.cream, C.teal));

// ---- the hull, with the hold in cross-section ----
B.push(path('M-6 800 H1600 V862 Q1560 930 1470 958 H-6 Z', `url(#${ID}-hull)`, C.woodDD, 3));
{
  let d = '';
  for (let y = 828; y < 956; y += 26) d += `M0 ${y} H${y < 870 ? 1600 : 1600 - (y - 862) * 1.7}`;
  for (let i = 0; i < 40; i++) d += `M${n(r(0, 1470))} ${828 + 26 * ri(0, 3)} v26`;
  B.push(line(d, C.woodDD, 1.8, ' opacity="0.75"'));
}
B.push(rect(-6, 796, 1612, 16, C.woodL, C.woodDD, 2.6, 5), line('M0 822 H1600', C.gold, 6), line('M0 938 H1482', C.red, 14));
// portholes
const porthole = (x, y, rr = 26) => circ(x, y, rr, C.gold, C.goldD, 2.6) + circ(x, y, rr - 8, '#24484c', C.goldD, 2) + line(`M${x - rr * 0.4} ${y - rr * 0.1} q4 -10 14 -12`, '#bfe8e0', 3, ' opacity="0.7"') + [0, 1, 2, 3].map((i) => circ(x + Math.cos(i * 1.571 + 0.785) * (rr - 4), y + Math.sin(i * 1.571 + 0.785) * (rr - 4), 2, C.goldD)).join('');
B.push(porthole(140, 884, 32), porthole(342, 876), porthole(470, 880, 24), porthole(1190, 876), porthole(1420, 868, 24));
const sill = (x1, x2, y) => line(`M${x1 + 6} ${y + 8} l10 16 M${x2 - 6} ${y + 8} l-10 16`, C.woodDD, 5) + rect(x1, y, x2 - x1, 9, C.woodL, C.woodDD, 2, 2);
B.push(sill(86, 196, 868), sill(456, 546, 886));
// a net over the side, fenders and a chain
{
  let d = '';
  for (let i = 0; i <= 6; i++) d += `M${186 + i * 14} 812 l${38} 92 M${224 + i * 14} 812 l${-38} 92`;
  B.push(line(d, C.ropeD, 3), line('M186 812 H310', C.woodDD, 5));
}
for (const x of [56, 390, 1250, 1540]) B.push(rope(`M${x} 812 V844`, 4), rect(x - 12, 842, 24, 46, C.rope, C.ropeD, 2.4, 12), line(`M${x - 11} 854 H${x + 11} M${x - 11} 876 H${x + 11}`, C.ropeD, 3));
B.push(line('M1306 806 q10 30 24 40', C.iron, 4, ' stroke-dasharray="7 4"'));
// hatch with grating on the deck side
B.push(path('M556 812 H1110 V826 H556 Z', C.woodDD));
// the cut-away hold
B.push(path('M544 824 H1116 Q1122 900 1096 946 H566 Q540 900 544 824 Z', '#5a3a26', C.woodL, 8));
{
  let d = '';
  for (let x = 580; x < 1100; x += 34) d += `M${x} 828 V942`;
  B.push(line(d, '#4a2e1c', 2), line('M552 838 H1108', '#3a2414', 9));
  for (const x of [746, 942]) B.push(rect(x - 6, 826, 12, 118, C.woodD, C.woodDD, 2));
}
B.push(rect(548, 936, 564, 10, C.wood, C.woodDD, 2));
B.push(shelf(568, 736, 878), shelf(874, 1090, 874));
B.push(jug(590, 876, C.teal), bottle(668, 878, '#6a8a4a', 0.6), rect(722, 862, 12, 16, C.woodL, C.woodDD, 2, 2));
B.push(bottle(884, 874, '#4f7fa0', 0.65), goblet(958, 873, 0.8), jug(1064, 872, C.red), rect(976, 862, 14, 12, C.woodLL, C.woodDD, 2, 2));
B.push(barrel(772, 936, 40, 50), sack(760, 940, 52, 36), coinPile(608, 937, 104, 40, 30), goblet(622, 912, 0.7), gem(580, 926, '#c94a5a', 0.8), coinPile(712, 938, 66, 24, 14), gem(736, 930, '#4fb0a0', 0.7));
B.push(crate(832, 936, 46, 34, C.wood), coconut(818, 892, 10), coconut(842, 894, 9), sack(912, 938, 40, 40, '#b8986a'));
B.push(rope('M942 868 L962 898 M1108 862 L1064 898', 3), path('M956 894 Q1012 932 1070 894 Q1058 932 1012 938 Q966 932 956 894 Z', C.teal, C.tealD, 2.4) + line('M964 906 Q1012 942 1062 906', C.cream, 3));
B.push(lantern(804, 838, 0.75), crate(1086, 937, 40, 30));

// ---- front sea ----
B.push(path('M-10 952 Q50 936 110 952 T230 952 T350 952 T470 952 T590 952 T710 952 T830 952 T950 952 T1070 952 T1190 952 T1310 952 T1430 950 Q1520 920 1610 936 V1010 H-10 Z', `url(#${ID}-front)`, '#bfeae0', 3));
{
  let d = '';
  for (let i = 0; i < 80; i++) { const x = r(0, 1590), y = r(964, 996); d += `M${n(x)} ${n(y)} q${n(r(5, 9))} -5 ${n(r(14, 22))} 0`; }
  B.push(line(d, '#9fdcd2', 2, ' opacity="0.75"'));
}
// flotsam: a plank, a barrel, corks, a coconut, weed
B.push(path('M46 966 L134 958 L142 974 L52 984 Z', C.wood, C.woodDD, 2.4), line('M58 972 L126 966', C.woodD, 1.6));
B.push(path('M1186 972 q30 -10 62 0', 'none', '#bfeae0', 3));
B.push(live('bob', at(596, 972, barrel(0, 14, 44, 38), 1, 68)), live('bob', coconut(760, 974, 14), -2), live('bob', circ(960, 976, 12, C.red, C.redD, 2) + line('M949 976 H971', C.cream, 5), -3.4), live('bob', bottle(0, 0, '#3f8a6c', 0.8) && at(1350, 984, bottle(0, 0, '#3f8a6c', 0.8), 1, 74), -1));
B.push(lemon(280, 980, 0.8, 12), orange(1064, 982, 10), path('M486 984 q14 -14 26 -2 q14 -10 22 6 q-26 10 -48 -4 Z', '#4f8a4a', '#2f5a30', 1.8), rect(1496, 962, 52, 18, C.woodL, C.woodDD, 2.2, 4));
// foam that drifts, kept clear of everything worth finding
for (const [x, y, d] of [[190, 992, 0], [690, 994, -2], [900, 990, -4], [1110, 994, -1], [1430, 992, -3]]) B.push(live('wave', line(`M${x - 34} ${y} q12 -10 24 0 q12 -10 24 0 q12 -10 24 0`, '#eafaf4', 3.4), d));

// ================================================================
// MORE CLUTTER — tackle, fishing gear, cargo and flotsam
// ================================================================
const seg = (x, y) => `${n(x)} ${n(y)}`;
const net = (x, y, w, h, col = '#8a7a50', step = 14) => {
  let d = '';
  for (let i = 0; i <= w / step; i++) d += `M${seg(x + i * step, y)} q-14 ${h / 2} 8 ${h - 6 * (i % 2)} M${seg(x + i * step, y)} q16 ${h / 2} -8 ${h - 6 * (i % 2)}`;
  return line(d, col, 2) + rope(`M${x - 4} ${y} H${x + w + 4}`, 5);
};
const tackle = (x, y1, y2) => rope(`M${x - 5} ${y1} V${y2} M${x + 5} ${y1} V${y2}`, 2.6) + pulley(x, y2 + 10) + line(`M${x} ${y2 + 30} q0 14 -8 12 q-6 -2 -4 -8`, C.iron, 4);
const float = (x, y, col) => ell(x, y, 9, 11, col, C.woodDD, 2) + line(`M${x - 9} ${y} h18`, C.cream, 3);
const floats = (x, y1, cols) => rope(`M${x} ${y1} V${y1 + 14 + cols.length * 20}`, 2.6) + cols.map((c, i) => float(x, y1 + 20 + i * 21, c)).join('');
const mop = (x, y, rot) => at(x, y, line('M0 -70 V18', C.woodD, 6) + line('M-2 16 l-10 22 M0 16 l-2 24 M2 16 l8 23 M3 15 l15 18', '#d9d2c0', 4) + rect(-7, 12, 14, 8, C.red, C.redD, 1.6, 2), 1, rot);
const jar = (x, y, col) => rect(x - 10, y - 24, 20, 24, col, '#1d3a30', 1.8, 5) + rect(x - 8, y - 30, 16, 7, C.woodL, C.woodDD, 1.4, 2) + line(`M${x - 5} ${y - 19} v13`, '#ffffff', 2, ' opacity="0.5"');
const mug = (x, y) => line(`M${x + 8} ${y - 15} q9 1 6 8 l-6 2`, C.woodDD, 3) + rect(x - 9, y - 20, 18, 20, C.wood, C.woodDD, 1.8, 3) + line(`M${x - 9} ${y - 14} h18 M${x - 9} ${y - 5} h18`, C.iron, 3);
const oar = (x, y, rot, len = 110) => at(x, y, rect(-len / 2, -3, len, 6, C.woodL, C.woodDD, 1.8, 3) + ell(len / 2 + 10, 0, 20, 8, C.woodL, C.woodDD, 2) + rect(-len / 2 - 8, -5, 12, 10, C.red, C.redD, 1.6, 3), 1, rot);
const weed = (x, y, s = 1) => at(x, y, line('M0 0 q-12 -10 -4 -22 q8 -10 -2 -20 M6 0 q10 -8 4 -18 q-4 -10 8 -16 M-7 0 q-12 -4 -14 -18', '#3f7a52', 5), s);
const plankBit = (x, y, rot, w = 46) => at(x, y, rect(-w / 2, -6, w, 12, C.wood, C.woodDD, 2, 2) + circ(-w / 2 + 7, 0, 1.8, C.ironD) + circ(w / 2 - 7, 0, 1.8, C.ironD), 1, rot);
const barnacle = (x, y, rr) => ell(x, y, rr, rr * 0.8, '#c9c2a8', '#77705c', 1.4) + ell(x, y - 1, rr * 0.35, rr * 0.25, '#5a5444');

// --- sky: a second string of flags, more gulls and clouds, a windsock of ribbons
B.push(rope('M1270 34 Q1430 70 1600 40', 2.6));
for (let i = 0; i < 8; i++) { const x = 1302 + i * 40, y = 46 + 14 * Math.sin((i / 8) * Math.PI); B.push(path(`M${x - 9} ${n(y)} h18 v20 l-9 -6 -9 6 Z`, [C.gold, C.teal, C.red, C.tealD][i % 4], C.woodDD, 1.6)); }
B.push(rope('M760 40 Q930 190 1122 84', 2.6));
for (let i = 1; i < 9; i++) { const t = i / 9, x = (1 - t) * (1 - t) * 760 + 2 * t * (1 - t) * 930 + t * t * 1122, y = (1 - t) * (1 - t) * 40 + 2 * t * (1 - t) * 190 + t * t * 84; B.push(path(`M${seg(x - 10, y - 2)} L${seg(x + 10, y + 1)} L${seg(x, y + 26)} Z`, [C.red, C.cream, C.teal, C.gold][i % 4], C.woodDD, 1.6)); }
for (const [x, y, k] of [[316, 150, 0.6], [350, 132, 0.45], [520, 190, 0.7], [986, 150, 0.8], [1012, 172, 0.5], [1070, 250, 0.55], [1530, 190, 0.9], [1560, 214, 0.6], [30, 120, 0.7], [566, 58, 0.5]]) B.push(gull(x, y, k));
for (const [x, y, k] of [[250, 60, 0.6], [590, 160, 0.5], [1080, 210, 0.6], [1580, 320, 0.7], [320, 250, 0.45]]) B.push(cloud(x, y, k, 0.6));
// a sitting gull
const sitter = (x, y, f = 1) => at(x, y, `<g transform="scale(${f} 1)">` + line('M-3 -6 V0 M5 -6 V0', C.goldD, 2.4) + p('M-20 -18 Q-8 -8 0 -22 Q10 -26 14 -18 Q14 -4 -2 -4 Q-14 -6 -20 -18 Z', C.cream, '#6a6a70', 2.4) + circ(10, -24, 7, C.cream, '#6a6a70', 2.2) + p('M16 -25 l10 2 -10 4 Z', C.gold, C.goldD, 1.4) + circ(12, -26, 1.6, '#222') + p('M-16 -17 Q-4 -20 4 -13 Q-6 -8 -16 -17 Z', '#a9b0b6', '#6a6a70', 1.6) + '</g>');
B.push(sitter(200, 37), sitter(1360, 73, -1), sitter(640, 206), sitter(34, 416));

// --- sails: reef points, stitched seams, more patches
{
  let d = '';
  for (const [x1, x2, y] of [[80, 240, 84], [660, 880, 36], [600, 930, 238], [1160, 1400, 118], [1150, 1410, 236]]) for (let x = x1; x < x2; x += 22) d += `M${x} ${y} l-2 14 M${x} ${y} l5 11`;
  B.push(line(d, C.ropeD, 2));
}
for (const [x, y, w, h, c, a] of [[200, 130, 24, 20, C.sail, 5], [806, 80, 24, 26, '#e3c98a', -8], [720, 36, 20, 16, '#bcd3c6', 6], [900, 326, 30, 34, '#e3c98a', -10], [640, 270, 24, 20, C.sail, 8], [1180, 164, 28, 26, C.sail, 4], [1362, 200, 30, 24, '#bcd3c6', -6], [1222, 110, 26, 22, '#e3c98a', 9], [1394, 290, 22, 24, C.sail, -5]]) B.push(patch(x, y, w, h, c, a));

// --- rigging: blocks and tackle, floats, coils and a rope ladder
B.push(tackle(712, 16, 86), tackle(830, 16, 66), tackle(1192, 86, 150), tackle(1352, 86, 168), tackle(92, 236, 262));
B.push(floats(1066, 110, [C.red, C.gold, C.teal]), floats(300, 62, [C.teal, C.red, C.gold]), floats(538, 120, [C.gold, C.tealD]));
B.push(net(866, 222, 60, 54, '#6f8a70', 12), net(1150, 320, 98, 44), net(286, 236, 80, 60, '#6f8a70'));
B.push(hank(596, 220), hank(930, 244, '#c9ad76'), hank(1170, 84), hank(1390, 86, '#c9ad76'), hank(62, 236));
{
  let d = '';
  for (let y = 250; y < 462; y += 19) d += `M338 ${y} h30`;
  B.push(rope('M338 44 L338 462 M368 44 L368 462', 3), line(d, C.woodD, 6), yard(256, 392, 44, 10));
}
B.push(line('M1236 398 V416 M1270 394 L1304 420 M300 44 V64 M538 96 V122', C.ropeD, 3), rope('M520 92 L556 98', 3));

// --- deck: cargo, mops, jars, mugs, fruit and fishing gear
for (const [x, y, rot] of [[636, 590, 10], [1300, 602, -8]]) B.push(mop(x, y, rot));
B.push(oar(560, 590, -6), oar(1090, 700, 24, 90), oar(1420, 592, -12, 90));
// mugs on a rack and jars in crates
B.push(rect(1150, 744, 6, 34, C.woodD, C.woodDD, 1.8), rect(1110, 772, 84, 8, C.woodL, C.woodDD, 2, 2), mug(1124, 772), mug(1150, 772), mug(1176, 772));
B.push(jar(496, 640, '#4f8a6a'), jar(518, 640, '#c08a3a'), crate(508, 652, 56, 18, C.wood), jar(1208, 622, '#4f8a6a'), jar(1230, 622, '#8a5a7a'), crate(1219, 634, 56, 18, C.wood));
B.push(crate(1096, 608, 46, 30), crate(1486, 750, 52, 34, C.wood), barrel(520, 572, 34, 40, '#9a6a40'), barrel(1330, 602, 36, 42), sack(748, 668, 40, 42, '#b8986a'), coil(1128, 726, 20), coil(498, 748, 18, '#c9ad76'), coil(1400, 606, 24), coil(720, 690, 22));
B.push(orange(1024, 578, 10), orange(1045, 578, 10), orange(1035, 561, 10), crate(1035, 594, 52, 16, C.wood));
B.push(net(706, 578, 90, 34, '#5f7d72', 12), net(1070, 640, 70, 26, '#5f7d72', 12));
// cabin wall and quarterdeck
B.push(net(70, 560, 90, 30, '#c9b27a', 12), net(286, 726, 66, 46, '#c9b27a', 11), floats(152, 664, [C.red, C.teal, C.gold]), floats(16, 662, [C.teal, C.gold]), hank(130, 676), oar(100, 764, -3, 90), coil(128, 516, 26), crate(384, 536, 42, 26), mop(16, 500, 4));

// --- hull: nets, lashed oars, fenders, weed and barnacles
B.push(net(398, 814, 56, 60), net(1116, 814, 56, 64), net(1452, 814, 74, 44), net(62, 814, 30, 50));
B.push(oar(258, 920, 3, 120), oar(1352, 916, -4, 120), oar(1206, 830, 2, 70));
B.push(floats(178, 812, [C.teal, C.red, C.gold]), floats(322, 812, [C.gold, C.teal]), floats(1136, 822, [C.red, C.gold, C.teal]), floats(1464, 812, [C.teal, C.red]), floats(428, 830, [C.red, C.gold]));
B.push(hank(286, 816), hank(520, 814, '#c9ad76'), hank(1282, 814), hank(1580, 816), tackle(1372, 806, 816));
for (let i = 0; i < 90; i++) { const x = r(0, 1480), y = r(918, 952); if ((x < 540 || x > 1118) && clear(x, y, 34)) B.push(barnacle(x, y, r(3, 7))); }
for (let x = 20; x < 1520; x += r(58, 96)) if ((x < 540 || x > 1118) && clear(x, 940, 40)) B.push(weed(x, 958, r(0.6, 1)));

// --- sea: a rowing boat, flotsam, crates, weed and foam
{
  const x = 270, y = 968;
  B.push(path(`M${x - 88} ${y - 16} H${x + 80} Q${x + 70} ${y + 22} ${x + 30} ${y + 24} H${x - 54} Q${x - 82} ${y + 14} ${x - 88} ${y - 16} Z`, C.red, C.redD, 3), rect(x - 90, y - 22, 172, 9, C.woodL, C.woodDD, 2, 4), line(`M${x - 74} ${y + 2} H${x + 66}`, C.cream, 4), rect(x - 40, y - 24, 14, 10, C.wood, C.woodDD, 1.6, 2), oar(x + 24, y - 22, -9, 120), coil(x - 58, y - 22, 16));
}
for (const [x, y] of [[520, 978], [1040, 970], [1452, 984]]) if (clear(x, y, 40)) B.push(plankBit(x, y, r(-16, 16), r(30, 58)));
B.push(crate(700, 996, 44, 28, C.wood), crate(1130, 992, 40, 26), barrel(1546, 1000, 40, 34), bottle(912, 994, '#6a8a4a', 0.6, -70), sitter(1522, 964, -1), sitter(146, 960));
B.push(net(826, 962, 70, 30, '#5f9a8a', 12), floats(1390, 946, [C.red]), float(548, 990, C.gold), float(566, 984, C.teal), float(1170, 994, C.gold));
for (const [x, y, k] of [[450, 998, 0.9], [615, 1000, 0.7], [790, 996, 0.8], [1012, 1000, 1], [1256, 998, 0.7], [356, 1002, 0.8]]) B.push(weed(x, y, k));

// ================================================================
// FOREGROUND — the things that half-hide what is behind them
// ================================================================
F.push(
  // ratline over the glasses, rope over the envelope
  rope('M590 394 Q612 420 620 446', 4), rope('M1442 376 L1500 404', 4.5), rope('M1454 366 L1492 432', 3.5),
  // chart table lip, quarterdeck rail rope
  path('M338 470 H438 L440 478 H336 Z', C.wood, C.woodDD, 2.4),
  rope('M306 400 Q318 420 312 440', 4),
  // coil in front of the things near the front edge
  coil(808, 792, 17, '#c9ad76'), coil(1256, 794, 14), coil(674, 786, 14),
  // the crow's nest rim
  rect(690, 147, 140, 10, C.woodL, C.woodDD, 2.4, 4),
  // fore top rail
  line('M1286 196 H1332', C.woodD, 5),
  // coins spilling over the loot
  [[1090, 728], [1116, 726], [1098, 731], [1044, 684], [1076, 685], [588, 932], [552, 930], [690, 936], [724, 936]].map(([x, y]) => coin(x, y, 7)).join(''),
  // shelf things in front
  goblet(122, 653, 0.6, '#cfd5da'), rect(352, 641, 12, 11, C.woodL, C.woodDD, 1.8, 2),
  // a few more things half in front of a hiding place
  line('M1288 180 H1326', C.woodD, 4), rope('M134 314 Q152 336 170 340', 3), rope('M1476 836 Q1490 862 1512 868', 2.6), rope('M1314 858 Q1334 884 1352 886', 2.6),
  bottle(112, 653, '#3f8a6c', 0.5), rect(128, 852, 7, 16, C.woodL, C.woodDD, 1.6, 2), rect(874, 922, 14, 16, C.woodL, C.woodDD, 2, 2),
  coil(1530, 796, 13, '#c9ad76'), coil(44, 738, 12),
  // net strands over the crab and the starfish
  line('M196 836 L246 896 M250 838 L206 894 M1330 494 L1368 548 M1374 496 L1336 546', C.ropeD, 2.6),
  // sack mouth over the envelope in the hold, hammock edge over the other one
  path('M736 940 Q734 918 752 920 Q772 930 794 916 Q802 930 800 940 Z', '#cbb084', '#80623a', 2.2),
  path('M1392 626 Q1428 640 1456 620 Q1450 644 1420 648 Q1396 644 1392 626 Z', C.red, C.redD, 2.4) + line('M1398 636 Q1424 648 1450 632', C.cream, 4),
  // hold post and barrel hoop
  line('M906 846 Q932 860 946 884', C.ropeD, 3),
  // wave tops lapping the floating things
  path('M366 980 Q382 970 396 978 T428 976 Q416 994 394 990 Q374 994 366 980 Z', '#2c8489'), line('M366 980 Q382 970 396 978 T428 976', '#bfeae0', 3),
  path('M1182 978 Q1198 968 1214 976 T1252 974 Q1240 992 1218 988 Q1196 992 1182 978 Z', '#2c8489'), line('M1182 978 Q1198 968 1214 976 T1252 974', '#bfeae0', 3),
  // bulwark pins in front
  pin(670, 530, C.wood), pin(1220, 604, C.wood),
  // laundry rope over the peg and the fish
  rope('M916 420 Q940 428 964 424', 3.6),
);

// ================================================================
// HIDDEN OBJECTS — drawn around the origin
// ================================================================
const ART = {
  sleutel: circ(-26, 0, 14, 'none', C.goldD, 11) + circ(-26, 0, 14, 'none', C.gold, 6) + p('M-13 -5 H38 V16 H30 V8 H24 V14 H16 V5 H-13 Z', C.gold, C.goldD, 3) + line('M-8 -1 H34', C.goldL, 2.4),
  schaar: p('M-4 -5 L42 -20 L44 -15 L4 4 Z', '#c9d2d8', '#4a5660', 2.6) + p('M-4 5 L42 20 L44 15 L4 -4 Z', '#aeb9c2', '#4a5660', 2.6) + ell(-24, -15, 14, 11, 'none', C.redD, 10) + ell(-24, -15, 14, 11, 'none', C.red, 5) + ell(-24, 15, 14, 11, 'none', C.redD, 10) + ell(-24, 15, 14, 11, 'none', C.red, 5) + line('M-13 -9 L2 1 M-13 9 L2 -1', C.redD, 6) + circ(2, 0, 3.6, C.ironD),
  bril: circ(-21, 0, 15, '#cfeae6', C.ironD, 5, ' fill-opacity="0.45"') + circ(21, 0, 15, '#cfeae6', C.ironD, 5, ' fill-opacity="0.45"') + line('M-6 -3 Q0 -11 6 -3', C.ironD, 5) + line('M-36 -3 Q-45 -10 -43 6 M36 -3 Q45 -10 43 6', C.ironD, 4.5) + line('M-28 -6 l7 -5 M14 -6 l7 -5', '#ffffff', 3),
  kaars: ell(0, 30, 24, 8, C.gold, C.goldD, 3) + line('M20 28 q14 -4 8 -12 q-6 -4 -9 4', C.goldD, 4) + p('M-10 29 V-14 Q-10 -18 -5 -18 H6 Q10 -18 10 -14 V29 Q0 34 -10 29 Z', '#eadbb4', '#9a8458', 2.6) + p('M-10 -12 q4 2 4 12 q4 5 6 -2 v-9 Z', '#fffaf0') + line('M0 -18 v-6', '#4a3420', 3) + p('M0 -44 Q10 -32 6 -26 Q0 -20 -6 -26 Q-10 -32 0 -44 Z', '#f8a82e', '#b8561a', 2.4) + ell(0, -28, 3, 5, '#ffe37a'),
  lepel: ell(0, -30, 13, 18, '#c5cdd4', '#535e68', 3) + ell(0, -31, 7.5, 12, '#e8edf1') + p('M-3.5 -13 H3.5 L5 36 Q6 45 0 45 Q-6 45 -5 36 Z', '#c5cdd4', '#535e68', 3) + line('M-1 -8 V34', '#ffffff', 2),
  appel: p('M0 -16 Q14 -27 25 -13 Q33 2 22 20 Q13 34 0 27 Q-13 34 -22 20 Q-33 2 -25 -13 Q-14 -27 0 -16 Z', '#c8402f', '#77201a', 3) + p('M-18 -8 Q-21 4 -13 14 Q-20 -2 -10 -14 Z', '#f08a6a') + line('M0 -16 Q-1 -27 5 -33', '#5a3a1a', 4) + p('M3 -26 Q14 -38 26 -29 Q14 -18 3 -26 Z', '#5f9a3a', '#356020', 2.4),
  envelop: rect(-38, -25, 76, 50, '#ecdcb6', '#8a7656', 3, 3) + line('M-36 23 L-10 0 M36 23 L10 0', '#b8a47e', 2.4) + p('M-38 -25 L0 8 L38 -25 Z', '#e2cfa4', '#8a7656', 3) + circ(0, 7, 7, C.red, C.redD, 2.4),
  wasknijper: p('M-10 -34 H-2 L-1 35 L-9 35 Q-12 0 -10 -34 Z', C.woodLL, C.woodD, 2.8) + p('M10 -34 H2 L1 35 L9 35 Q12 0 10 -34 Z', '#d2a56f', C.woodD, 2.8) + rect(-12, -8, 24, 10, '#aeb6bd', C.ironD, 2.2, 4) + line('M-9 14 h7 M2 14 h7', C.woodD, 2),
  dobbelsteen: p('M-24 -12 L-10 -26 H24 L10 -12 Z', '#eeddb4', '#6a5a40', 3) + p('M10 -12 L24 -26 V10 L10 24 Z', '#bfa476', '#6a5a40', 3) + rect(-24, -12, 34, 36, '#dcc592', '#6a5a40', 3, 4) + [[-16, -3], [-7, 6], [2, 15]].map(([x, y]) => circ(x, y, 4, '#2a1a12')).join('') + ell(7, -19, 5, 3, '#2a1a12') + ell(17, -10, 3, 4, '#2a1a12') + ell(17, 8, 3, 4, '#2a1a12'),
  sok: p('M-14 -36 H14 V4 Q14 14 24 18 Q36 26 28 36 Q18 44 0 34 Q-14 26 -14 8 Z', '#e2d0a8', C.redD, 3) + line('M-13 -18 H13 M-13 -4 H13 M-12 10 L12 8', C.red, 7) + rect(-15, -38, 30, 11, C.red, C.redD, 2.4, 3) + p('M24 18 Q36 26 28 36 Q22 40 14 38 Q28 32 24 18 Z', C.red, C.redD, 2.2) + line('M-6 -37 v9 M2 -37 v9', C.redD, 1.8),
  anker: circ(0, -33, 9, 'none', C.ironD, 7) + circ(0, -33, 9, 'none', '#6f6a66', 3) + p('M-5 -24 H5 V28 H-5 Z', '#6f6a66', C.ironD, 3) + rect(-22, -17, 44, 9, '#6f6a66', C.ironD, 3, 4) + p('M-36 6 L-23 4 L-21 9 Q-16 24 0 26 Q16 24 21 9 L23 4 L36 6 L30 20 L28 15 Q20 36 0 38 Q-20 36 -28 15 L-30 20 Z', '#6f6a66', C.ironD, 3) + line('M-2 -20 V22', '#9a948c', 2),
  kompas: circ(0, -33, 6, 'none', C.goldD, 5) + circ(0, 2, 30, C.gold, C.goldD, 3.4) + circ(0, 2, 22, C.cream, C.goldD, 2.4) + p('M0 -17 L7 2 H-7 Z', C.red, C.redD, 1.6) + p('M0 21 L7 2 H-7 Z', '#3a4a66', '#1a2438', 1.6) + circ(0, 2, 3.4, C.gold, C.goldD, 1.6) + line('M-20 2 h6 M14 2 h6', C.woodDD, 3),
  verrekijker: rect(-50, -13, 38, 26, C.redD, '#4a1a16', 3, 3) + rect(-12, -10, 32, 20, C.gold, C.goldD, 3, 2) + rect(20, -7.5, 28, 15, C.goldL, C.goldD, 3, 2) + rect(-54, -15, 9, 30, C.gold, C.goldD, 2.6, 2) + rect(-15, -14, 7, 28, C.gold, C.goldD, 2.4, 2) + rect(17, -11, 6, 22, C.gold, C.goldD, 2.2, 2) + rect(46, -9, 7, 18, C.gold, C.goldD, 2.4, 2) + line('M-42 -7 H-18 M-8 -5 H14', '#ffffff', 2.4, ' opacity="0.5"'),
  schatkaart: p('M-36 -28 Q-12 -22 10 -28 Q24 -30 36 -26 L34 27 Q14 22 -6 28 Q-22 30 -36 26 Z', '#e8d29a', '#8a6a34', 3) + rect(-44, -31, 11, 60, '#cfae6c', '#7a5a28', 3, 5) + rect(32, -30, 11, 60, '#cfae6c', '#7a5a28', 3, 5) + p('M-26 6 Q-24 -12 -8 -10 Q0 -20 12 -12 Q26 -10 22 4 Q26 18 8 16 Q-6 24 -14 14 Q-28 18 -26 6 Z', '#a8b86a', '#6a7a38', 2) + line('M-22 10 Q-8 -4 0 6 T16 -2', '#5a3a1a', 3, ' stroke-dasharray="4 5"') + line('M10 -9 l13 13 M23 -9 l-13 13', '#c0302a', 5),
  kroon: p('M-32 20 L-36 -20 L-17 -3 L0 -28 L17 -3 L36 -20 L32 20 Z', C.gold, C.goldD, 3.4) + rect(-32, 10, 64, 14, C.goldL, C.goldD, 3, 3) + circ(-36, -22, 5, C.goldL, C.goldD, 2) + circ(0, -30, 5, C.goldL, C.goldD, 2) + circ(36, -22, 5, C.goldL, C.goldD, 2) + circ(0, 17, 5, '#c8303e', '#701820', 1.6) + circ(-19, 17, 3.6, '#3f9aa0', '#1d5a62', 1.4) + circ(19, 17, 3.6, '#3f9aa0', '#1d5a62', 1.4) + circ(0, 0, 4, '#3f9aa0'),
  vis: p('M22 0 L44 -20 Q38 0 44 20 Z', '#4f8a8c', '#24505e', 3) + p('M-42 0 Q-24 -24 4 -20 Q22 -14 28 0 Q22 14 4 20 Q-24 24 -42 0 Z', '#74a9a4', '#24505e', 3) + p('M-40 3 Q-16 22 12 14 Q22 10 28 0 Q6 12 -40 3 Z', '#bcd8cc') + p('M-6 -21 Q6 -32 16 -16 Z', '#4f8a8c', '#24505e', 2.4) + line('M-18 -14 Q-10 0 -18 14 M0 -8 q7 5 0 11 M10 -10 q7 6 0 12', '#24505e', 2.2) + circ(-28, -4, 6, '#ffffff', '#24505e', 2) + circ(-29, -4, 3, '#10202a') + line('M-41 3 q6 1 8 4', '#24505e', 2.4),
  krab: line('M-20 8 L-38 6 L-42 18 M-18 14 L-32 18 L-34 28 M20 8 L38 6 L42 18 M18 14 L32 18 L34 28', '#732a22', 5) + line('M-18 -4 L-31 -14 M18 -4 L31 -14', '#732a22', 7) + p('M-30 -12 Q-46 -16 -42 -28 Q-38 -36 -32 -32 L-34 -23 L-27 -29 Q-20 -18 -30 -12 Z', '#c0574a', '#732a22', 3) + p('M30 -12 Q46 -16 42 -28 Q38 -36 32 -32 L34 -23 L27 -29 Q20 -18 30 -12 Z', '#c0574a', '#732a22', 3) + ell(0, 7, 26, 18, '#b54c42', '#732a22', 3) + line('M-8 -10 v-9 M8 -10 v-9', '#732a22', 4) + circ(-8, -20, 4.6, '#fff', '#3a1008', 2) + circ(8, -20, 4.6, '#fff', '#3a1008', 2) + circ(-8, -20, 2, '#10100f') + circ(8, -20, 2, '#10100f') + line('M-8 12 q8 6 16 0', '#732a22', 2.6),
  zeester: p('M0 -36 Q5 -30 9 -13 Q27 -13 35 -9 Q34 -3 16 6 Q22 22 21 32 Q14 33 0 17 Q-14 33 -21 32 Q-22 22 -16 6 Q-34 -3 -35 -9 Q-27 -13 -9 -13 Q-5 -30 0 -36 Z', '#d38a42', '#8a4a1c', 3) + [[0, -24], [0, -12], [0, 1], [11, -5], [22, -8], [-11, -5], [-22, -8], [8, 12], [15, 24], [-8, 12], [-15, 24]].map(([x, y]) => circ(x, y, 2.6, '#ffd596')).join(''),
  schelp: p('M-10 26 L-12 17 Q-34 4 -30 -14 Q-27 -20 -20 -19 Q-18 -28 -9 -26 Q-4 -33 4 -28 Q13 -31 17 -23 Q28 -24 29 -14 Q34 2 12 17 L10 26 Z', '#dfb995', '#8a5a3c', 3) + line('M-4 18 L-24 -13 M-2 18 L-13 -22 M0 18 L0 -27 M2 18 L13 -22 M4 18 L24 -14', '#c4846a', 2.6) + rect(-14, 17, 28, 9, '#d3a682', '#8a5a3c', 2.4, 4),
  banaan: p('M-38 -12 Q-22 18 8 17 Q28 15 38 -6 L43 -9 L45 -3 L40 0 Q32 28 4 30 Q-30 30 -42 -8 Z', '#f2cb34', '#8a6a10', 3) + line('M-33 -2 Q-14 26 16 21 Q30 17 37 3', '#fbe47a', 3) + p('M-42 -8 L-42 -17 L-35 -16 L-37 -11 Z', '#6a5018', '#4a3610', 2),
};
const NAMES = {
  sleutel: 'Sleutel', schaar: 'Schaar', bril: 'Bril', kaars: 'Kaars', lepel: 'Lepel', appel: 'Appel', envelop: 'Envelop', wasknijper: 'Wasknijper', dobbelsteen: 'Dobbelsteen', sok: 'Sok',
  anker: 'Anker', kompas: 'Kompas', verrekijker: 'Verrekijker', schatkaart: 'Schatkaart', kroon: 'Kroon', vis: 'Vis', krab: 'Krab', zeester: 'Zeester', schelp: 'Schelp', banaan: 'Banaan',
};
// ---- company: real ship's things of matching shape and colour, stored neatly by each hiding place ----
{
  // a wooden tackle block standing on y
  const block = (x, y, w = 18, col = '#dcc592') => rect(x - w / 2, y - w, w, w, col, '#6a5a40', 2, 3) + line(`M${x - w / 2} ${y - w / 2} h${w}`, C.ropeD, 2.6) + circ(x, y - w / 2, 2.4, C.iron);
  const ball = (x, y, col, rr = 10) => circ(x, y - rr, rr, col, C.woodDD, 2) + line(`M${x - rr} ${y - rr} h${rr * 2}`, C.cream, 2.6);
  const cork = (x, y, w = 17) => path(`M${x - w / 2} ${y - w * 0.8} H${x + w / 2} L${x + w * 0.36} ${y} H${x - w * 0.36} Z`, '#d8b291', '#8a5a3c', 2) + ell(x, y - w * 0.8, w / 2, w * 0.16, '#e8c8a6', '#8a5a3c', 1.6);
  const tray = (x, y, w, inner) => inner + rect(x - w / 2, y - 9, w, 11, C.wood, C.woodDD, 2, 2);
  const rail = (x1, x2, y) => rect(x1, y - 4, x2 - x1, 8, C.woodL, C.woodDD, 1.8, 3) + circ(x1 + 4, y, 1.6, C.ironD) + circ(x2 - 4, y, 1.6, C.ironD);
  const hook = (x, y) => line(`M${x} ${y} V${y + 24} q-1 12 -11 9 q-6 -3 -4 -9`, C.ironD, 7) + line(`M${x} ${y} V${y + 24} q-1 12 -11 9 q-6 -3 -4 -9`, '#6f6a66', 3.6);
  const ring = (x, y) => line(`M${x} ${y} v8`, C.ironD, 4) + circ(x, y + 19, 11, 'none', C.ironD, 7) + circ(x, y + 19, 11, 'none', '#6f6a66', 3.6);
  const redCoil = (x, y) => circ(x, y + 3, 1, C.ironD) + ell(x, y + 16, 10, 13, 'none', C.redD, 7) + ell(x, y + 16, 10, 13, 'none', C.red, 3.6) + rect(x - 5, y, 10, 8, C.wood, C.woodDD, 1.6, 2);
  const spool = (x, y) => rect(x - 7, y - 20, 14, 18, C.red, C.redD, 2, 2) + rect(x - 10, y - 24, 20, 6, C.woodL, C.woodDD, 1.8, 2) + rect(x - 10, y - 4, 20, 6, C.woodL, C.woodDD, 1.8, 2);
  const flask = (x, y) => path(`M${x - 6} ${y} V${y - 17} Q${x - 6} ${y - 21} ${x - 3} ${y - 22} V${y - 30} H${x + 3} V${y - 22} Q${x + 6} ${y - 21} ${x + 6} ${y - 17} V${y} Z`, '#e6d8b0', '#8a7a50', 1.8) + rect(x - 3, y - 34, 6, 5, C.wood, C.woodDD, 1.2);
  const folded = (x, y, w = 36) => [0, 1, 2].map((i) => rect(x - w / 2 + (i % 2) * 2, y - 8 - i * 8, w, 8, i % 2 ? '#e2cfa4' : '#ecdcb6', '#8a7656', 1.8, 3)).join('');
  const towel = (x, y, h = 32) => path(`M${x - 8} ${y} H${x + 8} L${x + 9} ${y + h} H${x - 9} Z`, '#e2d0a8', C.redD, 2) + line(`M${x - 8} ${y + h * 0.4} h16 M${x - 9} ${y + h * 0.7} h18`, C.red, 4);
  const rod = (x, y, len = 46) => rect(x - len / 2, y - 4, len, 8, C.redD, '#4a1a16', 2, 4) + [-0.3, 0.3].map((f) => rect(x + len * f - 3, y - 5, 6, 10, C.gold, C.goldD, 1.6, 1.5)).join('');
  const block2 = (x, y1, y2) => rope(`M${x} ${y1} V${y2 - 14}`, 2.4) + pulley(x, y2, 0.9);
  const at2 = (...a) => B.push(a.join(''));

  // blocks, neatly stacked, keep the die company
  at2(block(560, 797), block(579, 797), block(569, 779), block(629, 797), block(648, 797, 18, '#c9a46e'), block(638, 779));
  at2(block(100, 868), block(119, 868, 18, '#c9a46e'), block(110, 850), block(165, 868), block(184, 868));
  at2(block(894, 936, 18, '#c9a46e'), block(913, 936), block(903, 918));
  // ironwork on short rails for the anchor
  at2(rail(1276, 1308, 844), hook(1294, 846), rail(1350, 1392, 844), ring(1362, 846), hook(1388, 846));
  at2(rail(600, 632, 508), hook(618, 510), rail(678, 718, 508), ring(690, 510), hook(712, 510));
  at2(rail(6, 24, 700), hook(18, 702), rail(56, 80, 700), ring(68, 702));
  // strings of floats and floats in the net for the starfish
  at2(floats(1456, 812, ['#d38a42', '#d38a42', '#d38a42']), floats(1520, 814, ['#d38a42', '#c9a46e', '#d38a42']));
  at2(ball(1322, 540, '#d38a42'), ball(1382, 528, '#d38a42'), ball(1374, 564, '#c9a46e'), ball(1324, 508, '#c9a46e'));
  at2(tray(252, 792, 46, ball(240, 788, '#d38a42') + ball(262, 788, '#d38a42')), tray(304, 794, 40, ball(294, 790, '#d38a42') + ball(313, 790, '#d38a42')));
  // cork bungs for the sea shell
  at2(cork(470, 886), cork(531, 886), cork(541, 886, 12));
  at2(cork(70, 652), cork(89, 652), cork(25, 652, 13));
  at2(tray(1470, 796, 44, cork(1459, 792) + cork(1479, 792) + cork(1469, 778)), tray(1546, 796, 36, cork(1538, 792) + cork(1555, 792)));
  // cream bottles for the candle
  at2(flask(40, 470), flask(92, 470));
  at2(flask(986, 874), flask(1000, 874), flask(1048, 874));
  at2(flask(356, 652), flask(304, 652), flask(318, 652));
  // towels and folded cloths for the sock and the envelope
  at2(towel(1150, 414), towel(1204, 409));
  at2(towel(148, 418), towel(114, 418));
  at2(folded(972, 918, 30), folded(1048, 914, 28));
  at2(folded(806, 936), folded(722, 938, 30));
  at2(folded(1384, 640, 30), folded(1470, 628, 30));
  at2(rope('M1430 366 L1446 380 M1500 420 L1512 436', 2), rect(1424, 376, 30, 24, '#ecdcb6', '#8a7656', 2, 2), rect(1498, 428, 30, 24, '#e2cfa4', '#8a7656', 2, 2), line('M1424 388 h30 M1498 440 h30', C.red, 4));
  // teal washing, floats and weed for the fish
  at2(towel(1054, 414, 44), towel(1108, 415, 40).replace(/#e2d0a8/g, '#74a9a4').replace(new RegExp(C.red, 'g'), C.cream));
  at2(weed(1184, 988, 1), weed(1250, 990, 0.9), ball(1176, 976, '#4f8a8c'), ball(1262, 970, '#4f8a8c'));
  at2(ball(452, 746, '#4f8a8c'), ball(513, 744, '#4f8a8c'));
  // brass blocks and cups for the compass
  at2(pulley(150, 282), pulley(150, 374));
  at2(goblet(654, 936, 0.8), goblet(726, 936, 0.7));
  at2(pulley(1270, 388), block2(1236, 398, 436), block2(1304, 394, 430));
  // brass-banded spars for the spyglass
  at2(rod(1234, 172, 40), rod(1266, 198, 60));
  at2(rod(390, 413), rod(282, 413, 30));
  at2(rod(1262, 758, 52), rod(1262, 796, 52), rod(1212, 778, 34));
  // red twine for the scissors
  at2(redCoil(728, 470), redCoil(798, 470));
  at2(redCoil(66, 620), redCoil(130, 620));
  at2(spool(908, 750), spool(982, 738));
  // red floats for the crab
  at2(tray(856, 796, 46, ball(845, 792, C.red) + ball(867, 792, C.red) + ball(856, 776, C.red)), tray(760, 796, 40, ball(751, 792, C.red) + ball(770, 792, C.red)));
  at2(floats(184, 830, [C.red, C.red]), floats(262, 830, [C.red, C.red]));
  at2(ball(50, 964, C.red, 12), ball(134, 962, C.red, 11));
}

// things the objects hang from
B.push(line('M318 672 V683', C.ironD, 2.4), line('M760 440 V452', C.ironD, 3), circ(760, 440, 3.6, C.ironD), line('M1270 398 V408', C.ropeD, 2.4), line('M150 298 V311', C.ropeD, 2.4), circ(150, 298, 3.6, C.ironD), line('M40 700 V704', C.ironD, 2.4), line('M656 482 V516', C.ropeD, 3), line('M1082 424 V438', C.ropeD, 2.4));
// pegs for the drying fish, sail nail for the map
F.push(circ(760, 571, 3.6, C.ironD));

const objects = Object.keys(SPOTS).map((id) => {
  const [[x, y, scale, rotate], ...rest] = SPOTS[id];
  return { id, name: NAMES[id], svg: `<g>${ART[id]}</g>`, x, y, scale, rotate, spots: rest.map(([sx, sy, s, rt]) => ({ x: sx, y: sy, scale: s, rotate: rt })) };
});

const lin = (name, stops, x2 = 0, y2 = 1) => `<linearGradient id="${ID}-${name}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const defs = [
  lin('sky', [[0, '#6fb3c6'], [0.55, '#bcd9cc'], [1, '#f8dcaa']]),
  lin('sea', [[0, '#57a9a6'], [0.4, '#2f8589'], [1, '#1d5a66']]),
  lin('front', [[0, '#3a9a98'], [1, '#1c5c68']]),
  lin('sail', [[0, '#f6ecd2'], [1, '#e4d2aa']]),
  lin('mast', [[0, '#c4925c'], [1, '#7a5030']], 1, 0),
  lin('deck', [[0, '#c2935f'], [1, '#d9b07a']]),
  lin('hull', [[0, '#a06c42'], [1, '#6a4228']]),
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffe7a0" stop-opacity="0.85"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>`,
].join('');

const style = `@media (prefers-reduced-motion: no-preference) {
.${ID}-flag{transform-box:fill-box;transform-origin:0% 50%;animation:${ID}-flag 3.4s ease-in-out infinite}
.${ID}-swing{transform-box:fill-box;transform-origin:50% 0%;animation:${ID}-swing 5s ease-in-out infinite}
.${ID}-bob{animation:${ID}-bob 4.6s ease-in-out infinite}
.${ID}-wave{animation:${ID}-wave 6s ease-in-out infinite}
.${ID}-gull{animation:${ID}-gull 11s ease-in-out infinite}
.${ID}-cloud{animation:${ID}-cloud 12s ease-in-out infinite}
.${ID}-parrot{transform-box:fill-box;transform-origin:40% 100%;animation:${ID}-parrot 7s ease-in-out infinite}
.${ID}-cat{transform-box:fill-box;transform-origin:50% 100%;animation:${ID}-cat 4.2s ease-in-out infinite}
@keyframes ${ID}-flag{0%,100%{transform:scale(1,1)}50%{transform:scale(0.88,1.12) rotate(3deg)}}
@keyframes ${ID}-swing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes ${ID}-bob{0%,100%{transform:translateY(-2px)}50%{transform:translateY(4px)}}
@keyframes ${ID}-wave{0%,100%{transform:translateX(-14px);opacity:0.4}50%{transform:translateX(14px);opacity:1}}
@keyframes ${ID}-gull{0%,100%{transform:translate(0,0)}50%{transform:translate(34px,-12px)}}
@keyframes ${ID}-cloud{0%,100%{transform:translateX(0)}50%{transform:translateX(26px)}}
@keyframes ${ID}-parrot{0%,70%,100%{transform:rotate(0)}78%{transform:rotate(9deg)}88%{transform:rotate(-4deg)}}
@keyframes ${ID}-cat{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,1.07)}}
}`;

export default {
  id: ID,
  title: 'Het Piratenschip',
  subtitle: 'Alle hens aan dek, er is van alles zoek!',
  thumbColor: '#2f8f90',
  since: '2027-01-02',
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie: on the mizzen boom, on the main upper yard, on the hammock post.
  secret: {
    spots: [
      { x: 92, y: 207, scale: 0.58, rotate: 0, flip: false },
      { x: 1180, y: 55, scale: 0.6, rotate: 0, flip: false },
      { x: 1553, y: 514, scale: 0.55, rotate: 0, flip: true },
    ],
  },
};
