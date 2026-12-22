// Het Museum — a grand old natural-history and curiosities museum.
//
// Generated procedurally like the other scenes: small helpers build SVG strings and a seeded PRNG
// (mulberry32) scatters the clutter, so the markup is identical on every load.
//
// Layout, back to front: the glass roof with a hanging whale skeleton → the upper gallery with heavy
// paintings and busts behind a brass-and-mahogany railing → the lower hall (insect frames and shell
// shelves left, minerals, masks and a painted coffin right, Greek pots in the middle) → a long-necked
// dinosaur skeleton on a plinth → the tiled floor with a school class, a stuffed bear in a straw hat,
// crates of straw, a shell table, a cleaning trolley and a sleeping attendant.
//
// Camouflage is bone, stone, brass and mahogany. Decoys never repeat a hidden kind: no other keys,
// scissors, spectacles, pencils, umbrellas, watches or clocks, rings, coins, apples, gloves, letters,
// magnifiers, butterflies or moths, spiders, mice, feathers, crowns, hourglasses, brushes or snails
// (so: no coiled ammonites) anywhere. The "butterfly" frames hold beetles, dragonflies and crickets.

const ID = 'museum';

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
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const line = (d, stroke, sw, extra = '') => path(d, 'none', stroke, sw, extra);
const shadow = (x, y, rx, ry, o = 0.2) => ell(x, y, rx, ry, '#241612', null, 0, ` opacity="${o}"`);
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}">${inner}</g>`;
const live = (cls, inner) => `<g class="${cls}">${inner}</g>`;

const C = {
  cream: '#eadfc4', creamDark: '#cbb995', stone: '#bcae93', stoneDark: '#857760', bone: '#e6d7b0', boneDark: '#8d7a52', boneShade: '#cbb787',
  green: '#4f7a6a', greenDark: '#2c4d43', greenLight: '#7fa391', wood: '#7a3f2a', woodDark: '#43201a', woodLight: '#a2603a',
  red: '#7d2b2e', redDark: '#4c171c', brass: '#c3a052', brassDark: '#7a5c22', terra: '#b8663c', terraDark: '#6e3520', ink: '#2e2620',
};

const defs = [
  `<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb4cf"/><stop offset="1" stop-color="#dbe8e6"/></linearGradient>`,
  `<linearGradient id="${ID}-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a2227"/><stop offset="1" stop-color="#8a3336"/></linearGradient>`,
  `<linearGradient id="${ID}-hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b894"/><stop offset="0.25" stop-color="#e6d9bb"/><stop offset="1" stop-color="#d6c6a2"/></linearGradient>`,
  `<linearGradient id="${ID}-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a99a80"/><stop offset="1" stop-color="#cdbfa0"/></linearGradient>`,
].join('');

const B = [], F = [];

// ================================================================
// GLASS ROOF
// ================================================================
B.push(rect(0, 0, 1600, 200, `url(#${ID}-sky)`));
for (let i = 0; i < 14; i++) B.push(ell(r(40, 1560), r(20, 130), r(30, 80), r(8, 18), '#f4f6f1', null, 0, ' opacity="0.55"'));
// glazing bars and curved iron ribs
for (let x = 40; x < 1600; x += 80) B.push(line(`M${x} 0 L${n(800 + (x - 800) * 1.12)} 188`, '#7d998c', 3));
[38, 92, 142].forEach((y) => B.push(line(`M0 ${y + 24} Q800 ${y - 42} 1600 ${y + 24}`, '#5d8273', 5)));
for (let x = 0; x <= 1600; x += 320) {
  B.push(line(`M${x} 190 C${x + 10} 90 ${x + 70} 20 ${x + 160} -4 C${x + 250} 20 ${x + 310} 90 ${x + 320} 190`, C.greenDark, 10));
  B.push(line(`M${x} 190 C${x + 10} 90 ${x + 70} 20 ${x + 160} -4 C${x + 250} 20 ${x + 310} 90 ${x + 320} 190`, C.greenLight, 3));
  B.push(circ(x + 160, 8, 13, C.green, C.greenDark, 3) + line(`M${x + 28} 118 q34 -6 30 -34 q-22 -6 -20 12 M${x + 292} 118 q-34 -6 -30 -34 q22 -6 20 12`, C.greenDark, 4));
}

// birds outside, on the other side of the glass
[[60, 60, 1], [96, 44, 0.7], [210, 34, 0.8], [520, 46, 0.9], [548, 62, 0.6], [700, 36, 0.7], [1560, 40, 0.8], [870, 26, 0.6], [1180, 40, 0.7]].forEach(([x, y, k]) => B.push(line(`M${x - 13 * k} ${y - 4 * k} Q${x - 5 * k} ${y - 10 * k} ${x} ${y} Q${x + 5 * k} ${y - 10 * k} ${x + 13 * k} ${y - 4 * k}`, '#4d6470', 2.6 * k + 0.6)));
// tree tops peeping in at the bottom of the roof
for (let i = 0; i < 34; i++) B.push(circ(r(0, 1600), r(176, 190), r(10, 24), pick(['#8aab8e', '#7a9c80', '#9dbb98']), '#6a8a70', 1.2));
// iron tie beam with rivets, from which things hang
B.push(rect(0, 26, 1600, 7, C.greenDark) + line('M0 28 H1600', C.greenLight, 1.4));
for (let x = 20; x < 1600; x += 40) B.push(circ(x, 29.5, 2, C.greenLight));
// vines trailing along the iron
const leafAt = (x, y, a, col, k = 1) => at(x, y, path('M0 0 Q9 -8 17 0 Q9 8 0 0 Z', col, C.greenDark, 1.2), k, a);
function vine(x, y, len, cols = ['#5f8a5a', '#78a066', '#4a7350', '#a89a52']) {
  let g = line(`M${x} ${y} q${n(r(-16, 16))} ${n(len * 0.5)} ${n(r(-8, 8))} ${len}`, '#3f5c3a', 2.2);
  for (let k = 6; k < len; k += 11) g += leafAt(x + r(-5, 5), y + k, (k % 22 < 11 ? 20 : 160) + r(-25, 25), pick(cols), r(0.7, 1.05));
  return g;
}
[[20, 30, 90], [345, 30, 70], [356, 34, 40], [760, 30, 44], [1250, 30, 30], [1585, 30, 120], [610, 30, 56]].forEach(([x, y, l]) => B.push(vine(x, y, l)));
// hanging baskets with plants
function basket(x, y) {
  return line(`M${x} 30 L${x - 18} ${y} M${x} 30 L${x + 18} ${y} M${x} 30 V${y}`, '#4a453c', 1.6) + path(`M${x - 22} ${y} H${x + 22} Q${x + 18} ${y + 24} ${x} ${y + 25} Q${x - 18} ${y + 24} ${x - 22} ${y} Z`, '#a9793f', '#5a3a18', 2) + line(`M${x - 18} ${y + 8} H${x + 18} M${x - 14} ${y + 16} H${x + 14}`, '#6e4a20', 1.4) +
    Array.from({ length: 11 }, (_, i) => leafAt(x - 18 + i * 3.6, y - 1, -170 + i * 16, pick(['#5f8a5a', '#78a066', '#4a7350']), 1.2)).join('') + vine(x - 16, y + 6, 30) + vine(x + 14, y + 8, 40);
}
B.push(basket(116, 74) + basket(548, 92) + basket(1520, 66));
// cloth kites, each tied to the tie beam
function kite(x, y, a, c1, c2, k = 1) {
  return line(`M${x} 30 L${x} ${y - 30 * k}`, '#5a544a', 1.4) + at(x, y, path('M0 -30 L20 -6 L0 34 L-20 -6 Z', c1, C.ink, 1.8) + path('M0 -30 L20 -6 L0 -6 Z M0 -6 L-20 -6 L0 34 Z', c2) + line('M0 -30 V34 M-20 -6 H20', C.ink, 1.2) +
    line('M0 34 q-10 10 0 20 t-2 22', '#5a544a', 1.2) + [44, 56, 68].map((ty, i) => path(`M${i % 2 ? -3 : -5} ${ty} l-7 -4 v8 Z m0 0 l7 -4 v8 Z`, i % 2 ? c2 : c1, C.ink, 0.8)).join(''), k, a);
}
B.push(kite(204, 84, -14, '#c98a44', '#e3c27a', 0.95) + kite(322, 100, 12, '#7fa391', '#e6d7b0', 0.8) + kite(494, 86, -8, '#b86a4a', '#d9a866', 0.7) + kite(596, 76, 16, '#c3a052', '#8d5a3a', 0.62) + kite(1568, 104, -10, '#a8434a', '#e6d7b0', 0.7));
// model gliders of wood and canvas
function glider(x, y, a, k = 1) {
  return line(`M${x - 34 * k} 30 L${x - 30 * k} ${y} M${x + 34 * k} 30 L${x + 30 * k} ${y}`, '#5a544a', 1.3) + at(x, y, path('M-56 -2 Q0 -16 56 -2 L54 6 Q0 -4 -54 6 Z', '#d9c79a', '#6e5630', 2) + line('M-36 -6 V2 M-18 -9 V0 M0 -10 V-2 M18 -9 V0 M36 -6 V2', '#8a7040', 1.1) +
    path('M-7 -8 Q0 -16 7 -8 L4 26 H-4 Z', C.woodLight, C.woodDark, 2) + path('M-18 26 Q0 18 18 26 L16 30 H-16 Z', '#d9c79a', '#6e5630', 1.6) + circ(0, -12, 3.5, C.brass, C.brassDark, 1) + line('M-12 -14 L12 -10', C.woodDark, 2.5), k, a);
}
B.push(glider(150, 140, -6, 0.75) + glider(620, 146, 8, 0.62) + glider(860, 150, -5, 0.55) + glider(1466, 66, 7, 0.55));
// pulleys and ropes: every rope ends in a hook, a coil or a sack
function pulley(x, len, kind) {
  let g = line(`M${x} 30 V44`, '#4a453c', 3) + circ(x, 52, 9, C.stoneDark, '#3a342a', 2.5) + circ(x, 52, 3, C.brass) + line(`M${x - 8} 52 V${len} M${x + 8} 52 V${len - 34}`, '#a8905e', 2.6);
  if (kind === 0) g += line(`M${x - 8} ${len} v8 q0 9 -9 7`, '#4a453c', 4);
  else if (kind === 1) g += path(`M${x - 20} ${len + 22} Q${x - 22} ${len + 2} ${x - 8} ${len} Q${x + 6} ${len + 2} ${x + 4} ${len + 22} Z`, '#b59a6a', '#6e5630', 2);
  else g += [0, 4, 8].map((d) => ell(x - 8, len + 6 + d, 11, 5, 'none', '#a8905e', 2.6)).join('');
  return g + line(`M${x + 8} ${len - 34} q6 5 -1 10`, '#a8905e', 3);
}
B.push(pulley(300, 150, 2) + pulley(712, 118, 0) + pulley(772, 140, 1) + pulley(1310, 160, 2) + pulley(902, 160, 0));
// a plank hung on the right with potted plants
B.push(line('M1380 33 V150 M1500 33 V150', C.greenDark, 3) + rect(1366, 148, 150, 7, C.woodLight, C.woodDark, 1.8));
[1390, 1426, 1462, 1498].forEach((x) => { B.push(path(`M${x - 11} 132 H${x + 11} L${x + 7} 148 H${x - 7} Z`, C.terra, C.terraDark, 1.8) + [-150, -115, -90, -60, -30].map((a) => leafAt(x, 133, a, pick(['#5f8a5a', '#78a066']), 1.1)).join('')); });

// ---- hanging whale skeleton (head to the left) ----
{
  let g = '';
  [[890, 66], [1070, 70], [1230, 84], [1370, 100]].forEach(([x, y]) => { g += line(`M${x} 0 V${y}`, '#4a453c', 2.5) + circ(x, y, 4, '#4a453c'); });
  g += path('M760 122 Q800 72 880 66 Q920 68 930 92 Q890 98 850 108 Q800 124 760 122 Z', C.bone, C.boneDark, 3);
  g += path('M764 130 Q830 150 918 108 Q910 126 880 140 Q820 160 764 130 Z', C.boneShade, C.boneDark, 3);
  g += line('M790 112 Q840 88 912 82', C.boneDark, 2) + circ(884, 84, 6, '#5b4c34');
  for (let i = 0; i < 9; i++) {
    const x = 962 + i * 27, y = 80 + i * 2.6, len = 62 - Math.abs(i - 3) * 7;
    g += line(`M${x} ${y} q-22 ${len * 0.5} -4 ${len}`, C.boneDark, 8) + line(`M${x} ${y} q-22 ${len * 0.5} -4 ${len}`, C.bone, 4.5);
  }
  for (let i = 0; i < 24; i++) {
    const x = 940 + i * 22, y = 78 + i * i * 0.085, s = 11 - i * 0.3;
    g += line(`M${x} ${y} l${n(s * 0.5)} ${n(-s * 1.3)}`, C.boneShade, 4) + rect(x - s * 0.7, y - s * 0.6, s * 1.5, s * 1.2, C.bone, C.boneDark, 2, 4);
  }
  g += path('M1466 126 q36 -6 56 -28 q-6 24 -22 34 q22 8 28 30 q-30 -20 -62 -24 Z', C.bone, C.boneDark, 2.5);
  g += path('M938 108 q-6 34 -40 56 q34 -4 58 -34 Z', C.bone, C.boneDark, 2.5) + line('M936 124 l-24 30 M946 126 l-14 24', C.boneDark, 1.6);
  B.push(g);
}
// two long banners with own designs (a temple front, a sun)
const banner = (x, col, dark, deco, cls) => live(cls, line(`M${x - 34} 24 H${x + 34}`, C.brassDark, 5) +
  path(`M${x - 28} 26 H${x + 28} V166 L${x} 150 L${x - 28} 166 Z`, col, dark, 2.5) + line(`M${x - 20} 30 V150 M${x + 20} 30 V150`, C.brass, 1.6) + deco);
B.push(banner(428, C.red, C.redDark, path('M408 62 L428 46 L448 62 Z M410 122 h36 v8 h-36 Z', C.bone, C.brassDark, 1.6) + line('M415 68 V118 M428 68 V118 M441 68 V118', C.bone, 6), `${ID}-banner`));
B.push(banner(668, C.green, C.greenDark, circ(668, 88, 13, C.brass, C.brassDark, 2) + line('M668 64 v-10 M668 112 v10 M644 88 h-8 M692 88 h8 M651 71 l-7 -7 M685 71 l7 -7 M651 105 l-7 7 M685 105 l7 7', C.brass, 3), `${ID}-banner ${ID}-banner-2`));

