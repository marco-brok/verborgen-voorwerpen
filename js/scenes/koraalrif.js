// Het Koraalrif — a crowded, colourful reef seen from just under the waterline.
//
// Generated procedurally: small helpers build SVG strings and a seeded PRNG (mulberry32) scatters the
// growth, so the markup is identical on every load.
//
// Layout, back to front: a strip of sky and the waterline → turquoise water with still light rays →
// far violet reef with arches → kelp, the mooring chain, an old net and a sunken mast → two rock
// towers (left with the octopus and a dark arch, right with ledges) → two coral pillars → sand with a
// sunken rowing boat and a half-buried wreck chest → the front row of coral and sea grass.
//
// Every hidden thing rests on a ledge, a coral plate, the boat or the sand, or hangs in the net, on the
// chain, the mast or a kelp stalk. Only the jellyfish, the seahorse and the bottle float.
// No second instance of a hidden kind anywhere: no other shells, starfish, crabs, anchors, bottles,
// cups, spoons, keys or coins. The chest spills plates, a teapot, boots, a comb, a mirror, books.

const ID = 'koraalrif';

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
const at = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
const path = (d, fill, stroke, sw = 2, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra}/>`;
const line = (d, stroke, sw, extra = '') => path(d, 'none', stroke, sw, extra);
const circ = (x, y, rr, fill, stroke, sw = 2, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const ell = (x, y, rx, ry, fill, stroke, sw = 2, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, rx = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
const shadow = (x, y, rx, ry, o = 0.22) => ell(x, y, rx, ry, '#0d2a4a', null, 0, ` opacity="${o}"`);

// colour pairs [fill, darker outline]
const PINK = ['#ff7f93', '#b83a5e'], CORAL = ['#ff8a63', '#b8432a'], ORANGE = ['#ffa63a', '#b0600c'],
  YELLOW = ['#ffd451', '#a87708'], VIOLET = ['#a77be0', '#5c3a96'], PURPLE = ['#d46fc4', '#8a2f7e'],
  TEAL = ['#3fc4ae', '#17766a'], GREEN = ['#6fc46a', '#2f7a3c'], RED = ['#ee5a5a', '#94222c'],
  BLUE = ['#5a9ee8', '#2a5a9c'], CREAM = ['#f4dcb4', '#a8825a'];
const WARM = [PINK, CORAL, ORANGE, YELLOW, VIOLET, PURPLE, TEAL, RED, BLUE];

// ================================================================
// REEF BUILDING BLOCKS (all grow upward from x, y)
// ================================================================
function branching(x, y, h, [c, d], w = 9) {
  const seg = [];
  (function grow(px, py, ang, len, depth) {
    const nx = px + Math.sin(ang) * len, ny = py - Math.cos(ang) * len;
    seg.push([px, py, nx, ny, depth]);
    if (depth > 0) { grow(nx, ny, ang - r(0.3, 0.75), len * 0.78, depth - 1); grow(nx, ny, ang + r(0.3, 0.75), len * 0.78, depth - 1); }
  })(x, y, r(-0.15, 0.15), h * 0.42, 2);
  const by = (dep) => seg.filter((s) => s[4] === dep).map((s) => `M${n(s[0])} ${n(s[1])}L${n(s[2])} ${n(s[3])}`).join('');
  let out = '', tips = '';
  [2, 1, 0].forEach((dep) => { const sw = w * (0.5 + dep * 0.25); out += line(by(dep), d, sw + 3.6) + line(by(dep), c, sw); });
  seg.filter((s) => s[4] === 0).forEach((s) => { tips += `M${n(s[2])} ${n(s[3])}h0.1`; });
  return out + line(tips, '#fff1d8', w * 0.34);
}
function brain(x, y, rx, [c, d]) {
  const ry = rx * 0.62;
  let g = path(`M${x - rx} ${y} C${x - rx} ${n(y - ry * 1.5)} ${x + rx} ${n(y - ry * 1.5)} ${x + rx} ${y} Z`, c, d, 2.6);
  for (let i = 1; i < 4; i++) {
    const yy = y - ry * 1.05 * i / 3.7, w = rx * (1 - (i / 4.3) ** 2) - 6;
    let p = `M${n(x - w)} ${n(yy)}`; const k = Math.max(3, Math.round(w / 9));
    for (let j = 0; j < k; j++) p += `q${n(w / k)} ${j % 2 ? 8 : -8} ${n(2 * w / k)} 0`;
    g += line(p, d, 2.2);
  }
  return g + line(`M${n(x - rx * 0.6)} ${n(y - ry * 0.72)}Q${n(x - rx * 0.2)} ${n(y - ry * 1.08)} ${n(x + rx * 0.2)} ${n(y - ry * 1.02)}`, '#ffffff', 3, ' opacity="0.45"');
}
// a lacy sea fan: thin twigs with cross-links (deliberately open, so it never reads as a shell)
function fan(x, y, rr, [c, d]) {
  let p = '', net = '', tips = '';
  const rows = [[], [], []];
  for (let i = 0; i < 7; i++) {
    const a = -1.25 + i * 0.417 + r(-0.08, 0.08);
    [0.45, 0.82, 1.15].forEach((k, j) => rows[j].push([x + Math.sin(a + r(-0.1, 0.1)) * rr * k, y - 6 - Math.cos(a) * rr * k * r(0.9, 1.08)]));
  }
  for (let i = 0; i < 7; i++) {
    const [p0, p1, p2] = rows.map((q) => q[i]);
    p += `M${x} ${y}L${n(p0[0])} ${n(p0[1])}L${n(p1[0])} ${n(p1[1])}L${n(p2[0])} ${n(p2[1])}`; tips += `M${n(p2[0])} ${n(p2[1])}h0.1`;
    if (i < 6) for (let j = 0; j < 2; j++) net += `M${n(rows[j][i][0])} ${n(rows[j][i][1])}L${n(rows[j + 1][i + 1][0])} ${n(rows[j + 1][i + 1][1])}M${n(rows[j][i][0])} ${n(rows[j][i][1])}L${n(rows[j][i + 1][0])} ${n(rows[j][i + 1][1])}`;
  }
  return line(net, d, 2.2) + line(p, d, 6.4) + line(p, c, 3.4) + line(tips, c, 8);
}
function tubes(x, y, count, h, [c, d]) {
  let g = '';
  for (let i = 0; i < count; i++) {
    const bx = x + (i - (count - 1) / 2) * r(13, 17), th = h * r(0.55, 1), w = r(11, 16), lean = r(-8, 8);
    g += path(`M${n(bx - w / 2)} ${y}Q${n(bx - w / 2 + lean * 0.3)} ${n(y - th * 0.6)} ${n(bx - w / 2 + lean)} ${n(y - th)}h${n(w)}Q${n(bx + w / 2 + lean * 0.3)} ${n(y - th * 0.6)} ${n(bx + w / 2)} ${y}Z`, c, d, 2.2) +
      ell(bx + lean, y - th, w / 2 + 1.5, 4, d, c, 2) + line(`M${n(bx - w * 0.2)} ${n(y - th * 0.2)}L${n(bx - w * 0.2 + lean * 0.7)} ${n(y - th * 0.8)}`, '#ffffff', 2.2, ' opacity="0.35"');
  }
  return g;
}
function sponge(x, y, w, h, [c, d]) {
  let g = path(`M${n(x - w * 0.3)} ${y}C${n(x - w * 0.62)} ${n(y - h * 0.5)} ${n(x - w * 0.55)} ${n(y - h)} ${x} ${n(y - h)}C${n(x + w * 0.55)} ${n(y - h)} ${n(x + w * 0.62)} ${n(y - h * 0.5)} ${n(x + w * 0.3)} ${y}Z`, c, d, 2.4);
  for (let i = 0; i < 6; i++) g += ell(x + r(-w * 0.3, w * 0.3), y - r(h * 0.15, h * 0.85), r(2.2, 4.6), r(2, 3.6), d, null, 0, ' opacity="0.75"');
  return g;
}
const tentacles = (x, y, w, [c, d]) => {
  let p = '', tips = '';
  const k = Math.round(w / 6);
  for (let i = 0; i <= k; i++) {
    const t = i / k, bx = x - w * 0.34 + w * 0.68 * t, ex = x - w * 0.7 + w * 1.4 * t + r(-4, 4), ey = y - w * 0.5 - Math.sin(t * Math.PI) * w * 0.34 + r(-4, 4);
    p += `M${n(bx)} ${n(y - 10)}Q${n(bx + r(-6, 6))} ${n(y - w * 0.45)} ${n(ex)} ${n(ey)}`; tips += `M${n(ex)} ${n(ey)}h0.1`;
  }
  return line(p, d, 8.4) + line(p, c, 5.4) + line(tips, '#fff1d8', 6);
};
const anemone = (x, y, w, col, cls = '') => {
  const t = tentacles(x, y, w, col);
  return (cls ? live(cls, t) : t) + path(`M${n(x - w * 0.42)} ${y}Q${n(x - w * 0.5)} ${y - 18} ${n(x - w * 0.34)} ${y - 16}H${n(x + w * 0.34)}Q${n(x + w * 0.5)} ${y - 18} ${n(x + w * 0.42)} ${y}Z`, col[1], '#3a1c4a', 2);
};
function grass(x, y, count, h, col = '#2f9c6a', sw = 4) {
  let a = '', b = '';
  for (let i = 0; i < count; i++) {
    const bx = x + r(-count * 2.2, count * 2.2), hh = h * r(0.55, 1), lean = r(-16, 16);
    const p = `M${n(bx)} ${y}Q${n(bx - lean * 0.4)} ${n(y - hh * 0.55)} ${n(bx + lean)} ${n(y - hh)}`;
    if (i % 2) a += p; else b += p;
  }
  return line(a, col, sw) + line(b, '#57c27e', sw * 0.8);
}
function pebbles(x, y, w, h, count, cols = ['#d9b98a', '#c59a86', '#b9a6c4', '#e8d2a4', '#9fb8b4']) {
  let g = '';
  for (let i = 0; i < count; i++) g += ell(x + r(0, w), y + r(0, h), r(3, 8), r(2.4, 5), pick(cols), '#8a6a58', 1.2);
  return g;
}
// a little round urchin-free filler: a cluster of bumpy polyps
function polyps(x, y, count, [c, d], rr = 7) {
  let g = '';
  for (let i = 0; i < count; i++) { const px = x + r(-rr * 2.6, rr * 2.6), py = y - r(0, rr * 1.6), k = r(rr * 0.6, rr); g += circ(px, py, k, c, d, 1.8) + circ(px, py, k * 0.35, d); }
  return g;
}
function growth(x, y, s = 1, col) {
  const c = col || pick(WARM), t = ri(0, 5);
  if (t === 0) return branching(x, y, r(46, 76) * s, c, 7 * s);
  if (t === 1) return brain(n(x), n(y), r(24, 40) * s, c);
  if (t === 2) return fan(n(x), n(y), r(26, 44) * s, c);
  if (t === 3) return tubes(x, y, ri(3, 5), r(34, 62) * s, c);
  if (t === 4) return sponge(n(x), n(y), r(28, 46) * s, r(30, 56) * s, c);
  return polyps(x, y, ri(7, 11), c, 7 * s);
}

// rock mass with bumps and speckles
function rock(d, fill, stroke, box, specks = 30) {
  let g = path(d, fill, stroke, 3.4);
  const [x, y, w, h] = box;
  for (let i = 0; i < specks; i++) { const px = x + r(0.1, 0.9) * w, py = y + r(0.1, 0.9) * h; g += ell(px, py, r(5, 16), r(3, 9), pick(['#a790c4', '#8d78b4', '#5f4f8c', '#c08aa8', '#6f9aa8']), null, 0, ' opacity="0.55"'); }
  for (let i = 0; i < specks / 3; i++) { const px = x + r(0.1, 0.8) * w, py = y + r(0.1, 0.9) * h; g += line(`M${n(px)} ${n(py)}q${n(r(10, 22))} ${n(r(-4, 8))} ${n(r(24, 40))} ${n(r(0, 14))}`, '#4a3a72', 2.4, ' opacity="0.6"'); }
  return g;
}
// a flat stone shelf whose TOP is at y
function ledge(x, y, w) {
  const x2 = x + w;
  return path(`M${x} ${y}H${x2}Q${x2 + 12} ${y + 8} ${x2 - 4} ${y + 18}Q${n(x + w * 0.66)} ${y + 34} ${n(x + w * 0.4)} ${y + 24}Q${n(x + w * 0.2)} ${y + 36} ${x + 4} ${y + 20}Q${x - 8} ${y + 8} ${x} ${y}Z`, '#8a74b0', '#46366e', 3) +
    line(`M${x + 6} ${y + 3}H${x2 - 6}`, '#d9bfe4', 5) + line(`M${x + 20} ${y + 16}q20 8 40 0`, '#5a4a88', 2.4);
}
// a table coral: a wide flat plate on a short trunk, top at y
function plate(x, y, w, [c, d]) {
  let g = path(`M${x - 14} ${y + 46}Q${x - 6} ${y + 26} ${x - 22} ${y + 8}H${x + 22}Q${x + 6} ${y + 26} ${x + 14} ${y + 46}Z`, c, d, 2.4);
  g += path(`M${n(x - w / 2)} ${y}H${n(x + w / 2)}Q${n(x + w / 2 + 8)} ${y + 9} ${n(x + w / 2 - 10)} ${y + 13}Q${x} ${y + 24} ${n(x - w / 2 + 10)} ${y + 13}Q${n(x - w / 2 - 8)} ${y + 9} ${n(x - w / 2)} ${y}Z`, c, d, 2.6);
  let f = '';
  for (let px = x - w / 2 + 12; px < x + w / 2 - 6; px += 11) f += `M${n(px)} ${y + 6}l${n(r(-3, 3))} ${n(r(5, 8))}`;
  return g + line(f, d, 2) + line(`M${n(x - w / 2 + 6)} ${y + 2.6}H${n(x + w / 2 - 6)}`, '#fff1d8', 3, ' opacity="0.7"');
}

// ---- sea life (decoys and scenery) ----
function fish(x, y, s, [c, d], f = 1, type = 0) {
  let b;
  if (type === 0) b = path('M-16 0Q-4 -13 12 -5Q18 0 12 5Q-4 13 -16 0ZM-15 0L-26 -9V9Z', c, d, 1.8) + line('M-2 -7Q2 0 -2 7', '#fff6e0', 3);
  else if (type === 1) b = path('M-13 0Q-8 -18 6 -15Q18 -8 18 0Q18 8 6 15Q-8 18 -13 0ZM-12 0L-23 -10V10Z', c, d, 1.8) + line('M-3 -14V14M6 -13V13', d, 3) ;
  else if (type === 2) b = path('M-22 0Q-4 -8 20 -2Q24 0 20 2Q-4 8 -22 0ZM-20 0L-29 -7V7Z', c, d, 1.6) + line('M-14 0H14', '#ffffff', 1.6, ' opacity="0.7"');
  else b = path('M-12 -2Q0 -10 10 -8L20 0L10 8Q0 10 -12 2ZM-11 0L-22 -8V8ZM-2 -8Q0 -19 9 -16L6 -9ZM-2 8Q0 19 9 16L6 9Z', c, d, 1.8);
  return at(x, y, `<g transform="scale(${n(s * f)} ${n(s)})">${b}${circ(10, -2, 2.6, '#fff')}${circ(10.6, -2, 1.4, '#14202e')}</g>`);
}
function school(x, y, count, col, f, type, sx, sy, s = 0.9) {
  let g = '';
  const cols = 4;
  for (let i = 0; i < count; i++) g += fish(x + (i % cols) * sx + r(-8, 8) + (Math.floor(i / cols) % 2) * 16, y + Math.floor(i / cols) * sy + r(-6, 6), s * r(0.8, 1.05), col, f, type);
  return g;
}
const bubble = (x, y, rr) => circ(x, y, rr, '#e8fbff', '#ffffff', 1.4, ' fill-opacity="0.18" stroke-opacity="0.75"') + circ(x - rr * 0.35, y - rr * 0.35, rr * 0.22, '#ffffff');
function kelp(x, y0, y1, amp, col = '#4f9a4a', dk = '#24603a', side = 1) {
  const step = (y0 - y1) / 6; let p = `M${x} ${y0}`, leaves = '';
  for (let i = 1; i <= 6; i++) {
    const yy = y0 - i * step, xx = x + Math.sin(i * 1.7) * amp;
    p += `Q${n(x + Math.sin(i * 1.7 - 0.85) * amp * 1.5)} ${n(yy + step / 2)} ${n(xx)} ${n(yy)}`;
    const s = (i % 2 ? 1 : -1) * side;
    leaves += path(`M${n(xx)} ${n(yy)}q${s * 20} -28 ${s * 50} -22q${s * -10} 26 ${s * -50} 22Z`, col, dk, 2) + line(`M${n(xx)} ${n(yy)}q${s * 20} -16 ${s * 38} -17`, dk, 1.4) + ell(xx + s * 4, yy - 4, 4, 6, '#d8c24a', dk, 1.4);
  }
  return line(p, dk, 9) + line(p, col, 5) + leaves;
}

// ================================================================
// DEFS
// ================================================================
const lin = (name, stops) => `<linearGradient id="${ID}-${name}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const defs = [
  lin('water', [[0, '#8fe8e6'], [0.25, '#45c6d4'], [0.6, '#2290b8'], [1, '#2a5c94']]),
  lin('sand', [[0, '#e8c793'], [1, '#f7e0b0']]),
  lin('ray', [[0, '#f4fff0', 0.42], [1, '#f4fff0', 0]]),
].join('');

