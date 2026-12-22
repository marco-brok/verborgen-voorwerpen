// De Zolder — a dusty, warm attic under a sloped roof, lit by one round dormer window.
//
// The whole room is built procedurally in one-point perspective: every receding line runs
// to the vanishing point VP (just below the window), so boxes, suitcases, floor boards and
// rafters all agree with each other. Randomness (book widths, board colours, dust motes…)
// comes from a SEEDED PRNG so the scene is identical on every load and every screenshot.

const ID = 'zolder';

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(19731221);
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
const dk = (h) => shade(h, -0.42);

const st = (stroke, sw) => (stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '');
const poly = (p, fill, stroke, sw = 2, ex = '') => `<polygon points="${pts(p)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const rect = (x, y, w, h, fill, stroke, sw = 2, ex = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const ell = (cx, cy, rx, ry, fill, stroke, sw = 2, ex = '') =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const circ = (cx, cy, r, fill, stroke, sw = 2, ex = '') =>
  `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const path = (d, fill, stroke, sw = 2, ex = '') => `<path d="${d}" fill="${fill}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const line = (x1, y1, x2, y2, stroke, sw = 2, ex = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"${st(stroke, sw)}${ex ? ' ' + ex : ''}/>`;
const g = (tr, inner, ex = '') => `<g${tr ? ` transform="${tr}"` : ''}${ex ? ' ' + ex : ''}>${inner}</g>`;
// Ambient animation (see `style` at the bottom): wraps markup in a group carrying a `zolder-…` class.
// Only background/foreground clutter is ever wrapped — never anything in objects[].svg.
const anim = (cls, inner, ex = '') => `<g class="${cls}"${ex ? ' ' + ex : ''}>${inner}</g>`;
const shadow = (cx, cy, rx, ry, op = 0.25) => ell(cx, cy, rx, ry, '#1e0f05', null, 0, `opacity="${op}"`);

// One-point perspective. Moving a point a fraction t towards VP pushes it "deeper" into the room.
const VP = [800, 480];
const tw = (p, t) => [p[0] + (VP[0] - p[0]) * t, p[1] + (VP[1] - p[1]) * t];
const add = (p, d) => [p[0] + d[0], p[1] + d[1]];

// Palette
const C = {
  card: ['#c49a6c', '#b98c5c', '#d0a575', '#bf9466', '#c9a070'],
  rose: '#c98f8f', roseD: '#b57773', roseL: '#e0b3ad',
  teal: '#5d8885', tealL: '#7fa7a2', tealD: '#46706d',
  ochre: '#c8963e', ochreL: '#dcb064',
  cream: '#efe0c4', creamD: '#d8c6a3',
  brass: '#c9a043', wood: '#7b5333', woodL: '#946a45', woodD: '#563821',
  books: ['#8b3f36', '#5d8885', '#c8963e', '#6a5a7a', '#a8664a', '#c98f8f', '#4f6a4a', '#7b5333', '#b8a27a', '#3f5d6e', '#9a4e52'],
};

// A box in true one-point perspective. (x, y) = front-bottom-left; t = depth as a fraction
// towards VP. Draws whichever side/top faces this position in the room actually shows.
function box(x, y, w, h, t, col, o = {}) {
  const s = o.stroke || dk(col);
  let out = '';
  const fl = [x, y - h], fr = [x + w, y - h], bl = [x, y], br = [x + w, y];
  const B = (p) => tw(p, t);
  if (o.shadow !== false) out += poly([bl, br, add(B(br), [0, 0]), B(bl)].map((p) => add(p, [6, 4])), '#1e0f05', null, 0, 'opacity=".22"');
  if (x + w < VP[0]) out += poly([fr, br, B(br), B(fr)], shade(col, -0.22), s);
  else if (x > VP[0]) out += poly([fl, bl, B(bl), B(fl)], shade(col, -0.22), s);
  const topVis = y - h > VP[1];
  if (topVis && o.open) {
    out += poly([fl, fr, B(fr), B(fl)], shade(col, -0.62), s);
    const up = h * 0.42;
    out += poly([B(fl), B(fr), add(B(fr), [4, -up]), add(B(fl), [-4, -up])], shade(col, -0.12), s);
    out += poly([fl, B(fl), add(B(fl), [-w * 0.18, -up * 0.6]), add(fl, [-w * 0.22, -up * 0.45])], shade(col, -0.05), s);
    out += poly([fr, B(fr), add(B(fr), [w * 0.18, -up * 0.6]), add(fr, [w * 0.22, -up * 0.45])], shade(col, -0.18), s);
    if (o.contents) out += o.contents;
  } else if (topVis) {
    out += poly([fl, fr, B(fr), B(fl)], shade(col, 0.12), s);
    if (o.tape) {
      const m0 = [x + w / 2, y - h], m1 = B(m0), tw2 = w * 0.05;
      out += poly([add(m0, [-tw2, 0]), add(m0, [tw2, 0]), add(m1, [tw2 * (1 - t), 0]), add(m1, [-tw2 * (1 - t), 0])], '#d9c08a', null, 0, 'opacity=".85"');
    }
  }
  out += rect(x, y - h, w, h, col, s, o.sw || 2);
  if (o.tape) out += rect(x + w / 2 - w * 0.05, y - h, w * 0.1, h * 0.28, '#d9c08a', null, 0, 'opacity=".85"');
  if (o.label) {
    const lx = x + w * 0.12, ly = y - h * 0.62;
    out += rect(lx, ly, w * 0.3, h * 0.22, '#efe6cf', '#a8916c', 1.5);
    out += line(lx + 4, ly + h * 0.08, lx + w * 0.26, ly + h * 0.08, '#6b5a44', 1.5);
    out += line(lx + 4, ly + h * 0.15, lx + w * 0.2, ly + h * 0.15, '#6b5a44', 1.5);
  }
  if (o.scribble) {
    const sx = x + w * 0.55, sy = y - h * 0.5;
    out += path(`M${f(sx)},${f(sy)} q6,-8 12,0 t12,0 t12,0 M${f(sx)},${f(sy + 12)} q5,-6 10,0 t10,0`, 'none', '#4a3626', 2);
  }
  if (o.open && topVis) out += poly([fl, fr, add(fr, [w * 0.03, h * 0.3]), add(fl, [-w * 0.03, h * 0.3])], shade(col, 0.08), s);
  return out;
}

// Vertical cylinder (hat boxes, jars, drums). by = bottom centre y.
function cyl(cx, by, rx, h, col, o = {}) {
  const ry = o.ry || rx * 0.28, s = dk(col);
  let out = shadow(cx + 4, by + 2, rx * 1.1, ry * 1.1, 0.25);
  out += path(`M${f(cx - rx)},${f(by - h)} L${f(cx - rx)},${f(by)} A${f(rx)},${f(ry)} 0 0 0 ${f(cx + rx)},${f(by)} L${f(cx + rx)},${f(by - h)} Z`, col, s);
  if (o.stripes) for (let i = 1; i < 4; i++) out += path(`M${f(cx - rx)},${f(by - h * i / 4)} A${f(rx)},${f(ry)} 0 0 0 ${f(cx + rx)},${f(by - h * i / 4)}`, 'none', o.stripes, 3);
  out += ell(cx, by - h, rx, ry, o.top || shade(col, 0.15), s);
  return out;
}

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="zolder-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3a2"/><stop offset=".55" stop-color="#f5c983"/><stop offset="1" stop-color="#e9a56c"/></linearGradient>
<radialGradient id="zolder-glow" cx="800" cy="300" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".75"/><stop offset=".35" stop-color="#f4bd6a" stop-opacity=".28"/><stop offset="1" stop-color="#f1b866" stop-opacity="0"/></radialGradient>
<linearGradient id="zolder-beam" gradientUnits="userSpaceOnUse" x1="790" y1="280" x2="900" y2="1000"><stop offset="0" stop-color="#fff3c4" stop-opacity=".6"/><stop offset=".45" stop-color="#ffe3a0" stop-opacity=".26"/><stop offset="1" stop-color="#ffd27a" stop-opacity=".08"/></linearGradient>
<linearGradient id="zolder-ray" gradientUnits="userSpaceOnUse" x1="800" y1="300" x2="880" y2="900"><stop offset="0" stop-color="#fff8dc" stop-opacity=".45"/><stop offset="1" stop-color="#fff8dc" stop-opacity="0"/></linearGradient>
<linearGradient id="zolder-roofL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="620" y2="420"><stop offset="0" stop-color="#1a0d05" stop-opacity=".62"/><stop offset=".7" stop-color="#1a0d05" stop-opacity=".12"/><stop offset="1" stop-color="#1a0d05" stop-opacity="0"/></linearGradient>
<linearGradient id="zolder-roofR" gradientUnits="userSpaceOnUse" x1="1600" y1="0" x2="980" y2="420"><stop offset="0" stop-color="#1a0d05" stop-opacity=".62"/><stop offset=".7" stop-color="#1a0d05" stop-opacity=".12"/><stop offset="1" stop-color="#1a0d05" stop-opacity="0"/></linearGradient>
<linearGradient id="zolder-kneeL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="380" y2="0"><stop offset="0" stop-color="#1a0d05" stop-opacity=".5"/><stop offset="1" stop-color="#1a0d05" stop-opacity=".08"/></linearGradient>
<linearGradient id="zolder-kneeR" gradientUnits="userSpaceOnUse" x1="1600" y1="0" x2="1220" y2="0"><stop offset="0" stop-color="#1a0d05" stop-opacity=".5"/><stop offset="1" stop-color="#1a0d05" stop-opacity=".08"/></linearGradient>
<linearGradient id="zolder-floorfade" gradientUnits="userSpaceOnUse" x1="0" y1="640" x2="0" y2="1000"><stop offset="0" stop-color="#1a0d05" stop-opacity=".38"/><stop offset=".3" stop-color="#1a0d05" stop-opacity=".05"/><stop offset="1" stop-color="#1a0d05" stop-opacity=".18"/></linearGradient>
<radialGradient id="zolder-pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe09a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe09a" stop-opacity="0"/></radialGradient>
<radialGradient id="zolder-vignette" cx="800" cy="520" r="1000" gradientUnits="userSpaceOnUse"><stop offset=".5" stop-color="#1b0e05" stop-opacity="0"/><stop offset="1" stop-color="#1b0e05" stop-opacity=".5"/></radialGradient>
<radialGradient id="zolder-mote" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6" stop-opacity="1"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient>
<radialGradient id="zolder-shine" cx=".33" cy=".3" r=".65"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="zolder-sheet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ecd6"/><stop offset="1" stop-color="#d6c6a6"/></linearGradient>
<linearGradient id="zolder-breath" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity="0"/><stop offset=".5" stop-color="#fff3c4" stop-opacity=".22"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<clipPath id="zolder-winclip"><circle cx="800" cy="300" r="70"/></clipPath>
`;

// ---------------------------------------------------------------- the room shell
const gableY = (x) => (x <= 800 ? 520 - ((x - 380) * 400) / 420 : 120 + ((x - 800) * 400) / 420);

function roof() {
  let s = '';
  const cols = ['#6e4b33', '#77523a', '#664430', '#7a563c', '#6a4832', '#72503a'];
  const ext = (p) => [p[0] + (p[0] - VP[0]) * 9, p[1] + (p[1] - VP[1]) * 9];
  const N = 24;
  for (const side of [-1, 1]) {
    const gp = (t) => [800 + side * (420 - 420 * t), 520 - 400 * t];
    for (let i = 0; i < N; i++) {
      const a = gp(i / N), b = gp((i + 1) / N);
      s += poly([a, b, ext(b), ext(a)], pick(cols), '#4a3020', 1.6);
      // knots and nail rows on the boards
      for (let k = 0; k < 2; k++) {
        const m = rr(1.4, 3.6), u = rr(0.25, 0.75);
        const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        const q = [VP[0] + (p[0] - VP[0]) * m, VP[1] + (p[1] - VP[1]) * m];
        if (q[0] > 0 && q[0] < 1600 && q[1] > 0) s += ell(q[0], q[1], 3 * m, 1.6 * m, '#4f3423', null, 0, 'opacity=".55"');
      }
    }
    s += poly(side < 0 ? [[800, 0], [800, 120], [380, 520], [0, 556], [0, 0]] : [[800, 0], [1600, 0], [1600, 556], [1220, 520], [800, 120]], `url(#zolder-roof${side < 0 ? 'L' : 'R'})`);
  }
  return s;
}

function backWall() {
  let s = '';
  const cols = ['#a8805a', '#9f7752', '#b08860', '#a47b55', '#ab845c'];
  for (let x = 380; x < 1220; x += 42) {
    const x1 = x + 42;
    const p = [[x, gableY(x)]];
    if (x < 800 && x1 > 800) p.push([800, 120]);
    p.push([x1, gableY(x1)], [x1, 640], [x, 640]);
    s += poly(p, pick(cols), '#6e4c30', 1.6);
    s += line(x + 21, gableY(x + 21) + 10, x + 21, 636, '#8d6745', 1, 'opacity=".35"');
    if (rand() < 0.6) s += circ(x + rr(8, 34), rr(Math.max(gableY(x), gableY(x1)) + 20, 600), rr(2, 4), '#7a5536', null, 0, 'opacity=".5"');
  }
  s += poly([[380, 640], [380, 520], [800, 120], [1220, 520], [1220, 640]], 'url(#zolder-glow)');
  // gable rafters (the far pair, embedded in the wall)
  s += poly([[380, 520], [800, 120], [800, 140], [380, 540]], '#6b4a30', '#4a3020', 2);
  s += poly([[1220, 520], [800, 120], [800, 140], [1220, 540]], '#6b4a30', '#4a3020', 2);
  s += rect(372, 628, 856, 14, '#5e402a', '#3f2a1a', 2);
  return s;
}

function windowRound() {
  let s = '';
  s += circ(800, 300, 96, '#4a3020', null, 0, 'opacity=".35"');
  s += circ(800, 300, 88, '#8a6040', '#4a3020', 3);
  s += circ(800, 300, 80, '#6b4a30', '#4a3020', 2);
  s += circ(800, 300, 70, 'url(#zolder-sky)');
  // the view outside: hazy rooftops, a church spire and a tree
  let v = '';
  // the two wisps of cloud drift slowly past (ANIMATION); they stay well above the pocket watch on the sill
  v += anim('zolder-cloud zolder-cloud-a', ell(770, 262, 36, 9, '#fff6dc', null, 0, 'opacity=".7"')) + anim('zolder-cloud zolder-cloud-b', ell(838, 248, 26, 7, '#fff6dc', null, 0, 'opacity=".6"'));
  v += circ(760, 300, 16, '#fff2c0', null, 0, 'opacity=".9"');
  v += poly([[730, 372], [730, 330], [752, 312], [774, 330], [774, 372]], '#b97a62', null);
  v += poly([[770, 372], [770, 336], [800, 318], [830, 336], [830, 372]], '#a5675a', null);
  v += poly([[812, 372], [812, 290], [822, 262], [832, 290], [832, 372]], '#8f5e55', null);
  v += poly([[826, 372], [826, 340], [870, 340], [870, 372]], '#b5806a', null);
  v += circ(856, 318, 22, '#7f8f6e', null, 0) + circ(842, 330, 16, '#6f8062') + circ(870, 332, 15, '#768867');
  for (let i = 0; i < 6; i++) v += rect(736 + i * 22, 344 + (i % 2) * 6, 6, 8, '#f3d48a', null, 0, 'opacity=".8"');
  s += g('', v, 'clip-path="url(#zolder-winclip)"');
  s += rect(795, 230, 10, 140, '#6b4a30', '#4a3020', 1.5) + rect(730, 295, 140, 10, '#6b4a30', '#4a3020', 1.5);
  s += circ(800, 300, 36, 'none', '#6b4a30', 7);
  s += path('M748,262 A62,62 0 0 1 790,240', 'none', '#fff', 5, 'opacity=".45"');
  // sill
  s += poly([[728, 392], [872, 392], [884, 404], [716, 404]], '#8a6040', '#4a3020', 2);
  s += rect(716, 404, 168, 8, '#6b4a30', '#4a3020', 1.5);
  // little sill clutter: a jar and a pot
  s += cyl(742, 392, 9, 20, '#9fbcb3', { ry: 3 }) + circ(742, 368, 3, '#d7a85e');
  s += cyl(858, 392, 11, 14, '#b4694c', { ry: 3 }) + path('M852,378 q-4,-14 6,-20 M860,378 q6,-12 0,-22 M856,378 q2,-10 10,-14', 'none', '#6f8062', 3);
  return s;
}

function kneeWalls() {
  let s = '';
  const cols = ['#7a553a', '#714e35', '#805b3e', '#765239'];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const xa = i * 32, xb = Math.min(380, xa + 32);
      const X = (x) => (side < 0 ? x : 1600 - x);
      const top = (x) => 556 - (x * 36) / 380, bot = (x) => 785 - (x * 145) / 380;
      s += poly([[X(xa), top(xa)], [X(xb), top(xb)], [X(xb), bot(xb)], [X(xa), bot(xa)]], pick(cols), '#4f3423', 1.6);
    }
    s += poly(side < 0 ? [[0, 556], [380, 520], [380, 640], [0, 785]] : [[1600, 556], [1220, 520], [1220, 640], [1600, 785]], `url(#zolder-knee${side < 0 ? 'L' : 'R'})`);
    // wall plate (beam on top of the knee wall) and skirting
    s += poly(side < 0 ? [[0, 538], [380, 510], [380, 524], [0, 560]] : [[1600, 538], [1220, 510], [1220, 524], [1600, 560]], '#8d6342', '#4a3020', 2);
    s += poly(side < 0 ? [[0, 772], [380, 632], [380, 640], [0, 785]] : [[1600, 772], [1220, 632], [1220, 640], [1600, 785]], '#5e402a', '#3f2a1a', 1.5);
  }
  return s;
}

