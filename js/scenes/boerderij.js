// De Boerderij — a Dutch farmyard in spring, seen from slightly above.
//
// Drawn procedurally: small helpers build SVG strings and a seeded PRNG (mulberry32) scatters the
// clutter, so the markup is identical on every load.
//
// Layout, back to front: sky, far fields and a windmill → open barn with hayloft (left), farmhouse
// front (middle), meadow with sheep, goat and washing line (right) → tractor with trailer and the
// chicken run → yard, vegetable patch, scarecrow and duck pond. The foreground holds blossom, grass,
// straw and leaves that half hide things.
//
// Camouflage: hay and straw for the yellow things, leaves for the green ones, tool wall for the metal
// ones. Never a second instance of a hidden kind: no other keys, glasses, scissors, watches, pencils,
// envelopes, spoons, whistles, coins, butterflies, horseshoes, clogs, carrots, seed packets, snails,
// frogs, eggs, mice, feathers or hammers anywhere.

const ID = 'boerderij';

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
// Ambient animation: always a NEW classed group, never an element that already has a transform.
const live = (cls, inner, delay) => `<g class="${ID}-${cls}"${delay ? ` style="animation-delay:-${delay}s"` : ''}>${inner}</g>`;
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
const paint = (fill, stroke, sw) => `fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} ${paint(fill, stroke, sw)}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" ${paint(fill, stroke, sw)}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, rot = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}"${rot ? ` transform="rotate(${n(rot)} ${n(x)} ${n(y)})"` : ''} ${paint(fill, stroke, sw)}/>`;
const path = (d, fill, stroke, sw = 2) => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
const line = (d, stroke, sw = 2) => path(d, 'none', stroke, sw);
const shadow = (x, y, rx, ry, o = 0.2) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#2a1c10" opacity="${o}"/>`;