// ================================================================
// UPPER GALLERY: wallpaper, paintings, busts
// ================================================================
B.push(rect(0, 186, 1600, 200, `url(#${ID}-wall)`));
for (let x = 14; x < 1600; x += 46) for (let y = 222; y < 370; y += 42) {
  const xx = x + ((y / 42) % 2 < 1 ? 0 : 23);
  B.push(path(`M${xx} ${y - 7} l5 7 -5 7 -5 -7 Z`, '#a04a48', null, 0, ' opacity="0.45"'));
}
B.push(rect(0, 184, 1600, 18, C.cream, C.stoneDark, 2.5) + rect(0, 202, 1600, 8, C.stone, C.stoneDark, 1.5));
for (let x = 8; x < 1600; x += 22) B.push(rect(x, 202, 10, 8, C.creamDark, C.stoneDark, 1.2));

function frame(x, y, w, h, kind, gold = C.brass, goldD = C.brassDark) {
  let g = line(`M${x + w / 2} ${y - 12} L${x + 14} ${y} M${x + w / 2} ${y - 12} L${x + w - 14} ${y}`, '#3a1214', 2);
  g += rect(x + 4, y + 5, w, h, '#2a0d10', null, 0, 4, ' opacity="0.35"');
  g += rect(x, y, w, h, gold, goldD, 3, 4) + rect(x + 6, y + 6, w - 12, h - 12, 'none', '#ecd58e', 2.5, 2) + rect(x + 11, y + 11, w - 22, h - 22, '#aac3c6', goldD, 2.5);
  for (let k = x + 9; k < x + w - 6; k += 11) g += circ(k, y + 3.5, 1.6, '#ecd58e') + circ(k, y + h - 3.5, 1.6, goldD);
  [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([a, b]) => { g += circ(a, b, 5, gold, goldD, 1.8); });
  const ix = x + 12, iy = y + 12, iw = w - 24, ih = h - 24;
  const P = (fx, fy) => `${n(ix + iw * fx)} ${n(iy + ih * fy)}`;
  const sky = (c) => rect(ix, iy, iw, ih, c);
  const ground = (fy, c) => rect(ix, iy + ih * fy, iw, ih * (1 - fy), c);
  const blob = (fx, fy, rr, c) => circ(ix + iw * fx, iy + ih * fy, rr, c);
  const cx = ix + iw / 2, hr = Math.min(iw, ih) * 0.2;
  const face = (fx, fy, k = 1) => circ(ix + iw * fx, iy + ih * fy, hr * k, '#e2b48e') + circ(ix + iw * fx - hr * 0.35 * k, iy + ih * fy, 1.4, '#2a1a12') + circ(ix + iw * fx + hr * 0.35 * k, iy + ih * fy, 1.4, '#2a1a12') + line(`M${n(ix + iw * fx - 3)} ${n(iy + ih * fy + hr * 0.45 * k)} q3 3 6 0`, '#8a3a2a', 1.3);
  const bodyP = (fx, fy, k, c) => path(`M${n(ix + iw * fx - hr * 1.8 * k)} ${n(iy + ih)} Q${n(ix + iw * fx - hr * 1.6 * k)} ${n(iy + ih * fy)} ${n(ix + iw * fx)} ${n(iy + ih * fy)} Q${n(ix + iw * fx + hr * 1.6 * k)} ${n(iy + ih * fy)} ${n(ix + iw * fx + hr * 1.8 * k)} ${n(iy + ih)} Z`, c);
  if (kind === 'lady') {
    g += sky('#4a5a50') + path(`M${P(0, 0)} H${n(ix + iw * 0.3)} Q${P(0.1, 0.4)} ${P(0, 0.7)} Z`, '#7d2b2e') + bodyP(0.55, 0.6, 1, '#5d4a7a') + path(`M${n(ix + iw * 0.55 - hr * 1.3)} ${n(iy + ih * 0.55)} Q${n(ix + iw * 0.55 - hr * 1.7)} ${n(iy + ih * 0.08)} ${P(0.55, 0.1)} Q${n(ix + iw * 0.55 + hr * 1.7)} ${n(iy + ih * 0.08)} ${n(ix + iw * 0.55 + hr * 1.3)} ${n(iy + ih * 0.55)} Z`, '#8a4a22') + face(0.55, 0.38) + [0.42, 0.48, 0.55, 0.62, 0.68].map((f, i) => blob(f, 0.64 + (i === 2 ? 0.05 : i % 4 ? 0.03 : 0), 2.4, '#f4efe0')).join('');
  } else if (kind === 'beard') {
    g += sky('#5a4a34') + bodyP(0.5, 0.6, 1.1, '#2f3f55') + face(0.5, 0.36, 1.05) + path(`M${n(cx - hr)} ${n(iy + ih * 0.4)} Q${n(cx - hr * 0.8)} ${n(iy + ih * 0.78)} ${P(0.5, 0.78)} Q${n(cx + hr * 0.8)} ${n(iy + ih * 0.78)} ${n(cx + hr)} ${n(iy + ih * 0.4)} Q${n(cx)} ${n(iy + ih * 0.6)} ${n(cx - hr)} ${n(iy + ih * 0.4)} Z`, '#d9d2c0', '#8a8070', 1.4) + path(`M${n(cx - hr * 1.3)} ${n(iy + ih * 0.24)} Q${P(0.5, -0.02)} ${n(cx + hr * 1.3)} ${n(iy + ih * 0.24)} Z`, '#31523f', '#1c2e22', 1.5);
  } else if (kind === 'child') {
    g += sky('#8aa0a8') + ground(0.68, '#6f8a55') + bodyP(0.38, 0.55, 0.85, '#a8434a') + face(0.38, 0.38) + path(`M${n(ix + iw * 0.38 - hr * 1.1)} ${n(iy + ih * 0.38)} q0 ${-hr * 2} ${hr * 1.1} ${-hr * 1.7} q${hr * 1.3} 0 ${hr * 1.1} ${hr * 1.7} q${-hr} ${-hr * 1.2} ${-hr * 2.2} 0 Z`, '#d9a441') +
      ell(ix + iw * 0.74, iy + ih * 0.8, iw * 0.14, ih * 0.13, '#b58252', '#5a3a1a', 1.4) + circ(ix + iw * 0.72, iy + ih * 0.62, hr * 0.7, '#b58252', '#5a3a1a', 1.4) + ell(ix + iw * 0.64, iy + ih * 0.62, 4, 9, '#6a4222') + circ(ix + iw * 0.74, iy + ih * 0.6, 1.4, '#1c100a') + circ(ix + iw * 0.79, iy + ih * 0.65, 2, '#1c100a');
  } else if (kind === 'mountain') {
    g += sky('#b9cdd6') + path(`M${P(0, 0.75)} L${P(0.28, 0.14)} L${P(0.5, 0.6)} L${P(0.72, 0.24)} L${P(1, 0.7)} V${n(iy + ih)} H${n(ix)} Z`, '#6d7a8a') + path(`M${P(0.19, 0.34)} L${P(0.28, 0.14)} L${P(0.37, 0.34)} L${P(0.31, 0.29)} L${P(0.27, 0.37)} Z M${P(0.65, 0.39)} L${P(0.72, 0.24)} L${P(0.81, 0.39)} L${P(0.72, 0.35)} Z`, '#f4f6f4') + ground(0.72, '#5f7a4a') +
      [0.1, 0.18, 0.62, 0.84, 0.92].map((f, i) => path(`M${P(f - 0.05, 0.86)} L${P(f, 0.54 + (i % 2) * 0.08)} L${P(f + 0.05, 0.86)} Z`, '#2f4f3a')).join('') + ell(ix + iw * 0.45, iy + ih * 0.86, iw * 0.2, 5, '#8fb4c4');
  } else if (kind === 'mill') {
    g += sky('#c6d8da') + blob(0.16, 0.22, 7, '#f4f4ee') + blob(0.24, 0.2, 9, '#f4f4ee') + blob(0.32, 0.23, 6, '#f4f4ee') + ground(0.66, '#8a9a54') + path(`M${P(0, 0.82)} L${P(1, 0.72)} V${n(iy + ih * 0.82)} L${P(0, 0.94)} Z`, '#6f9ab0') +
      path(`M${P(0.6, 0.72)} L${P(0.64, 0.36)} H${n(ix + iw * 0.76)} L${P(0.8, 0.72)} Z`, '#7a4a30', '#43201a', 1.5) + path(`M${P(0.62, 0.37)} L${P(0.7, 0.24)} L${P(0.78, 0.37)} Z`, '#3a2a22') + line(`M${P(0.54, 0.12)} L${P(0.86, 0.62)} M${P(0.86, 0.12)} L${P(0.54, 0.62)}`, '#43302a', 3) + [0.12, 0.2, 0.34].map((f) => ell(ix + iw * f, iy + ih * 0.73, 7, 4, '#efe9da', '#5a5048', 1) + circ(ix + iw * f + 7, iy + ih * 0.71, 2.6, '#2a241e')).join('');
  } else if (kind === 'desert') {
    g += sky('#e2b680') + blob(0.82, 0.24, 8, '#f6e2a0') + path(`M${P(0.08, 0.7)} L${P(0.34, 0.24)} L${P(0.6, 0.7)} Z`, '#c4944e', '#7a5a28', 1.3) + path(`M${P(0.34, 0.24)} L${P(0.6, 0.7)} L${P(0.42, 0.7)} Z`, '#9a7036') + path(`M${P(0.54, 0.7)} L${P(0.7, 0.42)} L${P(0.88, 0.7)} Z`, '#c4944e', '#7a5a28', 1.3) + ground(0.7, '#d9ac62') +
      line(`M${P(0.86, 0.86)} q-4 ${-ih * 0.24} 2 ${-ih * 0.42}`, '#6e4a22', 3) + [-160, -130, -50, -20].map((a) => at(ix + iw * 0.86 - 1, iy + ih * 0.45, path('M0 0 Q10 -6 20 2 Q9 0 0 0 Z', '#4f6a3a'), 1, a)).join('') + [0.18, 0.3].map((f) => ell(ix + iw * f, iy + ih * 0.82, 7, 4, '#7a4a2a') + line(`M${P(f - 0.03, 0.84)} v7 M${P(f + 0.03, 0.84)} v7 M${P(f + 0.035, 0.81)} l5 -8`, '#7a4a2a', 2)).join('');
  } else if (kind === 'ship') {
    g += sky('#c9c0b0') + ground(0.62, '#40697a') + path(`M${P(0.24, 0.6)} H${n(ix + iw * 0.76)} L${P(0.68, 0.76)} H${n(ix + iw * 0.32)} Z`, '#5a2e1e', '#2a140c', 1.4) + line(`M${P(0.4, 0.6)} V${n(iy + ih * 0.1)} M${P(0.62, 0.6)} V${n(iy + ih * 0.18)}`, '#3a2418', 2) +
      [[0.4, 0.14, 0.13, 0.16], [0.4, 0.34, 0.16, 0.2], [0.62, 0.22, 0.11, 0.14], [0.62, 0.4, 0.14, 0.16]].map(([fx, fy, fw, fh]) => path(`M${P(fx - fw, fy)} Q${P(fx, fy + 0.05)} ${P(fx + fw, fy)} L${P(fx + fw, fy + fh)} Q${P(fx, fy + fh + 0.06)} ${P(fx - fw, fy + fh)} Z`, '#f1e8cf', '#8a7a5a', 1.1)).join('') +
      [0.1, 0.3, 0.52, 0.76].map((f, i) => line(`M${P(f, 0.82 + (i % 2) * 0.08)} q6 -4 12 0 t12 0`, '#cfe0dc', 1.6)).join('');
  } else if (kind === 'light') {
    g += sky('#33456a') + [[0.1, 0.14], [0.28, 0.3], [0.5, 0.12], [0.9, 0.2], [0.62, 0.34]].map(([a, b]) => blob(a, b, 1.6, '#f4ecc0')).join('') + path(`M${P(0.72, 0.22)} L${P(0.1, 0.1)} L${P(0.1, 0.42)} Z`, '#f6e8a0', null, 0, ' opacity="0.35"') + ground(0.7, '#24475a') + path(`M${P(0.56, 0.8)} Q${P(0.72, 0.56)} ${P(0.98, 0.8)} Z`, '#5a5048') +
      path(`M${P(0.69, 0.66)} L${P(0.71, 0.24)} H${n(ix + iw * 0.79)} L${P(0.81, 0.66)} Z`, '#efe6d2', '#7a6a50', 1.3) + rect(ix + iw * 0.705, iy + ih * 0.4, iw * 0.09, ih * 0.09, '#a8343a') + rect(ix + iw * 0.71, iy + ih * 0.15, iw * 0.08, ih * 0.09, '#f6e08a', '#4a3a20', 1.2) + path(`M${P(0.69, 0.15)} L${P(0.75, 0.05)} L${P(0.81, 0.15)} Z`, '#a8343a');
  } else if (kind === 'snow') {
    g += sky('#8a9ab4') + ground(0.66, '#e8eef2') + [[0.2, '#a8503a'], [0.44, '#c6963f'], [0.72, '#5f7a6a']].map(([f, c]) => rect(ix + iw * f - 10, iy + ih * 0.48, 20, ih * 0.24, c, '#3a2a22', 1.2) + path(`M${n(ix + iw * f - 13)} ${n(iy + ih * 0.5)} L${P(f, 0.26)} L${n(ix + iw * f + 13)} ${n(iy + ih * 0.5)} Z`, '#f4f6f8', '#6a7080', 1.2) + rect(ix + iw * f - 3, iy + ih * 0.57, 6, 6, '#f6e08a')).join('') +
      [0.06, 0.9].map((f) => path(`M${P(f - 0.06, 0.82)} L${P(f, 0.34)} L${P(f + 0.06, 0.82)} Z`, '#3f5f52')).join('') + Array.from({ length: 16 }, () => blob(r(0.03, 0.97), r(0.04, 0.6), 1.4, '#ffffff')).join('');
  } else if (kind === 'forest') {
    g += sky('#b9b47a') + ground(0.74, '#6a5a30') + [0.08, 0.24, 0.42, 0.66, 0.84, 0.95].map((f, i) => rect(ix + iw * f - 3, iy + ih * 0.3, 6, ih * 0.55, '#5a3a22') + blob(f, 0.24 + (i % 2) * 0.1, ih * 0.2, pick(['#4f6a3a', '#7a8a3a', '#3f5a3a', '#a8862e']))).join('') +
      path(`M${P(0.48, 1)} Q${P(0.56, 0.84)} ${P(0.52, 0.74)} Q${P(0.6, 0.84)} ${P(0.66, 1)} Z`, '#cbb987') + ell(ix + iw * 0.57, iy + ih * 0.78, 7, 5, '#8a5a34') + circ(ix + iw * 0.57 + 7, iy + ih * 0.73, 3.4, '#8a5a34') + line(`M${n(ix + iw * 0.57 + 7)} ${n(iy + ih * 0.7)} l-4 -7 M${n(ix + iw * 0.57 + 8)} ${n(iy + ih * 0.7)} l4 -7`, '#4a2e18', 1.4);
  } else {
    g += sky('#3d3328') + ground(0.78, '#6e4a2a') + path(`M${P(0.3, 0.84)} q-8 ${-ih * 0.22} 4 ${-ih * 0.3} v-6 h18 v6 q12 6 4 ${ih * 0.3} Z`, '#5f8890', '#27444c', 1.6) + path(`M${P(0.56, 0.72)} Q${P(0.74, 0.96)} ${P(0.92, 0.72)} Z`, '#c8a271', '#6e4a28', 1.4) + blob(0.66, 0.7, 6, '#7a4a7a') + blob(0.74, 0.68, 7, '#d9a441') + blob(0.82, 0.7, 6, '#8a9a44');
    for (let i = 0; i < 11; i++) { const fx = ix + iw * 0.36 + r(-iw * 0.28, iw * 0.3), fy = iy + r(8, ih * 0.46); g += line(`M${n(ix + iw * 0.38)} ${n(iy + ih * 0.54)} Q${n(ix + iw * 0.38)} ${n(fy + 8)} ${n(fx)} ${n(fy)}`, '#5f7a44', 1.6) + circ(fx, fy, r(4, 7), pick(['#d9a441', '#c4524a', '#efe2c4', '#d98a6a'])) + circ(fx, fy, 2, '#6e4a20'); }
  }
  return g;
}
B.push(frame(12, 232, 90, 98, 'beard'));
B.push(frame(196, 224, 130, 96, 'mountain', '#a8793c', '#5e3d18'));
B.push(frame(366, 236, 82, 96, 'child'));
B.push(frame(486, 226, 104, 108, 'lady', '#6e4426', '#341c10'));
B.push(frame(608, 222, 74, 82, 'snow'));
B.push(frame(726, 228, 154, 98, 'ship'));
B.push(frame(1000, 222, 104, 112, 'flower', '#a8793c', '#5e3d18'));
B.push(frame(1134, 232, 136, 96, 'mill'));
B.push(frame(1322, 224, 90, 110, 'light', '#6e4426', '#341c10'));
B.push(frame(1440, 232, 132, 94, 'desert', '#a8793c', '#5e3d18'));
B.push(frame(896, 232, 82, 62, 'forest', '#6e4426', '#341c10'));
// small things between the paintings: cameo silhouettes, plates, candle sconces
const cameo = (x, y, f) => ell(x, y, 15, 19, C.brass, C.brassDark, 2.5) + ell(x, y, 10, 14, '#e6d7b0') + path(`M${x - 6 * f} ${y + 12} q0 -8 ${5 * f} -8 q${-6 * f} -4 ${-2 * f} -12 q${7 * f} -6 ${10 * f} 2 l${3 * f} 4 l${-3 * f} 1 q0 6 ${-5 * f} 5 q${5 * f} 2 ${5 * f} 8 Z`, '#3a2a22');
const dish = (x, y, c) => circ(x, y, 17, '#efe6d2', '#7d6e50', 2) + circ(x, y, 12, 'none', c, 2.5) + [0, 60, 120, 180, 240, 300].map((a) => at(x, y, ell(0, -5.5, 2.6, 4.5, c), 1, a)).join('') + circ(x, y, 2.5, C.brass);
const sconce = (x, y) => path(`M${x - 10} ${y + 22} q10 14 20 0 l-4 -3 h-12 Z`, C.brass, C.brassDark, 1.6) + line(`M${x} ${y + 30} v8 q0 6 8 4`, C.brassDark, 3) + rect(x - 4, y + 2, 8, 18, '#efe6d2', '#8a7a5a', 1.4) + path(`M${x} ${y - 10} q7 8 0 12 q-7 -4 0 -12 Z`, '#f6c85a', '#b8762a', 1.2);
B.push(sconce(117, 238) + dish(178, 240, '#3f6a8a') + dish(347, 250, '#3f6a8a') + dish(347, 296, '#4f7a6a') + sconce(467, 250) + cameo(470, 232, 1));
B.push(dish(702, 248, '#8a3a3c') + cameo(704, 290, -1) + dish(918, 312, '#3f6a8a') + dish(968, 312, '#8a6a2a') + sconce(1120, 244) + cameo(1294, 244, 1) + dish(1294, 284, '#4f7a6a') + sconce(1426, 250) + cameo(1588, 260, -1) + dish(1590, 304, '#8a3a3c'));
// marble busts on columns (own faces, no hats, no spectacles)
function pedestal(x, top, w = 40, base = 386) {
  return rect(x - w / 2, top, w, 10, C.cream, C.stoneDark, 2) + rect(x - w / 2 + 6, top + 10, w - 12, base - top - 16, C.stone, C.stoneDark, 2) +
    line(`M${x - 6} ${top + 14} V${base - 10} M${x + 6} ${top + 14} V${base - 10}`, C.stoneDark, 1.2) + rect(x - w / 2, base - 8, w, 8, C.cream, C.stoneDark, 2);
}
function bust(x, y, s = 1, flip = 1) {
  return at(x, y, `<g transform="scale(${flip} 1)">${path('M-22 0 Q-24 -20 -8 -22 L-7 -30 H7 L8 -22 Q24 -20 22 0 Z', '#ded3bb', C.stoneDark, 2)}` +
    ell(0, -42, 13, 16, '#e7ddc6', C.stoneDark, 2) + path('M-13 -44 q-4 -18 13 -18 q18 0 13 20 q-4 -12 -10 -12 q-10 6 -16 10 Z', '#cfc2a4', C.stoneDark, 1.6) +
    line('M-7 -43 h4 M4 -43 h4 M1 -41 l2 7 h-3 M-4 -30 q4 2 8 0 M-12 -12 q12 8 24 0', C.stoneDark, 1.4) + '</g>', s);
}
B.push(pedestal(150, 336) + bust(150, 336, 0.95));
B.push(pedestal(700, 342) );
B.push(pedestal(950, 340));
B.push(pedestal(1490, 348) + bust(1490, 348, 0.9, -1));
B.push(pedestal(1290, 340) + path('M1274 340 q-10 -20 6 -30 v-8 h20 v8 q16 10 6 30 Z', C.green, C.greenDark, 2.5) + line('M1272 322 h38', C.greenLight, 2));

