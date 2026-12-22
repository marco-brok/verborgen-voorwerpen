// De Bakkerij — an old Dutch bakery early in the morning, as a cutaway of a narrow house.
//
// Layout: dawn sky and roof tiles around the gable → the flour attic (beams, sacks, hoist wheel,
// cake boxes, old signs, sleeping cat) → downstairs the shop (bread racks, glass cake counter, worn
// tiles) | a steep staircase | the bakehouse (hook rail, long floury table, brick oven) → at the far
// right a slice of street with a delivery cargo bike.
//
// Camouflage: breads, buns, biscuits, moulds and sacks in the colours of the hidden things, but never
// a second instance of a hidden kind: no other croissants, pretzels, ring cakes with icing, waffles,
// cupcakes, gingerbread people, eggs, whisks, spoons, keys, scissors, spectacles, mice, coins,
// alarm clocks, pencils, clogs, envelopes, ducks or candles anywhere.

const ID = 'bakkerij';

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
const live = (cls, inner, delay) => `<g class="${ID}-${cls}"${delay ? ` style="animation-delay:-${delay}s"` : ''}>${inner}</g>`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}">${inner}</g>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const shadow = (x, y, rx, ry, o = 0.2) => ell(x, y, rx, ry, '#2a140c', null, 0, ` opacity="${o}"`);
const tiny = (x, y, txt, size = 8, col = '#2a2018') =>
  `<text x="${n(x)}" y="${n(y)}" font-family="Verdana, sans-serif" font-size="${size}" font-weight="700" fill="${col}" text-anchor="middle">${txt}</text>`;

const C = {
  cream: '#f4e6c8', creamDark: '#c9ad80', crust: '#c9873e', crustDark: '#80481c', crustLight: '#e8b56a',
  dough: '#efd9ac', wood: '#a06a3c', woodDark: '#5c381c', woodLight: '#c99358', delft: '#2f5f96',
  delftLight: '#8fb1d4', rasp: '#b8325a', raspDark: '#741a37', brick: '#b0553a', brickDark: '#6f2e1f',
  copper: '#c9744a', copperDark: '#7c3d22', tin: '#b9c0c4', tinDark: '#697278', sack: '#cdae78', sackDark: '#86683c',
};
const BREADS = [['#c9873e', '#80481c'], ['#d9a055', '#8a5522'], ['#b0702f', '#6b3c16'], ['#e3b870', '#966a30']];

// ================================================================
// DECOY HELPERS (all stand on y unless said otherwise)
// ================================================================
// a roll on y: eight kinds, so no shelf repeats itself
function bun(x, y, w = 34, kind) {
  const k = kind === undefined ? Math.floor(R() * 8) : kind;
  const [c, d] = k === 3 ? ['#8a5228', '#4e2a10'] : pick(BREADS), h = w * (k === 4 ? 0.46 : 0.58);
  const dome = path(`M${n(x - w / 2)} ${n(y)} C${n(x - w / 2 - 2)} ${n(y - h * 1.3)} ${n(x + w / 2 + 2)} ${n(y - h * 1.3)} ${n(x + w / 2)} ${n(y)} Z`, c, d, 2);
  if (k === 0) return dome + path(`M${n(x - w * 0.22)} ${n(y - h * 0.72)} q${n(w * 0.2)} ${n(-h * 0.3)} ${n(w * 0.42)} 0`, 'none', '#f3d49a', 2.4);
  if (k === 1) return dome + path(`M${n(x - w * 0.24)} ${n(y - h * 0.5)} L${n(x + w * 0.24)} ${n(y - h * 0.84)} M${n(x - w * 0.2)} ${n(y - h * 0.84)} L${n(x + w * 0.2)} ${n(y - h * 0.5)}`, 'none', '#f6dcaa', 2.6);
  if (k === 2) return dome + path(`M${x} ${n(y - h * 0.92)} v${n(h * 0.4)} M${x} ${n(y - h * 0.55)} l${n(-w * 0.28)} ${n(h * 0.14)} M${x} ${n(y - h * 0.55)} l${n(w * 0.28)} ${n(h * 0.14)}`, 'none', d, 1.8);
  if (k === 3) { let g = dome; for (let i = 0; i < 6; i++) g += ell(x + r(-w * 0.28, w * 0.28), y - r(h * 0.25, h * 0.75), 1.8, 1.1, '#f0d9a8'); return g; }
  if (k === 4) return dome + path(`M${n(x - w * 0.3)} ${n(y - h * 0.3)} L${n(x + w * 0.3)} ${n(y - h * 0.8)}`, 'none', '#f3d49a', 3.4) + path(`M${n(x - w * 0.42)} ${n(y - 3)} h${n(w * 0.84)}`, 'none', '#f6dcaa', 2);
  if (k === 5) return dome + path(`M${n(x - w * 0.3)} ${n(y - h * 0.2)} q${n(w * 0.1)} ${n(-h * 0.7)} ${n(w * 0.5)} ${n(-h * 0.55)} q${n(w * 0.16)} ${n(h * 0.2)} ${n(-w * 0.04)} ${n(h * 0.4)} q${n(-w * 0.16)} ${n(h * 0.1)} ${n(-w * 0.14)} ${n(-h * 0.16)}`, 'none', d, 2);
  if (k === 6) { let g = dome; for (let i = 0; i < 9; i++) g += circ(x + r(-w * 0.3, w * 0.3), y - r(h * 0.2, h * 0.8), 1.2, '#4a2a12'); return g; }
  return dome + path(`M${n(x - w * 0.36)} ${n(y - h * 0.6)} q${n(w * 0.36)} ${n(-h * 0.55)} ${n(w * 0.72)} 0 q${n(-w * 0.36)} ${n(h * 0.28)} ${n(-w * 0.72)} 0 Z`, '#fbf0d4');
}
// long roll with pointed ends
function punt(x, y, w = 40) {
  const [c, d] = pick(BREADS);
  return path(`M${n(x - w / 2)} ${n(y - 3)} Q${n(x - w * 0.3)} ${n(y - w * 0.42)} ${x} ${n(y - w * 0.4)} Q${n(x + w * 0.3)} ${n(y - w * 0.42)} ${n(x + w / 2)} ${n(y - 3)} Q${x} ${n(y + 3)} ${n(x - w / 2)} ${n(y - 3)} Z`, c, d, 2) + path(`M${n(x - w * 0.25)} ${n(y - w * 0.2)} q${n(w * 0.25)} ${n(-w * 0.14)} ${n(w * 0.5)} 0`, 'none', '#f6dcaa', 2.6);
}
function knot(x, y, w = 32) {
  const [c, d] = pick(BREADS);
  return ell(x, y - w * 0.27, w * 0.5, w * 0.29, c, d, 2) + path(`M${n(x - w * 0.34)} ${n(y - w * 0.36)} q${n(w * 0.3)} ${n(w * 0.34)} ${n(w * 0.62)} ${n(w * 0.02)} M${n(x - w * 0.3)} ${n(y - w * 0.14)} q${n(w * 0.3)} ${n(-w * 0.38)} ${n(w * 0.6)} ${n(-w * 0.16)}`, 'none', d, 1.8) + ell(x, y - w * 0.28, w * 0.12, w * 0.09, '#e8b56a', d, 1.4);
}
// a slab of spiced breakfast cake / a stack of rusks
function koekslab(x, y, w = 40) {
  return rect(x - w / 2, y - 18, w, 18, '#8a4e24', '#4a2408', 2, 5) + rect(x - w / 2 + 2, y - 17, w - 4, 4, '#b4713a', null, 0, 2) + path(`M${n(x - w * 0.2)} ${y - 17} v16 M${n(x + w * 0.18)} ${y - 17} v16`, 'none', '#5c3010', 1.6);
}
function rusks(x, y, w = 28) {
  let g = '';
  for (let i = 0; i < 3; i++) g += rect(x - w / 2 + r(-2, 2), y - 8 - i * 8, w, 8, '#d9a055', '#8a5522', 1.6, 3) + path(`M${n(x - w * 0.34)} ${y - 4 - i * 8} h${n(w * 0.6)}`, 'none', '#efd09a', 2);
  return g;
}
const anyBread = (x, y, w = 34) => pick([bun, bun, punt, knot, koekslab, rusks, bun, punt])(x, y, w);
function loaf(x, y, w = 60) {
  const [c, d] = pick(BREADS), h = w * 0.42;
  let g = path(`M${n(x - w / 2)} ${n(y)} v${n(-h * 0.5)} q0 ${n(-h * 0.55)} ${n(w / 2)} ${n(-h * 0.55)} q${n(w / 2)} 0 ${n(w / 2)} ${n(h * 0.55)} v${n(h * 0.5)} Z`, c, d, 2);
  for (let i = -1; i <= 1; i++) g += path(`M${n(x + i * w * 0.22 - 4)} ${n(y - h * 0.62)} l8 ${n(-h * 0.3)}`, 'none', '#f3d49a', 3);
  return g;
}
function tinloaf(x, y, w = 46) {
  const [c, d] = pick(BREADS);
  return rect(x - w / 2, y - 18, w, 18, '#d9a864', d, 2, 3) + path(`M${n(x - w / 2 - 3)} ${n(y - 17)} q-1 -14 ${n(w * 0.3)} -13 q${n(w * 0.2)} -6 ${n(w * 0.4)} 0 q${n(w * 0.36)} -1 ${n(w * 0.3 + 6)} 13 Z`, c, d, 2);
}
function baguette(x, y, len, ang) {
  const [c, d] = pick(BREADS);
  let g = rect(-7, -len, 14, len, c, d, 2, 7);
  for (let i = 12; i < len - 8; i += 17) g += path(`M-5 ${n(-i)} l10 -8`, 'none', '#f3d49a', 3);
  return at(x, y, g, 1, ang);
}
function biscuits(x, y, k = 3) {
  let g = '';
  for (let i = 0; i < k; i++) g += ell(x + r(-3, 3), y - 4 - i * 7, 14, 5.5, pick(['#d9a055', '#c9873e', '#e8c07a']), '#8a5522', 1.6);
  return g;
}
function braid(x, y) {
  let g = '';
  for (let i = 0; i < 4; i++) g += ell(x - 22 + i * 15, y - 10, 12, 9, '#d9a055', '#8a5522', 1.8) + path(`M${x - 28 + i * 15} ${y - 14} l10 9`, 'none', '#f3d49a', 2);
  return g;
}
function bowl(x, y, w, col, dark, dough = false) {
  const h = w * 0.42;
  return (dough ? path(`M${n(x - w * 0.4)} ${n(y - h)} q${n(w * 0.1)} ${n(-h * 0.85)} ${n(w * 0.45)} ${n(-h * 0.65)} q${n(w * 0.3)} ${n(-h * 0.1)} ${n(w * 0.35)} ${n(h * 0.65)} Z`, C.dough, '#b99a62', 2) : '') +
    path(`M${n(x - w / 2)} ${n(y - h)} Q${n(x - w * 0.42)} ${y} ${n(x - w * 0.22)} ${y} H${n(x + w * 0.22)} Q${n(x + w * 0.42)} ${y} ${n(x + w / 2)} ${n(y - h)} Z`, col, dark, 2.2) +
    rect(x - w / 2 - 3, y - h - 4, w + 6, 6, col, dark, 1.6, 3) + path(`M${n(x - w * 0.34)} ${n(y - h * 0.55)} q${n(w * 0.34)} 7 ${n(w * 0.68)} 0`, 'none', '#f4e6c8', 2.4);
}
function jar(x, y, w, h, content) {
  const lid = pick([C.rasp, C.copper, '#8a6a3a', '#5c7a4a', C.delft, '#d8c9a4']);
  let g = rect(x - w / 2, y - h, w, h, '#e4eef0', '#6f8b92', 1.8, pick([3, 6, 10])) + rect(x - w / 2 + 3, y - h * 0.7, w - 6, h * 0.7 - 3, content, null, 0, 4) + rect(x - w / 2 + 2, y - h - 6, w - 4, 8, lid, '#4a2a1a', 1.4, 3);
  if (R() < 0.5) return g + rect(x - w * 0.3, y - h * 0.48, w * 0.6, h * 0.24, '#f8efd8', '#8a7a58', 1, 2);
  for (let i = 0; i < 5; i++) g += circ(x + r(-w * 0.3, w * 0.3), y - r(5, h * 0.55), 2.4, pick(['#c9873e', '#f2e2b8', '#8a3a2a', '#e8b56a']), '#6a4a2a', 0.8);
  return g;
}
function tin(x, y, w, h, col) {
  const k = Math.floor(R() * 4);
  const c = R() < 0.6 ? pick([C.copper, '#8a6a3a', '#5c7a4a', C.rasp, '#c99358', '#d9c4a0', C.delft]) : col;
  let g = rect(x - w / 2, y - h, w, h, c, '#3a2012', 1.8, k === 3 ? 10 : 3) + rect(x - w / 2 - 2, y - h - 4, w + 4, 7, pick(['#d8c9a4', '#b9c0c4', '#c99358']), '#3a2012', 1.4, 2);
  if (k === 0) g += circ(x, y - h * 0.45, Math.min(w, h) * 0.2, '#f4e6c8') + circ(x, y - h * 0.45, Math.min(w, h) * 0.09, c);
  else if (k === 1) g += rect(x - w / 2, y - h * 0.66, w, h * 0.34, '#f4e6c8', '#8a6a42', 1) + path(`M${n(x - w * 0.3)} ${n(y - h * 0.49)} h${n(w * 0.6)}`, 'none', '#8a5a3a', 2.4);
  else if (k === 2) g += path(`M${n(x - w / 2 + 3)} ${n(y - h * 0.7)} h${w - 6} M${n(x - w / 2 + 3)} ${n(y - h * 0.3)} h${w - 6}`, 'none', '#f4e6c8', 3) + path(`M${x} ${n(y - h * 0.6)} l5 6 -5 6 -5 -6 Z`, '#f4e6c8');
  else g += path(`M${n(x - w * 0.3)} ${n(y - h * 0.3)} q${n(w * 0.3)} ${n(-h * 0.5)} ${n(w * 0.6)} 0`, 'none', '#f4e6c8', 2.4) + circ(x, y - h * 0.62, 2.6, '#f4e6c8');
  return g;
}
// a baker's cake box, tied with twine
function cakebox(x, y, w, h, col) {
  const c = col && col !== '#f4e6c8' ? col : pick(['#f4e6c8', '#e9b8c4', '#c9dbea', '#c8d8b0', '#e8c890', '#d9b47a', '#f4e6c8']);
  let g = rect(x - w / 2, y - h, w, h, c, '#8a6a42', 1.8, 2) + rect(x - w / 2 - 2, y - h, w + 4, Math.min(9, h * 0.3), c, '#8a6a42', 1.4, 2) +
    path(`M${n(x - w * 0.16)} ${y - h} V${y} M${n(x - w / 2)} ${n(y - h * 0.4)} H${n(x + w / 2)}`, 'none', '#a8763e', 1.6) + circ(x - w * 0.16, y - h * 0.4, 2.2, '#a8763e');
  if (w > 34 && h > 20) g += ell(x + w * 0.18, y - h * 0.22, 9, 5, '#fbf6e8', '#8a6a42', 1) + path(`M${n(x + w * 0.18 - 5)} ${n(y - h * 0.22)} h10`, 'none', '#b8325a', 1.6);
  return g;
}
function sack(x, y, w, h, col = C.sack, label = '') {
  return path(`M${n(x - w / 2)} ${n(y - 6)} Q${n(x - w * 0.62)} ${n(y - h * 0.6)} ${n(x - w * 0.22)} ${n(y - h * 0.82)} L${n(x - w * 0.3)} ${n(y - h)} Q${x} ${n(y - h * 0.9)} ${n(x + w * 0.3)} ${n(y - h)} L${n(x + w * 0.22)} ${n(y - h * 0.82)} Q${n(x + w * 0.62)} ${n(y - h * 0.6)} ${n(x + w / 2)} ${n(y - 6)} Q${x} ${n(y + 5)} ${n(x - w / 2)} ${n(y - 6)} Z`, col, C.sackDark, 2.4) +
    path(`M${n(x - w * 0.24)} ${n(y - h * 0.82)} Q${x} ${n(y - h * 0.76)} ${n(x + w * 0.24)} ${n(y - h * 0.82)}`, 'none', '#6a4a24', 3.4) +
    path(`M${n(x - w * 0.3)} ${n(y - h * 0.6)} q-7 ${n(h * 0.25)} 2 ${n(h * 0.45)}`, 'none', '#e6cf9e', 3) +
    (label ? ell(x + 3, y - h * 0.38, w * 0.26, h * 0.14, '#f4e6c8', C.sackDark, 1.2) + tiny(x + 3, y - h * 0.34, label, 9, '#6a4a24') : '');
}
function crate(x, y, w, h) {
  return rect(x - w / 2, y - h, w, h, C.woodLight, C.woodDark, 2.4, 2) + path(`M${x - w / 2} ${y - h * 0.66} h${w} M${x - w / 2} ${y - h * 0.33} h${w}`, 'none', C.woodDark, 2) +
    rect(x - w / 2 + 2, y - h, 7, h, C.wood, C.woodDark, 1.4) + rect(x + w / 2 - 9, y - h, 7, h, C.wood, C.woodDark, 1.4);
}
function basket(x, y, w, h) {
  let g = path(`M${n(x - w / 2)} ${n(y - h)} L${n(x - w * 0.38)} ${y} H${n(x + w * 0.38)} L${n(x + w / 2)} ${n(y - h)} Z`, '#c08a48', '#6e4520', 2.4);
  let d = '';
  for (let yy = y - h + 7; yy < y - 2; yy += 8) d += `M${n(x - w * 0.42)} ${n(yy)} q6 -5 12 0 t12 0 ${'t12 0 '.repeat(Math.max(0, Math.floor(w * 0.84 / 12) - 2))}`;
  return g + path(d, 'none', '#8a5a2a', 1.6) + rect(x - w / 2 - 3, y - h - 5, w + 6, 8, '#d29c58', '#6e4520', 1.8, 4);
}
const nail = (x, y) => circ(x, y, 3, '#4a4440');
// hanging from a hook at (x, y)
const hook = (x, y) => path(`M${x} ${y - 8} v7 q0 6 -5 5`, 'none', '#4a4440', 3);
function rollingPin(x, y) {
  return hook(x, y) + rect(x - 3, y + 2, 6, 14, C.wood, C.woodDark, 1.6, 3) + rect(x - 9, y + 14, 18, 52, C.woodLight, C.woodDark, 2, 7) + rect(x - 3, y + 66, 6, 13, C.wood, C.woodDark, 1.6, 3);
}
function mould(x, y, kind) {
  let g = hook(x, y);
  if (kind === 0) g += path(`M${x - 22} ${y + 30} q2 -26 22 -28 q20 2 22 28 Z`, C.copper, C.copperDark, 2.2) + path(`M${x - 13} ${y + 28} q2 -18 13 -22 M${x} ${y + 28} V${y + 6} M${x + 13} ${y + 28} q-2 -18 -13 -22`, 'none', '#e8a07a', 2);
  else if (kind === 1) g += ell(x, y + 24, 16, 24, C.woodLight, C.woodDark, 2.2) + path(`M${x - 8} ${y + 14} q8 10 16 0 M${x - 9} ${y + 27} q9 10 18 0 M${x} ${y + 8} v34`, 'none', C.woodDark, 2);
  else if (kind === 2) g += path(`M${x} ${y + 2} l7 14 15 2 -11 11 3 15 -14 -8 -14 8 3 -15 -11 -11 15 -2 Z`, C.tin, C.tinDark, 2.2);
  else g += circ(x, y + 24, 21, C.tin, C.tinDark, 2.4) + circ(x, y + 24, 13, '#8d959a', C.tinDark, 1.6);
  return g;
}
function peel(x, y, len, ang) {
  return at(x, y, rect(-4, -len, 8, len, C.wood, C.woodDark, 1.6, 3) + rect(-22, -len - 36, 44, 40, C.woodLight, C.woodDark, 2, 12), 1, ang);
}
function brush(x, y) {
  return hook(x, y) + rect(x - 4, y + 2, 8, 34, C.wood, C.woodDark, 1.6, 3) + rect(x - 11, y + 34, 22, 10, C.woodLight, C.woodDark, 1.6, 2) + path(`M${x - 9} ${y + 44} v13 M${x - 4} ${y + 44} v14 M${x + 1} ${y + 44} v13 M${x + 6} ${y + 44} v14`, 'none', '#e8d3a0', 3);
}
function shelf(x1, x2, y, col = C.wood) {
  let g = rect(x1, y, x2 - x1, 10, col, C.woodDark, 2, 2);
  for (const bx of [x1 + 14, x2 - 22]) g += path(`M${bx} ${y + 10} v18 q2 -14 12 -18`, C.woodDark);
  return g;
}

