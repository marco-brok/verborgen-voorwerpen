// Het Kasteel — a cosy medieval great hall on the afternoon before a feast.
//
// Generated procedurally like the other rooms: small helpers build SVG strings and a seeded PRNG
// (mulberry32) scatters the clutter, so the markup is identical on every load.
//
// Layout, back to front: stone wall → roof beams with banners and candle rings → winding stair
// (left) → minstrel gallery → tapestries, stained glass, throne, armour stands, shield wall and the
// great fireplace → flagstones → the long trestle table running diagonally → dogs, jester, kitchen
// sacks and barrels → a low bench and the things that stand in front.
//
// Camouflage: the table, the tapestries and the shields. Decoys share colour and size with the
// hidden things but are never a second instance of a hidden kind: no other crowns, keys, rings,
// spectacles, cheeses, drumsticks, scrolls, feathers, flutes, horseshoes, mice, letters, socks or
// jester caps anywhere (the jester is bare-headed, the minstrel plays a lute). No weapons at all.

const ID = 'ridderzaal';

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
const pick = (a) => a[Math.floor(R() * a.length)];
const n = (v) => Math.round(v * 10) / 10;
const live = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}">${inner}</g>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const shadow = (x, y, rx, ry, o = 0.22) => ell(x, y, rx, ry, '#1c1420', null, 0, ` opacity="${o}"`);

const C = {
  stone: '#b3a793', stoneD: '#7d7262', stoneL: '#cdc3ae', wine: '#8c2f3f', wineD: '#56182a', blue: '#2f4c8f', blueD: '#1a2c58',
  gold: '#d6a93c', goldD: '#86641a', goldL: '#f3d77e', wood: '#8a5a34', woodD: '#4f3018', woodL: '#b4804e', cream: '#f0e6d0',
  iron: '#3d3a40', steel: '#a9b0bb', steelD: '#5f6673', green: '#4f7a4a', greenD: '#2c4a2c',
};

const lin = (name, stops, x2 = 0, y2 = 1) => `<linearGradient id="${ID}-${name}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const defs = [
  lin('gold', [[0, '#f8e39a'], [0.5, '#d6a93c'], [1, '#8f6a1c']], 1, 1),
  lin('steel', [[0, '#e6eaf0'], [0.5, '#a9b0bb'], [1, '#666e7c']], 1, 1),
  lin('wall', [[0, '#6f6456'], [0.35, '#a99d89'], [1, '#bcb09b']]),
  lin('shade', [[0, '#1c1420', 0.45], [1, '#1c1420', 0]]),
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.65"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>`,
].join('');

// ---------------- table-ware and other clutter (all drawn standing on (x, y)) ----------------
const goblet = (x, y, col = C.gold, s = 1) => at(x, y, ell(0, -2, 9, 3, col, C.goldD, 1.4) + rect(-2, -13, 4, 11, col, C.goldD, 1.2) +
  path('M-10 -30 H10 Q10 -13 0 -12 Q-10 -13 -10 -30 Z', col, C.goldD, 1.8) + ell(0, -30, 10, 3, C.wineD, C.goldD, 1.4) + path('M-6 -26 Q-6 -19 -2 -16', 'none', '#fff', 1.6, ' opacity="0.5"'), s);
const plate = (x, y, rx = 30, col = '#d9d2c2') => ell(x, y, rx, rx * 0.38, col, '#8a8274', 1.8) + ell(x, y - 1, rx * 0.68, rx * 0.24, 'none', '#a89f8d', 1.4);
const pie = (x, y, s = 1) => at(x, y, ell(0, 0, 26, 8, '#8a8274') + path('M-24 -2 L-21 -14 H21 L24 -2 Q0 7 -24 -2 Z', '#c8894a', '#7a4a20', 1.8) +
  ell(0, -15, 23, 8, '#e0a85c', '#7a4a20', 1.8) + path('M-14 -18 L10 -10 M-4 -21 L18 -14 M-18 -13 L2 -8 M14 -19 L-10 -10 M2 -22 L-18 -15', 'none', '#a86a30', 2.4), s);
const loaf = (x, y, s = 1) => at(x, y, path('M-24 0 Q-30 -20 0 -20 Q30 -20 24 0 Z', '#c58a48', '#6e4418', 2) + path('M-12 -16 l6 9 M0 -18 l6 9 M12 -16 l5 8', 'none', '#eac58a', 3), s);
const jug = (x, y, col = C.blue, s = 1) => at(x, y, path('M-10 0 Q-18 -14 -8 -28 V-38 H8 L12 -42 L10 -28 Q18 -14 10 0 Z', col, '#1c1420', 2) + path('M10 -34 Q24 -30 13 -16', 'none', col, 4) + path('M-12 -16 Q0 -11 12 -16', 'none', C.goldL, 2.4) + circ(0, -23, 3, C.goldL), s);
const candleStick = (x, y, h = 30, flame = '') => ell(x, y - 2, 11, 4, C.gold, C.goldD, 1.5) + rect(x - 2.5, y - 16, 5, 14, C.gold, C.goldD, 1.2) + ell(x, y - 16, 8, 3, C.gold, C.goldD, 1.4) +
  rect(x - 3.5, y - 16 - h, 7, h, C.cream, '#b8a780', 1.4) + (flame ? live(flame, flameShape(x, y - 17 - h)) : flameShape(x, y - 17 - h));
const flameShape = (x, y) => path(`M${n(x)} ${n(y - 13)} q7 8 0 13 q-7 -5 0 -13 Z`, '#ffb53c', '#d9661c', 1.2) + ell(x, y - 4, 2, 3.4, '#fff1b0');
const grapes = (x, y, col = '#6a3f7a', s = 1) => at(x, y, [[-10, -14], [0, -15], [10, -14], [-5, -8], [5, -8], [0, -2], [-14, -8], [13, -7]].map(([a, b]) => circ(a, b, 5.4, col, '#33183e', 1.2)).join('') + path('M0 -20 q4 -8 10 -7', 'none', C.woodD, 2.4) + ell(-7, -21, 8, 4, C.green, C.greenD, 1.2), s);
const orange = (x, y, col = '#e08a2c') => circ(x, y - 9, 9, col, '#8a4a10', 1.6) + circ(x - 3, y - 12, 2, '#f8c478') + path(`M${n(x)} ${n(y - 18)} l3 -3`, 'none', C.greenD, 2);
const pear = (x, y) => path(`M${x} ${y - 24} q6 1 5 9 q9 5 7 11 q-3 6 -12 5 q-10 1 -12 -5 q-2 -7 7 -11 q-1 -8 5 -9 Z`, '#b9b040', '#66601a', 1.6) + path(`M${x} ${y - 24} l2 -6`, 'none', C.woodD, 2);
const bowl = (x, y, col = C.wood) => grapes(x - 9, y - 12, '#7a3050', 0.9) + orange(x + 9, y - 10) + pear(x + 1, y - 13) + orange(x - 1, y - 7, '#c9452f') +
  path(`M${x - 27} ${y - 15} Q${x - 22} ${y + 3} ${x} ${y + 2} Q${x + 22} ${y + 3} ${x + 27} ${y - 15} Q${x} ${y - 8} ${x - 27} ${y - 15} Z`, col, '#2c1a10', 2);
const ham = (x, y) => plate(x, y, 34) + path(`M${x - 22} ${y - 4} Q${x - 24} ${y - 28} ${x + 2} ${y - 26} Q${x + 26} ${y - 22} ${x + 18} ${y - 4} Q${x} ${y + 3} ${x - 22} ${y - 4} Z`, '#a8522e', '#5a2410', 2) + path(`M${x - 14} ${y - 18} l18 12 M${x - 2} ${y - 24} l16 14 M${x + 6} ${y - 6} l-18 -8`, 'none', '#d68a52', 2);
const napkin = (x, y, col = C.cream, s = 1) => at(x, y, path('M-20 0 L-4 -20 L18 -2 Z', col, '#9a8a68', 1.6) + path('M-4 -20 L0 -1', 'none', '#9a8a68', 1.4), s);
const sack = (x, y, s = 1, col = '#b99a68') => at(x, y, path('M-32 0 Q-42 -40 -14 -58 L-18 -72 Q0 -64 18 -72 L14 -58 Q42 -40 32 0 Z', col, '#6a5030', 2.6) + path('M-15 -59 Q0 -53 15 -59', 'none', C.woodD, 4) + path('M-18 -36 q8 6 4 18 M14 -44 q8 10 4 22 M-4 -20 h10', 'none', '#8a7048', 2), s);
const barrel = (x, y, s = 1) => at(x, y, path('M-34 -92 Q-48 -46 -34 0 H34 Q48 -46 34 -92 Z', C.wood, C.woodD, 3) + path('M-18 -90 Q-24 -46 -18 -2 M0 -90 V-2 M18 -90 Q24 -46 18 -2', 'none', C.woodD, 1.6) +
  path('M-39 -72 Q0 -64 39 -72 M-39 -22 Q0 -14 39 -22', 'none', C.iron, 6) + ell(0, -92, 34, 10, C.woodL, C.woodD, 2.6) + ell(0, -92, 26, 7, 'none', C.woodD, 1.4), s);