function floor() {
  let s = poly([[0, 785], [380, 640], [1220, 640], [1600, 785], [1600, 1000], [0, 1000]], '#7d5839');
  const cols = ['#8d6644', '#835d3d', '#966e4a', '#7d5839', '#8a6240', '#90694a'];
  const K = 3.25; // depth scale at the bottom edge (y = 1000)
  for (let bx = -1300; bx < 2900; bx += 46) {
    const a = [bx, 640], b = [bx + 46, 640];
    const c = [800 + (bx + 46 - 800) * K, 1000], d = [800 + (bx - 800) * K, 1000];
    s += poly([a, b, c, d], pick(cols), '#5a3c24', 1.3);
    for (let j = 0; j < 2; j++) {
      const k = rr(1.08, 3.2), y = 480 + 160 * k;
      const xl = 800 + (bx - 800) * k, xr = 800 + (bx + 46 - 800) * k;
      if (xr < -20 || xl > 1620) continue;
      s += line(xl, y, xr, y, '#5a3c24', 1.6);
      s += circ(xl + (xr - xl) * 0.2, y + 3 * k, 1.2 * k, '#4a3020') + circ(xl + (xr - xl) * 0.8, y + 3 * k, 1.2 * k, '#4a3020');
    }
    // grain
    const k2 = rr(1.2, 3), y2 = 480 + 160 * k2;
    const xm = 800 + (bx + 23 - 800) * k2;
    s += path(`M${f(xm - 8 * k2)},${f(y2)} q${f(6 * k2)},${f(-2 * k2)} ${f(14 * k2)},0`, 'none', '#6a4a30', 1.2, 'opacity=".5"');
  }
  s += poly([[0, 785], [380, 640], [1220, 640], [1600, 785], [1600, 1000], [0, 1000]], 'url(#zolder-floorfade)');
  // pool of window light on the floor
  s += ell(880, 905, 260, 82, 'url(#zolder-pool)');
  return s;
}

// The near rafters, the collar tie and the king post: drawn after the walls (they are closer).
function rafters() {
  let s = '';
  const th = 15, nL = [0.69, 0.724], nR = [-0.69, 0.724];
  for (const sd of [1.38, 1.9, 2.7, 4.0]) {
    const s2 = sd * 1.05;
    for (const side of [-1, 1]) {
      const n = side < 0 ? nL : nR;
      const R = (k) => [800, 480 - 360 * k], E = (k) => [800 + side * 420 * k, 480 + 40 * k];
      const off = (p, k) => [p[0] + n[0] * th * k, p[1] + n[1] * th * k];
      s += poly([off(R(sd), sd), off(E(sd), sd), off(E(s2), s2), off(R(s2), s2)], '#4f3422', '#3a2416', 2);
      s += poly([R(s2), E(s2), off(E(s2), s2), off(R(s2), s2)], '#7e5638', '#3a2416', 2);
      // grain lines along the beam face
      for (let i = 1; i < 3; i++) {
        const u = i / 3;
        const p = [R(s2)[0] + n[0] * th * s2 * u, R(s2)[1] + n[1] * th * s2 * u];
        const q = [E(s2)[0] + n[0] * th * s2 * u, E(s2)[1] + n[1] * th * s2 * u];
        s += line(p[0], p[1], q[0], q[1], '#6a4630', 1.2, 'opacity=".6"');
      }
    }
  }
  // ridge
  s += poly([[791, 120], [809, 120], [822, 0], [778, 0]], '#5a3c26', '#3a2416', 2);
  // king post and collar tie at depth 1.9
  s += rect(784, -4, 32, 168, '#86603f', '#3a2416', 2) + line(792, 0, 792, 160, '#6a4630', 1.2);
  s += poly([[395, 192], [1205, 192], [1193, 201], [407, 201]], '#4f3422', '#3a2416', 2);
  s += rect(395, 160, 810, 32, '#8d6342', '#3a2416', 2);
  s += line(400, 170, 1200, 170, '#73503a', 1.2) + line(400, 182, 1200, 182, '#73503a', 1.2);
  for (const x of [430, 1170]) s += circ(x, 176, 4, '#3a2416');
  return s;
}

// ---------------------------------------------------------------- cobwebs
function cobweb(cx, cy, r, a0, a1, op = 0.45) {
  let s = '';
  const n = 7;
  const spokes = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    spokes.push([Math.cos(a), Math.sin(a)]);
    s += line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, '#f4efe4', 1.1);
  }
  for (let ring = 1; ring <= 5; ring++) {
    const rad = (r * ring) / 5.5;
    let d = '';
    for (let i = 0; i <= n; i++) {
      const p = [cx + spokes[i][0] * rad, cy + spokes[i][1] * rad];
      if (i === 0) d += `M${f(p[0])},${f(p[1])}`;
      else {
        const m = [cx + ((spokes[i][0] + spokes[i - 1][0]) / 2) * rad * 0.86, cy + ((spokes[i][1] + spokes[i - 1][1]) / 2) * rad * 0.86];
        d += ` Q${f(m[0])},${f(m[1])} ${f(p[0])},${f(p[1])}`;
      }
    }
    s += path(d, 'none', '#f4efe4', 1);
  }
  return g('', s, `opacity="${op}"`);
}

// ---------------------------------------------------------------- furniture & clutter
function book(x, yb, w, h, col, lean = 0) {
  const s = dk(col);
  let o = rect(x, yb - h, w, h, col, s, 1.5);
  o += rect(x, yb - h + h * 0.12, w, 3, shade(col, 0.35), null, 0) + rect(x, yb - h * 0.18, w, 3, shade(col, 0.35), null, 0);
  if (w > 11 && rand() < 0.5) o += rect(x + w * 0.25, yb - h * 0.6, w * 0.5, h * 0.18, '#e9dcbc', null, 0, 'opacity=".8"');
  return lean ? g(`rotate(${lean} ${f(lean > 0 ? x + w : x)} ${f(yb)})`, o) : o;
}
function bookFlat(x, yb, w, h, col) {
  const s = dk(col);
  return rect(x, yb - h, w, h, col, s, 1.5) + rect(x + w - 6, yb - h + 2, 4, h - 4, '#efe3c6', null, 0) + line(x + 4, yb - h / 2, x + w - 12, yb - h / 2, shade(col, 0.3), 1.5);
}

function bookcase() {
  const x = 515, yb = 658, w = 192, h = 250;
  let s = shadow(x + w / 2 + 10, yb + 2, w * 0.62, 10, 0.3);
  // side towards the centre
  s += poly([[x + w, yb - h], [x + w, yb], tw([x + w, yb], 0.06), tw([x + w, yb - h], 0.06)], '#5a3b24', '#3a2416', 2);
  s += rect(x, yb - h, w, h, C.wood, '#3a2416', 2.5);
  s += rect(x + 10, yb - h + 12, w - 20, h - 22, '#3e2818', '#2e1d12', 1.5);
  const shelves = [yb - h + 12, yb - h + 70, yb - h + 130, yb - h + 190, yb - 10];
  for (let i = 0; i < 4; i++) {
    const top = shelves[i] + (i ? 8 : 0), bottom = shelves[i + 1];
    const sh = bottom - top;
    let bx = x + 12;
    while (bx < x + w - 22) {
      const r = rand();
      if (r < 0.08) {
        // a small jar or tin
        s += cyl(bx + 9, bottom, 8, sh * 0.45, pick(['#9fbcb3', '#c8963e', '#b4694c', '#d8c6a3']), { ry: 2.5 });
        bx += 20;
      } else if (r < 0.15 && bx < x + w - 60) {
        // a lying stack
        let yy = bottom;
        const bw = rr(30, 44);
        for (let k = 0; k < 3; k++) { const bh = rr(6, 9); s += bookFlat(bx, yy, bw, bh, pick(C.books)); yy -= bh; }
        bx += bw + 3;
      } else {
        const bw = rr(7, 15), bh = sh * rr(0.62, 0.95);
        const lean = rand() < 0.1 ? rr(8, 16) : 0;
        s += book(bx, bottom, bw, bh, pick(C.books), lean);
        bx += bw + (lean ? 7 : 0.5);
      }
    }
    s += rect(x + 6, bottom - 1, w - 12, 9, C.woodL, '#3a2416', 1.5);
  }
  // crown moulding
  s += rect(x - 6, yb - h - 10, w + 12, 12, C.woodL, '#3a2416', 2);
  s += rect(x - 4, yb - 12, w + 8, 12, C.wood, '#3a2416', 2);
  // stuff on top: books, a globe, a vase
  s += bookFlat(x + 4, yb - h - 10, 52, 10, '#8b3f36') + bookFlat(x + 8, yb - h - 20, 46, 9, '#3f5d6e') + bookFlat(x + 2, yb - h - 29, 50, 8, C.ochre);
  // globe
  const gx = x + 158, gy = yb - h - 52;
  s += path(`M${gx - 14},${gy + 40} L${gx + 14},${gy + 40} L${gx + 8},${gy + 32} L${gx - 8},${gy + 32} Z`, C.woodD, '#2e1d12', 1.5);
  s += line(gx, gy + 32, gx, gy + 24, C.brass, 3);
  s += circ(gx, gy, 24, '#7fa7a2', '#3c5e5b', 2);
  s += path(`M${gx - 14},${gy - 12} q8,-6 14,2 q6,8 -2,14 q-8,2 -12,-4 Z M${gx + 4},${gy + 6} q10,-2 14,6 q-4,8 -10,6 Z`, '#c8b27a', '#8a7a52', 1);
  s += path(`M${gx - 28},${gy + 8} A30,30 0 0 0 ${gx + 20},${gy + 22}`, 'none', C.brass, 3);
  s += circ(gx, gy, 24, 'url(#zolder-shine)');
  // little vase
  s += path(`M${x + 112},${yb - h - 10} q-8,-12 -2,-22 l0,-8 l8,0 l0,8 q6,10 -2,22 Z`, C.rose, C.roseD, 1.5);
  return s;
}

function frame(cx, yb, w, h, lean, col, kind) {
  const x = cx - w / 2, y = yb - h;
  let s = shadow(cx + 8, yb + 2, w * 0.55, 6, 0.3);
  let i = rect(x, y, w, h, col, dk(col), 2.5);
  i += rect(x + 6, y + 6, w - 12, h - 12, shade(col, 0.25), dk(col), 1.5);
  const px = x + 13, py = y + 13, pw = w - 26, ph = h - 26;
  if (kind === 'land') {
    i += rect(px, py, pw, ph, '#e9c98c');
    i += path(`M${px},${py + ph * 0.6} q${pw * 0.3},${-ph * 0.3} ${pw * 0.55},${-ph * 0.05} t${pw * 0.45},${-ph * 0.1} L${px + pw},${py + ph} L${px},${py + ph} Z`, '#7f9a86');
    i += path(`M${px},${py + ph * 0.8} q${pw * 0.4},${-ph * 0.2} ${pw},${-ph * 0.05} L${px + pw},${py + ph} L${px},${py + ph} Z`, '#5d7a68');
    i += circ(px + pw * 0.72, py + ph * 0.3, ph * 0.1, '#f6e1a8');
  } else if (kind === 'port') {
    i += rect(px, py, pw, ph, '#3e4c3e');
    i += ell(px + pw / 2, py + ph / 2, pw * 0.42, ph * 0.45, '#56664f');
    i += path(`M${px + pw * 0.18},${py + ph} q${pw * 0.32},${-ph * 0.42} ${pw * 0.64},0 Z`, '#8b3f36');
    i += circ(px + pw / 2, py + ph * 0.44, pw * 0.16, '#e2c2a4');
    i += path(`M${px + pw * 0.33},${py + ph * 0.42} q${pw * 0.17},${-ph * 0.3} ${pw * 0.34},0 q-${pw * 0.04},-${ph * 0.12} -${pw * 0.17},-${ph * 0.12} q-${pw * 0.13},0 -${pw * 0.17},${ph * 0.12} Z`, '#5a3b24');
  } else if (kind === 'still') {
    i += rect(px, py, pw, ph, '#5a4a5e');
    i += rect(px, py + ph * 0.75, pw, ph * 0.25, '#7b5a4a');
    i += path(`M${px + pw * 0.4},${py + ph * 0.8} q-${pw * 0.1},-${ph * 0.2} 0,-${ph * 0.3} l${pw * 0.2},0 q${pw * 0.1},${ph * 0.1} 0,${ph * 0.3} Z`, '#a8b8b0');
    for (let k = 0; k < 5; k++) i += circ(px + pw * (0.3 + k * 0.1), py + ph * (0.3 + (k % 2) * 0.1), pw * 0.07, pick([C.rose, C.ochreL, '#e8d9c0', '#b9584a']));
  } else {
    // canvas seen from the back
    i = rect(x, y, w, h, '#b99a6e', '#6e5536', 2.5) + rect(x + 8, y + 8, w - 16, h - 16, '#d9c39a', '#8a6e4a', 1.5);
    i += line(x + 8, y + h / 2, x + w - 8, y + h / 2, '#a5865c', 5) + line(x + w / 2, y + 8, x + w / 2, y + h - 8, '#a5865c', 5);
  }
  s += g(`rotate(${lean} ${f(cx)} ${f(yb)})`, i);
  return s;
}

function carpetRoll(cx, yb, h, r, col, col2, lean) {
  let i = rect(cx - r, yb - h, 2 * r, h, col, dk(col), 2);
  for (let k = 1; k < 6; k++) i += line(cx - r, yb - (h * k) / 6, cx + r, yb - (h * k) / 6, col2, 4, 'opacity=".75"');
  i += rect(cx - r, yb - h, 2 * r, h, 'none', dk(col), 2);
  i += ell(cx, yb - h, r, r * 0.35, col2, dk(col), 2);
  i += path(`M${cx},${yb - h} m-${r * 0.7},0 a${r * 0.7},${r * 0.25} 0 1 1 ${r * 1.3},0 a${r * 0.5},${r * 0.18} 0 1 1 -${r},0`, 'none', dk(col), 1.5);
  for (let k = -2; k <= 2; k++) i += line(cx + k * r * 0.35, yb, cx + k * r * 0.4, yb + 9, col2, 2);
  return g(`rotate(${lean} ${f(cx)} ${f(yb)})`, i);
}

function trunkBack() {
  // the lid (open, behind) and the clothes heaped inside
  const x = 300, yb = 962, w = 300, h = 126;
  const fl = [x, yb - h], fr = [x + w, yb - h];
  const B = (p) => tw(p, 0.13);
  let s = shadow(x + w / 2 + 14, yb + 4, w * 0.62, 18, 0.35);
  const bl = B(fl), br = B(fr);
  // lid: domed, lined in faded rose damask
  s += path(`M${f(bl[0] - 6)},${f(bl[1])} L${f(bl[0] - 10)},${f(bl[1] - 78)} Q${f((bl[0] + br[0]) / 2)},${f(bl[1] - 108)} ${f(br[0] + 10)},${f(br[1] - 78)} L${f(br[0] + 6)},${f(br[1])} Z`, '#4f7a78', '#2c4645', 3);
  s += path(`M${f(bl[0] + 6)},${f(bl[1] - 4)} L${f(bl[0])},${f(bl[1] - 68)} Q${f((bl[0] + br[0]) / 2)},${f(bl[1] - 94)} ${f(br[0])},${f(br[1] - 68)} L${f(br[0] - 6)},${f(br[1] - 4)} Z`, '#c9ae7e', '#8a6e44', 2);
  for (let k = 0; k < 8; k++) {
    const px = bl[0] + 20 + (k % 4) * 64 + (Math.floor(k / 4) % 2) * 32, py = bl[1] - 22 - Math.floor(k / 4) * 26;
    s += path(`M${f(px)},${f(py - 7)} l5,7 l-5,7 l-5,-7 Z`, C.roseD, null, 0, 'opacity=".7"') + circ(px + 32, py, 2.5, C.tealD, null, 0, 'opacity=".6"');
  }
  s += line(bl[0] + 30, bl[1] - 40, bl[0] + 30, bl[1] + 2, '#2c4645', 2) + line(br[0] - 30, br[1] - 40, br[0] - 30, br[1] + 2, '#2c4645', 2);
  // inside
  s += poly([fl, fr, br, bl], '#2e1f16', '#1e140e', 2);
  // right side face of the body
  s += poly([fr, [x + w, yb], B([x + w, yb]), br], '#3f6361', '#2c4645', 2);
  // clothes heap
  s += path(`M${x + 8},${yb - h} C${x + 10},${yb - h - 60} ${x + 70},${yb - h - 70} ${x + 110},${yb - h - 40} C${x + 140},${yb - h - 80} ${x + 200},${yb - h - 76} ${x + 230},${yb - h - 40} C${x + 260},${yb - h - 60} ${x + 300},${yb - h - 40} ${x + w - 4},${yb - h} Z`, C.rose, C.roseD, 2.5);
  s += path(`M${x + 120},${yb - h - 40} q20,30 10,40 M${x + 60},${yb - h - 52} q10,20 30,30 M${x + 200},${yb - h - 60} q-6,30 14,50`, 'none', C.roseD, 2);
  s += path(`M${x + 6},${yb - h} C${x + 4},${yb - h - 40} ${x + 50},${yb - h - 54} ${x + 96},${yb - h - 30} C${x + 110},${yb - h - 20} ${x + 120},${yb - h - 8} ${x + 124},${yb - h} Z`, C.teal, C.tealD, 2.5);
  for (let k = 0; k < 6; k++) s += path(`M${x + 14 + k * 17},${yb - h - 4} q4,-14 0,-${26 + (k % 3) * 6}`, 'none', C.tealL, 2.2, 'stroke-dasharray="3 3"');
  s += path(`M${x + 236},${yb - h} C${x + 240},${yb - h - 30} ${x + 280},${yb - h - 34} ${x + w - 4},${yb - h} Z`, C.ochre, '#8a6416', 2.5);
  for (let k = 0; k < 5; k++) s += line(x + 246 + k * 10, yb - h - 4, x + 250 + k * 9, yb - h - 22, '#e0b866', 1.6);
  // lace collar / cream blouse
  s += path(`M${x + 150},${yb - h - 4} C${x + 150},${yb - h - 50} ${x + 230},${yb - h - 58} ${x + 250},${yb - h - 18} Z`, C.cream, C.creamD, 2);
  for (let k = 0; k < 7; k++) s += circ(x + 160 + k * 13, yb - h - 30 + Math.sin(k) * 6, 4, 'none', C.creamD, 1.2);
  // a straw hat with a teal ribbon
  s += ell(x + 250, yb - h - 46, 46, 13, C.ochreL, '#8a6416', 2.5);
  s += path(`M${x + 226},${yb - h - 48} q2,-28 24,-30 q22,2 24,30 Z`, C.ochre, '#8a6416', 2.5);
  s += path(`M${x + 227},${yb - h - 54} q23,8 46,0 l0,-7 q-23,8 -46,0 Z`, C.teal, C.tealD, 1.5);
  s += circ(x + 268, yb - h - 58, 6, C.rose, C.roseD, 1.5) + circ(x + 276, yb - h - 54, 5, C.roseL, C.roseD, 1.5);
  // a pearl necklace and a glove
  for (let k = 0; k < 16; k++) s += circ(x + 40 + k * 7, yb - h - 40 + Math.sin(k / 2.5) * 10, 3.2, '#f6f0e2', '#b8ab90', 1);
  s += path(`M${x + 30},${yb - h - 10} q6,-30 26,-30 l12,-14 l4,4 l-6,14 l14,-10 l3,4 l-12,12 l12,-4 l1,5 l-14,6 q4,18 -10,24 Z`, '#e9dcc0', '#a8916c', 2);
  s += compact(x + 92, yb - h - 26) + compact(x + 190, yb - h - 8);
  return s;
}

