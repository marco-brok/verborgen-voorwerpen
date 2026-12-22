// De Camping — a busy Dutch family campsite at the edge of a wood on a summer evening.
//
// Procedural like the other rooms: small helpers build SVG strings and a seeded PRNG (mulberry32)
// scatters leaves and grass, so the markup is identical on every load.
//
// Layout, back to front: evening sky → the wood (two depths of canopy, trunks, kite, bird houses,
// lights and bunting) → the stream with its plank bridge and a far tent → caravan with awning and
// the washing line → cooking corner, picnic table, campfire → the open ridge tent → dog, hedgehog,
// air mattress and undergrowth along the bottom edge.
//
// Camouflage: washing, the laid picnic table, the undergrowth and the tent interior. Decoys share
// colour and size but are never a second hidden kind: no other pegs (washing is draped, guy ropes end
// in grass), no hammers, spoons, pine cones, snails, mushrooms, cards, dice, teddies or keys.

const ID = 'camping';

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
const line = (d, stroke, sw = 2, extra = '') => path(d, 'none', stroke, sw, extra);
const shadow = (x, y, rx, ry, o = 0.22) => ell(x, y, rx, ry, '#1d2416', null, 0, ` opacity="${o}"`);

const lin = (name, stops) => `<linearGradient id="${ID}-${name}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const defs = [
  lin('sky', [[0, '#c98bb0'], [0.55, '#f2a9a0'], [1, '#fbd79a']]),
  lin('grass', [[0, '#7f9a55'], [0.5, '#6b8a46'], [1, '#4f6d36']]),
  lin('water', [[0, '#8fb7bd'], [1, '#4d8291']]),
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffe49a" stop-opacity="0.85"/><stop offset="1" stop-color="#ffe49a" stop-opacity="0"/></radialGradient>`,
].join('');
const glow = (x, y, rr) => circ(x, y, rr, `url(#${ID}-glow)`);

// ---------------- plants ----------------
// a cluster of leaves: one dark mass plus loose leaf ellipses
function leaves(x, y, rx, ry, count, cols, mass) {
  let g = mass ? ell(x, y, rx * 0.82, ry * 0.82, mass) : '';
  for (let i = 0; i < count; i++) {
    const a = r(0, 6.283), d = Math.sqrt(R());
    const lx = x + Math.cos(a) * d * rx, ly = y + Math.sin(a) * d * ry;
    g += `<ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(r(8, 14))}" ry="${n(r(4, 6.5))}" transform="rotate(${n(r(-60, 60))} ${n(lx)} ${n(ly)})" fill="${pick(cols)}"/>`;
  }
  return g;
}
function tuft(x, y, s = 1, col = '#4f7236') {
  let d = '';
  for (let i = -3; i <= 3; i++) d += `M${n(x + i * 4 * s - 3 * s)} ${n(y)} Q${n(x + i * 4.6 * s)} ${n(y - 10 * s)} ${n(x + i * 7 * s + r(-3, 3))} ${n(y - r(13, 24) * s)} Q${n(x + i * 4 * s + 2)} ${n(y - 8 * s)} ${n(x + i * 4 * s + 3 * s)} ${n(y)} Z `;
  return path(d, col, '#34501f', 1);
}
function fern(x, y, len, ang, col = '#48763a') {
  const a = (ang * Math.PI) / 180, ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len;
  const cx = x + Math.sin(a) * len * 0.3, cy = y - Math.cos(a) * len * 0.75;
  let g = line(`M${n(x)} ${n(y)} Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}`, '#355c28', 2.6), d = '';
  for (let i = 1; i < 10; i++) {
    const t = i / 10, px = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * cx + t * t * ex, py = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * cy + t * t * ey;
    const l = len * 0.2 * (1 - t * 0.7);
    for (const side of [-1, 1]) {
      const b = a + side * 1.25, qx = px + Math.sin(b) * l, qy = py - Math.cos(b) * l;
      d += `M${n(px)} ${n(py)} Q${n((px + qx) / 2 + Math.sin(a) * 6)} ${n((py + qy) / 2 - Math.cos(a) * 6)} ${n(qx)} ${n(qy)} Q${n((px + qx) / 2 - Math.sin(a) * 2)} ${n((py + qy) / 2 + Math.cos(a) * 2)} ${n(px)} ${n(py)} `;
    }
  }
  return g + path(d, col);
}
const fernClump = (x, y, len, col) => [-55, -28, -4, 24, 52].map((a) => fern(x + a * 0.15, y, len * r(0.75, 1.05), a + r(-8, 8), col)).join('');
function flower(x, y, col, s = 1) {
  let g = '';
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; g += circ(x + Math.cos(a) * 4 * s, y + Math.sin(a) * 4 * s, 3.2 * s, col); }
  return g + circ(x, y, 2.6 * s, '#f4c542');
}
const stone = (x, y, w, h, c = '#a29b8c') => ell(x, y, w, h, c, '#655f52', 1.8) + ell(x - w * 0.2, y - h * 0.3, w * 0.45, h * 0.3, '#c3bdae');
const twig = (x, y, l, a) => at(x, y, line(`M${-l / 2} 0 L${l / 2} 0 M0 0 l8 -7 M${l / 4} 0 l7 6`, '#6f4d2c', 3), 1, a);
const fallen = (x, y, col, a) => at(x, y, path('M-9 0 Q0 -7 9 0 Q0 7 -9 0 Z', col, '#6a4a24', 1) + line('M-9 0 H9', '#6a4a24', 0.8), 1, a);

// ---------------- camping things ----------------
const plate = (x, y, rim, rx = 24) => ell(x, y, rx, rx * 0.42, '#f6efe0', rim, 3) + ell(x, y, rx * 0.6, rx * 0.24, 'none', '#d5c9ad', 1.5);
const mug = (x, y, c, d = '#4a3020') => line(`M${x + 9} ${y - 16} q10 1 8 8 q-2 5 -9 4`, c, 4) + rect(x - 10, y - 20, 20, 20, c, d, 1.8, 3) + ell(x, y - 20, 10, 3.6, '#e9ddc4', d, 1.5);
const paperCup = (x, y, band) => path(`M${x - 9} ${y - 20} L${x - 6} ${y} H${x + 6} L${x + 9} ${y - 20} Z`, '#f4efe4', '#8c806a', 1.6) + rect(x - 7.5, y - 13, 15, 6, band) + ell(x, y - 20, 9, 3, '#fffaf0', '#8c806a', 1.4);
const bottle = (x, y, c) => path(`M${x - 8} ${y} v-27 q0 -6 5 -9 v-10 h6 v10 q5 3 5 9 v27 Z`, c, '#2c3a2a', 1.8) + rect(x - 8, y - 22, 16, 10, '#f3ead3') + rect(x - 4, y - 50, 8, 5, '#d96a3a');
const tin = (x, y, c) => rect(x - 11, y - 28, 22, 28, c, '#3c3128', 1.8, 3) + ell(x, y - 28, 11, 3.6, '#d8d2c4', '#3c3128', 1.5) + rect(x - 11, y - 20, 22, 11, '#f1e7cf');
function pan(x, y, w, c, d, lid) {
  let g = line(`M${x + w / 2 - 2} ${y - 17} l26 -5`, '#3a2c22', 6) + path(`M${x - w / 2} ${y - 22} h${w} l-4 18 q-1 4 -6 4 h${-(w - 20)} q-5 0 -6 -4 Z`, c, d, 2.2) + ell(x, y - 22, w / 2, 6, '#5d5a55', d, 2);
  if (lid) g += path(`M${x - w / 2} ${y - 23} q${w / 2} -20 ${w} 0 Z`, c, d, 2) + circ(x, y - 35, 4, '#3a2c22');
  return g;
}
const book = (x, y, w, c) => rect(x - w / 2, y - 9, w, 9, c, '#2c241c', 1.5, 2) + rect(x - w / 2 + 3, y - 7, w - 6, 3, '#f1e7cf');
const basket = (x, y, w, h) => path(`M${x - w / 2} ${y - h} L${x - w / 2 + 6} ${y} H${x + w / 2 - 6} L${x + w / 2} ${y - h} Z`, '#b9864a', '#6d4a24', 2.2) +
  line(`M${x - w / 2 + 2} ${y - h * 0.66} H${x + w / 2 - 2} M${x - w / 2 + 4} ${y - h * 0.33} H${x + w / 2 - 4}`, '#7d582e', 2) + rect(x - w / 2 - 3, y - h - 5, w + 6, 8, '#cf9c5c', '#6d4a24', 1.8, 4);
const boot = (x, y, c, fx = 1) => at(x, y, `<g transform="scale(${fx} 1)">${path('M-11 0 V-32 H5 V-14 Q17 -13 18 -5 V0 Z', c, '#22301c', 2)}${line('M-11 -3 H18', '#22301c', 3)}${rect(-12, -36, 18, 6, c, '#22301c', 1.5, 3)}</g>`);
function lantern(x, y, c = '#c4503a') {
  return glow(x, y - 16, 34) + line(`M${x - 8} ${y - 30} q8 -16 16 0`, '#2f2a26', 2.4) + rect(x - 11, y - 31, 22, 6, c, '#2f2a26', 1.5, 2) +
    rect(x - 8, y - 25, 16, 19, '#ffe9a8', '#2f2a26', 2) + line(`M${x} ${y - 25} v19`, '#2f2a26', 1.5) + rect(x - 12, y - 7, 24, 7, c, '#2f2a26', 1.5, 2);
}
function racket(x, y, a, c) {
  return at(x, y, ell(0, -46, 17, 23, '#f7ecd4', c, 4) + line('M-10 -60 V-32 M-3 -68 V-24 M4 -68 V-24 M11 -61 V-32 M-15 -54 H15 M-16 -46 H16 M-15 -38 H15', '#bcae92', 0.8) + line('M0 -23 V0', c, 4) + rect(-4, -8, 8, 16, '#4a3628', null, 0, 3), 1, a);
}
function birdHouse(x, y, c, roof) {
  return rect(x - 24, y - 40, 48, 46, c, '#5a3a20', 2.5, 3) + path(`M${x - 33} ${y - 36} L${x} ${y - 66} L${x + 33} ${y - 36} Z`, roof, '#5a3a20', 2.5) + circ(x, y - 22, 9, '#2e2016', '#8a6238', 3) + rect(x - 3, y - 7, 6, 11, '#8a6238', '#5a3a20', 1);
}
function bunting(x1, y1, x2, y2, sag, count) {
  const cols = ['#e8743b', '#f4c542', '#e78aa4', '#6fa39a', '#f6efe0', '#c4503a'];
  let g = line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`, '#5a4030', 2);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t);
    g += path(`M${n(x - 11)} ${n(y)} L${n(x + 11)} ${n(y + 1)} L${n(x)} ${n(y + 24)} Z`, cols[i % cols.length], '#6a4634', 1.4);
  }
  return g;
}
function lights(x1, y1, x2, y2, sag, count, phase) {
  let g = line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`, '#3b3a2c', 1.8);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t);
    const bulb = rect(x - 3, y, 6, 6, '#4a4432') + ell(x, y + 11, 5, 6.5, ['#ffe27a', '#ffb45e', '#ffd0a8'][i % 3], '#b9802c', 1);
    g += i % 3 === 1 && Math.abs(x - 1100) > 45 ? live('twinkle', glow(x, y + 11, 20), i * 0.7 + phase) + bulb : glow(x, y + 11, 13) + bulb;
  }
  return g;
}

