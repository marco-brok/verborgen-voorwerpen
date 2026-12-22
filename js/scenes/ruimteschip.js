// Het Ruimteschip — the inside of a homely, cluttered cartoon spaceship without gravity.
//
// Generated procedurally like the other scenes: small helpers build SVG strings and a seeded PRNG
// (mulberry32) scatters the clutter, so the markup is identical on every load.
//
// Composition: one round cabin seen from inside. Wall segments radiate from a big domed window
// (ribs + rings), so floor, walls and ceiling are all in use. Clockwise from the top left: a round
// hatch, the ceiling pipes, the galley with a floating breakfast, a space suit and the cat with a
// bubble helmet, cargo on the floor, the control desk, the workbench with a magnetic tool board,
// the space greenhouse and two sleeping bags.
//
// Because nothing has weight, hidden objects may float at any angle. Every one of them gets the same
// company of floating decoys (see DECOYS): similar colour and shape, never a second instance of a
// hidden kind. So the background has no other scissors, keys, spectacles, pencils, spoons, socks,
// brushes, combs, dice, clips, ducks, rockets, saucers, toy robots, satellites, screwdrivers,
// torches, cog wheels, croissants or fish — not on the notes and snapshots either.

const ID = 'ruimteschip';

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
const tr = (x, y, s = 1, rot = 0) => `translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="${tr(x, y, s, rot)}">${inner}</g>`;
// Ambient animation: always a NEW classed group, never an element that already has a transform.
const live = (cls, inner, delay = 0) => `<g class="${ID}-${cls}"${delay ? ` style="animation-delay:-${n(delay)}s"` : ''}>${inner}</g>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const line = (d, col, sw = 2, extra = '') => path(d, 'none', col, sw, extra);
const shade = (x, y, rx, ry, o = 0.16) => ell(x, y, rx, ry, '#3a2c28', null, 0, ` opacity="${o}"`);
// a fat tube: dark outline, colour, thin highlight
const tube = (d, col, dark, w = 14) => line(d, dark, w + 5) + line(d, col, w) + line(d, '#ffffff', Math.max(1.5, w * 0.18), ' opacity="0.35"');

const C = {
  cream: '#f2ead8', creamD: '#b7a98c', grey: '#cfc6b8', greyD: '#8d8275', steel: '#b9bfc2', steelD: '#5f686e',
  orange: '#e8833a', orangeD: '#9a4a17', petrol: '#2f7182', petrolD: '#163f4c', mint: '#a8e6cf', mintD: '#4f9c83',
  yellow: '#f2c14e', yellowD: '#9c7319', red: '#cc5a45', redD: '#7e2f22', leaf: '#5d9a4c', leafD: '#2f5c2a',
  wood: '#c49a6c', woodD: '#7a5634', night: '#2a3560',
};

// ================================================================
// HIDDEN OBJECTS — art around the origin
// ================================================================
const ART = {
  schaar:
    line('M-6 4 L40 -15', C.steelD, 9) + line('M-6 -4 L40 15', C.steelD, 9) +
    line('M-6 4 L39 -14.6', '#d9dee0', 5) + line('M-6 -4 L39 14.6', '#eef0f1', 5) +
    [[-23, -14], [-23, 14]].map(([x, y]) => ell(x, y, 14, 11, 'none', C.petrolD, 11) + ell(x, y, 14, 11, 'none', C.petrol, 6.5)).join('') +
    line('M-12 -7 L2 1 M-12 7 L2 -1', C.petrolD, 9) + line('M-12 -7 L1 0.6 M-12 7 L1 -0.6', C.petrol, 5.5) + circ(3, 0, 3.6, C.steel, C.steelD, 1.8),
  sleutel:
    circ(-26, 0, 17, C.yellow, C.yellowD, 4) + circ(-28, 0, 6.5, '#fbf4e0', C.yellowD, 3) +
    path('M-11 -5 H38 q5 5 0 10 H34 V17 H26 V10 H21 V19 H13 V5 H-11 Z', C.yellow, C.yellowD, 3.5) + line('M-6 -1.5 H33', '#fbe39a', 2.5),
  bril:
    line('M-40 -4 L-46 -16 Q-47 -21 -41 -22 M40 -4 L46 -16 Q47 -21 41 -22', C.orangeD, 4.5) +
    [-22, 22].map((x) => circ(x, 4, 17, '#dff3f4', C.orangeD, 8) + circ(x, 4, 17, 'none', C.orange, 4.5) + line(`M${x - 9} 1 Q${x - 6} -7 ${x + 2} -8`, '#ffffff', 3)).join('') +
    line('M-6 0 Q0 -8 6 0', C.orangeD, 6),
  potlood:
    path('M-44 -8 H26 V8 H-44 Z', C.yellow, C.yellowD, 3) + rect(-44, -2.5, 70, 5, '#f9d776') +
    path('M26 -8 L46 0 L26 8 Z', '#f0d2a8', C.woodD, 2.5) + path('M38.5 -3 L46 0 L38.5 3 Z', '#3a3438') +
    rect(-52, -8, 9, 16, '#e98c86', '#9c4842', 2.5, 3) + rect(-45, -9, 8, 18, C.steel, C.steelD, 2),
  lepel:
    path('M-44 -4.5 Q-48 0 -44 4.5 Q-20 3 4 4 Q14 17 31 15 Q47 11 47 0 Q47 -11 31 -15 Q14 -17 4 -4 Q-20 -3 -44 -4.5 Z', '#d5dade', C.steelD, 3) +
    ell(29, 0, 13, 9, '#aab2b8') + line('M22 -5 Q30 -9 39 -3 M-38 0 H-2', '#ffffff', 2.4),
  sok:
    path('M-12 -38 H18 V0 Q18 14 6 22 L-13 36 Q-28 44 -34 30 Q-38 20 -26 12 L-12 2 Z', C.cream, C.petrolD, 3) +
    rect(-11, -37, 28, 11, C.orange) + rect(-11, -18, 28, 6, C.petrol) + rect(-11, -7, 28, 6, C.orange) +
    path('M-26 12 Q-38 20 -34 30 Q-30 40 -18 37 Q-14 24 -26 12 Z', C.orange) + path('M18 0 Q18 12 8 20 Q3 9 9 -1 Z', C.orange) +
    path('M-12 -38 H18 V0 Q18 14 6 22 L-13 36 Q-28 44 -34 30 Q-38 20 -26 12 L-12 2 Z', 'none', C.petrolD, 3),
  tandenborstel:
    path('M-48 -3 Q-52 1 -48 5 L2 4 Q10 9 20 7 L44 6 Q50 2 44 -1 L20 -1 Q10 -3 2 -4 Z', C.mint, C.mintD, 3) +
    [22, 27, 32, 37, 42].map((x) => rect(x - 2.2, -16, 4.4, 15, '#fdfdf8', '#6f8f98', 1.4, 2)).join('') +
    rect(20, -16, 25, 4, C.petrol) + line('M-42 1 L-8 1', '#e4fbf1', 2.5),
  kam:
    path('M-44 -15 Q0 -24 44 -15 V-2 H-44 Z', C.petrol, C.petrolD, 3) +
    Array.from({ length: 12 }, (_, i) => rect(-42 + i * 7.4, -3, 4.2, 20, C.petrol, C.petrolD, 1.4, 2)).join('') + line('M-36 -12 Q0 -18 36 -12', '#7fc0cc', 3),
  dobbelsteen:
    path('M-22 -12 L-8 -26 L26 -26 L26 8 L12 22 L-22 22 Z', '#e4dac4', '#5f5348', 3) +
    path('M12 -12 L26 -26 L26 8 L12 22 Z', '#cabd9f', '#5f5348', 2.4) + rect(-22, -12, 34, 34, '#fbf6e8', '#5f5348', 2.8, 5) +
    [[-13, -3], [3, 13], [-5, 5], [3, -3], [-13, 13]].map(([x, y]) => circ(x, y, 4, '#3a3438')).join('') +
    circ(9, -19, 3.4, '#3a3438') + circ(19, -12, 2.8, '#3a3438') + circ(19, 3, 2.8, '#3a3438'),
  paperclip:
    line('M-10 -14 V24 A10 10 0 0 0 10 24 V-26 A14 14 0 0 0 -18 -26 V28 A18 18 0 0 0 18 28 V-18', C.steelD, 8.5) +
    line('M-10 -14 V24 A10 10 0 0 0 10 24 V-26 A14 14 0 0 0 -18 -26 V28 A18 18 0 0 0 18 28 V-18', '#dbe2e6', 3.6),
  badeendje:
    path('M-32 2 Q-44 -8 -40 6 Q-38 30 -6 31 Q30 31 33 8 Q34 -3 24 -3 Q14 5 -2 1 Q-18 -5 -32 2 Z', C.yellow, C.yellowD, 3) +
    circ(13, -13, 17, C.yellow, C.yellowD, 3) + path('M27 -15 Q43 -17 44 -10 Q38 -4 26 -7 Z', C.orange, C.orangeD, 2.4) +
    circ(17, -18, 3.6, '#22202a') + circ(18.2, -19.4, 1.2, '#fff') + path('M-22 9 Q-4 2 10 11 Q-2 25 -22 9 Z', '#f8d678', C.yellowD, 2),
  raket:
    path('M-15 14 L-30 38 L-12 33 Z M15 14 L30 38 L12 33 Z', C.orange, C.orangeD, 3) +
    path('M-10 30 L0 49 L10 30 Z', C.yellow, C.orangeD, 2) +
    path('M0 -48 Q22 -26 16 10 L12 32 H-12 L-16 10 Q-22 -26 0 -48 Z', '#f7f1e2', C.petrolD, 3) +
    path('M0 -48 Q11 -38 15 -26 H-15 Q-11 -38 0 -48 Z', C.orange, C.orangeD, 2.4) +
    circ(0, -9, 9.5, '#bfe6f0', C.petrolD, 3.4) + rect(-12, 20, 24, 6, C.petrol) + line('M0 16 V38', C.orangeD, 4),
  ufo:
    path('M-20 -6 Q-18 -30 0 -30 Q18 -30 20 -6 Z', C.mint, C.petrolD, 3) + line('M-12 -13 Q-10 -23 -1 -25', '#fff', 3) +
    ell(0, 2, 46, 15, '#c3c8ca', C.steelD, 3) + path('M-30 12 Q0 30 30 12 Z', '#929a9f', C.steelD, 2.6) +
    line('M-42 -1 Q0 -13 42 -1', '#eef1f2', 3) + [-30, -10, 10, 30].map((x, i) => circ(x, 6 + (i % 3 ? 3 : 0), 4.2, C.orange, C.orangeD, 1.4)).join(''),
  robotje:
    line('M0 -34 V-45', C.petrolD, 3.5) + circ(0, -47, 4.5, C.orange, C.orangeD, 2) +
    rect(-18, -35, 36, 27, '#c9d0d2', C.petrolD, 3, 7) + circ(-8, -23, 5.5, '#fff', C.petrolD, 2) + circ(8, -23, 5.5, '#fff', C.petrolD, 2) + circ(-8, -23, 2.2, '#22303a') + circ(8, -23, 2.2, '#22303a') + line('M-7 -13 H7', C.petrolD, 2.6) +
    line('M-21 0 L-31 8 L-29 17 M21 0 L31 -8 L30 -18', C.petrolD, 7) + line('M-21 0 L-31 8 L-29 17 M21 0 L31 -8 L30 -18', C.steel, 3.6) +
    rect(-21, -7, 42, 33, C.petrol, C.petrolD, 3, 6) + rect(-12, 0, 24, 14, C.cream, C.petrolD, 2, 3) + circ(-5, 7, 3, C.orange) + circ(5, 7, 3, C.mintD) +
    rect(-17, 26, 12, 14, C.steel, C.petrolD, 2.6, 2) + rect(5, 26, 12, 14, C.steel, C.petrolD, 2.6, 2) + rect(-20, 38, 17, 7, C.orange, C.orangeD, 2, 3) + rect(3, 38, 17, 7, C.orange, C.orangeD, 2, 3),
  satelliet:
    line('M-14 0 H14', C.steelD, 5) +
    [-48, 16].map((x) => rect(x, -15, 32, 30, '#3f6fb4', '#1d3560', 3, 2) + line(`M${x + 11} -15 V15 M${x + 21} -15 V15 M${x} 0 H${x + 32}`, '#a9c8ee', 1.8)).join('') +
    rect(-13, -17, 26, 34, C.yellow, C.yellowD, 3, 4) + line('M-13 -5 H13 M-13 7 H13', C.yellowD, 1.6) +
    line('M0 -17 V-28', C.steelD, 3.5) + path('M-15 -36 Q0 -18 15 -36 Z', '#eceff0', C.steelD, 2.6) + line('M0 -30 V-41', C.steelD, 2.4) + circ(0, -42, 3, C.orange),
  schroevendraaier:
    rect(-4, -4, 44, 8, '#d3d9dc', C.steelD, 2.4) + path('M38 -4 L50 -6 V6 L38 4 Z', C.steel, C.steelD, 2.4) +
    rect(-9, -8, 9, 16, C.steel, C.steelD, 2.4, 2) +
    path('M-48 -8 Q-52 0 -48 8 Q-42 13 -34 10 L-12 11 Q-6 0 -12 -11 L-34 -10 Q-42 -13 -48 -8 Z', C.orange, C.orangeD, 3) +
    line('M-40 -4 H-16 M-40 4 H-16', C.orangeD, 2.6) + line('M-42 -8 H-18', '#ffc18a', 2),
  zaklamp:
    path('M12 -11 L30 -18 V18 L12 11 Z', C.petrol, C.petrolD, 3) + rect(-40, -11, 54, 22, C.petrol, C.petrolD, 3, 5) +
    rect(29, -20, 9, 40, C.steel, C.steelD, 2.6, 3) + ell(39, 0, 5, 16, '#ffe98c', C.yellowD, 2.4) +
    rect(-12, -16, 15, 7, C.orange, C.orangeD, 2, 3) + line('M-32 -10 V10 M-26 -10 V10 M-20 -10 V10', C.petrolD, 2) + line('M-36 -6 H8', '#8fc6d0', 2.4),
  tandwiel: (() => {
    let d = '';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      [[-0.21, 25], [-0.12, 36], [0.12, 36], [0.21, 25]].forEach(([da, rr], j) => { d += `${i || j ? 'L' : 'M'}${n(Math.cos(a + da) * rr)} ${n(Math.sin(a + da) * rr)} `; });
    }
    return path(d + 'Z', '#b7ab9c', '#5d5248', 3.4) + circ(0, 0, 18, 'none', '#8d8275', 3) + circ(0, 0, 9, '#efe8da', '#5d5248', 3.4) +
      [0, 1, 2, 3].map((i) => circ(Math.cos(i * 1.57 + 0.6) * 18, Math.sin(i * 1.57 + 0.6) * 18, 2.6, '#5d5248')).join('');
  })(),
  croissant:
    path('M-44 14 Q-40 -8 -24 -12 Q-12 -26 4 -24 Q22 -26 30 -12 Q44 -6 45 14 Q38 18 32 10 Q26 6 22 10 Q10 2 0 4 Q-12 2 -22 10 Q-28 8 -32 13 Q-38 20 -44 14 Z', '#e0a04a', '#8a521c', 3) +
    line('M-24 -11 Q-26 0 -21 9 M-7 -21 Q-13 -8 -9 3 M13 -23 Q18 -8 12 3 M30 -12 Q29 0 23 9', '#8a521c', 2.6) +
    line('M-4 -19 Q4 -22 10 -19 M-34 0 Q-32 -5 -27 -7', '#f7ce82', 3.4),
  vis:
    path('M-20 0 L-42 -18 Q-36 0 -42 18 Z', C.orange, C.orangeD, 3) + path('M-4 -16 Q6 -30 18 -15 Z', C.yellow, C.orangeD, 2.4) +
    path('M-26 0 Q-8 -24 18 -18 Q40 -10 42 1 Q36 17 12 19 Q-12 20 -26 0 Z', C.orange, C.orangeD, 3) +
    line('M17 -15 Q10 0 17 16', C.cream, 6) + line('M-6 -11 Q-11 0 -6 12', C.cream, 5) + circ(29, -4, 4.6, '#fff', '#22202a', 1.6) + circ(30, -4, 2.2, '#22202a') + line('M36 7 Q32 9 29 7', C.orangeD, 2),
};

// name, id, then three placements [x, y, scale, rotate]
const LIST = [
  ['schaar', 'Schaar', [196, 776, 0.55, 90], [1336, 304, 0.5, -35], [662, 915, 0.5, 14]],
  ['sleutel', 'Sleutel', [926, 792, 0.52, -18], [66, 262, 0.55, 62], [1312, 912, 0.5, 160]],
  ['bril', 'Bril', [446, 300, 0.48, -24], [1152, 224, 0.46, 8], [252, 922, 0.5, -6]],
  ['potlood', 'Potlood', [1132, 328, 0.52, 74], [296, 606, 0.5, -62], [762, 62, 0.5, 4]],
  ['lepel', 'Lepel', [1452, 248, 0.52, -52], [578, 655, 0.5, 28], [96, 858, 0.52, 92]],
  ['sok', 'Sok', [418, 596, 0.6, 32], [1352, 62, 0.55, -70], [842, 952, 0.58, 110]],
  ['tandenborstel', 'Tandenborstel', [1524, 398, 0.52, -76], [478, 84, 0.52, 12], [172, 524, 0.5, -28]],
  ['kam', 'Kam', [318, 190, 0.48, 58], [1086, 748, 0.46, -12], [1240, 958, 0.48, 6]],
  ['dobbelsteen', 'Dobbelsteen', [716, 792, 0.6, 10], [246, 372, 0.6, -20], [1548, 78, 0.6, 30]],
  ['paperclip', 'Paperclip', [1188, 392, 0.52, 35], [392, 796, 0.55, -40], [986, 112, 0.55, 70]],
  ['badeendje', 'Badeendje', [86, 642, 0.55, 0], [1296, 478, 0.52, -8], [1008, 532, 0.52, 24]],
  ['raket', 'Raket', [952, 244, 0.5, 42], [336, 946, 0.5, 96], [1562, 556, 0.55, -18]],
  ['ufo', 'Ufo', [642, 218, 0.55, -14], [1292, 190, 0.52, 10], [508, 954, 0.55, 18]],
  ['robotje', 'Robotje', [1184, 858, 0.6, -6], [458, 506, 0.55, 18], [1196, 76, 0.55, 142]],
  ['satelliet', 'Satelliet', [702, 500, 0.55, 26], [64, 62, 0.55, -34], [1374, 622, 0.55, 58]],
  ['schroevendraaier', 'Schroevendraaier', [304, 766, 0.52, 90], [538, 402, 0.5, -64], [1128, 924, 0.52, 22]],
  ['zaklamp', 'Zaklamp', [504, 726, 0.55, -22], [1088, 500, 0.55, 66], [52, 944, 0.55, -8]],
  ['tandwiel', 'Tandwiel', [426, 896, 0.62, 8], [888, 134, 0.55, 20], [1342, 772, 0.55, 0]],
  ['croissant', 'Croissant', [1392, 352, 0.55, -30], [232, 138, 0.52, 40], [880, 592, 0.52, 168]],
  ['vis', 'Vis', [1142, 562, 0.55, -26], [622, 342, 0.5, 150], [52, 452, 0.5, 64]],
];
const SPOT = {}; // "id#n" -> [x, y]
const ALL = [];
LIST.forEach(([id, , ...sp]) => sp.forEach(([x, y], i) => { SPOT[`${id}#${i}`] = [x, y]; ALL.push([x, y, id]); }));
const PIP = [{ x: 594, y: 56, scale: 0.6 }, { x: 250, y: 271, scale: 0.6, flip: true }, { x: 1052, y: 660, scale: 0.58 }];
const KEEP = [...ALL, ...PIP.map((p) => [p.x, p.y, 'pip'])];
const clear = (x, y, d) => KEEP.every(([sx, sy]) => Math.hypot(sx - x, sy - y) > d);