// ================================================================
// BACKGROUND
// ================================================================
const B = [];
// water, sky and surface
B.push(rect(0, 0, 1600, 1000, `url(#${ID}-water)`));
B.push(path('M0 0H1600V66Q1540 80 1480 66T1360 66T1240 66T1120 66T1000 66T880 66T760 66T640 66T520 66T400 66T280 66T160 66T0 66Z', '#cdeffc'));
[[150, 26], [420, 18], [1040, 30], [1300, 16]].forEach(([x, y]) => B.push(ell(x, y, 46, 13, '#ffffff') + ell(x + 34, y - 5, 28, 12, '#ffffff') + ell(x - 30, y + 3, 24, 9, '#ffffff')));
B.push(line('M0 66Q60 52 120 66T240 66T360 66T480 66T600 66T720 66T840 66T960 66T1080 66T1200 66T1320 66T1440 66T1560 66T1680 66', '#ffffff', 5));
for (let i = 0; i < 40; i++) B.push(line(`M${n(r(0, 1560))} ${n(r(74, 104))}q${n(r(10, 20))} 5 ${n(r(28, 48))} 0`, '#dffbfa', 3, ' opacity="0.6"'));
// still light rays
[[180, 60, 90], [430, 40, 60], [690, 70, 120], [1010, 44, 70], [1210, 80, 100], [1470, 40, 50]].forEach(([x, w, w2]) => B.push(path(`M${x} 68h${w}L${x - 130 + w + w2} 760h${-w - w2}Z`, `url(#${ID}-ray)`)));
// far reef: violet towers and arches
B.push(path('M0 560Q60 420 130 470Q170 330 260 380Q330 420 350 560Q380 470 450 500Q520 380 610 450Q690 520 700 620L760 640Q780 480 880 440Q990 420 1040 560Q1070 330 1180 340Q1260 350 1270 500Q1340 280 1440 330Q1540 300 1600 380V820H0Z', '#3f7fae', null));
B.push(path('M500 760Q500 520 640 520Q790 520 790 760H722Q722 590 645 590Q568 590 568 760Z', '#356b9e') + path('M960 760Q960 590 1045 590Q1140 590 1140 760H1094Q1094 640 1046 640Q1004 640 1004 760Z', '#356b9e'));
for (let i = 0; i < 46; i++) { const x = r(0, 1600), y = r(600, 770); B.push(i % 3 === 0 ? line(`M${n(x)} ${n(y + 40)}v-34m0 14l-14 -16m14 6l15 -18`, '#3a70a4', 7) : ell(x, y, r(14, 34), r(12, 40), pick(['#3a78a8', '#4a6ea8', '#3f86a8', '#566aa6']))); }
// distant wreck parts, all in the haze: a broken hull with its ribs, a mast with crow's nest, a wheel, barrels
{
  const c = '#2c5a8c', d = '#1f4670', hi = '#5590bc';
  let g = path('M548 646Q570 700 640 708H742L760 640L730 652L716 636L690 660L660 644L630 668L600 650Z', c, d, 3);
  g += line('M560 670H748M580 692H744', d, 3) + line('M590 650Q578 600 592 570M630 660Q620 598 636 556M672 650Q668 596 686 566M714 644Q716 606 734 590', c, 8);
  g += line('M868 640L842 420', c, 11) + line('M812 462L884 446', c, 7) + path('M832 478h34l-6 26h-22Z', c, d, 3) + line('M844 424L810 640M848 424L906 620', d, 2);
  g += line('M816 466q14 40 40 34q18 -6 20 -48', hi, 3);
  g += circ(990, 520, 30, 'none', c, 8) + circ(990, 520, 7, c);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g += line(`M990 520L${n(990 + Math.cos(a) * 42)} ${n(520 + Math.sin(a) * 42)}`, c, 5); }
  g += line('M990 550V600', c, 9);
  for (const [x, y, rot] of [[880, 596, -18], [1032, 578, 70], [530, 640, 24], [1240, 600, -60]]) g += at(x, y, path('M-16 -22Q-24 0 -16 22H16Q24 0 16 -22Z', c, d, 3) + line('M-20 -10H20M-20 10H20', hi, 3), 1, rot);
  B.push(g);
}
// far fish
[[360, 300, 1], [820, 540, -1], [1180, 200, -1]].forEach(([x, y, f]) => { for (let i = 0; i < 9; i++) B.push(at(x + (i % 3) * 34 + r(-8, 8), y + Math.floor(i / 3) * 20 + r(-5, 5), `<path transform="scale(${f} 1)" d="M-9 0Q0 -7 9 0Q0 7 -9 0ZM-8 0l-7 -5v10Z" fill="#2a6c9c" opacity="0.6"/>`)); });

