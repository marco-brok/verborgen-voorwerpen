// De Speelgoedwinkel — Mevrouw Tol's old-fashioned toy shop, a few days before Christmas: a snowy
// street in the big window, one small window standing open (the story needs it), shelves crammed to the
// ceiling, a brass till on the counter, a dolls' house with its front off, a rocking horse, the
// gift-wrapping table and a wooden railway running round the floor.
//
// Front-on view: back wall from the beam (y 46) to the floor line (y 700), planks receding below it.
// All randomness comes from a SEEDED PRNG so every load is identical.
//
// The camouflage is the stock itself. Nothing in the background may be a second instance of a hidden
// kind: toy wheels are plain discs (never toothed), boxes carry no puzzle pieces or dots, no doll wears
// glasses or a crown, there is no other bird, boat, key, bell, marble, mouse or spinning top.

const ID = 'speelgoedwinkel';

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261226);
const rr = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const f = (n) => Math.round(n * 10) / 10;

function shade(h, k) {
  const n = parseInt(h.slice(1), 16);
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0'))
    .join('');
}
const dk = (h) => shade(h, -0.42);

const st = (s, w) => (s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : '');
const ex_ = (ex) => (ex ? ' ' + ex : '');
const rect = (x, y, w, h, fill, s, sw = 2, ex = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}"${st(s, sw)}${ex_(ex)}/>`;
const rrect = (x, y, w, h, r, fill, s, sw = 2, ex = '') => rect(x, y, w, h, fill, s, sw, `rx="${r}"${ex_(ex)}`);
const ell = (cx, cy, rx, ry, fill, s, sw = 2, ex = '') =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${st(s, sw)}${ex_(ex)}/>`;
const circ = (cx, cy, r, fill, s, sw = 2, ex = '') => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${st(s, sw)}${ex_(ex)}/>`;
const path = (d, fill, s, sw = 2, ex = '') => `<path d="${d}" fill="${fill}"${st(s, sw)}${ex_(ex)}/>`;
const line = (x1, y1, x2, y2, s, sw = 2, ex = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"${st(s, sw)}${ex_(ex)}/>`;
const poly = (p, fill, s, sw = 2, ex = '') => `<polygon points="${p.map((q) => `${f(q[0])},${f(q[1])}`).join(' ')}" fill="${fill}"${st(s, sw)}${ex_(ex)}/>`;
const g = (tr, inner, ex = '') => `<g${tr ? ` transform="${tr}"` : ''}${ex_(ex)}>${inner}</g>`;
const anim = (cls, inner, ex = '') => `<g class="${cls}"${ex_(ex)}>${inner}</g>`;
const shadow = (cx, cy, rx, ry, op = 0.25) => ell(cx, cy, rx, ry, '#2a170c', null, 0, `opacity="${op}"`);
const star = (cx, cy, r, fill, s, sw = 1.2) =>
  poly(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }), fill, s, sw);

