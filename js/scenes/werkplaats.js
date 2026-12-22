// De Werkplaats — a tinkerer's workshop: a long workbench under a pegboard of outlined tools, jars of
// screws by the garden window, a bike up on its stand, paint tins that never quite stop dripping and a
// dog asleep in its basket.
//
// Drawn front-on: the back wall runs from the ceiling beam (y 46) to the floor line (y 692), the bench
// top is a shallow strip (y 540–598) seen from just above, and the concrete floor recedes to VP. All
// randomness (jar contents, sawdust, screws…) comes from a SEEDED PRNG so every load is identical.
//
// The camouflage zones are the metal ones: the pegboard (wrenches, screwdrivers, pliers), the two jar
// shelves and the hardware tray. Small metal things hide there; the rest hide in sawdust, on the
// blueprints, on the window sill and around the dog.

const ID = 'werkplaats';

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261222);
const rr = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const f = (n) => Math.round(n * 10) / 10;
const pts = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');

function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
// k < 0 darkens towards black, k > 0 lightens towards white.
function shade(h, k) {
  const [r, g, b] = hex2rgb(h);
  return k < 0 ? rgb2hex(r * (1 + k), g * (1 + k), b * (1 + k)) : rgb2hex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k);
}
const dk = (h) => shade(h, -0.45);

const st = (stroke, sw) => (stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '');
const poly = (p, fill, stroke, sw = 2, ex = '') => `<polygon points="${pts(p)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, ex = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const rrect = (x, y, w, h, r, fill, stroke, sw = 2, ex = '') => rect(x, y, w, h, fill, stroke, sw, `rx="${r}"${ex ? ' ' + ex : ''}`);
const ell = (cx, cy, rx, ry, fill, stroke, sw = 2, ex = '') =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const circ = (cx, cy, r, fill, stroke, sw = 2, ex = '') =>
  `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const path = (d, fill, stroke, sw = 2, ex = '') => `<path d="${d}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const line = (x1, y1, x2, y2, stroke, sw = 2, ex = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const g = (tr, inner, ex = '') => `<g${tr ? ` transform="${tr}"` : ''}${ex ? ' ' + ex : ''}>${inner}</g>`;
const tr = (x, y, r = 0, s = 1) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${s})` : ''}`;
// Ambient animation (see `style` at the bottom): wraps background/foreground markup in a group carrying
// a `werkplaats-…` class. Never used inside objects[].svg.
const anim = (cls, inner, ex = '') => `<g class="${cls}"${ex ? ' ' + ex : ''}>${inner}</g>`;
const shadow = (cx, cy, rx, ry, op = 0.25) => ell(cx, cy, rx, ry, '#1d150c', null, 0, `opacity="${op}"`);

// Palette: warm wood, workshop green/teal, safety orange/yellow, steel.
const C = {
  wall: ['#4f7d70', '#4a776b', '#538173', '#477369', '#4d7b6d', '#51806f'],
  wood: '#b98652', woodL: '#d4a46b', woodD: '#7d5432', woodDD: '#563821', ply: '#dcb680', plyL: '#ead0a0',
  peg: '#c89c66', pegD: '#8c6438', ghost: '#2f5b53',
  steel: '#aab4b9', steelL: '#d5dcdf', steelD: '#5d686e',
  orange: '#e0702b', orangeL: '#f0935a', yellow: '#f0c03a', red: '#c8473a',
  teal: '#2f8b82', tealL: '#5bb0a5', tealD: '#1f5f59', green: '#5f8b4c', greenD: '#3f6233',
  cream: '#efe5cb', creamD: '#d6c7a2', blue: '#3a6c9f', blueL: '#9fc1e0',
  concrete: '#b3a690', saw: '#e8cf98', sawD: '#c8a564', shaving: '#ecd2a0',
};

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="werkplaats-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d3ec"/><stop offset=".7" stop-color="#d6ecf2"/><stop offset="1" stop-color="#eef5e6"/></linearGradient>
<linearGradient id="werkplaats-wallshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10201c" stop-opacity=".35"/><stop offset=".18" stop-color="#10201c" stop-opacity="0"/><stop offset=".8" stop-color="#10201c" stop-opacity=".05"/><stop offset="1" stop-color="#10201c" stop-opacity=".38"/></linearGradient>
<linearGradient id="werkplaats-floorfade" gradientUnits="userSpaceOnUse" x1="0" y1="692" x2="0" y2="1000"><stop offset="0" stop-color="#1d150c" stop-opacity=".4"/><stop offset=".3" stop-color="#1d150c" stop-opacity=".06"/><stop offset="1" stop-color="#1d150c" stop-opacity=".14"/></linearGradient>
<linearGradient id="werkplaats-beam" gradientUnits="userSpaceOnUse" x1="260" y1="384" x2="560" y2="1000"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".16" stop-color="#fff6d8" stop-opacity=".34"/><stop offset=".55" stop-color="#fff0c4" stop-opacity=".18"/><stop offset="1" stop-color="#ffe9b0" stop-opacity=".06"/></linearGradient>
<radialGradient id="werkplaats-pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1b8" stop-opacity=".75"/><stop offset=".6" stop-color="#ffe49a" stop-opacity=".28"/><stop offset="1" stop-color="#ffe49a" stop-opacity="0"/></radialGradient>
<radialGradient id="werkplaats-floorpool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3cc" stop-opacity=".38"/><stop offset="1" stop-color="#fff3cc" stop-opacity="0"/></radialGradient>
<linearGradient id="werkplaats-cone" gradientUnits="userSpaceOnUse" x1="0" y1="420" x2="0" y2="590"><stop offset="0" stop-color="#fff4c2" stop-opacity=".42"/><stop offset="1" stop-color="#fff4c2" stop-opacity=".04"/></linearGradient>
<radialGradient id="werkplaats-mote" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity="1"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>
<radialGradient id="werkplaats-dial" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd77a" stop-opacity=".95"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<radialGradient id="werkplaats-vignette" cx="800" cy="520" r="1020" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="#140d06" stop-opacity="0"/><stop offset="1" stop-color="#140d06" stop-opacity=".45"/></radialGradient>
<linearGradient id="werkplaats-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8f3f2" stop-opacity=".55"/><stop offset=".5" stop-color="#cfe2e0" stop-opacity=".25"/><stop offset="1" stop-color="#e8f3f2" stop-opacity=".5"/></linearGradient>
<clipPath id="werkplaats-winclip"><rect x="64" y="92" width="252" height="246"/></clipPath>
`;

// ---------------------------------------------------------------- small hardware (decoys)
// Screws, nails, nuts, washers and bolts — scattered on every surface and packed into the jars so the
// small metal hidden objects have plenty of same-sized, same-coloured company.
function screw(x, y, rot, len = 14, col = C.steel) {
  return g(tr(x, y, rot), path(`M0,-2 L${len},-1 L${len + 3},0 L${len},1 L0,2 Z`, col, dk(col), 1) +
    path(`M3,-2 l2,4 M6,-2 l2,4 M9,-2 l2,4`, 'none', dk(col), 0.8) + ell(-1, 0, 2.4, 4.2, shade(col, 0.15), dk(col), 1.2));
}
function nail(x, y, rot, len = 18) {
  return g(tr(x, y, rot), line(0, 0, len, 0, '#8d979c', 1.8) + line(len, 0, len + 2.5, 0, '#6d777c', 1) + ell(0, 0, 1.4, 3.6, '#b9c2c6', '#5d686e', 1));
}
function nut(x, y, r = 4.5, col = C.steel) {
  const p = Array.from({ length: 6 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 3 + 0.3), y + r * 0.8 * Math.sin((i * Math.PI) / 3 + 0.3)]);
  return poly(p, col, dk(col), 1.1) + ell(x, y, r * 0.42, r * 0.34, dk(col));
}
function washer(x, y, r = 4.5, col = '#b8c1c5') {
  return ell(x, y, r, r * 0.78, col, dk(col), 1.1) + ell(x, y, r * 0.42, r * 0.33, '#4f585d');
}
function bolt(x, y, rot, len = 16) {
  return g(tr(x, y, rot), rect(0, -2, len, 4, '#a1abb0', '#5d686e', 1) + path(`M3,-2 l1.5,4 M6,-2 l1.5,4 M9,-2 l1.5,4 M12,-2 l1.5,4`, 'none', '#5d686e', 0.8) + rect(-5, -4.5, 5, 9, '#b6bfc3', '#5d686e', 1.1));
}
function hw(x, y, k) {
  const r = rand();
  if (k === 'screws' || (k === 'mixed' && r < 0.3)) return screw(x, y, rr(-180, 180), rr(9, 14), rand() < 0.25 ? '#c9a54e' : C.steel);
  if (k === 'nails' || (k === 'mixed' && r < 0.5)) return nail(x, y, rr(-180, 180), rr(11, 17));
  if (k === 'nuts' || (k === 'mixed' && r < 0.7)) return nut(x, y, rr(3, 4.6), rand() < 0.2 ? '#c9a54e' : C.steel);
  if (k === 'washers' || (k === 'mixed' && r < 0.88)) return washer(x, y, rr(3.2, 5), rand() < 0.2 ? '#c9a54e' : '#b8c1c5');
  return bolt(x, y, rr(-180, 180), rr(10, 15));
}
// Hardware lying on a surface: a thin band at height y (± spread), x0…x1.
function scatter(x0, x1, y, n, kind = 'mixed', spread = 4) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = rr(x0, x1), yy = y + rr(-spread, spread);
    s += hw(x, yy, kind);
  }
  return s;
}
// Glass jar of hardware with a screw lid.
function jar(cx, by, w, h, kind, lid, label = false) {
  const l = cx - w / 2, t = by - h;
  let s = shadow(cx + 3, by + 1, w * 0.55, 3.5, 0.3);
  s += rrect(l, t + 8, w, h - 8, 6, '#d9e7e6', null, 0, 'opacity=".5"');
  const fillTop = by - (h - 14) * rr(0.55, 0.85);
  s += rrect(l + 3, fillTop, w - 6, by - fillTop - 3, 4, kind === 'nails' ? '#7f898e' : '#6f797e', null, 0, 'opacity=".85"');
  const n = Math.floor(((w - 8) * (by - fillTop)) / 26);
  for (let i = 0; i < n; i++) s += hw(rr(l + 6, l + w - 6), rr(fillTop + 3, by - 5), kind);
  s += rrect(l, t + 8, w, h - 8, 6, 'url(#werkplaats-glass)', '#7f9a97', 1.8);
  s += rect(l + 4, t + 13, 3.5, h - 24, '#fff', null, 0, 'opacity=".55"');
  if (label) s += rect(l + w * 0.2, by - h * 0.5, w * 0.6, h * 0.2, '#f3ead2', '#a8916c', 1.2) + line(l + w * 0.28, by - h * 0.4, l + w * 0.68, by - h * 0.4, '#6b5a44', 1.4);
  if (lid) s += rrect(l - 2, t, w + 4, 10, 3, lid, dk(lid), 1.8) + line(l + 1, t + 3.5, l + w - 1, t + 3.5, shade(lid, 0.4), 1.4);
  else s += ell(cx, t + 8, w / 2, 3, 'none', '#7f9a97', 1.8);
  return s;
}
// Paint tin. cx/by = bottom centre; drips run down from the rim in the paint colour.
function tin(cx, by, r, h, paint, label, o = {}) {
  const ry = r * 0.26;
  let s = shadow(cx + 4, by + 2, r * 1.15, ry * 1.2, 0.3);
  s += path(`M${f(cx - r)},${f(by - h)} L${f(cx - r)},${f(by)} A${f(r)},${f(ry)} 0 0 0 ${f(cx + r)},${f(by)} L${f(cx + r)},${f(by - h)} Z`, '#b9c1c4', '#5d686e', 1.8);
  s += path(`M${f(cx - r)},${f(by - h * 0.78)} L${f(cx - r)},${f(by - h * 0.18)} A${f(r)},${f(ry)} 0 0 0 ${f(cx + r)},${f(by - h * 0.18)} L${f(cx + r)},${f(by - h * 0.78)} A${f(r)},${f(ry)} 0 0 1 ${f(cx - r)},${f(by - h * 0.78)} Z`, label, dk(label), 1.2);
  s += rect(cx - r * 0.45, by - h * 0.62, r * 0.9, h * 0.22, '#f4ecd6', null, 0, 'opacity=".9"');
  s += line(cx - r * 0.3, by - h * 0.54, cx + r * 0.3, by - h * 0.54, dk(label), 1.4);
  s += rect(cx + r * 0.55, by - h + 4, r * 0.18, h - 8, '#fff', null, 0, 'opacity=".25"');
  // drips
  const nd = o.drips ?? 3;
  for (let i = 0; i < nd; i++) {
    const dx = cx - r * 0.75 + (r * 1.5 * (i + 0.5)) / nd + rr(-3, 3), len = rr(h * 0.15, h * 0.55);
    s += path(`M${f(dx - 3)},${f(by - h)} L${f(dx - 2.5)},${f(by - h + len)} a2.8,2.8 0 0 0 5.6,0 L${f(dx + 3)},${f(by - h)} Z`, paint, dk(paint), 1);
  }
  if (o.open) {
    s += ell(cx, by - h, r, ry, '#7a8287', '#4d575c', 1.8) + ell(cx, by - h + 1, r - 4, ry - 1.5, paint, dk(paint), 1.2) + ell(cx - r * 0.3, by - h - 1, r * 0.3, ry * 0.35, shade(paint, 0.35), null, 0, 'opacity=".6"');
  } else {
    s += ell(cx, by - h, r, ry, '#c9d0d3', '#5d686e', 1.8) + ell(cx, by - h, r - 5, ry - 1.5, 'none', '#8d979c', 1.2);
    if (o.lidPaint) s += path(`M${f(cx - r * 0.4)},${f(by - h - ry * 0.3)} q${f(r * 0.3)},${f(-ry * 0.6)} ${f(r * 0.7)},0 q${f(-r * 0.2)},${f(ry * 0.6)} ${f(-r * 0.7)},0 Z`, paint, null, 0, 'opacity=".9"');
  }
  return s;
}
// Spray can.
function spray(cx, by, col, h = 58) {
  let s = shadow(cx + 3, by + 1, 13, 3, 0.3);
  s += rrect(cx - 10, by - h, 20, h, 4, col, dk(col), 1.6) + rect(cx - 10, by - h * 0.62, 20, h * 0.28, '#f1ead6', null, 0, 'opacity=".85"');
  s += path(`M${f(cx - 10)},${f(by - h + 2)} Q${f(cx)},${f(by - h - 12)} ${f(cx + 10)},${f(by - h + 2)} Z`, '#c4cbce', '#5d686e', 1.4);
  s += rect(cx - 4, by - h - 14, 8, 6, '#f4f1e8', '#777', 1) + rect(cx + 5, by - h + 3, 3, h - 8, '#fff', null, 0, 'opacity=".3"');
  return s;
}
// Sawdust heap and curly wood shavings.
function sawdust(cx, cy, rx, ry, n = 60) {
  let s = ell(cx, cy, rx, ry, C.saw, null, 0, 'opacity=".85"') + ell(cx - rx * 0.15, cy - ry * 0.25, rx * 0.6, ry * 0.55, shade(C.saw, 0.25), null, 0, 'opacity=".7"');
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 1.15;
    s += circ(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rr(0.7, 1.8), pick([C.sawD, '#f3e0b4', '#d9b97c']));
  }
  return s;
}
function shaving(x, y, rot, sz = 1, col = C.shaving) {
  const d = `M0,0 C${f(10 * sz)},${f(-8 * sz)} ${f(22 * sz)},${f(-2 * sz)} ${f(16 * sz)},${f(6 * sz)} C${f(10 * sz)},${f(12 * sz)} ${f(2 * sz)},${f(4 * sz)} ${f(9 * sz)},${f(1 * sz)}`;
  return g(tr(x, y, rot), path(d, 'none', shade(col, -0.25), 6 * sz) + path(d, 'none', col, 4 * sz) + path(d, 'none', '#fff6dc', 1 * sz, 'opacity=".6"'));
}
function shavings(x0, x1, y, n, spread = 6, sz = [0.7, 1.2]) {
  let s = '';
  for (let i = 0; i < n; i++) s += shaving(rr(x0, x1), y + rr(-spread, spread), rr(-180, 180), rr(sz[0], sz[1]), pick([C.shaving, '#e2c084', '#f2dcae', '#d9b073']));
  return s;
}