// ---- sand floor ----
B.push(path('M0 790Q200 752 420 786T860 772Q1080 738 1300 784T1600 770V1000H0Z', `url(#${ID}-sand)`, '#b8905e', 3));
for (let i = 0; i < 70; i++) { const x = r(0, 1570), y = r(800, 990); B.push(line(`M${n(x)} ${n(y)}q${n(r(10, 18))} -5 ${n(r(26, 46))} 0`, '#d2ab76', 2.4)); }
B.push(pebbles(0, 800, 1600, 190, 150));

// ---- kelp, mooring chain, buoy, post ----
B.push(kelp(352, 830, 96, 20), kelp(742, 700, 130, 16, '#8aa83a', '#4a6a1a', -1), kelp(1262, 800, 100, 18), kelp(622, 790, 320, 14, '#3f8a5a', '#1f5438'));
// chain from the buoy down to a stone block
for (let y = 98; y < 700; y += 17) B.push((y / 17 | 0) % 2 ? ell(905, y + 8, 5, 13, 'none', '#3c4a60', 5) : ell(905, y + 8, 10, 13, 'none', '#586a82', 5));
B.push(rect(868, 690, 74, 44, '#8a8a9c', '#4a4a5e', 3, 8) + line('M878 700h30M896 718h34', '#b4b4c6', 3));
B.push(path('M872 76Q872 42 906 42Q940 42 940 76Q940 100 906 100Q872 100 872 76Z', '#ff6a4a', '#9c2a18', 3) + path('M874 70H938V82H873Z', '#fff4e0', '#9c2a18', 2) + ell(906, 43, 10, 6, '#6a6a7a', '#33334a', 2) + line('M886 58q6 -10 16 -12', '#ffc0a8', 4));
// a tip of rock just breaking the surface
B.push(path('M612 92Q616 62 634 54H668Q688 62 694 92Q676 104 652 98Q630 106 612 92Z', '#8a74b0', '#46366e', 3) + line('M636 57H666', '#d9bfe4', 4) + polyps(626, 92, 4, GREEN, 5));
// wooden mooring post, far right of the middle
B.push(rect(1148, 45, 26, 66, '#96663c', '#5a3a1e', 3, 4) + ell(1161, 46, 13, 5, '#c89a66', '#5a3a1e', 2) + line('M1154 56v36M1166 62v24', '#6e4a28', 2) + rect(1145, 62, 32, 9, '#d9c08a', '#8a6a3a', 2, 3));

// ---- old fishing net, hung from two floats (top left of centre) ----
{
  let p = '';
  for (let i = 0; i <= 10; i++) { const x = 420 + i * 30; p += `M${x} 100Q${x - 16 + i * 1.6} 190 ${x - 4} ${n(232 + Math.sin(i * 0.62) * 34)}`; }
  for (let j = 0; j < 5; j++) { const y = 112 + j * 29; p += `M416 ${y}Q480 ${y + 24} 540 ${y + 8}T660 ${y + 12}T722 ${y - 2}`; }
  B.push(line(p, '#e8d7a8', 2.2, ' opacity="0.8"'));
  B.push(line('M412 98Q500 126 570 104T724 96', '#b08a4a', 6));
  [[412, 92], [570, 100], [724, 90]].forEach(([x, y]) => B.push(line(`M${x} ${y - 14}V66`, '#b08a4a', 3) + ell(x, y - 6, 15, 11, '#f0a23a', '#a0600c', 2.4) + line(`M${x - 8} ${y - 10}q4 -4 10 -3`, '#ffe0a8', 3)));
}
// ---- sunken mast with its yard (items rest on top of the yard at y=270) ----
B.push(path('M1236 140L1262 134L1356 640L1326 646Z', '#8a5c38', '#4e3018', 3) + line('M1252 170L1330 590', '#a87a4c', 4));
B.push(path('M966 270H1300L1304 286H966Q956 278 966 270Z', '#9a6a40', '#4e3018', 3) + line('M980 275H1280M1040 281h60M1180 280h50', '#c89a66', 2.4));
B.push(line('M970 272L1244 146M1300 272L1256 150', '#d9c08a', 2.4) + rect(1250, 262, 26, 32, '#d9c08a', '#8a6a3a', 2, 6) + line('M1252 270l22 6M1252 282l22 6', '#8a6a3a', 1.6));
B.push(path('M966 286q10 34 -4 56q22 -8 28 -22q4 14 -2 30q26 -16 22 -40l20 -24Z', '#f2e2c4', '#b89a70', 2.4));

// ---- left rock tower ----
B.push(rock('M0 214Q60 206 118 240Q196 262 190 330Q250 372 312 410Q340 450 300 492Q286 540 268 590Q308 660 330 730Q372 800 356 880Q300 920 200 900H0Z', '#7a68a8', '#3e2e66', [0, 260, 300, 620], 44));
B.push(path('M62 860Q56 700 164 686Q268 694 272 860Z', '#231a46', '#4a3a78', 6) + path('M88 860Q86 722 166 712Q244 720 246 860Z', '#171034'));
B.push(path('M120 726l10 30l10 -28M196 722l8 24l10 -18', '#4a3a78'));
B.push(ell(168, 858, 96, 10, '#8a6a9c', '#4a3a78', 2.4));
B.push(ledge(0, 250, 168), ledge(52, 420, 250), ledge(0, 600, 252));
// the octopus, tucked in a crevice
{
  const c = '#ff7a6a', d = '#a83244';
  B.push(path('M168 540Q150 470 214 462Q284 460 280 530Q266 572 214 570Z', '#2a1c4a', '#4a3a78', 4));
  const arms = 'M200 530Q168 552 176 574Q184 588 196 576M214 538Q206 572 224 586Q240 594 242 580M240 536Q252 568 272 564Q286 558 278 548M250 522Q286 530 296 512Q300 500 290 500';
  B.push(line(arms, d, 15) + line(arms, c, 10));
  B.push(path('M190 520Q178 478 222 472Q264 474 258 516Q252 540 224 540Q196 540 190 520Z', c, d, 3) + ell(211, 510, 7, 9, '#fff', d, 1.6) + ell(236, 509, 7, 9, '#fff', d, 1.6) + circ(212, 512, 3.6, '#231a46') + circ(235, 511, 3.6, '#231a46') + line('M214 527q10 7 20 0', d, 2.4) + circ(200, 490, 4, '#ffb0a0') + circ(212, 482, 3, '#ffb0a0') + circ(246, 488, 4.4, '#ffb0a0'));
}
// growth on the left tower
B.push(fan(38, 248, 44, PURPLE), tubes(150, 250, 3, 40, YELLOW), sponge(106, 250, 22, 24, ORANGE));
B.push(branching(72, 420, 54, PINK, 7), brain(166, 420, 26, GREEN), polyps(216, 418, 8, VIOLET, 6), tubes(292, 420, 3, 56, TEAL));
B.push(sponge(28, 600, 40, 60, RED), branching(118, 600, 62, ORANGE, 8), fan(212, 600, 34, TEAL), polyps(80, 598, 7, PINK, 6));
B.push(polyps(70, 690, 12, CORAL), polyps(272, 690, 10, YELLOW, 8), sponge(300, 790, 40, 66, VIOLET), tubes(30, 760, 4, 70, ORANGE), brain(38, 850, 40, PINK), fan(318, 870, 44, RED));
B.push(anemone(34, 520, 46, PINK), polyps(120, 500, 9, ORANGE, 8), sponge(160, 360, 34, 36, TEAL), polyps(60, 340, 10, CORAL, 8), polyps(280, 640, 6, PURPLE));