const C = {
  wood: '#b98652', woodL: '#d6a96f', woodD: '#7d5432', woodDD: '#4e3220', back: '#6b4730',
  red: '#cf4a36', teal: '#2f8b86', tealL: '#6db9ae', mustard: '#dfa82f', cream: '#f2e6c8', creamD: '#d9c69a',
  blue: '#46729c', green: '#5e8a4a', pink: '#e5938a', brass: '#d3a94a', copper: '#c07a42', tin: '#aeb8bc', dark: '#34281f',
};
const TOY = [C.red, C.teal, C.mustard, C.cream, C.blue, C.green, C.red, C.teal, C.mustard, C.pink, C.woodL, C.copper];

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="${ID}-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c49a"/><stop offset="1" stop-color="#efdfb8"/></linearGradient>
<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f5d83"/><stop offset="1" stop-color="#a9bfd3"/></linearGradient>
<linearGradient id="${ID}-floorfade" gradientUnits="userSpaceOnUse" x1="0" y1="700" x2="0" y2="1000"><stop offset="0" stop-color="#241206" stop-opacity=".45"/><stop offset=".3" stop-color="#241206" stop-opacity=".05"/><stop offset="1" stop-color="#241206" stop-opacity=".18"/></linearGradient>
<radialGradient id="${ID}-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a6" stop-opacity=".75"/><stop offset=".55" stop-color="#ffd676" stop-opacity=".24"/><stop offset="1" stop-color="#ffd676" stop-opacity="0"/></radialGradient>
<radialGradient id="${ID}-vignette" cx="800" cy="520" r="1030" gradientUnits="userSpaceOnUse"><stop offset=".56" stop-color="#1c0e05" stop-opacity="0"/><stop offset="1" stop-color="#1c0e05" stop-opacity=".46"/></radialGradient>
<clipPath id="${ID}-bigwin"><rect x="62" y="112" width="316" height="340"/></clipPath>
`;

// ---------------------------------------------------------------- stock: every toy stands on (x, by)
function block(x, by, s, col, mark) {
  const c = x + s / 2, m = by - s / 2, k = s * 0.24;
  let o = poly([[x, by - s], [x + 6, by - s - 6], [x + s + 6, by - s - 6], [x + s, by - s]], shade(col, 0.25), dk(col), 1.4);
  o += poly([[x + s, by - s], [x + s + 6, by - s - 6], [x + s + 6, by - 6], [x + s, by]], shade(col, -0.2), dk(col), 1.4);
  o += rect(x, by - s, s, s, col, dk(col), 1.6) + rect(x + 3.5, by - s + 3.5, s - 7, s - 7, 'none', shade(col, 0.45), 1.2);
  const w = shade(col, 0.7);
  if (mark === 0) o += path(`M${f(c - k)},${f(m + k)} L${f(c)},${f(m - k)} L${f(c + k)},${f(m + k)}M${f(c - k / 2)},${f(m + 2)} h${f(k)}`, 'none', w, 2.6);
  else if (mark === 1) o += path(`M${f(c - k)},${f(m - k)} h${f(2 * k)} M${f(c)},${f(m - k)} v${f(2 * k)}`, 'none', w, 2.8);
  else if (mark === 2) o += poly([[c, m - k], [c + k, m + k], [c - k, m + k]], w);
  else o += rect(c - k, m - k, 2 * k, 2 * k, 'none', w, 2.6);
  return o;
}
const stack = (x, by) => {
  const s = rr(20, 26);
  return shadow(x + s, by, s * 1.4, 4) + block(x, by, s, pick(TOY), 0 | rr(0, 4)) + block(x + s + 7, by, s, pick(TOY), 0 | rr(0, 4)) +
    (rand() < 0.75 ? block(x + s * 0.55, by - s, s, pick(TOY), 0 | rr(0, 4)) : '');
};
// Board game boxes, stacked flat: plain labels with stripes and stars.
function games(x, by, w = rr(62, 92)) {
  let o = shadow(x + w / 2, by, w * 0.55, 4), y = by;
  for (let i = 0, n = 2 + (0 | rr(0, 3)); i < n; i++) {
    const h = rr(13, 19), c = pick(TOY), dx = rr(-4, 4), ww = w - i * rr(2, 8);
    y -= h;
    o += rrect(x + dx, y, ww, h, 2, c, dk(c), 1.6) + rect(x + dx + ww * 0.14, y + 3, ww * 0.46, h - 6, shade(c, 0.6), null);
    o += line(x + dx + ww * 0.2, y + h / 2, x + dx + ww * 0.5, y + h / 2, dk(c), 2) + star(x + dx + ww * 0.8, y + h / 2, Math.min(6, h * 0.36), shade(c, 0.5));
  }
  return o;
}
// An upright box with a picture on its front (hills, sun, a house).
function upbox(x, by, w = rr(44, 62), h = rr(56, 84), c = pick(TOY)) {
  let o = shadow(x + w / 2 + 3, by, w * 0.6, 4) + rrect(x, by - h, w, h, 3, c, dk(c), 1.8) + rect(x + w, by - h + 5, 5, h - 5, shade(c, -0.25), dk(c), 1);
  o += rect(x + 5, by - h + 14, w - 10, h - 24, '#cfe0dc', dk(c), 1.2);
  o += path(`M${f(x + 5)},${f(by - 24)} q${f(w * 0.22)},${f(-18)} ${f(w * 0.45)},0 q${f(w * 0.18)},${f(-12)} ${f(w - 10 - w * 0.45)},0 v14 h${f(-(w - 10))} Z`, C.green, null);
  o += circ(x + w - 14, by - h + 24, 5, C.mustard) + poly([[x + 12, by - 24], [x + 12, by - 36], [x + 20, by - 44], [x + 28, by - 36], [x + 28, by - 24]], C.red, C.cream, 1);
  o += line(x + 8, by - h + 7, x + w - 8, by - h + 7, C.cream, 3);
  return o;
}
// Tin car or van, plain disc wheels.
function car(x, by, c = pick(TOY), w = rr(52, 70)) {
  const van = rand() < 0.35;
  let o = shadow(x + w / 2, by, w * 0.55, 4);
  o += van ? rrect(x, by - 40, w * 0.78, 30, 7, c, dk(c), 1.8) + rrect(x + w * 0.72, by - 30, w * 0.28, 20, 5, c, dk(c), 1.8) + rect(x + 8, by - 34, w * 0.2, 11, '#d5e6e8', dk(c), 1.2) + rect(x + w * 0.4, by - 34, w * 0.2, 11, '#d5e6e8', dk(c), 1.2)
    : path(`M${f(x + w * 0.22)},${f(by - 22)} q${f(w * 0.08)},-18 ${f(w * 0.26)},-18 q${f(w * 0.24)},0 ${f(w * 0.3)},18 Z`, c, dk(c), 1.8) + path(`M${f(x + w * 0.33)},${f(by - 23)} q${f(w * 0.06)},-11 ${f(w * 0.15)},-11 v11 Z M${f(x + w * 0.53)},${f(by - 34)} q${f(w * 0.13)},1 ${f(w * 0.17)},11 h${f(-w * 0.17)} Z`, '#d5e6e8', null) + rrect(x, by - 24, w, 15, 7, c, dk(c), 1.8);
  o += line(x + 6, by - 17, x + w - 6, by - 17, shade(c, 0.45), 1.6) + circ(x + w - 3, by - 18, 2.6, C.mustard, dk(C.mustard), 1);
  for (const wx of [x + w * 0.22, x + w * 0.78]) o += circ(wx, by - 8, 8, C.dark) + circ(wx, by - 8, 3.4, C.tin);
  return o;
}
// A ball with a band or two (large — never marble-sized).
function ball(x, y, r, c = pick(TOY), c2 = pick([C.cream, C.mustard, C.red, C.teal])) {
  return shadow(x + 2, y + r, r * 0.9, r * 0.22) + circ(x, y, r, c, dk(c), 1.8) +
    path(`M${f(x - r * 0.96)},${f(y - r * 0.25)} Q${f(x)},${f(y + r * 0.2)} ${f(x + r * 0.96)},${f(y - r * 0.25)} L${f(x + r * 0.96)},${f(y + r * 0.22)} Q${f(x)},${f(y + r * 0.66)} ${f(x - r * 0.96)},${f(y + r * 0.22)} Z`, c2, dk(c), 1) +
    ell(x - r * 0.38, y - r * 0.48, r * 0.26, r * 0.18, '#fff', null, 0, 'opacity=".5"');
}
function drum(x, by, r = rr(24, 32), c = pick([C.red, C.teal, C.blue, C.mustard])) {
  const h = r * 1.15, ry = r * 0.28, cx = x + r;
  let o = shadow(cx + 3, by, r * 1.1, ry) + path(`M${f(x)},${f(by - h)} V${f(by - ry)} A${f(r)},${f(ry)} 0 0 0 ${f(x + 2 * r)},${f(by - ry)} V${f(by - h)} Z`, c, dk(c), 1.8);
  let z = `M${f(x + 3)},${f(by - h + ry)}`;
  for (let i = 1; i <= 6; i++) z += ` L${f(x + (i * (2 * r - 6)) / 6 + 3)},${f(i % 2 ? by - ry : by - h + ry)}`;
  o += path(z, 'none', C.cream, 2);
  o += ell(cx, by - h, r, ry, C.cream, C.brass, 3);
  return o;
}
// Teddy bear sitting.
function teddy(x, by, c = pick(['#b9824c', '#d9ad72', '#8f6240', '#e3c796']), s = rr(0.8, 1.05)) {
  let o = ell(-16, -48, 8, 8, c, dk(c), 1.8) + ell(16, -48, 8, 8, c, dk(c), 1.8) + ell(0, -16, 19, 18, c, dk(c), 1.8);
  o += ell(-17, -6, 10, 8, c, dk(c), 1.8) + ell(17, -6, 10, 8, c, dk(c), 1.8) + circ(0, -38, 16, c, dk(c), 1.8) + ell(0, -33, 7.5, 6, shade(c, 0.35));
  o += circ(-6, -41, 2.2, C.dark) + circ(6, -41, 2.2, C.dark) + ell(0, -35, 2.8, 2, C.dark) + ell(0, -12, 9, 10, shade(c, 0.3));
  o += poly([[-13, -24], [0, -19], [-13, -15]], C.red, dk(C.red), 1) + poly([[13, -24], [0, -19], [13, -15]], C.red, dk(C.red), 1);
  return shadow(x, by, 28 * s, 5) + g(`translate(${f(x)} ${f(by)}) scale(${f(s)})`, o);
}
function doll(x, by, c = pick([C.red, C.teal, C.blue, C.pink, C.mustard]), hair = pick(['#7a4a28', '#d9a441', '#3b2a22', '#b4582f']), s = rr(0.85, 1.05)) {
  let o = line(-6, -10, -6, -1, '#e9c6a0', 5) + line(6, -10, 6, -1, '#e9c6a0', 5) + ell(-7, -1, 5, 3, C.dark) + ell(7, -1, 5, 3, C.dark);
  o += circ(0, -56, 15, hair, dk(hair), 1.6) + poly([[-10, -42], [10, -42], [19, -8], [-19, -8]], c, dk(c), 1.8);
  o += line(-10, -38, -18, -22, '#f0d0ac', 4.5) + line(10, -38, 18, -22, '#f0d0ac', 4.5) + circ(0, -52, 11.5, '#f3d3b0', '#a9794f', 1.4);
  o += path('M-11,-55 Q-2,-60 3,-64 Q6,-57 12,-54 Q11,-68 0,-68 Q-11,-68 -11,-55 Z', hair, dk(hair), 1.2);
  o += circ(-4, -52, 1.6, C.dark) + circ(4, -52, 1.6, C.dark) + path('M-3,-46 q3,2.5 6,0', 'none', '#a34a3a', 1.4) + circ(-7, -48, 2, '#e79c8e') + circ(7, -48, 2, '#e79c8e');
  o += path('M-9,-41 Q0,-35 9,-41', 'none', C.cream, 3) + line(-15, -16, 15, -16, shade(c, 0.45), 2);
  return shadow(x, by, 20 * s, 4) + g(`translate(${f(x)} ${f(by)}) scale(${f(s)})`, o);
}
// Stacking rings on a peg.
function rings(x, by) {
  let o = shadow(x, by, 26, 4) + ell(x, by - 3, 24, 5, C.woodL, C.woodD, 1.6) + rect(x - 3, by - 62, 6, 58, C.woodL, C.woodD, 1.4);
  ['#cf4a36', '#dfa82f', '#5e8a4a', '#46729c'].forEach((c, i) => { o += rrect(x - 22 + i * 4, by - 16 - i * 11, 44 - i * 8, 11, 5.5, c, dk(c), 1.5); });
  return o + circ(x, by - 62, 5, C.red, dk(C.red), 1.4);
}
// Wooden pull-along animals: elephant, horse, dog, rabbit.
function animal(x, by, kind = 0 | rr(0, 3), c = pick([C.teal, C.mustard, C.woodL, C.red, C.blue])) {
  const s = st(dk(c), 1.8);
  let o = '';
  if (kind === 0) o = `<path d="M-24,-14 Q-28,-46 -2,-46 Q12,-46 16,-38 Q32,-40 30,-22 Q30,-10 36,-12 L35,-5 Q22,-2 21,-18 L14,-18 L14,-8 L4,-8 L4,-16 L-10,-16 L-10,-8 L-21,-8 Z" fill="${c}"${s}/>` + ell(12, -30, 8, 11, shade(c, -0.15), dk(c), 1.4) + circ(23, -31, 2, C.dark);
  else if (kind === 1) o = `<path d="M-22,-34 Q-10,-38 8,-34 L14,-54 L22,-58 L32,-46 L28,-42 L22,-44 L20,-24 L18,-8 L11,-8 L11,-22 L-10,-22 L-11,-8 L-19,-8 L-20,-24 Z" fill="${c}"${s}/>` + path('M14,-54 L6,-36 L12,-36 Z M-22,-33 q-10,2 -9,16', C.woodD, C.woodDD, 1.6) + circ(22, -50, 2, C.dark);
  else o = ell(-4, -20, 19, 13, c, dk(c), 1.8) + circ(15, -34, 11, c, dk(c), 1.8) + ell(11, -52, 4, 12, c, dk(c), 1.6) + ell(20, -50, 4, 11, c, dk(c), 1.6) + circ(19, -36, 2, C.dark) + circ(-23, -22, 5, C.cream, dk(c), 1.2);
  o += rect(-28, -10, 56, 5, C.woodL, C.woodD, 1.4) + circ(-18, -4, 5, C.dark) + circ(18, -4, 5, C.dark) + circ(-18, -4, 1.8, C.tin) + circ(18, -4, 1.8, C.tin);
  return shadow(x, by, 34, 4) + g(`translate(${f(x)} ${f(by)})`, o);
}
// Tin soldier (no crown: a tall black hat).
function soldier(x, by) {
  return shadow(x, by, 12, 3) + rect(x - 8, by - 4, 16, 4, C.green, dk(C.green), 1.2) + rect(x - 6, by - 20, 5, 17, C.blue, dk(C.blue), 1) + rect(x + 1, by - 20, 5, 17, C.blue, dk(C.blue), 1) +
    rrect(x - 8, by - 38, 16, 20, 3, C.red, dk(C.red), 1.4) + line(x - 7, by - 37, x + 7, by - 22, C.cream, 2) + circ(x, by - 44, 7, '#f3d3b0', '#a9794f', 1.2) + rrect(x - 7, by - 62, 14, 15, 5, C.dark, '#111', 1.2) + circ(x - 2.4, by - 45, 1.1, C.dark) + circ(x + 2.4, by - 45, 1.1, C.dark);
}
function rocket(x, by, c = pick([C.red, C.teal, C.cream])) {
  return shadow(x, by, 18, 3) + poly([[x - 10, by - 24], [x - 19, by - 2], [x - 8, by - 9]], C.mustard, dk(C.mustard), 1.4) + poly([[x + 10, by - 24], [x + 19, by - 2], [x + 8, by - 9]], C.mustard, dk(C.mustard), 1.4) +
    path(`M${f(x - 11)},${f(by - 8)} Q${f(x - 15)},${f(by - 46)} ${f(x)},${f(by - 68)} Q${f(x + 15)},${f(by - 46)} ${f(x + 11)},${f(by - 8)} Z`, c, dk(c), 1.8) + circ(x, by - 38, 6, '#cfe6ea', dk(c), 2) + line(x - 10, by - 16, x + 10, by - 16, C.tin, 3);
}
// Cloth bag / tin canister for small stock.
function canister(x, by, c = pick(TOY)) {
  return shadow(x + 18, by, 22, 4) + rrect(x, by - 44, 36, 44, 4, c, dk(c), 1.6) + rrect(x - 2, by - 50, 40, 9, 3, shade(c, -0.15), dk(c), 1.6) + rect(x + 6, by - 32, 24, 18, C.cream, dk(c), 1.2) + star(x + 18, by - 23, 6, C.mustard, dk(C.mustard));
}
// More kinds of stock.
function xylophone(x, by) {
  let o = shadow(x + 34, by, 36, 4) + poly([[x, by - 6], [x + 66, by - 6], [x + 60, by - 14], [x + 6, by - 20]], C.woodL, C.woodD, 1.6);
  [C.red, '#e07b30', C.mustard, C.green, C.teal, C.blue].forEach((c, i) => { o += rrect(x + 5 + i * 9.6, by - 30 + i * 2.2, 8, 24 - i * 3, 2, c, dk(c), 1.2); });
  return o + line(x + 14, by - 4, x + 44, by - 34, C.woodD, 2.2) + circ(x + 45, by - 35, 4.5, C.red, dk(C.red), 1.2);
}
function bucket(x, by, c = pick([C.red, C.teal, C.blue])) {
  return shadow(x + 20, by, 22, 4) + path(`M${f(x + 6)},${f(by - 34)} q14,-26 28,0`, 'none', C.tin, 2.6) + poly([[x + 2, by - 34], [x + 38, by - 34], [x + 32, by], [x + 8, by]], c, dk(c), 1.8) +
    ell(x + 20, by - 34, 18, 4, shade(c, -0.3), dk(c), 1.6) + line(x + 26, by - 34, x + 35, by - 50, C.woodL, 3.5) + ell(x + 38, by - 56, 7, 9, C.tin, '#555', 1.6, `transform="rotate(30 ${f(x + 38)} ${f(by - 56)})"`) + star(x + 20, by - 17, 8, C.cream, dk(c));
}
function accordion(x, by) {
  let o = shadow(x + 27, by, 30, 4) + rrect(x, by - 42, 14, 42, 3, C.red, dk(C.red), 1.6);
  for (let i = 0; i < 6; i++) o += poly([[x + 14 + i * 5, by - 40], [x + 19 + i * 5, by - 36], [x + 19 + i * 5, by - 4], [x + 14 + i * 5, by]], i % 2 ? C.dark : C.creamD, C.dark, 1);
  o += rrect(x + 44, by - 42, 14, 42, 3, C.red, dk(C.red), 1.6);
  for (let i = 0; i < 4; i++) o += rect(x + 3, by - 36 + i * 9, 8, 5, C.cream, null);
  return o;
}
function pinwheel(x, by, c = pick([C.red, C.teal, C.mustard])) {
  const y = by - 56;
  let o = line(x, by - 4, x, y, C.woodL, 3);
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b], i) => { o += poly([[x, y], [x + a * 20, y + b * 20], [x + (a - b) * 13, y + (b + a) * 13]], i % 2 ? c : C.cream, dk(c), 1.2); });
  return o + circ(x, y, 3, C.brass, C.woodDD, 1) + rrect(x - 8, by - 12, 16, 12, 2, C.woodL, C.woodD, 1.4);
}
// The row at the back of each shelf: plainer goods in shadow, so no gap shows bare wood.
function backRow(x0, x1, by) {
  let o = '';
  for (let x = x0; x < x1 - 22; ) {
    const c = shade(pick(TOY), -0.32), w = rr(20, 40), h = rr(30, 72), k = 0 | rr(0, 4);
    if (x + w > x1) break;
    if (k === 0) o += rect(x, by - h, w, h, c, dk(c), 1.4) + rect(x + 4, by - h + 8, w - 8, h * 0.3, shade(c, 0.25), null) + line(x + 3, by - h * 0.3, x + w - 3, by - h * 0.3, shade(c, 0.35), 2);
    else if (k === 1) o += rrect(x, by - h * 0.8, w, h * 0.8, 6, c, dk(c), 1.4) + ell(x + w / 2, by - h * 0.8, w / 2 - 2, 4, shade(c, 0.25), dk(c), 1.2) + line(x + 3, by - h * 0.4, x + w - 3, by - h * 0.4, shade(c, 0.35), 3);
    else if (k === 2) for (let y = by, i = 0; i < 4; i++) { const hh = rr(10, 17), cc = shade(pick(TOY), -0.3); y -= hh; o += rect(x + rr(-3, 3), y, w, hh, cc, dk(cc), 1.2) + line(x + 6, y + hh / 2, x + w - 6, y + hh / 2, shade(cc, 0.4), 1.6); }
    else o += rect(x, by - h, w * 0.5, h, c, dk(c), 1.2) + rect(x + w * 0.5, by - h * 0.82, w * 0.5, h * 0.82, shade(c, 0.12), dk(c), 1.2) + circ(x + w * 0.25, by - h * 0.7, 3, shade(c, 0.5)) + circ(x + w * 0.75, by - h * 0.55, 3, shade(c, 0.5));
    x += w + rr(1, 7);
  }
  return o;
}
const SHELF_KINDS = [
  [(x, by) => stack(x, by), 62], [(x, by) => games(x + 3, by, 70), 78], [(x, by) => upbox(x + 2, by, 50), 60],
  [(x, by) => car(x + 2, by, pick(TOY), 60), 66], [(x, by) => ball(x + 24, by - 23, 23), 50], [(x, by) => drum(x + 2, by, 27), 60],
  [(x, by) => teddy(x + 27, by), 52], [(x, by) => doll(x + 21, by), 42], [(x, by) => rings(x + 26, by), 54],
  [(x, by) => animal(x + 34, by), 68], [(x, by) => soldier(x + 10, by) + soldier(x + 30, by), 42], [(x, by) => rocket(x + 20, by), 40],
  [(x, by) => canister(x + 3, by), 44],
  [(x, by) => xylophone(x + 2, by), 70], [(x, by) => bucket(x + 1, by), 44], [(x, by) => accordion(x + 3, by), 64], [(x, by) => pinwheel(x + 22, by), 44],
];
// Fill a shelf from x0 to x1 with stock, never two of the same kind side by side.
function stock(x0, x1, by) {
  let o = backRow(x0 + 4, x1, by), x = x0, last = -1;
  while (x < x1 - 30) {
    let k = 0 | rr(0, SHELF_KINDS.length);
    if (k === last || SHELF_KINDS[k][1] > x1 - x + 8) { k = [4, 11, 10, 7].find((i) => i !== last && SHELF_KINDS[i][1] <= x1 - x + 10) ?? -1; }
    if (k < 0) break;
    o += SHELF_KINDS[k][0](x, by);
    x += SHELF_KINDS[k][1] + rr(-4, 6);
    last = k;
  }
  return o;
}
const board = (x0, x1, y) => rect(x0, y + 10, x1 - x0, 12, '#2a170c', null, 0, 'opacity=".28"') + rect(x0, y, x1 - x0, 12, C.woodL, C.woodD, 2) + line(x0 + 4, y + 4, x1 - 4, y + 4, shade(C.woodL, 0.3), 1.6);

// ---------------------------------------------------------------- room
function wall() {
  let s = rect(0, 0, 1600, 700, `url(#${ID}-wall)`);
  for (let x = 0; x < 1600; x += 46) s += rect(x, 46, 20, 654, '#2f8b86', null, 0, 'opacity=".11"') + line(x + 26, 46, x + 26, 700, '#b8553f', 2, 'opacity=".22"');
  for (let y = 80; y < 690; y += 70) for (let x = 10; x < 1600; x += 92) s += star(x + ((y / 70) % 2 ? 46 : 0), y, 4, '#c99c4e', null, 0);
  return s;
}
function floor() {
  let s = rect(0, 700, 1600, 300, '#b27b49');
  const rows = [700, 726, 756, 792, 834, 882, 938, 1000];
  for (let i = 0; i < rows.length - 1; i++) {
    let x = -rr(0, 200);
    while (x < 1600) {
      const w = rr(170, 300), c = pick(['#b27b49', '#a97243', '#bb8552', '#a46d40', '#b78050']);
      s += rect(x, rows[i], w, rows[i + 1] - rows[i], c, '#714725', 1.4);
      s += path(`M${f(x + 14)},${f(rows[i] + (rows[i + 1] - rows[i]) * 0.55)} q${f(w * 0.25)},${f(rr(-5, 5))} ${f(w * 0.5)},0 t${f(w * 0.36)},${f(rr(-3, 3))}`, 'none', '#855530', 1.2, 'opacity=".6"');
      x += w;
    }
  }
  s += rect(0, 700, 1600, 300, `url(#${ID}-floorfade)`) + rect(0, 692, 1600, 12, C.woodDD);
  return s;
}
function ceiling() {
  let s = rect(0, 0, 1600, 46, C.woodD, C.woodDD, 3) + line(0, 14, 1600, 14, C.wood, 3) + line(0, 34, 1600, 34, C.woodDD, 2);
  for (let x = 130; x < 1600; x += 270) s += circ(x, 24, 5, C.brass, C.woodDD, 2);
  return s;
}
// Christmas garland with little lights.
function garland() {
  let s = '', lights = '';
  for (let x0 = 0, i = 0; x0 < 1600; x0 += 200, i++) {
    for (let t = 0; t <= 1; t += 0.045) {
      const x = x0 + 200 * t, y = 46 + 92 * t * (1 - t);
      for (let k = 0; k < 4; k++) s += line(x, y, x + rr(-13, 13), y + rr(-9, 14), pick(['#2f6b45', '#3d7c4e', '#27573a']), 2.2);
    }
    for (const t of [0.2, 0.5, 0.8]) {
      const x = x0 + 200 * t, y = 52 + 92 * t * (1 - t), c = pick(['#ffd766', '#ff7a5c', '#8fe0d0', '#fff1c4']);
      lights += t === 0.5 ? anim(`${ID}-light ${ID}-light-${i % 3}`, circ(x, y + 5, 8, c, null, 0, 'opacity=".35"') + circ(x, y + 5, 3.6, c, '#6b4a20', 1)) : circ(x, y + 5, 3.6, c, '#6b4a20', 1);
    }
    s += path(`M${x0 - 8},44 l8,6 -8,12 M${x0 + 8},44 l-8,6 8,12`, 'none', C.red, 4) + circ(x0, 49, 5, C.red, dk(C.red), 1.4);
  }
  return s + lights;
}
function kite(x, y, w, h, c1, c2) {
  return line(x, 40, x, y - h * 0.4, '#8c7656', 1.2) + poly([[x, y - h * 0.4], [x + w / 2, y], [x, y + h * 0.6], [x - w / 2, y]], c1, dk(c1), 2) +
    poly([[x, y - h * 0.4], [x + w / 2, y], [x, y]], c2, dk(c2), 1) + poly([[x, y], [x, y + h * 0.6], [x - w / 2, y]], c2, dk(c2), 1) + line(x, y - h * 0.4, x, y + h * 0.6, C.woodDD, 1.4) + line(x - w / 2, y, x + w / 2, y, C.woodDD, 1.4);
}
function tail(x, y, len, cls) {
  let o = path(`M${x},${y} q-14,${len * 0.25} 2,${len * 0.5} t-4,${len * 0.5}`, 'none', '#7d6444', 1.4);
  [0.28, 0.6, 0.92].forEach((t, i) => {
    const yy = y + len * t, xx = x + [-5, 1, -3][i], c = [C.red, C.mustard, C.teal][i];
    o += poly([[xx - 9, yy - 5], [xx, yy], [xx - 9, yy + 5]], c, dk(c), 1) + poly([[xx + 9, yy - 5], [xx, yy], [xx + 9, yy + 5]], c, dk(c), 1);
  });
  return anim(`${ID}-tail ${cls}`, o, `style="transform-origin:${x}px ${y}px"`);
}