function trunkFront() {
  const x = 300, yb = 962, w = 300, h = 126;
  let s = rect(x, yb - h, w, h, '#4f7a78', '#2c4645', 3);
  for (let k = 0; k < 5; k++) s += line(x + 4, yb - h + 22 + k * 22, x + w - 4, yb - h + 22 + k * 22, '#46706d', 2, 'opacity=".6"');
  // wooden slats + brass
  for (const sx of [x + 34, x + w - 56]) s += rect(sx, yb - h, 22, h, '#8a5a36', '#4f3220', 2) + circ(sx + 11, yb - h + 14, 3, C.brass) + circ(sx + 11, yb - 14, 3, C.brass);
  s += rect(x - 3, yb - h - 4, w + 6, 14, '#8a5a36', '#4f3220', 2);
  s += rect(x - 3, yb - 12, w + 6, 12, '#8a5a36', '#4f3220', 2);
  for (const [cx, cy, sx, sy] of [[x, yb - h, 1, 1], [x + w, yb - h, -1, 1], [x, yb, 1, -1], [x + w, yb, -1, -1]]) {
    s += path(`M${cx},${cy} l${sx * 26},0 l${-sx * 26},${sy * 26} Z`, C.brass, '#7a5a1e', 2);
  }
  // lock
  s += rect(x + w / 2 - 16, yb - h + 6, 32, 36, C.brass, '#7a5a1e', 2) + circ(x + w / 2, yb - h + 22, 4, '#3a2416') + rect(x + w / 2 - 1.5, yb - h + 22, 3, 10, '#3a2416');
  // sleeve of the rose dress spilling over the front
  s += path(`M${x + 120},${yb - h - 6} C${x + 110},${yb - h + 30} ${x + 140},${yb - h + 60} ${x + 126},${yb - h + 90} q12,10 26,0 C${x + 160},${yb - h + 50} ${x + 150},${yb - h + 20} ${x + 160},${yb - h - 6} Z`, C.rose, C.roseD, 2.5);
  s += path(`M${x + 124},${yb - h + 88} q14,10 28,0 l-2,8 q-12,8 -24,0 Z`, C.cream, C.creamD, 1.5);
  return s;
}

function sheetChair() {
  // an armchair hidden under a dust sheet, right in the light
  let s = shadow(800, 712, 120, 14, 0.3);
  s += rect(708, 676, 8, 34, C.woodD) + rect(884, 676, 8, 34, C.woodD) + rect(740, 680, 6, 22, C.woodD) + rect(856, 680, 6, 22, C.woodD);
  s += path('M712,700 C700,650 690,620 704,600 C702,560 716,520 760,506 C790,498 820,498 850,506 C890,518 902,560 898,600 C912,620 904,660 890,700 C870,690 860,706 840,698 C820,712 800,696 780,706 C760,696 740,712 712,700 Z', 'url(#zolder-sheet)', '#a89878', 2.5);
  s += path('M704,600 C730,590 760,600 772,612 M898,600 C872,590 842,600 828,612 M772,612 C790,620 812,620 828,612', 'none', '#b8a888', 2);
  s += path('M760,520 q-10,60 -6,90 M840,520 q12,60 6,90 M800,512 q4,40 0,70 M730,640 q-6,30 -12,56 M870,640 q8,30 10,56 M800,630 q-2,40 -6,70', 'none', '#c2b292', 1.8);
  return s;
}

function sewingBasket() {
  const cx = 906, yb = 776;
  let s = shadow(cx + 6, yb + 2, 62, 11, 0.3);
  s += path(`M${cx - 56},${yb - 42} L${cx - 48},${yb} Q${cx},${yb + 14} ${cx + 48},${yb} L${cx + 56},${yb - 42} Z`, '#b58a4e', '#6e5228', 2.5);
  for (let k = 0; k < 4; k++) s += path(`M${cx - 54 + k},${yb - 32 + k * 9} Q${cx},${yb - 20 + k * 11} ${cx + 54 - k},${yb - 32 + k * 9}`, 'none', '#8e6a3a', 2);
  for (let k = -5; k <= 5; k++) s += line(cx + k * 10, yb - 42, cx + k * 9, yb + 4 - Math.abs(k) * 0.6, '#8e6a3a', 1.2, 'opacity=".7"');
  s += ell(cx, yb - 42, 56, 13, '#3e2a1a', '#6e5228', 2.5);
  // yarn balls, spools, a tomato pincushion
  for (const [bx, by, r, c] of [[cx - 28, yb - 50, 14, C.teal], [cx - 6, yb - 56, 15, C.rose], [cx + 22, yb - 50, 13, C.ochreL]]) {
    s += circ(bx, by, r, c, dk(c), 2);
    s += path(`M${bx - r * 0.8},${by - r * 0.3} q${r * 0.8},${r * 0.6} ${r * 1.6},0 M${bx - r * 0.7},${by + r * 0.3} q${r * 0.7},${r * 0.5} ${r * 1.4},0 M${bx - r * 0.2},${by - r * 0.9} q${r * 0.5},${r} 0,${r * 1.8}`, 'none', dk(c), 1.2);
  }
  s += circ(cx + 44, yb - 52, 10, '#b9584a', '#7a3328', 2) + path(`M${cx + 40},${yb - 62} l4,4 l4,-4`, 'none', '#5d7a48', 2);
  for (let k = 0; k < 5; k++) s += line(cx + 38 + k * 3, yb - 58, cx + 36 + k * 4, yb - 66, '#ddd', 1) + circ(cx + 36 + k * 4, yb - 66, 1.5, pick(['#e5c84a', '#c94a4a', '#4a7ac9']));
  // tape measure ribbon spilling over the rim
  s += path(`M${cx - 40},${yb - 44} q-20,10 -16,34 q4,20 -14,30 l6,4 q20,-12 14,-34 q-4,-20 16,-30 Z`, '#e3c35a', '#9a7a20', 1.5);
  return s;
}

function mannequin() {
  const cx = 978, yb = 712;
  let s = shadow(cx, yb + 2, 52, 8, 0.32);
  s += path(`M${cx},${yb - 36} L${cx - 46},${yb} M${cx},${yb - 36} L${cx + 46},${yb} M${cx},${yb - 36} L${cx + 6},${yb + 6}`, 'none', '#4f3220', 6);
  s += rect(cx - 4, yb - 170, 8, 136, '#6b4a30', '#3a2416', 1.5);
  // dress form in linen with a rose bodice pinned on
  const body = `M${cx - 8},${yb - 290} L${cx - 40},${yb - 276} Q${cx - 52},${yb - 250} ${cx - 40},${yb - 226} Q${cx - 30},${yb - 206} ${cx - 28},${yb - 196} Q${cx - 46},${yb - 176} ${cx - 40},${yb - 160} L${cx + 40},${yb - 160} Q${cx + 46},${yb - 176} ${cx + 28},${yb - 196} Q${cx + 30},${yb - 206} ${cx + 40},${yb - 226} Q${cx + 52},${yb - 250} ${cx + 40},${yb - 276} L${cx + 8},${yb - 290} Z`;
  s += path(body, '#ddc9a6', '#9a8460', 2.5);
  s += path(`M${cx - 44},${yb - 258} Q${cx},${yb - 236} ${cx + 44},${yb - 258} L${cx + 36},${yb - 214} Q${cx + 28},${yb - 200} ${cx + 30},${yb - 190} L${cx - 30},${yb - 190} Q${cx - 28},${yb - 200} ${cx - 36},${yb - 214} Z`, C.rose, C.roseD, 2);
  s += path(`M${cx - 30},${yb - 190} Q${cx - 70},${yb - 120} ${cx - 56},${yb - 70} Q${cx - 20},${yb - 84} ${cx},${yb - 74} Q${cx + 24},${yb - 86} ${cx + 58},${yb - 70} Q${cx + 72},${yb - 124} ${cx + 30},${yb - 190} Z`, C.roseL, C.roseD, 2);
  s += path(`M${cx - 20},${yb - 180} q-14,50 -18,100 M${cx + 6},${yb - 184} q2,50 0,104 M${cx + 24},${yb - 182} q14,50 22,100`, 'none', C.roseD, 1.6);
  for (let k = 0; k < 6; k++) s += circ(cx - 26 + k * 10.5, yb - 222 + (k % 2) * 3, 2.5, '#f6f0e2', '#b8ab90', 1);
  s += ell(cx, yb - 292, 10, 5, '#6b4a30', '#3a2416', 1.5) + rect(cx - 3, yb - 304, 6, 12, '#6b4a30', '#3a2416', 1.5) + circ(cx, yb - 308, 6, '#8d6342', '#3a2416', 1.5);
  // tape measure around the neck
  s += path(`M${cx - 14},${yb - 286} C${cx - 30},${yb - 250} ${cx - 28},${yb - 230} ${cx - 34},${yb - 200} l7,1 C${cx - 22},${yb - 230} ${cx - 22},${yb - 250} ${cx - 7},${yb - 284} Z`, '#e3c35a', '#9a7a20', 1.5);
  s += path(`M${cx + 14},${yb - 286} C${cx + 20},${yb - 260} ${cx + 18},${yb - 240} ${cx + 22},${yb - 220} l7,-1 C${cx + 25},${yb - 240} ${cx + 26},${yb - 262} ${cx + 20},${yb - 288} Z`, '#e3c35a', '#9a7a20', 1.5);
  return s;
}

function rockingHorse() {
  let s = '';
  const col = '#efe2c8', sk = '#a8916c';
  s += shadow(0, 4, 135, 14, 0.32);
  // rockers
  s += path('M-138,-22 Q0,26 138,-22 L140,-12 Q0,38 -140,-12 Z', C.teal, C.tealD, 2.5);
  s += circ(-138, -20, 7, C.teal, C.tealD, 2) + circ(138, -20, 7, C.teal, C.tealD, 2);
  s += path('M-90,-10 L90,-10', 'none', C.tealD, 5);
  // legs
  for (const [x1, x2] of [[-70, -94], [-46, -60], [54, 70], [78, 100]]) s += path(`M${x1 - 6},-96 L${x2 - 6},-6 L${x2 + 6},-6 L${x1 + 6},-96 Z`, col, sk, 2);
  // tail
  s += path('M-86,-122 C-120,-120 -128,-80 -116,-50 C-108,-70 -104,-90 -88,-104 Z', '#5e3f2a', '#3a2416', 2);
  for (let k = 0; k < 5; k++) s += path(`M-90,${-116 + k * 3} q-${20 + k * 3},${10 + k * 4} -${22 + k * 3},${48 + k * 4}`, 'none', '#7a5536', 1.5);
  // body
  s += ell(0, -120, 92, 36, col, sk, 2.5);
  for (const [dx, dy, r] of [[-50, -126, 10], [-24, -108, 8], [10, -130, 9], [40, -110, 7], [-60, -104, 6], [62, -128, 6]]) s += circ(dx, dy, r, '#c9bba0', null, 0, 'opacity=".7"');
  // neck & head
  s += path('M48,-138 C70,-160 84,-200 104,-224 L132,-214 C124,-190 108,-150 86,-112 Z', col, sk, 2.5);
  s += path('M100,-230 C120,-246 150,-236 168,-206 C176,-194 170,-184 158,-186 C146,-188 136,-196 126,-196 Z', col, sk, 2.5);
  s += circ(166, -200, 2.5, '#6b5a44') + path('M110,-236 l4,-22 l12,18 Z', col, sk, 2);
  s += circ(130, -222, 5, '#2b211c') + circ(131, -224, 1.5, '#fff');
  // mane
  for (let k = 0; k < 8; k++) s += path(`M${106 - k * 7},${-232 + k * 13} q-${18},${4} -${22},${18}`, 'none', '#5e3f2a', 6);
  // bridle, handle, saddle
  s += path('M124,-196 L150,-206 M120,-204 L132,-180', 'none', '#8b3f36', 3);
  s += rect(96, -214, 54, 7, C.woodD, '#3a2416', 1.5, 'transform="rotate(-20 123 -210)"');
  s += path('M-34,-152 Q0,-170 34,-152 L40,-118 Q0,-104 -40,-118 Z', C.rose, C.roseD, 2.5);
  s += path('M-34,-152 Q0,-170 34,-152', 'none', C.ochre, 4);
  s += line(0, -110, 0, -76, '#4f3220', 2) + path('M-8,-76 l16,0 l-3,8 l-10,0 Z', '#8d8d8d', '#555', 1.5);
  return g('translate(1112 876) scale(0.95)', s);
}

function birdcage(cx, top) {
  const c = C.teal, d = C.tealD;
  let s = line(cx, top, cx, top + 44, '#555', 2);
  for (let k = 0; k < 5; k++) s += ell(cx, top + 4 + k * 9, 3, 5, 'none', '#666', 1.5);
  s += circ(cx, top + 50, 7, 'none', c, 3);
  const y0 = top + 58, y1 = top + 172;
  s += path(`M${cx - 48},${y1} L${cx - 48},${y0 + 40} Q${cx - 48},${y0} ${cx},${y0} Q${cx + 48},${y0} ${cx + 48},${y0 + 40} L${cx + 48},${y1}`, 'rgba(93,136,133,.08)', d, 3);
  for (let k = -4; k <= 4; k++) s += path(`M${cx + k * 4},${y0 + 2} Q${cx + k * 10},${y0 + 10} ${cx + k * 11},${y0 + 40} L${cx + k * 11},${y1}`, 'none', c, 1.8);
  s += ell(cx, y0 + 40, 48, 7, 'none', d, 2.5);
  s += ell(cx, y0 + 78, 48, 7, 'none', d, 1.5);
  // a little toy bird on the perch
  s += line(cx - 40, y1 - 34, cx + 40, y1 - 34, C.woodD, 3);
  s += anim('zolder-bird', path(`M${cx - 10},${y1 - 36} q-4,-18 10,-20 q8,-8 14,0 l8,2 l-8,3 q2,12 -10,15 Z`, C.ochreL, '#8a6416', 1.5) + circ(cx + 10, y1 - 54, 1.5, '#222'));
  s += rect(cx - 54, y1, 108, 12, c, d, 2) + ell(cx, y1 + 12, 54, 5, d);
  s += rect(cx + 6, y0 + 70, 26, 40, 'none', d, 2);
  return s;
}

function lantern(cx, top) {
  let s = line(cx, top, cx, top + 24, '#4a4a4a', 2);
  s += path(`M${cx - 16},${top + 50} Q${cx},${top + 14} ${cx + 16},${top + 50}`, 'none', '#4a4a4a', 2);
  s += path(`M${cx - 14},${top + 40} L${cx + 14},${top + 40} L${cx + 10},${top + 30} L${cx - 10},${top + 30} Z`, '#6b6458', '#3a352e', 1.5);
  s += path(`M${cx - 12},${top + 44} Q${cx - 22},${top + 66} ${cx - 12},${top + 86} L${cx + 12},${top + 86} Q${cx + 22},${top + 66} ${cx + 12},${top + 44} Z`, 'rgba(246,226,170,.55)', '#8a7a52', 1.5);
  s += line(cx - 12, top + 44, cx - 12, top + 86, '#4a4a4a', 2) + line(cx + 12, top + 44, cx + 12, top + 86, '#4a4a4a', 2);
  s += rect(cx - 16, top + 86, 32, 10, '#6b6458', '#3a352e', 1.5) + rect(cx - 3, top + 60, 6, 20, '#efe3c6');
  return s;
}

function driedFlowers(cx, top, len) {
  let s = line(cx, top, cx, top + len * 0.35, '#7a6a50', 1.5);
  s += path(`M${cx - 4},${top + len * 0.35} l8,0 l-1,8 l-6,0 Z`, C.ochre, '#8a6416', 1.5);
  for (let k = 0; k < 11; k++) {
    const a = -0.9 + (k / 10) * 1.8, L = len * rr(0.45, 0.65);
    const ex = cx + Math.sin(a) * L * 0.5, ey = top + len * 0.38 + Math.cos(a) * L;
    s += line(cx, top + len * 0.38, ex, ey, '#7f8a60', 1.6);
    const c = pick([C.roseL, C.rose, '#b6a3c4', C.ochreL, '#e8d9c0']);
    for (let j = 0; j < 4; j++) s += circ(ex + rr(-5, 5), ey + rr(-5, 5), rr(3, 5), c, dk(c), 1);
  }
  return s;
}

function suitcase(x, yb, w, h, col, t = 0.08, stickers = 2) {
  let s = box(x, yb, w, h, t, col, { sw: 2.5 });
  const sd = dk(col);
  s += rect(x + 4, yb - h + 4, w - 8, h - 8, 'none', shade(col, 0.18), 1.5, 'rx="6"');
  for (const sx of [x + w * 0.22, x + w * 0.72]) s += rect(sx, yb - h, 12, h, '#6b4a30', '#3a2416', 1.5) + rect(sx - 2, yb - h * 0.55, 16, 10, C.brass, '#7a5a1e', 1.5);
  s += path(`M${x + w / 2 - 20},${yb - h} q0,-14 20,-14 q20,0 20,14`, 'none', '#4f3220', 6);
  for (const [cx, cy] of [[x, yb - h], [x + w, yb - h], [x, yb], [x + w, yb]]) s += circ(cx, cy, 6, C.brass, '#7a5a1e', 1.5);
  for (let k = 0; k < stickers; k++) {
    const lx = x + rr(w * 0.32, w * 0.6), ly = yb - rr(h * 0.3, h * 0.75);
    if (rand() < 0.5) s += circ(lx, ly, h * 0.16, pick(['#e6d3a0', C.roseL, '#a9c4bf']), '#7a6a50', 1.2) + circ(lx, ly, h * 0.08, 'none', '#7a6a50', 1);
    else s += rect(lx - h * 0.18, ly - h * 0.1, h * 0.36, h * 0.2, pick(['#e6d3a0', C.roseL, '#a9c4bf']), '#7a6a50', 1.2, `transform="rotate(${f(rr(-15, 15))} ${f(lx)} ${f(ly)})"`);
  }
  return s;
}

