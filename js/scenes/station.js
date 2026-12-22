// Het Station — a nostalgic Dutch station hall and platform on a snowy December afternoon.
//
// Generated procedurally like the other scenes: small helpers build SVG strings and a seeded PRNG
// (mulberry32) scatters the clutter, so the markup is identical on every load.
//
// Layout, back to front: winter sky + snowy town → the steel-and-glass arched roof → brick side
// walls → a vintage (unbranded) carriage at the platform → cast-iron columns, garland, hanging
// clock and departures board → ticket counter (left) and lost-property cabinet (right) → the tiled
// platform with luggage trolley, kiosk, coffee cart, benches, trunk, travellers and pigeons.
//
// Camouflage: the lost-property pigeonholes are the main zone. Decoys share colour and size with the
// hidden things but are never a second instance of a hidden kind: no other keys, coins, stamps,
// tickets, watches, umbrellas, gloves, spectacles, whistles, bells, dice, caps, apples, pastries,
// bears, pencils, scissors, horseshoes, mice, stars or red suitcases anywhere. Travellers wear
// knitted hats or brimmed hats and have bare hands for the same reason.

const ID = 'station';

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(20261226);
const r = (a, b) => a + R() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const n = (v) => Math.round(v * 10) / 10;
// Ambient animation: always a NEW classed group, never an element that already has a transform.
const live = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const tr = (x, y, s = 1, rot = 0) => `translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="${tr(x, y, s, rot)}">${inner}</g>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const shadow = (x, y, rx, ry, o = 0.22) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#1c1a22" opacity="${o}"/>`;
const tiny = (x, y, txt, size = 8, col = '#2a2018', weight = 700, anchor = 'middle') =>
  `<text x="${n(x)}" y="${n(y)}" font-family="Verdana, sans-serif" font-size="${size}" font-weight="${weight}" fill="${col}" text-anchor="${anchor}">${txt}</text>`;

const C = {
  green: '#24523f', greenDark: '#132e24', greenLight: '#3c7359', brick: '#a4503a', brickDark: '#6d2f22',
  brass: '#c9a046', brassDark: '#7f5f1e', cream: '#f1e7cf', creamDark: '#cdbd97', blue: '#8fb0cc',
  wood: '#96643a', woodDark: '#5a3a20', woodLight: '#bf8c58', iron: '#3a4148',
};

// ================================================================
// DEFS
// ================================================================
const lin = (name, stops, x2 = 0, y2 = 1) => `<linearGradient id="${ID}-${name}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const defs = [
  lin('sky', [[0, '#5f7fa6'], [0.55, '#9db8d2'], [1, '#e4ecf3']]),
  lin('brass', [[0, '#f3d98a'], [0.5, '#c9a046'], [1, '#85631c']], 1, 1),
  lin('silver', [[0, '#f4f6f8'], [0.5, '#b4bdc5'], [1, '#737d86']], 1, 1),
  lin('glass', [[0, '#cfe2ee'], [0.45, '#54748c'], [1, '#2a4054']], 1, 1),
  lin('floor', [[0, '#8d8580'], [1, '#b3a596']]),
  lin('train', [[0, '#2f6a50'], [0.6, '#234f3d'], [1, '#183a2c']]),
  lin('shade', [[0, '#1c1420', 0.4], [1, '#1c1420', 0]]),
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffe7a0" stop-opacity="0.75"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>`,
  `<pattern id="${ID}-brick" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#c49b86"/><rect x="1" y="1" width="18" height="8" fill="#a4503a"/><rect x="21" y="1" width="18" height="8" fill="#94422f"/><rect x="-9" y="11" width="18" height="8" fill="#9c4834"/><rect x="11" y="11" width="18" height="8" fill="#ad5a41"/><rect x="31" y="11" width="18" height="8" fill="#9c4834"/></pattern>`,
  `<pattern id="${ID}-wicker" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="#b98c52"/><path d="M0 4 Q3 0 6 4 T12 4" fill="none" stroke="#7d582e" stroke-width="1.6"/></pattern>`,
  `<pattern id="${ID}-tweed" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#7b6a55"/><path d="M0 7 L7 0 M-1 1 L1 -1" stroke="#a5957a" stroke-width="1.2"/></pattern>`,
].join('');

// ================================================================
// SHARED DRAWING HELPERS
// ================================================================
// a suitcase standing on its bottom edge at (x, y): straps, corner caps, handle, a round sticker
function suitcase(x, y, w, h, col, dark, o = {}) {
  let g = '';
  if (o.handle !== false) g += path(`M${n(x + w / 2 - 15)} ${n(y - h)} q0 -11 8 -11 h14 q8 0 8 11`, 'none', '#2e2016', 4);
  g += rect(x, y - h, w, h, col, dark, 2.6, 7);
  g += rect(x + 2, y - h + 4, w - 4, 5, '#ffffff', null, 0, 2, ' opacity="0.18"');
  [0.2, 0.74].forEach((f) => { g += rect(x + w * f, y - h, w * 0.07, h, dark, null, 0, 0, ' opacity="0.75"') + rect(x + w * f - 1, y - h * 0.55, w * 0.07 + 2, 7, `url(#${ID}-brass)`, '#6a4a10', 1); });
  [[x, y - h], [x + w - 11, y - h], [x, y - 11], [x + w - 11, y - 11]].forEach(([cx, cy]) => { g += rect(cx, cy, 11, 11, '#8a6a3a', '#3e2a14', 1.2, 3); });
  if (o.sticker) g += circ(x + w * 0.47, y - h * 0.45, Math.min(11, h * 0.2), o.sticker, '#f1e7cf', 2) + path(`M${n(x + w * 0.47 - 7)} ${n(y - h * 0.45 + 2)} l5 -6 3 4 3 -3 4 5`, 'none', '#f1e7cf', 1.4);
  return g;
}
function books(x, y, count, maxW = 40) {
  let g = '', yy = y;
  for (let i = 0; i < count; i++) {
    const w = r(maxW * 0.65, maxW), h = r(7, 11), bx = x - w / 2 + r(-3, 3);
    const c = pick(['#7b2f2a', '#2f5d4e', '#8a6a2a', '#33486a', '#b08a58', '#e2d3ae']);
    g += rect(bx, yy - h, w, h, c, '#2a1a12', 1.4, 2) + rect(bx + w - 7, yy - h + 2, 5, h - 4, '#f1e7cf') + rect(bx + 5, yy - h, 2, h, '#e0b25a');
    yy -= h;
  }
  return g;
}
function uprightBooks(x, y, count) {
  let g = '', bx = x;
  for (let i = 0; i < count; i++) {
    const w = r(7, 11), h = r(32, 50), c = pick(['#7b2f2a', '#2f5d4e', '#8a6a2a', '#33486a', '#b08a58', '#d8c69c']);
    g += rect(bx, y - h, w, h, c, '#2a1a12', 1.2, 1) + rect(bx, y - h + 6, w, 3, '#e0b25a') + rect(bx, y - 9, w, 2, '#e0b25a');
    bx += w;
  }
  return g;
}
// brimmed hat resting on its brim
function fedora(x, y, col, band = '#3a2a1e', s = 1) {
  return at(x, y, `<ellipse cx="0" cy="-4" rx="28" ry="6" fill="${col}" stroke="#2a1a12" stroke-width="2"/>` +
    path('M-17 -6 Q-18 -28 -6 -27 Q0 -22 6 -27 Q18 -28 17 -6 Z', col, '#2a1a12', 2) + path('M-17 -12 Q0 -7 17 -12 L17 -6 Q0 -2 -17 -6 Z', band), s);
}
function bottle(x, y, col, h = 44) {
  return path(`M${x - 8} ${y} v${-h * 0.62} q0 -7 5 -9 v${-h * 0.2} h6 v${h * 0.2} q5 2 5 9 v${h * 0.62} Z`, col, '#1f2a22', 1.6) +
    rect(x - 7, y - h * 0.45, 14, h * 0.22, '#f1e7cf') + rect(x - 3.5, y - h - 2, 7, 5, '#b08a58');
}
function tin(x, y, w, h, col) {
  return rect(x - w / 2, y - h, w, h, col, '#2a1a12', 1.8, 3) + rect(x - w / 2 - 2, y - h - 3, w + 4, 6, '#c9c2b0', '#2a1a12', 1.4, 2) +
    rect(x - w / 2 + 3, y - h * 0.65, w - 6, h * 0.35, '#f1e7cf') + circ(x, y - h * 0.48, 3, col);
}
function parcel(x, y, w, h, col = '#b9915f') {
  return rect(x - w / 2, y - h, w, h, col, '#6e4e28', 1.8, 2) + path(`M${x} ${y - h} V${y} M${x - w / 2} ${y - h / 2} H${x + w / 2}`, 'none', '#e8dcc0', 1.6) +
    path(`M${x} ${y - h} q-8 -9 -10 -2 q4 3 10 2 q8 -9 10 -2 q-4 3 -10 2`, 'none', '#e8dcc0', 1.6);
}
function boot(x, y, col, flip = 1) {
  return at(x, y, `<g transform="scale(${flip} 1)">${path('M-14 0 V-38 H4 V-16 Q18 -14 20 -6 V0 Z', col, '#1f140c', 2)}${path('M-14 -3 H20', 'none', '#1f140c', 3)}${path('M-6 -32 l8 5 M-6 -24 l8 5 M-6 -16 l8 4', 'none', '#d8c69c', 1.4)}${rect(-15, -42, 20, 6, '#d9cfb8', '#6e5a40', 1.2, 3)}</g>`);
}
function camera(x, y) {
  return rect(x - 20, y - 26, 40, 26, '#2c2b30', '#111', 2, 4) + rect(x - 20, y - 26, 40, 7, `url(#${ID}-silver)`, '#444', 1) + rect(x - 8, y - 32, 16, 7, '#2c2b30', '#111', 1.4) +
    circ(x, y - 10, 10, `url(#${ID}-silver)`, '#333', 1.6) + circ(x, y - 10, 6, `url(#${ID}-glass)`, '#111', 1.4);
}
function radio(x, y) {
  return rect(x - 27, y - 36, 54, 36, C.wood, C.woodDark, 2.2, 10) + rect(x - 20, y - 29, 24, 20, `url(#${ID}-tweed)`, C.woodDark, 1.4, 3) +
    rect(x + 8, y - 29, 13, 9, '#f1e7cf', C.woodDark, 1) + circ(x + 11, y - 12, 3.6, '#e2d3ae', C.woodDark, 1) + circ(x + 19, y - 12, 3, '#e2d3ae', C.woodDark, 1);
}
function thermos(x, y, col) {
  return rect(x - 9, y - 42, 18, 42, col, '#1f140c', 1.8, 5) + rect(x - 7, y - 52, 14, 12, `url(#${ID}-silver)`, '#555', 1.4, 3) + rect(x - 9, y - 30, 18, 4, '#f1e7cf') + rect(x - 9, y - 11, 18, 4, '#f1e7cf');
}
function vase(x, y, col) {
  return path(`M${x - 8} ${y} Q${x - 22} ${y - 18} ${x - 6} ${y - 32} V${y - 40} H${x + 6} V${y - 32} Q${x + 22} ${y - 18} ${x + 8} ${y} Z`, col, '#1f2a3a', 1.8) + path(`M${x - 11} ${y - 18} Q${x} ${y - 12} ${x + 11} ${y - 18}`, 'none', '#f1e7cf', 2);
}
function yarnBall(x, y, rr, col) {
  return circ(x, y - rr, rr, col, '#3a2418', 1.8) + path(`M${x - rr + 3} ${y - rr - 3} Q${x} ${y - rr + 8} ${x + rr - 3} ${y - rr - 2} M${x - rr + 4} ${y - rr + 5} Q${x} ${y - rr - 9} ${x + rr - 5} ${y - rr + 7}`, 'none', '#ffffff', 1.3, ' opacity="0.5"');
}
function scarfFold(x, y, c1, c2, w = 44) {
  let g = rect(x - w / 2, y - 16, w, 16, c1, '#2a1a12', 1.6, 6);
  for (let i = 0; i < 4; i++) g += rect(x - w / 2 + 6 + i * (w - 14) / 4, y - 15, 5, 14, c2);
  for (let i = 0; i < 4; i++) g += path(`M${x + w / 2} ${y - 13 + i * 3.5} h6`, 'none', c1, 2);
  return g;
}
function lantern(x, y) {
  return path(`M${x - 9} ${y - 36} q9 -16 18 0`, 'none', '#2b2b2b', 2.4) + rect(x - 12, y - 36, 24, 6, C.iron, '#15181b', 1.4) + rect(x - 10, y - 30, 20, 24, '#f4dd9a', C.iron, 2.4) +
    path(`M${x} ${y - 30} V${y - 6}`, 'none', C.iron, 2) + rect(x - 13, y - 7, 26, 7, C.iron, '#15181b', 1.4, 2);
}
function bag(x, y, col, w = 44, h = 30) {
  return path(`M${x - w * 0.22} ${y - h} q0 -14 ${w * 0.22} -14 q${w * 0.22} 0 ${w * 0.22} 14`, 'none', '#2e2016', 3.4) +
    path(`M${x - w / 2} ${y} L${x - w * 0.42} ${y - h} H${x + w * 0.42} L${x + w / 2} ${y} Z`, col, '#2a1a12', 2) + rect(x - 5, y - h - 1, 10, 9, `url(#${ID}-brass)`, '#6a4a10', 1, 2);
}
function toyLoco(x, y) {
  return rect(x - 22, y - 22, 28, 14, '#2f5d7a', '#14283a', 1.8, 5) + rect(x + 4, y - 30, 18, 22, C.green, C.greenDark, 1.8, 2) + rect(x + 8, y - 26, 9, 8, '#f1e7cf') +
    rect(x - 17, y - 31, 7, 10, '#2c2b30') + rect(x - 24, y - 10, 48, 5, C.brick, C.brickDark, 1.2) + [-15, 0, 15].map((d) => circ(x + d, y - 5, 5, '#2c2b30', '#c9a046', 1.6)).join('');
}
function cup(x, y, col = '#f6f1e4') {
  return path(`M${x - 8} ${y - 15} L${x - 6} ${y} H${x + 6} L${x + 8} ${y - 15} Z`, col, '#6e5a40', 1.6) + rect(x - 9, y - 18, 18, 5, '#8a6a46', '#4a3420', 1, 2) + rect(x - 7, y - 10, 14, 5, C.green);
}
function paper(x, y, w, h, rot, title) {
  let g = rect(-w / 2, -h / 2, w, h, '#eee8da', '#8a8070', 1.4, 1) + tiny(0, -h / 2 + 8, title, 6.5);
  for (let i = 0; i < 3; i++) g += path(`M${-w / 2 + 4} ${-h / 2 + 13 + i * 5} H${w / 2 - 4}`, 'none', '#8a8578', 1.4);
  return at(x, y, g, 1, rot);
}
function leafy(x, y, count, spread, cols = ['#2f6a44', '#3f8458', '#245237']) {
  let g = '';
  for (let i = 0; i < count; i++) {
    const lx = x + r(-spread, spread), ly = y + r(-spread * 0.6, spread * 0.6), a = r(0, 360);
    g += `<ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(r(6, 10))}" ry="${n(r(2.6, 4.2))}" transform="rotate(${n(a)} ${n(lx)} ${n(ly)})" fill="${pick(cols)}"/>`;
  }
  return g;
}

