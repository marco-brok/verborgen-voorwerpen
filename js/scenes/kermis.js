// De Kermis — a nostalgic funfair at dusk, full of light bulbs.
//
// Generated like the other scenes: small helpers build SVG strings and a seeded PRNG (mulberry32)
// scatters the clutter, so the markup is identical on every load.
//
// Layout, back to front: dusk sky + town silhouette → ferris wheel (static) → spook-train front
// (left) and showman's wagon (right) → carousel with horses (middle) → ticket booth, high striker →
// prize stall (left) and oliebollen / candyfloss stand (right) → cobbles, duck pond, hoopla table,
// visitors and dropped things. Nothing turns; only bulbs twinkle, so spots may sit on the carousel.
//
// Camouflage: the prize wall, the carousel ornaments and the crowd. Decoys share colour and size with
// the hidden things but are never a second instance of one: no other keys, scissors, spectacles,
// purses, gloves, umbrellas, coins, watches, combs, socks, bears, candy canes, ice creams, trumpets,
// crowns, wands, masks, top hats, pinwheels or lollies anywhere (and no ducks-to-find: ducks are scenery).

const ID = 'kermis';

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
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const n = (v) => Math.round(v * 10) / 10;
const live = (cls, inner, delay) => `<g class="${ID}-${cls}"${delay !== undefined ? ` style="animation-delay:-${delay}s"` : ''}>${inner}</g>`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}">${inner}</g>`;
const st = (stroke, sw) => (stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '');
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${st(stroke, sw)}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${st(stroke, sw)}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${st(stroke, sw)}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') => `<path d="${d}" fill="${fill}"${st(stroke, sw)}${extra}/>`;
const shadow = (x, y, rx, ry, o = 0.25) => ell(x, y, rx, ry, '#140f26', null, 0, ` opacity="${o}"`);
const tiny = (x, y, txt, size = 9, col = '#5a1f1c') => `<text x="${n(x)}" y="${n(y)}" font-family="Verdana, sans-serif" font-size="${size}" font-weight="700" fill="${col}" text-anchor="middle">${txt}</text>`;

const C = {
  red: '#c4473c', redD: '#7a241f', cream: '#f4e6c6', creamD: '#b99f6c', gold: '#e2b04a', goldD: '#8a6020',
  mint: '#8fc9ae', mintD: '#3f7c66', blue: '#44598c', blueD: '#232d55', wood: '#9a653c', woodD: '#55331e',
  pink: '#e593a8', pinkD: '#9c4a63', plum: '#6b4479', plumD: '#3a2149', teal: '#3d7d86', tealD: '#1f4a52',
};
const DUO = [[C.red, C.redD], [C.gold, C.goldD], [C.mint, C.mintD], [C.cream, C.creamD], [C.pink, C.pinkD], ['#6f97c8', '#35527c'], ['#e07f3f', '#8a4318'], ['#9c6fae', '#553a66']];

// ---------- shared pieces ----------
const bulb = (x, y, rr = 5, col = '#ffe79a') => circ(x, y, rr * 1.9, '#ffd873', null, 0, ' opacity="0.22"') + circ(x, y, rr, col, '#a8761f', 1.2) + circ(x - rr * 0.3, y - rr * 0.3, rr * 0.35, '#fffdf0');
const bulbs = (x0, x1, y, step, rr = 4) => { let g = ''; for (let x = x0, i = 0; x <= x1 + 0.1; x += step, i++) g += bulb(x, y, rr, i % 3 === 1 ? '#ffc7a0' : '#ffe79a'); return g; };
const starShape = (x, y, rr, fill, stroke) => {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr * 0.45 : rr; d += `${i ? 'L' : 'M'}${n(x + Math.cos(a) * q)} ${n(y + Math.sin(a) * q)}`; }
  return path(d + 'Z', fill, stroke, 1.4);
};
// scalloped, striped awning
function awning(x, y, w, h, c1, c2, stripes) {
  let g = '';
  const sw = w / stripes, top = w * 0.04;
  for (let i = 0; i < stripes; i++) {
    const a = x + i * sw, c = i % 2 ? c2 : c1, d = i % 2 ? C.creamD : C.redD;
    const ta = x + top + i * (w - 2 * top) / stripes, tb = x + top + (i + 1) * (w - 2 * top) / stripes;
    g += path(`M${n(ta)} ${y} H${n(tb)} L${n(a + sw)} ${y + h} Q${n(a + sw / 2)} ${n(y + h + sw * 0.55)} ${n(a)} ${y + h} Z`, c, d, 2);
  }
  return g;
}
// prize-wall decoys, all resting on (x, y)
function bunny(x, y, col, dk, s = 1) {
  return at(x, y, ell(-6, -52, 5, 16, col, dk, 2) + ell(7, -52, 5, 16, col, dk, 2) + ell(0, -15, 15, 16, col, dk, 2) + circ(0, -34, 12, col, dk, 2) +
    circ(-4, -36, 1.8, '#2a1a20') + circ(4, -36, 1.8, '#2a1a20') + ell(0, -30, 3, 2, C.pinkD) + ell(0, -12, 7, 9, '#fbf1dc') + ell(-11, -2, 8, 5, col, dk, 1.6) + ell(11, -2, 8, 5, col, dk, 1.6), s);
}
function giraffe(x, y, s = 1) {
  return at(x, y, path('M-12 0 V-18 H8 V0 M-8 0 V-12 M4 0 V-12', 'none', C.goldD, 5) + ell(-2, -20, 15, 10, C.gold, C.goldD, 2) + path('M4 -24 L10 -56 L18 -54 L14 -20 Z', C.gold, C.goldD, 2) +
    ell(18, -58, 11, 7, C.gold, C.goldD, 2) + path('M11 -64 v-7 M18 -64 v-7', 'none', C.goldD, 2.4) + circ(17, -60, 1.6, '#2a1a20') + circ(-8, -21, 3.4, '#a8622a') + circ(3, -18, 3, '#a8622a') + circ(12, -38, 2.6, '#a8622a'), s);
}
function ball(x, y, rr, c1, c2) {
  return circ(x, y - rr, rr, c1, '#3a2030', 1.8) + path(`M${n(x - rr)} ${n(y - rr)} Q${x} ${n(y - rr * 0.3)} ${n(x + rr)} ${n(y - rr)}`, 'none', c2, rr * 0.36) + circ(x - rr * 0.35, y - rr * 1.4, rr * 0.22, '#fff8e6', null, 0, ' opacity="0.7"');
}
function doll(x, y, col, dk) {
  return path(`M${x - 15} ${y} L${x - 7} ${y - 26} H${x + 7} L${x + 15} ${y} Z`, col, dk, 2) + circ(x, y - 35, 10, '#f3caa2', '#9c6a48', 1.6) + path(`M${x - 11} ${y - 36} Q${x} ${y - 54} ${x + 11} ${y - 36} Q${x} ${y - 44} ${x - 11} ${y - 36}Z`, '#b06a2c', '#6a3a14', 1.4) + circ(x - 3, y - 34, 1.4, '#2a1a20') + circ(x + 3, y - 34, 1.4, '#2a1a20') + circ(x, y - 18, 2, C.cream);
}
function toyCar(x, y, col, dk) {
  return path(`M${x - 24} ${y - 7} v-9 l9 -3 6 -10 h16 l8 11 9 3 v8 Z`, col, dk, 2) + rect(x - 7, y - 26, 8, 7, '#cfe4ee', dk, 1) + circ(x - 14, y - 6, 6, '#35263a', '#c9b58a', 2) + circ(x + 14, y - 6, 6, '#35263a', '#c9b58a', 2);
}
function vase(x, y, col, dk) {
  return path(`M${x - 8} ${y} Q${x - 20} ${y - 17} ${x - 6} ${y - 30} V${y - 38} H${x + 6} V${y - 30} Q${x + 20} ${y - 17} ${x + 8} ${y} Z`, col, dk, 2) + path(`M${x - 11} ${y - 17} Q${x} ${y - 11} ${x + 11} ${y - 17}`, 'none', C.cream, 2.4);
}
function drum(x, y) {
  return rect(x - 18, y - 26, 36, 26, C.red, C.redD, 2, 3) + path(`M${x - 18} ${y - 24} l9 22 9 -22 9 22 9 -22`, 'none', C.cream, 2) + ell(x, y - 26, 18, 5, C.cream, C.goldD, 2);
}
function box(x, y, w, h, col, dk) {
  return rect(x - w / 2, y - h, w, h, col, dk, 2, 3) + rect(x - 3, y - h, 6, h, C.cream) + path(`M${x} ${y - h} q-11 -12 -13 -3 q4 4 13 3 q11 -12 13 -3 q-4 4 -13 3`, C.gold, C.goldD, 1.6);
}
function fishBag(x, y) {
  return path(`M${x - 3} ${y - 30} h6 Q${x + 20} ${y - 14} ${x + 14} ${y - 4} Q${x} ${y + 4} ${x - 14} ${y - 4} Q${x - 20} ${y - 14} ${x - 3} ${y - 30}Z`, '#a9d8e6', '#4f8ba3', 1.8, ' opacity="0.9"') +
    path(`M${x - 8} ${y - 11} q8 -7 15 0 q-7 7 -15 0 l-5 -5 v10z`, '#f08a2c', '#a04e10', 1) + path(`M${x - 5} ${y - 30} h10`, 'none', C.redD, 4);
}
function jar(x, y, col) {
  return rect(x - 11, y - 28, 22, 28, '#cfe6e4', '#5d8a8c', 1.8, 6) + circ(x - 4, y - 8, 4.5, col) + circ(x + 5, y - 9, 4.5, pick(DUO)[0]) + circ(x, y - 17, 4.5, col) + rect(x - 9, y - 33, 18, 6, C.gold, C.goldD, 1.4, 2);
}
function bottle(x, y, col, h = 36) {
  return path(`M${x - 7} ${y} v${-h * 0.6} q0 -6 4 -8 v${-h * 0.25} h6 v${h * 0.25} q4 2 4 8 v${h * 0.6} Z`, col, '#221a30', 1.6) + rect(x - 6, y - h * 0.45, 12, h * 0.22, C.cream) + rect(x - 3.5, y - h - 2, 7, 4, C.gold);
}
function prize(x, y) {
  const [c, d] = pick(DUO), k = Math.floor(R() * 8);
  if (k === 0) return bunny(x, y, c, d, r(0.72, 0.9));
  if (k === 1) return ball(x, y, r(13, 18), c, pick(DUO)[0]);
  if (k === 2) return doll(x, y, c, d);
  if (k === 3) return vase(x, y, c, d);
  if (k === 4) return box(x, y, r(26, 38), r(20, 32), c, d);
  if (k === 5) return jar(x, y, c);
  if (k === 6) return toyCar(x, y, c, d);
  return drum(x, y);
}
const cobbleTuft = (x, y) => path(`M${x} ${y} l-3 -9 M${x + 3} ${y} l1 -11 M${x + 6} ${y} l5 -8`, 'none', '#6b8a5c', 2);
function paperCone(x, y, rot) { return at(x, y, path('M-8 -12 H8 L0 14 Z', C.cream, C.creamD, 1.6) + path('M-6 -6 L4 2 M-3 1 L2 6', 'none', C.red, 2.4) + ell(0, -12, 8, 3, '#f9efd8', C.creamD, 1), 1, rot); }
const ticketStub = (x, y, rot, col) => at(x, y, rect(-10, -6, 20, 12, col, '#3a2a30', 1.2, 1) + path('M-4 -6 V6', 'none', '#3a2a30', 1, ' stroke-dasharray="2 2"') + path('M0 -1 H7 M0 2 H5', 'none', '#3a2a30', 1), 1, rot);
function duck(x, y, s = 1, flip = 1) {
  return at(x, y, `<g transform="scale(${flip} 1)">` + ell(0, 4, 23, 7, '#bfe7ef', null, 0, ' opacity="0.45"') + path('M-18 -6 Q-20 8 -2 8 Q18 8 18 -5 L8 -3 Q12 -20 0 -20 Q-11 -20 -8 -6 Q-13 -5 -18 -6Z', '#f2c53d', '#9a6c10', 2) + path('M-8 -15 l-9 3 8 3z', '#e8762a', '#8a3a0a', 1) + circ(-2, -14, 1.7, '#2a1a10') + path('M1 -2 q7 4 12 -2', 'none', '#9a6c10', 1.6) + circ(6, -20, 3, 'none', '#c9ccd6', 1.6) + '</g>', s);
}
// a visitor standing with the feet at (x, y). Hands are bare, nobody wears spectacles or a top hat.
function person(x, y, o) {
  const { s = 1, coat, coatD, legs = '#2c2a4a', hair = '#5a3620', skin = '#f0c49c', hat, scarf, back = false, arm = 0 } = o;
  let g = shadow(0, 0, 36, 7);
  g += rect(-19, -62, 15, 60, legs, '#161228', 2, 5) + rect(4, -62, 15, 60, legs, '#161228', 2, 5) + ell(-14, -2, 14, 7, '#3a241c', '#1c100c', 1.6) + ell(14, -2, 14, 7, '#3a241c', '#1c100c', 1.6);
  g += path('M-30 -52 L-23 -132 Q0 -148 23 -132 L30 -52 Z', coat, coatD, 2.6);
  g += path(`M-23 -128 Q-42 -100 -35 -72 M23 -128 Q${arm ? 48 : 42} ${arm ? -112 : -100} ${arm ? 50 : 35} ${arm ? -150 : -72}`, 'none', coat, 13);
  g += circ(-35, -68, 7, skin, '#9c6a48', 1.4) + (arm ? circ(50, -156, 7, skin, '#9c6a48', 1.4) : circ(35, -68, 7, skin, '#9c6a48', 1.4));
  if (!back) g += path('M0 -138 V-54', 'none', coatD, 2) + [-112, -92, -72].map((d) => circ(6, d, 2.6, C.cream)).join('');
  g += circ(0, -162, 23, back ? hair : skin, back ? '#2a180c' : '#9c6a48', 2);
  if (!back) g += path('M-23 -162 Q-24 -190 0 -188 Q24 -190 23 -162 Q10 -182 -6 -174 Q-14 -170 -23 -162Z', hair, '#2a180c', 1.6) + circ(-8, -162, 2.4, '#2a1a20') + circ(8, -162, 2.4, '#2a1a20') + path('M-7 -151 Q0 -146 7 -151', 'none', '#8a3a30', 2.2) + circ(-13, -154, 4, '#e8857a', null, 0, ' opacity="0.5"') + circ(13, -154, 4, '#e8857a', null, 0, ' opacity="0.5"');
  if (hat) g += path('M-25 -170 Q-26 -200 0 -199 Q26 -200 25 -170 Z', hat, '#2a1a20', 2) + rect(-26, -175, 52, 9, C.cream, '#2a1a20', 1.6, 4) + circ(0, -201, 7, C.cream, '#2a1a20', 1.6);
  if (scarf) g += rect(-18, -141, 36, 11, scarf, '#2a1a20', 1.8, 5) + rect(6, -134, 11, 30, scarf, '#2a1a20', 1.6, 3);
  return at(x, y, g, s);
}
function balloon(x, y, col, dk, s = 1) {
  return at(x, y, path('M-4 27 L4 27 L0 21Z', col, dk, 1.4) + ell(0, 0, 19, 23, col, dk, 2) + ell(-7, -9, 4, 7, '#fff6e0', null, 0, ' opacity="0.55"'), s);
}
function flag(x, y, col, delay) {
  return path(`M${x} ${y} V${y - 40}`, 'none', '#d8c08a', 3) + live('flag', path(`M${x + 1} ${y - 40} L${x + 30} ${y - 33} L${x + 1} ${y - 25} Z`, col, '#3a1a20', 1.4), delay) + circ(x, y - 42, 3.6, C.gold, C.goldD, 1);
}
// bulb string with a sag; every third bulb twinkles when `tw` is set
function lampString(x1, y1, x2, y2, sag, count, tw) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  let g = path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, 'none', '#2a2140', 2.4);
  for (let i = 1; i < count; i++) {
    const t = i / count, x = (1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2;
    const col = ['#ffe79a', '#ffb39a', '#c8f0d8', '#fff4cf'][i % 4];
    const b = rect(x - 3, y, 6, 6, '#4a3a5a') + bulb(x, y + 10, 5, col);
    g += tw && i % tw === 1 ? rect(x - 3, y, 6, 6, '#4a3a5a') + live('tw', bulb(x, y + 10, 5, col), n(r(0, 4))) : b;
  }
  return g;
}