// ================================================================
// BACKGROUND
// ================================================================
const B = [];
B.push(rect(0, 0, 1600, 470, `url(#${ID}-sky)`));
B.push(circ(905, 215, 46, '#ffe7b0') + circ(905, 215, 80, `url(#${ID}-glow)`));
[[620, 70, 1], [870, 120, 0.8], [1250, 60, 1.1]].forEach(([x, y, s], i) => {
  B.push(live('cloud', at(x, y, `<g fill="#fbd3c6" opacity="0.85">${ell(0, 0, 70, 15, '#fbd3c6')}${ell(20, -11, 38, 17, '#fbd3c6')}${ell(-26, -6, 30, 12, '#fbd3c6')}</g>`, s), i * 5));
});
B.push(line('M720 96 q9 -9 17 0 q8 -9 17 0 M780 134 q7 -7 13 0 q6 -7 13 0 M1150 120 q7 -7 13 0 q6 -7 13 0', '#6a4560', 2.2));

// --- the far wood: firs and soft crowns ---
for (let x = -10; x < 1640; x += r(38, 58)) {
  const top = r(175, 285), w = r(30, 46), c = pick(['#66805e', '#5b7656', '#728a62']);
  if (R() < 0.6) B.push(path(`M${n(x)} ${n(top)} L${n(x + w * 0.6)} ${n(top + 60)} H${n(x + w * 0.3)} L${n(x + w)} ${n(top + 125)} H${n(x + w * 0.5)} L${n(x + w * 1.2)} 400 H${n(x - w * 1.2)} L${n(x - w * 0.5)} ${n(top + 125)} H${n(x - w)} L${n(x - w * 0.3)} ${n(top + 60)} H${n(x - w * 0.6)} Z`, c));
  else B.push(ell(x, top + 80, w * 1.1, 70, c) + line(`M${n(x)} ${n(top + 90)} V390`, '#5a4a38', 6));
}
B.push(path('M0 345 Q200 315 420 348 T880 340 T1300 350 T1600 332 V460 H0 Z', '#4f6a44'));
for (let x = 0; x < 1620; x += 62) B.push(leaves(x + r(-15, 15), r(352, 384), 42, 26, 12, ['#5d7c48', '#6c8b50', '#48653c'], '#4f6a44'));

// --- the ground ---
B.push(path('M0 395 Q300 372 640 398 T1200 385 T1600 392 V1000 H0 Z', `url(#${ID}-grass)`));
// trodden sand paths
B.push(path('M1235 440 Q1120 520 900 540 Q700 560 690 660 Q690 760 560 830 Q420 900 380 1000 H520 Q560 920 690 860 Q880 780 900 700 Q900 610 1050 590 Q1230 560 1300 470 Z', '#b9a06c', null, 0, ' opacity="0.7"'));
B.push(ell(800, 715, 190, 92, '#a8905f', null, 0, ' opacity="0.75"'));
for (let i = 0; i < 260; i++) {
  const x = r(0, 1600), y = r(405, 995);
  B.push(line(`M${n(x)} ${n(y)} l-3 -7 M${n(x + 3)} ${n(y)} l1 -9 M${n(x + 6)} ${n(y)} l5 -6`, pick(['#8fae5c', '#557538', '#9dba66']), 1.8));
}

// --- fallen leaves, twigs, daisies and grass scattered over the ground ---
for (let i = 0; i < 150; i++) B.push(fallen(r(0, 1600), r(600, 995), pick(['#c9a046', '#a8763c', '#b9622f', '#8fae4a']), r(0, 180)));
for (let i = 0; i < 26; i++) B.push(twig(r(0, 1600), r(640, 990), r(26, 48), r(-50, 50)));
// white daisies and pink clover, decoys for small pale things
for (let i = 0; i < 70; i++) {
  const x = r(10, 1590), y = pick([r(880, 990), r(880, 990), r(590, 640), r(470, 540)]);
  B.push(flower(x, y, pick(['#f6efe0', '#f6efe0', '#e78aa4', '#c9b0e0']), r(0.7, 1.1)));
}
for (let i = 0; i < 60; i++) B.push(tuft(r(0, 1600), r(590, 998), r(0.45, 0.7), pick(['#6a8c42', '#597a38'])));

// --- the stream, its stones and the plank bridge ---
B.push(path('M1150 392 Q1200 430 1180 480 Q1150 540 1290 545 Q1450 540 1600 575 V650 Q1440 600 1290 605 Q1100 600 1110 505 Q1140 440 1100 392 Z', `url(#${ID}-water)`, '#7a6c4a', 5));
for (const [x, y] of [[1140, 440], [1150, 530], [1215, 572], [1330, 566], [1420, 582], [1500, 598], [1570, 615], [1145, 480]]) B.push(live('ripple', line(`M${x - 18} ${y} q9 -6 18 0 t18 0`, '#e4f4f2', 2.4), R() * 4));
for (const [x, y, w] of [[1102, 452, 14], [1100, 540, 18], [1135, 582, 22], [1190, 508, 24], [1200, 615, 16], [1420, 540, 20], [1470, 626, 24], [1560, 562, 18], [1205, 415, 14], [1375, 603, 14]]) B.push(stone(x, y, w, w * 0.55));
for (const [x, y] of [[1110, 570], [1460, 548], [1590, 560], [1105, 420], [1530, 645]]) B.push(tuft(x, y, 1.1, '#6d8c3c') + line(`M${x + 8} ${y - 6} q4 -20 2 -34`, '#6d8c3c', 2.4) + rect(x + 7, y - 52, 7, 18, '#7a4a2a', null, 0, 3));
// bridge: planks across the water, rope rail
B.push(shadow(1270, 600, 70, 12));
B.push(path('M1190 440 L1272 430 L1372 610 L1272 628 Z', '#b1844f', '#5e3f20', 3));
for (let i = 1; i < 11; i++) { const t = i / 11; B.push(line(`M${n(1190 + 82 * t)} ${n(440 + 188 * t)} L${n(1272 + 100 * t)} ${n(430 + 180 * t)}`, '#6e4a26', 2.6)); }
B.push(line('M1272 430 V398 M1322 520 V486 M1372 610 V572 M1272 402 Q1300 450 1322 492 Q1348 540 1372 578', '#6e4a26', 5));

// --- far bank: a little green dome tent and its bits ---
B.push(shadow(1420, 455, 100, 12));
B.push(path('M1330 452 Q1345 350 1420 345 Q1496 350 1510 452 Z', '#5f9486', '#2f5a50', 3));
B.push(path('M1385 452 Q1395 385 1420 380 Q1448 385 1458 452 Z', '#2e4a44', '#2f5a50', 2.5) + line('M1420 345 Q1385 390 1380 452 M1420 345 Q1470 390 1478 452 M1330 440 L1308 462 M1510 440 L1530 462', '#cfe0d4', 2));
B.push(tuft(1308, 468, 0.8) + tuft(1530, 468, 0.8) + mug(1508, 470, '#c4503a') + paperCup(1345, 478, '#e8743b') + book(1475, 480, 34, '#5a7fa0'));

// --- trees with trunks and roots ---
function trunk(x, base, w, top = 0) {
  let g = shadow(x, base + 4, w * 1.6, 14, 0.3);
  g += path(`M${x - w / 2} ${top} L${x - w * 0.56} ${base - 40} Q${x - w * 0.7} ${base - 8} ${x - w * 1.35} ${base + 6} Q${x - w * 0.6} ${base - 2} ${x - w * 0.45} ${base + 14} Q${x - w * 0.1} ${base - 8} ${x + w * 0.15} ${base + 10} Q${x + w * 0.45} ${base - 8} ${x + w * 1.3} ${base + 8} Q${x + w * 0.66} ${base - 14} ${x + w * 0.56} ${base - 44} L${x + w / 2} ${top} Z`, '#7c5838', '#4a3220', 3);
  let d = '';
  for (let y = top + 30; y < base - 30; y += 42) d += `M${n(x - w * 0.3 + r(-5, 5))} ${n(y)} q${n(r(-4, 4))} 13 0 28 M${n(x + w * 0.22 + r(-5, 5))} ${n(y + 20)} q${n(r(-4, 4))} 12 1 24 `;
  return g + line(d, '#5c3f26', 3) + line(`M${x - w * 0.14} ${top} V${base - 60}`, '#99724a', 5);
}
const branch = (d, w) => line(d, '#4a3220', w + 4) + line(d, '#7c5838', w);
B.push(branch('M70 200 Q180 160 330 118', 13), branch('M250 140 l60 -52', 6), branch('M76 120 Q30 80 -10 70', 12));
B.push(branch('M1530 310 Q1470 300 1420 318', 10), branch('M1530 190 Q1440 150 1330 140', 13), branch('M1550 100 q-60 -40 -130 -30', 9));
B.push(branch('M480 190 Q420 150 390 150', 8), branch('M480 150 Q560 100 640 110', 9), branch('M1060 180 Q990 130 940 140', 8), branch('M1060 250 Q1110 225 1150 232', 8));
B.push(trunk(480, 432, 40), trunk(1060, 448, 38));
B.push(trunk(72, 640, 74), trunk(1545, 700, 66));
// --- crowns ---
const G = ['#5f8542', '#739a4a', '#4a6c36', '#86a957'];
const M = '#46653a';
for (const [x, y, rx, ry, c] of [
  [40, 20, 120, 75, 70], [190, 10, 110, 55, 45], [420, 30, 120, 70, 60], [520, 65, 90, 55, 40], [340, -5, 80, 40, 25], [630, 4, 90, 40, 28],
  [990, 30, 110, 62, 48], [1100, 68, 95, 55, 40], [1240, -2, 100, 40, 28], [1400, 15, 120, 58, 48], [1565, 50, 90, 90, 56], [800, -14, 110, 36, 26],
  [628, 108, 46, 28, 14], [944, 140, 40, 24, 12], [1330, 140, 40, 24, 12], [1590, 215, 55, 60, 28], [5, 165, 45, 70, 28], [395, 150, 32, 22, 10],
]) B.push(leaves(x, y, rx, ry, Math.round(c * 0.9), G, M));
// a pine bough on the middle tree
B.push(path('M1105 224 l22 -14 -4 14 30 -6 -12 14 28 6 -30 4 8 12 -26 -8 -2 14 -12 -18 Z', '#3f6446', '#2b4a32', 2));
// kite caught in the branches
B.push(at(292, 112, path('M0 -48 L32 -8 L0 44 L-32 -8 Z', '#e8743b', '#8a3c1c', 2.5) + path('M0 -48 L32 -8 L0 -8 Z M0 -8 L0 44 L-32 -8 Z', '#f4c542') + line('M0 -48 V44 M-32 -8 H32', '#8a3c1c', 2) +
  line('M0 44 q-16 20 4 32 q20 14 2 34 q-12 14 4 28', '#7a4a3a', 2) + path('M-8 64 l8 6 8 -8 v14 l-8 -5 -8 7 Z M2 98 l7 5 8 -7 v13 l-8 -4 -8 6 Z', '#e78aa4', '#8a3c5c', 1.4), 1, 24));