// ---- right rock tower ----
B.push(rock('M1600 150Q1520 150 1470 214Q1398 250 1420 330Q1330 360 1302 420Q1290 480 1356 520Q1370 640 1300 700Q1240 770 1262 860Q1300 920 1400 900H1600Z', '#77629e', '#3c2c62', [1320, 200, 280, 680], 44));
B.push(path('M1420 690Q1418 590 1488 586Q1562 592 1560 690Z', '#231a46', '#4a3a78', 6) + path('M1442 690Q1442 612 1490 608Q1538 614 1538 690Z', '#171034'));
B.push(ledge(1440, 230, 170), ledge(1308, 390, 262), ledge(1350, 560, 250), ledge(1276, 730, 224));
B.push(tubes(1586, 230, 3, 56, PINK), polyps(1520, 228, 6, YELLOW, 6));
B.push(fan(1330, 390, 40, ORANGE), brain(1420, 390, 24, TEAL), sponge(1488, 390, 26, 32, PURPLE), branching(1570, 390, 60, RED, 7));
B.push(branching(1366, 560, 54, VIOLET, 7), polyps(1446, 560, 8, CORAL, 7), anemone(1568, 558, 50, TEAL, `${ID}-anem ${ID}-anem-2`));
B.push(sponge(1290, 730, 30, 42, YELLOW), polyps(1372, 730, 7, PINK, 6), tubes(1468, 730, 3, 44, BLUE));
B.push(polyps(1560, 450, 10, ORANGE, 8), sponge(1590, 540, 30, 60, CORAL), brain(1590, 660, 40, YELLOW), fan(1380, 690, 46, PINK), polyps(1520, 500, 7, PINK, 6), polyps(1420, 470, 9, PURPLE, 7), polyps(1330, 640, 8, TEAL), sponge(1580, 800, 46, 80, VIOLET), polyps(1400, 320, 9, GREEN, 8), tubes(1540, 320, 4, 50, ORANGE));

// more growth clinging to the rock faces
for (const [x, y, s0] of [[26, 312, 0.8], [130, 330, 0.7], [226, 396, 0.6], [306, 500, 0.7], [58, 560, 0.6], [296, 720, 0.8], [330, 800, 0.8], [40, 696, 0.7], [1500, 300, 0.8], [1450, 350, 0.6], [1350, 480, 0.7], [1466, 520, 0.6], [1310, 700, 0.6], [1330, 800, 0.8], [1420, 780, 0.7], [1500, 760, 0.6], [1300, 870, 0.8]]) B.push(growth(x, y, s0));
// a low hedge of coral behind the boat and between the pillars
for (const [x, y, s0] of [[566, 766, 0.9], [610, 700, 0.8], [930, 720, 1], [978, 690, 0.8], [1036, 706, 0.9], [1232, 760, 1], [1262, 700, 0.8], [404, 740, 0.8], [908, 640, 0.7], [1060, 640, 0.6]]) B.push(growth(x, y, s0));

// ---- two coral pillars in the middle ----
B.push(rock('M884 772Q880 690 930 668Q936 604 992 598Q1044 606 1040 668Q1092 690 1084 776Z', '#7a68a8', '#3e2e66', [900, 620, 160, 130], 18));
B.push(branching(964, 608, 80, ORANGE, 8), brain(1000, 660, 34, PINK), tubes(920, 674, 4, 48, TEAL), fan(1052, 690, 40, VIOLET), sponge(970, 746, 36, 52, YELLOW), anemone(1040, 764, 46, PINK), polyps(910, 740, 8, RED, 7));
B.push(rock('M430 800Q448 700 430 640Q420 560 456 500H492Q520 560 500 640Q500 720 540 800Z', '#8a6aa6', '#46306e', [440, 520, 60, 260], 12));
B.push(rock('M1086 790Q1110 690 1098 610Q1096 520 1116 450H1158Q1180 520 1164 600Q1160 700 1196 790Z', '#6f7aa8', '#34406e', [1110, 470, 50, 300], 12));
B.push(plate(472, 478, 188, CORAL), plate(470, 624, 200, YELLOW), plate(1134, 432, 172, PURPLE), plate(1140, 580, 200, TEAL));
B.push(branching(470, 478, 66, PINK, 7), polyps(470, 470, 5, VIOLET, 6), tubes(470, 624, 3, 46, PURPLE), sponge(1134, 432, 24, 42, ORANGE), fan(1138, 580, 30, RED));
B.push(sponge(430, 780, 30, 52, TEAL), polyps(510, 720, 8, ORANGE, 8), polyps(442, 700, 6, PINK, 7), polyps(1124, 700, 9, YELLOW, 7), sponge(1178, 740, 30, 50, PINK), polyps(1102, 520, 6, CORAL));

// ---- the sunken rowing boat ----
B.push(shadow(752, 808, 190, 20));
B.push(path('M570 700Q740 668 906 690Q892 700 878 712Q740 700 600 722Z', '#6a4428', '#3e2410', 3));
B.push(path('M570 700Q600 716 660 718L868 706L906 690Q890 770 820 796Q700 822 628 792Q588 762 570 700Z', '#b4523c', '#5e2418', 3.4));
B.push(line('M584 730Q690 752 892 722M604 758Q700 784 866 754M634 786Q716 806 822 784', '#7e3222', 3));
B.push(line('M570 700Q600 716 660 718L868 706L906 690', '#e8b070', 9) + line('M570 700Q600 716 660 718L868 706L906 690', '#7e4a24', 2));
// seats (top edges) and oars
B.push(rect(628, 706, 66, 13, '#d89a5c', '#6a4018', 2.4, 3) + rect(736, 712, 66, 13, '#d89a5c', '#6a4018', 2.4, 3) + rect(826, 701, 54, 13, '#d89a5c', '#6a4018', 2.4, 3));
B.push(line('M640 808L540 858', '#a8763e', 9) + ell(530, 863, 28, 11, '#c8945a', '#6a4018', 2.4, ' transform="rotate(-27 530 863)"'));
B.push(line('M700 746h20M754 768l24 -6', '#f4dcb4', 3) + polyps(672, 790, 7, GREEN, 6) + polyps(868, 752, 6, PINK, 6));

// ---- half-buried wreck chest with spilled everyday things ----
B.push(shadow(1052, 912, 110, 16));
B.push(path('M968 836Q970 786 1040 776Q1112 786 1116 824L1108 838Q1040 812 976 848Z', '#8a5230', '#46220c', 3) + line('M1000 788q-6 26 -2 46M1076 784q10 20 8 44', '#e0b040', 7));
B.push(path('M980 846L1108 832L1114 900Q1050 922 982 910Z', '#a4663a', '#46220c', 3.4) + path('M980 846L1108 832L1104 846L986 862Z', '#3a1e10') + line('M1008 862v48M1084 852v54', '#e0b040', 9) + rect(1036, 862, 24, 26, '#f0c84a', '#8a5c08', 2.4, 4) + circ(1048, 872, 4, '#46220c') + line('M1048 874v8', '#46220c', 3));
// teapot, plates, a candlestick, a comb, a hand mirror, books, boots, a bead necklace, forks
B.push(path('M986 848Q980 818 1008 816Q1036 818 1030 848Q1008 856 986 848Z', '#8fd0e8', '#2a6a92', 2.6) + line('M988 830q-20 -2 -12 16M1028 838q14 -2 18 -18', '#2a6a92', 5) + ell(1008, 817, 12, 5, '#8fd0e8', '#2a6a92', 2) + circ(1008, 809, 4, '#2a6a92') + line('M992 836q16 6 32 0', '#fff', 3));
B.push(ell(1062, 838, 24, 25, '#f8f0e0', '#8a7a9a', 2.4) + ell(1062, 838, 14, 15, 'none', '#4a86c8', 3) + ell(1088, 846, 19, 8, '#f8f0e0', '#8a7a9a', 2));
B.push(at(1150, 892, path('M-8 0H16L12 -7H-4ZM0 -7V-34H8V-7ZM-4 -34H12V-40H-4Z', '#d8b04a', '#7a5a10', 2), 1, 14));
B.push(at(950, 938, rect(-24, -6, 48, 8, '#e86a9a', '#8a2a54', 2, 3) + line('M-20 2v10m7 -10v10m7 -10v10m7 -10v10m7 -10v10m7 -10v10m6 -10v10', '#e86a9a', 3), 1, -12));
B.push(at(1158, 946, line('M0 4L22 22', '#a8763e', 9) + ell(-8, -6, 17, 19, '#d8a84a', '#7a5010', 2.6) + ell(-8, -6, 11, 13, '#bfe8f4', '#5a96b0', 1.6) + line('M-13 -10l8 -5', '#fff', 3), 1, 8));
B.push(at(1054, 970, rect(-30, -8, 60, 12, '#3f8a7a', '#1a4a40', 2, 2) + rect(-24, -19, 54, 11, '#c8584a', '#6a1c14', 2, 2) + line('M-20 -13h40M-24 -2h46', '#f4e4c0', 2.4), 1, 4));
B.push(at(1234, 846, path('M-16 0V-40H4V-18Q20 -16 22 -6V0Z', '#e8b83a', '#7a5a08', 2.6) + rect(-19, -46, 26, 9, '#f8d46a', '#7a5a08', 2, 3), 1, 24) + at(910, 916, path('M-20 0V-14H0V-34H20V0Z', '#e8b83a', '#7a5a08', 2.6) + rect(-3, -40, 26, 9, '#f8d46a', '#7a5a08', 2, 3), 1, 82));
for (let i = 0; i < 17; i++) B.push(circ(1096 + i * 5.6, 912 + Math.sin(i * 0.5) * 14, 3.4, pick(['#f4a0c0', '#a8e0f0', '#c8a0f0']), '#6a4a7a', 1));
B.push(at(898, 958, line('M-30 0H8M8 -7H20M8 0H22M8 7H20M8 -7V7', '#7a8894', 5) + line('M-30 0H8M8 -7H20M8 0H22M8 7H20M8 -7V7', '#d8e2ea', 2.6), 1, -18));
B.push(path('M960 906Q1000 884 1040 912Q1080 892 1130 902Q1140 920 1100 924Q1020 934 960 920Z', '#efd29e'));
B.push(pebbles(970, 906, 140, 16, 16));