function bag(x, y, w = 30, h = 36) {
  const c = pick(['#d9b47a', '#c99f66', '#e8d0a0']);
  return path(`M${n(x - w / 2)} ${y} L${n(x - w * 0.42)} ${y - h} l${n(w * 0.21)} 5 l${n(w * 0.21)} -5 l${n(w * 0.21)} 5 l${n(w * 0.21)} -5 L${n(x + w / 2)} ${y} Z`, c, '#8a6a3a', 2) + path(`M${n(x - w * 0.3)} ${n(y - h * 0.72)} h${n(w * 0.6)}`, 'none', '#8a6a3a', 1.4) + circ(x, y - h * 0.36, w * 0.16, pick([C.rasp, C.delft, '#80481c']));
}
function tart(x, y, w, top, deco) {
  let g = rect(x - w / 2, y - 20, w, 16, '#f4dfb0', '#8a5a2a', 2, 3) + rect(x - w / 2, y - 14, w, 4, top) + rect(x - w / 2 - 2, y - 25, w + 4, 8, top, '#6a2a2a', 1.6, 4) + rect(x - w / 2 - 6, y - 4, w + 12, 4, '#e8e4da', '#8a8a8a', 1);
  for (let i = 0; i < 4; i++) g += deco ? circ(x - w * 0.34 + i * w * 0.23, y - 27, 3.4, deco, '#4a1a20', 1) : path(`M${n(x - w * 0.36 + i * w * 0.22)} ${y - 24} q4 -9 9 0`, '#fdf6e4', '#c9ad80', 1);
  return g;
}
// open tray of chocolates
function bonbons(x, y, w = 44) {
  let g = rect(x - w / 2, y - 9, w, 9, pick([C.rasp, C.delft, '#80481c', '#d9a93e']), '#3a1a10', 1.6, 2);
  for (let i = 0; i < Math.floor(w / 11); i++) { const bx = x - w / 2 + 7 + i * 11; g += rect(bx - 4.5, y - 15, 9, 7, pick(['#5a2e14', '#7a4420', '#f0dcb4', '#c46a86']), '#3a1a08', 1, 2) + path(`M${bx - 3} ${y - 13} q3 -2 6 1`, 'none', '#f6e2c0', 1.2); }
  return g;
}
// speculaas: a brown rectangle with almonds
function speculaas(x, y, w = 22) {
  return rect(x - w / 2, y - 28, w, 28, '#a8642c', '#66360e', 2, 4) + rect(x - w / 2 + 3, y - 25, w - 6, 22, 'none', '#d89858', 1.4, 3) + ell(x, y - 20, 4, 2.4, '#f4e6c8') + ell(x, y - 8, 4, 2.4, '#f4e6c8') + path(`M${x - 4} ${y - 14} h8`, 'none', '#66360e', 1.6);
}
// cooling rack with biscuits, standing on y
function rack(x, y, w) {
  let d = `M${x} ${y} h${w}`;
  for (let i = 6; i < w; i += 11) d += ` M${x + i} ${y - 5} v5`;
  let g = path(d + ` M${x} ${y - 5} h${w} M${x + 4} ${y} v8 M${x + w - 4} ${y} v8`, 'none', '#7a8288', 1.8);
  for (let bx = x + 12; bx < x + w - 8; bx += 21) g += R() < 0.5 ? ell(bx, y - 10, 9, 5, pick(['#d9a055', '#b0702f', '#e8c07a']), '#7a4610', 1.4) + circ(bx - 3, y - 11, 1.4, '#4a2a12') + circ(bx + 3, y - 9, 1.4, '#4a2a12') : punt(bx, y - 5, 20);
  return g;
}
function card(x, y, w = 30, h = 38, rot = 0) {
  let g = rect(-w / 2, -h / 2, w, h, pick(['#fbf3de', '#f4e2b8', '#f6e8d0']), '#a08050', 1.4, 2) + circ(0, -h / 2 + 3, 2.6, C.rasp) + ell(0, -h * 0.2, w * 0.24, h * 0.12, pick(['#c9873e', '#b8325a', '#8a4e24']));
  for (let i = 0; i < 3; i++) g += path(`M${-w / 2 + 5} ${n(h * 0.04 + i * 6)} h${n(w - 10 - i * 3)}`, 'none', '#a08868', 1.4);
  return at(x, y, g, 1, rot);
}
function scales(x, y) {
  let g = rect(x - 30, y - 10, 60, 10, '#5c7a4a', '#2e4424', 2, 3) + path(`M${x} ${y - 10} V${y - 36} M${x - 30} ${y - 36} H${x + 30}`, 'none', '#2e4424', 4) + circ(x, y - 36, 4, '#d9a93e', '#6a4a10', 1.4);
  for (const dx of [-30, 30]) g += path(`M${x + dx} ${y - 36} l-13 18 M${x + dx} ${y - 36} l13 18`, 'none', '#8a7a3a', 1.4) + path(`M${x + dx - 15} ${y - 18} q15 12 30 0 Z`, '#d9a93e', '#6a4a10', 1.8);
  return g + bun(x - 30, y - 18, 18);
}
// a row of brass weights, biggest first
function weights(x, y) {
  let g = '', bx = x;
  for (const w of [17, 14, 11, 9]) { g += rect(bx, y - w, w, w, '#c99a40', '#6a4a10', 1.6, 2) + rect(bx + w * 0.3, y - w - 4, w * 0.4, 5, '#c99a40', '#6a4a10', 1.4, 2) + path(`M${bx + 2} ${n(y - w * 0.55)} h${w - 4}`, 'none', '#f0d488', 1.6); bx += w + 2; }
  return g;
}
function broom(x, y, len = 120) {
  let g = rect(x - 3, y - len, 6, len - 26, C.woodLight, C.woodDark, 1.6, 3) + path(`M${x - 8} ${y - 30} h16 l8 30 h-32 Z`, '#d9b45a', '#7a5a1a', 2) + rect(x - 10, y - 32, 20, 7, C.rasp, C.raspDark, 1.4, 2);
  for (let i = -12; i <= 12; i += 5) g += path(`M${n(x + i * 0.5)} ${y - 22} L${x + i} ${y - 2}`, 'none', '#8a6a22', 1.4);
  return g;
}
// swag of dried flowers and wheat on a string tied to a nail at both ends
function garland(x1, x2, y, sag = 22) {
  let g = path(`M${x1} ${y} Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`, 'none', '#8a6a3a', 2) + nail(x1, y) + nail(x2, y);
  for (let t = 0.08; t < 0.95; t += 26 / (x2 - x1)) {
    const x = x1 + (x2 - x1) * t, yy = y + 4 * sag * t * (1 - t);
    if (R() < 0.5) g += path(`M${n(x)} ${n(yy)} l-5 16 M${n(x)} ${n(yy)} v18 M${n(x)} ${n(yy)} l5 16`, 'none', '#c9a24a', 2) + ell(x - 5, yy + 17, 2.4, 5, '#e0b85a') + ell(x, yy + 20, 2.4, 5, '#e0b85a') + ell(x + 5, yy + 17, 2.4, 5, '#e0b85a');
    else g += path(`M${n(x)} ${n(yy)} v9`, 'none', '#6a7a3a', 2) + circ(x - 4, yy + 12, 4.5, pick([C.rasp, '#d9779a', '#8fb1d4', '#f4e6c8'])) + circ(x + 4, yy + 14, 4, pick([C.rasp, '#e8a040', '#d9779a'])) + ell(x, yy + 7, 6, 2.6, '#6a8a4a');
  }
  return g;
}
function apron(x, y, col, dark) {
  return nail(x, y - 6) + path(`M${x - 9} ${y - 4} L${x} ${y - 7} L${x + 9} ${y - 4} L${x + 11} ${y + 16} Q${x + 22} ${y + 20} ${x + 22} ${y + 30} L${x + 20} ${y + 66} H${x - 20} L${x - 22} ${y + 30} Q${x - 22} ${y + 20} ${x - 11} ${y + 16} Z`, col, dark, 2.2) + rect(x - 10, y + 36, 20, 16, 'none', dark, 1.6, 3) + path(`M${x - 20} ${y + 30} h40`, 'none', dark, 1.6);
}
function pigeon(x, y, flip = 1) {
  return at(x, y, `<g transform="scale(${flip} 1)">${path('M-18 -12 L-30 -6 L-16 -4 Z', '#6a7288', '#3a4054', 1.6)}${ell(-3, -13, 17, 11, '#8a92a8', '#3a4054', 2)}${circ(11, -25, 8, '#7a849c', '#3a4054', 2)}${path('M18 -26 l8 2 -8 3 Z', '#e8a040', '#8a5010', 1)}${circ(13, -27, 1.6, '#241408')}${path('M-12 -16 q10 -4 18 4 q-10 6 -18 -4', '#666e86')}${path('M6 -19 q4 3 9 1', 'none', '#5c7a8a', 2.6)}${path('M-6 -3 v4 M4 -3 v4', 'none', '#c46a5a', 2.4)}</g>`);
}
function crumbs(x, y, k = 8, sp = 30) {
  let g = '';
  for (let i = 0; i < k; i++) g += ell(x + r(-sp, sp), y + r(-3, 3), r(1.2, 2.4), r(1, 1.6), pick(['#e8b56a', '#c9873e', '#f4e2b8']));
  return g;
}
function flowerbox(x, y, w) {
  let g = '';
  for (let fx = x + 8; fx < x + w - 4; fx += 13) g += path(`M${fx} ${y} v-12`, 'none', '#4a6a2a', 2.4) + ell(fx - 5, y - 5, 5, 2.4, '#6a8a3a') + circ(fx, y - 15, 5.5, pick([C.rasp, '#e8a040', '#f4e6c8', '#d9779a']), '#6a2a2a', 1) + circ(fx, y - 15, 2, '#ffd860');
  return g + rect(x, y - 2, w, 16, C.copper, C.copperDark, 2, 3);
}
// ball of baker's twine with a loose end
function twine(x, y, w = 24) {
  return ell(x, y - w * 0.4, w * 0.5, w * 0.4, '#d9bd84', '#86683c', 2) + path(`M${n(x - w * 0.42)} ${n(y - w * 0.5)} q${n(w * 0.4)} ${n(w * 0.3)} ${n(w * 0.82)} 0 M${n(x - w * 0.42)} ${n(y - w * 0.28)} q${n(w * 0.4)} ${n(-w * 0.35)} ${n(w * 0.82)} 0 M${n(x + w * 0.4)} ${n(y - w * 0.3)} q8 4 6 ${n(w * 0.3)}`, 'none', '#86683c', 1.4);
}
// fill a stretch of shelf with a changing mix of goods
function row(x1, x2, y, kinds) {
  let g = '', x = x1;
  const all = {
    bread: (a) => anyBread(a, y, r(28, 36)), jar: (a) => jar(a, y, 22, r(26, 36), pick(['#e8c07a', '#f0e0b8', '#8a3a2a', '#c9873e', '#5a2e14'])),
    tin: (a) => tin(a, y, r(22, 30), r(24, 36), C.rasp), bag: (a) => bag(a, y, 28, r(30, 40)), box: (a) => cakebox(a, y, 34, r(20, 30)),
    bowl: (a) => bowl(a, y, 34, pick([C.copper, '#f4e6c8', C.delft, '#c9873e']), '#5c381c', R() < 0.4), sweet: (a) => bonbons(a, y, 33), spec: (a) => speculaas(a - 6, y, 16) + speculaas(a + 9, y, 16),
    tart: (a) => tart(a, y, 26, pick([C.rasp, '#6a3a20', '#e8b56a', '#f0a0b4']), R() < 0.5 ? C.rasp : null),
  };
  while (x + 34 <= x2) { g += all[pick(kinds)](x + 17); x += 36; }
  return g;
}

