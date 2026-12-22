// De Kinderkamer — a gloriously messy bedroom seen almost from above, on a golden December evening.
//
// Unlike the wall-and-shelves rooms this one is a floor map: a thin band of wallpaper at the top and
// the sides, the furniture standing around the edges (top faces plus a short front face) and the whole
// middle covered by a play rug with roads. The mess on the floor is the camouflage.
//
// Layout: window, drawings and fairy lights on the wall → bunk bed (top left) → craft desk → burst
// toy chest → sheet tent (top right) → play rug (middle) → dressing-up pile (left) → low cupboard
// with goldfish and globe (right) → guinea-pig cage, cushion train and book stacks (front).
//
// Never draw a second one of any hidden kind: no other scissors, keys, spectacles, pencils (the wax
// crayons are blunt and wrapped), rulers, spoons, coins, clocks, paperclips, marbles, dice (blocks
// carry shapes, never dots), yo-yos, spinning tops, robots, dinosaurs, bears, paper planes, wands,
// puzzle pieces or crowns — also not on the drawings.

const ID = 'slaapkamer';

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
const live = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const at = (x, y, inner, rot = 0, s = 1) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const line = (d, col, sw = 2, extra = '') => path(d, 'none', col, sw, extra);
const shadow = (x, y, rx, ry, o = 0.18) => ell(x, y, rx, ry, '#3a2318', null, 0, ` opacity="${o}"`);

// palette: fill + darker outline of the same hue
const BLUE = ['#7ec3e6', '#3d7fa6'], YEL = ['#ffd257', '#b98716'], RED = ['#cf3f5f', '#832039'],
  MINT = ['#9ddcc4', '#4f9a80'], WOOD = ['#c8925a', '#7e5128'], CREAM = ['#fbf2dd', '#bda97f'],
  PURP = ['#a58ad0', '#66508f'], ORA = ['#f0914a', '#a85420'], NAVY = ['#4a6aa8', '#2b406c'],
  GRN = ['#6fb35c', '#3d7434'], PINK = ['#f2a1b5', '#b35d74'];
const TOYS = [BLUE, YEL, RED, MINT, PURP, ORA, NAVY, GRN, PINK];

// ================================================================
// CLUTTER HELPERS (all lying on the floor unless noted)
// ================================================================
// wax crayon: blunt cone, paper wrapper — deliberately unlike the pencil
function crayon(x, y, rot, [c, d], len = 40) {
  const h = len / 2;
  return at(x, y, rect(-h, -5, len - 8, 10, c, d, 1.6, 3) + path(`M${h - 8} -5 L${h} -2 V2 L${h - 8} 5 Z`, c, d, 1.6) +
    rect(-h + 6, -5, len - 22, 10, CREAM[0], d, 1.2) + line(`M${-h + 10} -5 V5 M${h - 20} -5 V5`, c, 2.4), rot);
}
// building block, top face + front face, a simple shape printed on top
function block(x, y, rot, [c, d], s = 28, mark = ri(0, 2)) {
  const h = s / 2;
  let g = rect(-h + 3, -h + 5, s, s, '#3a2318', null, 0, 4, ' opacity="0.2"') + rect(-h, -h + 5, s, s, d, d, 1.6, 4) + rect(-h, -h, s, s, c, d, 1.8, 4) +
    rect(-h + 4, -h + 4, s - 8, s - 8, CREAM[0], null, 0, 3);
  if (mark === 0) g += path(`M0 ${-h + 8} L${h - 8} ${h - 8} H${-h + 8} Z`, c);
  else if (mark === 1) g += circ(0, 0, h - 8, 'none', c, 3.5);
  else g += rect(-s * 0.18, -s * 0.18, s * 0.36, s * 0.36, c);
  return at(x, y, g, rot);
}
function cylinderBlock(x, y, [c, d]) {
  return shadow(x + 3, y + 8, 15, 9) + path(`M${x - 13} ${y - 8} V${y + 6} A13 8 0 0 0 ${x + 13} ${y + 6} V${y - 8}`, d, d, 1.6) + ell(x, y - 8, 13, 8, c, d, 1.6);
}
// a child's drawing on paper
function drawing(x, y, rot, kind, w = 80, h = 60) {
  let g = rect(-w / 2 + 3, -h / 2 + 4, w, h, '#3a2318', null, 0, 1, ' opacity="0.14"') + rect(-w / 2, -h / 2, w, h, '#fdf9ee', '#c2b496', 1.4, 1);
  const k = w / 80;
  let a = '';
  if (kind === 'house') a = path('M-18 18 V-2 L0 -18 L18 -2 V18 Z', 'none', RED[0], 2.6) + rect(-4, 5, 9, 13, BLUE[0]) + circ(27, -17, 7, YEL[0]) + line('M-34 19 H34', GRN[0], 3);
  else if (kind === 'sun') a = circ(0, -2, 12, YEL[0], ORA[0], 2) + line('M0 -24 V-17 M0 13 V20 M-22 -2 H-15 M15 -2 H22 M-16 -18 L-11 -13 M11 9 L16 14 M16 -18 L11 -13 M-11 9 L-16 14', ORA[0], 2.4);
  else if (kind === 'flower') a = line('M0 20 Q-3 6 0 -6', GRN[0], 3) + [0, 72, 144, 216, 288].map((q) => ell(Math.cos(q / 57.3) * 9, -10 + Math.sin(q / 57.3) * 9, 6, 6, PINK[0])).join('') + circ(0, -10, 5, YEL[0]) + ell(9, 11, 8, 3.5, GRN[0]);
  else if (kind === 'rainbow') a = [RED, ORA, YEL, GRN, BLUE].map((c, i) => line(`M${-30 + i * 5} 16 A${30 - i * 5} ${30 - i * 5} 0 0 1 ${30 - i * 5} 16`, c[0], 4.4)).join('');
  else if (kind === 'cat') a = circ(0, 2, 13, 'none', NAVY[0], 2.4) + path('M-12 -5 L-11 -19 L-4 -10 M12 -5 L11 -19 L4 -10', 'none', NAVY[0], 2.4) + circ(-5, 0, 2, NAVY[0]) + circ(5, 0, 2, NAVY[0]) + line('M-24 5 H-9 M24 5 H9', NAVY[0], 1.4);
  else a = line(`M-28 -10 q10 -14 18 0 t18 0 t18 4 M-26 10 q12 10 24 -2 t26 4`, pick(TOYS)[0], 3.4) + line('M-8 -18 l20 30 l12 -22', pick(TOYS)[0], 2.6);
  return at(x, y, g + `<g transform="scale(${n(k)})">${a}</g>`, rot);
}
function sock(x, y, rot, [c, d], stripe = CREAM[0]) {
  return at(x, y, path('M-22 -10 H4 Q8 -10 12 -6 L22 4 Q28 12 20 16 Q14 19 6 11 L0 6 H-22 Z', c, d, 1.8) + rect(-24, -11, 8, 18, stripe, d, 1.4, 3) + line('M-9 -10 V6 M-2 -10 V6', stripe, 3) + path('M14 16 Q10 8 20 4 Q28 12 20 16 Z', stripe, d, 1.2), rot);
}
function slipper(x, y, rot, [c, d]) {
  return at(x, y, shadow(3, 5, 20, 32) + ell(0, 0, 20, 32, c, d, 2.2) + ell(0, 9, 12, 17, CREAM[0], d, 1.4) + path('M-20 -4 Q-22 -33 0 -33 Q22 -33 20 -4 Q0 4 -20 -4 Z', d, d, 2) + line('M-17 -10 Q0 -4 17 -10', c, 3), rot);
}
function car(x, y, rot, [c, d]) {
  return at(x, y, shadow(3, 6, 27, 15) + [[-15, -13], [15, -13], [-15, 13], [15, 13]].map(([a, b]) => rect(a - 6, b - 4, 12, 8, '#3b3a44', '#222', 1, 3)).join('') +
    rect(-24, -12, 48, 24, c, d, 2, 9) + rect(-9, -9, 22, 18, d, null, 0, 5) + rect(-5, -7, 13, 14, c, null, 0, 3) + rect(8, -7, 5, 14, '#cfeaf5') + rect(-9, -7, 4, 14, '#cfeaf5') + rect(20, -8, 3, 5, YEL[0]) + rect(20, 3, 3, 5, YEL[0]), rot);
}
function ball(x, y, rr, [c, d], band = CREAM[0]) {
  return shadow(x + 4, y + rr * 0.6, rr, rr * 0.55) + circ(x, y, rr, c, d, 2.2) + path(`M${x - rr + 2} ${y - 3} Q${x} ${y + rr * 0.55} ${x + rr - 2} ${y - 3} L${x + rr - 4} ${y + rr * 0.45} Q${x} ${y + rr} ${x - rr + 4} ${y + rr * 0.45} Z`, band) + ell(x - rr * 0.35, y - rr * 0.45, rr * 0.25, rr * 0.16, '#fff', null, 0, ' opacity="0.65"');
}
function book(x, y, rot, [c, d], w = 62, h = 46, t = 9) {
  return at(x, y, rect(-w / 2 + 4, -h / 2 + 6, w, h + t, '#3a2318', null, 0, 3, ' opacity="0.18"') + rect(-w / 2, -h / 2 + t, w, h, d, d, 1.6, 3) + rect(-w / 2 + 3, -h / 2 + t - 4, w - 5, h, CREAM[0], CREAM[1], 1, 1) +
    rect(-w / 2, -h / 2, w, h, c, d, 2, 3) + rect(-w / 2 + 5, -h / 2, 3, h, d) + rect(-w / 2 + 14, -h / 2 + 8, w - 24, 8, CREAM[0], null, 0, 2) + rect(-6, 5, 22, 9, YEL[0], d, 1.2, 2), rot);
}
function openBook(x, y, rot) {
  let g = rect(-44, -28, 88, 60, NAVY[0], NAVY[1], 2, 4) + path('M-40 -28 Q-20 -36 0 -26 Q20 -36 40 -28 V26 Q20 18 0 28 Q-20 18 -40 26 Z', '#fdf9ee', '#bda97f', 1.6) + line('M0 -26 V28', '#bda97f', 2);
  for (let i = 0; i < 5; i++) g += line(`M-34 ${-18 + i * 7} H-8`, '#9a917c', 1.6);
  g += circ(20, -10, 9, YEL[0]) + path('M6 16 L18 0 L26 10 L30 6 L36 16 Z', MINT[0], MINT[1], 1.2);
  return at(x, y, shadow(4, 8, 46, 30) + g, rot);
}
function ribbon(x, y, rot, [c, d]) {
  return at(x, y, line('M-30 4 C-16 -16 -4 18 10 0 S28 -6 32 6', d, 7) + line('M-30 4 C-16 -16 -4 18 10 0 S28 -6 32 6', c, 4.4), rot);
}
function cushion(x, y, w, h, [c, d], o = {}) {
  let g = rect(x - w / 2 + 5, y - h / 2 + 12, w, h, '#3a2318', null, 0, 20, ' opacity="0.2"') +
    path(`M${x - w / 2} ${y - h / 2 + 10} Q${x} ${y - h / 2 + 20} ${x + w / 2} ${y - h / 2 + 10} V${y + h / 2 + 2} Q${x} ${y + h / 2 + 12} ${x - w / 2} ${y + h / 2 + 2} Z`, d, d, 2) +
    path(`M${x - w / 2} ${y - h / 2} Q${x} ${y - h / 2 + 9} ${x + w / 2} ${y - h / 2} Q${x + w / 2 - 9} ${y} ${x + w / 2} ${y + h / 2 - 4} Q${x} ${y + h / 2 - 12} ${x - w / 2} ${y + h / 2 - 4} Q${x - w / 2 + 9} ${y} ${x - w / 2} ${y - h / 2} Z`, c, d, 2.4);
  if (o.stripes) for (let i = -1; i <= 1; i++) g += line(`M${x + i * w * 0.24} ${y - h / 2 + 8} V${y + h / 2 - 11}`, CREAM[0], 6, ' opacity="0.8"');
  if (o.dots) for (let i = 0; i < 8; i++) g += circ(x - w * 0.3 + (i % 4) * w * 0.2, y - h * 0.16 + Math.floor(i / 4) * h * 0.26, 4, CREAM[0], null, 0, ' opacity="0.85"');
  if (o.button) g += circ(x, y - 2, 5, d) + line(`M${x - 18} ${y - 14} L${x - 5} ${y - 5} M${x + 18} ${y - 14} L${x + 5} ${y - 5} M${x - 18} ${y + 8} L${x - 5} ${y + 2} M${x + 18} ${y + 8} L${x + 5} ${y + 2}`, d, 1.8);
  return g;
}
function plushBunny(x, y, rot) {
  return at(x, y, shadow(4, 24, 24, 12) + ell(-9, -30, 6, 18, '#f3ece2', '#a8998a', 2, ' transform="rotate(-12 -9 -30)"') + ell(10, -29, 6, 18, '#f3ece2', '#a8998a', 2, ' transform="rotate(20 10 -29)"') +
    ell(0, 14, 18, 20, PINK[0], PINK[1], 2) + ell(-15, 30, 9, 6, '#f3ece2', '#a8998a') + ell(15, 30, 9, 6, '#f3ece2', '#a8998a') + circ(0, -7, 16, '#f3ece2', '#a8998a') +
    circ(-6, -9, 2.4, '#3a2a2a') + circ(6, -9, 2.4, '#3a2a2a') + ell(0, -2, 3, 2.2, PINK[1]) + line('M0 0 q-4 6 -7 2 M0 0 q4 6 7 2', '#8a7a6a', 1.4), rot);
}
function paintPot(x, y, [c, d]) {
  return shadow(x + 3, y + 6, 12, 7) + rect(x - 11, y - 8, 22, 14, CREAM[0], CREAM[1], 1.4, 3) + ell(x, y - 8, 11, 6, '#e8e4da', '#8a8578', 1.4) + ell(x, y - 8, 8, 4, c, d, 1);
}
function brush(x, y, rot, col) {
  return at(x, y, rect(-24, -2.5, 36, 5, WOOD[0], WOOD[1], 1, 2) + rect(10, -3.5, 8, 7, '#c6ced6', '#68727c', 1) + path('M18 -3.5 Q30 -5 32 0 Q28 4 18 3.5 Z', col, '#4a3020', 1), rot);
}