function floorLamp(cx, yb, top, shadeCol) {
  let s = shadow(cx, yb + 2, 30, 6, 0.3);
  s += path(`M${cx - 26},${yb} Q${cx},${yb - 16} ${cx + 26},${yb} Z`, '#5a3b24', '#3a2416', 2);
  s += rect(cx - 3, top + 40, 6, yb - top - 46, C.brass, '#7a5a1e', 1.5);
  for (let y = top + 90; y < yb - 30; y += 70) s += ell(cx, y, 6, 3, C.brass, '#7a5a1e', 1.5);
  s += path(`M${cx - 30},${top} L${cx + 30},${top} L${cx + 52},${top + 56} L${cx - 52},${top + 56} Z`, shadeCol, dk(shadeCol), 2.5);
  s += path(`M${cx - 30},${top} L${cx + 30},${top}`, 'none', C.ochre, 4);
  for (let k = 0; k <= 20; k++) s += line(cx - 52 + k * 5.2, top + 56, cx - 52 + k * 5.2, top + 68, shade(shadeCol, -0.2), 1.6);
  s += path(`M${cx - 52},${top + 56} q13,8 26,0 t26,0 t26,0 t26,0`, 'none', C.ochre, 2.5);
  return s;
}

function tableLamp(cx, yb, shadeCol) {
  let s = shadow(cx + 3, yb + 1, 20, 4, 0.3);
  s += path(`M${cx - 12},${yb} Q${cx - 20},${yb - 22} ${cx - 8},${yb - 36} L${cx + 8},${yb - 36} Q${cx + 20},${yb - 22} ${cx + 12},${yb} Z`, C.tealL, C.tealD, 2);
  s += rect(cx - 2, yb - 52, 4, 16, C.brass);
  s += path(`M${cx - 16},${yb - 74} L${cx + 16},${yb - 74} L${cx + 28},${yb - 48} L${cx - 28},${yb - 48} Z`, shadeCol, dk(shadeCol), 2);
  return s;
}

function wallClock(cx, cy) {
  let s = rect(cx - 16, cy + 18, 32, 50, C.woodL, '#3a2416', 2) + rect(cx - 9, cy + 24, 18, 38, '#3e2818', '#2e1d12', 1);
  s += line(cx, cy + 24, cx, cy + 52, C.brass, 1.5) + circ(cx, cy + 54, 6, C.brass, '#7a5a1e', 1.5);
  s += circ(cx, cy, 24, C.woodL, '#3a2416', 2) + circ(cx, cy, 18, '#f1e6cc', '#8a7a52', 1.5);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; s += line(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, cx + Math.cos(a) * 16.5, cy + Math.sin(a) * 16.5, '#5a4a3a', 1.2); }
  s += line(cx, cy, cx + 7, cy - 8, '#2b211c', 2) + line(cx, cy, cx - 10, cy + 2, '#2b211c', 2);
  return s;
}

function wreath(cx, cy, r) {
  let s = circ(cx, cy, r, 'none', '#4f6a4a', r * 0.55);
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    s += ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.22, r * 0.1, pick(['#5d7a58', '#46613f', '#6f8a62']), null, 0, `transform="rotate(${f((a * 180) / Math.PI + 60)} ${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)})"`);
  }
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + 0.3; s += circ(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.5, '#b9584a', '#7a3328', 1); }
  s += path(`M${cx},${cy + r} l-14,-8 l0,16 Z M${cx},${cy + r} l14,-8 l0,16 Z M${cx - 3},${cy + r} l-8,22 M${cx + 3},${cy + r} l8,22`, '#a5524a', '#6e2e28', 2);
  return s;
}

function bauble(cx, cy, r, col) {
  return circ(cx, cy, r, col, dk(col), 1.5) + rect(cx - r * 0.25, cy - r - r * 0.3, r * 0.5, r * 0.35, C.brass, '#7a5a1e', 1) + circ(cx, cy, r, 'url(#zolder-shine)') +
    path(`M${cx - r * 0.85},${cy} q${r * 0.85},${r * 0.35} ${r * 1.7},0`, 'none', shade(col, 0.4), 1.4, 'opacity=".7"');
}

function xmasBack() {
  // inside of the open Christmas box: baubles, tinsel, a star. The front face is foreground.
  const x = 1292, yb = 996, w = 252, h = 122, t = 0.08;
  const fl = [x, yb - h], fr = [x + w, yb - h], B = (p) => tw(p, t);
  let s = shadow(x + w / 2, yb + 4, w * 0.6, 14, 0.35);
  s += poly([fl, [x, yb], B([x, yb]), B(fl)], shade('#a5524a', -0.25), '#5e2a24', 2);
  s += poly([fl, fr, B(fr), B(fl)], '#3a1c18', '#5e2a24', 2);
  s += poly([B(fl), B(fr), add(B(fr), [4, -46]), add(B(fl), [-4, -46])], '#b4625a', '#5e2a24', 2);
  s += poly([fr, B(fr), add(B(fr), [44, -30]), add(fr, [52, -22])], '#9a4a42', '#5e2a24', 2);
  // tinsel garland heaped and spilling
  s += path(`M${x + 6},${yb - h + 6} C${x + 40},${yb - h - 40} ${x + 90},${yb - h - 10} ${x + 130},${yb - h - 34} C${x + 170},${yb - h - 54} ${x + 220},${yb - h - 20} ${x + w - 4},${yb - h + 4}`, 'none', '#d8b65a', 14, 'stroke-dasharray="3 2" opacity=".9"');
  const cols = ['#b9584a', C.teal, C.ochre, C.roseL, '#c7c9cc', '#6a5a7a', '#d8b65a'];
  const spots = [[1318, 862, 15], [1348, 852, 17], [1382, 864, 13], [1410, 850, 12], [1476, 856, 16], [1506, 864, 14], [1530, 852, 12], [1336, 838, 11], [1494, 832, 13], [1460, 838, 10], [1372, 832, 12]];
  for (const [bx, by, r] of spots) s += bauble(bx, by, r, pick(cols));
  // a tin star topper
  s += path('M1520,820 l7,-20 l7,20 l20,0 l-16,12 l6,20 l-17,-12 l-17,12 l6,-20 l-16,-12 Z', '#d8b65a', '#8a6416', 2, 'transform="rotate(14 1527 830)"');
  return s;
}

function xmasFront() {
  const x = 1292, yb = 996, w = 252, h = 122;
  let s = rect(x, yb - h, w, h, '#a5524a', '#5e2a24', 3);
  for (let k = 0; k < 9; k++) {
    const sx = x + 20 + (k % 5) * 50 + (Math.floor(k / 5) % 2) * 25, sy = yb - h + 28 + Math.floor(k / 5) * 50;
    s += path(`M${sx},${sy - 8} l2.5,6 l6.5,0 l-5,4 l2,6.5 l-6,-4 l-6,4 l2,-6.5 l-5,-4 l6.5,0 Z`, '#e3c789', null, 0, 'opacity=".75"');
  }
  s += rect(x + 70, yb - h + 40, 110, 36, '#efe6cf', '#8a7a52', 1.5);
  s += path(`M${x + 82},${yb - h + 58} q8,-10 16,0 t16,0 t16,0 t16,0 t16,0`, 'none', '#5e2a24', 2.2);
  // the front flap, folded down over the front
  s += poly([[x, yb - h], [x + w, yb - h], [x + w + 8, yb - h + 34], [x - 8, yb - h + 34]], '#b4625a', '#5e2a24', 2.5);
  s += path(`M${x - 6},${yb - h + 30} L${x + w + 6},${yb - h + 30}`, 'none', '#d8b65a', 3, 'stroke-dasharray="6 5" opacity=".8"');
  // tinsel dangling over the flap
  s += path(`M${x + 190},${yb - h - 2} q10,30 -6,56 q-6,14 8,26`, 'none', '#d8b65a', 7, 'stroke-dasharray="3 2"');
  return s;
}

function cube(x, yb, sz, col, mark) {
  let s = box(x, yb, sz, sz, 0.035, col, { sw: 1.8 });
  const cx = x + sz / 2, cy = yb - sz / 2, m = shade(col, 0.55);
  if (mark === 'star') s += path(`M${cx},${cy - sz * 0.28} l${sz * 0.08},${sz * 0.18} l${sz * 0.2},0 l-${sz * 0.16},${sz * 0.12} l${sz * 0.06},${sz * 0.2} l-${sz * 0.18},-${sz * 0.12} l-${sz * 0.18},${sz * 0.12} l${sz * 0.06},-${sz * 0.2} l-${sz * 0.16},-${sz * 0.12} l${sz * 0.2},0 Z`, m);
  else if (mark === 'ring') s += circ(cx, cy, sz * 0.24, 'none', m, sz * 0.09);
  else if (mark === 'tri') s += path(`M${cx},${cy - sz * 0.26} l${sz * 0.26},${sz * 0.44} l-${sz * 0.52},0 Z`, m);
  else s += rect(cx - sz * 0.22, cy - sz * 0.22, sz * 0.44, sz * 0.44, m);
  return s;
}

function toyTrain(x, yb) {
  let s = shadow(x + 70, yb + 2, 80, 7, 0.3);
  s += rect(x, yb - 40, 66, 28, '#b9584a', '#6e2e28', 2) + rect(x + 40, yb - 66, 30, 54, '#b9584a', '#6e2e28', 2) + rect(x + 36, yb - 72, 38, 8, '#3f3a36', '#222', 1.5);
  s += rect(x + 10, yb - 60, 12, 20, '#3f3a36', '#222', 1.5) + path(`M${x + 6},${yb - 66} l20,0 l-4,6 l-12,0 Z`, '#3f3a36', '#222', 1.5);
  s += rect(x + 46, yb - 58, 18, 14, '#e9dcbc', '#6e2e28', 1.5);
  s += rect(x + 80, yb - 34, 64, 22, C.teal, C.tealD, 2) + line(x + 70, yb - 22, x + 80, yb - 22, '#555', 3);
  for (const wx of [x + 14, x + 52, x + 94, x + 130]) s += circ(wx, yb - 8, 10, '#3f3a36', '#222', 1.5) + circ(wx, yb - 8, 3, C.brass);
  for (let k = 0; k < 3; k++) s += circ(x + 92 + k * 18, yb - 40, 7, pick([C.ochre, C.rose, '#e9dcbc']), '#6b5a44', 1.2);
  return s;
}

function ball(cx, cy, r) {
  return shadow(cx + 4, cy + r * 0.9, r, r * 0.25, 0.3) + circ(cx, cy, r, '#e9dcbc', '#a8916c', 2) +
    path(`M${cx - r},${cy} q${r},${r * 0.5} ${r * 2},0`, 'none', '#b9584a', r * 0.28) + path(`M${cx - r * 0.3},${cy - r * 0.95} q${r * 0.7},${r * 0.9} ${r * 0.3},${r * 1.9}`, 'none', C.teal, r * 0.22) + circ(cx, cy, r, 'url(#zolder-shine)');
}

function duck(cx, yb) {
  let s = shadow(cx, yb + 2, 30, 5, 0.3);
  s += rect(cx - 28, yb - 16, 56, 8, C.woodL, '#3a2416', 1.5);
  for (const wx of [cx - 18, cx + 18]) s += circ(wx, yb - 6, 7, '#b9584a', '#6e2e28', 1.5);
  s += path(`M${cx - 26},${yb - 18} Q${cx - 30},${yb - 46} ${cx},${yb - 40} Q${cx + 8},${yb - 62} ${cx + 22},${yb - 52} L${cx + 34},${yb - 48} L${cx + 22},${yb - 44} Q${cx + 30},${yb - 20} ${cx},${yb - 18} Z`, '#e7c76a', '#8a6416', 2);
  s += circ(cx + 16, yb - 52, 2, '#222') + path(`M${cx - 14},${yb - 32} q10,-8 20,0`, 'none', '#8a6416', 1.6);
  s += line(cx + 28, yb - 14, cx + 56, yb + 10, '#d8c6a3', 2);
  return s;
}

function drum(cx, yb) {
  let s = cyl(cx, yb, 26, 30, '#b9584a', { ry: 8, top: '#efe2c8' });
  s += path(`M${cx - 26},${yb - 26} l13,22 l13,-22 l13,22 l13,-22`, 'none', '#e3c789', 2);
  s += line(cx + 4, yb - 38, cx + 40, yb - 62, C.woodL, 4) + circ(cx + 40, yb - 62, 4, C.cream, '#a8916c', 1);
  return s;
}

function slipper(cx, yb, col, rot) {
  const s = path(`M-30,0 Q-34,-16 -16,-18 L18,-16 Q34,-14 34,-2 Q30,6 -20,6 Q-30,6 -30,0 Z`, col, dk(col), 2) + path('M-4,-17 Q8,-26 22,-14', 'none', dk(col), 2) + ell(-14, -6, 9, 5, shade(col, 0.35));
  return g(`translate(${cx} ${yb}) rotate(${rot})`, s);
}

function hangingCoat(cx, top) {
  let s = circ(cx, top, 3, '#3a2416') + path(`M${cx - 18},${top + 14} L${cx},${top + 2} L${cx + 18},${top + 14}`, 'none', '#5a3b24', 3);
  s += path(`M${cx - 20},${top + 14} L${cx - 34},${top + 120} L${cx + 34},${top + 120} L${cx + 20},${top + 14} Z`, '#6a5a4a', '#3e342a', 2.5);
  s += path(`M${cx},${top + 14} L${cx - 6},${top + 40} L${cx},${top + 120} M${cx},${top + 14} L${cx + 8},${top + 38}`, 'none', '#3e342a', 2);
  for (let k = 0; k < 3; k++) s += circ(cx + 6, top + 56 + k * 20, 2.5, '#2b211c');
  s += path(`M${cx - 20},${top + 14} L${cx - 30},${top + 92} L${cx - 22},${top + 96} L${cx - 14},${top + 30} Z`, '#5e5040', '#3e342a', 2);
  s += path(`M${cx - 10},${top + 10} L${cx - 2},${top + 34} L${cx + 10},${top + 10} Z`, '#4f4436', '#3e342a', 1.5) + rect(cx - 33, top + 96, 66, 8, '#8b3f36', '#5e2a24', 1.5, 'opacity=".9"');
  return s;
}

function umbrella(x, yb) {
  return g(`rotate(-14 ${x} ${yb})`, path(`M${x - 14},${yb - 20} L${x},${yb - 150} L${x + 14},${yb - 20} Q${x},${yb - 10} ${x - 14},${yb - 20} Z`, '#3f5d6e', '#27394a', 2) +
    line(x, yb - 150, x, yb - 166, '#555', 2) + path(`M${x},${yb - 20} L${x},${yb} q0,10 -10,10 q-8,0 -8,-8`, 'none', C.woodD, 4));
}

function bottles(x, yb) {
  let s = '';
  const cs = ['#6f8a62', '#9fbcb3', '#8a5a36', '#b4694c'];
  for (let k = 0; k < 4; k++) {
    const bx = x + k * 18, h = rr(36, 54), c = cs[k];
    s += path(`M${bx - 7},${yb} L${bx - 7},${yb - h * 0.6} Q${bx - 7},${yb - h * 0.72} ${bx - 3},${yb - h * 0.78} L${bx - 3},${yb - h} L${bx + 3},${yb - h} L${bx + 3},${yb - h * 0.78} Q${bx + 7},${yb - h * 0.72} ${bx + 7},${yb - h * 0.6} L${bx + 7},${yb} Z`, c, dk(c), 1.5, 'opacity=".92"');
    s += line(bx - 3, yb - h * 0.55, bx - 3, yb - 6, '#fff', 1.5, 'opacity=".4"');
  }
  return s;
}

function paperRolls(cx, yb) {
  let s = '';
  for (let k = 0; k < 5; k++) {
    const a = -20 + k * 10, L = rr(70, 100), c = pick(['#e9dcbc', C.roseL, '#a9c4bf', '#e6d3a0']);
    s += g(`rotate(${a} ${cx + k * 8} ${yb})`, rect(cx + k * 8 - 6, yb - L, 12, L, c, dk(c), 1.5) + ell(cx + k * 8, yb - L, 6, 2.5, shade(c, 0.3), dk(c), 1));
  }
  return s;
}

// `twinkle(k)` (optional) returns a group key per bulb, or null to leave that bulb still. Each bulb in a
// group gets a soft glow + bright core that is INVISIBLE in the still image (group opacity 0) and only
// fades in through the `zolder-twinkle` animation — reduced-motion players see the unchanged drawing.
function stringLights(p0, p1, sag, n, fg = false, twinkle = null) {
  const [x0, y0] = p0, [x1, y1] = p1;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag;
  let s = path(`M${f(x0)},${f(y0)} Q${f(mx)},${f(my + sag)} ${f(x1)},${f(y1)}`, 'none', '#3c4a36', 2);
  const cs = ['#e3c35a', '#c9706a', '#7fa7a2', '#e9dcbc', '#d68f4a'];
  const glow = {};
  for (let k = 1; k < n; k++) {
    const t = k / n, u = 1 - t;
    const bx = u * u * x0 + 2 * u * t * mx + t * t * x1, by = u * u * y0 + 2 * u * t * (my + sag) + t * t * y1;
    const c = cs[k % cs.length];
    s += rect(bx - 2, by, 4, 4, '#3c4a36') + ell(bx, by + 9, 3.6, 6, c, dk(c), 1);
    if (!fg) s += circ(bx, by + 9, 8, c, null, 0, 'opacity=".15"');
    const key = twinkle ? twinkle(k) : null;
    if (key != null) glow[key] = (glow[key] || '') + circ(bx, by + 9, 9, shade(c, 0.35), null, 0, 'opacity=".45"') + circ(bx - 1, by + 7, 2.2, '#fffbe6', null, 0, 'opacity=".9"');
  }
  for (const key of Object.keys(glow)) s += anim(`zolder-twinkle zolder-twinkle-${key}`, glow[key], 'opacity="0"');
  return s;
}