// ================================================================
// BACKGROUND
// ================================================================
const B = [];

// --- winter sky and the snowy town beyond the platform ---
B.push(rect(0, 0, 1600, 700, `url(#${ID}-sky)`));
[[420, 110], [640, 70], [1010, 100], [1190, 60], [230, 90]].forEach(([x, y]) => {
  B.push(`<g fill="#eef3f8" opacity="0.6"><ellipse cx="${x}" cy="${y}" rx="80" ry="18"/><ellipse cx="${x + 30}" cy="${y - 12}" rx="46" ry="18"/><ellipse cx="${x - 30}" cy="${y - 7}" rx="36" ry="14"/></g>`);
});
// far houses with snow on their roofs
for (let x = 290; x < 1200; x += r(46, 64)) {
  const w = r(40, 58), top = r(255, 300), col = pick(['#8a6a72', '#7a7f96', '#9a7060', '#6f8088']);
  B.push(rect(x, top, w, 400 - top, col));
  B.push(path(`M${n(x - 4)} ${n(top + 2)} L${n(x + w / 2)} ${n(top - r(20, 30))} L${n(x + w + 4)} ${n(top + 2)} Z`, '#eef4fa', '#a8bccf', 1.6));
  for (let wy = top + 12; wy < 344; wy += 18) for (let wx = x + 8; wx < x + w - 10; wx += 15) B.push(rect(wx, wy, 7, 10, R() < 0.5 ? '#f6d88a' : '#44566e'));
}
// bare winter trees
for (const tx of [352, 520, 668, 884, 1138]) {
  let d = `M${tx} 368 V${300}`;
  for (let i = 0; i < 7; i++) { const sy = 340 - i * 7, dir = i % 2 ? 1 : -1; d += ` M${tx} ${sy} q${dir * 10} -6 ${dir * n(r(14, 26))} ${n(-r(16, 30))}`; }
  B.push(path(d, 'none', '#4a4450', 2.6));
}

// --- the arched roof: glass, purlins, ribs, snow ---
{
  const arch = (lift) => `M-60 ${330 + lift * 0.2} Q800 ${-290 + lift} 1660 ${330 + lift * 0.2}`;
  B.push(path(`${arch(0)} V-20 H-60 Z`, '#dbe6ef', null, 0, ' opacity="0.55"'));
  // snow lying on the outer glass
  for (let i = 0; i < 26; i++) {
    const x = r(0, 1600), t = (x + 60) / 1720, ay = 330 - 2 * t * (1 - t) * 620;
    if (ay > 40) B.push(`<ellipse cx="${n(x)}" cy="${n(r(0, ay - 24))}" rx="${n(r(18, 46))}" ry="${n(r(5, 11))}" fill="#f7fbff" opacity="0.75"/>`);
  }
  B.push(path(arch(0) + ' L1660 -20 H-60 Z', 'none', C.greenDark, 1));
  [0, 110, 230].forEach((l, i) => {
    B.push(path(arch(l), 'none', C.greenDark, 12 - i * 2));
    B.push(path(arch(l), 'none', C.greenLight, 3));
  });
  // radial glazing bars
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, x = -60 + 1720 * t, y = 330 - 2 * t * (1 - t) * 620;
    B.push(path(`M${n(x)} ${n(y)} L${n(800 + (x - 800) * 1.45)} ${n(y - 210)}`, 'none', C.green, 3));
  }
  // lattice between the two lower ribs
  let d = '';
  for (let i = 0; i < 44; i++) {
    const t = i / 44, t2 = (i + 0.5) / 44, t3 = (i + 1) / 44;
    const P = (tt, l) => `${n(-60 + 1720 * tt)} ${n((1 - tt) * (1 - tt) * (330 + l * 0.2) + 2 * tt * (1 - tt) * (-290 + l) + tt * tt * (330 + l * 0.2))}`;
    d += `M${P(t, 0)} L${P(t2, 110)} L${P(t3, 0)} `;
  }
  B.push(path(d, 'none', C.green, 2.4));
}

// --- brick side walls ---
function archWindow(x, y, w, h) {
  let g = path(`M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h} Z`, `url(#${ID}-glass)`, C.cream, 6);
  g += path(`M${x + w / 2} ${y} V${y + h} M${x} ${y + w / 2} H${x + w} M${x} ${y + w / 2 + (h - w / 2) / 2} H${x + w} M${x + w / 2} ${y + w / 2} L${x + w * 0.15} ${y + w * 0.15} M${x + w / 2} ${y + w / 2} L${x + w * 0.85} ${y + w * 0.15}`, 'none', C.cream, 2.6);
  g += rect(x - 8, y + h, w + 16, 8, '#eef4fa', C.creamDark, 1.6, 3);
  return g;
}
B.push(path('M0 210 Q150 150 300 186 V740 H0 Z', `url(#${ID}-brick)`, C.brickDark, 3));
B.push(path('M1178 182 Q1400 140 1600 214 V745 H1178 Z', `url(#${ID}-brick)`, C.brickDark, 3));
B.push(path('M0 210 Q150 150 300 186 M1178 182 Q1400 140 1600 214', 'none', C.cream, 9));
B.push(archWindow(34, 204, 66, 118), archWindow(196, 204, 66, 118));
B.push(archWindow(1496, 214, 62, 106));
// round winter poster between the left windows
B.push(rect(114, 236, 68, 90, C.cream, C.brassDark, 4, 3) + rect(120, 242, 56, 60, '#8fb0cc') + path('M120 302 L140 272 L154 290 L164 280 L176 302 Z', '#eef4fa') + circ(162, 258, 8, '#f6d88a') + tiny(148, 316, 'WINTERREIS', 7.5, C.brickDark));