function bunting(x1, y1, x2, y2, sag, count, off = 0) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  let g = path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, 'none', '#d8c08a', 1.8);
  const pt = (t) => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2];
  for (let i = 0; i < count; i++) {
    const [ax, ay] = pt((i + 0.15) / count), [bx, by] = pt((i + 0.85) / count), [c, d] = DUO[(i + off) % 8];
    g += path(`M${n(ax)} ${n(ay)} L${n(bx)} ${n(by)} L${n((ax + bx) / 2)} ${n((ay + by) / 2 + 24)}Z`, c, d, 1.6);
  }
  return g;
}
const sparrow = (x, y, flip = 1) => at(x, y, `<g transform="scale(${flip} 1)">` + path('M-8 -6 L-19 -11 L-10 -1Z', '#6d4a34', '#3a2418', 1.4) + ell(0, -7, 11, 8, '#8a6244', '#3a2418', 1.6) + circ(8, -13, 6, '#8a6244', '#3a2418', 1.6) + ell(2, -5, 6, 4, '#e8d2aa') + circ(10, -14, 1.4, '#1c100c') + path('M13 -13 l6 2 -6 2z', C.gold) + path('M-2 0 v3 M4 0 v3', 'none', '#3a2418', 1.6) + '</g>');
const lantern = (x, y, c, d, h = 22) => path(`M${x} ${y} v10`, 'none', '#3a2a30', 1.6) + rect(x - 6, y + 9, 12, 4, '#4a3a5a') + ell(x, y + 13 + h / 2, 13, h / 2, c, d, 2) + path(`M${x - 11} ${y + 13 + h / 2} h22 M${x} ${y + 13} q-9 ${h / 2} 0 ${h} M${x} ${y + 13} q9 ${h / 2} 0 ${h}`, 'none', d, 1) + rect(x - 6, y + 12 + h, 12, 4, '#4a3a5a');

// ---------- company for the hidden things: real prizes and belongings of a like shape and colour ----------
// a purple bow (the colours of the party mask)
const bow = (c = '#8d5aa8', d = '#43205a') => path('M0 0 Q-10 -15 -22 -9 Q-26 0 -22 9 Q-10 15 0 0 Q10 -15 22 -9 Q26 0 22 9 Q10 15 0 0Z', c, d, 2.4) + circ(0, 0, 5, '#e6bb55', d, 1.6) + circ(-14, 0, 2.4, '#e6bb55') + circ(14, 0, 2.4, '#e6bb55');
// a folding hand fan in a stand (spread like a glove)
const fan = (x, y, c, d) => at(x, y, path('M0 0 L-18 -18 Q-14 -32 0 -32 Q14 -32 18 -18Z', c, d, 2) + path('M0 0 L-11 -27 M0 0 L0 -32 M0 0 L11 -27', 'none', d, 1.6) + rect(-5, -4, 10, 8, C.cream, d, 1.6, 2));
// a prize medal on a ribbon, lying on the shelf (round and gold on a strap)
const medal = (x, y, c) => at(x, y, rect(-22, -15, 44, 9, c, '#3a2030', 2, 3) + circ(0, -11, 11, '#e6bb55', '#8a6020', 2.4) + circ(0, -11, 6, '#fbf6e8', '#8a6020', 1.4) + starShape(0, -11, 4.4, C.red, C.redD));
// a toy bicycle: two dark hoops side by side
const toyBike = (x, y, c) => at(x, y, circ(-15, -11, 11, 'none', '#33203a', 3.4) + circ(15, -11, 11, 'none', '#33203a', 3.4) + path('M-15 -11 L-4 -24 H10 L15 -11 M-4 -24 L2 -11 L10 -24 M-15 -11 H2', 'none', c, 3) + path('M-8 -27 h9 M10 -24 l3 -7 h5', 'none', '#33203a', 2.6));
// a hairbrush standing on its bristles
const brush = (x, y, c, d) => at(x, y, rect(-20, -16, 30, 9, c, d, 2, 4) + rect(8, -14, 16, 5, c, d, 1.6, 2) + [-17, -12, -7, -2, 3].map((q) => path(`M${q} -7 v7`, 'none', '#f4e6c6', 2.6)).join(''));
const tin = (x, y, band) => rect(x - 12, y - 28, 24, 28, '#3a3054', '#140e26', 2.2, 3) + ell(x, y - 28, 12, 3.6, '#6a5c94', '#140e26', 1.6) + rect(x - 12, y - 13, 24, 8, band, '#3a1a20', 1.2);
const mug = (x, y) => path(`M${x + 10} ${y - 18} q12 2 0 12`, 'none', '#140e26', 4) + rect(x - 11, y - 24, 22, 24, '#4c4170', '#140e26', 2.2, 5) + circ(x, y - 12, 4, '#e6bb55');
// a striped paper cone of sweets
const sweetCone = (x, y, rot = 0) => at(x, y, path('M-11 -26 H11 L2 0 H-2Z', C.cream, '#8a6a3c', 2) + path('M-8 -20 H8 M-6 -13 H6 M-3 -6 H3', 'none', C.red, 3.6) + circ(-5, -27, 4, C.pink) + circ(4, -28, 4, C.mint), 1, rot);
// a rosette or little flag on a dark stick, standing in a holder
const wandStick = (x, y, c, flagged, lean = 0) => at(x, y, path('M0 0 V-34', 'none', '#1c1430', 6) + path('M0 0 V-34', 'none', '#43366a', 3) + path('M0 -2 v-7', 'none', '#f4e6c6', 4) + (flagged ? path('M1 -46 L22 -39 L1 -30Z', c, '#3a2030', 2) : circ(0, -39, 9, c, '#3a2030', 2) + circ(-3, -42, 2.6, '#fff8ec') + path('M-2 -31 l-6 10 M2 -31 l6 10', 'none', c, 3)), 1, lean);

// ================================================================
// BACKGROUND
// ================================================================
const B = [];
const defs =
  `<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3566"/><stop offset="0.45" stop-color="#4f5596"/><stop offset="0.75" stop-color="#a0719c"/><stop offset="1" stop-color="#f0a277"/></linearGradient>` +
  `<linearGradient id="${ID}-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d5b72"/><stop offset="1" stop-color="#8d7480"/></linearGradient>` +
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffdf8e" stop-opacity="0.6"/><stop offset="1" stop-color="#ffdf8e" stop-opacity="0"/></radialGradient>`;

// --- sky, clouds, stars, town ---
B.push(rect(0, 0, 1600, 640, `url(#${ID}-sky)`));
for (let i = 0; i < 46; i++) B.push(circ(r(10, 1590), r(8, 200), r(1, 2.4), '#fff6d6', null, 0, ` opacity="${n(r(0.5, 0.9))}"`));
[[150, 60], [520, 40], [1120, 46], [1420, 92], [330, 110]].forEach(([x, y], i) => B.push(live('star', starShape(x, y, 7, '#fff1b8'), i * 0.9)));
B.push(path('M1228 74 a30 30 0 1 0 32 44 a24 24 0 0 1 -32 -44Z', '#f8e8b0', '#c8a860', 2));
[[250, 180, 1], [1060, 130, 0.8], [1470, 190, 1.1], [620, 96, 0.7]].forEach(([x, y, s]) => B.push(at(x, y, ell(0, 0, 90, 14, '#b07c9e') + ell(24, -8, 46, 14, '#b07c9e') + ell(-30, -5, 36, 11, '#b07c9e'), s)));
for (let x = -10; x < 1600; x += r(48, 80)) {
  const w = r(46, 74), top = r(470, 540), col = pick(['#3d3765', '#46406e', '#343258']);
  B.push(rect(x, top, w, 640 - top, col));
  B.push(path(`M${n(x - 3)} ${n(top + 1)} L${n(x + w / 2)} ${n(top - r(16, 34))} L${n(x + w + 3)} ${n(top + 1)}Z`, col));
  for (let k = 0; k < 3; k++) B.push(rect(x + r(6, w - 14), top + r(8, 60), 7, 10, '#f5c673'));
}