function garland(p0, p1, sag, n) {
  // fir garland with baubles, draped along the near rafter (foreground framing)
  const [x0, y0] = p0, [x1, y1] = p1;
  let s = '';
  const pts2 = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 3) ** 2 * sag;
    pts2.push([x, y]);
  }
  for (const [x, y] of pts2) {
    for (let j = 0; j < 6; j++) {
      const a = rr(0, Math.PI * 2), r = rr(4, 14);
      s += ell(x + Math.cos(a) * r, y + Math.sin(a) * r, rr(8, 13), rr(3, 4.5), pick(['#46613f', '#5d7a58', '#3a5234', '#6f8a62']), null, 0, `transform="rotate(${f(rr(0, 180))} ${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)})"`);
    }
  }
  for (let k = 2; k < pts2.length; k += 4) s += bauble(pts2[k][0], pts2[k][1] + 14, 9, pick(['#b9584a', C.ochre, C.teal, C.roseL]));
  return s;
}


function rug(cx, cy, rx, ry) {
  let s = shadow(cx + 6, cy + 6, rx + 6, ry + 4, 0.25);
  const cols = [C.roseD, C.teal, C.ochre, C.cream, C.rose, C.tealL, C.ochreL, C.roseL, C.teal, C.cream];
  for (let k = 0; k < 10; k++) {
    const a = rx * (1 - k * 0.095), b = ry * (1 - k * 0.095);
    s += ell(cx, cy, a, b, cols[k], dk(cols[k]), 1.2);
    s += ell(cx, cy, a - 3, b - 1.5, 'none', shade(cols[k], 0.25), 1, 'stroke-dasharray="4 3" opacity=".7"');
  }
  for (const sx of [-1, 1]) for (let k = -4; k <= 4; k++) s += line(cx + sx * rx, cy + k * ry * 0.18, cx + sx * (rx + 14), cy + k * ry * 0.2, C.creamD, 2);
  return s;
}

function gramophone(x, yb) {
  let s = box(x, yb, 76, 32, 0.06, '#6b4a30', { sw: 2 });
  s += rect(x + 6, yb - 26, 64, 20, 'none', '#4f3220', 1.5) + circ(x + 70, yb - 16, 4, C.brass, '#7a5a1e', 1);
  s += ell(x + 38, yb - 36, 30, 6, '#2b211c', '#111', 1.5) + ell(x + 38, yb - 36, 8, 2, '#b9584a');
  s += path(`M${x + 62},${yb - 36} L${x + 66},${yb - 64} Q${x + 70},${yb - 84} ${x + 86},${yb - 96}`, 'none', '#8a6416', 6);
  s += path(`M${x + 62},${yb - 36} L${x + 66},${yb - 64} Q${x + 70},${yb - 84} ${x + 86},${yb - 96}`, 'none', C.brass, 3);
  s += path(`M${x + 80},${yb - 92} Q${x + 100},${yb - 108} ${x + 104},${yb - 146} Q${x + 136},${yb - 150} ${x + 150},${yb - 118} Q${x + 118},${yb - 112} ${x + 92},${yb - 86} Z`, C.ochreL, '#8a6416', 2.5);
  s += ell(x + 127, yb - 132, 25, 12, '#8a6416', '#6e4f16', 2, `transform="rotate(30 ${x + 127} ${yb - 132})"`);
  s += path(`M${x + 90},${yb - 92} Q${x + 112},${yb - 112} ${x + 116},${yb - 140}`, 'none', '#f0d68a', 2, 'opacity=".7"');
  return s;
}

function newspapers(x, yb) {
  let s = shadow(x + 50, yb + 2, 60, 7, 0.3), y = yb;
  for (let k = 0; k < 6; k++) {
    const h = rr(7, 10), dx = rr(-6, 6);
    s += rect(x + dx, y - h, 100, h, pick(['#e6dcc4', '#ddd2b6', '#efe6cf']), '#9a8c70', 1.3);
    y -= h;
  }
  s += rect(x - 6, y, 112, 6, '#efe6cf', '#9a8c70', 1.3, `transform="rotate(-4 ${x + 50} ${y})"`);
  for (let k = 0; k < 4; k++) s += line(x + 8, y + 1.5 + k * 1.2, x + 40 + k * 10, y + 1.5 + k * 1.2, '#7a7060', 0.6);
  s += line(x + 50, y, x + 50, yb, '#8a6a4a', 2) + path(`M${x + 50},${y} q-10,-10 -4,-14 q8,2 4,14 q10,-12 14,-6 q-4,8 -14,6`, 'none', '#8a6a4a', 1.6);
  return s;
}

function racket(cx, cy, rot) {
  let s = ell(0, 0, 26, 34, 'none', '#8a5a36', 6);
  for (let k = -3; k <= 3; k++) s += line(k * 7, -Math.sqrt(1 - (k * 7 / 26) ** 2) * 33, k * 7, Math.sqrt(1 - (k * 7 / 26) ** 2) * 33, '#e9dcbc', 1) + line(-Math.sqrt(1 - (k * 9 / 34) ** 2) * 25, k * 9, Math.sqrt(1 - (k * 9 / 34) ** 2) * 25, k * 9, '#e9dcbc', 1);
  s += ell(0, 0, 26, 34, 'none', '#5a3b24', 2) + path('M-6,32 L-5,78 L5,78 L6,32', '#8a5a36', '#4f3220', 2) + rect(-6, 64, 12, 18, '#6a5a4a', '#3e342a', 1.5);
  return circ(cx, cy - 40, 3, '#3a2416') + anim('zolder-racket', line(cx, cy - 40, cx, cy - 34, '#555', 1.5) + g(`translate(${cx} ${cy}) rotate(${rot})`, s));
}

function skates(cx, top) {
  let s = circ(cx, top, 3, '#3a2416') + path(`M${cx},${top} L${cx - 24},${top + 34} M${cx},${top} L${cx + 22},${top + 40}`, 'none', '#e9dcbc', 1.6);
  for (const [dx, dy, r] of [[-30, 34, -8], [18, 40, 10]]) {
    let k = path('M-14,-30 L8,-30 L10,0 Q26,2 28,12 L-16,12 Z', '#efe2c8', '#a8916c', 2) + path('M-20,20 L30,20 Q36,20 34,14', 'none', '#9aa0a6', 3) + line(-12, 12, -12, 20, '#9aa0a6', 2.5) + line(18, 12, 18, 20, '#9aa0a6', 2.5);
    for (let j = 0; j < 4; j++) k += line(-6, -24 + j * 7, 6, -22 + j * 7, '#a8916c', 1.2);
    s += g(`translate(${cx + dx} ${top + dy + 24}) rotate(${r})`, k);
  }
  return s;
}

function compact(cx, cy) {
  return circ(cx, cy, 9, C.brass, '#7a5a1e', 1.5) + circ(cx, cy, 5, '#e3c789', '#a7802b', 1) + rect(cx - 2, cy - 11, 4, 3, '#7a5a1e');
}


function kite(cx, cy, rot) {
  let k = poly([[0, -50], [32, -6], [0, 54], [-32, -6]], C.roseL, C.roseD, 2.5);
  k += poly([[0, -50], [32, -6], [0, -6]], C.tealL, null, 0) + poly([[0, -6], [-32, -6], [0, 54]], C.tealL, null, 0);
  k += line(0, -50, 0, 54, C.woodD, 2) + line(-32, -6, 32, -6, C.woodD, 2);
  // the tail flutters from where it is tied on (ANIMATION); same draw order as the still drawing
  let tail = path('M0,54 q-14,20 4,38 t-4,40 t6,40', 'none', '#e9dcbc', 1.6);
  for (const [tx, ty] of [[-2, 78], [2, 116], [0, 152]]) tail += path(`M${tx},${ty} l-9,-5 l0,10 Z M${tx},${ty} l9,-5 l0,10 Z`, pick([C.ochre, C.rose, C.teal]), '#6b5a44', 1);
  k += anim('zolder-tail', tail);
  return g(`translate(${cx} ${cy}) rotate(${rot})`, k);
}

function sled(cx, cy, rot) {
  let k = '';
  for (let j = 0; j < 4; j++) k += rect(-70, -26 + j * 13, 140, 10, pick([C.woodL, '#a8774c', '#9a6c44']), '#4f3220', 1.6);
  k += path('M-80,30 L70,30 Q92,30 92,10 Q92,-6 80,-6', 'none', '#7a2e28', 5) + path('M-80,36 L70,36', 'none', '#7a2e28', 3);
  for (const x of [-50, 0, 50]) k += line(x, 20, x, 30, '#7a2e28', 4);
  k += path('M80,-6 Q110,-30 70,-40', 'none', '#c9b48a', 2);
  return circ(cx + 70, cy - 46, 3, '#3a2416') + g(`translate(${cx} ${cy}) rotate(${rot})`, k);
}


function oldShoe(cx, yb, rot, col) {
  const k = path('M-34,0 L-34,-14 Q-34,-22 -24,-22 L-4,-22 Q4,-12 18,-12 Q34,-10 36,0 Z', col, dk(col), 2) +
    path('M-34,0 L36,0 L36,5 L-34,5 Z', '#2b211c') + path('M-8,-20 l10,4 M-12,-17 l10,4', 'none', '#e9dcbc', 1.5) + ell(-20, -18, 8, 3, shade(col, -0.5));
  return shadow(cx, yb + 4, 34, 5, 0.3) + g(`translate(${cx} ${yb}) rotate(${rot})`, k);
}

function floorScatter() {
  let s = '';
  const spots = [[560, 860, 640, 900], [950, 800, 1010, 860], [1000, 880, 1060, 930], [600, 960, 660, 995], [330, 975, 420, 998], [1190, 820, 1240, 870], [80, 860, 190, 900]];
  for (const [x0, y0, x1, y1] of spots) {
    for (let k = 0; k < 5; k++) {
      const x = rr(x0, x1), y = rr(y0, y1), r = rand();
      if (r < 0.35) s += circ(x, y, rr(3, 4.5), pick([C.tealL, C.roseL, C.ochreL, '#9fbcb3']), '#5a4a3a', 1) + circ(x - 1, y - 1, 1.2, '#fff', null, 0, 'opacity=".7"');
      else if (r < 0.65) s += circ(x, y, rr(3, 5), pick([C.cream, '#8a5a36', C.rose]), '#4a3626', 1) + circ(x - 1, y, 0.8, '#4a3626') + circ(x + 1, y, 0.8, '#4a3626');
      else if (r < 0.8) s += path(`M${f(x)},${f(y)} l${f(rr(10, 18))},${f(rr(-4, 4))}`, 'none', pick(['#c9b48a', '#e9dcbc', '#8a6a4a']), 1.5);
      else s += g(`rotate(${f(rr(-40, 40))} ${f(x)} ${f(y)})`, rect(x - 7, y - 9, 14, 18, '#f1e8d8', '#9a8c70', 1) + circ(x, y, 2.5, '#b9584a'));
    }
  }
  // a striped sock
  s += path('M1010,840 l0,-26 l12,0 l0,22 q12,0 14,8 q-2,8 -14,6 Z', C.cream, C.creamD, 1.8) + line(1010, 820, 1022, 820, C.rose, 3) + line(1010, 828, 1022, 828, C.teal, 3);
  return s;
}