// ================================================================
// DEFS
// ================================================================
const lin = (name, stops) => `<linearGradient id="${ID}-${name}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const defs = [
  lin('sky', [[0, '#3f4f86'], [0.25, '#8b7ba8'], [0.6, '#e89a86'], [1, '#ffd9a0']]),
  lin('attic', [[0, '#7a5034'], [1, '#b98a5c']]),
  lin('shade', [[0, '#2a140c', 0.35], [1, '#2a140c', 0]]),
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffd878" stop-opacity="0.8"/><stop offset="1" stop-color="#ffb340" stop-opacity="0"/></radialGradient>`,
].join('');

// ================================================================
// BACKGROUND
// ================================================================
const B = [];
const slope = (x) => (x <= 720 ? 190 - (x - 20) * 0.26 : 8 + (x - 720) * 0.26);

// --- dawn sky and roof ---
B.push(rect(0, 0, 1600, 1000, `url(#${ID}-sky)`));
[[60, 40], [180, 22], [300, 58], [1180, 34], [1350, 20], [1545, 70], [1500, 190]].forEach(([x, y], i) => B.push(i % 2 ? live('star', circ(x, y, 2.4, '#fff6d8'), i) : circ(x, y, 1.8, '#fff6d8')));
B.push(path('M118 36 a22 22 0 1 0 22 32 a18 18 0 1 1 -22 -32 Z', '#fdf0c8'));
// neighbouring rooftops and chimneys behind the gable
B.push(path('M0 150 L70 92 L150 150 V200 H0 Z M150 160 H260 V200 H150 Z', '#5c3f5a', '#3a2540', 2));
B.push(rect(180, 108, 30, 56, '#7a4a52', '#3a2540', 2) + rect(175, 100, 40, 10, '#8a5a60', '#3a2540', 2));
B.push(path('M1300 160 L1400 82 L1500 160 V240 H1300 Z', '#5c3f5a', '#3a2540', 2));
B.push(rect(1288, 62, 38, 88, C.brick, C.brickDark, 2.4) + rect(1282, 52, 50, 12, '#c9744a', C.brickDark, 2) + rect(1294, 40, 10, 12, C.brickDark) + rect(1310, 38, 10, 14, C.brickDark));
B.push(path('M1288 82 h38 M1288 102 h38 M1307 62 v20 M1298 82 v20', 'none', C.brickDark, 1.4));
[0, 1, 2].forEach((i) => B.push(live('smoke', ell(1307, 30, 12 + i * 2, 8 + i, '#f3e4dc', null, 0, ' opacity="0.6"'), i * 2.3)));

// washing line, roof details, weather vane, pigeons
B.push(rect(14, 76, 6, 90, '#4a2a3a') + rect(262, 96, 6, 66, '#4a2a3a') + path('M17 82 Q140 124 265 100', 'none', '#e8dcc0', 2));
[[46, 92, C.cream, 30, 34], [88, 101, C.rasp, 24, 26], [126, 106, C.delftLight, 36, 30], [176, 108, '#f4ecd8', 18, 36], [210, 105, '#e8a040', 26, 24]].forEach(([x, y, c, w, h]) => B.push(rect(x, y, w, h, c, '#5a3a4a', 1.6, 3) + rect(x + 3, y - 5, 5, 10, '#c99358', '#5c381c', 1) + rect(x + w - 8, y - 4, 5, 10, '#c99358', '#5c381c', 1) + path(`M${x + 3} ${y + h * 0.7} h${w - 6}`, 'none', '#ffffff', 2, ' opacity="0.6"')));
{
  let d = '';
  for (const [x0, x1, y0] of [[0, 260, 164], [1456, 1600, 190]]) for (let y = y0; y < y0 + 90; y += 13) for (let x = x0 + (y % 26 ? 9 : 0); x < x1; x += 18) d += `M${x} ${y} q9 10 18 0 `;
  B.push(rect(0, 160, 260, 90, '#6a4660', '#3a2540', 2) + rect(1456, 186, 144, 100, '#6a4660', '#3a2540', 2) + path(d, 'none', '#96708a', 2));
}
B.push(path('M62 92 V52 M46 66 h32', 'none', '#2c2030', 3) + path('M62 52 l20 -6 -4 8 4 8 -20 -5 Z', '#d9a93e', '#6a4a10', 1.6) + tiny(46, 62, 'W', 9, '#f4e6c8') + tiny(80, 80, 'O', 9, '#f4e6c8'));
B.push(rect(226, 122, 24, 44, C.brick, C.brickDark, 2) + rect(222, 116, 32, 8, C.copper, C.brickDark, 1.6) + rect(1520, 108, 30, 80, C.brick, C.brickDark, 2) + rect(1514, 100, 42, 10, C.copper, C.brickDark, 1.8) + path('M1520 130 h30 M1520 150 h30 M1520 170 h30 M1535 108 v22 M1528 130 v20 M1543 150 v20', 'none', C.brickDark, 1.4));
B.push(rect(1470, 214, 36, 40, '#ffd878', C.cream, 4) + path('M1488 214 v40 M1470 234 h36', 'none', C.cream, 2.4) + flowerbox(1464, 260, 50));
B.push(pigeon(120, 122, 1) + pigeon(1440, 142, -1) + pigeon(1568, 112, -1) + pigeon(214, 160, -1));
B.push(path('M330 40 q8 -9 16 0 q8 -9 16 0 M380 62 q6 -7 12 0 q6 -7 12 0 M1100 30 q7 -8 14 0 q7 -8 14 0', 'none', '#2c2040', 2.4));