// --- big tent roofs with pennants behind everything ---
function bigTent(cx, top, w, base, c1, d1) {
  let g = rect(cx - w / 2 + 8, base - 2, w - 16, 640 - base, '#8a6a8e', '#54406a', 2);
  const m = 8;
  for (let i = 0; i < m; i++) {
    const a = cx - w / 2 + i * w / m, b = a + w / m;
    g += path(`M${cx} ${top} Q${n((cx + a) / 2)} ${base - 14} ${n(a)} ${base} H${n(b)} Q${n((cx + b) / 2)} ${base - 14} ${cx} ${top}Z`, i % 2 ? '#d9c6b0' : c1, i % 2 ? '#9a8470' : d1, 1.8);
    g += path(`M${n(a)} ${base} q${n(w / m / 2)} 18 ${n(w / m)} 0Z`, i % 2 ? c1 : '#d9c6b0', d1, 1.6);
  }
  return g + flag(cx, top + 2, C.gold, n(r(0, 3)));
}
B.push(bigTent(600, 372, 250, 468, '#5f8fa6', '#35566a'), bigTent(1050, 392, 260, 486, '#a8567a', '#6a2f4a'), bigTent(1150, 440, 150, 512, '#5f9a84', '#356450'), bigTent(410, 452, 130, 520, '#c07a48', '#7a4420'));

// --- helter-skelter tower (left of the wheel) ---
{
  let g = path('M448 620 L466 268 H540 L558 620Z', C.cream, C.creamD, 3);
  for (let y = 300; y < 600; y += 62) g += path(`M${n(466 - (y - 268) * 0.051)} ${y} h${n(74 + (y - 268) * 0.102)} v26 h${n(-74 - (y - 268) * 0.102)}Z`, '#6f97c8', '#35527c', 1.8);
  const slide = 'M540 292 C590 320 430 350 450 378 C466 402 596 410 556 446 C520 476 420 470 448 508 C480 540 610 540 560 578 C530 604 460 596 430 620';
  g += path(slide, 'none', C.redD, 18) + path(slide, 'none', '#e07f3f', 12);
  g += rect(470, 262, 66, 12, C.wood, C.woodD, 2, 3) + path('M458 264 Q470 224 503 196 Q536 224 548 264Z', C.red, C.redD, 3) + path('M503 196 V264 M482 236 L476 264 M524 236 L530 264', 'none', C.cream, 3) + flag(503, 198, C.mint, 0.8);
  [[503, 342], [503, 466]].forEach(([x, y]) => { g += path(`M${x - 11} ${y + 16} v-22 a11 11 0 0 1 22 0 v22Z`, '#3a2a5a', C.gold, 3); });
  g += bulbs(474, 534, 283, 15, 3);
  B.push(g);
}
// --- chair swing (right of the wheel), standing still ---
{
  let g = path('M1046 300 V620', 'none', '#4a4680', 12) + path('M1046 300 V620', 'none', C.gold, 3);
  [[996, 392, 0], [1024, 414, 1], [1074, 410, 2], [1098, 386, 3]].forEach(([x, y, i]) => {
    const [c, d] = DUO[(i * 2 + 1) % 8];
    g += path(`M${x - 8} 318 L${x - 11} ${y} M${x + 8} 318 L${x + 11} ${y}`, 'none', '#c9c4e4', 1.6) + path(`M${x - 6} ${y + 9} l-2 12 M${x + 6} ${y + 9} l2 12`, 'none', '#2c2a4a', 4) + path(`M${x - 8} ${y} q0 -12 8 -9 q8 -3 8 9Z`, DUO[i][0], DUO[i][1], 1.6) + circ(x, y - 15, 7, '#f0c49c', '#9c6a48', 1.4) + path(`M${x - 7} ${y - 16} q1 -10 7 -9 q7 0 7 9 q-7 -5 -14 0Z`, '#5a3620') + rect(x - 13, y, 26, 9, c, d, 2, 3);
  });
  g += path('M978 318 Q1046 232 1114 318Z', C.gold, C.goldD, 3) + path('M1046 262 L1018 316 M1046 262 L1074 316', 'none', C.cream, 4) + rect(978, 312, 136, 12, C.red, C.redD, 2.4, 5) + bulbs(986, 1108, 318, 17, 3);
  B.push(g, flag(1046, 274, C.red, 2.6));
}

// --- the ferris wheel (does not turn; only its bulbs twinkle) ---
{
  const cx = 800, cy = 222, rr = 204;
  let g = path(`M${cx} ${cy} L${cx - 140} 620 M${cx} ${cy} L${cx + 140} 620 M${cx - 90} 480 H${cx + 90}`, 'none', '#6d6aa8', 11);
  g += circ(cx, cy, rr, 'none', '#8a86c4', 8) + circ(cx, cy, rr - 26, 'none', '#7874b4', 4);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 + 0.1, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    g += path(`M${cx} ${cy} L${n(x)} ${n(y)}`, 'none', '#7874b4', 3);
  }
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, b = circ(x, y, 3.6, i % 2 ? '#ffe79a' : '#ffb39a');
    g += i % 4 === 0 ? live('tw', b, n((i % 12) * 0.35)) : b;
  }
  for (let i = 0; i < 16; i += 1) {
    const a = i * Math.PI / 8 + 0.1, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    const [c, d] = DUO[i % 6];
    g += path(`M${n(x)} ${n(y)} v8`, 'none', '#4a4680', 3) + path(`M${n(x - 17)} ${n(y + 14)} Q${n(x)} ${n(y - 2)} ${n(x + 17)} ${n(y + 14)}Z`, c, d, 2) + rect(x - 14, y + 24, 28, 12, c, d, 2, 5) + path(`M${n(x - 12)} ${n(y + 14)} v12 M${n(x + 12)} ${n(y + 14)} v12`, 'none', d, 2);
  }
  // passengers with their bags, seated between roof and tub
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 + 0.1, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, [c, d] = DUO[(i + 3) % 8];
    if (i % 3 !== 2 && i !== 15) g += circ(x - 5, y + 18, 6, '#f0c49c', '#9c6a48', 1.2) + path(`M${n(x - 12)} ${n(y + 17)} q7 -11 14 0 q-7 -4 -14 0Z`, c, d, 1.4) + circ(x - 7, y + 19, 1, '#2a1a20') + circ(x - 3, y + 19, 1, '#2a1a20');
    if (i % 2 && i !== 15) g += rect(x + 2, y + 15, 9, 9, c, d, 1.4, 2) + path(`M${n(x + 4)} ${n(y + 15)} q2.5 -5 5 0`, 'none', d, 1.4);
    g += rect(x - 14, y + 24, 28, 12, DUO[i % 6][0], DUO[i % 6][1], 2, 5);
  }
  g += circ(cx, cy, 24, C.gold, C.goldD, 3) + starShape(cx, cy, 16, C.cream, C.goldD);
  B.push(g);
}

// --- ground with cobbles ---
B.push(rect(0, 620, 1600, 380, `url(#${ID}-ground)`));
for (let row = 0, y = 628; y < 1000; row++) {
  const h = 13 + row * 1.15;
  for (let x = -30 + (row % 2) * 20; x < 1600;) {
    const w = h * r(1.6, 2.4);
    B.push(rect(x, y, w - 3, h - 3, pick(['#97808a', '#8a7584', '#a38b8c', '#7d6b80']), null, 0, 7));
    x += w;
  }
  y += h;
}
B.push(ell(800, 800, 420, 90, `url(#${ID}-glow)`), ell(230, 900, 300, 80, `url(#${ID}-glow)`), ell(1380, 900, 300, 80, `url(#${ID}-glow)`));

// --- spook train front (top left), friendly ---
{
  let g = rect(-10, 200, 384, 430, C.plum, C.plumD, 4);
  for (let x = 8; x < 370; x += 34) g += path(`M${x} 206 V620`, 'none', '#7c5390', 3);
  g += path('M-10 204 V150 L40 176 V128 L92 176 L140 110 L190 176 L236 126 L282 176 L330 140 L374 204 Z', '#553468', C.plumD, 4);
  g += rect(26, 190, 316, 44, C.cream, C.goldD, 4, 12) + tiny(184, 220, 'SPOOKTREIN', 26, '#4a2a62');
  g += bulbs(40, 330, 190, 29, 4) + bulbs(40, 330, 236, 29, 4);
  // two arched windows with sills
  [[30, 262], [256, 262]].forEach(([x, y]) => {
    g += path(`M${x} ${y + 92} V${y + 40} a42 42 0 0 1 84 0 V${y + 92}Z`, '#2a1c46', C.gold, 5) + path(`M${x + 42} ${y - 2} V${y + 92} M${x} ${y + 48} H${x + 84}`, 'none', C.gold, 2.4);
    g += rect(x - 10, y + 92, 104, 12, C.wood, C.woodD, 2.4, 3);
  });
  // smiling pumpkin lanterns in the windows
  g += ell(72, 338, 22, 17, '#e08a34', '#8a4a10', 2) + path('M72 321 v-7', 'none', '#4a6a30', 4) + circ(64, 334, 3, '#3a1a10') + circ(80, 334, 3, '#3a1a10') + path('M62 343 q10 8 20 0', 'none', '#3a1a10', 2.4);
  // a grinning ghost over the middle
  g += live('ghost', path('M150 348 Q146 268 186 266 Q226 268 222 348 l-12 -9 -12 11 -12 -11 -12 11 -12 -11Z', '#eee8f6', '#9a8cb8', 2.6) + circ(174, 298, 5, '#3a2a52') + circ(198, 298, 5, '#3a2a52') + path('M170 312 q16 18 32 0 z', '#8a3a5a', '#3a2a52', 2) + path('M183 313 v6 h7 v-6', '#fff', null) + circ(164, 312, 6, C.pink, null, 0, ' opacity="0.6"') + circ(208, 312, 6, C.pink, null, 0, ' opacity="0.6"'));
  g += path('M118 246 q10 -12 18 0 q8 -12 18 0 q-8 -3 -10 6 q-8 -8 -16 0 q-2 -9 -10 -6Z', '#2a1c40');
  // bats, a cobweb and a wooden ledge running along the front
  g += path('M2 240 L40 240 M2 240 L32 268 M2 240 L2 274 M16 240 Q14 250 12 250 Q10 256 2 258 M30 240 Q26 260 22 260 Q16 272 2 268', 'none', '#cfc4e4', 1.2);
  g += rect(-10, 372, 384, 14, C.wood, C.woodD, 2.4) + path('M-10 390 H374', 'none', C.plumD, 3);
  // paper chain, lanterns, show posters and bats on the wall
  for (let i = 0; i < 24; i++) g += ell(8 + i * 15.5, 246 + 13 * Math.sin((i % 8) / 8 * Math.PI), 9, 5, 'none', [C.pink, C.mint, C.gold][i % 3], 3);
  [[14, 262, C.gold, C.goldD], [358, 262, '#e07f3f', '#8a4318']].forEach(([x, y, c, d]) => { g += lantern(x, y, c, d, 26); });
  [[134, 362, C.gold], [228, 358, C.pink], [356, 340, C.mint]].forEach(([x, y, c], i) => { g += rect(x - 13, y - 22, 26, 34, C.cream, C.creamD, 2, 2) + (i === 1 ? path(`M${x - 8} ${y + 4} v-12 a8 8 0 0 1 16 0 v12 l-4 -3 -4 3 -4 -3Z`, '#cfc4e4', '#6a5a90', 1.4) : ell(x, y - 6, 8, 8, c, '#5a3a40', 1.6) + path(`M${x - 7} ${y + 5} h14`, 'none', '#4a2a62', 2.4)) + circ(x, y - 19, 2, C.red); });
  g += [[116, 290], [256, 250], [358, 366]].map(([x, y]) => path(`M${x} ${y} q8 -10 14 0 q7 -10 14 0 q-7 -3 -8 5 q-6 -6 -12 0 q-1 -8 -8 -5Z`, '#2a1c40')).join('');
  g += wandStick(212, 372, C.pink, false, -14) + wandStick(286, 372, C.gold, true, 12) + wandStick(180, 372, C.mint, true, -6);
  B.push(g);
}