// ---- the turtle ----
{
  const c = '#8ccf6a', d = '#3a6a2a';
  B.push(at(806, 410, path('M-30 -14Q-70 -46 -96 -30Q-72 -16 -40 4ZM-34 14Q-62 24 -68 44Q-42 42 -22 20ZM34 14Q50 36 74 36Q60 16 40 4Z', c, d, 2.8) + path('M40 -10Q58 -34 80 -22Q94 -8 76 4Q60 12 40 6Z', c, d, 2.8) + circ(72, -15, 4.6, '#fff', d, 1.4) + circ(73, -14.4, 2.4, '#14202e') + line('M70 0q8 2 14 -4', d, 2) +
    ell(0, 0, 52, 30, '#c8a24a', '#6a4a14', 3) + path('M-18 -16H18L30 2L16 19H-16L-30 2Z', '#dfbe62', '#6a4a14', 2.4) + line('M-18 -16L-30 -23M18 -16L30 -23M30 2H50M-30 2H-50M16 19l8 9M-16 19l-8 9', '#6a4a14', 2.4) + path('M-52 2Q0 42 52 2Q30 34 0 34Q-30 34 -52 2Z', '#f4e0a0', '#6a4a14', 2), 0.92, -8));
}

// ---- more things hanging and growing in the water column ----
{
  // a lobster pot on a rope from the surface
  let g = line('M548 70L556 290', '#d9c08a', 3);
  g += path('M516 342Q514 290 556 290Q600 290 598 342Z', '#b9884e', '#5e3c18', 3) + path('M532 342Q532 318 556 318Q580 318 578 342Z', '#2a4a62');
  g += line('M522 316Q556 306 592 316M517 332H598M536 294q-8 22 -8 48M576 294q8 22 8 48M556 290v28', '#5e3c18', 2.4) + rect(510, 340, 94, 10, '#96663c', '#5a3a1e', 2.4, 3);
  B.push(g);
  // a ship's lantern hanging from the yard, and a coil of rope
  B.push(line('M1206 286v42', '#d9c08a', 3) + rect(1190, 326, 32, 8, '#3c4a60', '#1c2238', 2, 2) + rect(1193, 334, 26, 34, '#ffe89a', '#3c4a60', 3, 6) + line('M1206 334v34M1194 351h24', '#3c4a60', 2) + rect(1188, 366, 36, 8, '#3c4a60', '#1c2238', 2, 2));
  B.push(line('M990 286c-26 22 -18 60 6 56s22 -36 2 -34s-20 30 2 44q14 10 10 34', '#d9c08a', 4.4));
}
// rope weed hanging from above
for (const [x, y0, len] of [[60, 66, 84], [480, 66, 154], [1010, 66, 160], [1460, 66, 106], [820, 66, 146]]) {
  let p = `M${x} ${y0}`, lv = '';
  for (let i = 0; i < len / 26; i++) { const yy = y0 + i * 26; p += `q${i % 2 ? -12 : 12} 13 0 26`; lv += ell(x + (i % 2 ? -11 : 11), yy + 16, 4, 11, '#3f9a6a', '#1f5438', 1.6, ` transform="rotate(${i % 2 ? 34 : -34} ${x + (i % 2 ? -11 : 11)} ${yy + 16})"`); }
  B.push(line(p, '#1f5438', 4) + lv + ell(x, y0, 15, 10, '#a77be0', '#5c3a96', 2.4) + line(`M${x - 8} ${y0 - 4}q5 -4 12 -2`, '#e8d8ff', 3));
}

// ---- fish in the water column ----
{
  // a diving bell on its rope
  let g = line('M852 66V292', '#d9c08a', 3.4) + circ(852, 296, 8, 'none', '#5a3a10', 4);
  g += path('M820 362Q818 304 852 302Q886 304 884 362Z', '#d8a84a', '#6a4808', 3.4) + rect(812, 358, 80, 11, '#b8862a', '#6a4808', 2.6, 4);
  g += circ(852, 334, 13, '#8ae0f0', '#6a4808', 4) + line('M845 330q4 -6 11 -5', '#ffffff', 3) + line('M826 350h52M832 316h40', '#8a6210', 2.6);
  for (let i = 0; i < 6; i++) g += circ(827 + i * 10, 350, 2.2, '#fff0b0');
  B.push(g);
  // weed trailing from the yard
  for (const [x, len] of [[1112, 4], [1160, 3], [1284, 4]]) { let p = `M${x} 286`; for (let i = 0; i < len; i++) p += `q${i % 2 ? -10 : 10} 11 0 22`; B.push(line(p, '#1f5438', 4) + line(p, '#4f9a4a', 2)); }
}
B.push(school(934, 330, 11, TEAL, 1, 0, 30, 26, 0.55), school(930, 420, 6, PINK, -1, 3, 34, 22, 0.55), school(600, 462, 8, ['#c8b0f0', '#5c3a96'], -1, 2, 40, 20, 0.6), school(770, 540, 6, YELLOW, -1, 1, 32, 26, 0.5));
B.push(school(150, 130, 9, YELLOW, 1, 0, 40, 25, 0.75));
B.push(school(984, 124, 10, BLUE, -1, 2, 52, 22, 0.8));
B.push(school(350, 330, 8, ['#d4dde8', '#6a7a92'], 1, 2, 56, 24, 0.8));
B.push(school(1286, 112, 6, PINK, -1, 1, 38, 34, 0.72));
B.push(school(596, 420, 7, ORANGE, 1, 3, 40, 28, 0.75));
B.push(school(960, 500, 9, ['#ffd451', '#2a5a9c'], -1, 1, 34, 30, 0.62));
[[720, 330, PURPLE, -1, 3], [1196, 350, ORANGE, 1, 0], [660, 560, TEAL, -1, 1], [820, 600, RED, 1, 0], [1010, 700, VIOLET, 1, 3], [330, 250, CORAL, -1, 1], [462, 372, YELLOW, 1, 1], [610, 250, BLUE, 1, 3], [765, 292, PINK, 1, 2], [1010, 390, RED, -1, 3], [1220, 215, VIOLET, 1, 0], [1310, 190, ORANGE, -1, 2], [590, 500, YELLOW, -1, 0], [400, 560, PINK, 1, 3], [745, 640, ORANGE, 1, 1], [850, 650, BLUE, -1, 0], [1260, 660, YELLOW, -1, 3], [300, 760, BLUE, 1, 0], [770, 240, RED, -1, 0], [1550, 140, TEAL, -1, 0]].forEach(([x, y, c, f, t]) => B.push(fish(x, y, 1.05, c, f, t)));

// ---- reef along the middle distance (in front of the sand's back edge) ----
for (const [x, y, s] of [[398, 812, 1], [452, 826, 0.8], [530, 800, 0.9], [586, 790, 0.7], [925, 800, 0.8], [990, 772, 1], [1050, 762, 0.8], [1108, 796, 0.9], [1218, 808, 1], [1286, 826, 0.8], [360, 880, 0.9], [880, 772, 0.7], [1330, 880, 0.7], [1576, 880, 1], [26, 910, 0.9]]) B.push(growth(x, y, s));
B.push(anemone(1210, 872, 60, ORANGE), anemone(402, 902, 54, VIOLET, `${ID}-anem`), brain(1486, 868, 46, VIOLET), tubes(1560, 960, 4, 80, CORAL), fan(568, 892, 40, PINK));
for (const [x, y] of [[60, 990], [210, 900], [430, 960], [690, 990], [790, 900], [890, 850], [1200, 986], [1300, 940], [1450, 830], [620, 868]]) B.push(grass(x, y, ri(5, 8), r(34, 66), '#2f9c6a', 3.4));
for (const [x, y, c] of [[150, 898, PINK], [520, 940, ORANGE], [770, 956, TEAL], [650, 880, VIOLET], [1360, 920, RED], [1500, 980, YELLOW], [290, 872, PURPLE], [840, 830, CORAL]]) B.push(polyps(x, y, ri(4, 7), c, 6));
// bubbles that stay put
for (const [x, y] of [[196, 190], [690, 250], [855, 150], [1100, 350], [1390, 280], [560, 560], [1010, 610], [300, 350], [1240, 450]]) for (let i = 0; i < 4; i++) B.push(bubble(x + r(-10, 10), y - i * 17, r(2.6, 6.4)));