B.push(leaves(318, 70, 32, 20, 9, G));
// bird houses, a nest with a small bird, a squirrel
B.push(birdHouse(72, 262, '#e8b04a', '#c4503a'), birdHouse(1547, 290, '#8fbfb0', '#6d5a8a'), birdHouse(1062, 318, '#e9d9b4', '#c4503a'));
B.push(at(395, 150, path('M-22 -6 Q0 16 22 -6 Z', '#a57a48', '#5e3f20', 2) + line('M-20 -4 L18 4 M-14 4 L20 -5 M-22 -7 H22', '#6e4a26', 1.6) + ell(0, -12, 10, 8, '#8a5a3a', '#4a2c18', 1.6) + circ(7, -18, 6, '#8a5a3a', '#4a2c18', 1.6) + path('M12 -19 l8 2 -8 4 Z', '#e8a13a') + circ(9, -19, 1.4, '#111')));
B.push(at(1528, 500, path('M12 8 Q44 6 38 -24 Q34 -44 16 -38 Q30 -28 22 -16 Q16 -6 8 -4 Z', '#c4703a', '#7a3c1c', 2) + ell(2, 2, 11, 16, '#b9622f', '#7a3c1c', 2) + circ(-3, -18, 10, '#b9622f', '#7a3c1c', 2) + path('M-8 -25 l-2 -10 8 6 Z M1 -27 l5 -8 2 10 Z', '#b9622f', '#7a3c1c', 1.6) + circ(-7, -19, 2, '#111')));
// bunting and string lights between the trees
B.push(bunting(490, 205, 1050, 198, 24, 19));
B.push(lights(95, 205, 478, 175, 34, 11, 0), lights(486, 140, 1056, 140, 40, 16, 1.3), lights(1066, 180, 1520, 205, 34, 12, 2.1));

// nails and loops in the bark, for things hung up
for (const [x, y] of [[84, 414], [70, 326], [1545, 540]]) B.push(line(`M${x - 7} ${y + 8} L${x} ${y - 2} L${x + 7} ${y + 8}`, '#efe6d0', 1.6) + circ(x, y - 2, 3, '#8a8f94', '#3f4448', 1.5));

// --- the washing line ---
B.push(line('M488 292 Q770 322 1052 292', '#efe6d0', 3));
const lineY = (x) => { const t = (x - 488) / 564; return 292 + 60 * t * (1 - t); };
function towel(x, w, h, c, stripe) {
  const y = lineY(x) - 4;
  return path(`M${x - w / 2} ${n(y)} h${w} l3 ${h} q${-w / 4} 6 ${-w / 2 - 3} 0 q${-w / 4} -6 ${-w / 2 - 3} 0 Z`, c, '#5a4636', 2) + rect(x - w / 2, y + h * 0.62, w, 7, stripe) + rect(x - w / 2, y + h * 0.78, w, 4, stripe) + line(`M${x - w / 2 + 2} ${n(y + 5)} h${w - 4}`, '#ffffff', 2, ' opacity="0.5"');
}
function shirt(x, c, d) {
  const y = lineY(x) - 2;
  return path(`M${x - 18} ${n(y)} h36 l18 14 -10 13 -9 -7 v40 h-34 v-40 l-9 7 -10 -13 Z`, c, d, 2) + line(`M${x - 8} ${n(y)} q8 11 16 0`, d, 2);
}
const sock = (x, c, d) => { const y = lineY(x) - 3; return path(`M${x - 7} ${n(y)} h14 v30 q0 12 -12 13 q-14 0 -12 -10 q2 -6 10 -7 Z`, c, d, 1.8) + line(`M${x - 7} ${n(y + 7)} h14 M${x - 7} ${n(y + 12)} h14`, '#fff', 2.4); };
B.push(towel(530, 52, 80, '#e8743b', '#f6efe0'), shirt(608, '#f6efe0', '#8a7a68'), sock(668, '#c4503a', '#6a2a1c'), sock(690, '#c4503a', '#6a2a1c'), towel(745, 60, 92, '#6fa39a', '#f4c542'));
// swimming trunks and a small dress
B.push(at(818, lineY(818) - 3, path('M-24 0 H24 L28 44 H6 L0 24 L-6 44 H-28 Z', '#4a6fa5', '#2a3f66', 2) + line('M-24 8 H24', '#f4c542', 4)));
B.push(at(885, lineY(885) - 3, path('M-12 0 h24 l-2 16 16 42 q-26 10 -52 0 l16 -42 Z', '#e78aa4', '#94455f', 2) + circ(-6, 36, 3, '#fff') + circ(8, 45, 3, '#fff') + circ(2, 28, 3, '#fff')));
B.push(towel(955, 46, 70, '#f4c542', '#c4503a'), sock(1006, '#f6efe0', '#8a7a68'));

// --- bicycles against the middle tree ---
function bike(x, y, c, s) {
  const w = (cx) => circ(cx, -26, 26, 'none', '#2f2a28', 5) + circ(cx, -26, 21, 'none', '#cfc9bc', 1.6) + line(`M${cx - 21} -26 h42 M${cx} -47 v42 M${cx - 15} -41 l30 30 M${cx - 15} -11 l30 -30`, '#cfc9bc', 1) + circ(cx, -26, 3.4, '#2f2a28');
  return shadow(x, y, 70 * s, 8 * s) + at(x, y, w(-42) + w(42) + line('M-42 -26 L-8 -26 L-20 -60 L-42 -26 M-20 -60 L24 -58 L-8 -26 L24 -58 L42 -26 M-20 -60 l-4 -12 M24 -58 l-4 -18 q10 -6 18 0', c, 5) + path('M-34 -73 h18 q4 4 -2 6 h-14 Z', '#5a3a26'), s);
}
B.push(bike(1000, 508, '#c4503a', 0.95), basket(962, 450, 46, 26));
B.push(bike(905, 472, '#4a6fa5', 0.66));

// --- a handcart with blankets and a bucket, and a little windbreak ---
B.push(shadow(722, 522, 72, 9));
B.push(line('M668 494 L630 470 M626 464 l10 12', '#4a5054', 5));
B.push(rect(694, 456, 34, 22, '#6fa39a', '#2f5a50', 2, 8) + rect(726, 462, 40, 16, '#e78aa4', '#94455f', 2, 7) + path('M754 450 h24 l-4 26 h-16 Z', '#f4c542', '#9a6a14', 2) + line('M754 450 q12 -16 24 0', '#9a6a14', 2.5));
B.push(rect(664, 476, 120, 32, '#c4503a', '#6a2a1c', 2.5, 4) + line('M668 492 H780 M694 478 v28 M724 478 v28 M754 478 v28', '#e8806a', 2.5));
for (const cx of [684, 764]) B.push(circ(cx, 512, 13, '#2f2a28') + circ(cx, 512, 6, '#d8d2c4', '#6e6a60', 2));
for (let i = 0; i < 6; i++) B.push(rect(582 + i * 16, 440, 16, 34, i % 2 ? '#f6efe0' : '#5a7fa0', '#2f4a66', 1.5) + line(`M${582 + i * 16} 436 v44`, '#6e4a26', 3));

// --- the caravan ---
B.push(shadow(300, 578, 210, 18, 0.32));
B.push(line('M128 540 L96 556 L96 578', '#5a5a5e', 7) + circ(96, 556, 6, '#3a3a3e'));
B.push(path('M126 544 Q116 330 196 312 H420 Q470 322 468 420 V544 Q468 552 458 552 H138 Q126 552 126 544 Z', '#f3e6c6', '#7a6648', 3.5));
B.push(path('M122 448 H468 V544 Q468 552 458 552 H138 Q126 552 126 544 Z', '#8fbfb0', '#4f7f74', 3));
B.push(line('M124 448 H468', '#c4503a', 7) + line('M196 312 H420', '#fff7df', 5));
B.push(rect(250, 302, 60, 12, '#c9bd9e', '#7a6648', 2, 5));
// window with gingham curtains and a sill
B.push(rect(160, 350, 140, 80, '#6d5568', '#7a6648', 4, 18) + rect(167, 357, 126, 66, '#f6c886', null, 0, 12));
B.push(path('M167 360 h34 q-4 34 -34 52 Z M293 360 h-34 q4 34 34 52 Z', '#d9604a', '#8a3a2a', 1.5) + line('M175 362 v40 M186 362 v26 M285 362 v40 M274 362 v26 M168 374 h26 M168 388 h16 M266 374 h26 M278 388 h14', '#f6efe0', 2));
B.push(rect(154, 438, 154, 9, '#e9d9b4', '#7a6648', 2, 3));
B.push(mug(176, 438, '#e8743b'), tin(206, 438, '#6fa39a'), flower(286, 420, '#e78aa4', 1.2), path('M276 424 h20 l-3 14 h-14 Z', '#c4703a', '#7a3c1c', 1.8));
// open door: dark, warm inside with a shelf, a coat and a little rug
B.push(rect(322, 340, 100, 208, '#4a3428', '#7a6648', 5, 14));
B.push(rect(328, 346, 88, 196, '#6a4a34', null, 0, 10) + glow(372, 372, 52));
B.push(rect(330, 448, 84, 7, '#b1844f', '#3e2a18', 1.5) + rect(330, 500, 84, 7, '#b1844f', '#3e2a18', 1.5));
B.push(paperCup(402, 448, '#c4503a'), tin(342, 448, '#e8b04a'), book(398, 500, 26, '#4a6fa5'), book(396, 491, 22, '#c4503a'), pan(352, 500, 34, '#8a8f94', '#3f4448'), line('M372 346 V360', '#3e2a18', 2), ell(372, 366, 14, 8, '#ffe9a8', '#8a6a2a', 1.5));
B.push(boot(344, 540, '#5f7a3a'), boot(403, 540, '#d9a03a', -1));
B.push(path('M422 344 L452 356 V540 L422 548 Z', '#f3e6c6', '#7a6648', 3) + circ(437, 392, 12, '#f6c886', '#7a6648', 3) + rect(427, 440, 6, 14, '#8a8f94'));
B.push(rect(336, 550, 76, 10, '#9aa0a4', '#4a5054', 2, 2) + rect(344, 562, 60, 9, '#9aa0a4', '#4a5054', 2, 2));
// wheel and lamp
B.push(circ(236, 548, 32, '#2f2a28') + circ(236, 548, 17, '#d8d2c4', '#6e6a60', 3) + circ(236, 548, 5, '#6e6a60') + line('M196 546 a40 40 0 0 1 80 0', '#7a6648', 8));
B.push(rect(452, 462, 12, 20, '#e8743b', '#7a3c1c', 1.8, 3) + rect(140, 478, 14, 20, '#e8743b', '#7a3c1c', 1.8, 3));
// gas bottle and jerrycan
B.push(rect(148, 540, 32, 46, '#4a6fa5', '#2a3f66', 2.5, 9) + rect(156, 531, 16, 10, '#8a8f94', '#3f4448', 2) + rect(186, 556, 30, 34, '#f4efe4', '#8c806a', 2.5, 5) + rect(192, 549, 10, 8, '#c4503a'));
// awning with posts, then the table beneath it
B.push(line('M556 424 V584 M446 412 V560', '#8a8f94', 6) + line('M556 424 L610 590', '#efe6d0', 1.8) + tuft(610, 596, 0.8));
B.push(shadow(550, 590, 80, 10));
B.push(line('M486 528 L574 588 M574 528 L486 588', '#6e7478', 6) + path('M448 512 H626 L634 530 H442 Z', '#d9b47a', '#6e4a26', 2.5) + rect(442, 530, 192, 8, '#b1844f', '#6e4a26', 2));
B.push(plate(476, 522, '#4a6fa5', 22), bottle(520, 519, '#6f9a5a'), mug(548, 524, '#f4c542'), plate(590, 522, '#c4503a', 20), paperCup(614, 522, '#6fa39a'), lantern(505, 516, '#4a6fa5'));
{
  let a = '';
  for (let i = 0; i < 6; i++) {
    const x0 = 420 + i * 27, x1 = 436 + i * 29;
    a += path(`M${x0} 344 L${x0 + 27} 346 L${x1 + 29} 410 L${x1} 408 Z`, i % 2 ? '#f6efe0' : '#e8743b', '#8a4a24', 1.8);
    a += path(`M${x1} 408 L${x1 + 29} 410 q-5 17 -15 16 q-12 -1 -14 -18 Z`, i % 2 ? '#f6efe0' : '#e8743b', '#8a4a24', 1.8);
  }
  B.push(a);
}
// potted geraniums and a doormat
B.push(path('M322 574 H424 L436 596 H310 Z', '#a8763c', '#6d4a24', 2.5) + line('M330 580 h88 M324 589 h100', '#d9b47a', 2));
B.push(path('M446 578 h30 l-5 22 h-20 Z', '#c4703a', '#7a3c1c', 2), leaves(461, 570, 20, 10, 8, G), flower(453, 564, '#c4503a'), flower(470, 568, '#c4503a'), flower(462, 558, '#e05a4a'));