// ================================================================
// SHARED DRAWING HELPERS
// ================================================================
const LEDS = [C.mint, C.orange, C.yellow, '#ffffff', '#7fd0e0', C.red];
let blinkers = 0;
function led(x, y, col, rr = 4) {
  const dot = circ(x, y, rr, col, '#4a433c', 1.3);
  if (blinkers < 18 && R() < 0.22 && clear(x, y, 55)) { blinkers++; return live('blink', circ(x, y, rr, col) , r(0, 6)) ; }
  return dot;
}
function dial(x, y, rr, face = '#fbf7ea') {
  const a = r(-2.6, -0.4);
  return circ(x, y, rr, C.steel, C.steelD, 2) + circ(x, y, rr * 0.74, face, C.steelD, 1.2) +
    line(`M${n(x - rr * 0.55)} ${n(y)} A${n(rr * 0.55)} ${n(rr * 0.55)} 0 0 1 ${n(x + rr * 0.55)} ${n(y)}`, C.mintD, 2.2) +
    line(`M${n(x)} ${n(y)} l${n(Math.cos(a) * rr * 0.58)} ${n(Math.sin(a) * rr * 0.58)}`, C.redD, 1.8) + circ(x, y, 1.8, '#3a3438');
}
function toggle(x, y) {
  const up = R() < 0.5 ? -1 : 1;
  return rect(x - 5, y - 8, 10, 16, C.steelD, null, 0, 3) + line(`M${n(x)} ${n(y)} l${n(r(-3, 3))} ${up * 11}`, '#e9ecee', 4) + circ(x, y, 3, C.steel, '#4a433c', 1);
}
function lever(x, y, col, h = 34) {
  const dx = r(-12, 12);
  return rect(x - 8, y - 4, 16, 9, C.steelD, '#3f464b', 1.6, 3) + line(`M${n(x)} ${n(y)} l${n(dx)} ${-h}`, '#4a5258', 6) + line(`M${n(x)} ${n(y)} l${n(dx)} ${-h}`, C.steel, 3) + circ(x + dx, y - h, 7.5, col, '#4a3020', 2) + circ(x + dx - 2, y - h - 2, 2, '#fff', null, 0, ' opacity="0.6"');
}
function buttons(x, y, cols, rows, gx = 14, gy = 13, rr = 4.6) {
  let g = '';
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) g += R() < 0.5 ? led(x + i * gx, y + j * gy, pick(LEDS), rr) : rect(x + i * gx - rr, y + j * gy - rr, rr * 2, rr * 2, pick([C.cream, C.orange, C.petrol, C.steel]), '#4a433c', 1.2, 2);
  return g;
}
function screen(x, y, w, h, kind = 0) {
  let g = rect(x - 5, y - 5, w + 10, h + 10, C.grey, C.greyD, 2.4, 9) + rect(x, y, w, h, '#1f5560', '#12323a', 1.6, 5);
  if (kind === 0) for (let i = 0; i < 4; i++) g += line(`M${x + 7} ${n(y + 9 + i * (h - 14) / 4)} h${n(r(w * 0.3, w - 16))}`, C.mint, 3);
  else if (kind === 1) { let d = `M${x + 5} ${n(y + h / 2)}`; for (let i = 1; i <= 9; i++) d += ` L${n(x + 5 + i * (w - 10) / 9)} ${n(y + h / 2 + r(-h * 0.34, h * 0.34))}`; g += line(d, C.mint, 2.2); }
  else for (let i = 0; i < 6; i++) { const bh = r(6, h - 12); g += rect(x + 7 + i * (w - 12) / 6, y + h - 5 - bh, (w - 12) / 6 - 4, bh, pick([C.mint, C.yellow, C.orange])); }
  return g;
}
function note(x, y, w, h, rot, col) {
  let g = rect(-w / 2, -h / 2, w, h, col, '#9c8a66', 1.4, 1);
  for (let i = 0; i < Math.floor((h - 10) / 7); i++) g += line(`M${-w / 2 + 5} ${-h / 2 + 11 + i * 7} h${n(r(w * 0.4, w - 10))}`, '#8a7c66', 1.6);
  g += rect(-9, -h / 2 - 5, 18, 8, C.mint, null, 0, 1, ' opacity="0.85"');
  return at(x, y, g, 1, rot);
}
function photo(x, y, rot, kind) {
  let g = rect(-22, -24, 44, 48, '#fdfbf4', '#8d8275', 1.6, 2) + rect(-18, -20, 36, 32, '#a9d6e8');
  if (kind === 0) g += path('M-18 12 L-6 -6 L3 6 L9 -1 L18 12 Z', C.leaf) + circ(9, -12, 4.5, C.yellow);
  else if (kind === 1) g += rect(-18, 2, 36, 10, C.leaf) + rect(-9, -5, 17, 13, C.cream, '#8a6a4a', 1) + path('M-11 -5 L-0.5 -14 L10 -5 Z', C.red);
  else if (kind === 2) g += rect(-18, 2, 36, 10, C.yellow) + circ(-6, -2, 7, '#f0c39c') + path('M-13 -3 Q-12 -14 -3 -10 Q2 -8 1 -3 Z', '#7a4a2a') + path('M-13 12 Q-6 0 1 12 Z', C.red) + circ(9, 1, 5, '#e2aa82') + path('M3 12 Q9 3 15 12 Z', C.petrol);
  else g += rect(-18, 2, 36, 10, C.leaf) + circ(0, -7, 9, C.leafD) + rect(-2, -1, 4, 9, C.woodD);
  return at(x, y, g + line(`M-10 18 h${n(r(10, 20))}`, '#8a7c66', 1.6), 1, rot);
}
function pouch(x, y, w, h, col, dark) {
  return rect(x - w / 2, y - h / 2, w, h, col, dark, 2.2, 8) + path(`M${n(x - w / 2)} ${n(y - h / 2 + 9)} q${n(w / 2)} 12 ${n(w)} 0`, 'none', dark, 2) + circ(x, y - h / 2 + 15, 3.4, C.steel, C.steelD, 1.2) + line(`M${n(x - w / 2 + 6)} ${n(y + h / 2 - 6)} h${n(w - 12)}`, '#fff', 1.6, ' stroke-dasharray="3 4" opacity="0.6"');
}
function handhold(x, y, rot = 0, col = C.yellow) {
  return at(x, y, line('M-34 0 V-13 Q-34 -18 -28 -18 H28 Q34 -18 34 -13 V0', '#6a4a20', 9) + line('M-34 0 V-13 Q-34 -18 -28 -18 H28 Q34 -18 34 -13 V0', col, 5) + rect(-42, -3, 16, 7, C.steel, C.steelD, 1.4, 2) + rect(26, -3, 16, 7, C.steel, C.steelD, 1.4, 2), 1, rot);
}
function lampDisc(x, y, rr) {
  return circ(x, y, rr + 7, C.steel, C.steelD, 2.4) + circ(x, y, rr, '#e6fff4', C.mintD, 2.4) + circ(x - rr * 0.25, y - rr * 0.25, rr * 0.45, '#ffffff', null, 0, ' opacity="0.8"');
}
const valve = (x, y, rr, col, dark) => circ(x, y, rr, 'none', dark, 8) + circ(x, y, rr, 'none', col, 4) + line(`M${x - rr} ${y} H${x + rr} M${x} ${y - rr} V${y + rr}`, dark, 3) + circ(x, y, 5, col, dark, 2);
const vent = (x, y, w, h) => rect(x, y, w, h, C.greyD, '#6a6056', 2, 5) + Array.from({ length: Math.floor((h - 6) / 7) }, (_, i) => line(`M${x + 6} ${y + 7 + i * 7} h${w - 12}`, '#4f463e', 2.6)).join('');