// --- the attic interior ---
B.push(path('M20 404 V190 L720 8 L1420 190 V404 Z', `url(#${ID}-attic)`, C.woodDark, 3));
{
  let d = '';
  for (let x = 60; x < 1420; x += 46) d += `M${x} ${n(slope(x) + 6)} V400 `;
  B.push(path(d, 'none', '#6a422a', 2.2, ' opacity="0.6"'));
  // rafters
  for (const x of [150, 420, 1020, 1290]) B.push(path(`M${x} ${n(slope(x))} L${x + (x < 720 ? 70 : -70)} 168`, 'none', '#6c4224', 14));
}
// roof tiles along both slopes
for (const [x0, x1] of [[-14, 720], [720, 1452]]) {
  for (let x = x0; x < x1; x += 30) {
    const y = slope(x + 15), a = x0 < 700 ? -14.6 : 14.6;
    B.push(at(x + 15, y - 9, rect(-18, -13, 36, 22, pick(['#b5523a', '#a8432f', '#c4634a']), C.brickDark, 2, 9), 1, a));
  }
  B.push(path(`M${x0} ${n(slope(x0) + 4)} L${x1} ${n(slope(x1) + 4)}`, 'none', C.woodDark, 11));
}
// attic back wall: high shelves, pinned recipes, garlands, hanging goods
B.push(shelf(452, 648, 122) + row(456, 648, 122, ['box', 'tin', 'jar', 'bag']));
B.push(shelf(796, 1000, 122) + row(800, 1000, 122, ['tin', 'box', 'bowl', 'spec']));
B.push(shelf(236, 420, 140) + row(240, 420, 140, ['bag', 'tin', 'box']));
B.push(shelf(1024, 1206, 140) + row(1028, 1206, 140, ['jar', 'box', 'bag']));
B.push(garland(132, 300, 188, 10) + garland(656, 848, 186, 14) + garland(958, 1120, 188, 16));
B.push(card(146, 232, 28, 36, -6) + card(180, 236, 28, 36, 5) + card(214, 230, 26, 34, -3) + card(264, 240, 30, 40, 4) + card(560, 268, 26, 34, -7) + card(694, 236, 28, 36, 6) + card(726, 240, 28, 36, -5));
B.push(rect(132, 268, 162, 8, C.wood, C.woodDark, 2, 3) + mould(148, 282, 2) + mould(188, 282, 0) + mould(232, 282, 3) + mould(274, 282, 1));
B.push(shelf(536, 572, 300) + tin(554, 300, 26, 30, C.delft) + shelf(664, 870, 290) + row(668, 870, 290, ['box', 'bread', 'tin', 'jar']));
B.push(apron(786, 206, C.delft, '#1c3a60') + apron(834, 206, C.rasp, C.raspDark));
B.push(rect(866, 204, 120, 7, C.wood, C.woodDark, 2, 3) + mould(884, 218, 0) + mould(938, 218, 2));
B.push(broom(702, 400, 100) + broom(724, 400, 86));
B.push(circ(892, 262, 24, '#d9b47a', C.woodDark, 5) + path('M874 252 h36 M870 262 h44 M874 272 h36 M880 242 v40 M892 238 v48 M904 242 v40', 'none', '#8a6a42', 1.4));
B.push(shelf(920, 1118, 262) + row(924, 1118, 262, ['bag', 'box', 'sweet', 'tin']));
B.push(shelf(1310, 1400, 270) + row(1312, 1400, 270, ['jar', 'tin']) + card(1330, 312, 28, 34, 5) + card(1366, 314, 28, 34, -5));
// round gable window
B.push(circ(720, 96, 50, `url(#${ID}-sky)`, C.cream, 10) + circ(720, 96, 56, 'none', C.woodDark, 3));
B.push(path('M672 118 l18 -18 14 12 16 -20 18 22 14 -10 16 14 q-44 36 -96 0 Z', '#5c3f5a') + path('M720 46 V146 M670 96 H770', 'none', C.cream, 5));
// tie beam
B.push(rect(118, 168, 1204, 18, '#8a562e', C.woodDark, 2.4, 3) + path('M140 177 h180 M420 174 h120 M800 179 h200 M1100 175 h160', 'none', '#6c4224', 1.6));
// hoist wheel and rope with a sack
B.push(circ(610, 205, 36, 'none', C.woodDark, 10) + circ(610, 205, 36, 'none', C.woodLight, 4));
for (let i = 0; i < 4; i++) B.push(at(610, 205, rect(-3, -34, 6, 68, C.wood, C.woodDark, 1.2), 1, i * 45));
B.push(rect(602, 180, 16, 28, '#4a4440', '#241c18', 2, 2) + circ(610, 205, 8, '#4a4440') + path('M646 205 V330 M574 205 V372 q0 10 10 8', 'none', '#d9bd84', 4) + sack(646, 376, 46, 48));
B.push(path('M20 404 V190 L120 164 V404 Z', `url(#${ID}-shade)`));

// old signs, far left
B.push(rect(30, 214, 96, 46, C.delft, C.cream, 4, 6) + tiny(78, 242, 'BROOD', 15, C.cream));
B.push(at(92, 292, rect(-42, -16, 84, 32, C.rasp, C.cream, 3, 5) + tiny(0, 5, 'KOEK', 12, C.cream), 1, -8));
B.push(rect(34, 316, 54, 84, '#d8c49a', C.woodDark, 3, 4) + path('M42 334 h38 M42 346 h38 M42 358 h28', 'none', '#8a6a42', 3) + ell(61, 382, 16, 10, C.crust, C.crustDark));
// tie beam clutter
B.push(bun(262, 168, 30) + tin(300, 168, 26, 30, C.delft) + bowl(400, 168, 46, C.copper, C.copperDark) + tinloaf(515, 168, 40) + biscuits(560, 168, 2));
B.push(cakebox(800, 168, 40, 24) + bun(975, 168, 34) + tin(1000, 168, 22, 34, C.rasp) + bowl(1100, 168, 40, C.delft, '#1c3a60') + loaf(1225, 168, 46) + bun(1300, 168, 28));
for (const [x, k] of [[360, 3], [760, 0], [920, 2], [1180, 1], [1240, 3]]) B.push(mould(x, 192, k));
// cake box shelves
B.push(rect(322, 210, 8, 192, C.woodDark) + rect(520, 210, 8, 192, C.woodDark));
B.push(shelf(316, 534, 250) + shelf(316, 534, 325));
B.push(cakebox(405, 250, 52, 30) + cakebox(410, 214, 40, 22, '#e9b8c4') + tin(440, 250, 24, 36, C.copper) + bun(505, 250, 30));
B.push(cakebox(392, 325, 44, 36, '#c9dbea') + bun(432, 325, 32) + biscuits(505, 325, 3) + jar(520, 325, 16, 30, C.crust));
B.push(cakebox(360, 400, 64, 46) + cakebox(358, 350, 48, 18, '#e9b8c4') + crate(440, 400, 70, 44) + bun(428, 356, 32) + bun(460, 356, 34) + cakebox(505, 400, 40, 52, '#c9dbea'));
// sacks left
B.push(shelf(172, 296, 330) + row(176, 292, 330, ['box', 'bag']));
B.push(sack(145, 402, 74, 96, C.sack, 'MEEL') + sack(215, 402, 68, 66, '#c2a06a') + sack(282, 402, 60, 100, '#d8bc86', 'ROGGE'));
B.push(sack(600, 404, 50, 42, '#c2a06a') + bun(528, 402, 24) + basket(556, 402, 48, 26) + bun(548, 374, 20) + punt(566, 374, 24));
B.push(row(700, 776, 402, ['tin', 'bag']) + twine(820, 402, 22) + rack(1096, 394, 40) + basket(1108, 402, 36, 22));
// a little tumble of things in the middle
B.push(crate(668, 402, 50, 34) + bun(668, 368, 30) + tin(742, 402, 26, 40, C.delft));
B.push(cakebox(806, 402, 48, 34) + cakebox(810, 363, 36, 22, '#c9dbea') + sack(848, 402, 34, 44) + tin(776, 402, 20, 26, C.rasp));
// trunk with things on top
B.push(rect(870, 352, 104, 50, '#8a4a2c', C.woodDark, 2.6, 8) + path('M870 368 h104 M894 352 v50 M950 352 v50', 'none', '#d9a864', 3) + rect(914, 362, 16, 14, '#d9a864', C.woodDark, 1.6, 2));
B.push(bun(954, 352, 34) + biscuits(878, 352, 3));
// sleeping cat on two sacks
B.push(sack(1012, 404, 80, 56, '#d8bc86') + sack(1074, 404, 66, 54, '#c2a06a'));
B.push(live('cat', ell(1040, 332, 58, 27, '#d98b3a', '#8a4c18', 2.4) + path('M1015 309 q8 12 2 24 M1038 306 q10 13 3 26 M1062 309 q10 10 5 22', 'none', '#a85f20', 5)));
B.push(circ(994, 334, 23, '#e09a48', '#8a4c18', 2.4) + path('M977 320 l-2 -20 17 11 Z M1001 312 l15 -12 1 21 Z', '#e09a48', '#8a4c18', 2.2));
B.push(path('M981 334 q5 5 10 0 M1000 334 q5 5 10 0', 'none', '#5a2c0c', 2.2) + path('M992 344 l4 3 4 -3', 'none', '#5a2c0c', 1.8) + path('M1094 338 q18 20 -12 24 q-34 2 -56 -6', 'none', '#d98b3a', 12));
[[976, 290, 11], [962, 270, 14]].forEach(([x, y, s], i) => B.push(live('zzz', tiny(x, y, 'z', s, C.cream), i * 1.7)));
// dresser
B.push(rect(1146, 200, 150, 204, '#7fa0c0', '#35527a', 3, 4) + rect(1154, 208, 134, 188, '#5c7ea2'));
B.push(shelf(1148, 1296, 240, C.woodLight) + shelf(1148, 1296, 320, C.woodLight));
B.push(jar(1222, 240, 24, 30, '#e8c07a') + bun(1268, 240, 30) + biscuits(1215, 320, 4) + tin(1166, 320, 26, 34, C.rasp) + bowl(1182, 396, 46, '#f4e6c8', '#8a6a42') + tin(1236, 396, 30, 46, C.copper) + jar(1272, 396, 24, 40, C.crust));
// boxes right
B.push(crate(1362, 402, 86, 50) + cakebox(1382, 350, 42, 36) + cakebox(1388, 309, 30, 24, '#e9b8c4') + bun(1332, 352, 24) + sack(1310, 404, 40, 56));
// motes in the window light
B.push(path('M690 140 L640 396 L800 396 L750 140 Z', '#ffe2a8', null, 0, ' opacity="0.1"'));
[[706, 230], [738, 262], [690, 292], [766, 222], [724, 320]].forEach(([x, y], i) => B.push(live('mote', circ(x, y, 2.2, '#fff1c8'), i * 1.9)));

// ----------------------------------------------------------------
// ground floor: walls
B.push(rect(14, 430, 786, 470, '#f1dfbd'));
B.push(rect(800, 430, 636, 500, '#e6cfae'));
for (let x = 30; x < 600; x += 44) B.push(path(`M${x} 432 V660`, 'none', '#e6cc9c', 8, ' opacity="0.55"'));
// delft tiles, shop
{
  let d = '', m = '';
  for (let x = 14; x <= 598; x += 46) d += `M${x} 662 V900 `;
  for (let y = 662; y < 900; y += 46) d += `M14 ${y} H598 `;
  B.push(rect(14, 662, 584, 238, '#f6f1e2') + path(d, 'none', '#b9c6d6', 2));
  for (let i = 0; i < 13; i++) for (let j = 0; j < 5; j++) {
    const x = 37 + i * 46, y = 685 + j * 46;
    if (x > 590) continue;
    m += (i + j) % 2 ? `M${x} ${y - 11} q5 11 0 22 q-5 -11 0 -22 M${x - 11} ${y} q11 5 22 0 q-11 -5 -22 0 ` : `M${x - 9} ${y + 8} q9 -20 18 0 z M${x} ${y - 4} v-8 `;
  }
  B.push(path(m, 'none', C.delft, 2.4) + rect(14, 652, 584, 12, C.delft, '#1c3a60', 2));
}
// sooty bakehouse wall
B.push(ell(1300, 520, 170, 80, '#9a6a4a', null, 0, ' opacity="0.25"'));
for (let i = 0; i < 26; i++) {
  const x = r(830, 1400), y = r(440, 700);
  B.push(path(`M${n(x)} ${n(y)} h26 v11 h-26 Z M${n(x + 30)} ${n(y)} h18 v11 h-18 Z`, '#d8b890', '#c29c74', 1));
}