// ---- gallery floor slab ----
B.push(rect(0, 384, 1600, 16, C.stone, C.stoneDark, 2.5) + rect(0, 400, 1600, 12, C.cream, C.stoneDark, 2));

// ================================================================
// LOWER HALL
// ================================================================
B.push(rect(0, 412, 1600, 358, `url(#${ID}-hall)`));
for (let y = 446; y < 760; y += 36) {
  B.push(line(`M0 ${y} H1600`, '#c3b08a', 1.6));
  for (let x = ((y / 36) % 2 < 1 ? 20 : 68); x < 1600; x += 96) B.push(line(`M${x} ${y} v36`, '#c3b08a', 1.6));
}
B.push(rect(0, 412, 1600, 14, '#000', null, 0, 0, ' opacity="0.14"'));
// three arches behind the skeleton with tall green-glazed windows
[[470, 190], [800, 230], [1130, 190]].forEach(([x, w]) => {
  const l = x - w / 2, top = 436;
  B.push(path(`M${l - 14} 744 V${top + w * 0.42} Q${l - 14} ${top - 14} ${x} ${top - 14} Q${l + w + 14} ${top - 14} ${l + w + 14} ${top + w * 0.42} V744 Z`, C.stone, C.stoneDark, 3));
  B.push(path(`M${l} 744 V${top + w * 0.42} Q${l} ${top} ${x} ${top} Q${l + w} ${top} ${l + w} ${top + w * 0.42} V744 Z`, '#5b7f74', C.greenDark, 3));
  // the museum garden outside
  B.push(path(`M${l + 2} 744 V${top + w * 0.44} Q${l + 2} ${top + 2} ${x} ${top + 2} Q${l + w - 2} ${top + 2} ${l + w - 2} ${top + w * 0.44} V744 Z`, '#b9d2d4'));
  B.push(ell(x - w * 0.22, top + 46, 26, 9, '#eef2ea') + ell(x + w * 0.2, top + 70, 30, 10, '#eef2ea'));
  for (let i = 0; i < 9; i++) B.push(circ(l + 24 + i * (w - 48) / 8, 596 + r(-12, 8), r(17, 25), pick(['#7f9f72', '#6f9068', '#92ad7c'])));
  B.push(rect(l + 2, 604, w - 4, 140, '#8fac6e') + path(`M${x - 12} 604 L${x + 12} 604 L${x + 46} 744 L${x - 46} 744 Z`, '#d9c9a0'));
  for (const tx of [l + 36, l + w - 36]) {
    B.push(rect(tx - 5, 570, 10, 62, '#7a5236', '#4a2e1a', 1.5));
    [[-14, 566, 22], [14, 562, 21], [0, 542, 25], [-8, 556, 20]].forEach(([dx, ty, rr]) => B.push(circ(tx + dx, ty, rr, '#5f8a5a', '#3f6444', 1.6)));
    for (let i = 0; i < 9; i++) B.push(circ(tx + r(-24, 24), r(530, 578), r(3, 5), '#7fa86a'));
  }
  for (let hx = l + 16; hx < l + w - 10; hx += 26) if (Math.abs(hx - x) > 36) B.push(circ(hx, 662, 16, '#4f7a50', '#3a5c3c', 1.5) + circ(hx - 5, 657, 2.4, pick(['#d9786a', '#e8c254', '#efe6d2'])) + circ(hx + 6, 664, 2.4, pick(['#d9786a', '#e8c254', '#efe6d2'])));
  for (let i = 0; i < 14; i++) B.push(line(`M${n(l + r(12, w - 14))} ${n(r(688, 736))} l3 -9 3 9`, '#5f8a4a', 1.8));
  const person = (px, py, c, hair, k = 1) => at(px, py, line('M-5 0 V-18 M5 0 V-18', '#3f4a5a', 5) + path('M-11 -16 Q-10 -42 0 -43 Q10 -42 11 -16 Z', c, '#3a2a22', 1.3) + circ(0, -51, 8.5, '#e2b08a') + path('M-9 -52 q0 -12 9 -11 q10 0 9 11 q-9 -8 -18 0 Z', hair), k);
  if (x < 600) B.push(person(x - 36, 640, '#a8434a', '#3a2412') + person(x - 16, 642, '#c6963f', '#8a4a22', 0.7) + circ(x - 4, 588, 9, '#c4524a', '#7a2a2a', 1.3) + line(`M${x - 4} 597 q-6 10 -9 24`, '#5a544a', 1));
  else if (x < 1000) {
    B.push(ell(x, 650, 46, 11, C.stone, C.stoneDark, 2) + rect(x - 6, 610, 12, 38, C.stone, C.stoneDark, 2) + ell(x, 610, 22, 6, C.stone, C.stoneDark, 2) + line(`M${x} 606 q-12 -26 -26 8 M${x} 606 q12 -26 26 8 M${x} 606 v-22`, '#e8f2f4', 2.5));
    B.push(person(x - 80, 650, '#4a6a86', '#d9d2c0') + person(x + 82, 646, '#7d5a8a', '#2a1a10') + ell(x + 58, 646, 11, 7, '#8a6a4a') + circ(x + 48, 639, 5.5, '#8a6a4a') + line(`M${x + 52} 650 v7 M${x + 64} 650 v7 M${x + 68} 643 l7 -7`, '#6a4a2a', 2.6));
  } else B.push(person(x + 30, 652, '#5f7a4a', '#5a3a20') + path(`M${x - 40} 634 H${x - 2} L${x - 10} 652 H${x - 34} Z`, '#a8503a', '#5a2a1a', 1.5) + circ(x - 20, 656, 7, '#3a342a') + line(`M${x - 4} 638 L${x + 22} 626`, C.woodDark, 3) + circ(x - 28, 630, 8, '#a8862e') + circ(x - 14, 629, 9, '#8a9a44'));
  for (let gx = l + 24; gx < l + w - 8; gx += 30) B.push(line(`M${gx} ${top + 26} V744`, '#5b7f74', 3));
  for (let gy = top + 60; gy < 730; gy += 44) B.push(line(`M${l + 3} ${gy} H${l + w - 3}`, '#5b7f74', 3));
});
// lamps on the pillars
function lamp(x, y, cls) {
  return line(`M${x} ${y - 30} V${y - 12}`, C.brassDark, 4) + live(cls, circ(x, y, 34, '#ffe7a0', null, 0, ' opacity="0.28"')) +
    path(`M${x - 15} ${y - 4} q0 -14 15 -14 q15 0 15 14 Z`, C.brass, C.brassDark, 2) + ell(x, y + 2, 10, 9, '#ffefc0', C.brassDark, 2);
}
[[352, 470, `${ID}-glow`], [1248, 470, `${ID}-glow ${ID}-glow-2`]].forEach(([x, y, c]) => B.push(lamp(x, y, c)));