const B = [];

// ================================================================
// FLOOR: warm planks, running away from the viewer
// ================================================================
B.push(rect(0, 0, 1600, 1000, '#cf9d66'));
for (let x = 0; x < 1600; x += 80) {
  let y = 150 - r(0, 200);
  while (y < 1000) {
    const h = r(150, 320);
    B.push(rect(x, y, 80, h, pick(['#cf9d66', '#c8945d', '#d6a670', '#c18c57']), '#a5703f', 1.6));
    B.push(line(`M${n(x + r(14, 30))} ${n(y + 14)} q${n(r(-6, 6))} ${n(h * 0.4)} 0 ${n(h - 30)}`, '#a9764a', 1.2, ' opacity="0.55"'));
    y += h;
  }
}

// knots and nail heads, low in contrast so the floor stays restful
for (let x = 40; x < 1600; x += 80) for (let y = 196 + r(0, 60); y < 990; y += r(250, 340)) {
  const kx = x + r(-24, 24);
  B.push(ell(kx, y, r(4, 7), r(7, 12), '#b98552', null, 0, ' opacity="0.5"'), ell(kx, y, 2, 3.4, '#9a6a3c', null, 0, ' opacity="0.6"'),
    circ(x - 28, y + 34, 1.8, '#8a5a30', null, 0, ' opacity="0.6"'), circ(x + 28, y + 34, 1.8, '#8a5a30', null, 0, ' opacity="0.6"'),
    line(`M${n(x - 18)} ${n(y + 46)} q${n(r(-4, 4))} ${n(r(14, 30))} 0 ${n(r(40, 60))}`, '#a9764a', 1, ' opacity="0.45"'));
}

// ================================================================
// WALLS: top band and two narrow side walls (we look steeply down)
// ================================================================
B.push(rect(0, 0, 1600, 150, '#93cbe8'));
for (let x = 12; x < 1600; x += 44) B.push(rect(x, 0, 14, 150, '#a6d6ef'));
for (let x = 41; x < 1600; x += 44) for (let y = 22 + ((x / 44) % 2 | 0) * 18; y < 140; y += 44) B.push(circ(x, y, 3.4, '#fdf6e0'));
B.push(rect(0, 146, 1600, 18, CREAM[0], CREAM[1], 2), rect(0, 164, 1600, 9, '#3a2318', null, 0, 0, ' opacity="0.14"'));
B.push(path('M0 0 H30 L16 150 V1000 H0 Z', '#74b2d4', '#3d7fa6', 2), path('M1600 0 H1570 L1584 150 V1000 H1600 Z', '#74b2d4', '#3d7fa6', 2));
B.push(line('M16 164 V1000 M1584 164 V1000', CREAM[0], 7));

// window: evening sky, bare tree, rooftops
B.push(rect(700, 6, 210, 128, CREAM[0], CREAM[1], 3, 6), rect(710, 14, 190, 112, `url(#${ID}-dusk)`));
B.push(circ(860, 80, 17, '#fff0b0'), path('M710 126 V100 L734 82 L758 100 V92 H788 V104 L816 86 L844 104 V98 H872 V108 L900 96 V126 Z', '#6b5a86'));
[[722, 104], [770, 102], [812, 106], [854, 110]].forEach(([x, y]) => B.push(rect(x, y, 8, 9, YEL[0])));
B.push(line('M738 126 V62 M738 90 L722 72 M738 78 L756 58 M738 66 L728 48 M722 72 L716 58', '#4a3a58', 3));
B.push(line('M805 14 V126 M710 68 H900', CREAM[0], 7), rect(694, 132, 222, 12, CREAM[0], CREAM[1], 2, 3), line('M680 12 H930', WOOD[1], 6));
const curtain = (x, f) => `<g>${path(`M${x} 12 H${x + 46 * f} Q${x + 30 * f} 70 ${x + 40 * f} 100 Q${x + 34 * f} 130 ${x + 46 * f} 160 Q${x + 18 * f} 170 ${x - 10 * f} 160 Q${x + 4 * f} 90 ${x} 12 Z`, YEL[0], YEL[1], 2.4)}${line(`M${x + 14 * f} 18 Q${x + 4 * f} 90 ${x + 10 * f} 156 M${x + 30 * f} 18 Q${x + 18 * f} 70 ${x + 26 * f} 150`, YEL[1], 2)}</g>`;
B.push(live(`${ID}-curtain`, curtain(686, 1)), live(`${ID}-curtain ${ID}-curtain-2`, curtain(924, -1)));

// pictures on the wall
[[470, 70, -4, 'rainbow', 92, 70], [590, 84, 5, 'house', 76, 58], [990, 62, 3, 'flower', 70, 54], [1076, 82, -6, 'sun', 80, 60], [404, 80, 6, 'cat', 60, 46], [1520, 72, -5, 'scribble', 72, 56]].forEach(([x, y, a, k, w, h]) => {
  B.push(drawing(x, y, a, k, w, h), rect(x - 12, y - h / 2 - 6, 24, 11, '#f7e6a0', null, 0, 1, ' opacity="0.85"'));
});
// coat pegs with a cape and a bag
B.push(rect(186, 26, 150, 12, WOOD[0], WOOD[1], 2, 4));
B.push(path('M212 34 Q190 80 180 136 Q212 150 250 134 Q232 80 224 34 Z', PURP[0], PURP[1], 2.4), line('M214 50 Q205 95 202 138 M224 60 Q228 100 230 138', PURP[1], 2));
B.push(path('M292 34 Q276 62 274 66 H320 Q316 56 300 34', 'none', NAVY[1], 4), rect(270, 62, 54, 60, ORA[0], ORA[1], 2.4, 14), rect(278, 90, 38, 24, ORA[0], ORA[1], 2, 8));
[196, 218, 298].forEach((x) => B.push(circ(x, 32, 5, CREAM[0], CREAM[1], 1.6)));
// fairy lights strung along the top
B.push(line('M930 4 Q990 38 1050 8 Q1120 40 1190 10 Q1260 40 1330 8 Q1400 40 1470 6', '#476a5a', 2.4));
[[960, 19], [1018, 22], [1086, 24], [1156, 24], [1226, 25], [1296, 23], [1368, 23], [1436, 22]].forEach(([x, y], i) => {
  B.push(rect(x - 3, y - 2, 6, 6, '#476a5a'), live(`${ID}-light ${ID}-light-${i % 4}`, circ(x, y + 10, 12, `url(#${ID}-glow)`)), ell(x, y + 10, 5, 8, TOYS[i % 6][0], TOYS[i % 6][1], 1.4));
});

// ================================================================
// PLAY RUG with roads
// ================================================================
B.push(rect(366, 390, 934, 476, '#3a2318', null, 0, 46, ' opacity="0.16"'));
for (let x = 404; x < 1260; x += 20) B.push(line(`M${x} 381 l-2 -11`, CREAM[0], 3.4), line(`M${x} 855 l2 11`, CREAM[0], 3.4));
for (let y = 424; y < 820; y += 20) B.push(line(`M361 ${y} l-11 2`, CREAM[0], 3.4), line(`M1293 ${y} l11 -2`, CREAM[0], 3.4));
B.push(rect(360, 380, 934, 476, '#8fc97a', '#4f8a40', 4, 46), rect(378, 398, 898, 440, 'none', YEL[0], 8, 34));
for (let i = 0; i < 180; i++) { const x = r(392, 1262), y = r(412, 824); B.push(line(`M${n(x)} ${n(y)} l3 -6 l3 6`, pick(['#7ab866', '#a3d68c', '#6fae5c']), 1.6)); }
const road = (d) => line(d, '#d9d2c2', 70) + line(d, '#7d7f8c', 58) + line(d, '#fbf6e8', 3, ' stroke-dasharray="14 14"');
B.push(road('M500 450 H1150 Q1200 450 1200 500 V740 Q1200 790 1150 790 H500 Q450 790 450 740 V500 Q450 450 500 450 Z'), road('M760 450 V560 Q760 610 810 610 H1200'), road('M450 640 H640 Q690 640 690 690 V790'));
for (let i = 0; i < 6; i++) B.push(rect(872 + i * 14, 425, 8, 50, '#fbf6e8'), rect(425 + i * 9, 560, 5, 40, '#fbf6e8'));
// printed scenery
B.push(path('M860 700 Q850 660 920 664 Q990 650 1010 690 Q1020 736 950 738 Q870 744 860 700 Z', '#8ed0ea', '#4a95b8', 3), line('M886 694 q10 -8 20 0 t20 0 M940 716 q10 -8 20 0 t20 0', '#e6f6fc', 2.6));
function roof(x, y, w, h, [c, d]) { return rect(x - w / 2 + 6, y - h / 2 + 8, w, h, '#3f6a32', null, 0, 4, ' opacity="0.3"') + rect(x - w / 2, y - h / 2, w, h, c, d, 2.4, 4) + rect(x - w / 2, y - h / 2, w, h / 2, '#fff', null, 0, 4, ' opacity="0.18"') + line(`M${x - w / 2 + 3} ${y} H${x + w / 2 - 3}`, d, 3) + rect(x + w / 4, y - h / 2 + 5, 10, 10, CREAM[0], d, 1.6); }
B.push(roof(1080, 530, 70, 64, PURP));
[[514, 790], [932, 505], [1010, 652], [396, 424], [1240, 424], [398, 818], [1244, 812]].forEach(([x, y]) => {
  B.push(shadow(x + 5, y + 6, 17, 15, 0.14), circ(x, y, 17, '#4f9a4a', '#2f6a2e', 2), circ(x - 5, y - 5, 8, '#6fba62'), circ(x + 6, y + 3, 5, '#62ad56'));
});
B.push(rect(590, 820, 84, 24, '#b9b4a6', '#7d7f8c', 2, 4), line('M618 820 V844 M646 820 V844', '#fbf6e8', 2.4));

// ================================================================
// EVENING LIGHT from the window, falling across the floor
// ================================================================
B.push(path('M716 168 H898 L800 1000 H330 Z', `url(#${ID}-beam)`));
B.push(line('M807 168 L566 1000', '#8a5a40', 9, ' opacity="0.10"'));

// ================================================================
// BUNK BED (top left), seen from above
// ================================================================
B.push(rect(46, 190, 330, 390, '#3a2318', null, 0, 16, ' opacity="0.2"'));
// lower bunk peeking out below and to the right
B.push(rect(52, 168, 308, 400, WOOD[0], WOOD[1], 3, 10), rect(66, 184, 282, 366, CREAM[0], CREAM[1], 2, 14));
B.push(path('M66 440 Q180 420 250 450 Q330 430 348 466 V540 Q300 560 240 544 Q160 570 66 548 Z', MINT[0], MINT[1], 2.4));
B.push(line('M90 500 Q150 488 190 524 M230 488 Q280 500 330 486 M270 540 Q300 520 344 530', MINT[1], 2.4));
// top bunk
B.push(rect(32, 140, 278, 350, '#3a2318', null, 0, 12, ' opacity="0.22"'));
B.push(rect(20, 126, 278, 348, WOOD[0], WOOD[1], 3.4, 12), rect(36, 142, 246, 318, CREAM[0], CREAM[1], 2, 12));
B.push(rect(56, 150, 120, 68, '#fff8ea', CREAM[1], 2.4, 26), line('M70 164 q20 12 4 40 M160 166 q-18 14 -2 36', CREAM[1], 2), rect(180, 158, 88, 62, BLUE[0], BLUE[1], 2.4, 22));
// rumpled patchwork quilt
B.push(path('M36 252 Q90 224 138 250 Q190 222 236 248 Q268 236 282 252 L292 420 Q306 446 278 466 Q230 446 190 470 Q130 452 90 476 Q60 460 36 466 Z', RED[0], RED[1], 3));
[[58, 270, YEL, -5], [120, 262, BLUE, 8], [186, 272, MINT, -10], [78, 338, BLUE, 12], [150, 330, PINK, -4], [218, 346, YEL, 9], [56, 408, MINT, 4], [128, 398, YEL, -12], [200, 412, BLUE, 6]].forEach(([x, y, [c, d], a]) => {
  B.push(at(x + 24, y + 22, rect(-26, -23, 52, 46, c, d, 1.6, 8) + line('M-20 -17 H20 M-20 17 H20', CREAM[0], 1.6, ' stroke-dasharray="4 4"'), a));
});
B.push(path('M36 252 Q90 224 138 250 Q190 222 236 248 Q268 236 282 252 L280 276 Q236 262 196 280 Q146 250 100 276 Q66 260 36 278 Z', '#fff8ea', CREAM[1], 2.4));
B.push(line('M96 300 Q130 340 108 390 M188 302 Q170 350 206 390 M240 290 Q270 330 252 380 M60 380 Q90 396 100 440 M160 420 Q180 440 232 430', RED[1], 3, ' opacity="0.75"'));
// guard rail and posts
B.push(rect(20, 440, 186, 22, WOOD[0], WOOD[1], 2.6, 9));
[[20, 122], [296, 122], [20, 466], [296, 466]].forEach(([x, y]) => B.push(circ(x + 3, y + 4, 17, WOOD[1]), circ(x, y, 16, '#d9a870', WOOD[1], 2.6), circ(x, y, 7, WOOD[0], WOOD[1], 1.6)));
// ladder
B.push(line('M322 330 L352 590 M372 322 L404 584', WOOD[1], 13), line('M322 330 L352 590 M372 322 L404 584', '#d9a870', 8));
for (let i = 0; i < 5; i++) B.push(line(`M${327 + i * 5.6} ${366 + i * 48} L${376 + i * 5.8} ${359 + i * 48}`, WOOD[1], 12), line(`M${327 + i * 5.6} ${366 + i * 48} L${376 + i * 5.8} ${359 + i * 48}`, '#d9a870', 7));