// Big shop window onto the snowy street.
function bigWindow() {
  let s = rect(46, 96, 348, 372, C.woodD, C.woodDD, 3);
  let v = rect(62, 112, 316, 340, `url(#${ID}-sky)`);
  [[62, 92, 210, '#8d4a3c'], [154, 80, 170, '#c3a06a'], [234, 76, 238, '#506b77'], [310, 70, 190, '#9a5a44']].forEach(([x, w, top, c]) => {
    v += rect(x, top, w, 452 - top, c, dk(c), 2) + path(`M${x - 4},${top} L${x + w / 2},${top - 34} L${x + w + 4},${top} Z`, '#f4f7fa', '#b9c8d6', 2);
    v += rect(x + w * 0.68, top - 38, 11, 20, '#7a4638', '#4c2a22', 1.4) + rect(x + w * 0.68 - 2, top - 42, 15, 6, '#fff');
    for (let yy = top + 16; yy < 350; yy += 40) for (let xx = x + 10; xx < x + w - 20; xx += 30) {
      v += rect(xx, yy, 18, 24, rand() < 0.6 ? '#ffd776' : '#41556e', '#f0e8d6', 2) + line(xx + 9, yy, xx + 9, yy + 24, '#f0e8d6', 1.4) + rect(xx - 2, yy + 24, 22, 4, '#fff');
    }
    v += rect(x + 12, 370, w - 24, 50, '#ffcf6e', dk(c), 2) + path(`M${x + 8},372 h${w - 16} l-4,-12 h${-(w - 24)} Z`, pick([C.red, C.teal, C.green]), C.cream, 1.6);
  });
  v += path('M62,420 Q140,408 220,420 T378,414 L378,452 L62,452 Z', '#f3f7fb') + path('M62,436 Q180,428 378,440', 'none', '#cbd8e4', 3);
  v += line(300, 432, 300, 318, '#2b2b30', 5) + rrect(290, 298, 20, 24, 4, '#ffe39a', '#2b2b30', 3) + circ(300, 310, 26, `url(#${ID}-glow)`) + path('M286,298 h28 l-14,-10 Z', '#fff', '#2b2b30', 2);
  // snowman
  v += circ(120, 424, 17, '#fff', '#b9c8d6', 2) + circ(120, 398, 11, '#fff', '#b9c8d6', 2) + rect(111, 380, 18, 9, C.dark) + rect(106, 387, 28, 3, C.dark) + poly([[120, 398], [134, 401], [120, 402]], '#e8812e') + path('M110,408 q10,6 20,0', 'none', C.red, 4);
  // a passer-by with a parcel
  v += ell(196, 408, 12, 22, '#3c6b56', '#24412f', 2) + circ(196, 380, 9, '#e8c39e', '#8c6040', 1.4) + path('M186,378 q10,-16 20,0 Z', C.red, dk(C.red), 1.4) + line(191, 428, 189, 442, C.dark, 5) + line(201, 428, 204, 442, C.dark, 5) + rect(204, 402, 17, 14, C.mustard, dk(C.mustard), 1.4) + line(212, 402, 212, 416, C.red, 2);
  // falling snow, in six drifting groups that stay well above the sill
  const sr = mulberry32(77);
  for (let k = 0; k < 6; k++) {
    let flakes = '';
    for (let i = 0; i < 17; i++) flakes += circ(78 + sr() * 284, 122 + sr() * 260, 1.2 + sr() * 2.2, '#fff', null, 0, 'opacity=".9"');
    v += anim(`${ID}-snow ${ID}-snow-${k}`, flakes);
  }
  s += g('', v, `clip-path="url(#${ID}-bigwin)"`);
  s += line(220, 112, 220, 452, C.cream, 8) + line(62, 214, 378, 214, C.cream, 8) + rect(62, 112, 316, 340, 'none', C.cream, 7);
  s += path('M62,112 h56 q-8,90 -48,150 l-8,6 Z', C.red, dk(C.red), 2) + path('M378,112 h-56 q8,90 48,150 l8,6 Z', C.red, dk(C.red), 2) + path('M92,112 q-4,70 -28,120 M350,112 q4,70 26,120', 'none', dk(C.red), 2);
  for (const [x, y] of [[70, 444], [110, 447], [330, 445], [368, 440]]) s += ell(x, y, 26, 7, '#fff', null, 0, 'opacity=".75"');
  // wide sill
  s += rect(34, 482, 376, 14, C.cream, C.woodD, 2) + rect(34, 468, 376, 15, C.woodL, C.woodD, 2);
  return s;
}
// The little window that stands open (this is how a magpie gets in).
function openWindow() {
  let s = rect(420, 92, 118, 150, C.woodD, C.woodDD, 3) + rect(430, 102, 98, 132, '#2f4a70');
  s += path('M430,196 l20,-16 18,12 22,-22 20,20 18,-10 v54 h-98 Z', '#dfe8f2') + circ(506, 124, 9, '#f8f1cd');
  const sr = mulberry32(9);
  for (let i = 0; i < 26; i++) s += circ(434 + sr() * 90, 106 + sr() * 110, 0.8 + sr() * 1.6, '#fff');
  // the casement, swung inwards on its left hinge
  s += poly([[430, 102], [404, 90], [404, 250], [430, 234]], '#bcd6de', C.cream, 5) + line(404, 170, 430, 168, C.cream, 4) + line(409, 112, 424, 140, '#fff', 3);
  s += circ(407, 182, 3.5, C.brass, C.woodDD, 1);
  s += rect(430, 102, 98, 132, 'none', C.cream, 6);
  s += rect(418, 236, 128, 12, C.woodL, C.woodD, 2) + path('M436,236 q14,-7 30,0 q10,-4 22,0', '#fff', '#cbd8e4', 1);
  return s;
}
// Under the window: two shelves of stock.
function lowShelves() {
  let s = rect(34, 496, 376, 204, C.back, C.woodDD, 2);
  s += stock(44, 404, 580) + board(34, 410, 580) + stock(44, 404, 690) + board(34, 410, 690);
  s += rect(34, 496, 10, 204, C.wood, C.woodD, 2) + rect(400, 496, 10, 204, C.wood, C.woodD, 2);
  return s;
}
// Marionettes on a rail below the open window.
function marionettes() {
  let s = rect(412, 266, 134, 8, C.woodD, C.woodDD, 2);
  [[438, 372, C.red, C.mustard], [480, 452, C.teal, C.pink], [522, 386, C.mustard, C.blue]].forEach(([x, y, c, h]) => {
    s += line(x - 16, 274, x + 16, 274, C.woodDD, 5) + line(x - 14, 276, x - 16, y + 20, '#8c7656', 1) + line(x, 276, x, y - 18, '#8c7656', 1) + line(x + 14, 276, x + 16, y + 20, '#8c7656', 1);
    s += line(x - 6, y + 40, x - 10, y + 68, c, 7) + line(x + 6, y + 40, x + 11, y + 66, c, 7) + ell(x - 12, y + 70, 7, 4, C.dark) + ell(x + 13, y + 68, 7, 4, C.dark);
    s += line(x - 8, y + 6, x - 16, y + 22, h, 6) + line(x + 8, y + 6, x + 16, y + 22, h, 6) + circ(x - 16, y + 23, 4, '#f3d3b0') + circ(x + 16, y + 23, 4, '#f3d3b0');
    s += poly([[x - 9, y], [x + 9, y], [x + 13, y + 42], [x - 13, y + 42]], c, dk(c), 1.8) + circ(x, y + 10, 2.4, C.cream) + circ(x, y + 22, 2.4, C.cream);
    s += circ(x, y - 10, 11, '#f3d3b0', '#a9794f', 1.6) + poly([[x - 12, y - 16], [x + 12, y - 16], [x + 3, y - 38]], h, dk(h), 1.6) + circ(x - 4, y - 11, 1.6, C.dark) + circ(x + 4, y - 11, 1.6, C.dark) + circ(x, y - 7, 2.6, C.red) + path(`M${x - 4},${y - 3} q4,3 8,0`, 'none', '#8c3a2a', 1.3);
    s += path(`M${x - 11},${y} l5,6 6,-6 6,6 5,-6`, C.cream, '#a8916c', 1);
  });
  // a hoop and a jump rope on a peg underneath
  s += circ(470, 586, 42, 'none', C.woodD, 7) + circ(470, 586, 42, 'none', C.mustard, 4) + circ(470, 543, 4, C.woodDD);
  s += path('M520,546 q-30,70 -8,104 q22,20 20,-20 q0,-50 -12,-84', 'none', C.blue, 3.4) + rrect(515, 530, 9, 26, 4, C.red, dk(C.red), 1.4);
  return s;
}
// The tall wall of shelves behind the counter.
function bigShelves() {
  let s = rect(554, 68, 650, 632, C.back, C.woodDD, 3);
  for (let x = 580; x < 1200; x += 40) s += line(x, 72, x, 696, '#5d3d28', 2);
  s += stock(566, 862, 180) + stock(870, 1194, 180);
  s += stock(566, 870, 290) + stock(878, 1194, 290);
  s += stock(566, 856, 400) + stock(864, 1194, 400);
  s += stock(566, 866, 510) + stock(874, 1194, 510);
  s += stock(566, 860, 620) + stock(868, 1194, 620);
  for (const y of [180, 290, 400, 510, 620]) s += board(554, 1204, y);
  // tiny price tags hanging from the boards
  for (const y of [180, 290, 400, 510]) for (let x = 610; x < 1180; x += rr(120, 190)) s += line(x, y + 10, x, y + 18, '#8c7656', 1) + rrect(x - 11, y + 17, 22, 12, 2, C.cream, '#a8916c', 1) + line(x - 5, y + 23, x + 5, y + 23, '#8a5a3a', 1.6);
  s += rect(546, 68, 14, 632, C.wood, C.woodD, 2) + circ(553, 334, 3.5, C.tin, '#555', 1.4) + line(553, 410, 553, 424, C.red, 6) + circ(553, 430, 8, C.teal, dk(C.teal), 1.6) + rect(866, 68, 8, 632, C.wood, C.woodD, 2) + rect(1198, 68, 14, 632, C.wood, C.woodD, 2);
  s += rect(538, 60, 682, 14, C.woodL, C.woodD, 2);
  return s;
}
// Library ladder on a brass rail.
function ladder() {
  let s = line(560, 84, 1200, 84, C.woodDD, 9) + line(560, 82, 1200, 82, C.brass, 5);
  for (let x = 580; x < 1200; x += 150) s += circ(x, 83, 5, C.brass, C.woodDD, 2);
  const x = (y, side) => 1138 + side * 62 - (y - 84) * 0.075;
  s += shadow(1110, 790, 66, 9, 0.3);
  for (const side of [0, 1]) s += line(x(84, side), 84, x(788, side), 788, C.woodDD, 12) + line(x(84, side), 84, x(788, side), 788, C.woodL, 8) + circ(x(84, side), 84, 9, C.tin, '#555', 3);
  for (let y = 140; y < 780; y += 70) s += line(x(y, 0), y, x(y, 1), y, C.woodDD, 9) + line(x(y, 0), y, x(y, 1), y, C.wood, 6);
  return s;
}
function rightShelves() {
  let s = rect(1220, 68, 368, 236, C.back, C.woodDD, 3);
  for (let x = 1250; x < 1580; x += 40) s += line(x, 72, x, 300, '#5d3d28', 2);
  s += stock(1232, 1580, 180) + stock(1232, 1580, 290) + board(1220, 1590, 180) + board(1220, 1590, 290);
  s += rect(1214, 68, 12, 236, C.wood, C.woodD, 2) + rect(1582, 68, 12, 236, C.wood, C.woodD, 2) + rect(1208, 60, 392, 14, C.woodL, C.woodD, 2);
  return s;
}
// Dolls' house with its front off.
function dollHouse() {
  let s = shadow(1395, 800, 170, 12, 0.35);
  s += rect(1248, 716, 14, 86, C.woodD, C.woodDD, 2) + rect(1516, 716, 14, 86, C.woodD, C.woodDD, 2) + rect(1270, 760, 240, 8, C.woodD, C.woodDD, 2);
  s += rect(1234, 700, 318, 18, C.woodL, C.woodD, 2);
  // roof with a flat ridge, chimney
  s += rect(1482, 334, 26, 44, '#a8503c', '#6d2f22', 2) + rect(1478, 328, 34, 10, C.cream, C.woodD, 2);
  s += poly([[1240, 420], [1326, 350], [1454, 350], [1540, 420]], C.red, dk(C.red), 3);
  for (let y = 362; y < 418; y += 14) for (let x = 1328 - (y - 362) * 1.1; x < 1452 + (y - 362) * 1.1; x += 17) s += path(`M${f(x)},${y} q8,11 16,0`, 'none', '#933324', 1.8);
  s += circ(1390, 388, 16, '#ffe39a', C.cream, 5) + line(1390, 374, 1390, 402, C.cream, 2.4) + line(1376, 388, 1404, 388, C.cream, 2.4);
  s += rect(1254, 418, 272, 284, C.cream, C.woodD, 3);
  const rooms = [[1260, 424, 130, 56, '#cfe0d8'], [1396, 424, 124, 56, '#efc9b8'], [1260, 488, 130, 102, '#f0d9a0'], [1396, 488, 124, 102, '#bcd3da'], [1260, 598, 130, 102, '#e8b9a8'], [1396, 598, 124, 102, '#d6dfb4']];
  for (const [x, y, w, h, c] of rooms) {
    s += rect(x, y, w, h, c, shade(c, -0.3), 1.5);
    for (let xx = x + 12; xx < x + w; xx += 18) s += line(xx, y + 3, xx, y + h - 3, shade(c, -0.1), 2);
  }
  // attic: little bed and trunk
  s += rect(1266, 466, 46, 10, C.blue, dk(C.blue), 1.2) + rect(1266, 454, 8, 26, C.woodD) + ell(1282, 464, 9, 4, '#fff') + rect(1354, 462, 28, 18, C.copper, C.woodDD, 1.4);
  s += rect(1406, 448, 24, 20, C.cream, C.woodD, 2) + path('M1408,466 l8,-10 6,6 6,-8 v12 Z', C.green, null) + rect(1500, 450, 14, 30, C.woodD, C.woodDD, 1.2);
  // parlour: chair, lamp, picture
  s += rect(1270, 500, 30, 24, C.cream, C.woodD, 2) + circ(1285, 512, 6, C.red) + rrect(1340, 546, 40, 30, 8, C.red, dk(C.red), 1.6) + rrect(1336, 566, 48, 16, 5, C.red, dk(C.red), 1.6) + line(1342, 582, 1342, 590, C.woodDD, 3) + line(1378, 582, 1378, 590, C.woodDD, 3);
  s += line(1322, 488, 1322, 512, C.woodDD, 1.6) + path('M1312,522 l6,-12 h8 l6,12 Z', C.mustard, dk(C.mustard), 1.4);
  // study: table and clock-less shelf of tiny books
  s += rect(1408, 546, 50, 6, C.wood, C.woodDD, 1.2) + line(1414, 552, 1414, 590, C.woodDD, 3) + line(1452, 552, 1452, 590, C.woodDD, 3) + rect(1420, 536, 12, 10, C.cream, C.woodD, 1) + rect(1436, 532, 8, 14, C.teal, dk(C.teal), 1);
  s += rect(1470, 512, 46, 5, C.woodD);
  for (let x = 1473; x < 1512; x += 7) s += rect(x, 496 + rr(0, 4), 5, 16 - rr(0, 4), pick(TOY), C.woodDD, 0.8);
  // kitchen: stove and pans
  s += rrect(1340, 654, 42, 46, 3, '#4c5458', '#22272a', 1.8) + rect(1346, 668, 30, 22, '#2f3438', '#8a9296', 1) + ell(1354, 652, 9, 3.5, C.tin, '#555', 1.2) + rrect(1366, 640, 14, 13, 3, C.copper, C.woodDD, 1.2) + rect(1356, 600, 8, 40, '#4c5458');
  s += line(1270, 624, 1330, 624, C.woodD, 3) + circ(1282, 634, 7, C.copper, C.woodDD, 1.2) + circ(1302, 636, 9, C.tin, '#555', 1.2) + circ(1322, 633, 6, C.copper, C.woodDD, 1.2);
  // bathroom: tub
  s += path('M1420,668 h78 q-2,28 -18,28 h-42 q-16,0 -18,-28 Z', '#fff', '#7d8c92', 2) + rect(1416, 662, 86, 8, '#eef3f4', '#7d8c92', 1.6) + circ(1428, 698, 3.5, C.brass) + circ(1492, 698, 3.5, C.brass) + rect(1470, 610, 30, 36, '#d5ecf2', C.brass, 3);
  // floors and walls of the house
  for (const y of [480, 590, 700]) s += rect(1254, y, 272, 8, C.woodL, C.woodD, 1.6);
  s += rect(1390, 424, 6, 276, C.woodL, C.woodD, 1.4) + rect(1254, 418, 272, 8, C.woodL, C.woodD, 1.6);
  return s;
}
// Odds and ends on the wall: pinwheels, a rack of hoops and skittles beside the dolls' house.
function wallExtras() {
  let s = rect(1550, 330, 44, 8, C.woodD, C.woodDD, 1.6) + pinwheel(1564, 420, C.teal) + pinwheel(1584, 396, C.red);
  s += board(1546, 1600, 500) + teddy(1574, 500, '#e3c796', 0.75) + board(1546, 1600, 590) + games(1550, 590, 46) + board(1546, 1600, 680) + drum(1551, 680, 22, C.blue);
  // paper chain and framed pictures on the wall
  s += rect(1556, 520, 30, 36, C.cream, C.woodD, 3) + star(1571, 538, 9, C.red, dk(C.red));
  // stock on top of the shelving
  for (let x = 446; x < 536; x += 30) s += rect(x, 258 - rr(0, 6), 26, 8, shade(pick(TOY), -0.1), C.woodDD, 1.2);
  return s;
}
// Counter with panelled front and the brass till.
function counter() {
  let s = shadow(740, 858, 250, 14, 0.4);
  s += rect(528, 656, 424, 198, C.wood, C.woodDD, 3);
  for (let x = 540; x < 940; x += 102) {
    s += rect(x, 672, 92, 150, shade(C.wood, -0.14), C.woodDD, 2) + rect(x + 10, 684, 72, 126, C.wood, C.woodD, 2) + line(x + 10, 684, x + 20, 694, C.woodD, 2);
    s += star(x + 46, 747, 20, C.mustard, C.woodDD, 2) + circ(x + 46, 747, 31, 'none', C.cream, 2.4, 'stroke-dasharray="3 9"');
  }
  s += rect(528, 836, 424, 18, C.woodD, C.woodDD, 2);
  s += rect(512, 642, 456, 18, C.woodL, C.woodD, 2.5) + line(518, 648, 962, 648, shade(C.woodL, 0.35), 2);
  // a Christmas swag along the front, with paper hearts between the loops
  for (let i = 0; i < 4; i++) {
    const x0 = 532 + i * 104;
    for (let tt = 0; tt <= 1; tt += 0.06) {
      const x = x0 + 104 * tt, y = 662 + 66 * tt * (1 - tt);
      for (let k = 0; k < 3; k++) s += line(x, y, x + rr(-10, 10), y + rr(-7, 10), pick(['#2f6b45', '#3d7c4e', '#27573a']), 2.2);
    }
    for (const tt of [0.3, 0.7]) s += circ(x0 + 104 * tt, 678, 4, pick([C.cream, C.tealL, C.pink]), C.woodDD, 1);
  }
  for (let x = 532; x < 960; x += 104) s += line(x, 660, x, 694, C.red, 2.4) + path(`M${x},694 c-12,-10 -12,14 0,20 c12,-6 12,-30 0,-20 Z`, C.red, dk(C.red), 1.4);
  // the brass till
  s += shadow(872, 642, 62, 5);
  s += rrect(816, 612, 112, 30, 4, C.brass, '#7c5a1c', 2.4) + rect(826, 620, 92, 14, shade(C.brass, -0.18), '#7c5a1c', 1.4) + rrect(862, 624, 20, 5, 2, '#5a3f12');
  s += path('M826,612 L834,564 H910 L918,612 Z', C.brass, '#7c5a1c', 2.4);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) s += rrect(838 + c * 14 - r * 1.4, 572 + r * 12, 10, 8, 1.5, r === 2 && c === 4 ? C.red : C.cream, '#6b4a14', 1.2);
  s += rrect(842, 534, 60, 30, 4, C.brass, '#7c5a1c', 2.4) + rect(849, 540, 46, 17, C.cream, '#7c5a1c', 1.6) + line(857, 549, 885, 549, C.dark, 3);
  s += path('M918,590 h14 v-18', 'none', '#7c5a1c', 4) + circ(932, 570, 6, C.dark);
  s += path('M834,592 q38,8 76,0', 'none', '#f4dc8c', 2);
  // ledger, paper bags, a jar of lollipops
  s += path('M532,642 l8,-10 h50 l6,10 Z', C.red, dk(C.red), 1.6) + path('M542,633 h22 l2,6 h-26 Z M568,633 h22 l4,6 h-24 Z', C.cream, null);
  s += rrect(626, 598, 30, 44, 7, '#dcebea', '#7f9a97', 2, 'opacity=".85"') + rect(629, 590, 24, 9, C.red, dk(C.red), 1.6);
  for (const [x, y, c] of [[634, 612, C.red], [647, 620, C.teal], [636, 630, C.mustard]]) s += line(x, y, x + 3, 640, '#fff', 2) + circ(x, y, 6.5, c, dk(c), 1.2) + path(`M${x - 4},${y} a4,4 0 0 1 8,0 a2,2 0 0 1 -4,0`, 'none', '#fff', 1.2);
  s += path('M716,642 l4,-38 8,5 8,-5 8,5 4,33 Z', '#c9a072', '#8a6638', 1.8) + line(724, 622, 742, 622, C.red, 3);
  s += games(752, 642, 46);
  return s;
}
// Toy chest with its lid up, stuffed full.
function toyChest() {
  let s = shadow(1056, 868, 108, 11, 0.35);
  s += path('M966,778 L978,722 H1132 L1146,778 Z', shade(C.teal, -0.2), dk(C.teal), 2.4) + line(984, 732, 1126, 732, C.mustard, 3);
  s += teddy(1000, 796, '#d9ad72', 0.95) + doll(1046, 800, C.pink, '#d9a441', 1) + ball(1090, 766, 25, C.red, C.cream) + rocket(1122, 796, C.cream) + car(1052, 786, C.mustard, 44);
  s += rect(964, 778, 184, 86, C.teal, dk(C.teal), 2.6) + rect(964, 778, 184, 12, shade(C.teal, 0.2), dk(C.teal), 2);
  for (const x of [976, 1128]) s += rect(x, 778, 10, 86, C.mustard, dk(C.mustard), 1.6);
  s += star(1056, 826, 24, C.cream, dk(C.teal), 2) + star(1015, 830, 11, C.red, dk(C.teal)) + star(1097, 830, 11, C.red, dk(C.teal));
  return s;
}
// Rocking horse, facing right.
function rockingHorse() {
  let s = shadow(182, 958, 160, 14, 0.38);
  s += path('M24,916 Q180,996 344,912', 'none', '#7c2a1e', 18) + path('M24,916 Q180,996 344,912', 'none', C.red, 12);
  s += line(108, 838, 80, 940, C.woodDD, 19) + line(108, 838, 80, 940, C.cream, 13) + line(142, 842, 140, 950, C.woodDD, 19) + line(142, 842, 140, 950, C.cream, 13);
  s += line(222, 842, 232, 950, C.woodDD, 19) + line(222, 842, 232, 950, C.cream, 13) + line(248, 832, 290, 934, C.woodDD, 19) + line(248, 832, 290, 934, C.cream, 13);
  s += path('M90,800 Q40,794 34,860 Q58,838 70,852 Q70,822 100,818 Z', '#6b4128', '#3e2314', 2.4);
  s += path('M88,810 Q86,774 130,774 L222,778 Q234,724 262,690 L296,676 L340,718 Q346,736 326,740 L290,728 Q276,744 274,772 Q276,852 232,858 L122,858 Q86,852 88,810 Z', C.cream, '#8a6c46', 3);
  s += path('M262,690 Q232,706 218,780 L240,772 L236,790 L254,766 Q250,720 284,682 Z', '#6b4128', '#3e2314', 2) + poly([[280, 682], [284, 650], [298, 678]], C.cream, '#8a6c46', 2.4);
  s += circ(300, 704, 4.5, C.dark) + circ(330, 728, 3, C.dark) + path('M316,696 L306,736 M308,734 Q270,740 204,780', 'none', C.red, 5) + circ(307, 733, 5, C.brass, C.woodDD, 1.4);
  for (const [x, y, r] of [[118, 802, 9], [136, 830, 6], [246, 820, 8], [232, 800, 5], [104, 834, 5]]) s += circ(x, y, r, '#c9a77c');
  s += path('M140,776 Q150,752 196,768 L212,778 L206,826 L146,826 Z', C.teal, dk(C.teal), 2.6) + path('M148,820 H206', 'none', C.mustard, 5) + path('M172,776 v60', 'none', C.woodDD, 3) + rrect(164, 834, 18, 8, 3, 'none', C.brass, 3);
  return s;
}
// Gift-wrapping table with its rack of paper rolls.
function wrapping() {
  let s = shadow(1445, 985, 160, 12, 0.35);
  // the rolls on a rail behind the table
  s += rect(1558, 690, 9, 110, C.woodD, C.woodDD, 2);
  const roll = (x, top, c, c2) => {
    let o = rect(x, top, 24, 800 - top, c, dk(c), 2) + ell(x + 12, top, 12, 5, shade(c, 0.35), dk(c), 1.8) + ell(x + 12, top, 4.5, 2, C.woodD);
    for (let y = top + 12; y < 794; y += 18) o += c2 === 'star' ? star(x + 12, y, 5, C.cream, null, 0) : c2 === 'dot' ? line(x + 3, y + 5, x + 21, y - 5, C.cream, 4) : circ(x + 7, y, 2.6, C.cream) + circ(x + 17, y + 8, 2.6, C.cream);
    return o;
  };
  s += roll(1530, 724, C.green, 'star') + roll(1558, 704, C.red, 'dot') + roll(1578, 744, C.teal, 'x');
  s += rect(1322, 814, 16, 172, C.woodD, C.woodDD, 2) + rect(1562, 814, 16, 172, C.woodD, C.woodDD, 2) + rect(1334, 916, 232, 10, C.wood, C.woodDD, 2);
  // parcels under the table
  for (const [x, y, w, h, c] of [[1350, 916, 70, 46, C.red], [1424, 916, 52, 62, C.cream], [1482, 916, 66, 38, C.teal]]) s += rect(x, y - h, w, h, c, dk(c), 2) + rect(x + w / 2 - 4, y - h, 8, h, C.mustard) + path(`M${x + w / 2},${y - h} q-16,-16 -16,-2 M${x + w / 2},${y - h} q16,-16 16,-2`, 'none', C.mustard, 4);
  s += rect(1306, 800, 290, 18, C.woodL, C.woodD, 2.4);
  // cutting mat of paper, ribbon spools and tags (no scissors here — they are being looked for)
  s += path('M1368,800 h150 l8,14 h-166 Z', C.red, dk(C.red), 1.4);
  for (let x = 1380; x < 1510; x += 26) s += star(x, 807, 4.5, C.cream, null, 0);
  for (const [x, c] of [[1418, C.mustard], [1444, C.teal]]) s += ell(x, 796, 14, 5, c, dk(c), 1.4) + rect(x - 11, 780, 22, 16, shade(c, 0.2), dk(c), 1.4) + ell(x, 780, 14, 5, c, dk(c), 1.4) + ell(x, 780, 4, 1.8, C.woodDD);
  s += path('M1456,794 q16,-10 22,6 q6,16 -4,34 q-8,14 4,26', 'none', C.mustard, 4);
  s += poly([[1466, 790], [1482, 786], [1488, 798], [1472, 800]], C.cream, '#a8916c', 1.4) + circ(1470, 794, 1.6, C.woodD);
  return s;
}
// A small Christmas tree in a tub.
function tree() {
  let s = shadow(1258, 858, 56, 8, 0.35) + path('M1232,820 h52 l-8,38 h-36 Z', C.red, dk(C.red), 2) + rect(1228, 814, 60, 10, C.mustard, dk(C.mustard), 1.6);
  for (const [y, w] of [[814, 54], [784, 45], [756, 35]]) {
    s += path(`M${1258 - w},${y} Q1258,${y - 10} ${1258 + w},${y} L1258,${y - 56} Z`, '#2f6b45', '#1d4a2e', 2.4);
    for (let i = 0; i < 6; i++) s += circ(1258 + rr(-w * 0.55, w * 0.55), y - rr(6, 24), 3.4, pick([C.red, C.mustard, C.cream, C.tealL]), '#1d4a2e', 1);
  }
  return s + star(1258, 698, 13, C.mustard, dk(C.mustard), 1.6);
}
// Wooden railway: an oval on the floor, the back half disappearing behind the counter, two tunnels.
function track() {
  const d = 'M430,968 H1170 C1330,968 1300,884 1170,880 L960,872 H520 L430,880 C290,884 270,968 430,968 Z';
  let s = path(d, 'none', '#6f4520', 26) + path(d, 'none', '#dcae72', 21) + path(d, 'none', '#8d5d30', 12) + path(d, 'none', '#dcae72', 6);
  for (let x = 450; x < 1170; x += 90) s += line(x, 958, x, 978, '#7d5130', 1.6);
  return s;
}
function train() {
  let o = '';
  const wheels = (x, w) => [x + 11, x + w - 11].map((cx) => circ(cx, 964, 8.5, C.dark) + circ(cx, 964, 3, C.tin)).join('');
  [[0, C.mustard], [58, C.teal]].forEach(([dx, c], i) => {
    const x = 440 + dx;
    o += rrect(x, 940, 50, 20, 4, c, dk(c), 2) + wheels(x, 50) + line(x + 50, 952, x + 59, 952, C.woodDD, 4);
    o += i ? rect(x + 8, 928, 16, 12, C.woodL, C.woodD, 1.4) + rect(x + 26, 924, 16, 16, C.red, dk(C.red), 1.4) : circ(x + 14, 933, 8, C.red, dk(C.red), 1.4) + circ(x + 32, 933, 8, C.blue, dk(C.blue), 1.4);
  });
  const x = 556;
  o += rrect(x, 916, 30, 44, 4, C.red, dk(C.red), 2) + rect(x - 3, 910, 36, 8, C.dark) + rect(x + 6, 924, 18, 14, '#cfe6ea', dk(C.red), 1.4);
  o += rrect(x + 28, 932, 42, 28, 10, C.blue, dk(C.blue), 2) + rect(x + 52, 916, 11, 18, C.dark) + rect(x + 49, 912, 17, 6, C.dark) + line(x + 34, 946, x + 66, 946, C.mustard, 3) + wheels(x, 70);
  let puffs = '';
  for (let i = 0; i < 3; i++) puffs += anim(`${ID}-puff ${ID}-puff-${i}`, circ(x + 57, 906, 7, '#f6f2ea', null, 0, 'opacity=".85"'));
  return anim(`${ID}-train`, o + puffs);
}
function tunnel(x, flip) {
  let s = shadow(x, 986, 66, 8, 0.35);
  s += path(`M${x - 62},984 Q${x - 60},896 ${x},894 Q${x + 60},896 ${x + 62},984 Z`, C.green, dk(C.green), 2.6);
  s += path(`M${x + flip * 14},984 v-40 q${flip * 22},-34 ${flip * 42},0 v40 Z`, '#2a1c12', C.woodL, 5);
  for (const [dx, y] of [[-32, 940], [-8, 918], [14, 926]]) s += path(`M${x + flip * dx - 9},${y + 8} L${x + flip * dx},${y - 16} L${x + flip * dx + 9},${y + 8} Z`, '#2f6b45', '#1d4a2e', 1.4);
  return s + path(`M${x - 34},904 q34,-20 66,0 q-16,8 -30,0 q-18,10 -36,0 Z`, '#fff', '#cbd8e4', 1.4);
}
// Jack-in-the-box on the floor.
function jack() {
  const x = 390, by = 852;
  let s = shadow(x, by, 36, 6, 0.3);
  let head = '';
  for (let y = by - 48; y > by - 82; y -= 7) head += ell(x, y, 11, 3.5, 'none', C.tin, 3);
  head += circ(x, by - 92, 15, '#f3d3b0', '#a9794f', 1.8) + poly([[x - 16, by - 100], [x + 16, by - 100], [x, by - 130]], C.teal, dk(C.teal), 1.8) + circ(x, by - 131, 5, C.mustard) + circ(x - 5, by - 94, 2, C.dark) + circ(x + 5, by - 94, 2, C.dark) + circ(x, by - 89, 3.6, C.red) + path(`M${x - 7},${by - 85} q7,6 14,0`, 'none', '#8c3a2a', 1.8);
  head += path(`M${x - 17},${by - 78} l8,8 9,-7 9,7 8,-8 Z`, C.red, dk(C.red), 1.4);
  s += anim(`${ID}-jack`, head, `style="transform-origin:${x}px ${by - 46}px"`);
  s += rect(x - 28, by - 46, 56, 46, C.red, dk(C.red), 2.2) + rect(x - 19, by - 37, 38, 28, C.mustard, dk(C.mustard), 1.4) + star(x, by - 23, 11, C.teal, dk(C.teal)) + poly([[x + 28, by - 46], [x + 50, by - 62], [x + 50, by - 56], [x + 30, by - 40]], C.red, dk(C.red), 2);
  return s;
}
// Loose stock on the floor.
function floorClutter() {
  let s = '';
  s += upbox(422, 868, 46, 64, C.blue) + games(462, 866, 56) + stack(968, 884) + drum(1182, 790, 30, C.red) + drum(1188, 756, 24, C.teal);
  s += car(1160, 862, C.green, 62) + animal(590, 884, 0, C.teal) + animal(668, 880, 2, C.cream) + stack(732, 884) + car(806, 882, C.red, 58) + rings(906, 886);
  s += ball(52, 724, 28, C.teal, C.mustard) + ball(1210, 878, 20, C.mustard, C.red) + ball(350, 768, 24, C.red, C.teal) + ball(300, 990, 30, C.blue, C.cream);
  s += block(486, 912, 22, C.mustard, 2) + block(850, 922, 20, C.teal, 1) + block(1064, 930, 22, C.red, 0) + block(1094, 934, 17, C.cream, 3) + block(560, 920, 17, C.green, 1);
  s += block(362, 940, 26, C.red, 3) + block(394, 948, 22, C.mustard, 0) + block(1286, 940, 24, C.teal, 2) + block(1300, 986, 20, C.mustard, 1);
  s += soldier(930, 920) + soldier(1148, 920) + animal(1270, 900, 1, C.woodL);
  // wood-wool, paper offcuts and ribbon ends — small coloured shapes all over the floor
  for (let i = 0; i < 90; i++) {
    const x = rr(340, 1320), y = rr(866, 930);
    s += rand() < 0.5 ? path(`M${f(x)},${f(y)} q${f(rr(4, 12))},${f(rr(-9, 2))} ${f(rr(10, 20))},${f(rr(-3, 4))}`, 'none', pick(['#e6c78c', '#f0dbab', '#c99d5c']), 2.2)
      : poly([[x, y], [x + rr(5, 11), y + rr(-4, 2)], [x + rr(2, 8), y + rr(3, 8)]], pick(TOY), null, 0, 'opacity=".85"');
  }
  return s;
}
// Hanging lamp over the counter and a mobile of planets and stars.
function lamp() {
  return anim(`${ID}-glow`, circ(742, 122, 22, `url(#${ID}-glow)`)) + circ(742, 140, 120, `url(#${ID}-glow)`, null, 0, 'opacity=".75"') + line(742, 46, 742, 92, C.dark, 3) + path('M714,120 Q718,92 742,90 Q766,92 770,120 Z', C.teal, dk(C.teal), 2.6) + ell(742, 120, 28, 5, '#ffe9a8', dk(C.teal), 1.6) + circ(742, 90, 5, C.brass, C.woodDD, 1.4);
}
function mobile() {
  const x = 1214;
  let o = line(x - 52, 108, x + 52, 108, C.woodDD, 4);
  o += line(x - 48, 108, x - 48, 146, '#8c7656', 1.2) + star(x - 48, 157, 13, C.mustard, dk(C.mustard)) + line(x, 108, x, 168, '#8c7656', 1.2) + circ(x, 182, 14, C.tealL, dk(C.teal), 1.8) + ell(x, 182, 23, 6, 'none', C.mustard, 3) + line(x + 48, 108, x + 48, 138, '#8c7656', 1.2) + path(`M${x + 50},138 a14,14 0 1 0 8,24 a11,11 0 0 1 -8,-24 Z`, C.cream, '#a8916c', 1.8);
  return line(x, 46, x, 108, '#8c7656', 1.4) + anim(`${ID}-mobile`, o, `style="transform-origin:${x}px 108px"`);
}