// ---------------------------------------------------------------- hidden objects
const OBJ = {
  sleutel: `<g stroke="#6e4f16" stroke-width="3" stroke-linejoin="round">
    <path d="M-60,0 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0 Z M-51,0 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0 Z" fill="#c9a043" fill-rule="evenodd"/>
    <rect x="-26" y="-8" width="8" height="16" rx="2" fill="#d8b154"/>
    <path d="M-18,-5 L52,-5 L56,0 L52,5 L-18,5 Z" fill="#c9a043"/>
    <path d="M30,5 L30,24 L36,24 L36,16 L42,16 L42,26 L50,26 L50,5 Z" fill="#c9a043"/>
    <path d="M-14,-2 L46,-2" stroke="#f0d68a" stroke-width="2" fill="none"/></g>`,
  bril: `<g>
    <path d="M-48,-6 L-58,-12 L-60,-4 M48,-6 L58,-12 L60,-4" fill="none" stroke="#4a2e1c" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-25" cy="0" r="20" fill="#d9ecee" fill-opacity=".5" stroke="#4a2e1c" stroke-width="5"/>
    <circle cx="25" cy="0" r="20" fill="#d9ecee" fill-opacity=".5" stroke="#4a2e1c" stroke-width="5"/>
    <path d="M-6,-4 Q0,-12 6,-4" fill="none" stroke="#4a2e1c" stroke-width="4"/>
    <path d="M-36,-8 Q-30,-14 -22,-13 M14,-8 Q20,-14 28,-13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`,
  zakhorloge: `<g stroke-linejoin="round">
    <path d="M6,-46 C24,-58 40,-40 34,-24 C30,-12 44,-4 52,-14" fill="none" stroke="#a7802b" stroke-width="3" stroke-dasharray="4 2"/>
    <circle cx="0" cy="-44" r="7" fill="none" stroke="#a7802b" stroke-width="4"/>
    <rect x="-6" y="-40" width="12" height="9" rx="2" fill="#d4a640" stroke="#7a5a1a" stroke-width="2"/>
    <circle cx="0" cy="0" r="33" fill="#d4a640" stroke="#7a5a1a" stroke-width="3"/>
    <circle cx="0" cy="0" r="26" fill="#fbf3dc" stroke="#a7802b" stroke-width="2"/>
    <g stroke="#3a2a1a" stroke-width="2">${Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; const r1 = k % 3 ? 21 : 18; return `<line x1="${f(Math.cos(a) * r1)}" y1="${f(Math.sin(a) * r1)}" x2="${f(Math.cos(a) * 24)}" y2="${f(Math.sin(a) * 24)}"/>`; }).join('')}</g>
    <path d="M0,0 L0,-17 M0,0 L12,6" stroke="#1e1a16" stroke-width="3" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="3" fill="#1e1a16"/>
    <path d="M-20,-14 A24,24 0 0 1 -6,-23" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/></g>`,
  kaars: `<g stroke-linejoin="round">
    <ellipse cx="0" cy="44" rx="38" ry="11" fill="#c9a043" stroke="#7a5a1e" stroke-width="3"/>
    <path d="M36,40 a10,10 0 1,1 4,-14" fill="none" stroke="#7a5a1e" stroke-width="4"/>
    <path d="M-14,42 L-12,26 L12,26 L14,42 Z" fill="#d8b154" stroke="#7a5a1e" stroke-width="2.5"/>
    <rect x="-11" y="-36" width="22" height="64" fill="#f1e2c2" stroke="#b49a6c" stroke-width="2.5"/>
    <path d="M-11,-36 q4,6 6,18 q2,6 4,0 q1,-10 4,-14 L11,-36 Z" fill="#f8eed6" stroke="#b49a6c" stroke-width="1.5"/>
    <ellipse cx="0" cy="-36" rx="11" ry="3.5" fill="#f8eed6" stroke="#b49a6c" stroke-width="2"/>
    <path d="M0,-37 q2,-6 -1,-10" fill="none" stroke="#2b211c" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M0,-46 q8,-10 0,-22 q-8,12 0,22 Z" fill="#f6c75a" stroke="#d68f2a" stroke-width="1.5"/></g>`,
  teddybeer: `<g stroke="#5e3c1c" stroke-width="2.5" stroke-linejoin="round">
    <ellipse cx="-21" cy="38" rx="15" ry="13" fill="#a8743f"/><ellipse cx="21" cy="38" rx="15" ry="13" fill="#a8743f"/>
    <ellipse cx="-22" cy="41" rx="8" ry="7" fill="#d9b48a" stroke-width="1.5"/><ellipse cx="22" cy="41" rx="8" ry="7" fill="#d9b48a" stroke-width="1.5"/>
    <ellipse cx="0" cy="14" rx="27" ry="29" fill="#a8743f"/>
    <ellipse cx="0" cy="18" rx="15" ry="17" fill="#c4935e" stroke="none"/>
    <ellipse cx="-30" cy="10" rx="10" ry="18" fill="#a8743f" transform="rotate(25 -30 10)"/>
    <ellipse cx="30" cy="10" rx="10" ry="18" fill="#a8743f" transform="rotate(-25 30 10)"/>
    <circle cx="-19" cy="-43" r="10" fill="#a8743f"/><circle cx="19" cy="-43" r="10" fill="#a8743f"/>
    <circle cx="-19" cy="-43" r="5" fill="#d9b48a" stroke="none"/><circle cx="19" cy="-43" r="5" fill="#d9b48a" stroke="none"/>
    <circle cx="0" cy="-26" r="24" fill="#a8743f"/>
    <ellipse cx="0" cy="-18" rx="11" ry="8.5" fill="#d9b48a" stroke-width="1.5"/>
    <ellipse cx="0" cy="-22" rx="4.5" ry="3.2" fill="#2b1a10" stroke="none"/>
    <path d="M0,-19 L0,-15 M-4,-13 Q0,-10 4,-13" fill="none" stroke="#2b1a10" stroke-width="1.8"/>
    <circle cx="-9" cy="-32" r="3.2" fill="#1a110a" stroke="none"/><circle cx="9" cy="-32" r="3.2" fill="#1a110a" stroke="none"/>
    <path d="M-12,-2 l12,6 l-12,6 Z M12,-2 l-12,6 l12,6 Z" fill="#7fa7a2" stroke="#46706d" stroke-width="1.5"/></g>`,
  vlinder: `<g stroke="#3c4a48" stroke-width="2" stroke-linejoin="round">
    <path d="M-2,-4 C-20,-40 -56,-40 -50,-14 C-46,2 -22,4 -2,0 Z" fill="#7fa7a2"/>
    <path d="M2,-4 C20,-40 56,-40 50,-14 C46,2 22,4 2,0 Z" fill="#7fa7a2"/>
    <path d="M-2,2 C-30,4 -42,28 -26,36 C-14,40 -4,20 -2,6 Z" fill="#c98f8f"/>
    <path d="M2,2 C30,4 42,28 26,36 C14,40 4,20 2,6 Z" fill="#c98f8f"/>
    <circle cx="-34" cy="-20" r="6" fill="#efe0c4" stroke-width="1.2"/><circle cx="34" cy="-20" r="6" fill="#efe0c4" stroke-width="1.2"/>
    <circle cx="-22" cy="22" r="4" fill="#efe0c4" stroke-width="1"/><circle cx="22" cy="22" r="4" fill="#efe0c4" stroke-width="1"/>
    <path d="M-12,-14 C-24,-26 -36,-30 -44,-24 M12,-14 C24,-26 36,-30 44,-24" fill="none" stroke="#46706d" stroke-width="1.5"/>
    <ellipse cx="0" cy="4" rx="4" ry="20" fill="#3c3430"/>
    <path d="M-1,-15 Q-8,-34 -16,-40 M1,-15 Q8,-34 16,-40" fill="none" stroke="#3c3430" stroke-width="2"/>
    <circle cx="-16" cy="-40" r="2.5" fill="#3c3430"/><circle cx="16" cy="-40" r="2.5" fill="#3c3430"/></g>`,
  veer: `<g stroke-linejoin="round">
    <path d="M2,-60 C20,-40 22,8 6,50 L-2,50 C-18,8 -16,-40 2,-60 Z" fill="#f1e8d8" stroke="#a89878" stroke-width="2.5"/>
    <path d="M-14,-18 l8,4 M-15,2 l9,3 M-12,22 l8,2 M17,-24 l-8,5 M19,-4 l-9,4 M16,18 l-8,3" stroke="#a89878" stroke-width="2" fill="none"/>
    <path d="M2,-56 Q6,0 1,60" fill="none" stroke="#8a7656" stroke-width="2.5"/>
    <path d="M1,50 L0,62" stroke="#8a7656" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-6,30 q-8,4 -10,10 M8,32 q8,4 9,10" stroke="#d8ccb6" stroke-width="2" fill="none"/></g>`,
  schaar: `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M-4,-2 L58,-22 L56,-16 L2,4 Z" fill="#cfd4d8" stroke="#5b6168" stroke-width="2.5"/>
    <path d="M-4,2 L58,22 L56,16 L2,-4 Z" fill="#b9bfc4" stroke="#5b6168" stroke-width="2.5"/>
    <path d="M-4,-2 L-20,12" stroke="#5b6168" stroke-width="7"/><path d="M-4,2 L-20,-12" stroke="#5b6168" stroke-width="7"/>
    <ellipse cx="-34" cy="16" rx="15" ry="11" fill="none" stroke="#2f2a28" stroke-width="10"/>
    <ellipse cx="-34" cy="-16" rx="15" ry="11" fill="none" stroke="#2f2a28" stroke-width="10"/>
    <ellipse cx="-34" cy="16" rx="15" ry="11" fill="none" stroke="#b9584a" stroke-width="6"/>
    <ellipse cx="-34" cy="-16" rx="15" ry="11" fill="none" stroke="#b9584a" stroke-width="6"/>
    <circle cx="0" cy="0" r="4.5" fill="#8a9096" stroke="#3a3e44" stroke-width="2"/></g>`,
  trompet: `<g stroke="#7d5a14" stroke-width="2.5" stroke-linejoin="round">
    <path d="M-20,8 L-20,20 Q-20,28 -12,28 L26,28 Q34,28 34,20 L34,8" fill="none" stroke="#7d5a14" stroke-width="11"/>
    <path d="M-20,8 L-20,20 Q-20,28 -12,28 L26,28 Q34,28 34,20 L34,8" fill="none" stroke="#dcae45" stroke-width="6"/>
    <rect x="-52" y="-5" width="86" height="10" rx="3" fill="#dcae45"/>
    <path d="M32,-6 C44,-8 52,-22 60,-28 L60,28 C52,22 44,8 32,6 Z" fill="#dcae45"/>
    <ellipse cx="60" cy="0" rx="6" ry="28" fill="#a7802b"/>
    <ellipse cx="61" cy="0" rx="3" ry="22" fill="#5e4310" stroke="none"/>
    <rect x="-10" y="-20" width="8" height="32" fill="#e8c062"/><rect x="2" y="-20" width="8" height="32" fill="#e8c062"/><rect x="14" y="-20" width="8" height="32" fill="#e8c062"/>
    <ellipse cx="-6" cy="-22" rx="6" ry="3" fill="#f3dc9a"/><ellipse cx="6" cy="-22" rx="6" ry="3" fill="#f3dc9a"/><ellipse cx="18" cy="-22" rx="6" ry="3" fill="#f3dc9a"/>
    <path d="M-52,-4 L-62,-8 L-62,8 L-52,4 Z" fill="#e8c062"/>
    <path d="M-48,-2 L30,-2" stroke="#fbe7a8" stroke-width="2" fill="none"/></g>`,
  dobbelsteen: `<g stroke="#7d7360" stroke-width="2.5" stroke-linejoin="round">
    <path d="M-30,-12 L14,-12 L32,-30 L-12,-30 Z" fill="#fbf5e6"/>
    <path d="M14,-12 L32,-30 L32,14 L14,32 Z" fill="#d9cfb8"/>
    <rect x="-30" y="-12" width="44" height="44" fill="#f2ead6"/>
    <g fill="#2b2620" stroke="none">
      <circle cx="-20" cy="-2" r="4"/><circle cx="4" cy="-2" r="4"/><circle cx="-8" cy="10" r="4"/><circle cx="-20" cy="22" r="4"/><circle cx="4" cy="22" r="4"/>
      <ellipse cx="-12" cy="-26" rx="4" ry="2.2"/><ellipse cx="1" cy="-21" rx="4" ry="2.2"/><ellipse cx="14" cy="-16" rx="4" ry="2.2"/>
      <ellipse cx="19" cy="4" rx="2.5" ry="4"/><ellipse cx="27" cy="-6" rx="2.5" ry="4"/></g></g>`,
  tol: `<g stroke-linejoin="round">
    <rect x="-4" y="-56" width="8" height="22" rx="3" fill="#8a5a36" stroke="#4f3220" stroke-width="2"/>
    <path d="M-40,-24 C-40,-40 40,-40 40,-24 L6,40 Q0,48 -6,40 Z" fill="#c98f8f" stroke="#8e5552" stroke-width="2.5"/>
    <path d="M-34,-12 Q0,2 34,-12 L28,0 Q0,14 -28,0 Z" fill="#5d8885"/>
    <path d="M-20,12 Q0,22 20,12 L15,22 Q0,30 -15,22 Z" fill="#dcb064"/>
    <ellipse cx="0" cy="-28" rx="38" ry="9" fill="#e0b3ad" stroke="#8e5552" stroke-width="2"/>
    <path d="M-2,44 L0,56 L2,44" fill="#8a9096" stroke="#555" stroke-width="1.5"/></g>`,
  kroon: `<g stroke="#8a6416" stroke-width="2.5" stroke-linejoin="round">
    <path d="M-42,22 L-46,-22 L-24,2 L0,-36 L24,2 L46,-22 L42,22 Z" fill="#e0b13e"/>
    <rect x="-44" y="18" width="88" height="18" rx="3" fill="#d4a032"/>
    <circle cx="-46" cy="-25" r="5" fill="#f3d27a"/><circle cx="0" cy="-39" r="5.5" fill="#f3d27a"/><circle cx="46" cy="-25" r="5" fill="#f3d27a"/>
    <circle cx="-24" cy="27" r="4.5" fill="#b9584a" stroke-width="1.5"/><circle cx="0" cy="27" r="5" fill="#5d8885" stroke-width="1.5"/><circle cx="24" cy="27" r="4.5" fill="#b9584a" stroke-width="1.5"/>
    <path d="M0,-8 l6,8 l-6,8 l-6,-8 Z" fill="#7fa7a2" stroke-width="1.5"/>
    <path d="M-36,14 L-38,-8 M36,14 L38,-8" stroke="#f6dc8e" stroke-width="2"/></g>`,
  spin: `<g stroke-linecap="round" stroke-linejoin="round">
    <path d="M0,-62 L0,-12" stroke="#efe9dc" stroke-width="1.5" opacity=".85"/>
    <g fill="none" stroke="#2b211c" stroke-width="3.5">
      <path d="M-5,-10 L-24,-26 L-34,-10"/><path d="M-6,-6 L-30,-12 L-42,4"/><path d="M-6,-2 L-28,4 L-38,24"/><path d="M-5,2 L-20,16 L-24,36"/>
      <path d="M5,-10 L24,-26 L34,-10"/><path d="M6,-6 L30,-12 L42,4"/><path d="M6,-2 L28,4 L38,24"/><path d="M5,2 L20,16 L24,36"/></g>
    <circle cx="0" cy="-6" r="8" fill="#3a2e26" stroke="#140d09" stroke-width="2"/>
    <ellipse cx="0" cy="14" rx="13" ry="16" fill="#2b211c" stroke="#140d09" stroke-width="2"/>
    <path d="M0,4 l5,6 l-5,6 l-5,-6 Z M0,18 l4,4 l-4,4 l-4,-4 Z" fill="#8a6a4a"/>
    <circle cx="-3" cy="-9" r="1.6" fill="#fff"/><circle cx="3" cy="-9" r="1.6" fill="#fff"/></g>`,
  muis: `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M-30,12 C-46,20 -58,6 -50,-8 C-44,-18 -54,-30 -62,-26" fill="none" stroke="#c99a94" stroke-width="3"/>
    <path d="M-34,12 C-36,-10 -10,-22 12,-16 C26,-12 36,-6 46,4 C38,12 22,18 0,18 C-18,18 -32,18 -34,12 Z" fill="#8f8882" stroke="#4e4844" stroke-width="2.5"/>
    <ellipse cx="-10" cy="4" rx="14" ry="7" fill="#a59e98" stroke="none"/>
    <circle cx="18" cy="-18" r="10" fill="#8f8882" stroke="#4e4844" stroke-width="2.5"/>
    <circle cx="18" cy="-18" r="5.5" fill="#d9a6a0"/>
    <circle cx="32" cy="-4" r="3" fill="#1a1614"/><circle cx="33" cy="-5" r="1" fill="#fff"/>
    <circle cx="46" cy="4" r="3.5" fill="#c97a74"/>
    <path d="M44,2 L60,-4 M44,5 L60,6 M43,7 L56,14" stroke="#4e4844" stroke-width="1"/>
    <ellipse cx="-20" cy="19" rx="6" ry="3" fill="#d9a6a0"/><ellipse cx="20" cy="18" rx="6" ry="3" fill="#d9a6a0"/></g>`,
  kompas: `<g stroke-linejoin="round">
    <circle cx="0" cy="-40" r="7" fill="none" stroke="#7a5a1e" stroke-width="4"/>
    <rect x="-6" y="-37" width="12" height="7" fill="#c9a043" stroke="#7a5a1e" stroke-width="2"/>
    <circle cx="0" cy="0" r="34" fill="#c9a043" stroke="#7a5a1e" stroke-width="3"/>
    <circle cx="0" cy="0" r="27" fill="#f4ead2" stroke="#a7802b" stroke-width="2"/>
    <path d="M0,-24 L4,-4 L24,0 L4,4 L0,24 L-4,4 L-24,0 L-4,-4 Z" fill="#e2d4b2" stroke="#a7802b" stroke-width="1"/>
    <path d="M0,-21 L6,0 L-6,0 Z" fill="#c0392b" stroke="#7a2318" stroke-width="1.2"/>
    <path d="M0,21 L6,0 L-6,0 Z" fill="#f6f3ea" stroke="#6b6458" stroke-width="1.2"/>
    <circle cx="0" cy="0" r="3" fill="#7a5a1e"/>
    <path d="M-4,-29 L-4,-36 L4,-29 L4,-36" fill="none" stroke="#3a2a1a" stroke-width="0" />
    <path d="M-18,-14 A23,23 0 0 1 -4,-22" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/></g>`,
  harmonica: `<g stroke-linejoin="round">
    <rect x="-56" y="-17" width="112" height="34" rx="5" fill="#c5cacf" stroke="#4f555b" stroke-width="2.5"/>
    <rect x="-52" y="-13" width="104" height="10" rx="2" fill="#e3e7ea" stroke="#7d848a" stroke-width="1.5"/>
    <rect x="-56" y="-2" width="112" height="13" fill="#7a5233" stroke="#4f3220" stroke-width="2"/>
    ${Array.from({ length: 10 }, (_, k) => `<rect x="${-49 + k * 10}" y="1" width="6" height="7" fill="#2a1a10"/>`).join('')}
    <rect x="-52" y="11" width="104" height="5" fill="#aeb4ba"/>
    <circle cx="-48" cy="-8" r="2" fill="#7d848a"/><circle cx="48" cy="-8" r="2" fill="#7d848a"/>
    <path d="M-30,-8 q8,-4 16,0 t16,0 t16,0 t16,0" fill="none" stroke="#8d949a" stroke-width="1.2"/></g>`,
  // ---- round 2 (since 2026-12-23)
  // magnifying glass: brass rim, pale lens, turned wooden handle
  vergrootglas: `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M12,12 L48,48" stroke="#4f3220" stroke-width="14"/>
    <path d="M12,12 L48,48" stroke="#8a5a36" stroke-width="9"/>
    <path d="M24,24 L44,44" stroke="#a8774c" stroke-width="3"/>
    <path d="M8,8 L20,20" stroke="#7a5a1e" stroke-width="15"/><path d="M8,8 L20,20" stroke="#d8b154" stroke-width="10"/>
    <circle cx="-14" cy="-14" r="31" fill="#d9ecee" fill-opacity=".55" stroke="#7a5a1e" stroke-width="10"/>
    <circle cx="-14" cy="-14" r="31" fill="none" stroke="#d4a640" stroke-width="6"/>
    <path d="M-34,-20 A21,21 0 0 1 -20,-35" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>
    <path d="M-2,2 A20,20 0 0 0 6,-8" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5"/></g>`,
  // horseshoe (open end down), iron with a touch of rust and its nail holes
  hoefijzer: `<g stroke-linejoin="round">
    <path d="M-44,40 L-44,-2 A44,44 0 0 1 44,-2 L44,40 L26,40 L26,0 A26,26 0 0 0 -26,0 L-26,40 Z" fill="#857d76" stroke="#3f3a36" stroke-width="3"/>
    <path d="M-44,40 L-26,40 L-26,32 L-44,32 Z M44,40 L26,40 L26,32 L44,32 Z" fill="#6b635d" stroke="#3f3a36" stroke-width="2.5"/>
    <path d="M-38,-4 A38,38 0 0 1 -14,-36" fill="none" stroke="#b4aca4" stroke-width="3" stroke-linecap="round"/>
    <g fill="#2e2a27">${[-150, -125, -100, -80, -55, -30].map((a) => { const r = (a * Math.PI) / 180; return `<rect x="${f(Math.cos(r) * 35 - 2.5)}" y="${f(Math.sin(r) * 35 - 4)}" width="5" height="8" rx="1" transform="rotate(${a + 90} ${f(Math.cos(r) * 35)} ${f(Math.sin(r) * 35)})"/>`; }).join('')}
      <rect x="-37.5" y="10" width="5" height="8" rx="1"/><rect x="32.5" y="10" width="5" height="8" rx="1"/></g>
    <path d="M30,-24 q6,4 4,12 M-40,22 q4,2 2,8" fill="none" stroke="#a5643c" stroke-width="3" opacity=".6"/></g>`,
  // hourglass: two turned wooden plates, three posts, sand mostly run through
  zandloper: `<g stroke-linejoin="round">
    <path d="M-20,-44 C-20,-16 -4,-8 -3,0 C-4,8 -20,16 -20,44 L20,44 C20,16 4,8 3,0 C4,-8 20,-16 20,-44 Z" fill="#e6f1ef" fill-opacity=".7" stroke="#8a9a98" stroke-width="2"/>
    <path d="M-12,-26 C-8,-14 -3,-6 0,-2 C3,-6 8,-14 12,-26 Z" fill="#dcb064" stroke="#a7802b" stroke-width="1.5"/>
    <path d="M0,-2 L0,30" stroke="#dcb064" stroke-width="2"/>
    <path d="M-18,44 C-16,30 -6,24 0,24 C6,24 16,30 18,44 Z" fill="#dcb064" stroke="#a7802b" stroke-width="1.5"/>
    <path d="M-12,-36 C-12,-28 -9,-22 -7,-18" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
    <rect x="-29" y="-46" width="6" height="92" fill="#8a5a36" stroke="#4f3220" stroke-width="2"/>
    <rect x="23" y="-46" width="6" height="92" fill="#8a5a36" stroke="#4f3220" stroke-width="2"/>
    <rect x="-34" y="-56" width="68" height="11" rx="3" fill="#946a45" stroke="#4f3220" stroke-width="2.5"/>
    <rect x="-34" y="45" width="68" height="11" rx="3" fill="#946a45" stroke="#4f3220" stroke-width="2.5"/>
    <path d="M-30,-51 L30,-51 M-30,50 L30,50" stroke="#b48a5c" stroke-width="2"/></g>`,
  // an old camera: leatherette body, chrome top plate, big lens
  fototoestel: `<g stroke-linejoin="round">
    <path d="M-46,-24 C-52,-62 52,-62 46,-24" fill="none" stroke="#2a2522" stroke-width="5"/>
    <path d="M-46,-24 C-52,-62 52,-62 46,-24" fill="none" stroke="#5a4636" stroke-width="2.5"/>
    <rect x="-36" y="-44" width="24" height="14" rx="2" fill="#b9bfc4" stroke="#4f555b" stroke-width="2.5"/>
    <rect x="-30" y="-41" width="12" height="7" rx="1" fill="#3e5a66"/>
    <rect x="22" y="-40" width="12" height="8" rx="2" fill="#8a9096" stroke="#4f555b" stroke-width="2"/>
    <rect x="-50" y="-32" width="100" height="12" rx="4" fill="#c5cacf" stroke="#4f555b" stroke-width="2.5"/>
    <rect x="-50" y="-22" width="100" height="50" rx="6" fill="#3a3430" stroke="#1e1a17" stroke-width="2.5"/>
    <path d="M-44,-12 L-30,-12 M-44,-2 L-30,-2 M-44,8 L-30,8 M-44,18 L-30,18 M30,-12 L44,-12 M30,-2 L44,-2 M30,8 L44,8 M30,18 L44,18" stroke="#2a2522" stroke-width="2"/>
    <circle cx="0" cy="3" r="24" fill="#c5cacf" stroke="#4f555b" stroke-width="2.5"/>
    <circle cx="0" cy="3" r="17" fill="#2b3338" stroke="#4f555b" stroke-width="2"/>
    <circle cx="0" cy="3" r="9" fill="#4a6470"/>
    <path d="M-10,-6 A13,13 0 0 1 2,-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    <circle cx="38" cy="-12" r="3" fill="#c9a043" stroke="#7a5a1e" stroke-width="1"/></g>`,
};