// --- cooking corner: crate table, gas burner, pans, hanging rail ---
B.push(shadow(628, 668, 108, 13));
B.push(rect(536, 596, 184, 14, '#c9995c', '#6e4a26', 2.5, 3) + line('M546 610 V668 M710 610 V668 M546 652 H710', '#6e4a26', 7));
B.push(rect(556, 620, 70, 46, '#b1844f', '#6e4a26', 2.5, 3) + line('M556 635 h70 M556 650 h70', '#6e4a26', 2));
B.push(line('M626 618 H704', '#6e7478', 4));
B.push(line('M680 618 v12', '#3f4448', 2) + circ(680, 645, 15, '#3f4448', '#22262a', 2) + line('M700 618 v10 M700 628 v34 M694 628 v12 M706 628 v12 M694 640 h12', '#8a8f94', 3));
B.push(rect(544, 582, 48, 14, '#4a6fa5', '#2a3f66', 2, 3), pan(568, 582, 52, '#c4503a', '#6a2a1c', true), pan(684, 596, 46, '#8a8f94', '#3f4448'));
B.push(tin(708, 596, '#e8743b'), bottle(624, 668, '#8a6a3a'), basket(664, 668, 50, 26), circ(650, 640, 8, '#d9604a', '#7a2a1c', 1.6), circ(668, 638, 9, '#e8a13a', '#8a5a1c', 1.6), circ(680, 642, 7, '#8fae4a', '#4f6d26', 1.6));
B.push(mug(530, 668, '#6fa39a'), rect(728, 632, 30, 36, '#c9d8dc', '#5a7078', 2.5, 6) + line('M734 632 q9 -14 18 0', '#5a7078', 3));

// --- badminton net and rackets leaning on the cooking crate ---
B.push(racket(522, 668, -20, '#4a6fa5'), racket(752, 670, 30, '#c4503a'));

// --- campfire ring, logs to sit on, wood pile ---
B.push(glow(800, 690, 130));
B.push(ell(800, 708, 62, 26, '#4a3a2c'));
for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283; B.push(stone(800 + Math.cos(a) * 68, 708 + Math.sin(a) * 30, 17, 11, pick(['#a29b8c', '#8d877a', '#b4ab98']))); }
B.push(line('M766 716 L828 696 M772 694 L832 718 M800 722 L796 694', '#5e3a20', 11) + line('M766 716 L828 696', '#8a5a30', 4));
B.push(live('flame', path('M772 708 Q760 678 782 660 Q780 678 794 684 Q786 650 808 628 Q806 658 824 674 Q834 684 836 668 Q848 700 822 712 Z', '#f07d2e', '#b4481c', 2)));
B.push(live('flame', path('M784 710 Q776 690 794 676 Q796 690 802 692 Q800 668 814 658 Q812 678 822 692 Q830 706 814 712 Z', '#fbb634'), 0.6));
B.push(live('flame', path('M794 710 Q788 700 800 688 Q802 698 808 694 Q818 706 808 712 Z', '#fff0a8'), 1.1));
for (let i = 0; i < 4; i++) B.push(live('smoke', circ(806 + i * 3, 600 - i * 6, 9 + i * 2, '#e9dcd6', null, 0, ' opacity="0.45"'), i * 1.5));
const log = (x, y, w) => shadow(x, y + 16, w * 0.62, 9) + rect(x - w / 2, y - 14, w, 30, '#8a6238', '#4a3220', 2.5, 13) + ell(x - w / 2 + 6, y + 1, 9, 14, '#d9b47a', '#4a3220', 2) + ell(x - w / 2 + 6, y + 1, 4, 7, 'none', '#8a6238', 1.5) + line(`M${x - w / 4} ${y - 7} h${w / 3} M${x} ${y + 6} h${w / 3}`, '#5e3f20', 2);
B.push(log(790, 808, 150), log(905, 732, 60));
B.push([[936, 716], [960, 716], [948, 698]].map(([x, y]) => circ(x, y, 12, '#d9b47a', '#4a3220', 3) + circ(x, y, 5, 'none', '#8a6238', 1.5)).join(''));

// --- folding chairs ---
function chair(x, y, c, d, c2) {
  let g = shadow(x, y + 58, 52, 9);
  g += line(`M${x - 34} ${y - 58} L${x - 30} ${y + 8} L${x + 30} ${y + 58} M${x + 34} ${y - 58} L${x + 30} ${y + 8} L${x - 30} ${y + 58}`, '#70767a', 6);
  g += path(`M${x - 36} ${y - 60} Q${x} ${y - 70} ${x + 36} ${y - 60} L${x + 32} ${y - 14} Q${x} ${y - 20} ${x - 32} ${y - 14} Z`, c, d, 2.5);
  g += line(`M${x - 17} ${y - 64} L${x - 15} ${y - 17} M${x + 17} ${y - 64} L${x + 15} ${y - 17}`, c2, 9);
  return g + path(`M${x - 38} ${y} Q${x} ${y - 8} ${x + 38} ${y} L${x + 42} ${y + 16} Q${x} ${y + 24} ${x - 42} ${y + 16} Z`, c, d, 2.5);
}
B.push(chair(655, 760, '#d9604a', '#7a2a1c', '#f4c542'), chair(940, 640, '#4f8a7a', '#27504a', '#e9d9b4'));

// --- picnic table with benches, cloth, plates and games ---
B.push(shadow(300, 866, 250, 20, 0.3));
B.push(line('M130 760 L96 868 M470 760 L506 868', '#6e4a26', 16));
B.push(rect(70, 838, 462, 12, '#c9995c', '#6e4a26', 2.5, 3));
B.push(path('M122 682 H486 L516 786 H88 Z', '#f6efe0', '#8a5a4a', 2.5));
for (let i = 0; i < 13; i++) if (i % 2 === 0) B.push(path(`M${122 + i * 28} 682 h28 L${88 + (i + 1) * 32.9} 786 h-32.9 Z`, '#e79a86', null, 0, ' opacity="0.6"'));
B.push(path('M122 706 H486 L492 728 H116 Z M104 752 H500 L508 774 H96 Z', '#d9604a', null, 0, ' opacity="0.3"'));
B.push(path('M88 786 H516 V808 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-18 12 -36 0 q-17 11 -32 0 Z', '#e79a86', '#8a5a4a', 2));
B.push(rect(64, 812, 74, 12, '#c9995c', '#6e4a26', 2.5, 3) + rect(470, 812, 74, 12, '#c9995c', '#6e4a26', 2.5, 3));
B.push(plate(160, 700, '#4a6fa5'), plate(236, 722, '#c4503a', 28), plate(322, 704, '#e8a13a', 27), plate(448, 700, '#6fa39a'), plate(196, 764, '#e78aa4', 22), plate(456, 768, '#4a6fa5', 22));
B.push(bottle(200, 712, '#d9a03a'), bottle(470, 728, '#6f9a5a'), mug(140, 734, '#c4503a'), mug(286, 710, '#4a6fa5'), mug(420, 718, '#e8743b'), paperCup(372, 704, '#c4503a'), paperCup(118, 778, '#4a6fa5'), tin(392, 700, '#d9604a'));
B.push(basket(252, 708, 44, 24), circ(240, 680, 9, '#e8a13a', '#8a5a1c', 1.6), circ(258, 678, 10, '#d9604a', '#7a2a1c', 1.6), line('M262 684 q14 -20 26 -14', '#e8c23a', 9));
// a board game with pawns, a pile of boxes, draughts
B.push(path('M292 736 H372 L380 778 H284 Z', '#f4e2b0', '#6e4a26', 2.5) + line('M296 746 H368 V768 H298 V754 H354 V761 H312', '#c4503a', 5, ' stroke-dasharray="7 5"'));
for (const [x, y, c] of [[304, 750, '#4a6fa5'], [340, 744, '#c4503a'], [356, 772, '#f4c542'], [322, 768, '#4f8a4a']]) B.push(path(`M${x - 5} ${y} L${x - 2} ${y - 11} H${x + 2} L${x + 5} ${y} Z`, c, '#2c241c', 1.2) + circ(x, y - 13, 4.5, c, '#2c241c', 1.2));
B.push(book(432, 750, 52, '#6d5a8a'), book(430, 741, 46, '#4f8a7a'));
B.push([[402, 772], [416, 766], [150, 760], [164, 772]].map(([x, y], i) => ell(x, y, 8, 4.5, i < 2 ? '#3a2c28' : '#c4503a', '#1c1410', 1.5)).join(''));
B.push(line('M214 736 l26 8', '#8a8f94', 3) + line('M222 770 l30 -6 m0 -4 l8 -2 m-8 6 l9 -1 m-9 -2 l9 -2', '#8a8f94', 2.4) + path('M300 724 l30 -6 4 8 -30 7 Z', '#d9a03a', '#6e4a26', 1.5));