// ---- LEFT: insect frames + shell shelves ----
function insect(x, y, kind, col, s = 1) {
  let g = '';
  if (kind === 0) g += ell(0, 3, 6, 9, col, C.ink, 1.3) + circ(0, -8, 4, col, C.ink, 1.3) + line('M0 -4 V11 M-5 -1 l-7 -4 M5 -1 l7 -4 M-6 4 h-8 M6 4 h8 M-5 9 l-6 6 M5 9 l6 6 M-2 -11 l-4 -5 M2 -11 l4 -5', C.ink, 1.2);
  else if (kind === 1) g += ell(-9, -4, 10, 3.2, '#cfe0d8', col, 1.2) + ell(9, -4, 10, 3.2, '#cfe0d8', col, 1.2) + ell(-8, 3, 9, 2.8, '#cfe0d8', col, 1.2) + ell(8, 3, 9, 2.8, '#cfe0d8', col, 1.2) + line('M0 -9 V15', col, 3.4) + circ(0, -10, 3.4, col);
  else g += ell(0, 0, 4, 12, col, C.ink, 1.2) + line('M-3 -6 l-7 -3 -2 7 M3 -6 l7 -3 2 7 M-3 3 l-9 2 -2 10 M3 3 l9 2 2 10 M-1 -12 l-5 -5 M1 -12 l5 -5', C.ink, 1.2);
  return at(x, y, g, s);
}
function insectFrame(x, y, w, h) {
  let g = rect(x + 3, y + 4, w, h, '#241612', null, 0, 3, ' opacity="0.25"') + rect(x, y, w, h, C.wood, C.woodDark, 2.5, 3) + rect(x + 7, y + 7, w - 14, h - 14, '#f0e8d2', C.woodDark, 1.6);
  const cols = Math.round((w - 14) / 30), rows = Math.round((h - 14) / 36);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = x + 7 + (i + 0.5) * (w - 14) / cols, cy = y + 7 + (j + 0.42) * (h - 14) / rows;
    g += insect(cx, cy, (i + j * 2 + ri(0, 1)) % 3, pick(['#3f6a54', '#2f4a66', '#6e4a22', '#8a6a2a', '#3a2a22', '#6a7a3a']), 0.85) + rect(cx - 7, cy + 17, 14, 4, C.creamDark);
  }
  return g;
}
B.push(insectFrame(12, 432, 92, 92) + insectFrame(178, 430, 104, 122) + insectFrame(290, 438, 44, 82) + insectFrame(16, 538, 74, 86));
function shell(x, y, kind, s = 1) {
  const col = pick(['#e9d3b4', '#d9a98a', '#f0e6d0', '#c9b08a', '#b98a72']), d = '#7d5c42';
  let g;
  if (kind === 0) g = path('M-16 0 Q-22 -22 0 -24 Q22 -22 16 0 L5 0 L0 4 L-5 0 Z', col, d, 1.8) + line('M0 0 L-12 -18 M0 0 L-4 -23 M0 0 L5 -23 M0 0 L13 -18', d, 1.1);
  else if (kind === 1) g = path('M-18 0 Q-14 -10 2 -16 Q12 -20 20 -28 Q18 -12 14 -6 Q8 2 -18 0 Z', col, d, 1.8) + line('M-8 -1 q2 -7 6 -11 M2 0 q3 -10 9 -16 M11 -4 q2 -8 6 -12', d, 1.1);
  else g = ell(0, -9, 17, 10, col, d, 1.8) + line('M-13 -8 q13 7 26 0 M-9 -7 v4 M-3 -5 v4 M3 -5 v4 M9 -7 v4', d, 1.1);
  return at(x, y, g, s);
}
const shelf = (x, y, w) => rect(x, y, w, 10, C.woodLight, C.woodDark, 2, 2) + path(`M${x + 8} ${y + 10} v14 l14 -14 Z M${x + w - 8} ${y + 10} v14 l-14 -14 Z`, C.wood, C.woodDark, 1.5);
function coral(x, y, col, dark, s = 1) {
  return at(x, y, line('M0 0 V-16 M0 -10 q-12 -4 -13 -20 M-7 -18 q-9 0 -13 -8 M0 -16 q10 -4 12 -20 M7 -23 q9 -2 12 -10 M0 -16 q-2 -14 1 -22', dark, 6) + line('M0 0 V-16 M0 -10 q-12 -4 -13 -20 M-7 -18 q-9 0 -13 -8 M0 -16 q10 -4 12 -20 M7 -23 q9 -2 12 -10 M0 -16 q-2 -14 1 -22', col, 3) + rect(-9, -3, 18, 6, C.stone, C.stoneDark, 1.5, 2), s);
}
B.push(rect(166, 562, 176, 184, C.woodDark, '#2a120c', 3, 4) + rect(174, 570, 160, 168, '#5d766b', null, 0, 2));
B.push(shell(192, 626, 0) + coral(236, 626, '#d98a6a', '#8a4a34') + shell(276, 626, 1) + shell(312, 626, 2, 0.9) + shelf(172, 626, 164));
B.push(shell(192, 682, 2) + shell(228, 682, 0, 0.8) + shell(262, 682, 1, 0.85) + coral(302, 682, '#efe6d2', '#a2917a', 0.9) + shelf(172, 682, 164));
B.push(shell(194, 732, 1, 0.8) + shell(236, 732, 0, 0.9) + shell(272, 732, 2) + shell(314, 732, 0, 0.8) + shelf(172, 732, 164));
B.push(line('M176 576 L212 614 M176 596 L196 618', '#fff', 3, ' opacity="0.25"'));

// ---- RIGHT: mineral cabinet, masks, painted coffin ----
function crystal(x, y, col, dark, s = 1) {
  let g = ell(0, -3, 20, 6, C.stoneDark, '#544a3a', 1.5);
  [[-10, 18, -22], [1, 30, 3], [11, 20, 24]].forEach(([dx, h, a]) => { g += at(dx, -4, path(`M-6 0 V${-h * 0.75} L0 ${-h} L6 ${-h * 0.75} V0 Z`, col, dark, 1.5) + line(`M0 ${-h} V0`, '#fff', 1.2, ' opacity="0.45"'), 1, a); });
  return at(x, y, g, s);
}
function rock(x, y, col, dark, s = 1) {
  return at(x, y, path('M-19 0 L-22 -10 L-12 -21 L4 -25 L17 -17 L21 -5 L14 0 Z', col, dark, 2) + line('M-12 -21 L-6 -9 L17 -17 M-6 -9 L-10 0', dark, 1.2) + circ(3, -14, 2.4, '#f3ead2') + circ(-13, -9, 1.8, '#f3ead2') + circ(10, -7, 1.6, C.brass), s);
}
const gems = [['#b59ad0', '#5d4480'], ['#8fc0ac', '#376555'], ['#e2b96a', '#8a6420'], ['#d98a86', '#8a3a3c'], ['#cfe0e6', '#65808c']];
B.push(rect(1268, 442, 178, 304, C.wood, C.woodDark, 3, 4) + rect(1278, 450, 158, 288, '#35554b', C.woodDark, 2) + rect(1262, 430, 190, 16, C.woodLight, C.woodDark, 2.5, 3));
const item = (x, y) => { const k = ri(0, 1), g = pick(gems); return k ? crystal(x, y, g[0], g[1], r(0.75, 0.95)) : rock(x, y, pick([C.stone, '#8d8578', '#a98a6a', '#6f7a78', '#c8b89a']), '#4f4636', r(0.75, 0.95)); };
[[510, [1306, 1346, 1396]], [592, [1302, 1346, 1420]], [666, [1300, 1400, 1432]], [736, [1304, 1350, 1394]]].forEach(([y, xs]) => {
  xs.forEach((x) => B.push(item(x - 4, y))); B.push(shelf(1278, y, 158) + rect(1292, y + 2, 24, 6, C.cream) + rect(1372, y + 2, 24, 6, C.cream));
});
B.push(line('M1284 458 L1326 502 M1284 480 L1304 500', '#fff', 3, ' opacity="0.22"'));
function mask(x, y, s, col, dark, deco, kind) {
  let g = kind === 0
    ? path('M-22 -32 Q0 -44 22 -32 Q26 8 0 36 Q-26 8 -22 -32 Z', col, dark, 2.5) + line('M-14 -12 q7 -7 13 0 M2 -12 q7 -7 13 0 M0 -10 V8 M-9 18 q9 7 18 0', dark, 3) + line('M-18 -26 q18 -8 36 0', deco, 4) + line('M-15 4 l7 3 M-13 11 l6 3 M15 4 l-7 3 M13 11 l-6 3', deco, 2.4)
    : kind === 1
      ? ell(0, 0, 27, 29, col, dark, 2.5) + circ(-10, -6, 7, C.cream, dark, 2) + circ(10, -6, 7, C.cream, dark, 2) + circ(-10, -5, 3, dark) + circ(10, -5, 3, dark) + path('M-13 12 Q0 26 13 12 Z', deco, dark, 2) + line('M-20 -20 l6 5 M0 -28 v8 M20 -20 l-6 5', deco, 3.5)
      : path('M-18 -30 H18 L22 -4 L10 34 H-10 L-22 -4 Z', col, dark, 2.5) + rect(-14, -12, 10, 5, dark) + rect(4, -12, 10, 5, dark) + path('M-3 -6 L-5 12 H5 L3 -6 Z', deco, dark, 1.5) + rect(-7, 18, 14, 5, dark) + line('M-16 -23 H16 M-18 -18 H18', deco, 2.4);
  return at(x, y, g, s);
}
B.push(rect(1454, 436, 140, 172, C.redDark, '#2a0d10', 3, 4) + rect(1460, 442, 128, 160, C.red));
B.push(mask(1491, 480, 0.86, C.terra, C.terraDark, C.cream, 0) + mask(1558, 478, 0.82, C.green, C.greenDark, C.brass, 1) + mask(1490, 558, 0.78, C.brass, C.brassDark, C.redDark, 1) + mask(1556, 558, 0.9, C.woodLight, C.woodDark, C.cream, 2));
// painted coffin (own design) standing in the corner
B.push(shadow(1550, 760, 40, 8) + path('M1550 618 Q1586 622 1584 660 L1574 756 H1526 L1516 660 Q1514 622 1550 618 Z', C.brass, C.brassDark, 3) +
  ell(1550, 652, 17, 21, '#d8a878', C.brassDark, 2) + path('M1528 650 Q1528 622 1550 622 Q1572 622 1572 650 L1578 682 L1566 682 L1567 650 Q1550 632 1533 650 L1534 682 L1522 682 Z', C.green, C.greenDark, 2) +
  line('M1539 649 h8 M1554 649 h8 M1545 665 q5 3 10 0', '#4a2e18', 2.4) + [690, 708, 726, 744].map((y, i) => line(`M${1521 + i} ${y} h${58 - i * 2}`, i % 2 ? C.red : C.green, 7)).join('') + line('M1550 688 V754', C.brassDark, 2));

// ---- Greek pots, small statues on plinths along the back ----
function amphora(x, y, s, col = C.terra, dark = C.terraDark) {
  return at(x, y, line('M-11 -62 Q-30 -60 -22 -38 M11 -62 Q30 -60 22 -38', dark, 6) + line('M-11 -62 Q-30 -60 -22 -38 M11 -62 Q30 -60 22 -38', col, 2.5) +
    path('M-9 -70 H9 L8 -58 Q26 -46 23 -28 Q20 -10 8 -5 L12 0 H-12 L-8 -5 Q-20 -10 -23 -28 Q-26 -46 -8 -58 Z', col, dark, 2.5) + rect(-13, -74, 26, 6, col, dark, 2, 2) +
    rect(-21, -36, 42, 13, '#3a2820') + line('M-18 -30 l5 -4 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 l5 -4', col, 1.6) + line('M-14 -48 Q0 -44 14 -48', '#3a2820', 2), s);
}
const plinth = (x, top, w) => rect(x - w / 2 - 5, top, w + 10, 9, C.cream, C.stoneDark, 2) + rect(x - w / 2, top + 9, w, 744 - top - 9, C.stone, C.stoneDark, 2) + rect(x - w / 2 + 6, top + 18, w - 12, Math.max(4, 744 - top - 28), 'none', C.stoneDark, 1.4);
B.push(plinth(390, 668, 46) + amphora(390, 668, 0.95));
B.push(plinth(1200, 646, 50) + amphora(1200, 646, 1.05, '#c8a271', '#6e4a28'));
B.push(plinth(1130, 684, 40) + path('M1116 684 q-4 -26 8 -32 l-4 -16 l10 8 h4 l10 -8 l-3 16 q12 8 7 32 Z', '#4a5a56', '#22302e', 2) + circ(1127, 650, 2, C.brass) + circ(1137, 650, 2, C.brass) + line('M1120 668 q10 6 24 0', C.brass, 2.5));
B.push(plinth(560, 690, 40) + rect(550, 640, 20, 50, C.stone, C.stoneDark, 2) + path('M550 640 L560 622 L570 640 Z', C.brass, C.brassDark, 2) + line('M555 648 h10 M560 654 v8 M555 670 h10 M556 678 l8 -6', C.stoneDark, 2));
B.push(amphora(1246, 744, 0.7, '#8fa595', C.greenDark) + amphora(352, 744, 0.62, '#c8a271', '#6e4a28'));

// ================================================================
// FLOOR
// ================================================================
B.push(rect(0, 744, 1600, 256, `url(#${ID}-floor)`));
B.push(rect(0, 744, 1600, 6, '#7d6e56'));
{
  const rows = [750, 772, 800, 834, 876, 928, 1000];
  for (let j = 0; j < rows.length - 1; j++) {
    const y0 = rows[j], y1 = rows[j + 1], f = (y) => 0.55 + (y - 750) / 340;
    for (let i = -14; i < 14; i++) if ((i + j) & 1) B.push(path(`M${n(800 + i * 108 * f(y0))} ${y0} H${n(800 + (i + 1) * 108 * f(y0))} L${n(800 + (i + 1) * 108 * f(y1))} ${y1} H${n(800 + i * 108 * f(y1))} Z`, '#8f7f66', null, 0, ' opacity="0.42"'));
  }
}
for (let i = 0; i < 130; i++) B.push(ell(r(0, 1600), r(756, 996), r(1.5, 4), r(1, 2), pick(['#7d6e56', '#e6dcc4', '#9a8a6c']), null, 0, ' opacity="0.6"'));

// ================================================================
// DINOSAUR on its plinth
// ================================================================
const bone = (d, w) => line(d, C.boneDark, w + 5) + line(d, C.bone, w);
const vert = (x, y, s, a) => at(x, y, path('M-4 -8 L1 -23 L7 -7 Z', C.boneShade, C.boneDark, 2) + path('M-3 8 L2 19 L5 7 Z', C.boneShade, C.boneDark, 1.6) + rect(-10, -10, 20, 20, C.bone, C.boneDark, 2.5, 7) + circ(0, 0, 3, C.boneShade), s, a);
function along(p0, p1, p2, p3, count, s0, s1) {
  let g = '';
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1), u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
    const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
    g += vert(x, y, s0 + (s1 - s0) * t, Math.atan2(dy, dx) * 180 / Math.PI);
  }
  return g;
}
B.push(shadow(785, 750, 440, 12, 0.25));
// far legs
B.push(line('M706 560 L732 648 L722 738', C.boneDark, 21) + line('M706 560 L732 648 L722 738', '#c2ae80', 15));
B.push(line('M950 550 L926 650 L948 738', C.boneDark, 23) + line('M950 550 L926 650 L948 738', '#c2ae80', 17));
// neck + skull
const neck = along([660, 505], [560, 470], [560, 300], [468, 296], 17, 1.25, 0.75);
const skull = path('M482 282 Q470 258 440 262 Q412 266 372 290 Q362 298 372 304 L420 306 Q446 318 470 312 Q488 306 482 282 Z', C.bone, C.boneDark, 3) +
  ell(453, 281, 11, 10, '#6a5638', C.boneDark, 2) + ell(392, 291, 6, 4, '#6a5638') + path('M374 304 L418 307 Q444 322 468 314 Q452 330 424 322 Q392 316 374 304 Z', C.boneShade, C.boneDark, 2.5) +
  line('M380 305 l3 6 3 -6 4 6 3 -6 4 6 3 -5 4 6 3 -5', C.boneDark, 1.6) + line('M470 270 q8 12 4 26', C.boneDark, 1.6);