// --- the shop ---
// the narrow wall beside the stairs: peg rail with aprons, shelf, milk cans
B.push(rect(598, 662, 244, 238, '#e9d2a8') + rect(598, 652, 160, 12, C.delft, '#1c3a60', 2));
for (let x = 620; x < 840; x += 30) B.push(path(`M${x} 664 V898`, 'none', '#caa978', 2));
B.push(rect(606, 462, 96, 8, C.wood, C.woodDark, 2, 3) + nail(620, 468) + nail(688, 468));
B.push(path('M610 470 q10 -4 20 0 l2 18 q12 4 12 14 v36 h-48 v-36 q0 -10 12 -14 Z', C.rasp, C.raspDark, 2.2) + rect(610, 510, 20, 16, '#d0607f', C.raspDark, 1.6, 3));
B.push(path('M678 470 q10 -4 20 0 l2 18 q12 4 12 14 v32 h-48 v-32 q0 -10 12 -14 Z', '#f4ecd8', C.delft, 2.2) + path('M668 506 h40 M668 518 h40', 'none', C.delftLight, 3));
B.push(shelf(604, 708, 590) + jar(622, 590, 22, 28, '#e8c07a') + bun(688, 590, 28));
B.push(shelf(604, 678, 728) + tin(626, 728, 28, 32, C.copper) + biscuits(662, 728, 2));
B.push(rect(606, 758, 52, 62, '#f4e6c8', C.woodDark, 4, 3) + bun(632, 806, 30) + tiny(632, 773, 'VERS', 9, C.raspDark));
function milkcan(x, y) { return path(`M${x - 18} ${y} v-46 q0 -8 9 -12 v-12 h18 v12 q9 4 9 12 v46 Z`, C.tin, C.tinDark, 2.4) + rect(x - 12, y - 76, 24, 7, C.tin, C.tinDark, 1.8, 3) + path(`M${x - 18} ${y - 34} h36 M${x - 18} ${y - 12} h36`, 'none', C.tinDark, 2); }
B.push(rect(598, 898, 246, 102, '#b98a62'));
for (let x = 598; x < 844; x += 41) for (let j = 0; j < 3; j++) B.push(rect(x, 900 + j * 34, 40, 33, (Math.round((x - 598) / 41) + j) % 2 ? '#a8553f' : '#e2cda2', '#7c4a34', 1));
B.push(milkcan(624, 938) + milkcan(664, 926) + crate(668, 998, 62, 38) + loaf(668, 960, 44));
// copper tins above the hook rail
B.push(shelf(880, 1150, 462, C.woodLight) + bowl(906, 462, 34, C.copper, C.copperDark) + tin(950, 462, 24, 26, C.delft) + bun(1010, 462, 28) + bowl(1072, 462, 40, C.copper, C.copperDark) + tin(1122, 462, 22, 28, C.rasp));
// shop wall above the name board and beside it
B.push(garland(24, 176, 440, 10) + garland(376, 500, 440, 12) + garland(544, 790, 440, 12));
B.push(rect(30, 440, 140, 7, C.wood, C.woodDark, 2) + card(392, 494, 26, 36, -5) + card(424, 498, 26, 36, 4) + card(458, 492, 28, 38, -2));
B.push(shelf(550, 600, 500) + jar(564, 500, 20, 28, '#e8c07a') + bag(590, 500, 20, 28));
B.push(shelf(720, 800, 536) + row(722, 800, 536, ['tin', 'jar']) + shelf(712, 772, 622) + row(714, 772, 622, ['bread']));
B.push(rect(716, 446, 70, 56, '#3e4a42', C.woodDark, 5, 3) + bun(734, 490, 22, 1) + punt(764, 488, 24) + path('M728 462 h46 M732 470 h34', 'none', '#e8e4d8', 2));
B.push(card(44, 466, 26, 34, -4) + card(76, 468, 26, 34, 5));
// name board and lamp
B.push(rect(180, 444, 190, 34, C.raspDark, '#e8b56a', 3, 8) + tiny(275, 467, 'BAKKERIJ', 17, C.cream));
B.push(path('M520 430 V462', 'none', '#4a3420', 3));
B.push(live('lamp', path('M504 482 q2 -22 16 -22 q14 0 16 22 Z', C.delft, '#1c3a60', 2.2) + circ(520, 486, 6, '#ffe9a0', '#b08a30', 1.4)));
// bread racks
B.push(rect(34, 480, 10, 170, C.woodDark) + rect(366, 480, 10, 170, C.woodDark));
B.push(shelf(28, 382, 520) + shelf(28, 382, 600));
B.push(bun(52, 520, 30) + loaf(140, 520, 56) + tinloaf(194, 520, 42) + bun(232, 520, 32) + bun(292, 520, 34) + loaf(340, 520, 52));
B.push(tinloaf(62, 600, 44) + loaf(110, 600, 44) + bun(198, 600, 32) + braid(248, 600) + bun(290, 600, 30) + bun(358, 600, 34));
B.push(shelf(382, 470, 690) + row(384, 468, 690, ['bread']));
// hook strip under the lower shelf
B.push(rect(378, 616, 10, 6, '#4a4440'));
B.push(sack(92, 650, 30, 30) + tin(132, 650, 30, 24, C.delft) + biscuits(212, 650, 2) + jar(270, 650, 22, 26, C.rasp) + bun(318, 650, 34));
// side shelves + baguette basket
B.push(shelf(398, 588, 565) + shelf(470, 588, 640));
B.push(jar(414, 565, 24, 34, '#e8c07a') + bun(484, 565, 32) + tin(526, 565, 32, 30, C.copper) + loaf(565, 565, 40));
B.push(bun(486, 640, 30) + biscuits(554, 640, 3) + jar(578, 640, 16, 28, C.crust));
for (let i = 0; i < 7; i++) B.push(baguette(494 + i * 14, 760, r(72, 100), -15 + i * 5));
B.push(basket(536, 790, 92, 52));
B.push(crate(520, 900, 76, 60) + loaf(506, 840, 42) + bun(546, 840, 32));
B.push(rect(14, 898, 620, 102, '#c9a27c'));
// worn floor tiles
for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) {
  B.push(rect(14 + i * 42, 900 + j * 34, 41, 33, (i + j) % 2 ? pick(['#a8553f', '#9c4c38']) : pick(['#e8d5b0', '#ddc69c']), '#7c4a34', 1));
}
B.push(path('M300 1000 Q330 930 420 912 Q470 904 560 906', 'none', '#f4e6c8', 46, ' opacity="0.22"'));
// glass counter
B.push(shadow(258, 906, 230, 10));
B.push(rect(46, 708, 420, 142, '#dcecf0', '#5a7a86', 3) + rect(52, 714, 408, 132, '#f4ead2'));
B.push(rect(52, 782, 408, 7, '#b9c0c4', C.tinDark, 1.4) + rect(52, 846, 408, 6, '#b9c0c4', C.tinDark, 1.4));
B.push(tart(92, 782, 46, C.rasp, '#8c1c40') + bun(176, 782, 30) + tart(220, 782, 50, '#6a3a20') + biscuits(272, 782, 3) + tart(396, 782, 44, '#e8b56a', C.rasp) + bun(444, 782, 26));
B.push(tart(90, 846, 48, '#f2c24e', '#b8325a') + biscuits(146, 846, 4) + bun(196, 846, 30) + bun(264, 846, 32) + tart(316, 846, 46, '#f0a0b4') + braid(374, 846) + biscuits(452, 846, 2));
B.push(bonbons(132, 782, 30) + speculaas(318, 782, 18) + speculaas(345, 782, 18) + bonbons(150, 846, 38) + tart(232, 846, 28, C.rasp) + bonbons(420, 846, 40) + speculaas(345, 846, 16));
B.push(rect(38, 700, 436, 11, C.woodLight, C.woodDark, 2, 3));
B.push(rect(46, 852, 420, 50, C.wood, C.woodDark, 2.6, 3));
// cellar goods in open cubbies under the counter
for (let i = 0; i < 6; i++) {
  const x = 58 + i * 68;
  B.push(rect(x, 858, 60, 40, '#4a2a14', C.woodDark, 2, 3));
  B.push([() => jar(x + 15, 897, 20, 24, '#8a3a2a') + jar(x + 42, 897, 22, 28, '#e8c07a'), () => sack(x + 30, 896, 36, 34, '#c2a06a'), () => cakebox(x + 30, 897, 40, 18) + cakebox(x + 28, 878, 30, 13),
    () => tin(x + 16, 897, 22, 28, C.copper) + tin(x + 43, 897, 20, 22, C.delft), () => basket(x + 30, 897, 40, 18) + bun(x + 20, 874, 18) + bun(x + 40, 874, 18), () => twine(x + 16, 897, 22) + bag(x + 42, 897, 20, 30)][i]());
}
// things on the counter: cash drawer, cake stand, paper bags
B.push(rect(112, 672, 70, 28, C.copper, C.copperDark, 2.4, 6) + rect(122, 650, 50, 24, C.copper, C.copperDark, 2.4, 5) + rect(132, 655, 30, 12, '#f4e6c8', C.copperDark, 1.4) + path('M128 684 h8 M142 684 h8 M156 684 h8', 'none', '#f4e6c8', 5));
B.push(path('M312 700 l4 -16 h10 l4 16 Z', '#e8e4da', '#8a8a8a', 1.6) + ell(321, 683, 36, 6, '#f4f0e6', '#8a8a8a', 1.6) + tart(321, 682, 46, C.rasp, '#8c1c40'));
B.push(path('M378 700 l4 -42 q14 -6 28 0 l4 42 Z', '#d9b47a', '#8a6a3a', 2) + bun(396, 660, 26) + bun(48, 700, 26) + bun(210, 700, 30) + biscuits(462, 700, 3));
B.push(path('M60 716 L150 840 M80 716 L120 772', 'none', '#ffffff', 5, ' opacity="0.45"'));
// floor clutter, shop
B.push(basket(130, 990, 78, 44) + bun(112, 945, 32) + bun(146, 945, 34) + loaf(130, 934, 46));
B.push(sack(225, 996, 56, 70, C.sack, 'MEEL') + crate(380, 996, 70, 40) + tinloaf(380, 952, 44) + bun(270, 990, 28) + bun(522, 990, 30));

B.push(flowerbox(150, 926, 56) + broom(178, 990, 120));
B.push(basket(204, 944, 56, 30) + punt(196, 910, 30) + bun(220, 912, 22) + rack(286, 934, 52) + cakebox(440, 938, 44, 24) + cakebox(438, 909, 32, 18));
B.push(basket(460, 1000, 60, 34) + baguette(448, 976, 54, -22) + baguette(466, 976, 60, 6) + baguette(480, 976, 50, 26) + sack(562, 960, 40, 48) + bag(596, 952, 28, 36));
B.push(crate(322, 952, 46, 26) + row(302, 346, 926, ['jar']) + pigeon(68, 996, 1) + crumbs(92, 994, 6, 14));
// --- staircase ---
B.push(path('M604 962 L822 430 L842 430 L842 962 Z', '#b98a5c', C.woodDark, 2.4));
// cupboard under the stairs
B.push(rect(690, 640, 120, 322, '#8a5a34', C.woodDark, 2.4, 3));
B.push(shelf(690, 812, 672) + shelf(692, 812, 762) + shelf(692, 812, 850));
B.push(jar(712, 672, 24, 28, '#e8c07a') + bun(800, 672, 22) + tin(712, 762, 28, 30, C.delft) + jar(794, 762, 24, 36, C.rasp) + bowl(720, 850, 48, C.copper, C.copperDark) + bun(796, 850, 26));
B.push(shelf(690, 812, 912) + row(752, 812, 912, ['jar', 'tin']));
B.push(sack(792, 966, 44, 62) + bowl(724, 908, 40, '#f4e6c8', '#8a6a42') + tin(724, 960, 36, 34, C.copper));
for (let i = 0; i < 12; i++) {
  const x = 584 + i * 19, y = 940 - i * 45;
  B.push(rect(x + 26, y + 8, 7, 40, '#8a5a34', C.woodDark, 1.2) + rect(x, y, 54, 11, C.woodLight, C.woodDark, 2, 3));
}
B.push(path('M594 992 L822 448', 'none', C.woodDark, 14) + path('M592 992 L820 448', 'none', C.wood, 8));
B.push(bun(656, 805, 26) + biscuits(752, 580, 2));

// floor slab between the floors
B.push(rect(8, 402, 1430, 30, '#7a4c28', C.woodDark, 3) + path('M8 412 H1438', 'none', C.woodLight, 4));
for (let x = 60; x < 1420; x += 96) B.push(rect(x, 416, 16, 16, C.woodDark, null, 0, 2));
// stair hatch
B.push(rect(788, 396, 62, 34, '#3a2414', C.woodDark, 2) + rect(806, 404, 40, 9, C.woodLight, C.woodDark, 1.4));