// --- the open ridge tent ---
B.push(shadow(1260, 856, 240, 22, 0.3));
B.push(path('M1255 528 L1412 548 L1540 812 L1440 850 Z', '#c96a2a', '#7a3c18', 3.5));
B.push(path('M1070 850 L1255 528 L1440 850 Z', '#4a2e22', '#7a3c18', 3));
B.push(path('M1110 850 L1255 592 L1400 850 Z', '#6d4230') + glow(1256, 662, 74) + line('M1255 532 V792', '#8a6238', 7));
// inside: rear wall seam, air mattress, sleeping bag, pillow, clothes, crate
B.push(line('M1128 818 H1382 M1180 718 H1330', '#4a2e22', 3));
B.push(path('M1112 800 Q1112 788 1130 786 L1300 778 Q1316 782 1318 800 L1326 838 Q1326 846 1310 846 L1116 848 Q1104 846 1106 832 Z', '#4a6fa5', '#2a3f66', 3));
B.push(line('M1150 790 L1146 844 M1192 788 L1190 845 M1234 785 L1234 845 M1274 783 L1278 844', '#6f93c4', 3));
B.push(path('M1160 800 Q1200 782 1290 788 L1300 830 Q1230 842 1166 830 Z', '#c4503a', '#6a2a1c', 2.5) + line('M1170 812 Q1230 800 1294 808 M1174 824 Q1230 816 1296 820', '#f4c542', 3) + rect(1108, 784, 46, 24, '#f6efe0', '#8a7a68', 2, 11));
B.push(rect(1304, 776, 66, 36, '#c9995c', '#6e4a26', 2.5, 3) + line('M1304 788 h66 M1304 800 h66', '#6e4a26', 1.8));
B.push(mug(1352, 776, '#f4c542'), book(1322, 776, 30, '#4f8a7a'), paperCup(1186, 716, '#4a6fa5'));
B.push(line('M1180 716 L1196 660 M1242 716 L1226 640', '#efe6d0', 1.6), rect(1176, 716, 70, 7, '#b1844f', '#3e2a18', 1.5), tin(1220, 716, '#6fa39a'), basket(1295, 744, 44, 22));
B.push(line('M1133 740 Q1255 766 1377 740', '#efe6d0', 2) + sockLike(1185, 748, '#4f8a4a') + sockLike(1212, 750, '#e8a13a'));
function sockLike(x, y, c) { return path(`M${x - 5} ${y} h10 v18 q0 8 -9 8 q-10 0 -8 -7 q1 -4 7 -5 Z`, c, '#2c241c', 1.6); }
B.push(line('M1210 662 L1217 672', '#efe6d0', 1.8) + circ(1210, 662, 2.6, '#8a8f94'));
B.push(lantern(1282, 690, '#4f8a4a') + line('M1258 640 H1282 V652', '#5e3a20', 4));
// flaps tied back, ridge, canvas seams and guy ropes that end in grass
B.push(path('M1255 530 Q1200 700 1110 764 Q1130 790 1098 806 L1070 850 Z', '#e8843a', '#8a4318', 3));
B.push(path('M1255 530 Q1312 700 1400 764 Q1380 790 1412 806 L1440 850 Z', '#e8843a', '#8a4318', 3));
B.push(line('M1255 532 Q1215 660 1132 762 M1255 532 Q1300 660 1378 762', '#f4a45e', 3) + line('M1104 786 l24 -6 M1406 786 l-24 -6', '#f6efe0', 6));
B.push(line('M1340 600 L1470 826 M1070 850 H1440', '#8a4318', 2.5));
B.push(line('M1255 528 L1000 846 M1412 548 L1530 660 M1540 812 L1588 850', '#efe6d0', 2.2) + tuft(1000, 852, 1) + tuft(1588, 858, 0.9));
B.push(circ(1255, 526, 7, '#8a6238', '#4a3220', 2));
// things just outside the tent
B.push(boot(1462, 872, '#c4503a'), boot(1488, 878, '#c4503a'), rect(1036, 778, 42, 54, '#4f8a4a', '#27501c', 2.5, 12) + rect(1044, 796, 26, 24, '#6aa45a', '#27501c', 2, 6) + rect(1032, 764, 50, 18, '#e8b04a', '#8a5a1c', 2, 9));

// --- a picnic blanket with a guitar, and a football by the path ---
B.push(path('M1058 622 L1188 610 L1214 682 L1050 694 Z', '#5a7fa0', '#2f4a66', 2.5) + line('M1090 619 L1090 691 M1126 616 L1134 688 M1162 613 L1178 685 M1056 646 L1197 635 M1052 670 L1208 659', '#e9d9b4', 3, ' opacity="0.7"'));
B.push(at(1118, 650, path('M-44 0 Q-46 -24 -22 -24 Q-10 -23 -4 -13 Q6 -18 16 -14 Q28 0 16 14 Q6 18 -4 13 Q-10 23 -22 24 Q-46 24 -44 0 Z', '#d99a4e', '#6a3c14', 3) + circ(-8, 0, 8, '#3a2416') + rect(10, -4, 56, 8, '#7c5838', '#4a3220', 2) + rect(64, -8, 18, 16, '#4a3220', null, 0, 3) + line('M-30 -3 H68 M-30 3 H68', '#f6efe0', 1) + rect(-34, -9, 6, 18, '#4a3220'), 1, -14));
B.push(basket(1180, 668, 40, 22), book(1072, 684, 34, '#c4503a'), paperCup(1056, 660, '#4f8a4a'));
B.push(shadow(556, 858, 30, 6) + circ(556, 832, 27, '#f6f1e4', '#5a5248', 2.5) + path('M556 820 l11 8 -4 13 h-14 l-4 -13 Z', '#3a3430') + line('M556 820 v-15 M567 828 l15 -6 M563 841 l9 13 M549 841 l-9 13 M545 828 l-15 -6', '#5a5248', 2));

// --- sleeping dog ---
B.push(shadow(700, 926, 110, 17, 0.28));
B.push(path('M606 920 Q604 890 640 882 Q626 912 660 918 Z', '#c4853f', '#7a4c1c', 2.5));
B.push(live('breathe', path('M626 918 Q616 866 692 858 Q762 858 766 900 Q768 924 738 926 H646 Q630 928 626 918 Z', '#d99a4e', '#7a4c1c', 3) + path('M644 920 Q636 884 672 878 Q704 882 700 922 Z', '#c4853f', '#7a4c1c', 2)));
B.push(path('M722 894 Q734 868 766 874 Q796 878 800 900 Q818 902 816 914 Q810 928 776 926 Q730 930 722 894 Z', '#e3aa60', '#7a4c1c', 3));
B.push(path('M738 876 Q712 880 716 912 Q732 920 744 896 Z', '#a8682c', '#6a3c14', 2.5) + line('M766 898 q9 7 17 0', '#4a2c14', 2.6) + ell(812, 908, 7, 5.5, '#3a2416') + line('M790 918 q8 3 14 -1', '#7a4c1c', 2));
B.push(ell(756, 926, 22, 8, '#e3aa60', '#7a4c1c', 2.5) + ell(690, 926, 24, 8, '#d99a4e', '#7a4c1c', 2.5));
B.push(path('M826 914 h34 l-5 14 h-24 Z', '#4a6fa5', '#2a3f66', 2) + ell(843, 914, 17, 5, '#8a5a30', '#2a3f66', 2));

// --- hedgehog ---
{
  let spikes = 'M488 958';
  for (let i = 0; i <= 14; i++) { const a = Math.PI + (i / 14) * Math.PI, a2 = a - Math.PI / 28; spikes += ` L${n(522 + Math.cos(a2) * 34)} ${n(958 + Math.sin(a2) * 26)} L${n(522 + Math.cos(a) * 45)} ${n(958 + Math.sin(a) * 37)}`; }
  B.push(shadow(528, 962, 52, 8) + path(spikes + ' L556 960 Z', '#6e4e32', '#3e2a18', 2) + line('M502 944 l-5 -8 M516 938 l-1 -10 M532 938 l4 -9 M546 946 l7 -6 M510 950 l-6 -7 M528 950 l1 -9', '#c9a678', 2) +
    path('M540 934 Q556 938 576 954 Q566 964 544 962 Q536 948 540 934 Z', '#e0c296', '#6e4e32', 2) + circ(576, 954, 4.5, '#2c1c10') + circ(556, 946, 2.6, '#1c1008') + ell(510, 962, 7, 4, '#6e4e32') + ell(548, 963, 7, 4, '#6e4e32'));
}

// --- striped air mattress on the grass, beach ball, watering can, cool box ---
B.push(shadow(985, 958, 130, 14));
B.push(path('M886 898 Q884 884 902 884 L1066 890 Q1082 892 1082 906 L1088 944 Q1090 960 1070 960 L890 956 Q874 954 876 940 Z', '#f4c542', '#9a6a14', 3));
B.push(line('M918 887 L912 955 M956 888 L954 956 M996 890 L998 958 M1034 891 L1040 958', '#e8843a', 14) + rect(892, 890, 34, 62, '#ffd96a', '#9a6a14', 2, 13));
B.push(circ(1125, 912, 34, '#f6efe0', '#8a7a68', 2.5) + path('M1125 878 Q1092 895 1100 932 Q1112 905 1125 878 Z', '#d9604a') + path('M1125 878 Q1160 896 1152 930 Q1140 905 1125 878 Z', '#4a6fa5') + path('M1125 878 Q1112 915 1124 946 Q1140 915 1125 878 Z', '#f4c542') + circ(1125, 880, 5, '#f6efe0', '#8a7a68', 1.5));
B.push(shadow(1215, 960, 66, 9) + rect(1166, 902, 100, 58, '#4a8ab0', '#24506a', 3, 8) + rect(1160, 892, 112, 18, '#f4efe4', '#8c806a', 2.5, 7) + line('M1194 892 q22 -20 44 0', '#8c806a', 5) + rect(1204, 918, 24, 8, '#f4efe4'));
B.push(bottle(1292, 962, '#6f9a5a'), paperCup(1320, 962, '#e8743b'), at(1375, 935, path('M-26 -18 h46 v40 h-46 Z', '#6fa39a', '#2f5a50', 2.5) + line('M20 -8 l26 -18 M-18 -18 q10 -22 34 0', '#2f5a50', 5) + ell(48, -28, 7, 9, '#6fa39a', '#2f5a50', 2)));
B.push(boot(262, 916, '#4f8a4a'), boot(292, 920, '#4f8a4a'));
// a backpack leaning on the picnic table
B.push(shadow(62, 896, 46, 9) + rect(28, 812, 62, 82, '#c4503a', '#6a2a1c', 3, 20) + rect(38, 848, 42, 36, '#d9604a', '#6a2a1c', 2, 9) + line('M44 814 q15 -20 30 0', '#6a2a1c', 5) + rect(24, 800, 70, 20, '#4f8a7a', '#27504a', 2.5, 10));

// --- undergrowth: leaves, ferns, stones, flowers, twigs ---
for (const [x, y, rx] of [[20, 700, 55], [42, 955, 80], [160, 978, 90], [1565, 770, 60], [1540, 935, 85], [1410, 985, 90], [1040, 520, 45], [590, 420, 40]]) B.push(leaves(x, y, rx, rx * 0.5, Math.round(rx / 2.6), G, '#40602e'));
B.push(fernClump(30, 870, 92), fernClump(225, 988, 74, '#5a8a42'), fernClump(1575, 872, 100), fernClump(1455, 998, 76, '#5a8a42'), fernClump(1010, 432, 40), fernClump(30, 610, 58), fernClump(600, 1005, 52), fernClump(1085, 1005, 60, '#5a8a42'));
for (const [x, y, w] of [[120, 660, 26], [150, 672, 14], [345, 952, 18], [430, 975, 24], [1360, 872, 15], [1025, 965, 20], [858, 962, 24], [1490, 690, 20], [755, 530, 14], [650, 455, 12]]) B.push(stone(x, y, w, w * 0.6));
// stump in the bottom left corner
B.push(shadow(128, 942, 56, 10) + path('M86 892 L80 938 q48 16 96 0 L168 892 Z', '#7c5838', '#4a3220', 3) + ell(127, 892, 42, 15, '#d9b47a', '#4a3220', 3) + ell(127, 892, 26, 9, 'none', '#8a6238', 2) + ell(127, 892, 11, 4, 'none', '#8a6238', 2));

// fireflies, in empty patches only
for (const [x, y] of [[34, 500], [545, 242], [705, 258], [968, 262], [1140, 300], [1345, 262], [1250, 250], [850, 470]]) B.push(live('firefly', glow(x, y, 9) + circ(x, y, 2.4, '#fff6b0'), R() * 5));