// ================================================================
// FOREGROUND — the front row, plus blades and fronds that tuck things in
// ================================================================
const F = [];
F.push(grass(12, 1008, 8, 80, '#1f7a5a', 6), grass(392, 1008, 9, 74, '#1f7a5a', 6), grass(662, 1010, 7, 56, '#2a8a5a', 5), grass(1248, 1010, 9, 86, '#1f7a5a', 6), grass(1590, 1010, 7, 90, '#1f7a5a', 6));
F.push(branching(168, 1006, 62, CORAL, 9), sponge(300, 1004, 40, 36, PURPLE), brain(520, 1008, 46, ORANGE), fan(718, 1008, 44, PURPLE), tubes(1000, 1006, 4, 40, PINK), branching(1118, 1008, 56, TEAL, 8), brain(1330, 1010, 52, PINK), sponge(1460, 1008, 50, 44, YELLOW));
F.push(anemone(58, 1002, 52, ORANGE), polyps(600, 1000, 8, VIOLET, 9), polyps(1030, 1002, 7, CORAL, 8), polyps(862, 1004, 6, YELLOW, 8));
// two dangling kelp tips and a swaying tuft, clear of every hiding place
F.push(live(`${ID}-weed`, grass(14, 870, 4, 60, '#2a8a5a', 5)), live(`${ID}-weed ${ID}-weed-2`, grass(1588, 750, 4, 70, '#2a8a5a', 5)));

// ================================================================
// HIDDEN OBJECTS — drawn around the origin. b = lowest point, t = highest point.
// ================================================================
const O = {
  bril: { b: 21, t: -21, svg: line('M-44 -5Q-50 -22 -34 -18M44 -5Q50 -22 34 -18', '#4a1e62', 5) + circ(-23, 0, 18, '#d8f4fa', '#4a1e62', 6, ' fill-opacity="0.45"') + circ(23, 0, 18, '#d8f4fa', '#4a1e62', 6, ' fill-opacity="0.45"') + line('M-5 -4Q0 -11 5 -4', '#4a1e62', 5) + line('M-32 -5q4 -7 11 -7M14 -5q4 -7 11 -7', '#ffffff', 3) },
  sleutel: { b: 17, t: -17, svg: path('M-12 -5H44V5H40V17H31V9H25V15H17V5H-12Z', '#d9a52c', '#5f3a06', 3) + circ(-27, 0, 16, '#d9a52c', '#5f3a06', 3) + circ(-27, 0, 7, '#6a4a70', '#5f3a06', 2.6) + line('M-9 -8V8', '#5f3a06', 4.4) + line('M-37 -7q7 -7 16 -5M-4 -1H36', '#ffe8a0', 2.4) },
  theelepel: { b: 15, t: -15, svg: path('M-10 -3Q14 -1 34 -7Q48 -11 50 -3Q51 5 40 6Q18 4 -10 4Z', '#dfe6ee', '#4a5868', 3) + ell(-28, 0, 22, 15, '#dfe6ee', '#4a5868', 3) + ell(-29, 1, 15, 9, '#a8b8c8') + line('M-40 -5q8 -7 18 -5M4 -1h30', '#ffffff', 2.6) },
  schaar: { b: 26, t: -26, svg: path('M-6 -5L46 13L48 6L2 -9Z', '#d8e0e8', '#3a4654', 2.6) + path('M-6 5L46 -13L48 -6L2 9Z', '#d8e0e8', '#3a4654', 2.6) + line('M-4 -4L-19 -11M-4 4L-19 11', '#c84a18', 9) + ell(-29, -14, 12, 10, 'none', '#c84a18', 7) + ell(-29, 14, 12, 10, 'none', '#c84a18', 7) + circ(1, 0, 4, '#f0c84a', '#3a4654', 1.6) },
  horloge: { b: 46, t: -46, svg: path('M-13 -46H13L15 -18H-15ZM-15 18H15L12 46H-12Z', '#2f6ac0', '#14305e', 3) + line('M-8 -38h16M-8 -30h16M-7 30h14M-6 38h12', '#8ab8f0', 2.6) + circ(0, 0, 24, '#e8eef4', '#3a4654', 3.4) + circ(0, 0, 18, '#fffaf0', '#8a9aa8', 2) + line('M0 -15v4M0 11v4M-15 0h4M11 0h4', '#3a2a10', 2.6) + line('M0 0V-11M0 0L9 5', '#14202e', 3.6) + rect(23, -4, 7, 8, '#c8d0d8', '#3a4654', 2, 2) },
  ring: { b: 26, t: -36, svg: ell(0, 4, 23, 21, 'none', '#7a5208', 12) + ell(0, 4, 23, 21, 'none', '#ffd23a', 7) + path('M-14 -22L-7 -35H7L14 -22L0 -9Z', '#e8264e', '#6a0a24', 3) + line('M-13 -22H13M-7 -34l7 12l7 -12', '#ff9ab0', 2) + line('M-19 -4q-4 8 -1 14', '#fff6c0', 3) },
  potlood: { b: 9, t: -9, svg: rect(-44, -9, 72, 18, '#ffc62e', '#8a5a08', 2.6) + line('M-42 -3H27M-42 3H27', '#d8920c', 2) + path('M28 -9L54 0L28 9Z', '#f4cf9c', '#8a5a08', 2.6) + path('M44 -3.6L55 0L44 3.6Z', '#2a2430') + rect(-53, -9, 10, 18, '#b4c0cc', '#4a5662', 2) + rect(-63, -9, 11, 18, '#f26a8a', '#8a2444', 2, 4) },
  theekopje: { b: 27, t: -25, svg: ell(0, 20, 37, 8, '#fdf6ea', '#8a3a64', 3) + line('M22 -12Q42 -14 38 0Q34 10 21 8', '#8a3a64', 8) + line('M22 -12Q42 -14 38 0Q34 10 21 8', '#fdf6ea', 3.6) + path('M-27 -20H27Q26 14 10 18H-10Q-26 14 -27 -20Z', '#fdf6ea', '#8a3a64', 3) + ell(0, -20, 27, 6, '#c8904a', '#8a3a64', 2.6) + circ(-4, -3, 5, '#f26a8a') + circ(-14, -1, 3, '#3fc4ae') + circ(6, -1, 3, '#3fc4ae') + line('M-22 -10H22', '#e8b030', 2.6) },
  dobbelsteen: { b: 25, t: -25, svg: path('M0 -25L23 -13L0 -1L-23 -13Z', '#fffdf4', '#4a4460', 3) + path('M-23 -13L0 -1V25L-23 13Z', '#ece6da', '#4a4460', 3) + path('M23 -13L0 -1V25L23 13Z', '#cfc6dc', '#4a4460', 3) + ell(0, -13, 5.4, 3.4, '#d02a3a') + [[-16, -2], [-7, 14], [6, -3], [11.5, 6], [17, 15]].map(([x, y]) => ell(x, y, 3, 3.6, '#1c1830')).join('') },
  slipper: { b: 23, t: -23, svg: path('M-46 0Q-46 -20 -22 -19Q-4 -14 14 -20Q44 -28 48 -4Q48 20 20 20Q2 16 -20 22Q-46 24 -46 0Z', '#18b8c8', '#08566a', 3.4) + path('M-38 -1Q-38 -12 -22 -12Q-4 -7 15 -13Q38 -19 40 -3Q40 12 20 12Q2 9 -20 15Q-38 16 -38 -1Z', '#8ae8e8') + line('M36 -2Q14 -18 -2 -14M36 -2Q14 14 -2 14', '#c8226a', 8) + circ(36, -2, 5, '#ffd451', '#8a1a48', 2) },
  zeester: { b: 29, t: -36, svg: path('M0 -36Q7 -26 9 -13Q22 -14 35 -10Q33 -2 16 5Q22 17 23 30Q14 32 0 17Q-14 32 -23 30Q-22 17 -16 5Q-33 -2 -35 -10Q-22 -14 -9 -13Q-7 -26 0 -36Z', '#ff8c2a', '#a8420a', 3.4) + [[0, -24], [0, -13], [0, -2], [13, -5], [24, -7], [-13, -5], [-24, -7], [8, 10], [15, 21], [-8, 10], [-15, 21]].map(([x, y]) => circ(x, y, 2.8, '#ffe0a0')).join('') },
  schelp: { b: 26, t: -28, svg: path('M-11 26L-20 16Q-42 0 -34 -12Q-32 -24 -19 -21Q-14 -31 -3 -26Q7 -33 14 -24Q28 -28 30 -15Q44 -6 20 16L11 26Z', '#ffa8b8', '#a8385c', 3.4) + line('M0 18L-27 -10M0 18L-15 -19M0 18L0 -25M0 18L15 -20M0 18L28 -11', '#d0607e', 3) + line('M-27 -13q4 -7 9 -6M-7 -24q5 -3 9 0', '#ffe4e8', 3) + path('M-12 17H12L15 26H-15Z', '#ffc4cc', '#a8385c', 3) },
  zeepaardje: { b: 46, t: -42, svg: path('M-6 -38Q14 -46 18 -30L40 -24Q43 -17 36 -15L16 -17Q14 -8 18 2Q24 18 8 28Q0 34 4 40Q10 45 14 39Q16 33 10 33Q22 28 24 40Q22 52 6 50Q-12 46 -9 31Q-7 22 -2 16Q-10 6 -8 -6Q-6 -16 -6 -20Q-16 -26 -6 -38Z', '#ffc22e', '#9a5a06', 3.2) + path('M-8 -4Q-28 -6 -27 6Q-24 15 -7 9Z', '#ff8a3a', '#9a5a06', 2.6) + line('M-6 -2h13M-6 6h15M-4 14h14M-2 -12h10', '#d8860c', 2.6) + line('M-6 -38l-7 -7M2 -41l-1 -9M10 -39l5 -7', '#9a5a06', 3.4) + circ(6, -29, 5, '#fff', '#9a5a06', 1.8) + circ(7, -29, 2.6, '#14202e') },
  krab: { b: 25, t: -30, svg: line('M-20 8L-38 6L-44 18M-18 15L-32 18L-36 25M20 8L38 6L44 18M18 15L32 18L36 25M-22 1L-40 -6M22 1L40 -6', '#8a1420', 8) + line('M-20 8L-38 6L-44 18M-18 15L-32 18L-36 25M20 8L38 6L44 18M18 15L32 18L36 25M-22 1L-40 -6M22 1L40 -6', '#ee3a3a', 4) + path('M-32 -8Q-50 -14 -40 -27Q-33 -33 -26 -28L-31 -20L-22 -23Q-17 -12 -32 -8ZM32 -8Q50 -14 40 -27Q33 -33 26 -28L31 -20L22 -23Q17 -12 32 -8Z', '#ee3a3a', '#8a1420', 3) + line('M-28 -9L-18 0M28 -9L18 0M-8 -8V-18M8 -8V-18', '#8a1420', 5) + ell(0, 7, 27, 17, '#ee3a3a', '#8a1420', 3.4) + circ(-8, -20, 6, '#fff', '#8a1420', 2) + circ(8, -20, 6, '#fff', '#8a1420', 2) + circ(-8, -19, 3, '#14202e') + circ(8, -19, 3, '#14202e') + line('M-8 11q8 6 16 0', '#8a1420', 2.6) + circ(-16, 3, 2.6, '#ff9a8a') + circ(16, 3, 2.6, '#ff9a8a') },
  anker: { b: 39, t: -44, svg: [['#1c2238', 13], ['#56648a', 7]].map(([c, w]) => line('M0 -24V32M-18 -15H18M-32 10Q-28 34 0 34Q28 34 32 10', c, w) + circ(0, -33, 9, 'none', c, w - 1)).join('') + path('M-40 16L-33 0L-22 15ZM40 16L33 0L22 15Z', '#56648a', '#1c2238', 3) + line('M-2 -20V28', '#a8b4d4', 2) },
  duikbril: { b: 24, t: -26, svg: line('M-38 -6Q-56 -10 -52 8M38 -6Q50 -10 50 4', '#1c2a48', 7) + line('M35 -10Q52 -18 47 -40', '#1c2a48', 0.1) + path('M-40 -18Q0 -30 40 -18Q46 6 32 18Q18 26 8 12Q0 4 -8 12Q-18 26 -32 18Q-46 6 -40 -18Z', '#ffc62e', '#7a5008', 3.4) + path('M-32 -13Q-16 -18 -4 -14Q-4 8 -18 13Q-34 12 -32 -13ZM32 -13Q16 -18 4 -14Q4 8 18 13Q34 12 32 -13Z', '#9ae0f8', '#1c4a78', 2.8) + line('M-27 -7l10 -5M9 -10l10 -3', '#ffffff', 3.4) },
  kompas: { b: 30, t: -42, svg: ell(0, -28, 22, 14, '#c89a2e', '#6a4a08', 3) + ell(0, -28, 15, 8, '#f4dc8a') + circ(0, 3, 28, '#d9aa34', '#6a4a08', 3.4) + circ(0, 3, 21, '#fffaea', '#8a6210', 2) + path('M0 -15L6 3H-6Z', '#e0283a', '#6a0a14', 1.4) + path('M0 21L6 3H-6Z', '#3a5a9a', '#14285a', 1.4) + circ(0, 3, 3, '#f0c84a', '#3a2a08', 1.4) + line('M-18 3h5M13 3h5M-13 -10l3 3M13 -10l-3 3M-13 16l3 -3M13 16l-3 -3', '#3a2a10', 2.2) },
  fles: { b: 17, t: -17, svg: path('M-44 -14Q-48 -16 -48 -10V10Q-48 16 -42 17H10Q18 16 26 7L40 6V-6L26 -7Q18 -16 10 -17H-42Z', '#5ad07a', '#16683a', 3.2, ' fill-opacity="0.85"') + rect(39, -8, 7, 16, '#3aa85a', '#16683a', 2.4, 2) + rect(45, -5, 10, 10, '#c8945a', '#6a4018', 2.4, 2) + rect(-34, -8, 34, 17, '#fbeec0', '#9a7a3a', 2, 6) + line('M-28 -2h22M-28 3h18', '#9a7a3a', 2) + line('M-40 -11H8M14 -10l8 6', '#d0ffdc', 3) },
  munt: { b: 25, t: -25, svg: circ(2, 2, 24, '#8a5a08') + circ(0, 0, 24, '#ffcc30', '#7a4a04', 3) + circ(0, 0, 17, '#ffe070', '#b87c0c', 2.6) + path('M0 -12L3.6 -4L12 -3L6 3L7.6 11L0 7L-7.6 11L-6 3L-12 -3L-3.6 -4Z', '#d8960c', '#8a5a08', 1.6) + line('M-19 -7q5 -12 17 -13', '#fff6c0', 3) },
  kwal: { b: 42, t: -30, svg: line('M-20 4Q-30 18 -20 28Q-14 34 -20 42M-7 6Q2 18 -6 28Q-12 34 -6 42M7 6Q-2 18 6 28Q12 34 6 40M20 4Q30 18 20 28Q14 34 22 40', '#8a3ab0', 7) + line('M-20 4Q-30 18 -20 28Q-14 34 -20 42M-7 6Q2 18 -6 28Q-12 34 -6 42M7 6Q-2 18 6 28Q12 34 6 40M20 4Q30 18 20 28Q14 34 22 40', '#e8a8ff', 3.4) + path('M-32 4Q-34 -30 0 -30Q34 -30 32 4Q24 12 16 5Q8 13 0 5Q-8 13 -16 5Q-24 12 -32 4Z', '#e89af4', '#7a2a9a', 3.4, ' fill-opacity="0.92"') + line('M-22 -12q6 -13 20 -13', '#ffe8ff', 4) + circ(-9, -5, 3.4, '#4a1a5a') + circ(9, -5, 3.4, '#4a1a5a') + line('M-5 2q5 4 10 0', '#4a1a5a', 2.2) },
};