// --- the carriage at the platform ---
{
  let g = '';
  // track bed
  g += rect(300, 610, 890, 64, '#3b3434') + rect(300, 658, 890, 7, `url(#${ID}-silver)`, '#444', 1);
  for (let x = 306; x < 1180; x += 30) g += rect(x, 664, 18, 8, '#5a4030');
  // wheels and springs
  [400, 470, 1000, 1070].forEach((x) => {
    g += circ(x, 636, 27, '#22262a', '#8d979f', 4) + circ(x, 636, 15, '#3a4148', '#565e66', 3) + circ(x, 636, 5, C.brass);
    for (let a = 0; a < 6; a++) g += path(`M${x} 636 l${n(Math.cos(a) * 21)} ${n(Math.sin(a) * 21)}`, 'none', '#565e66', 2);
  });
  g += rect(388, 610, 96, 14, '#2c2f33', '#15181b', 2, 4) + rect(988, 610, 96, 14, '#2c2f33', '#15181b', 2, 4);
  g += rect(560, 614, 180, 30, '#2c2f33', '#15181b', 2, 8) + rect(760, 614, 130, 26, '#33373b', '#15181b', 2, 5);
  // roof
  g += path('M318 392 Q322 354 380 350 H1100 Q1160 354 1166 392 Z', '#8c96a0', '#4a525a', 3);
  g += path('M360 364 H1122', 'none', '#eef4fa', 9) + [430, 560, 690, 820, 950].map((x) => rect(x, 344, 34, 12, '#6d767f', '#3a4248', 1.6, 4) + rect(x - 1, 341, 36, 6, '#eef4fa', null, 0, 3)).join('');
  // body
  g += rect(322, 386, 840, 226, `url(#${ID}-train)`, C.greenDark, 3, 8);
  g += rect(322, 408, 840, 122, C.cream, C.creamDark, 2);
  g += rect(322, 396, 840, 5, C.brass) + rect(322, 534, 840, 6, C.brick) + rect(322, 544, 840, 3, C.brass) + rect(322, 596, 840, 4, C.brass);
  for (let x = 440; x < 1140; x += 118) g += rect(x + 4, 556, 82, 34, 'none', C.brass, 1.8, 4);
  for (let x = 330; x < 1160; x += 14) g += circ(x, 606, 1.6, '#c9a046');
  // windows with curtains, luggage racks and lamps
  for (let i = 0; i < 6; i++) {
    const x = 440 + i * 118;
    g += rect(x - 4, 414, 98, 106, C.wood, C.woodDark, 2.4, 10) + rect(x + 2, 420, 86, 94, '#6e4a34', C.woodDark, 2, 6);
    g += rect(x + 4, 422, 82, 40, '#f6d88a', null, 0, 4, ' opacity="0.3"');
    g += path(`M${x + 3} 421 H${x + 22} Q${x + 18} 460 ${x + 6} 478 Q${x + 12} 500 ${x + 3} 512 Z`, C.brick, C.brickDark, 1.6);
    g += path(`M${x + 87} 421 H${x + 68} Q${x + 72} 460 ${x + 84} 478 Q${x + 78} 500 ${x + 87} 512 Z`, C.brick, C.brickDark, 1.6);
    g += path(`M${x + 14} 456 H${x + 76} M${x + 18} 456 l-4 -8 M${x + 72} 456 l4 -8`, 'none', C.brass, 3);
    g += rect(x - 6, 512, 102, 8, C.woodLight, C.woodDark, 1.8, 3);
  }
  // things in the windows (left free where something may hide)
  g += bag(742, 455, '#6b4a2c', 30, 15) + books(848, 455, 2, 30) + rect(1052, 438, 44, 17, '#b9915f', '#6e4e28', 1.6, 4);
  g += rect(700, 476, 40, 36, '#4a6a8a', null, 0, 8);
  const rider = (x, coat, hat, skin) => path(`M${x - 24} 512 Q${x - 22} 480 ${x} 478 Q${x + 22} 480 ${x + 24} 512 Z`, coat, '#2a1a22', 2) + circ(x, 466, 13, skin, '#6e4030', 1.6) + circ(x - 4, 466, 1.6, '#222') + circ(x + 5, 466, 1.6, '#222') + path(`M${x - 3} 472 q3 2 7 0`, 'none', '#6e3a30', 1.4) + path(hat, C.brick, C.brickDark, 1.6) + path(`M${x - 9} 481 h18 l-3 8 h-6 v14 h-7 v-20 Z`, '#d9b44a', '#8a6a1a', 1.4);
  g += rider(840, '#33486a', 'M826 463 Q828 446 842 447 Q854 449 853 462 Q840 456 826 463 Z', '#f0c4a0');
  g += rider(604, '#6a3a5a', 'M590 462 Q593 447 605 448 Q618 449 618 463 Q604 455 590 462 Z', '#c98c66');
  g += fedora(1074, 498, '#7b6a55', '#3a2a1e', 0.62) + books(1102, 512, 3, 22);
  g += thermos(932, 512, '#3c7359') + books(980, 512, 3, 26);
  g += cup(618, 512) + bottle(536, 512, '#4a7a5a', 30) + vase(1026, 512, '#6a7a5a') + tin(766, 512, 20, 22, '#2f5d7a');
  g += rider(526, '#4a6a4a', 'M512 462 Q514 446 527 447 Q541 448 540 462 Q526 455 512 462 Z', '#f0c4a0');
  // frost creeping into the window corners
  for (let i = 0; i < 6; i++) { const x = 442 + i * 118; g += path(`M${x} 514 q4 -20 16 -10 q6 2 12 10 Z M${x + 86} 514 q-4 -18 -14 -9 q-8 1 -12 9 Z`, '#eef4fa', null, 0, ' opacity="0.75"'); }
  // icicles along the eaves
  for (let x = 330; x < 1160; x += r(14, 30)) g += path(`M${n(x)} 392 l4 ${n(r(6, 15))} l4 ${n(-r(6, 15))} Z`, '#eef6fc', '#a8bccf', 0.8);
  // door at the left end
  g += rect(336, 398, 86, 210, C.green, C.greenDark, 3, 6) + rect(346, 414, 66, 90, `url(#${ID}-glass)`, C.brass, 3.4, 18) + path('M354 480 L396 424', 'none', '#fff', 5, ' opacity="0.3"');
  g += rect(346, 518, 66, 76, 'none', C.brass, 2, 5) + circ(408, 532, 5, `url(#${ID}-brass)`, C.brassDark, 1.4) + path('M330 430 V560 M428 430 V560', 'none', C.brass, 5);
  g += rect(362, 546, 34, 24, C.cream, C.brassDark, 2, 4) + tiny(379, 563, '2', 15, C.greenDark);
  g += rect(326, 610, 110, 9, C.wood, C.woodDark, 1.8, 2) + rect(336, 636, 90, 8, C.wood, C.woodDark, 1.8, 2) + path('M344 619 V636 M418 619 V636', 'none', '#22262a', 4);
  g += rect(440, 604, 700, 9, '#4a3a2a', '#241a12', 1.6, 2);
  // destination board
  g += rect(668, 556, 210, 30, C.cream, C.brassDark, 2.4, 6) + tiny(773, 575, 'UTRECHT · ZWOLLE', 11, C.greenDark);
  B.push(`<g>${g}</g>`);
}

// --- cast-iron columns with brackets ---
function column(x) {
  let g = rect(x - 11, 250, 22, 420, C.green, C.greenDark, 2.4) + rect(x - 6, 252, 5, 414, C.greenLight);
  g += rect(x - 19, 238, 38, 16, C.greenDark, null, 0, 3) + rect(x - 16, 232, 32, 8, C.brass) + rect(x - 18, 650, 36, 26, C.greenDark, '#0c1c16', 2, 4) + rect(x - 14, 344, 28, 7, C.brass);
  for (const d of [-1, 1]) g += path(`M${x + d * 10} 312 Q${x + d * 16} 254 ${x + d * 78} 238 H${x + d * 10} Z`, 'none', C.greenDark, 6) + circ(x + d * 28, 260, 9, 'none', C.greenDark, 3.6);
  return g;
}
B.push(column(312), column(1172));

// --- platform number, departures board, hanging clock ---
B.push(path('M380 150 V236 M424 140 V236', 'none', C.iron, 3) + circ(402, 262, 34, C.cream, C.greenDark, 6) + tiny(402, 259, 'SPOOR', 10, C.greenDark) + tiny(402, 281, '9', 22, C.brickDark, 900));
{
  let g = path('M955 40 V176 M1110 70 V176', 'none', C.iron, 4) + rect(928, 172, 210, 128, '#1c2226', C.brass, 5, 8);
  g += tiny(1033, 193, 'VERTREK', 14, '#f3d98a', 900) + path('M938 200 H1128', 'none', C.brass, 1.6);
  [['16:04', 'AMSTERDAM', '4'], ['16:11', 'DEVENTER', '9'], ['16:26', 'DEN BOSCH', '2'], ['16:39', 'LEEUWARDEN', '7'], ['16:52', 'MAASTRICHT', '1']].forEach(([t, d, s], i) => {
    const y = 216 + i * 18;
    g += rect(936, y - 11, 194, 15, '#2b3338');
    g += live(`station-flip station-flip-${i + 1}`, tiny(942, y, t, 9, '#ffe9a8', 700, 'start') + tiny(982, y, d, 9, '#f6f1e4', 700, 'start') + tiny(1118, y, s, 9, '#9fe0b0'));
  });
  B.push(g);
}
{
  const cx = 790, cy = 190;
  let g = path('M738 -10 V150 M842 -10 V150', 'none', C.iron, 6) + path('M738 70 Q790 30 842 70', 'none', C.iron, 4);
  g += path('M738 150 Q742 176 730 190 M842 150 Q838 176 850 190', 'none', C.greenDark, 8);
  g += circ(cx, cy, 64, C.green, C.greenDark, 4) + circ(cx, cy, 55, C.cream, `url(#${ID}-brass)`, 6);
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 46 : 42; g += path(`M${n(cx + Math.cos(a) * r1)} ${n(cy + Math.sin(a) * r1)} L${n(cx + Math.cos(a) * 50)} ${n(cy + Math.sin(a) * 50)}`, 'none', '#2a2018', i % 5 ? 1 : 3); }
  [['12', 0, -31], ['3', 33, 4], ['6', 0, 38], ['9', -33, 4]].forEach(([t, dx, dy]) => { g += tiny(cx + dx, cy + dy, t, 11, '#2a2018', 900); });
  g += path(`M${cx} ${cy} L${cx - 22} ${cy - 16} M${cx} ${cy} L${cx + 34} ${cy - 12}`, 'none', '#1c1812', 5);
  g += live('station-second', circ(cx, cy, 44, 'none') + path(`M${cx} ${cy + 12} V${cy - 44}`, 'none', C.brick, 2));
  g += circ(cx, cy, 4.6, C.brass, '#5a4010', 1.4);
  // the flat brass cap on top — a fine perch for a magpie
  g += rect(cx - 30, 122, 60, 9, `url(#${ID}-brass)`, C.brassDark, 2, 3) + path(`M${cx - 20} 259 Q${cx} 276 ${cx + 20} 259`, C.green, C.greenDark, 3) + circ(cx, 274, 5, C.brass, C.brassDark, 1.4);
  B.push(g);
}

// --- hanging lamps (their glow breathes) ---
[[474, 232, 140], [640, 214, 128], [268, 368, 0], [1192, 300, 0]].forEach(([x, y, drop], i) => {
  let g = drop ? path(`M${x} ${y - drop} V${y - 24}`, 'none', C.iron, 3) : path(`M${x} ${y - 34} q-4 -14 -20 -12`, 'none', C.iron, 4);
  g += live(`station-glow station-glow-${i + 1}`, circ(x, y, 42, `url(#${ID}-glow)`));
  g += path(`M${x - 17} ${y - 8} Q${x} ${y - 34} ${x + 17} ${y - 8} Z`, C.green, C.greenDark, 2.4) + path(`M${x - 11} ${y - 8} Q${x} ${y + 16} ${x + 11} ${y - 8} Z`, '#fbe6a6', C.brassDark, 1.8) + rect(x - 4, y - 28, 8, 7, C.brass);
  B.push(g);
});

// --- snow drifting past beyond the platform (never over a spot: all spots lie below y 320 or on the clock) ---
for (let i = 0; i < 28; i++) {
  const zone = i < 17 ? [334, 448, 690] : i < 21 ? [180, 862, 915] : [180, 1142, 1166];
  const x = i < 17 ? r(334, 690) : r(zone[1], zone[2]), y = i < 17 ? r(190, 292) : r(96, 250);
  B.push(live(`station-snow station-snow-${(i % 6) + 1}`, circ(x, y, r(2, 3.6), '#ffffff')));
}

// --- Christmas garland, swag by swag between the columns ---
for (let s = 0; s < 6; s++) {
  const x0 = 316 + s * 142.3, x1 = x0 + 142.3, y0 = 310;
  let g = path(`M${x0} ${y0} Q${(x0 + x1) / 2} ${y0 + 54} ${x1} ${y0}`, 'none', '#1f4a32', 9);
  for (let i = 0; i <= 14; i++) { const t = i / 14; g += leafy(x0 + (x1 - x0) * t, y0 + 2 * t * (1 - t) * 54, 5, 7); }
  for (let i = 1; i < 5; i++) { const t = i / 5, bx = x0 + (x1 - x0) * t, by = y0 + 2 * t * (1 - t) * 54 + 5; g += circ(bx, by, 5, i % 2 ? '#c0392b' : '#e0b25a', '#5a2a1a', 1.2) + circ(bx - 1.5, by - 1.5, 1.4, '#fff'); }
  g += path(`M${x0} ${y0} l-10 -9 v16 Z M${x0} ${y0} l10 -9 v16 Z M${x0} ${y0} l-6 20 M${x0} ${y0} l6 20`, '#b83a2e', '#7a2018', 2);
  B.push(live(`station-garland station-garland-${s + 1}`, g));
}

// --- the platform floor ---
{
  let g = rect(0, 672, 1600, 328, `url(#${ID}-floor)`);
  g += rect(300, 672, 890, 12, '#d8d0c0', '#6e655c', 1.6) + rect(300, 690, 890, 7, '#e6c25a');
  let y = 706;
  for (let row = 0; y < 1000; row++) {
    const h = 24 + row * 7;
    for (let x = (row % 2 ? -50 : 0); x < 1600; x += 100 + row * 8) g += rect(x + 1, y + 1, 98 + row * 8, h - 2, pick(['#a89a8c', '#9d9084', '#b0a292', '#958a82', '#a58f80']), null, 0, 2, ' opacity="0.7"');
    y += h;
  }
  for (let i = 0; i < 420; i++) g += circ(r(0, 1600), r(704, 996), r(0.8, 2.2), pick(['#6e655c', '#d8cfc0', '#857a70']), null, 0, ' opacity="0.7"');
  // trodden-in snow and fallen needles
  for (let i = 0; i < 26; i++) g += `<ellipse cx="${n(r(330, 1170))}" cy="${n(r(700, 716))}" rx="${n(r(8, 26))}" ry="${n(r(2, 4))}" fill="#eef4fa" opacity="0.75"/>`;
  for (let i = 0; i < 70; i++) { const x = r(10, 1590), yy = r(720, 992); g += path(`M${n(x)} ${n(yy)} l${n(r(-8, 8))} ${n(r(-4, 4))}`, 'none', pick(['#3f6a44', '#7a5a34', '#c9bfae']), 2); }
  g += rect(0, 672, 300, 60, `url(#${ID}-shade)`) + rect(1178, 672, 422, 60, `url(#${ID}-shade)`);
  B.push(g);
}