// --- the bakehouse ---
// more of the bakehouse wall
B.push(garland(844, 1180, 436, 12) + shelf(852, 876, 560));
B.push(shelf(846, 1186, 592) + row(850, 1186, 592, ['tin', 'bread', 'jar', 'bowl', 'spec']));
B.push(shelf(846, 1090, 700) + row(850, 1090, 700, ['sweet', 'bag', 'tart', 'box']));
B.push(card(862, 732, 26, 30, -6) + card(964, 730, 26, 30, 4) + card(1040, 732, 26, 30, -3) + shelf(1150, 1190, 760) + jar(1170, 760, 24, 32, '#f0e0b8'));
B.push(rect(1196, 440, 8, 110, C.woodDark) + apron(1188, 448, '#f4ecd8', C.delft));
B.push(shelf(852, 1186, 424) + scales(912, 424) + weights(952, 424) + row(1012, 1186, 424, ['box', 'tin', 'bag']));
// hook rail
B.push(rect(832, 484, 368, 9, '#6a625c', '#3a342e', 1.6, 3));
B.push(rollingPin(842, 500) + mould(903, 500, 1) + rollingPin(976, 500) + mould(1046, 500, 0) + mould(1173, 500, 3));
// more utensils between them: brushes, a masher, a skimmer
const masher = (x, y) => hook(x, y) + rect(x - 4, y + 2, 8, 28, C.rasp, C.raspDark, 1.6, 3) + path(`M${x} ${y + 30} v10 M${x - 10} ${y + 58} q0 -18 10 -18 q10 0 10 18 M${x - 10} ${y + 58} l5 -7 5 7 5 -7 5 7`, 'none', '#59646c', 2.6);
const skimmer = (x, y) => hook(x, y) + rect(x - 3, y + 2, 6, 36, C.tin, C.tinDark, 1.4, 3) + circ(x, y + 50, 13, C.tin, C.tinDark, 2) + [[-5, -3], [4, -4], [0, 3], [-6, 5], [6, 4]].map(([a, b]) => circ(x + a, y + 50 + b, 1.6, C.tinDark)).join('');
B.push(brush(856, 500) + brush(874, 500) + masher(1078, 500) + skimmer(1194, 500));
// shelf
B.push(shelf(850, 1150, 640));
B.push(bowl(866, 640, 34, C.delft, '#1c3a60') + jar(932, 640, 24, 36, '#f0e0b8') + tin(962, 640, 26, 30, C.rasp) + bun(1052, 640, 32) + tinloaf(1070, 640, 30) + biscuits(1140, 640, 3));
// sieve and peel on the wall
B.push(circ(1128, 700, 30, '#d9b47a', C.woodDark, 6) + path('M1106 688 h44 M1100 700 h56 M1106 712 h44 M1116 676 v48 M1128 672 v56 M1140 676 v48', 'none', '#8a6a42', 1.4));
B.push(peel(1186, 932, 250, -4));
B.push(broom(826, 950, 190) + broom(1188, 940, 150));
// under-table shelf
B.push(shadow(1010, 948, 170, 10));
B.push(rect(850, 778, 16, 172, C.woodDark) + rect(1146, 778, 16, 172, C.woodDark));
B.push(rect(850, 882, 312, 12, C.wood, C.woodDark, 2));
B.push(sack(922, 882, 46, 62) + bowl(960, 882, 40, C.copper, C.copperDark, true) + tin(1052, 882, 34, 40, C.delft) + bun(1140, 882, 28));
B.push(shelf(866, 1146, 836) + row(866, 1004, 836, ['jar', 'tin', 'bag', 'bread']) + rack(1012, 828, 60) + row(1076, 1146, 836, ['bread']));
// table top
B.push(rect(836, 760, 340, 22, C.woodLight, C.woodDark, 2.6, 5));
B.push(path('M856 764 q30 8 60 0 t70 2 t90 -2 t80 2', 'none', '#fbf3de', 5, ' opacity="0.8"'));
// mixer
B.push(rect(850, 744, 70, 17, '#c9486c', C.raspDark, 2.4, 6) + path('M854 746 V686 q0 -22 26 -22 h30 q14 2 12 20 l-4 8 h-38 v54 Z', '#c9486c', C.raspDark, 2.4) + bowl(900, 744, 42, C.tin, C.tinDark) + rect(895, 692, 8, 24, C.tinDark) + circ(870, 684, 6, '#f4e6c8', C.raspDark, 1.4));
// dough, rolling board, loaves
B.push(bowl(988, 760, 58, '#f4e6c8', '#8a6a42', true) + bun(1068, 760, 32) + ell(1094, 756, 18, 8, C.dough, '#b99a62') + bun(1156, 760, 34) + loaf(1152, 737, 36));
// floor, bakehouse
B.push(rect(842, 932, 596, 68, '#9a5a40'));
for (let j = 0; j < 4; j++) for (let x = 842 - (j % 2) * 22; x < 1420; x += 44) B.push(rect(Math.max(842, x), 932 + j * 17, 42, 16, pick(['#a8664a', '#96563c', '#b47254']), '#6f3a28', 1));
B.push(basket(862, 982, 46, 30) + punt(852, 950, 26) + bun(874, 950, 22) + cakebox(1052, 964, 48, 28) + cakebox(1050, 931, 36, 20) + sack(1192, 986, 46, 52) + rack(1024, 992, 60) + sack(968, 960, 36, 40, '#c2a06a') + pigeon(1390, 994, -1) + crumbs(1372, 992, 6, 14) + basket(1340, 992, 56, 30) + punt(1328, 958, 30) + knot(1356, 956, 24));
B.push(ell(960, 975, 70, 8, '#fbf3de', null, 0, ' opacity="0.45"'));
B.push(sack(928, 1000, 62, 66, '#d8bc86', 'BLOEM') + basket(1130, 994, 70, 38) + loaf(1130, 954, 56) + crate(1270, 998, 66, 36) + bun(1258, 962, 28) + bun(1290, 962, 30) + bun(1008, 988, 28));
// brick oven
{
  B.push(path('M1204 940 V580 Q1204 468 1312 466 Q1424 468 1424 580 V940 Z', C.brick, C.brickDark, 3.4));
  let d = '';
  for (let y = 494, j = 0; y < 930; y += 22, j++) {
    const half = y < 580 ? 110 * Math.sqrt(Math.max(0, 1 - ((580 - y) / 112) ** 2)) : 110;
    d += `M${n(1314 - half)} ${y} H${n(1314 + half)} `;
    for (let x = 1204 + (j % 2) * 24 + 20; x < 1424; x += 48) if (Math.abs(x - 1314) < half) d += `M${x} ${y} v22 `;
  }
  B.push(path(d, 'none', '#e0b090', 2.2));
  B.push(rect(1400, 430, 30, 60, C.brickDark));
  B.push(rect(1196, 565, 236, 15, '#d9c4a0', '#7a5a3a', 2.4, 3));
  B.push(path('M1246 812 V712 Q1246 660 1314 660 Q1382 660 1382 712 V812 Z', '#3a140c', '#e8b56a', 9));
  B.push(ell(1314, 790, 62, 34, `url(#${ID}-glow)`));
  [[1282, 796, 18, 46], [1316, 800, 24, 66], [1350, 796, 17, 42]].forEach(([x, y, w, h], i) => B.push(live('flame', path(`M${x - w} ${y} q0 ${-h * 0.55} ${w} ${-h} q${w} ${h * 0.45} ${w} ${h} Z`, '#f08a28') + path(`M${x - w * 0.5} ${y} q0 ${-h * 0.35} ${w * 0.5} ${-h * 0.6} q${w * 0.5} ${h * 0.25} ${w * 0.5} ${h * 0.6} Z`, '#ffd860'), i * 0.7)));
  B.push(loaf(1280, 812, 46) + loaf(1346, 812, 42));
  B.push(rect(1194, 838, 240, 15, '#d9c4a0', '#7a5a3a', 2.4, 3));
  B.push(rect(1246, 862, 136, 68, '#3a1c12', C.brickDark, 3, 6));
  for (const [x, y] of [[1266, 916], [1296, 916], [1328, 916], [1360, 916], [1280, 890], [1312, 890], [1344, 890]]) B.push(circ(x, y, 15, '#c99358', '#5c381c', 3) + circ(x, y, 6, 'none', '#8a5a2a', 1.6));
  // oven top
  B.push(bowl(1258, 565, 44, C.copper, C.copperDark) + tin(1302, 565, 30, 34, C.delft) + bun(1394, 565, 28));
  B.push(bun(1246, 838, 30) + tinloaf(1330, 838, 42) + biscuits(1414, 838, 3));
}
B.push(row(1204, 1232, 565, ['jar']) + garland(1232, 1396, 628, 9) + peel(1426, 940, 190, -8));
// house wall edge
B.push(rect(1430, 180, 24, 820, C.brick, C.brickDark, 2.4));
{
  let d = '';
  for (let y = 196; y < 1000; y += 18) d += `M1430 ${y} h24 M${y % 36 < 18 ? 1438 : 1448} ${y} v18 `;
  B.push(path(d, 'none', '#e0b090', 1.6));
}

// --- the street ---
B.push(path('M1454 420 V330 l36 -34 36 34 v-22 h12 v-22 h24 v22 h12 v-12 l26 -28 V700 H1454 Z', '#7a566e', '#4a3048', 2));
for (let y = 344; y < 520; y += 44) for (let x = 1466; x < 1590; x += 34) B.push(rect(x, y, 17, 26, R() < 0.4 ? '#ffd878' : '#44506e', C.cream, 2));
B.push(rect(1454, 520, 146, 380, '#8c5a5c'));
B.push(rect(1468, 560, 118, 150, '#44506e', C.cream, 6) + path('M1527 560 v150 M1468 610 h118', 'none', C.cream, 3) + rect(1458, 710, 138, 14, '#d9c4a0', '#7a5a3a', 2));
B.push(path('M1462 560 h130 l-10 -26 h-110 Z', C.rasp, C.raspDark, 2.4) + path('M1486 536 l-4 22 M1516 536 v22 M1546 536 l2 22 M1572 536 l8 22', 'none', C.cream, 7));
B.push(loaf(1502, 708, 46) + tin(1560, 708, 24, 28, C.delft));
B.push(rect(1454, 890, 146, 110, '#8d8088'));
for (let j = 0; j < 6; j++) for (let x = 1456 + (j % 2) * 14; x < 1600; x += 29) B.push(ell(x + 10, 902 + j * 19, 13, 8, pick(['#a89aa0', '#968890', '#b4a6aa']), '#6c5e66', 1.2));
B.push(flowerbox(1470, 544, 110) + garland(1480, 1592, 726, 8));
B.push(rect(1472, 740, 116, 96, '#6a4254', '#3a2030', 2.4, 3) + rect(1478, 748, 104, 80, '#44506e', C.cream, 3));
B.push(shelf(1478, 1582, 788, C.woodLight) + row(1480, 1582, 788, ['bread', 'tart']) + row(1480, 1582, 828, ['box', 'bread']));
B.push(rect(1474, 836, 112, 14, '#d9c4a0', '#7a5a3a', 2) + basket(1575, 994, 42, 30) + punt(1570, 962, 28) + bun(1588, 962, 18));
B.push(crumbs(1500, 990, 10, 20) + pigeon(1470, 996, 1) + pigeon(1532, 1000, -1));
// lamp post
B.push(rect(1466, 420, 8, 480, '#2f4a44', '#16262a', 1.6) + rect(1458, 884, 24, 16, '#2f4a44', '#16262a', 1.6));
B.push(live('glow', circ(1470, 404, 36, `url(#${ID}-glow)`)) + path('M1458 424 l-5 -30 h34 l-5 30 Z', '#ffe9a0', '#2f4a44', 4) + path('M1450 394 l20 -18 20 18 Z', '#2f4a44'));
// cargo bike
function wheel(x, y, rr) {
  let d = '';
  for (let a = 0; a < 12; a++) d += `M${x} ${y} L${n(x + Math.cos(a * Math.PI / 6) * (rr - 4))} ${n(y + Math.sin(a * Math.PI / 6) * (rr - 4))} `;
  return circ(x, y, rr, 'none', '#2c2428', 7) + path(d, 'none', '#8a8288', 1.2) + circ(x, y, 5, '#b9c0c4', '#2c2428', 1.6);
}
B.push(shadow(1530, 970, 76, 8) + wheel(1494, 934, 34) + wheel(1576, 938, 28));
B.push(path('M1494 934 L1520 896 L1548 934 L1576 938 M1520 896 L1510 866 M1548 934 L1566 872 L1582 866', 'none', C.delft, 6) + rect(1496, 860, 30, 9, '#4a2a1a', null, 0, 4));
B.push(baguette(1558, 880, 62, -18) + baguette(1574, 880, 66, 8) + rect(1530, 868, 66, 46, C.rasp, C.raspDark, 2.6, 6) + rect(1530, 868, 66, 9, C.cream, C.raspDark, 1.6, 3) + tiny(1563, 898, 'BROOD', 11, C.cream));
[0, 1, 2].forEach((i) => B.push(live('steam', path(`M${1540 + i * 16} 840 q-7 -10 0 -18 q7 -9 0 -18`, 'none', '#fff3e0', 3, ' opacity="0.6"'), i * 1.4)));

// ================================================================
// FOREGROUND (partly covers spots)
// ================================================================
const F = [];
// attic posts
F.push(rect(302, 186, 18, 218, '#7a4a26', C.woodDark, 2.4) + rect(1124, 186, 18, 218, '#7a4a26', C.woodDark, 2.4));
// attic front: a low stack of boxes, a small sack and a loose lid
F.push(crate(48, 406, 44, 12) + sack(590, 408, 32, 30) + cakebox(1184, 406, 30, 11, '#e9b8c4') + rect(1340, 389, 44, 15, C.woodLight, C.woodDark, 2, 3));
// baskets and buns standing in front on the racks
F.push(bun(110, 524, 26) + bun(146, 603, 24) + basket(348, 608, 36, 13));
// counter frame
F.push(rect(152, 711, 8, 141, '#b9c0c4', C.tinDark, 1.6) + rect(330, 711, 8, 141, '#b9c0c4', C.tinDark, 1.6));
// price cards on the counter shelves
F.push(rect(226, 839, 30, 13, '#fbf6e8', C.raspDark, 1.6, 2) + tiny(241, 849, '€2', 8, C.raspDark) + rect(118, 776, 30, 12, '#fbf6e8', C.delft, 1.6, 2) + tiny(133, 785, '€1', 8, C.delft));
// floor: bread basket and a floury cloth
F.push(basket(330, 1002, 56, 26) + bun(318, 974, 28) + path('M452 971 q18 -10 34 0 q12 4 18 -2 v12 q-28 8 -52 -2 Z', '#f4e6c8', '#b8325a', 2));
// front of the stairs: a bucket
F.push(path('M772 946 h38 l-5 34 h-28 Z', C.tin, C.tinDark, 2.4) + path('M772 946 q19 -20 38 0', 'none', C.tinDark, 2.4));
// cloth over the table edge
F.push(path('M1006 782 h34 v46 q-9 8 -17 0 q-8 8 -17 0 Z', C.cream, C.delft, 2.4) + path('M1006 806 h34 M1006 816 h34', 'none', C.delft, 3) + rect(1004, 778, 38, 8, C.cream, C.delft, 2, 3));
// bits in front on the table, under-shelf and floor
F.push(bun(1138, 768, 22) + sack(1128, 898, 30, 26) + bun(868, 895, 24) + sack(848, 1002, 42, 46));