// ---------- floating decoys: same colour and shape family as each hidden thing, never the thing itself ----------
const straw = (c, c2) => rect(-30, -3.5, 60, 7, c, '#6a5a50', 1.4, 3) + line('M-18 -3 l-4 6 M-4 -3 l-4 6 M10 -3 l-4 6', c2, 3);
const fork = (c, d) => path('M-32 -3 Q-36 0 -32 3 L6 3 Q10 10 16 10 L32 10 V6 H20 V2 H32 V-2 H20 V-6 H32 V-10 L16 -10 Q10 -10 6 -3 Z', c, d, 2);
const carabiner = (c, d) => line('M-6 -22 Q14 -22 14 0 Q14 22 -4 22 Q-14 22 -12 8 L-12 -10 Q-12 -22 -6 -22 Z', d, 8) + line('M-6 -22 Q14 -22 14 0 Q14 22 -4 22 Q-14 22 -12 8 L-12 -10 Q-12 -22 -6 -22 Z', c, 4);
const spring = (c) => line('M-26 0 q4 -13 9 0 q-4 11 1 0 q5 -13 10 0 q-4 11 1 0 q5 -13 10 0 q-4 11 1 0 q5 -13 10 0', c, 3.4);
const nut = (c, d) => path('M-13 0 L-6.5 -11 H6.5 L13 0 L6.5 11 H-6.5 Z', c, d, 2.4) + circ(0, 0, 5, '#efe8da', d, 2);
const washer = (c, d) => circ(0, 0, 14, 'none', d, 9) + circ(0, 0, 14, 'none', c, 5);
const block = (c, d) => rect(-14, -10, 24, 24, c, d, 2.4, 4) + path('M-14 -10 L-6 -18 H18 V6 L10 14 V-10 Z', c, d, 2) + circ(-2, 2, 6, '#fff', null, 0, ' opacity="0.45"');
const blob = (c, d) => path('M-18 2 Q-20 -16 0 -17 Q22 -18 20 2 Q24 18 2 17 Q-20 20 -18 2 Z', c, d, 2.4) + ell(-6, -7, 6, 4, '#fff', null, 0, ' opacity="0.7"');
const rag = (c, c2, d) => path('M-24 -14 Q-6 -22 6 -12 Q22 -18 24 -4 Q14 4 20 18 Q2 12 -8 20 Q-24 14 -16 2 Z', c, d, 2.4) + line('M-14 -8 Q0 -4 16 -8 M-14 7 Q-2 3 12 11', c2, 3);
const leafBit = (c, d) => path('M-24 0 Q-4 -22 24 0 Q-4 22 -24 0 Z', c, d, 2.2) + line('M-24 0 H16', d, 1.6);
const bottleBit = (c, d) => path('M-24 -10 H8 Q16 -10 18 -5 H24 V5 H18 Q16 10 8 10 H-24 Q-28 0 -24 -10 Z', c, d, 2.4) + rect(-14, -10, 14, 20, '#f6f1e4', d, 1.4);
const bowl = (c, d) => path('M-25 -8 H25 Q22 18 0 18 Q-22 18 -25 -8 Z', c, d, 2.6) + rect(-28, -13, 56, 7, c, d, 2.2, 3) + line('M-14 2 Q-8 11 2 12', '#fff', 3);
const disc = (c, d) => circ(0, 0, 21, c, d, 2.8) + circ(0, 0, 11, 'none', d, 2) + [0, 1, 2, 3].map((i) => circ(Math.cos(i * 1.57) * 16, Math.sin(i * 1.57) * 16, 2.4, d)).join('');
const bun = (c, d) => path('M-22 8 Q-24 -14 0 -15 Q24 -14 22 8 Q0 16 -22 8 Z', c, d, 2.6) + line('M-10 -8 l5 8 M3 -10 l5 8', '#f7ce82', 3);
const card = (c, d) => rect(-24, -14, 48, 28, c, d, 2.4, 3) + line('M-16 -14 V14 M-8 -14 V14 M8 -14 V14 M16 -14 V14 M-24 0 H24', d, 1.4);
const thermo = (c) => rect(-30, -4, 56, 8, '#eef4f4', '#6a7c82', 1.6, 4) + rect(-24, -1.4, 34, 2.8, c) + circ(26, 0, 6, c, '#6a7c82', 1.6);
const DECOYS = {
  schaar: [() => carabiner(C.petrol, C.petrolD), () => washer(C.petrol, C.petrolD), () => straw('#d9dee0', C.petrol)],
  sleutel: [() => washer(C.yellow, C.yellowD), () => spring(C.yellowD), () => nut(C.yellow, C.yellowD)],
  bril: [() => washer(C.orange, C.orangeD), () => carabiner(C.orange, C.orangeD), () => line('M-20 8 Q-10 -16 0 4 Q10 22 22 -6', C.orangeD, 5)],
  potlood: [() => straw(C.yellow, C.orange), () => straw(C.yellow, '#fff'), () => thermo(C.yellow)],
  lepel: [() => fork('#d5dade', C.steelD), () => spring(C.steelD), () => blob('#d5dade', C.steelD)],
  sok: [() => rag(C.cream, C.orange, C.petrolD), () => rag(C.orange, C.cream, C.orangeD), () => rag(C.cream, C.petrol, C.petrolD)],
  tandenborstel: [() => straw(C.mint, '#fff'), () => thermo(C.mintD), () => fork(C.mint, C.mintD)],
  kam: [() => card(C.petrol, C.petrolD), () => straw(C.petrol, C.mint), () => spring(C.petrol)],
  dobbelsteen: [() => block(C.cream, '#5f5348'), () => block('#fbf6e8', C.creamD), () => nut(C.cream, '#5f5348')],
  paperclip: [() => spring('#8d969c'), () => carabiner('#dbe2e6', C.steelD), () => washer('#dbe2e6', C.steelD)],
  badeendje: [() => blob(C.yellow, C.yellowD), () => blob(C.yellow, C.orangeD), () => ell(0, 0, 18, 13, C.yellow, C.yellowD, 2.6) + circ(-19, 0, 3, C.yellowD) + circ(19, 0, 3, C.yellowD)],
  raket: [() => bottleBit('#f7f1e2', C.petrolD), () => bottleBit(C.orange, C.orangeD), () => path('M-12 14 L0 -20 L12 14 Z', C.orange, C.orangeD, 2.6) + rect(-15, 12, 30, 7, C.cream, C.orangeD, 2)],
  ufo: [() => disc('#c3c8ca', C.steelD), () => bowl(C.mint, C.petrolD), () => bowl('#c3c8ca', C.steelD)],
  robotje: [() => block(C.petrol, C.petrolD), () => card(C.steel, C.steelD), () => bottleBit(C.petrol, C.petrolD)],
  satelliet: [() => card('#3f6fb4', '#1d3560'), () => block('#3f6fb4', '#1d3560'), () => block(C.yellow, C.yellowD)],
  schroevendraaier: [() => straw(C.orange, C.cream), () => bottleBit(C.orange, C.orangeD), () => thermo(C.orange)],
  zaklamp: [() => bottleBit(C.petrol, C.petrolD), () => bottleBit(C.steel, C.steelD), () => straw(C.petrol, C.petrolD)],
  tandwiel: [() => nut('#b7ab9c', '#5d5248'), () => washer('#b7ab9c', '#5d5248'), () => valve(0, 0, 15, '#b7ab9c', '#5d5248')],
  croissant: [() => bun('#e0a04a', '#8a521c'), () => bun('#d08c3c', '#8a521c'), () => blob('#e0a04a', '#8a521c')],
  vis: [() => leafBit(C.orange, C.orangeD), () => blob(C.orange, C.orangeD), () => leafBit(C.yellow, C.orangeD)],
};