// blossom that belongs to the branch: twigs first, then many small flowers among their leaves
B.push(branch('M1500 174 Q1470 158 1446 158 M1488 166 Q1486 182 1466 190', 3), branch('M1506 172 Q1530 146 1532 124 M1510 176 Q1530 190 1546 184', 3), branch('M1484 164 Q1466 140 1440 132', 3));
for (const [x, y] of [[1440, 132], [1448, 162], [1468, 188], [1532, 124], [1546, 180], [1496, 172]]) {
  B.push(leaves(x, y, 16, 10, 6, G));
  for (let i = 0; i < 6; i++) B.push(flower(x + r(-15, 15), y + r(-9, 9), i % 3 ? '#f6efe0' : '#f6c9cf', r(0.7, 0.95)));
}

// ================================================================
// COMPANY — real things that belong next to each hiding place
// ================================================================
const mushroom = (x, y, s = 1, c = '#a8682c') => at(x, y, path('M-5 0 L-4 -13 H4 L5 0 Z', '#efe2c4', '#8a6a42', 1.8) + path('M-15 -11 Q-13 -28 0 -28 Q13 -28 15 -11 Z', c, '#5a3414', 2), s);
const bark = (x, y, a) => at(x, y, path('M-20 -5 Q-4 -11 20 -6 L17 6 Q0 2 -19 7 Z', '#7c5838', '#4a3220', 2) + line('M-13 -1 H10 M-8 3 H6', '#5c3f26', 2), 1, a);
const flask = (x, y, c) => rect(x - 9, y - 36, 18, 36, c, '#27341f', 2, 5) + rect(x - 7, y - 45, 14, 10, '#cfd4d8', '#4a5054', 1.8, 3) + rect(x - 9, y - 22, 18, 5, '#f1e7cf');
const bedroll = (x, y, c, d) => rect(x - 22, y - 9, 44, 19, c, d, 2.2, 9) + ell(x - 17, y + 0.5, 5, 9.5, c, d, 2) + line(`M${x - 4} ${y - 9} v19 M${x + 10} ${y - 9} v19`, '#f1e7cf', 3);
const poles = (x, y, a) => at(x, y, [-8, 0, 8].map((d, i) => line(`M${-30 + i * 3} ${d} H${24 + i * 3}`, '#4a5054', 6) + line(`M${-30 + i * 3} ${d} H${24 + i * 3}`, '#c4cacf', 3)).join('') + rect(-6, -12, 8, 24, '#4f8a4a', '#27501c', 1.8, 2), 1, a);
const rope = (x, y) => ell(x, y, 20, 10, 'none', '#efe6d0', 3.4) + ell(x + 3, y - 2, 14, 7, 'none', '#efe6d0', 3) + ell(x - 2, y + 1, 8, 4, 'none', '#d9ceb0', 2.6) + line(`M${x + 19} ${y + 3} q14 4 20 -4`, '#efe6d0', 3);
const pouch = (x, y, c, d) => path(`M${x - 17} ${y} Q${x - 20} ${y - 22} ${x - 8} ${y - 22} H${x + 8} Q${x + 20} ${y - 22} ${x + 17} ${y} Z`, c, d, 2.2) + line(`M${x - 11} ${y - 17} H${x + 11}`, '#f1e7cf', 2) + line(`M${x + 8} ${y - 22} q8 -7 11 0`, d, 2);
const chopped = (x, y) => [[-15, 0], [11, 0], [-2, -19]].map(([dx, dy]) => circ(x + dx, y + dy, 12, '#d9b47a', '#4a3220', 3) + circ(x + dx, y + dy, 5, 'none', '#8a6238', 1.5)).join('');
const trowel = (x, y, a) => at(x, y, rect(-28, -4, 24, 9, '#c9955c', '#6a4420', 2, 4) + line('M-5 0 H4', '#59585e', 4) + path('M4 -10 L20 -8 L30 0 L20 8 L4 10 Z', '#8a8f94', '#3f4448', 2.2), 1, a);
const handBrush = (x, y, a) => at(x, y, rect(-28, -6, 52, 9, '#c9955c', '#6a4420', 2, 4) + line('M-4 4 v9 M2 4 v9 M8 4 v9 M14 4 v9 M20 4 v9', '#5a4030', 3), 1, a);
const towelFlat = (x, y, w, h, c, stripe) => path(`M${x - w / 2} ${y - h / 2} L${x + w / 2 - 6} ${y - h / 2 - 3} L${x + w / 2 + 6} ${y + h / 2} L${x - w / 2 - 4} ${y + h / 2 + 3} Z`, c, '#4a3a30', 2.2) + line(`M${x - w / 2 + 2} ${y - h / 4} H${x + w / 2 - 2} M${x - w / 2} ${y + h / 4} H${x + w / 2 + 2}`, stripe, 5);
const booklet = (x, y, a, c) => at(x, y, rect(-14, -19, 28, 38, '#f6efe0', '#6a6050', 2, 2) + rect(-9, -13, 18, 11, c) + line('M-8 5 H8 M-8 11 H4', '#8a8070', 2), 1, a);
const specCase = (x, y, c) => rect(x - 18, y - 8, 36, 16, c, '#1a1018', 2.2, 8) + line(`M${x - 18} ${y - 1} H${x + 18}`, '#1a1018', 1.5);
const rabbit = (x, y) => ell(x - 6, y - 38, 4.5, 13, '#c9a27a', '#6a4a2a', 2) + ell(x + 6, y - 38, 4.5, 13, '#c9a27a', '#6a4a2a', 2) + ell(x, y - 6, 13, 15, '#c9a27a', '#6a4a2a', 2.2) + circ(x, y - 23, 11, '#c9a27a', '#6a4a2a', 2.2) + circ(x - 4, y - 25, 1.8, '#2a1a10') + circ(x + 4, y - 25, 1.8, '#2a1a10') + ell(x, y - 19, 3, 2, '#e79a86') + rect(x - 11, y - 14, 22, 6, '#4a6fa5', '#2a3f66', 1.5, 2) + ell(x - 9, y + 8, 7, 5, '#c9a27a', '#6a4a2a', 2) + ell(x + 9, y + 8, 7, 5, '#c9a27a', '#6a4a2a', 2);
const bucket = (x, y, c, d) => line(`M${x - 13} ${y - 22} q13 -18 26 0`, d, 2.4) + path(`M${x - 14} ${y - 22} H${x + 14} L${x + 10} ${y} H${x - 10} Z`, c, d, 2.2) + ell(x, y - 22, 14, 4, '#3a2a20', d, 2);
const ball = (x, y, rr, c, d) => circ(x, y, rr, c, d, 2) + line(`M${x - rr} ${y} q${rr} ${-rr * 0.8} ${rr * 2} 0`, '#f6efe0', 2);
const carabiner = (x, y, a, c = '#e0b64c') => at(x, y, rect(-15, -9, 30, 18, 'none', '#6e5010', 7, 9) + rect(-15, -9, 30, 18, 'none', c, 3.6, 9) + line('M-2 -9 H9', '#f6efe0', 2.5), 1, a);
const hungPan = (x, y, c, d) => line(`M${x} ${y - 30} v14`, '#3a2c22', 5) + circ(x, y, 17, c, d, 2.5) + circ(x, y, 11, 'none', d, 1.5) + circ(x, y - 30, 3, '#8a8f94', '#3f4448', 1.5);
const roastStick = (x1, y1, x2, y2, food) => line(`M${x1} ${y1} L${x2} ${y2}`, '#4a2c16', 6) + line(`M${x1} ${y1} L${x2} ${y2}`, '#8a5a30', 3) +
  at(x2, y2, food === 'worst' ? rect(-15, -6, 30, 12, '#b9502f', '#6a2a1c', 2, 6) + line('M-6 -4 l4 8 M4 -4 l4 8', '#6a2a1c', 1.8) : ell(0, 0, 15, 9, '#d9a056', '#7a4c1c', 2) + line('M-8 -5 q3 5 0 10 M0 -8 q3 8 0 16 M8 -6 q3 6 0 12', '#8a5a24', 2), 1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);