// ---------------- heraldry ----------------
function shield(x, y, s, a, b, kind) {
  const out = 'M-24 -28 H24 V0 Q22 22 0 32 Q-22 22 -24 0 Z';
  let g = path(out, a, C.goldD, 5) + path(out, a, C.goldL, 2);
  if (kind === 0) g += path('M-22 -8 H22 V6 H-22 Z', b) ;
  else if (kind === 1) g += path('M0 -26 V28 M-22 -6 H22', 'none', b, 8);
  else if (kind === 2) g += path('M-20 14 L0 -10 L20 14', 'none', b, 9);
  else if (kind === 3) g += path('M0 -26 H22 V0 H0 Z M0 0 H-22 Q-20 20 0 28 Z', b);
  else if (kind === 4) g += path('M0 -18 q10 14 0 22 q-10 -8 0 -22 Z M-4 6 q-18 -2 -14 -14 q4 10 14 8 Z M4 6 q18 -2 14 -14 q-4 10 -14 8 Z M-10 9 h20 M0 9 v10', b, b, 2.4);
  else if (kind === 5) g += [[-10, -12], [10, -12], [0, 8]].map(([p, q]) => path(`M${p} ${q - 7} L${p + 6} ${q} L${p} ${q + 7} L${p - 6} ${q} Z`, b)).join('');
  else if (kind === 6) g += path('M-22 -24 L18 24 M-6 -26 L22 6', 'none', b, 7);
  else g += path('M-14 8 Q-16 -12 0 -14 Q6 -24 14 -18 L20 -14 L12 -12 Q16 4 4 10 L10 20 M-2 10 L-6 20', b, b, 3); // a little bird
  return at(x, y, g, s);
}
function tapestry(x, y, w, h, ground, seedKind) {
  let g = path(`M${x - 14} ${y - 4} H${x + w + 14}`, 'none', C.woodD, 8) + circ(x - 16, y - 4, 7, C.gold, C.goldD) + circ(x + w + 16, y - 4, 7, C.gold, C.goldD);
  g += rect(x, y, w, h, ground, '#2a1420', 3) + rect(x + 7, y + 7, w - 14, h - 14, 'none', C.gold, 4) + rect(x + 17, y + 17, w - 34, h - 34, 'none', C.goldD, 2);
  for (let i = x + 14; i < x + w - 8; i += 15) g += path(`M${i} ${y + 9} l4 4 -4 4 -4 -4 Z M${i} ${y + h - 17} l4 4 -4 4 -4 -4 Z`, seedKind ? C.goldL : C.cream);
  const cols = seedKind ? [C.gold, C.cream, C.wine, C.green] : [C.gold, C.cream, C.blue, C.green];
  let row = 0;
  for (let yy = y + 36; yy < y + h - 30; yy += 27, row++) {
    for (let xx = x + 32 + (row % 2) * 14; xx < x + w - 26; xx += 29) {
      const c = pick(cols), k = Math.floor(r(0, 5));
      if (k === 0) g += path(`M${n(xx)} ${n(yy - 10)} q7 9 0 14 q-7 -5 0 -14 Z M${n(xx - 2)} ${n(yy + 4)} q-12 0 -9 -9 q2 7 9 6 Z M${n(xx + 2)} ${n(yy + 4)} q12 0 9 -9 q-2 7 -9 6 Z`, c);
      else if (k === 1) g += [0, 72, 144, 216, 288].map((a) => circ(xx + Math.cos(a / 57.3) * 6, yy + Math.sin(a / 57.3) * 6, 3.6, c)).join('') + circ(xx, yy, 3, C.goldL);
      else if (k === 2) g += path(`M${n(xx - 10)} ${n(yy + 9)} q2 -18 20 -18 q-2 18 -20 18 Z M${n(xx - 10)} ${n(yy + 9)} l14 -13`, c, C.greenD, 1.2);
      else if (k === 3) g += path(`M${n(xx)} ${n(yy - 10)} l8 10 -8 10 -8 -10 Z`, c, '#2a1420', 1.2) + circ(xx, yy, 3, C.goldL);
      else g += path(`M${n(xx - 11)} ${n(yy + 2)} q8 -12 16 -4 l6 -3 -4 7 q-3 10 -12 6 l-6 6 Z`, c, '#2a1420', 1);
    }
  }
  for (let i = x + 4; i < x + w; i += 9) g += path(`M${i} ${y + h} v${n(r(9, 14))}`, 'none', C.gold, 3);
  return g;
}
function armour(x, y) { // a suit of armour on a wooden stand, feet at y
  const st = `url(#${ID}-steel)`;
  let g = shadow(x, y, 46, 9) + rect(x - 34, y - 14, 68, 14, C.wood, C.woodD, 2.4, 3);
  for (const d of [-1, 1]) g += path(`M${x + d * 4} ${y - 90} h${d * 18} l${d * 2} 68 h${-d * 18} Z`, st, C.steelD, 2.2) + ell(x + d * 15, y - 56, 10, 8, st, C.steelD, 2) + path(`M${x + d * 6} ${y - 24} h${d * 18} l${d * 9} 11 h${-d * 27} Z`, st, C.steelD, 2.2);
  g += path(`M${x - 26} ${y - 108} h52 l4 24 q-30 10 -60 0 Z`, st, C.steelD, 2.2);
  g += path(`M${x - 28} ${y - 166} q28 -12 56 0 q2 40 -10 60 h-36 q-12 -20 -10 -60 Z`, st, C.steelD, 2.6) + path(`M${x} ${y - 170} V${y - 108}`, 'none', C.steelD, 2);
  for (const d of [-1, 1]) g += ell(x + d * 34, y - 158, 15, 13, st, C.steelD, 2.4) + path(`M${x + d * 32} ${y - 148} q${d * 14} 26 ${d * 6} 56`, 'none', C.steelD, 14) + path(`M${x + d * 32} ${y - 148} q${d * 14} 26 ${d * 6} 56`, 'none', C.steel, 9) + circ(x + d * 38, y - 90, 8, st, C.steelD, 2);
  g += rect(x - 28, y - 112, 56, 8, C.wine, C.wineD, 1.8);
  g += path(`M${x - 17} ${y - 172} v-18 q0 -22 17 -22 q17 0 17 22 v18 Z`, st, C.steelD, 2.6) + path(`M${x - 11} ${y - 191} h22 M${x - 7} ${y - 182} v7 M${x} ${y - 182} v7 M${x + 7} ${y - 182} v7`, 'none', '#2a2e38', 2.6) +
    path(`M${x} ${y - 212} q-4 -22 18 -20 q14 4 12 18 q-8 -12 -16 -6 q-4 6 -6 10 Z`, C.wine, C.wineD, 1.8);
  return g;
}

// ================================================================
const B = [];
// --- stone wall ---
B.push(rect(0, 0, 1600, 640, `url(#${ID}-wall)`));
for (let row = 0, y = 122; y < 630; row++, y += 34) {
  for (let x = -r(0, 50); x < 1600;) {
    const w = r(56, 100);
    B.push(rect(x + 1.5, y + 1.5, w - 3, 31, pick(['#b9ad98', '#ab9f8b', '#c2b7a2', '#a39783', '#b4a48e']), '#877b69', 1.2, 5, ' opacity="0.75"'));
    x += w;
  }
}
// --- high stone arches ---
for (const [x, w] of [[236, 420], [656, 440], [1096, 504]]) {
  const d = `M${x} 420 V250 Q${x} 140 ${x + w / 2} 118 Q${x + w} 140 ${x + w} 250 V420`;
  B.push(path(d, 'none', C.stoneD, 26), path(d, 'none', C.stoneL, 18), path(d, 'none', C.stoneD, 18, ' stroke-dasharray="3 30" opacity="0.6"'));
}
// --- stained glass ---
function lancet(x, y, w, h) {
  const top = `M${x} ${y + h} V${y + w * 0.7} Q${x} ${y} ${x + w / 2} ${y - w * 0.15} Q${x + w} ${y} ${x + w} ${y + w * 0.7} V${y + h} Z`;
  let g = path(top, '#3a5a9c', C.stoneD, 14) + path(top, 'none', C.stoneL, 7);
  const cols = [C.blue, C.wine, '#4a78b8', C.gold, '#3f8a6a', '#b5495c', '#6aa0c8'];
  for (let yy = y + 26; yy < y + h - 6; yy += 24) for (let xx = x + 7; xx < x + w - 10; xx += (w - 14) / 3) g += rect(xx, yy, (w - 14) / 3, 24, pick(cols), '#22202c', 2);
  g += circ(x + w / 2, y + 66, w * 0.3, C.goldL, '#22202c', 3) + [0, 45, 90, 135].map((a) => at(x + w / 2, y + 66, path(`M0 ${-w * 0.3} V${w * 0.3}`, 'none', '#22202c', 1.6), 1, a)).join('') + circ(x + w / 2, y + 66, w * 0.12, C.wine, '#22202c', 2);
  g += rect(x - 12, y + h, w + 24, 14, C.stoneL, C.stoneD, 2.4, 3);
  return g;
}
B.push(lancet(668, 196, 74, 200), lancet(836, 166, 84, 214), lancet(1012, 196, 74, 200));
// --- tapestries ---
B.push(tapestry(270, 378, 344, 212, C.wine, 0));
B.push(tapestry(1484, 340, 104, 268, C.blue, 1));
// --- shield wall ---
B.push(rect(1096, 146, 492, 168, C.wood, C.woodD, 4, 6));
for (let x = 1160; x < 1588; x += 62) B.push(path(`M${x} 148 V312`, 'none', C.woodD, 2, ' opacity="0.5"'));
{
  let k = 0;
  for (const [yy, off] of [[188, 0], [266, 30]]) for (let x = 1130 + off; x < 1575; x += 62, k++) {
    const a = [C.wine, C.blue, C.gold, '#3f6a4a', C.cream][k % 5];
    const b = [C.gold, C.cream, C.wine, C.goldL, C.blue][(k + (yy > 200 ? 2 : 0)) % 5];
    B.push(shield(x, yy, 0.88, a, b === a ? C.cream : b, (k * 3 + 1) % 8));
  }
}
// --- roof beams, banners, candle rings ---
B.push(rect(0, 0, 1600, 70, '#3a2618'));
for (let x = 40; x < 1600; x += 190) B.push(path(`M${x} 0 L${x + 36} 0 L${x + 36} 96 L${x} 96 Z`, C.woodD, '#2a180c', 3), path(`M${x} 96 Q${x - 50} 100 ${x - 70} 122 M${x + 36} 96 Q${x + 86} 100 ${x + 106} 122`, 'none', C.woodD, 14));
B.push(rect(-4, 112, 1608, 30, C.wood, '#2a180c', 3), rect(-4, 116, 1608, 5, C.woodL), rect(-4, 40, 1608, 20, C.wood, '#2a180c', 3));
for (let i = 0; i < 90; i++) { const x = r(0, 1560); B.push(path(`M${n(x)} ${n(pick([48, 126, 134]) + r(0, 3))} h${n(r(14, 40))}`, 'none', C.woodD, 1.6, ' opacity="0.7"')); }
function banner(x, col, dark, emblem, i) {
  let g = path(`M${x - 30} 142 H${x + 30} V232 L${x} 214 L${x - 30} 232 Z`, col, dark, 3) + path(`M${x - 22} 148 V214 M${x + 22} 148 V214`, 'none', C.gold, 3);
  g += emblem === 0 ? circ(x, 176, 13, C.gold, C.goldD) + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => circ(x + Math.cos(k * 0.785) * 17, 176 + Math.sin(k * 0.785) * 17, 3, C.goldL)).join('')
    : emblem === 1 ? path(`M${x} 156 l13 20 -13 20 -13 -20 Z`, C.cream, C.goldD) + path(`M${x} 166 l6 10 -6 10 -6 -10 Z`, C.wine)
      : path(`M${x} 158 q9 14 0 24 q-9 -10 0 -24 Z M${x - 3} 184 q-18 0 -13 -15 q3 11 13 9 Z M${x + 3} 184 q18 0 13 -15 q-3 11 -13 9 Z M${x - 10} 187 h20`, C.goldL, C.goldL, 2.4);
  B.push(rect(x - 36, 136, 72, 9, C.gold, C.goldD, 1.8, 4), i === 1 ? g : live(`${ID}-banner ${ID}-banner-${i}`, g)); // the first hangs still: something is clipped to it
}
banner(286, C.blue, C.blueD, 2, 1); banner(618, C.wine, C.wineD, 0, 2); banner(778, C.blue, C.blueD, 1, 3); banner(948, C.wine, C.wineD, 2, 4);
function ring(x, y, i) {
  B.push(path(`M${x - 66} ${y} L${x} 60 L${x + 66} ${y} M${x} 60 V${y - 14}`, 'none', C.iron, 3));
  B.push(ell(x, y, 70, 14, 'none', C.iron, 8), ell(x, y - 2, 70, 14, 'none', C.gold, 2));
  [-66, -40, -12, 16, 44, 68].forEach((d, k) => {
    const yy = y + (k % 2 ? 9 : -5);
    B.push(rect(x + d - 4, yy - 20, 8, 22, C.cream, '#b8a780', 1.4), ell(x + d, yy + 3, 8, 3, C.gold, C.goldD, 1.2));
    B.push(live(`${ID}-flame ${ID}-d${(k + i) % 5}`, flameShape(x + d, yy - 21)));
  });
}
ring(452, 180, 1); ring(1240, 98, 2);