// ================================================================
// BACKGROUND
// ================================================================
const B = [];
const CX = 800, CY = 372;

// --- the round hull: ribs and rings radiate from the window ---
{
  const RINGS = [262, 418, 596, 800, 1100];
  const fills = [['#f4eddd', '#e9e0cc'], ['#e6ddca', '#d8cebc'], ['#f0e8d6', '#e2d8c4'], ['#cfc5b5', '#c2b8a8']];
  const P = (rr, a) => [CX + Math.cos(a) * rr * 1.22, CY + Math.sin(a) * rr];
  B.push(rect(0, 0, 1600, 1000, '#c9bfae'));
  for (let k = 0; k < 4; k++) {
    const count = [12, 16, 20, 24][k], off = k % 2 ? 0.13 : 0;
    for (let i = 0; i < count; i++) {
      const a0 = (i / count) * Math.PI * 2 + off, a1 = ((i + 1) / count) * Math.PI * 2 + off;
      const [ax, ay] = P(RINGS[k], a0), [bx, by] = P(RINGS[k], a1), [cx, cy] = P(RINGS[k + 1], a1), [dx, dy] = P(RINGS[k + 1], a0);
      const am = (a0 + a1) / 2, rm = (RINGS[k] + RINGS[k + 1]) / 2, [mx, my] = P(rm, am);
      if (mx < -90 || mx > 1690 || my < -90 || my > 1090) continue;
      const floor = my > 700;
      const fill = floor ? ['#b7ad9e', '#a99f91'][i % 2] : my < 90 ? ['#a9c4c6', '#9ab7ba'][i % 2] : fills[k][i % 2];
      B.push(path(`M${n(ax)} ${n(ay)} A${n(RINGS[k] * 1.22)} ${RINGS[k]} 0 0 1 ${n(bx)} ${n(by)} L${n(cx)} ${n(cy)} A${n(RINGS[k + 1] * 1.22)} ${RINGS[k + 1]} 0 0 0 ${n(dx)} ${n(dy)} Z`, fill, '#9d917f', 2.6));
      if (mx < 20 || mx > 1580 || my < 20 || my > 980) continue;
      // small fittings in every segment: the "noise" of the hull
      const kind = ri(0, 7);
      [P(RINGS[k] + 16, a0 + 0.045), P(RINGS[k + 1] - 16, a1 - 0.03)].forEach(([x, y]) => B.push(circ(x, y, 3.2, '#b3a892', '#7f745f', 1)));
      const x = mx + r(-18, 18), y = my + r(-18, 18);
      // stitched seam and a row of screws along the outer edge of the segment
      for (let j = 1; j < 6; j++) {
        const [sx, sy] = P(RINGS[k + 1] - 9, a0 + ((a1 - a0) * j) / 6);
        if (sx > 0 && sx < 1600 && sy > 0 && sy < 1000) B.push(circ(sx, sy, 2.2, '#a89d88'), line(`M${n(sx - 3)} ${n(sy + 6)} h6`, '#b3a892', 1.6));
      }
      // velcro squares, hooks and cable ties
      for (let j = 0; j < 4; j++) {
        const [vx, vy] = P(r(RINGS[k] + 26, RINGS[k + 1] - 28), r(a0 + 0.06, a1 - 0.06));
        if (vx < 14 || vx > 1586 || vy < 14 || vy > 986 || Math.hypot(vx - CX, vy - CY) < 275 || !clear(vx, vy, 40)) continue;
        const v = ri(0, 3);
        if (v === 0) B.push(rect(vx - 9, vy - 7, 18, 14, pick(['#a89d88', C.mintD, C.orange, C.petrol]), '#6a6056', 1.4, 2), line(`M${n(vx - 6)} ${n(vy - 3)} h12 M${n(vx - 6)} ${n(vy + 2)} h12`, '#fff', 1.2, ' opacity="0.45"'));
        else if (v === 1) B.push(line(`M${n(vx)} ${n(vy - 8)} v9 q0 8 7 6`, '#6a6056', 3.4), circ(vx, vy - 9, 3, C.steel, '#5f686e', 1.2));
        else if (v === 2) B.push(rect(vx - 14, vy - 3.5, 28, 7, C.grey, '#8d8275', 1.4, 3), circ(vx - 9, vy, 2, '#6a6056'), circ(vx + 9, vy, 2, '#6a6056'));
        else B.push(circ(vx, vy, 6, pick([C.steel, C.cream, C.yellow]), '#6a6056', 1.6), line(`M${n(vx - 3)} ${n(vy)} h6 M${n(vx)} ${n(vy - 3)} v6`, '#6a6056', 1.6));
      }
      if (kind === 0) B.push(rect(x - 30, y - 20, 60, 40, C.grey, C.greyD, 2, 5) + buttons(x - 18, y - 8, 4, 2, 12.5, 15, 4));
      else if (kind === 1) B.push(dial(x - 16, y, 14) + dial(x + 18, y + 4, 11));
      else if (kind === 2) B.push(rect(x - 27, y - 17, 54, 34, C.petrol, C.petrolD, 2, 5) + toggle(x - 15, y) + toggle(x, y) + toggle(x + 15, y));
      else if (kind === 3) B.push(vent(n(x - 24), n(y - 17), 48, 34));
      else if (kind === 4) B.push(handhold(x, y, n(r(-25, 25)), pick([C.yellow, C.orange, C.petrol])));
      else if (kind === 5) B.push(note(x - 8, y, 30, 36, n(r(-10, 10)), pick(['#fdf0a8', '#fbf7ea', '#cdeee0'])) + note(x + 24, y + 8, 24, 26, n(r(-14, 14)), pick(['#ffd8b0', '#fbf7ea'])));
      else if (kind === 6) B.push(pouch(x, y, 46, 44, pick([C.orange, C.petrol, C.grey]), '#5a4a40'));
      else B.push(rect(x - 22, y - 9, 44, 18, C.steelD, '#3f464b', 1.6, 3) + Array.from({ length: 4 }, (_, j) => led(x - 14 + j * 9.5, y, pick(LEDS), 3.2)).join(''));
    }
  }
}