// ---------------------------------------------------------------- pegboard tools
// Each tool is drawn twice: once as its painted outline on the pegboard (every board in a tidy
// workshop has them) and once as the tool itself. A missing tool leaves only the outline — which is
// exactly the kind of gap a key or a pencil can slip into.
let GHOST = false;
const OUT = C.ghost;
const gP = (d, fill, stroke, sw = 2) => (GHOST ? path(d, OUT, OUT, sw + 7) : path(d, fill, stroke, sw));
const gR = (x, y, w, h, r, fill, stroke, sw = 2) => (GHOST ? rrect(x - 3.5, y - 3.5, w + 7, h + 7, r + 3, OUT, null, 0) : rrect(x, y, w, h, r, fill, stroke, sw));
const gC = (cx, cy, r, fill, stroke, sw = 2) => (GHOST ? circ(cx, cy, r + 3.5, OUT) : circ(cx, cy, r, fill, stroke, sw));
const gX = (s) => (GHOST ? '' : s); // details only on the real tool
function tool(fn, x, y, rot = 0, present = true) {
  GHOST = true; let s = g(tr(x, y, rot), fn()); GHOST = false;
  if (present) s += g(tr(x, y, rot), fn());
  return s;
}
const peg = (x, y) => gX(rect(x - 2, y - 2, 4, 8, '#7d868b', '#4b5458', 1));

const hammer = () => gR(-6, 18, 12, 132, 5, C.woodL, C.woodD) + gX(line(-2, 30, -2, 140, '#e8c48e', 2)) +
  gP('M-30,2 L24,2 L30,-2 L36,2 L36,20 L30,24 L24,20 L-26,20 Q-44,22 -56,36 Q-50,16 -30,2 Z', '#8e989d', '#4b5458', 2.2) +
  gX(line(-24, 7, 22, 7, '#d0d7da', 2)) + peg(0, -6);
const saw = () => gP('M-20,0 L26,0 Q36,0 36,12 L36,56 L-26,56 Q-30,30 -20,0 Z M-10,14 L20,14 L20,40 L-10,40 Z', C.orange, '#8a3e12', 2.2) +
  gP('M-24,54 L36,54 L30,230 L-4,230 Z', '#c3cbcf', '#5d686e', 2) +
  gX(Array.from({ length: 22 }, (_, i) => `M${f(-22 + i * 0.85)},${f(60 + i * 7.8)} l-4,3.4 l4,3.4`).map((d) => path(d, 'none', '#5d686e', 1.2)).join('') + line(24, 70, 20, 210, '#eef2f3', 2.2) + circ(-2, 70, 2.6, '#8a9499')) + peg(4, 6);
const wrench = (len) => () => gP(`M-5,14 L5,14 L5,${len - 12} L-5,${len - 12} Z`, '#a7b1b6', '#4b5458', 2) +
  gP(`M-14,6 A15,15 0 1 1 14,6 L5,-2 A6,6 0 0 0 -5,-2 Z`, '#b4bdc1', '#4b5458', 2) +
  gC(0, len, 11, '#b4bdc1', '#4b5458', 2) + gX(circ(0, len, 5.5, C.peg, '#4b5458', 1.6) + line(-1.5, 22, -1.5, len - 18, '#e3e8ea', 1.6)) + peg(0, -4);
const screwdriver = (len, col) => () => gR(-2.5, 44, 5, len - 44, 1.5, '#b9c2c6', '#5d686e', 1.4) + gX(path(`M-2.5,${len} L0,${len + 5} L2.5,${len} Z`, '#8d979c', '#5d686e', 1)) +
  gR(-7, 0, 14, 46, 6, col, dk(col), 1.8) + gX(line(-3, 6, -3, 40, shade(col, 0.4), 1.6) + line(2, 6, 2, 40, dk(col), 1.2) + rect(-4.5, 42, 9, 5, '#c0c8cb', '#5d686e', 1));
const pliers = (col) => () => gP('M-4,40 Q-16,90 -20,128 L-10,130 Q-4,92 2,44 Z', col, dk(col), 2) + gP('M4,40 Q16,90 20,128 L10,130 Q4,92 -2,44 Z', shade(col, -0.12), dk(col), 2) +
  gP('M-7,0 Q-9,24 -6,44 L6,44 Q9,24 7,0 Q0,-6 -7,0 Z', '#9aa4a9', '#4b5458', 2) + gX(circ(0, 40, 4, '#d6dde0', '#4b5458', 1.4) + line(0, 2, 0, 34, '#4b5458', 1.2)) + peg(0, -8);
const chisel = (w) => () => gR(-7, 0, 14, 50, 6, C.woodL, C.woodD) + gX(line(-3, 6, -3, 44, '#ecc994', 1.6)) + gR(-3, 50, 6, 8, 1, '#8d979c', '#4b5458', 1.4) +
  gP(`M${-w / 2},58 L${w / 2},58 L${w / 2},118 L${-w / 2},122 Z`, '#b4bdc1', '#4b5458', 1.8) + gX(line(-w / 2 + 3, 64, -w / 2 + 3, 114, '#e3e8ea', 1.4)) + peg(0, -6);
const square = () => gR(0, 0, 22, 96, 3, C.wood, C.woodD) + gX(circ(11, 20, 2.2, '#c9a54e') + circ(11, 76, 2.2, '#c9a54e')) +
  gR(22, 4, 128, 12, 1, '#b9c2c6', '#5d686e', 1.6) + gX(Array.from({ length: 12 }, (_, i) => line(32 + i * 10, 4, 32 + i * 10, i % 2 ? 8 : 11, '#4b5458', 1)).join(''));
const tape = () => gR(-28, -28, 56, 56, 14, C.yellow, '#9a7410', 2.2) + gX(circ(0, 0, 13, '#3c3f42', '#222', 1.6) + circ(0, 0, 5, '#8d979c') + rect(-30, 18, 10, 8, '#3c3f42') + path('M26,22 L40,22 L40,28 L26,28 Z', '#e8d070', '#8a7020', 1.4));
const level = () => gR(0, 0, 230, 24, 4, '#e8b52e', '#9a7410', 2) + gX(rrect(100, 5, 30, 14, 6, '#bfe3a0', '#5f8a3e', 1.4) + ell(115, 12, 5, 4, '#e8f6d8') + rrect(14, 5, 22, 14, 3, '#3c3f42') + rrect(194, 5, 22, 14, 3, '#3c3f42') + line(6, 4, 224, 4, '#f6d978', 1.6));
const clamp = () => gR(-4, 0, 8, 160, 1.5, '#aab4b9', '#4b5458', 1.6) + gR(-6, 0, 42, 16, 3, C.orange, '#8a3e12', 2) + gR(-6, 96, 42, 16, 3, C.orange, '#8a3e12', 2) +
  gR(24, 112, 6, 30, 1, '#aab4b9', '#4b5458', 1.4) + gR(14, 140, 26, 14, 6, C.woodL, C.woodD, 1.8) + gX(rect(-2, 20, 4, 70, '#e3e8ea', null, 0, 'opacity=".6"'));
const hacksaw = () => gP('M0,0 L60,0 L60,150 L48,150 L48,10 L12,10 L12,150 L0,150 Z', '#7f898e', '#3f474b', 1.8) + gX(line(30, 10, 30, 146, '#d6dde0', 2.6) + line(30, 10, 30, 146, '#5d686e', 0.8)) +
  gP('M-6,148 L66,148 L66,158 L-6,158 Z', '#8d979c', '#3f474b', 1.6) + gP('M20,156 L40,156 L44,200 Q30,210 16,200 Z', C.teal, C.tealD, 2) + peg(6, -6) + peg(54, -6);
const allen = () => gX([0, 1, 2, 3, 4].map((i) => path(`M${i * 7},0 L${i * 7},${40 + i * 6} L${i * 7 + 14 + i * 2},${40 + i * 6}`, 'none', '#3c4246', 3.4)).join('') + rect(-6, -4, 40, 10, '#c8473a', '#7a221a', 1.4));
const earDefenders = () => gP('M-26,20 Q-28,-14 0,-16 Q28,-14 26,20', 'none', '#3c3f42', 6) + gR(-36, 14, 18, 34, 8, C.orange, '#8a3e12', 2) + gR(18, 14, 18, 34, 8, C.orange, '#8a3e12', 2) +
  gX(rect(-32, 18, 6, 26, '#f6b07a', null, 0, 'opacity=".6"') + rect(22, 18, 6, 26, '#f6b07a', null, 0, 'opacity=".6"')) + peg(0, -20);
const ductTape = () => gC(0, 18, 17, '#9aa3a8', '#4b5458', 2) + gX(circ(0, 18, 9, C.peg, '#7a5530', 1.6) + path('M-14,26 q8,10 20,8', 'none', '#c3cbcf', 2)) + peg(0, -2);
const brush = () => gR(-5, 0, 10, 34, 4, C.wood, C.woodD, 1.6) + gR(-12, 32, 24, 12, 2, '#3c3f42', '#1e2022', 1.4) + gX(Array.from({ length: 6 }, (_, i) => line(-10 + i * 4, 44, -10 + i * 4, 56, '#6b5a44', 2)).join('')) + peg(0, -4);
const wire = (col) => () => gX(Array.from({ length: 6 }, (_, i) => ell(0, 30 + i * 1.5, 26 - i * 0.6, 30 - i, 'none', i % 2 ? col : shade(col, -0.2), 3)).join('') + peg(0, -2));

// ---------------------------------------------------------------- the room
function ceiling() {
  let s = rect(0, 0, 1600, 46, '#6e4a2e', '#3f2a18', 2);
  for (let i = 0; i < 6; i++) s += path(`M0,${f(8 + i * 6 + rr(-2, 2))} C400,${f(4 + i * 6)} 1100,${f(12 + i * 6)} 1600,${f(6 + i * 6)}`, 'none', '#5a3b23', 1.2, 'opacity=".55"');
  s += rect(0, 40, 1600, 6, '#4e331d');
  for (const x of [180, 520, 860, 1200, 1500]) s += circ(x, 22, 4, '#3f2a18') + circ(x, 22, 1.6, '#8d979c');
  return s;
}
function wall() {
  let s = '';
  for (let x = 0; x < 1600; x += 38) {
    s += rect(x, 44, 38, 650, pick(C.wall), '#365e53', 1.4);
    s += line(x + 19, 50, x + 19, 690, '#5c8a7c', 1, 'opacity=".22"');
    if (rand() < 0.7) s += circ(x + 6, rr(80, 160), 1.6, '#2c4a42') + circ(x + 32, rr(560, 660), 1.6, '#2c4a42');
  }
  // timber post between the window corner and the pegboard
  s += rect(342, 44, 22, 650, '#8a6040', '#4a3020', 2) + line(350, 60, 350, 680, '#a37850', 1.4) + line(357, 90, 357, 640, '#6e4c30', 1);
  s += rect(0, 44, 1600, 650, 'url(#werkplaats-wallshade)');
  // skirting
  s += rect(0, 682, 1600, 12, '#3c5f55', '#26423a', 1.6);
  return s;
}
function floor() {
  let s = rect(0, 692, 1600, 308, C.concrete);
  const VP = [800, 300];
  // slab joints receding to VP, and cross joints
  for (let bx = -1800; bx <= 3400; bx += 200) {
    const k = (692 - VP[1]) / (1000 - VP[1]);
    const xb = bx, xt = VP[0] + (bx - VP[0]) * k;
    s += line(xt, 692, xb, 1000, '#9a8d78', 2, 'opacity=".7"');
  }
  for (const y of [740, 820, 930]) s += line(0, y, 1600, y, '#9a8d78', 2, 'opacity=".6"');
  // stains and specks
  for (let i = 0; i < 14; i++) s += ell(rr(0, 1600), rr(705, 995), rr(14, 50), rr(5, 12), pick(['#a3967f', '#c2b59e', '#9c8f79']), null, 0, 'opacity=".5"');
  for (let i = 0; i < 260; i++) s += circ(rr(0, 1600), rr(696, 1000), rr(0.6, 1.6), pick(['#8c806c', '#d0c4ad', '#a79a84']), null, 0, 'opacity=".7"');
  s += rect(0, 692, 1600, 308, 'url(#werkplaats-floorfade)');
  return s;
}