// --- winding stair (left) ---
B.push(path('M0 150 H212 Q236 420 214 790 H0 Z', '#948875', C.stoneD, 3));
for (let i = 0; i < 60; i++) B.push(rect(r(0, 170), r(160, 740), r(24, 46), r(14, 22), pick(['#a3977f', '#877b69', '#9d917d']), null, 0, 3, ' opacity="0.7"'));
B.push(path('M26 330 V256 q28 -40 56 0 V330 Z', '#3a5a9c', C.stoneL, 7) + path('M54 236 V330 M28 280 H80', 'none', '#22202c', 3));
B.push(rect(196, 300, 30, 490, C.stoneL, C.stoneD, 3));
[[0, 344, 206], [14, 408, 190], [0, 472, 196], [22, 536, 182], [0, 600, 200], [10, 664, 196], [24, 728, 196], [6, 792, 214]].forEach(([x, y, w], i) => {
  B.push(path(`M${x} ${y} L${x + w} ${y - 8} V${y + 14} L${x} ${y + 24} Z`, C.stoneL, C.stoneD, 2.4), path(`M${x} ${y + 24} L${x + w} ${y + 14} V${y + 30} Q${x + w * 0.5} ${y + 52} ${x} ${y + 44} Z`, '#1c1420', null, 0, ` opacity="${0.18 + (i % 2) * 0.07}"`));
});
B.push(path('M208 300 Q150 400 196 470 Q230 560 204 700', 'none', C.wineD, 9), path('M208 300 Q150 400 196 470 Q230 560 204 700', 'none', C.wine, 5, ' stroke-dasharray="10 6"'));
B.push(circ(211, 296, 15, C.gold, C.goldD, 3));

// --- minstrel gallery ---
B.push(rect(222, 318, 424, 26, C.wood, C.woodD, 3, 3), rect(222, 344, 424, 16, `url(#${ID}-shade)`));
for (const x of [248, 430, 620]) B.push(path(`M${x - 12} 344 H${x + 12} Q${x + 8} 372 ${x - 12} 376 Z`, C.woodD, '#2a180c', 2));
{ // the minstrel with a lute
  let g = path('M396 318 Q392 262 422 252 Q452 262 450 318 Z', C.green, C.greenD, 2.6) + circ(423, 233, 18, '#f0c4a0', '#8a5a40') +
    path('M404 232 Q402 210 424 210 Q446 210 443 236 Q434 220 420 222 Q410 224 404 232 Z', '#b0602a', '#6a3410', 1.8) + path('M402 219 Q422 196 446 214 Z', C.wine, C.wineD, 2) +
    path('M415 232 q3 -3 6 0 M429 232 q3 -3 6 0', 'none', '#2a1a12', 2) + ell(424, 242, 4, 5, '#7a2a20');
  g += at(434, 286, ell(0, 0, 25, 18, C.woodL, C.woodD, 2.4) + circ(-4, 0, 6, C.woodD) + rect(20, -5, 40, 9, C.wood, C.woodD, 1.6) + rect(58, -10, 9, 19, C.woodD, '#2a180c', 1.4) + path('M-18 -3 H58 M-18 3 H58', 'none', C.cream, 0.9), 1, -20);
  g += circ(421, 292, 7, '#f0c4a0', '#8a5a40', 1.6) + circ(465, 276, 6, '#f0c4a0', '#8a5a40', 1.6);
  B.push(g);
  for (const [x, y, i] of [[478, 222, 1], [502, 240, 2], [372, 214, 3]]) B.push(live(`${ID}-note ${ID}-note-${i}`, ell(x, y, 6, 4.4, C.blueD) + path(`M${x + 5} ${y} V${y - 18} q8 3 8 10`, 'none', C.blueD, 2.4)));
}
// stool, music stand and a cushion on the gallery
B.push(path('M520 318 L530 282 L540 318 M512 280 h36 l-4 -20 h-28 Z', C.woodL, C.woodD, 2.6), path('M520 266 h20 M520 272 h16', 'none', C.woodD, 1.6));
B.push(ell(592, 310, 24, 9, C.wine, C.wineD, 2), circ(568, 311, 4, C.gold), circ(616, 311, 4, C.gold), jug(250, 318, C.wine, 0.8), goblet(624, 318, C.gold, 0.8));

// --- throne on a step ---
B.push(shadow(878, 634, 130, 12), rect(778, 604, 202, 30, C.stoneL, C.stoneD, 3, 3), rect(800, 586, 158, 20, C.stone, C.stoneD, 3, 3));
B.push(path('M812 588 V440 Q878 372 944 440 V588 Z', C.wood, C.woodD, 4), path('M828 540 V448 Q878 400 928 448 V540 Z', C.wine, C.wineD, 3));
for (let y = 452; y < 530; y += 24) for (let x = 846; x < 918; x += 22) B.push(path(`M${x} ${y - 6} l5 6 -5 6 -5 -6 Z`, C.gold), circ(x + 11, y + 12, 2, C.goldL));
B.push(circ(878, 398, 11, C.gold, C.goldD), circ(812, 438, 9, C.gold, C.goldD), circ(944, 438, 9, C.gold, C.goldD));
B.push(rect(806, 548, 144, 26, C.wine, C.wineD, 3, 8), rect(818, 574, 16, 14, C.woodD), rect(922, 574, 16, 14, C.woodD));
B.push(rect(798, 536, 40, 14, C.woodL, C.woodD, 2.4, 6), rect(918, 536, 40, 14, C.woodL, C.woodD, 2.4, 6));
// --- suits of armour ---
B.push(armour(700, 646), armour(1112, 652));

// --- the great fireplace ---
B.push(path('M1196 366 L1222 322 H1446 L1470 366 Z', C.stone, C.stoneD, 3));
B.push(rect(1182, 390, 304, 270, C.stoneL, C.stoneD, 4, 4));
B.push(path('M1220 660 V500 Q1334 420 1450 500 V660 Z', '#2b1a18', C.stoneD, 6));
for (let y = 418; y < 650; y += 30) B.push(path(`M1184 ${y} h34 M1452 ${y} h32`, 'none', C.stoneD, 2));
B.push(path('M1262 390 l16 56 M1334 390 v48 M1406 390 l-16 56', 'none', C.stoneD, 2.4));
B.push(ell(1334, 612, 120, 70, `url(#${ID}-glow)`));
[[1292, 628, 1.1, 1], [1338, 632, 1.5, 2], [1388, 628, 1, 3], [1316, 634, 0.8, 4]].forEach(([x, y, s, i]) => B.push(live(`${ID}-fire ${ID}-fire-${i}`, at(x, y, path('M-22 0 Q-26 -28 -6 -44 Q-6 -28 2 -30 Q-2 -54 12 -70 Q10 -46 22 -34 Q32 -16 22 0 Z', '#e8682a', '#b0401a', 2) + path('M-11 0 Q-14 -20 0 -30 Q2 -18 10 -22 Q18 -10 10 0 Z', '#ffc648'), s))));
B.push(path('M1262 646 L1412 626 M1262 628 L1414 648', 'none', C.woodD, 14), path('M1246 654 H1424 M1256 654 v-26 M1412 654 v-26', 'none', C.iron, 6));
// cooking pot on a chain
B.push(path('M1360 470 V536', 'none', C.iron, 3), path('M1334 544 Q1330 582 1360 584 Q1390 582 1386 544 Z', C.iron, '#1c1a20', 3), ell(1360, 544, 28, 7, '#6a5a3a', '#1c1a20', 3));
// mantel shelf with its things
B.push(circ(1200, 424, 4, C.iron), path('M1197 410 h6', 'none', C.iron, 2));
B.push(rect(1170, 372, 328, 20, C.wood, C.woodD, 3, 3), rect(1182, 392, 304, 14, `url(#${ID}-shade)`));
B.push(candleStick(1190, 372, 26, `${ID}-flame ${ID}-d1`), jug(1252, 372, C.blue, 0.95), goblet(1316, 372), at(1350, 372, rect(-18, -36, 36, 36, C.wine, C.wineD, 2, 3) + rect(-21, -42, 42, 8, C.gold, C.goldD, 1.6, 3)), plate(1392, 352, 22, C.blue), jug(1422, 372, C.gold, 0.7), candleStick(1484, 372, 26, `${ID}-flame ${ID}-d3`));

// --- flagstone floor ---
B.push(path('M0 800 L214 770 L232 640 H1600 V1000 H0 Z', '#9a8d7c'));
for (let row = 0, y = 640; y < 1000; row++) {
  const h = 30 + row * 6;
  for (let x = -r(0, 80); x < 1600;) {
    const w = r(80, 130) + row * 8;
    if (x + w > 232 || y > 795) B.push(rect(Math.max(x + 2, y < 795 ? 228 : 0), y + 2, x + w - 4 - Math.max(x, y < 795 ? 228 : 0), h - 4, pick(['#a89b89', '#9c8f7e', '#b2a591', '#948878', '#a69480']), '#776b5c', 1.4, 6));
    x += w;
  }
  y += h;
}
B.push(rect(226, 640, 1374, 30, `url(#${ID}-shade)`));
for (let i = 0; i < 300; i++) B.push(circ(r(0, 1600), r(660, 996), r(0.8, 2.4), pick(['#6e6254', '#d0c6b2', '#857865']), null, 0, ' opacity="0.7"'));

// --- rugs ---
function rug(pts, col, dark) {
  let g = path(pts, col, dark, 4);
  return g;
}
B.push(rug('M20 862 L400 838 L440 992 L10 998 Z', C.blue, C.blueD), path('M38 876 L388 854 L420 980 L30 984 Z', 'none', C.gold, 4));
for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = 66 + i * 40 + row * 7, y = 892 + row * 32 - i * 2; B.push(path(`M${x} ${y - 11} l10 11 -10 11 -10 -11 Z`, (i + row) % 2 ? C.wine : C.cream, C.blueD, 1.4), circ(x + 20, y + 14, 3, C.goldL)); }
B.push(rug('M760 648 L1000 648 L1030 706 L730 700 Z', C.wine, C.wineD));
for (let i = 0; i < 10; i++) B.push(path(`M${764 + i * 26} 668 l8 8 -8 8 -8 -8 Z`, C.gold));
// --- log pile and fire tools by the hearth ---
for (const [x, y] of [[1150, 706], [1180, 706], [1210, 706], [1165, 682], [1196, 682], [1181, 658]]) B.push(circ(x, y, 15, C.woodL, C.woodD, 3), circ(x, y, 7, 'none', C.wood, 2));
B.push(shadow(1500, 690, 40, 8), path('M1486 690 Q1466 640 1500 632 Q1534 640 1514 690 Z', `url(#${ID}-gold)`, C.goldD, 2.4), path('M1488 638 q12 -24 24 0', 'none', C.goldD, 4));
B.push(at(1545, 690, rect(-24, -34, 48, 34, C.wood, C.woodD, 2.4, 4) + path('M-24 -22 H24 M-24 -10 H24', 'none', C.woodD, 2)) , loaf(1545, 656, 0.8));