// --- ceiling: pipes, hoses, lamps, a rail ---
B.push(tube('M-20 34 Q400 96 800 34 Q1200 -20 1620 46', C.orange, C.orangeD, 16));
B.push(tube('M290 -20 V40 Q292 78 340 82 H640 Q690 84 700 40 V-20', C.petrol, C.petrolD, 13));
B.push(tube('M960 -20 V44 Q965 92 1020 96 H1110 Q1150 98 1160 140', C.steel, C.steelD, 11));
[[150, 46], [420, 60], [560, 74], [720, 45], [870, 30], [1060, 22], [1270, 8], [1480, 26]].forEach(([x, y]) => B.push(rect(x, y - 13, 15, 27, C.steel, C.steelD, 2, 3) + circ(x + 7.5, y - 7, 2, C.steelD) + circ(x + 7.5, y + 7, 2, C.steelD)));
B.push(lampDisc(656, 36, 16), lampDisc(1096, 58, 18), lampDisc(372, 28, 14));
B.push(valve(1268, 92, 24, C.red, C.redD), valve(868, 58, 17, C.petrol, C.petrolD));
B.push(handhold(540, 130, 8), handhold(1050, 140, -10, C.orange));

// --- round hatch, top left ---
B.push(circ(128, 150, 124, '#b9b0a0', '#6e6456', 4), circ(128, 150, 106, C.orange, C.orangeD, 4), circ(128, 150, 82, '#f0a35c', C.orangeD, 3));
for (let i = 0; i < 12; i++) B.push(circ(128 + Math.cos(i * 0.524) * 115, 150 + Math.sin(i * 0.524) * 115, 5, C.steel, C.steelD, 1.6));
B.push(circ(128, 122, 30, C.night, C.petrolD, 7), circ(120, 114, 2, '#fff'), circ(138, 128, 1.6, '#fff'), circ(134, 110, 1.2, '#fff'), line('M112 114 Q120 100 136 102', '#9fc4e0', 3));
B.push(valve(128, 188, 26, C.petrol, C.petrolD), rect(214, 132, 24, 52, C.steel, C.steelD, 2.4, 6), line('M74 196 Q96 222 124 228', '#c96a26', 5));

// --- the big domed window ---
B.push(circ(CX, CY, 262, '#a9a195', '#5d554a', 5), circ(CX, CY, 242, C.cream, '#8d8275', 3), circ(CX, CY, 218, C.petrol, C.petrolD, 5), circ(CX, CY, 204, C.night, '#141c38', 4));
B.push(circ(CX - 40, CY + 30, 150, '#34447a', null, 0, ' opacity="0.55"'), circ(CX + 70, CY - 60, 100, '#47558e', null, 0, ' opacity="0.45"'));
{
  let twinkles = 0;
  for (let i = 0; i < 150; i++) {
    const a = r(0, 6.283), d = Math.sqrt(R()) * 194, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d, s = R();
    if (s > 0.9) {
      const st = path(`M${n(x)} ${n(y - 8)} Q${n(x + 1)} ${n(y - 1)} ${n(x + 8)} ${n(y)} Q${n(x + 1)} ${n(y + 1)} ${n(x)} ${n(y + 8)} Q${n(x - 1)} ${n(y + 1)} ${n(x - 8)} ${n(y)} Q${n(x - 1)} ${n(y - 1)} ${n(x)} ${n(y - 8)} Z`, '#fff6cf');
      if (twinkles < 12 && clear(x, y, 50)) { twinkles++; B.push(live('twinkle', st, r(0, 5))); } else B.push(st);
    } else B.push(circ(x, y, s > 0.6 ? 2 : 1.2, pick(['#ffffff', '#dfe8ff', '#ffe9b8'])));
  }
}
// ringed planet and two moons
B.push(line('M716 434 C640 500 706 516 830 468 C950 420 980 370 902 368', '#d9b98a', 9, ' opacity="0.8"'));
B.push(circ(822, 414, 96, '#e9a15a', '#9a5a2a', 4));
B.push(path('M732 382 Q820 410 912 384 L917 402 Q822 436 728 402 Z', '#f4c787'), path('M729 430 Q820 462 915 432 L906 454 Q822 488 740 456 Z', '#c9763c'), path('M760 342 Q822 362 884 342 Q862 322 822 318 Q784 320 760 342 Z', '#f4c787'));
B.push(path('M868 334 Q930 390 905 456 Q870 514 800 508 Q870 480 888 420 Q896 372 868 334 Z', '#7a3f30', null, 0, ' opacity="0.3"'));
B.push(line('M716 434 C688 470 728 482 806 466 C880 450 960 405 952 378', '#f0d9a8', 10));
B.push(circ(690, 286, 34, '#cfd3da', '#8a90a0', 3), circ(680, 278, 8, '#aab0bd'), circ(702, 298, 6, '#aab0bd'), circ(696, 270, 4, '#aab0bd'));
B.push(circ(902, 236, 17, '#e8c9b0', '#9a7a6a', 2.6), circ(898, 232, 4, '#c9a590'));
if (clear(760, 215, 50)) B.push(live('comet', line('M742 222 L768 212', '#fff6cf', 3, ' opacity="0.6"') + circ(770, 211, 4, '#fff6cf')));
// dome glare + bolts
B.push(line('M640 312 Q678 214 778 188', '#ffffff', 9, ' opacity="0.28"'), line('M646 356 L650 338', '#ffffff', 8, ' opacity="0.28"'), line('M958 440 Q940 500 888 540', '#ffffff', 6, ' opacity="0.2"'));
for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283 + 0.08; B.push(circ(CX + Math.cos(a) * 230, CY + Math.sin(a) * 230, 6, C.steel, C.steelD, 1.8)); }

// --- sleeping bags strapped to the wall ---
function sleepbag(x, y, col, dark, light, rot) {
  return at(x, y, shade(8, 150, 46, 140) +
    path('M-36 30 Q-44 0 -20 -6 H20 Q44 0 36 30 L44 150 Q46 262 0 280 Q-46 262 -44 150 Z', col, dark, 3) +
    path('M-30 44 Q0 62 30 44 L34 150 Q34 248 0 262 Q-34 248 -34 150 Z', light, null, 0, ' opacity="0.4"') +
    line('M0 56 V258', dark, 2.4, ' stroke-dasharray="5 4"') + line('M-40 110 Q0 126 40 110 M-43 180 Q0 196 43 180', dark, 2) +
    ell(0, 22, 27, 22, '#f8f2e2', dark, 2.6) + ell(0, 26, 18, 13, '#e6dcc6') +
    rect(-52, 90, 104, 13, C.grey, C.greyD, 2, 3) + rect(-12, 87, 24, 19, C.steel, C.steelD, 2, 3) +
    rect(-52, 205, 104, 13, C.grey, C.greyD, 2, 3) + rect(-12, 202, 24, 19, C.steel, C.steelD, 2, 3), 1, rot);
}
B.push(sleepbag(392, 232, C.petrol, C.petrolD, '#7fb6c2', 4), sleepbag(492, 250, C.orange, C.orangeD, '#ffc18a', -5));
B.push(photo(372, 172, -8, 2), note(520, 205, 34, 30, 9, '#fdf0a8'));