// spots: [x, y, scale, rotate, mode]. mode 'r' = y is the surface it rests on, 'h' = y is what it hangs from,
// 'f' = y is its middle (floats, or lies snug against something). The first one is spot 0.
const P = [
  ['bril', 'Bril', [1100, 270, 0.5, -3, 'r'], [252, 420, 0.48, 4, 'r'], [760, 712, 0.48, -5, 'r']],
  ['sleutel', 'Sleutel', [905, 236, 0.46, 82, 'f'], [1462, 230, 0.48, -4, 'r'], [472, 952, 0.5, 14, 'f']],
  ['theelepel', 'Theelepel', [646, 718, 0.46, -6, 'f'], [1530, 388, 0.46, -8, 'r'], [606, 152, 0.46, 68, 'f']],
  ['schaar', 'Schaar', [344, 962, 0.5, -22, 'f'], [472, 168, 0.5, 78, 'f'], [1408, 728, 0.46, 6, 'r']],
  ['horloge', 'Horloge', [1058, 302, 0.4, 0, 'f'], [908, 440, 0.4, 8, 'f'], [712, 936, 0.42, 66, 'f']],
  ['ring', 'Ring', [146, 600, 0.46, 8, 'r'], [848, 701, 0.46, -10, 'r'], [1390, 560, 0.46, 0, 'r']],
  ['potlood', 'Potlood', [405, 622, 0.46, -8, 'r'], [1524, 896, 0.46, -64, 'f'], [534, 204, 0.44, 34, 'f']],
  ['theekopje', 'Theekopje', [120, 850, 0.54, -6, 'r'], [1196, 270, 0.5, 0, 'r'], [532, 478, 0.5, 6, 'r']],
  ['dobbelsteen', 'Dobbelsteen', [1072, 432, 0.46, 0, 'r'], [58, 250, 0.54, 8, 'r'], [848, 940, 0.56, -10, 'f']],
  ['slipper', 'Slipper', [662, 190, 0.5, -26, 'f'], [1340, 962, 0.54, 10, 'f'], [236, 600, 0.48, -5, 'r']],
  ['zeester', 'Zeester', [590, 962, 0.56, 10, 'f'], [1330, 730, 0.46, -12, 'r'], [32, 420, 0.48, 14, 'f']],
  ['schelp', 'Schelp', [1180, 932, 0.54, -8, 'f'], [400, 478, 0.48, 6, 'r'], [110, 250, 0.48, -6, 'r']],
  ['zeepaardje', 'Zeepaardje', [384, 280, 0.46, 0, 'f'], [1286, 500, 0.46, -6, 'f'], [634, 640, 0.46, 8, 'f']],
  ['krab', 'Krab', [250, 938, 0.52, 0, 'f'], [1210, 580, 0.48, 0, 'r'], [110, 420, 0.46, -4, 'r']],
  ['anker', 'Anker', [950, 838, 0.48, -16, 'f'], [692, 136, 0.44, 8, 'f'], [1496, 560, 0.46, -10, 'r']],
  ['duikbril', 'Duikbril', [1454, 390, 0.46, -6, 'r'], [178, 832, 0.5, 8, 'f'], [774, 196, 0.46, -18, 'f']],
  ['kompas', 'Kompas', [690, 706, 0.46, -12, 'r'], [1292, 938, 0.48, 8, 'f'], [196, 420, 0.46, 0, 'r']],
  ['fles', 'Fles', [1340, 80, 0.5, -12, 'f'], [520, 624, 0.48, -4, 'r'], [790, 990, 0.46, -10, 'f']],
  ['munt', 'Munt', [928, 958, 0.5, 0, 'f'], [1536, 230, 0.48, 0, 'r'], [60, 600, 0.48, 0, 'r']],
  ['kwal', 'Kwal', [240, 166, 0.52, -8, 'f'], [1384, 230, 0.5, 10, 'f'], [690, 500, 0.5, -6, 'f']],
];
const place = (o, [x, y, scale, rotate, mode]) => ({ x, y: Math.round(mode === 'r' ? y - o.b * scale + 1.5 : mode === 'h' ? y - o.t * scale : y), scale, rotate });
const objects = P.map(([id, name, first, ...rest]) => ({
  id, name, svg: `<g>${O[id].svg}</g>`,
  ...place(O[id], first),
  spots: rest.map((s) => place(O[id], s)),
}));