// The window: a garden in summer. Clouds drift and the apple tree's crown sways (ANIMATION) — both inside
// the upper panes, well above the sill where hidden things lie.
function windowGarden() {
  let s = rect(40, 68, 300, 292, '#d8ccae', '#8a7a58', 2.5);
  let v = rect(64, 92, 252, 246, 'url(#werkplaats-sky)');
  v += anim('werkplaats-cloud werkplaats-cloud-a', ell(118, 128, 34, 10, '#fff', null, 0, 'opacity=".9"') + ell(136, 120, 20, 9, '#fff', null, 0, 'opacity=".9"'));
  v += anim('werkplaats-cloud werkplaats-cloud-b', ell(250, 112, 26, 7, '#fff', null, 0, 'opacity=".8"') + ell(236, 108, 14, 6, '#fff', null, 0, 'opacity=".8"'));
  v += anim('werkplaats-cloud werkplaats-cloud-c', ell(176, 162, 18, 5, '#fff', null, 0, 'opacity=".6"'));
  // neighbour's roof, hedge, fence, lawn, flowers
  v += poly([[64, 236], [120, 196], [176, 236]], '#b86a4e', '#7a3e2c', 1.5) + rect(76, 236, 90, 40, '#e6d4b0');
  v += path('M64,250 Q90,236 120,248 Q150,232 186,246 Q220,232 250,246 Q284,236 316,248 L316,300 L64,300 Z', '#5f8b4c', '#3f6233', 1.5);
  for (let x = 68; x < 316; x += 16) v += rect(x, 270, 9, 46, '#efe6d2', '#b8a986', 1.2) + path(`M${x},270 l4.5,-6 l4.5,6`, '#efe6d2', '#b8a986', 1.2);
  v += line(64, 282, 316, 282, '#d9ceb6', 3) + line(64, 302, 316, 302, '#d9ceb6', 3);
  v += rect(64, 312, 252, 26, '#78a85a');
  for (let i = 0; i < 18; i++) {
    const x = rr(70, 310), y = rr(306, 334);
    v += line(x, y + 6, x, y, '#4f7a3c', 1.4) + circ(x, y, rr(2, 3.4), pick(['#f0c03a', '#e8704a', '#f6f1e4', '#d8608a']));
  }
  // apple tree: trunk still, crown sways
  v += path('M262,338 L266,240 Q262,222 250,214 M266,250 Q276,232 290,226', 'none', '#6e4a2e', 7);
  v += anim('werkplaats-tree', circ(262, 196, 34, '#5f9450', '#3f6a36', 1.5) + circ(236, 212, 22, '#6aa05a', '#3f6a36', 1.5) + circ(292, 210, 24, '#578a48', '#3f6a36', 1.5) + circ(268, 176, 20, '#6aa05a') +
    [[248, 190], [276, 200], [258, 216], [290, 188], [240, 204]].map(([x, y]) => circ(x, y, 3.6, '#d8483a', '#8a2a20', 1)).join(''));
  s += g('', v, 'clip-path="url(#werkplaats-winclip)"');
  s += rect(64, 92, 252, 246, 'url(#werkplaats-glass)', null, 0, 'opacity=".5"');
  // frame bars and glare
  s += rect(184, 92, 12, 246, '#e4d9bd', '#8a7a58', 1.6) + rect(64, 210, 252, 10, '#e4d9bd', '#8a7a58', 1.6);
  s += rect(64, 92, 252, 246, 'none', '#8a7a58', 2);
  s += path('M80,190 L150,104 L166,104 L92,196 Z', '#fff', null, 0, 'opacity=".22"') + path('M208,326 L300,226 L306,236 L218,334 Z', '#fff', null, 0, 'opacity=".16"');
  // window catch
  s += rect(176, 250, 6, 22, '#b9c2c6', '#5d686e', 1.2);
  // sill
  s += poly([[30, 360], [350, 360], [356, 372], [24, 372]], '#e4d9bd', '#8a7a58', 2) + rect(24, 372, 332, 10, '#c9bc98', '#8a7a58', 1.6);
  return s;
}
function sillClutter() {
  let s = '';
  // geranium in a terracotta pot
  s += shadow(102, 361, 26, 4, 0.3);
  s += path('M80,322 L124,322 L118,360 L86,360 Z', '#c9693e', '#7a3a1c', 2) + rect(77, 316, 50, 9, '#d47a4c', '#7a3a1c', 1.8);
  s += path('M92,316 Q86,290 74,284 M102,316 Q104,282 98,268 M110,316 Q120,292 132,286', 'none', '#4f7a3c', 3);
  for (const [x, y, r] of [[76, 284, 11], [98, 266, 12], [130, 284, 11], [114, 296, 9], [86, 300, 9]]) s += circ(x, y, r, '#5f8f4a', '#3f6a36', 1.4);
  for (const [x, y] of [[96, 254], [104, 258], [100, 250], [126, 272], [133, 276]]) s += circ(x, y, 4.2, '#d8483a', '#8a2a20', 1);
  // jam jar with brushes
  s += path('M222,340 L214,270 M232,340 L234,262 M242,340 L252,276', 'none', '#8a6040', 4);
  s += jar(232, 360, 34, 40, 'washers', null) + rect(210, 262, 8, 12, '#3c3f42') + rect(230, 254, 8, 10, '#c9a54e') + rect(248, 268, 8, 10, '#3c3f42');
  // seed packets leaning
  s += g('rotate(-8 170 360)', rect(150, 318, 30, 42, '#f2ead2', '#a8916c', 1.4) + rect(154, 324, 22, 18, '#e8704a') + circ(165, 333, 5, '#f0c03a'));
  s += g('rotate(6 190 360)', rect(178, 324, 26, 36, '#f2ead2', '#a8916c', 1.4) + rect(182, 330, 18, 14, '#6aa05a'));
  // oil can
  s += shadow(300, 361, 18, 3, 0.3) + path('M286,358 L286,336 Q300,326 314,336 L314,358 Z', '#c8473a', '#7a221a', 1.8) + path('M300,330 L304,300 L307,300 L304,330 Z', '#aab4b9', '#4b5458', 1.2);
  s += ell(300, 358, 14, 3, '#a8392e');
  // twine ball and a trowel
  s += circ(52, 352, 8, '#d9c28e', '#8a7a58', 1.4) + path('M45,349 q7,4 14,0 M46,355 q6,3 12,0', 'none', '#8a7a58', 1);
  return s;
}

// The jar shelves under the window: the left camouflage zone.
function jarShelves() {
  let s = '';
  s += rect(26, 398, 10, 296, C.woodD, C.woodDD, 1.6) + rect(326, 398, 10, 296, C.woodD, C.woodDD, 1.6);
  const board = (y) => poly([[22, y], [340, y], [344, y + 6], [18, y + 6]], C.woodL, C.woodD, 1.6) + rect(18, y + 6, 326, 9, C.wood, C.woodD, 1.6);
  // top shelf jars
  const k1 = ['screws', 'nuts', 'nails', 'washers', 'mixed', 'screws', 'bolts'];
  const lids1 = [C.red, C.orange, C.teal, C.yellow, '#7f898e', C.tealL, C.orange];
  let x = 54;
  for (let i = 0; i < 7; i++) { const w = [38, 34, 30, 36, 40, 32, 34][i]; const h = [58, 46, 66, 50, 60, 44, 54][i]; s += jar(x, 472, w, h, k1[i], lids1[i], i === 2 || i === 4); x += w + 7; }
  s += board(472);
  // second shelf: jars, a coffee tin of nails, a box of screws
  s += tin(62, 584, 22, 46, '#7f898e', '#c8473a', { drips: 0 });
  s += jar(108, 584, 36, 52, 'nuts', C.yellow) + jar(150, 584, 30, 40, 'washers', C.red);
  s += rect(176, 548, 56, 36, '#d8b27a', '#8a6a3e', 1.6) + rect(176, 548, 56, 8, '#e6c48e', '#8a6a3e', 1.4) + rect(186, 562, 26, 12, '#f3ead2', '#8a6a3e', 1) + screw(192, 568, 0, 10);
  s += jar(256, 584, 34, 58, 'screws', C.teal, true) + jar(300, 584, 32, 46, 'bolts', C.orange);
  s += board(584);
  // spilled hardware along both shelves (decoys for the small metal things hidden here)
  s += scatter(36, 330, 477, 12, 'mixed', 1.5) + scatter(36, 330, 589, 12, 'mixed', 1.5);
  // below: a bucket and a crate, mostly behind the bike
  s += path('M40,690 L48,630 L112,630 L120,690 Z', '#7f898e', '#4b5458', 2) + ell(80, 630, 32, 6, '#5d686e', '#4b5458', 1.6) + path('M48,630 Q80,596 112,630', 'none', '#4b5458', 2);
  s += rect(150, 626, 120, 66, C.woodL, C.woodD, 2) + line(150, 648, 270, 648, C.woodD, 1.6) + line(150, 670, 270, 670, C.woodD, 1.6);
  s += shavings(160, 260, 624, 7, 3, [0.7, 1]);
  return s;
}

function pegboard() {
  let s = rect(368, 62, 676, 424, C.pegD, '#5e4022', 2) + rect(376, 70, 660, 408, C.peg, '#7a5530', 1.5);
  let holes = '';
  for (let y = 82; y < 474; y += 22) for (let x = 388; x < 1032; x += 22) holes += `<circle cx="${x}" cy="${y}" r="2.6"/>`;
  s += `<g fill="#6a4a2a" opacity=".85">${holes}</g>`;
  // top row: saw, hammer, wrench set (the fourth wrench is out on the bench), screwdriver rack, hacksaw
  s += tool(saw, 414, 82, 0);
  s += tool(hammer, 520, 98, 0);
  const lens = [168, 154, 140, 126, 112, 98];
  lens.forEach((L, i) => { s += tool(wrench(L), 600 + i * 30, 108, 0, i !== 3); });
  // screwdriver rack: a strip with holes, screwdrivers dropped in from above
  s += rect(786, 108, 190, 14, C.wood, C.woodD, 1.8) + rect(786, 108, 190, 4, C.woodL, null, 0);
  const sdc = [C.orange, C.yellow, C.teal, C.red, C.orange, C.yellow, C.teal];
  for (let i = 0; i < 7; i++) s += tool(screwdriver([150, 132, 160, 120, 142, 112, 138][i], sdc[i]), 800 + i * 26, 76, 0, i !== 5);
  s += tool(hacksaw, 970, 92, 0);
  // second row
  s += tool(clamp, 400, 318, 0);
  s += tool(pliers(C.red), 486, 300, 0) + tool(pliers(C.orange), 530, 300, 0);
  s += tool(chisel(18), 586, 304, 0) + tool(chisel(12), 616, 304, 0) + tool(chisel(8), 642, 304, 0, false);
  s += tool(square, 680, 302, 0);
  s += tool(tape, 742, 380, 0);
  s += tool(allen, 862, 302, 0);
  s += tool(wire('#c8783a'), 930, 300, 0);
  s += tool(level, 690, 440, 0);
  s += tool(earDefenders, 1004, 404, 0) + tool(ductTape, 880, 420, 0) + tool(brush, 846, 362, 0);
  // a sticky note and a pencil-drawn circle on the board
  s += g('rotate(4 1004 352)', rect(982, 330, 40, 38, '#f6e27a', '#b8a040', 1.2) + line(988, 342, 1014, 342, '#6b5a2c', 1.2) + line(988, 350, 1010, 350, '#6b5a2c', 1.2));
  return s;
}

function blueprints() {
  let s = '';
  // sheet A: the birdhouse plan
  let a = rect(1052, 78, 196, 214, '#3a6c9f', '#24496e', 2);
  a += rect(1052, 78, 196, 214, 'none', '#9fc1e0', 1, 'opacity=".25"');
  for (let x = 1062; x < 1246; x += 14) a += line(x, 80, x, 290, '#5a8bbd', 0.6, 'opacity=".5"');
  for (let y = 88; y < 290; y += 14) a += line(1054, y, 1246, y, '#5a8bbd', 0.6, 'opacity=".5"');
  a += path('M1090,250 L1090,170 L1130,130 L1170,170 L1170,250 Z M1118,196 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0', 'none', '#e8f2fb', 2);
  a += path('M1190,250 L1190,170 L1226,170 L1226,250 Z M1190,170 L1208,150 L1226,170', 'none', '#e8f2fb', 1.6);
  a += line(1086, 264, 1174, 264, '#e8f2fb', 1) + path('M1086,260 l0,8 M1174,260 l0,8', 'none', '#e8f2fb', 1);
  a += line(1180, 130, 1236, 130, '#e8f2fb', 1) + line(1064, 96, 1120, 96, '#e8f2fb', 1.4) + line(1064, 104, 1104, 104, '#e8f2fb', 1);
  a += rect(1196, 266, 46, 20, 'none', '#e8f2fb', 1) + line(1200, 276, 1236, 276, '#e8f2fb', 0.8);
  s += g('rotate(-2 1150 185)', a);
  // sheet B: a pencil sketch of the boat on graph paper
  let b = rect(1062, 288, 180, 170, '#f3efe2', '#a89c80', 1.8);
  for (let x = 1070; x < 1240; x += 10) b += line(x, 290, x, 456, '#a9c6d8', 0.5);
  for (let y = 296; y < 456; y += 10) b += line(1064, y, 1240, y, '#a9c6d8', 0.5);
  b += path('M1086,410 L1210,410 L1194,436 L1104,436 Z M1146,410 L1146,330 L1192,404 Z M1146,334 L1112,402', 'none', '#55524c', 1.6);
  b += path('M1080,446 q30,-6 60,0 t60,0', 'none', '#55524c', 1) + line(1076, 306, 1140, 306, '#55524c', 1.2) + line(1076, 314, 1120, 314, '#55524c', 1);
  s += g('rotate(3 1152 372)', b);
  // pins and sticky notes
  for (const [x, y, c] of [[1058, 84, C.red], [1240, 82, C.yellow], [1062, 286, C.teal], [1236, 290, C.red], [1070, 296, C.yellow], [1232, 300, C.teal]]) s += circ(x, y, 4.5, c, dk(c), 1.2) + circ(x - 1.4, y - 1.4, 1.4, '#fff', null, 0, 'opacity=".7"');
  const note = (x, y, rot, col, lines = 2) => g(`rotate(${rot} ${x + 18} ${y + 18})`, rect(x, y, 36, 36, col, dk(col), 1.2) + rect(x, y, 36, 7, shade(col, -0.12), null, 0) + Array.from({ length: lines }, (_, i) => line(x + 5, y + 15 + i * 7, x + 28 - i * 6, y + 15 + i * 7, '#5a4a2a', 1.1)).join(''));
  s += note(1204, 92, 6, '#f6e27a', 3) + note(1060, 226, -8, '#f3a65a') + note(1214, 318, 4, '#f2a6b8') + note(1074, 420, -5, '#b8e0a0') + note(1192, 424, 8, '#f6e27a');
  return s;
}