// torch: a rolled mat and a thermos on the airbed
B.push(bedroll(1210, 772, '#4f8a4a', '#27501c'), flask(1304, 772, '#c4503a'));
// tent pegs: what else lies by a guy rope — spare poles and coiled line
B.push(poles(966, 868, -14), rope(1020, 892), poles(250, 648, 8), rope(352, 604), rope(1436, 966));
// mallet: brush and trowel by the tent, chopped firewood by the roots and the log
B.push(handBrush(1392, 884, -8), trowel(1416, 838, 24), chopped(186, 660), trowel(92, 668, 160), chopped(836, 786), bark(910, 808, 12));
// compass: a bucket on the bridge, a dial and a pan on the tree, the dog's toys
B.push(bucket(1248, 488, '#e8b04a', '#8a5a1c'));
B.push(line('M70 278 v10', '#3a2c22', 3) + circ(70, 302, 16, '#d9ad45', '#6e5010', 2.5) + circ(70, 302, 11, '#f6f0de') + line('M70 302 l6 -6', '#c4302a', 2.4), hungPan(58, 500, '#8a8f94', '#3f4448'), carabiner(56, 436, 92));
B.push(ball(908, 934, 12, '#c9d94a', '#6a7a1c'), line('M812 946 q20 -10 36 0 q12 8 26 -2', '#c4503a', 7) + circ(812, 946, 6, '#efe6d0', '#8a7a68', 1.5) + circ(874, 944, 6, '#efe6d0', '#8a7a68', 1.5));
// marshmallow: a sausage and a twist of bread roasting too
B.push(roastStick(900, 740, 846, 668, 'worst'), roastStick(722, 750, 752, 690, 'brood'));
// frisbee: a rolled tarp and a roof hatch; a heap of beach toys by the path
B.push(rect(196, 300, 74, 15, '#c4503a', '#6a2a1c', 2, 7), line('M212 300 v15 M252 300 v15', '#f1e7cf', 3), rect(408, 300, 36, 12, '#cfd8dc', '#5a7078', 2, 4));
B.push(bucket(842, 990, '#d9503c', '#7a1c18'), trowel(712, 978, -30), ball(876, 974, 15, '#4a6fa5', '#2a3f66'));
// shuttlecock: a racket in the grass, small daisies round the chair
B.push(racket(352, 978, 74, '#c4503a'));
for (const [x, y] of [[878, 668], [866, 634], [964, 700], [992, 660], [450, 978], [382, 926]]) B.push(flower(x, y, '#f6efe0', 1.1));
// toilet roll: its own stick by the stream, with a washbowl and soap; a second wash place near the dog
B.push(shadow(1064, 578, 22, 6) + line('M1062 576 V524', '#5e3a20', 9) + line('M1062 539 H1098', '#5e3a20', 6) + tuft(1062, 582, 0.8));
B.push(ell(1124, 570, 24, 9, '#f4efe4', '#8c806a', 2.5) + ell(1124, 567, 17, 5, '#9ac4dc') + pouch(1030, 578, '#4a6fa5', '#2a3f66'));
B.push(towelFlat(566, 886, 48, 22, '#f6efe0', '#6fa39a'), rect(552, 874, 20, 11, '#e8b4c0', '#94455f', 1.8, 5), mug(636, 882, '#f6efe0', '#6a6050'));
// toothbrush: toiletry bag and paste at the tent door
B.push(pouch(1318, 846, '#48a8d8', '#1f5a80'), rect(1388, 840, 34, 11, '#f6efe0', '#5a7a90', 2, 4), rect(1420, 841, 6, 9, '#48a8d8', '#1f5a80', 1.5));
// keys: brass clips on the bench and the tent shelf
B.push(carabiner(460, 820, 4), carabiner(1190, 708, -6));
// scissors: kitchen things on the right tree
B.push(line('M1520 596 H1572', '#3f4448', 5), line('M1530 598 v8 M1530 606 L1520 652 M1530 606 L1542 652', '#8a8f94', 4), line('M1520 632 v20 M1542 632 v20', '#c4503a', 7), hungPan(1556, 640, '#c4503a', '#6a2a1c'));
// sunglasses: a towel over the chair, book and case; beach things on the airbed
B.push(path('M620 694 Q655 686 690 694 L692 716 Q655 708 618 716 Z', '#4a6fa5', '#2a3f66', 2), book(628, 788, 34, '#6d5a8a'), specCase(688, 778, '#3a3448'));
B.push(towelFlat(968, 930, 58, 34, '#6fa39a', '#f6efe0'), book(962, 932, 36, '#c4503a'), specCase(1058, 944, '#3a3448'));
// playing card: puzzle books on a blanket and on the airbed
B.push(towelFlat(350, 634, 150, 50, '#5a7fa0', '#e9d9b4'), booklet(346, 640, -14, '#c4503a'), booklet(428, 628, 20, '#4f8a4a'), booklet(1176, 834, 76, '#e8a13a'), booklet(1262, 828, -64, '#4a6fa5'));
// dice: travel games set out on the grass and the far bank
B.push(path('M732 772 h46 l6 26 h-58 Z', '#f4e2b0', '#6e4a26', 2.2) + line('M738 780 h34 M736 790 h40', '#c4503a', 4, ' stroke-dasharray="6 5"'), rect(656, 796, 26, 14, '#4f8a7a', '#27504a', 2, 3));
B.push(circ(746, 770, 4.5, '#4a6fa5', '#1a2840', 1.5) + circ(766, 772, 4.5, '#c4503a', '#6a2a1c', 1.5), path('M1406 490 h44 l6 20 h-56 Z', '#f4e2b0', '#6e4a26', 2.2) + line('M1412 497 h32 M1410 504 h38', '#4a6fa5', 4, ' stroke-dasharray="6 5"'), mug(1352, 502, '#f6efe0', '#6a6050'));
// clothes peg: the laundry basket
B.push(shadow(36, 752, 44, 8), path('M6 724 q14 -22 30 -8 q18 -16 32 4 Z', '#f6efe0', '#8a7a68', 2), path('M20 720 q10 -18 26 -2 Z', '#e78aa4', '#94455f', 2), basket(38, 750, 60, 30));
// spoon: a plate and a mug set down on the log
B.push(plate(832, 798, '#4a6fa5', 17), mug(724, 806, '#c4503a'));
// forest floor: mushrooms, bark and berries
for (const [x, y, s, c] of [[96, 920, 0.9], [116, 932, 0.65], [296, 950, 1], [386, 934, 0.7, '#8a5630'], [1534, 716, 0.9], [1512, 724, 0.65, '#8a5630'], [152, 664, 0.6], [1588, 742, 0.7], [20, 940, 0.8, '#8a5630']]) B.push(mushroom(x, y, s, c));
B.push(bark(398, 916, -16), bark(300, 916, 20), bark(1550, 748, -20), bark(30, 876, 14));
// soft toys for company: a rabbit in the tent and one on the airbed
B.push(rabbit(1178, 764), ell(1216, 778, 18, 11, '#b9783c', '#5a3414', 2), rabbit(976, 894));

// ================================================================
// HIDDEN OBJECTS (drawn around the origin)
// ================================================================
const S = (d, fill, stroke, sw = 2.5) => path(d, fill, stroke, sw);
const art = {
  zaklamp: rect(-28, -10, 38, 20, '#4a8a5a', '#1f4a2c', 2.5, 4) + S('M8 -11 L22 -17 V17 L8 11 Z', '#4a8a5a', '#1f4a2c') + rect(21, -18, 8, 36, '#cfd4d8', '#4a5054', 2.5, 3) + ell(28, 0, 3.5, 14, '#ffe9a0', '#9a7a20', 1.5) + rect(-33, -11, 7, 22, '#cfd4d8', '#4a5054', 2, 2) + rect(-14, -14, 12, 6, '#e8743b', '#7a3c1c', 1.8, 2) + line('M-22 -4 v10 M-17 -4 v10 M-12 -4 v10', '#1f4a2c', 2),
  tentharing: line('M-30 0 H22 q12 0 12 -10 q0 -9 -10 -8 q-6 1 -6 7', '#4a5054', 11) + line('M-30 0 H22 q12 0 12 -10 q0 -9 -10 -8 q-6 1 -6 7', '#d3d8dc', 6) + S('M-30 -4 L-42 0 L-30 4 Z', '#d3d8dc', '#4a5054'),
  hamer: rect(-5, -12, 10, 44, '#c9955c', '#6a4420', 2.5, 4) + rect(-6, 18, 12, 15, '#c4503a', '#6a2a1c', 2, 4) + rect(-23, -30, 46, 24, '#59585e', '#232228', 3, 6) + rect(-26, -28, 7, 20, '#6e6d74', '#232228', 2, 2) + rect(19, -28, 7, 20, '#6e6d74', '#232228', 2, 2) + line('M-14 -24 H12', '#8a8990', 2.5),
  lucifers: rect(-22, -14, 38, 28, '#e8b04a', '#7a5214', 2.5, 2) + rect(-17, -9, 28, 18, '#c4503a', '#6a2a1c', 1.5, 2) + S('M-3 6 q-7 -5 0 -13 q0 5 3 5 q6 3 2 8 Z', '#ffd24a', '#e8743b', 1) + rect(-22, 10, 38, 4, '#5a4030') + rect(16, -10, 10, 20, '#d9b47a', '#6a4420', 1.8) + line('M17 -5 h16 M17 1 h18 M17 7 h13', '#e9c890', 3.4) + circ(34, -5, 3.6, '#c4302a') + circ(36, 1, 3.6, '#c4302a') + circ(31, 7, 3.6, '#c4302a'),
  kompas: circ(0, -22, 6, 'none', '#8a6a20', 4) + circ(0, 2, 23, '#d9ad45', '#6e5010', 3) + circ(0, 2, 17, '#f6f0de', '#8a6a20', 2) + S('M0 -13 L5 2 H-5 Z', '#c4302a', '#7a1c18', 1) + S('M0 17 L5 2 H-5 Z', '#33486a', '#1a2840', 1) + circ(0, 2, 2.6, '#d9ad45', '#6e5010', 1) + line('M-15 2 h4 M11 2 h4', '#4a3a20', 2),
  marshmallow: line('M-38 16 L4 -2', '#4a2c16', 6) + line('M-38 16 L4 -2', '#8a5a30', 3) + at(14, -7, rect(-14, -13, 29, 26, '#fbe6e4', '#b0707c', 2.5, 9) + ell(12, 0, 4, 11, '#f6c9cf', '#b0707c', 1.5) + S('M-10 -10 q8 4 14 0 q-2 8 -12 5 Z', '#d99a5a', '#d99a5a', 1), 1, -23),
  frisbee: ell(0, 4, 32, 15, '#a8322a', '#5e1a14', 2.5) + ell(0, -1, 32, 14, '#e0503c', '#5e1a14', 2.5) + ell(0, -2, 23, 9.5, 'none', '#f8d0b8', 2.5) + ell(0, -3, 14, 5.6, 'none', '#f8d0b8', 2) + ell(0, -3, 5, 2.2, '#f4c542'),
  shuttle: S('M-6 8 L-22 -22 Q-11 -30 0 -24 Q11 -30 22 -22 L6 8 Z', '#fdfaf2', '#8a806c') + line('M0 -24 V8 M-11 -25 L-3 8 M11 -25 L3 8 M-16 -10 Q0 -4 16 -10', '#a89e88', 1.8) + S('M-9 8 H9 Q11 22 0 23 Q-11 22 -9 8 Z', '#d9b47a', '#6a4420') + rect(-9, 6, 18, 5, '#4f8a4a', '#27501c', 1.2),
  wcrol: S('M-18 -14 V16 Q0 28 18 16 V-14 Z', '#fbf8f0', '#8a8272') + ell(0, -14, 18, 8, '#fbf8f0', '#8a8272', 2.5) + ell(0, -14, 7, 3.2, '#b08a58', '#5e4424', 2) + S('M10 -8 V21 L24 27 L25 3 Q20 -6 10 -8 Z', '#fbf8f0', '#8a8272', 2) + line('M13 12 l10 5 M-14 0 Q-4 5 6 5', '#cfc6b2', 1.6),
  tandenborstel: line('M-32 6 Q-8 4 6 -2 L30 -2', '#1f5a80', 11) + line('M-32 6 Q-8 4 6 -2 L30 -2', '#48a8d8', 6) + rect(14, -15, 19, 11, '#fdfdfd', '#5a7a90', 1.8, 2) + line('M19 -14 v9 M24 -14 v9 M29 -14 v9', '#9ac4dc', 1.6) + line('M-22 5 l12 -2', '#f6efe0', 2.6),
  sleutel: circ(-17, 0, 12, 'none', '#6e5010', 9) + circ(-17, 0, 12, 'none', '#e0b64c', 5) + S('M-6 -3.5 H30 V11 H24 V5 H19 V11 H13 V3.5 H-6 Z', '#e0b64c', '#6e5010', 2.2),
  schaar: line('M-10 8 L30 -13 M-10 -8 L30 13', '#4a5054', 8) + line('M-10 8 L30 -13 M-10 -8 L30 13', '#dce2e6', 4) + ell(-19, -12, 11, 9, 'none', '#7a1c18', 8) + ell(-19, -12, 11, 9, 'none', '#d9503c', 4.5) + ell(-19, 12, 11, 9, 'none', '#7a1c18', 8) + ell(-19, 12, 11, 9, 'none', '#d9503c', 4.5) + circ(6, 0, 3, '#4a5054'),
  zonnebril: line('M-30 -6 l-4 -10 M30 -6 l4 -10', '#2a1c20', 4) + S('M-31 -8 H-4 Q-3 14 -18 13 Q-31 11 -31 -8 Z', '#3a3448', '#1a1018', 3.5) + S('M31 -8 H4 Q3 14 18 13 Q31 11 31 -8 Z', '#3a3448', '#1a1018', 3.5) + line('M-4 -6 q4 -5 8 0', '#1a1018', 3.5) + line('M-25 -3 l8 -1 M10 -3 l8 -1', '#b8b0d8', 3),
  speelkaart: rect(-17, -25, 34, 50, '#fdfaf2', '#6a6050', 2.5, 4) + S('M0 14 L-10 2 Q-13 -8 -5 -8 Q0 -8 0 -3 Q0 -8 5 -8 Q13 -8 10 2 Z', '#cc332a', '#8a1c18', 1) + S('M-11 -21 l3 5 -3 5 -3 -5 Z M11 11 l3 5 -3 5 -3 -5 Z', '#cc332a', '#cc332a', 0.8),
  dobbelsteen: S('M-18 -10 L-7 -20 H21 L11 -10 Z', '#ffffff', '#4a4438') + S('M11 -10 L21 -20 V8 L11 18 Z', '#d8d0c0', '#4a4438') + rect(-18, -10, 29, 28, '#f6f0e2', '#4a4438', 2.5, 4) + [[-11, -3], [4, -3], [-3.5, 4], [-11, 11], [4, 11]].map(([x, y]) => circ(x, y, 3.2, '#22201c')).join('') + circ(3, -15, 2.6, '#22201c') + circ(16, -5, 2.4, '#22201c') + circ(16, 6, 2.4, '#22201c'),
  wasknijper: S('M-8 -30 L-2 -30 L-1 28 L-9 28 Z', '#dcae6c', '#6a4420') + S('M8 -30 L2 -30 L1 28 L9 28 Z', '#c9965a', '#6a4420') + circ(0, -4, 6, 'none', '#59616a', 3) + line('M-6 -4 H-9 M6 -4 H9', '#59616a', 3),
  lepel: line('M-6 1 L30 8', '#4a5054', 9) + line('M-6 1 L30 8', '#d8dee2', 5) + ell(-18, -1, 15, 11, '#d8dee2', '#4a5054', 2.5) + ell(-19, -1, 9, 6, '#aab4bc') + line('M-25 -4 q5 -4 11 -2', '#fff', 2),
  slak: S('M-28 14 Q-20 6 4 8 L14 -4 Q18 -12 24 -8 Q30 -2 24 6 Q22 16 12 16 H-24 Q-30 17 -28 14 Z', '#b9c46a', '#5c6a24') + line('M19 -9 l-2 -12 M25 -7 l7 -10', '#5c6a24', 3) + circ(17, -22, 3, '#3a4416') + circ(33, -18, 3, '#3a4416') + circ(-6, -3, 16, '#c97f3c', '#6e3c14', 2.8) + line('M-6 -3 q5 -1 4 4 q-3 7 -10 2 q-6 -8 2 -13 q11 -5 14 6', '#6e3c14', 2.5),
  dennenappel: S('M0 -28 Q20 -18 20 4 Q18 24 0 28 Q-18 24 -20 4 Q-20 -18 0 -28 Z', '#8a5630', '#3e2410') + line('M-12 -16 q6 6 12 0 q6 6 12 0 M-18 -4 q6 7 12 0 q6 7 12 0 q6 7 12 0 M-18 9 q6 7 12 0 q6 7 12 0 q6 7 12 0 M-11 20 q5 6 11 0 q6 6 11 0', '#3e2410', 2.6) + line('M-9 -14 l3 2 M3 -2 l3 3 M-9 11 l3 3', '#c9955c', 3) + line('M0 -28 v-6', '#3e2410', 4),
  teddybeer: circ(-15, -26, 7.5, '#c08648', '#6a4018') + circ(15, -26, 7.5, '#c08648', '#6a4018') + ell(-19, 6, 7, 11, '#c08648', '#6a4018', 2.5) + ell(19, 6, 7, 11, '#c08648', '#6a4018', 2.5) + ell(0, 10, 17, 18, '#c08648', '#6a4018', 2.5) + ell(0, 13, 9, 10, '#e6c592') + ell(-13, 26, 10, 8, '#c08648', '#6a4018', 2.5) + ell(13, 26, 10, 8, '#c08648', '#6a4018', 2.5) + circ(0, -15, 17, '#c08648', '#6a4018', 2.5) + ell(0, -9, 8, 6.5, '#e6c592') + circ(-6.5, -18, 2.6, '#1c1008') + circ(6.5, -18, 2.6, '#1c1008') + ell(0, -11, 3.2, 2.4, '#3a2010') + S('M0 -1 l-9 -4 v9 Z M0 -1 l9 -4 v9 Z', '#4f8a4a', '#27501c', 1.5),
};