// --- showman's wagon (top right) ---
{
  let g = rect(1214, 262, 370, 250, C.teal, C.tealD, 4, 10);
  for (let x = 1232; x < 1580; x += 26) g += path(`M${x} 270 V500`, 'none', '#4f939a', 2.4);
  g += path('M1198 270 Q1220 224 1300 222 H1500 Q1580 224 1600 270 Z', C.red, C.redD, 4) + rect(1196, 264, 408, 14, C.cream, C.goldD, 2.4, 6);
  g += bulbs(1210, 1590, 286, 34, 4);
  [1258, 1470].forEach((x) => {
    g += rect(x, 302, 76, 64, '#f6cd78', C.cream, 6, 8) + path(`M${x + 38} 302 v64 M${x} 334 h76`, 'none', C.cream, 3) + path(`M${x} 302 q26 4 20 30 q-2 20 -20 34Z M${x + 76} 302 q-26 4 -20 30 q2 20 20 34Z`, C.red, C.redD, 1.6);
    g += rect(x - 10, 368, 96, 11, C.wood, C.woodD, 2.2, 3);
  });
  g += rect(1362, 298, 80, 130, C.cream, C.goldD, 4, 40) + rect(1374, 312, 56, 108, C.mint, C.mintD, 2, 28) + circ(1420, 374, 4.4, C.gold, C.goldD, 1.4);
  g += rect(1214, 396, 148, 11, C.wood, C.woodD, 2.2, 3) + rect(1442, 396, 142, 11, C.wood, C.woodD, 2.2, 3);
  // the showman's washing line, his wall plates and crockery
  g += path('M1218 292 Q1290 306 1354 292', 'none', C.cream, 1.6);
  [[1224, C.pink, C.pinkD], [1328, C.gold, C.goldD]].forEach(([x, c, d]) => { g += path(`M${x} 298 h22 l-3 28 h-16Z`, c, d, 1.8) + rect(x + 1, 293, 4, 9, C.wood) + rect(x + 17, 293, 4, 9, C.wood); });
  g += path('M1250 299 h18 v20 q-9 8 -18 0Z', C.cream, C.creamD, 1.8) + path('M1252 306 h14 M1252 313 h14', 'none', C.red, 3) + path('M1294 301 h24 q2 14 -4 24 h-16 q-6 -10 -4 -24Z', C.cream, C.creamD, 1.8) + path('M1297 309 h18 M1298 317 h16', 'none', C.red, 3);
  g += brush(1462, 396, '#3f8f94', '#1c5258') + brush(1538, 396, '#8a5a34', '#4a2a14') + brush(1578, 396, '#3f7c66', '#1f4a36');
  [[1348, 350], [1454, 292], [1566, 340]].forEach(([x, y]) => { g += circ(x, y, 13, C.cream, '#35527c', 2.4) + circ(x, y, 6, 'none', '#6f97c8', 2.4); });
  // geraniums and a lantern
  [1232, 1558].forEach((x) => { g += path(`M${x - 11} 378 h22 l-4 18 h-14Z`, '#b8643c', '#6a3418', 2) + [-9, 0, 9].map((d, i) => circ(x + d, 370 - (i === 1 ? 7 : 0), 6, C.red, C.redD, 1.2)).join(''); });
  B.push(g);
  B.push(flag(1300, 222, C.gold, 0.4), flag(1500, 222, C.mint, 2.1), flag(140, 112, C.red, 1.2), flag(330, 140, C.mint, 3));
}

// --- tall lamp posts and the strings between them ---
[[424, 118], [1178, 118]].forEach(([x, y]) => {
  B.push(rect(x - 6, y, 12, 620, '#3a3560', '#1f1b3a', 2) + rect(x - 14, 700, 28, 40, '#3a3560', '#1f1b3a', 2, 4) + circ(x, y - 6, 11, C.gold, C.goldD, 2));
});
B.push(lampString(-10, 70, 424, 118, 74, 17, 4), lampString(424, 118, 800, 20, 70, 14, 4), lampString(800, 20, 1178, 118, 70, 14, 4), lampString(1178, 118, 1610, 62, 80, 17, 4));
B.push(lampString(424, 160, 560, 300, 36, 7, 0), lampString(1040, 300, 1178, 160, 36, 7, 0));

// --- bunting under the lamp strings, loose balloons, a kite, sparrows on the wires ---
B.push(bunting(-10, 78, 424, 130, 116, 13), bunting(424, 130, 800, 34, 104, 11, 3), bunting(800, 34, 1178, 130, 104, 11, 5), bunting(1178, 130, 1610, 70, 122, 13, 2));
[[196, 46, C.red, C.redD], [224, 66, C.gold, C.goldD], [566, 150, C.pink, C.pinkD], [1100, 190, '#6f97c8', '#35527c'], [1262, 70, C.mint, C.mintD], [1390, 182, '#e07f3f', '#8a4318'], [1560, 40, C.red, C.redD], [352, 56, '#9c6fae', '#553a66']].forEach(([x, y, c, d]) => {
  B.push(path(`M${x} ${y + 27} q-9 14 0 26 q8 12 -2 24`, 'none', '#d8c9e8', 1.3), balloon(x, y, c, d, 0.9));
});
B.push(path('M1348 112 q24 12 8 30 q-14 16 14 28', 'none', '#e8dcf0', 1.4), path('M1348 30 L1378 66 L1348 112 L1318 66Z', C.gold, C.goldD, 2.4), path('M1348 30 L1378 66 H1348Z M1348 66 V112 L1318 66Z', C.red), path('M1348 30 V112 M1318 66 H1378', 'none', C.redD, 2),
  path('M1348 80 Q1300 170 1226 196 Q1204 200 1184 236', 'none', '#e8dcf0', 1.2));
[[1358, 130], [1356, 150], [1368, 167]].forEach(([x, y], i) => B.push(path(`M${x - 8} ${y - 5} L${x + 8} ${y + 5} V${y - 5} L${x - 8} ${y + 5}Z`, DUO[i + 1][0], DUO[i + 1][1], 1.2)));
[[104, 110, 1], [132, 116, -1], [318, 119, 1], [640, 84, -1], [662, 76, -1], [930, 74, 1], [1268, 140, -1], [1460, 122, 1], [1484, 116, 1]].forEach(([x, y, f]) => B.push(sparrow(x, y, f)));

// --- the carousel ---
{
  let g = shadow(800, 786, 310, 26, 0.35);
  // back wall of the carousel
  g += rect(550, 480, 500, 232, '#5a3a6c', C.plumD, 3);
  for (let x = 564; x < 1040; x += 62) g += rect(x, 500, 46, 150, '#6d4a80', C.gold, 2.4, 22) + ell(x + 23, 544, 13, 17, '#cfe4ee', C.goldD, 3) + starShape(x + 23, 610, 9, C.gold, C.goldD);
  // central column with mirrors
  g += rect(742, 486, 116, 228, C.cream, C.goldD, 4);
  g += rect(754, 500, 92, 96, C.mint, C.goldD, 3, 40) + ell(800, 548, 30, 38, '#cfe4ee', C.gold, 5) + path('M784 532 q10 -16 26 -12', 'none', '#fff', 4);
  g += rect(754, 610, 92, 62, C.red, C.redD, 3, 8) + starShape(800, 641, 22, C.gold, C.goldD) + [762, 838].map((x) => circ(x, 620, 4, C.cream) + circ(x, 662, 4, C.cream)).join('');
  g += rect(742, 678, 116, 16, C.gold, C.goldD, 2);
  // deck
  g += rect(532, 706, 536, 20, '#c98d54', C.woodD, 3, 6);
  for (let x = 552; x < 1060; x += 34) g += path(`M${x} 708 v16`, 'none', C.woodD, 1.6);
  g += rect(540, 724, 520, 50, C.red, C.redD, 3, 8);
  for (let i = 0; i < 7; i++) { const x = 578 + i * 74; g += rect(x - 30, 731, 60, 36, C.cream, C.goldD, 2.4, 12) + (i % 2 ? ell(x, 749, 18, 11, C.mint, C.mintD, 2) : starShape(x, 749, 13, C.gold, C.goldD)); }
  for (let i = 0; i < 8; i++) g += bulb(541 + i * 74, 749, 5);
  g += rect(524, 774, 552, 14, C.wood, C.woodD, 2.4, 6);
  B.push(g);
}
// horses on their poles (facing left when flip = 1)
function horse(x, y, s, flip, coat, coatD, mane, cloth, clothD) {
  let g = `<g transform="scale(${flip} 1)">`;
  g += path('M-34 2 Q-52 8 -50 30 L-42 32 Q-42 16 -26 14 M-18 10 L-24 34 L-36 38 M22 8 Q38 20 30 40 L40 44 M34 0 Q56 8 52 34 L60 34', 'none', coatD, 9);
  g += path('M-34 2 Q-52 8 -50 30 M-18 10 L-24 34 L-36 38 M22 8 Q38 20 30 40 M34 0 Q56 8 52 34', 'none', coat, 5);
  g += path('M38 -12 Q66 -16 66 16 Q58 4 44 6Z', mane, '#2a1a20', 2);
  g += ell(6, -2, 40, 20, coat, coatD, 2.6);
  g += path('M-22 -6 L-40 -44 Q-44 -56 -30 -56 L-20 -52 L-2 -14Z', coat, coatD, 2.6);
  g += path('M-30 -54 Q-48 -58 -64 -38 Q-66 -26 -54 -28 L-34 -38 Z', coat, coatD, 2.6) + path('M-36 -55 l2 -13 8 11', coat, coatD, 2) + circ(-44, -44, 2.6, '#2a1a20') + path('M-58 -36 L-44 -30 M-52 -46 L-44 -30 L-30 -30 L-6 -18', 'none', C.red, 2.6);
  g += path('M-26 -58 Q-6 -52 -6 -34 Q0 -24 4 -18 Q-12 -20 -16 -30 Q-22 -34 -20 -44Z', mane, '#2a1a20', 2);
  g += path('M-10 -20 Q8 -28 26 -20 L30 8 Q10 18 -12 10Z', cloth, clothD, 2.4) + path('M-12 6 Q9 14 30 4', 'none', C.gold, 3.4) + path('M-4 -22 q12 -10 24 0', C.woodD, '#2a1408', 2);
  g += circ(-4, -4, 3.4, C.gold) + circ(10, -6, 3.4, C.gold) + circ(22, -4, 3.4, C.gold) + '</g>';
  return at(x, y, g, s);
}
const pole = (x) => { let g = rect(x - 4, 478, 8, 236, C.gold, C.goldD, 1.6); for (let y = 488; y < 700; y += 17) g += path(`M${x - 4} ${y + 8} L${x + 4} ${y}`, 'none', C.cream, 2.4); return g; };
B.push(pole(606), pole(706), pole(900), pole(1000));
B.push(horse(606, 612, 1.05, 1, '#f4e9d4', '#9d8766', C.gold, C.red, C.redD), horse(706, 654, 1.1, 1, '#c98a55', '#70421f', '#f4e6c6', C.mint, C.mintD));
B.push(horse(900, 650, 1.1, -1, '#8d88a8', '#47425f', '#f4e6c6', C.gold, C.goldD), horse(1000, 606, 1.05, -1, '#f4e9d4', '#9d8766', '#b0563c', '#6f97c8', '#35527c'));
{
  // roof: tent panels, painted crest band and scalloped valance
  let g = '';
  const apex = [800, 276];
  for (let i = 0; i < 12; i++) {
    const a = 512 + i * 48, b = a + 48;
    g += path(`M${apex[0]} ${apex[1]} Q${n((apex[0] + a) / 2)} 388 ${a} 446 H${b} Q${n((apex[0] + b) / 2)} 388 ${apex[0]} ${apex[1]}Z`, i % 2 ? C.cream : C.red, i % 2 ? C.creamD : C.redD, 2.4);
  }
  g += flag(800, 278, C.gold, 1.7) + circ(800, 278, 11, C.gold, C.goldD, 2.4);
  g += rect(504, 442, 592, 50, C.mint, C.mintD, 3, 8);
  for (let i = 0; i < 9; i++) {
    const x = 538 + i * 65.5;
    g += ell(x, 467, 22, 18, C.cream, C.goldD, 3) + (i === 5 || i === 7 ? at(x, 467, bow(), 0.8) : i % 3 === 0 ? starShape(x, 467, 11, C.red, C.redD) : i % 3 === 1 ? path(`M${x - 11} 472 q5 -16 11 -3 q6 -13 11 3 q-11 8 -22 0Z`, C.pink, C.pinkD, 1.6) : circ(x, 467, 8, '#6f97c8', '#35527c', 2) + circ(x, 467, 3, C.gold));
    if (i < 8) g += path(`M${x + 25} 455 q8 12 16 0 M${x + 25} 478 q8 -12 16 0`, 'none', C.gold, 3.4);
  }
  g += bulbs(512, 1090, 444, 34, 4);
  for (let i = 0; i < 14; i++) { const x = 504 + i * 42.3; g += path(`M${n(x)} 492 h42.3 q-6 26 -21 26 q-15 0 -21 -26Z`, i % 2 ? C.cream : C.red, i % 2 ? C.creamD : C.redD, 2) + circ(x + 21, 521, 4, C.gold, C.goldD, 1); }
  B.push(g);
}