// ---------------- shared bits of nature ----------------
// loose straw: short strokes in three yellows, one path per colour
function straw(x, y, count, sx, sy, len = 16) {
  const d = ['', '', ''];
  for (let i = 0; i < count; i++) {
    const a = r(-0.7, 0.7) + (R() < 0.3 ? 1.3 : 0), l = r(len * 0.5, len);
    d[i % 3] += `M${n(x + r(-sx, sx))} ${n(y + r(-sy, sy))}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`;
  }
  return line(d[0], '#e8c655', 2.4) + line(d[1], '#c99a30', 2) + line(d[2], '#f6de84', 2);
}
// a tuft of grass standing on (x, y)
function grass(x, y, h = 20, w = 24, cols = ['#4f9a3a', '#6fbb47']) {
  const d = ['', ''];
  for (let i = 0; i < 9; i++) {
    const bx = x - w / 2 + (w * i) / 8, tip = (i - 4) * 2.6 + r(-4, 4), hh = h * r(0.6, 1.1);
    d[i % 2] += `M${n(bx - 3.5)} ${n(y)}Q${n(bx)} ${n(y - hh * 0.6)} ${n(bx + tip)} ${n(y - hh)}Q${n(bx + 2)} ${n(y - hh * 0.5)} ${n(bx + 3.5)} ${n(y)}z`;
  }
  return path(d[0], cols[0]) + path(d[1], cols[1]);
}
function leaf(x, y, l, w, a, fill, stroke) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${path(`M0 0Q${n(l * 0.5)} ${n(-w)} ${n(l)} 0Q${n(l * 0.5)} ${n(w)} 0 0z`, fill, stroke, 1.4)}</g>`;
}
function leaves(x, y, count, sx, sy, cols = ['#4f9a3a', '#6fbb47', '#3f8434']) {
  let g = '';
  for (let i = 0; i < count; i++) g += leaf(x + r(-sx, sx), y + r(-sy, sy), r(14, 24), r(6, 9), r(0, 360), pick(cols));
  return g;
}
function flower(x, y, col, s = 1, heart = '#f4c531') {
  // five petals as one path, so hundreds of blossoms stay cheap
  let d = '';
  const q = n(3.8 * s);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; d += `M${n(x + Math.cos(a) * 4.4 * s - 3.8 * s)} ${n(y + Math.sin(a) * 4.4 * s)}a${q} ${q} 0 1 0 ${n(2 * q)} 0a${q} ${q} 0 1 0 ${n(-2 * q)} 0`; }
  return path(d, col) + circ(x, y, 2.6 * s, heart);
}
function blossoms(x, y, count, sx, sy) {
  let g = '';
  for (let i = 0; i < count; i++) {
    const a = r(0, 6.283), d = Math.sqrt(R());
    g += flower(x + Math.cos(a) * d * sx, y + Math.sin(a) * d * sy, pick(['#fbd3de', '#fff1f3', '#f4a9bf']), r(0.8, 1.15));
  }
  return g;
}
function stone(x, y, rx, ry, col = '#b3aa98') { return ell(x, y, rx, ry, col, '#776d5c', 1.8) + ell(x - rx * 0.25, y - ry * 0.35, rx * 0.4, ry * 0.25, '#cfc8b8'); }
function hayBale(x, y, w, h) {
  let g = rect(x, y - h, w, h, '#e3bd4c', '#9a7422', 2.4, 9), d = '';
  for (let i = 0; i < w * h / 130; i++) d += `M${n(x + r(4, w - 14))} ${n(y - r(4, h - 4))}l${n(r(6, 12))} ${n(r(-3, 3))}`;
  g += line(d, '#f7e08c', 1.8) + line(`M${x + w * 0.28} ${y - h}v${h}M${x + w * 0.72} ${y - h}v${h}`, '#a5542c', 3.4);
  return g + straw(x + w / 2, y - h, w / 7, w / 2, 3, 12) + straw(x + w / 2, y, w / 8, w / 2, 3, 12);
}
function appleAt(x, y, col) { return circ(x, y, 9, col, '#7c2418', 1.6) + line(`M${x} ${y - 8}l2 -6`, '#5a3a1c', 2) + ell(x - 3, y - 3, 2.5, 3, '#ffffff66'); }
function pumpkin(x, y, s = 1, col = '#ea8a2e') {
  return at(x, y, ell(-13, 0, 14, 17, col, '#9a4a10') + ell(13, 0, 14, 17, col, '#9a4a10') + ell(0, 0, 13, 19, '#f49b3c', '#9a4a10') + path('M-4 -17q0 -10 8 -12l2 4q-5 3 -4 8z', '#5f8a2e', '#35511a', 1.6), s);
}
function crateBody(x, y, w, h) {
  let g = rect(x, y - h, w, h, '#c99355', '#6e4520', 2.4, 3);
  g += line(`M${x} ${y - h * 0.66}h${w}M${x} ${y - h * 0.33}h${w}`, '#7a4c24', 3);
  g += rect(x + 4, y - h, 8, h, '#b57f45', '#6e4520', 1.6) + rect(x + w - 12, y - h, 8, h, '#b57f45', '#6e4520', 1.6);
  return g;
}
function appleCrate(x, y, w = 92, h = 44) {
  let g = shadow(x + w / 2, y, w * 0.6, 9);
  for (let row = 0; row < 2; row++) for (let i = 0; i < Math.floor(w / 18) - row; i++) g += appleAt(x + 13 + i * 17 + row * 8, y - h - 2 - row * 10, pick(['#d8432f', '#e8633a', '#b9d152', '#cf3a2c']));
  return g + crateBody(x, y, w, h);
}
function pumpkinCrate(x, y, w = 96, h = 40) {
  return shadow(x + w / 2, y, w * 0.6, 9) + pumpkin(x + w * 0.28, y - h - 6, 0.85) + pumpkin(x + w * 0.72, y - h - 4, 0.75, '#e07a24') + crateBody(x, y, w, h);
}
function churn(x, y, s = 1) {
  return shadow(x, y, 26 * s, 7 * s) + at(x, y, path('M-22 0V-46Q-22 -58 -12 -64V-74H12V-64Q22 -58 22 -46V0z', '#c3ccd2', '#5c6a74', 2.4) +
    rect(-15, -82, 30, 9, '#d7dee2', '#5c6a74', 2, 3) + line('M-22 -44H22M-22 -10H22', '#7b8a94', 3) + rect(-15, -56, 6, 46, '#ffffff66') + line('M-13 -68q-13 2 -9 18M13 -68q13 2 9 18', '#5c6a74', 3), s);
}
function wheel(x, y, rr, wood = '#a8713c') {
  let g = circ(x, y, rr, 'none', '#4a2c14', 11) + circ(x, y, rr, 'none', wood, 6), d = '';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.2; d += `M${n(x)} ${n(y)}L${n(x + Math.cos(a) * (rr - 4))} ${n(y + Math.sin(a) * (rr - 4))}`; }
  return g + line(d, '#4a2c14', 7) + line(d, wood, 3.5) + circ(x, y, rr * 0.2, '#7d5028', '#3a2210', 2.4);
}
function flowerPot(x, y, col) {
  return leaves(x, y - 26, 7, 12, 6) + flower(x - 9, y - 32, col) + flower(x + 4, y - 38, col) + flower(x + 11, y - 27, col) + path(`M${x - 13} ${y - 22}h26l-4 22h-18z`, '#cc6b42', '#7c3a20', 2);
}
function hen(x, y, col, dark, flip = 1, peck = 0) {
  const head = circ(20, -30, 10, col, dark) + path('M15 -39q2 -8 5 -2q3 -7 5 0q4 -4 3 4z', '#d8432f', '#8a2418', 1.2) + path('M29 -31l9 3l-9 4z', '#f0b429', '#8a6010', 1.2) + circ(23, -32, 1.8, '#20140c') + ell(27, -21, 2.6, 4.5, '#d8432f');
  return shadow(x, y, 26, 6) + at(x, y, `<g transform="scale(${flip} 1)">${line('M-4 -8v8m-4 0h9M9 -8v8m-4 0h9', '#c98a20', 2.6)}${path('M-30 -34Q-20 -18 -6 -30Q14 -38 24 -24Q22 -4 2 -5Q-24 -5 -30 -34z', col, dark, 2.2)}${line('M-14 -20q12 12 24 0', dark, 2)}${peck ? live('peck', head, peck) : head}</g>`);
}
function sheep(x, y, s, flip, bob) {
  let wool = '';
  [[-30, -36, 17], [-12, -46, 19], [10, -46, 18], [27, -36, 17], [20, -23, 17], [-2, -20, 19], [-24, -24, 16]].forEach(([a, b, c]) => { wool += circ(a, b, c, '#f6efe0', '#b3a58a', 2.4); });
  const head = ell(42, -44, 13, 16, '#5a4a40', '#33261e') + ell(31, -52, 9, 4.5, '#5a4a40', '#33261e', 1.6, -30) + circ(46, -47, 2.2, '#fff') + circ(46.5, -47, 1.2, '#111') + circ(36, -60, 8, '#f6efe0', '#b3a58a', 1.8);
  return shadow(x, y, 46 * s, 9 * s) + at(x, y, `<g transform="scale(${flip} 1)">${line('M-22 -14v14M-8 -12v12M10 -12v12M24 -14v14', '#4a3a30', 6)}${wool}${ell(-2, -34, 28, 16, '#f6efe0')}${bob ? live('bob', head, bob) : head}</g>`, s);
}
function duck(x, y, col, dark, flip = 1, head = col) {
  return ell(x, y + 2, 30, 6, '#ffffff55') + at(x, y, `<g transform="scale(${flip} 1)">${path('M-28 -16Q-20 -8 -8 -14Q14 -22 22 -10Q22 4 2 4Q-24 4 -28 -16z', col, dark, 2.2)}${line('M-12 -5q10 8 22 -1', dark, 1.8)}${circ(17, -23, 9.5, head, dark)}${path('M25 -24q12 0 12 5l-12 1z', '#f0a02c', '#8a5a10', 1.2)}${circ(19, -26, 1.7, '#111')}</g>`);
}
function reed(x, y, h) {
  return line(`M${x} ${y}q2 ${-h / 2} -1 ${-h}`, '#4f7f2c', 3) + rect(x - 6, y - h - 2, 10, 26, '#8a5128', '#4a2810', 1.6, 5) + line(`M${x} ${y}q${n(r(10, 20))} ${-h * 0.4} ${n(r(18, 32))} ${-h * 0.62}M${x} ${y}q${n(-r(10, 20))} ${-h * 0.4} ${n(-r(16, 30))} ${-h * 0.55}`, '#6da63a', 4);
}

// ================================================================
// BACKGROUND
// ================================================================
const B = [];

// sky, far hills, hedgerow and a windmill
B.push(rect(0, 0, 1600, 230, `url(#${ID}-sky)`));
[[560, 40, 7], [870, 62, 1], [1330, 38, 13]].forEach(([x, y, dl]) => B.push(live('cloud', `<g fill="#fff" opacity="0.92">${ell(x, y + 6, 66, 17, '#fff')}${circ(x - 22, y - 4, 22, '#fff')}${circ(x + 16, y - 8, 27, '#fff')}</g>`, dl)));
B.push(path('M0 150Q200 96 420 140Q640 92 880 138Q1100 90 1340 132Q1480 104 1600 126V330H0z', '#a9d273', '#7fae50', 2));
for (let x = 500; x < 1600; x += r(20, 34)) B.push(circ(x, r(150, 164), r(10, 17), pick(['#6fae48', '#82bd52', '#5d9c3e'])));
B.push(path('M1086 140l8 -62h20l8 62z', '#c9674a', '#7c3424', 2.4) + path('M1090 80q14 -22 28 0z', '#5a4a44', '#33261e', 2) + rect(1099, 118, 10, 16, '#5a3a20'));
B.push(at(1104, 76, live('sails', [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${line('M0 0V-48', '#6a4a2a', 3)}${rect(1, -48, 11, 34, '#f6eedc', '#8a7350', 1.4)}</g>`).join('') + circ(0, 0, 4.5, '#3a2a1a'))));
B.push(path('M0 190Q400 160 800 180Q1200 158 1600 178V1000H0z', '#8cc453'));

// the yard: sandy ground with pebbles
B.push(path('M0 620Q300 600 560 470Q800 440 1000 480Q1200 560 1600 640V1000H0z', '#d9b97c', '#b28f55', 3));
for (let i = 0; i < 260; i++) { const x = r(0, 1600), y = r(660, 1000); B.push(ell(x, y, r(2, 6), r(1.4, 3.4), pick(['#c4a164', '#ead19b', '#b8955c']))); }
for (let i = 0; i < 46; i++) B.push(grass(r(0, 1600), r(668, 1000), r(9, 17), r(14, 24)));

// ---------------- meadow on the right ----------------
for (let i = 0; i < 40; i++) B.push(grass(r(1080, 1600), r(230, 420), r(8, 14), 18));
for (let i = 0; i < 70; i++) B.push(flower(r(1060, 1600), r(240, 425), pick(['#fff', '#f8d648', '#fff1f3']), 0.55));
// blossom trees behind the fence
function tree(x, y, s) {
  let g = shadow(x, y, 50 * s, 10 * s) + path(`M${x - 13 * s} ${y}Q${x - 2 * s} ${y - 60 * s} ${x - 12 * s} ${y - 120 * s}L${x + 8 * s} ${y - 118 * s}Q${x + 6 * s} ${y - 60 * s} ${x + 16 * s} ${y}z`, '#8a5a36', '#4f301a', 2.6);
  g += line(`M${x - 4} ${y - 90 * s}l${-44 * s} ${-44 * s}M${x} ${y - 80 * s}l${48 * s} ${-52 * s}M${x - 2} ${y - 115 * s}l${6 * s} ${-50 * s}`, '#7a4c2c', 7 * s);
  [[-52, -140, 44], [4, -180, 52], [54, -142, 46], [0, -130, 46]].forEach(([a, b, c]) => { g += circ(x + a * s, y + b * s, c * s, '#f7c2d0', '#d98aa2', 2); });
  [[-52, -140], [4, -180], [54, -142], [0, -130]].forEach(([a, b]) => { g += blossoms(x + a * s, y + b * s, 18, 40 * s, 36 * s); });
  return g + leaves(x, y - 145 * s, 14, 75 * s, 45 * s);
}
B.push(tree(1150, 300, 0.95), tree(1345, 262, 0.62));
// washing line
B.push(line('M1376 232V398M1590 222V398', '#8a5a36', 8), line('M1376 244Q1485 282 1590 240', '#6a5a48', 2.2));
B.push(path('M1398 253l40 10l-4 54l-38 -6z', '#8fc0e8', '#4a7aa8', 2.2), line('M1398 280l38 9', '#fff', 5));
B.push(path('M1526 259l44 -13l8 44l-14 3l-3 -18l2 40l-32 6l-2 -38l-6 17l-13 -7z', '#f6f1e6', '#a89c84', 2.2));
[[1402, 255], [1432, 262], [1532, 258], [1564, 249]].forEach(([x, y]) => B.push(rect(x - 3, y - 7, 6, 15, '#c99355', '#6e4520', 1.2, 2)));
// sheep
B.push(sheep(1175, 372, 0.9, 1, 1), sheep(1282, 344, 0.7, -1), sheep(1108, 330, 0.55, 1, 4));
// the goat, eating the red checked tea towel off the line
{
  let g = shadow(1482, 392, 52, 10);
  g += line('M1462 364l-4 28M1478 368v24M1506 368v24M1520 362l5 30', '#8a7a66', 7);
  g += path('M1448 344Q1456 324 1488 328Q1522 322 1532 346Q1530 374 1500 372Q1456 376 1448 344z', '#d9cbb0', '#7c6a50', 2.6) + path('M1530 340q14 -14 8 -22q-12 4 -14 14z', '#d9cbb0', '#7c6a50', 2);
  g += path('M1466 278l26 6l-2 34q-10 14 -20 8l-6 -14z', '#e4573f', '#8a2418', 2.2) + line('M1470 280l-2 40M1481 282l-1 42M1466 296l24 5M1465 309l23 5', '#fff', 2.4);
  g += live('chew', path('M1462 340Q1442 338 1442 318Q1446 304 1464 310L1476 336z', '#d9cbb0', '#7c6a50', 2.4) + path('M1446 312q-8 8 -4 18l12 -4z', '#c9b596', '#7c6a50', 1.8) +
    line('M1458 309q2 -20 16 -20M1450 310q-4 -20 8 -24', '#8a6a3a', 5) + ell(1472, 316, 12, 5, '#c9b596', '#7c6a50', 1.8, 25) + circ(1455, 319, 2.6, '#22160c') + line('M1448 336l-4 14l9 -10', '#a8977a', 3));
  B.push(g);
}
// fence
{
  let g = '';
  for (let x = 1052; x < 1600; x += 58) g += rect(x, 372, 13, 56, '#b98550', '#6a4320', 2.2, 4);
  B.push(rect(1046, 383, 554, 9, '#cd9a60', '#6a4320', 2) + rect(1046, 405, 554, 9, '#cd9a60', '#6a4320', 2) + g);
}
B.push(leaves(1330, 430, 40, 270, 8));

// ---------------- farmhouse ----------------
function shutterWindow(x, y, w, h) {
  let g = rect(x - w / 2, y, w, h, '#f7f0de', '#8a7a5c', 2.4) + rect(x - w / 2 + 5, y + 5, w - 10, h - 10, `url(#${ID}-glass)`) + line(`M${x} ${y + 5}v${h - 10}M${x - w / 2 + 5} ${y + h / 2}h${w - 10}`, '#f7f0de', 4);
  [-1, 1].forEach((d) => {
    const sx = d < 0 ? x - w / 2 - 25 : x + w / 2 + 3;
    g += rect(sx, y, 22, h, '#3f8a5a', '#1f4a30', 2.2, 2) + line(`M${sx + 4} ${y + 10}h14M${sx + 4} ${y + 20}h14M${sx + 4} ${y + h - 20}h14M${sx + 4} ${y + h - 10}h14`, '#1f4a30', 2) + path(`M${sx + 11} ${y + h / 2 - 9}l8 9l-8 9l-8 -9z`, '#f7f0de');
  });
  return g + rect(x - w / 2 - 6, y + h, w + 12, 8, '#d9d0bc', '#8a7a5c', 1.6, 2);
}
{
  let g = shadow(832, 474, 214, 14);
  g += rect(886, 62, 36, 70, '#b4553c', '#6d2a1c', 2.6) + rect(881, 56, 46, 11, '#8a3a28', '#5a2014', 2, 2);
  g += rect(642, 210, 380, 262, '#c4604a', '#7c3224', 3);
  let m = '';
  for (let y = 224, k = 0; y < 470; y += 14, k++) { m += `M644 ${y}H1020`; for (let x = 660 + (k % 2) * 17; x < 1016; x += 34) m += `M${x} ${y}v-13`; }
  g += line(m, '#dd8c72', 1.4);
  g += path('M622 224L704 96H962L1042 224z', '#d26a3e', '#7c3018', 3);
  for (let row = 0; row < 7; row++) {
    const y = 114 + row * 18, x0 = 704 - (y - 96) * 0.64, x1 = 962 + (y - 96) * 0.625;
    let d = `M${n(x0)} ${y}`;
    const cnt = Math.round((x1 - x0) / 19), w = (x1 - x0) / cnt;
    for (let i = 0; i < cnt; i++) d += `q${n(w / 2)} 9 ${n(w)} 0`;
    g += line(d, '#963e20', 2.6);
  }
  g += rect(696, 89, 274, 11, '#8a3a22', '#5a2010', 2, 5) + rect(618, 222, 428, 10, '#f7f0de', '#8a7a5c', 2);
  g += shutterWindow(712, 252, 52, 66) + shutterWindow(952, 252, 52, 66) + shutterWindow(712, 356, 52, 62) + shutterWindow(952, 356, 52, 62);
  g += circ(832, 176, 25, '#f7f0de', '#8a7a5c', 2.4) + circ(832, 176, 18, `url(#${ID}-glass)`) + line('M832 158v36M814 176h36', '#f7f0de', 3);
  g += path('M796 470V346Q832 310 868 346V470z', '#3f8a5a', '#1f4a30', 3.4) + line('M812 340v128M832 330v138M852 340v128', '#2f6c45', 2) + circ(856, 410, 5, '#e0b040', '#7a5a10', 1.6) + rect(784, 468, 96, 12, '#b3aa98', '#776d5c', 2, 3);
  g += leaves(712, 424, 14, 30, 4) + leaves(952, 424, 14, 30, 4);
  [696, 710, 726, 936, 952, 968].forEach((x, i) => { g += flower(x, 420 + (i % 2) * 4, ['#d8432f', '#f8d648', '#d8432f'][i % 3]); });
  // hook rail beside the door, with a lantern and a rope
  g += rect(748, 364, 38, 8, '#8a5a36', '#4f301a', 1.6, 2) + line('M756 372v8M778 372v8', '#4a4a4e', 3);
  g += rect(866, 366, 30, 7, '#8a5a36', '#4f301a', 1.6, 2) + line('M880 372v10', '#4a4a4e', 3) + rect(871, 382, 20, 30, '#f8e3a0', '#4a4a4e', 3, 3) + rect(868, 378, 26, 7, '#5a5a60') + line('M881 384v26', '#4a4a4e', 2);
  B.push(g);
}
// bench by the door, pots
B.push(shadow(704, 486, 62, 8) + line('M658 458v28M750 458v28', '#6a4320', 7) + rect(648, 450, 112, 12, '#c99355', '#6e4520', 2.2, 3) + rect(654, 428, 100, 9, '#c99355', '#6e4520', 2, 3) + line('M662 437v14M746 437v14', '#6e4520', 5));
B.push(flowerPot(905, 478, '#d8432f'), flowerPot(940, 482, '#f8d648'), flowerPot(995, 476, '#8a6ad0'));
// water pump with its trough
B.push(shadow(1042, 494, 44, 9) + rect(1028, 362, 24, 128, '#3f7f6a', '#1f4a3c', 2.6, 5) + rect(1024, 350, 32, 16, '#3f7f6a', '#1f4a3c', 2.4, 7) + line('M1048 376q34 -22 42 14', '#1f4a3c', 7) + path('M1030 396h-26q-10 0 -10 16h10q0 -6 8 -6h18z', '#3f7f6a', '#1f4a3c', 2.4) +
  path('M972 446h62l-6 40h-50z', '#c99355', '#6e4520', 2.4) + line('M974 458h58M977 474h52', '#5c6a74', 3) + ell(1003, 446, 31, 7, '#8fd0ea', '#6e4520', 2));
B.push(live('drip', ell(999, 424, 3, 5, '#8fd0ea')));

// ---------------- the barn ----------------
{
  let g = shadow(310, 700, 330, 18);
  g += path('M16 700V200L82 92L310 34L538 92L604 200V700z', '#a94532', '#64201a', 4);
  let d = '';
  for (let x = 38; x < 600; x += 24) d += `M${x} ${n(x < 82 ? 200 - (x - 16) * 1.6 : x < 310 ? 92 - (x - 82) * 0.25 : x < 538 ? 35 + (x - 310) * 0.25 : 92 + (x - 538) * 1.64)}V698`;
  g += line(d, '#8c3426', 2.4);
  g += line('M6 210L76 88L310 26L544 88L614 210', '#f4ead2', 14) + line('M6 210L76 88L310 26L544 88L614 210', '#8a7350', 2);
  // opening
  g += path('M56 700V198L120 122L310 76L500 122L564 198V700z', '#6a4128', '#f4ead2', 9);
  let p = '';
  for (let x = 82; x < 564; x += 28) p += `M${x} ${x < 120 ? 182 : x < 500 ? 130 : 182}V640`;
  g += line(p, '#57321d', 2.4) + rect(60, 636, 500, 62, '#b98e56');
  g += line('M62 204L310 110L558 204M310 110V80', '#8a5a36', 12);
  // round loft window
  g += circ(310, 170, 24, `url(#${ID}-glass)`, '#f4ead2', 6) + line('M310 147v46M287 170h46', '#f4ead2', 3);
  B.push(g);
}
// hay in the loft and the loft floor
B.push(hayBale(64, 326, 92, 52), hayBale(160, 326, 86, 46), hayBale(100, 276, 90, 44), hayBale(476, 326, 84, 56), hayBale(486, 272, 66, 40));
B.push(path('M236 326q30 -54 70 -42q44 -30 70 42z', '#e3bd4c', '#9a7422', 2), straw(306, 312, 90, 60, 14, 18), straw(120, 236, 20, 50, 8), straw(450, 322, 30, 30, 6));
B.push(rect(56, 326, 508, 18, '#a8713c', '#5a3818', 2.4), line('M140 328v14M250 328v14M340 328v14M470 328v14', '#5a3818', 2), straw(300, 345, 40, 240, 3, 11));
// tool wall
{
  let g = rect(66, 356, 312, 150, '#9a6a40', '#4a2c14', 2.6, 4) + line('M68 406H376M68 456H376', '#7c5030', 2);
  const peg = (x, y) => circ(x, y, 4, '#4a4a4e', '#222', 1.2);
  // saw
  g += peg(104, 368) + path('M94 370h22v26h-22z', '#c8813c', '#6a3c14', 2) + path('M96 396L90 488L98 484L100 492L106 486L110 492L114 486L118 492L116 396z', '#c3ccd2', '#5c6a74', 2);
  // pitchfork
  g += line('M262 362v92', '#b98550', 6) + line('M246 494V462Q262 446 278 462V494M262 454v40', '#8a949c', 4);
  // rake
  g += line('M352 362v106', '#c99355', 6) + line('M328 470h48M332 470v14M342 470v14M352 470v14M362 470v14M372 470v14', '#8a949c', 4);
  // coil of rope
  g += peg(176, 372) + circ(176, 404, 28, 'none', '#c9a464', 7) + circ(176, 404, 19, 'none', '#dcbc7c', 6) + line('M180 430l8 30', '#c9a464', 6);
  // trowel, funnel, brush, sieve, chain
  g += peg(214, 444) + line('M214 446v16', '#c8813c', 7) + path('M205 462h18l-9 30z', '#9aa6ae', '#525e66', 2);
  g += peg(316, 372) + circ(316, 398, 22, '#d8b070', '#8a5a26', 5) + line('M300 390l30 20M300 405l24 -20M306 415l22 -34', '#8a5a26', 1.2);
  g += peg(140, 446) + path('M128 450h26l6 22h-38z', '#c99355', '#6e4520', 2) + line('M124 474v12M131 474v14M138 474v12M145 474v14M152 474v12', '#e3bd4c', 4);
  g += line('M300 436q10 30 22 0M300 436v-6M322 436v-6', '#7b858c', 4) + peg(230, 372) + line('M230 376l-7 22h16zM239 398q-14 20 -18 4', '#b4763c', 4);
  g += peg(230, 420) + peg(296, 410) + peg(140, 378) + peg(262, 364) + peg(352, 364) + peg(311, 434) + peg(150, 424);
  B.push(g);
}
// workbench
B.push(rect(68, 540, 318, 14, '#c99355', '#5a3818', 2.4, 2), line('M84 554v92M368 554v92M84 612H368', '#7c5030', 10));
B.push(rect(92, 508, 44, 32, '#4f8ab8', '#28506e', 2, 3) + rect(88, 502, 52, 8, '#6aa4d0', '#28506e', 1.6, 2), flowerPot(166, 540, '#f8d648'));
B.push(rect(244, 520, 30, 20, '#d8432f', '#7c2418', 2, 3) + ell(259, 520, 15, 4, '#c3ccd2', '#5c6a74', 1.6), rect(324, 512, 24, 28, '#8fc0a0', '#3f6a50', 2, 4) + rect(328, 506, 16, 7, '#c99355', '#6e4520', 1.4));
B.push(line('M186 536q14 -16 34 -2q-18 14 -34 2', '#c9a464', 4), straw(150, 539, 10, 60, 1, 10), straw(330, 539, 8, 40, 1, 10));
B.push(path('M96 640q-10 -52 26 -56q40 -2 30 56z', '#cfa96a', '#7c5a28', 2.4) + line('M110 590q12 8 26 0', '#7c5a28', 3), path('M178 640q-6 -44 28 -48q36 2 28 48z', '#d9bc84', '#7c5a28', 2.4), appleCrate(262, 642, 88, 32));
// ladder to the loft
B.push(line('M390 690L404 322M438 690L450 322', '#c99355', 9), line([0, 1, 2, 3, 4, 5, 6, 7].map((i) => `M${n(392 + i * 1.6)} ${658 - i * 43}h48`).join(''), '#b07c44', 7));
// stall with the cow looking over the half door
{
  let g = rect(456, 392, 104, 250, '#3e2414', '#5a3818', 5);
  g += line('M470 420q30 14 76 0', '#57321d', 3) + straw(508, 470, 30, 40, 20);
  g += path('M466 550Q462 476 484 468H536Q556 478 552 550z', '#f6f1e6', '#4a3a30', 2.6) + path('M468 520q16 -20 22 4q-6 22 -22 20z', '#3a2c26');
  g += path('M481 448q-18 -4 -16 -22q12 2 24 14zM535 448q18 -4 16 -22q-12 2 -24 14z', '#e8dcc0', '#7c6a50', 2);
  g += live('ear', ell(466, 462, 18, 9, '#3a2c26', '#1f1410', 2, -18) + ell(466, 462, 10, 4, '#e8a0a0', null, 0, -18)) + ell(552, 462, 18, 9, '#f6f1e6', '#4a3a30', 2, 18) + ell(552, 462, 10, 4, '#e8a0a0', null, 0, 18);
  g += path('M478 448Q508 432 538 448Q544 494 530 524Q508 536 486 524Q472 492 478 448z', '#f6f1e6', '#4a3a30', 2.8) + path('M479 450q18 -12 24 2q0 26 -22 30z', '#3a2c26');
  g += ell(508, 524, 30, 20, '#f2b0a8', '#8a4a44', 2.6) + circ(497, 522, 4, '#8a4a44') + circ(519, 522, 4, '#8a4a44') + circ(492, 480, 4.5, '#fff') + circ(493, 481, 3, '#111') + circ(524, 480, 4.5, '#fff') + circ(523, 481, 3, '#111');
  g += rect(454, 546, 108, 100, '#b4553c', '#5a2014', 3) + line('M460 552L556 640M556 552L460 640', '#f4ead2', 7) + rect(454, 546, 108, 100, 'none', '#f4ead2', 6) + rect(450, 540, 116, 10, '#c99355', '#5a3818', 2, 3);
  B.push(g);
}
// barn floor
B.push(straw(310, 668, 260, 250, 26, 18), straw(300, 710, 60, 280, 12, 16));
B.push(churn(48, 668, 0.85), churn(92, 682, 0.9));
B.push(shadow(372, 694, 30, 7) + path('M350 650h44l-6 42h-32z', '#aab6bd', '#5c6a74', 2.4) + line('M350 652q22 -30 44 0', '#5c6a74', 3) + ell(372, 651, 22, 5, '#e6eef2', '#5c6a74', 2));

// ---------------- tractor and trailer ----------------
{
  let g = shadow(860, 684, 270, 20);
  // trailer load
  g += path('M626 566q10 -52 62 -46q22 -30 66 -12q40 -10 52 58z', '#e3bd4c', '#9a7422', 2.4) + straw(716, 540, 130, 80, 24, 18);
  g += pumpkin(650, 552, 0.95) + pumpkin(782, 548, 1.05, '#e07a24') + pumpkin(684, 560, 0.6);
  g += rect(616, 560, 200, 62, '#c4503a', '#6d2018', 3, 5) + line('M618 580h196M618 600h196', '#8c2c1e', 2.6);
  [622, 668, 714, 760, 800].forEach((x) => { g += rect(x, 556, 10, 70, '#a83c2a', '#6d2018', 2, 2); });
  g += line('M814 612h56', '#4a4a4e', 9);
  g += wheel(668, 640, 38) + wheel(766, 640, 38);
  // tractor: generic, green-grey with red wheels
  g += line('M898 500V430M984 500L972 430', '#38545c', 8) + rect(882, 418, 108, 16, '#4f8a96', '#264650', 2.6, 6);
  g += path('M916 500q-6 -22 14 -22h14v22z', '#3a3a40', '#1c1c20', 2) + line('M962 510l-18 -34', '#2e2e33', 5) + ell(942, 474, 15, 6, 'none', '#2e2e33', 4, -28);
  g += path('M872 600V506H968V520H1084Q1096 524 1096 540V612H872z', '#4f9aa6', '#264e56', 3) + rect(968, 528, 112, 12, '#77bcc6');
  g += line('M1010 548v46M1024 548v46M1038 548v46M1052 548v46', '#264e56', 4) + rect(1068, 548, 20, 20, '#f8e3a0', '#7a6420', 2, 8);
  g += line('M1040 520V462', '#3a3a40', 10) + rect(1032, 452, 16, 14, '#55555c', '#222', 2, 3);
  g += path('M856 590Q862 524 920 524Q978 524 984 590z', '#4f9aa6', '#264e56', 3);
  [[920, 614, 66], [1070, 640, 40]].forEach(([x, y, rr]) => {
    g += circ(x, y, rr, '#35302e', '#14100e', 3);
    let t = '';
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; t += `M${n(x + Math.cos(a) * rr * 0.72)} ${n(y + Math.sin(a) * rr * 0.72)}L${n(x + Math.cos(a + 0.16) * rr * 0.96)} ${n(y + Math.sin(a + 0.16) * rr * 0.96)}`; }
    g += line(t, '#5a524e', 6) + circ(x, y, rr * 0.55, '#d8533a', '#7c2418', 3) + circ(x, y, rr * 0.2, '#f2e2b8', '#7c2418', 2);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g += circ(x + Math.cos(a) * rr * 0.37, y + Math.sin(a) * rr * 0.37, 2.6, '#7c2418'); }
  });
  B.push(g);
  B.push(straw(720, 686, 60, 120, 8, 14));
}
// crates of harvest beside the tractor
B.push(pumpkinCrate(1112, 640, 92, 38), appleCrate(1094, 694, 92, 40), pumpkin(1208, 692, 0.9));

// ---------------- chicken run ----------------
{
  let g = path('M1204 622Q1400 590 1600 604V730H1240z', '#cfa96a', '#9a7a40', 2.4);
  g += straw(1420, 680, 200, 170, 44, 14);
  // coop on legs with a tin roof and nesting boxes
  g += line('M1334 590v52M1556 590v52', '#6a4320', 10) + rect(1318, 452, 254, 146, '#d9a25c', '#6e4520', 3, 3);
  let p = '';
  for (let x = 1340; x < 1570; x += 22) p += `M${x} 456v60`;
  g += line(p, '#a8713c', 2) + circ(1352, 478, 3.6, '#4a4a4e', '#222', 1.2) + path('M1298 462L1345 414H1556L1594 462z', '#7f94a0', '#3f525c', 3) + line('M1330 456l40 -40M1376 458l32 -42M1424 458l22 -42M1472 458l8 -42M1520 458l-4 -42M1562 458l-18 -42', '#5f7480', 3);
  g += path('M1490 520v-20q18 -22 36 0v20z', '#4a2c14', '#6e4520', 3);
  [1326, 1388, 1450, 1512].forEach((x) => {
    g += rect(x, 524, 56, 64, '#6a421f', '#4a2c14', 2.6, 3) + straw(x + 28, 576, 34, 20, 8, 13) + path(`M${x + 2} 586q26 -18 52 0z`, '#e3bd4c', '#9a7422', 1.6);
  });
  g += rect(1314, 588, 262, 11, '#b98550', '#6a4320', 2, 3) + line('M1480 598L1452 642M1498 598L1470 642M1474 608h18M1466 620h18M1458 632h18', '#8a5a36', 4);
  B.push(g);
  // feed trough and water
  B.push(path('M1362 700h70l-8 16h-54z', '#aab6bd', '#5c6a74', 2.2) + ell(1397, 700, 35, 6, '#e3bd4c', '#5c6a74', 2));
  B.push(hen(1282, 660, '#c9713a', '#7c3c14', 1), hen(1440, 668, '#f6efe0', '#9a8a6a', -1, 2), hen(1556, 650, '#5a4640', '#2e201c', -1), hen(1352, 646, '#e8a552', '#8a5a1c', -1, 5));
  // run fence: posts and two wires along the edges only
  let f = line('M1200 620L1238 732H1600M1204 590L1238 694', '#8a949c', 2.4);
  [[1202, 626], [1220, 680], [1240, 736], [1330, 734], [1430, 734], [1530, 734]].forEach(([x, y]) => { f += rect(x - 5, y - 52, 10, 56, '#b98550', '#6a4320', 2, 3); });
  B.push(f);
}

// ---------------- bottom left: cart wheel, harvest, barrow ----------------
B.push(shadow(86, 858, 70, 12), wheel(80, 790, 62));
B.push(churn(196, 786, 1), churn(240, 804, 0.85));
B.push(hayBale(272, 788, 110, 56), pumpkin(352, 728, 0.9), pumpkin(318, 724, 0.55, '#e07a24'));
B.push(appleCrate(140, 892, 98, 48), pumpkinCrate(256, 884, 104, 44), appleCrate(30, 966, 100, 46), pumpkinCrate(160, 984, 100, 40));
B.push(shadow(332, 970, 64, 10) + line('M300 930l-30 -18M360 956l14 22', '#6a4320', 8) + path('M288 912H402L384 956H312z', '#4f8ab8', '#28506e', 3) + straw(346, 908, 70, 46, 10, 16) + wheel(392, 960, 20, '#8a949c'));
B.push(straw(120, 992, 60, 120, 10));

// ---------------- vegetable patch ----------------
{
  let g = path('M436 742L984 736L1010 996L408 998z', '#8a5a34', '#5a3618', 4);
  [776, 842, 908, 972].forEach((y) => {
    g += path(`M428 ${y + 16}Q700 ${y - 4} 992 ${y + 12}`, 'none', '#6e4424', 20);
    for (let i = 0; i < 60; i++) g += ell(r(430, 988), y + r(-18, 30), r(2, 5), r(1.5, 3), pick(['#a87446', '#5f3a1e']));
  });
  // cabbages
  for (let x = 462; x < 972; x += 64) {
    const y = 778 + r(-4, 4);
    for (let i = 0; i < 6; i++) g += leaf(x, y + 4, r(26, 32), 13, i * 60 + r(-12, 12), '#7fb85a', '#3f7430');
    g += circ(x, y - 2, 17, '#b5da7e', '#5f8f38') + line(`M${n(x - 10)} ${n(y - 8)}q12 4 8 18M${n(x + 9)} ${n(y - 12)}q-8 8 4 20`, '#5f8f38', 1.6);
  }
  // leeks and onions
  for (let x = 450; x < 690; x += 30) g += leaf(x, 850, r(32, 42), 6, -100 + r(-10, 4), '#5f9a4a', '#35641e') + leaf(x, 850, r(30, 40), 6, -74 + r(-6, 12), '#77b25a', '#35641e') + rect(x - 5, 840, 10, 18, '#f1f0d8', '#8a9a60', 1.6, 4);
  for (let x = 710; x < 980; x += 34) g += leaf(x, 838, r(20, 28), 4, -108, '#7fb85a') + leaf(x, 838, r(20, 28), 4, -70, '#7fb85a') + path(`M${x} 834q18 8 12 22q-12 9 -24 0q-6 -14 12 -22z`, pick(['#d9a04a', '#c98a3a', '#a85a7a']), '#7a4a18', 1.8);
  // lettuce
  for (let x = 456; x < 980; x += 58) {
    const y = 908 + r(-4, 4);
    for (let i = 0; i < 7; i++) g += circ(x + Math.cos(i * 0.9) * 15, y + Math.sin(i * 0.9) * 9, 12, i % 2 ? '#a9d96a' : '#8fc852', '#4f8a2c', 1.6);
    g += circ(x, y - 3, 10, '#c8ea8e', '#5f8f38', 1.6);
  }
  // radishes and young plants
  for (let x = 446; x < 990; x += 32) {
    g += leaves(x, 958, 4, 8, 6) + ell(x, 974, 7, 8, '#dd4a6a', '#8a1f38', 1.6) + line(`M${x} 981v8`, '#f4d0d8', 2);
  }
  // row markers and stakes
  [[440, 776], [968, 842], [436, 912]].forEach(([x, y]) => { g += line(`M${x} ${y + 10}v-34`, '#c99355', 6); });
  B.push(g);
}
// a watering can at the head of the patch
B.push(shadow(470, 730, 40, 8) + path('M446 690h44v40h-44z', '#5fa06a', '#2f6038', 2.6) + line('M450 690q18 -30 36 0M490 704q18 0 14 22', '#2f6038', 5) + line('M446 716L414 692', '#5fa06a', 9) + ell(412, 690, 8, 11, '#5fa06a', '#2f6038', 2, -40));
B.push(appleCrate(560, 728, 84, 30), flowerPot(668, 728, '#d8432f'), stone(905, 722, 20, 11), stone(938, 728, 13, 8));

// ---------------- scarecrow ----------------
{
  let g = shadow(1056, 942, 52, 12);
  g += line('M1056 940V730', '#8a5a36', 13) + line('M984 792L1128 786', '#8a5a36', 10);
  g += straw(988, 796, 26, 12, 12, 18) + straw(1124, 792, 26, 12, 12, 18) + straw(1056, 868, 40, 32, 8, 20);
  g += path('M1024 776L990 780L992 808L1028 806L1024 862H1090L1086 802L1122 806L1122 774L1088 772Q1056 790 1024 776z', '#5a7fb4', '#2c4466', 3);
  g += rect(1032, 816, 20, 20, '#d8533a', '#7c2418', 1.8) + rect(1064, 838, 18, 16, '#f0c040', '#8a6410', 1.8) + line('M1056 786v74', '#2c4466', 2) + circ(1056, 800, 3.5, '#f4ead2') + circ(1056, 824, 3.5, '#f4ead2');
  g += straw(1056, 778, 22, 20, 6, 14) + circ(1056, 748, 30, '#e8cc92', '#8a6a34', 2.6) + circ(1045, 745, 3.5, '#3a2410') + circ(1067, 745, 3.5, '#3a2410') + line('M1042 762q14 9 28 0M1048 761v8M1056 763v8M1064 761v8', '#3a2410', 2) + path('M1052 751h8l-4 7z', '#d8533a');
  g += ell(1056, 726, 48, 12, '#e3bd4c', '#8a6416', 2.6) + path('M1030 724q2 -38 28 -36q24 0 24 36z', '#e3bd4c', '#8a6416', 2.6) + line('M1032 716q24 9 48 0', '#b4483a', 7) + straw(1056, 700, 14, 22, 8, 10);
  B.push(g);
}

// ---------------- duck pond ----------------
B.push(path('M1126 868Q1140 782 1262 786Q1330 748 1452 778Q1590 786 1598 872Q1600 968 1462 982Q1340 1010 1230 976Q1118 952 1126 868z', '#c2a46c', '#8a6c3c', 3));
B.push(path('M1148 868Q1162 804 1270 804Q1340 770 1444 796Q1570 806 1578 874Q1578 950 1456 962Q1344 988 1242 958Q1140 936 1148 868z', `url(#${ID}-water)`, '#3f7f9a', 3));
[[1230, 850], [1420, 940], [1500, 850], [1300, 930], [1350, 820]].forEach(([x, y]) => B.push(line(`M${x - 24} ${y}q12 -6 24 0t24 0`, '#d6f0f8', 2.4)));
[[1428, 908, 34], [1252, 920, 26], [1530, 884, 22], [1470, 934, 18], [1210, 884, 17]].forEach(([x, y, s]) => B.push(path(`M${x} ${y}L${x + s} ${y - s * 0.22}A${s} ${s * 0.44} 0 1 0 ${x + s * 0.8} ${y + s * 0.28}z`, '#6aaa44', '#356a24', 2)));
B.push(flower(1262, 912, '#fbd3de', 1.3), flower(1538, 877, '#fff', 1.2));
B.push(live('swim', duck(1322, 870, '#f6efe0', '#9a8a6a', 1)), live('swim', duck(1452, 846, '#a5774c', '#5a3818', -1, '#2f7a54'), 3));
B.push(live('swim', duck(1350, 914, '#f8d648', '#9a7a10', -1), 5));
for (let a = 0.15; a < 6.2; a += 0.3) B.push(stone(1362 + Math.cos(a) * 232 + r(-6, 6), 880 + Math.sin(a) * 106 + r(-4, 8), r(9, 17), r(6, 11), pick(['#b3aa98', '#c4bba6', '#9d9484'])));
B.push(reed(1150, 866, 92), reed(1172, 846, 70), reed(1134, 888, 64), reed(1566, 850, 100), reed(1586, 876, 72), reed(1546, 822, 62));
for (let i = 0; i < 26; i++) { const a = r(0, 6.283); B.push(grass(1362 + Math.cos(a) * 250, 884 + Math.sin(a) * 118, r(10, 18), 22)); }

// loose greenery along the house and yard
[[624, 486], [648, 700], [852, 720], [1010, 560], [1170, 470], [1260, 446], [1120, 452], [540, 718], [1200, 766], [720, 718], [800, 726], [1096, 540]].forEach(([x, y]) => B.push(grass(x, y, r(16, 24), 30), flower(x + 14, y - 8, pick(['#fff', '#f8d648', '#f4a9bf']), 0.8)));
B.push(stone(764, 726, 18, 10), stone(788, 734, 11, 7), stone(1128, 746, 18, 10), stone(30, 708, 16, 9));
// a low stack of logs behind the tractor
for (let i = 0; i < 9; i++) { const x = 1122 + (i % 5) * 30 + (i > 4 ? 15 : 0), y = 540 - (i > 4 ? 26 : 0); B.push(circ(x, y, 15, '#c99355', '#6e4520', 3) + circ(x, y, 7, 'none', '#a8713c', 2)); }

// fallen petals on the ground
for (let i = 0; i < 90; i++) B.push(ell(r(600, 1600), r(440, 760), 3.4, 2.2, pick(['#fbd3de', '#fff1f3']), null, 0, r(0, 180)));


// ================================================================
// DECOYS — look-alikes in shape or colour around every hiding place
// ================================================================
const nail = (x, y) => circ(x, y, 3, '#4a4a4e', '#222', 1);
const ring = (x, y, rr, col = '#8d98a0') => circ(x, y, rr, 'none', col, 4);
const stick = (x, y, a, l, col = '#d9a83c') => line(`M${n(x - Math.cos(a) * l / 2)} ${n(y - Math.sin(a) * l / 2)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`, col, 5);
const bolt = (x, y, col = '#aab4bb') => path(`M${x - 7} ${y}l4 -6h7l4 6l-4 6h-7z`, col, '#4c5a64', 1.8) + circ(x, y, 2.4, '#4c5a64');
const lid = (x, y, col = '#c3ccd2') => ell(x, y, 11, 6, col, '#5c6a74', 2) + ell(x, y - 1, 5, 2.4, '#eef2f4');
const white = (x, y) => ell(x, y, r(7, 11), r(5, 7), pick(['#f6efe0', '#e8e0cc']), '#a8987c', 1.8, r(-30, 30));
const brown = (x, y) => stone(x, y, r(9, 14), r(6, 9), pick(['#b8844c', '#c4683a', '#9a7a5a']));
const pot = (x, y, s = 1) => at(x, y, path('M-9 -14h18l-3 14h-12z', '#cc6b42', '#7c3a20', 2) + rect(-11, -18, 22, 6, '#d97a50', '#7c3a20', 1.6, 2), s);
const bloom = (x, y, col = '#f59a2a', s = 1.3) => leaf(x, y, 15, 6, r(0, 360), '#4f9a3a', '#2c6020') + flower(x, y, col, s, '#8a3a0c');
const tag = (x, y, a = 0) => at(x, y, line('M0 0v14', '#8a5a36', 3) + rect(-8, -14, 16, 16, '#f4e6c2', '#7c6232', 1.8, 2) + line('M-4 -8h8M-4 -4h6', '#5f9a4a', 1.8), 1, a);
const tin = (x, y, col = '#8fc0a0') => rect(x - 9, y - 18, 18, 18, col, '#3f5a50', 2, 3) + ell(x, y - 18, 9, 3, '#e6eef2', '#5c6a74', 1.4);
const spread = (pts, f) => pts.map(([x, y, a]) => f(x, y, a)).join('');
const D = [];

// hayloft edge: burlap bundles, pale cloths, grey stones, a tin
D.push(tin(340, 326), tin(496 + 66, 326, '#b9a080'), white(212, 322), white(282, 322), pot(232, 326, 0.8));
D.push(path('M420 326q-6 -20 16 -20q20 2 14 20z', '#b99560', '#6e4e28', 2), path('M546 326q-4 -14 8 -16q12 2 8 16z', '#f4e6c2', '#7c6232', 2), ring(356, 316, 8, '#c9a464'), ring(410, 318, 9, '#e0b040'));
D.push(straw(466, 318, 24, 60, 10), straw(300, 318, 24, 60, 8));
// loft wall: strings of onions and herbs hanging from the beams
[[150, 214], [214, 214], [410, 214], [470, 214]].forEach(([x, y]) => {
  D.push(nail(x, y - 6), line(`M${x} ${y - 6}v34`, '#c9a464', 2.4));
  for (let i = 0; i < 4; i++) D.push(ell(x + (i % 2 ? 7 : -7), y + 6 + i * 9, 8, 9, pick(['#d9a04a', '#c98a3a', '#e0c070']), '#7a4a18', 1.8));
});
[[256, 214], [368, 214]].forEach(([x, y]) => D.push(nail(x, y - 4), line(`M${x} ${y - 4}v10`, '#c9a464', 2.4), leaves(x, y + 22, 12, 9, 16, ['#7fa860', '#5f8a48', '#9aba6a'])));
// tool wall: brass rings, hooks, bolts, a red-handled brush
D.push(nail(208, 376), ring(208, 388, 10, '#d9a83c'), line('M208 398v20', '#d9a83c', 4), nail(232, 470), ring(232, 482, 9, '#d9a83c'), nail(282, 372), stick(282, 394, 1.57, 36, '#c4503a'), ring(282, 418, 7));
D.push(nail(100, 500), ring(122, 478, 11, '#aab4bb'), nail(122, 466), bolt(90, 500), bolt(300, 492), bolt(322, 496), stick(204, 490, 0.1, 30, '#aab4bb'), ring(368, 438, 9, '#c4503a'), nail(368, 428));
// workbench: jar lids, bolts, offcuts, rolls of twine
D.push(lid(232, 540), lid(322, 542), stick(78, 537, 0.05, 22, '#d9a83c'), bolt(188, 536), bolt(346, 536, '#d9a83c'), ring(366, 532, 8, '#7c5a2a'), ring(224, 528, 9, '#8a5226'), tag(378, 526, 6), pot(78, 530, 0.7));
D.push(straw(230, 540, 14, 40, 2, 10), leaves(100, 536, 4, 12, 4));
// half door of the stall
D.push(lid(470, 540), bolt(492, 540), ring(550, 534, 8), ring(486, 566, 9), nail(486, 556), stick(546, 576, 1.6, 30, '#aab4bb'), nail(546, 560));
// barn floor and around the churns and watering can
D.push(spread([[26, 690], [66, 712], [128, 700], [20, 732], [72, 726]], (x, y) => flower(x, y, '#f8d648', 1.2, '#d99a10')));
D.push(white(110, 662), brown(128, 646), brown(196, 660), bloom(150, 690, '#f8d648', 1.1), leaves(128, 638, 9, 30, 10), leaves(186, 662, 6, 14, 12));
D.push(white(300, 688), brown(316, 704), brown(380, 712), ring(444, 690, 11), ring(378, 686, 8), stick(446, 712, -0.4, 34, '#aab4bb'), bolt(432, 718), lid(372, 718), pot(300, 704, 0.9));
D.push(tag(472, 708, -14), tag(548, 712, 10), white(540, 690), leaves(520, 728, 8, 30, 6));
// yard between trailer, tractor and vegetable patch
D.push(spread([[812, 694], [826, 714], [880, 692], [874, 718], [900, 704]], (x, y) => flower(x, y, '#f8d648', 1.2, '#d99a10')), lid(808, 710, '#e0b040'), brown(880, 706));
D.push(stick(578, 712, 0.3, 38, '#c99355'), stick(636, 706, -1.2, 34, '#aab4bb'), ring(566, 708, 8), bolt(626, 716), lid(652, 690), brown(690, 684), ring(700, 700, 10), bolt(562, 676));
D.push(brown(610, 650), white(690, 662), brown(622, 668), pot(704, 690), stick(1112, 708, -0.5, 36), ring(1062, 706, 10), bolt(1120, 690), stick(1060, 682, 0.9, 30, '#aab4bb'), pot(1176, 716, 0.9), brown(1146, 724));
// house wall: a climbing rose with orange and yellow blooms
D.push(line('M652 470Q636 400 652 340Q662 290 640 232M650 300q20 -14 18 -40M646 380q22 -8 30 -30', '#4f7f2c', 4), leaves(646, 290, 26, 18, 70), leaves(658, 390, 12, 22, 30));
D.push(spread([[636, 222], [662, 232], [650, 278], [628, 304], [664, 322], [640, 352], [662, 386], [636, 420]], (x, y) => bloom(x, y, pick(['#f59a2a', '#f8b030', '#e4573f']), 1.4)));
// the hook rail by the door and the bench
D.push(line('M762 372v10', '#4a4a4e', 3), ring(748 + 2, 392, 9, '#d9a83c'), nail(750, 368), nail(792, 394), ring(792, 406, 9, '#e0b040'), line('M792 416v22', '#c9a464', 6), nail(736, 396), path('M730 398h12l-2 30h-8z', '#d9a83c', '#6e4a10', 2), nail(778, 424), stick(778, 444, 1.57, 34, '#c99355'), ring(778, 466, 6, '#d9a83c'));
D.push(tag(756, 436), white(660, 446), white(778, 446), tin(664, 450, '#d8c69c'), pot(716, 488, 0.8), brown(786, 488), spread([[738, 486], [800, 490]], (x, y) => bloom(x, y)));
// roof: moss, white blossom drifted onto the tiles
D.push(spread([[668, 196], [684, 178], [732, 206], [746, 184], [722, 166], [664, 214], [760, 210], [690, 214]], (x, y) => flower(x, y, '#fff1f3', 1.1)), white(742, 170), white(672, 172), line('M672 190l18 -5M728 196l20 -3M694 168l16 -4', '#f6efe0', 4));
// tractor: catkins and twigs on the canopy, bolts and an oil can on the hood
D.push(stick(898, 420, 0.1, 26, '#d9a83c'), stick(966, 423, -0.15, 30, '#c99355'), stick(976, 416, 0.3, 24, '#f4bc2c'), leaves(890, 418, 4, 8, 4), leaves(984, 420, 4, 8, 4));
D.push(bolt(976, 516), lid(1048, 516), ring(1064, 508, 7), tin(980, 520, '#aab4bb'), line('M980 504l14 -8', '#5c6a74', 3), ring(966, 556, 8), bolt(1000, 566));
// trailer side
D.push(ring(640, 576, 9, '#e0b040'), ring(692, 590, 8, '#d9a83c'), ring(744, 578, 9, '#e0b040'), line('M640 586q26 22 52 4q26 22 52 -2', '#d9a83c', 3), lid(788, 590, '#e0b040'));
// coop wall: nails with rope, brushes, red-handled tools
D.push(nail(1388, 472), ring(1388, 490, 14, '#c9a464'), ring(1388, 492, 9, '#e8cc92'), nail(1326, 470), stick(1326, 490, 1.57, 36, '#c4503a'), path('M1320 508h12l-6 14z', '#aab4bb', '#525e66', 2), nail(1430, 470), ring(1426, 486, 9, '#d8533a'), ring(1438, 486, 9, '#d8533a'), nail(1466, 472), line('M1466 472v34', '#c9a464', 3), path('M1456 500h20l4 14h-28z', '#d9b06a', '#7c5a28', 2), nail(1352, 510), ring(1352, 516, 5, '#d8533a'));
// chicken run: pale stones, shells of blossom, crumbs
D.push(white(1318, 668), white(1398, 650), white(1486, 660), white(1470, 706), white(1532, 714), white(1256, 680), white(1412, 714), brown(1488, 690), brown(1416, 668), brown(1566, 700));
D.push(spread([[1420, 696], [1486, 678], [1400, 684]], (x, y) => bloom(x, y)), stick(1268, 714, -0.3, 34, '#c99355'), stick(1330, 704, 0.6, 30, '#aab4bb'), ring(1264, 700, 9), bolt(1324, 678));
D.push(spread([[1550, 726], [1590, 716], [1560, 760], [1592, 772], [1540, 748]], (x, y) => flower(x, y, '#f8d648', 1.3, '#d99a10')), lid(1562, 738, '#e0b040'));
// pond: lily pads, white lilies and petals
D.push(spread([[1396, 882], [1464, 896], [1420, 940], [1250, 812], [1284, 848], [1200, 836]], (x, y) => ell(x, y, r(15, 21), r(7, 9), '#6aaa44', '#356a24', 2)));
D.push(spread([[1214, 816], [1274, 828], [1262, 862], [1196, 856]], (x, y) => flower(x, y, '#fff', 1.1)), white(1288, 812), white(1210, 852), line('M1224 824l26 -6M1262 848l22 4', '#f6efe0', 4));
D.push(brown(1150, 846), brown(1210, 868), brown(1166, 884), brown(1394, 978), stick(1318, 986, 0.1, 34, '#aab4bb'), ring(1386, 972, 9), grass(1372, 984, 16, 22));
D.push(brown(1162, 768), brown(1224, 776), brown(1220, 792), pot(1150, 786, 0.8), tin(1076, 890, '#c3ccd2'), ring(1122, 866, 9), stick(1078, 866, 1.2, 36, '#aab4bb'), lid(1090, 908));
// fence rail: little pots, knots and moss
D.push(pot(1038 + 82, 383, 0.8), brown(1098, 392), brown(1052, 396), brown(1150, 386), ring(1094, 408, 6, '#8a4a20'), leaves(1066, 386, 7, 16, 6), spread([[1120, 402], [1046, 374]], (x, y) => bloom(x, y)));
// blossom tree: orange and yellow blooms between the pink
D.push(spread([[1090, 156], [1144, 190], [1160, 138], [1100, 200], [1186, 170], [1142, 120], [1076, 178]], (x, y) => bloom(x, y, pick(['#f59a2a', '#f8c030']), 1.3)));
// cart wheel: nasturtiums growing through the spokes
D.push(leaves(80, 800, 14, 44, 36), spread([[50, 770], [112, 768], [54, 818], [118, 812], [82, 748], [84, 836]], (x, y) => bloom(x, y)));
// harvest crates and barrow
D.push(spread([[40, 900], [116, 916], [30, 920]], (x, y) => ring(x, y, 9, '#7c5a2a')), pot(122, 934, 0.7), stick(316, 920, -0.4, 40, '#f4bc2c'), stick(376, 914, 0.5, 36), stick(336, 896, 0.1, 30, '#c99355'), stick(384, 932, -0.9, 34));
// vegetable patch: plant labels, pebbles, bean sticks
D.push(tag(668, 764, -10), tag(740, 768, 8), tag(520, 768, 4), brown(572, 814), brown(650, 946), brown(580, 940), white(534, 858), white(600, 852), lid(530, 828), stick(590, 822, 1.3, 30, '#aab4bb'));
D.push(stick(420, 946, 0.8, 34), stick(486, 994, -0.3, 34), ring(486, 950, 8, '#d9a83c'), stick(874, 990, 0.4, 36, '#aab4bb'), ring(940, 984, 9, '#d8533a'), ring(958, 966, 9, '#d8533a'), brown(560, 902), brown(652, 908));
D.push(leaves(700, 790, 8, 34, 12), leaves(860, 850, 12, 44, 20), leaves(808, 876, 8, 16, 14));
// meadow: tulip rows and beehives so the far corner has things to search too
for (let i = 0; i < 26; i++) { const x = 1214 + (i % 13) * 12 + (i > 12 ? 6 : 0), y = i > 12 ? 416 : 362; D.push(line(`M${x} ${y}v-14`, '#4f8a2c', 2.4), path(`M${x - 5} ${y - 24}l3 4l2 -5l2 5l3 -4v8q-5 7 -10 0z`, pick(['#d8432f', '#f8d648', '#e86a9a']), '#7c2418', 1)); }
[[1034, 318], [1070, 300]].forEach(([x, y]) => D.push(shadow(x, y, 20, 5), line(`M${x - 12} ${y}v-8M${x + 12} ${y}v-8`, '#6a4320', 4), rect(x - 16, y - 40, 32, 32, '#e3bd4c', '#8a6416', 2, 6), line(`M${x - 16} ${y - 30}h32M${x - 16} ${y - 19}h32`, '#a8842a', 2), path(`M${x - 20} ${y - 40}l20 -13l20 13z`, '#b4553c', '#6d2a1c', 2)));
B.push(D.join(''));

// ================================================================
// FOREGROUND — blossom boughs and the small things that half hide objects
// ================================================================
const F = [];
// boughs in the top corners
F.push(live('sway', line('M1610 20Q1500 60 1420 46Q1380 42 1340 70M1500 58q-20 40 -52 52', '#7a4c2c', 9) + leaves(1500, 56, 24, 90, 30) + blossoms(1540, 48, 34, 60, 40) + blossoms(1440, 62, 22, 48, 30) + blossoms(1362, 66, 10, 28, 18) + blossoms(1452, 108, 9, 24, 18)));
F.push(live('sway', line('M-10 30Q70 46 128 28M46 40q14 30 40 40', '#7a4c2c', 8) + leaves(60, 38, 14, 56, 24) + blossoms(30, 36, 20, 40, 28) + blossoms(108, 34, 14, 30, 18) + blossoms(86, 78, 8, 20, 14), 3));

// straw, grass and leaf cover, placed where things may lie (x, y = bottom of the tuft)
const sTuft = (x, y, w = 22) => F.push(straw(x, y, 16, w * 0.7, 5, 17));
const gTuft = (x, y, h = 18, w = 26) => F.push(grass(x, y, h, w));
// hayloft
sTuft(384, 322); sTuft(522, 334, 20); sTuft(250, 336); sTuft(466, 335, 18);
// workbench and barn floor
F.push(leaves(126, 545, 3, 8, 3)); sTuft(300, 547, 20); sTuft(46, 718); sTuft(410, 716); sTuft(342, 686, 18); sTuft(150, 666, 20);
// house front and yard
gTuft(758, 490, 16); gTuft(456, 986, 16); sTuft(612, 710, 20); sTuft(852, 712, 18); gTuft(1090, 706, 18);
F.push(straw(668, 576, 12, 16, 4, 16)); sTuft(722, 556, 20); sTuft(668, 660, 20);
// vegetable patch
[[700, 778], [905, 982], [856, 876], [606, 940], [766, 938]].forEach(([x, y]) => F.push(leaf(x - 24, y, 30, 10, -16, '#7fb85a', '#3f7430') + leaf(x + 26, y + 3, 28, 9, 196, '#8fc852', '#3f7430')));
// chicken run
sTuft(1404, 590, 20); sTuft(1300, 708); sTuft(1538, 700, 20); sTuft(1348, 684, 18); sTuft(1446, 694, 18);
// scarecrow, pond and bottom left
F.push(straw(1062, 776, 7, 14, 3, 12)); gTuft(985, 890, 16); gTuft(1106, 896, 18); gTuft(1190, 786, 16); gTuft(1178, 874, 18); gTuft(1356, 992, 20); gTuft(1578, 750, 20); gTuft(70, 970, 14); gTuft(190, 870, 14);
F.push(reed(1120, 1012, 74), reed(1590, 1006, 92));
// cover over the spots that would otherwise stand in the open
F.push(leaves(668, 262, 3, 6, 8), leaves(112, 806, 3, 6, 4), leaf(1326, 516, 30, 9, -30, '#7fb85a', '#3f7430'), leaf(718, 204, 30, 9, -12, '#7fb85a', '#3f7430'), flower(694, 200, '#fff1f3', 1.3), flower(1262, 850, '#fff', 1.3), leaf(1236, 856, 30, 11, -14, '#6aaa44', '#356a24'));
F.push(leaf(1030, 520, 28, 9, -20, '#7fb85a', '#3f7430'), leaf(504, 545, 26, 8, -8, '#e3bd4c', '#9a7422'), leaf(1376, 510, 24, 8, 210, '#7fb85a', '#3f7430'), leaf(790, 414, 24, 8, 200, '#4f9a3a', '#2c6020'), leaf(1140, 182, 26, 10, -40, '#6fbb47', '#3f7430'));
// front edge
for (let x = 20; x < 1600; x += r(60, 130)) F.push(grass(x, 1008, r(20, 34), 44, ['#3f8434', '#58a53c']));

// ================================================================
// HIDDEN OBJECTS (drawn around the origin)
// ================================================================
const O = (fill, stroke, sw = 3) => ({ fill, stroke, sw });
const art = {
  sleutel: circ(-24, 0, 16, '#d9a83c', '#6e4a10', 3.4) + circ(-24, 0, 6.5, '#7c5a2a', '#6e4a10', 2.4) + path('M-9 -5H36V14H28V6H22V11H15V5H-9z', '#d9a83c', '#6e4a10', 3),
  bril: line('M-38 -6q-6 -12 8 -16M38 -6q6 -12 -8 -16', '#4a2a1c', 4.5) + circ(-21, 0, 17, '#cfeaf299', '#4a2a1c', 5) + circ(21, 0, 17, '#cfeaf299', '#4a2a1c', 5) + line('M-5 -4q5 -7 10 0', '#4a2a1c', 4.5) + line('M-29 -5q3 -6 9 -6M13 -5q3 -6 9 -6', '#fff', 3),
  schaar: path('M-8 2L36 -20L40 -16L4 8zM-8 -2L36 20L40 16L4 -8z', '#d3dade', '#4c5a64', 2.6) + circ(-22, 14, 11, 'none', '#7c2418', 9) + circ(-22, -14, 11, 'none', '#7c2418', 9) + circ(-22, 14, 11, 'none', '#d8533a', 5) + circ(-22, -14, 11, 'none', '#d8533a', 5) + line('M-13 8L0 0L-13 -8', '#c4503a', 6) + circ(1, 0, 3.4, '#4c5a64'),
  horloge: path('M-11 -40h22l-2 24h-18zM-9 16h18l2 24h-22z', '#8a5226', '#42240c', 3) + line('M-3 27h6M-3 34h6', '#42240c', 2.6) + circ(0, 0, 21, '#e0b446', '#6e4a10', 3) + circ(0, 0, 15, '#fbf6e8', '#6e4a10', 2) + line('M0 -10V0L8 4', '#24180e', 3) + rect(20, -4, 6, 8, '#e0b446', '#6e4a10', 2, 2),
  potlood: rect(-36, -7, 56, 14, '#f4bc2c', '#8a5e08', 2.6) + line('M-34 0h52', '#d99a10', 3) + path('M20 -7L40 0L20 7z', '#ecc99a', '#8a5e28', 2.4) + path('M33 -2.6L41 0L33 2.6z', '#2a2a30') + rect(-44, -7, 8, 14, '#e8707c', '#8a2c38', 2.4, 3) + rect(-38, -7, 6, 14, '#c3ccd2', '#5c6a74', 2),
  envelop: rect(-32, -21, 64, 42, '#f6eeda', '#8a7248', 3, 3) + line('M-31 20L-7 0M31 20L7 0', '#b39c70', 2.4) + path('M-32 -21L0 6L32 -21z', '#fdf8ea', '#8a7248', 2.8) + circ(0, 4, 6, '#c8402e', '#7c2016', 2),
  lepel: path('M-10 -4L32 -5Q44 -7 42 2Q40 9 30 6L-10 5z', '#c9d2d8', '#4c5a64', 2.8) + ell(-25, 0, 19, 14, '#d8e0e4', '#4c5a64', 3) + ell(-27, -1, 11, 8, '#aab8c0') + line('M-33 -5q6 -6 14 -2', '#fff', 2.6),
  fluitje: circ(-31, -10, 8, 'none', '#5c6a74', 4) + path('M-20 -10H34V6H12Q10 24 -8 24Q-30 22 -28 4Q-28 -8 -20 -10z', '#c3ccd2', '#3e4c56', 3) + rect(4, -10, 12, 7, '#2e3a42') + circ(-9, 8, 8, '#e4eaee', '#3e4c56', 2.4) + line('M20 -5h11', '#fff', 3),
  munt: circ(0, 0, 25, '#e9bd3e', '#7c560c', 3.4) + circ(0, 0, 17, '#f4d468', '#a87a14', 2.6) + path('M7 -8Q-10 -13 -10 0Q-10 13 7 8M-15 -3H3M-15 4H1', 'none', '#8a6010', 3.6),
  vlinder: path('M0 -2Q-14 -34 -34 -24Q-40 -6 -16 2Q-32 8 -26 22Q-12 30 0 6Q12 30 26 22Q32 8 16 2Q40 -6 34 -24Q14 -34 0 -2z', '#f59a2a', '#5a2a08', 3.4) + circ(-23, -15, 5, '#fff1c8') + circ(23, -15, 5, '#fff1c8') + circ(-15, 16, 4, '#8a3a0c') + circ(15, 16, 4, '#8a3a0c') + ell(0, 3, 4.5, 18, '#3a2210') + line('M-2 -14q-4 -12 -12 -14M2 -14q4 -12 12 -14', '#3a2210', 3),
  hoefijzer: path('M-27 26Q-44 -34 0 -34Q44 -34 27 26L13 23Q25 -19 0 -19Q-25 -19 -13 23z', '#8d98a0', '#2e3a42', 3.4) + [[-26, 10], [-24, -10], [-11, -25], [11, -25], [24, -10], [26, 10]].map(([x, y]) => circ(x * 0.93, y, 2.8, '#2e3a42')).join(''),
  klompje: path('M-36 -8Q-36 -20 -18 -18L2 -12Q14 -26 30 -16Q46 -4 42 6Q36 20 6 18L-24 18Q-40 14 -36 -8z', '#eab448', '#7a4c10', 3.4) + ell(-19, -9, 15, 7, '#6e4a1c', '#7a4c10', 2.6) + line('M-33 6Q-4 14 34 8', '#b9842a', 2.6) + flower(17, -3, '#c8402e', 1.3, '#f6e27c'),
  wortel: path('M-38 -2Q-22 -16 4 -13Q18 -12 17 0Q18 12 4 12Q-20 12 -38 -2z', '#f2822a', '#8a3c08', 3) + line('M-20 -8l3 7M-6 -11l3 8M-12 10l2 -6M7 9l1 -5', '#b9560e', 2.4) + path('M16 -3Q24 -22 42 -20Q32 -12 30 -6Q44 -10 46 0Q32 0 28 3Q42 8 38 18Q24 14 16 3z', '#58a53c', '#2c6020', 2.6),
  zaadzakje: path('M-24 -32L-18 -29L-12 -32L-6 -29L0 -32L6 -29L12 -32L18 -29L24 -32V30H-24z', '#f4e6c2', '#7c6232', 3) + rect(-24, -24, 48, 9, '#5f9a4a') + circ(0, 7, 13, '#e4573f', '#8a2418', 2) + path('M0 -6l4 5l7 -3l-4 7h-14l-4 -7l7 3z', '#4f8a2c') + line('M-13 24h26', '#7c6232', 2.6),
  slak: path('M-36 18Q-20 6 10 10Q22 8 24 -6Q28 -16 36 -10Q42 0 32 14Q24 22 6 21H-30z', '#d8b46c', '#6e4a1c', 3) + line('M28 -10L23 -27M35 -10L41 -25', '#6e4a1c', 3) + circ(23, -28, 4, '#3a2410') + circ(41, -26, 4, '#3a2410') + circ(-8, -4, 22, '#c4683a', '#5a2408', 3.4) + line('M-8 -4q9 -2 7 8q-4 10 -16 5q-10 -8 -4 -19q9 -13 23 -6', '#5a2408', 3),
  kikker: ell(-22, 14, 14, 9, '#5cab38', '#245414', 2.8, -20) + ell(22, 14, 14, 9, '#5cab38', '#245414', 2.8, 20) + ell(0, 4, 25, 20, '#6cbc42', '#245414', 3) + ell(0, 12, 15, 10, '#d8e890') + circ(-13, -15, 10, '#6cbc42', '#245414', 3) + circ(13, -15, 10, '#6cbc42', '#245414', 3) + circ(-13, -15, 5, '#fff') + circ(13, -15, 5, '#fff') + circ(-12, -14, 2.8, '#111') + circ(12, -14, 2.8, '#111') + line('M-13 -1Q0 8 13 -1', '#245414', 3) + line('M-12 22v5h-7M12 22v5h7', '#245414', 3),
  ei: path('M0 -30C17 -30 25 -6 25 7C25 22 14 30 0 30C-14 30 -25 22 -25 7C-25 -6 -17 -30 0 -30z', '#fbeed6', '#8a6a44', 3.4) + ell(-9, -10, 6, 10, '#ffffff', null, 0, 25) + path('M20 0C24 18 10 27 -6 26C8 34 30 22 20 0z', '#e8d2ac'),
  muis: line('M-24 12Q-46 16 -40 -2Q-36 -12 -44 -18', '#b98088', 4) + path('M-28 16Q-30 -14 0 -16Q22 -14 40 8Q32 18 10 18H-20z', '#9c9aa2', '#46444e', 3) + circ(9, -14, 12, '#9c9aa2', '#46444e', 3) + circ(9, -14, 6, '#eeaab4') + circ(23, -1, 3.2, '#111') + circ(40, 8, 4, '#e88a98') + line('M34 8l10 -7M34 11l11 3', '#46444e', 1.6) + line('M-8 18h-8M16 18h9', '#b98088', 4),
  veer: path('M-32 18Q-30 -14 4 -22Q30 -32 40 -20Q36 -2 12 8Q-8 18 -32 18z', '#f8f6f0', '#77706a', 3) + line('M-44 24Q-8 8 32 -19', '#77706a', 3) + line('M-18 12l2 -14M-6 7l3 -18M7 2l4 -20M20 -6l3 -16M-10 9l14 3M4 4l16 2M18 -4l14 -1', '#b8b0a6', 2.2) + path('M22 -22Q34 -30 40 -20Q37 -10 28 -6z', '#c8845a'),
  hamer: rect(-6, -18, 12, 58, '#c8843c', '#5a3010', 3, 4) + line('M0 -8v42', '#e0a860', 3) + rect(-7, 26, 14, 14, '#c8402e', '#6d1c10', 2.4, 3) + path('M-24 -34H12Q28 -34 34 -18L22 -22Q18 -18 8 -18H-24z', '#8d98a0', '#2a343c', 3) + rect(-30, -35, 8, 18, '#a8b2ba', '#2a343c', 2.6, 2),
};

// spot 0 first, then two more. [x, y, scale, rotate]
const place = (id, name, s0, s1, s2) => {
  const p = ([x, y, scale, rotate]) => ({ x, y, scale, rotate });
  return { id, name, svg: art[id], ...p(s0), spots: [p(s1), p(s2)] };
};
const objects = [
  place('sleutel', 'Sleutel', [232, 424, 0.5, 80], [767, 392, 0.48, 92], [452, 968, 0.55, -20]),
  place('bril', 'Bril', [205, 530, 0.55, 0], [690, 443, 0.5, -4], [70, 910, 0.55, 8]),
  place('schaar', 'Schaar', [296, 428, 0.6, 90], [905, 968, 0.58, 20], [1352, 494, 0.55, 90]),
  place('horloge', 'Horloge', [384, 310, 0.55, 30], [668, 576, 0.55, -8], [1058, 774, 0.5, 14]),
  place('potlood', 'Potlood', [112, 536, 0.55, -3], [932, 414, 0.5, 2], [352, 906, 0.55, -34]),
  place('envelop', 'Envelop', [520, 318, 0.55, -10], [736, 446, 0.55, 6], [1146, 652, 0.5, 12]),
  place('lepel', 'Lepel', [298, 534, 0.55, 4], [560, 842, 0.55, -30], [1100, 884, 0.6, 62]),
  place('fluitje', 'Fluitje', [528, 537, 0.55, -6], [1012, 510, 0.55, 0], [1352, 978, 0.6, 10]),
  place('munt', 'Munt', [42, 706, 0.5, 0], [852, 700, 0.5, 0], [1578, 740, 0.54, 0]),
  place('vlinder', 'Vlinder', [1120, 168, 0.6, -18], [636, 250, 0.55, 14], [96, 790, 0.6, 24]),
  place('hoefijzer', 'Hoefijzer', [140, 392, 0.5, 6], [1090, 692, 0.55, -150], [410, 702, 0.55, 165]),
  place('klompje', 'Klompje', [762, 476, 0.6, -4], [342, 674, 0.6, 6], [1192, 772, 0.6, -10]),
  place('wortel', 'Wortel', [722, 541, 0.6, -22], [1452, 682, 0.6, 12], [192, 838, 0.6, -28]),
  place('zaadzakje', 'Zaadzakje', [358, 521, 0.55, -8], [702, 764, 0.58, 16], [508, 712, 0.55, 10]),
  place('slak', 'Slak', [1072, 372, 0.55, 0], [606, 928, 0.55, -6], [1176, 862, 0.6, 0]),
  place('kikker', 'Kikker', [1430, 904, 0.6, 0], [852, 862, 0.6, 8], [150, 650, 0.55, -6]),
  place('ei', 'Ei', [1416, 575, 0.55, 14], [252, 320, 0.55, -20], [1510, 688, 0.55, 62]),
  place('muis', 'Muis', [466, 321, 0.55, 0], [56, 666, 0.55, 0], [648, 654, 0.55, 0]),
  place('veer', 'Veer', [1362, 660, 0.6, 6], [1244, 838, 0.6, -14], [706, 190, 0.55, 24]),
  place('hamer', 'Hamer', [150, 440, 0.55, -8], [604, 690, 0.6, 76], [1298, 694, 0.6, -102]),
];

const defs = [
  `<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fbdec"/><stop offset="1" stop-color="#d8f1fb"/></linearGradient>`,
  `<linearGradient id="${ID}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfeaf6"/><stop offset="0.5" stop-color="#6f9cb8"/><stop offset="1" stop-color="#3f627c"/></linearGradient>`,
  `<linearGradient id="${ID}-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa8c4"/><stop offset="1" stop-color="#93d0e2"/></linearGradient>`,
].join('');

// falling petals and chimney smoke, in places where nothing is ever hidden
B.push([0, 1, 2].map((i) => live('smoke', circ(904 + i * 3, 40, 9 + i * 2, '#eef2f4'), i * 2.3 + 0.1)).join(''));
[[1240, 210], [1300, 160], [1420, 150], [1520, 180], [1200, 190], [590, 60]].forEach(([x, y], i) => F.push(live('petal', ell(x, y, 5, 3.4, '#fbd3de', '#e59ab0', 1), i * 1.7 + 0.1)));

const a = (cls, anim) => `.${ID}-${cls}{animation:${ID}-${cls} ${anim};transform-box:fill-box;transform-origin:center}`;
const style = `@media (prefers-reduced-motion: no-preference){
${a('cloud', '12s ease-in-out infinite alternate')}@keyframes ${ID}-cloud{from{transform:translateX(-26px)}to{transform:translateX(26px)}}
${a('sails', '12s linear infinite')}@keyframes ${ID}-sails{to{transform:rotate(360deg)}}
${a('sway', '7s ease-in-out infinite alternate')}@keyframes ${ID}-sway{from{transform:rotate(-.7deg)}to{transform:rotate(.7deg)}}
${a('smoke', '7s ease-out infinite')}@keyframes ${ID}-smoke{0%{transform:translate(0,14px) scale(.6);opacity:0}25%{opacity:.8}100%{transform:translate(26px,-30px) scale(1.5);opacity:0}}
${a('petal', '10s linear infinite')}@keyframes ${ID}-petal{0%{transform:translate(0,0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translate(-30px,60px) rotate(220deg);opacity:0}}
${a('swim', '6s ease-in-out infinite alternate')}@keyframes ${ID}-swim{from{transform:translate(-5px,0)}to{transform:translate(5px,2px)}}
${a('peck', '5s ease-in-out infinite')}@keyframes ${ID}-peck{0%,70%,100%{transform:translate(0,0)}78%,90%{transform:translate(3px,9px)}84%{transform:translate(2px,4px)}}
${a('bob', '8s ease-in-out infinite')}@keyframes ${ID}-bob{0%,55%,100%{transform:translateY(0)}68%,86%{transform:translateY(7px)}}
${a('chew', '2.6s ease-in-out infinite')}@keyframes ${ID}-chew{0%,100%{transform:rotate(0)}50%{transform:rotate(-3deg)}}
${a('ear', '6s ease-in-out infinite')}@keyframes ${ID}-ear{0%,82%,100%{transform:rotate(0)}88%{transform:rotate(-14deg)}94%{transform:rotate(4deg)}}
${a('drip', '4s ease-in infinite')}@keyframes ${ID}-drip{0%,50%{transform:translateY(-4px);opacity:0}60%{opacity:1}90%{transform:translateY(18px);opacity:1}100%{transform:translateY(20px);opacity:0}}
}`;

export default {
  id: ID,
  title: 'De Boerderij',
  subtitle: 'Het is lente en de geit snoept van de was!',
  thumbColor: '#b4553c',
  since: '2027-01-02',
  width: 1600, height: 1000,
  defs,
  style,
  background: B.join(''),
  foreground: F.join(''),
  objects,
  secret: {
    spots: [
      { x: 726, y: 72, scale: 0.6, rotate: 0, flip: false },
      { x: 1384, y: 397, scale: 0.55, rotate: 0, flip: true },
      { x: 330, y: 266, scale: 0.58, rotate: -4, flip: false },
    ],
  },
};