// ================================================================
// CRAFT DESK and stool
// ================================================================
B.push(rect(412, 190, 262, 150, '#3a2318', null, 0, 10, ' opacity="0.2"'));
B.push(rect(404, 276, 18, 66, WOOD[1], null, 0, 4), rect(642, 276, 18, 66, WOOD[1], null, 0, 4));
B.push(rect(396, 160, 272, 132, '#e0b074', WOOD[1], 3, 10), rect(396, 280, 272, 24, WOOD[0], WOOD[1], 2.6, 6), rect(506, 286, 52, 9, YEL[0], YEL[1], 1.4, 4));
// craft project: a cardboard castle wall, coloured paper, glue, paint
B.push(rect(470, 204, 112, 70, '#f6f1e2', '#bda97f', 1.6), rect(480, 210, 46, 30, BLUE[0]), rect(522, 228, 52, 40, PINK[0]));
B.push(path('M548 204 V170 H558 V180 H568 V170 H580 V180 H590 V170 H600 V224 H548 Z', '#c9a271', '#8a6a3e', 2.2), rect(566, 198, 17, 26, '#8a6a3e', null, 0, 8), path('M600 170 l22 7 -22 9 Z', RED[0], RED[1], 1.4));
B.push(paintPot(628, 190, RED), paintPot(650, 216, BLUE), paintPot(628, 236, YEL), paintPot(650, 260, GRN));
B.push(brush(420, 262, -12, RED[0]));
B.push(rect(560, 256, 60, 36, WOOD[0], WOOD[1], 2, 5), rect(565, 261, 50, 26, CREAM[0], CREAM[1], 1.2, 3));
B.push(rect(414, 172, 24, 46, '#fbf8f0', '#9a9080', 1.6, 6), path('M420 172 L426 158 L432 172 Z', ORA[0], ORA[1], 1.4), rect(414, 186, 24, 16, ORA[0]));
B.push(circ(466, 178, 17, PURP[0], PURP[1], 2), line('M452 172 Q466 188 480 174 M454 186 Q466 168 478 188', CREAM[0], 1.4));
// stool
B.push(shadow(544, 362, 44, 26, 0.22), ...[[508, 330], [566, 330], [508, 362], [566, 362]].map(([x, y]) => rect(x, y, 10, 22, WOOD[1], null, 0, 3)), ell(542, 340, 42, 28, BLUE[0], BLUE[1], 3), ell(542, 338, 27, 17, 'none', CREAM[0], 3));

// ================================================================
// TOY CHEST, burst open
// ================================================================
// lid standing open against the wall
B.push(path('M936 98 Q1040 76 1146 98 V190 H936 Z', RED[0], RED[1], 3.4), path('M950 110 Q1040 92 1132 110 V176 H950 Z', '#e8798f', RED[1], 2));
[980, 1040, 1100].forEach((x, i) => B.push(circ(x, 140, 15, [YEL, MINT, BLUE][i][0], RED[1], 2)));
B.push(rect(940, 204, 224, 130, '#3a2318', null, 0, 10, ' opacity="0.2"'));
B.push(rect(930, 180, 222, 132, WOOD[0], WOOD[1], 3.4, 8), rect(946, 192, 190, 96, '#6b4024', WOOD[1], 2, 6));
// spilling contents
B.push(ball(978, 208, 27, BLUE, YEL[0]), rect(1010, 188, 52, 44, YEL[0], YEL[1], 2, 6), ell(1036, 188, 26, 9, CREAM[0], YEL[1], 2), line('M1010 192 L1022 230 L1036 196 L1050 230 L1062 192', RED[0], 3));
B.push(plushBunny(1104, 214, 16));
B.push(block(968, 262, 14, GRN, 32), block(1008, 250, -20, ORA, 30), block(1052, 268, 8, PURP, 34), cylinderBlock(1092, 268, RED), ball(1122, 262, 18, PINK));
B.push(line('M1040 236 Q1070 260 1064 300 Q1060 330 1086 340', CREAM[0], 4), circ(1090, 344, 9, ORA[0], ORA[1], 2));
B.push(rect(930, 296, 222, 36, WOOD[0], WOOD[1], 3, 6), line('M936 314 H1146', WOOD[1], 1.6), rect(1028, 300, 26, 20, YEL[0], YEL[1], 2, 4));
[[932, 298], [1138, 298]].forEach(([x, y]) => B.push(rect(x, y, 14, 32, YEL[0], YEL[1], 1.6, 3)));

// ================================================================
// SHEET TENT (top right)
// ================================================================
B.push(path('M1220 200 L1580 170 L1596 500 L1210 490 Z', '#3a2318', null, 0, ' opacity="0.2"'));
// broom handles poking out as poles
B.push(line('M1196 128 L1262 190 M1566 104 L1510 170', WOOD[1], 11), line('M1196 128 L1262 190 M1566 104 L1510 170', '#d9a870', 7));
B.push(path('M1198 456 Q1190 310 1250 176 Q1320 196 1384 118 Q1450 186 1524 158 Q1590 300 1576 468 Q1490 440 1462 456 L1384 250 L1300 458 Q1256 440 1198 456 Z', '#f7ecd2', '#b39a68', 3.4));
// printed stripes and folds on the sheet
B.push(path('M1250 176 Q1224 290 1232 448 L1262 448 Q1246 300 1282 184 Z', BLUE[0]), path('M1320 172 Q1290 280 1300 420 L1322 400 Q1310 280 1350 150 Z', BLUE[0]));
B.push(path('M1428 156 Q1470 280 1462 432 L1490 446 Q1496 290 1460 176 Z', BLUE[0]), path('M1504 164 Q1548 300 1540 446 L1562 456 Q1570 310 1524 158 Z', BLUE[0]));
B.push(line('M1384 118 Q1372 190 1384 250 M1384 120 Q1300 260 1270 440 M1388 122 Q1520 260 1530 444 M1250 176 Q1270 260 1214 350 M1524 160 Q1500 250 1566 360', '#b39a68', 2.4));
// inside: dark floor, blanket, pillow, torch
B.push(path('M1300 458 L1384 250 L1462 456 Q1384 474 1300 458 Z', '#5a4260', '#3c2a46', 3));
B.push(path('M1320 446 Q1348 390 1398 408 Q1436 404 1446 448 Q1390 466 1320 446 Z', PURP[0], PURP[1], 2), ell(1376, 396, 34, 19, YEL[0], YEL[1], 2));
B.push(circ(1430, 430, 34, `url(#${ID}-glow)`), at(1420, 434, rect(-20, -7, 32, 14, NAVY[0], NAVY[1], 1.6, 4) + path('M12 -10 L22 -12 V12 L12 10 Z', '#c6ced6', '#68727c', 1.6), -20));
// tied-back flaps and pegs
B.push(path('M1384 250 Q1352 340 1286 374 Q1296 420 1300 458 Q1340 350 1384 250 Z', '#efe0bc', '#b39a68', 2.6), path('M1384 250 Q1420 340 1482 376 Q1466 420 1462 456 Q1424 350 1384 250 Z', '#efe0bc', '#b39a68', 2.6));
[[1288, 372, RED], [1480, 374, GRN], [1248, 180, YEL], [1522, 162, PINK], [1382, 122, ORA]].forEach(([x, y, [c, d]]) => B.push(rect(x - 6, y - 16, 12, 30, c, d, 1.6, 3), circ(x, y - 4, 3, '#c6ced6', '#68727c', 1)));
// flag string over the entrance
B.push(line('M1262 232 Q1384 296 1508 226', WOOD[1], 2));
for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, x = 1262 + 246 * t, y = 232 + 128 * t * (1 - t) - 6 * t; B.push(path(`M${n(x - 11)} ${n(y - 2)} L${n(x + 11)} ${n(y + 2)} L${n(x)} ${n(y + 24)} Z`, TOYS[i % 6][0], TOYS[i % 6][1], 1.6)); }

// ================================================================
// DRESSING-UP PILE (left), from an open suitcase
// ================================================================
B.push(shadow(186, 704, 172, 112, 0.18));
B.push(at(92, 640, rect(-68, -54, 136, 108, ORA[0], ORA[1], 3, 14) + rect(-56, -42, 112, 84, '#7a3a2a', ORA[1], 2, 8) + rect(-24, -66, 48, 14, 'none', ORA[1], 6, 6), -14));
B.push(path('M48 650 Q90 596 160 630 Q240 610 288 668 Q340 700 300 748 Q272 804 190 790 Q100 814 66 762 Q24 720 48 650 Z', PURP[0], PURP[1], 3));
B.push(path('M160 650 Q234 640 300 690 Q326 718 286 742 Q230 716 190 744 Q150 714 160 650 Z', RED[0], RED[1], 2.6), path('M54 700 Q110 670 150 712 Q190 740 170 790 Q100 800 70 758 Z', MINT[0], MINT[1], 2.6));
B.push(line('M72 660 Q120 650 150 690 M190 670 Q240 680 268 716 M90 720 Q120 740 130 776 M200 758 Q240 776 274 752 M100 632 Q150 640 200 628', '#4a2a44', 2.6, ' opacity="0.5"'));
// feather boa
for (let i = 0; i < 34; i++) { const t = i / 33, x = 60 + 270 * t, y = 776 - 70 * Math.sin(t * 5.4) * (1 - t * 0.5) - 30 * t; B.push(circ(x, y, r(8, 12), pick(['#f2a1b5', '#ee8fa8', '#f7b4c4']), '#c76a84', 1)); }
// striped scarf
B.push(line('M40 590 Q130 570 150 616 T268 626', NAVY[1], 24), line('M40 590 Q130 570 150 616 T268 626', NAVY[0], 20), line('M40 590 Q130 570 150 616 T268 626', YEL[0], 20, ' stroke-dasharray="12 22"'));
// hats: a top hat and a straw hat
B.push(at(232, 586, shadow(6, 8, 44, 26) + ell(0, 0, 46, 34, '#3f4a66', '#222a42', 2.6) + ell(0, -5, 26, 19, '#4f5c7c', '#222a42', 2) + ell(0, -5, 26, 19, 'none', RED[0], 5), 12));
B.push(at(268, 772, shadow(5, 8, 40, 28) + ell(0, 0, 42, 32, '#ecca78', '#a87f2c', 2.6) + ell(0, -4, 23, 17, '#f3d894', '#a87f2c', 2) + ell(0, -4, 23, 17, 'none', MINT[1], 5) + ell(0, 0, 33, 25, 'none', '#c9a352', 1.4), -8));
// eye mask and wellies
B.push(at(150, 690, path('M-34 -6 Q-18 -20 0 -8 Q18 -20 34 -6 Q32 16 12 12 Q0 2 -12 12 Q-32 16 -34 -6 Z', YEL[0], YEL[1], 2.4) + ell(-15, -2, 8, 6, RED[1]) + ell(15, -2, 8, 6, RED[1]), 16));
[[316, 620, 24], [344, 650, 40]].forEach(([x, y, a]) => B.push(at(x, y, path('M-12 -28 H12 V6 Q22 30 4 32 Q-14 34 -12 10 Z', GRN[0], GRN[1], 2.4) + ell(0, -28, 12, 7, '#2f5a2a', GRN[1], 2), a)));