// --- the long table: trestles, top, cloth ---
const T = (t, d) => [n(300 + 1170 * t - 85 * d), n(600 + 175 * t + d * (100 + 25 * t))];
const P = (t, d, dy = 0) => { const [x, y] = T(t, d); return `${x} ${n(y + dy)}`; };
B.push(path(`M${P(0, 1, 60)} L${P(1, 1, 60)} L${P(1, 0.2, 40)} L${P(0, 0.2, 40)} Z`, '#1c1420', null, 0, ' opacity="0.3"'));
for (const t of [0.07, 0.4, 0.72, 0.96]) {
  const [x, y] = T(t, 0.8);
  B.push(path(`M${x} ${y + 10} L${x - 36} ${y + 116} M${x} ${y + 10} L${x + 36} ${y + 122} M${x - 24} ${y + 82} L${x + 24} ${y + 86}`, 'none', C.woodD, 15), path(`M${x} ${y + 10} L${x - 36} ${y + 116} M${x} ${y + 10} L${x + 36} ${y + 122}`, 'none', C.wood, 8));
}
// dogs under the table
function dog(x, y, col, dark, flip, i) {
  let g = shadow(0, 2, 72, 9) + live(`${ID}-tail ${ID}-tail-${i}`, path('M46 -20 Q78 -22 76 -48', 'none', dark, 12) + path('M46 -20 Q78 -22 76 -48', 'none', col, 7));
  g += path('M-34 0 Q-44 -42 4 -44 Q52 -46 58 -8 Q60 0 46 0 Z', col, dark, 3) + path('M-10 -4 h-44 q-10 8 2 10 h44 Z M42 -6 q-18 -4 -24 10 h26 Z', col, dark, 2.4);
  g += path('M-62 -28 Q-64 -54 -40 -54 Q-16 -52 -20 -26 Q-30 -10 -48 -16 L-68 -14 Q-78 -22 -62 -28 Z', col, dark, 3) + path('M-30 -52 Q-12 -46 -18 -20 Q-32 -30 -34 -46 Z', dark, dark, 2) +
    circ(-72, -19, 5, '#2a1a12') + path('M-52 -36 q5 -4 9 0', 'none', '#2a1a12', 2.6) + path('M-30 -16 q12 8 26 0', 'none', C.wine, 6);
  return at(x, y, `<g transform="scale(${flip} 1)">${g}</g>`);
}
B.push(dog(648, 894, '#b9854e', '#6a4420', 1, 1), dog(1078, 960, '#8f8a84', '#4a4644', -1, 2));
// table top
B.push(path(`M${P(0, 0)} L${P(1, 0)} L${P(1, 1)} L${P(0, 1)} Z`, C.woodL, C.woodD, 4));
for (const d of [0.2, 0.8]) B.push(path(`M${P(0, d)} L${P(1, d)}`, 'none', C.wood, 2.4));
for (let i = 0; i < 40; i++) { const t = r(0, 0.95), d = pick([r(0.03, 0.18), r(0.83, 0.97)]); B.push(path(`M${P(t, d)} L${P(t + r(0.02, 0.05), d)}`, 'none', C.wood, 1.6)); }
// patterned runner
B.push(path(`M${P(0, 0.22)} L${P(1, 0.22)} L${P(1, 0.78)} L${P(0, 0.78)} Z`, C.wine, C.wineD, 2));
B.push(path(`M${P(0, 0.27)} L${P(1, 0.27)} M${P(0, 0.73)} L${P(1, 0.73)}`, 'none', C.gold, 3));
for (let i = 0; i < 46; i++) {
  const t = 0.012 + i / 47;
  const [x, y] = T(t, 0.5), [x2, y2] = T(t + 0.01, 0.34), [x3, y3] = T(t, 0.66);
  B.push(path(`M${x} ${y - 9} l9 9 -9 9 -9 -9 Z`, i % 2 ? C.gold : C.blue, C.goldD, 1.2), circ(x2, y2, 3, C.goldL), circ(x3, y3, 3.4, i % 3 ? C.cream : C.goldL));
}
// cloth hanging from the front and the right end
B.push(path(`M${P(1, 0)} L${P(1, 1)} l0 46 L${P(1, 0, 40)} Z`, '#c9bea6', '#8a7e66', 2.4));
{
  let d = `M${P(0, 1)} L${P(1, 1)} l0 46`;
  for (let i = 17; i >= 0; i--) d += ` Q${P((i + 0.5) / 18, 1, 70)} ${P(i / 18, 1, 46)}`;
  B.push(path(d + ' Z', C.cream, '#9a8a68', 2.6));
  B.push(path(`M${P(0, 1, 9)} L${P(1, 1, 9)}`, 'none', C.gold, 3), path(`M${P(0, 1, 36)} L${P(1, 1, 36)}`, 'none', C.blue, 7));
  for (let i = 0; i < 40; i++) { const [x, y] = T(0.012 + i / 40.5, 1); B.push(path(`M${x} ${y + 17} l6 7 -6 7 -6 -7 Z`, i % 2 ? C.wine : C.gold)); }
  for (let i = 1; i < 18; i++) B.push(path(`M${P(i / 18, 1, 40)} l0 9`, 'none', '#c2b494', 2.4));
}
// the feast: back row first, then the front row
const at2 = (fn, t, d, ...a) => { const [x, y] = T(t, d); B.push(shadow(x + 4, y, 22, 6, 0.2), fn(x, y, ...a)); };
const stick = (t, d, h, i) => at2(candleStick, t, d, h, `${ID}-flame ${ID}-d${i}`);
at2(jug, 0.03, 0.18, C.wine); at2(pie, 0.11, 0.2); at2(goblet, 0.17, 0.12); stick(0.205, 0.22, 34, 0);
at2(jug, 0.295, 0.14, C.gold); at2(bowl, 0.37, 0.24); at2(goblet, 0.455, 0.1, C.steel); at2(loaf, 0.5, 0.2); stick(0.555, 0.18, 40, 2);
at2(ham, 0.635, 0.24); at2(goblet, 0.745, 0.1); at2(jug, 0.815, 0.18, C.blue); at2(pie, 0.93, 0.22);
at2(plate, 0.08, 0.62); at2(loaf, 0.115, 0.55, 0.7); at2(goblet, 0.2, 0.5); at2(bowl, 0.245, 0.45, C.blue);
at2(plate, 0.335, 0.75, 34); at2(pie, 0.395, 0.66, 0.8); at2(napkin, 0.45, 0.84); at2(goblet, 0.475, 0.45, C.steel);
stick(0.565, 0.6, 30, 4); at2(plate, 0.665, 0.78, 32); at2(grapes, 0.69, 0.6, '#5a7a3a'); at2(loaf, 0.755, 0.55);
at2(bowl, 0.825, 0.62); at2(goblet, 0.865, 0.85, C.gold); at2(plate, 0.92, 0.82); at2(napkin, 0.985, 0.4, C.blue);
at2(goblet, 0.07, 0.36, C.steel, 0.8); at2(orange, 0.14, 0.34); at2(pear, 0.27, 0.3); at2(plate, 0.52, 0.38, 24, C.blue); at2(orange, 0.6, 0.42, '#c9452f'); at2(goblet, 0.7, 0.36, C.gold, 0.8); at2(plate, 0.79, 0.14, 22); at2(pear, 0.88, 0.14); at2(goblet, 0.96, 0.5, C.steel, 0.8); at2(grapes, 0.04, 0.8); at2(goblet, 0.3, 0.92, C.gold, 0.7); at2(orange, 0.54, 0.86); at2(loaf, 0.62, 0.92, 0.6); at2(plate, 0.79, 0.9, 20, C.blue);

// --- the low bench in front of the table ---
for (const [x, y] of [[470, 930], [680, 964], [852, 990]]) B.push(rect(x - 7, y - 4, 14, 46, C.woodD, '#2a180c', 2));
B.push(path('M436 908 L868 978 L858 998 L426 928 Z', C.wood, C.woodD, 3), path('M450 900 L882 970 L868 978 L436 908 Z', C.woodL, C.woodD, 3));
B.push(path('M504 914 L606 931 L594 948 L492 931 Z', C.blue, C.blueD, 2.4), circ(492, 931, 4, C.gold), circ(594, 948, 4, C.gold));

// --- the jester who dropped his things ---
{
  let g = shadow(116, 942, 74, 12);
  g += path('M100 910 Q60 924 36 960 L56 968 Q84 940 126 932 Z', C.wine, C.wineD, 2.6) + path('M134 916 Q168 934 194 966 L176 976 Q146 944 110 932 Z', C.blue, C.blueD, 2.6);
  g += path('M38 956 q-22 2 -20 16 q14 6 40 -4 Z M190 962 q24 2 20 16 q-16 6 -36 -2 Z', C.gold, C.goldD, 2.4);
  g += path('M82 924 Q74 852 118 846 Q160 852 150 924 Z', C.gold, C.goldD, 2.6) + path('M118 848 Q160 852 150 924 H118 Z', C.wine, C.wineD, 2);
  for (let i = 0; i < 3; i++) g += path(`M100 ${866 + i * 20} l7 8 -7 8 -7 -8 Z`, C.blue) + path(`M134 ${866 + i * 20} l7 8 -7 8 -7 -8 Z`, C.goldL);
  g += path('M86 868 Q56 880 62 850', 'none', C.blue, 13) + path('M148 868 Q178 884 188 858', 'none', C.wine, 13) + circ(62, 846, 8, '#f0c4a0', '#8a5a40') + circ(189, 854, 8, '#f0c4a0', '#8a5a40');
  g += circ(118, 824, 27, '#f0c4a0', '#8a5a40', 2.4) + path('M92 818 Q86 786 108 796 Q116 782 126 796 Q150 786 144 818 Q130 802 118 804 Q104 802 92 818 Z', '#c9702a', '#7a3a10', 2.4);
  g += circ(108, 822, 3, '#222') + circ(130, 822, 3, '#222') + ell(119, 838, 7, 5, '#7a2a20') + circ(100, 833, 5, '#e89a8a') + circ(138, 833, 5, '#e89a8a');
  g += path('M92 848 l10 14 8 -10 8 14 9 -14 8 10 10 -14 Z', C.cream, '#9a8a68', 1.8);
  B.push(g);
}
// scattered juggling hoops, a tambourine and cups
for (const [x, y, c] of [[236, 790, C.wine], [262, 802, C.blue], [250, 778, C.gold]]) B.push(shadow(x, y + 10, 12, 4), circ(x, y, 11, c, '#2a1420', 2), path(`M${x - 8} ${y} q8 6 16 0`, 'none', C.cream, 2));
B.push(at(330, 876, ell(0, 0, 30, 17, C.cream, C.woodD, 5) + [0, 1, 2, 3, 4, 5].map((k) => circ(Math.cos(k * 1.047) * 30, Math.sin(k * 1.047) * 17, 4.4, C.gold, C.goldD, 1.2)).join('')));
B.push(at(245, 874, goblet(0, 0, C.steel), 1, 96), at(398, 958, ell(0, 0, 20, 8, C.wine, C.wineD, 2) + path('M-20 0 V-6 M20 0 V-6', 'none', C.wineD, 2)));
for (const [x, y, c] of [[50, 800, C.wine], [216, 948, C.gold], [372, 836, C.blue]]) B.push(path(`M${x} ${y} q-18 4 -14 18 q10 12 26 2 q10 -14 -12 -20 Z`, c, '#2a1420', 2), path(`M${x - 8} ${y + 8} q8 8 18 2`, 'none', C.goldL, 2));