B.push(sweetCone(912, 724, -70), sweetCone(976, 724, 65), sweetCone(960, 708, -12), wandStick(826, 708, C.pink, false, -10), wandStick(878, 708, C.mint, true, 10), wandStick(792, 708, C.gold, true, -4));

// --- ticket booth ---
{
  let g = shadow(487, 796, 62, 10);
  g += rect(444, 560, 86, 232, C.mint, C.mintD, 3, 4);
  g += path('M434 566 Q452 552 487 512 Q522 552 540 566Z', C.red, C.redD, 3) + path('M487 512 V566 M466 544 L458 566 M508 544 L516 566', 'none', C.cream, 3) + circ(487, 508, 6, C.gold, C.goldD, 1.6);
  g += rect(450, 570, 74, 18, C.cream, C.goldD, 2, 3) + tiny(487, 583, 'KAARTJES', 10);
  g += rect(456, 594, 62, 68, '#f6cd78', C.goldD, 3, 6);
  g += circ(487, 626, 13, '#eab790', '#9c6a48', 1.6) + path('M473 624 Q474 604 487 607 Q503 604 501 626 Q492 614 473 624Z', '#8a4a24') + circ(482, 627, 1.6, '#2a1a20') + circ(492, 627, 1.6, '#2a1a20') + path('M482 633 q5 4 10 0', 'none', '#8a3a30', 1.6) + path('M466 662 Q466 640 487 640 Q508 640 508 662Z', '#6f97c8', '#35527c', 2);
  g += rect(438, 662, 98, 12, C.wood, C.woodD, 2.4, 3);
  g += rect(452, 684, 70, 90, C.cream, C.creamD, 2.4, 6) + starShape(487, 728, 22, C.red, C.redD) + bulbs(450, 524, 679, 18.5, 3.4);
  B.push(g);
}

// --- high striker ---
{
  let g = shadow(1128, 790, 50, 9);
  g += rect(1110, 250, 36, 520, C.cream, C.goldD, 3, 6);
  for (let i = 0; i < 10; i++) { const y = 288 + i * 46; g += rect(1114, y, 28, 40, [C.red, C.gold, C.mint][Math.floor(i / 4)], null, 0, 3) + path(`M1114 ${y + 40} h28`, 'none', C.goldD, 1.6); }
  g += path('M1128 270 V756', 'none', '#4a3a50', 3) + rect(1117, 560, 22, 14, '#aab4c4', '#4a5264', 2, 4);
  g += path('M1102 254 Q1102 214 1128 214 Q1154 214 1154 254Z', C.gold, C.goldD, 3) + circ(1128, 210, 6, C.goldD) + rect(1098, 250, 60, 9, C.gold, C.goldD, 2, 3);
  g += path('M1092 770 H1164 L1158 796 H1098Z', C.wood, C.woodD, 3) + ell(1128, 768, 20, 7, C.red, C.redD, 2);
  g += path('M1150 752 L1180 690', 'none', C.woodD, 8) + rect(1166, 668, 34, 24, C.wood, C.woodD, 2.4, 5) + path('M1172 668 v24 M1194 668 v24', 'none', '#c9ccd6', 3);
  B.push(g);
}

// --- prize stall (left) ---
{
  let g = shadow(226, 900, 236, 20, 0.35);
  g += rect(18, 468, 416, 340, '#3f7c70', '#1f4a42', 4);
  for (let x = 40; x < 430; x += 26) g += path(`M${x} 472 V800`, 'none', '#4a8c7e', 3);
  // hanging rail with prizes
  g += path('M22 502 H430', 'none', C.gold, 5);
  const hang = [40, 74, 112, 150, 196, 238, 282, 322, 366, 408];
  hang.forEach((x, i) => {
    const [c, d] = DUO[(i * 3) % 8];
    g += path(`M${x} 502 v10`, 'none', C.cream, 2);
    const k = i % 5;
    if (k === 0) g += ball(x, 546, 15, c, C.cream);
    else if (k === 1) g += at(x, 548, fishBag(0, 0));
    else if (k === 2) g += path(`M${x} 510 L${x + 17} 530 L${x} 556 L${x - 17} 530Z`, c, d, 2) + path(`M${x} 510 V556 M${x - 17} 530 H${x + 17}`, 'none', C.cream, 2) + path(`M${x} 556 q-6 7 0 12`, 'none', d, 2);
    else if (k === 3) g += rect(x - 9, 512, 18, 40, c, d, 2, 9) + rect(x - 17, 512, 34, 17, c, d, 2, 7) + path(`M${x - 9} 538 h18`, 'none', C.cream, 3);
    else g += bunny(x, 562, c, d, 0.72);
  });
  g += [[303, C.mint, C.mintD], [388, '#5c9a80', '#2f5c48']].map(([x, c, d]) => path(`M${x} 502 v12`, 'none', C.cream, 2) + fan(x, 546, c, d)).join('');
  // shelves full of prizes
  [590, 676, 762].forEach((y, row) => {
    for (let x = 40; x < 420; x += r(31, 40)) g += prize(x, y);
    g += rect(18, y, 416, 11, C.wood, C.woodD, 2.4) + rect(18, y + 11, 416, 5, '#1f4a42', null, 0, 0, ' opacity="0.6"');
    g += path(`M${60 + row * 9} ${y + 1} h24 M${250 - row * 14} ${y + 1} h30`, 'none', '#c4905c', 3);
  });
  g += giraffe(398, 762, 1.05);
  g += medal(398, 590, '#6f97c8') + medal(328, 762, C.red) + medal(370, 748, C.mint) + fan(152, 588, C.mint, C.mintD) + fan(204, 590, '#5c9a80', '#2f5c48');
  g += toyBike(228, 676, C.red) + toyBike(322, 676, '#3f8f94');
  g += medal(112, 762, C.mint) + medal(166, 762, C.red) + medal(140, 748, '#6f97c8');
  // counter
  g += rect(8, 800, 436, 14, C.wood, C.woodD, 3, 4) + rect(16, 814, 420, 78, C.cream, C.creamD, 3);
  for (let x = 16; x < 420; x += 60) g += rect(x + 30, 816, 30, 74, C.red);
  g += rect(150, 832, 152, 40, C.gold, C.goldD, 3, 12) + tiny(226, 859, 'PRIJZEN', 22, '#5a1f1c') + bulbs(24, 428, 822, 31, 3.6);
  // posts and awning
  g += rect(10, 440, 14, 452, C.cream, C.creamD, 2.4) + rect(428, 440, 14, 452, C.cream, C.creamD, 2.4);
  g += awning(-4, 394, 462, 72, C.red, C.cream, 11) + bulbs(14, 440, 394, 30, 4);
  B.push(g);
}

// --- oliebollen and candyfloss stand (right) ---
{
  let g = shadow(1388, 900, 226, 20, 0.35);
  g += rect(1186, 488, 402, 290, C.cream, C.creamD, 4);
  for (let x = 1208; x < 1580; x += 30) g += path(`M${x} 492 V770`, 'none', '#e6d2a8', 8);
  // hanging rail with pans, a garland, paper lanterns, price cards and a shelf of syrup jars
  g += path('M1196 512 H1578', 'none', C.woodD, 5);
  for (let i = 0; i < 26; i++) g += ell(1198 + i * 15, 502 + 7 * Math.sin((i % 6) / 6 * Math.PI), 9, 5, i % 2 ? '#3f7c66' : '#5c9a70', '#1f4a36', 1.2) + (i % 4 === 2 ? circ(1198 + i * 15, 509, 4, C.red, C.redD, 1) : '');
  [1216, 1300, 1474].forEach((x, i) => { g += path(`M${x} 512 v14`, 'none', C.woodD, 2.4) + circ(x, 540, 15, ['#c47a3c', '#8d93a6', '#c47a3c'][i], '#4a2a20', 2.6) + circ(x, 540, 8, 'none', '#f4e6c6', 1.6); });
  [[1346, C.red, C.redD], [1434, C.gold, C.goldD], [1540, C.mint, C.mintD]].forEach(([x, c, d]) => { g += lantern(x, 511, c, d, 28); });
  [[1258, '\u20ac2'], [1390, '\u20ac4'], [1508, '\u20ac3']].forEach(([x, t]) => { g += path(`M${x} 512 l-9 16 M${x} 512 l9 16`, 'none', '#8a6a3c', 1.2) + rect(x - 16, 527, 32, 18, C.cream, C.goldD, 2, 3) + tiny(x, 540, t, 11); });
  [592, 672].forEach((y, row) => {
    for (let x = 1210; x < 1570;) {
      const k = Math.floor(R() * 5), [c] = pick(DUO);
      if (k === 0) g += bottle(x, y, pick(['#b0413a', '#3f7c66', '#d9912f', '#7a4a8a']), r(34, 46));
      else if (k === 1) g += jar(x, y, c);
      else if (k === 2) g += path(`M${x - 13} ${y} v-28 l4 -5 4 5 5 -5 5 5 4 -5 4 5 v28Z`, row ? C.mint : '#e8a070', '#6a4a30', 1.6) + circ(x, y - 13, 7, C.cream);
      else if (k === 3) g += [0, 1, 2, 3].map((i) => ell(x, y - 4 - i * 5, 17, 4, '#f7f1e2', '#8a7a6a', 1.4)).join('');
      else g += ball(x - 8, y, 9, '#c98a3e', '#e8b45c') + ball(x + 9, y, 9, '#b97a30', '#e8b45c') + ball(x, y - 12, 9, '#c98a3e', '#e8b45c');
      x += r(34, 42);
    }
    g += rect(1186, y, 402, 10, C.wood, C.woodD, 2.4);
  });
  // counter
  g += rect(1172, 772, 424, 14, C.wood, C.woodD, 3, 4) + rect(1180, 786, 408, 108, C.red, C.redD, 3);
  g += rect(1196, 800, 376, 80, 'none', C.gold, 3, 10) + rect(1262, 816, 246, 46, C.cream, C.goldD, 3, 14) + tiny(1385, 847, 'OLIEBOLLEN', 26, '#8a2a20') + bulbs(1190, 1576, 794, 29.5, 3.6);
  // frying pan with a heap of oliebollen
  g += rect(1204, 750, 120, 22, '#4a4660', '#221e36', 2.6, 8);
  for (let i = 0; i < 20; i++) { const row = i < 9 ? 0 : i < 16 ? 1 : 2, x = 1214 + row * 14 + (i - [0, 9, 16][row]) * 12.6, y = 748 - row * 13; g += circ(x, y, 9.5, pick(['#c4822f', '#b5732a', '#d39340']), '#70430f', 1.6) + circ(x - 2, y - 3, 3, '#f6e6c0', null, 0, ' opacity="0.8"'); }
  g += tin(1430, 772, C.gold) + mug(1404, 772) + mug(1492, 738) + tin(1366, 672, C.red);
  // candyfloss machine with sticks of floss
  g += rect(1478, 736, 92, 36, '#c9ccd6', '#5a6074', 2.6, 8) + ell(1524, 736, 50, 11, '#dfe2ea', '#5a6074', 2.4);
  g += ell(1524, 716, 30, 20, C.pink, C.pinkD, 2) + ell(1508, 722, 18, 13, '#efacc0') + ell(1540, 712, 19, 14, '#efacc0') + path('M1500 718 q20 -20 40 0', 'none', '#f8d4de', 3);
  [[1346, C.pink, C.pinkD], [1380, '#a9d8e6', '#4f8ba3']].forEach(([x, c, d]) => { g += path(`M${x} 772 V726`, 'none', C.cream, 4) + circ(x, 708, 19, c, d, 2) + circ(x - 11, 718, 12, c) + circ(x + 12, 715, 12, c) + path(`M${x - 10} 704 q10 -12 20 0`, 'none', '#fff4f4', 2.6); });
  g += rect(1180, 470, 13, 424, C.gold, C.goldD, 2.4) + rect(1581, 470, 13, 424, C.gold, C.goldD, 2.4);
  g += awning(1162, 434, 448, 58, C.mint, C.cream, 11) + bulbs(1180, 1590, 434, 29, 4);
  B.push(g);
}