// ================================================================
// OBJECTS
// ================================================================
const O = (d, fill, stroke, sw = 3, extra = '') => path(d, fill, stroke, sw, extra);
const svg = {
  sleutel: O('M-8 -4 H30 V11 H24 V4 H20 V9 H14 V4 H-8 Z', '#bd8e3e', '#684414') + circ(-19, 0, 13, '#bd8e3e', '#684414', 3) + circ(-19, 0, 5.5, '#684414'),
  schaar: O('M-8 10 L10 -34 L14 -32 L3 12 Z', '#cfd6da', '#4f5a62', 2.6) + O('M8 10 L-10 -34 L-14 -32 L-3 12 Z', '#e4e9ec', '#4f5a62', 2.6) +
    circ(-11, 21, 10, 'none', '#5e574f', 6.4) + circ(11, 21, 10, 'none', '#5e574f', 6.4) + circ(0, -1, 3.4, '#4f5a62'),
  bril: circ(-18, 1, 13, '#cfe6f0', '#5a3418', 4.6, ' fill-opacity="0.45"') + circ(18, 1, 13, '#cfe6f0', '#5a3418', 4.6, ' fill-opacity="0.45"') +
    O('M-6 -2 Q0 -9 6 -2 M-30 -3 L-35 -11 M30 -3 L35 -11', 'none', '#5a3418', 4),
  muis: O('M20 8 Q38 12 34 -4 Q32 -10 38 -12', 'none', '#b4706a', 3.4) + O('M-32 10 Q-24 -6 -10 -12 Q18 -20 24 2 Q26 14 8 14 L-22 14 Q-30 14 -32 10 Z', '#a8886c', '#5a3e2a') +
    circ(-9, -13, 8, '#a8886c', '#5a3e2a', 2.6) + circ(-9, -13, 4, '#e8a8a0') + circ(-19, 0, 2.8, '#241408') + circ(-32, 10, 3, '#d8807a') + O('M-28 8 l-8 -5 M-28 11 l-9 2', 'none', '#5a3e2a', 1.4) + O('M-12 15 h8 M6 15 h8', 'none', '#b4706a', 3.4),
  munt: circ(0, 0, 18, '#cf9c42', '#704808', 3) + circ(0, 0, 12.5, 'none', '#704808', 1.8) + O('M-2 -7 L3 -9 V9 M-4 9 h11', 'none', '#704808', 3.4) + O('M-13 -5 Q-10 -12 -3 -14', 'none', '#f0d488', 2),
  wekker: O('M-15 16 l-7 11 M15 16 l7 11 M0 -20 v-9 M-6 -30 h12', 'none', '#7c3d22', 4) + ell(-15, -20, 10, 7, '#e8b56a', '#7c3d22', 2.6, ' transform="rotate(-32 -15 -20)"') + ell(15, -20, 10, 7, '#e8b56a', '#7c3d22', 2.6, ' transform="rotate(32 15 -20)"') +
    circ(0, 1, 22, '#c9744a', '#7c3d22', 3) + circ(0, 1, 15.5, '#fbf3de', '#7c3d22', 2) + O('M0 1 V-10 M0 1 L8 5', 'none', '#2a1a10', 3) + O('M0 -12 v2 M13 1 h-2 M0 14 v-2 M-13 1 h2', 'none', '#2a1a10', 2),
  potlood: O('M-38 -6 H22 V6 H-38 Z', '#d49a46', '#74400f', 2.4) + O('M22 -6 L40 0 L22 6 Z', '#f0d4a0', '#7a4a10', 2.4) + O('M33 -2.4 L40 0 L33 2.4 Z', '#33333c') + rect(-45, -6, 9, 12, '#d8708c', '#7a2a40', 2.2, 3) + rect(-37, -6, 6, 12, '#c4cbd0', '#5a646a', 1.6) + O('M-30 0 H22', 'none', '#f8ca68', 2),
  klompje: O('M-34 6 Q-30 -4 -10 -6 Q-4 -18 12 -18 Q34 -18 34 -2 Q34 14 18 16 H-22 Q-32 15 -34 6 Z', '#e0ae5c', '#7a4a18') + ell(14, -10, 15, 6.5, '#6e4418', '#7a4a18', 2.4) +
    O('M-24 6 q10 -8 22 -5 M-18 10 q8 -4 14 -2', 'none', '#b8325a', 2.6) + O('M-30 12 H26', 'none', '#f6d494', 2),
  envelop: rect(-30, -20, 60, 40, '#f4e4bc', '#94723e', 3, 3) + O('M-29 -18 L0 5 L29 -18', 'none', '#8a6a3a', 2.6) + O('M-29 18 L-9 -1 M29 18 L9 -1', 'none', '#b0925e', 2) + circ(0, 5, 6, '#a8543a', '#6a2a1a', 1.8),
  eendje: O('M-28 -2 Q-18 2 -10 -2 Q0 -6 6 -4 Q-2 -26 12 -28 Q26 -28 24 -12 Q23 -8 20 -5 Q30 4 24 14 Q18 22 -4 22 Q-28 20 -28 -2 Z', '#dca24a', '#80481c') +
    O('M22 -18 L34 -14 L23 -9 Z', '#e0702c', '#8a3c10', 2.4) + circ(15, -19, 2.8, '#241408') + O('M-14 6 Q-2 16 10 8', 'none', '#80481c', 2.6),
  croissant: O('M-32 14 Q-30 -4 -18 -8 Q-10 -18 0 -18 Q10 -18 18 -8 Q30 -4 32 14 Q24 8 17 9 Q10 4 0 4 Q-10 4 -17 9 Q-24 8 -32 14 Z', '#d18c3a', '#74400f') +
    O('M-18 -8 Q-14 2 -17 9 M-7 -15 Q-9 -4 -8 5 M7 -15 Q9 -4 8 5 M18 -8 Q14 2 17 9', 'none', '#74400f', 2.4) + O('M-4 -13 h8 M-23 -2 l5 -3 M23 -2 l-5 -3', 'none', '#f6cf85', 3),
  peperkoekmannetje: O('M-7 -12 Q-16 -18 -12 -28 Q-8 -36 0 -36 Q8 -36 12 -28 Q16 -18 7 -12 L22 -10 Q28 -6 24 0 L11 1 L12 12 L22 25 Q21 33 13 32 L0 19 L-13 32 Q-21 33 -22 25 L-12 12 L-11 1 L-24 0 Q-28 -6 -22 -10 Z', '#b06a2c', '#66360e') +
    circ(-5, -26, 2.2, '#fff6e4') + circ(5, -26, 2.2, '#fff6e4') + O('M-5 -19 q5 4 10 0 M-20 -7 l2 7 M20 -7 l-2 7 M-17 24 l7 4 M17 24 l-7 4', 'none', '#fff6e4', 2.4) + circ(0, -4, 3, '#b8325a') + circ(0, 7, 3, '#b8325a'),
  garde: O('M0 -6 C-24 8 -20 36 0 36 C20 36 24 8 0 -6 M0 -6 C-12 8 -10 36 0 36 C10 36 12 8 0 -6 M0 -6 V36', 'none', '#59646c', 3.2) + rect(-6, -12, 12, 9, '#c4cbd0', '#4f5a62', 2.2, 2) +
    rect(-5.5, -38, 11, 28, '#c4486a', '#741a37', 2.4, 5) + circ(0, -33, 2, '#f4e6c8'),
  pretzel: ['M-10 14 C-34 6 -32 -22 -13 -22 C0 -22 2 -8 14 14', 'M10 14 C34 6 32 -22 13 -22 C0 -22 -2 -8 -14 14'].map((d) => O(d, 'none', '#6b370f', 12.5) + O(d, 'none', '#c0762c', 8)).join('') +
    circ(-23, -10, 1.8, '#fff6e4') + circ(-9, -21, 1.8, '#fff6e4') + circ(12, -20, 1.8, '#fff6e4') + circ(23, -8, 1.8, '#fff6e4') + circ(-6, -3, 1.8, '#fff6e4') + circ(19, 5, 1.8, '#fff6e4'),
  donut: ell(0, 2, 28, 20, '#d9a055', '#80481c', 3) + O('M-25 -1 Q-24 -18 0 -18 Q24 -18 25 -1 Q22 6 17 3 Q13 12 6 7 Q0 14 -7 8 Q-12 12 -17 5 Q-23 7 -25 -1 Z', '#d9577c', '#741a37', 2.4) + ell(0, -4, 8, 5, '#80481c') + ell(0, -3, 6, 3.4, '#efd9ac') +
    O('M-17 -7 l5 -2 M-8 -13 l4 2 M8 -13 l5 -1 M16 -6 l3 4 M-13 2 l5 1 M8 3 l5 -2', 'none', '#fff6e4', 2.6),
  stroopwafel: circ(0, 0, 23, '#d39340', '#7a4610', 3) + O('M-20 -9 L9 20 M-21 3 L-3 21 M-13 -18 L18 13 M-2 -22 L22 2 M20 -9 L-9 20 M21 3 L3 21 M13 -18 L-18 13 M2 -22 L-22 2', 'none', '#9c5e1c', 2.2) + circ(0, 0, 18, 'none', '#f0c070', 2),
  cupcake: O('M-18 0 H18 L13 24 H-13 Z', '#8fb1d4', '#2f5f96') + O('M-9 3 l-2 19 M0 3 v19 M9 3 l2 19', 'none', '#2f5f96', 2.2) + O('M-21 2 Q-24 -10 -12 -11 Q-14 -22 -1 -21 Q12 -24 12 -12 Q24 -11 21 2 Q10 7 0 3 Q-10 7 -21 2 Z', '#f3d9c4', '#9c6a50', 2.6) + O('M-12 -10 q12 6 24 -2', 'none', '#c99a80', 2) + circ(1, -24, 6, '#c42a56', '#741a37', 2) + O('M1 -29 q2 -6 7 -7', 'none', '#4a6a2a', 2.2),
  ei: O('M0 -21 C11 -21 17 -4 16 5 C15 15 8 20 0 20 C-8 20 -15 15 -16 5 C-17 -4 -11 -21 0 -21 Z', '#f7e3c0', '#9a7240') + ell(-6, -7, 3.5, 7, '#fffaf0', null, 0, ' transform="rotate(18 -6 -7)"') + circ(5, 6, 1.3, '#c49a62') + circ(8, -1, 1, '#c49a62') + circ(0, 11, 1.1, '#c49a62'),
  lepel: rect(-4, -40, 8, 52, '#d9a564', '#6e441c', 2.6, 4) + ell(0, 23, 12, 17, '#d9a564', '#6e441c', 2.8) + ell(0, 24, 6.5, 11, '#b47c40') + circ(0, -34, 2.2, '#6e441c'),
  kaars: rect(-9, -16, 18, 38, '#f8edd0', '#a08050', 2.6, 3) + O('M-9 -14 q4 2 4 10 q3 4 5 -2 v-6', '#fffaea', '#c0a070', 1.6) + O('M0 -17 v-6', 'none', '#3a2a1a', 2.4) + O('M0 -38 Q9 -28 4 -23 Q0 -20 -4 -23 Q-9 -28 0 -38 Z', '#ffb43c', '#c0601c', 2) + ell(0, -26, 2.4, 4.5, '#fff1a8') + ell(0, 23, 17, 5.5, '#c9744a', '#7c3d22', 2.4),
};
// half height (below the origin) of each drawing, so things can be set exactly on a surface
const LOW = { sleutel: 12, schaar: 33, bril: 15, muis: 16, munt: 19, wekker: 29, potlood: 7, klompje: 16, envelop: 21, eendje: 23, croissant: 14, peperkoekmannetje: 32, garde: 37, pretzel: 20, donut: 23, stroopwafel: 24, cupcake: 25, ei: 21, lepel: 13, kaars: 28 };
const HANG = { sleutel: 32, schaar: 32, garde: 38, pretzel: 20, peperkoekmannetje: 35, lepel: 39 };
// on a surface at height y (rot keeps small tilts; LOW is already for the lying pose)
const AROUND = []; // [id, x, surface, hanging]: who gets company
const on = (id, x, y, s, rot = 0) => { AROUND.push([id, x, y, false]); return { x, y: Math.round(y - LOW[id] * s), scale: s, rotate: rot }; };
// hanging with its top at a hook at height y
const hang = (id, x, y, s, rot = 0) => { AROUND.push([id, x, y, true]); return { x, y: Math.round(y + HANG[id] * s), scale: s, rotate: rot }; };