B.push(neck, skull);
// ribs
for (let i = 0; i < 9; i++) {
  const x = 684 + i * 26, y = 500 - Math.sin((i / 8) * Math.PI) * 22, len = 150 - Math.abs(i - 3.5) * 16;
  B.push(bone(`M${x} ${n(y + 8)} q-30 ${n(len * 0.45)} -8 ${n(len)}`, 8));
}
B.push(along([660, 505], [740, 455], [850, 462], [930, 505], 15, 1.3, 1.3));
// tail
B.push(along([948, 512], [1060, 560], [1060, 710], [1180, 718], 17, 1.15, 0.55));
B.push(along([1192, 718], [1220, 720], [1244, 712], [1258, 694], 6, 0.5, 0.3));
// shoulder, hip and near legs
B.push(path('M662 500 Q694 486 706 512 Q704 552 682 586 Q668 580 672 548 Q656 524 662 500 Z', C.bone, C.boneDark, 3));
B.push(path('M886 502 Q924 470 962 498 Q970 530 944 548 L932 578 Q918 570 918 548 Q886 540 886 502 Z', C.bone, C.boneDark, 3) + circ(928, 520, 12, '#8a7650', C.boneDark, 2));
B.push(bone('M680 574 L662 656', 17) + bone('M662 666 L672 728', 12) + circ(663, 660, 14, C.bone, C.boneDark, 2.5));
B.push(bone('M924 556 L894 650', 20) + bone('M894 660 L908 728', 14) + circ(894, 655, 16, C.bone, C.boneDark, 2.5));
const foot = (x) => path(`M${x - 24} 744 Q${x - 26} 724 ${x} 722 Q${x + 26} 724 ${x + 24} 744 Z`, C.bone, C.boneDark, 2.5) + line(`M${x - 12} 744 v-9 M${x} 744 v-10 M${x + 12} 744 v-9`, C.boneDark, 2);
B.push(foot(668), foot(906), foot(726), foot(952));
// steel supports
B.push(line('M780 480 V744 M1064 624 V744', '#4a453c', 4));
// plinth: mahogany with panels and a brass plate
B.push(rect(362, 742, 868, 14, C.woodLight, C.woodDark, 2.5, 3) + rect(374, 756, 844, 44, C.wood, C.woodDark, 2.5) + rect(366, 798, 860, 10, C.woodDark, '#2a120c', 2, 2));
for (let x = 386; x < 1200; x += 104) B.push(rect(x, 763, 92, 30, 'none', C.woodDark, 2, 3) + line(`M${x + 4} 790 H${x + 88}`, C.woodLight, 2));
B.push(rect(742, 766, 116, 22, C.brass, C.brassDark, 2, 3) + line('M756 773 H844 M766 781 H834', C.brassDark, 2));
// loose plaster chips and a rolled drawing on the plinth
B.push(path('M1096 742 l6 -8 9 3 2 5 Z M560 742 l8 -6 8 6 Z', C.boneShade, C.boneDark, 1.5));
B.push(rect(400, 732, 52, 11, C.cream, C.boneDark, 1.8, 5) + rect(422, 731, 6, 13, C.red));
B.push(rock(992, 744, C.stone, '#4f4636', 0.6) + rock(1150, 744, '#a98a6a', '#4f4636', 0.55) + rock(838, 744, '#c8b89a', '#6e6048', 0.5));

// ================================================================
// FLOOR: bear, school class, crates, shell table, trolley, attendant
// ================================================================
// ---- stuffed bear on a wooden base, wearing somebody's straw hat ----
{
  const fur = '#8a5a34', furD = '#4a2c16', furL = '#b58252';
  let g = shadow(92, 884, 100, 14) + rect(22, 858, 144, 26, C.wood, C.woodDark, 3, 5) + rect(64, 866, 58, 11, C.brass, C.brassDark, 1.8, 2);
  g += ell(58, 836, 26, 30, fur, furD, 3) + ell(130, 836, 26, 30, fur, furD, 3) + ell(52, 854, 22, 10, furL, furD, 2) + ell(136, 854, 22, 10, furL, furD, 2);
  g += ell(94, 752, 60, 90, fur, furD, 3) + ell(94, 768, 34, 58, furL);
  g += path('M46 700 Q10 718 16 770 Q20 786 36 778 Q36 746 62 734 Z', fur, furD, 3) + path('M142 700 Q178 706 180 744 Q176 766 160 760 Q150 736 126 732 Z', fur, furD, 3);
  g += circ(62, 612, 16, fur, furD, 3) + circ(126, 612, 16, fur, furD, 3) + circ(62, 612, 7, furL) + circ(126, 612, 7, furL) + circ(94, 646, 44, fur, furD, 3);
  g += ell(94, 666, 24, 19, furL, furD, 2) + ell(94, 657, 9, 7, '#2a1a12') + line('M94 664 v9 M84 675 q10 8 20 0', furD, 2.4) + circ(77, 638, 5, '#1c110a') + circ(111, 638, 5, '#1c110a') + circ(78.5, 636.5, 1.6, '#fff') + circ(112.5, 636.5, 1.6, '#fff');
  g += at(100, 608, ell(0, 0, 52, 12, '#e0c47c', '#8a6c34', 2.5) + path('M-28 -2 Q-28 -32 0 -32 Q28 -32 28 -2 Q0 8 -28 -2 Z', '#e0c47c', '#8a6c34', 2.5) + path('M-28 -10 Q0 0 28 -10 L28 -3 Q0 7 -28 -3 Z', '#3f6a8a') + line('M-42 2 q42 8 84 0 M-18 -24 q18 -5 36 0', '#b0924e', 1.6), 1, -10);
  g += line('M20 776 l-5 8 M27 779 l-3 9 M34 779 l-1 9 M162 760 l-2 9 M170 758 l1 9', '#efe2c4', 2.4);
  B.push(g);
}
// ---- school class seen from behind, with backpacks ----
function kid(x, y, s, coat, coatD, hair, pack, packD, style) {
  let g = shadow(0, 0, 40, 8) + path('M-18 0 V-40 H-4 V0 Z M4 0 V-40 H18 V0 Z', '#3f4a66', '#22293c', 2) + ell(-11, 0, 11, 5, C.woodDark) + ell(11, 0, 11, 5, C.woodDark);
  g += path('M-30 -36 Q-34 -92 0 -94 Q34 -92 30 -36 Z', coat, coatD, 2.5) + line('M-27 -84 Q-40 -66 -36 -44 M27 -84 Q40 -66 36 -44', coatD, 11) + line('M-27 -84 Q-40 -66 -36 -44 M27 -84 Q40 -66 36 -44', coat, 6) + circ(-36, -40, 5.5, '#e2b08a') + circ(36, -40, 5.5, '#e2b08a');
  g += rect(-22, -84, 44, 46, pack, packD, 2.5, 13) + rect(-15, -60, 30, 17, pack, packD, 2, 6) + line('M-9 -84 q9 -10 18 0 M-15 -54 H15', packD, 2.5) + line('M-18 -80 q0 14 3 24', '#fff', 2.5, ' opacity="0.3"');
  g += rect(-8, -102, 16, 12, '#e2b08a') + circ(0, -116, 22, hair, '#2a180e', 2) + circ(-22, -112, 5, '#e2b08a', '#8a5a3a', 1.5) + circ(22, -112, 5, '#e2b08a', '#8a5a3a', 1.5);
  if (style === 1) g += circ(-22, -126, 9, hair, '#2a180e', 2) + circ(22, -126, 9, hair, '#2a180e', 2) + line('M-18 -123 l6 3 M18 -123 l-6 3', C.red, 4);
  else if (style === 2) g += path('M-9 -100 q-6 18 4 30 q10 -8 8 -30 Z', hair, '#2a180e', 2) + line('M-10 -98 h16', C.green, 4);
  else g += line('M-14 -130 q14 -8 28 0 M-6 -126 q8 -4 16 0', '#2a180e', 2);
  return at(x, y, g, s);
}
B.push(kid(214, 884, 0.96, C.green, C.greenDark, '#6a3a1c', '#c4764a', '#7a3a20', 0));
B.push(kid(300, 920, 1.05, '#c6963f', '#7a5a1c', '#2e1c12', '#4a6a86', '#263c52', 1));
B.push(kid(398, 890, 0.94, C.red, C.redDark, '#c08a3a', '#6f8a55', '#3c5230', 2));
B.push(kid(452, 948, 0.9, '#5d6f8a', '#32405a', '#1f140e', '#a4443a', '#5e1e18', 0));
// their teacher points up at the skeleton
B.push(at(150, 956, shadow(0, 0, 34, 8) + path('M-16 -4 V-64 H-3 V-4 Z M3 -4 V-64 H16 V-4 Z', '#4a3a30', '#241a14', 2) + ell(-11, -2, 12, 5.5, '#2a1a12') + ell(11, -2, 12, 5.5, '#2a1a12') + path('M-30 -58 Q-30 -130 0 -132 Q30 -130 30 -58 Z', C.stone, C.stoneDark, 2.5) +
  line('M24 -118 Q52 -130 58 -168', C.stoneDark, 13) + line('M24 -118 Q52 -130 58 -168', C.stone, 8) + circ(59, -175, 7, '#dca47e', '#8a5a3a', 1.5) + circ(0, -154, 22, '#8a4a22', '#3a1c0c', 2) + circ(0, -178, 11, '#8a4a22', '#3a1c0c', 2) + line('M-28 -100 q28 10 56 0', C.red, 6), 0.9));

// ---- crates with straw: the new delivery ----
const straw = (x, y, w, count, hi = 26) => { let g = ''; for (let i = 0; i < count; i++) { const sx = x + r(0, w), sy = y + r(-7, 7); g += line(`M${n(sx)} ${n(sy)} q${n(r(-8, 8))} ${n(-r(4, hi * 0.6))} ${n(r(-hi, hi))} ${n(-r(-4, hi * 0.6))}`, pick(['#e0bc62', '#c99f48', '#efd488', '#a88236']), r(1.6, 3)); } return g; };
function crate(x, y, w, h) {
  let g = rect(x, y, w, h, '#b98a55', '#5f3f1e', 3, 3);
  for (let yy = y + h / 3; yy < y + h - 4; yy += h / 3) g += line(`M${x} ${n(yy)} H${x + w}`, '#5f3f1e', 2);
  g += line(`M${x + 16} ${y + 6} L${x + w - 16} ${y + h - 6}`, '#8a6234', 11) + rect(x, y, 15, h, '#a2733f', '#5f3f1e', 2) + rect(x + w - 15, y, 15, h, '#a2733f', '#5f3f1e', 2);
  [[x + 7, y + 8], [x + w - 8, y + 8], [x + 7, y + h - 8], [x + w - 8, y + h - 8]].forEach(([a, b]) => { g += circ(a, b, 2.6, '#4a3a2a'); });
  return g;
}
B.push(shadow(630, 990, 150, 12));
// open lid leaning against the far crate
B.push(at(778, 978, rect(-11, -106, 22, 108, '#b98a55', '#5f3f1e', 3, 2) + line('M-10 -72 H10 M-10 -36 H10', '#5f3f1e', 2), 1, 16));
B.push(rect(512, 876, 130, 30, '#6e4a26', '#3e2812', 2) + straw(520, 902, 114, 80) + amphora(528, 912, 0.72, '#c8a271', '#6e4a28'));
B.push(rect(652, 896, 100, 24, '#6e4a26', '#3e2812', 2) + straw(660, 918, 86, 56) + bust(726, 918, 0.9, -1));
F.push(crate(506, 906, 142, 84) + straw(510, 912, 132, 34, 16));
F.push(crate(648, 922, 108, 68) + straw(652, 926, 98, 24, 14));
B.push(straw(462, 970, 70, 26) + straw(760, 984, 46, 16));

// ---- more of the new delivery and the class's things along the front of the floor ----
function bag(x, y, col, dark, s = 1) {
  return at(x, y, shadow(0, 0, 30, 6) + rect(-24, -46, 48, 46, col, dark, 2.5, 14) + rect(-16, -22, 32, 17, col, dark, 2, 6) + line('M-10 -46 q10 -13 20 0 M-16 -16 H16', dark, 3) + line('M-19 -40 q0 12 3 22', '#fff', 2.5, ' opacity="0.3"'), s);
}
B.push(bag(352, 990, '#c4764a', '#7a3a20', 0.9) + bag(300, 996, '#5d6f8a', '#32405a', 0.7));
// a tray of stones waiting to be labelled, a tied-up roll of maps, a sack and packing paper
B.push(shadow(900, 992, 86, 7) + path('M824 962 H976 L984 990 H816 Z', C.woodLight, C.woodDark, 2.5) + line('M868 964 L866 988 M926 964 L930 988', C.woodDark, 2));
B.push(rock(846, 986, C.stone, '#4f4636', 0.8) + rock(894, 984, '#a98a6a', '#4f4636', 0.7) + crystal(948, 986, '#b59ad0', '#5d4480', 0.8));
B.push(at(1030, 978, rect(-46, -9, 92, 18, C.cream, '#8a7a5a', 2, 8) + ell(46, 0, 5, 9, C.creamDark, '#8a7a5a', 1.6) + rect(-12, -10, 9, 20, C.green, C.greenDark, 1.4), 1, -7));
B.push(at(590, 784, shadow(0, 30, 30, 6) + path('M-24 30 Q-34 2 -10 -16 L-14 -28 Q0 -20 14 -28 L10 -16 Q34 2 24 30 Z', '#b59a6a', '#6e5630', 2.5) + line('M-11 -15 H11', C.redDark, 4), 0.7));
B.push(at(1206, 984, path('M-30 0 L-22 -18 L-4 -13 L10 -24 L28 -8 L22 6 L-6 10 Z', '#d8c9a4', '#8a7a5a', 2) + line('M-22 -18 L-2 0 L10 -24 M-2 0 L22 6', '#8a7a5a', 1.3)));
B.push(rock(34, 992, '#8d8578', '#4f4636', 0.7) + straw(100, 988, 80, 18, 20) + straw(1090, 960, 50, 12, 18));

// ---- shell table (glass-topped case on legs) ----
B.push(shadow(966, 984, 150, 11) + line('M846 896 V982 M1086 896 V982', C.woodDark, 14) + line('M846 896 V982 M1086 896 V982', C.wood, 9) + line('M846 962 H1086', C.wood, 7));
B.push(path('M838 842 H1096 L1112 896 H822 Z', '#5d766b', C.woodDark, 5) + rect(820, 894, 294, 20, C.wood, C.woodDark, 3, 3));
[[858, 874, 0], [914, 884, 2], [948, 862, 1], [1000, 886, 0], [1062, 880, 1], [908, 858, 0], [1014, 862, 2]].forEach(([x, y, k]) => B.push(shell(x, y, k, 0.9)));
B.push(coral(1084, 882, '#d98a6a', '#8a4a34', 0.8) + rock(970, 888, C.stone, '#4f4636', 0.6) + crystal(880, 862, '#8fc0ac', '#376555', 0.75));
F.push(line('M838 842 H1096 L1112 896 H822 Z', C.woodLight, 3.5) + line('M1046 848 L1088 890 M1068 848 L1090 870', '#fff', 3, ' opacity="0.35"'));