// --- visitors behind the front stalls ---
B.push(person(1086, 884, { s: 0.92, coat: '#d9a13c', coatD: '#8a6015', hair: '#3a2418', scarf: C.teal, hat: null, arm: 1 }));
B.push(person(494, 884, { s: 0.95, coat: '#3f8a70', coatD: '#1f5040', hair: '#b8682c', scarf: C.cream, hat: C.red }));
B.push(person(544, 878, { s: 0.62, coat: '#d4606c', coatD: '#8a2f3c', hair: '#e0b25a', hat: '#6f97c8' }));
// a balloon in the child's hand
B.push(path('M575 781 Q596 730 584 686', 'none', C.cream, 1.6), live('bob', balloon(584, 660, '#e07f3f', '#8a4318'), 1));

// --- duck pond ---
{
  let g = shadow(690, 962, 176, 18, 0.35);
  g += path('M512 892 V932 A178 46 0 0 0 868 932 V892Z', C.wood, C.woodD, 3);
  for (let x = 532; x < 860; x += 28) g += path(`M${x} 900 v${n(30 + 40 * Math.sqrt(Math.max(0, 1 - ((x - 690) / 178) ** 2)))}`, 'none', C.woodD, 2);
  g += ell(690, 892, 178, 46, C.cream, C.goldD, 3.4) + ell(690, 894, 158, 36, '#5fa9b8', '#2f6a7a', 3);
  g += path('M580 900 q14 -6 28 0 M700 916 q14 -6 28 0 M760 882 q14 -6 28 0 M640 876 q10 -5 20 0', 'none', '#bfe7ef', 2.4);
  g += duck(588, 890, 0.9) + duck(650, 912, 1, -1) + duck(742, 894, 0.95) + duck(806, 902, 0.85, -1) + duck(690, 876, 0.8, -1);
  g += bulbs(540, 840, 948, 33, 3.4);
  // a fishing rod resting against the pond
  g += path('M522 966 L588 846', 'none', '#b8864a', 5) + path('M588 846 q22 6 18 40', 'none', C.cream, 1.4) + path('M606 886 q0 7 -6 5', 'none', '#c9ccd6', 2);
  B.push(g);
}
// --- hoopla table ---
{
  let g = shadow(980, 970, 112, 12, 0.35);
  g += rect(890, 880, 12, 92, C.woodD) + rect(1060, 880, 12, 92, C.woodD);
  g += rect(880, 862, 202, 20, C.gold, C.goldD, 2.6, 5) + path('M884 882 H1078 V926 q-12 14 -24 0 q-12 14 -24 0 q-12 14 -24 0 q-12 14 -24 0 q-12 14 -25 0 q-12 14 -25 0 q-12 14 -24 0 q-12 14 -24 0Z', '#6f97c8', '#35527c', 2.6);
  [[902, C.red], [932, '#3f7c66'], [962, '#7a4a8a'], [1040, '#d9912f']].forEach(([x, c], i) => { g += bottle(x, 864, c, 42); if (i % 2) g += ell(x, 830, 13, 5, 'none', C.gold, 3); });
  g += [986, 1012].map((x, i) => rect(x - 11, 842, 22, 22, i ? C.mint : C.pink, i ? C.mintD : C.pinkD, 2, 3) + circ(x, 853, 5, C.cream)).join('');
  g += ell(912, 905, 17, 8, 'none', C.gold, 4) + ell(954, 909, 17, 8, 'none', C.red, 4) + ell(1012, 906, 17, 8, 'none', C.mint, 4);
  B.push(g);
}

// --- spare hoops, a basket of balls and two prizes under the hoopla table ---
{
  let g = [0, 1, 2, 3].map((i) => ell(922, 966 - i * 6, 22, 7, 'none', [C.gold, C.red, C.mint, '#6f97c8'][i], 4)).join('');
  g += ball(976, 952, 11, C.red, C.cream) + ball(1000, 952, 11, C.mint, C.cream) + path('M956 944 H1018 L1008 974 H966Z', '#c4905c', C.woodD, 2.4) + path('M962 955 H1012', 'none', C.woodD, 1.6);
  g += box(1040, 974, 34, 30, C.pink, C.pinkD) + bunny(1090, 992, '#6f97c8', '#35527c', 0.7);
  B.push(g);
}
// --- what visitors left along the front: a few paper bags, cups and lost balls ---
{
  const bag = (x, y, c, d) => shadow(x, y, 16, 4) + path(`M${x - 13} ${y} v-24 l4 -5 4 5 5 -5 5 5 4 -5 4 5 v24Z`, c, d, 1.8) + circ(x, y - 12, 6, C.cream);
  const cup = (x, y, c) => shadow(x, y, 12, 3) + path(`M${x - 10} ${y - 22} H${x + 10} L${x + 7} ${y} H${x - 7}Z`, C.cream, C.creamD, 1.8) + rect(x - 9, y - 15, 18, 7, c);
  B.push(bag(36, 868, C.gold, C.goldD), cup(108, 866, C.red), ball(200, 978, 13, '#6f97c8', C.cream), cup(468, 918, C.teal), bag(860, 998, C.pink, C.pinkD),
    ball(1180, 996, 14, C.gold, C.red), bag(1390, 962, '#e07f3f', '#8a4318'), cup(1586, 872, C.gold));
}

// --- front corners: crates (left), balloon cart (right), bench, barrel ---
function crate(x, y, w, h) {
  return rect(x, y - h, w, h, '#b07c48', C.woodD, 2.6, 3) + path(`M${x} ${y - h / 2} h${w} M${x + 9} ${y - h} v${h} M${x + w - 9} ${y - h} v${h}`, 'none', C.woodD, 2);
}
B.push(shadow(90, 992, 96, 12), crate(14, 994, 84, 58), crate(100, 996, 62, 40), crate(24, 936, 58, 36));
B.push(ball(122, 956, 17, C.red, C.cream), ball(150, 958, 14, C.mint, C.cream), box(52, 900, 32, 24, C.pink, C.pinkD));
{
  let g = shadow(290, 978, 84, 9);
  g += rect(212, 940, 156, 13, C.wood, C.woodD, 2.4, 4) + rect(212, 908, 156, 11, C.wood, C.woodD, 2.4, 4) + path('M222 908 V980 M358 908 V980', 'none', '#2e2a48', 7);
  B.push(g);
}
{
  let g = shadow(1512, 988, 80, 11);
  g += path('M1440 912 H1572 L1562 962 H1450Z', C.mint, C.mintD, 3) + path('M1440 914 L1412 884', 'none', C.woodD, 7) + [1470, 1542].map((x) => circ(x, 966, 22, '#3a3050', C.gold, 4) + circ(x, 966, 5, C.gold)).join('');
  g += rect(1454, 924, 104, 26, C.cream, C.goldD, 2, 6) + tiny(1506, 942, 'BALLONNEN', 12);
  B.push(g);
}
B.push(shadow(400, 1000, 40, 8), rect(1100, 902, 58, 74, '#a8683c', C.woodD, 3, 16), path('M1100 920 h58 M1100 958 h58', 'none', '#4a4660', 5), ell(1129, 904, 29, 9, '#c4905c', C.woodD, 2.4));

// --- dropped things on the cobbles ---
const litter = [[196, 902], [386, 908], [470, 976], [846, 988], [1040, 990], [1190, 920], [1345, 978], [1246, 996], [436, 938], [120, 884], [1400, 908], [868, 806]];
litter.forEach(([x, y], i) => B.push(i % 3 === 0 ? paperCone(x, y, r(-100, 100)) : ticketStub(x, y, r(-40, 40), pick([C.cream, C.pink, C.mint, C.gold]))));
for (let i = 0; i < 260; i++) {
  const x = r(0, 1600), y = r(800, 996);
  B.push(rect(x, y, r(3, 8), 3, pick([C.red, C.cream, C.gold, C.mint, C.pink, '#6f97c8']), null, 0, 1, ` transform="rotate(${n(r(0, 180))} ${n(x)} ${n(y)})" opacity="0.8"`));
}
[[180, 996], [506, 994], [1090, 996], [1262, 912], [430, 872]].forEach(([x, y]) => B.push(cobbleTuft(x, y)));
[[430, 910, C.pink], [1180, 862, C.mint], [850, 830, C.red], [190, 940, C.gold]].forEach(([x, y, c]) => B.push(ell(x, y, 16, 7, c, '#3a2030', 1.4) + path(`M${x - 16} ${y} l-8 -3 v7z`, c, '#3a2030', 1)));

// --- steam from the pan and the candyfloss swirl ---
[[1228, 700, 0], [1262, 686, 1.6], [1294, 702, 3]].forEach(([x, y, d]) => B.push(live('steam', path(`M${x} ${y} q-9 -12 0 -24 q9 -12 0 -24`, 'none', '#fff8ec', 5, ' opacity="0.55"'), d)));