// --- ticket counter ---
{
  let g = shadow(156, 736, 156, 12);
  g += rect(14, 366, 278, 368, C.wood, C.woodDark, 3, 4);
  g += path('M6 372 Q150 344 300 372 V382 H6 Z', C.green, C.greenDark, 2.6) + rect(14, 382, 278, 34, C.greenDark, C.brass, 3) + tiny(153, 406, 'PLAATSKAARTEN · LOKET', 14, '#f3d98a', 900);
  // window
  g += path('M62 578 V462 Q62 426 153 426 Q244 426 244 462 V578 Z', '#4a3a34', C.brass, 6);
  g += rect(70, 462, 46, 6, C.woodLight) + rect(190, 462, 46, 6, C.woodLight) + books(86, 462, 2, 26) + tin(214, 462, 18, 20, C.brick) + uprightBooks(72, 540, 3) + rect(68, 540, 36, 5, C.woodLight) + radio(212, 545) + rect(184, 545, 56, 5, C.woodLight);
  // the clerk (bare-headed, no spectacles)
  g += path('M112 578 Q114 528 153 524 Q192 528 194 578 Z', '#33486a', '#1a2a44', 2.4) + path('M141 525 L153 548 L165 525 Z', C.cream) + path('M153 532 l-5 6 5 22 5 -22 Z', C.brick);
  g += circ(153, 500, 24, '#f0c4a0', '#8a5a40', 2) + path('M129 497 Q128 470 155 472 Q180 474 178 500 Q168 484 150 485 Q138 488 129 497 Z', '#8a8078', '#55504a', 1.6);
  g += circ(145, 501, 2.4, '#222') + circ(162, 501, 2.4, '#222') + path('M142 514 q11 8 22 0', 'none', '#8a3a30', 2) + path('M140 510 q13 -6 26 0', 'none', '#8a8078', 3);
  // brass grille
  for (let x = 82; x <= 228; x += 24) g += path(`M${x} ${x < 110 || x > 196 ? 440 : 429} V${x > 110 && x < 196 ? 486 : 540}`, 'none', `#c9a046`, 3);
  g += path('M64 462 Q153 444 242 462', 'none', C.brass, 4);
  // leaflet rack and notice on the side posts
  for (let i = 0; i < 4; i++) g += rect(22, 428 + i * 34, 32, 28, pick(['#f1e7cf', '#8fb0cc', '#d9b44a', '#c97a5a']), C.woodDark, 1.4) + path(`M26 ${436 + i * 34} h24 M26 ${442 + i * 34} h18`, 'none', '#4a3a2a', 1.4) + rect(19, 448 + i * 34, 38, 9, C.woodLight, C.woodDark, 1.4);
  g += rect(252, 430, 34, 46, C.cream, C.brassDark, 2) + tiny(269, 442, 'INFO', 8) + path('M257 450 h24 M257 456 h24 M257 462 h18', 'none', '#4a3a2a', 1.4);
  g += circ(269, 510, 15, C.cream, C.brassDark, 3) + tiny(269, 514, '€', 12, C.greenDark);
  // counter ledge with its clutter
  g += rect(4, 590, 298, 18, C.woodLight, C.woodDark, 2.6, 4) + rect(10, 608, 286, 8, `url(#${ID}-shade)`);
  g += rect(74, 578, 24, 12, '#2c2b30', '#111', 1.4, 2) + path('M80 578 v-8 q6 -8 12 0 v8 Z', C.wood, C.woodDark, 1.6);
  g += paper(152, 586, 44, 9, -2, '') + rect(186, 574, 16, 16, '#24476b', '#111', 1.4, 3) + path('M192 574 Q202 556 220 550 Q214 566 196 576', '#f1e7cf', '#8a8070', 1.4);
  g += cup(232, 590) + books(284, 590, 2, 24);
  // panelled front
  for (let x = 26; x < 270; x += 66) g += rect(x, 624, 54, 94, C.wood, C.woodDark, 2.4, 4) + rect(x + 8, 632, 38, 78, C.woodLight, C.woodDark, 1.4, 3, ' opacity="0.55"');
  g += rect(14, 722, 278, 12, C.woodDark);
  B.push(`<g>${g}</g>`);
}

// --- lost-property cabinet ---
const CAB = { x: 1200, y: 340, cw: 76, rh: 76, cols: 5, rows: 5 };
{
  let g = shadow(1392, 732, 208, 14);
  g += rect(1190, 336, 400, 394, C.wood, C.woodDark, 3, 4) + rect(1184, 330, 412, 14, C.woodLight, C.woodDark, 2.4, 3);
  g += path('M1270 250 V236 M1440 250 V236', 'none', C.iron, 3) + rect(1250, 250, 210, 34, C.greenDark, C.brass, 3, 4) + tiny(1355, 272, 'GEVONDEN VOORWERPEN', 12.5, '#f3d98a', 900);
  // [column,row] of the holes something may hide in get only a slim neighbour and a backdrop
  const hide = new Set(['3,1', '1,2', '4,3', '2,3', '0,1', '3,4', '2,0', '0,3', '4,4', '1,4', '2,2', '3,0', '4,0', '1,0', '3,3', '4,1']);
  const fill = {
    '0,0': (cx, f) => fedora(cx, f, '#6b5340'),
    '0,2': (cx, f) => radio(cx, f),
    '0,4': (cx, f) => boot(cx - 14, f, '#5a3a24') + boot(cx + 14, f, '#5a3a24'),
    '1,1': (cx, f) => camera(cx - 8, f) + tin(cx + 23, f, 18, 30, '#2f5d7a'),
    '1,3': (cx, f) => toyLoco(cx, f),
    '2,1': (cx, f) => parcel(cx - 8, f, 44, 26) + parcel(cx - 4, f - 26, 30, 18, '#d8c69c') + bottle(cx + 25, f, '#4a7a5a', 38),
    '2,4': (cx, f) => bag(cx, f, '#6b4a2c', 54, 36),
    '3,2': (cx, f) => lantern(cx - 14, f) + thermos(cx + 17, f, C.brick),
    '4,2': (cx, f) => vase(cx - 12, f, '#3a5a8a') + yarnBall(cx + 20, f, 13, '#d9b44a'),
  };
  let holeNo = 0;
  for (let c = 0; c < CAB.cols; c++) for (let ro = 0; ro < CAB.rows; ro++) {
    const x = CAB.x + c * CAB.cw, y = CAB.y + 6 + ro * CAB.rh, cx = x + CAB.cw / 2, f = CAB.y + (ro + 1) * CAB.rh - 4, key = `${c},${ro}`;
    g += rect(x + 3, y, CAB.cw - 6, CAB.rh - 10, '#4a3020', C.woodDark, 2) + rect(x + 5, y + 2, CAB.cw - 10, 14, '#1c100a', null, 0, 0, ' opacity="0.45"');
    g += rect(x + 5, f - 12, CAB.cw - 10, 12, '#6e4a2c');
    if (hide.has(key)) {
      const k = holeNo % 8;
      // backdrop, low contrast on purpose
      if (k === 0) g += at(cx + 8, f - 30, circ(0, 0, 25, '#8a6a46', '#5a4028', 3) + circ(0, 0, 18, '#c9b488', '#b08a58', 2) + path('M0 -14 V0 L9 6', 'none', '#6a5030', 2));
      else if (k === 1) g += uprightBooks(cx - 6, f, 4);
      else if (k === 2) g += rect(cx - 20, f - 42, 52, 42, `url(#${ID}-wicker)`, '#6b4a24', 2, 5) + rect(cx - 23, f - 48, 58, 9, '#b98c52', '#6b4a24', 1.6, 4);
      else if (k === 3) g += path(`M${cx - 22} ${f - 56} Q${cx + 10} ${f - 66} ${cx + 30} ${f - 50} L${cx + 26} ${f} H${cx - 14} Z`, '#7a4a4a', '#4a2a2a', 2) + path(`M${cx - 12} ${f - 50} L${cx - 6} ${f - 4} M${cx + 10} ${f - 56} L${cx + 12} ${f - 4}`, 'none', '#b07a5a', 3);
      else if (k === 4) g += suitcase(cx + 10, f, 46, 36, '#8a7a5a', '#4a3a24');
      else if (k === 5) g += at(cx + 6, f - 6, rect(-28, -40, 58, 14, '#c9b488', '#7a643a', 1.6, 7) + rect(-24, -26, 52, 13, '#b39a6a', '#7a643a', 1.6, 6), 1, -8);
      else if (k === 6) g += rect(cx - 14, f - 50, 44, 50, '#8a6a2a', '#4a3410', 2.4, 3) + rect(cx - 8, f - 44, 32, 38, '#8fb0cc') + path(`M${cx - 8} ${f - 14} L${cx + 6} ${f - 30} L${cx + 24} ${f - 12} V${f - 6} H${cx - 8} Z`, '#5a8a5a');
      else g += path(`M${cx - 16} ${f} V${f - 30} q0 -26 24 -26 q24 0 24 26 V${f} Z`, 'none', '#b08a3a', 2.4) + [0, 1, 2, 3, 4].map((i) => path(`M${cx - 8 + i * 8} ${f - (i === 2 ? 55 : i % 2 ? 52 : 44)} V${f}`, 'none', '#b08a3a', 1.6)).join('') + rect(cx - 18, f - 6, 52, 6, '#8a6a2a', '#4a3410', 1.4);
      // slim neighbour on the left
      const q = (holeNo * 5 + 2) % 8, sx = x + 14;
      g += q === 0 ? bottle(sx, f, '#6a4a2a', 46) : q === 1 ? thermos(sx, f, '#3c7359') : q === 2 ? uprightBooks(x + 6, f, 2) : q === 3 ? tin(sx, f, 17, 34, C.brickDark) : q === 4 ? boot(sx, f, '#3a2a22') : q === 5 ? yarnBall(sx, f, 9, '#8a5a7a') + yarnBall(sx, f - 17, 7, '#c9a046') : q === 6 ? vase(sx, f, '#6a7a5a') : books(sx + 1, f, 4, 22);
      holeNo++;
    } else g += fill[key](cx, f);
    g += rect(x, f, CAB.cw, 8, C.woodLight, C.woodDark, 1.6);
    // tiny hanging number tags
    if ((c + ro) % 2 === 0) g += path(`M${x + 62} ${f + 6} v3`, 'none', '#3a2a1a', 1) + rect(x + 55, f + 8, 14, 9, C.cream, '#7a6a52', 1, 2) + tiny(x + 62, f + 15, String(12 + c * 7 + ro), 6);
  }
  // on top of the cabinet
  g += tin(1214, 330, 26, 30, C.green) + books(1258, 330, 3, 42) + vase(1304, 330, C.brick) + parcel(1414, 330, 44, 28) + yarnBall(1455, 330, 12, C.brick) + fedora(1500, 330, '#4a5a6a');
  g += rect(1190, 718, 400, 14, C.woodDark) + rect(1196, 732, 16, 14, C.woodDark) + rect(1568, 732, 16, 14, C.woodDark);
  B.push(`<g>${g}</g>`);
}