// ---- cleaning trolley ----
B.push(shadow(1262, 972, 110, 11));
B.push(line('M1340 960 L1372 748', C.woodDark, 9) + line('M1340 960 L1372 748', '#c99a62', 5) + line('M1192 830 L1170 724', C.woodDark, 8) + line('M1192 830 L1170 724', '#c99a62', 4) + path('M1154 724 q14 -14 34 -6 l-4 12 q-14 -6 -26 4 Z', C.stone, C.stoneDark, 2) + line('M1156 728 l-6 26 M1164 726 l-4 30 M1172 724 l0 28 M1180 724 l4 24', '#e8e0cc', 4));
B.push(line('M1176 818 V950 M1326 818 V950', '#5a5f66', 7) + rect(1166, 818, 170, 12, C.greenLight, C.greenDark, 2.5, 4) + rect(1170, 908, 162, 12, C.greenLight, C.greenDark, 2.5, 4) + line('M1336 822 h22 v-22', '#5a5f66', 7));
B.push(circ(1182, 960, 12, '#33302c', '#151310', 3) + circ(1320, 960, 12, '#33302c', '#151310', 3));
// bottles and folded cloths on top, bucket below
const bottle = (x, y, col, h) => path(`M${x - 9} ${y} v${-h * 0.62} q0 -7 6 -9 v${-h * 0.16} h6 v${h * 0.16} q6 2 6 9 v${h * 0.62} Z`, col, '#22302c', 1.8) + rect(x - 7, y - h * 0.45, 14, h * 0.2, C.cream) + rect(x - 4, y - h - 3, 8, 6, C.red, C.redDark, 1.4);
B.push(bottle(1188, 818, '#7fa3b8', 42) + bottle(1210, 818, '#c6963f', 34) + rect(1282, 806, 42, 12, '#d9b86a', '#7a5a22', 1.8, 3) + rect(1286, 796, 36, 11, '#8fc0ac', '#376555', 1.8, 3));
B.push(line('M1196 868 Q1227 836 1258 868', '#5a5f66', 3) + path('M1194 866 H1260 L1252 906 H1202 Z', '#8a9aa4', '#414c56', 2.5) + ell(1227, 866, 33, 7, '#cfe0e6', '#414c56', 2) + circ(1214, 864, 6, '#f4f8fa') + circ(1228, 862, 8, '#f4f8fa') + circ(1242, 865, 5, '#f4f8fa'));
B.push(rect(1270, 872, 48, 36, '#d6c8a8', '#7d6e50', 2, 4) + line('M1270 884 h48 M1270 896 h48', '#7d6e50', 1.4));
[[1216, 850, 4, `${ID}-bubble`], [1232, 846, 5, `${ID}-bubble ${ID}-bubble-2`], [1246, 851, 3.5, `${ID}-bubble ${ID}-bubble-3`]].forEach(([x, y, rr, c]) => B.push(live(c, circ(x, y, rr, '#eef8fc', '#7a9aaa', 1.4))));

// ---- sleeping attendant on a chair ----
{
  const suit = '#35485e', suitD = '#1c2836', skin = '#e2b08a';
  let g = shadow(1500, 966, 92, 12);
  g += line('M1544 960 V746 M1452 960 V860', C.woodDark, 13) + line('M1544 960 V746 M1452 960 V860', C.wood, 8) + rect(1530, 736, 30, 40, C.wood, C.woodDark, 2.5, 8) + rect(1442, 858, 112, 16, C.red, C.redDark, 2.5, 5);
  g += path('M1478 758 Q1536 748 1544 786 L1540 862 H1470 Q1456 804 1478 758 Z', suit, suitD, 3);
  g += path('M1536 838 L1448 830 Q1430 834 1432 856 L1430 946 H1458 L1464 866 L1534 870 Z', '#2c3a4c', suitD, 3) + ell(1432, 950, 28, 10, C.woodDark, '#1c100a', 2);
  g += line('M1492 778 Q1462 822 1500 836 M1532 780 Q1550 826 1502 842', suitD, 20) + line('M1492 778 Q1462 822 1500 836 M1532 780 Q1550 826 1502 842', suit, 14) + ell(1500, 838, 17, 9, skin, '#8a5a3a', 2) + line('M1494 834 v8 M1501 833 v9 M1508 835 v7', '#8a5a3a', 1.2);
  g += line('M1510 778 v60', C.brass, 2) + [790, 806, 822].map((y) => circ(1518, y, 3, C.brass, C.brassDark, 1)).join('');
  g += at(1500, 730, circ(0, 0, 30, skin, '#8a5a3a', 2.5) + path('M-30 -4 Q-34 -34 0 -33 Q32 -34 30 -2 Q22 -18 8 -20 Q-14 -18 -30 -4 Z', '#b9b4aa', '#6e6a62', 2) + line('M-17 2 q6 5 12 0 M5 2 q6 5 12 0', '#4a2e1e', 2.4) + path('M-18 16 Q-8 8 0 14 Q8 8 18 16 Q8 22 0 18 Q-8 22 -18 16 Z', '#b9b4aa', '#6e6a62', 1.6) + ell(-3, 25, 5, 4, '#7a3a30') + circ(-2, 8, 6, '#d89c78'), 1, -14);
  B.push(g);
}
[[1538, 700, 0.8, `${ID}-zzz`], [1556, 682, 1, `${ID}-zzz ${ID}-zzz-2`], [1578, 662, 1.25, `${ID}-zzz ${ID}-zzz-3`]].forEach(([x, y, s, c]) => B.push(live(c, line(`M${x - 6 * s} ${y - 6 * s} h${12 * s} l${-12 * s} ${12 * s} h${12 * s}`, '#4a5a7a', 3))));
// floor extras bottom corners: a potted palm, a fallen museum floor plan, a lost knitted hat
function palm(x, y, s = 1) {
  let g = shadow(0, 0, 34, 8);
  [[-44, -64], [-30, -94], [0, -104], [28, -92], [44, -62]].forEach(([dx, dy]) => { g += path(`M0 -34 Q${dx * 0.3} ${dy} ${dx} ${dy + 14} Q${dx * 0.55} ${dy * 0.55} 0 -34 Z`, C.green, C.greenDark, 2); });
  g += path('M-22 -36 H22 L16 0 H-16 Z', C.terra, C.terraDark, 2.5) + rect(-25, -40, 50, 9, C.terra, C.terraDark, 2.5, 2);
  return at(x, y, g, s);
}
B.push(palm(1402, 800, 0.78) + palm(330, 786, 0.55));
B.push(at(70, 956, path('M-42 -14 L-14 -20 L14 -12 L42 -18 L44 16 L16 22 L-12 14 L-40 20 Z', C.cream, '#8a7a5a', 2) + line('M-14 -20 L-12 14 M14 -12 L16 22', '#8a7a5a', 1.4) + rect(-33, -8, 14, 14, 'none', C.green, 2) + line('M-4 -4 h12 v12 M22 -6 h12 v14 h-10', C.red, 2), 1, -8));
B.push(at(1356, 922, path('M-20 6 Q-20 -22 2 -22 Q24 -20 20 6 Z', C.green, C.greenDark, 2) + rect(-23, 0, 46, 11, C.greenLight, C.greenDark, 2, 4) + circ(3, -26, 7, C.cream, '#8a7a5a', 1.6)));
// rope barrier in front of the plinth
const post = (x, y) => shadow(x, y, 17, 5) + ell(x, y - 2, 14, 5, C.brass, C.brassDark, 2) + rect(x - 3.5, y - 56, 7, 54, C.brass, C.brassDark, 1.8) + circ(x, y - 60, 7, '#dcbc6a', C.brassDark, 2);
const rope = (x1, y1, x2, y2) => line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 28} ${x2} ${y2}`, C.redDark, 8) + line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 28} ${x2} ${y2}`, '#a8393c', 4.5);
B.push(rope(588, 780, 700, 780) + rope(700, 780, 812, 780) + rope(1010, 780, 1120, 780));
B.push(post(588, 836), post(700, 836), post(812, 836), post(1010, 836), post(1120, 836));

// ---- dust in the light ----
const beams = [['M120 0 L230 0 L130 186 L30 186 Z', ''], ['M560 0 L640 0 L560 186 L490 186 Z', ` ${ID}-beam-2`], ['M1360 0 L1440 0 L1400 186 L1320 186 Z', ` ${ID}-beam-3`]];
beams.forEach(([d, c]) => B.push(live(`${ID}-beam${c}`, path(d, '#fff6cf', null, 0, ' opacity="0.2"'))));
[[80, 120], [130, 60], [180, 150], [545, 140], [600, 50], [1470, 60], [1570, 80], [330, 130], [780, 30], [1180, 30], [360, 60], [1000, 172]].forEach(([x, y], i) => B.push(live(`${ID}-mote ${ID}-mote-${i % 4}`, circ(x, y, 2.4, '#fffbe4', null, 0, ' opacity="0.9"'))));

// ================================================================
// FOREGROUND: the gallery railing, the neck in front of it, and the bits that half hide things
// ================================================================
{
  let g = rect(0, 376, 1600, 9, C.woodDark, '#2a120c', 1.5);
  for (let x = 12; x < 1600; x += 34) g += path(`M${x - 3} 376 V368 Q${x - 7} 358 ${x - 2.5} 348 V338 H${x + 2.5} V348 Q${x + 7} 358 ${x + 3} 368 V376 Z`, C.brass, C.brassDark, 1.5);
  g += rect(0, 331, 1600, 9, C.wood, C.woodDark, 2, 3) + line('M0 333.5 H1600', C.woodLight, 2);
  for (let x = 0; x <= 1600; x += 272) g += rect(x - 8, 325, 16, 61, C.wood, C.woodDark, 2, 2) + circ(x, 322, 8, C.brass, C.brassDark, 2);
  F.push(g, neck);
}