function buildBackground() {
  let s = wall() + floor() + ceiling();
  s += bigWindow() + lowShelves() + openWindow() + marionettes();
  s += bigShelves() + rightShelves() + ladder() + dollHouse();
  s += wallExtras() + counter() + toyChest() + tree() + g('translate(0 22)', track()) + floorClutter() + jack() + g('translate(0 24)', train());
  s += rockingHorse() + wrapping();
  s += kite(150, 92, 60, 76, C.red, C.mustard) + tail(150, 137, 92, `${ID}-tail-a`);
  s += kite(1318, 82, 52, 62, C.teal, C.cream) + kite(890, 80, 46, 50, C.mustard, C.teal) + kite(1532, 88, 50, 66, C.blue, C.red);
  s += tail(890, 110, 40, `${ID}-tail-b`);
  s += garland() + lamp() + mobile();
  return `<g>${s}</g>`;
}

// ---------------------------------------------------------------- hidden objects
const O = (inner) => `<g stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
function cog() {
  const p = [];
  for (let i = 0; i < 10; i++) for (const [da, r] of [[0, 31], [0.07, 43], [0.3, 43], [0.38, 31]]) { const a = (i * Math.PI) / 5 + da; p.push([r * Math.cos(a), r * Math.sin(a)]); }
  let s = poly(p, C.copper, '#5e3414', 4) + circ(0, 0, 24, 'none', '#e0a46a', 3);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.6; s += circ(15 * Math.cos(a), 15 * Math.sin(a), 6, '#6d3f1c'); }
  return s + circ(0, 0, 6.5, '#e6b07a', '#5e3414', 3);
}
const OBJ = {
  tandwiel: O(cog()),
  jojo: O(path('M4,-30 C30,-46 46,-40 40,-18 C36,-4 44,8 50,14', 'none', '#efe5cb', 4) + circ(53, 18, 6, 'none', '#efe5cb', 4) +
    circ(-4, 2, 35, '#c23f2f', '#5f1a12', 4) + circ(-4, 2, 25, '#dd5a40', '#7c2418', 3) + star(-4, 2, 15, '#f0c24a', '#7c2418', 2) + path('M-30,-12 q8,-16 24,-18', 'none', '#f59a80', 4)),
  robotje: O(line(0, -44, 0, -56, '#34393c', 4) + circ(0, -58, 5, '#cf4a36', '#5f1a12', 2) + rrect(-20, -46, 40, 30, 6, '#9fb3b4', '#3f5254', 3.5) +
    circ(-8, -32, 6, '#f6e27a', '#3f5254', 2.5) + circ(8, -32, 6, '#f6e27a', '#3f5254', 2.5) + line(-9, -22, 9, -22, '#3f5254', 3) +
    line(-24, -8, -36, 8, '#5d7375', 9) + line(24, -8, 36, 8, '#5d7375', 9) + circ(-37, 12, 6, '#cf4a36', '#5f1a12', 2.5) + circ(37, 12, 6, '#cf4a36', '#5f1a12', 2.5) +
    rect(-22, -15, 44, 40, '#7f9c9c', '#3f5254', 3.5) + rect(-13, -7, 26, 19, '#f2e6c8', '#3f5254', 2) + circ(-6, 0, 3.5, '#cf4a36') + circ(5, 0, 3.5, '#2f8b86') + line(-8, 7, 8, 7, '#3f5254', 2.5) +
    rect(-17, 25, 12, 18, '#5d7375', '#3f5254', 3) + rect(5, 25, 12, 18, '#5d7375', '#3f5254', 3) + rrect(-23, 40, 20, 10, 4, '#9fb3b4', '#3f5254', 3) + rrect(3, 40, 20, 10, 4, '#9fb3b4', '#3f5254', 3)),
  puzzelstukje: O(path('M-32,-30 H-10 C-20,-52 20,-52 10,-30 H32 V-9 C54,-19 54,23 32,12 V34 H9 C18,14 -18,14 -9,34 H-32 V12 C-12,21 -12,-18 -32,-9 Z', '#6fb0c8', '#1f4f66', 4) +
    path('M-32,14 Q-4,-4 32,18 V34 H9 C18,14 -18,14 -9,34 H-32 Z', '#6c9a4c', null) + circ(14, -14, 8, '#f0c24a') +
    path('M-32,-30 H-10 C-20,-52 20,-52 10,-30 H32 V-9 C54,-19 54,23 32,12 V34 H9 C18,14 -18,14 -9,34 H-32 V12 C-12,21 -12,-18 -32,-9 Z', 'none', '#1f4f66', 4)),
  knikker: O(circ(0, 0, 22, '#8fd0d6', '#1f5560', 3.5) + path('M-17,8 C-6,-14 8,14 18,-8 C10,22 -6,0 -17,8 Z', '#e8742f', '#a8481a', 1.5) + path('M-15,-4 C-4,-20 6,2 15,-15 C8,-2 -4,-12 -15,-4 Z', '#f6e27a', null) + ell(-8, -10, 6, 4.5, '#fff') + circ(8, 12, 2.5, '#fff')),
  tol: O(rrect(-5, -46, 10, 22, 4, '#d6a96f', '#6b4522', 3) + ell(0, -46, 9, 5, '#cf4a36', '#5f1a12', 2.5) +
    path('M-36,-6 Q-34,-28 0,-28 Q34,-28 36,-6 Q28,14 5,36 L0,46 L-5,36 Q-28,14 -36,-6 Z', '#2f8b86', '#123f3c', 4) +
    path('M-35,-9 Q0,8 35,-9 L32,4 Q0,20 -32,4 Z', '#f0c24a', '#7a5510', 2) + path('M-22,15 Q0,26 22,15 L16,23 Q0,32 -16,23 Z', '#cf4a36', null) + line(0, 40, 0, 48, '#555', 4) + path('M-26,-16 q8,-9 20,-9', 'none', '#8fd6cc', 4)),
  sleutel: O(path('M-46,0 a17,17 0 1 0 34,0 a17,17 0 1 0 -34,0 M-36,0 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0', '#d8ac48', '#6b4a10', 3.5, 'fill-rule="evenodd"') +
    path('M-13,-5 H44 V16 H35 V7 H29 V13 H20 V5 H-13 Z', '#d8ac48', '#6b4a10', 3.5) + rect(-10, -9, 6, 18, '#e8c368', '#6b4a10', 2.5) + line(-3, -2, 40, -2, '#f7de93', 2.5)),
  fluitje: O(circ(-36, -16, 10, 'none', '#d3a94a', 5) + path('M-32,-8 H42 V8 H6 A22,22 0 1 1 -32,-8 Z', '#c9d2d6', '#3d4a50', 4) + circ(-16, 8, 9, '#9aa8ae', '#3d4a50', 2.5) + rect(-6, -8, 13, 7, '#3d4a50') + line(32, -7, 32, 7, '#3d4a50', 3) + line(12, -3, 27, -3, '#fff', 3)),
  eendje: O(path('M-38,4 Q-48,-18 -30,-10 Q-20,-2 -4,-4 Q-10,-38 16,-38 Q38,-36 34,-14 Q32,-6 26,-2 Q44,12 30,26 Q18,36 -10,34 Q-36,32 -38,4 Z', '#f4c832', '#8a6208', 4) +
    path('M31,-25 Q50,-24 49,-18 Q44,-12 32,-14 Z', '#e8742f', '#8a3c10', 3) + circ(20, -24, 4, '#2a1c10') + circ(21.5, -25.5, 1.4, '#fff') + path('M-22,8 Q-4,-2 14,10 Q2,26 -14,20 Z', '#e8b520', '#8a6208', 3)),
  schaar: O(path('M-6,-4 L48,-22 Q52,-18 46,-14 L4,6 Z', '#c3ccd1', '#46545c', 3) + path('M-6,4 L48,22 Q52,18 46,14 L4,-6 Z', '#dbe2e5', '#46545c', 3) +
    path('M-4,-2 L-22,-10 M-4,2 L-22,10', 'none', '#2f6f8a', 8) + ell(-32, -17, 15, 11, 'none', '#123848', 11) + ell(-32, -17, 15, 11, 'none', '#2f7f9a', 6.5) + ell(-32, 17, 15, 11, 'none', '#123848', 11) + ell(-32, 17, 15, 11, 'none', '#2f7f9a', 6.5) + circ(0, 0, 4, '#8a969c', '#333', 2)),
  bril: O(path('M-42,-4 Q-48,-20 -38,-22 M42,-4 Q48,-20 38,-22', 'none', '#3a2414', 4.5) + circ(-23, 2, 18, '#cfe8ee', null, 0, 'opacity=".6"') + circ(23, 2, 18, '#cfe8ee', null, 0, 'opacity=".6"') +
    circ(-23, 2, 19, 'none', '#3a2414', 6) + circ(23, 2, 19, 'none', '#3a2414', 6) + path('M-5,-2 Q0,-10 5,-2', 'none', '#3a2414', 5) + path('M-33,-6 l8,-6 M13,-6 l8,-6', 'none', '#fff', 3.5)),
  dobbelsteen: O(poly([[-30, -14], [-10, -30], [32, -30], [12, -14]], '#fffaf0', '#6b5a44', 3.5) + poly([[12, -14], [32, -30], [32, 12], [12, 28]], '#d9cdb2', '#6b5a44', 3.5) + rrect(-30, -14, 42, 42, 4, '#f4ecd8', '#6b5a44', 3.5) +
    [[-19, -3], [1, -3], [-9, 7], [-19, 17], [1, 17]].map(([x, y]) => circ(x, y, 4.6, '#22170e')).join('') + ell(1, -22, 5, 3, '#22170e') + ell(18, -16, 3, 4, '#22170e') + ell(27, 6, 3, 4, '#22170e')),
  muis: O(path('M-28,14 C-52,18 -54,-8 -40,-10', 'none', '#c9807a', 4) + path('M-30,18 Q-30,-18 8,-16 Q28,-14 46,10 Q48,20 34,22 H-22 Q-30,24 -30,18 Z', '#9b948e', '#453f3a', 3.5) +
    circ(8, -16, 13, '#9b948e', '#453f3a', 3.5) + circ(8, -16, 7, '#e8a8a0') + circ(28, 2, 3.4, '#1c1410') + circ(47, 13, 4, '#e0807a', '#7a3a34', 1.5) + path('M40,14 l-4,12 M42,13 l8,13', 'none', '#453f3a', 1.8) + ell(-12, 24, 7, 4, '#e8a8a0', '#7a4a44', 2) + ell(22, 24, 7, 4, '#e8a8a0', '#7a4a44', 2)),
  kroon: O(path('M-36,26 L-42,-22 L-19,-2 L0,-30 L19,-2 L42,-22 L36,26 Z', '#eec03c', '#7a540c', 4) + rect(-37, 14, 74, 14, '#d9a524', '#7a540c', 3) + [-42, 0, 42].map((x, i) => circ(x, i === 1 ? -31 : -23, 6, '#f6d264', '#7a540c', 3)).join('') +
    circ(0, 8, 6, '#cf4a36', '#5f1a12', 2) + circ(-20, 11, 4, '#2f8b86') + circ(20, 11, 4, '#2f8b86') + circ(-18, 21, 3, '#cf4a36') + circ(0, 21, 3, '#2f8b86') + circ(18, 21, 3, '#cf4a36')),
  trompet: O(path('M-20,0 H-32 Q-44,0 -44,9 Q-44,18 -32,18 H8 Q20,18 18,4', 'none', '#6b4a10', 10) + path('M-20,0 H-32 Q-44,0 -44,9 Q-44,18 -32,18 H8 Q20,18 18,4', 'none', '#e2b84c', 5) +
    path('M-50,-4 H18 Q34,-4 50,-20 V20 Q34,6 18,6 H-50 Z', '#e2b84c', '#6b4a10', 3.5) + ell(50, 0, 5, 20, '#f6dc8a', '#6b4a10', 3) + rect(-55, -6, 7, 14, '#f0cd6a', '#6b4a10', 2.5) +
    [-16, -4, 8].map((x) => rect(x - 4, -16, 8, 24, '#d8ac40', '#6b4a10', 2.5) + rect(x - 5, -21, 10, 6, '#f8ecc0', '#6b4a10', 2)).join('') + line(-44, -1, 26, -1, '#fbe9a8', 2)),
  potlood: O(rect(-44, -7, 70, 14, '#e8a62a', '#6b4408', 3) + line(-42, -2, 24, -2, '#f8cd62', 3) + poly([[26, -7], [50, 0], [26, 7]], '#edd0a0', '#6b4408', 3) + poly([[42, -2.4], [50, 0], [42, 2.4]], '#2c2c30', '#2c2c30', 2) + rect(-52, -7, 8, 14, '#b9c2c6', '#4a565c', 2.5) + rrect(-62, -7, 11, 14, 4, '#e58a86', '#7a3734', 2.5)),
  munt: O(circ(0, 0, 24, '#e6b93e', '#6b4a0c', 4) + circ(0, 0, 17, '#f3d46c', '#a87a18', 2.5) + path('M-5,-6 L2,-11 V11 M-5,11 H8', 'none', '#8a6210', 4.5) + path('M-18,-9 q6,-11 17,-12', 'none', '#fff0b0', 3)),
  belletje: O(circ(0, -30, 7, 'none', '#7a540c', 5) + path('M-30,22 Q-22,16 -22,-4 Q-20,-26 0,-26 Q20,-26 22,-4 Q22,16 30,22 Z', '#e8b83a', '#6b4a0c', 4) + circ(0, 29, 7.5, '#a87a1c', '#5a3c08', 3) + rrect(-32, 18, 64, 9, 4, '#f2cd5e', '#6b4a0c', 3.5) + path('M-13,10 Q-14,-14 -3,-19', 'none', '#fff0b4', 4.5) + line(-21, 4, 21, 4, '#a87a1c', 3)),
  dinosaurus: O(path('M-56,14 Q-30,14 -18,-10 Q-2,-30 16,-14 Q18,-40 30,-42 Q50,-44 50,-30 Q48,-22 34,-24 Q34,-8 26,6 L26,30 H14 L12,14 H-4 L-6,30 H-18 L-18,12 Q-34,24 -56,14 Z', '#5f9a48', '#24481c', 4) +
    [[-20, -12], [-8, -23], [6, -20]].map(([x, y]) => poly([[x - 8, y + 4], [x - 2, y - 11], [x + 7, y - 1]], '#e8a62a', '#24481c', 2.5)).join('') + circ(38, -35, 3.4, '#14200c') + line(38, -27, 48, -28, '#24481c', 2.5) + circ(-2, -6, 4, '#86bd62') + circ(10, 0, 3, '#86bd62') + circ(-14, 2, 3, '#86bd62')),
  bootje: O(line(0, 14, 0, -44, '#5a3a1e', 4.5) + path('M3,-42 Q34,-18 34,6 H3 Z', '#f6eeda', '#8a7450', 3) + path('M-3,-34 L-28,6 H-3 Z', '#cf4a36', '#5f1a12', 3) + poly([[0, -44], [-14, -40], [0, -36]], '#f0c24a', '#7a5510', 2) +
    path('M-44,12 H46 Q40,34 24,34 H-28 Q-38,30 -44,12 Z', '#3f6f9c', '#173553', 4) + line(-40, 19, 43, 19, '#f2e6c8', 4) + circ(-16, 26, 3, '#f0c24a') + circ(2, 26, 3, '#f0c24a') + circ(20, 26, 3, '#f0c24a')),
};

// `on(x, surface, scale)` places an object so its lowest point rests on a surface at y = surface.
const BOTTOM = { tandwiel: 42, jojo: 38, robotje: 50, puzzelstukje: 35, knikker: 22, tol: 46, sleutel: 17, fluitje: 28, eendje: 34, schaar: 27, bril: 22, dobbelsteen: 29, muis: 27, kroon: 29, trompet: 20, potlood: 8, munt: 25, belletje: 35, dinosaurus: 31, bootje: 35 };
const NAMES = { tandwiel: 'Tandwiel', jojo: 'Jojo', robotje: 'Robotje', puzzelstukje: 'Puzzelstukje', knikker: 'Knikker', tol: 'Tol', sleutel: 'Sleutel', fluitje: 'Fluitje', eendje: 'Eendje', schaar: 'Schaar', bril: 'Bril', dobbelsteen: 'Dobbelsteen', muis: 'Muis', kroon: 'Kroon', trompet: 'Trompet', potlood: 'Potlood', munt: 'Munt', belletje: 'Belletje', dinosaurus: 'Dinosaurus', bootje: 'Bootje' };
// [x, surfaceY, scale, rotate]; a fifth value `true` means y is the centre itself (hanging things).
const PLACES = {
  tandwiel: [[700, 290, 0.37, 8], [906, 642, 0.34, 0], [1322, 590, 0.34, 14]],
  jojo: [[1010, 400, 0.4, 0], [1446, 290, 0.38, -10], [250, 580, 0.4, 8]],
  robotje: [[848, 400, 0.45, 0], [122, 468, 0.44, 0], [1338, 480, 0.36, 0]],
  puzzelstukje: [[598, 642, 0.38, -8], [1118, 906, 0.42, 16], [772, 510, 0.38, 6]],
  knikker: [[470, 906, 0.55, 0], [1062, 180, 0.52, 0], [1392, 800, 0.52, 0]],
  tol: [[646, 180, 0.44, 8], [1100, 400, 0.42, -12], [1290, 290, 0.42, 0]],
  sleutel: [[553, 352, 0.4, 90, true], [770, 642, 0.36, 4], [1494, 590, 0.34, -6]],
  fluitje: [[934, 290, 0.4, 0], [1552, 800, 0.4, -8], [362, 468, 0.4, 6]],
  eendje: [[236, 468, 0.42, 0], [764, 180, 0.4, 0], [1032, 906, 0.42, 0]],
  schaar: [[1336, 800, 0.44, -8], [652, 906, 0.44, 24], [1084, 620, 0.4, -18]],
  bril: [[686, 642, 0.4, 0], [932, 510, 0.4, -5], [1474, 480, 0.34, 0]],
  dobbelsteen: [[1100, 290, 0.38, 0], [580, 510, 0.4, 0], [984, 906, 0.44, 0]],
  muis: [[532, 906, 0.44, 0], [1126, 180, 0.4, 0], [1290, 700, 0.38, 0]],
  kroon: [[692, 510, 0.44, -6], [1340, 180, 0.42, 0], [322, 580, 0.42, 8]],
  trompet: [[966, 180, 0.44, -6], [628, 400, 0.44, 0], [794, 906, 0.44, -10]],
  potlood: [[1040, 620, 0.42, -5], [722, 906, 0.42, 14], [1502, 800, 0.38, 6]],
  munt: [[962 - 14, 642, 0.38, 0], [870, 906, 0.42, 0], [170, 580, 0.38, 0]],
  belletje: [[884, 290, 0.4, -6], [1440, 590, 0.36, 8], [1428, 180, 0.4, 0]],
  dinosaurus: [[806, 620, 0.44, 0], [1550, 290, 0.38, 0], [92, 580, 0.44, 0]],
  bootje: [[1092, 510, 0.44, 0], [376, 580, 0.42, -4], [1180, 906, 0.42, 6]],
};
const objects = Object.keys(NAMES).map((id) => {
  const [p0, ...more] = PLACES[id].map(([x, y, scale, rotate, centre]) => ({ x, y: centre ? y : Math.round(y - BOTTOM[id] * scale), scale, rotate }));
  return { id, name: NAMES[id], svg: OBJ[id], ...p0, spots: more };
});

// ---------------------------------------------------------------- foreground tucks
// Small things in front of some placements; each leaves the object well over half visible.
function buildForeground() {
  let s = '';
  s += block(712, 291, 14, C.copper, 2);                    // shelf 2: before the cog
  s += block(1020, 401, 15, C.red, 1);                      // jojo
  s += block(828, 401, 14, C.teal, 0);                      // robot's foot
  s += path('M576,642 h30 l-3,-9 h-24 Z', C.teal, dk(C.teal), 1.4); // puzzle piece behind a notebook
  s += block(632, 181, 14, C.teal, 3);                      // top
  s += block(946, 291, 12, C.red, 1);                         // whistle
  s += path('M254,469 q4,-16 14,-13 q10,-6 12,13 Z', '#f4f7fa', '#b9c8d6', 1.4); // snow drift on the sill, duck
  s += path('M1318,801 l6,-10 22,2 -2,8 Z', C.cream, '#a8916c', 1.2);  // a gift tag over the scissors
  s += rect(1088, 281, 14, 9, C.mustard, dk(C.mustard), 1.4); // die
  s += block(668, 511, 13, C.blue, 2);                      // crown
  s += block(1100, 511, 17, C.mustard, 1);                  // boat
  s += path('M790,620 q6,-15 14,-4 q8,-12 14,4 Z', '#e6c78c', '#a8843c', 1.4); // wood-wool round the dino
  s += block(978, 181, 13, C.mustard, 0);                   // trumpet
  s += path('M448,902 q10,-13 18,-3 q8,-9 14,4', 'none', '#e6c78c', 3);  // shaving over the marble
  s += path('M516,902 q8,-12 16,-2 q9,-8 13,3', 'none', '#f0dbab', 3);   // and by the mouse
  s += path('M850,908 q10,-12 20,-4 q8,-6 14,5', 'none', '#e6c78c', 3);  // coin
  s += rect(0, 0, 1600, 1000, `url(#${ID}-vignette)`);
  // the tunnels stand in front of the railway so the train can come and go
  return `<g>${g('translate(0 16)', tunnel(398, 1) + tunnel(1232, -1))}${s}</g>`;
}