// --- travellers ---
function traveller(x, feet, coat, coatDark, hatCol, scarf, skin, o = {}) {
  let g = shadow(x, feet, 40, 8, 0.3);
  g += rect(x - 17, feet - 62, 13, 60, '#3a3440', '#221e28', 1.6) + rect(x + 4, feet - 62, 13, 60, '#3a3440', '#221e28', 1.6);
  g += rect(x - 22, feet - 8, 20, 9, '#2a1a12', null, 0, 4) + rect(x + 2, feet - 8, 20, 9, '#2a1a12', null, 0, 4);
  g += path(`M${x - 32} ${feet - 45} L${x - 23} ${feet - 142} Q${x} ${feet - 158} ${x + 23} ${feet - 142} L${x + 32} ${feet - 45} Z`, coat, coatDark, 2.6);
  g += path(`M${x} ${feet - 130} V${feet - 46}`, 'none', coatDark, 2) + [0, 1, 2].map((i) => circ(x + 7, feet - 112 + i * 24, 3, coatDark)).join('');
  g += path(`M${x - 22} ${feet - 138} Q${x - 36} ${feet - 108} ${x - 30} ${feet - 82} M${x + 22} ${feet - 138} Q${x + 36} ${feet - 108} ${x + 30} ${feet - 82}`, 'none', coat, 13);
  g += circ(x - 30, feet - 76, 7, skin, '#8a5a40', 1.4) + circ(x + 30, feet - 76, 7, skin, '#8a5a40', 1.4);
  g += circ(x, feet - 168, 22, skin, '#8a5a40', 2) + circ(x - 8, feet - 168, 2.4, '#222') + circ(x + 8, feet - 168, 2.4, '#222') + path(`M${x - 6} ${feet - 157} q6 5 12 0`, 'none', '#8a3a30', 1.8);
  g += rect(x - 20, feet - 152, 40, 13, scarf, '#3a2418', 1.6, 6) + path(`M${x + 6} ${feet - 142} l18 4 l-6 48 l-16 -3 Z`, scarf, '#3a2418', 1.6) + path(`M${x + 6} ${feet - 126} l15 3 M${x + 4} ${feet - 108} l15 3`, 'none', '#f1e7cf', 3);
  if (o.brim) g += fedora(x, feet - 180, hatCol);
  else g += path(`M${x - 23} ${feet - 176} Q${x - 22} ${feet - 204} ${x} ${feet - 204} Q${x + 22} ${feet - 204} ${x + 23} ${feet - 176} Z`, hatCol, '#3a2418', 2) + rect(x - 24, feet - 182, 48, 9, hatCol, '#3a2418', 1.6, 4) + circ(x, feet - 207, 8, '#f1e7cf', '#8a7a5a', 1.4);
  return g;
}
B.push(traveller(372, 752, '#7a3a48', '#4a1a28', '#d9b44a', '#2f5d7a', '#f0c4a0'));
B.push(traveller(1134, 758, '#3f5a6a', '#1f3040', '#5a4434', C.brick, '#c98c66', { brim: true }));
B.push(suitcase(1138, 762, 44, 30, '#5a6a44', '#343f24'));

// --- kiosk with papers and flowers ---
{
  let g = shadow(805, 932, 110, 13);
  g += rect(722, 640, 168, 286, C.green, C.greenDark, 3, 4) + rect(732, 678, 148, 100, '#3a2a28', C.greenDark, 2);
  // shelves of magazines
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const x = 736 + i * 24, y = 684 + row * 36; g += rect(x, y, 20, 28, pick(['#f1e7cf', '#c97a5a', '#8fb0cc', '#d9b44a', '#7aa07a', '#b0708a']), '#2a1a12', 1.4) + rect(x + 3, y + 4, 14, 5, '#f8f4ea') + circ(x + 10, y + 19, 5, '#4a3a4a', null, 0, ' opacity="0.45"'); }
  // vendor's awning and sign
  g += rect(730, 632, 152, 24, C.cream, C.brassDark, 2.4, 4) + tiny(806, 649, 'KIOSK · BLOEMEN', 11, C.greenDark);
  for (let i = 0; i < 8; i++) g += path(`M${718 + i * 22} 656 H${740 + i * 22} V676 q-11 12 -22 0 Z`, i % 2 ? C.cream : C.brick, C.brickDark, 1.6);
  // counter
  g += rect(714, 790, 184, 14, C.woodLight, C.woodDark, 2.4, 3) + rect(722, 804, 168, 122, C.wood, C.woodDark, 2.6);
  g += paper(744, 788, 36, 14, -3, 'NIEUWS') + paper(806, 786, 48, 16, 4, 'DE KRANT') + paper(842, 788, 34, 10, -6, '') + tin(884, 790, 18, 24, C.brick);
  // paper rack on the front
  g += path('M730 812 H880 M730 854 H880', 'none', C.iron, 3);
  ['KRANT', 'WEEKBLAD', 'PUZZELS'].forEach((t, i) => { g += paper(756 + i * 50, 834, 40, 38, r(-3, 3), t); });
  g += rect(730, 848, 150, 8, C.woodDark);
  // flower buckets
  [[742, '#e8a0b0'], [784, '#f1e7cf'], [826, '#d9604a'], [868, '#b090c8']].forEach(([x, col], i) => {
    for (let k = 0; k < 9; k++) { const fx = x + r(-18, 18), fy = r(862, 884); g += path(`M${n(x)} 910 L${n(fx)} ${n(fy)}`, 'none', '#3f7a44', 2.4) + (i === 1 ? circ(fx, fy, 4.6, col, '#a89a78', 1) + circ(fx, fy, 1.6, '#e0b23a') : path(`M${n(fx - 5)} ${n(fy - 7)} L${n(fx - 2)} ${n(fy - 3)} L${n(fx)} ${n(fy - 8)} L${n(fx + 2)} ${n(fy - 3)} L${n(fx + 5)} ${n(fy - 7)} Q${n(fx + 7)} ${n(fy + 4)} ${n(fx)} ${n(fy + 4)} Q${n(fx - 7)} ${n(fy + 4)} ${n(fx - 5)} ${n(fy - 7)} Z`, col, '#6a3a40', 1.2)); }
    g += leafy(x, 898, 9, 16) + path(`M${x - 17} 902 H${x + 17} L${x + 13} 938 H${x - 13} Z`, `url(#${ID}-silver)`, '#4f5a62', 2) + path(`M${x - 16} 912 H${x + 16}`, 'none', '#6d767f', 2);
  });
  B.push(`<g>${g}</g>`);
}

// --- coffee cart ---
{
  let g = shadow(1006, 932, 100, 11);
  g += path('M934 800 V706 M1080 800 V706', 'none', C.iron, 4);
  g += path('M914 712 Q1007 668 1100 712 Z', C.brick, C.brickDark, 2.6);
  for (let i = 0; i < 8; i++) g += path(`M${914 + i * 23.25} 712 h23.25 q-11.6 16 -23.25 0 Z`, i % 2 ? C.cream : C.brick, C.brickDark, 1.4);
  g += rect(962, 728, 90, 20, C.greenDark, C.brass, 2, 4) + tiny(1007, 742, 'KOFFIE', 11, '#f3d98a');
  // urn
  g += rect(958, 748, 42, 50, `url(#${ID}-brass)`, C.brassDark, 2.2, 10) + path('M960 750 Q979 732 998 750', `url(#${ID}-brass)`, C.brassDark, 2) + circ(979, 736, 4, '#3a2a1a') + rect(996, 776, 12, 5, C.brassDark) + path('M968 758 v30', 'none', '#fff', 3, ' opacity="0.45"');
  g += thermos(1075, 798, '#3c7359') + cup(1055, 798) + cup(916, 798) + rect(1004, 794, 50, 5, '#c9c2b0', '#6e655c', 1.2, 2);
  g += rect(904, 798, 206, 13, C.woodLight, C.woodDark, 2.4, 3) + rect(916, 811, 182, 86, C.green, C.greenDark, 2.6, 6);
  g += rect(928, 822, 158, 64, 'none', C.brass, 2.4, 6) + circ(976, 854, 22, C.cream, C.brassDark, 2) + cup(976, 863, '#c97a5a') + tiny(1037, 850, 'warme', 10, C.cream) + tiny(1037, 864, 'chocolade', 10, C.cream);
  for (const x of [942, 1074]) g += circ(x, 906, 24, '#2c2b30', C.brass, 4) + circ(x, 906, 6, C.brass) + path(`M${x - 20} 906 H${x + 20} M${x} 886 V926`, 'none', '#8d979f', 2);
  g += path('M1098 820 L1122 796', 'none', C.woodDark, 7);
  B.push(`<g>${g}</g>`);
  [[972, 722], [988, 716], [1055, 768]].forEach(([x, y], i) => B.push(live(`station-steam station-steam-${i + 1}`, path(`M${x} ${y} q-8 -10 0 -19 q8 -9 0 -19`, 'none', '#ffffff', 4.5, ' opacity="0.75"'))));
}

// --- benches ---
function bench(x, w, seat) {
  let g = shadow(x + w / 2, seat + 80, w / 2 + 16, 11);
  for (const lx of [x + 8, x + w - 8]) g += path(`M${lx} ${seat - 74} V${seat + 6} M${lx} ${seat + 12} q-4 40 -14 66 M${lx} ${seat + 12} q4 40 14 66`, 'none', C.greenDark, 9) + circ(lx, seat + 40, 8, 'none', C.greenDark, 4);
  for (let i = 0; i < 3; i++) g += rect(x - 2, seat - 72 + i * 19, w + 4, 14, C.wood, C.woodDark, 2, 5) + path(`M${x + 20} ${seat - 66 + i * 19} h${r(40, 90)}`, 'none', C.woodLight, 2);
  g += rect(x - 8, seat - 4, w + 16, 15, C.woodLight, C.woodDark, 2.4, 5) + rect(x - 4, seat + 11, w + 8, 8, C.wood, C.woodDark, 1.8, 3);
  return g;
}
B.push(bench(46, 232, 854), bench(1140, 236, 854));
B.push(scarfFold(166, 852, C.greenLight, C.cream, 46) + bag(268, 854, '#7a4a30', 30, 26));
B.push(paper(1224, 848, 44, 9, 3, '') + bag(1362, 852, '#4a5a6a', 34, 28));
// basket under the right bench, a hat box under the left one
B.push(rect(1302, 894, 62, 36, `url(#${ID}-wicker)`, '#6b4a24', 2, 6) + rect(1298, 890, 70, 8, '#b98c52', '#6b4a24', 1.6, 4));
B.push(rect(60, 894, 66, 36, '#8fb0cc', '#3a5a7a', 2, 4) + rect(56, 888, 74, 11, '#c4d6e6', '#3a5a7a', 1.8, 4) + path('M72 899 V930 M92 899 V930 M112 899 V930', 'none', C.cream, 4));

// --- luggage trolley piled with old suitcases ---
{
  let g = shadow(566, 940, 164, 14);
  g += path('M452 892 L432 770 H414', 'none', C.iron, 8) + rect(407, 762, 14, 16, C.woodDark, null, 0, 5);
  g += suitcase(454, 884, 110, 60, '#7a5332', '#4a2e18', { handle: false, sticker: '#2f5d7a' });
  g += suitcase(568, 884, 124, 74, '#3f6a50', '#22402f', { handle: false, sticker: '#d9b44a' });
  g += suitcase(462, 824, 94, 50, '#b09468', '#6e5634', { handle: false });
  g += suitcase(578, 810, 98, 52, '#34486a', '#1c2a44', { handle: false, sticker: '#c97a5a' });
  g += suitcase(470, 774, 70, 34, '#6a5a50', '#3a2e28');
  g += rect(440, 884, 266, 14, C.brick, C.brickDark, 2.6, 4) + path('M708 884 V790', 'none', C.iron, 6) + circ(708, 788, 6, C.brass, C.brassDark, 1.4);
  for (const x of [478, 668]) g += circ(x, 914, 24, '#22262a', '#8d979f', 4) + circ(x, 914, 7, C.brass) + path(`M${x - 19} 914 H${x + 19} M${x} 895 V933`, 'none', '#8d979f', 2);
  B.push(`<g>${g}</g>`);
}