// ================================================================
// HIDDEN OBJECTS (drawn around the origin) — each with 3 spots
// ================================================================
const O = (d, fill, stroke, sw = 3) => path(d, fill, stroke, sw);
const art = {
  sleutel: line('M-10 0 H44 M28 0 V15 M40 0 V19', '#5e4a22', 12) + circ(-27, 0, 19, 'none', '#5e4a22', 13) + line('M-10 0 H44 M28 0 V15 M40 0 V19', '#e2cc8c', 6.5) + circ(-27, 0, 19, 'none', '#e2cc8c', 7),
  schaar: path('M-6 -3 L46 -20 Q48 -14 44 -11 L2 8 Z', '#c4c2b4', '#4c5658', 2.6) + path('M-6 3 L46 20 Q48 14 44 11 L2 -8 Z', '#a5a292', '#4c5658', 2.6) + line('M-2 2 L-18 12 M-2 -2 L-18 -12', '#3a4446', 8) + circ(-28, 17, 11.5, 'none', '#3a4446', 8) + circ(-28, -17, 11.5, 'none', '#3a4446', 8) + circ(-28, 17, 11.5, 'none', '#8d999c', 3.5) + circ(-28, -17, 11.5, 'none', '#8d999c', 3.5) + circ(1, 0, 4, '#e6eaea', '#3a4446', 2),
  bril: circ(-23, 2, 18, '#cfdcd4', '#6e5630', 7) + circ(23, 2, 18, '#cfdcd4', '#6e5630', 7) + line('M-6 -2 Q0 -10 6 -2 M-41 -2 L-50 -12 M41 -2 L50 -12', '#6e5630', 6) + line('M-32 -4 l9 -7 M14 -4 l9 -7', '#fff', 3.5),
  potlood: rect(-44, -8, 70, 16, '#bf9a52', '#6e4a10', 2.5) + line('M-44 0 H26', '#d6b470', 4) + rect(-54, -8, 12, 16, '#d9827a', '#7a3a34', 2.5, 4) + rect(-45, -8.5, 8, 17, '#c6ccce', '#5a6264', 2) + O('M26 -8 L48 0 L26 8 Z', '#ecd3a4', '#6e4a10', 2.5) + O('M40 -3 L49 0 L40 3 Z', '#2e2a28', '#2e2a28', 1),
  paraplu: line('M0 34 V46 Q0 57 -10 55 Q-16 53 -16 47', '#4a2814', 7) + O('M0 -54 Q17 -18 15 30 Q7 24 0 34 Q-7 24 -15 30 Q-17 -18 0 -54 Z', '#3f6e60', '#1d3a32') + line('M0 -50 Q-6 -10 -6 27 M0 -50 Q7 -10 7 27', '#1d3a32', 2.2) + rect(-12, -8, 24, 8, '#c9a046', '#6e5214', 2, 3) + line('M0 -54 V-63', '#4a2814', 5),
  horloge: path('M-10 -50 H10 L13 -18 H-13 Z M-13 18 H13 L10 50 H-10 Z', '#7a3f26', '#3c1c10', 3) + circ(0, 40, 2.2, '#2a120c') + circ(0, 32, 2.2, '#2a120c') + rect(-12, -44, 24, 8, '#c9a046', '#6e5214', 2) + circ(0, 0, 23, '#d9b45a', '#6e5214', 3.5) + circ(0, 0, 17, '#fbf7ea', '#8a6a22', 1.5) + line('M0 -14 v3 M0 14 v-3 M-14 0 h3 M14 0 h-3', '#3a3028', 2) + line('M0 0 V-10 M0 0 L8 5', '#1c1612', 3) + rect(22, -4, 6, 8, '#d9b45a', '#6e5214', 2, 2),
  ring: circ(0, 7, 23, 'none', '#6e5010', 14) + circ(0, 7, 23, 'none', '#cdb066', 8) + O('M-13 -20 L-7 -30 H7 L13 -20 L0 -7 Z', '#a8555c', '#6e1c24') + line('M-13 -20 H13 M-7 -30 L-3 -20 L0 -8 M7 -30 L3 -20', '#f4a8ae', 1.8) + line('M-19 -2 q4 -7 10 -9', '#fff2b8', 3),
  munt: circ(0, 0, 28, '#b3a06a', '#665528', 4) + circ(0, 0, 20, '#c9b87e', '#8a7640', 2.5) + line('M-5 -8 L2 -13 V13 M-6 13 H10', '#7a5a14', 5) + line('M-21 -10 q6 -11 15 -13', '#e8dcae', 3.5),
  appel: O('M0 -18 Q14 -31 27 -19 Q37 -2 26 18 Q14 36 0 27 Q-14 36 -26 18 Q-37 -2 -27 -19 Q-14 -31 0 -18 Z', '#9c3836', '#5e1712') + line('M0 -18 Q-1 -28 6 -36', '#4a2e14', 5) + O('M3 -28 Q14 -42 28 -34 Q18 -22 3 -28 Z', '#6f9448', '#345020', 2.5) + line('M-19 -9 q3 -9 11 -11', '#f4b0a0', 4.5),
  handschoen: O('M-18 40 V16 L-34 -2 Q-36 -12 -27 -12 L-16 0 V-30 Q-12 -38 -8 -30 V-8 V-38 Q-4 -46 1 -38 V-8 V-36 Q6 -44 10 -36 V-6 V-27 Q15 -34 19 -27 V14 Q20 28 14 40 Z', '#7c4430', '#3e1c10') + rect(-21, 36, 39, 13, '#d9c39a', '#6e5230', 2.5, 3) + line('M-8 -8 V6 M1 -8 V6 M10 -6 V6', '#3e1c10', 2.5),
  envelop: rect(-40, -26, 80, 52, '#e4d7b4', '#7d6a44', 3, 3) + line('M-39 25 L-10 -1 M39 25 L10 -1', '#a8946a', 2.5) + O('M-40 -25 L0 8 L40 -25 Z', '#d8c8a0', '#7d6a44', 2.5) + circ(0, 7, 9, '#a8343a', '#5e1418', 2) + circ(0, 7, 3.5, '#c9565a'),
  vergrootglas: line('M10 10 L40 40', '#2e140c', 17) + line('M16 16 L39 39', '#7a4a34', 10) + line('M9 9 L17 17', '#a89058', 12) + circ(-13, -13, 29, '#bcd4cc', '#5e4514', 10) + circ(-13, -13, 29, 'none', '#b39a62', 4.5) + line('M-31 -18 q4 -13 17 -16', '#fff', 5),
  vlinder: O('M-2 -4 C-14 -34 -44 -32 -40 -12 C-38 0 -22 4 -2 2 Z M2 -4 C14 -34 44 -32 40 -12 C38 0 22 4 2 2 Z', '#b9925a', '#5a4024') + O('M-2 2 C-24 0 -36 14 -26 24 C-16 32 -6 20 -2 6 Z M2 2 C24 0 36 14 26 24 C16 32 6 20 2 6 Z', '#cdb07a', '#5a4024') + circ(-28, -17, 5, '#f7ecd0') + circ(28, -17, 5, '#f7ecd0') + circ(-18, 16, 4, '#5a4024') + circ(18, 16, 4, '#5a4024') + line('M0 -12 V18', '#2e1a0e', 8) + line('M-1 -12 Q-4 -24 -13 -29 M1 -12 Q4 -24 13 -29', '#2e1a0e', 3) + circ(-13, -29, 3, '#2e1a0e') + circ(13, -29, 3, '#2e1a0e'),
  spin: line('M-12 -4 L-30 -20 L-38 -6 M-14 3 L-34 -4 L-44 12 M-13 10 L-31 12 L-36 28 M-9 14 L-19 22 L-20 34 M12 -4 L30 -20 L38 -6 M14 3 L34 -4 L44 12 M13 10 L31 12 L36 28 M9 14 L19 22 L20 34', '#2a1a14', 5) + ell(0, -9, 13, 11, '#4a3226', '#1c100a', 2.5) + ell(0, 9, 18, 16, '#5a3c2c', '#1c100a', 3) + circ(-6, 12, 4.5, '#fff') + circ(6, 12, 4.5, '#fff') + circ(-5.5, 13, 2.2, '#111') + circ(5.5, 13, 2.2, '#111') + line('M-4 20 q4 3 8 0', '#1c100a', 2),
  muis: line('M-26 12 C-44 18 -52 4 -44 -6', '#a8746e', 5) + O('M-30 18 Q-32 -16 0 -18 Q22 -18 34 -2 L46 10 Q40 18 26 18 Z', '#a2998a', '#4c443c') + circ(14, -16, 11, '#a2998a', '#4c443c') + circ(14, -16, 5.5, '#d9a09a') + circ(29, 0, 3.4, '#17110c') + circ(30, -1, 1.1, '#fff') + circ(46, 10, 4, '#d9908a', '#6e3a36', 1.5) + line('M38 8 l12 -8 M39 12 l13 0', '#4c443c', 1.6) + line('M-16 18 h9 M12 18 h9', '#c98a84', 5),
  veer: O('M-2 34 C-24 16 -20 -24 6 -52 C24 -28 20 8 2 34 L7 22 Z', '#e9e1cc', '#6d6450', 2.6) + O('M6 -52 C18 -34 19 -18 15 -6 C8 -18 2 -30 6 -52 Z', '#5f8a7a', '#2c4d43', 1.5) + line('M7 -46 Q-2 -4 -1 54', '#7a6a44', 3.6) + line('M2 -20 L-12 -10 M0 -4 L-15 8 M-1 10 L-11 20 M3 -16 L14 -4 M1 2 L13 12', '#a89c80', 1.8),
  kroon: O('M-34 22 L-38 -18 L-19 0 L0 -28 L19 0 L38 -18 L34 22 Z', '#c9a95c', '#6e5010') + rect(-36, 14, 72, 14, '#d6b86c', '#6e5010', 3, 3) + circ(-38, -20, 5.5, '#d6b86c', '#6e5010', 2.5) + circ(0, -30, 6, '#d6b86c', '#6e5010', 2.5) + circ(38, -20, 5.5, '#d6b86c', '#6e5010', 2.5) + circ(0, 21, 4.5, '#b83c42') + circ(-20, 21, 3.5, '#3f7a66') + circ(20, 21, 3.5, '#3f7a66') + circ(0, 2, 4, '#4a6a9a'),
  zandloper: O('M-20 -30 H20 Q20 -12 4 0 Q20 12 20 30 H-20 Q-20 12 -4 0 Q-20 -12 -20 -30 Z', '#d6ecec', '#4a6a6e', 2.5) + O('M-12 -17 H12 Q9 -9 0 -3 Q-9 -9 -12 -17 Z', '#d9a441', '#d9a441', 1) + O('M-18 30 Q0 6 18 30 Z', '#d9a441', '#d9a441', 1) + line('M0 -2 V16', '#d9a441', 2.2) + line('M-23 -32 V32 M23 -32 V32', '#5e2e1a', 6) + rect(-29, -42, 58, 12, '#8a4a2a', '#3c1c10', 3, 3) + rect(-29, 30, 58, 12, '#8a4a2a', '#3c1c10', 3, 3),
  penseel: O('M-54 -3 Q-54 -8 -46 -7 L12 -5 V5 L-46 7 Q-54 8 -54 3 Z', '#8a3f30', '#54141a', 2.5) + rect(10, -8, 17, 16, '#c9d0d2', '#4c5658', 2.5) + line('M15 -7 v14 M21 -7 v14', '#4c5658', 1.5) + O('M27 -9 Q44 -12 54 0 Q42 4 27 9 Z', '#d8b276', '#6e4a20', 2.5) + O('M43 -5 Q51 -4 54 0 Q48 2 42 3 Z', '#3f7a9a', '#3f7a9a', 1) + line('M30 -4 H42 M30 3 H40', '#6e4a20', 1.4),
  slak: O('M-42 24 Q-34 8 -10 10 L18 8 Q22 -18 34 -16 Q46 -12 40 4 Q36 24 18 24 Z', '#cbbd9a', '#6a5e44') + line('M27 -13 L24 -30 M37 -13 L44 -28', '#6a5e44', 5) + circ(24, -31, 5, '#fff', '#6a5e44', 2) + circ(44, -29, 5, '#fff', '#6a5e44', 2) + circ(25, -31, 2.2, '#111') + circ(45, -29, 2.2, '#111') + circ(-9, -5, 24, '#a99c80', '#554a36', 3.5) + line('M-9 -5 q5 -3 6 3 q0 9 -10 8 q-11 -2 -10 -13 q3 -14 17 -13 q16 2 16 18', '#554a36', 3.2) + line('M-24 -16 q6 -9 15 -10', '#ded3b6', 3) + line('M31 6 q4 3 7 0', '#6a5e44', 2),
};

// spot = [x, y, scale, rotate]
const list = [
  ['sleutel', 'Sleutel', [[766, 598, 0.38, 72], [1040, 118, 0.38, 80], [1336, 584, 0.34, -6]]],
  ['schaar', 'Schaar', [[1036, 874, 0.38, 14], [256, 614, 0.36, -6], [1042, 366, 0.4, 8]]],
  ['bril', 'Bril', [[436, 263, 0.31, -14], [956, 736, 0.34, 3], [1330, 503, 0.34, 4]]],
  ['potlood', 'Potlood', [[628, 738, 0.38, 2], [262, 974, 0.4, -12], [1384, 588, 0.36, -5]]],
  ['paraplu', 'Paraplu', [[232, 328, 0.42, 12], [1092, 690, 0.4, -4], [1146, 926, 0.42, 14]]],
  ['horloge', 'Horloge', [[316, 608, 0.34, 6], [846, 598, 0.36, -10], [158, 741, 0.36, 58]]],
  ['ring', 'Ring', [[1372, 655, 0.47, 0], [500, 874, 0.47, -12], [880, 318, 0.47, 0]]],
  ['munt', 'Munt', [[196, 974, 0.45, 0], [1036, 730, 0.45, 0], [1478, 980, 0.45, 0]]],
  ['appel', 'Appel', [[700, 330, 0.38, 0], [1262, 807, 0.38, -8], [487, 731, 0.38, 6]]],
  ['handschoen', 'Handschoen', [[42, 722, 0.34, -24], [812, 800, 0.34, 168], [1318, 419, 0.34, 96]]],
  ['envelop', 'Envelop', [[690, 908, 0.36, 12], [1384, 954, 0.36, -10], [406, 370, 0.36, -8]]],
  ['vergrootglas', 'Vergrootglas', [[958, 852, 0.36, 20], [762, 729, 0.36, -4], [1222, 364, 0.36, -20]]],
  ['vlinder', 'Vlinder', [[268, 84, 0.4, -14], [742, 450, 0.38, 10], [1050, 254, 0.36, -6]]],
  ['spin', 'Spin', [[740, 160, 0.36, 0], [578, 566, 0.36, 0], [1578, 420, 0.34, 0]]],
  ['muis', 'Muis', [[478, 983, 0.36, 0], [1056, 576, 0.36, 30], [1318, 323, 0.36, 0]]],
  ['veer', 'Veer', [[1532, 126, 0.4, 48], [716, 628, 0.38, -34], [356, 838, 0.38, 28]]],
  ['kroon', 'Kroon', [[1398, 499, 0.36, 0], [595, 886, 0.38, -12], [150, 277, 0.36, -8]]],
  ['zandloper', 'Zandloper', [[1340, 649, 0.38, 0], [950, 320, 0.4, 0], [314, 708, 0.38, 0]]],
  ['penseel', 'Penseel', [[767, 956, 0.36, -64], [874, 738, 0.36, -3], [222, 676, 0.34, -6]]],
  ['slak', 'Slak', [[256, 722, 0.36, 0], [1110, 982, 0.4, 0], [1180, 714, 0.36, 22]]],
];