// ================================================================
// GUINEA-PIG CAGE (front left)
// ================================================================
B.push(rect(52, 838, 290, 156, '#3a2318', null, 0, 18, ' opacity="0.22"'), rect(40, 822, 290, 158, BLUE[0], BLUE[1], 3.4, 18), rect(56, 836, 258, 126, '#e8cf8e', '#a8893f', 2, 10));
for (let i = 0; i < 190; i++) { const x = r(62, 296), y = r(842, 952); B.push(line(`M${n(x)} ${n(y)} l${n(r(-14, 14))} ${n(r(-7, 7))}`, pick(['#d0a94e', '#f4e0a4', '#b9933e']), 2.2)); }
// wooden house
B.push(rect(66, 846, 84, 66, WOOD[0], WOOD[1], 2.6, 6), path('M66 846 H150 V872 H66 Z', '#dba46c', WOOD[1], 2), rect(92, 880, 34, 32, '#4a2c16', WOOD[1], 2, 14));
// food bowl and water bottle
B.push(ell(282, 936, 27, 17, RED[0], RED[1], 2.4), ell(282, 933, 18, 10, '#8a5a2a'), at(278, 930, rect(-9, -3, 18, 6, ORA[0], ORA[1], 1, 3), 30), circ(290, 935, 4, GRN[0]));
B.push(rect(296, 848, 16, 46, '#cfeaf5', '#5a92aa', 2, 6), rect(298, 866, 12, 26, '#9ad2ea'), rect(300, 894, 8, 14, '#c6ced6', '#68727c', 1.2));
// the guinea pig
B.push(shadow(212, 912, 48, 18), live(`${ID}-piggy`, ell(206, 894, 46, 30, '#f4e6cc', '#8a5a30', 2.4) + path('M178 870 Q214 858 226 894 Q214 930 180 920 Q196 896 178 870 Z', '#b86e34') + ell(246, 896, 22, 21, '#b86e34', '#7a4a20', 2.4) + ell(236, 877, 7, 9, '#d9967a', '#7a4a20', 1.6) + circ(252, 890, 3.4, '#22160e') + circ(253, 889, 1.1, '#fff') + ell(264, 901, 5, 4, '#e8a0a0', '#7a4a20', 1.2) + line('M262 906 l12 8 M258 908 l6 10', '#7a5a40', 1)));
// lid propped against the cage: wire grid along the rim
for (let x = 62; x < 320; x += 23) B.push(line(`M${x} 966 V988`, '#8a97a2', 3));
B.push(line('M50 988 H320 M50 977 H320', '#8a97a2', 3));

// ================================================================
// CUSHION TRAIN (front)
// ================================================================
B.push(line('M520 952 H1100', '#8a5a2a', 5));
B.push(cushion(520, 932, 108, 86, MINT, { dots: true }), cushion(652, 940, 116, 86, YEL, { stripes: true }), cushion(790, 934, 114, 90, BLUE, { button: true }), cushion(928, 940, 112, 84, PINK, { dots: true }));
// engine: big red cushion, a round bolster as boiler, a saucepan funnel
B.push(cushion(1078, 934, 134, 96, RED), rect(1050, 902, 92, 46, ORA[0], ORA[1], 2.6, 22), line('M1074 904 V946 M1116 904 V946', ORA[1], 3), ell(1142, 925, 12, 23, '#f6b37a', ORA[1], 2.4));
B.push(rect(1070, 882, 30, 28, '#c6ced6', '#68727c', 2.2, 4), ell(1085, 882, 15, 7, '#e2e8ee', '#68727c', 2));
B.push(plushBunny(928, 920, -8));
B.push(at(652, 924, rect(-30, -20, 60, 40, NAVY[0], NAVY[1], 2, 6) + rect(-30, -5, 60, 9, CREAM[0]), 10));
[[470, 980], [560, 982], [610, 984], [700, 986], [742, 984], [838, 984], [884, 986], [980, 986], [1030, 988], [1120, 988]].forEach(([x, y]) => B.push(circ(x, y, 13, WOOD[0], WOOD[1], 2.6), circ(x, y, 4, WOOD[1])));

// ================================================================
// LOW CUPBOARD with goldfish and globe (right)
// ================================================================
B.push(rect(1400, 540, 184, 280, '#3a2318', null, 0, 10, ' opacity="0.22"'));
B.push(rect(1412, 524, 172, 260, MINT[0], MINT[1], 3.4, 8), rect(1386, 536, 30, 244, '#6fb89c', MINT[1], 2.6, 6));
[548, 628, 708].forEach((y) => B.push(rect(1392, y, 18, 62, MINT[0], MINT[1], 1.8, 4), circ(1401, y + 31, 4.5, YEL[0], YEL[1], 1.4)));
B.push(rect(1430, 540, 138, 228, '#b4e6d2', MINT[1], 1.6, 6));
// lace mat and goldfish bowl
B.push(circ(1500, 602, 60, CREAM[0], CREAM[1], 2, ' stroke-dasharray="7 5"'), circ(1500, 598, 50, '#d9f1fa', '#5a92aa', 3), circ(1500, 598, 42, '#97d3ec'));
[[1480, 624, 11, 6], [1496, 630, 9, 5], [1512, 627, 12, 6], [1526, 618, 8, 6]].forEach(([x, y, a, b]) => B.push(ell(x, y, a, b, pick(['#c9a271', '#e8d3a4', '#a5855c']), '#7a5c38', 1.2)));
B.push(line('M1474 624 q-10 -20 2 -36 q10 -12 0 -22', '#3f8a4a', 5), line('M1486 628 q10 -18 2 -30', '#5aa85c', 4));
B.push(live(`${ID}-fish`, path('M1488 590 Q1502 576 1520 590 Q1502 604 1488 590 Z', ORA[0], ORA[1], 2) + path('M1520 590 L1534 578 L1532 602 Z', ORA[0], ORA[1], 2) + circ(1496, 588, 2.6, '#22160e')));
[[1508, 574, 3.4], [1500, 564, 2.6], [1512, 558, 2]].forEach(([x, y, s], i) => B.push(live(`${ID}-bubble ${ID}-bubble-${i}`, circ(x, y, s, 'none', '#fff', 1.6))));
B.push(circ(1500, 598, 50, 'none', '#eefaff', 4, ' stroke-dasharray="60 260"'));
// globe
B.push(shadow(1500, 730, 52, 34, 0.24), ell(1494, 728, 34, 20, WOOD[0], WOOD[1], 2.4), circ(1494, 704, 45, '#6fc0e4', '#3d7fa6', 3));
B.push(path('M1462 680 Q1486 664 1502 678 Q1494 692 1506 700 Q1490 712 1486 732 Q1468 718 1470 704 Q1454 698 1462 680 Z', '#8fc97a', '#4f8a40', 1.8), path('M1516 690 Q1536 694 1536 712 Q1524 730 1514 718 Q1522 704 1516 690 Z', '#e8c06a', '#a87f2c', 1.8));
B.push(line('M1494 660 Q1474 704 1494 748 M1450 704 Q1494 718 1538 704', '#e6f6fc', 1.4, ' opacity="0.7"'), line('M1520 660 Q1560 708 1512 746', '#c9a046', 5), circ(1520, 660, 5, '#c9a046', '#7f5f1e', 1.4));
// two small books in front of the globe
B.push(book(1452, 764, -6, PURP, 56, 34, 7), book(1536, 760, 8, ORA, 46, 34, 6));

// ================================================================
// BOOK STACKS (front right) and the lamp
// ================================================================
B.push(book(1520, 930, 4, NAVY, 104, 74, 12), book(1516, 912, -9, RED, 92, 66, 11), book(1522, 896, 6, MINT, 80, 58, 10), book(1514, 882, -4, YEL, 66, 46, 9));
B.push(book(1410, 952, 12, GRN, 96, 66, 11), book(1406, 934, -5, BLUE, 80, 56, 10), book(1412, 920, 9, PINK, 60, 44, 8));
B.push(openBook(1290, 940, -10), book(1360, 868, 22, ORA, 66, 46, 8));

// ================================================================
// PLAY GROUPS — every loose thing belongs to a game, with calm floor in between
// ================================================================
// a toy block seen at a slant; white ones carry a coloured shape (look-alikes for the die)
const white = (x, y, c, rot = 0, s = 26) => block(x, y, rot, ['#fffaf0', c[1]], s, 0).replace('fill="#fffaf0"/></g>', `fill="${c[0]}"/></g>`);

// 1. a half-built castle and tower of blocks on the rug
B.push(shadow(622, 578, 122, 34, 0.14));
[[506, 588], [534, 590], [562, 592], [646, 594], [674, 592], [702, 590]].forEach(([x, y], i) => B.push(block(x, y, r(-4, 4), [RED, YEL, BLUE, GRN, ORA, PURP][i], 28, i % 3)));
[[508, 500], [536, 498], [564, 500]].forEach(([x, y], i) => B.push(block(x, y, r(-5, 5), [BLUE, BLUE, NAVY][i], 28, 2)));
B.push(white(584, 500, RED, -6), white(612, 470 + 4, BLUE, 3, 22), white(640, 498, GRN, 8), white(588, 526, PURP, 12, 24), white(636, 524, ORA, -10, 24));
B.push(block(500, 560, -8, YEL, 28, 0), block(720, 562, 10, RED, 28, 1), block(690, 492, -6, BLUE, 28, 1), block(716, 500, 8, MINT, 24, 2), cylinderBlock(726, 532, RED), cylinderBlock(496, 528, GRN));
B.push(path('M520 472 L536 452 L552 472 Z', RED[0], RED[1], 2), path('M676 466 L690 446 L704 466 Z', YEL[0], YEL[1], 2), line('M690 446 V430', WOOD[1], 2.4), path('M690 430 L712 436 L690 442 Z', RED[0], RED[1], 1.4));

// 2. a queue of cars on the top road
[[838, RED], [898, BLUE], [958, YEL], [1018, GRN]].forEach(([x, c]) => B.push(car(x, 452, 180, c)));
B.push(car(622, 448, 0, PURP), car(1200, 690, 90, ORA));

// 3. a little farm
function sheep(x, y, f) { return at(x, y, `<g transform="scale(${f} 1)">` + shadow(2, 13, 22, 7) + line('M-10 4 V15 M-3 6 V16 M7 6 V16 M13 4 V15', '#4a3a30', 3) + [[-10, -2], [0, -6], [10, -2], [-4, 4], [7, 4]].map(([a, b]) => circ(a, b, 9, '#fbf6ea')).join('') + ell(18, -6, 7, 8, '#5a4a40', '#33261e', 1.4) + circ(20, -8, 1.6, '#fff') + '</g>'); }
function fence(x, y, rot) { return at(x, y, line('M-30 -5 H30 M-30 5 H30', WOOD[1], 4) + [-24, -8, 8, 24].map((a) => path(`M${a - 4} 12 V-10 L${a} -15 L${a + 4} -10 V12 Z`, '#fbf2dd', WOOD[1], 1.6)).join(''), rot); }
B.push(fence(852, 500, -4), fence(914, 496, 3), sheep(858, 540, 1), sheep(906, 552, -1));

// 4. a winding row of dominoes
function domino(x, y, rot, a, b) {
  const pips = (k, ox) => [[], [[0, 0]], [[-3, -3], [3, 3]], [[-3, -3], [0, 0], [3, 3]], [[-3, -3], [3, -3], [-3, 3], [3, 3]]][k].map(([px, py]) => circ(ox + px, py, 1.8, '#2a2a33')).join('');
  return at(x, y, rect(-13, -4, 30, 16, '#3a2318', null, 0, 3, ' opacity="0.2"') + rect(-15, -8, 30, 16, '#fffaf0', '#6e6450', 1.6, 3) + line('M0 -6 V6', '#6e6450', 1.4) + pips(a, -7.5) + pips(b, 7.5), rot);
}
[[742, 660, 70], [748, 692, 76], [756, 722, 55], [776, 742, 20], [806, 748, 0], [836, 742, -28], [858, 724, -52], [870, 696, -74], [874, 668, -86]].forEach(([x, y, a], i) => B.push(domino(x, y, a, (i % 4) + 1, ((i + 2) % 4) + 1)));