// --- the space greenhouse ---
function tomatoPlant(x, y, h) {
  let g = line(`M${x} ${y} Q${x - 8} ${y - h * 0.5} ${x + 3} ${y - h}`, C.leafD, 4.5);
  for (let i = 0; i < 9; i++) { const ly = y - 8 - (i / 9) * h, lx = x + (i % 2 ? 1 : -1) * r(8, 22); g += at(lx, ly, leafBit(pick([C.leaf, '#6fae54', '#4a8a42']), C.leafD), n(r(0.55, 0.8)), n((i % 2 ? -1 : 1) * r(10, 40))); }
  for (let i = 0; i < 3; i++) { const tx = x + r(-16, 16), ty = y - r(14, h - 6); g += circ(tx, ty, r(7, 9), pick(['#d9493a', '#e85a42', '#e8833a']), C.redD, 1.8) + line(`M${n(tx - 4)} ${n(ty - 7)} l4 3 l4 -4`, C.leafD, 2.2); }
  return g;
}
B.push(rect(14, 292, 318, 398, '#dfe9e2', C.mintD, 5, 22), rect(28, 306, 290, 370, '#c6dfd3', '#7fb29c', 2, 14));
[318, 432, 562].forEach((y, k) => {
  B.push(rect(40, y, 266, 12, C.mint, C.mintD, 2.4, 6));
  B.push(path(`M46 ${y + 12} H300 L316 ${y + 88} H30 Z`, '#eafff5', null, 0, ' opacity="0.45"'));
  const floor = [418, 548, 662][k];
  [70, 138, 214, 282].forEach((x) => B.push(tomatoPlant(x + ri(-6, 6), floor - 20, ri(56, 78))));
  B.push(rect(34, floor - 24, 278, 30, C.cream, C.creamD, 2.6, 7), line(`M42 ${floor - 17} H304`, '#5a3f2c', 6));
  [52, 122, 192, 262].forEach((x) => B.push(rect(x, floor - 9, 34, 11, '#fff', C.creamD, 1.4, 2), line(`M${x + 5} ${floor - 3.5} h${ri(12, 24)}`, '#8a7c66', 1.6)));
  B.push(led(318, floor - 8, C.mint, 4));
});
B.push(tube('M20 300 Q-6 420 24 520 Q48 610 18 690', C.mint, C.mintD, 8));
if (clear(175, 330, 30)) B.push(live('glow', ell(175, 328, 110, 9, '#f4fff9')));

// --- snapshots and notes around the robot arm ---
B.push(rect(1088, 160, 156, 262, C.wood, C.woodD, 3, 8));
for (let i = 0; i < 26; i++) B.push(circ(r(1096, 1236), r(170, 412), r(1, 2.4), '#a87f52'));
B.push(photo(1122, 196, -7, 0), note(1200, 190, 46, 42, 6, '#fdf0a8'), photo(1210, 260, 9, 1), note(1128, 260, 52, 46, -4, '#fbf7ea'),
  note(1180, 318, 34, 48, 12, '#cdeee0'), photo(1210, 376, -10, 3), note(1116, 382, 44, 50, 5, '#ffd8b0'), note(1156, 410, 30, 24, -8, '#fdf0a8'));
// robot arm from the ceiling
B.push(tube('M1222 -20 L1244 108', C.cream, C.greyD, 24), circ(1244, 112, 22, C.orange, C.orangeD, 3), tube('M1244 112 L1232 290', C.cream, C.greyD, 18),
  circ(1232, 294, 17, C.orange, C.orangeD, 3), tube('M1232 294 L1180 462', C.cream, C.greyD, 13), circ(1178, 468, 12, C.petrol, C.petrolD, 3),
  line('M1170 476 Q1148 488 1156 512 M1186 476 Q1204 494 1186 514', C.petrolD, 8), line('M1170 476 Q1148 488 1156 512 M1186 476 Q1204 494 1186 514', C.steel, 4), circ(1244, 112, 6, C.cream), circ(1232, 294, 5, C.cream));

// --- galley ---
B.push(rect(1262, 122, 330, 456, '#e9e2d0', C.greyD, 4, 20));
B.push(rect(1276, 134, 302, 92, C.petrol, C.petrolD, 3, 9));
[1284, 1384, 1484].forEach((x) => B.push(rect(x, 141, 88, 78, '#3d8494', C.petrolD, 2, 6), rect(x + 32, 200, 24, 8, C.steel, C.steelD, 1.6, 3), line(`M${x + 8} 149 h30`, '#7fc0cc', 3)));
B.push(rect(1276, 240, 302, 194, '#f6f0e0', C.creamD, 2.4, 8));
for (let x = 1306; x < 1570; x += 30) B.push(line(`M${x} 242 V432`, '#d9cfb8', 1.4));
for (let y = 272; y < 430; y += 30) B.push(line(`M1278 ${y} H1576`, '#d9cfb8', 1.4));
// rail with utensils
B.push(line('M1284 262 H1570', C.steelD, 6));
[[1300, 0], [1500, 1], [1552, 2]].forEach(([x, k]) => {
  B.push(line(`M${x} 262 v12`, C.steelD, 2.4));
  if (k === 0) B.push(rect(x - 4, 274, 8, 40, C.orange, C.orangeD, 2, 4), path(`M${x - 13} 312 h26 v26 q-13 8 -26 0 Z`, C.steel, C.steelD, 2), line(`M${x - 6} 320 v14 M${x + 1} 320 v16 M${x + 8} 320 v14`, C.steelD, 2.4));
  else if (k === 1) B.push(at(x, 302, fork('#d5dade', C.steelD), 0.85, 90));
  else B.push(rect(x - 4, 274, 8, 34, C.petrol, C.petrolD, 2, 4), circ(x, 322, 15, 'none', C.steelD, 4), line(`M${x - 12} 316 q12 10 24 0 M${x - 13} 326 q13 8 26 0`, C.steelD, 1.8));
});
// food pouches and jars held by elastic
[[1310, 392, C.orange], [1356, 388, C.petrol], [1402, 394, C.yellow], [1448, 386, C.red], [1494, 392, C.mint], [1542, 388, C.orange]].forEach(([x, y, c]) => B.push(pouch(x, y, 40, 58, c, '#5a4a40'), rect(x - 12, y, 24, 15, C.cream, null, 0, 2)));
B.push(line('M1280 404 H1576', C.redD, 4));
// counter
B.push(rect(1264, 436, 334, 22, C.wood, C.woodD, 3, 6), rect(1276, 458, 310, 112, '#ded5c1', C.greyD, 2.6, 6));
[1286, 1388, 1490].forEach((x) => B.push(rect(x, 468, 88, 90, '#ede6d3', C.greyD, 1.8, 5), rect(x + 28, 476, 32, 7, C.steel, C.steelD, 1.4, 3)));
B.push(rect(1400, 500, 62, 40, '#3a4a50', C.petrolD, 3, 6), circ(1415, 520, 8, C.orange), circ(1442, 520, 8, C.steel));
// floating breakfast
function mug(x, y, col, dark, rot) { return at(x, y, ell(20, 0, 9, 11, 'none', dark, 5) + rect(-18, -17, 36, 34, col, dark, 2.6, 8) + ell(0, -17, 18, 5, '#7a4a2a', dark, 2) + rect(-18, -2, 36, 8, C.cream), 1, rot); }
function toast(x, y, rot) { return at(x, y, path('M-19 19 V-6 Q-27 -19 -10 -20 Q0 -25 10 -20 Q27 -19 19 -6 V19 Z', '#f0c884', '#9a6426', 3.4) + rect(-8, -8, 15, 13, '#ffe27a', '#c9a030', 1.4, 3), 1, rot); }
function egg(x, y, rot) { return at(x, y, path('M-22 0 Q-24 -18 -4 -17 Q10 -24 20 -8 Q30 6 12 14 Q-4 24 -14 14 Q-26 12 -22 0 Z', '#fffdf4', '#c9bfa6', 2.4) + circ(1, -2, 9, '#f6b526', '#c07a10', 1.8) + circ(-2, -5, 2.5, '#ffe9a0'), 1, rot); }
B.push(egg(1330, 572, 14), toast(1262, 388, -24), mug(1236, 540, C.orange, C.orangeD, 34), toast(1462, 176, 30), mug(1322, 112, C.petrol, C.petrolD, -40));
[[1366, 282, 16], [1392, 262, 8], [1410, 292, 5], [1486, 300, 11], [1472, 326, 5], [1300, 352, 9]].forEach(([x, y, rr], i) => {
  const b = circ(x, y, rr, '#e8a13a', '#b06a18', 1.8, ' opacity="0.85"') + circ(x - rr * 0.3, y - rr * 0.3, rr * 0.3, '#fff', null, 0, ' opacity="0.8"');
  B.push(clear(x, y, 48 + rr) ? live('bob', b, i * 1.3) : b);
});