// ---------------------------------------------------------------- ambient animation (CSS)
const style = `@media (prefers-reduced-motion: no-preference){
.${ID}-train{animation:${ID}-train 17s linear infinite;animation-delay:-6s}
@keyframes ${ID}-train{0%{transform:translateX(-86px)}88%,100%{transform:translateX(790px)}}
.${ID}-puff{transform-box:fill-box;transform-origin:50% 50%;animation:${ID}-puff 2.4s ease-out infinite}
.${ID}-puff-1{animation-delay:-.8s}.${ID}-puff-2{animation-delay:-1.6s}
@keyframes ${ID}-puff{0%{opacity:0;transform:translate(0,4px) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translate(-24px,-4px) scale(1.2)}}
.${ID}-snow{animation:${ID}-snow 9s ease-in-out infinite alternate}
.${ID}-snow-1{animation-duration:11s;animation-delay:-3s}.${ID}-snow-2{animation-duration:7s;animation-delay:-5s}
.${ID}-snow-3{animation-duration:12s;animation-delay:-8s}.${ID}-snow-4{animation-duration:8s;animation-delay:-2s}.${ID}-snow-5{animation-duration:10s;animation-delay:-6s}
@keyframes ${ID}-snow{0%{transform:translate(-6px,-10px)}50%{transform:translate(7px,8px)}100%{transform:translate(-3px,26px)}}
.${ID}-mobile{animation:${ID}-mobile 9s ease-in-out infinite}
@keyframes ${ID}-mobile{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.25)}}
.${ID}-tail{transform-box:view-box;animation:${ID}-sway 4.6s ease-in-out infinite alternate}
.${ID}-tail-b{animation-duration:3.9s;animation-delay:-2s}
@keyframes ${ID}-sway{from{transform:rotate(-7deg)}to{transform:rotate(8deg)}}
.${ID}-jack{transform-box:view-box;animation:${ID}-jack 3.4s ease-in-out infinite}
@keyframes ${ID}-jack{0%,55%,100%{transform:rotate(0)}63%{transform:rotate(9deg)}72%{transform:rotate(-7deg)}81%{transform:rotate(5deg)}90%{transform:rotate(-2deg)}}
.${ID}-glow{animation:${ID}-glow 5.5s ease-in-out infinite}
@keyframes ${ID}-glow{0%,100%{opacity:.6}50%{opacity:1}}
.${ID}-light{animation:${ID}-light 3.2s ease-in-out infinite}
.${ID}-light-1{animation-delay:-1.1s}.${ID}-light-2{animation-delay:-2.2s}
@keyframes ${ID}-light{0%,100%{opacity:1}50%{opacity:.4}}
}`;

export default {
  id: ID,
  title: 'De Speelgoedwinkel',
  subtitle: 'Mevrouw Tol telt haar speelgoed',
  thumbColor: '#cf4a36',
  since: '2026-12-26',
  width: 1600,
  height: 1000,
  defs,
  background: buildBackground(),
  foreground: buildForeground(),
  objects,
  secret: { spots: [
    { x: 494, y: 219, scale: 0.62, rotate: 0, flip: false },   // on the sill of the open window
    { x: 1364, y: 332, scale: 0.6, rotate: 0, flip: true },    // on the ridge of the dolls' house
    { x: 176, y: 746, scale: 0.6, rotate: 0, flip: false },    // riding the rocking horse
  ] },
  style,
};