// --- kitchen supplies ---
B.push(shadow(1510, 800, 70, 12), barrel(1548, 884), shadow(1470, 912, 50, 10), sack(1466, 918, 1.05), sack(1568, 958, 0.95, '#a88a5c'), shadow(1516, 988, 60, 10), sack(1514, 992, 0.9, '#c4a674'));
B.push(barrel(1280, 1040, 0.7), sack(1352, 996, 0.7));
B.push(at(380, 812, ell(0, 0, 34, 12, C.woodD) + path('M-34 0 Q-30 30 0 32 Q30 30 34 0 Z', '#b08a50', '#6a4a20', 2.4) + orange(-14, 2) + orange(2, 0, '#c9452f') + orange(18, 3) + path('M-34 0 Q0 14 34 0 M-30 14 Q0 26 30 14', 'none', '#6a4a20', 2), 0.9));

// --- candle glows and dust in the light ---
for (const [x, y] of [[620, 930], [690, 250], [760, 330], [730, 470], [1050, 260], [980, 330], [700, 350], [590, 500], [640, 560], [770, 260]].slice(1, 9)) B.push(live(`${ID}-dust ${ID}-d${Math.floor(r(0, 5))}`, circ(x, y, r(1.8, 2.8), '#fff3c4')));


// --- more to search through: the walls and the open floor ---
const basket = (x, y, fill, s = 1) => at(x, y, shadow(0, 2, 34, 7) + fill + path('M-28 -24 Q-26 2 0 2 Q26 2 28 -24 Z', '#b08a50', '#6a4a20', 2.4) + path('M-26 -15 Q0 -8 26 -15 M-22 -6 Q0 1 22 -6 M-14 -22 V-1 M0 -20 V1 M14 -22 V-1', 'none', '#6a4a20', 1.6), s);
const apples = [[-16, -26], [0, -30], [15, -26], [-7, -23], [9, -22]].map(([a, b], i) => circ(a, b, 8.5, i % 2 ? '#c9452f' : '#d8a03a', C.wineD, 1.6)).join('');
const loaves = loaf(-9, -20, 0.7) + loaf(11, -22, 0.65) + loaf(0, -30, 0.6);
const leeks = [-14, -5, 5, 14].map((a) => path(`M${a * 0.6} -20 L${a * 1.3} -52`, 'none', '#e8e4c8', 7) + path(`M${a * 1.3} -52 q-6 -12 -10 -12 M${a * 1.3} -52 q4 -12 10 -14`, 'none', C.green, 5)).join('');
const stool = (x, y) => shadow(x, y + 2, 30, 6) + path(`M${x - 18} ${y} L${x - 12} ${y - 28} M${x + 18} ${y} L${x + 12} ${y - 28}`, 'none', C.woodD, 7) + ell(x, y - 30, 26, 8, C.woodL, C.woodD, 2.4);
function sconce(x, y, i) { return path(`M${x - 10} ${y + 26} L${x} ${y + 6} L${x + 10} ${y + 26}`, 'none', C.iron, 4) + rect(x - 10, y, 20, 7, C.iron, '#1c1a20', 1.4, 2) + rect(x - 3.5, y - 22, 7, 22, C.cream, '#b8a780', 1.4) + live(`${ID}-flame ${ID}-d${i}`, flameShape(x, y - 23)); }
B.push(ell(638, 455, 26, 34, `url(#${ID}-glow)`), sconce(638, 462, 2), ell(1010, 470, 26, 34, `url(#${ID}-glow)`), sconce(1010, 478, 4));
B.push(shield(636, 560, 0.6, C.blue, C.gold, 5), shield(1018, 562, 0.6, C.wine, C.cream, 2), shield(764, 440, 0.55, C.gold, C.blue, 6), shield(1062, 440, 0.55, '#3f6a4a', C.cream, 1));
// dried herbs and onions on the upper beam
for (const [x, k] of [[150, 0], [190, 1], [350, 2], [540, 0], [580, 1], [870, 2], [1360, 0], [1400, 1], [1444, 2]]) {
  B.push(path(`M${x} 140 V156`, 'none', C.woodD, 2));
  if (k === 1) B.push([[0, 164], [-7, 176], [7, 177], [0, 188]].map(([a, b]) => ell(x + a, b, 8, 9, '#d8b070', '#7a5426', 1.6)).join(''));
  else for (let i = 0; i < 9; i++) B.push(path(`M${x} 154 q${n(r(-6, 6))} 14 ${n(r(-16, 16))} ${n(r(24, 40))}`, 'none', k ? '#7a5a8a' : '#6a8450', 3));
}
// lantern and a shield-shaped plaque on the stair wall
B.push(path('M120 190 V214', 'none', C.iron, 3) + rect(106, 214, 28, 34, '#f4cf74', C.iron, 3, 4) + path('M120 214 V248 M102 214 L120 200 L138 214 Z', C.iron, C.iron, 2));
B.push(shield(140, 290, 0.7, C.wine, C.gold, 4), plate(96, 480, 18, C.blue), jug(150, 594, C.wine, 0.8), pie(94, 658, 0.7));
B.push(basket(1268, 732, apples, 1), basket(1420, 722, loaves, 1), stool(1502, 750), jug(1502, 720, C.blue, 0.9), basket(1570, 752, leeks, 0.9));
B.push(basket(640, 660, loaves, 0.8), basket(974, 700, apples, 0.7));
B.push(basket(914, 992, leeks, 1), jug(968, 994, C.wine, 1), plate(770, 996, 24, C.blue), basket(120, 760, apples, 0.8), jug(196, 752, C.gold, 1));

// ---------------- round two: the stair, the floor, the walls and the beams ----------------
const nuts = (x, y, k = 6, sx = 26, sy = 8) => Array.from({ length: k }, () => { const a = x + r(-sx, sx), b = y + r(-sy, sy); return ell(a, b, 5, 4.2, pick(['#a8743c', '#8a5a2c', '#bf9050']), '#4a2a10', 1.2) + path(`M${n(a)} ${n(b - 4)} v8`, 'none', '#4a2a10', 0.9); }).join('');
const wood = (x, y) => [[-16, -9], [0, -9], [16, -9], [-8, -23], [8, -23]].map(([a, b]) => circ(x + a, y + b, 8.5, C.woodL, C.woodD, 2.2) + circ(x + a, y + b, 3.5, 'none', C.wood, 1.4)).join('');
const drum = (x, y, col = C.wine) => shadow(x, y, 26, 5) + path(`M${x - 22} ${y - 28} V${y - 4} Q${x} ${y + 6} ${x + 22} ${y - 4} V${y - 28} Z`, col, '#2a1420', 2.2) + path(`M${x - 22} ${y - 24} L${x - 11} ${y - 3} L${x} ${y - 21} L${x + 11} ${y - 3} L${x + 22} ${y - 24}`, 'none', C.goldL, 1.8) + ell(x, y - 28, 22, 7, C.cream, C.woodD, 2.4);
const book = (x, y, h, w, col) => rect(x, y - h, w, h, col, '#1c1420', 1.6, 2) + rect(x + 1.5, y - h + 5, w - 3, 3, C.goldL) + rect(x + 1.5, y - 9, w - 3, 2.5, C.gold);
const chest = (x, y, w, col = C.wood) => shadow(x, y + 2, w * 0.6, 7) + rect(x - w / 2, y - 34, w, 34, col, C.woodD, 2.6, 4) + path(`M${x - w * 0.3} ${y - 34} V${y} M${x + w * 0.3} ${y - 34} V${y}`, 'none', C.iron, 5) + rect(x - 6, y - 28, 12, 13, C.gold, C.goldD, 1.6, 2);
// a neat stack of folded linen
const cloth = (x, y, col, dark, w = 30) => rect(x - w / 2, y - 7, w, 7, col, dark, 1.6, 3) + rect(x - w / 2 + 2, y - 13, w - 4, 6, col, dark, 1.6, 3) + path(`M${x - w / 2 + 3} ${y - 3.5} h${w - 6}`, 'none', dark, 1);
const hook = (x, y, inner) => path(`M${x} ${y} v7`, 'none', C.iron, 2) + circ(x, y, 2.4, C.iron) + inner;
const rail = (x, y, w) => rect(x, y - 4, w, 8, C.wood, C.woodD, 2, 3) + circ(x + 5, y, 2.4, C.iron) + circ(x + w - 5, y, 2.4, C.iron);