// --- workbench and magnetic tool board ---
B.push(rect(16, 706, 440, 176, '#9aa7ab', C.steelD, 4, 12));
for (let x = 34; x < 450; x += 22) for (let y = 722; y < 876; y += 22) B.push(circ(x, y, 2.2, '#6d797e'));
B.push(line('M28 738 H444', '#4f595e', 8), line('M28 828 H444', '#4f595e', 8));
function hammer(x, y, c, d) { return rect(x - 5, y - 6, 10, 74, c, d, 2.4, 4) + path(`M${x - 22} ${y - 16} H${x + 16} Q${x + 26} ${y - 8} ${x + 16} ${y} H${x - 22} Z`, '#7d878d', '#3f464b', 2.6); }
function spanner(x, y, rot) { return at(x, y, path('M-6 -30 Q-18 -38 -10 -50 L-6 -40 H6 L10 -50 Q18 -38 6 -30 V30 Q18 38 10 50 L6 40 H-6 L-10 50 Q-18 38 -6 30 Z', '#d0d6d9', C.steelD, 2.4), 1, rot); }
function pliers(x, y, c, d) { return line(`M${x - 11} ${y + 36} Q${x - 4} ${y + 6} ${x + 5} ${y - 14} M${x + 11} ${y + 36} Q${x + 4} ${y + 6} ${x - 5} ${y - 14}`, d, 10) + line(`M${x - 11} ${y + 36} Q${x - 4} ${y + 6} ${x + 1} ${y - 4} M${x + 11} ${y + 36} Q${x + 4} ${y + 6} ${x - 1} ${y - 4}`, c, 6) + circ(x, y - 3, 4, C.steel, C.steelD, 1.6); }
B.push(hammer(60, 748, C.wood, C.woodD), spanner(146, 782, 6), pliers(248, 748, C.petrol, C.petrolD), spanner(356, 778, -8), hammer(428, 750, C.orange, C.orangeD));
B.push(washer(C.orange, C.orangeD).replace(/^/, '<g transform="translate(108 852)">') + '</g>');
B.push(at(184, 858, washer(C.steel, C.steelD)), at(330, 854, card(C.petrol, C.petrolD)), at(262, 858, spring(C.steelD)), at(52, 788, nut(C.yellow, C.yellowD)), at(388, 858, nut('#b7ab9c', '#5d5248')));
B.push(path('M196 736 L204 724 L212 736 Z', C.red, C.redD, 1.6), path('M300 736 L308 724 L316 736 Z', C.red, C.redD, 1.6), path('M96 736 L104 724 L112 736 Z', C.red, C.redD, 1.6));
// bench top with trays
B.push(rect(0, 884, 480, 26, C.wood, C.woodD, 3, 5), rect(12, 910, 456, 100, '#3f6f7c', C.petrolD, 3, 6));
[24, 136, 248, 360].forEach((x) => B.push(rect(x, 920, 98, 72, C.petrol, C.petrolD, 2, 6), rect(x + 32, 928, 34, 9, C.cream, C.petrolD, 1.4, 2)));
B.push(tube('M470 884 Q494 930 476 1010', C.orange, C.orangeD, 9));
B.push(at(120, 876, nut(C.steel, C.steelD)), at(160, 878, washer('#b7ab9c', '#5d5248'), 0.7), at(350, 872, bottleBit(C.orange, C.orangeD)), rect(196, 858, 46, 28, C.red, C.redD, 2.4, 5), rect(204, 852, 30, 8, C.steel, C.steelD, 1.4, 2));

// --- control desk under the window ---
B.push(shade(806, 978, 330, 24, 0.22));
B.push(path('M504 690 Q806 624 1108 690 L1136 862 Q806 826 476 862 Z', '#e3dac6', '#7d715e', 4));
B.push(path('M520 702 Q806 642 1092 702 L1114 846 Q806 812 498 846 Z', C.grey, C.greyD, 2.4));
B.push(screen(548, 706, 84, 50, 1), screen(768, 676, 94, 52, 0), screen(975, 708, 84, 48, 2));
B.push(buttons(650, 694, 7, 3, 15, 14, 4.8), buttons(880, 690, 5, 3, 16, 14, 5));
B.push(dial(548, 794, 20), dial(596, 800, 16), dial(1052, 794, 20), dial(1000, 800, 16), dial(806, 756, 19, '#dff6ec'));
B.push(rect(636, 752, 138, 74, C.petrol, C.petrolD, 2.4, 8), buttons(652, 768, 9, 4, 14, 15, 4.6));
B.push(rect(844, 752, 136, 76, C.orange, C.orangeD, 2.4, 8), lever(868, 814, C.yellow), lever(900, 812, C.red, 42), lever(958, 816, C.petrol, 30), toggle(930, 770), toggle(930, 802));
B.push(toggle(748, 708), toggle(752, 736), buttons(784, 788, 3, 3, 20, 14, 5));
B.push(path('M476 862 Q806 826 1136 862 L1150 892 Q806 862 462 892 Z', C.petrol, C.petrolD, 3));
B.push(path('M510 890 Q806 866 1102 890 L1086 1000 H526 Z', '#8f8476', '#5d554a', 3));
[548, 690, 832, 974].forEach((x) => B.push(rect(x, 896, 112, 90, '#a0968a', '#6a6056', 2.2, 8), vent(x + 14, 938, 84, 40), buttons(x + 24, 914, 5, 1, 16, 14, 4.2)));
B.push(tube('M512 862 Q470 920 540 952 Q600 980 588 1010', C.petrol, C.petrolD, 8), tube('M1090 868 Q1130 930 1076 958 Q1040 980 1060 1010', C.orange, C.orangeD, 8));

// --- floor on the right: cargo bags, crates ---
function crate(x, y, w, h, col, dark) { return shade(x + w / 2 + 6, y + h + 2, w * 0.6, 9) + rect(x, y, w, h, col, dark, 3, 9) + rect(x + 8, y + 8, w - 16, h - 16, 'none', dark, 1.8, 5) + rect(x + w * 0.22, y - 2, 11, h + 4, C.grey, C.greyD, 1.6, 2) + rect(x + w * 0.68, y - 2, 11, h + 4, C.grey, C.greyD, 1.6, 2) + rect(x + w / 2 - 17, y + h * 0.36, 34, 16, C.cream, dark, 1.4, 2); }
B.push(crate(1146, 886, 140, 82, C.petrol, C.petrolD), crate(1292, 868, 106, 114, C.orange, C.orangeD), crate(1106, 796, 90, 62, C.cream, C.creamD), crate(1196, 902, 90, 80, C.grey, C.greyD));
B.push(pouch(1256, 826, 72, 62, C.petrol, C.petrolD), pouch(1130, 872, 48, 40, C.orange, C.orangeD));
B.push(line('M1100 990 Q1190 940 1280 992 Q1340 1012 1400 978', C.redD, 4));

// --- space suit ---
B.push(shade(1496, 988, 100, 12));
B.push(rect(1418, 598, 160, 360, '#c7bdac', C.greyD, 3, 30), tube('M1430 700 Q1370 740 1388 830 Q1400 900 1438 880', C.petrol, C.petrolD, 9));
B.push(path('M1446 846 L1438 940 H1486 L1494 866 L1502 940 H1550 L1542 846 Z', '#f7f3e8', '#8d8275', 3), rect(1432, 932, 58, 40, C.grey, '#6a6056', 3, 14), rect(1498, 932, 58, 40, C.grey, '#6a6056', 3, 14));
B.push(path('M1448 712 Q1412 730 1404 804 L1430 810 Q1440 762 1456 752 Z', '#efe9da', '#8d8275', 3), path('M1540 712 Q1576 730 1586 804 L1560 810 Q1548 762 1532 752 Z', '#efe9da', '#8d8275', 3));
B.push(ell(1414, 824, 20, 23, C.orange, C.orangeD, 3), ell(1574, 824, 20, 23, C.orange, C.orangeD, 3));
B.push(path('M1442 712 Q1494 692 1546 712 L1544 852 Q1494 868 1444 852 Z', '#f9f6ec', '#8d8275', 3.4), rect(1464, 744, 60, 44, C.grey, C.greyD, 2.4, 6), buttons(1476, 758, 4, 2, 12, 14, 4), rect(1442, 828, 104, 17, C.orange, C.orangeD, 2.4, 4), rect(1482, 824, 24, 25, C.steel, C.steelD, 2, 3));
B.push(circ(1494, 660, 56, '#f9f6ec', '#8d8275', 4), circ(1494, 664, 41, '#356b85', C.petrolD, 4), line('M1468 652 Q1476 634 1496 632', '#cfeaf2', 6), rect(1430, 652, 14, 26, C.orange, C.orangeD, 2, 4), rect(1544, 652, 14, 26, C.orange, C.orangeD, 2, 4), rect(1458, 705, 72, 14, C.steel, C.steelD, 2.4, 6));

// --- cat with bubble helmet, floating (with its blanket hammock behind) ---
{
  const fur = '#a89c94', furD = '#5f544e';
  const cat =
    line('M62 24 Q112 44 104 -4 Q100 -30 118 -38', furD, 21) + line('M62 24 Q112 44 104 -4 Q100 -30 118 -38', fur, 15) +
    ell(24, 16, 54, 36, fur, furD, 3) + ell(14, 30, 30, 17, '#efe8de') +
    line('M36 -16 q8 10 4 20 M54 -10 q8 9 6 20 M18 -18 q6 9 3 18', furD, 5) +
    ell(56, 44, 19, 11, fur, furD, 2.6) + ell(-4, 52, 11, 17, '#efe8de', furD, 2.6) + ell(28, 54, 11, 15, fur, furD, 2.6) +
    path('M-64 -28 L-60 -62 L-38 -46 Z M-12 -46 L8 -62 L12 -28 Z', fur, furD, 3) + path('M-58 -38 L-57 -53 L-46 -45 Z M-5 -45 L4 -53 L5 -38 Z', '#f2b8ae') +
    circ(-26, -16, 37, fur, furD, 3) + ell(-26, -2, 19, 13, '#efe8de') + line('M-36 -50 v13 M-26 -53 v15 M-16 -50 v13', furD, 4) +
    ell(-41, -20, 7, 9, '#c6e89a', furD, 2) + ell(-11, -20, 7, 9, '#c6e89a', furD, 2) + ell(-41, -19, 3, 7, '#22202a') + ell(-11, -19, 3, 7, '#22202a') + circ(-43, -23, 2, '#fff') + circ(-13, -23, 2, '#fff') +
    path('M-31 -7 h10 l-5 6 Z', '#d9706a', '#8a3a36', 1.4) + line('M-26 -1 q-5 8 -11 3 M-26 -1 q5 8 11 3', furD, 2) + line('M-44 -5 l-18 -3 M-43 1 l-17 4 M-8 -5 l18 -3 M-9 1 l17 4', '#fdfaf2', 1.8) +
    circ(-26, -18, 56, '#d8f4ff', '#7fb9cc', 4, ' fill-opacity="0.18"') + line('M-70 -32 Q-58 -62 -30 -68', '#ffffff', 7, ' opacity="0.75"') +
    path('M-66 26 Q-26 50 14 26 L20 40 Q-26 66 -72 40 Z', C.orange, C.orangeD, 3) + circ(-26, 48, 6, C.steel, C.steelD, 2);
  B.push(at(1232, 668, cat, 0.98, -10));
}