// --- old brass-bound trunk and more luggage in the right corner ---
B.push(shadow(1516, 938, 92, 12) + rect(1440, 804, 152, 130, '#6a3f2c', '#3a2014', 3, 8) + rect(1440, 802, 152, 24, '#7d4c34', '#3a2014', 2.4, 8) +
  [1462, 1562].map((x) => rect(x, 802, 12, 132, `url(#${ID}-brass)`, C.brassDark, 1.6) ).join('') + rect(1504, 820, 24, 18, `url(#${ID}-brass)`, C.brassDark, 1.6, 3) + path('M1482 872 H1550', 'none', '#3a2014', 3));
B.push(suitcase(1536, 802, 56, 36, '#b09468', '#6e5634'));

// --- post bag, milk churn and odds and ends ---
B.push(shadow(352, 850, 36, 8) + path('M322 848 Q316 792 338 776 L366 776 Q390 794 382 848 Z', '#c9b488', '#7a643a', 2.4) + rect(336, 770, 32, 10, '#a8925e', '#7a643a', 1.8, 4) + tiny(352, 818, 'POST', 11, C.brickDark));
B.push(shadow(326, 934, 26, 7) + rect(310, 872, 32, 60, `url(#${ID}-silver)`, '#4f5a62', 2.2, 7) + rect(316, 860, 20, 14, `url(#${ID}-silver)`, '#4f5a62', 2) + rect(312, 854, 28, 9, '#b4bdc5', '#4f5a62', 1.8, 3) + path('M310 890 H342 M310 915 H342', 'none', '#6d767f', 2.4));
// scraps of litter: blank leaflets, pebbles, twigs
for (const [x, y, rot] of [[268, 930, 24], [396, 852, -12], [792, 982, 8], [1020, 952, -30], [1300, 978, 16], [640, 972, -8], [120, 752, 33], [916, 706, -5]]) B.push(at(x, y, rect(-12, -8, 24, 16, pick(['#e8dfc8', '#c4d6e6', '#d9c49a']), '#8a8070', 1.2) + path('M-8 -2 h16 M-8 3 h10', 'none', '#8a8578', 1.2), 1, rot));

// more station life along the front edge
function xmasTree(x, y) {
  let g = shadow(x, y + 2, 46, 8);
  g += path(`M${x - 22} ${y - 28} H${x + 22} L${x + 16} ${y} H${x - 16} Z`, C.brick, C.brickDark, 2.4) + rect(x - 25, y - 33, 50, 8, '#b85f46', C.brickDark, 1.8, 3);
  [[44, 30], [36, 56], [28, 80]].forEach(([w, h]) => { g += path(`M${x - w} ${y - h} L${x} ${y - h - 46} L${x + w} ${y - h} Q${x} ${y - h - 10} ${x - w} ${y - h} Z`, '#2f6444', '#163a28', 2.4); });
  for (let i = 0; i < 12; i++) g += circ(x + r(-26, 26) * (1 - i / 18), y - 36 - i * 6, 3.6, pick(['#c0392b', '#e0b25a', '#8fb0cc']), '#4a2a1a', 1);
  return g;
}
B.push(xmasTree(1318, 992), parcel(1276, 994, 32, 24, '#8a3a32'), parcel(1362, 996, 30, 20, '#3f6a50'));
// a violin case, a sled, bundled newspapers, a carpet bag and two hat boxes
B.push(shadow(662, 990, 70, 8) + at(662, 972, path('M-66 4 Q-70 -16 -40 -16 Q-22 -16 -12 -8 Q4 -20 30 -20 Q62 -18 62 2 Q62 22 30 22 Q4 22 -12 12 Q-22 20 -42 20 Q-64 20 -66 4 Z', '#3a2c28', '#171010', 2.6) + path('M-50 -6 Q-30 -12 -14 -2 M2 -12 Q30 -18 52 -6', 'none', '#6a5448', 2.4) + rect(-10, -14, 8, 30, `url(#${ID}-brass)`, '#6a4a10', 1), 1, -4));
B.push(shadow(988, 990, 66, 7) + path('M930 986 H1030 Q1054 984 1050 964 Q1046 956 1040 964', 'none', C.woodDark, 6) + path('M948 986 V968 M1012 986 V968', 'none', C.woodDark, 6) + [0, 1, 2].map((i) => rect(934, 952 + i * 6, 96, 5, C.woodLight, C.woodDark, 1.4, 2)).join('') + path('M934 956 Q900 950 908 980', 'none', '#b83a2e', 2.6));
B.push(shadow(1138, 994, 46, 6) + [0, 1, 2, 3].map((i) => rect(1100 + (i % 2) * 5, 982 - i * 9, 72, 10, '#e8e1d0', '#8a8070', 1.4, 2) + path(`M${1110 + (i % 2) * 5} ${987 - i * 9} h40`, 'none', '#8a8578', 1.2)).join('') + path('M1136 954 V992', 'none', '#7a4a24', 3));
B.push(shadow(822, 992, 44, 7) + bag(822, 990, '#4a5a5e', 76, 46) + path('M794 966 h56 M790 978 h64', 'none', '#d9b44a', 3, ' opacity="0.7"'));
B.push(shadow(1388, 902, 34, 6) + rect(1356, 866, 62, 34, '#d8b0a0', '#8a5a4a', 2, 4) + rect(1352, 860, 70, 11, '#e8c8b8', '#8a5a4a', 1.8, 4) + rect(1364, 836, 46, 26, C.greenLight, C.greenDark, 2, 4) + rect(1360, 830, 54, 10, '#5a9372', C.greenDark, 1.6, 4));
for (const [x, y] of [[20, 962], [430, 984], [872, 966], [250, 760], [1060, 986], [544, 992], [746, 996], [1210, 996]]) B.push(leafy(x, y, 5, 10, ['#7a5a34', '#9a6a34', '#5a6a3a', '#b08a48']));
B.push(leafy(30, 990, 30, 26) + leafy(1580, 990, 30, 24));

// --- pigeons ---
function pigeon(x, y, f = 1) {
  return shadow(x, y + 2, 26, 5) + at(x, y, `<g transform="scale(${f} 1)">` +
    path('M-5 -2 v3 M7 -2 v3', 'none', '#c8605a', 3) +
    path('M-32 -8 L-18 -22 Q-2 -30 10 -24 Q12 -40 22 -38 Q32 -35 29 -26 Q28 -6 6 -2 Q-12 0 -20 -8 Z', '#8d97a6', '#4a525e', 2) +
    path('M-18 -20 Q-2 -24 8 -16 Q-4 -6 -20 -12 Z', '#6d7788', '#4a525e', 1.4) + path('M-14 -16 l14 5 M-16 -13 l12 6', 'none', '#2f3440', 2.4) +
    path('M14 -25 q8 4 14 0', 'none', '#5a9a8a', 4) + circ(23, -33, 2.2, '#e8862a') + circ(23, -33, 1, '#111') + path('M30 -33 l8 3 -8 2 Z', '#4a4a50') + `</g>`);
}
[[420, 944, 1], [652, 716, -1], [1128, 898, 1], [1404, 750, -1]].forEach(([x, y, f], i) => B.push(live(`station-pigeon station-pigeon-${i + 1}`, pigeon(x, y, f))));