const P = {
  sleutel: ['Sleutel', [hang('sleutel', 383, 618, 0.55, 90), on('sleutel', 1262, 320, 0.55), on('sleutel', 1038, 761, 0.55, -8)]],
  schaar: ['Schaar', [hang('schaar', 1010, 500, 0.57), on('schaar', 470, 325, 0.57, 74), on('schaar', 262, 698, 0.57, 82)]],
  bril: ['Bril', [on('bril', 915, 353, 0.53), on('bril', 82, 701, 0.53), on('bril', 1008, 640, 0.53)]],
  muis: ['Muis', [on('muis', 752, 968, 0.52), on('muis', 558, 403, 0.52), on('muis', 1006, 882, 0.52)]],
  munt: ['Munt', [on('munt', 744, 850, 0.7), on('munt', 942, 762, 0.7), on('munt', 1158, 402, 0.7)]],
  wekker: ['Wekker', [on('wekker', 1180, 240, 0.55), on('wekker', 900, 640, 0.55), on('wekker', 450, 565, 0.55)]],
  potlood: ['Potlood', [on('potlood', 430, 700, 0.52, -2), on('potlood', 455, 168, 0.52), on('potlood', 1222, 838, 0.52, 4)]],
  klompje: ['Klompje', [on('klompje', 1096, 882, 0.55), on('klompje', 280, 990, 0.55), on('klompje', 62, 392, 0.55)]],
  envelop: ['Envelop', [on('envelop', 350, 325, 0.53, -6), on('envelop', 752, 624, 0.53), on('envelop', 325, 600, 0.53, 5)]],
  eendje: ['Eendje', [on('eendje', 164, 600, 0.53), on('eendje', 1370, 565, 0.53), on('eendje', 1358, 392, 0.53)]],
  croissant: ['Croissant', [on('croissant', 92, 522, 0.56), on('croissant', 1122, 761, 0.56), on('croissant', 1554, 868, 0.56)]],
  peperkoekmannetje: ['Peperkoekmannetje', [on('peperkoekmannetje', 232, 846, 0.52), on('peperkoekmannetje', 474, 250, 0.52), hang('peperkoekmannetje', 1232, 578, 0.52)]],
  garde: ['Garde', [hang('garde', 1108, 501, 0.57), hang('garde', 862, 188, 0.57), hang('garde', 168, 612, 0.57)]],
  pretzel: ['Pretzel', [on('pretzel', 262, 520, 0.6), hang('pretzel', 1150, 500, 0.6), on('pretzel', 706, 402, 0.6)]],
  donut: ['Donut', [on('donut', 356, 782, 0.58), on('donut', 752, 672, 0.58), on('donut', 940, 168, 0.58)]],
  stroopwafel: ['Stroopwafel', [on('stroopwafel', 132, 782, 0.6), on('stroopwafel', 1104, 640, 0.6), on('stroopwafel', 660, 168, 0.6)]],
  cupcake: ['Cupcake', [on('cupcake', 420, 846, 0.57), on('cupcake', 1318, 398, 0.57), on('cupcake', 1222, 565, 0.57)]],
  ei: ['Ei', [on('ei', 882, 884, 0.62), on('ei', 650, 590, 0.62), on('ei', 1270, 168, 0.62)]],
  lepel: ['Lepel', [hang('lepel', 940, 500, 0.52), on('lepel', 755, 762, 0.52, 90), on('lepel', 1056, 974, 0.52, 82)]],
  kaars: ['Kaars', [on('kaars', 1210, 320, 0.55), on('kaars', 42, 965, 0.55), on('kaars', 1532, 710, 0.55)]],
};
// hooks and nails for everything that hangs
B.push(rect(150, 608, 36, 6, '#4a4440') + nail(168, 612) + nail(383, 618) + path('M862 186 v6', 'none', '#4a4440', 3) + nail(862, 190) + hook(872, 500) + hook(940, 500) + hook(1010, 500) + hook(1141, 500) + nail(1232, 580));

// ----------------------------------------------------------------
// Company for every place where something can lie: real bakery things of the same shape or colour,
// standing neatly on the same surface. Never the hidden thing itself.
const cutter = (x, y) => path(`M${x} ${y - 22} l4 8 9 1 -6 6 2 7 -9 -4 -9 4 2 -7 -6 -6 9 -1 Z`, 'none', '#a87c30', 3);
const roundcutter = (x, y, c = '#a87c50', d = '#4a2a10') => ell(x, y - 8, 9, 8, 'none', d, 4.6) + ell(x, y - 8, 9, 8, 'none', c, 2.4) + path(`M${x - 6} ${y - 15} q6 -5 12 0`, 'none', d, 2.4);
const biscuit = (x, y, c, rr = 9) => circ(x, y - rr, rr, c, '#7a4610', 2) + [[-3, -2], [3, -2], [0, 3]].map(([a, b]) => circ(x + a, y - rr + b, 1.2, '#7a4610')).join('');
const grissini = (x, y) => [[-4, -12], [0, 0], [4, 10]].map(([dx, a]) => at(x + dx, y - 1, rect(-2.5, -34, 5, 34, '#d9a055', '#80481c', 1.4, 2.5), 1, a)).join('') + rect(x - 10, y - 15, 20, 7, C.rasp, C.raspDark, 1.4, 2);
const pin = (x, y) => rect(x - 22, y - 8, 9, 6, C.wood, C.woodDark, 1.4, 2) + rect(x + 13, y - 8, 9, 6, C.wood, C.woodDark, 1.4, 2) + rect(x - 15, y - 11, 30, 11, C.woodLight, C.woodDark, 1.8, 5);
const palette = (x, y) => rect(x - 20, y - 8, 16, 8, C.wood, C.woodDark, 1.6, 3) + rect(x - 5, y - 6, 26, 5, '#c4cbd0', '#59646c', 1.4, 2.5) + circ(x - 12, y - 4, 1.4, '#d9c4a0');
const wheelknife = (x, y) => circ(x + 9, y - 10, 9, '#c4cbd0', '#59646c', 2) + circ(x + 9, y - 10, 2, '#59646c') + rect(x - 18, y - 13, 24, 6, '#5e574f', '#332e2a', 1.4, 3);
const dough = (x, y, w = 24) => path(`M${x - w / 2} ${y} C${x - w / 2 - 2} ${y - w * 0.8} ${x + w / 2 + 2} ${y - w * 0.8} ${x + w / 2} ${y} Z`, C.dough, '#a8844c', 2) + ell(x - 3, y - w * 0.4, 4, 2, '#fbf0d4');
const pouch = (x, y) => sack(x, y - 3, 22, 22, pick(['#b89870', '#a8886c', '#c2a06a']));
const pot = (x, y) => rect(x - 7, y - 26, 14, 26, '#f4ead0', '#a08050', 2, 5) + rect(x - 5, y - 31, 10, 6, pick(['#c9744a', '#8a6a3a']), '#5c381c', 1.4, 2) + path(`M${x - 5} ${y - 14} h10`, 'none', '#c9873e', 4);
const petit = (x, y) => path(`M${x - 12} ${y} v-8 q12 -13 24 0 v8 Z`, pick(['#d9a055', '#e8b56a']), '#80481c', 2) + path(`M${x - 12} ${y - 8} q12 -13 24 0 q-6 5 -9 2 q-5 5 -8 0 q-4 3 -7 -2 Z`, pick(['#d9779a', '#f4e6c8', '#d9577c']), '#8a2a48', 1.4) + circ(x, y - 13, 2, '#8c1c40');
const heart = (x, y) => path(`M${x} ${y} C${x - 22} ${y - 13} ${x - 13} ${y - 30} ${x} ${y - 20} C${x + 13} ${y - 30} ${x + 22} ${y - 13} ${x} ${y} Z`, '#b06a2c', '#66360e', 2.2) + circ(x, y - 13, 2.2, '#fff6e4');
const LOOK = {
  sleutel: [cutter, weights, roundcutter],
  schaar: [wheelknife, palette, (x, y) => twine(x, y, 22)],
  bril: [roundcutter, (x, y) => bun(x, y, 28), (x, y) => biscuit(x, y, '#a87c50', 10)],
  muis: [(x, y) => bun(x, y, 28, 3), pouch, (x, y) => bun(x, y, 26, 6)],
  munt: [(x, y) => biscuit(x, y, '#cf9c42'), (x, y) => biscuit(x, y, '#d9a055', 10), weights],
  wekker: [(x, y) => tin(x, y, 24, 28, C.copper), (x, y) => jar(x, y, 22, 26, '#c9744a'), (x, y) => roundcutter(x, y, C.copper, C.copperDark)],
  potlood: [grissini, pin, (x, y) => punt(x, y, 34)],
  klompje: [(x, y) => punt(x, y, 36), (x, y) => bowl(x, y, 32, '#dca24a', '#80481c'), (x, y) => koekslab(x, y, 30)],
  envelop: [(x, y) => card(x, y - 16, 28, 30, -5), (x, y) => bag(x, y, 26, 30), (x, y) => cakebox(x, y, 30, 20, '#e8d0a0')],
  eendje: [(x, y) => knot(x, y, 30), (x, y) => bun(x, y, 28, 0), (x, y) => bun(x, y, 28, 5)],
  croissant: [(x, y) => punt(x, y, 34), (x, y) => bun(x, y, 30, 5), (x, y) => knot(x, y, 30)],
  peperkoekmannetje: [(x, y) => speculaas(x, y, 18), heart, (x, y) => koekslab(x, y, 28)],
  garde: [pot, (x, y) => jar(x, y, 20, 30, '#c46a86'), grissini],
  pretzel: [(x, y) => knot(x, y, 34), braid, (x, y) => bun(x, y, 32, 5)],
  donut: [petit, (x, y) => tart(x, y, 24, '#d9577c', null), (x, y) => bun(x, y, 28, 7)],
  stroopwafel: [(x, y) => biscuit(x, y, '#d39340', 12), (x, y) => biscuits(x, y, 3), (x, y) => bun(x, y, 28, 1)],
  cupcake: [petit, (x, y) => jar(x, y, 20, 24, '#f3d9c4'), (x, y) => tart(x, y, 22, '#f0a0b4', C.rasp)],
  ei: [(x, y) => dough(x, y, 22), (x, y) => bun(x, y, 24, 7), pot],
  lepel: [pin, palette, grissini],
  kaars: [pot, (x, y) => baguette(x, y, 34, 0), (x, y) => jar(x, y, 18, 30, '#f4ead0')],
};
const HUNG = {
  sleutel: [(x, y) => cutter(x, y + 30), (x, y) => hook(x, y) + roundcutter(x, y + 20), (x, y) => cutter(x, y + 30)],
  peperkoekmannetje: [(x, y) => hook(x, y) + heart(x, y + 34), (x, y) => mould(x, y, 1), (x, y) => hook(x, y) + speculaas(x, y + 32, 16)],
  garde: [brush, (x, y) => skimmer(x, y), (x, y) => masher(x, y)],
};
AROUND.forEach(([id, x, y, hung], k) => {
  if (hung) {
    // the rail in the bakehouse is full already; elsewhere the things get a rail of their own
    if (y !== 500 && y !== 501 && HUNG[id]) {
      B.push(rect(x - 64, y - 9, 128, 8, C.wood, C.woodDark, 1.8, 3));
      [-44, 34, 56].forEach((dx, i) => B.push(HUNG[id][(i + k) % 3](x + dx, y)));
    }
    return;
  }
  // a wooden tray keeps things together where they would otherwise lie on the bare floor
  if (y > 930) B.push(rect(x - 66, y - 4, 132, 9, C.wood, C.woodDark, 1.8, 3));
  [-46, 30, -27, 50].forEach((dx, i) => {
    const bx = x + dx;
    if (bx > 14 && bx < 1590) B.push(LOOK[id][(i + k) % 3](bx, y > 930 ? y - 3 : y));
  });
  // a roll or a few crumbs in front of one corner of every second one
  if (k % 2) F.push(k % 4 === 1 ? bun(x + 14, y + 3, 16) : crumbs(x - 9, y - 1, 5, 6) + bun(x - 15, y + 3, 14));
});

const objects = Object.entries(P).map(([id, [name, [first, ...more]]]) => ({ id, name, svg: svg[id], ...first, spots: more }));

const style = `@media (prefers-reduced-motion: no-preference) {
.${ID}-smoke { animation: ${ID}-smoke 7s ease-out infinite; }
@keyframes ${ID}-smoke { 0% { transform: translate(0,6px); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(26px,-26px); opacity: 0; } }
.${ID}-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: ${ID}-flame 2.1s ease-in-out infinite; }
@keyframes ${ID}-flame { 0%,100% { transform: scale(1,1); } 35% { transform: scale(0.94,1.08); } 70% { transform: scale(1.04,0.9); } }
.${ID}-cat { transform-box: fill-box; transform-origin: 50% 100%; animation: ${ID}-cat 4.5s ease-in-out infinite; }
@keyframes ${ID}-cat { 0%,100% { transform: scale(1,1); } 50% { transform: scale(1.01,1.07); } }
.${ID}-zzz { animation: ${ID}-zzz 5s ease-in-out infinite; }
@keyframes ${ID}-zzz { 0% { transform: translate(0,8px); opacity: 0; } 40% { opacity: 1; } 100% { transform: translate(-7px,-10px); opacity: 0; } }
.${ID}-mote { animation: ${ID}-mote 9s ease-in-out infinite; }
@keyframes ${ID}-mote { 0%,100% { transform: translate(0,0); opacity: 0.2; } 50% { transform: translate(8px,-18px); opacity: 0.9; } }
.${ID}-lamp { transform-box: fill-box; transform-origin: 50% -80%; animation: ${ID}-lamp 6s ease-in-out infinite; }
@keyframes ${ID}-lamp { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
.${ID}-glow { animation: ${ID}-glow 4s ease-in-out infinite; }
@keyframes ${ID}-glow { 0%,100% { opacity: 0.7; } 50% { opacity: 1; } }
.${ID}-steam { animation: ${ID}-steam 4.2s ease-in-out infinite; }
@keyframes ${ID}-steam { 0% { transform: translate(0,6px); opacity: 0; } 45% { opacity: 1; } 100% { transform: translate(5px,-16px); opacity: 0; } }
.${ID}-star { animation: ${ID}-star 3.4s ease-in-out infinite; }
@keyframes ${ID}-star { 0%,100% { opacity: 0.3; } 50% { opacity: 1; } }
}`;

export default {
  id: ID,
  title: 'De Bakkerij',
  subtitle: 'Vroeg op: het brood is al bijna klaar!',
  thumbColor: '#d99a52',
  width: 1600,
  height: 1000,
  since: '2027-01-02',
  defs,
  background: `<g>${B.join('')}</g>`,
  foreground: `<g>${F.join('')}</g>`,
  style,
  objects,
  secret: {
    spots: [
      { x: 1060, y: 150, scale: 0.55, rotate: 0, flip: true },
      { x: 1325, y: 546, scale: 0.55, rotate: 0, flip: true },
      { x: 1505, y: 842, scale: 0.55, rotate: 0 },
    ],
  },
};