// belts with round brass buckles (the pocket-watch look-alikes)
B.push(rail(8, 440, 184));
for (const [x, c] of [[24, '#6a3a22'], [46, '#8a5428'], [70, '#5a2e1a'], [118, '#6a3a22'], [142, '#4a2a1a'], [166, '#8a5428']]) B.push(hook(x, 440, rect(x - 4.5, 446, 9, 27, c, '#2c160a', 1.8, 3) + circ(x, 455, 8, C.gold, C.goldD, 1.8) + circ(x, 455, 4, C.goldL, C.goldD, 1) + path(`M${x} 451 v5`, 'none', '#4a3008', 1.4)));
// kitchen rail: whisks, ladles, tongs and a sieve
B.push(rail(6, 566, 192));
B.push(hook(24, 566, path('M24 573 v12', 'none', '#2a2830', 4) + ell(24, 592, 6, 9, 'none', '#3a3844', 2) + ell(24, 592, 2.5, 9, 'none', '#3a3844', 1.5)));
B.push(hook(48, 566, path('M48 573 v18', 'none', '#2a2830', 4) + ell(48, 596, 8, 6, '#8b92a0', '#2a2830', 2)));
B.push(hook(72, 566, path('M72 573 l-7 26 M72 573 l7 26', 'none', '#2a2830', 4) + circ(72, 574, 3, C.gold)));
B.push(hook(124, 566, path('M124 573 v10', 'none', '#2a2830', 4) + circ(124, 592, 10, '#a9b0bb', '#2a2830', 2.4) + path('M116 592 h16 M124 584 v16', 'none', '#666e7c', 1.2)));
B.push(hook(150, 566, path('M150 573 v24 M144 599 h12 M144 599 v5 M150 599 v5 M156 599 v5', 'none', '#2a2830', 2.8)));
B.push(hook(176, 566, path('M176 573 v14', 'none', C.wood, 6) + path('M168 588 h16 l-3 14 h-10 Z', '#a9b0bb', '#2a2830', 2)));
// smithy rail: chain links, trivets and pan lids
B.push(rail(14, 692, 190));
for (const x of [34, 156]) B.push(hook(x, 692, [0, 1, 2].map((k) => ell(x, 705 + k * 11, k % 2 ? 3 : 7, 8, 'none', '#6a707c', 3.4)).join('')));
B.push(hook(62, 692, path('M62 698 L76 722 H48 Z', 'none', '#2f333e', 6) + path('M62 698 L76 722 H48 Z', 'none', '#878d99', 3)));
B.push(hook(126, 692, circ(126, 712, 14, '#878d99', '#2f333e', 3) + circ(126, 712, 4, '#2f333e')));
B.push(hook(182, 692, path('M182 698 q-12 8 0 14 q12 6 0 14', 'none', '#2f333e', 6) + path('M182 698 q-12 8 0 14 q12 6 0 14', 'none', '#878d99', 2.6)));
// things standing on the steps
B.push(basket(58, 340, apples, 0.75), drum(132, 340), jug(184, 340, C.blue, 0.8));
B.push(jug(110, 406, C.wine, 0.8), wood(166, 408), cloth(30, 408, C.blue, C.blueD));
B.push();
B.push(basket(58, 532, loaves, 0.7), jug(182, 532, C.gold, 0.8), drum(166, 532, C.blue));
B.push();
B.push(basket(174, 660, leeks, 0.7), jug(36, 662, C.blue, 0.7));
B.push(sack(204, 728, 0.45, '#a88a5c'));
B.push(barrel(46, 796, 0.5), sack(96, 794, 0.55), chest(172, 794, 50));

B.push(wood(398, 778));
B.push(wood(1098, 1000), drum(628, 1004), jug(1026, 998, C.gold, 0.8), sack(1152, 1004, 0.55));
// books leaning together (by the lute), where something flat and dark can hide
B.push(shadow(482, 992, 58, 8), book(434, 990, 40, 13, C.blueD), book(448, 990, 46, 12, C.wineD), book(461, 990, 36, 11, '#27365e'), book(496, 990, 44, 13, '#27365e'), book(510, 990, 34, 11, C.green), book(522, 990, 40, 12, C.blueD), rect(430, 990, 112, 7, C.wood, C.woodD, 2, 2));
// an open costume trunk
B.push(path('M782 906 L790 878 H884 L888 906 Z', C.woodD, '#2a180c', 2.4));
B.push(cloth(806, 910, C.wine, C.wineD, 36), cloth(842, 906, C.blue, C.blueD, 36), cloth(870, 912, C.gold, C.goldD, 30), path('M794 900 q10 -12 24 -6 M850 894 q12 -4 20 6', 'none', C.cream, 4), path('M806 902 q-2 16 -12 24', 'none', C.blue, 9), path('M806 902 q-2 16 -12 24', 'none', C.cream, 9, ' stroke-dasharray="3 6"'), path('M868 904 q4 14 14 20', 'none', C.wine, 9));
B.push(chest(838, 944, 100));
// folded linen
B.push(shadow(958, 994, 52, 8), cloth(930, 990, C.cream, '#9a8a68', 40), cloth(984, 992, C.cream, '#9a8a68', 36), cloth(950, 978, '#e6dcc4', '#9a8a68', 40), napkin(924, 968, C.cream, 0.8), cloth(990, 974, '#e6dcc4', '#9a8a68', 28), plate(962, 952, 18));
// a low table with the golden plate and cups
B.push(shadow(1224, 1000, 62, 7), path('M1180 984 v16 M1268 984 v16', 'none', C.woodD, 8), rect(1168, 974, 112, 12, C.woodL, C.woodD, 2.4, 3), goblet(1180, 974, C.gold, 1), jug(1258, 974, C.gold, 0.9), candleStick(1276, 974, 16), pie(1234, 976, 0.6), ell(1194, 948, 19, 19, `url(#${ID}-gold)`, C.goldD, 2.4), ell(1194, 948, 11, 11, 'none', C.goldD, 1.4));
// grasses and wheat in a tall pot
B.push(shadow(1062, 722, 30, 6));
for (let i = 0; i < 16; i++) { const x = 1062 + r(-30, 30), y = r(652, 688); B.push(path(`M1062 700 Q${n((1062 + x) / 2)} ${n(y + 14)} ${n(x)} ${n(y)}`, 'none', '#b8a060', 1.8), ell(x, y, 3.4, 9, pick(['#e8dcae', '#d8c07a', '#f0e8cc']), '#8a7440', 1.2, ` transform="rotate(${n((x - 1062) * 1.2)} ${n(x)} ${n(y)})"`)); }
B.push(jug(1062, 722, C.blue, 0.9));
// rolled cloths and spare candles in a shallow crate
B.push(shadow(1346, 724, 46, 7), [[1318, 706, 24], [1372, 708, -18], [1340, 714, 4]].map(([x, y, a]) => at(x, y, rect(-18, -6, 36, 12, C.cream, '#9a8a68', 2, 6) + path('M-9 -6 v12 M9 -6 v12', 'none', C.wine, 2), 1, a)).join(''), [1326, 1336, 1360].map((x) => rect(x, 684, 7, 28, C.cream, '#b8a780', 1.4, 2) + path(`M${x + 3.5} 684 v-5`, 'none', '#4a3a2a', 1.4)).join(''), path('M1306 712 H1388 L1382 728 H1312 Z', C.wood, C.woodD, 2.4));

// decoys beside the other hiding places

B.push(candleStick(678, 396, 14), jug(734, 396, C.blue, 0.5), jug(1028, 396, C.blue, 0.55), goblet(1068, 396, C.steel, 0.8), candleStick(826, 382, 12), jug(908, 382, C.wine, 0.5), goblet(124, 472, C.gold, 0.7));

// the beams: garlands, sausages, herbs, copper pans and a few sparrows
for (let x = 40; x < 1520; x += 190) {
  B.push(path(`M${x} 138 Q${x + 95} 186 ${x + 190} 138`, 'none', C.greenD, 6));
  for (let i = 1; i < 16; i++) { const t = i / 16, a = x + 190 * t, b = 138 + 96 * t * (1 - t); if (Math.abs(a - 1012) < 40 || Math.abs(a - 286) < 30) continue; B.push(ell(a, b + r(-3, 3), 9, 5, pick([C.green, '#3f6a3c', '#5f8a52']), C.greenD, 1.2)); if (i % 5 === 2) B.push(circ(a, b + 5, 3.6, C.wine, C.wineD, 1)); }
}
for (const x of [96, 232, 680, 884, 1150, 1550]) B.push(path(`M${x} 62 v10`, 'none', C.iron, 2) + [-7, 0, 7].map((d) => path(`M${x} 72 q${d * 2} 8 ${d} 30`, 'none', '#5a2410', 9) + path(`M${x} 72 q${d * 2} 8 ${d} 30`, 'none', '#a8452e', 6)).join(''));
for (const x of [330, 760, 1010, 1480]) B.push(path(`M${x} 60 v14`, 'none', C.iron, 2) + circ(x, 88, 15, '#c4703a', '#6a3414', 2.4) + circ(x, 88, 9, 'none', '#e8a066', 1.6));
for (const [x, f] of [[160, 1], [706, -1], [830, 1], [1330, -1]]) B.push(at(x, 104, `<g transform="scale(${f} 1)">${path('M-14 2 L-24 -4 L-12 -6 Q-6 -14 6 -10 Q8 -18 15 -13 L21 -11 L15 -8 Q14 6 0 7 Q-10 8 -14 2 Z', '#9a6a40', '#4a2c14', 2)}${circ(10, -12, 1.6, '#17131a')}${path('M-8 -4 q8 -3 12 3', 'none', '#4a2c14', 2)}${path('M-2 7 v5 M5 6 v6', 'none', '#4a2c14', 1.6)}</g>`));
// walls between the windows
for (const [x, c, d] of [[790, C.blue, C.blueD], [966, C.wine, C.wineD]]) {
  B.push(path(`M${x - 18} 262 H${x + 18}`, 'none', C.woodD, 5) + path(`M${x - 14} 264 h28 v106 l-14 -12 -14 12 Z`, c, d, 2.4));
  for (let y = 280; y < 350; y += 20) B.push(path(`M${x} ${y - 7} l7 8 -7 8 -7 -8 Z`, C.gold, C.goldD, 1), circ(x - 9, y + 11, 2, C.goldL), circ(x + 9, y + 11, 2, C.goldL));
}
B.push(shield(638, 318, 0.55, C.wine, C.goldL, 0), shield(1126, 340, 0.6, C.blue, C.cream, 3), shield(1150, 560, 0.55, C.gold, C.wine, 7));
// a bowl of walnuts beside the gold table, and the dog's plate under the chicken leg
const nutBowl = (x, y) => shadow(x, y + 2, 26, 5) + [[-12, -13], [0, -15], [12, -13], [-6, -18], [6, -18]].map(([a, b]) => ell(x + a, y + b, 6.5, 5.5, '#a8743c', '#4a2a10', 1.4) + path(`M${x + a} ${y + b - 5} v10`, 'none', '#4a2a10', 1)).join('') + path(`M${x - 22} ${y - 13} Q${x - 18} ${y + 2} ${x} ${y + 2} Q${x + 18} ${y + 2} ${x + 22} ${y - 13} Q${x} ${y - 6} ${x - 22} ${y - 13} Z`, C.wood, C.woodD, 2);
B.push(nutBowl(1108, 996), nutBowl(104, 662), plate(506, 874, 30, C.blue));
// spare tapers, neatly tied, on the jester's rug beside the pencil hiding place
B.push(shadow(352, 962, 34, 6), [0, 1, 2].map((k) => at(350 + k * 3, 946 + k * 8, rect(-28, -3.5, 56, 7, C.goldL, C.goldD, 1.6, 2) + path('M28 0 h5', 'none', '#4a3a2a', 1.6) + rect(-5, -4, 9, 8, C.wine, C.wineD, 1.2), 1, -4)).join(''));

// ================================================================
// FOREGROUND — things that stand in front of hiding places
// ================================================================
const F = [];
// gallery railing: slim balusters and a hand rail
F.push(...[232, 276, 322, 368, 484, 560, 636].map((x) => path(`M${x - 4} 318 q-4 -16 2 -24 q4 -10 0 -24 h6 q-4 14 0 24 q6 8 2 24 Z`, C.woodL, C.woodD, 1.8)));
F.push(rect(222, 264, 160, 9, C.wood, C.woodD, 2, 3), rect(478, 264, 168, 9, C.wood, C.woodD, 2, 3));