// ================================================================
// FOREGROUND — things that tuck hidden objects partly away
// ================================================================
const F = [];
// prize stall: a few big prizes standing in front of the shelves
F.push(ball(96, 591, 17, '#6f97c8', C.cream));
F.push(box(236, 590, 34, 30, C.mint, C.mintD));
F.push(vase(346, 590, C.red, C.redD));
F.push(bunny(150, 678, C.pink, C.pinkD, 0.9));
F.push(drum(312, 677));
F.push(doll(72, 762, '#6f97c8', '#35527c'));
F.push(ball(262, 763, 18, C.gold, C.red));
F.push(box(178, 801, 40, 24, '#e07f3f', '#8a4318'));
F.push(ball(380, 802, 15, C.mint, C.cream));
F.push(jar(238, 677, C.gold));
F.push(ball(324, 591, 14, C.mint, C.cream));
F.push(box(373, 677, 30, 24, C.pink, C.pinkD));
F.push(ball(405, 591, 15, C.gold, C.red));
F.push(ball(31, 591, 14, C.pink, C.cream));
// snack stand
const bol = (x, y) => ball(x, y, 9, '#c98a3e', '#e8b45c');
F.push(bol(1327, 673) + bol(1345, 673) + bol(1336, 661));
F.push(jar(1466, 672, C.mint));
F.push(path('M1463 592 v-15 l4 -4 4 4 5 -4 5 4 4 -4 4 4 v15Z', C.mint, C.mintD, 2) + circ(1476, 585, 4, C.cream));
F.push(bottle(1420, 592, '#3f7c66', 44));
F.push(jar(1262, 672, C.red));
F.push(path('M1418 774 v-34 l5 -6 5 6 6 -6 6 6 5 -6 5 6 v34Z', C.cream, C.creamD, 2) + path('M1426 746 v24 M1440 746 v24', 'none', C.red, 5));
// pumpkin and pots on the spook train and wagon sills
F.push(ell(304, 346, 17, 12, '#e08a34', '#8a4a10', 2) + path('M304 334 v-6', 'none', '#4a6a30', 4));
F.push(path('M1290 357 h22 l-4 14 h-14Z', '#b8643c', '#6a3418', 2) + circ(1296, 352, 7, C.mint, C.mintD, 1.4) + circ(1307, 354, 7, C.mint, C.mintD, 1.4));
// ticket booth ledge and carousel rail posts
F.push(rect(517, 650, 22, 13, C.pink, C.pinkD, 1.8, 2) + rect(517, 646, 22, 6, C.cream, C.pinkD, 1.4, 2));
[[574, 726], [1026, 726]].forEach(([x, y]) => F.push(rect(x - 5, y - 40, 10, 46, C.gold, C.goldD, 2, 4) + circ(x, y - 42, 8, C.cream, C.goldD, 2)));
// duck pond front rim
F.push(path('M512 892 A178 46 0 0 0 868 892 L858 892 A168 38 0 0 1 522 892Z', C.cream, C.goldD, 2.4));
// crate corner, bench arm, cart posy and balloons
F.push(path('M62 948 q20 -16 34 2 q-16 12 -34 -2Z', C.red, C.redD, 2));
F.push(rect(330, 924, 14, 44, '#4a4470', '#221e36', 2, 5) + rect(318, 920, 40, 9, C.wood, C.woodD, 2, 4));
F.push(path('M1466 912 Q1452 860 1460 822 M1500 912 Q1506 860 1500 812 M1532 912 Q1558 876 1548 856', 'none', C.cream, 1.6));
F.push(live('bob', balloon(1460, 796, C.red, C.redD), 0.3), live('bob', balloon(1500, 786, C.gold, C.goldD), 2.2), live('bob', balloon(1548, 830, '#6f97c8', '#35527c'), 3.4));
// neighbours that tuck other hidden things partly away, each standing on the same ledge
F.push(path('M363 511 v10', 'none', C.cream, 2) + ball(362, 548, 13, C.gold, C.red));                 // beside the hanging glove
F.push(sweetCone(152, 764, 16));                                                                      // shelf, by the coin
F.push(ball(291, 677, 8, C.gold, C.red));                                                             // by the spectacles
F.push(ball(374, 762, 11, C.pink, C.cream));                                                          // by the watch
F.push(sweetCone(928, 724, -30));                                                                     // carousel deck, by the sock
F.push(ell(227, 362, 10, 9, '#e08a34', '#8a4a10', 2) + path('M227 353 v-4', 'none', '#4a6a30', 3));   // by the wand
F.push(brush(1530, 398, '#6b4479', '#3a2149'));                                                       // by the comb
F.push(rect(1293, 300, 4, 12, C.wood, C.woodD, 1) + rect(1283, 299, 4, 11, C.wood, C.woodD, 1));      // pegs on the sock
F.push(path('M981 191 h28 v6 q0 4 -5 4 h-18 q-5 0 -5 -4Z', C.mint, C.mintD, 2));                       // gondola tub
F.push(ball(87, 384, 9, C.teal, C.gold));                                                             // by the spectacles on the sill
F.push(path('M496 438 h30 v9 h-30Z', C.wood, C.woodD, 2) + circ(511, 432, 7, C.red, C.redD, 1.6));     // tower balcony by the key
F.push(mug(352, 385));                                                                                // by the mask on the sill
F.push(bol(1412, 674) + bol(1428, 674));                                                              // by the mask on the shelf
F.push(jar(1346, 592, C.gold));                                                                       // by the crown
F.push(ball(82, 977, 14, C.gold, C.red));                                                             // by the key at the crates
F.push(box(285, 996, 30, 22, C.mint, C.mintD));                                                       // by the scissors under the bench
F.push(tin(1090, 874, C.mint));                                                                       // hoopla table, by the spectacles
F.push(ball(166, 940, 15, C.teal, C.cream));                                                          // by the glove at the crates
F.push(box(982, 648, 20, 18, '#6f97c8', '#35527c'));                                                  // parcel in the saddle bag, by the bear
F.push(path('M788 686 q10 -6 14 6 l-2 16 h-12Z', C.gold, C.goldD, 2));                                // saddle flap, by the watch
F.push(ball(1192, 915, 13, C.pink, C.cream));                                                         // by the purse
F.push(box(70, 908, 28, 24, C.gold, C.goldD));                                                        // by the pinwheel
// the crowd in front, seen from behind
F.push(person(398, 1076, { s: 0.9, coat: '#6b4479', coatD: '#3a2149', hair: '#3a2418', hat: C.gold, back: true }));
F.push(person(1224, 1070, { s: 0.98, coat: C.red, coatD: C.redD, hair: '#c9762c', scarf: C.mint, back: true }));
F.push(person(1300, 1062, { s: 0.62, coat: '#6f97c8', coatD: '#35527c', hair: '#e0b25a', hat: C.pink, back: true }));