// Shelves on the right wall: radio, paint tins, spray cans.
function rightShelves() {
  let s = '';
  const board = (y) => poly([[1268, y], [1596, y], [1600, y + 6], [1264, y + 6]], C.woodL, C.woodD, 1.6) + rect(1264, y + 6, 336, 10, C.wood, C.woodD, 1.6) +
    [1300, 1560].map((x) => path(`M${x},${y + 16} L${x},${y + 52} L${x + 6},${y + 52} L${x + 6},${y + 24} L${x + 34},${y + 16} Z`, '#5d686e', '#3c4246', 1.4)).join('');
  // shelf A (top) — jars, rope, a box
  s += jar(1292, 194, 34, 54, 'screws', C.orange) + jar(1332, 194, 30, 44, 'nails', C.teal) + jar(1370, 194, 36, 60, 'nuts', C.red, true);
  for (let i = 0; i < 5; i++) s += ell(1430, 186 - i * 8, 28 - i, 10, 'none', i % 2 ? '#c9a46a' : '#b08a52', 4);
  s += rect(1486, 128, 92, 66, '#d8b27a', '#8a6a3e', 1.8) + poly([[1486, 128], [1578, 128], [1566, 116], [1496, 116]], '#e6c48e', '#8a6a3e', 1.6) + rect(1504, 148, 40, 18, '#f3ead2', '#8a6a3e', 1) + line(1510, 157, 1538, 157, '#6b5a44', 1.4);
  s += scatter(1280, 1480, 198, 6, 'mixed', 1);
  s += board(196);
  // shelf B — the radio and the dripping tin
  s += radio(1290, 326);
  s += tin(1474, 326, 26, 52, C.orange, C.orange, { drips: 3, lidPaint: true });
  s += spray(1524, 326, C.teal, 56) + spray(1556, 326, C.yellow, 50) + spray(1584, 326, C.red, 44);
  s += board(326);
  s += path('M1487,326 L1487,340 a3,3 0 0 0 6,0 L1493,326 Z', C.orange, '#a84a17', 1);
  s += anim('werkplaats-drip', path('M1490,338 q-4,6 -4,9 a4,4 0 0 0 8,0 q0,-3 -4,-9 Z', C.orange, '#a84a17', 1), 'opacity="0"');
  // shelf C — paint tins, an oil bottle, rags; a splotch of orange where the drips land
  s += tin(1296, 456, 26, 54, C.teal, C.teal, { drips: 2 }) + tin(1356, 456, 24, 46, C.yellow, C.yellow, { drips: 3, open: true });
  s += path('M1450,458 q10,-12 30,-8 q20,-2 34,8 q-14,6 -36,4 q-18,4 -28,-4 Z', C.orange, '#a84a17', 1.4);
  s += rect(1410, 432, 28, 24, '#f3ead2', '#a89c80', 1.2) + line(1414, 440, 1432, 440, '#888', 1) + line(1414, 446, 1428, 446, '#888', 1);
  s += path('M1530,456 L1530,412 Q1530,402 1540,400 L1540,386 L1550,386 L1550,400 Q1560,402 1560,412 L1560,456 Z', '#5f8b4c', '#3f6233', 1.8) + rect(1534, 420, 22, 18, '#f3ead2');
  s += path('M1570,456 q-6,-18 4,-30 q12,-4 18,6 q6,12 4,24 Z', '#c8473a', '#7a221a', 1.4) + path('M1574,440 q8,-4 16,0', 'none', '#e8786a', 1.4);
  s += scatter(1280, 1420, 460, 4, 'mixed', 1);
  s += board(456);
  s += anim('werkplaats-splash', ell(1490, 456, 12, 3, 'none', '#f6b07a', 1.6), 'opacity="0"');
  // under shelf C: hooks with an extension cord and a garden hose; a broom leaning in the corner
  s += circ(1330, 500, 4, '#3c4246') + path('M1330,500 q-4,10 0,16', 'none', '#3c4246', 3);
  for (let i = 0; i < 5; i++) s += ell(1330, 556 + i * 2, 36 - i * 2, 42 - i * 1.5, 'none', i % 2 ? C.orange : '#c45a1e', 5);
  s += path('M1330,598 Q1340,640 1322,668 Q1306,690 1330,694', 'none', C.orange, 5) + rect(1322, 686, 18, 12, '#3c3f42');
  s += circ(1458, 500, 4, '#3c4246');
  for (let i = 0; i < 5; i++) s += ell(1458, 550 + i * 2, 40 - i * 2, 44 - i * 2, 'none', i % 2 ? C.green : C.greenD, 6);
  s += path('M1490,560 Q1510,620 1492,660', 'none', C.green, 6) + rect(1484, 656, 16, 18, C.yellow, '#9a7410', 1.4);
  s += path('M1556,476 L1580,694', 'none', '#b98652', 7) + path('M1556,476 L1580,694', 'none', '#d4a46b', 3);
  return s;
}

function radio(x, by) {
  const w = 132, h = 78;
  let s = shadow(x + w / 2 + 4, by + 1, w * 0.52, 4, 0.35);
  s += rrect(x, by - h, w, h, 12, '#e8763a', '#8a3e12', 2.4);
  s += rrect(x + 4, by - h + 4, w - 8, 10, 6, '#f2a06a', null, 0, 'opacity=".55"');
  // speaker grille
  s += circ(x + 36, by - 38, 25, '#c9b48a', '#6e5a36', 2);
  for (let i = -3; i <= 3; i++) s += line(x + 36 - Math.sqrt(625 - (i * 6) ** 2) * 0.9, by - 38 + i * 6, x + 36 + Math.sqrt(625 - (i * 6) ** 2) * 0.9, by - 38 + i * 6, '#6e5a36', 1.6);
  // dial window
  s += rrect(x + 70, by - 62, 54, 24, 4, '#f3e2b0', '#6e5a36', 1.8);
  for (let i = 0; i < 9; i++) s += line(x + 76 + i * 5.4, by - 58, x + 76 + i * 5.4, by - (i % 2 ? 54 : 51), '#6e5a36', 1);
  s += line(x + 96, by - 60, x + 96, by - 40, '#c8473a', 2);
  // knobs
  s += circ(x + 82, by - 20, 8, '#f1e6c8', '#6e5a36', 1.8) + line(x + 82, by - 26, x + 82, by - 22, '#6e5a36', 1.6);
  s += circ(x + 110, by - 20, 8, '#f1e6c8', '#6e5a36', 1.8) + line(x + 114, by - 24, x + 112, by - 22, '#6e5a36', 1.6);
  // handle and antenna
  s += path(`M${x + 24},${by - h} Q${x + 24},${by - h - 22} ${x + 66},${by - h - 22} Q${x + 108},${by - h - 22} ${x + 108},${by - h}`, 'none', '#5a3b23', 5);
  s += line(x + 120, by - h, x + 146, by - h - 30, '#aab4b9', 2.4) + circ(x + 146, by - h - 30, 2.8, '#aab4b9');
  s += rect(x + 10, by - 4, 10, 6, '#3c3f42') + rect(x + w - 20, by - 4, 10, 6, '#3c3f42');
  // it is playing: the dial glows warmer and cooler and the grille's centre throbs (ANIMATION)
  s += anim('werkplaats-dial', ell(x + 97, by - 50, 30, 15, 'url(#werkplaats-dial)'), 'opacity=".55"');
  s += anim('werkplaats-speaker', circ(x + 36, by - 38, 11, 'none', '#f4e4bc', 2.4, 'opacity=".55"') + circ(x + 36, by - 38, 4, '#6e5a36'));
  return s;
}