// 5. the collection tray: buttons, shells and beads, neatly sorted
const button = (x, y, [c, d], s = 8) => at(x, y, circ(0, 0, s, c, d, 1.6) + circ(0, 0, s * 0.62, 'none', d, 0.9) + [[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([a, b]) => circ(a, b, 1.2, d)).join(''));
const shell = (x, y, [c, d], rot) => at(x, y, path('M0 9 L-10 -2 Q-8 -11 0 -10 Q8 -11 10 -2 Z', c, d, 1.6) + line('M0 8 L-5 -7 M0 8 V-8 M0 8 L5 -7', d, 1), rot);
B.push(rect(1034, 670, 140, 90, '#3a2318', null, 0, 10, ' opacity="0.2"'), rect(1028, 660, 140, 90, WOOD[0], WOOD[1], 3, 10));
[[1034, 666], [1100, 666], [1034, 708], [1100, 708]].forEach(([x, y]) => B.push(rect(x, y, 62, 38, '#e8c690', WOOD[1], 1.6, 6)));
B.push(button(1046, 692, YEL), button(1082, 674, ORA, 7), button(1086, 696, YEL, 7), button(1112, 676, NAVY, 7), button(1150, 696, MINT, 7), button(1114, 697, BLUE, 6));
B.push(shell(1048, 734, CREAM, -20), shell(1083, 718, PINK, 30), shell(1086, 738, ORA, -40), shell(1114, 722, CREAM, 15), shell(1146, 734, PINK, -10));

// 6. a train of blocks on the wooden rails
const rail = 'M690 190 Q660 300 720 346 T880 372';
B.push(line(rail, '#8a5a2a', 30), line(rail, '#e0b074', 25), line(rail, '#8a5a2a', 13), line(rail, '#e0b074', 8));
[[718, 342, 36], [770, 358, 6], [812, 366, 8]].forEach(([x, y, a], i) => B.push(at(x, y, circ(-10, 12, 5, '#3b3a44') + circ(10, 12, 5, '#3b3a44') + rect(-18, -5, 36, 16, [BLUE, GRN, YEL][i][0], [BLUE, GRN, YEL][i][1], 2, 4), a), block(x, y - 9, a, [RED, ORA, PURP][i], 22, i)));
B.push(at(862, 372, circ(-14, 12, 6, '#3b3a44') + circ(14, 12, 6, '#3b3a44') + rect(-24, -8, 44, 20, RED[0], RED[1], 2, 6) + rect(-22, -22, 18, 16, NAVY[0], NAVY[1], 2, 3) + rect(6, -20, 9, 13, YEL[0], YEL[1], 1.6, 2), 8));

// 7. the crayon corner: a drawing half finished, the box beside it
B.push(drawing(556, 712, -7, 'rainbow', 120, 90));
B.push(at(652, 718, rect(-28, -36, 56, 74, YEL[0], YEL[1], 2.6, 5) + rect(-22, -8, 44, 40, GRN[0], null, 0, 4) + [-17, -6, 5, 16].map((x, i) => path(`M${x - 4.5} -36 V-48 L${x} -55 L${x + 4.5} -48 V-36 Z`, [RED, BLUE, ORA, PURP][i][0], [RED, BLUE, ORA, PURP][i][1], 1.4)).join(''), 8));
[[596, 700, -78, ORA], [586, 744, 8, YEL], [630, 752, -10, RED], [506, 752, 20, BLUE]].forEach(([x, y, a, c]) => B.push(crayon(x, y, a, c, 42)));

// 8. a tea party for the cuddly friends (no spoons, no other bears)
B.push(ell(1236, 912, 108, 82, '#3a2318', null, 0, ' opacity="0.18"'), ell(1230, 905, 108, 82, MINT[0], MINT[1], 3), ell(1230, 905, 92, 69, 'none', CREAM[0], 3, ' stroke-dasharray="3 9"'));
const cup = (x, y, [c, d]) => at(x, y, ell(0, 4, 17, 11, CREAM[0], d, 1.8) + line('M9 -3 q10 0 6 8', d, 3) + path('M-10 -6 L-7 6 Q0 10 7 6 L10 -6 Z', c, d, 1.8) + ell(0, -6, 10, 4.5, '#b5652e', d, 1.6));
B.push(cup(1158, 912, RED), cup(1238, 964, BLUE), cup(1300, 878, YEL));
B.push(at(1268, 902, shadow(4, 12, 24, 10) + path('M16 0 q18 -10 20 -16', 'none', PURP[1], 6) + line('M-18 -6 q-14 4 -2 14', PURP[1], 5) + ell(0, 2, 20, 17, PURP[0], PURP[1], 2.4) + ell(0, -12, 12, 5, PURP[0], PURP[1], 2) + circ(0, -18, 4, YEL[0], YEL[1], 1.6)));
B.push(plushBunny(1318, 926, -14));
B.push(at(1150, 976, path('M-20 4 L0 -18 L20 4 Z', PINK[0], PINK[1], 2) + circ(0, -20, 10, '#f3d2ac', '#a9764a', 1.8) + path('M-11 -22 Q0 -38 11 -22 Q0 -28 -11 -22 Z', ORA[0], ORA[1], 1.6) + circ(-3.5, -20, 1.5, '#3a2a2a') + circ(3.5, -20, 1.5, '#3a2a2a'), -20));

// 9. a marble run
B.push(shadow(1346, 838, 52, 16, 0.24), rect(1298, 706, 92, 134, BLUE[0], BLUE[1], 3, 10), rect(1308, 716, 72, 114, '#cfeaf5', BLUE[1], 1.6, 6));
[[1312, 734, 1376, 752], [1376, 766, 1312, 784], [1312, 798, 1376, 816]].forEach(([a, b, c, d], i) => B.push(line(`M${a} ${b} L${c} ${d}`, [RED, YEL, GRN][i][1], 12), line(`M${a} ${b} L${c} ${d}`, [RED, YEL, GRN][i][0], 8)));
B.push(path('M1316 706 L1330 690 H1362 L1374 706 Z', ORA[0], ORA[1], 2.4), rect(1290, 834, 108, 14, WOOD[0], WOOD[1], 2.4, 5));

// 10. slippers by the bed, the drum, the stacking rings, one big ball
B.push(slipper(374, 624, -24, NAVY), slipper(420, 634, 14, NAVY));
B.push(at(1330, 560, shadow(8, 14, 46, 32) + path('M-42 -8 V20 A42 24 0 0 0 42 20 V-8', RED[0], RED[1], 2.6) + line('M-38 2 L-24 40 L-6 8 L12 42 L28 6 L40 30', YEL[0], 3) + ell(0, -8, 42, 26, CREAM[0], RED[1], 3.4)));
B.push(line('M1300 530 L1348 556 M1366 524 L1328 558', WOOD[1], 6), circ(1300, 530, 7, CREAM[0], CREAM[1]), circ(1366, 524, 7, CREAM[0], CREAM[1]));
B.push(at(1330, 652, shadow(5, 8, 34, 26) + [[34, RED], [27, ORA], [20, YEL], [13, GRN]].map(([q, c], i) => ell(0, -i * 6, q, q * 0.62, c[0], c[1], 2.4)).join('') + circ(0, -24, 6, BLUE[0], BLUE[1], 2)));
B.push(sock(352, 576, 28, BLUE), sock(300, 560, -16, MINT, PINK[0]));

// 11. reading spot under the window; 12. bedtime tray on the lower bunk
B.push(openBook(820, 232, -18));
B.push(rect(72, 492, 228, 62, WOOD[0], WOOD[1], 3, 10), rect(80, 499, 212, 48, '#e0b074', WOOD[1], 1.4, 7), book(150, 524, -6, NAVY, 58, 36, 5), openBook(254, 522, 6));
// a few finished drawings, laid together
B.push(drawing(412, 788, -16, 'house', 84, 62), drawing(748, 214, -10, 'sun', 68, 52), drawing(470, 858, 9, 'cat', 56, 40));

// ================================================================
// REAL THINGS, shared by the richer play groups and the company around every hiding place
// ================================================================
const brick = (c) => rect(-12, -6, 24, 13, c[0], c[1], 1.6, 2) + circ(-5, -1, 3, c[0], c[1], 1.2) + circ(5, -1, 3, c[0], c[1], 1.2);
const wcube = (c) => rect(-9, -9, 19, 19, '#fffaf0', c[1], 1.8, 4) + path('M0 -5 L5 4 H-5 Z', c[0]);
const bead = (c) => circ(0, 0, 7.5, c[0], c[1], 1.8) + ell(0, -1, 2.6, 2, c[1]);
const btn = (c) => circ(0, 0, 8.5, c[0], c[1], 1.8) + circ(-2.5, 0, 1.6, c[1]) + circ(2.5, 0, 1.6, c[1]);
const reel = (c) => rect(-10, -9, 20, 18, c[0], c[1], 1.6, 3) + rect(-12, -11, 24, 5, WOOD[0], WOOD[1], 1.4, 2) + rect(-12, 6, 24, 5, WOOD[0], WOOD[1], 1.4, 2);
const yarn = (c) => circ(0, 0, 11, c[0], c[1], 1.8) + line('M-9 -4 Q0 6 9 -3 M-7 6 Q0 -9 8 5', '#fff', 1.2, ' opacity="0.6"');
const tape = (c) => circ(0, 0, 11, c[0], c[1], 1.8) + circ(0, 0, 4.5, CREAM[0], c[1], 1.6);
const wax = (c) => rect(-17, -4.5, 28, 9, c[0], c[1], 1.5, 3) + path('M11 -4.5 L18 -2 V2 L11 4.5 Z', c[0], c[1], 1.5) + rect(-11, -4.5, 15, 9, CREAM[0], c[1], 1);
const brushy = (c) => rect(-20, -2.5, 30, 5, c[0], c[1], 1.2, 2) + rect(8, -3.5, 7, 7, '#c6ced6', '#68727c', 1) + path('M15 -3.5 Q25 -4 26 0 Q23 4 15 3.5 Z', '#8a5a30', '#4a3020', 1);
const drumstick = (c) => rect(-18, -2.5, 32, 5, c[0], c[1], 1.4, 2) + circ(17, 0, 5, c[0], c[1], 1.4);
const flute = (c) => rect(-19, -4, 38, 8, c[0], c[1], 1.6, 3) + [-6, 1, 8].map((a) => circ(a, 0, 1.6, c[1])).join('');
const plank = (c) => rect(-20, -5, 40, 10, c[0], c[1], 1.6, 2) + circ(-14, 0, 1.6, c[1]) + circ(14, 0, 1.6, c[1]);
const wedge = (c) => path('M-13 7 L0 -11 L13 7 Z', c[0], c[1], 1.8);
const mug = (c) => line('M8 -3 q9 1 3 9', c[1], 3) + path('M-9 -9 L-7 8 H7 L9 -9 Z', c[0], c[1], 1.8) + ell(0, -9, 9, 3.5, CREAM[0], c[1], 1.4);
const ringtoy = (c) => ell(0, 0, 11, 8, 'none', c[1], 7) + ell(0, 0, 11, 8, 'none', c[0], 4);
const flat = (c, k) => (k % 3 === 0 ? circ(0, 0, 10, c[0], c[1], 2) : k % 3 === 1 ? rect(-9, -9, 18, 18, c[0], c[1], 2, 3) : path('M-4 -11 H4 V-4 H11 V4 H4 V11 H-4 V4 H-11 V-4 H-4 Z', c[0], c[1], 2));
const boat = (c) => path('M-19 1 H19 L10 11 H-10 Z', c[0], c[1], 1.6) + path('M-10 1 L0 -13 L10 1 Z', c[0], c[1], 1.6) + line('M0 -13 V1', c[1], 1);
const card = (c) => rect(-13, -9, 26, 18, c[0], c[1], 1.4, 1) + line('M-8 -3 H8 M-8 3 H4', c[1], 1);
const turtle = (c) => ell(0, 0, 12, 9, c[0], c[1], 1.8) + circ(15, -1, 5, c[0], c[1], 1.6) + line('M-7 8 v4 M6 8 v4', c[1], 4) + line('M-7 -3 L0 3 L7 -3', c[1], 1.4);
const tree = (c) => rect(-3, 4, 6, 10, WOOD[0], WOOD[1], 1.4) + circ(0, -4, 12, c[0], c[1], 1.8) + circ(-4, -8, 4, '#fff', null, 0, ' opacity="0.25"');
const croc = (c) => path('M-20 4 Q-8 -8 6 -4 L22 -3 V4 L6 5 Q-4 8 -20 4 Z', c[0], c[1], 1.8) + circ(5, -5, 3, c[0], c[1], 1.4) + line('M-8 6 v5 M4 6 v5', c[1], 3.4) + line('M10 1 H20', c[1], 1);
const puppy = (c) => ell(0, 7, 10, 9, c[0], c[1], 1.8) + circ(0, -5, 9, c[0], c[1], 1.8) + ell(-10, -3, 4, 9, c[1]) + ell(10, -3, 4, 9, c[1]) + ell(0, -2, 5, 4, CREAM[0]) + circ(0, -3, 1.8, '#33261e') + circ(-3.5, -8, 1.4, '#22140a') + circ(3.5, -8, 1.4, '#22140a');
const monkey = (c) => ell(0, 8, 9, 9, c[0], c[1], 1.8) + circ(-10, -6, 4.5, '#e8c08a', c[1], 1.6) + circ(10, -6, 4.5, '#e8c08a', c[1], 1.6) + circ(0, -6, 10, c[0], c[1], 1.8) + ell(0, -3, 7, 6, '#e8c08a') + circ(-2.5, -6, 1.4, '#22140a') + circ(2.5, -6, 1.4, '#22140a') + line('M9 12 q12 2 7 -9', c[1], 3);
const BRN = ['#b9793e', '#6e4218'], SIL = ['#d5dde4', '#68727c'], WHT = ['#fbf8f0', '#8d99ac'];
const put = (x, y, inner, rot = 0, sh = true) => B.push(at(x, y, (sh ? ell(3, 6, 12, 6, '#3a2318', null, 0, ' opacity="0.14"') : '') + inner, rot));

// ---- wall shelves full of small treasures, and more drawings ----
function shelf(x0, x1, y, seed) {
  B.push(rect(x0, y, x1 - x0, 8, WOOD[0], WOOD[1], 2, 3), path(`M${x0 + 14} ${y + 8} v10 l12 -10 Z M${x1 - 14} ${y + 8} v10 l-12 -10 Z`, WOOD[1]));
  let x = x0 + 8, k = seed;
  while (x < x1 - 30) {
    const kind = k++ % 5, c = TOYS[(k * 3) % 9];
    if (kind === 0) { for (let i = 0; i < 4; i++) { const h = 24 + ((i * 7 + k) % 12), q = TOYS[(k + i * 2) % 9]; B.push(rect(x + i * 8, y - h, 8, h, q[0], q[1], 1.4, 1)); } x += 40; }
    else if (kind === 1) { B.push(rect(x, y - 26, 22, 26, '#d9f1fa', '#5a92aa', 1.8, 6), rect(x + 2, y - 30, 18, 6, c[0], c[1], 1.4, 2), circ(x + 7, y - 7, 4, RED[0]), circ(x + 15, y - 9, 4, YEL[0]), circ(x + 11, y - 15, 4, MINT[0])); x += 30; }
    else if (kind === 2) { B.push(path(`M${x + 2} ${y - 30} H${x + 22} Q${x + 21} ${y - 14} ${x + 12} ${y - 13} Q${x + 3} ${y - 14} ${x + 2} ${y - 30} Z`, YEL[0], YEL[1], 1.8), line(`M${x + 2} ${y - 26} q-7 2 3 9 M${x + 22} ${y - 26} q7 2 -3 9`, YEL[1], 2.4), rect(x + 9, y - 14, 6, 8, YEL[0], YEL[1], 1.2), rect(x + 4, y - 7, 16, 7, WOOD[0], WOOD[1], 1.4, 1)); x += 34; }
    else if (kind === 3) { B.push(at(x + 18, y - 11, boat(c))); x += 42; }
    else { B.push(at(x + 14, y - 11, yarn(c)), at(x + 40, y - 9, wcube(TOYS[(k + 4) % 9]))); x += 56; }
  }
}
shelf(352, 612, 138, 0); shelf(1146, 1352, 100, 2); shelf(1424, 1562, 134, 1);
[[650, 46, -6, 'flower', 44, 34], [372, 44, 6, 'sun', 46, 34], [530, 36, -3, 'scribble', 50, 36], [1400, 66, 7, 'house', 56, 42], [120, 62, -8, 'rainbow', 56, 40]].forEach((a) => B.push(drawing(...a)));

// ---- the block town: towers, arches and a bridge on both grass fields ----
function arch(x, y, c, d) { put(x, y, block(-18, 4, 0, c, 16, 2) + block(18, 4, 0, c, 16, 2) + path('M-30 -6 H30 V-18 H14 Q0 -4 -14 -18 H-30 Z', d[0], d[1], 1.8)); }
function tower(x, y, c) { put(x, y, block(0, 8, 0, c[0], 18, 2) + block(0, -6, 3, c[1], 16, 1) + path('M-10 -14 L0 -30 L10 -14 Z', c[2][0], c[2][1], 1.8)); }
arch(570, 472, YEL, RED); arch(652, 596, BLUE, ORA); tower(492, 484, [BLUE, YEL, RED]); tower(722, 588, [RED, GRN, BLUE]); tower(536, 604, [PURP, MINT, ORA]);
arch(990, 742, GRN, RED); tower(838, 668, [YEL, RED, BLUE]); tower(1012, 668, [ORA, BLUE, PURP]); tower(500, 740, [GRN, ORA, RED]);

// ---- the farm: animals, tractor, haystacks, trees ----
const cow = (x, y, f) => put(x, y, `<g transform="scale(${f} 1)">` + line('M-10 6 v9 M-3 8 v8 M7 8 v8 M12 6 v9', '#4a3a30', 3) + rect(-15, -9, 29, 18, '#fbf6ea', '#8a7a68', 1.8, 8) + ell(-5, -3, 6, 5, '#4a3a30') + ell(17, -7, 8, 7, '#fbf6ea', '#8a7a68', 1.8) + ell(20, -4, 4, 3, PINK[0]) + circ(17, -9, 1.4, '#22140a') + '</g>');
const pig = (x, y) => put(x, y, line('M-7 6 v7 M6 6 v7', PINK[1], 3.4) + ell(0, 0, 13, 10, PINK[0], PINK[1], 1.8) + circ(12, -3, 7, PINK[0], PINK[1], 1.6) + ell(17, -1, 3, 3.4, PINK[1]) + circ(11, -6, 1.3, '#22140a'));
const hay = (x, y) => put(x, y, path('M-16 10 Q-16 -14 0 -16 Q16 -14 16 10 Z', '#e8c65a', '#a8862f', 1.8) + line('M-9 8 L-5 -9 M0 9 V-12 M9 8 L5 -9', '#b9933e', 1.4));
cow(866, 572, 1); pig(914, 574); hay(938, 494); hay(822, 532);
put(980, 494, rect(-18, -8, 28, 14, RED[0], RED[1], 1.8, 3) + rect(-18, -24, 15, 17, '#cfeaf5', RED[1], 2, 2) + circ(-11, 8, 10, '#3b3a44', '#222', 1.6) + circ(-11, 8, 4, YEL[0]) + circ(11, 9, 6.5, '#3b3a44', '#222', 1.4) + rect(3, -16, 4, 9, '#3b3a44'));
[[820, 490], [938, 590], [1040, 484]].forEach(([x, y]) => put(x, y, tree(GRN)));
// ---- car park, garage, petrol pump and traffic signs ----
B.push(rect(994, 538, 48, 46, '#9a9ca8', '#6a6c78', 1.6, 3));
[[550, RED], [570, BLUE]].forEach(([y, c]) => B.push(at(1018, y, car(0, 0, 0, c), 0, 0.62)));
put(1018, 512, rect(-9, -18, 18, 30, RED[0], RED[1], 1.8, 3) + rect(-6, -14, 12, 9, CREAM[0], RED[1], 1.2) + line('M9 -8 q10 2 7 16', '#3b3a44', 2.6));
put(1140, 500, rect(-24, -12, 48, 32, CREAM[0], CREAM[1], 1.8, 3) + path('M-28 -10 L0 -28 L28 -10 Z', BLUE[0], BLUE[1], 2) + rect(-17, -2, 34, 22, '#7d7f8c', '#4f515c', 1.6, 2) + line('M-17 5 H17 M-17 12 H17', '#4f515c', 1.2));
function sign(x, y, k) { put(x, y, rect(-2, 0, 4, 20, '#9aa0aa', '#5b6270', 1) + (k === 0 ? circ(0, -8, 10, BLUE[0], BLUE[1], 2) + path('M-5 -8 H3 V-12 L7 -8 L3 -4 V-8', '#fff', '#fff', 1.6) : k === 1 ? circ(0, -8, 10, RED[0], RED[1], 2) + rect(-6, -10, 12, 4, '#fff') : rect(-10, -18, 20, 20, NAVY[0], NAVY[1], 2, 3) + line('M-4 -3 V-13 H1 Q7 -10.5 1 -8 H-4', '#fff', 2.4)), 0, false); }
sign(474, 466, 1); sign(744, 520, 0); sign(1232, 430, 2); sign(1052, 640, 0); sign(520, 636, 2); sign(716, 770, 1);

// ---- domino boxes and a second sorting tray ----
put(720, 752, rect(-20, -12, 40, 24, WOOD[0], WOOD[1], 2, 3) + rect(-15, -7, 30, 14, CREAM[0], WOOD[1], 1.2, 2) + circ(-6, 0, 2, '#2a2a33') + circ(6, 0, 2, '#2a2a33'), -16);
put(912, 744, rect(-17, -11, 34, 22, RED[0], RED[1], 2, 3) + line('M-17 -3 H17', CREAM[0], 2.4), 14);
B.push(rect(344, 898, 118, 86, '#3a2318', null, 0, 10, ' opacity="0.2"'), rect(338, 890, 118, 86, WOOD[0], WOOD[1], 3, 10));
[[344, 896], [398, 896], [344, 934], [398, 934]].forEach(([x, y]) => B.push(rect(x, y, 52, 36, '#e8c690', WOOD[1], 1.6, 5)));
[[356, 908, MINT], [376, 920, BLUE], [357, 922, PURP], [378, 905, RED]].forEach(([x, y, c]) => B.push(at(x, y, bead(c))));
[[412, 908, RED], [434, 920, NAVY], [414, 924, ORA]].forEach(([x, y, c]) => B.push(at(x, y, btn(c))));
[[358, 950, PINK], [378, 958, CREAM], [412, 952, ORA], [434, 948, PINK]].forEach(([x, y, c]) => B.push(at(x, y, path('M0 9 L-10 -2 Q-8 -11 0 -10 Q8 -11 10 -2 Z', c[0], c[1], 1.6) + line('M0 8 L-5 -7 M0 8 V-8 M0 8 L5 -7', c[1], 1))));

// ---- craft desk, full ----
[[414, 244, RED], [652, 168, BLUE]].forEach(([x, y, c]) => put(x, y, [-10, 0, 10].map((a, i) => at(a, -14, brushy(TOYS[(i * 2 + 1) % 9]), -90 + a)).join('') + rect(-12, -10, 24, 24, c[0], c[1], 1.8, 5), 0));
put(462, 214, tape(PURP)); put(546, 190, yarn(MINT)); put(530, 292, tape(YEL));
B.push(rect(588, 210, 34, 26, CREAM[0], CREAM[1], 1.4), rect(586, 206, 34, 26, BLUE[0], BLUE[1], 1.4), rect(584, 202, 34, 26, '#fffaf0', CREAM[1], 1.4), at(470, 186, path('M0 -9 C8 -18 20 -4 0 9 C-20 -4 -8 -18 0 -9 Z', PINK[0], PINK[1], 1.4)), at(548, 240, circ(0, 0, 9, YEL[0], YEL[1], 1.4)), at(462, 236, flat(GRN, 1), 12));

// ---- the station by the wooden rails ----
B.push(rect(846, 270, 78, 66, '#cdbfa6', '#8f8168', 2, 4), line('M850 328 H920', YEL[0], 3, ' stroke-dasharray="8 6"'));
put(886, 292, rect(-32, -6, 64, 26, CREAM[0], CREAM[1], 1.8, 2) + path('M-37 -4 L-28 -24 H28 L37 -4 Z', RED[0], RED[1], 2) + rect(-24, 2, 12, 12, BLUE[0], BLUE[1], 1.4) + rect(12, 2, 12, 12, BLUE[0], BLUE[1], 1.4) + rect(-6, 3, 12, 17, WOOD[0], WOOD[1], 1.4));
function person(x, y, c) { put(x, y, path('M-8 14 L-5 -3 H5 L8 14 Z', c[0], c[1], 1.6) + circ(0, -9, 7, '#f3d2ac', '#a9764a', 1.4) + path('M-7 -11 Q0 -22 7 -11 Q0 -15 -7 -11 Z', c[1]) + circ(-2.5, -9, 1, '#22140a') + circ(2.5, -9, 1, '#22140a')); }
person(856, 318, RED); person(878, 322, GRN); person(908, 316, BLUE);
put(696, 300, tree(GRN)); put(906, 372, tree(GRN)); sign(832, 290, 2);

// ---- soft toys, cushions and books on both beds ----
put(102, 180, puppy(PINK)); put(130, 190, monkey(PURP));
B.push(at(70, 250, cushion(0, 0, 46, 36, YEL, { dots: true }), -12), at(262, 408, cushion(0, 0, 48, 38, MINT, { stripes: true }), 14), book(96, 400, 12, NAVY, 46, 32, 5), openBook(236, 252, -8));
B.push(at(312, 190, cushion(0, 0, 40, 34, PINK, { button: true }), 8), book(318, 244, -10, GRN, 40, 30, 5), at(316, 532, monkey(BRN)));

// ---- in and beside the tent: cushions, books, a picnic for the soft toys ----
B.push(cushion(1330, 440, 40, 26, ORA), book(1434, 452, 12, GRN, 32, 22, 4));
put(1356, 434, ell(0, 6, 16, 9, CREAM[0], CREAM[1], 1.6) + circ(-5, 3, 5, RED[0], RED[1], 1.4) + circ(5, 4, 5, ORA[0], ORA[1], 1.4));
put(1228, 478, puppy(CREAM)); put(1262, 484, mug(BLUE)); put(1300, 480, ell(0, 2, 17, 10, CREAM[0], CREAM[1], 1.6) + wedge(YEL));
put(1540, 484, book(0, 0, 8, RED, 40, 28, 5), 0, false); put(1500, 476, monkey(ORA));

// ---- baskets of building bricks ----
function basket(x, y, k) {
  put(x, y, ell(0, -4, 38, 17, '#8a5a2a', '#5a3818', 2) + [[-20, -8], [-4, -13], [14, -9], [-10, -1], [8, 0], [24, -3]].map(([a, b], i) => at(a, b, brick(TOYS[(i + k) % 9]), (i * 37) % 50 - 25)).join('') +
    path('M-38 -4 Q0 20 38 -4 L30 24 Q0 36 -30 24 Z', '#c8955a', '#7e5128', 2.4) + line('M-34 8 Q0 26 34 8 M-32 16 Q0 34 32 16', '#7e5128', 1.6));
}
basket(382, 850, 0); basket(1366, 966, 3); basket(1464, 868, 5); basket(44, 610, 2);

// ================================================================
// HIDDEN OBJECTS — drawn around the origin
// ================================================================
const O = (c) => c[1];
const ART = {
  schaar: line('M-6 3 L27 -9 M-6 -3 L27 9', '#5b6670', 7) + line('M-6 3 L26 -8.6 M-6 -3 L26 8.6', '#d5dde4', 4) +
    ell(-16, -9, 10, 8, 'none', RED[1], 7) + ell(-16, 9, 10, 8, 'none', RED[1], 7) + ell(-16, -9, 10, 8, 'none', RED[0], 4) + ell(-16, 9, 10, 8, 'none', RED[0], 4) + circ(2, 0, 2.6, '#5b6670'),
  sleutel: circ(-13, 0, 10, 'none', O(YEL), 7.5) + circ(-13, 0, 10, 'none', '#f2c23c', 4) + path('M-4 -3 H22 V10 H17 V4 H14 V9 H9 V3 H-4 Z', '#f2c23c', O(YEL), 1.8),
  bril: circ(-13, 0, 10, '#d9f1fa', NAVY[1], 3.6, ' fill-opacity="0.6"') + circ(13, 0, 10, '#d9f1fa', NAVY[1], 3.6, ' fill-opacity="0.6"') + line('M-3 -2 Q0 -6 3 -2 M-23 -2 L-27 -12 L-18 -15 M23 -2 L27 -12 L18 -15', NAVY[1], 3.2) + line('M-17 -4 l5 -3 M9 -4 l5 -3', '#fff', 2),
  potlood: rect(-22, -4.5, 36, 9, '#ffc933', O(YEL), 1.6) + line('M-22 0 H14', '#e8a818', 1.6) + path('M14 -4.5 L28 0 L14 4.5 Z', '#f0cf9e', '#8a6030', 1.4) + path('M23 -1.6 L29 0 L23 1.6 Z', '#33302e') + rect(-28, -4.5, 7, 9, '#f08ca0', PINK[1], 1.4, 2) + rect(-23, -4.5, 4, 9, '#c6ced6', '#68727c', 1),
  liniaal: rect(-30, -7, 60, 14, '#f3d28a', '#8a6428', 1.8, 2) + line([...Array(17)].map((_, i) => `M${-26 + i * 3.25} -7 v${i % 4 ? 4 : 7}`).join(' '), '#6a4818', 1.1) + circ(22, 2, 2.4, '#b98c48', '#8a6428', 1),
  lepel: path('M-26 -2.5 Q-28 0 -26 2.5 L4 2.5 Q8 9 18 9 Q28 8 28 0 Q28 -8 18 -9 Q8 -9 4 -2.5 Z', '#d5dde4', '#5b6670', 2) + ell(18, 0, 7, 5.5, '#eef3f7') + line('M-23 0 H2', '#fff', 1.4),
  munt: circ(1, 2, 13, '#8a6410') + circ(0, 0, 13, '#f4c430', '#96700f', 2) + circ(0, 0, 9, 'none', '#b98716', 1.6) + path('M-3 -3 L1.5 -7 H3 V7 H-0.5 V-2 L-3 0 Z', '#96700f'),
  wekker: line('M-11 16 L-15 22 M11 16 L15 22', RED[1], 4) + circ(-12, -15, 7, YEL[0], O(YEL), 2) + circ(12, -15, 7, YEL[0], O(YEL), 2) + line('M0 -17 V-23 M-4 -23 H4', O(YEL), 2.6) + circ(0, 2, 18, RED[0], RED[1], 2.4) + circ(0, 2, 13, '#fdf9ee', RED[1], 1.4) + line('M0 2 V-7 M0 2 L7 5', '#33302e', 2.4) + circ(0, 2, 2, '#33302e'),
  paperclip: line('M-10 3 H10 Q15 3 15 -1 Q15 -6 10 -6 H-11 Q-16 -6 -16 0 Q-16 7 -10 7 H11 Q18 7 18 0', '#4a5661', 4) + line('M-10 3 H10 Q15 3 15 -1 Q15 -6 10 -6 H-11 Q-16 -6 -16 0 Q-16 7 -10 7 H11 Q18 7 18 0', '#c9d6e0', 1.8),
  knikker: shadow(2, 5, 12, 8, 0.25) + circ(0, 0, 12.5, '#bfe6f2', '#3d6f8e', 2) + path('M-10 4 C-4 -12 2 8 10 -5 C9 5 1 2 -4 8 Z', RED[0]) + path('M-7 7 C0 0 4 10 9 3 C6 10 -1 12 -7 7 Z', YEL[0]) + ell(-5, -6, 3.6, 2.6, '#fff'),
  dobbelsteen: path('M-13 -9 L-13 11 Q-12 15 -8 15 H10 Q14 15 14 11 V-9 Z', '#d8cfbb', '#6e6450', 1.8) + rect(-13, -15, 27, 25, '#fffaf0', '#6e6450', 1.8, 6) + [[-6, -9], [7, -9], [0.5, -2.5], [-6, 4], [7, 4]].map(([x, y]) => circ(x, y, 2.6, '#2a2a33')).join(''),
  jojo: line('M4 -12 C16 -26 30 -10 22 2 C18 10 28 14 30 8', '#fdf9ee', 1.8) + circ(30, 7, 3.6, 'none', '#fdf9ee', 1.8) + circ(3, 3, 15, RED[1]) + circ(0, 0, 15, RED[0], RED[1], 2.2) + circ(0, 0, 9, 'none', CREAM[0], 2.6) + circ(0, 0, 3.6, YEL[0], O(YEL), 1.2),
  tol: rect(-3, -23, 6, 10, WOOD[0], WOOD[1], 1.4, 2) + path('M-17 -8 Q-16 -15 0 -15 Q16 -15 17 -8 Q14 4 2 16 L0 19 L-2 16 Q-14 4 -17 -8 Z', BLUE[0], BLUE[1], 2.2) + path('M-16.5 -6 Q0 0 16.5 -6 L13.5 1 Q0 7 -13.5 1 Z', YEL[0]) + path('M-9 7 Q0 11 9 7 L5 12 Q0 14 -5 12 Z', RED[0]) + ell(0, -11, 9, 2.6, '#cfeaf5'),
  robotje: line('M0 -21 V-27', '#4a5661', 2.4) + circ(0, -28, 3, RED[0], RED[1], 1) + rect(-12, -21, 24, 16, '#b9c8d4', '#4a5661', 2, 4) + circ(-5, -14, 3.4, YEL[0], '#4a5661', 1.2) + circ(5, -14, 3.4, YEL[0], '#4a5661', 1.2) + line('M-5 -8 H5', '#4a5661', 1.6) +
    rect(-19, -3, 6, 17, '#8ea2b2', '#4a5661', 1.6, 3) + rect(13, -3, 6, 17, '#8ea2b2', '#4a5661', 1.6, 3) + rect(-13, -4, 26, 21, '#b9c8d4', '#4a5661', 2, 3) + rect(-7, 1, 14, 9, BLUE[0], '#4a5661', 1.2, 2) + circ(-3, 13.5, 1.8, RED[0]) + circ(3, 13.5, 1.8, GRN[0]) + rect(-11, 17, 8, 8, '#8ea2b2', '#4a5661', 1.6, 2) + rect(3, 17, 8, 8, '#8ea2b2', '#4a5661', 1.6, 2),
  dinosaurus: path('M-30 8 Q-20 6 -14 -4 Q-4 -16 10 -8 Q14 -12 16 -20 Q18 -28 28 -24 Q34 -18 27 -15 Q23 -15 22 -10 Q22 2 14 7 L14 17 H7 L6 10 Q0 12 -5 10 L-6 17 H-13 L-13 8 Q-20 13 -30 8 Z', '#5faa4c', '#2f6a2a', 2) +
    path('M-13 -5 L-12 -13 L-5 -10 L-1 -18 L5 -12 L10 -16 L11 -8 Q0 -14 -13 -5 Z', '#f0914a', '#a85420', 1.4) + circ(25, -21, 1.8, '#16240f') + circ(-2, -2, 2.4, '#8fcf74') + circ(7, 1, 2, '#8fcf74') + circ(-8, 3, 1.8, '#8fcf74'),
  teddybeer: circ(-10, -19, 6, '#b9793e', '#6e4218', 2) + circ(10, -19, 6, '#b9793e', '#6e4218', 2) + circ(-10, -19, 2.6, '#e8c08a') + circ(10, -19, 2.6, '#e8c08a') + ell(-14, 5, 6, 10, '#b9793e', '#6e4218', 2, ' transform="rotate(30 -14 5)"') + ell(14, 5, 6, 10, '#b9793e', '#6e4218', 2, ' transform="rotate(-30 14 5)"') +
    ell(0, 9, 13, 14, '#b9793e', '#6e4218', 2) + ell(0, 11, 7, 8, '#e8c08a') + circ(-10, 20, 7, '#b9793e', '#6e4218', 2) + circ(10, 20, 7, '#b9793e', '#6e4218', 2) + circ(-10, 20, 3.2, '#e8c08a') + circ(10, 20, 3.2, '#e8c08a') + circ(0, -10, 12, '#b9793e', '#6e4218', 2) + ell(0, -6, 6, 5, '#e8c08a') + ell(0, -8, 2.6, 2, '#3a2210') + circ(-5, -12, 1.8, '#22140a') + circ(5, -12, 1.8, '#22140a'),
  vliegtuigje: path('M30 -2 L-28 -17 L-18 -1 Z', '#ffffff', '#7d8aa0', 1.8) + path('M30 -2 L-18 -1 L-20 12 Z', '#c9d5e6', '#7d8aa0', 1.8) + path('M30 -2 L-28 14 L-20 2 L-18 -1 Z', '#eef2f8', '#7d8aa0', 1.8) + line('M-18 -1 L28 -2', '#7d8aa0', 1.4),
  toverstaf: line('M-28 15 L8 -3', '#4a2a50', 7.5) + line('M-27 14.5 L8 -3', '#8a5aa8', 4.5) + line('M-28 15 L-21 11.5', '#fdf9ee', 4.5) + path('M15 -19 L19 -10 L29 -9 L21.5 -2.5 L24 8 L15 2.5 L6 8 L8.5 -2.5 L1 -9 L11 -10 Z', '#ffd93d', '#a8790c', 2) + circ(15, -4, 3, '#fff3b0') + line('M30 -18 l4 -4 M28 7 l5 3 M2 -18 l-3 -5', '#ffe680', 2),
  puzzelstukje: path('M-12 -12 H-4 C-8 -21 8 -21 4 -12 H12 V-4 C21 -8 21 8 12 4 V12 H4 C8 3 -8 3 -4 12 H-12 V4 C-3 8 -3 -8 -12 -4 Z', '#5ab4dc', '#1f5f80', 2.2) + path('M-10 3 Q0 -9 11 -3 V-10 H-10 Z', '#a6dcf0') + path('M-9 9 Q0 -1 9 9 Z', '#6fb35c'),
  kroon: path('M-20 12 L-22 -13 L-11 -2 L0 -18 L11 -2 L22 -13 L20 12 Z', '#ffcf3a', '#a0750c', 2.2) + rect(-20, 6, 40, 9, '#f0b520', '#a0750c', 1.8, 2) + circ(-22, -14, 3, '#fff0a8', '#a0750c', 1.4) + circ(0, -19, 3, '#fff0a8', '#a0750c', 1.4) + circ(22, -14, 3, '#fff0a8', '#a0750c', 1.4) + circ(0, 10.5, 3.2, RED[0], RED[1], 1) + circ(-11, 10.5, 2.4, BLUE[0]) + circ(11, 10.5, 2.4, BLUE[0]),
};

// name, then three placements: [x, y, scale, rotate]
const HIDE = [
  ['schaar', 'Schaar', [[436, 236, 0.69, -34], [214, 724, 0.69, 24], [515, 758, 0.65, 160]]],
  ['sleutel', 'Sleutel', [[1062, 728, 0.62, -28], [66, 614, 0.65, 40], [692, 950, 0.65, 100]]],
  ['bril', 'Bril', [[834, 221, 0.72, -16], [262, 518, 0.68, 8], [1518, 878, 0.68, -12]]],
  ['potlood', 'Potlood', [[608, 724, 0.69, -74], [504, 264, 0.65, 8], [1340, 912, 0.73, 36]]],
  ['liniaal', 'Liniaal', [[500, 188, 0.69, -5], [760, 290, 0.69, 72], [1418, 872, 0.65, -74]]],
  ['lepel', 'Lepel', [[1064, 228, 0.69, -58], [1208, 908, 0.65, -30], [636, 926, 0.65, -30]]],
  ['munt', 'Munt', [[1064, 680, 0.84, 0], [146, 612, 0.84, 0], [556, 568, 0.79, 0]]],
  ['wekker', 'Wekker', [[108, 514, 0.68, -12], [548, 530, 0.68, 0], [1160, 864, 0.72, -6]]],
  ['paperclip', 'Paperclip', [[590, 274, 0.82, -30], [1482, 842, 0.82, 20], [1134, 684, 0.82, 72]]],
  ['knikker', 'Knikker', [[1346, 791, 0.87, 0], [1122, 730, 0.87, 0], [956, 238, 0.87, 0]]],
  ['dobbelsteen', 'Dobbelsteen', [[612, 502, 0.8, 14], [808, 694, 0.8, -18], [1474, 928, 0.8, 8]]],
  ['jojo', 'Jojo', [[800, 340, 0.68, 0], [1124, 280, 0.68, 30], [262, 690, 0.76, -20]]],
  ['tol', 'Tol', [[634, 180, 0.62, -8], [1268, 792, 0.65, 14], [722, 908, 0.65, 26]]],
  ['robotje', 'Robotje', [[1002, 196, 0.69, -10], [1090, 450, 0.69, -76], [520, 912, 0.73, 14]]],
  ['dinosaurus', 'Dinosaurus', [[668, 562, 0.65, 0], [958, 535, 0.65, 4], [786, 884, 0.69, -8]]],
  ['teddybeer', 'Teddybeer', [[210, 316, 0.77, 18], [1388, 416, 0.69, -20], [1246, 858, 0.73, 10]]],
  ['vliegtuigje', 'Vliegtuigje', [[544, 704, 0.65, -18], [736, 208, 0.65, 24], [414, 788, 0.69, 148]]],
  ['toverstaf', 'Toverstaf', [[196, 650, 0.73, -10], [1278, 954, 0.69, 30], [600, 560, 0.65, -40]]],
  ['puzzelstukje', 'Puzzelstukje', [[706, 500, 0.73, 22], [154, 784, 0.73, -28], [1140, 556, 0.73, 40]]],
  ['kroon', 'Kroon', [[104, 748, 0.77, -22], [1188, 954, 0.73, 16], [1046, 915, 0.73, -8]]],
];

// ================================================================
// COMPANY: at every hiding place a few real things of the same sort of shape or colour, on the
// same surface, so a small target is one of a family (never a second one of a hidden kind).
// Per place: [dx, dy, turn]; the list per object says what lies there, in turn.
// ================================================================
const KIN = {
  schaar: [[yarn, RED], [wax, RED], [tape, RED], [brushy, RED]],
  sleutel: [[btn, YEL], [reel, YEL], [wax, YEL], [bead, YEL]],
  bril: [[tape, NAVY], [yarn, NAVY], [btn, NAVY], [reel, NAVY]],
  potlood: [[wax, YEL], [brushy, YEL], [drumstick, ORA], [wax, ORA]],
  liniaal: [[plank, YEL], [plank, WOOD], [plank, CREAM], [drumstick, WOOD]],
  lepel: [[brushy, SIL], [drumstick, SIL], [flute, SIL], [brushy, SIL]],
  munt: [[btn, YEL], [bead, ORA], [btn, ORA], [bead, YEL]],
  wekker: [[yarn, RED], [mug, RED], [ringtoy, RED], [tape, YEL]],
  paperclip: [[reel, SIL], [btn, SIL], [bead, SIL], [ringtoy, SIL]],
  knikker: [[bead, BLUE], [bead, RED], [bead, MINT], [bead, YEL]],
  dobbelsteen: [[wcube, RED], [wcube, NAVY], [wcube, GRN], [wcube, PURP]],
  jojo: [[yarn, RED], [btn, RED], [tape, RED], [reel, RED]],
  tol: [[reel, BLUE], [wedge, BLUE], [bead, YEL], [yarn, BLUE]],
  robotje: [[brick, SIL], [brick, BLUE], [reel, SIL], [brick, SIL]],
  dinosaurus: [[turtle, GRN], [croc, GRN], [tree, GRN], [turtle, MINT]],
  teddybeer: [[puppy, BRN], [monkey, BRN], [puppy, ORA], [monkey, ORA]],
  vliegtuigje: [[boat, WHT], [card, WHT], [boat, CREAM], [card, BLUE]],
  toverstaf: [[brushy, PURP], [drumstick, PURP], [flute, PURP], [wax, PURP]],
  puzzelstukje: [[flat, BLUE], [flat, MINT], [flat, BLUE], [flat, NAVY]],
  kroon: [[wedge, YEL], [brick, YEL], [mug, YEL], [wedge, ORA]],
};
const RING = [[-32, -12], [31, -15], [-24, 24], [29, 20]];
// only where the surface asks for other places, or the game around it already gives the company
const AT = {
  'schaar#0': [[-34, 6], [30, -20], [34, 16]], 'sleutel#0': [[-4, -22], [30, -6]], 'munt#0': [[30, 30]],
  'paperclip#0': [[-38, -4], [36, -16], [30, 22], [-22, -30]], 'liniaal#0': [[-20, 24], [30, 22], [2, -24]], 'tol#0': [[-30, 6], [28, 16], [-16, 28]],
  'potlood#1': [[-4, -22], [34, 12], [-34, 10]], 'potlood#0': [[-24, -6], [20, 20]], 'dobbelsteen#0': [], 'dobbelsteen#1': [[-30, -10], [8, -34]],
  'wekker#0': [[-30, 0], [34, -4], [22, -28], [-20, -28]], 'bril#0': [[-36, -16], [34, 20], [-30, 24]], 'bril#1': [[-34, -20], [36, -8], [30, 26]],
  'lepel#0': [[-30, -6], [28, 22], [-18, 28]], 'jojo#0': [[-34, -20], [34, -10], [2, -30], [-30, 6]], 'jojo#1': [[-30, -14], [-28, 20], [26, 26]],
  'knikker#0': [[-20, -4], [22, -10], [-2, 22]], 'knikker#2': [[-24, 4], [24, -6], [6, 24], [-16, -20]],
  'sleutel#2': [[-8, -30], [28, -8], [14, 26]], 'lepel#2': [[-30, 8], [2, -28], [32, -18]], 'tol#2': [[-30, -8], [28, -16], [22, 22]],
  'robotje#2': [[-32, -10], [30, -16], [30, 20], [-28, 22]], 'dinosaurus#2': [[-36, 6], [34, 8], [-20, -20], [24, -20]], 'kroon#2': [[-34, -4], [30, -12], [-20, 26], [26, 26]],
  'teddybeer#0': [[-40, -18], [38, -22], [-36, 14]], 'teddybeer#1': [[-36, 6], [36, 8], [30, -20]], 'teddybeer#2': [[-36, -2], [34, -12], [-24, 28]],
  'liniaal#2': [[-22, -6], [22, 10], [-18, 30]], 'dobbelsteen#2': [[-28, -4], [26, 6], [-6, -26], [10, 26]], 'bril#2': [[-32, -10], [32, -14], [-26, 22]],
  'paperclip#1': [[-30, -6], [28, -14], [-20, 26], [22, 26]], 'robotje#1': [[-36, -4], [34, -6], [-18, 24], [20, 26]],
};
const spun = mulberry32(77);
HIDE.forEach(([id, , places]) => places.forEach(([x, y], k) => {
  (AT[`${id}#${k}`] || RING).forEach(([dx, dy], i) => {
    const [thing, col] = KIN[id][(i + k) % 4];
    put(x + dx, y + dy, thing(col, i + k), Math.round(spun() * 50 - 25));
  });
}));

const objects = HIDE.map(([id, name, [a, ...rest]]) => {
  const p = ([x, y, scale, rotate]) => ({ x, y, scale, rotate });
  return { id, name, svg: ART[id], ...p(a), spots: rest.map(p) };
});

// ================================================================
// FOREGROUND — the games' own pieces, blanket edges, a tent flap and a plant over some hiding places
// ================================================================
const F = [];
function plant(x, y, k = 1) {
  return at(x, y, [-150, -105, -62, -20, 25].map((a, i) => at(0, -6, path('M0 0 Q14 -12 34 0 Q14 12 0 0 Z', i % 2 ? GRN[0] : '#5da34e', GRN[1], 1.8), a)).join('') + path('M-15 -4 H15 L11 20 H-11 Z', ORA[0], ORA[1], 2.2) + rect(-17, -8, 34, 8, '#f6a86a', ORA[1], 1.8, 3), 0, k);
}
// bed: the quilt over the bear, the blanket edge over the tray
F.push(path('M180 334 Q206 318 232 332 Q250 322 262 336 L258 356 Q220 344 178 356 Z', RED[0], RED[1], 2.4));
F.push(path('M66 540 Q100 524 128 536 Q170 528 196 546 L190 562 H66 Z', MINT[0], MINT[1], 2.4), path('M292 500 Q316 494 334 508 L340 544 Q314 548 296 532 Q310 516 292 500 Z', MINT[0], MINT[1], 2.4));
// dressing pile: scarf ends and a ribbon
F.push(ribbon(108, 762, -14, BLUE), ribbon(218, 662, 30, YEL), sock(92, 638, -12, PURP));
// desk, castle, box, train, reading spot
F.push(crayon(424, 252, 16, BLUE, 34), crayon(518, 274, -14, ORA, 34), paintPot(1086, 236, BLUE));
F.push(white(626, 514, BLUE, -8, 18), block(688, 580, 12, YEL, 18, 2), block(706, 536, -10, BLUE, 22, 0), block(590, 604, 8, NAVY, 22, 1));
F.push(crayon(624, 744, -40, BLUE, 34), crayon(800, 378, -4, GRN, 30), block(1112, 298, 8, YEL, 22, 0));
F.push(domino(824, 708, 64, 2, 4), button(1074, 690, YEL, 7), shell(1136, 737, CREAM, 40));
// tea party, marble run, tent flap, plants, book corners
F.push(cup(1230, 926, PINK), plant(1326, 810, 0.55), plant(1452, 452, 0.9), plant(1166, 222, 0.7), plant(52, 800, 0.8));
F.push(path('M1352 442 Q1384 434 1420 446 Q1408 464 1366 460 Z', '#efe0bc', '#b39a68', 2.4));
F.push(book(1497, 858, 18, ORA, 34, 24, 4));
F.push(cylinderBlock(1064, 934, YEL));

// ================================================================
// AMBIENT — dust in the light, curtains, fairy lights, fish and bubbles, guinea pig, torch glow.
// ================================================================
const motes = [[862, 428], [858, 176], [640, 500], [604, 632], [652, 440], [472, 812], [640, 870], [700, 600], [804, 480], [500, 830]];
const A = motes.map(([x, y], i) => live(`${ID}-mote ${ID}-mote-${i % 4}`, circ(x, y, 2.6, '#fff6cc')));
A.push(live(`${ID}-lamp`, circ(1456, 444, 26, `url(#${ID}-glow)`)));
B.push(...A);

const style = `
@media (prefers-reduced-motion: no-preference) {
  .${ID}-curtain { transform-box: fill-box; transform-origin: 50% 0; animation: ${ID}-sway 7s ease-in-out infinite; }
  .${ID}-curtain-2 { animation-duration: 8.4s; animation-delay: -3s; }
  @keyframes ${ID}-sway { 0%, 100% { transform: skewX(0deg); } 50% { transform: skewX(1.6deg); } }
  .${ID}-light { animation: ${ID}-twinkle 3.6s ease-in-out infinite alternate; }
  .${ID}-light-1 { animation-delay: -1s; } .${ID}-light-2 { animation-delay: -2.1s; } .${ID}-light-3 { animation-delay: -2.9s; }
  @keyframes ${ID}-twinkle { from { opacity: 0.25; } to { opacity: 1; } }
  .${ID}-mote { opacity: 0.7; animation: ${ID}-float 9s ease-in-out infinite; }
  .${ID}-mote-1 { animation-duration: 11s; animation-delay: -3s; } .${ID}-mote-2 { animation-duration: 8s; animation-delay: -5s; } .${ID}-mote-3 { animation-duration: 12s; animation-delay: -7s; }
  @keyframes ${ID}-float { 0%, 100% { transform: translate(0, 0); opacity: 0.15; } 50% { transform: translate(8px, -14px); opacity: 0.85; } }
  .${ID}-fish { animation: ${ID}-swim 8s ease-in-out infinite; }
  @keyframes ${ID}-swim { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-12px, 9px); } }
  .${ID}-bubble { animation: ${ID}-rise 3.2s ease-in infinite; }
  .${ID}-bubble-1 { animation-delay: -1.1s; } .${ID}-bubble-2 { animation-delay: -2.2s; }
  @keyframes ${ID}-rise { 0% { transform: translateY(5px); opacity: 0; } 40% { opacity: 1; } 100% { transform: translateY(-6px); opacity: 0; } }
  .${ID}-piggy { transform-box: fill-box; transform-origin: 50% 100%; animation: ${ID}-breathe 2.6s ease-in-out infinite; }
  @keyframes ${ID}-breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.02, 1.04); } }
  .${ID}-lamp { animation: ${ID}-twinkle 5s ease-in-out infinite alternate; }
}
`;

const defs = [
  `<linearGradient id="${ID}-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f7fc0"/><stop offset="0.55" stop-color="#e79aa8"/><stop offset="1" stop-color="#ffd58a"/></linearGradient>`,
  `<linearGradient id="${ID}-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0" stop-opacity="0.5"/><stop offset="1" stop-color="#ffcf78" stop-opacity="0.14"/></linearGradient>`,
  `<radialGradient id="${ID}-glow"><stop offset="0" stop-color="#ffe7a0" stop-opacity="0.8"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>`,
].join('');

export default {
  id: ID,
  title: 'De Kinderkamer',
  subtitle: 'Wie ruimt dit allemaal op?',
  thumbColor: '#7ec3e6',
  since: '2027-01-02',
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie: on the ledge under the window, on the toy-chest lid, on the cupboard's top edge.
  secret: {
    spots: [
      { x: 648, y: 126, scale: 0.6, rotate: 0, flip: false },
      { x: 1100, y: 78, scale: 0.6, rotate: 0, flip: true },
      { x: 1560, y: 505, scale: 0.55, rotate: 0, flip: true },
    ],
  },
};