// ================================================================
// HIDDEN OBJECTS (drawn around the origin)
// ================================================================
const P2 = (d, fill, stroke, sw = 3) => path(d, fill, stroke, sw);
const art = {
  bril: circ(-17, 0, 13, '#cfe0e6', '#5a3214', 4.6) + circ(17, 0, 13, '#cfe0e6', '#5a3214', 4.6) + P2('M-5 -3 Q0 -10 5 -3 M-30 -2 L-38 -13 M30 -2 L38 -13', 'none', '#5a3214', 4) + P2('M-23 -4 l7 -5 M11 -4 l7 -5', 'none', '#fff', 2.6),
  telefoon: rect(-17, -32, 34, 64, '#27365e', '#0e1530', 3.4, 7) + rect(-13, -25, 26, 47, '#8fc3e8', '#0e1530', 1.6, 2) + P2('M-10 -8 l16 -14 M-6 8 l18 -16', 'none', '#e8f6ff', 3) + circ(0, 27, 3, '#c8cede') + rect(-6, -30, 12, 3, '#8a93b0', null, 0, 1.5),
  schaar: P2('M-4 0 L34 -13 L36 -8 L4 5 Z', '#dfe4ec', '#4c5362', 2.4) + P2('M-4 0 L34 13 L36 8 L4 -5 Z', '#c3cad5', '#4c5362', 2.4) + P2('M-2 -2 Q-12 -6 -18 -12 M-2 2 Q-12 6 -18 12', 'none', '#22232c', 6) + circ(-25, -15, 10, 'none', '#22232c', 6) + circ(-25, 15, 10, 'none', '#22232c', 6) + circ(2, 0, 3, '#e8c060', '#5a4010', 1.4),
  sleutel: circ(-21, 0, 13, 'none', '#8a6014', 10) + circ(-21, 0, 13, 'none', '#e8bb45', 5.4) + P2('M-9 -4 H32 V16 H24 V8 H18 V14 H11 V4 H-9 Z', '#e8bb45', '#7a5410', 2.6) + P2('M-6 -1 H28', 'none', '#fbe59a', 2),
  potlood: P2('M-34 -6 H22 V6 H-34 Z', '#f0b52c', '#7a520c', 2.4) + P2('M-34 -1 H22', 'none', '#c98a14', 2) + P2('M22 -6 L38 0 L22 6 Z', '#f0cc9a', '#7a5020', 2.2) + P2('M32 -2.4 L38 0 L32 2.4 Z', '#33323a') + rect(-44, -6.5, 10, 13, '#e88a8e', '#8a3a44', 2.2, 4) + rect(-36, -6.5, 6, 13, '#c6ccd6', '#5a6070', 1.8),
  tandenborstel: P2('M-38 1 Q-10 -3 14 1 L36 -1 Q42 2 36 5 L14 5 Q-10 9 -38 7 Q-43 4 -38 1 Z', '#2f8fd0', '#123e68', 2.4) + P2('M-28 4 h22', 'none', '#f4f8ff', 2.4) + rect(17, -13, 21, 11, '#ffffff', '#7a8496', 1.8, 1.5) + P2('M22 -12 v10 M27 -12 v10 M32 -12 v10', 'none', '#9aa6ba', 1.2),
  wasknijper: P2('M-8 -36 L-1 -36 L1 34 L-9 34 Q-13 -2 -8 -36 Z', '#d9a866', '#6a4418', 2.6) + P2('M8 -36 L1 -36 L-1 34 L9 34 Q13 -2 8 -36 Z', '#e8bd7e', '#6a4418', 2.6) + rect(-12, -8, 24, 9, '#b4bcc8', '#3e4656', 2, 3) + P2('M-9 -3.5 h18', 'none', '#eef1f6', 1.6) + P2('M-6 16 h12', 'none', '#6a4418', 2),
  envelop: rect(-33, -22, 66, 44, '#f3ead2', '#7a6638', 3, 3) + P2('M-32 21 L-7 1 M32 21 L7 1', 'none', '#b09c6c', 2) + P2('M-33 -21 L0 7 L33 -21', '#e8dcba', '#7a6638', 2.6) + circ(0, 5, 7, '#a9303e', '#5a141e', 2),
  sok: P2('M-14 -34 H12 L13 6 Q14 14 26 18 Q40 24 33 33 Q24 40 6 32 Q-14 24 -14 6 Z', '#3560a8', '#16244a', 3) + P2('M-13 -18 H12 M-13 -7 H13 M-13 4 H13', 'none', '#e8e0cc', 5) + rect(-15, -36, 28, 9, '#b83a48', '#5a141e', 2.2, 3) + P2('M26 18 Q40 24 33 33 Q27 37 20 36 Q18 24 26 18 Z', '#b83a48', '#5a141e', 2) + P2('M-13 8 Q-2 12 -4 27 Q-14 20 -13 8 Z', '#b83a48'),
  horloge: rect(-10, -38, 20, 28, '#6a3a22', '#2c160a', 2.4, 4) + rect(-10, 10, 20, 28, '#6a3a22', '#2c160a', 2.4, 4) + P2('M-7 -33 v18 M7 -33 v18 M-7 15 v18 M7 15 v18', 'none', '#c08a5a', 1.2) + circ(0, 29, 2, '#2c160a') + rect(16, -4, 6, 8, C.goldL, C.goldD, 1.6, 2) + circ(0, 0, 18, '#e0b442', '#6a4a10', 2.8) + circ(0, 0, 13, '#fbf6e8', '#6a4a10', 1.4) + P2('M0 -9 V0 L8 4', 'none', '#221a14', 3) + P2('M0 -12 v2 M12 0 h-2 M0 12 v-2 M-12 0 h2', 'none', '#221a14', 1.8),
  kroon: P2('M-32 20 L-36 -20 L-17 -2 L0 -28 L17 -2 L36 -20 L32 20 Z', `url(#${ID}-gold)`, '#6a4a0c', 3) + rect(-33, 12, 66, 13, '#e8bb45', '#6a4a0c', 2.6, 3) + circ(-36, -21, 5, C.goldL, C.goldD, 2) + circ(0, -29, 5, C.goldL, C.goldD, 2) + circ(36, -21, 5, C.goldL, C.goldD, 2) + circ(0, 18, 4.6, '#c02c40', '#5a101c', 1.6) + circ(-18, 18, 3.6, '#3a68c0', '#16244a', 1.4) + circ(18, 18, 3.6, '#3a68c0', '#16244a', 1.4),
  ganzenveer: P2('M-30 26 Q-22 -4 6 -22 Q24 -34 40 -34 Q38 -14 22 -2 L28 0 Q10 16 -12 14 Q-20 18 -24 24 Z', '#f6f1e4', '#6e6654', 2.6) + P2('M-42 38 Q-14 6 34 -30', 'none', '#8a7a58', 2.8) + P2('M-12 6 l14 0 M-4 -4 l18 -2 M6 -13 l16 -4 M-12 6 l-4 -12 M0 -5 l-3 -13', 'none', '#b5ab92', 1.6) + P2('M-42 38 l6 -7', 'none', '#22202c', 4),
  ring: circ(0, 8, 18, 'none', '#6a4a0c', 11) + circ(0, 8, 18, 'none', '#f0c64e', 6) + P2('M-9 -14 L-4 -24 H4 L9 -14 L0 -5 Z', '#4fb8e0', '#14506e', 2.6) + P2('M-6 -15 l4 -6', 'none', '#e8fbff', 2.4) + P2('M-13 -3 L-6 -9 M13 -3 L6 -9', 'none', '#6a4a0c', 3),
  muis: P2('M22 8 Q44 14 38 -2 Q34 -10 42 -16', 'none', '#b07880', 4) + P2('M-34 6 Q-24 -14 -2 -16 Q26 -16 26 8 Q26 16 12 16 H-18 Q-30 14 -34 6 Z', '#9b938c', '#4a423e', 2.8) + circ(-14, -13, 10, '#9b938c', '#4a423e', 2.6) + circ(-14, -13, 5, '#e0a4a8') + circ(-23, -1, 2.8, '#17131a') + circ(-34, 6, 3.4, '#d8808c') + P2('M-30 8 l-10 3 M-30 5 l-10 -3', 'none', '#4a423e', 1.2) + P2('M-12 16 h-8 M12 16 h8', 'none', '#b07880', 4),
  hoefijzer: P2('M-22 26 Q-36 -2 -22 -20 Q-12 -32 0 -32 Q12 -32 22 -20 Q36 -2 22 26 L10 23 Q22 0 14 -13 Q8 -20 0 -20 Q-8 -20 -14 -13 Q-22 0 -10 23 Z', '#878d99', '#2f333e', 3) + [[-22, 15], [-25, -2], [-17, -19], [17, -19], [25, -2], [22, 15]].map(([a, b]) => circ(a, b, 2.4, '#23252e')).join('') + P2('M-10 -27 Q0 -30 10 -27', 'none', '#d4d9e2', 2.4),
  boekrol: rect(-30, -17, 60, 34, '#ecd9ac', '#7a5c2a', 2.4) + P2('M-20 -8 H18 M-20 0 H22 M-20 8 H10', 'none', '#9a7c48', 2) + rect(-38, -21, 12, 42, '#dcc08a', '#6e5020', 2.4, 6) + rect(26, -21, 12, 42, '#dcc08a', '#6e5020', 2.4, 6) + circ(-32, -23, 4, C.woodD) + circ(-32, 23, 4, C.woodD) + circ(32, -23, 4, C.woodD) + circ(32, 23, 4, C.woodD) + P2('M8 4 l-2 20 6 -4 4 6 2 -20', '#a9303e', '#5a141e', 1.6) + circ(12, 8, 7, '#a9303e', '#5a141e', 2),
  blokfluit: P2('M-44 -5 L-32 -7 H30 L36 -9 L44 -10 V10 L36 9 L30 7 H-32 L-44 3 Z', '#a5622e', '#4a2408', 2.6) + rect(-30, -8, 5, 16, '#f0e2c0', '#6a4a20', 1.4) + rect(27, -9, 5, 18, '#f0e2c0', '#6a4a20', 1.4) + [-12, -3, 6, 15, 23].map((x) => circ(x, -0.5, 2.7, '#24120a')).join('') + rect(-22, -7, 6, 4, '#24120a') + P2('M-20 4 H24', 'none', '#d89a5a', 1.6),
  narrenmuts: P2('M-20 14 Q-24 -12 -42 -8 Q-30 -30 -6 -10 Z', '#b83a48', '#5a141e', 2.8) + P2('M20 14 Q24 -12 42 -8 Q30 -30 6 -10 Z', '#35599e', '#16244a', 2.8) + P2('M-14 14 Q-16 -16 2 -36 Q18 -18 14 14 Z', '#e0b23c', '#7a5a10', 2.8) + P2('M-24 10 Q0 2 24 10 L22 22 Q0 16 -22 22 Z', '#4f8a4a', '#1f401e', 2.6) + circ(-42, -6, 6.5, '#f4d266', '#6a4a10', 2.2) + circ(42, -6, 6.5, '#f4d266', '#6a4a10', 2.2) + circ(3, -38, 6.5, '#f4d266', '#6a4a10', 2.2),
  kippenpoot: P2('M10 6 L30 20', 'none', '#6a5430', 13) + P2('M10 6 L30 20', 'none', '#f4ecd8', 8) + circ(34, 17, 6, '#f4ecd8', '#6a5430', 2) + circ(29, 25, 6, '#f4ecd8', '#6a5430', 2) + P2('M-34 -8 Q-36 -28 -14 -26 Q6 -24 16 2 Q18 14 6 14 Q-30 14 -34 -8 Z', '#b86a26', '#5a2a08', 3) + P2('M-26 -12 q4 -12 18 -8', 'none', '#eab05a', 4) + P2('M-16 2 l8 4 M-2 -6 l6 6', 'none', '#7a3c10', 2.6),
  kaas: P2('M-34 -6 L14 -24 L36 -8 Z', '#f8dc6c', '#8a640c', 2.6) + P2('M-34 -6 L36 -8 V18 L-34 20 Z', '#eeba34', '#8a640c', 2.8) + circ(-16, 6, 5.6, '#b8861c') + circ(5, 10, 3.6, '#b8861c') + circ(21, 2, 6, '#b8861c') + ell(8, -13, 5, 2.6, '#c9981f') + P2('M-34 -6 L36 -8', 'none', '#8a640c', 2),
};