// ---------------------------------------------------------------- the workbench
function bench() {
  let s = '';
  // back legs and the lower shelf (the space under the bench is dark)
  s += rect(368, 598, 818, 96, '#1d150c', null, 0, 'opacity=".28"');
  s += rect(392, 600, 22, 300, C.woodD, C.woodDD, 1.6) + rect(1146, 600, 22, 300, C.woodD, C.woodDD, 1.6);
  return s;
}
function benchUnder() {
  let s = '';
  // lower shelf
  s += poly([[372, 846], [1188, 846], [1196, 870], [364, 870]], C.wood, C.woodD, 1.8) + rect(364, 870, 832, 14, C.woodD, C.woodDD, 1.6);
  for (let i = 0; i < 4; i++) s += line(380, 852 + i * 5, 1180, 852 + i * 5, '#a8784a', 1, 'opacity=".5"');
  // orange toolbox with a lift-out tray, lid open against the leg
  s += shadow(492, 862, 84, 6, 0.35);
  s += rect(418, 790, 150, 68, C.orange, '#8a3e12', 2.2) + rect(418, 790, 150, 12, C.orangeL, '#8a3e12', 1.6) + rect(480, 812, 26, 12, '#d6dde0', '#4b5458', 1.4);
  s += poly([[418, 790], [568, 790], [574, 770], [424, 770]], '#c45a1e', '#8a3e12', 1.6);
  s += rect(424, 776, 138, 14, '#3c3f42') + scatter(430, 556, 784, 10, 'mixed', 3);
  // paint tins
  s += tin(612, 858, 26, 52, C.teal, C.teal, { drips: 3, lidPaint: true }) + tin(670, 858, 22, 40, C.yellow, C.yellow, { drips: 2 }) + tin(718, 858, 18, 34, '#f1ece0', '#7f898e', { drips: 2 });
  // crate of offcuts
  s += rect(750, 798, 128, 60, C.woodL, C.woodD, 2) + line(750, 818, 878, 818, C.woodD, 1.6) + line(750, 838, 878, 838, C.woodD, 1.6);
  for (const [x, w, h, c] of [[758, 16, 40, C.ply], [776, 22, 30, '#c99862'], [800, 12, 48, C.plyL], [814, 26, 24, '#d6a670'], [842, 14, 36, C.ply], [858, 16, 28, '#c08a58']]) s += rect(x, 798 - h + 14, w, h, c, dk(c), 1.4);
  // extension-cord reel and a stack of boxes
  s += circ(958, 812, 40, '#c45a1e', '#8a3e12', 2) + circ(958, 812, 30, C.orange, '#8a3e12', 1.6);
  for (let i = 0; i < 4; i++) s += circ(958, 812, 28 - i * 4, 'none', i % 2 ? '#3c3f42' : '#52575b', 3);
  s += circ(958, 812, 9, '#c45a1e', '#8a3e12', 1.6) + rect(944, 848, 28, 10, '#3c3f42');
  s += rect(1020, 808, 70, 50, '#d8b27a', '#8a6a3e', 1.8) + rect(1028, 776, 56, 34, '#cfa66e', '#8a6a3e', 1.8) + rect(1036, 790, 30, 10, '#f3ead2', '#8a6a3e', 1);
  s += rect(1096, 820, 44, 38, '#7f898e', '#4b5458', 1.8) + rect(1100, 824, 36, 6, '#aab4b9');
  // floor under the bench: sawdust, a power strip and cables, a dustpan
  s += sawdust(520, 948, 90, 18, 70) + sawdust(820, 960, 70, 14, 50);
  s += shavings(450, 640, 946, 14, 8) + shavings(760, 900, 958, 8, 5);
  s += rect(980, 930, 96, 18, '#efe9db', '#8a8478', 1.6);
  for (let i = 0; i < 4; i++) s += rect(990 + i * 21, 935, 12, 8, '#3c3f42', null, 0, 'rx="2"');
  s += path('M990,935 Q980,900 1010,880 Q1050,860 1060,820', 'none', '#2c2f32', 3.4) + path('M1011,935 Q1012,904 1030,900 Q1070,896 1100,900 Q1130,904 1150,880', 'none', '#2c2f32', 3.4);
  s += path('M1076,940 Q1110,950 1140,940 Q1170,930 1190,950', 'none', C.orange, 4);
  s += path('M900,980 L960,970 L966,990 L904,998 Z', '#c8473a', '#7a221a', 1.6) + rect(860, 980, 44, 8, '#c8473a', '#7a221a', 1.4, 'transform="rotate(-8 880 984)"');
  return s;
}
function benchTop() {
  let s = '';
  s += poly([[368, 540], [1186, 540], [1196, 600], [360, 600]], C.woodL, C.woodD, 2);
  for (let i = 0; i < 7; i++) {
    const y = 546 + i * 8 + rr(-1, 1);
    s += path(`M${370 - i},${f(y)} C600,${f(y + rr(-2, 2))} 900,${f(y + rr(-2, 2))} ${1186 + i},${f(y)}`, 'none', '#b8864f', 1.2, 'opacity=".6"');
  }
  for (let i = 0; i < 6; i++) s += ell(rr(420, 1140), rr(548, 592), rr(10, 26), rr(2, 3.5), pick(['#9a6a3a', '#7a8a6a', '#c8473a', '#2f8b82']), null, 0, 'opacity=".22"');
  s += rect(360, 600, 836, 28, C.wood, C.woodD, 2) + line(362, 606, 1194, 606, C.woodL, 1.4, 'opacity=".6"');
  // front legs
  s += rect(378, 628, 34, 336, C.wood, C.woodD, 2) + line(386, 632, 386, 958, C.woodL, 1.6, 'opacity=".6"');
  s += rect(1148, 628, 34, 336, C.wood, C.woodD, 2) + line(1156, 632, 1156, 958, C.woodL, 1.6, 'opacity=".6"');
  s += shadow(395, 964, 26, 5, 0.35) + shadow(1165, 964, 26, 5, 0.35);
  return s;
}
// The vice, clamped on the left end, holding a plank.
function vice() {
  let s = '';
  s += rect(398, 430, 42, 82, C.plyL, '#a8784a', 1.8) + line(406, 440, 406, 506, '#d6ac74', 1.2) + line(428, 436, 428, 506, '#d6ac74', 1.2);
  s += rect(380, 504, 96, 40, '#2f6f68', '#173c38', 2.2) + rect(380, 504, 96, 8, '#4a918a', '#173c38', 1.4);
  s += rect(384, 496, 14, 12, '#aab4b9', '#4b5458', 1.4) + rect(440, 496, 14, 12, '#aab4b9', '#4b5458', 1.4);
  s += rect(382, 544, 92, 48, '#286059', '#173c38', 2.2) + line(390, 552, 466, 552, '#4a918a', 1.6);
  s += rect(422, 590, 12, 66, '#aab4b9', '#4b5458', 1.6) + rect(392, 650, 72, 9, '#aab4b9', '#4b5458', 1.6) + circ(392, 654, 6, '#2f6f68', '#173c38', 1.4) + circ(464, 654, 6, '#2f6f68', '#173c38', 1.4);
  return s;
}
// A block plane, shavings, the half-built birdhouse, the hardware tray, the toy boat and a brush mug.
function benchClutter() {
  let s = '';
  // block plane
  s += shadow(532, 592, 38, 5, 0.3);
  s += path('M494,588 L500,566 L566,566 L572,588 Z', '#2f6f68', '#173c38', 2) + rect(512, 556, 30, 12, '#aab4b9', '#4b5458', 1.4) + circ(504, 566, 7, C.woodL, C.woodD, 1.4) + rect(546, 552, 12, 16, C.woodL, C.woodD, 1.4, 'rx="4"');
  s += shavings(486, 600, 586, 12, 6);
  // birdhouse: back + two walls up, front panel and roof panels lying beside it
  s += shadow(650, 584, 52, 6, 0.3);
  s += path('M612,582 L612,512 L650,476 L688,512 L688,582 Z', C.ply, '#8a6a3e', 2);
  s += rect(612, 512, 10, 70, '#c99862', '#8a6a3e', 1.4) + rect(678, 512, 10, 70, '#c99862', '#8a6a3e', 1.4);
  s += line(618, 520, 618, 578, '#e8c890', 1) + line(650, 486, 650, 578, '#c99862', 0.8, 'opacity=".5"');
  for (const y of [522, 546, 570]) s += circ(617, y, 1.6, '#5d686e') + circ(683, y, 1.6, '#5d686e');
  s += g('rotate(-4 720 586)', rect(694, 576, 64, 12, C.plyL, '#8a6a3e', 1.6) + line(700, 582, 752, 582, '#d6ac74', 1));
  s += g('rotate(10 604 578)', path('M584,590 L584,560 L604,546 L624,560 L624,590 Z', '#e6c48e', '#8a6a3e', 1.6));
  s += nail(706, 570, -10) + nail(722, 566, 170) + nail(596, 594, 14);
  // hardware tray (shallow tin)
  s += shadow(812, 594, 50, 4, 0.3);
  s += path('M766,572 L860,572 L856,594 L770,594 Z', '#8d979c', '#4b5458', 1.8) + ell(813, 572, 47, 5, '#5d686e', '#4b5458', 1.4);
  for (let i = 0; i < 30; i++) {
    const x = rr(774, 850), y = rr(574, 590), k = rand();
    s += k < 0.4 ? washer(x, y, rr(5, 7.5), rand() < 0.3 ? '#c9a54e' : '#b8c1c5') : k < 0.65 ? nut(x, y, rr(4.5, 6.5), rand() < 0.25 ? '#c9a54e' : C.steel) : k < 0.85 ? screw(x, y, rr(-180, 180), rr(10, 15)) : bolt(x, y, rr(-180, 180), rr(12, 16));
  }
  // the toy boat
  s += shadow(924, 592, 54, 5, 0.3);
  s += path('M872,562 L978,562 L964,588 L884,588 Z', C.red, '#7a221a', 2) + rect(872, 556, 106, 8, C.woodL, C.woodD, 1.6) + line(878, 574, 970, 574, C.cream, 3);
  s += rect(912, 538, 26, 18, C.cream, '#8a7a58', 1.6) + circ(925, 546, 3.5, C.blueL, '#3a6c9f', 1);
  s += line(944, 556, 944, 470, C.woodD, 3) + path('M946,474 L946,548 L986,548 Z', '#f6f1e4', '#a89c80', 1.6) + path('M944,470 L962,476 L944,482 Z', C.yellow, '#9a7410', 1);
  // a little pot of red paint with a brush across it
  s += tin(870, 596, 10, 16, C.red, C.red, { drips: 1, open: true });
  // mug of brushes and screwdrivers; spare dowels lying beside it
  s += shadow(1004, 596, 18, 3.5, 0.3);
  s += line(996, 562, 984, 500, C.woodD, 4) + rect(980, 492, 9, 14, '#3c3f42') + line(1004, 562, 1010, 504, '#b9c2c6', 3) + rrect(1004, 492, 12, 24, 4, C.yellow, '#9a7410', 1.4) + line(1012, 562, 1026, 510, C.woodD, 4) + rect(1022, 500, 9, 12, '#c9a54e');
  s += line(1024, 592, 1080, 584, C.ply, 5) + line(1028, 597, 1088, 590, C.woodL, 5);
  // a yellow folding ruler (duimstok) along the front edge, offcut cubes, loose screws everywhere
  s += g('rotate(-3 440 594)', [0, 1, 2].map((i) => rect(418 + i * 26, 589 + (i % 2) * 3, 28, 6, C.yellow, '#9a7410', 1.2) + circ(418 + i * 26 + 27, 592 + (i % 2) * 1.5, 1.6, '#5d686e')).join('') + [0, 1, 2, 3, 4, 5].map((i) => line(422 + i * 12, 590, 422 + i * 12, 593, '#3c3f42', 1)).join(''));
  for (const [x, y, w, c] of [[692, 594, 12, C.ply], [742, 592, 10, '#c99862'], [758, 578, 9, C.plyL], [676, 586, 8, '#d6a670']]) s += rect(x - w / 2, y - w, w, w, c, dk(c), 1.2) + poly([[x - w / 2, y - w], [x + w / 2, y - w], [x + w / 2 + 3, y - w - 3], [x - w / 2 + 3, y - w - 3]], shade(c, 0.2), dk(c), 1);
  s += scatter(600, 760, 594, 7, 'mixed', 3) + scatter(880, 980, 596, 6, 'mixed', 2) + scatter(470, 600, 597, 6, 'mixed', 2);
  // a sanding block and glue bottle at the front edge
  s += rect(452, 578, 34, 16, '#3c6f8a', '#1f3f52', 1.4) + rect(452, 576, 34, 4, '#d8c49a');
  s += path('M732,594 L732,566 Q740,560 748,566 L748,594 Z', '#f1ece0', '#8a8478', 1.6) + path('M738,566 L740,550 L742,566 Z', C.orange) + rect(734, 576, 12, 10, C.yellow);
  return s;
}
// the mug front (FOREGROUND), so whatever stands in it really stands IN it
function mugFront() {
  return path('M988,562 L1020,562 L1018,596 L990,596 Z', C.teal, C.tealD, 2) + path('M1020,570 q12,2 10,12 q-2,8 -12,8', 'none', C.tealD, 3) + ell(1004, 562, 16, 3.4, 'none', C.tealD, 1.6) + line(994, 568, 994, 590, C.tealL, 2, 'opacity=".7"');
}

// The desk lamp clamped on the right end of the bench.
function deskLamp() {
  let s = '';
  s += rect(1160, 540, 26, 14, '#2c2f32', '#111', 1.6) + rect(1166, 554, 14, 60, '#3c3f42', '#111', 1.4) + rect(1158, 610, 30, 10, '#2c2f32', '#111', 1.4);
  s += line(1170, 540, 1210, 420, '#3c3f42', 5) + line(1178, 540, 1216, 424, '#5d686e', 2.4);
  s += circ(1212, 420, 7, '#2c2f32', '#111', 1.4);
  s += line(1212, 420, 1134, 374, '#3c3f42', 5) + line(1214, 428, 1138, 382, '#5d686e', 2.4);
  s += path('M1190,410 q8,-30 30,-20', 'none', '#aab4b9', 1.6);
  s += circ(1134, 376, 6, '#2c2f32', '#111', 1.4);
  // head: a cone tipped down-left
  s += poly([[1092, 428], [1134, 428], [1150, 586], [1024, 586]], 'url(#werkplaats-cone)');
  s += g('rotate(10 1116 400)', path('M1100,380 L1132,380 L1150,424 L1082,424 Z', C.teal, C.tealD, 2.2) + ell(1116, 424, 34, 6, '#fff4c2', C.tealD, 1.6) + rect(1108, 372, 16, 10, C.tealD) + path('M1104,386 L1092,418', 'none', C.tealL, 3));
  s += anim('werkplaats-bulb', circ(1112, 430, 20, 'url(#werkplaats-pool)'), 'opacity=".7"');
  s += anim('werkplaats-pool', ell(1086, 576, 60, 18, 'url(#werkplaats-pool)'), 'opacity=".75"');
  // cable down the leg to the power strip
  s += path('M1176,616 Q1192,700 1170,760 Q1150,830 1060,846', 'none', '#2c2f32', 3);
  return s;
}

// ---------------------------------------------------------------- the bike (being repaired)
function bike() {
  let s = '';
  const R = [128, 870], BB = [262, 902], S = [222, 760], H = [380, 768], HB = [394, 812], F = [424, 902];
  const tube = (a, b, w = 9, col = C.orange) => line(a[0], a[1], b[0], b[1], dk(col), w + 3) + line(a[0], a[1], b[0], b[1], col, w) + line(a[0], a[1] - 2, b[0], b[1] - 2, shade(col, 0.35), 2, 'opacity=".7"');
  // repair stand under the rear axle
  s += path('M108,998 L128,880 L150,998', 'none', '#3c4246', 5) + line(100, 998, 116, 998, '#3c4246', 5) + line(142, 998, 158, 998, '#3c4246', 5);
  // front wheel (still)
  s += wheel(F[0], F[1], 92, false);
  // rear wheel: tyre and rim still, spokes spin (ANIMATION)
  s += wheel(R[0], R[1], 92, true);
  // chain and chainring
  s += path(`M${R[0]},${R[1] - 12} L${BB[0]},${BB[1] - 26} M${R[0]},${R[1] + 12} L${BB[0]},${BB[1] + 26}`, 'none', '#3c3f42', 3.4, 'stroke-dasharray="3 2"');
  s += tube(R, BB, 7) + tube(R, S, 6);
  s += tube(BB, S, 10) + tube(S, H, 10) + tube(BB, HB, 11) + tube(H, HB, 12);
  s += tube(HB, F, 8, '#aab4b9');
  s += circ(BB[0], BB[1], 26, '#aab4b9', '#4b5458', 2) + circ(BB[0], BB[1], 18, 'none', '#4b5458', 1.6) + circ(BB[0], BB[1], 6, '#5d686e');
  for (let i = 0; i < 5; i++) { const a = (i * 72 * Math.PI) / 180; s += line(BB[0], BB[1], BB[0] + Math.cos(a) * 17, BB[1] + Math.sin(a) * 17, '#4b5458', 2); }
  s += line(BB[0], BB[1], BB[0] + 30, BB[1] + 40, '#3c4246', 6) + rect(BB[0] + 18, BB[1] + 38, 28, 9, '#2c2f32', null, 0, 'rx="2"');
  // seatpost, saddle, stem, handlebar with grips and a bell
  s += line(S[0], S[1], S[0] - 8, S[1] - 34, '#aab4b9', 6) + path(`M${S[0] - 40},${S[1] - 38} Q${S[0] - 10},${S[1] - 50} ${S[0] + 20},${S[1] - 40} Q${S[0] - 10},${S[1] - 28} ${S[0] - 40},${S[1] - 38} Z`, '#5a3b23', '#2e1d10', 2);
  s += line(H[0], H[1], H[0] - 6, H[1] - 34, '#aab4b9', 6) + path(`M${H[0] - 6},${H[1] - 34} Q${H[0] - 30},${H[1] - 44} ${H[0] - 46},${H[1] - 30}`, 'none', '#aab4b9', 6);
  s += line(H[0] - 46, H[1] - 30, H[0] - 58, H[1] - 22, '#2c2f32', 9);
  s += circ(H[0] - 22, H[1] - 44, 6, '#d6dde0', '#5d686e', 1.4);
  // mudguard and luggage rack over the rear wheel, a lamp on the front
  s += path(`M${R[0] - 70},${R[1] - 64} A96,96 0 0 1 ${R[0] + 80},${R[1] - 52}`, 'none', '#3c4246', 5);
  s += line(R[0] - 60, R[1] - 92, R[0] + 52, R[1] - 92, '#3c4246', 4) + line(R[0] - 50, R[1] - 92, R[0], R[1], '#3c4246', 2.4) + line(R[0] + 48, R[1] - 92, S[0] - 6, S[1] + 10, '#3c4246', 2.4);
  s += path(`M${HB[0] + 6},${HB[1] - 6} l18,-6 l4,14 l-18,4 Z`, '#f2f0e6', '#5d686e', 1.4);
  // tyre levers and a pump leaning on the stand
  s += line(60, 998, 96, 900, '#3c4246', 7) + line(60, 998, 96, 900, C.yellow, 4) + rect(86, 890, 18, 10, '#3c4246');
  return s;
}
function wheel(cx, cy, r, spin) {
  let s = shadow(cx, cy + r + 2, r * 0.8, 6, 0.3);
  s += circ(cx, cy, r, 'none', '#24272a', 11) + circ(cx, cy, r - 4, 'none', '#3c3f42', 3) + circ(cx, cy, r - 9, 'none', '#aab4b9', 4);
  let sp = '';
  for (let i = 0; i < 18; i++) {
    const a = (i * 20 * Math.PI) / 180, b = a + (i % 2 ? 0.25 : -0.25);
    sp += line(cx + Math.cos(b) * 6, cy + Math.sin(b) * 6, cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11), '#c3cbcf', 1.2);
  }
  sp += circ(cx, cy, 8, '#aab4b9', '#4b5458', 1.6) + rect(cx + r - 18, cy - 3, 8, 6, '#5d686e');
  s += spin ? anim('werkplaats-wheel', sp) : sp;
  s += circ(cx, cy, 3, '#4b5458');
  return s;
}