// ================================================================
// HIDDEN OBJECTS (drawn around the origin)
// ================================================================
const O = {};
O.sleutel = circ(-18, 0, 11, 'none', '#7a5414', 9) + circ(-18, 0, 11, 'none', '#dcae46', 5) + path('M-7 -3.5 H28 V12 H21 V5 H17 V10 H11 V3.5 H-7Z', '#dcae46', '#7a5414', 2);
O.schaar = path('M-6 1 L30 -13 L32 -8 L4 5Z M-6 -1 L30 13 L32 8 L4 -5Z', '#d5dbe4', '#4d5668', 2) + circ(-18, -11, 9, 'none', '#7a241f', 8) + circ(-18, 11, 9, 'none', '#7a241f', 8) + circ(-18, -11, 9, 'none', '#d4554a', 4.4) + circ(-18, 11, 9, 'none', '#d4554a', 4.4) + path('M-11 -6 L4 3 M-11 6 L4 -3', 'none', '#b9c1cd', 4) + circ(3, 0, 2.6, '#4d5668');
O.bril = path('M-27 -2 Q-30 -14 -20 -15 M27 -2 Q30 -14 20 -15', 'none', '#33203a', 3.4) + circ(-15, 2, 12, '#cfe8f2', '#33203a', 4, ' fill-opacity="0.55"') + circ(15, 2, 12, '#cfe8f2', '#33203a', 4, ' fill-opacity="0.55"') + path('M-4 -1 Q0 -7 4 -1', 'none', '#33203a', 3.4) + path('M-21 -2 l6 -5 M9 -2 l6 -5', 'none', '#fff', 2.4);
O.portemonnee = path('M-24 -6 Q-30 20 0 21 Q30 20 24 -6 Q0 2 -24 -6Z', '#b0473e', '#5f1c18', 2.6) + path('M-25 -5 Q-22 -16 0 -16 Q22 -16 25 -5 Q0 4 -25 -5Z', 'none', '#8a6020', 6) + path('M-25 -5 Q-22 -16 0 -16 Q22 -16 25 -5 Q0 4 -25 -5Z', 'none', '#e6bb55', 3) + circ(-4, -19, 4.6, '#e6bb55', '#8a6020', 1.6) + circ(4, -19, 4.6, '#e6bb55', '#8a6020', 1.6) + path('M-16 6 Q-14 14 -4 16', 'none', '#e0887c', 2.6);
O.handschoen = path('M-11 22 L-13 6 L-24 -6 Q-27 -13 -20 -12 L-12 -4 L-13 -22 Q-9.5 -28 -6 -22 L-4.5 -7 L-4 -28 Q-0.5 -33 3 -28 L3.5 -7 L6 -25 Q10 -29 12.5 -23 L11 -5 L14.5 -17 Q19 -20 20 -14 L15 8 L12 22Z', '#4f9a80', '#1f5644', 2.4) + rect(-13, 19, 27, 11, '#f4e6c6', '#1f5644', 2.2, 3) + path('M-7 20 v9 M0 20 v9 M7 20 v9', 'none', '#b99f6c', 1.6);
O.paraplu = path('M0 -34 V-42', 'none', '#3a2030', 4) + path('M0 -36 Q13 -12 9 18 Q4 14 0 19 Q-4 14 -9 18 Q-13 -12 0 -36Z', '#7a5a9c', '#3c2456', 2.4) + path('M0 -36 Q4 -10 0 19 M0 -36 Q-7 -12 -9 18', 'none', '#a98cc8', 1.8) + path('M-10 -1 Q0 5 10 -1', 'none', '#f4e6c6', 3) + path('M0 19 V34 Q0 43 8 42 Q14 40 13 34', 'none', '#55331e', 5);
O.munt = circ(0, 0, 15, '#e6bb55', '#8a6020', 3) + circ(0, 0, 9.5, '#f2d27a', '#a87a28', 2) + path('M-3 -3 L2 -6 V6 M-3 6 H6', 'none', '#8a6020', 2.6) + path('M-11 -5 Q-8 -11 -2 -12', 'none', '#fff4c4', 2.2);
O.horloge = rect(-31, -7, 62, 14, '#8a5a34', '#4a2a14', 2.2, 6) + path('M-24 0 h.1 M-19 0 h.1 M24 -3 v6', 'none', '#e8cfa0', 3) + circ(0, 0, 15, '#e6bb55', '#8a6020', 2.6) + circ(0, 0, 10.5, '#fbf6e8', '#8a6020', 1.6) + path('M0 -7 V0 L6 3', 'none', '#2a1a20', 2.2) + rect(14, -3, 5, 6, '#e6bb55', '#8a6020', 1.2, 1);
O.kam = path('M-30 -10 H30 Q33 -10 33 -6 V0 H-33 V-6 Q-33 -10 -30 -10Z', '#3f8f94', '#1c5258', 2.2) + [-29, -22, -15, -8, -1, 6, 13, 20, 27].map((x) => rect(x, -1, 4.4, 14, '#3f8f94', '#1c5258', 1.4, 2)).join('') + path('M-27 -5.5 H27', 'none', '#8fd0d0', 2);
O.sok = path('M-12 -26 H10 V4 Q10 8 16 9 Q28 11 26 20 Q22 27 6 24 Q-12 20 -12 8Z', '#f4e6c6', '#8a6a3c', 2.4) + rect(-12, -26, 22, 8, '#c4473c', '#7a241f', 2) + path('M-11 -11 H9 M-11 -3 H9 M-11 5 H9', 'none', '#c4473c', 4) + path('M19 10 Q29 13 25 21 Q22 24 17 24 Q14 17 19 10Z M-11 12 Q-3 14 -2 21 Q-10 19 -11 12Z', '#c4473c', '#7a241f', 1.4);
O.teddybeer = circ(-11, -23, 7, '#b9793f', '#66380f', 2.2) + circ(11, -23, 7, '#b9793f', '#66380f', 2.2) + ell(-15, 4, 6, 11, '#b9793f', '#66380f', 2.2, ' transform="rotate(35 -15 4)"') + ell(15, 4, 6, 11, '#b9793f', '#66380f', 2.2, ' transform="rotate(-35 15 4)"') + ell(0, 11, 15, 16, '#b9793f', '#66380f', 2.4) + ell(0, 13, 8, 9, '#e6bd84') + circ(0, -13, 14, '#b9793f', '#66380f', 2.4) + ell(0, -8, 7, 6, '#e6bd84') + circ(-5.5, -16, 2.2, '#241408') + circ(5.5, -16, 2.2, '#241408') + ell(0, -10.5, 3, 2.2, '#241408') + ell(-13, 24, 9, 7, '#b9793f', '#66380f', 2.2) + ell(13, 24, 9, 7, '#b9793f', '#66380f', 2.2) + circ(-13, 24, 3.6, '#e6bd84') + circ(13, 24, 3.6, '#e6bd84');
O.zuurstok = path('M-8 30 V-14 Q-8 -30 5 -30 Q18 -30 18 -16', 'none', '#7a241f', 13) + path('M-8 30 V-14 Q-8 -30 5 -30 Q18 -30 18 -16', 'none', '#fbf3e4', 9) + path('M-12 22 L-4 16 M-12 10 L-4 4 M-12 -2 L-4 -8 M-11 -17 L-3 -18 M-4 -29 L1 -22 M9 -30 L7 -22 M19 -24 L12 -19', 'none', '#cf3f38', 5);
O.ijsje = path('M-12 -2 H12 L0 32Z', '#d89c50', '#80501c', 2.4) + path('M-9 4 L5 18 M-4 -1 L9 9 M9 4 L-5 18 M4 -1 L-9 9', 'none', '#a86e2c', 1.6) + path('M-15 0 Q-19 -14 -9 -17 Q-10 -30 2 -29 Q14 -29 12 -17 Q20 -12 15 0 Q10 5 6 1 Q1 6 -5 1 Q-11 6 -15 0Z', '#f0a5b8', '#9c4a63', 2.4) + path('M-7 -20 Q-4 -25 1 -25', 'none', '#fde0e6', 3) + circ(3, -31, 4.6, '#c4332f', '#701610', 1.4);
O.trompet = path('M-30 -3 H16 Q26 -5 34 -14 V14 Q26 5 16 3 H-30Z', '#e6bb55', '#8a6020', 2.2) + path('M-14 3 Q-22 3 -22 9 Q-22 15 -12 15 H6 Q16 15 16 8 Q16 3 10 3', 'none', '#8a6020', 6) + path('M-14 3 Q-22 3 -22 9 Q-22 15 -12 15 H6 Q16 15 16 8 Q16 3 10 3', 'none', '#e6bb55', 2.6) + [-10, -2, 6].map((x) => path(`M${x} -3 V-12`, 'none', '#8a6020', 4) + rect(x - 3.5, -15, 7, 4, '#f4e6c6', '#8a6020', 1.4, 1)).join('') + rect(-35, -6, 6, 12, '#f2d27a', '#8a6020', 1.6, 2) + path('M-24 -1 H14', 'none', '#fff0b8', 2);
O.kroon = path('M-22 14 L-26 -13 L-12 -1 L0 -19 L12 -1 L26 -13 L22 14Z', '#eec452', '#8a5e16', 2.6) + rect(-23, 9, 46, 9, '#e0ac3a', '#8a5e16', 2.2, 3) + circ(-26, -14, 3.8, '#f2d27a', '#8a5e16', 1.6) + circ(0, -20, 3.8, '#f2d27a', '#8a5e16', 1.6) + circ(26, -14, 3.8, '#f2d27a', '#8a5e16', 1.6) + circ(0, 5, 4.4, '#c4332f', '#701610', 1.2) + circ(-13, 13.5, 2.8, '#4a7ac8') + circ(13, 13.5, 2.8, '#3f9a70') + circ(0, 13.5, 2.8, '#fbf3e4');
O.toverstaf = path('M-20 28 L8 -6', 'none', '#1c1430', 8) + path('M-20 28 L8 -6', 'none', '#43366a', 4) + path('M-20 28 L-14 21', 'none', '#f4e6c6', 5) + starShape(13, -13, 17, '#f6d352', '#8a6020') + path('M-8 -20 l3 3 M28 2 l3 3 M30 -24 l4 -3', 'none', '#fff1b8', 2.4) + path('M6 -2 Q12 8 6 16 M9 -2 Q20 4 20 14', 'none', '#e593a8', 3);
O.masker = path('M-30 -2 Q-44 4 -38 18 M30 -2 Q44 4 38 18', 'none', '#f4e6c6', 2.4) + path('M-31 -6 Q-22 -17 -8 -11 Q0 -7 8 -11 Q22 -17 31 -6 Q30 12 16 13 Q7 12 3 4 Q0 1 -3 4 Q-7 12 -16 13 Q-30 12 -31 -6Z', '#8d5aa8', '#43205a', 2.6) + ell(-15, 0, 8, 5.4, '#241234', '#e6bb55', 2) + ell(15, 0, 8, 5.4, '#241234', '#e6bb55', 2) + circ(0, -5, 2.8, '#e6bb55') + path('M-27 -8 Q-22 -13 -15 -11 M27 -8 Q22 -13 15 -11', 'none', '#e6bb55', 2);
O.hogehoed = ell(0, 15, 29, 7.5, '#3a3054', '#140e26', 2.4) + path('M-17 14 L-19 -22 Q0 -28 19 -22 L17 14 Q0 19 -17 14Z', '#3a3054', '#140e26', 2.4) + ell(0, -22, 19, 4.6, '#4c4170', '#140e26', 1.8) + path('M-17.5 3 Q0 9 17.5 3 L17 12 Q0 17 -17 12Z', '#c4473c', '#7a241f', 1.4) + path('M-12 -17 L-11 -2', 'none', '#7a70a0', 3);
O.molentje = path('M0 -6 L4 36', 'none', '#55331e', 5.6) + path('M0 -6 L4 36', 'none', '#e0b878', 2.6) + [['#c4473c', 0], ['#eec452', 90], ['#4f9a80', 180], ['#5c80bc', 270]].map(([c, a]) => `<path d="M0 -8 L-2 -32 Q14 -32 17 -18 Z" fill="${c}" stroke="#2a1a30" stroke-width="2" stroke-linejoin="round" transform="rotate(${a} 0 -8)"/>`).join('') + circ(0, -8, 4.4, '#f4e6c6', '#2a1a30', 1.8);
O.lolly = path('M0 6 V32', 'none', '#8a7a64', 6) + path('M0 6 V32', 'none', '#fbf6e8', 3.4) + circ(0, -9, 18, '#fbf3e4', '#8a2a50', 2.6) + path('M0 -9 q5 -2 4 4 q-3 7 -10 3 q-6 -5 -2 -12 q6 -9 16 -3 q9 8 4 18 q-8 12 -21 5', 'none', '#d8456c', 4.6) + path('M-10 -20 q4 -4 9 -4', 'none', '#fff', 2.4) + path('M0 13 l-9 -4 v9Z M0 13 l9 -4 v9Z', '#4f9a80', '#1f5644', 1.4);

// ================================================================
// PLACEMENTS — spot 0, spot 1, spot 2
// ================================================================
const P = (x, y, scale, rotate = 0) => ({ x, y, scale, rotate });
const def = (id, name, p0, p1, p2) => ({ id, name, svg: O[id], ...p0, spots: [p1, p2] });
const objects = [
  def('sleutel', 'Sleutel', P(259, 519, 0.72, 90), P(503, 420, 0.66, 90), P(62, 954, 0.72, 12)),
  def('schaar', 'Schaar', P(214, 667, 0.66, -6), P(140, 365, 0.66, 4), P(256, 976, 0.7, 188)),
  def('bril', 'Bril', P(270, 667, 0.6, 0), P(62, 367, 0.66, 0), P(1066, 855, 0.66, 0)),
  def('portemonnee', 'Portemonnee', P(302, 576, 0.66), P(510, 653, 0.6), P(1163, 894, 0.68, -8)),
  def('handschoen', 'Handschoen', P(345, 529, 0.6, 180), P(1327, 382, 0.6, -100), P(140, 909, 0.7, 70)),
  def('paraplu', 'Paraplu', P(450, 705, 0.8, 180), P(1165, 640, 0.8, -6), P(873, 916, 0.8, 8)),
  def('munt', 'Munt', P(139, 754, 0.7), P(1129, 896, 0.76), P(204, 794, 0.72)),
  def('horloge', 'Horloge', P(353, 751, 0.56, -4), P(770, 686, 0.62, 3), P(120, 582, 0.6, -8)),
  def('kam', 'Kam', P(1499, 388, 0.56, 0), P(398, 797, 0.62, 3), P(1022, 966, 0.7, 160)),
  def('sok', 'Sok', P(940, 716, 0.6, -75), P(176, 529, 0.68, 8), P(1280, 313, 0.55, 0)),
  def('teddybeer', 'Teddybeer', P(127, 659, 0.62), P(995, 183, 0.5), P(960, 620, 0.55, -8)),
  def('zuurstok', 'Zuurstok', P(1322, 649, 0.7, 6), P(391, 571, 0.66, -8), P(1150, 750, 0.66, 14)),
  def('ijsje', 'IJsje', P(1548, 752, 0.66, 8), P(560, 752, 0.62, -22), P(352, 650, 0.62, 4)),
  def('trompet', 'Trompet', P(284, 753, 0.66, -4), P(839, 462, 0.62, -12), P(1478, 904, 0.72, -10)),
  def('kroon', 'Kroon', P(54, 579, 0.66, -5), P(669, 461, 0.66), P(1318, 582, 0.62)),
  def('toverstaf', 'Toverstaf', P(248, 345, 0.62, 30), P(1457, 582, 0.66, -20), P(850, 690, 0.6, -12)),
  def('masker', 'Masker', P(934, 466, 0.64, 6), P(322, 366, 0.6, -4), P(1388, 660, 0.62, -5)),
  def('hogehoed', 'Hoge hoed', P(1457, 749, 0.64, 0), P(252, 926, 0.7, -6), P(392, 746, 0.64, 0)),
  def('molentje', 'Windmolentje', P(1234, 358, 0.62, 10), P(40, 869, 0.72, -14), P(652, 578, 0.62, 16)),
  def('lolly', 'Lolly', P(100, 351, 0.66, -10), P(1036, 700, 0.64, 24), P(1450, 650, 0.66, -14)),
];

// ================================================================
// AMBIENT MOTION
// ================================================================
const style = `
@media (prefers-reduced-motion: no-preference) {
  .${ID}-tw { animation: ${ID}-tw 3.6s ease-in-out infinite; }
  .${ID}-star { animation: ${ID}-star 5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  .${ID}-flag { animation: ${ID}-flag 4.2s ease-in-out infinite; transform-box: fill-box; transform-origin: left center; }
  .${ID}-bob { animation: ${ID}-bob 6s ease-in-out infinite; }
  .${ID}-ghost { animation: ${ID}-ghost 7s ease-in-out infinite; }
  .${ID}-steam { animation: ${ID}-steam 5s ease-in-out infinite; }
  @keyframes ${ID}-tw { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
  @keyframes ${ID}-star { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.6); opacity: 0.5; } }
  @keyframes ${ID}-flag { 0%, 100% { transform: scaleX(1) skewY(0deg); } 50% { transform: scaleX(0.8) skewY(8deg); } }
  @keyframes ${ID}-bob { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(2px, -5px); } }
  @keyframes ${ID}-ghost { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(0, -7px); } }
  @keyframes ${ID}-steam { 0% { transform: translate(0, 8px); opacity: 0; } 50% { opacity: 1; } 100% { transform: translate(5px, -14px); opacity: 0; } }
}`;

export default {
  id: ID,
  title: 'De Kermis',
  subtitle: 'Lampjes aan, de draaimolen staat klaar!',
  thumbColor: '#c4473c',
  since: '2027-01-02',
  width: 1600, height: 1000,
  defs,
  style,
  background: `<g>${B.join('')}</g>`,
  foreground: `<g>${F.join('')}</g>`,
  objects,
  secret: {
    spots: [
      { x: 1356, y: 203, scale: 0.62, rotate: 0, flip: true },
      { x: 318, y: 887, scale: 0.6, rotate: 0, flip: false },
      { x: 1018, y: 843, scale: 0.55, rotate: 0, flip: true },
    ],
  },
};