// --- extra lockers in the quieter corners of the hull ---
// a cargo net full of soft things
B.push(rect(344, 624, 150, 72, '#d6ccb9', C.greyD, 3, 14));
B.push(pouch(374, 662, 44, 46, C.petrol, C.petrolD), pouch(420, 666, 38, 40, C.orange, C.orangeD), at(464, 656, blob(C.mint, C.mintD), 0.9), at(456, 680, spring(C.orangeD), 0.7, -8));
for (let x = 350; x < 480; x += 22) B.push(line(`M${x} 628 l22 64 M${x + 22} 628 l-22 64`, '#6e6456', 1.6, ' opacity="0.7"'));
B.push(rect(340, 620, 158, 9, C.wood, C.woodD, 2, 4));
// a small patch panel right of the window
B.push(rect(980, 604, 58, 46, C.petrol, C.petrolD, 2.4, 7), buttons(993, 618, 3, 2, 16, 17, 4.6), line('M990 650 Q970 690 1012 682 Q1050 672 1040 650', C.redD, 4), line('M1008 650 Q1000 672 1026 668', C.yellowD, 4));
// intercom and dials between the cat and the cargo
B.push(rect(1122, 716, 76, 62, C.grey, C.greyD, 2.4, 9), vent(1130, 724, 60, 28), dial(1142, 764, 9), buttons(1164, 764, 3, 1, 12, 12, 4));
B.push(handhold(1260, 746, -6, C.petrol), dial(1318, 720, 17), rect(1330, 690, 52, 18, C.steelD, '#3f464b', 1.6, 3), buttons(1340, 699, 4, 1, 11, 10, 3.6));

// --- leftover notes, patches and small things stuck around ---
B.push(note(300, 250, 32, 34, -12, '#cdeee0'), note(1090, 112, 30, 28, 14, '#ffd8b0'), photo(340, 672, 8, 3), note(452, 668, 40, 36, -9, '#fbf7ea'), photo(1062, 618, -12, 1), note(1348, 640, 36, 44, 7, '#fdf0a8'), photo(36, 728, -14, 0), photo(590, 130, 12, 2));

// --- floating company: every hidden object gets similar floating things nearby ---
{
  const placed = [];
  LIST.forEach(([id, , ...sp]) => sp.forEach(([x, y]) => {
    let done = 0;
    const base = r(0, 6.283);
    for (let t = 0; t < 90 && done < 5; t++) {
      const a = base + t * 2.4, d = r(40, t < 45 ? 76 : 96), dx = x + Math.cos(a) * d, dy = y + Math.sin(a) * d;
      if (dx < 18 || dx > 1582 || dy < 18 || dy > 982 || !clear(dx, dy, 37) || placed.some(([px, py]) => Math.hypot(px - dx, py - dy) < 27)) continue;
      placed.push([dx, dy]);
      B.push(at(dx, dy, DECOYS[id][done % 3](), n(r(0.5, 0.66)), ri(-180, 180)));
      done++;
    }
  }));
  // crumbs and droplets everywhere
  for (let i = 0; i < 260; i++) {
    const x = r(10, 1590), y = r(10, 990);
    if (!clear(x, y, 36)) continue;
    const k = ri(0, 5);
    if (k === 0) B.push(circ(x, y, r(3, 6), '#bfe6f0', '#5f9ab0', 1.4));
    else if (k === 1) B.push(circ(x, y, r(2.5, 4), '#d9a055'));
    else if (k === 2) B.push(at(x, y, nut(pick([C.steel, C.yellow]), '#5d5248'), 0.42, ri(0, 60)));
    else if (k === 3) B.push(at(x, y, spring(pick([C.steelD, C.orangeD])), 0.45, ri(-90, 90)));
    else if (k === 4) B.push(at(x, y, leafBit(C.leaf, C.leafD), 0.4, ri(-180, 180)));
    else B.push(rect(x, y, 9, 9, pick([C.orange, C.mint, C.petrol, C.cream]), '#5a4a40', 1.2, 2));
  }
}

// ================================================================
// FOREGROUND — drawn over the objects; each piece hides at most a corner of a spot
// ================================================================
const F = [];
// over a spot: offset (dx, dy) from it
const over = (key, dx, dy, inner, s = 1, rot = 0) => { const [x, y] = SPOT[key]; F.push(at(x + dx, y + dy, inner, s, rot)); };
const leaves = leafBit(C.leaf, C.leafD) + at(12, 14, leafBit('#6fae54', C.leafD), 0.85, 50);
// a loose hose floating by, with a coupling on each end
const hose = (d, ends, col, dark, w) => tube(d, col, dark, w) + ends.map(([x, y, a]) => at(x, y, rect(-6, -w / 2 - 3, 12, w + 6, C.steel, C.steelD, 2, 3) + rect(-9, -w / 2 + 1, 4, w - 2, C.steelD), 1, a)).join('');
const strap = (w, col, dark) => rect(-w / 2, -5, w, 10, col, dark, 2, 3) + rect(-7, -8, 14, 16, C.steel, C.steelD, 1.8, 3);
over('badeendje#0', -16, 20, leaves, 0.75, -20);
over('dobbelsteen#1', 18, 12, leaves, 0.62, -40);
over('potlood#1', -4, 18, leaves, 0.7, 24);
over('tandenborstel#2', -18, 14, leaves, 0.62, 30);
over('vis#2', -16, 18, leaves, 0.62, -30);
over('bril#0', 4, 17, strap(76, C.grey, C.greyD), 1, -14);
over('robotje#1', 0, 16, strap(74, C.grey, C.greyD), 1, 6);
over('sleutel#0', 14, 17, lever(0, 0, C.red, 28), 1);
over('dobbelsteen#0', -15, 17, toggle(0, 0) + circ(16, 2, 8, C.orange, C.orangeD, 2), 1.1);
over('schaar#0', 0, 23, rect(-24, -4, 48, 9, C.orange, C.orangeD, 2, 3), 1, 0);
over('tandwiel#0', -16, 20, rag(C.orange, C.cream, C.orangeD), 0.8, 16);
over('zaklamp#0', -6, 15, hose('M-40 14 Q0 -10 40 8', [[-40, 14, -31], [40, 8, 24]], C.orange, C.orangeD, 7), 1);
over('lepel#0', -17, 19, toast(0, 0, 18), 0.75);
over('tandenborstel#0', -7, 31, mug(0, 0, C.petrol, C.petrolD, -14), 0.8);
over('croissant#0', 14, 13, egg(0, 0, -20), 0.8);
over('raket#0', 14, 20, blob('#e8a13a', '#b06a18'), 0.8);
over('ufo#0', 24, 12, blob('#bfe6f0', '#5f9ab0'), 0.75);
over('potlood#0', 3, -27, note(0, 0, 34, 30, 0, '#fbf7ea'), 0.9, -18);
over('kam#0', 10, 24, hose('M-34 -14 Q4 8 30 34', [[-34, -14, 30], [30, 34, 45]], C.cream, C.greyD, 8), 1);
over('satelliet#2', 20, 25, hose('M-34 12 Q4 -16 34 10', [[-34, 12, -37], [34, 10, 40]], C.petrol, C.petrolD, 9), 1);
over('raket#2', 16, 8, hose('M0 -40 Q14 0 -2 42', [[0, -40, 70], [-2, 42, 110]], C.orange, C.orangeD, 9), 1);
over('sok#0', 10, 18, rect(-24, -8, 48, 18, C.petrol, C.petrolD, 2.4, 8), 1, -8);
over('schroevendraaier#2', 6, 14, strap(70, C.petrol, C.petrolD), 1, -30);
over('robotje#0', 8, 30, pouch(0, 0, 46, 30, C.cream, '#8d8275'), 1);
over('kam#2', -20, 9, nut(C.steel, C.steelD), 1.1);
over('badeendje#1', 6, 18, rect(-28, -5, 56, 11, C.wood, C.woodD, 2.4, 5), 1);

export default {
  id: ID,
  title: 'Het Ruimteschip',
  subtitle: 'Alles zweeft! Zoek tussen de knoppen, de tomaten en het ontbijt.',
  thumbColor: '#3f8494',
  width: 1600,
  height: 1000,
  since: '2027-01-02',
  secret: { spots: PIP },
  defs: '',
  background: `<g>${B.join('')}</g>`,
  foreground: `<g>${F.join('')}</g>`,
  objects: LIST.map(([id, name, ...sp]) => {
    const [a, ...rest] = sp.map(([x, y, scale, rotate]) => ({ x, y, scale, rotate }));
    return { id, name, svg: `<g>${ART[id]}</g>`, ...a, spots: rest };
  }),
  style: `
@media (prefers-reduced-motion: no-preference) {
  .${ID}-blink { animation: ${ID}-blink 3.6s ease-in-out infinite; }
  .${ID}-twinkle { transform-box: fill-box; transform-origin: center; animation: ${ID}-twinkle 4.8s ease-in-out infinite; }
  .${ID}-bob { animation: ${ID}-bob 7s ease-in-out infinite; }
  .${ID}-comet { animation: ${ID}-comet 11s ease-in-out infinite; }
  .${ID}-glow { animation: ${ID}-glow 6s ease-in-out infinite; }
}
.${ID}-glow { opacity: 0.45; }
@keyframes ${ID}-blink { 0%, 55%, 100% { opacity: 1; } 75% { opacity: 0.3; } }
@keyframes ${ID}-twinkle { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.55); opacity: 0.55; } }
@keyframes ${ID}-bob { 0%, 100% { transform: translate(0px, 0px); } 50% { transform: translate(3px, -5px); } }
@keyframes ${ID}-comet { 0% { transform: translate(-10px, 4px); opacity: 0; } 30%, 60% { opacity: 1; } 100% { transform: translate(22px, -9px); opacity: 0; } }
@keyframes ${ID}-glow { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.65; } }
`,
};