// ---- the company each hiding place keeps: only real museum things, neatly where they belong ----
{
  const stick = (x, y, c, d, len, a = 0) => at(x, y, rect(-len / 2, -2.8, len, 5.6, c, d, 1.4, 2.5) + line(`M${-len / 2 + 9} -2.8 v5.6`, d, 1), 1, a);
  // a restorer's tool: wooden handle and a small metal blade
  const tool = (x, y, a, c = '#bf9a52') => at(x, y, rect(-18, -3.5, 24, 7, c, '#5a3a18', 1.4, 3.5) + rect(6, -2, 8, 4, '#c6ccce', '#4c5658', 1.2) + path('M14 -2 L22 -4 L22 4 L14 2 Z', '#c6ccce', '#4c5658', 1.2), 1, a);
  const boneBit = (x, y, len, a = 0) => at(x, y, line(`M${-len / 2} 0 H${len / 2}`, C.boneDark, 6.5) + line(`M${-len / 2} 0 H${len / 2}`, C.bone, 3.5) + circ(-len / 2, -2.4, 3, C.bone, C.boneDark, 1.3) + circ(-len / 2, 2.4, 3, C.bone, C.boneDark, 1.3) + circ(len / 2, 0, 3.4, C.bone, C.boneDark, 1.3), 1, a);
  // round things: a sea urchin, a brass weight, a cut and polished stone
  const urchin = (x, y, c = '#c9b87e', d = '#665528') => circ(x, y - 9, 9.5, c, d, 2) + line(`M${x} ${y - 18} V${y} M${x - 1} ${y - 18} q-11 9 0 18 M${x + 1} ${y - 18} q11 9 0 18`, d, 1);
  const weight = (x, y, c = '#b3a06a', d = '#665528') => path(`M${x - 9} ${y} L${x - 7} ${y - 13} H${x + 7} L${x + 9} ${y} Z`, c, d, 1.6) + circ(x, y - 16, 3.5, c, d, 1.5) + line(`M${x - 4} ${y - 10} V${y - 3}`, '#fff', 1.4, ' opacity="0.45"');
  const jar = (x, y, c = '#9c3836', d = '#5e1712', k = 1) => at(x, y, path('M-6 -20 H6 L5 -17 Q14 -13 12 -5 Q11 0 6 0 H-6 Q-11 0 -12 -5 Q-14 -13 -5 -17 Z', c, d, 1.7) + rect(-7, -23, 14, 4, C.woodLight, C.woodDark, 1.2, 1.5) + line('M-8 -13 q2 -3 5 -3', '#fff', 1.6, ' opacity="0.45"'), k);
  const vial = (x, y, c = '#d9a441') => at(x, y, path('M-6 0 V-17 L-3 -21 H3 L6 -17 V0 Z', '#d6e4e0', '#4a6a6e', 1.4) + rect(-4, -9, 8, 8, c) + rect(-5, -26, 10, 6, C.woodLight, C.woodDark, 1.2, 1.5));
  const card = (x, y, c = '#e4d7b4', a = 0) => at(x, y, rect(-13, -8, 26, 16, c, '#8a7a5a', 1.4, 1.5) + line('M-8 -2 h16 M-8 3 h10', '#a8946a', 1.1), 1, a);
  const scroll = (x, y, c = C.cream) => rect(x - 17, y - 8, 34, 8, c, '#8a7a5a', 1.4, 4) + rect(x - 3, y - 8.5, 5, 9, C.red);
  const fan = (x, y, a, c = '#cdd2b4') => at(x, y, path('M-18 0 Q-2 -9 18 0 Q-2 9 -18 0 Z', c, '#6d6450', 1.4) + line('M-22 1 L12 0', '#6d6450', 1), 1, a);
  // a cloth laid on the floor with finds in two neat rows
  const cloth = (x, y, w, h, c = '#4f6a5e', d = '#2c4438') => rect(x - w / 2, y - h / 2, w, h, c, d, 2.5, 5) + rect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 'none', '#d9c79a', 1.2, 3);
  const put = (...g) => B.push(g.join(''));

  // --- on the floor and in the delivery ---
  put(cloth(228, 972, 190, 50));
  put(urchin(150, 978), weight(166, 996), urchin(232, 972), weight(302, 970), tool(214, 992, 4), tool(296, 992, -3, '#a2603a'), urchin(176, 962, '#b9ab86', '#554a36'));
  put(cloth(478, 978, 100, 38, '#8a7050', '#4a3620'), rock(442, 992, '#a2998a', '#4c443c', 0.75), rock(514, 992, '#8d8578', '#4c443c', 0.7), rock(446, 972, '#b3ab9a', '#4c443c', 0.5), rock(512, 972, '#a2998a', '#4c443c', 0.55));
  put(cloth(1110, 978, 116, 36, '#a99c80', '#554a36'), shell(1070, 990, 2, 0.7), rock(1150, 990, '#a99c80', '#554a36', 0.7), urchin(1076, 974, '#a99c80', '#554a36'), urchin(1144, 974, '#b9ab86', '#554a36'));
  put(cloth(1478, 981, 100, 32, '#7a3a34', '#43201a'), weight(1442, 993), urchin(1514, 990), weight(1512, 976), urchin(1446, 976, '#b9ab86', '#554a36'));
  put(rect(1348, 938, 76, 34, C.woodLight, C.woodDark, 2.5, 3), card(1360, 948, '#efe6d2', -8), card(1412, 952, '#d8c8a0', 6), card(1386, 968, '#e4d7b4', 2), card(1364, 964, '#cbb995', 10));
  put(jar(470, 884, '#cdb066', '#6e5010', 0.7), urchin(528, 880), weight(478, 896));
  put(card(664, 910, '#efe6d2', -18), card(714, 912, '#d8c8a0', 14), scroll(692, 932));
  put(weight(566, 902, '#c9a95c', '#6e5010'), crystal(624, 902, '#d6b86c', '#6e5010', 0.6));
  put(tool(740, 962, -70, '#8a3f30'), tool(794, 958, -68, '#a2603a'), stick(752, 940, '#bf9a52', '#6e4a10', 30, -60));
  // --- in the shell table ---
  put(shell(922, 868, 2, 0.6), urchin(992, 882), urchin(938, 886, '#bcd4cc', '#6a7a60'), tool(1008, 874, 20, '#b9b6a6'), tool(1058, 868, -28, '#b9b6a6'), stick(1036, 892, '#c4c2b4', '#4c5658', 26, -12));
  // --- along the plinth: finds with their labels ---
  put(boneBit(586, 737, 20, -8), stick(668, 738, '#cbb787', C.boneDark, 34), stick(590, 729, '#bf9a52', '#6e4a10', 26, 4), tool(690, 731, -4, '#cbb787'), scroll(668, 728));
  put(vial(728, 742, '#8fac6e'), rock(796, 742, C.stone, '#4f4636', 0.5), urchin(716, 742, '#bcd4cc', '#6a7a60'), weight(812, 742));
  put(tool(838, 736, 3, '#8a3f30'), tool(910, 737, -4, '#a2603a'), stick(874, 728, '#a2603a', '#43201a', 36, 2));
  put(boneBit(932, 737, 18, 10), boneBit(984, 738, 20, -10), urchin(918, 742, '#d8cba8', C.boneDark), boneBit(956, 724, 16, 4));
  put(weight(1010, 742), urchin(1064, 742), weight(1090, 742, '#c9b87e'), urchin(1012, 724));
  put(jar(456, 742, '#a8503a', '#6e3520', 0.9), jar(518, 742, '#9c3836', '#5e1712', 0.85), jar(442, 742, '#9c3836', '#5e1712', 0.7));
  // --- shelves of the shell and mineral cases ---
  put(tool(232, 618, -5, '#b9b6a6'), shell(288, 626, 2, 0.6));
  put(tool(196, 678, -3, '#8a3f30'), stick(252, 678, '#a2603a', '#43201a', 28, 5));
  put(vial(292, 724, '#d9a441'), vial(336, 724, '#c8a271'), jar(196, 732, '#a99c80', '#554a36', 0.7));
  put(boneBit(1308, 588, 18, -6), stick(1360, 589, '#bf9a52', '#6e4a10', 24, -4), tool(1420, 586, 6, '#cbb787'));
  put(weight(1350, 510, '#c9a95c', '#6e5010'), crystal(1426, 510, '#d6b86c', '#6e5010', 0.7), urchin(1298, 510, '#cfdcd4', '#86714a'), weight(1360, 510, '#c9a95c', '#6e5010'));
  put(vial(1318, 666), vial(1356, 666, '#c8a271'), crystal(1400, 666, '#d6b86c', '#6e5010', 0.6), crystal(1330, 666, '#d6b86c', '#6e5010', 0.5));
  // --- on the gallery ---
  // an umbrella stand's worth of rolled maps and walking sticks
  put(line('M206 376 V322 q0 -9 8 -8', C.woodDark, 5) + line('M256 376 V316 q0 -9 -9 -7', C.woodDark, 5), path('M262 376 L260 306 H272 L271 376 Z', '#3f6e60', '#1d3a32', 1.6), rect(212, 320, 9, 56, C.cream, '#8a7a5a', 1.4, 4), rect(194, 352, 86, 26, C.brass, C.brassDark, 2, 4));
  put(jar(664, 342, '#9c3836', '#5e1712'), jar(736, 342, '#a8503a', '#6e3520', 1.1), pedestal(664, 342, 24), pedestal(736, 342, 24));
  put(tool(1006, 372, 10, '#b9b6a6'), tool(1074, 374, -16, '#b9b6a6'));
  put(urchin(1196, 384, '#bcd4cc', '#6a7a60'), jar(1248, 384, '#8fac6e', '#3f5c3a', 0.8));
  put(vial(924, 340), vial(976, 340, '#c8a271'), jar(1004, 340, '#d6b47a', '#6e4a28', 0.8));
  put(urchin(856, 331, '#c9b87e'), weight(906, 331, '#cdb066', '#6e5010'));
  put(card(380, 374, '#efe6d2', 8), card(440, 376, '#d8c8a0', -6));
  put(urchin(1290, 331, '#a2998a', '#4c443c'), rock(1348, 331, '#a2998a', '#4c443c', 0.6));
  // --- trolley ---
  put(jar(1234, 818, '#9c3836', '#5e1712', 0.8), jar(1262, 818, '#8a3f30', '#43201a', 0.9));
  // --- cleaning things beside the trolley ---
  put(line('M1122 970 L1132 862', C.woodDark, 8) + line('M1122 970 L1132 862', '#c99a62', 4) + path('M1108 966 L1136 968 L1142 988 L1100 986 Z', '#c99f48', '#6e4a20', 2) + line('M1110 974 l-3 10 M1120 975 l-1 10 M1130 976 l2 10', '#7a5a22', 1.5));
  put(path('M1160 984 L1156 890 H1168 L1172 984 Z', '#3f6e60', '#1d3a32', 2), rect(1154, 918, 17, 6, C.brass, C.brassDark, 1.2));
  // --- on the skeletons: small bones wired on beside the hidden ones ---
  put(boneBit(738, 572, 18, 70), boneBit(806, 634, 20, 80), boneBit(734, 646, 16, 58), boneBit(826, 562, 18, 66));
  put(boneBit(1014, 146, 20, 76), boneBit(1084, 140, 18, 84), boneBit(1108, 122, 20, 72));
  put(boneBit(684, 648, 24, 56), fan(748, 636, -40, '#d8c9a0'), boneBit(830, 620, 22, 76), boneBit(866, 586, 18, 66));
  // --- roof and walls ---
  put(vine(232, 33, 76), vine(304, 33, 40), vine(262, 33, 26));
  put(vine(720, 33, 96), vine(764, 33, 110));
  put(vine(1508, 33, 84), vine(1556, 33, 100));
  put(line('M556 484 q14 30 40 40 M600 484 q-12 40 -44 56', '#e8e2d0', 1.2));
  put([1482, 1500, 1520, 1544].map((x) => line(`M${x} 600 l-2 14 M${x + 4} 600 v16 M${x + 8} 600 l3 13`, '#d9b86a', 2)).join(''));
}
// threads that hold the spider
B.push(line('M740 30 V158 M578 482 V560 M1578 414 V420', '#e8e2d0', 1.4));
// labels along the edge of the plinth, numbered
for (let x = 404; x < 1190; x += 58) B.push(rect(x, 747, 22, 8, C.cream, '#8a7a5a', 1.2, 1) + line(`M${x + 4} 751 h14`, '#8a7a5a', 1));
// a long red runner for the visitors, with a woven border
{
  let g = path('M560 1000 L640 812 H720 L668 1000 Z', '#8a3a36', '#4c171c', 2) + path('M574 1000 L650 816 M652 1000 L708 816', 'none', C.brass, 2);
  B.splice(B.findIndex((q) => q.includes('#8f7f66')) + 130, 0, g);
}

const objects = list.map(([id, name, sp]) => {
  const p = ([x, y, scale, rotate]) => ({ x, y, scale, rotate });
  return { id, name, svg: `<g stroke-linejoin="round" stroke-linecap="round">${art[id]}</g>`, ...p(sp[0]), spots: sp.slice(1).map(p) };
});

// ---- things that half hide the hidden things ----
const leafy = (x, y, a) => at(x, y, path('M0 0 Q9 -8 17 0 Q9 8 0 0 Z', '#78a066', C.greenDark, 1.2), 1.2, a);
// a painting's lower edge of leaves on the gallery, a potted fern beside the railing
const sprig = (x, y, s = 1, col = C.green, dark = C.greenDark) => at(x, y, [-60, -30, 0, 30, 60].map((a) => at(0, 0, path('M0 0 Q-7 -14 0 -30 Q7 -14 0 0 Z', col, dark, 1.6), 1, a)).join(''), s);
F.push(sprig(446, 384, 0.8), sprig(1090, 384, 0.7));
// a rib crossing the key, the watch and the feather
F.push(bone('M1052 104 q-7 14 -3 28', 5));
F.push(leafy(276, 100, 40), leafy(754, 156, -40), leafy(1546, 118, 150));
F.push(rock(462, 993, '#a2998a', '#4c443c', 0.45), rock(1052, 744, C.stone, '#4f4636', 0.4), rock(188, 732, '#c8b89a', '#6e6048', 0.3));
F.push(bone('M702 616 q4 14 14 22', 5));
// straw in front of the crate finds
F.push(straw(578, 908, 36, 9, 14) + straw(676, 924, 26, 7, 12) + straw(496, 884, 14, 5, 12));
// the children's backpack strap over the feather's quill, the barrier knob before the glove
F.push(line('M340 852 Q356 846 372 856', '#263c52', 6));
F.push(circ(812, 776, 7, '#dcbc6a', C.brassDark, 2));
// shell and crystal in front of things on the table and shelves
F.push(shell(1052, 892, 0, 0.6), shell(276, 626, 0, 0.55), crystal(1292, 510, '#cfe0e6', '#65808c', 0.55));
F.push(rock(1420, 500, C.stone, '#4f4636', 0.55), rock(1322, 666, '#8d8578', '#4f4636', 0.55), shell(234, 732, 2, 0.6));
// floor plan corner, palm leaf and cloth
F.push(path('M1420 960 l22 -8 6 20 -20 6 Z', C.cream, '#8a7a5a', 1.6));
F.push(sprig(1228, 826, 0.45, '#d9b86a', '#7a5a22'));
F.push(rect(1228, 812, 42, 8, '#d9b86a', '#7a5a22', 1.6, 3));
F.push(sprig(1190, 744, 0.45, C.boneShade, C.boneDark));

// ================================================================
// AMBIENT ANIMATION — 2 banners, 2 lamp glows, 3 beams, 12 dust motes, 3 bubbles, 3 sleepy z = 25.
// ================================================================
const style = `
@media (prefers-reduced-motion: no-preference) {
  .museum-banner { transform-box: fill-box; transform-origin: 50% 0; animation: museum-sway 7s ease-in-out infinite; }
  .museum-banner-2 { animation-duration: 8.4s; animation-delay: -2.5s; }
  @keyframes museum-sway { 0%, 100% { transform: skewX(-1deg); } 50% { transform: skewX(1deg); } }
  .museum-glow { animation: museum-glow 4.6s ease-in-out infinite alternate; }
  .museum-glow-2 { animation-duration: 5.8s; animation-delay: -1.7s; }
  @keyframes museum-glow { from { opacity: 0.45; } to { opacity: 1; } }
  .museum-beam { animation: museum-beam 9s ease-in-out infinite alternate; }
  .museum-beam-2 { animation-duration: 11s; animation-delay: -4s; }
  .museum-beam-3 { animation-duration: 8s; animation-delay: -2s; }
  @keyframes museum-beam { from { opacity: 0.25; } to { opacity: 1; } }
  .museum-mote { animation: museum-mote 9s ease-in-out infinite; }
  .museum-mote-1 { animation-duration: 11s; animation-delay: -3s; }
  .museum-mote-2 { animation-duration: 8s; animation-delay: -5s; }
  .museum-mote-3 { animation-duration: 12s; animation-delay: -7s; }
  @keyframes museum-mote { 0%, 100% { transform: translate(0, 0); opacity: 0.1; } 50% { transform: translate(9px, 14px); opacity: 1; } }
  .museum-bubble { transform-box: fill-box; transform-origin: 50% 50%; animation: museum-bubble 3.6s ease-out infinite; }
  .museum-bubble-2 { animation-delay: -1.2s; animation-duration: 4.2s; }
  .museum-bubble-3 { animation-delay: -2.4s; animation-duration: 3.1s; }
  @keyframes museum-bubble { 0% { transform: translateY(8px) scale(0.5); opacity: 0; } 35% { opacity: 1; } 100% { transform: translateY(-16px) scale(1.1); opacity: 0; } }
  .museum-zzz { animation: museum-zzz 4.5s ease-in-out infinite; }
  .museum-zzz-2 { animation-delay: -3s; }
  .museum-zzz-3 { animation-delay: -1.5s; }
  @keyframes museum-zzz { 0% { transform: translate(-3px, 6px); opacity: 0; } 40% { opacity: 1; } 100% { transform: translate(4px, -8px); opacity: 0; } }
}
`;

export default {
  id: ID,
  title: 'Het Museum',
  subtitle: 'Botten, stenen en een dutje',
  thumbColor: '#4f7a6a',
  since: '2027-01-02',
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie: on the whale's back, on the dinosaur's hips, on the mineral cabinet.
  secret: {
    spots: [
      { x: 1128, y: 62, scale: 0.6, rotate: 0, flip: false },
      { x: 934, y: 462, scale: 0.6, rotate: 6, flip: true },
      { x: 1420, y: 411, scale: 0.6, rotate: 0, flip: true },
    ],
  },
};