// ---------------------------------------------------------------- right: stool, dog bed
function planks() {
  let s = '';
  for (const [x0, x1, w, c] of [[1200, 1226, 22, C.ply], [1216, 1252, 18, '#c99862'], [1236, 1262, 26, C.plyL]]) {
    s += poly([[x0, 692], [x0 + w, 692], [x1 + w, 470], [x1, 470]], c, dk(c), 1.6) + line(x0 + w * 0.4, 690, x1 + w * 0.4, 474, shade(c, 0.25), 1.2);
  }
  return s + shadow(1232, 694, 44, 5, 0.3);
}
function floorClutter() {
  let s = '';
  // offcut blocks and a strip of moulding in front of the power strip
  for (const [x, y, w, h, c] of [[996, 990, 26, 14, C.ply], [1064, 994, 20, 18, '#c99862'], [1088, 970, 14, 10, C.plyL], [952, 1000, 18, 12, '#d6a670']]) {
    s += shadow(x + 2, y + 1, w * 0.7, 3, 0.3) + rect(x - w / 2, y - h, w, h, c, dk(c), 1.4) + poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 + 4, y - h - 4], [x - w / 2 + 4, y - h - 4]], shade(c, 0.2), dk(c), 1.2);
  }
  s += g('rotate(-6 1130 958)', rect(1080, 952, 104, 8, C.woodL, C.woodD, 1.4));
  s += scatter(930, 1160, 972, 10, 'mixed', 16) + scatter(640, 900, 950, 10, 'mixed', 20);
  // a roll of grey tape on its side, a sack of sawdust in the corner by the jar shelf
  s += ell(752, 992, 18, 7, '#9aa3a8', '#4b5458', 1.6) + ell(752, 990, 9, 3.5, '#b3a690', '#4b5458', 1.2);
  return s;
}
function gardenCorner() {
  let s = '';
  // sack of potting soil slumped against the wall
  s += shadow(1546, 842, 56, 8, 0.35);
  s += path('M1500,842 Q1494,760 1512,716 Q1540,704 1572,714 Q1594,760 1592,842 Z', '#7a5a3a', '#4a3020', 2.2);
  s += path('M1512,716 Q1540,700 1572,714 L1566,700 Q1540,690 1516,702 Z', '#8a6a46', '#4a3020', 1.6);
  s += rect(1514, 756, 64, 46, '#5f8b4c', '#3f6233', 1.6) + path('M1530,792 q8,-22 16,-28 q6,14 -2,28 Z M1548,792 q6,-16 16,-18 q0,12 -10,18 Z', '#a8d080', '#3f6233', 1.2) + line(1522, 766, 1570, 766, '#f3ead2', 2);
  for (let i = 0; i < 20; i++) s += circ(rr(1484, 1500), rr(830, 846), rr(1, 2.2), '#5a3e26');
  // green watering can
  s += shadow(1392, 842, 52, 7, 0.35);
  s += path('M1356,842 L1360,778 L1420,778 L1424,842 Z', C.green, C.greenD, 2.2) + ell(1390, 778, 30, 6, '#4f7a3c', C.greenD, 1.6);
  s += path('M1420,824 L1466,768 L1474,774 L1428,834 Z', C.green, C.greenD, 1.8) + ell(1472, 768, 9, 5, '#4f7a3c', C.greenD, 1.6, 'transform="rotate(-40 1472 768)"');
  s += path('M1362,786 Q1338,790 1340,812 Q1342,830 1360,830', 'none', C.greenD, 5) + path('M1370,778 Q1390,748 1412,778', 'none', C.greenD, 5);
  s += rect(1368, 790, 4, 44, '#9ac080', null, 0, 'opacity=".6"');
  return s;
}
function stool() {
  let s = shadow(1224, 972, 58, 8, 0.35);
  s += line(1186, 728, 1172, 970, C.woodD, 9) + line(1262, 728, 1278, 970, C.woodD, 9) + line(1224, 732, 1226, 960, '#6a4628', 8);
  s += line(1180, 860, 1270, 860, C.woodD, 6) + line(1180, 860, 1270, 860, C.wood, 3);
  s += ell(1224, 728, 58, 16, C.wood, C.woodD, 2) + ell(1224, 724, 58, 16, C.woodL, C.woodD, 2) + ell(1212, 720, 26, 6, '#e3b880', null, 0, 'opacity=".6"');
  // a rag draped over the seat
  s += path('M1186,716 Q1210,708 1240,716 Q1252,740 1244,770 Q1236,776 1230,766 Q1228,740 1214,728 Q1196,730 1186,716 Z', '#c8473a', '#7a221a', 1.6) + path('M1196,718 l40,4 M1236,730 l4,30', 'none', '#e8786a', 1.4);
  return s;
}
function dogBed() {
  let s = shadow(1446, 966, 156, 18, 0.35);
  // the cushion and rim (tartan in workshop colours)
  s += ell(1446, 912, 150, 60, '#2f6f68', '#173c38', 2.4) + ell(1446, 904, 124, 42, '#3f8a80', '#173c38', 1.6);
  for (let i = -5; i <= 5; i++) s += line(1446 + i * 24, 856, 1446 + i * 24 + 10, 968, '#c8473a', 3, 'opacity=".45"');
  // the dog: a ginger mutt curled up asleep, head on the rim
  s += path('M1352,912 Q1350,862 1420,858 Q1500,852 1530,890 Q1546,920 1510,936 Q1440,950 1382,940 Q1352,932 1352,912 Z', '#d0904a', '#7a4a1e', 2.2);
  s += path('M1400,880 Q1440,868 1490,880', 'none', '#e8b070', 4, 'opacity=".7"');
  s += path('M1500,918 Q1540,920 1560,936 Q1530,946 1496,938 Z', '#d0904a', '#7a4a1e', 2);
  s += ell(1544, 940, 16, 9, '#e8c48e', '#7a4a1e', 1.8) + path('M1536,938 l0,6 M1544,939 l0,6', 'none', '#7a4a1e', 1.2);
  s += path('M1502,890 Q1540,876 1568,896 Q1584,912 1572,928 Q1548,940 1520,930 Q1500,916 1502,890 Z', '#d8995a', '#7a4a1e', 2.2);
  s += ell(1578, 916, 12, 9, '#e8c48e', '#7a4a1e', 1.8) + ell(1588, 912, 4.5, 3.6, '#2c1d10');
  s += path('M1546,904 q6,4 12,0', 'none', '#3c2414', 2);
  s += path('M1520,888 Q1510,912 1528,922 Q1538,906 1532,888 Z', '#a8682e', '#7a4a1e', 1.8);
  s += path('M1410,862 q4,-6 12,-4', 'none', '#7a4a1e', 1.6);
  // the tail, out over the rim on the left — wags (ANIMATION)
  s += anim('werkplaats-tail', path('M1360,906 Q1326,900 1312,876 Q1306,866 1314,864 Q1328,884 1362,892 Z', '#d0904a', '#7a4a1e', 2) + path('M1312,868 q-2,-6 4,-6', 'none', '#f2d8a8', 3));
  // a bowl beside the bed
  s += shadow(1284, 990, 34, 5, 0.35) + path('M1252,968 L1316,968 L1306,990 L1262,990 Z', '#5f8b4c', '#3f6233', 2) + ell(1284, 968, 32, 6, '#3f6233', '#2f4a26', 1.6) + ell(1284, 968, 26, 4, '#9a6a3a');
  return s;
}

// ---------------------------------------------------------------- cables and the spider
function cables() {
  let s = '';
  // an extension cord looped from hooks on the ceiling beam
  s += path('M370,46 Q450,110 540,48 Q620,96 700,46', 'none', '#2c2f32', 3.4) + path('M1260,46 Q1300,120 1330,140 Q1350,150 1340,168', 'none', C.orange, 4) + rect(1330, 166, 18, 14, '#3c3f42', null, 0, 'rx="2"');
  for (const x of [370, 540, 700, 1260]) s += path(`M${x - 4},44 q4,8 8,0`, 'none', '#aab4b9', 2.4);
  return s;
}
// the spider hangs between the pegboard and the blueprints, bobbing on its thread (ANIMATION)
function spider() {
  const x = 1046, y = 150;
  let sp = line(x, -20, x, y - 6, '#f4f1e8', 1, 'opacity=".8"');
  sp += circ(x, y, 6, '#2c241e') + circ(x, y - 7, 4, '#3c3028');
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) sp += path(`M${x},${y - 2 + i * 2} q${k * 8},${-6 + i * 3} ${k * 12},${2 + i * 3}`, 'none', '#2c241e', 1.3);
  return anim('werkplaats-spider', sp);
}