// ================================================================
// HIDDEN OBJECTS
// ================================================================
const OBJ = {
  treinkaartje: `<g>
    <path d="M-42 -24 H42 V-7 A7 7 0 0 0 42 7 V24 H-42 V7 A7 7 0 0 0 -42 -7 Z" fill="#e8c99a" stroke="#7a5a30" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-34" y="-17" width="68" height="11" fill="#3c7359"/>
    <text x="-6" y="-8" font-family="Verdana, sans-serif" font-size="11" font-weight="900" fill="#f1e7cf" text-anchor="middle">TREIN</text>
    <path d="M-30 3 H6 M-30 12 H-2" stroke="#5a4020" stroke-width="3.4" fill="none"/>
    <path d="M20 -20 V22" stroke="#7a5a30" stroke-width="2" stroke-dasharray="4 4"/>
    <circle cx="31" cy="10" r="5" fill="#5a4028"/>
  </g>`,
  zakhorloge: `<g>
    <path d="M0 -38 Q14 -52 28 -40 Q40 -28 36 -10 Q34 4 44 12" fill="none" stroke="#8a6620" stroke-width="5" stroke-dasharray="6 2"/>
    <circle cx="0" cy="-32" r="8" fill="none" stroke="#c9a046" stroke-width="5"/>
    <rect x="-5" y="-30" width="10" height="9" fill="#c9a046" stroke="#6a4a10" stroke-width="1.6"/>
    <circle cx="0" cy="6" r="29" fill="#d4ab4c" stroke="#6a4a10" stroke-width="3.4"/>
    <circle cx="0" cy="6" r="21" fill="#fbf5e2" stroke="#8a6620" stroke-width="2"/>
    <path d="M0 -12 V-7 M0 19 V24 M-18 6 H-13 M13 6 H18" stroke="#3a2a10" stroke-width="3"/>
    <path d="M0 6 L-9 -2 M0 6 L12 -3" stroke="#1c1408" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="0" cy="6" r="3" fill="#8a3020"/>
  </g>`,
  koffertje: `<g>
    <path d="M-14 -20 q0 -13 8 -13 h12 q8 0 8 13" fill="none" stroke="#4a1a14" stroke-width="6"/>
    <rect x="-40" y="-22" width="80" height="52" rx="8" fill="#d8322a" stroke="#6e130f" stroke-width="3.4"/>
    <path d="M-40 -10 H40" stroke="#8a1a14" stroke-width="2.4"/>
    <path d="M0 -10 L5.6 2 L18 3.6 L9 12 L11.4 25 L0 18.6 L-11.4 25 L-9 12 L-18 3.6 L-5.6 2 Z" fill="#ffd83a" stroke="#8a5a00" stroke-width="2"/>
    <path d="M-40 -13 v-5 q0 -4 6 -4 h6 M40 -13 v-5 q0 -4 -6 -4 h-6 M-40 21 v5 q0 4 6 4 h6 M40 21 v5 q0 4 -6 4 h-6" fill="none" stroke="#f3d98a" stroke-width="4"/>
  </g>`,
  sleutel: `<g>
    <path d="M-12 -4 H42 V4 H36 V16 H28 V8 H22 V13 H15 V4 H-12 Z" fill="#c9a046" stroke="#5f430e" stroke-width="2.8" stroke-linejoin="round"/>
    <circle cx="-26" cy="0" r="16" fill="#c9a046" stroke="#5f430e" stroke-width="2.8"/>
    <circle cx="-26" cy="0" r="7" fill="#4a3018" stroke="#5f430e" stroke-width="2.4"/>
    <path d="M-10 -7 V7" stroke="#5f430e" stroke-width="4"/>
    <path d="M-36 -8 Q-30 -13 -22 -12 M-4 -1 H34" stroke="#f8e6a8" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`,
  paraplu: `<g>
    <path d="M0 -38 V-52 Q0 -62 -9 -61 Q-17 -60 -16 -50" fill="none" stroke="#7a4a20" stroke-width="7" stroke-linecap="round"/>
    <path d="M0 44 V60" stroke="#2a2a30" stroke-width="4" stroke-linecap="round"/>
    <path d="M-4 -38 H4 Q17 -18 11 6 L3 46 H-3 L-11 6 Q-17 -18 -4 -38 Z" fill="#5a3f6a" stroke="#22142c" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M-2 -36 Q-9 -8 -2 42 M4 -34 Q10 -10 3 40" fill="none" stroke="#8a6c9c" stroke-width="2"/>
    <path d="M-13 -4 Q0 2 13 -4" fill="none" stroke="#d9b44a" stroke-width="5"/>
    <circle cx="4" cy="-1" r="3" fill="#f3e2a0"/>
  </g>`,
  postzegel: `<g>
    <path d="M-28 -34 H28 V34 H-28 Z" fill="#fbf7ea" stroke="#fbf7ea" stroke-width="7" stroke-dasharray="0.1 11.2" stroke-linecap="round"/>
    <rect x="-28" y="-34" width="56" height="68" fill="#fbf7ea" stroke="#a89878" stroke-width="1.6"/>
    <rect x="-21" y="-27" width="42" height="48" fill="#8fc0e0" stroke="#3a5a7a" stroke-width="1.6"/>
    <path d="M-21 10 Q0 2 21 10 V21 H-21 Z" fill="#5a9a54"/>
    <path d="M-7 14 L-4 -8 H6 L9 14 Z" fill="#a4503a" stroke="#4a1a10" stroke-width="1.4"/>
    <path d="M-15 -22 L17 6 M17 -22 L-15 6" stroke="#3a2a1a" stroke-width="3.4"/>
    <text x="0" y="31" font-family="Verdana, sans-serif" font-size="10" font-weight="900" fill="#8a2a1a" text-anchor="middle">NL 80</text>
  </g>`,
  munt: `<g>
    <ellipse cx="3" cy="4" rx="28" ry="27" fill="#6a4a10"/>
    <circle cx="0" cy="0" r="27" fill="#dcb24a" stroke="#6a4a10" stroke-width="3"/>
    <circle cx="0" cy="0" r="17" fill="#cdd3d8" stroke="#7a828a" stroke-width="2.4"/>
    <text x="0" y="9" font-family="Verdana, sans-serif" font-size="25" font-weight="900" fill="#4a525a" text-anchor="middle">1</text>
    <circle cx="0" cy="0" r="22" fill="none" stroke="#8a6620" stroke-width="2" stroke-dasharray="2 5"/>
    <path d="M-20 -10 Q-13 -22 0 -23" fill="none" stroke="#fff3c0" stroke-width="3" stroke-linecap="round"/>
  </g>`,
  handschoen: `<g>
    <path d="M-20 24 L-22 2 L-38 -12 Q-42 -22 -33 -23 L-22 -14 L-22 -36 Q-18 -43 -12 -37 L-10 -14 L-8 -44 Q-3 -50 2 -44 L3 -14 L7 -41 Q13 -46 16 -40 L15 -11 L20 -30 Q27 -34 28 -26 L23 4 L20 24 Z" fill="#b9652c" stroke="#5a2a0c" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-22" y="23" width="44" height="18" rx="4" fill="#e8d2a0" stroke="#5a2a0c" stroke-width="2.6"/>
    <path d="M-14 26 V38 M-5 26 V38 M4 26 V38 M13 26 V38" stroke="#b08a50" stroke-width="3"/>
    <path d="M-12 -4 V14 M0 -6 V14 M11 -4 V14" stroke="#e0a060" stroke-width="2.4" stroke-dasharray="4 4"/>
  </g>`,
  bril: `<g>
    <path d="M-48 -4 Q-52 -20 -36 -18 M48 -4 Q52 -20 36 -18" fill="none" stroke="#3a2410" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-25" cy="0" r="20" fill="#d8ecf6" fill-opacity="0.55" stroke="#3a2410" stroke-width="5"/>
    <circle cx="25" cy="0" r="20" fill="#d8ecf6" fill-opacity="0.55" stroke="#3a2410" stroke-width="5"/>
    <path d="M-6 -4 Q0 -12 6 -4" fill="none" stroke="#3a2410" stroke-width="4.4"/>
    <circle cx="-25" cy="0" r="17" fill="none" stroke="#e0b25a" stroke-width="2"/><circle cx="25" cy="0" r="17" fill="none" stroke="#e0b25a" stroke-width="2"/>
    <path d="M-36 -6 Q-31 -13 -23 -13 M14 -6 Q19 -13 27 -13" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  </g>`,
  fluitje: `<g>
    <path d="M-30 -8 Q-48 -28 -26 -32 Q-6 -34 -14 -16" fill="none" stroke="#a4302a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-27" cy="-10" r="7" fill="none" stroke="#8d979f" stroke-width="3.4"/>
    <path d="M-8 -14 H42 V1 H20 Q18 24 -4 22 Q-26 20 -24 2 Q-23 -14 -8 -14 Z" fill="url(#${ID}-silver)" stroke="#3a4248" stroke-width="3" stroke-linejoin="round"/>
    <rect x="1" y="-13" width="13" height="6" fill="#2a2e32"/>
    <circle cx="-4" cy="6" r="8" fill="#b4bdc5" stroke="#565e66" stroke-width="2.2"/>
    <path d="M18 -8 H38" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  </g>`,
  croissant: `<g>
    <path d="M-44 14 Q-40 -20 0 -24 Q40 -20 44 14 Q34 16 26 6 Q14 -6 0 -6 Q-14 -6 -26 6 Q-34 16 -44 14 Z" fill="#dd9a3e" stroke="#7a4410" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-28 -13 Q-22 -4 -22 2 M-10 -22 Q-12 -12 -8 -7 M10 -22 Q12 -12 8 -7 M28 -13 Q22 -4 22 2" fill="none" stroke="#8a4a10" stroke-width="3"/>
    <path d="M-34 -6 Q-26 -16 -16 -17 M-4 -18 H5 M16 -17 Q28 -13 33 -5" fill="none" stroke="#f8cc78" stroke-width="3.4" stroke-linecap="round"/>
  </g>`,
  muis: `<g>
    <path d="M-22 8 Q-36 12 -42 2 Q-46 -8 -38 -12" fill="none" stroke="#c98088" stroke-width="3" stroke-linecap="round"/>
    <path d="M-24 8 Q-28 -10 -8 -14 Q10 -16 20 -6 Q30 2 30 6 Q22 11 10 11 L-20 11 Q-24 11 -24 8 Z" fill="#94908e" stroke="#45403e" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="5" cy="-14" r="9" fill="#94908e" stroke="#45403e" stroke-width="2.4"/><circle cx="5" cy="-14" r="5" fill="#eaa4ae"/>
    <circle cx="18" cy="-3" r="2.6" fill="#111"/><circle cx="30" cy="5" r="2.8" fill="#d9707e"/>
    <path d="M27 3 L40 -2 M27 6 L40 8" stroke="#45403e" stroke-width="1.2"/>
  </g>`,
  potlood: `<g>
    <rect x="-44" y="-8" width="72" height="16" fill="#eab62e" stroke="#7a5608" stroke-width="2.4"/>
    <path d="M-42 -3 H27 M-42 3 H27" stroke="#c8900c" stroke-width="1.8"/>
    <path d="M28 -8 L52 0 L28 8 Z" fill="#e8c89a" stroke="#7a5608" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M43 -3 L53 0 L43 3 Z" fill="#2a2420"/>
    <rect x="-52" y="-8" width="10" height="16" fill="#aab2ba" stroke="#4a525a" stroke-width="2"/>
    <rect x="-60" y="-8" width="9" height="16" rx="4" fill="#e08890" stroke="#8a3a44" stroke-width="2"/>
  </g>`,
  schaar: `<g>
    <path d="M-4 -4 L46 12 L47 6 L4 -8 Z" fill="url(#${ID}-silver)" stroke="#3a4248" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-4 4 L46 -14 L47 -8 L4 8 Z" fill="url(#${ID}-silver)" stroke="#3a4248" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-2 -4 L-18 -11 M-2 4 L-18 11" stroke="#1f2a44" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="-27" cy="-15" rx="12" ry="10" fill="none" stroke="#1f2a44" stroke-width="7"/>
    <ellipse cx="-27" cy="15" rx="12" ry="10" fill="none" stroke="#1f2a44" stroke-width="7"/>
    <circle cx="1" cy="0" r="3.6" fill="#c9a046" stroke="#3a4248" stroke-width="1.4"/>
  </g>`,
  dobbelsteen: `<g>
    <path d="M0 -24 L22 -12 L0 0 L-22 -12 Z" fill="#fffdf4" stroke="#5c5448" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-22 -12 L0 0 V24 L-22 12 Z" fill="#ece4d0" stroke="#5c5448" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M22 -12 L0 0 V24 L22 12 Z" fill="#d2c8b0" stroke="#5c5448" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse cx="0" cy="-12" rx="5" ry="3" fill="#b02a20"/>
    <g fill="#1c1a18"><ellipse cx="-15" cy="-2" rx="2.8" ry="3.4"/><ellipse cx="-7" cy="12" rx="2.8" ry="3.4"/><ellipse cx="6" cy="-4" rx="2.8" ry="3.4"/><ellipse cx="11" cy="6" rx="2.8" ry="3.4"/><ellipse cx="16" cy="16" rx="2.8" ry="3.4"/></g>
  </g>`,
  teddybeer: `<g>
    <ellipse cx="-22" cy="34" rx="14" ry="10" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/><ellipse cx="22" cy="34" rx="14" ry="10" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/>
    <ellipse cx="0" cy="18" rx="22" ry="24" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/>
    <path d="M-16 6 Q-36 12 -28 26 Q-18 26 -14 16 M16 6 Q36 12 28 26 Q18 26 14 16" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/>
    <circle cx="-18" cy="-34" r="10" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/><circle cx="18" cy="-34" r="10" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/>
    <circle cx="-18" cy="-34" r="4.6" fill="#e0b888"/><circle cx="18" cy="-34" r="4.6" fill="#e0b888"/>
    <circle cx="0" cy="-17" r="22" fill="#b07a44" stroke="#5a3414" stroke-width="2.6"/>
    <ellipse cx="0" cy="-9" rx="11" ry="9" fill="#e8c89c"/>
    <circle cx="-9" cy="-21" r="3" fill="#1c1008"/><circle cx="9" cy="-21" r="3" fill="#1c1008"/><ellipse cx="0" cy="-13" rx="4.4" ry="3.2" fill="#1c1008"/><path d="M0 -10 V-6 M-4 -4 Q0 -2 4 -4" fill="none" stroke="#1c1008" stroke-width="1.6"/>
    <path d="M0 4 L-12 -1 V11 Z M0 4 L12 -1 V11 Z" fill="#2f5d7a" stroke="#14283a" stroke-width="1.8"/>
    <ellipse cx="0" cy="23" rx="11" ry="13" fill="#d8a870"/>
  </g>`,
  pet: `<g>
    <path d="M-40 6 Q-42 -20 -8 -24 Q28 -26 36 -2 L36 8 Q0 16 -40 6 Z" fill="url(#${ID}-tweed)" stroke="#2e2418" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M24 4 Q46 0 54 12 Q42 20 16 12 Z" fill="#5a4a38" stroke="#2e2418" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-40 4 Q-2 14 36 6" fill="none" stroke="#3a2e20" stroke-width="5"/>
    <path d="M-6 -22 Q-20 -10 -22 6 M-6 -22 Q14 -12 18 8" fill="none" stroke="#3a2e20" stroke-width="2"/>
    <circle cx="-6" cy="-23" r="4" fill="#3a2e20"/>
  </g>`,
  appel: `<g>
    <path d="M0 -16 Q14 -28 26 -14 Q36 2 24 20 Q14 34 0 26 Q-14 34 -24 20 Q-36 2 -26 -14 Q-14 -28 0 -16 Z" fill="#c8352a" stroke="#6a120c" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 -16 Q30 -2 22 18 Q34 6 30 -6 Q24 -20 14 -16 Z" fill="#a4241c"/>
    <path d="M0 -16 Q-1 -28 5 -34" fill="none" stroke="#4a2a10" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M4 -26 Q16 -40 28 -32 Q18 -20 4 -26 Z" fill="#5a9a3a" stroke="#2a5418" stroke-width="2"/>
    <path d="M-19 -6 Q-17 -15 -8 -16" fill="none" stroke="#ffb8a0" stroke-width="4.4" stroke-linecap="round"/>
  </g>`,
  hoefijzer: `<g>
    <path d="M-28 30 Q-42 -6 -22 -24 Q0 -42 22 -24 Q42 -6 28 30 L14 27 Q24 0 11 -11 Q0 -21 -11 -11 Q-24 0 -14 27 Z" fill="#8d949c" stroke="#2c3238" stroke-width="3.4" stroke-linejoin="round"/>
    <g fill="#22262a"><circle cx="-24" cy="17" r="3"/><circle cx="-26" cy="2" r="3"/><circle cx="-18" cy="-16" r="3"/><circle cx="18" cy="-16" r="3"/><circle cx="26" cy="2" r="3"/><circle cx="24" cy="17" r="3"/></g>
    <path d="M-30 4 Q-30 -16 -10 -28" fill="none" stroke="#dde2e6" stroke-width="3" stroke-linecap="round"/>
  </g>`,
  belletje: `<g>
    <path d="M-7 -24 Q-22 -40 -26 -26 Q-22 -16 -5 -20 Z M7 -24 Q22 -40 26 -26 Q22 -16 5 -20 Z" fill="#b8302a" stroke="#6a120c" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="0" cy="25" r="7" fill="#8a6620" stroke="#4a3408" stroke-width="2.4"/>
    <path d="M-28 22 Q-18 14 -18 0 Q-18 -20 0 -22 Q18 -20 18 0 Q18 14 28 22 Z" fill="url(#${ID}-brass)" stroke="#5f430e" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-20 14 H20" stroke="#8a6620" stroke-width="3"/>
    <circle cx="0" cy="-23" r="6" fill="#c9a046" stroke="#5f430e" stroke-width="2.4"/>
    <path d="M-10 -10 Q-12 0 -13 8" fill="none" stroke="#fff3c0" stroke-width="3.4" stroke-linecap="round"/>
  </g>`,
};