// ---- things that tuck the hidden objects in (part of the foreground) ----
const blades = (x, y, h = 30, col = '#2a9a68') => {
  let p = '';
  for (const [dx, lean, k] of [[-7, -8, 0.8], [0, 4, 1], [7, 12, 0.7]]) p += `M${x + dx} ${y}Q${x + dx - lean * 0.3} ${n(y - h * k * 0.55)} ${x + dx + lean} ${n(y - h * k)}`;
  return line(p, '#14603e', 6) + line(p, col, 3.6);
};
function cover(x, y, h) {
  const t = ri(0, 4);
  if (t < 2) return blades(x, y, h, t ? '#3fae72' : '#2a9a68');
  if (t === 2) return branching(x, y, h * 1.1, pick([PINK, CORAL, TEAL, VIOLET]), 4);
  if (t === 3) return polyps(x, y - 2, 4, pick([PINK, ORANGE, VIOLET, TEAL, YELLOW]), 5);
  return tubes(x, y, 2, h * 0.8, pick([PINK, ORANGE, PURPLE, BLUE]));
}
// tufts and sprigs at the lower corner of chosen spots: [object, spot number, dx, height]
for (const [id, k, dx, h] of [
  ['bril', 0, 18, 24], ['bril', 1, -16, 24], ['sleutel', 1, 16, 22], ['ring', 0, -12, 22], ['ring', 2, 12, 24], ['potlood', 0, 41, 20],
  ['theekopje', 0, 15, 32], ['theekopje', 2, -15, 28], ['zeester', 0, -16, 30], ['schelp', 0, 15, 30], ['schelp', 2, -15, 26],
  ['krab', 0, 18, 28], ['krab', 2, -18, 24], ['duikbril', 0, 29, 26], ['kompas', 0, -13, 26], ['kompas', 1, -17, 28], ['munt', 0, -17, 18],
  ['munt', 2, 12, 22], ['fles', 1, 18, 24], ['schaar', 0, -18, 28], ['schaar', 2, 18, 22], ['anker', 0, -14, 34], ['anker', 2, 14, 30],
  ['slipper', 1, 27, 26], ['slipper', 2, -18, 22], ['horloge', 2, -12, 28], ['theelepel', 0, 28, 22],
]) {
  const o = objects.find((q) => q.id === id), sp = k ? o.spots[k - 1] : o;
  const low = O[id].b * sp.scale;
  F.push(cover(sp.x + dx, Math.round(sp.y + Math.min(low, 22) + 4), h));
}
// the same tufts and sprigs elsewhere, so a tuft alone gives nothing away
{
  const all = objects.flatMap((o) => [o, ...o.spots]);
  for (const [x, y] of [[196, 252], [30, 250], [300, 422], [62, 600], [214, 860], [524, 480], [386, 624], [560, 626], [1062, 582], [1214, 582], [1186, 434], [1342, 390], [1560, 562], [1484, 732], [1592, 232], [604, 718], [812, 718], [1006, 272], [1264, 272], [660, 930], [420, 992], [1112, 962], [1420, 940], [1560, 900], [200, 968], [500, 872], [880, 900], [1310, 560], [96, 740], [1150, 1000]]) {
    if (all.every((q) => Math.hypot(q.x - x, q.y - (y - 12)) > 52)) F.push(cover(x, y, r(20, 30)));
  }
}
F.push(sponge(1057, 435, 22, 24, CREAM), polyps(1094, 434, 3, CREAM, 4.5));
// kelp ribbon over the seahorse, mask, pencil and jellyfish that are up in the water
F.push(line('M372 318q22 -22 6 -44', '#24603a', 6) + line('M372 318q22 -22 6 -44', '#4f9a4a', 3));
F.push(path('M748 214q14 -30 44 -22q-8 24 -44 22Z', '#8aa83a', '#4a6a1a', 2, ' transform="translate(4 16)"'));
// the net's cord over a few things caught in it
F.push(line('M440 150q26 16 52 4M584 140q22 18 46 10M514 186q26 8 36 36M630 172q20 30 66 22M642 220q16 -28 50 -48M670 124q14 22 46 22', '#f0e0b0', 2.6));
// rope round the things that hang from the mast
F.push(line('M1058 270v16M1046 272l24 12', '#d9c08a', 3.4));

// ================================================================
// AMBIENT — CSS only. 12 rising bubbles, 3 fish, 2 anemones, 2 grass tufts, 6 surface glints, 1 octopus
// bubble set = 26 elements. Everything stays clear of every hiding place.
// ================================================================
[[24, 180], [296, 300], [860, 370], [1022, 190], [1324, 300], [1576, 310]].forEach(([x, y], i) => B.push(
  live(`${ID}-bub ${ID}-bub-${(i % 3) + 1}`, bubble(x, y, 6)), live(`${ID}-bub ${ID}-bub-${((i + 1) % 3) + 1}`, bubble(x + 8, y + 24, 4))));
[[300, 110, CORAL, 1, 0], [1080, 366, YELLOW, -1, 3], [574, 340, TEAL, 1, 1]].forEach(([x, y, c, f, t], i) => B.push(live(`${ID}-swim ${ID}-swim-${i + 1}`, fish(x, y, 1, c, f, t))));
[[80, 82], [330, 90], [620, 80], [800, 92], [1100, 84], [1520, 88]].forEach(([x, y], i) => B.push(live(`${ID}-glint ${ID}-glint-${(i % 3) + 1}`, line(`M${x} ${y}q16 6 34 0`, '#ffffff', 4))));

const style = `
@media (prefers-reduced-motion: no-preference) {
  .koraalrif-bub { animation: koraalrif-bub 6s ease-in-out infinite; }
  .koraalrif-bub-2 { animation-duration: 7.4s; animation-delay: -2s; }
  .koraalrif-bub-3 { animation-duration: 5.2s; animation-delay: -3.4s; }
  @keyframes koraalrif-bub { 0% { transform: translate(0, 14px); opacity: 0; } 25% { opacity: 1; } 75% { opacity: 1; } 100% { transform: translate(4px, -30px); opacity: 0; } }
  .koraalrif-swim { animation: koraalrif-swim 8s ease-in-out infinite alternate; }
  .koraalrif-swim-2 { animation-duration: 10s; animation-delay: -3s; }
  .koraalrif-swim-3 { animation-duration: 9s; animation-delay: -5s; }
  @keyframes koraalrif-swim { from { transform: translate(-10px, 2px); } to { transform: translate(12px, -3px); } }
  .koraalrif-anem { transform-box: fill-box; transform-origin: 50% 100%; animation: koraalrif-anem 4.6s ease-in-out infinite alternate; }
  .koraalrif-anem-2 { animation-duration: 5.8s; animation-delay: -2s; }
  @keyframes koraalrif-anem { from { transform: skewX(-4deg); } to { transform: skewX(4deg); } }
  .koraalrif-weed { transform-box: fill-box; transform-origin: 50% 100%; animation: koraalrif-weed 5s ease-in-out infinite alternate; }
  .koraalrif-weed-2 { animation-duration: 6.4s; animation-delay: -1.6s; }
  @keyframes koraalrif-weed { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
  .koraalrif-glint { animation: koraalrif-glint 3.6s ease-in-out infinite alternate; }
  .koraalrif-glint-2 { animation-delay: -1.2s; animation-duration: 4.4s; }
  .koraalrif-glint-3 { animation-delay: -2.4s; animation-duration: 3s; }
  @keyframes koraalrif-glint { from { opacity: 0.15; } to { opacity: 1; } }
}
`;

export default {
  id: ID,
  title: 'Het Koraalrif',
  subtitle: 'Wat is er allemaal overboord gevallen?',
  thumbColor: '#2fc0c4',
  since: '2027-01-02',
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie stays dry: on the buoy, on the mooring post, on a tip of the right-hand rock that
  // reaches the surface.
  secret: {
    spots: [
      { x: 906, y: 24, scale: 0.55, rotate: 0, flip: false },
      { x: 1161, y: 26, scale: 0.6, rotate: 0, flip: true },
      { x: 650, y: 33, scale: 0.6, rotate: 0, flip: false },
    ],
  },
};