// [id, name, scale, [x, y, rotate], [x, y, rotate], [x, y, rotate]]
const PLACES = [
  ['zaklamp', 'Zaklamp', 0.72, [598, 506, -4], [1268, 778, -12], [232, 958, 14]],
  ['tentharing', 'Tentharing', 0.72, [1022, 868, -18], [296, 612, 12], [1490, 962, -34]],
  ['hamer', 'Hamer', 0.74, [1436, 862, 58], [136, 642, -28], [872, 790, 74]],
  ['lucifers', 'Lucifers', 0.66, [588, 590, 0], [414, 758, -10], [1340, 768, 6]],
  ['kompas', 'Kompas', 0.66, [1291, 505, 14], [70, 352, 0], [868, 932, -12]],
  ['marshmallow', 'Marshmallow', 0.72, [884, 684, -12], [236, 716, 16], [1056, 978, -6]],
  ['frisbee', 'Frisbee', 0.74, [372, 300, -3], [324, 700, 6], [772, 966, -12]],
  ['shuttle', 'Shuttle', 0.66, [1496, 150, 150], [414, 952, 104], [910, 628, -100]],
  ['wcrol', 'Wc-rol', 0.66, [1084, 539, 0], [371, 435, 0], [604, 874, 8]],
  ['tandenborstel', 'Tandenborstel', 0.7, [546, 504, -64], [240, 432, -4], [1362, 838, -22]],
  ['sleutel', 'Sleutel', 0.66, [88, 430, 96], [1217, 690, 90], [502, 808, -8]],
  ['schaar', 'Schaar', 0.66, [182, 735, 24], [646, 637, 94], [1545, 560, 82]],
  ['zonnebril', 'Zonnebril', 0.7, [652, 762, -5], [962, 418, 8], [1036, 908, 18]],
  ['speelkaart', 'Speelkaart', 0.62, [394, 728, 64], [1222, 832, -72], [388, 626, 24]],
  ['dobbelsteen', 'Dobbelsteen', 0.62, [270, 766, -8], [702, 788, 14], [1384, 484, 6]],
  ['wasknijper', 'Wasknijper', 0.68, [640, 318, -6], [1032, 297, 8], [76, 744, 66]],
  ['lepel', 'Lepel', 0.66, [650, 592, 6], [128, 765, -36], [776, 800, -10]],
  ['slak', 'Slak', 0.68, [54, 912, -8], [1190, 496, 0], [466, 384, -84]],
  ['dennenappel', 'Dennenappel', 0.6, [344, 934, 68], [1570, 712, -24], [1136, 252, 6]],
  ['teddybeer', 'Teddybeer', 0.74, [1134, 762, -8], [378, 522, 0], [926, 892, 10]],
];
const objects = PLACES.map(([id, name, scale, a, b, c]) => {
  const q = ([x, y, rotate]) => ({ x, y, scale, rotate });
  return { id, name, svg: art[id], ...q(a), spots: [q(b), q(c)] };
});

// ================================================================
// FOREGROUND — leaves, grass and canvas that tuck things in
// ================================================================
const F = [];
const leafBit = (x, y, rx, a, c = '#6c9446') => `<g transform="translate(${x} ${y}) rotate(${a})">${path(`M${-rx} 0 Q0 ${-rx * 0.7} ${rx} 0 Q0 ${rx * 0.7} ${-rx} 0 Z`, c, '#36551f', 1.8)}${line(`M${-rx} 0 H${rx * 0.6}`, '#36551f', 1.2)}</g>`;
// grass tufts over the lower edge of things lying on the ground
for (const [x, y, s] of [[244, 978, 0.8], [1008, 884, 0.8], [308, 624, 0.7], [1506, 976, 0.75], [1420, 884, 0.8], [118, 660, 0.8], [858, 946, 0.7], [1040, 993, 0.6], [430, 966, 0.7], [60, 758, 0.8], [1578, 700, 0.7], [378, 640, 0.6], [616, 892, 0.7], [1362, 852, 0.5]]) F.push(tuft(x, y, s, '#5c7f3a'));
// leaves
F.push(leafBit(1486, 165, 20, 24), leafBit(1516, 166, 17, -30, '#5f8542'), leafBit(1124, 266, 16, 20, '#5f8542'), leafBit(44, 930, 24, -18), leafBit(470, 402, 15, -40),
  leafBit(94, 318, 17, 36), leafBit(1568, 540, 16, -50, '#5f8542'), leafBit(328, 946, 17, 30, '#8fae4a'));
// a fern frond from each lower corner, and across the stump side
F.push(fern(-6, 1006, 120, 40, '#3f6a30'), fern(1606, 1006, 130, -44, '#3f6a30'), fern(1612, 905, 90, -70, '#3f6a30'));
for (const [x, y, s2] of [[886, 640, 0.5], [712, 800, 0.55], [1392, 496, 0.55], [1044, 918, 0.5], [780, 978, 0.6], [1292, 518, 0.45], [396, 640, 0.45]]) F.push(tuft(x, y, s2, '#5c7f3a'));
F.push(leafBit(668, 772, 14, -24, '#c9a046'), leafBit(1553, 574, 14, 30, '#5f8542'), leafBit(62, 366, 13, -34), leafBit(360, 308, 12, 18, '#c9a046'));
// cloth, canvas and crate edges
F.push(path('M338 532 q16 -8 30 2 q14 8 30 -2 q8 4 14 2 V548 H338 Z', '#c4503a', '#6a2a1c', 1.8));
F.push(path('M1096 776 Q1118 770 1124 800 L1100 812 Z', '#e8843a', '#8a4318', 2));
F.push(line('M936 436 H988', '#cf9c5c', 6));

// ---------------- ambient animation ----------------
const style = `@media (prefers-reduced-motion: no-preference){
.${ID}-flame{animation:${ID}-flame 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.${ID}-smoke{animation:${ID}-smoke 6s ease-in-out infinite}
.${ID}-twinkle{animation:${ID}-twinkle 3.4s ease-in-out infinite}
.${ID}-ripple{animation:${ID}-ripple 4.6s ease-in-out infinite}
.${ID}-breathe{animation:${ID}-breathe 4.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.${ID}-cloud{animation:${ID}-cloud 16s ease-in-out infinite alternate}
.${ID}-firefly{animation:${ID}-firefly 5.5s ease-in-out infinite}
@keyframes ${ID}-flame{0%,100%{transform:scale(1,1)}35%{transform:scale(.93,1.09)}70%{transform:scale(1.04,.93)}}
@keyframes ${ID}-smoke{0%{transform:translate(0,14px);opacity:0}40%{opacity:1}100%{transform:translate(14px,-30px);opacity:0}}
@keyframes ${ID}-twinkle{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes ${ID}-ripple{0%,100%{transform:translate(-5px,0);opacity:.35}50%{transform:translate(6px,0);opacity:1}}
@keyframes ${ID}-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,1.05)}}
@keyframes ${ID}-cloud{from{transform:translateX(-22px)}to{transform:translateX(26px)}}
@keyframes ${ID}-firefly{0%,100%{transform:translate(0,0);opacity:.2}30%{transform:translate(9px,-10px);opacity:1}65%{transform:translate(-8px,-4px);opacity:.6}}
}`;

export default {
  id: ID,
  title: 'De Camping',
  subtitle: 'Zomeravond tussen de tenten aan de bosrand.',
  thumbColor: '#e8843a',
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
      { x: 1560, y: 232, scale: 0.6, rotate: 0, flip: true },
      { x: 214, y: 292, scale: 0.6, rotate: 0, flip: false },
      { x: 848, y: 281, scale: 0.55, rotate: 0, flip: false },
    ],
  },
};