// spot = [x, y, scale, rotate]; the first one is spot 0
const P = [
  ['treinkaartje', 'Treinkaartje', [1474, 478, 0.38, -8], [263, 581, 0.38, 6], [776, 966, 0.42, -18]],
  ['zakhorloge', 'Zakhorloge', [1318, 549, 0.38, -6], [866, 776, 0.36, 14], [1494, 790, 0.4, -10]],
  ['koffertje', 'Koffertje', [1545, 627, 0.4, 0], [188, 915, 0.42, 0], [960, 443, 0.36, 0]],
  ['sleutel', 'Sleutel', [1394, 632, 0.4, -12], [40, 583, 0.4, 8], [1182, 844, 0.42, -6]],
  ['paraplu', 'Paraplu', [428, 644, 0.46, 9], [1428, 904, 0.48, 14], [30, 836, 0.48, -12]],
  ['postzegel', 'Postzegel', [1247, 471, 0.4, -10], [746, 768, 0.38, 12], [1064, 876, 0.4, 8]],
  ['munt', 'Munt', [362, 966, 0.46, 0], [1470, 705, 0.42, 0], [938, 787, 0.4, 0]],
  ['handschoen', 'Handschoen', [1252, 926, 0.44, -68], [640, 746, 0.4, 76], [116, 580, 0.36, 82]],
  ['bril', 'Bril', [794, 776, 0.36, -4], [106, 843, 0.38, 3], [1396, 403, 0.36, 8]],
  ['fluitje', 'Fluitje', [1064, 501, 0.42, 0], [1247, 629, 0.42, -6], [716, 936, 0.44, 14]],
  ['croissant', 'Croissant', [1025, 785, 0.4, 4], [1324, 842, 0.42, -6], [478, 501, 0.38, 0]],
  ['muis', 'Muis', [570, 932, 0.46, 0], [1548, 707, 0.4, 0], [62, 726, 0.44, 0]],
  ['potlood', 'Potlood', [1322, 708, 0.4, -34], [902, 600, 0.42, -3], [224, 846, 0.4, 5]],
  ['schaar', 'Schaar', [1396, 556, 0.4, -24], [890, 956, 0.44, 20], [1096, 962, 0.44, 160]],
  ['dobbelsteen', 'Dobbelsteen', [548, 763, 0.46, 6], [1474, 402, 0.44, -8], [204, 972, 0.46, 12]],
  ['teddybeer', 'Teddybeer', [506, 722, 0.4, -6], [1549, 394, 0.38, 6], [706, 494, 0.4, 0]],
  ['pet', 'Pet', [1556, 323, 0.4, 0], [1264, 843, 0.4, -5], [679, 803, 0.4, 8]],
  ['appel', 'Appel', [766, 918, 0.4, -10], [1320, 400, 0.38, 8], [586, 500, 0.38, 6]],
  ['hoefijzer', 'Hoefijzer', [1468, 626, 0.4, 14], [1188, 962, 0.42, -40], [292, 544, 0.36, 4]],
  ['belletje', 'Belletje', [432, 800, 0.42, 6], [1545, 470, 0.4, -8], [66, 836, 0.38, 14]],
];
const objects = P.map(([id, name, ...spots]) => {
  const [first, ...rest] = spots.map(([x, y, scale, rotate]) => ({ x, y, scale, rotate }));
  return { id, name, svg: OBJ[id], ...first, spots: rest };
});

// ================================================================
// FOREGROUND — small things drawn over the hiding places, so objects sit among the clutter
// ================================================================
const F = [];
// cabinet: rolled things and book corners at the front edge of some holes
F.push(scarfFold(1490, 488, '#c9a046', '#7b2f2a', 22));
F.push(books(1300, 564, 1, 30));
F.push(uprightBooks(1555, 640, 1).replace(/y="[\d.]+" width="[\d.]+" height="[\d.]+"/, 'y="618" width="8" height="22"'));
F.push(books(1256, 488, 1, 22));
F.push(yarnBall(1374, 640, 9, C.greenLight));
F.push(scarfFold(1343, 716, '#3c7359', C.cream, 15));
F.push(tin(1493, 640, 13, 17, '#2f5d7a'));
F.push(books(1376, 412, 1, 26));
// kiosk: flower leaves before the apple
F.push(leafy(754, 930, 9, 8));
// a cup in front of the pocket watch, a napkin over the croissant's tip
F.push(cup(882, 794, '#c4d6e6'));
F.push(path('M1030 798 L1046 786 L1058 798 Z', C.cream, '#8a7a5a', 1.4));
// trolley: a luggage strap and a rolled rug across a few of the hiding places
F.push(path('M488 738 Q506 732 526 740', 'none', '#4a2e18', 6));
F.push(rect(645, 738, 26, 13, C.brick, C.brickDark, 1.8, 6) + circ(668, 744.5, 4.5, '#c97a5a', C.brickDark, 1.4));
// wheel-side straw by the mouse, fallen leaves against the glove under the bench
F.push(path('M546 940 l20 -5 M552 942 l26 -3 M588 941 l14 -8', 'none', '#d9b86a', 2.6));
F.push(leafy(1231, 938, 9, 8, ['#7a5a34', '#9a6a34', '#8a4a2a']));
// garland sprigs on the counter and by the post
F.push(leafy(292, 592, 8, 8));
F.push(leafy(20, 866, 14, 11));
// curtain edge and window frame
F.push(path('M701 512 H722 Q712 502 712 496 Q706 506 701 508 Z', C.brick, C.brickDark, 1.4));
F.push(rect(434, 510, 102, 8, C.woodLight, C.woodDark, 1.8, 3));
// a fold of leaves against the trunk, a pebble of slush beside the floor finds
F.push(leafy(1420, 934, 10, 10, ['#7a5a34', '#9a6a34', '#5a6a3a']));
F.push(`<ellipse cx="374" cy="976" rx="13" ry="5" fill="#eef4fa" stroke="#a8bccf" stroke-width="1.4"/>`);
F.push(leafy(196, 930, 6, 8));

// ================================================================
// AMBIENT ANIMATION — CSS only, behind prefers-reduced-motion. Nothing passes over any spot.
// 1 second hand, 5 board rows, 4 lamp glows, 28 snowflakes, 6 garland swags, 3 steam, 4 pigeons = 51.
// ================================================================
const style = `
@media (prefers-reduced-motion: no-preference) {
  .station-second { transform-box: fill-box; transform-origin: 50% 50%; animation: station-second 60s steps(60) infinite; }
  @keyframes station-second { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  .station-flip { transform-box: fill-box; transform-origin: 50% 50%; animation: station-flip 9s ease-in-out infinite; }
  .station-flip-2 { animation-delay: 1.3s; }
  .station-flip-3 { animation-delay: 3.1s; animation-duration: 11s; }
  .station-flip-4 { animation-delay: 4.4s; }
  .station-flip-5 { animation-delay: 6.2s; animation-duration: 10s; }
  @keyframes station-flip {
    0%, 88%, 100% { transform: scaleY(1); opacity: 1; }
    91% { transform: scaleY(0.1); opacity: 0.4; }
    94% { transform: scaleY(1); opacity: 0.7; }
    96% { transform: scaleY(0.3); opacity: 0.5; }
  }

  .station-glow { animation: station-glow 4s ease-in-out infinite alternate; }
  .station-glow-2 { animation-duration: 5s; animation-delay: 1.2s; }
  .station-glow-3 { animation-duration: 4.4s; animation-delay: 0.5s; }
  .station-glow-4 { animation-duration: 5.6s; animation-delay: 2s; }
  @keyframes station-glow { from { opacity: 0.55; } to { opacity: 1; } }

  .station-snow { animation: station-snow 6s linear infinite; }
  .station-snow-2 { animation-duration: 7.4s; animation-delay: -1.3s; }
  .station-snow-3 { animation-duration: 5.2s; animation-delay: -2.6s; }
  .station-snow-4 { animation-duration: 8s; animation-delay: -4s; }
  .station-snow-5 { animation-duration: 6.6s; animation-delay: -5.1s; }
  .station-snow-6 { animation-duration: 7s; animation-delay: -3.3s; }
  @keyframes station-snow {
    0% { transform: translate(0, -12px); opacity: 0; }
    20% { opacity: 1; }
    80% { opacity: 1; }
    100% { transform: translate(7px, 30px); opacity: 0; }
  }

  .station-garland { transform-box: fill-box; transform-origin: 50% 0; animation: station-sway 5.4s ease-in-out infinite; }
  .station-garland-2, .station-garland-5 { animation-delay: 0.9s; animation-duration: 6s; }
  .station-garland-3, .station-garland-6 { animation-delay: 1.8s; animation-duration: 4.8s; }
  @keyframes station-sway {
    0%, 100% { transform: scaleY(1) skewX(0deg); }
    35% { transform: scaleY(1.04) skewX(-1.2deg); }
    70% { transform: scaleY(0.98) skewX(1deg); }
  }

  .station-steam { transform-box: fill-box; transform-origin: 50% 100%; animation: station-steam 3.4s ease-out infinite; }
  .station-steam-2 { animation-delay: 1.2s; animation-duration: 3.8s; }
  .station-steam-3 { animation-delay: 2.1s; animation-duration: 3.1s; }
  @keyframes station-steam {
    0% { transform: translateY(5px) scale(0.6); opacity: 0; }
    30% { opacity: 1; }
    100% { transform: translateY(-13px) scale(1.1); opacity: 0; }
  }

  .station-pigeon { transform-box: fill-box; transform-origin: 50% 100%; animation: station-peck 2.8s ease-in-out infinite; }
  .station-pigeon-2 { animation-duration: 3.4s; animation-delay: 0.7s; }
  .station-pigeon-3 { animation-duration: 2.4s; animation-delay: 1.3s; }
  .station-pigeon-4 { animation-duration: 3.8s; animation-delay: 1.9s; }
  @keyframes station-peck {
    0%, 60%, 100% { transform: rotate(0deg); }
    70% { transform: rotate(5deg); }
    80% { transform: rotate(0deg); }
    88% { transform: rotate(4deg); }
  }
}
`;

export default {
  id: ID,
  title: 'Het Station',
  subtitle: 'Sneeuw langs spoor negen',
  thumbColor: '#3c7359',
  since: '2026-12-26',   // a new scene: its first daily puzzle
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie: on the station clock, on the lost-property cabinet, on the ticket booth.
  secret: {
    spots: [
      { x: 790, y: 102, scale: 0.62, rotate: 0, flip: false },
      { x: 1352, y: 230, scale: 0.6, rotate: 0, flip: true },
      { x: 118, y: 343, scale: 0.58, rotate: 0, flip: false },
    ],
  },
};