// Round 2 (2026-12-23): every object got extra hiding places (`spots`) and four new objects joined.
// Spot 0 of the original sixteen is untouched (it keeps the old daily puzzles stable); everything added
// carries `since`, so the daily only starts using it from that day on.
const R2 = '2026-12-23';
const sp = (x, y, scale, rotate) => ({ x, y, scale, rotate, since: R2 });
const objects = [
  { id: 'spin', name: 'Spin', svg: OBJ.spin, x: 300, y: 392, scale: 0.55, rotate: 0,
    spots: [sp(60, 247, 0.4, 0), sp(1240, 262, 0.38, 0)] },
  { id: 'harmonica', name: 'Mondharmonica', svg: OBJ.harmonica, x: 640, y: 151, scale: 0.42, rotate: -4,
    spots: [sp(198, 922, 0.32, 4), sp(1500, 867, 0.3, -8)] },
  { id: 'sleutel', name: 'Sleutel', svg: OBJ.sleutel, x: 598, y: 401, scale: 0.42, rotate: -6,
    spots: [sp(650, 519, 0.34, 0), sp(1086, 154, 0.34, 3)] },
  { id: 'vlinder', name: 'Vlinder', svg: OBJ.vlinder, x: 1430, y: 236, scale: 0.55, rotate: 24,
    spots: [sp(372, 792, 0.4, -25), sp(1262, 604, 0.36, 15)] },
  { id: 'kompas', name: 'Kompas', svg: OBJ.kompas, x: 1548, y: 590, scale: 0.5, rotate: 0,
    spots: [sp(446, 812, 0.32, 10), sp(1198, 955, 0.3, 0)] },
  { id: 'kaars', name: 'Kaars', svg: OBJ.kaars, x: 200, y: 540, scale: 0.5, rotate: 0,
    spots: [sp(538, 348, 0.36, 0), sp(1488, 530, 0.34, 0)] },
  { id: 'bril', name: 'Bril', svg: OBJ.bril, x: 676, y: 738, scale: 0.46, rotate: -8,
    spots: [sp(560, 690, 0.34, 4), sp(347, 617, 0.3, -12)] },
  { id: 'zakhorloge', name: 'Zakhorloge', svg: OBJ.zakhorloge, x: 793, y: 374, scale: 0.4, rotate: -8,
    spots: [sp(1246, 924, 0.3, 6), sp(565, 578, 0.28, 0)] },
  { id: 'dobbelsteen', name: 'Dobbelsteen', svg: OBJ.dobbelsteen, x: 150, y: 944, scale: 0.6, rotate: 0,
    spots: [sp(1580, 948, 0.4, 0), sp(60, 836, 0.36, 0)] },
  { id: 'muis', name: 'Muis', svg: OBJ.muis, x: 252, y: 900, scale: 0.55, rotate: 0,
    spots: [sp(1090, 846, 0.38, 0), sp(226, 471, 0.32, 0)] },
  { id: 'tol', name: 'Tol', svg: OBJ.tol, x: 812, y: 900, scale: 0.55, rotate: -12,
    spots: [sp(1350, 856, 0.34, 0), sp(252, 975, 0.38, 75)] },
  { id: 'veer', name: 'Veer', svg: OBJ.veer, x: 842, y: 622, scale: 0.55, rotate: 38,
    spots: [sp(578, 760, 0.36, 30), sp(505, 800, 0.3, 70)] },
  { id: 'schaar', name: 'Schaar', svg: OBJ.schaar, x: 906, y: 712, scale: 0.56, rotate: 14,
    spots: [sp(608, 640, 0.32, 0), sp(318, 832, 0.3, -10)] },
  { id: 'trompet', name: 'Trompet', svg: OBJ.trompet, x: 1166, y: 612, scale: 0.55, rotate: -58,
    spots: [sp(112, 482, 0.4, -70), sp(1180, 146, 0.32, 0)] },
  { id: 'teddybeer', name: 'Teddybeer', svg: OBJ.teddybeer, x: 298, y: 668, scale: 0.55, rotate: -6,
    spots: [sp(465, 140, 0.36, 0), sp(497, 650, 0.34, 4)] },
  { id: 'kroon', name: 'Kroon', svg: OBJ.kroon, x: 1440, y: 846, scale: 0.46, rotate: 8,
    spots: [sp(572, 826, 0.3, -8), sp(640, 458, 0.3, 0)] },
  // ---- new in round 2: the whole object (spot 0 included) carries `since`
  { id: 'vergrootglas', name: 'Vergrootglas', svg: OBJ.vergrootglas, x: 702, y: 386, scale: 0.32, rotate: -18, since: R2,
    spots: [sp(1040, 930, 0.34, -20), sp(392, 982, 0.28, 30)] },
  { id: 'hoefijzer', name: 'Hoefijzer', svg: OBJ.hoefijzer, x: 800, y: 66, scale: 0.34, rotate: 0, since: R2,
    spots: [sp(652, 886, 0.34, -80), sp(1050, 700, 0.3, 0)] },
  { id: 'zandloper', name: 'Zandloper', svg: OBJ.zandloper, x: 832, y: 372, scale: 0.3, rotate: 0, since: R2,
    spots: [sp(690, 573, 0.28, 0), sp(960, 145, 0.26, 0)] },
  { id: 'fototoestel', name: 'Fototoestel', svg: OBJ.fototoestel, x: 336, y: 582, scale: 0.34, rotate: 0, since: R2,
    spots: [sp(600, 968, 0.32, -8)] },
];


// ---------------------------------------------------------------- round 2 (2026-12-23): extra clutter
// Decoys and occluders added for the extra hiding spots. None of this calls rand(): the scene's seeded
// sequence (book widths, dust motes…) stays exactly as before, so everything drawn earlier is unchanged.

// a wooden spool of thread — the same waisted silhouette as the hourglass
function spool(cx, yb, h, col) {
  const w = h * 0.62;
  return rect(cx - w / 2, yb - h * 0.16, w, h * 0.16, '#a8774c', '#4f3220', 1.4) + rect(cx - w * 0.36, yb - h * 0.86, w * 0.72, h * 0.7, col, dk(col), 1.4) +
    line(cx - w * 0.36, yb - h * 0.6, cx + w * 0.36, yb - h * 0.55, shade(col, 0.3), 1) + line(cx - w * 0.36, yb - h * 0.4, cx + w * 0.36, yb - h * 0.35, shade(col, 0.3), 1) +
    rect(cx - w / 2, yb - h, w, h * 0.16, '#a8774c', '#4f3220', 1.4);
}
// a red horseshoe magnet with silver poles — a U next to the real horseshoe's U
function magnet(cx, cy, rot, sc = 1) {
  const k = path('M-16,16 L-16,0 A16,16 0 0 1 16,0 L16,16 L8,16 L8,0 A8,8 0 0 0 -8,0 L-8,16 Z', '#b9584a', '#6e2e28', 1.6) +
    rect(-16, 16, 8, 6, '#c7c9cc', '#6b6458', 1.2) + rect(8, 16, 8, 6, '#c7c9cc', '#6b6458', 1.2);
  return g(`translate(${cx} ${cy}) rotate(${rot}) scale(${sc})`, k);
}
// a hand mirror lying face down: a rose enamel back on a brass handle — round-with-a-handle, like the
// magnifying glass, but plainly not one (no glass, no rim)
function handMirror(cx, cy, rot) {
  const k = path('M12,12 L30,30', 'none', '#6e4f16', 8) + path('M12,12 L30,30', 'none', C.brass, 4.5) +
    ell(-4, -4, 21, 17, C.rose, C.roseD, 2.2, 'transform="rotate(45 -4 -4)"') + ell(-4, -4, 14, 10.5, 'none', C.roseL, 1.6, 'transform="rotate(45 -4 -4)"') +
    circ(-4, -4, 3.2, C.roseL, C.roseD, 1) + [0, 72, 144, 216, 288].map((a) => circ(-4 + Math.cos((a * Math.PI) / 180) * 6, -4 + Math.sin((a * Math.PI) / 180) * 6, 2, C.cream, null, 0)).join('');
  return g(`translate(${cx} ${cy}) rotate(${rot})`, k);
}
// a small black tin box (cigar/film tin) — dark and boxy like the camera
function tin(x, yb, w, h, col) {
  return box(x, yb, w, h, 0.03, col, { sw: 1.6 }) + rect(x + 3, yb - h + 3, w - 6, 3, shade(col, 0.35), null, 0) + rect(x + w * 0.3, yb - h * 0.55, w * 0.4, h * 0.3, '#c9a043', '#7a5a1e', 1);
}

function round2Back() {
  let s = '';
  // the nail the horseshoe hangs from on the king post
  s += circ(800, 58, 2.4, '#2e1d12') + circ(799.4, 57.4, 0.8, '#8d6342');
  // spools on the bookcase shelves, between the books (hourglass decoys)
  s += spool(700, 466, 22, C.rose) + spool(532, 648, 20, C.teal) + spool(694, 526, 18, C.ochreL);
  // more spools tumbling out of the sewing basket
  s += g('rotate(80 968 784)', spool(968, 784, 20, C.roseL));
  // a horseshoe magnet among the old shoes, a hand mirror by the duck, a tin by the train
  s += magnet(632, 930, -30, 0.8);
  s += handMirror(1150, 968, 150);
  s += tin(626, 997, 28, 15, '#3a3430');
  return s;
}

// Foreground pieces that tuck some of the new spots partly out of sight.
function round2Front() {
  let s = '';
  // two old books lying on the tie beam (the teddy can sit behind them)
  s += bookFlat(436, 161, 58, 8, '#6a5a7a') + bookFlat(441, 153, 50, 5, '#4f6a4a');
  // the front flap of the open box of paper rolls, redrawn on top so a trumpet can sit down inside it
  s += poly([[64, 490], [182, 490], [185.5, 512.8], [60.5, 512.8]], shade(C.card[4], 0.08), dk(C.card[4]), 2);
  // a knitted scarf hanging from the coat hanger, a leaning book on two bookcase shelves
  s += path('M326,553 C318,570 314,600 312,630 L322,631 C324,602 328,574 334,556 Z', C.ochreL, '#8a6416', 1.8) +
    path('M317,575 l11,1 M315,592 l11,1 M314,609 l10,1', 'none', '#b8862e', 2) + path('M312,630 l-1,7 M316,631 l0,7 M320,631 l1,7', 'none', '#8a6416', 1.6);
  s += book(666, 526, 10, 46, '#8b3f36', -12) + book(648, 466, 10, 44, '#4f6a4a', -10);
  // a lace handkerchief slipping over the trunk's rim
  s += path('M352,806 Q376,796 398,801 L393,842 Q380,852 372,853 Q362,849 356,840 Z', '#e9dcc0', '#a8916c', 1.6) +
    path('M356,840 q4,6 8,2 q4,6 8,2 q4,6 8,2 q4,5 8,0 q4,4 6,-2', 'none', '#b8ab90', 1.2) + circ(375, 822, 5, 'none', '#d8ccb4', 1.2);
  // a sprig of fir and berries tucked into the wreath
  for (const [ex, ey, a] of [[1270, 618, 20], [1282, 612, -30], [1290, 620, 60], [1276, 626, -70]]) s += ell(ex, ey, 9, 3.4, '#46613f', null, 0, `transform="rotate(${a} ${ex} ${ey})"`);
  s += circ(1280, 619, 3.4, '#b9584a', '#7a3328', 1) + circ(1286, 624, 3, '#b9584a', '#7a3328', 1);
  // a second drumstick lying across the drum
  s += line(1170, 968, 1222, 944, C.woodL, 4) + circ(1222, 944, 4, C.cream, '#a8916c', 1);
  // a ribbon bow on the hatbox lid
  s += path('M1494,550 q-14,-10 -16,2 q4,9 16,-2 q12,-11 16,1 q-4,9 -16,-1 l-5,11 M1494,550 l6,10', C.rose, C.roseD, 1.6) + circ(1494, 550, 3, C.roseD);
  // the straw hat's teal ribbon tails hanging down over the trunk's edge
  s += path('M571,786 q6,14 -2,26 q-6,12 2,26 l-6,3 q-8,-14 -2,-28 q6,-12 0,-25 Z', C.teal, C.tealD, 1.6);
  // a woollen sock hung over the beam's edge on the right
  s += path('M1060,156 L1072,156 L1072,186 Q1078,192 1086,192 L1086,200 Q1066,202 1060,188 Z', '#9a8a74', '#5e5040', 1.8) + line(1060, 166, 1072, 166, C.roseD, 3) + line(1060, 174, 1072, 174, C.roseD, 3);
  // the twine round the newspaper stack, knotted on top
  s += path('M1050,937 L1050,994', 'none', '#8a6a4a', 2.2) + path('M1050,937 q-12,-10 -5,-15 q9,2 5,15 q12,-12 16,-6 q-4,9 -16,6 M1050,937 l-8,10 M1050,937 l9,9', 'none', '#8a6a4a', 2);
  // a second string of pearls slipping off the clothes in the trunk
  for (let k = 0; k < 9; k++) s += circ(424 + k * 6.2, 800 + Math.sin(k / 2.6) * 11 + k * 1.2, 3, '#f6f0e2', '#b8ab90', 1);
  return s;
}

// ---------------------------------------------------------------- assemble
function buildBackground() {
  let s = '';
  s += roof();
  s += backWall();
  s += windowRound();
  s += kneeWalls();
  s += floor();
  s += rafters();
  // hanging from the collar tie
  // ...and they all sway a little on their strings (ANIMATION; pivots in SWING below)
  s += anim('zolder-swing zolder-lantern', lantern(520, 201)) + anim('zolder-swing zolder-flowers-a', driedFlowers(700, 201, 110));
  s += anim('zolder-swing zolder-flowers-b', driedFlowers(904, 201, 96)) + anim('zolder-swing zolder-cage', birdcage(1092, 201));
  // the bulbs twinkle in four staggered sets (k mod 4), so neighbours never light up together
  s += stringLights([395, 196], [1205, 196], 30, 26, false, (k) => k % 4);
  // things lying on the tie beam (the harmonica hides among them)
  s += cyl(560, 160, 14, 18, '#7c8a8c', { ry: 4, stripes: '#5e6a6c' }) + rect(596, 146, 26, 14, '#9a6a3a', '#5a3b24', 1.5) + path('M680,160 q2,-16 14,-18 l14,0 q8,2 8,18 Z', '#5e4a3a', '#3a2a1e', 1.5) + cyl(740, 160, 10, 12, C.creamD, { ry: 3 });
  s += rect(1010, 140, 40, 20, '#6a5a7a', '#3e3448', 1.5) + cyl(1140, 160, 12, 22, C.teal, { ry: 3 });
  // cobwebs
  // Two webs tremble in the draught (ANIMATION). The left corner web and the round one stay still:
  // the spider (a hidden object) hangs from them, and nothing animated may cover it.
  s += cobweb(380, 522, 120, 180, 265, 0.42) + anim('zolder-web zolder-web-r', cobweb(1220, 522, 110, 275, 360, 0.4)) + anim('zolder-web zolder-web-t', cobweb(800, 124, 70, 20, 160, 0.35));
  s += cobweb(300, 330, 80, 0, 360, 0.38);
  // dried flowers on the right roof near the butterfly
  // (the 1500 bunch stays still: its blooms touch the butterfly's box)
  s += circ(1500, 158, 3, '#3a2416') + driedFlowers(1500, 158, 120) + circ(1336, 300, 3, '#3a2416') + anim('zolder-swing zolder-flowers-c', driedFlowers(1336, 300, 90));
  s += racket(150, 210, 12) + anim('zolder-swing zolder-skates', skates(340, 70)) + kite(560, 66, 18) + sled(1150, 86, -24);
  // left: rolled carpets, coat, clock, box stack
  s += carpetRoll(400, 664, 230, 18, '#8b3f36', '#c8963e', -6) + carpetRoll(438, 662, 200, 15, C.teal, C.roseL, -3) + carpetRoll(470, 660, 168, 13, C.ochre, '#8b3f36', 4);
  s += hangingCoat(330, 548);
  s += wallClock(262, 588);
  s += umbrella(300, 760);
  s += box(15, 868, 238, 168, 0.1, C.card[0], { tape: true, label: true });
  s += box(32, 696, 196, 126, 0.1, C.card[1], { tape: true, scribble: true });
  s += box(64, 566, 118, 76, 0.08, C.card[4], { open: true, contents: paperRolls(100, 520) });
  s += bottles(40, 568);
  s += box(250, 790, 92, 84, 0.08, C.card[2], { scribble: true });
  // bookcase + frames + stacks on the back wall
  s += bookcase();
  s += frame(1102, 672, 120, 150, -8, '#8a6040', 'land') + frame(1180, 670, 90, 120, -5, C.brass, 'port') + frame(1146, 680, 70, 60, -3, C.woodD, 'still') + frame(1060, 668, 80, 104, -10, '#b99a6e', 'back');
  s += wreath(1268, 590, 28);
  s += sheetChair();
  s += mannequin();
  s += tableLamp(704, 688, C.roseL);
  // floor lamp and suitcase stack on the right
  s += floorLamp(1300, 808, 450, C.rose);
  s += suitcase(1360, 822, 236, 84, '#8a5a3a', 0.08, 3);
  s += suitcase(1384, 732, 196, 70, C.teal, 0.08, 2);
  s += suitcase(1408, 656, 158, 58, C.rose, 0.08, 2);
  s += cyl(1464, 600, 40, 44, '#e6d3a0', { ry: 9, stripes: '#c98f8f' }) + ell(1464, 556, 44, 10, '#d8c6a3', '#9a8460', 2);
  s += tableLamp(1424, 556, C.tealL);
  // trunk (back half)
  s += trunkBack();
  // book stack (the glasses sit on top)
  let yy = 800;
  for (const [bw, bh, c, dx] of [[96, 16, '#8b3f36', 0], [86, 14, C.teal, 6], [90, 15, C.ochre, 2], [78, 13, '#6a5a7a', 10], [70, 14, '#4f6a4a', 6]]) { s += bookFlat(628 + dx, yy, bw, bh, c); yy -= bh; }
  s += shadow(676, 802, 56, 6, 0.3);
  s += sewingBasket();
  s += gramophone(726, 792);
  s += rug(870, 912, 210, 62);
  s += ball(690, 972, 24);
  s += newspapers(1000, 994);
  // left floor: toy blocks
  s += cube(26, 926, 44, '#b9584a', 'star') + cube(74, 930, 40, C.teal, 'ring') + cube(40, 882, 38, C.ochre, 'tri') + cube(196, 990, 46, '#6a5a7a', 'sq');
  s += cube(30, 996, 42, C.rose, 'ring') + cube(86, 986, 36, '#4f6a4a', 'star');
  s += slipper(282, 960, C.rose, -10);
  s += floorScatter();
  s += oldShoe(590, 884, -8, '#6b4a30') + oldShoe(612, 900, 6, '#6b4a30');
  s += trunkFront();
  s += toyTrain(432, 996);
  s += rockingHorse();
  s += drum(1198, 990) + duck(1100, 990);
  s += cyl(1250, 992, 34, 32, C.tealL, { ry: 9, stripes: C.cream }) + cyl(1246, 958, 26, 24, C.roseL, { ry: 7 });
  s += xmasBack();
  s += cube(1560, 1000, 40, C.teal, 'star');
  s += round2Back();
  return `<g>${s}</g>`;
}