// ---------------------------------------------------------------- hidden objects
const OBJ = {
  sleutel: `<g stroke="#7a5a1e" stroke-width="3" stroke-linejoin="round">
    <path d="M-58,0 a17,17 0 1,0 34,0 a17,17 0 1,0 -34,0 Z M-49,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0 Z" fill="#c9a24a" fill-rule="evenodd"/>
    <rect x="-26" y="-8" width="8" height="16" rx="2" fill="#d6b25e"/>
    <path d="M-18,-5 L50,-5 L56,0 L50,5 L-18,5 Z" fill="#c9a24a"/>
    <path d="M28,5 L28,22 L34,22 L34,14 L40,14 L40,25 L48,25 L48,5 Z" fill="#c9a24a"/>
    <path d="M-14,-2 L46,-2" stroke="#f0d890" stroke-width="2" fill="none"/></g>`,
  bril: `<g>
    <path d="M-46,-6 L-58,-14 M46,-6 L58,-14" stroke="#3a2a20" stroke-width="4" stroke-linecap="round" fill="none"/>
    <circle cx="-24" cy="0" r="20" fill="#dfeff0" fill-opacity=".45" stroke="#3a2a20" stroke-width="5"/>
    <circle cx="24" cy="0" r="20" fill="#dfeff0" fill-opacity=".45" stroke="#3a2a20" stroke-width="5"/>
    <path d="M-5,-3 Q0,-10 5,-3" stroke="#3a2a20" stroke-width="4" fill="none"/>
    <path d="M-35,-8 Q-29,-14 -21,-13 M13,-8 Q19,-14 27,-13" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/></g>`,
  potlood: `<g stroke-linejoin="round">
    <rect x="-60" y="-8" width="13" height="16" rx="4" fill="#ef9aa0" stroke="#a65a60" stroke-width="2.5"/>
    <rect x="-48" y="-9" width="9" height="18" fill="#c3c9cc" stroke="#6f777b" stroke-width="2.5"/>
    <path d="M-39,-8 L40,-8 L40,8 L-39,8 Z" fill="#f2c230" stroke="#9a7410" stroke-width="2.5"/>
    <path d="M-39,-2.5 L40,-2.5 M-39,3 L40,3" stroke="#d9a816" stroke-width="1.6"/>
    <path d="M40,-8 L56,-1.6 L56,1.6 L40,8 Z" fill="#edc99a" stroke="#9a7a50" stroke-width="2"/>
    <path d="M51,-3.6 L61,0 L51,3.6 Z" fill="#3a3a3a"/></g>`,
  paperclip: `<g fill="none" stroke-linecap="round">
    <path d="M-8,28 L-8,-30 A8,8 0 0 1 8,-30 L8,40 A12,12 0 0 1 -16,40 L-16,-38 A16,16 0 0 1 16,-38 L16,26" stroke="#4f585d" stroke-width="7.5"/>
    <path d="M-8,28 L-8,-30 A8,8 0 0 1 8,-30 L8,40 A12,12 0 0 1 -16,40 L-16,-38 A16,16 0 0 1 16,-38 L16,26" stroke="#cdd5d9" stroke-width="4"/>
    <path d="M-16,-20 L-16,30 M16,-38 L16,10" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>`,
  vingerhoed: `<g stroke-linejoin="round">
    <path d="M-24,24 L-20,-14 Q-18,-32 0,-32 Q18,-32 20,-14 L24,24 Z" fill="#c4ccd0" stroke="#5f696e" stroke-width="3"/>
    ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 - (r === 0 ? 1 : 0) }, (_, c) => `<circle cx="${-14 + c * 7 + (r % 2) * 3.5 + (r === 0 ? 3.5 : 0)}" cy="${-20 + r * 9}" r="2" fill="#8a9499"/>`).join('')).join('')}
    <rect x="-28" y="18" width="56" height="12" rx="5" fill="#d6dde0" stroke="#5f696e" stroke-width="3"/>
    <path d="M-14,-22 Q-16,0 -18,14" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></g>`,
  munt: `<g>
    <circle r="30" fill="#d9b44a" stroke="#8a6a1c" stroke-width="3"/>
    <circle r="20" fill="#c9cfd2" stroke="#7a8287" stroke-width="2"/>
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="${(25 * Math.cos((i * Math.PI) / 6)).toFixed(1)}" cy="${(25 * Math.sin((i * Math.PI) / 6)).toFixed(1)}" r="1.8" fill="#a8841e"/>`).join('')}
    <path d="M-4,-8 L3,-13 L3,12 M-3,12 L9,12" stroke="#6a7277" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-20,-14 A25,25 0 0 1 -6,-24" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></g>`,
  ring: `<g>
    <ellipse cx="0" cy="8" rx="27" ry="22" fill="none" stroke="#8a6416" stroke-width="12"/>
    <ellipse cx="0" cy="8" rx="27" ry="22" fill="none" stroke="#e3bb4c" stroke-width="7"/>
    <path d="M-18,-4 A27,22 0 0 1 -4,-13" stroke="#fff3c0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M-10,-10 L10,-10 L7,-20 L-7,-20 Z" fill="#d6aa3a" stroke="#8a6416" stroke-width="2"/>
    <path d="M-12,-20 L12,-20 L7,-32 L-7,-32 Z" fill="#7fd0e8" stroke="#2f7a98" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-5,-29 L-2,-22" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`,
  batterij: `<g stroke-linejoin="round">
    <rect x="-50" y="-17" width="96" height="34" rx="6" fill="#2b2b2e" stroke="#111" stroke-width="2.5"/>
    <path d="M16,-17 L40,-17 Q46,-17 46,-11 L46,11 Q46,17 40,17 L16,17 Z" fill="#c8782c" stroke="#7a4210" stroke-width="2"/>
    <rect x="46" y="-7" width="8" height="14" rx="2" fill="#c3c9cc" stroke="#5d686e" stroke-width="2"/>
    <path d="M-44,-9 L40,-9" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/>
    <path d="M27,0 L35,0 M31,-4 L31,4" stroke="#fff" stroke-width="2"/></g>`,
  gloeilamp: `<g stroke-linejoin="round">
    <path d="M-12,20 C-14,6 -32,-6 -32,-26 A32,32 0 1 1 32,-26 C32,-6 14,6 12,20 Z" fill="#fbf3c8" fill-opacity=".9" stroke="#b89a4a" stroke-width="2.5"/>
    <path d="M-6,18 L-6,-8 M6,18 L6,-8 M-6,-8 q3,-9 6,0 t6,0" stroke="#8a6a3a" stroke-width="1.8" fill="none"/>
    <rect x="-13" y="20" width="26" height="24" rx="2" fill="#c3c9cc" stroke="#5d686e" stroke-width="2"/>
    <path d="M-13,27 L13,30 M-13,34 L13,37" stroke="#5d686e" stroke-width="1.6"/>
    <path d="M-7,44 L7,44 L3,52 L-3,52 Z" fill="#3c3f42"/>
    <path d="M-20,-40 Q-26,-28 -22,-16" stroke="#fff" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/></g>`,
  magneet: `<g stroke-linejoin="round">
    <path d="M-40,28 L-40,-8 A40,40 0 0 1 40,-8 L40,28 L18,28 L18,-8 A18,18 0 0 0 -18,-8 L-18,28 Z" fill="#d23c2c" stroke="#7a1c12" stroke-width="3"/>
    <rect x="-40" y="28" width="22" height="20" fill="#d6dde0" stroke="#5d686e" stroke-width="3"/>
    <rect x="18" y="28" width="22" height="20" fill="#d6dde0" stroke="#5d686e" stroke-width="3"/>
    <path d="M-32,-8 A32,32 0 0 1 -10,-38" stroke="#f08a7a" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
  dobbelsteen: `<g stroke="#8a7f6a" stroke-width="2.5" stroke-linejoin="round">
    <path d="M-24,-14 L16,-14 L28,-26 L-12,-26 Z" fill="#fffaf0"/>
    <path d="M16,-14 L28,-26 L28,14 L16,26 Z" fill="#ddd4c0"/>
    <rect x="-24" y="-14" width="40" height="40" fill="#f3ecdc"/>
    <g stroke="none" fill="#2c2a28"><circle cx="-14" cy="-4" r="3.6"/><circle cx="6" cy="-4" r="3.6"/><circle cx="-4" cy="6" r="3.6"/><circle cx="-14" cy="16" r="3.6"/><circle cx="6" cy="16" r="3.6"/>
    <ellipse cx="2" cy="-20" rx="4" ry="2.2"/><ellipse cx="20" cy="-6" rx="1.8" ry="3"/><ellipse cx="25" cy="6" rx="1.8" ry="3"/></g></g>`,
  knikker: `<g>
    <circle r="26" fill="#d9822b" stroke="#7a3e10" stroke-width="2.5"/>
    <path d="M-20,8 C-8,-16 8,20 21,-6" stroke="#2f8b82" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-14,18 C-2,4 6,14 14,16" stroke="#f6f1e4" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="-9" cy="-11" rx="8" ry="5" fill="#fff" opacity=".85" transform="rotate(-30 -9 -11)"/></g>`,
  veer: `<g stroke-linejoin="round">
    <path d="M-40,2 C-22,-22 28,-26 58,-3 C30,14 -8,18 -40,2 Z" fill="#ece3d2" stroke="#8f826c" stroke-width="2.2"/>
    <path d="M4,-18 l-6,6 M20,-17 l-4,5" stroke="#8f826c" stroke-width="2" fill="none"/>
    <path d="M-30,-4 L-20,-12 M-18,-8 L-6,-17 M-4,-10 L8,-18 M12,-9 L24,-15 M28,-7 L40,-10 M-26,6 L-14,10 M-10,6 L2,11 M6,5 L20,8 M24,3 L38,4" stroke="#b8aa92" stroke-width="1.5" fill="none"/>
    <path d="M-22,-6 C0,-14 24,-10 44,-4" stroke="#a89a82" stroke-width="5" fill="none" opacity=".35"/>
    <path d="M-58,6 C-30,2 10,-4 58,-3" stroke="#6e604c" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`,
  muis: `<g stroke-linejoin="round">
    <path d="M-30,16 C-50,22 -60,4 -48,-6 C-42,-10 -36,-6 -40,0" stroke="#c98a8a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-34,18 C-38,-14 0,-24 22,-6 C34,2 42,10 36,18 Z" fill="#8f8a86" stroke="#4f4a46" stroke-width="2.5"/>
    <circle cx="12" cy="-14" r="10" fill="#a7a19c" stroke="#4f4a46" stroke-width="2.2"/><circle cx="12" cy="-14" r="5" fill="#e3aaaa"/>
    <circle cx="27" cy="-1" r="2.8" fill="#1a1a1a"/><circle cx="40" cy="12" r="3" fill="#e08a8a"/>
    <path d="M36,10 L52,4 M36,12 L54,12 M36,14 L50,20" stroke="#4f4a46" stroke-width="1.2" fill="none"/>
    <path d="M-20,18 l-3,5 M4,18 l3,5" stroke="#c98a8a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-20,-6 C-10,-14 4,-14 12,-6" stroke="#b5afa9" stroke-width="3" fill="none" opacity=".7"/></g>`,
  slak: `<g stroke-linejoin="round">
    <path d="M-46,22 L28,22 Q46,22 46,6 Q46,-4 38,-8 L30,4 L-30,10 Q-44,12 -46,22 Z" fill="#a8a37a" stroke="#6a6644" stroke-width="2.5"/>
    <path d="M36,-6 L42,-30 M31,-4 L30,-28" stroke="#6a6644" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="42" cy="-31" r="3.4" fill="#6a6644"/><circle cx="30" cy="-29" r="3" fill="#6a6644"/>
    <circle cx="-4" cy="-6" r="26" fill="#c8823c" stroke="#7a4a1a" stroke-width="2.6"/>
    <path d="M-4,-6 m0,-4 a4,4 0 1,1 -4,6 a9,9 0 1,1 14,-10 a15,15 0 1,1 -24,14 a21,21 0 1,1 34,-18" stroke="#7a4a1a" stroke-width="2.4" fill="none"/>
    <path d="M-20,-22 Q-12,-30 0,-30" stroke="#f0c088" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>`,
  vlinder: `<g stroke-linejoin="round">
    <path d="M0,-2 C-14,-30 -50,-42 -54,-16 C-56,2 -30,6 0,0 Z" fill="#e5762a" stroke="#5a2a10" stroke-width="2.4"/>
    <path d="M0,-2 C14,-30 50,-42 54,-16 C56,2 30,6 0,0 Z" fill="#e5762a" stroke="#5a2a10" stroke-width="2.4"/>
    <path d="M0,2 C-22,6 -42,16 -34,32 C-24,42 -6,26 0,6 Z" fill="#e8923e" stroke="#5a2a10" stroke-width="2.4"/>
    <path d="M0,2 C22,6 42,16 34,32 C24,42 6,26 0,6 Z" fill="#e8923e" stroke="#5a2a10" stroke-width="2.4"/>
    <path d="M-54,-16 C-52,-30 -40,-34 -32,-30 L-40,-18 Z M54,-16 C52,-30 40,-34 32,-30 L40,-18 Z" fill="#2c1a10"/>
    <circle cx="-42" cy="-24" r="2.6" fill="#fff"/><circle cx="42" cy="-24" r="2.6" fill="#fff"/>
    <circle cx="-22" cy="-16" r="5" fill="#f6d04a"/><circle cx="22" cy="-16" r="5" fill="#f6d04a"/>
    <path d="M-30,30 q4,4 8,0 M22,30 q4,4 8,0" stroke="#3a6c9f" stroke-width="3" fill="none"/>
    <ellipse cx="0" cy="4" rx="4" ry="18" fill="#3a2414"/>
    <path d="M-2,-12 Q-8,-28 -14,-32 M2,-12 Q8,-28 14,-32" stroke="#3a2414" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
  horloge: `<g stroke-linejoin="round">
    <rect x="-12" y="-58" width="24" height="40" rx="4" fill="#8a5a32" stroke="#4a2e16" stroke-width="2.4"/>
    <rect x="-12" y="18" width="24" height="42" rx="4" fill="#8a5a32" stroke="#4a2e16" stroke-width="2.4"/>
    <circle cx="0" cy="34" r="2" fill="#4a2e16"/><circle cx="0" cy="44" r="2" fill="#4a2e16"/><circle cx="0" cy="54" r="2" fill="#4a2e16"/>
    <rect x="-14" y="-52" width="28" height="7" rx="2" fill="#c9cfd2" stroke="#5d686e" stroke-width="1.8"/>
    <rect x="23" y="-4" width="6" height="8" rx="1.5" fill="#c9cfd2" stroke="#5d686e" stroke-width="1.6"/>
    <circle r="25" fill="#c9cfd2" stroke="#5d686e" stroke-width="2.6"/>
    <circle r="19" fill="#fbf6e8" stroke="#8a9499" stroke-width="1.6"/>
    <path d="M0,-15 L0,-12 M15,0 L12,0 M0,15 L0,12 M-15,0 L-12,0" stroke="#3a3a3a" stroke-width="2"/>
    <path d="M0,0 L0,-11 M0,0 L8,4" stroke="#222" stroke-width="2.4" stroke-linecap="round"/><circle r="2" fill="#c8473a"/></g>`,
  kompas: `<g stroke-linejoin="round">
    <circle cx="0" cy="-36" r="7" fill="none" stroke="#8a6a1c" stroke-width="4"/>
    <circle r="31" fill="#c9a043" stroke="#7a5a1a" stroke-width="3"/>
    <circle r="24" fill="#f5efdc" stroke="#9a7a2a" stroke-width="2"/>
    <path d="M0,-21 L0,-17 M0,21 L0,17 M-21,0 L-17,0 M21,0 L17,0 M15,-15 L12,-12 M-15,15 L-12,12 M15,15 L12,12 M-15,-15 L-12,-12" stroke="#6a5a3a" stroke-width="1.8"/>
    <path d="M0,-18 L5,0 L-5,0 Z" fill="#d23c2c"/><path d="M0,18 L5,0 L-5,0 Z" fill="#7a8287"/>
    <circle r="2.6" fill="#3a3a3a"/>
    <path d="M-20,-16 A26,26 0 0 1 -6,-25" stroke="#fff" stroke-width="2.6" fill="none" opacity=".7" stroke-linecap="round"/></g>`,
  fluitje: `<g stroke-linejoin="round">
    <path d="M-36,-24 C-50,-34 -56,-14 -46,-12" stroke="#2f6f68" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-54,-12 L0,-12 Q6,-18 14,-18 A24,24 0 1 1 -6,14 L-6,4 L-54,4 Z" fill="#e8762c" stroke="#8a3e10" stroke-width="3"/>
    <rect x="-10" y="-20" width="12" height="9" fill="#3a2010"/>
    <circle cx="-40" cy="-16" r="5.5" fill="none" stroke="#aab4b9" stroke-width="3"/>
    <circle cx="14" cy="6" r="9" fill="#c45a1e" opacity=".55"/>
    <path d="M-48,-8 L-12,-8" stroke="#f6b07a" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`,
  theelepel: `<g stroke-linejoin="round">
    <path d="M14,-3 C0,-4 -32,-6 -52,-6 Q-60,-2 -52,2 C-32,2 0,3 14,3 Z" fill="#c9d1d5" stroke="#5f696e" stroke-width="2.4"/>
    <ellipse cx="34" cy="0" rx="21" ry="13" fill="#c9d1d5" stroke="#5f696e" stroke-width="2.4"/>
    <ellipse cx="36" cy="1" rx="14" ry="8" fill="#aab3b8"/>
    <path d="M24,-6 Q32,-10 42,-7 M-46,-3 L4,-2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/></g>`,
};