// name, x, y, scale, rotate, then the two extra spots
const obj = (id, name, x, y, scale, rotate, s1, s2) => ({
  id, name, svg: art[id], x, y, scale, rotate,
  spots: [s1, s2].map(([sx, sy, sc, ro]) => ({ x: sx, y: sy, scale: sc, rotate: ro })),
});

const objects = [
  obj('bril', 'Bril', 966, 790, 0.569, 8, [548, 259, 0.55, 0], [930, 599, 0.55, -6]),
  obj('telefoon', 'Telefoon', 480, 967, 0.54, 6, [398, 912, 0.62, 64], [525, 679, 0.6, -58]),
  obj('schaar', 'Schaar', 99, 589, 0.48, 92, [760, 719, 0.529, 24], [1548, 790, 0.558, -12]),
  obj('sleutel', 'Sleutel', 566, 432, 0.6, 90, [910, 928, 0.62, -24], [118, 530, 0.56, 8]),
  obj('potlood', 'Potlood', 300, 312, 0.544, -8, [1186, 763, 0.56, 26], [334, 977, 0.581, -30]),
  obj('tandenborstel', 'Tandenborstel', 682, 657, 0.56, -66, [1444, 364, 0.55, -76], [706, 392, 0.55, -4]),
  obj('wasknijper', 'Wasknijper', 802, 808, 0.56, 6, [286, 226, 0.54, -10], [1183, 634, 0.58, 70]),
  obj('envelop', 'Envelop', 956, 970, 0.48, -12, [1466, 884, 0.6, 14], [1299, 838, 0.56, -16]),
  obj('sok', 'Sok', 830, 905, 0.5, -24, [82, 655, 0.529, -70], [772, 895, 0.514, 40]),
  obj('horloge', 'Horloge', 94, 455, 0.44, 0, [408, 710, 0.525, -62], [1202, 450, 0.56, 4]),
  obj('kroon', 'Kroon', 1220, 960, 0.48, 0, [574, 980, 0.498, -10], [1566, 887, 0.474, 16]),
  obj('ganzenveer', 'Ganzenveer', 1066, 674, 0.43, -28, [896, 668, 0.45, -18], [1048, 387, 0.442, -20]),
  obj('ring', 'Ring', 832, 757, 0.6, -12, [818, 529, 0.55, 8], [150, 463, 0.6, -6]),
  obj('muis', 'Muis', 1432, 980, 0.55, 0, [560, 103, 0.551, 0], [704, 943, 0.524, 6]),
  obj('hoefijzer', 'Hoefijzer', 94, 712, 0.54, 0, [1448, 674, 0.6, 24], [456, 864, 0.558, -38]),
  obj('boekrol', 'Boekrol', 1348, 704, 0.45, -8, [852, 368, 0.54, 4], [330, 648, 0.504, 18]),
  obj('blokfluit', 'Blokfluit', 552, 307, 0.504, -6, [1298, 792, 0.5, 20], [306, 849, 0.537, -34]),
  obj('narrenmuts', 'Narrenmuts', 292, 918, 0.413, -12, [1112, 453, 0.435, 6], [62, 398, 0.428, -8]),
  obj('kippenpoot', 'Kippenpoot', 572, 722, 0.529, -14, [506, 862, 0.504, 20], [340, 251, 0.54, 4]),
  obj('kaas', 'Kaas', 1372, 838, 0.6, -4, [1282, 964, 0.64, 0], [560, 909, 0.581, 12]),
];

// ---- things in front of some hiding places (part of the foreground layer) ----
F.push(
  goblet(988, 806, C.gold, 0.9), // bril on the table
  loaf(512, 700, 0.6), // telefoon among the dishes
  grapes(744, 737, '#6a3f7a', 0.8), // scissors
  at(682, 676, path('M-13 -20 H13 L10 4 H-10 Z', C.blue, C.blueD, 2.4) + path('M-12 -12 H12', 'none', C.goldL, 2.4) + path('M13 -16 q12 2 -1 14', 'none', C.blue, 4)), // the mug with the brush
  orange(1122, 757), orange(848, 776, '#c9452f'), goblet(544, 741, C.steel, 0.8), pear(1356, 862), loaf(1170, 782, 0.55), napkin(1316, 855, C.blue, 0.8), goblet(1281, 808, C.gold, 0.7),
  plate(388, 722, 17, C.blue),
  // log, sack and barrel fronts
  path('M1476 908 Q1466 886 1448 896 L1446 912 Z', '#a88a5c', '#6a5030', 2.2),
  sack(1590, 930, 0.5, '#c4a674'), sack(1399, 1006, 0.48),
  circ(1204, 655, 13, C.woodL, C.woodD, 3) + circ(1204, 655, 6, 'none', C.wood, 2),

  // round two: things half in front of the new hiding places
  goblet(1206, 976, C.gold, 0.8), cloth(842, 932, C.blue, C.blueD, 22), cloth(946, 988, C.cream, '#9a8a68', 30), book(486, 994, 30, 9, C.wineD), jug(1046, 724, C.wine, 0.5), at(1352, 718, rect(-18, -5, 36, 10, C.cream, '#9a8a68', 2, 5)),
  goblet(1020, 398, C.gold, 0.6), jug(694, 398, C.wine, 0.4),
  jug(1306, 976, C.blue, 0.45),
  // tassels and cords
  path('M566 400 V420', 'none', C.gold, 3) + circ(566, 420, 4, C.iron),
  path('M862 552 q20 -10 44 2 l-2 10 q-22 -8 -40 0 Z', C.blue, C.blueD, 2),
  jug(1266, 374, C.wine, 0.6),
);
// ivy and a hanging garland in the upper corners
for (let i = 0; i < 46; i++) { const left = i % 2, x = left ? r(0, 36) : r(1566, 1600), y = r(146, 250); F.push(ell(x, y, r(7, 11), r(4, 6), pick([C.green, '#3f6a3c', '#5f8a52']), C.greenD, 1.2)); }

const style = `@media (prefers-reduced-motion: no-preference) {
.${ID}-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: ${ID}-flicker 2.4s ease-in-out infinite; }
.${ID}-d0 { animation-delay: -0.3s; } .${ID}-d1 { animation-delay: -0.9s; } .${ID}-d2 { animation-delay: -1.5s; } .${ID}-d3 { animation-delay: -1.9s; } .${ID}-d4 { animation-delay: -0.6s; }
@keyframes ${ID}-flicker { 0%,100% { transform: scale(1,1); opacity: 1; } 35% { transform: scale(0.88,1.12); opacity: 0.9; } 70% { transform: scale(1.06,0.92); opacity: 0.96; } }
.${ID}-fire { transform-box: fill-box; transform-origin: 50% 100%; animation: ${ID}-blaze 2.2s ease-in-out infinite; }
.${ID}-fire-2 { animation-delay: -0.5s; animation-duration: 2.7s; } .${ID}-fire-3 { animation-delay: -1.2s; } .${ID}-fire-4 { animation-delay: -1.7s; animation-duration: 1.9s; }
@keyframes ${ID}-blaze { 0%,100% { transform: scale(1,1); } 40% { transform: scale(0.94,1.09); } 70% { transform: scale(1.04,0.9); } }
.${ID}-banner { transform-box: fill-box; transform-origin: 50% 0; animation: ${ID}-sway 7s ease-in-out infinite; }
.${ID}-banner-2 { animation-delay: -1.8s; } .${ID}-banner-3 { animation-delay: -3.6s; } .${ID}-banner-4 { animation-delay: -5.1s; }
@keyframes ${ID}-sway { 0%,100% { transform: skewX(-1.6deg); } 50% { transform: skewX(1.6deg); } }
.${ID}-tail { transform-box: fill-box; transform-origin: 0 100%; animation: ${ID}-wag 3.2s ease-in-out infinite; }
.${ID}-tail-2 { animation-delay: -1.4s; animation-duration: 4s; }
@keyframes ${ID}-wag { 0%,60%,100% { transform: rotate(0deg); } 70%,86% { transform: rotate(9deg); } 78% { transform: rotate(-6deg); } }
.${ID}-note { animation: ${ID}-float 5s ease-in-out infinite; opacity: 0; }
.${ID}-note-2 { animation-delay: -1.7s; } .${ID}-note-3 { animation-delay: -3.3s; }
@keyframes ${ID}-float { 0% { transform: translate(0,8px); opacity: 0; } 30%,60% { opacity: 0.8; } 100% { transform: translate(6px,-18px); opacity: 0; } }
.${ID}-dust { animation: ${ID}-drift 8s ease-in-out infinite; }
@keyframes ${ID}-drift { 0%,100% { transform: translate(0,0); opacity: 0.2; } 50% { transform: translate(10px,-14px); opacity: 0.8; } }
}`;

export default {
  id: ID,
  title: 'Het Kasteel',
  subtitle: 'Vanavond is er feest in de grote zaal. Wie liet al die spullen slingeren?',
  thumbColor: '#8c2f3f',
  width: 1600,
  height: 1000,
  since: '2027-01-02',
  defs,
  style,
  background: `<g>${B.join('')}</g>`,
  foreground: `<g>${F.join('')}</g>`,
  objects,
  secret: {
    spots: [
      { x: 1096, y: 92, scale: 0.62, rotate: 0, flip: false },
      { x: 212, y: 266, scale: 0.56, rotate: 0, flip: false },
      { x: 1334, y: 303, scale: 0.6, rotate: 0, flip: true },
    ],
  },
};