// ---------------------------------------------------------------- ambient animation helpers
// Keep-out boxes around every hidden object at EVERY one of its spots, derived from objects[] (each is
// drawn within roughly ±60 units of its origin; 72 covers rotation). Used to keep the drifting dust clear
// of them: since round 2 added spots in and beside the beam (sill, bookcase top, newspapers, shoes) more
// mote cells split or stay still than before — the motes themselves are drawn exactly as they were.
const KEEP_OUT = objects.flatMap((o) => [o, ...(o.spots || [])].map((p) => { const h = 72 * (p.scale ?? o.scale ?? 1); return [p.x - h, p.y - h, p.x + h, p.y + h]; }));
const DRIFT = 12; // the largest offset any mote keyframe reaches (see zolder-mote-* in `style`)
const hitsObject = (b) => KEEP_OUT.some((k) => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]);

function moteGroups(motes) {
  let still = '', groups = '', n = 0;
  const boxOf = (ms) => ms.reduce((b, m) => [Math.min(b[0], m.x - m.r - DRIFT), Math.min(b[1], m.y - m.r - DRIFT), Math.max(b[2], m.x + m.r + DRIFT), Math.max(b[3], m.y + m.r + DRIFT)], [1e9, 1e9, -1e9, -1e9]);
  // a group whose box touches a keep-out is halved (alternately across/along the beam) up to twice;
  // whatever still touches one stays still
  const place = (ms, depth) => {
    if (!ms.length) return;
    if (!hitsObject(boxOf(ms))) {
      const v = 'abc'[n % 3];
      groups += anim(`zolder-mote zolder-mote-${v} zolder-mote-${n % 7}`, ms.map((m) => m.svg).join(''));
      n++;
      return;
    }
    if (depth >= 2 || ms.length < 2) { still += ms.map((m) => m.svg).join(''); return; }
    const by = depth % 2 ? 'y' : 'x';
    const sorted = [...ms].sort((a, b) => a[by] - b[by]);
    const h = Math.ceil(sorted.length / 2);
    place(sorted.slice(0, h), depth + 1);
    place(sorted.slice(h), depth + 1);
  };
  // cells: 5 bands down the beam × 3 lanes across it (→ ~22 groups holding ~116 of the 150 motes)
  const cells = {};
  for (const m of motes) {
    const key = Math.min(4, Math.floor((m.y - 290) / 140)) * 3 + Math.min(2, Math.floor(m.u * 3));
    (cells[key] = cells[key] || []).push(m);
  }
  for (const key of Object.keys(cells).sort((a, b) => a - b)) place(cells[key], 0);
  return still + groups;
}

// A few brighter glints that catch the light now and then: 8 tiny clusters of 3, drawn from their OWN
// seeded generator (so the scene's rand() sequence — and with it the still image — is untouched),
// invisible at rest (opacity 0) and only faded in by `zolder-glint`. A cluster is placed only where
// its whole drift box (GLINT_DRIFT) stays inside the beam band and clear of every keep-out.
const GLINT_DRIFT = 18;
function glintGroups() {
  const gr = mulberry32(20261221);
  let s = '', n = 0;
  for (let tries = 0; n < 8 && tries < 400; tries++) {
    const v = 0.08 + gr() * 0.88, y = 290 + v * 700;
    const xl = 738 + (650 - 738) * v, xr = 866 + (1090 - 866) * v;
    const cx = xl + 30 + (xr - xl - 60) * gr();
    const pts3 = [0, 1, 2].map(() => [cx + (gr() - 0.5) * 70, y + (gr() - 0.5) * 70]);
    const b = pts3.reduce((a, [x, yy]) => [Math.min(a[0], x - 4 - GLINT_DRIFT), Math.min(a[1], yy - 4 - GLINT_DRIFT), Math.max(a[2], x + 4 + GLINT_DRIFT), Math.max(a[3], yy + 4 + GLINT_DRIFT)], [1e9, 1e9, -1e9, -1e9]);
    if (hitsObject(b)) continue;
    const inner = pts3.map(([x, yy], j) => circ(x, yy, 4.4 - j * 0.7, 'url(#zolder-mote)') + circ(x, yy, 1.2, '#fff')).join('');
    s += anim(`zolder-glint zolder-glint-${n}`, inner, 'opacity="0"');
    n++;
  }
  return s;
}

// The light "breathes": a bloom on the window pane and two soft bands further down the beam brighten
// and dim in turn, as if thin clouds pass the sun. Each piece is cut to a stretch of the beam where no
// hidden object sits at ANY of its spots (the pane above the pocket watch; y 408–580, which starts just
// under the magnifying glass on the bookcase; y 760–856), and all are invisible in the still image
// (opacity 0) — only the animation fades them in.
function beamBreath() {
  const L = (y) => 738 + ((650 - 738) * (y - 268)) / 732, R = (y) => 866 + ((1090 - 866) * (y - 326)) / 674;
  const slice = (y0, y1) => poly([[L(y0), y0], [R(y0), y0], [R(y1), y1], [L(y1), y1]], 'url(#zolder-breath)');
  let s = anim('zolder-breath zolder-breath-0', path('M746.4,345 A70,70 0 1 1 853.6,345 Z', '#fff6d6', null, 0, 'opacity=".3"'), 'opacity="0"');
  s += anim('zolder-breath zolder-breath-1', slice(408, 580), 'opacity="0"');
  s += anim('zolder-breath zolder-breath-2', slice(760, 856), 'opacity="0"');
  return s;
}

function buildForeground() {
  let s = '';
  // the Christmas box front (the crown sits inside it)
  s += xmasFront();
  // tinsel strand dangling across a corner of the crown
  s += path('M1470,822 q-4,22 8,40 q8,12 -2,30', 'none', '#d8b65a', 6, 'stroke-dasharray="3 2"');
  // a yarn ball in front of the mouse's back, a fallen block over the die's corner
  s += circ(222, 908, 13, C.roseL, C.roseD, 2) + path('M212,902 q10,6 20,0 M211,910 q11,6 22,0 M218,896 q6,12 0,24', 'none', C.roseD, 1.2);
  s += g('rotate(-14 176 962)', box(160, 976, 30, 30, 0.03, C.teal, { sw: 1.6, shadow: false }) + circ(175, 961, 6, 'none', shade(C.teal, 0.55), 3));
  // a bottle in front of the candlestick's dish
  s += path('M224,574 L224,548 Q224,542 228,538 L228,526 L234,526 L234,538 Q238,542 238,548 L238,574 Z', '#6f8a62', '#3f5236', 1.5, 'opacity=".95"') + line(228, 550, 228, 570, '#fff', 1.5, 'opacity=".4"');
  // a rolled poster leaning in front of the teddy on the box
  s += g('rotate(14 270 708)', rect(262, 618, 16, 92, '#e6d3a0', '#9a8460', 1.8) + ell(270, 618, 8, 3, '#f3e6c2', '#9a8460', 1.2) + line(262, 650, 278, 650, C.roseD, 3));
  // tape measure ribbon from the basket, across the scissors' blades
  s += path('M864,744 q10,-30 24,-22 q10,6 12,24', 'none', '#9a7a20', 7) + path('M864,744 q10,-30 24,-22 q10,6 12,24', 'none', '#e3c35a', 5);
  // a thread of web over the spider, a second web in the top-right corner over the butterfly
  s += cobweb(1600, 120, 230, 90, 180, 0.32);
  // fir garland draped along the nearest left rafter, string lights on the right one
  s += round2Front();
  s += garland([0, 250], [300, -10], 24, 26);
  // Its bulbs twinkle too, but in two separate runs either side of the butterfly: each animated group's
  // box must stay clear of every hidden object, so bulb 6 (just above the butterfly) never lights up.
  s += stringLights([1600, 300], [1300, -10], 18, 14, true, (k) => (k === 6 ? null : (k < 6 ? 'lo' : 'hi') + (k % 2)));
  // light beam from the round window, dust motes, a few brighter rays
  s += poly([[738, 268], [866, 326], [1090, 1000], [650, 1000]], 'url(#zolder-beam)');
  s += poly([[770, 280], [790, 288], [900, 1000], [840, 1000]], 'url(#zolder-ray)') + poly([[820, 300], [836, 308], [1010, 1000], [970, 1000]], 'url(#zolder-ray)');
  s += beamBreath();
  // Dust motes. Generated exactly as before (same rand() calls, same order, same markup per mote) — only
  // the grouping is new: motes are bucketed into small cells of the beam and each cell that is clear of
  // every hidden object drifts and twinkles as ONE group (ANIMATION). Motes in cells near an object stay
  // still, so the scene keeps ~150 motes but only a couple of dozen animated elements.
  const motes = [];
  for (let k = 0; k < 150; k++) {
    const v = rand();
    const y = 290 + v * 700;
    const xl = 738 + (650 - 738) * v, xr = 866 + (1090 - 866) * v;
    const u = rand(), x = xl + (xr - xl) * u;
    const r = rr(0.8, 2.6);
    motes.push({ x, y, u, r, svg: circ(x, y, r, 'url(#zolder-mote)', null, 0, `opacity="${f(rr(0.35, 0.95))}"`) });
  }
  s += moteGroups(motes) + glintGroups();
  s += rect(0, 0, 1600, 1000, 'url(#zolder-vignette)');
  return `<g>${s}</g>`;
}

// ---------------------------------------------------------------- ambient animation (CSS)
// Contract: transform/opacity only, every selector/keyframe prefixed `zolder-`, all of it inside the
// reduced-motion query, nothing in objects[] animated and no animated box over a hidden object (the
// wrappers above say why each one is clear). The still image is the drawing exactly as before: every
// added glow sits at opacity 0 and only the animation fades it in.
// Pendulum pivots in user units (transform-box: view-box) — the nail or string each thing hangs from.
// The kite tail's pivot is in the kite's own coordinates (its tie-on point), since it lives inside it.
const SWING = {
  lantern: [520, 201, 2.2, 6.4, 0], 'flowers-a': [700, 201, 1.6, 7.6, -2.1], 'flowers-b': [904, 201, 1.8, 6.9, -4.4],
  'flowers-c': [1336, 300, 2, 8.3, -1.3], cage: [1092, 201, 1, 9.2, -3.2], skates: [340, 70, 1.4, 7.1, -5.5],
};
const rule = (sel, body) => `${sel}{${body}}`;
const style = `@media (prefers-reduced-motion: no-preference){
${Object.entries(SWING).map(([k, [x, y, deg, dur, del]]) =>
    rule(`.zolder-${k}`, `transform-box:view-box;transform-origin:${x}px ${y}px;animation:zolder-swing-${k} ${dur}s ease-in-out ${del}s infinite alternate`) +
    `@keyframes zolder-swing-${k}{from{transform:rotate(${-deg}deg)}to{transform:rotate(${deg}deg)}}`).join('\n')}
${rule('.zolder-racket', 'transform-box:view-box;transform-origin:150px 170px;animation:zolder-racket 8.8s ease-in-out -2.7s infinite alternate')}
@keyframes zolder-racket{from{transform:rotate(-1.2deg)}to{transform:rotate(1.4deg)}}
${rule('.zolder-tail', 'transform-box:view-box;transform-origin:0px 54px;animation:zolder-tail 3.4s ease-in-out infinite')}
@keyframes zolder-tail{0%,100%{transform:rotate(0deg)}22%{transform:rotate(4deg)}48%{transform:rotate(-2.5deg)}74%{transform:rotate(3deg)}}
${rule('.zolder-bird', 'transform-box:fill-box;transform-origin:50% 100%;animation:zolder-bird 5.2s ease-in-out -1.1s infinite')}
@keyframes zolder-bird{0%,40%,100%{transform:translateY(0) rotate(0deg)}46%{transform:translateY(-2.5px) rotate(-5deg)}52%{transform:translateY(0) rotate(0deg)}58%{transform:translateY(-1.5px) rotate(-3deg)}64%{transform:translateY(0) rotate(0deg)}82%{transform:translateY(0) rotate(4deg)}}
.zolder-web{transform-box:view-box;animation:zolder-web 5.8s ease-in-out infinite}
.zolder-web-r{transform-origin:1220px 522px;animation-delay:-1.7s}
.zolder-web-t{transform-origin:800px 124px;animation-duration:7.3s;animation-delay:-4.2s}
@keyframes zolder-web{0%,100%{transform:rotate(0deg) scale(1)}30%{transform:rotate(.7deg) scale(1.008)}55%{transform:rotate(-.4deg) scale(.995)}80%{transform:rotate(.3deg) scale(1.004)}}
.zolder-cloud{animation:zolder-cloud 22s ease-in-out infinite alternate}
.zolder-cloud-b{animation-duration:17s;animation-delay:-9s}
@keyframes zolder-cloud{from{transform:translateX(-12px)}to{transform:translateX(14px)}}
.zolder-twinkle{animation:zolder-twinkle 4.6s ease-in-out infinite}
.zolder-twinkle-0{animation-delay:-.4s}.zolder-twinkle-1{animation-duration:5.3s;animation-delay:-2.1s}
.zolder-twinkle-2{animation-duration:3.9s;animation-delay:-3.3s}.zolder-twinkle-3{animation-duration:6.1s;animation-delay:-1.2s}
.zolder-twinkle-lo0{animation-duration:5.6s;animation-delay:-3.8s}.zolder-twinkle-lo1{animation-duration:4.2s;animation-delay:-.9s}
.zolder-twinkle-hi0{animation-duration:4.9s;animation-delay:-2.6s}.zolder-twinkle-hi1{animation-duration:6.4s;animation-delay:-4.7s}
@keyframes zolder-twinkle{0%,100%{opacity:0}18%{opacity:0}42%{opacity:1}58%{opacity:.85}82%{opacity:0}}
.zolder-breath{animation:zolder-breath 9s ease-in-out infinite}
.zolder-breath-1{animation-delay:.9s}.zolder-breath-2{animation-delay:1.8s}
@keyframes zolder-breath{0%,100%{opacity:0}45%{opacity:1}60%{opacity:.9}}
.zolder-glint{animation:zolder-glint 7s ease-in-out infinite}
${Array.from({ length: 8 }, (_, k) => `.zolder-glint-${k}{animation-duration:${(6 + ((k * 7) % 5) * 0.9).toFixed(1)}s;animation-delay:${(-k * 1.7).toFixed(1)}s}`).join('')}
@keyframes zolder-glint{0%,15%{opacity:0;transform:translate(0,0)}40%{opacity:1;transform:translate(5px,-7px)}55%{opacity:.7;transform:translate(8px,-10px)}75%,100%{opacity:0;transform:translate(12px,-16px)}}
.zolder-mote{animation:zolder-mote-a 11s ease-in-out infinite}
.zolder-mote-b{animation-name:zolder-mote-b}.zolder-mote-c{animation-name:zolder-mote-c}
.zolder-mote-0{animation-duration:10.5s;animation-delay:-1.3s}.zolder-mote-1{animation-duration:13s;animation-delay:-6.2s}
.zolder-mote-2{animation-duration:9.2s;animation-delay:-3.7s}.zolder-mote-3{animation-duration:14.4s;animation-delay:-9.1s}
.zolder-mote-4{animation-duration:11.8s;animation-delay:-4.6s}.zolder-mote-5{animation-duration:12.6s;animation-delay:-.6s}
.zolder-mote-6{animation-duration:10.1s;animation-delay:-7.8s}
@keyframes zolder-mote-a{0%,100%{transform:translate(0,0);opacity:1}20%{transform:translate(4px,-6px);opacity:.5}45%{transform:translate(9px,-11px);opacity:1}70%{transform:translate(3px,-5px);opacity:.65}85%{transform:translate(-3px,2px);opacity:.9}}
@keyframes zolder-mote-b{0%,100%{transform:translate(0,0);opacity:.85}25%{transform:translate(-6px,-4px);opacity:1}50%{transform:translate(-10px,-12px);opacity:.45}75%{transform:translate(-2px,-7px);opacity:1}}
@keyframes zolder-mote-c{0%,100%{transform:translate(0,0);opacity:1}30%{transform:translate(6px,5px);opacity:.55}55%{transform:translate(2px,-9px);opacity:.95}80%{transform:translate(-7px,-3px);opacity:.6}}
}`;

export default {
  id: ID,
  title: 'De Zolder',
  subtitle: 'Stoffige schatten onder de dakpannen',
  thumbColor: '#c8963e',
  width: 1600,
  height: 1000,
  defs,
  background: buildBackground(),
  foreground: buildForeground(),
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 690, y: 143, scale: 0.55, rotate: 0, flip: false },
    { x: 140, y: 553, scale: 0.55, rotate: 0, flip: false },
    { x: 1240, y: 676, scale: 0.52, rotate: 0, flip: true },
  ] },
  style,
};