const S = '2026-12-23';
const sp = (x, y, scale, rotate) => ({ x, y, scale, rotate, since: S });
const objects = [
  { id: 'sleutel', name: 'Sleutel', svg: OBJ.sleutel, x: 690, y: 150, scale: 0.34, rotate: 90, spots: [sp(300, 579, 0.3, -6), sp(556, 944, 0.3, 160)] },
  { id: 'bril', name: 'Bril', svg: OBJ.bril, x: 1356, y: 238, scale: 0.36, rotate: -4, spots: [sp(190, 355, 0.34, 3), sp(1222, 712, 0.34, 8)] },
  { id: 'potlood', name: 'Potlood', svg: OBJ.potlood, x: 534, y: 590, scale: 0.4, rotate: -6, spots: [sp(930, 124, 0.4, 90), sp(706, 968, 0.38, 12)] },
  { id: 'paperclip', name: 'Paperclip', svg: OBJ.paperclip, x: 1180, y: 104, scale: 0.34, rotate: 8, spots: [sp(1012, 336, 0.32, -4), sp(1468, 190, 0.3, 80)] },
  { id: 'vingerhoed', name: 'Vingerhoed', svg: OBJ.vingerhoed, x: 226, y: 465, scale: 0.38, rotate: 0, spots: [sp(1450, 449, 0.36, 0), sp(1400, 190, 0.34, 0)] },
  { id: 'munt', name: 'Munt', svg: OBJ.munt, x: 808, y: 581, scale: 0.36, rotate: 0, spots: [sp(862, 952, 0.36, 0), sp(314, 470, 0.34, 0)] },
  { id: 'ring', name: 'Ring', svg: OBJ.ring, x: 98, y: 578, scale: 0.42, rotate: 0, spots: [sp(742, 860, 0.4, 0), sp(268, 356, 0.38, 0)] },
  { id: 'batterij', name: 'Batterij', svg: OBJ.batterij, x: 1440, y: 318, scale: 0.34, rotate: 0, spots: [sp(520, 786, 0.32, -4), sp(1110, 984, 0.34, -8)] },
  { id: 'gloeilamp', name: 'Gloeilamp', svg: OBJ.gloeilamp, x: 1386, y: 442, scale: 0.32, rotate: 0, spots: [sp(904, 592, 0.3, 84), sp(1004, 850, 0.3, -70)] },
  { id: 'magneet', name: 'Magneet', svg: OBJ.magneet, x: 520, y: 392, scale: 0.34, rotate: 0, spots: [sp(472, 574, 0.3, 0), sp(1118, 838, 0.32, 0)] },
  { id: 'dobbelsteen', name: 'Dobbelsteen', svg: OBJ.dobbelsteen, x: 826, y: 796, scale: 0.42, rotate: 0, spots: [sp(714, 568, 0.36, 0), sp(1030, 978, 0.4, 0)] },
  { id: 'knikker', name: 'Knikker', svg: OBJ.knikker, x: 668, y: 940, scale: 0.42, rotate: 0, spots: [sp(1150, 990, 0.4, 0), sp(70, 353, 0.4, 0)] },
  { id: 'veer', name: 'Veer', svg: OBJ.veer, x: 610, y: 942, scale: 0.42, rotate: -10, spots: [sp(1450, 852, 0.4, -16), sp(1056, 774, 0.38, -6)] },
  { id: 'muis', name: 'Muis', svg: OBJ.muis, x: 1100, y: 918, scale: 0.4, rotate: 0, spots: [sp(136, 684, 0.36, 0), sp(1236, 950, 0.4, 0)] },
  { id: 'slak', name: 'Slak', svg: OBJ.slak, x: 136, y: 352, scale: 0.34, rotate: 0, spots: [sp(608, 798, 0.34, 0), sp(1456, 684, 0.36, 0)] },
  { id: 'vlinder', name: 'Vlinder', svg: OBJ.vlinder, x: 544, y: 828, scale: 0.36, rotate: 8, spots: [sp(108, 292, 0.32, -10), sp(1310, 600, 0.34, 0)] },
  { id: 'horloge', name: 'Horloge', svg: OBJ.horloge, x: 800, y: 350, scale: 0.36, rotate: 0, spots: [sp(1316, 194, 0.3, 90), sp(204, 546, 0.32, 90)] },
  { id: 'kompas', name: 'Kompas', svg: OBJ.kompas, x: 960, y: 396, scale: 0.36, rotate: 0, spots: [sp(1532, 118, 0.32, 0), sp(148, 468, 0.32, 0)] },
  { id: 'fluitje', name: 'Fluitje', svg: OBJ.fluitje, x: 456, y: 372, scale: 0.36, rotate: 10, spots: [sp(1474, 944, 0.34, -10), sp(1466, 506, 0.34, 80)] },
  { id: 'theelepel', name: 'Theelepel', svg: OBJ.theelepel, x: 998, y: 552, scale: 0.38, rotate: -76, spots: [sp(234, 334, 0.34, -84), sp(204, 594, 0.36, -4)] },
];

// ---------------------------------------------------------------- assemble
function buildBackground() {
  let s = '';
  s += wall();
  s += floor();
  s += spider();
  s += ceiling();
  s += cables();
  s += windowGarden();
  s += sillClutter();
  s += jarShelves();
  s += pegboard();
  s += blueprints();
  s += rightShelves();
  s += bench();
  s += benchUnder();
  s += benchTop();
  s += vice();
  s += benchClutter();
  s += planks();
  s += deskLamp();
  s += floorClutter();
  s += gardenCorner();
  s += stool();
  s += dogBed();
  s += bike();
  // sawdust in front
  s += sawdust(600, 980, 120, 16, 80) + shavings(520, 720, 972, 12, 10, [0.8, 1.3]);
  return `<g>${s}</g>`;
}

// ---------------------------------------------------------------- ambient animation helpers
// Keep-out boxes around EVERY placement of every hidden object (spot 0 and all extra spots). Objects are
// drawn within roughly ±60 units of their origin; 66 covers rotation. Nothing animated may enter these.
const KEEP_OUT = objects.flatMap((o) => [o, ...(o.spots || [])].map((p) => {
  const sc = p.scale ?? o.scale ?? 1, h = 66 * sc;
  return [p.x - h, p.y - h, p.x + h, p.y + h];
}));
const hitsObject = (b) => KEEP_OUT.some((k) => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]);
const MOTE_DRIFT = 14; // the largest offset any mote keyframe reaches (see werkplaats-mote-* in `style`)

// The sunbeam from the window: sawdust motes hang in it. Motes are bucketed into cells along the beam;
// a cell whose whole drift box is clear of every keep-out drifts as ONE group (ANIMATION), a cell that
// touches one is halved up to twice, and whatever still touches one stays still.
const beamL = (y) => 150 + ((370 - 150) * (y - 384)) / 616, beamR = (y) => 344 + ((700 - 344) * (y - 384)) / 616;
function motes() {
  const mr = mulberry32(5512);
  const ms = [];
  for (let k = 0; k < 170; k++) {
    const y = 450 + mr() * 540, u = mr();
    const x = beamL(y) + (beamR(y) - beamL(y)) * u, r = 0.8 + mr() * 2;
    ms.push({ x, y, u, r, svg: circ(x, y, r, 'url(#werkplaats-mote)', null, 0, `opacity="${f(0.4 + mr() * 0.55)}"`) });
  }
  let still = '', groups = '', n = 0;
  const boxOf = (a) => a.reduce((b, m) => [Math.min(b[0], m.x - m.r - MOTE_DRIFT), Math.min(b[1], m.y - m.r - MOTE_DRIFT), Math.max(b[2], m.x + m.r + MOTE_DRIFT), Math.max(b[3], m.y + m.r + MOTE_DRIFT)], [1e9, 1e9, -1e9, -1e9]);
  const place = (a, depth) => {
    if (!a.length) return;
    if (!hitsObject(boxOf(a))) {
      groups += anim(`werkplaats-mote werkplaats-mote-${'abc'[n % 3]} werkplaats-mote-${n % 6}`, a.map((m) => m.svg).join(''));
      n++;
      return;
    }
    if (depth >= 3 || a.length < 2) { still += a.map((m) => m.svg).join(''); return; }
    const by = depth % 2 ? 'y' : 'x';
    const sorted = [...a].sort((p, q) => p[by] - q[by]);
    const h = Math.ceil(sorted.length / 2);
    place(sorted.slice(0, h), depth + 1);
    place(sorted.slice(h), depth + 1);
  };
  const cells = {};
  for (const m of ms) { const key = Math.min(5, Math.floor((m.y - 450) / 90)) * 2 + (m.u < 0.5 ? 0 : 1); (cells[key] = cells[key] || []).push(m); }
  for (const key of Object.keys(cells).sort((a, b) => a - b)) place(cells[key], 0);
  return still + groups;
}

function buildForeground() {
  let s = '';
  // tucks: things in front of hidden objects (each leaves the object well over half visible)
  s += mugFront();
  // a geranium leaf drooping over the sill
  s += path('M120,322 Q138,326 146,342 Q130,346 118,334 Z', '#5f8f4a', '#3f6a36', 1.4) + path('M120,323 Q132,332 144,341', 'none', '#3f6a36', 1);
  // shavings curling over the bench front and the floor heaps
  s += shaving(540, 592, 20, 1.1) + shaving(510, 588, -150, 0.9, '#e2c084');
  s += shaving(622, 948, 160, 1.2) + shaving(590, 936, 40, 1, '#f2dcae') + shaving(674, 948, -30, 0.9, '#d9b073');
  s += shaving(552, 952, 70, 1, '#e2c084');
  // the front rail of the offcut crate
  s += rect(750, 800, 128, 6, C.woodL, C.woodD, 1.6);
  // the lamp cable snaking over the power strip, past the mouse
  s += path('M1060,846 Q1104,880 1092,904 Q1084,924 1120,934 Q1150,940 1176,930', 'none', '#2c2f32', 3.4);
  // the front of the dog bed's rim
  s += path('M1300,930 A150,60 0 0 0 1592,930', 'none', '#2f6f68', 14) + path('M1300,930 A150,60 0 0 0 1592,930', 'none', '#173c38', 2, 'transform="translate(0 7)"');
  // the sunbeam, its pool on the floor, and the motes in it
  s += poly([[150, 384], [344, 384], [700, 1000], [370, 1000]], 'url(#werkplaats-beam)');
  s += ell(540, 968, 180, 30, 'url(#werkplaats-floorpool)');
  s += motes();
  s += rect(0, 0, 1600, 1000, 'url(#werkplaats-vignette)');
  return `<g>${s}</g>`;
}

// ---------------------------------------------------------------- ambient animation (CSS)
// Contract: transform/opacity only, every selector/keyframe prefixed `werkplaats-`, all inside the
// reduced-motion query, nothing in objects[] animated, and no animated element's box over any spot.
const style = `@media (prefers-reduced-motion: no-preference){
.werkplaats-wheel{transform-box:view-box;transform-origin:128px 870px;animation:werkplaats-spin 16s linear infinite}
@keyframes werkplaats-spin{to{transform:rotate(360deg)}}
.werkplaats-cloud{animation:werkplaats-cloud 24s ease-in-out infinite alternate}
.werkplaats-cloud-b{animation-duration:19s;animation-delay:-7s}.werkplaats-cloud-c{animation-duration:15s;animation-delay:-11s}
@keyframes werkplaats-cloud{from{transform:translateX(-12px)}to{transform:translateX(14px)}}
.werkplaats-tree{transform-box:view-box;transform-origin:264px 238px;animation:werkplaats-tree 6.5s ease-in-out infinite alternate}
@keyframes werkplaats-tree{from{transform:rotate(-1.4deg)}to{transform:rotate(1.6deg)}}
.werkplaats-spider{animation:werkplaats-spider 7s ease-in-out infinite}
@keyframes werkplaats-spider{0%,100%{transform:translateY(0)}35%{transform:translateY(9px)}55%{transform:translateY(6px)}75%{transform:translateY(10px)}}
.werkplaats-tail{transform-box:view-box;transform-origin:1360px 900px;animation:werkplaats-tail 2.6s ease-in-out infinite}
@keyframes werkplaats-tail{0%,40%,100%{transform:rotate(0deg)}48%{transform:rotate(9deg)}56%{transform:rotate(-5deg)}64%{transform:rotate(8deg)}72%{transform:rotate(-3deg)}80%{transform:rotate(0deg)}}
.werkplaats-pool,.werkplaats-bulb{animation:werkplaats-glow 5.5s ease-in-out infinite}
.werkplaats-bulb{animation-delay:-.4s}
@keyframes werkplaats-glow{0%,100%{opacity:.6}50%{opacity:1}}
.werkplaats-dial{animation:werkplaats-dial 3.8s ease-in-out infinite}
@keyframes werkplaats-dial{0%,100%{opacity:.45}30%{opacity:.9}60%{opacity:.6}80%{opacity:1}}
.werkplaats-speaker{transform-box:fill-box;transform-origin:50% 50%;animation:werkplaats-speaker .9s ease-in-out infinite}
@keyframes werkplaats-speaker{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}
.werkplaats-drip{transform-box:view-box;transform-origin:1490px 338px;animation:werkplaats-drip 6s ease-in infinite}
@keyframes werkplaats-drip{0%{opacity:0;transform:translateY(0) scale(.3)}8%{opacity:1}55%{opacity:1;transform:translateY(0) scale(1)}78%{opacity:1;transform:translateY(108px) scale(1)}79%,100%{opacity:0;transform:translateY(108px) scale(1)}}
.werkplaats-splash{transform-box:fill-box;transform-origin:50% 50%;animation:werkplaats-splash 6s ease-out infinite}
@keyframes werkplaats-splash{0%,77%{opacity:0;transform:scale(.4)}80%{opacity:1;transform:scale(.7)}92%,100%{opacity:0;transform:scale(1.3)}}
.werkplaats-mote{animation:werkplaats-mote-a 11s ease-in-out infinite}
.werkplaats-mote-b{animation-name:werkplaats-mote-b}.werkplaats-mote-c{animation-name:werkplaats-mote-c}
.werkplaats-mote-0{animation-duration:10.5s;animation-delay:-1.3s}.werkplaats-mote-1{animation-duration:13s;animation-delay:-6.2s}
.werkplaats-mote-2{animation-duration:9.2s;animation-delay:-3.7s}.werkplaats-mote-3{animation-duration:14.4s;animation-delay:-9.1s}
.werkplaats-mote-4{animation-duration:11.8s;animation-delay:-4.6s}.werkplaats-mote-5{animation-duration:12.6s;animation-delay:-.6s}
@keyframes werkplaats-mote-a{0%,100%{transform:translate(0,0);opacity:1}25%{transform:translate(5px,-7px);opacity:.5}50%{transform:translate(10px,-13px);opacity:1}75%{transform:translate(3px,-6px);opacity:.65}}
@keyframes werkplaats-mote-b{0%,100%{transform:translate(0,0);opacity:.85}25%{transform:translate(-7px,-4px);opacity:1}50%{transform:translate(-12px,-12px);opacity:.45}75%{transform:translate(-3px,-8px);opacity:1}}
@keyframes werkplaats-mote-c{0%,100%{transform:translate(0,0);opacity:1}30%{transform:translate(7px,6px);opacity:.55}55%{transform:translate(2px,-10px);opacity:.95}80%{transform:translate(-8px,-3px);opacity:.6}}
}`;

export default {
  id: ID,
  title: 'De Werkplaats',
  subtitle: 'Knutselen, schuren en een beetje zoeken',
  thumbColor: '#e0702b',
  since: '2026-12-23',
  width: 1600,
  height: 1000,
  defs,
  background: buildBackground(),
  foreground: buildForeground(),
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 480, y: 45, scale: 0.58, rotate: 0, flip: false },
    { x: 92, y: 612, scale: 0.55, rotate: 0, flip: false },
    { x: 1542, y: 685, scale: 0.55, rotate: 0, flip: true },
  ] },
  style,
};
