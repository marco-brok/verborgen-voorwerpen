// Het Strand — a busy sunny Dutch North Sea beach.
//
// The scene is generated procedurally: helpers below build SVG strings and a seeded PRNG
// (mulberry32) scatters the clutter, so the markup is identical on every load (the engine
// and any saved progress rely on the picture not shifting between visits).
//
// Layout, back to front: sky + sun + clouds + kites → horizon with wind farm and ships → sea
// with waves → breakwater (strekdam) with poles → dunes with lighthouse and marram grass on the
// left → the beach pavilion (strandtent) with its terrace → lifeguard post on the right →
// the sand with ripples, shells, pebbles, towels, windbreaks, chairs, parasols, castle, picnic.
// Decoys are chosen to look like the hidden objects in colour and size: shells and pebbles
// around the starfish/coin/key, yellow toys around the duck, red buckets around the crab.

const ID = 'strand';

// ---------- deterministic randomness ----------
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// The stream is swappable: everything drawn in round 1 consumes the original seed in its original
// order, and the round-2 additions at the bottom switch to their own seed, so adding them cannot
// shift a single pebble of the existing picture.
let rng = mulberry32(20261221);
const R = () => rng();
const r = (a, b) => a + R() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const n = (v) => Math.round(v * 10) / 10;
// Ambient animation: wrap markup in a classed <g> so the CSS in `style` can move it. Always a NEW
// group — a CSS transform on an element replaces its own transform attribute, so never animate
// an element that is already positioned with one. Purely additive: the still picture is unchanged.
const live = (cls, inner) => `<g class="${cls}">${inner}</g>`;

// ---------- palette ----------
const C = {
  sand: '#ecd6a8', sandDark: '#d9bd86', sandDeep: '#c9a76c', wet: '#cdb07a',
  sea: '#3a93b5', teal: '#2aa3a6', tealDark: '#1d6f73', white: '#ffffff',
  coral: '#e8604f', coralDark: '#a8352a', yellow: '#ffcf3f', yellowDark: '#c8961a',
  navy: '#24476b', wood: '#b07c4c', woodDark: '#6f4a2a', grass: '#9fb35e', grassDark: '#6f8a3c',
};

// Where the waterline sits at a given x (sand below, sea above). The left side is hidden
// behind the dunes, so the curve only has to look right from x≈300 onwards.
const shoreY = (x) => 405 + (x - 300) * 0.11 + 10 * Math.sin(x / 140);
// Perspective scale on the sand: far (near the water) small, near the bottom edge big.
const k = (y) => 0.42 + ((y - 440) / 560) * 0.78;

// ---------- small drawing helpers ----------
function shadow(x, y, rx, ry, o = 0.18) {
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#7a5a2e" opacity="${o}"/>`;
}

function cloud(x, y, s) {
  const puffs = [[-60, 8, 34], [-28, -12, 40], [10, -22, 46], [50, -8, 38], [82, 8, 28], [20, 10, 44], [-30, 12, 34]];
  const base = puffs.map(([dx, dy, rr]) => `<circle cx="${n(x + dx * s)}" cy="${n(y + dy * s)}" r="${n(rr * s)}"/>`).join('');
  const shade = puffs.map(([dx, dy, rr]) => `<circle cx="${n(x + dx * s + 4 * s)}" cy="${n(y + dy * s + 8 * s)}" r="${n(rr * s * 0.92)}"/>`).join('');
  return `<g fill="#cfe4f2" opacity="0.9">${shade}</g><g fill="#ffffff">${base}</g>` +
    `<rect x="${n(x - 90 * s)}" y="${n(y + 18 * s)}" width="${n(190 * s)}" height="${n(26 * s)}" rx="${n(13 * s)}" fill="#fff"/>`;
}

function gullFly(x, y, s, rot = 0) {
  return `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})" d="M-14 2 Q-8 -8 0 1 Q8 -8 14 2" fill="none" stroke="#4b5560" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function gullStand(x, y, s, flip = 1) {
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s * flip)} ${n(s)})">` +
    shadow(0, 22, 18, 4, 0.2) +
    `<path d="M-2 14 L-4 22 M4 14 L4 22" stroke="#e8a33a" stroke-width="2"/>` +
    `<path d="M-20 4 C-14 -4 0 -6 10 -2 C16 0 18 8 14 14 C6 18 -10 16 -20 4 Z" fill="#fbfbf8" stroke="#8d97a0" stroke-width="1.6"/>` +
    `<path d="M-22 2 C-12 -2 2 0 8 6 C0 10 -12 10 -22 2 Z" fill="#9aa6b0" stroke="#6c7882" stroke-width="1.2"/>` +
    `<path d="M-24 1 L-18 4 L-22 6 Z" fill="#30363c"/>` +
    `<circle cx="14" cy="-6" r="7" fill="#fbfbf8" stroke="#8d97a0" stroke-width="1.6"/>` +
    `<circle cx="16" cy="-7" r="1.3" fill="#222"/>` +
    `<path d="M20 -6 L28 -4 L20 -3 Z" fill="#f2b632" stroke="#b77e12" stroke-width="0.8"/>` +
    `<circle cx="26" cy="-4" r="1" fill="#d6453a"/></g>`;
}

function tuft(x, y, s, col, dry) {
  let d = '';
  const cnt = 7 + Math.floor(R() * 6);
  for (let i = 0; i < cnt; i++) {
    const a = r(-1.0, 1.0);
    const len = r(20, 44) * s;
    const bend = r(-10, 10) * s;
    const bx = x + r(-5, 5) * s;
    const tx = bx + Math.sin(a) * len + bend;
    const ty = y - Math.cos(a) * len;
    d += `M${n(bx)} ${n(y)} Q${n(bx + Math.sin(a) * len * 0.4)} ${n(y - Math.cos(a) * len * 0.7)} ${n(tx)} ${n(ty)}`;
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(1.8 * s)}" stroke-linecap="round"/>` +
    (dry ? `<path d="M${n(x - 3 * s)} ${n(y)} q${n(4 * s)} ${n(-14 * s)} ${n(14 * s)} ${n(-30 * s)}" fill="none" stroke="#cdbb7c" stroke-width="${n(1.6 * s)}" stroke-linecap="round"/>` : '');
}

function flowerDune(x, y, s) {
  const col = pick(['#e86a92', '#f08cb0', '#d9558a', '#f6d24a']);
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">`;
  g += `<path d="M0 0 q-2 -10 0 -18" stroke="#6f8a3c" stroke-width="2" fill="none"/>`;
  g += `<path d="M0 -8 q-8 -2 -10 4 q6 2 10 -4 Z" fill="#7f9b44"/>`;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g += `<circle cx="${n(Math.cos(a) * 5)}" cy="${n(-20 + Math.sin(a) * 5)}" r="4.2" fill="${col}"/>`;
  }
  g += `<circle cx="0" cy="-20" r="2.6" fill="#ffe27a"/></g>`;
  return g;
}

// --- shells & pebbles (the main decoy family) ---
function scallop(x, y, s, rot, col, dark) {
  let ribs = '';
  for (let i = -3; i <= 3; i++) ribs += `M0 4 L${n(i * 4.6)} -15`;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<path d="M0 6 L-18 -8 Q-16 -20 0 -20 Q16 -20 18 -8 Z" fill="${col}" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="${ribs}" stroke="${dark}" stroke-width="1" opacity="0.6"/>` +
    `<path d="M-6 4 L-9 9 L9 9 L6 4 Z" fill="${col}" stroke="${dark}" stroke-width="1.4"/></g>`;
}
function cockle(x, y, s, rot, col, dark) {
  let ribs = '';
  for (let i = -2; i <= 2; i++) ribs += `M${n(i * 2)} 6 Q${n(i * 5)} -4 ${n(i * 5.2)} -10`;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<path d="M-12 4 Q-14 -12 0 -13 Q14 -12 12 4 Q0 10 -12 4 Z" fill="${col}" stroke="${dark}" stroke-width="1.5"/>` +
    `<path d="${ribs}" stroke="${dark}" stroke-width="0.9" fill="none" opacity="0.55"/></g>`;
}
function whelk(x, y, s, rot, col, dark) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<path d="M0 -18 L8 -6 Q12 6 4 14 Q-2 18 -6 10 Q-10 0 -6 -8 Z" fill="${col}" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M-5 -6 Q3 -4 7 -8 M-7 2 Q3 4 10 0 M-5 9 Q1 10 6 8" stroke="${dark}" stroke-width="1" fill="none" opacity="0.7"/>` +
    `<ellipse cx="1" cy="6" rx="3" ry="5" fill="#f7e7d0" opacity="0.8"/></g>`;
}
function razor(x, y, s, rot) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<rect x="-24" y="-4" width="48" height="8" rx="4" fill="#c7b29a" stroke="#7d6750" stroke-width="1.3"/>` +
    `<path d="M-18 -2 L18 -2 M-16 1 L16 1" stroke="#9c7e9a" stroke-width="1.1" opacity="0.7"/></g>`;
}
function mussel(x, y, s, rot) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<path d="M0 -16 Q9 -12 9 2 Q8 14 0 16 Q-6 8 -6 -2 Q-6 -12 0 -16 Z" fill="#2f3b5a" stroke="#151c2e" stroke-width="1.4"/>` +
    `<path d="M-2 -10 Q4 -4 3 8" stroke="#7d8fc0" stroke-width="1.6" fill="none" opacity="0.7"/></g>`;
}
function pebble(x, y, s) {
  const col = pick(['#b9b1a4', '#9c958a', '#d6cbb8', '#8a8a86', '#c7a585', '#a88f74', '#e2d8c6', '#7d8a8c', '#d8c08c']);
  const rx = r(5, 11) * s, ry = rx * r(0.55, 0.85);
  return `<g transform="rotate(${n(r(-40, 40))} ${n(x)} ${n(y)})">` +
    `<ellipse cx="${n(x + 1.5 * s)}" cy="${n(y + 2 * s)}" rx="${n(rx)}" ry="${n(ry)}" fill="#8a6a3a" opacity="0.2"/>` +
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${col}" stroke="#6e665a" stroke-width="${n(1.1 * s)}"/>` +
    `<ellipse cx="${n(x - rx * 0.3)}" cy="${n(y - ry * 0.35)}" rx="${n(rx * 0.35)}" ry="${n(ry * 0.25)}" fill="#fff" opacity="0.35"/></g>`;
}
const SHELL_COLS = [
  ['#f4e3c8', '#b38d5e'], ['#f2c9a4', '#b27248'], ['#f7d9cf', '#b9786a'], ['#efe7d8', '#a59478'],
  ['#e9b57c', '#a96d34'], ['#f6efe3', '#b8a68a'], ['#f3c08f', '#b8763c'], ['#e8d0b0', '#9e7c55'],
];
function randomShell(x, y, s) {
  const [c, d] = pick(SHELL_COLS);
  const t = R();
  if (t < 0.32) return scallop(x, y, s, r(-60, 60), c, d);
  if (t < 0.6) return cockle(x, y, s, r(-80, 80), c, d);
  if (t < 0.74) return whelk(x, y, s, r(-90, 90), c, d);
  if (t < 0.86) return razor(x, y, s, r(-60, 60));
  return mussel(x, y, s, r(-90, 90));
}

// --- beach furniture ---
function parasol(x, y, s, cols, tilt = 0) {
  // y = ground point of the pole
  const h = 120 * s, w = 70 * s, top = y - h;
  let g = shadow(x + 26 * s, y + 4 * s, 62 * s, 14 * s, 0.16);
  g += `<g transform="rotate(${tilt} ${n(x)} ${n(y)})">`;
  g += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(top - 6 * s)}" stroke="#7b6a58" stroke-width="${n(3.2 * s)}"/>`;
  const segs = 8;
  for (let i = 0; i < segs; i++) {
    const x0 = x - w + (2 * w * i) / segs, x1 = x - w + (2 * w * (i + 1)) / segs;
    const ay = top - 22 * s;
    g += `<path d="M${n(x)} ${n(ay)} Q${n(x + (x0 - x) * 0.85)} ${n(ay + 4 * s)} ${n(x0)} ${n(top + 14 * s)} Q${n((x0 + x1) / 2)} ${n(top + 22 * s)} ${n(x1)} ${n(top + 14 * s)} Q${n(x + (x1 - x) * 0.85)} ${n(ay + 4 * s)} ${n(x)} ${n(ay)} Z" fill="${cols[i % cols.length]}" stroke="#00000033" stroke-width="${n(1 * s)}"/>`;
  }
  g += `<path d="M${n(x - w)} ${n(top + 14 * s)} Q${n(x)} ${n(top - 2 * s)} ${n(x + w)} ${n(top + 14 * s)}" fill="none" stroke="#ffffff" stroke-width="${n(1.2 * s)}" opacity="0.35"/>`;
  g += `<circle cx="${n(x)}" cy="${n(top - 23 * s)}" r="${n(3.4 * s)}" fill="#f6f1e6" stroke="#7b6a58" stroke-width="${n(1 * s)}"/>`;
  g += `</g>`;
  return g;
}

function windbreak(pts, h, cols, poleCol = '#8c6a46') {
  // pts: ground points of the poles, h: per-pole height (array)
  let g = '';
  // soft shadow strip
  g += `<path d="M${pts.map((p) => `${n(p[0] + 8)} ${n(p[1] + 3)}`).join(' L')} L${pts.slice().reverse().map((p) => `${n(p[0] + 24)} ${n(p[1] + 10)}`).join(' L')} Z" fill="#7a5a2e" opacity="0.14"/>`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const ha = h[i], hb = h[i + 1];
    const stripes = 3;
    for (let j = 0; j < stripes; j++) {
      const t0 = j / stripes, t1 = (j + 1) / stripes;
      const x0 = ax + (bx - ax) * t0, x1 = ax + (bx - ax) * t1;
      const y0 = ay + (by - ay) * t0, y1 = ay + (by - ay) * t1;
      const h0 = ha + (hb - ha) * t0, h1 = ha + (hb - ha) * t1;
      const sag = 3;
      g += `<path d="M${n(x0)} ${n(y0 - h0 * 0.06)} L${n(x1)} ${n(y1 - h1 * 0.06)} L${n(x1)} ${n(y1 - h1 * 0.92)} Q${n((x0 + x1) / 2)} ${n((y0 + y1) / 2 - (h0 + h1) / 2 * 0.92 + sag)} ${n(x0)} ${n(y0 - h0 * 0.92)} Z" fill="${cols[(i * stripes + j) % cols.length]}" stroke="#00000022" stroke-width="1"/>`;
    }
  }
  pts.forEach(([px, py], i) => {
    g += `<line x1="${n(px)}" y1="${n(py + 4)}" x2="${n(px)}" y2="${n(py - h[i])}" stroke="${poleCol}" stroke-width="${n(Math.max(2.5, h[i] / 22))}" stroke-linecap="round"/>`;
  });
  return g;
}

function deckchair(x, y, s, cols, flip = 1) {
  // Dutch folding beach chair seen from the side, facing right (or left with flip=-1)
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s * flip)} ${n(s)})">`;
  g += shadow(6, 2, 46, 8, 0.18);
  g += `<path d="M-30 0 L-6 -70 M10 0 L-18 -36 M26 0 L22 -30" stroke="#9a7148" stroke-width="5" stroke-linecap="round"/>`;
  g += `<path d="M-8 -66 Q-4 -30 22 -32 L26 -24 Q-14 -18 -16 -64 Z" fill="${cols[0]}" stroke="#00000033" stroke-width="1.5"/>`;
  g += `<path d="M-12 -65 Q-8 -28 23 -28" fill="none" stroke="${cols[1]}" stroke-width="5"/>`;
  g += `<path d="M-18 -36 L30 -34" stroke="#b58a5c" stroke-width="4" stroke-linecap="round"/>`;
  g += `</g>`;
  return g;
}

function towel(x, y, w, h, rot, fill, edge) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">` +
    `<rect x="${n(-w / 2 + 5)}" y="${n(-h / 2 + 6)}" width="${n(w)}" height="${n(h)}" rx="6" fill="#7a5a2e" opacity="0.15"/>` +
    `<rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="5" fill="${fill}" stroke="${edge}" stroke-width="2.5"/>` +
    `<path d="M${n(-w / 2 + 8)} ${n(-h / 2)} v${n(h)} M${n(w / 2 - 8)} ${n(-h / 2)} v${n(h)}" stroke="${edge}" stroke-width="1.4" opacity="0.6" stroke-dasharray="3 3"/>` +
    `</g>`;
}

function bucket(x, y, s, col, dark, upside = false) {
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">` + shadow(4, 2, 22, 6, 0.2);
  if (upside) {
    g += `<path d="M-16 0 L-11 -30 L11 -30 L16 0 Z" fill="${col}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<rect x="-18" y="-5" width="36" height="6" rx="2" fill="${col}" stroke="${dark}" stroke-width="2"/>` +
      `<path d="M-8 -26 L-11 -4" stroke="#fff" stroke-width="3" opacity="0.35"/>`;
  } else {
    g += `<path d="M-14 0 L-18 -32 L18 -32 L14 0 Z" fill="${col}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="-32" rx="18" ry="5" fill="${dark}" opacity="0.6" stroke="${dark}" stroke-width="2"/>` +
      `<path d="M-18 -30 Q0 -58 18 -30" fill="none" stroke="${dark}" stroke-width="2"/>` +
      `<path d="M-10 -26 L-8 -4" stroke="#fff" stroke-width="3" opacity="0.35"/>`;
  }
  return g + `</g>`;
}

function spade(x, y, s, rot, col, dark) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<rect x="-2.5" y="-40" width="5" height="34" rx="2" fill="${col}" stroke="${dark}" stroke-width="1.6"/>` +
    `<rect x="-8" y="-46" width="16" height="7" rx="3" fill="${col}" stroke="${dark}" stroke-width="1.6"/>` +
    `<path d="M-12 -8 L12 -8 L10 10 Q0 18 -10 10 Z" fill="${col}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
}

function mould(x, y, s, col, dark) {
  // sand mould (star/fish shaped toy) — yellow/blue decoy
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">` + shadow(2, 6, 14, 4, 0.18) +
    `<path d="M-14 4 L-12 -6 L12 -6 L14 4 Z" fill="${col}" stroke="${dark}" stroke-width="1.8"/>` +
    `<ellipse cx="0" cy="-6" rx="12" ry="4" fill="${dark}" opacity="0.5"/></g>`;
}

function ball(x, y, rr, cols) {
  let g = shadow(x + rr * 0.3, y + rr * 0.9, rr * 0.9, rr * 0.25, 0.2);
  g += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#fff" stroke="#6b6b6b" stroke-width="1.6"/>`;
  cols.forEach((c, i) => {
    const a0 = -90 + i * 120 + 20, a1 = a0 + 60;
    const p = (a) => [x + Math.cos((a * Math.PI) / 180) * rr, y + Math.sin((a * Math.PI) / 180) * rr];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    g += `<path d="M${n(x)} ${n(y)} L${n(x0)} ${n(y0)} A${n(rr)} ${n(rr)} 0 0 1 ${n(x1)} ${n(y1)} Z" fill="${c}"/>`;
  });
  g += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr * 0.2)}" fill="#fff" stroke="#999" stroke-width="1"/>`;
  g += `<ellipse cx="${n(x - rr * 0.4)}" cy="${n(y - rr * 0.45)}" rx="${n(rr * 0.25)}" ry="${n(rr * 0.14)}" fill="#fff" opacity="0.6"/>`;
  return g;
}

function swimRing(x, y, s, col, dark) {
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)} ${n(s * 0.55)})">` +
    `<ellipse cx="4" cy="8" rx="34" ry="30" fill="#7a5a2e" opacity="0.15"/>` +
    `<path d="M-30 0 A30 30 0 1 0 30 0 A30 30 0 1 0 -30 0 Z M-13 0 A13 13 0 1 1 13 0 A13 13 0 1 1 -13 0 Z" fill="${col}" fill-rule="evenodd" stroke="${dark}" stroke-width="2.6"/>` +
    `<path d="M-30 0 L-13 0 M30 0 L13 0 M0 -30 L0 -13 M0 30 L0 13" stroke="#fff" stroke-width="9"/>` +
    `</g>`;
}

function person(x, y, s, skin, suit, hair, armsUp = false, flip = 1) {
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s * flip)} ${n(s)})">`;
  g += shadow(6, 0, 12, 3, 0.2);
  g += `<path d="M-4 0 L-3 -16 M4 0 L3 -16" stroke="${skin}" stroke-width="4" stroke-linecap="round"/>`;
  g += `<path d="M-7 -16 L-6 -34 Q0 -37 6 -34 L7 -16 Z" fill="${skin}"/>`;
  g += `<path d="M-7 -16 L-6 -24 L6 -24 L7 -16 Z" fill="${suit}"/>`;
  g += armsUp
    ? `<path d="M-6 -32 L-12 -46 M6 -32 L12 -44" stroke="${skin}" stroke-width="3.2" stroke-linecap="round"/>`
    : `<path d="M-6 -32 L-9 -20 M6 -32 L9 -20" stroke="${skin}" stroke-width="3.2" stroke-linecap="round"/>`;
  g += `<circle cx="0" cy="-41" r="5.5" fill="${skin}"/>`;
  g += `<path d="M-5.5 -42 Q0 -50 5.5 -42 Q2 -45 -5.5 -42 Z" fill="${hair}"/>`;
  return g + `</g>`;
}

function kite(x, y, s, a, b, rot, tailDir = 1) {
  let g = `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">`;
  g += `<path d="M0 -40 L28 -6 L0 44 L-28 -6 Z" fill="${a}" stroke="#00000044" stroke-width="2"/>`;
  g += `<path d="M0 -40 L28 -6 L0 -6 Z M0 -6 L-28 -6 L0 44 Z" fill="${b}"/>`;
  g += `<path d="M0 -40 L0 44 M-28 -6 L28 -6" stroke="#5b4630" stroke-width="1.6"/>`;
  let d = 'M0 44';
  for (let i = 1; i <= 6; i++) d += ` Q${12 * tailDir * (i % 2 ? 1 : -1)} ${44 + i * 14 - 7} 0 ${44 + i * 14}`;
  g += `<path d="${d}" fill="none" stroke="#5b4630" stroke-width="1.4"/>`;
  for (let i = 1; i <= 5; i++) {
    g += `<path d="M0 ${44 + i * 15} l-6 -4 l0 8 Z M0 ${44 + i * 15} l6 -4 l0 8 Z" fill="${i % 2 ? b : a}"/>`;
  }
  return g + `</g>`;
}

function deltaKite(x, y, s, a, b, rot) {
  let g = `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">`;
  g += `<path d="M0 -26 L48 18 L0 10 L-48 18 Z" fill="${a}" stroke="#00000044" stroke-width="2" stroke-linejoin="round"/>`;
  g += `<path d="M0 -26 L16 3 L0 10 L-16 3 Z" fill="${b}"/>`;
  g += `<path d="M-24 4 L-30 14 M24 4 L30 14" stroke="#fff" stroke-width="3" opacity="0.7"/>`;
  g += `<path d="M-6 10 Q-14 40 -4 62 M6 10 Q16 38 8 64" fill="none" stroke="${b}" stroke-width="3"/>`;
  return g + `</g>`;
}

function sailboat(x, y, s, sail = '#fff', hull = '#2f5d86') {
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">` +
    `<path d="M-30 0 L30 0 L22 9 L-24 9 Z" fill="${hull}" stroke="#1b3550" stroke-width="1.5"/>` +
    `<line x1="0" y1="0" x2="0" y2="-62" stroke="#5c4b3b" stroke-width="2"/>` +
    `<path d="M2 -60 Q22 -30 26 -4 L2 -4 Z" fill="${sail}" stroke="#9aa6b0" stroke-width="1.2"/>` +
    `<path d="M-2 -54 Q-18 -28 -22 -4 L-2 -4 Z" fill="#e8604f" stroke="#a8352a" stroke-width="1.2"/>` +
    `<path d="M2 -40 L20 -40" stroke="#e8604f" stroke-width="3"/>` +
    `<path d="M-2 -66 l8 3 l-8 3 Z" fill="#e8604f"/>` +
    `<path d="M-36 12 Q-20 8 -6 12 M8 12 Q22 8 36 12" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.7"/></g>`;
}

function turbine(x, y, s, rot, spin = '') {
  const blades = [0, 120, 240].map((a) => `<path transform="rotate(${a + rot})" d="M0 0 L-1.4 -22 L0 -24 L1.4 -22 Z" fill="#e9f1f6"/>`).join('');
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" opacity="0.85">` +
    `<path d="M-1 0 L1 0 L0.6 30 L-0.6 30 Z" transform="translate(0 0)" fill="#e9f1f6"/>` +
    `<g${spin ? ` class="strand-rotor ${spin}"` : ''}>${blades}</g><circle r="1.6" fill="#dbe5ec"/></g>`;
}

function footprint(x, y, s, rot) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})" fill="#c9a76c" opacity="0.45">` +
    `<ellipse cx="-5" cy="0" rx="3.4" ry="6"/><ellipse cx="-5" cy="9" rx="2.6" ry="3"/>` +
    `<ellipse cx="5" cy="-8" rx="3.4" ry="6"/><ellipse cx="5" cy="1" rx="2.6" ry="3"/></g>`;
}

function seaweed(x, y, s, rot) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` +
    `<path d="M-30 0 Q-15 -10 0 -2 Q14 6 30 -4" fill="none" stroke="#4f6b2e" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M-20 -4 q4 -8 10 -6 M2 -2 q6 -9 12 -4 M14 2 q5 6 12 2 M-12 -2 q2 8 10 6" fill="none" stroke="#6d8a3a" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="-8" cy="-6" r="2.4" fill="#7f9b44"/><circle cx="10" cy="-4" r="2.2" fill="#7f9b44"/></g>`;
}

function driftwood(x, y, s, rot) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">` + shadow(4, 6, 46, 6, 0.18) +
    `<path d="M-46 -4 Q-20 -10 20 -6 L44 -10 L46 -4 L22 2 Q-20 6 -46 4 Z" fill="#b8a58a" stroke="#7a6a52" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M-36 -2 Q0 -6 30 -4 M20 -6 L30 -18" stroke="#7a6a52" stroke-width="1.6" fill="none"/></g>`;
}

function glass(x, y, s, col) {
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">` +
    `<path d="M-5 -14 L5 -14 L4 0 L-4 0 Z" fill="${col}" stroke="#ffffffaa" stroke-width="1"/>` +
    `<path d="M-5 -14 L5 -14" stroke="#fff" stroke-width="1.5"/><line x1="2" y1="-14" x2="5" y2="-22" stroke="#e8604f" stroke-width="1.2"/></g>`;
}

// ================================================================
// DEFS
// ================================================================
const defs = `
<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#5fb4e6"/><stop offset="0.6" stop-color="#9fd6f2"/><stop offset="1" stop-color="#e2f4fb"/>
</linearGradient>
<radialGradient id="${ID}-sunglow" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#fffbe0" stop-opacity="0.95"/><stop offset="0.35" stop-color="#fff2b0" stop-opacity="0.55"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/>
</radialGradient>
<linearGradient id="${ID}-sea" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#2d7aa6"/><stop offset="0.35" stop-color="#3796b7"/><stop offset="0.75" stop-color="#3fb0bb"/><stop offset="1" stop-color="#7fd6cb"/>
</linearGradient>
<linearGradient id="${ID}-sand" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#efdcb2"/><stop offset="0.5" stop-color="#ead3a2"/><stop offset="1" stop-color="#e2c48e"/>
</linearGradient>
<linearGradient id="${ID}-dune" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f1e0b8"/><stop offset="0.6" stop-color="#e3c995"/><stop offset="1" stop-color="#d4b67c"/>
</linearGradient>
<linearGradient id="${ID}-duneback" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#e3d3ac"/><stop offset="1" stop-color="#cdb98a"/>
</linearGradient>
<linearGradient id="${ID}-glass" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#bfe6f3"/><stop offset="0.5" stop-color="#6fb3cf"/><stop offset="1" stop-color="#3f7d9e"/>
</linearGradient>
<linearGradient id="${ID}-shallow" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#7fd6cb" stop-opacity="0"/><stop offset="1" stop-color="#bff0e4" stop-opacity="0.85"/>
</linearGradient>
<linearGradient id="${ID}-lens" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#3b5566"/><stop offset="0.5" stop-color="#1c2a33"/><stop offset="1" stop-color="#40616f"/>
</linearGradient>
<linearGradient id="${ID}-gold" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ffe189"/><stop offset="0.5" stop-color="#e5b23a"/><stop offset="1" stop-color="#b9861b"/>
</linearGradient>
<linearGradient id="${ID}-fish" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#5f8fae"/><stop offset="0.55" stop-color="#b9d3e0"/><stop offset="1" stop-color="#eef5f8"/>
</linearGradient>
<linearGradient id="${ID}-screen" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#7cc6ec"/><stop offset="1" stop-color="#f6b66d"/>
</linearGradient>
<linearGradient id="${ID}-bottle" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#2f7a4a"/><stop offset="0.45" stop-color="#6cc08a"/><stop offset="1" stop-color="#2a6a40"/>
</linearGradient>
<linearGradient id="${ID}-tube" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#e5781c"/><stop offset="0.45" stop-color="#ffab4a"/><stop offset="1" stop-color="#d0661a"/>
</linearGradient>
<pattern id="${ID}-pt-coral" width="22" height="22" patternUnits="userSpaceOnUse">
  <rect width="22" height="22" fill="#fff6ec"/><rect width="11" height="22" fill="#e8604f"/><rect x="11" width="3" height="22" fill="#ffcf3f"/><rect x="17" width="2.5" height="22" fill="#24476b"/>
</pattern>
<pattern id="${ID}-pt-blue" width="26" height="26" patternUnits="userSpaceOnUse">
  <rect width="26" height="26" fill="#2f6fa8"/><rect y="0" width="26" height="8" fill="#ffffff"/><rect y="14" width="26" height="4" fill="#7fc7e8"/>
</pattern>
<pattern id="${ID}-pt-dots" width="20" height="20" patternUnits="userSpaceOnUse">
  <rect width="20" height="20" fill="#ffd34d"/><circle cx="5" cy="5" r="3.2" fill="#fff"/><circle cx="15" cy="15" r="3.2" fill="#e8604f"/>
</pattern>
<pattern id="${ID}-pt-waves" width="40" height="20" patternUnits="userSpaceOnUse">
  <rect width="40" height="20" fill="#2aa3a6"/><path d="M0 10 Q10 2 20 10 T40 10" fill="none" stroke="#bff0e4" stroke-width="3"/><path d="M0 18 Q10 12 20 18 T40 18" fill="none" stroke="#1d6f73" stroke-width="2"/>
</pattern>
<pattern id="${ID}-pt-check" width="24" height="24" patternUnits="userSpaceOnUse">
  <rect width="24" height="24" fill="#fff"/><rect width="12" height="24" fill="#e8604f" opacity="0.55"/><rect width="24" height="12" fill="#e8604f" opacity="0.55"/>
</pattern>
<pattern id="${ID}-pt-pink" width="30" height="30" patternUnits="userSpaceOnUse">
  <rect width="30" height="30" fill="#f6a3b4"/><path d="M0 15 L15 0 L30 15 L15 30 Z" fill="#fbd0da"/><circle cx="15" cy="15" r="3" fill="#fff"/>
</pattern>
<pattern id="${ID}-pt-zig" width="24" height="16" patternUnits="userSpaceOnUse">
  <rect width="24" height="16" fill="#f7efe0"/><path d="M0 12 L6 4 L12 12 L18 4 L24 12" fill="none" stroke="#2f6fa8" stroke-width="3"/>
</pattern>
<pattern id="${ID}-pt-wicker" width="12" height="8" patternUnits="userSpaceOnUse">
  <rect width="12" height="8" fill="#c99a5b"/><path d="M0 4 Q3 0 6 4 T12 4" fill="none" stroke="#8d6434" stroke-width="1.6"/>
</pattern>
`;

// ================================================================
// BACKGROUND
// ================================================================
const B = [];

// --- sky ---
B.push(`<rect width="1600" height="320" fill="url(#${ID}-sky)"/>`);
B.push(`<circle cx="1250" cy="92" r="170" fill="url(#${ID}-sunglow)"/>`);
B.push(`<circle cx="1250" cy="92" r="46" fill="#fff4bf" stroke="#ffe27a" stroke-width="4"/>`);
const RAYS = [];
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2;
  RAYS.push(`<line x1="${n(1250 + Math.cos(a) * 58)}" y1="${n(92 + Math.sin(a) * 58)}" x2="${n(1250 + Math.cos(a) * (i % 2 ? 72 : 82))}" y2="${n(92 + Math.sin(a) * (i % 2 ? 72 : 82))}" stroke="#fff0a6" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`);
}
B.push(live('strand-rays', RAYS.join('')));
[[230, 66, 1.05], [700, 112, 0.75], [990, 52, 0.9], [1500, 168, 0.65], [470, 196, 0.45], [1110, 196, 0.42], [1590, 40, 0.7]]
  .forEach(([x, y, s], i) => B.push(live(`strand-cloud strand-cloud-${i + 1}`, cloud(x, y, s))));

// kite strings first so they sit behind kites
B.push(`<path d="M640 158 Q760 360 905 468" fill="none" stroke="#5b4630" stroke-width="1" opacity="0.55"/>`);
B.push(`<path d="M1062 168 Q1120 380 1118 476" fill="none" stroke="#5b4630" stroke-width="1" opacity="0.55"/>`);
B.push(`<path d="M820 70 Q930 300 974 478" fill="none" stroke="#5b4630" stroke-width="0.8" opacity="0.45"/>`);
// each kite swings about the point where its string is tied on, so the string stays attached
B.push(live('strand-kite strand-kite-1', kite(640, 120, 0.95, '#e8604f', '#ffcf3f', -14, 1)));
B.push(live('strand-kite strand-kite-2', deltaKite(1062, 150, 0.9, '#2aa3a6', '#ffffff', 10)));
B.push(live('strand-kite strand-kite-3', kite(820, 52, 0.5, '#7b5bd6', '#ffffff', 18, -1)));
B.push(live('strand-gull strand-gull-1', gullFly(380, 120, 1.1, -5) + gullFly(420, 96, 0.8, 8)),
  live('strand-gull strand-gull-2', gullFly(905, 210, 0.9, 0)),
  live('strand-gull strand-gull-3', gullFly(1360, 220, 1.2, -8) + gullFly(1400, 200, 0.8, 4)),
  live('strand-gull strand-gull-4', gullFly(560, 240, 0.6, 0)),
  live('strand-gull strand-gull-5', gullFly(1180, 250, 0.7, 6)),
  live('strand-gull strand-gull-6', gullFly(1540, 92, 0.9, -4)));

// --- horizon: wind farm & ships ---
// turbines 4–6 stand behind the lifeguard cabin, so only the visible ones turn
for (let i = 0; i < 9; i++) B.push(turbine(1280 + i * 36 + (i % 2) * 8, 268 + (i % 3), 0.95 - (i % 3) * 0.1, i * 37, i >= 4 && i <= 6 ? '' : `strand-rotor-${i + 1}`));
B.push(`<path d="M560 299 L640 299 L636 292 L622 292 L622 284 L612 284 L612 292 L566 292 Z" fill="#7d8fa0" opacity="0.8"/>`);
B.push(`<g opacity="0.75"><rect x="572" y="286" width="10" height="6" fill="#d06a5a"/><rect x="584" y="286" width="10" height="6" fill="#5c87b0"/><rect x="596" y="286" width="10" height="6" fill="#e7b94a"/></g>`);
B.push(`<path d="M1150 300 L1200 300 L1196 295 L1185 295 L1185 289 L1179 289 L1179 295 L1154 295 Z" fill="#8a9bab" opacity="0.7"/>`);

// --- sea ---
B.push(`<rect y="298" width="1600" height="300" fill="url(#${ID}-sea)"/>`);
B.push(`<rect y="298" width="1600" height="3" fill="#ffffff" opacity="0.35"/>`);
// sun glitter column — the upper part twinkles in three groups; the lowest glints stay still
// because they reach down to where the fish lies
const GLINT = [[], [], []];
for (let i = 0; i < 60; i++) {
  const y = r(304, 470), w = r(4, 18) * (0.4 + (y - 300) / 200);
  (y < 440 ? GLINT[i % 3] : B).push(`<rect x="${n(1250 + r(-40, 40) * (0.5 + (y - 300) / 150) - w / 2)}" y="${n(y)}" width="${n(w)}" height="1.6" rx="0.8" fill="#fffbe0" opacity="${n(r(0.4, 0.85))}"/>`);
}
GLINT.forEach((g, i) => B.push(live(`strand-glint strand-glint-${i + 1}`, g.join(''))));
// wave strokes, denser and bigger towards the shore. Five patches of open water drift gently;
// their rectangles are chosen to stay clear of the fish, the bottle, the duck, the cap and the
// ice cream (whatever lies behind the pavilion and the dunes is left alone).
const SWELL = [[], [], [], [], []];
const swell = (x, y) => {
  if (y < 372) return x >= 790 && x < 1360 ? SWELL[0] : B;
  if (x >= 1370) return SWELL[1];
  if (y < 440) return x >= 790 && x < 1250 ? SWELL[2] : B;
  if (x >= 1040 && x < 1230) return SWELL[3];
  return x >= 790 && x < 955 ? SWELL[4] : B;
};
for (let y = 304; y < 560; y += 4 + (y - 300) * 0.05) {
  const p = (y - 298) / 260;
  const step = 30 + p * 70;
  for (let x = r(-20, 20); x < 1620; x += r(step * 0.6, step * 1.4)) {
    if (y > shoreY(x) - 6) continue;
    const w = (6 + p * 26) * r(0.6, 1.3);
    const hgt = 1 + p * 4;
    const into = swell(x, y);
    into.push(`<path d="M${n(x)} ${n(y)} q${n(w / 2)} ${n(-hgt)} ${n(w)} 0" fill="none" stroke="#ffffff" stroke-width="${n(0.8 + p * 1.6)}" stroke-linecap="round" opacity="${n(0.25 + p * 0.45)}"/>`);
    if (R() < 0.3) into.push(`<path d="M${n(x + w * 0.2)} ${n(y + hgt + 1)} q${n(w / 2)} ${n(-hgt * 0.6)} ${n(w)} 0" fill="none" stroke="#1f6c8f" stroke-width="${n(0.6 + p)}" opacity="0.3"/>`);
  }
}
SWELL.forEach((g, i) => B.push(live(`strand-swell strand-swell-${i + 1}`, g.join(''))));

// sailboats
B.push(live('strand-boat strand-boat-1', sailboat(880, 352, 0.95)),
  live('strand-boat strand-boat-2', sailboat(1520, 318, 0.42, '#fff6d8', '#a8352a')),
  live('strand-boat strand-boat-3', sailboat(1210, 330, 0.35, '#ffffff', '#24476b')));
// a swimmer and a buoy (both bob; the buoy behind the pavilion stays put)
B.push(`<g class="strand-bob strand-bob-1"><circle cx="1335" cy="412" r="7" fill="#e8604f" stroke="#a8352a" stroke-width="1.5"/><path d="M1325 415 q10 -6 20 0" stroke="#fff" fill="none" stroke-width="1.5"/></g>`);
B.push(`<g class="strand-bob strand-bob-2"><circle cx="1010" cy="398" r="4.5" fill="#d9a27a"/><path d="M1001 402 q9 -5 18 0" stroke="#fff" fill="none" stroke-width="1.5" opacity="0.8"/></g>`);
B.push(`<g><ellipse cx="680" cy="385" rx="5" ry="3" fill="#ffcf3f" stroke="#c8961a"/><line x1="680" y1="382" x2="680" y2="370" stroke="#555" stroke-width="1.2"/><path d="M680 370 l7 3 l-7 3 Z" fill="#e8604f"/></g>`);

// shallow water glow over the last stretch before the shore
{
  let d = 'M0 380';
  for (let x = 0; x <= 1600; x += 20) d += ` L${x} ${n(shoreY(x) - 34)}`;
  for (let x = 1600; x >= 0; x -= 20) d += ` L${x} ${n(shoreY(x) + 2)}`;
  B.push(`<path d="${d} Z" fill="url(#${ID}-shallow)"/>`);
}

// --- sand (with wet band along the waterline) ---
{
  let d = 'M0 ' + n(shoreY(0));
  for (let x = 0; x <= 1600; x += 20) d += ` L${x} ${n(shoreY(x))}`;
  d += ' L1600 1000 L0 1000 Z';
  B.push(`<path d="${d}" fill="url(#${ID}-sand)"/>`);
  let w = 'M0 ' + n(shoreY(0));
  for (let x = 0; x <= 1600; x += 20) w += ` L${x} ${n(shoreY(x))}`;
  for (let x = 1600; x >= 0; x -= 20) w += ` L${x} ${n(shoreY(x) + 16 + 8 * Math.sin(x / 60))}`;
  B.push(`<path d="${w} Z" fill="${C.wet}" opacity="0.55"/>`);
  // foam lines. The two outer lines are cut into pieces so four stretches of surf can wash up the
  // beach and back; the cuts fall where a hidden object is near (ice cream, bottle, fish) and those
  // pieces stay still. The opacity sits on the row's group so the overlapping round caps at a cut
  // don't show as brighter dots.
  const CUTS = [0, 540, 680, 720, 950, 1040, 1250, 1370, 1600];
  for (let row = 0; row < 3; row++) {
    const off = [-2, -14, -26][row];
    const pts = [];
    for (let x = 0; x <= 1600; x += 10) pts.push([x, n(shoreY(x) + off + 2.5 * Math.sin(x / 13 + row * 2))]);
    const seg = (a, b) => `<path d="${pts.filter(([x]) => x >= a && x <= b).map(([x, y], j) => (j ? 'L' : 'M') + x + ' ' + y).join(' ')}"/>`;
    let f = '';
    for (let c = 0; c < CUTS.length - 1; c++) {
      const piece = seg(CUTS[c], CUTS[c + 1]);
      f += row && c % 2 ? live(`strand-surf strand-surf-${row}${(c + 1) / 2}`, piece) : piece;
    }
    B.push(`<g fill="none" stroke="#ffffff" stroke-width="${[4, 2.6, 1.8][row]}" stroke-linecap="round" stroke-linejoin="round" opacity="${[0.95, 0.75, 0.55][row]}">${f}</g>`);
  }
  for (let i = 0; i < 90; i++) {
    const x = r(300, 1600), y = shoreY(x) + r(-6, 2);
    B.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r(1, 3))}" fill="#fff" opacity="0.85"/>`);
  }
}

// sand texture: ripples & speckles
for (let i = 0; i < 160; i++) {
  const x = r(0, 1600), y = r(shoreY(x) + 25, 1000);
  const s = k(y), w = r(20, 60) * s;
  B.push(`<path d="M${n(x)} ${n(y)} q${n(w / 2)} ${n(-4 * s)} ${n(w)} 0" fill="none" stroke="#cfae74" stroke-width="${n(1.4 * s)}" opacity="0.45"/>`);
}
for (let i = 0; i < 520; i++) {
  const x = r(0, 1600), y = r(shoreY(x) + 18, 1000);
  B.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r(0.6, 1.8) * k(y))}" fill="${pick(['#c9a76c', '#fff4dc', '#b98f55', '#d8bb86'])}" opacity="0.7"/>`);
}
// footprints trails
for (let t = 0; t < 3; t++) {
  let x = [520, 980, 1300][t], y = [990, 990, 990][t];
  const dx = [0.2, -0.15, -0.25][t];
  for (let i = 0; i < 14; i++) {
    B.push(footprint(x + (i % 2 ? 10 : -10) * k(y), y, k(y) * 0.8, dx * 60));
    y -= 34 * k(y); x += dx * 34 * k(y) * 3;
    if (y < 560) break;
  }
}

// --- breakwater (strekdam) ---
{
  const bx = 1250, by = 612, tx = 1032, ty = 322;
  const P = (t) => [bx + (tx - bx) * t, by + (ty - by) * (1 - Math.pow(1 - t, 1.6))];
  const W = (t) => 34 * (1 - t) + 3;
  // stone body
  let top = '', bot = '';
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, [x, y] = P(t), w = W(t);
    top += (i ? ' L' : 'M') + n(x - w) + ' ' + n(y);
    bot = ` L${n(x + w)} ${n(y + w * 0.35)}` + bot;
  }
  B.push(`<path d="${top}${bot} Z" fill="#5d6a66" stroke="#3b4442" stroke-width="2"/>`);
  for (let i = 0; i < 70; i++) {
    const t = Math.pow(R(), 1.3), [x, y] = P(t), w = W(t);
    const sx = x + r(-w, w), sy = y + r(-w * 0.15, w * 0.3);
    const rr = (3 + 9 * (1 - t)) * r(0.6, 1.2);
    B.push(`<ellipse cx="${n(sx)}" cy="${n(sy)}" rx="${n(rr)}" ry="${n(rr * 0.65)}" fill="${pick(['#6e7a76', '#4f5a57', '#7c8784', '#58635f', '#465a4a'])}" stroke="#2f3735" stroke-width="${n(0.6 + (1 - t))}"/>`);
    if (R() < 0.3) B.push(`<ellipse cx="${n(sx)}" cy="${n(sy - rr * 0.3)}" rx="${n(rr * 0.8)}" ry="${n(rr * 0.3)}" fill="#6f8a3c" opacity="0.6"/>`);
  }
  // foam where waves break against it
  for (let i = 0; i < 26; i++) {
    const t = r(0.12, 0.95), [x, y] = P(t), w = W(t);
    B.push(`<ellipse cx="${n(x - w - r(0, 6))}" cy="${n(y + r(-2, 4))}" rx="${n(r(3, 10) * (1 - t * 0.7))}" ry="${n(r(1.5, 3) * (1 - t * 0.6))}" fill="#fff" opacity="0.85"/>`);
  }
  // two rows of wooden poles
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 16; i++) {
      const t = Math.pow(i / 16, 1.15), [x, y] = P(t), w = W(t);
      const px = x + (row ? w * 0.45 : -w * 0.45), py = y + (row ? w * 0.08 : -w * 0.05);
      const ph = 52 * (1 - t) + 6, pw = 9 * (1 - t) + 1.5;
      B.push(`<rect x="${n(px - pw / 2)}" y="${n(py - ph)}" width="${n(pw)}" height="${n(ph)}" rx="${n(pw / 3)}" fill="${row ? '#6b4a2c' : '#7d5a38'}" stroke="#3e2a18" stroke-width="${n(0.5 + pw / 8)}"/>`);
      B.push(`<ellipse cx="${n(px)}" cy="${n(py - ph)}" rx="${n(pw / 2)}" ry="${n(pw / 5)}" fill="#a57c52"/>`);
      B.push(`<rect x="${n(px - pw / 2)}" y="${n(py - ph * 0.3)}" width="${n(pw)}" height="${n(ph * 0.3)}" fill="#3d5a2e" opacity="0.45"/>`);
    }
  }
  // gulls on poles
  B.push(gullStand(1195 - 6, 520 - 30, 0.55, -1), gullStand(1123, 433, 0.36, 1));
}

// --- back dune + lighthouse ---
B.push(`<path d="M0 120 C90 96 190 104 280 150 C360 190 430 240 520 300 L560 470 L0 470 Z" fill="url(#${ID}-duneback)"/>`);
{
  // lighthouse (red & white, on the back dune)
  const lx = 168, ly = 120;
  B.push(`<path d="M${lx - 16} ${ly} L${lx - 10} ${ly - 82} L${lx + 10} ${ly - 82} L${lx + 16} ${ly} Z" fill="#fff" stroke="#8b7f74" stroke-width="2"/>`);
  for (let i = 0; i < 3; i++) {
    const y0 = ly - 14 - i * 26, y1 = y0 - 13;
    const w0 = 16 - (6 * (ly - y0)) / 82, w1 = 16 - (6 * (ly - y1)) / 82;
    B.push(`<path d="M${n(lx - w0)} ${n(y0)} L${n(lx - w1)} ${n(y1)} L${n(lx + w1)} ${n(y1)} L${n(lx + w0)} ${n(y0)} Z" fill="#d6453a"/>`);
  }
  B.push(`<rect x="${lx - 14}" y="${ly - 88}" width="28" height="6" fill="#333"/>`);
  B.push(`<rect x="${lx - 8}" y="${ly - 104}" width="16" height="16" fill="#fff3a6" stroke="#333" stroke-width="2"/>`);
  B.push(`<path d="M${lx - 11} ${ly - 104} L${lx} ${ly - 116} L${lx + 11} ${ly - 104} Z" fill="#d6453a" stroke="#333" stroke-width="2"/>`);
  B.push(`<rect x="${lx - 4}" y="${ly - 30}" width="8" height="12" rx="3" fill="#2f5d86"/>`);
  // houses peeking over the back dune
  for (let i = 0; i < 4; i++) {
    const hx = 250 + i * 46, hy = 168 + i * 22;
    B.push(`<path d="M${hx} ${hy} L${hx} ${hy - 22} L${hx + 15} ${hy - 36} L${hx + 30} ${hy - 22} L${hx + 30} ${hy} Z" fill="${pick(['#f2ece0', '#e6d3b8', '#d9e4ea'])}" stroke="#8b7f74" stroke-width="1.5"/>`);
    B.push(`<path d="M${hx - 3} ${hy - 21} L${hx + 15} ${hy - 38} L${hx + 33} ${hy - 21}" fill="none" stroke="#a8352a" stroke-width="5" stroke-linejoin="round"/>`);
    B.push(`<rect x="${hx + 10}" y="${hy - 16}" width="10" height="9" fill="#6fb3cf" stroke="#8b7f74"/>`);
  }
}
for (let i = 0; i < 70; i++) {
  const x = r(0, 520), top = x < 280 ? 120 + (x / 280) * 30 : 150 + ((x - 280) / 240) * 150;
  B.push(tuft(x, top + r(4, 40), r(0.4, 0.7), pick(['#a7b46a', '#b9bf7a', '#93a85a']), false));
}

// --- strandtent (beach pavilion) ---
{
  const X0 = 400, X1 = 780;
  // stilts
  B.push(`<path d="M${X0 - 10} 446 L${X1 + 30} 446 L${X1 + 60} 486 L${X0 + 20} 488 Z" fill="#7a5a2e" opacity="0.22"/>`);
  for (let x = X0 + 10; x <= X1 - 6; x += 38) B.push(`<rect x="${x}" y="440" width="8" height="${n(shoreY(x) + 40 - 440)}" fill="#8c6a46" stroke="#5a4028" stroke-width="1.5"/>`);
  B.push(`<path d="M${X0 + 14} 452 L${X0 + 52} 476 M${X0 + 52} 452 L${X0 + 90} 476 M${X1 - 80} 452 L${X1 - 42} 476" stroke="#6e4f30" stroke-width="2"/>`);
  // building
  B.push(`<rect x="430" y="282" width="320" height="146" fill="#f6f1e6" stroke="#7d8a8c" stroke-width="2"/>`);
  for (let y = 290; y < 428; y += 9) B.push(`<line x1="430" y1="${y}" x2="750" y2="${y}" stroke="#d9d2c2" stroke-width="1.2"/>`);
  // windows
  for (let i = 0; i < 4; i++) {
    const wx = 446 + i * 66;
    if (i === 2) continue;
    B.push(`<rect x="${wx}" y="304" width="54" height="72" fill="url(#${ID}-glass)" stroke="${C.tealDark}" stroke-width="4"/>`);
    B.push(`<path d="M${wx + 27} 304 v72 M${wx} 340 h54" stroke="${C.tealDark}" stroke-width="2.5"/>`);
    B.push(`<path d="M${wx + 6} 370 L${wx + 22} 310 M${wx + 16} 370 L${wx + 30} 318" stroke="#fff" stroke-width="3" opacity="0.4"/>`);
    // little lamp silhouettes
    B.push(`<path d="M${wx + 10} 310 v6 l-5 6 h10 l-5 -6" fill="#ffd34d" stroke="#5a4028" stroke-width="1" opacity="0.8"/>`);
  }
  // door
  B.push(`<rect x="578" y="316" width="50" height="112" fill="${C.teal}" stroke="${C.tealDark}" stroke-width="3"/>`);
  B.push(`<rect x="586" y="326" width="34" height="46" fill="url(#${ID}-glass)" stroke="${C.tealDark}" stroke-width="2"/>`);
  B.push(`<circle cx="620" cy="384" r="3" fill="#ffd34d"/>`);
  // roof & awning
  B.push(`<rect x="414" y="266" width="352" height="18" rx="3" fill="${C.tealDark}" stroke="#123f42" stroke-width="2"/>`);
  for (let i = 0; i < 16; i++) {
    const ax = 420 + i * 21.5;
    B.push(`<path d="M${n(ax)} 284 L${n(ax + 21.5)} 284 L${n(ax + 21.5)} 296 Q${n(ax + 10.75)} 304 ${n(ax)} 296 Z" fill="${i % 2 ? '#fff' : C.coral}" stroke="#00000022"/>`);
  }
  // roof railing + sign + flags
  B.push(`<rect x="420" y="246" width="340" height="4" fill="#fff" stroke="#7d8a8c"/>`);
  for (let x = 424; x <= 756; x += 22) B.push(`<rect x="${x}" y="246" width="3" height="20" fill="#fff" stroke="#7d8a8c" stroke-width="0.6"/>`);
  B.push(`<rect x="506" y="226" width="168" height="30" rx="6" fill="${C.yellow}" stroke="${C.yellowDark}" stroke-width="2.5"/>`);
  B.push(`<text x="590" y="246" font-family="Trebuchet MS, Verdana, sans-serif" font-size="14" font-weight="700" fill="#24476b" text-anchor="middle">PAVILJOEN ZEEZICHT</text>`);
  [[440, '#e8604f', '#fff'], [700, '#2aa3a6', '#ffcf3f'], [752, '#ffcf3f', '#e8604f']].forEach(([fx, a, b], i) => {
    B.push(`<line x1="${fx}" y1="266" x2="${fx}" y2="196" stroke="#7d8a8c" stroke-width="2.5"/>`);
    let flag = `<path d="M${fx} 198 q16 -4 30 4 q-14 6 -30 10 Z" fill="${a}"/><path d="M${fx} 204 q14 -1 24 3 l-24 3 Z" fill="${b}"/>`;
    if (i === 0) {
      // NL flag on the first pole
      flag += `<rect x="${fx}" y="198" width="30" height="6" fill="#ae1c28"/><rect x="${fx}" y="204" width="30" height="6" fill="#fff"/><rect x="${fx}" y="210" width="30" height="6" fill="#21468b"/>`;
    }
    B.push(live(`strand-flag strand-flag-${i + 1}`, flag));
  });
  // string lights over the terrace
  B.push(`<path d="M414 300 Q480 330 540 304 Q600 330 660 304 Q720 330 770 300" fill="none" stroke="#5a4028" stroke-width="1"/>`);
  for (let i = 0; i < 18; i++) {
    const t = i / 17, x = 414 + t * 356;
    const seg = (x - 414) / 120 % 1;
    const y = 300 + Math.sin(seg * Math.PI) * 24 + (x < 540 ? 0 : 4);
    B.push(`<circle cx="${n(x)}" cy="${n(y)}" r="3" fill="${['#ffd34d', '#e8604f', '#7fd6cb', '#fff'][i % 4]}"/>`);
  }
  // deck
  B.push(`<rect x="${X0 - 20}" y="426" width="${X1 - X0 + 40}" height="18" fill="#c79a6a" stroke="#6e4f30" stroke-width="2"/>`);
  for (let x = X0 - 16; x < X1 + 20; x += 14) B.push(`<line x1="${x}" y1="427" x2="${x}" y2="443" stroke="#9a7148" stroke-width="1"/>`);
  // potted plants
  // (only the left plant sways: the right one's leaves reach towards the ice cream)
  [[436, 426], [744, 426]].forEach(([px, py], i) => {
    B.push(`<path d="M${px - 10} ${py} L${px - 12} ${py - 18} L${px + 12} ${py - 18} L${px + 10} ${py} Z" fill="#d17b4c" stroke="#8d4b2a" stroke-width="1.5"/>`);
    const plant = tuft(px, py - 18, 0.8, '#5f8a3a', false);
    B.push(i ? plant : live('strand-sway strand-sway-1', plant));
  });
  // terrace tables with parasols, chairs and drinks (decoys around the ice cream)
  [[486, '#e8604f'], [596, '#2aa3a6'], [700, '#ffcf3f']].forEach(([tx, pc], ti) => {
    B.push(parasol(tx, 430, 0.62, [pc, '#ffffff']));
    B.push(`<rect x="${tx - 30}" y="402" width="60" height="6" rx="2" fill="#f6f1e6" stroke="#7d8a8c" stroke-width="1.5"/>`);
    B.push(`<path d="M${tx - 24} 408 L${tx - 26} 430 M${tx + 24} 408 L${tx + 26} 430" stroke="#7d8a8c" stroke-width="2.5"/>`);
    // chairs
    [-44, 44].forEach((dx) => {
      B.push(`<path d="M${tx + dx - 9} 430 L${tx + dx - 9} 414 L${tx + dx + 9} 414 L${tx + dx + 9} 430 M${tx + dx + (dx < 0 ? -9 : 9)} 414 L${tx + dx + (dx < 0 ? -11 : 11)} 396" stroke="#5a4028" stroke-width="2.5" fill="none"/>`);
      B.push(`<rect x="${tx + dx - 10}" y="411" width="20" height="4" fill="${pick(['#e8604f', '#2aa3a6', '#fff'])}" stroke="#5a4028"/>`);
    });
    B.push(glass(tx - 18, 402, 0.8, '#f2a33c'));
    if (ti !== 1) B.push(glass(tx + 16, 402, 0.8, '#e86a92'));
    B.push(`<ellipse cx="${tx + 2}" cy="401" rx="6" ry="2" fill="#fff" stroke="#999"/>`);
    if (ti === 2) B.push(`<path d="M${tx - 4} 400 q4 -10 8 0 Z" fill="#f6efe3" stroke="#b38d5e"/>`);
  });
  // chalkboard menu
  B.push(`<path d="M394 446 L402 404 L428 404 L436 446 M402 404 L398 446 M428 404 L432 446" stroke="#6e4f30" stroke-width="2" fill="none"/><rect x="400" y="406" width="30" height="28" fill="#2b3a33" stroke="#6e4f30" stroke-width="2"/>`);
  B.push(`<path d="M404 414 h20 M404 420 h14 M404 426 h18" stroke="#fff" stroke-width="1.4" opacity="0.8"/>`);
  // stairs down to the sand
  for (let i = 0; i < 4; i++) B.push(`<rect x="${780 + i * 4}" y="${444 + i * 9}" width="34" height="5" fill="#c79a6a" stroke="#6e4f30" stroke-width="1.5"/>`);
  B.push(`<line x1="814" y1="428" x2="824" y2="480" stroke="#6e4f30" stroke-width="3"/>`);
}

// --- front dune (left), drawn over the pavilion's back corner ---
B.push(`<path d="M0 226 C80 200 190 212 270 262 C330 300 360 360 412 430 C440 466 480 490 540 506 C430 520 300 540 0 560 Z" fill="url(#${ID}-dune)"/>`);
B.push(`<path d="M270 262 C330 300 360 360 412 430 C440 466 480 490 540 506 C470 500 420 470 380 420 C340 370 310 300 270 262 Z" fill="#c9a56b" opacity="0.45"/>`);
// sand fence (stuifschutting) along the dune path
for (let i = 0; i < 14; i++) {
  const x = 40 + i * 24, y = 262 + i * 13 + Math.sin(i) * 3;
  B.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 22}" stroke="#8c6a46" stroke-width="3" stroke-linecap="round"/>`);
  if (i < 13) B.push(`<path d="M${x} ${y - 18} L${x + 24} ${y - 5} M${x} ${y - 8} L${x + 24} ${y + 5}" stroke="#a07b52" stroke-width="2"/>`);
}
// dune path
B.push(`<path d="M30 238 Q150 300 230 380 Q300 450 380 540" fill="none" stroke="#d9bd86" stroke-width="30" stroke-linecap="round" opacity="0.55"/>`);
B.push(`<path d="M30 238 Q150 300 230 380 Q300 450 380 540" fill="none" stroke="#f4e4c0" stroke-width="22" stroke-linecap="round"/>`);
for (let i = 0; i < 16; i++) {
  const t = i / 15, x = (1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 190 + t * t * 380, y = (1 - t) * (1 - t) * 238 + 2 * (1 - t) * t * 340 + t * t * 540;
  B.push(footprint(x + (i % 2 ? 4 : -4), y, 0.5 + t * 0.3, 40 - t * 10));
}
// marram grass on the front dune: lots of tufts, denser on the crest
for (let i = 0; i < 190; i++) {
  const x = r(0, 520);
  const crest = x < 270 ? 226 - 26 * Math.sin((x / 270) * Math.PI) + (x / 270) * 36 : 262 + (x - 270) * 0.9;
  const y = crest + r(6, x < 300 ? 210 : 70);
  if (y > 540) continue;
  if (Math.abs(y - (238 + (x - 30) * 0.62)) < 14 && x < 380) continue; // keep the path clear
  const grass = tuft(x, y, r(0.6, 1.15) * (0.7 + (y - 220) / 600), pick([C.grass, '#b4c071', '#8aa553', '#a9b96a']), R() < 0.3);
  // every few low tufts (well below the butterfly) sway in the sea breeze
  B.push(y > 440 && i % 6 === 0 ? live(`strand-sway strand-sway-${2 + (i % 4)}`, grass) : grass);
}
for (let i = 0; i < 26; i++) {
  const x = r(10, 330), y = r(300, 500);
  B.push(flowerDune(x, y, r(0.55, 0.9)));
}
// sign post at the beach entrance
B.push(`<line x1="372" y1="540" x2="372" y2="480" stroke="#6e4f30" stroke-width="4"/><rect x="346" y="474" width="52" height="22" rx="3" fill="#2f6fa8" stroke="#1b3550" stroke-width="2"/>`);
B.push(`<text x="372" y="489" font-family="Verdana, sans-serif" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">STRAND 12</text>`);

// --- lifeguard post (right) ---
{
  const cx = 1475;
  B.push(shadow(cx + 30, 616, 80, 12, 0.2));
  B.push(`<path d="M${cx - 50} 612 L${cx - 36} 330 M${cx + 50} 612 L${cx + 36} 330 M${cx - 6} 616 L${cx - 2} 330" stroke="#9a7148" stroke-width="8" stroke-linecap="round"/>`);
  B.push(`<path d="M${cx - 46} 540 L${cx + 44} 450 M${cx + 46} 540 L${cx - 44} 450 M${cx - 42} 440 L${cx + 40} 370 M${cx + 42} 440 L${cx - 40} 370" stroke="#7d5a38" stroke-width="3.5"/>`);
  // ladder
  B.push(`<path d="M${cx - 92} 614 L${cx - 52} 334 M${cx - 70} 616 L${cx - 30} 336" stroke="#b58a5c" stroke-width="4"/>`);
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    B.push(`<line x1="${n(cx - 92 + 40 * t)}" y1="${n(614 - 280 * t)}" x2="${n(cx - 70 + 40 * t)}" y2="${n(616 - 280 * t)}" stroke="#b58a5c" stroke-width="3"/>`);
  }
  // platform & railing
  B.push(`<rect x="${cx - 74}" y="326" width="148" height="10" fill="#7d5a38" stroke="#4e3620" stroke-width="2"/>`);
  // cabin
  B.push(`<rect x="${cx - 52}" y="250" width="104" height="76" fill="${C.coral}" stroke="${C.coralDark}" stroke-width="3"/>`);
  B.push(`<rect x="${cx - 52}" y="290" width="104" height="14" fill="${C.yellow}" stroke="${C.coralDark}" stroke-width="2"/>`);
  B.push(`<rect x="${cx - 38}" y="260" width="76" height="24" fill="url(#${ID}-glass)" stroke="${C.coralDark}" stroke-width="2.5"/>`);
  B.push(`<path d="M${cx - 64} 254 L${cx} 222 L${cx + 64} 254 Z" fill="#f6f1e6" stroke="#8b7f74" stroke-width="2.5" stroke-linejoin="round"/>`);
  B.push(`<line x1="${cx}" y1="222" x2="${cx}" y2="168" stroke="#7d8a8c" stroke-width="3"/>`);
  B.push(live('strand-flag strand-flag-4', `<path d="M${cx} 170 L${cx + 34} 174 L${cx + 34} 196 L${cx} 192 Z" fill="${C.yellow}"/><path d="M${cx} 170 L${cx + 34} 196 L${cx} 192 Z" fill="${C.coral}"/>`));
  B.push(`<path d="M${cx - 74} 306 L${cx + 74} 306" stroke="#f6f1e6" stroke-width="4"/>`);
  for (let x = cx - 72; x <= cx + 72; x += 18) B.push(`<line x1="${x}" y1="306" x2="${x}" y2="328" stroke="#f6f1e6" stroke-width="3"/>`);
  // lifebuoy hanging on the railing (round red/white decoy)
  B.push(`<g transform="translate(${cx + 58} 318)"><path d="M-12 0 A12 12 0 1 0 12 0 A12 12 0 1 0 -12 0 Z M-6 0 A6 6 0 1 1 6 0 A6 6 0 1 1 -6 0 Z" fill="${C.coral}" fill-rule="evenodd" stroke="${C.coralDark}" stroke-width="1.5"/><path d="M-12 0 h6 M12 0 h-6 M0 -12 v6 M0 12 v-6" stroke="#fff" stroke-width="4"/></g>`);
  // binoculars, red flag at the base and a rescue board
  B.push(`<path d="M${cx - 30} 286 h10 v-6 h-10 Z M${cx - 18} 286 h10 v-6 h-10 Z" fill="#30363c"/>`);
  B.push(`<line x1="${cx + 92}" y1="620" x2="${cx + 92}" y2="530" stroke="#7d8a8c" stroke-width="3"/>` + live('strand-flag strand-flag-5', `<path d="M${cx + 92} 532 L${cx + 124} 540 L${cx + 92} 550 Z" fill="${C.coral}"/>`));
  B.push(`<g transform="rotate(-72 ${cx + 30} 580)"><rect x="${cx - 10}" y="566" width="84" height="22" rx="11" fill="${C.yellow}" stroke="${C.yellowDark}" stroke-width="2"/><rect x="${cx + 10}" y="574" width="44" height="6" fill="${C.coral}"/></g>`);
}

// --- midground beach life near the water ---
B.push(person(905, 478, 0.85, '#e7b38f', '#2f6fa8', '#5a3a22', true, 1));
B.push(person(974, 486, 0.82, '#c98e6b', '#e8604f', '#222', true, -1));
B.push(person(1118, 486, 0.88, '#f0c6a0', '#ffcf3f', '#c88a3a', true, 1));
B.push(person(1030, 470, 0.7, '#d9a27a', '#2aa3a6', '#4b2e1a', false, 1));
B.push(person(1052, 474, 0.55, '#f0c6a0', '#e86a92', '#c88a3a', false, -1));
B.push(person(1380, 520, 0.8, '#c98e6b', '#24476b', '#222', false, -1));
B.push(person(860, 466, 0.66, '#e7b38f', '#7b5bd6', '#5a3a22', false, 1));

// --- shells & pebbles scattered all over (decoys) ---
for (let i = 0; i < 260; i++) {
  const x = r(0, 1600), y = r(shoreY(x) + 30, 995);
  if (x < 520 && y < 540) continue;
  const s = k(y) * r(0.55, 0.95);
  B.push(R() < 0.55 ? randomShell(x, y, s) : pebble(x, y, s));
}
// a denser tide line of shells and seaweed along the wet band
for (let i = 0; i < 70; i++) {
  const x = r(560, 1600), y = shoreY(x) + r(18, 40);
  const s = k(y) * r(0.5, 0.8);
  B.push(R() < 0.6 ? randomShell(x, y, s) : pebble(x, y, s));
}
B.push(seaweed(690, 492, 0.7, 8), seaweed(1100, 548, 0.85, -6), seaweed(1520, 592, 0.9, 10), seaweed(870, 520, 0.6, -14), seaweed(1290, 576, 0.75, 4));
B.push(driftwood(780, 530, 0.7, 6), driftwood(1555, 650, 0.9, -12));

// --- windbreaks & chairs (midground) ---
B.push(windbreak([[560, 540], [606, 534], [652, 532], [698, 536]], [44, 43, 43, 44], ['#2f6fa8', '#ffffff', '#ffcf3f']));
B.push(deckchair(620, 566, 0.62, ['#2aa3a6', '#ffffff']));
B.push(deckchair(668, 566, 0.62, ['#e8604f', '#ffffff']));
B.push(parasol(760, 580, 0.66, ['#ffcf3f', '#ffffff', '#e8604f']));
B.push(towel(778, 582, 70, 34, -4, `url(#${ID}-pt-dots)`, '#c8961a'));
B.push(windbreak([[1180, 640], [1225, 634], [1270, 632]], [50, 50, 50], ['#e8604f', '#ffffff']));
B.push(deckchair(1000, 588, 0.68, ['#ffcf3f', '#ffffff'], -1));
B.push(parasol(1040, 600, 0.75, ['#2aa3a6', '#ffffff']));
B.push(towel(960, 616, 90, 38, 3, `url(#${ID}-pt-zig)`, '#2f6fa8'));
B.push(ball(1090, 622, 13, ['#e8604f', '#ffcf3f', '#2aa3a6']));
B.push(swimRing(1110, 668, 0.75, C.coral, C.coralDark));
B.push(deckchair(1350, 650, 0.72, ['#2f6fa8', '#ffffff'], -1));
B.push(parasol(1560, 690, 0.95, ['#e8604f', '#ffffff']));

// --- left: big beach chair corner with towel & windbreak ---
B.push(windbreak([[10, 676], [70, 668], [130, 664], [190, 666]], [88, 86, 86, 87], ['#e8604f', '#ffffff', '#e8604f', '#ffcf3f']));
B.push(deckchair(150, 700, 1.05, ['#2f6fa8', '#ffffff']));
B.push(towel(300, 648, 150, 60, -8, `url(#${ID}-pt-blue)`, '#1b3550'));
// a sunbather dozing on the blue towel (seen from above)
B.push(`<g transform="translate(300 646) rotate(-8)">
  <ellipse cx="4" cy="6" rx="66" ry="16" fill="#1b3550" opacity="0.18"/>
  <rect x="10" y="-12" width="52" height="10" rx="5" fill="#e7b38f" stroke="#b07a55" stroke-width="1.4"/>
  <rect x="10" y="2" width="52" height="10" rx="5" fill="#e7b38f" stroke="#b07a55" stroke-width="1.4"/>
  <rect x="-40" y="-24" width="30" height="7" rx="3.5" fill="#e7b38f" stroke="#b07a55" stroke-width="1.2" transform="rotate(-8 -25 -20)"/>
  <rect x="-40" y="17" width="30" height="7" rx="3.5" fill="#e7b38f" stroke="#b07a55" stroke-width="1.2" transform="rotate(8 -25 20)"/>
  <rect x="-44" y="-17" width="56" height="34" rx="14" fill="#e7b38f" stroke="#b07a55" stroke-width="1.6"/>
  <rect x="-2" y="-16" width="18" height="32" rx="6" fill="#e8604f" stroke="#a8352a" stroke-width="1.4"/>
  <circle cx="-56" cy="0" r="12" fill="#e7b38f" stroke="#b07a55" stroke-width="1.6"/>
  <path d="M-68 -2 Q-66 -14 -54 -12 Q-60 0 -54 12 Q-66 14 -68 2 Z" fill="#6b3b1f"/>
</g>`);
B.push(bucket(380, 616, 0.6, '#2aa3a6', C.tealDark));
B.push(spade(404, 612, 0.6, 30, '#2aa3a6', C.tealDark));
// book + cup next to the chair (decoys for the watch)
B.push(`<g transform="translate(245 728) rotate(-14)">${shadow(3, 4, 22, 6, 0.2)}<rect x="-20" y="-12" width="40" height="26" rx="2" fill="#7b5bd6" stroke="#4a3590" stroke-width="2"/><rect x="-16" y="-8" width="20" height="6" fill="#ffcf3f"/></g>`);
B.push(`<g transform="translate(212 760)">${shadow(2, 6, 10, 3, 0.2)}<path d="M-8 -12 L8 -12 L6 6 L-6 6 Z" fill="#fff" stroke="#7d8a8c" stroke-width="1.6"/><path d="M8 -8 q8 2 0 10" fill="none" stroke="#7d8a8c" stroke-width="1.6"/></g>`);
// straw hat (round, decoy)
B.push(`<g transform="translate(96 772)">${shadow(4, 8, 40, 10, 0.2)}<ellipse cx="0" cy="0" rx="40" ry="16" fill="#e9c77a" stroke="#a5813a" stroke-width="2"/><ellipse cx="0" cy="-6" rx="20" ry="12" fill="#efd18a" stroke="#a5813a" stroke-width="2"/><path d="M-20 -4 Q0 4 20 -4" stroke="#e8604f" stroke-width="4" fill="none"/></g>`);

// --- patterned towel middle-left (sunglasses live here) ---
B.push(towel(520, 668, 190, 86, 6, `url(#${ID}-pt-coral)`, '#a8352a'));
B.push(`<g transform="translate(450 650) rotate(10)">${shadow(2, 4, 20, 5, 0.2)}<rect x="-18" y="-12" width="36" height="22" rx="3" fill="#f6f1e6" stroke="#8b7f74" stroke-width="1.6"/><path d="M-12 -6 h24 M-12 -1 h20 M-12 4 h22" stroke="#8b7f74" stroke-width="1.2"/></g>`);
B.push(`<g transform="translate(600 684) rotate(-20)">${shadow(2, 4, 14, 4, 0.2)}<ellipse cx="0" cy="12" rx="9" ry="3.5" fill="#1d6f73"/><rect x="-9" y="-12" width="18" height="24" fill="#2aa3a6" stroke="#1d6f73" stroke-width="1.6"/><ellipse cx="0" cy="-12" rx="9" ry="3.5" fill="#d9dde0" stroke="#8b939a" stroke-width="1.4"/><path d="M-9 0 q9 -8 18 0" fill="none" stroke="#fff" stroke-width="3"/></g>`);

// --- sandcastle zone (middle) ---
{
  const cx = 760, cy = 760;
  B.push(`<ellipse cx="${cx}" cy="${cy + 10}" rx="130" ry="40" fill="#c9a76c" opacity="0.5"/>`);
  B.push(`<ellipse cx="${cx}" cy="${cy + 10}" rx="118" ry="32" fill="#7fc7d6" opacity="0.65"/>`);
  B.push(`<ellipse cx="${cx}" cy="${cy + 4}" rx="96" ry="24" fill="#e1c38c" stroke="#b9945a" stroke-width="2"/>`);
  // walls & towers
  B.push(`<path d="M${cx - 76} ${cy} L${cx - 76} ${cy - 34} L${cx + 76} ${cy - 34} L${cx + 76} ${cy} Z" fill="#dcbc84" stroke="#a9844c" stroke-width="2"/>`);
  for (let x = cx - 76; x < cx + 76; x += 16) B.push(`<rect x="${x}" y="${cy - 42}" width="9" height="9" fill="#dcbc84" stroke="#a9844c" stroke-width="1.5"/>`);
  [[-70, 62], [70, 62], [0, 92], [-34, 50], [36, 52]].forEach(([dx, h]) => {
    const w = h > 80 ? 34 : 26;
    B.push(`<path d="M${cx + dx - w / 2} ${cy} L${cx + dx - w / 2 + 3} ${cy - h} L${cx + dx + w / 2 - 3} ${cy - h} L${cx + dx + w / 2} ${cy} Z" fill="#e3c48f" stroke="#a9844c" stroke-width="2"/>`);
    for (let j = 0; j < 3; j++) B.push(`<rect x="${n(cx + dx - w / 2 + 3 + j * (w - 6) / 3 + 1)}" y="${cy - h - 7}" width="${n((w - 6) / 3 - 2)}" height="7" fill="#e3c48f" stroke="#a9844c" stroke-width="1.4"/>`);
    B.push(`<path d="M${cx + dx - 4} ${cy - h * 0.45} v-8 q4 -5 8 0 v8 Z" fill="#a9844c" opacity="0.8"/>`);
    B.push(`<path d="M${cx + dx - w / 2 + 4} ${cy - h * 0.7} h${w - 8} M${cx + dx - w / 2 + 3} ${cy - h * 0.25} h${w - 6}" stroke="#c9a76c" stroke-width="1.2"/>`);
  });
  B.push(`<line x1="${cx}" y1="${cy - 99}" x2="${cx}" y2="${cy - 130}" stroke="#5a4028" stroke-width="2"/><path d="M${cx} ${cy - 130} l20 6 l-20 6 Z" fill="${C.coral}"/>`);
  B.push(`<line x1="${cx - 70}" y1="${cy - 69}" x2="${cx - 70}" y2="${cy - 90}" stroke="#5a4028" stroke-width="1.6"/><path d="M${cx - 70} ${cy - 90} l14 4 l-14 4 Z" fill="${C.yellow}"/>`);
  B.push(`<line x1="${cx + 70}" y1="${cy - 69}" x2="${cx + 70}" y2="${cy - 90}" stroke="#5a4028" stroke-width="1.6"/><path d="M${cx + 70} ${cy - 90} l14 4 l-14 4 Z" fill="${C.teal}"/>`);
  // shells pressed into the castle wall
  for (let i = 0; i < 6; i++) B.push(scallop(cx - 60 + i * 24, cy - 14, 0.35, 0, '#f7d9cf', '#b9786a'));
  // buckets and spades around the castle (red family = crab decoys)
  B.push(bucket(cx - 150, cy + 30, 0.95, C.coral, C.coralDark, true));
  B.push(bucket(cx + 160, cy + 18, 0.9, C.yellow, C.yellowDark, false));
  B.push(bucket(cx + 120, cy + 66, 0.7, C.coral, C.coralDark, false));
  B.push(spade(cx + 190, cy + 70, 0.95, -40, C.coral, C.coralDark));
  B.push(spade(cx - 110, cy + 74, 0.85, 50, C.yellow, C.yellowDark));
  B.push(mould(cx - 186, cy + 74, 0.9, '#2f6fa8', '#1b3550'));
  B.push(mould(cx + 214, cy + 4, 0.8, C.yellow, C.yellowDark));
  B.push(`<g transform="translate(${cx - 200} ${cy - 10}) rotate(-20)">${shadow(0, 8, 16, 4, 0.2)}<path d="M-14 0 a14 8 0 0 0 28 0 Z" fill="${C.coral}" stroke="${C.coralDark}" stroke-width="1.8"/><rect x="-2" y="-14" width="4" height="14" fill="${C.coral}"/></g>`); // rake-ish
  B.push(`<g transform="translate(${cx + 236} ${cy + 46}) rotate(25)"><rect x="-3" y="-24" width="6" height="34" rx="2" fill="${C.coral}" stroke="${C.coralDark}" stroke-width="1.4"/><path d="M-14 -24 h28 v6 h-28 Z M-12 -18 v8 M-6 -18 v8 M0 -18 v8 M6 -18 v8 M12 -18 v8" fill="${C.coral}" stroke="${C.coralDark}" stroke-width="1.6"/></g>`);
}

// --- tide-pool near the water's edge where the duck floats ---
B.push(`<ellipse cx="866" cy="552" rx="70" ry="18" fill="#7fc7d6" opacity="0.7" stroke="#cdb07a" stroke-width="3"/>`);
B.push(`<path d="M816 548 q10 -4 20 0 M870 556 q10 -4 20 0 M886 544 q8 -3 16 0" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.8"/>`);
B.push(bucket(930, 560, 0.6, C.yellow, C.yellowDark, true));
B.push(mould(800, 566, 0.6, C.yellow, C.yellowDark));
B.push(ball(950, 520, 9, [C.yellow, '#ffffff', C.yellow]));
B.push(spade(898, 584, 0.55, -60, C.yellow, C.yellowDark));

// --- picnic (bottom middle) ---
{
  const px = 930, py = 880;
  B.push(`<g transform="translate(${px} ${py}) rotate(-5)"><rect x="-150" y="-70" width="300" height="150" rx="6" fill="#7a5a2e" opacity="0.14"/><rect x="-156" y="-76" width="300" height="150" rx="6" fill="url(#${ID}-pt-check)" stroke="#a8352a" stroke-width="2.5"/></g>`);
  // basket
  B.push(`<g transform="translate(${px - 84} ${py - 20})">${shadow(6, 30, 60, 10, 0.25)}<path d="M-54 -10 L-46 30 L46 30 L54 -10 Z" fill="url(#${ID}-pt-wicker)" stroke="#6f4a2a" stroke-width="2.5"/><rect x="-58" y="-16" width="116" height="10" rx="4" fill="#b08048" stroke="#6f4a2a" stroke-width="2"/><path d="M-40 -16 Q0 -66 40 -16" fill="none" stroke="#8d6434" stroke-width="6"/><path d="M-38 -14 Q-20 -30 0 -22 L10 -10 Z" fill="#fff" stroke="#e8604f" stroke-width="1.5" opacity="0.9"/></g>`);
  // food & drink on the cloth (decoys around the sunscreen)
  B.push(`<g transform="translate(${px + 20} ${py - 40})"><circle r="10" fill="#e5483a" stroke="#9c2c20" stroke-width="1.6"/><path d="M0 -10 q2 -6 6 -6" stroke="#5a4028" stroke-width="1.6" fill="none"/><path d="M2 -14 q6 -4 10 0 q-6 3 -10 0" fill="#6f8a3c"/></g>`);
  B.push(`<g transform="translate(${px + 44} ${py - 30})"><circle r="9" fill="#9cc94a" stroke="#5f8a2a" stroke-width="1.6"/></g>`);
  B.push(`<g transform="translate(${px + 110} ${py - 20}) rotate(12)">${shadow(2, 22, 12, 4, 0.2)}<rect x="-10" y="-26" width="20" height="46" rx="4" fill="#2f6fa8" stroke="#1b3550" stroke-width="2"/><rect x="-7" y="-34" width="14" height="10" rx="2" fill="#d9e4ea" stroke="#1b3550" stroke-width="1.6"/></g>`); // thermos
  B.push(`<g transform="translate(${px + 82} ${py + 34}) rotate(-8)"><rect x="-26" y="-14" width="52" height="28" rx="4" fill="#bfe6f3" stroke="#3f7d9e" stroke-width="2" opacity="0.9"/><path d="M-20 -6 h40 l-6 14 h-28 Z" fill="#f2d39a" stroke="#b9945a"/><path d="M-16 -4 h32" stroke="#9cc94a" stroke-width="3"/></g>`); // sandwich box
  B.push(`<g transform="translate(${px - 10} ${py + 40}) rotate(16)"><rect x="-9" y="-16" width="18" height="30" fill="#ffcf3f" stroke="#c8961a" stroke-width="1.8"/><path d="M-9 -16 l9 -6 l9 6" fill="#fff" stroke="#c8961a" stroke-width="1.6"/><circle cx="0" cy="0" r="5" fill="#e8604f"/></g>`); // juice carton
  B.push(`<g transform="translate(${px + 26} ${py + 46})"><ellipse rx="16" ry="6" fill="#fff" stroke="#8b7f74" stroke-width="1.6"/><circle cx="-4" cy="-2" r="3" fill="#e5483a"/><circle cx="4" cy="-1" r="3" fill="#e5483a"/></g>`); // strawberries
  B.push(glass(px - 44, py + 30, 1.3, '#f2a33c'));
  B.push(`<g transform="translate(${px + 120} ${py + 58}) rotate(30)"><path d="M-16 -4 Q0 -12 16 -4 Q0 4 -16 -4 Z" fill="#f2d74a" stroke="#c8961a" stroke-width="1.6"/></g>`); // banana
}

// --- right foreground: wave towel with beach bag ---
B.push(towel(1380, 868, 240, 110, -6, `url(#${ID}-pt-waves)`, '#1d6f73'));
B.push(towel(1196, 930, 130, 70, 12, `url(#${ID}-pt-pink)`, '#b9586f'));
B.push(`<g transform="translate(1508 816) rotate(8)">${shadow(6, 36, 52, 10, 0.25)}<path d="M-46 -20 L46 -20 L38 34 L-38 34 Z" fill="#f6efe3" stroke="#8b7f74" stroke-width="2.5"/><path d="M-46 -6 L46 -6 M-44 8 L44 8 M-42 22 L42 22" stroke="#2f6fa8" stroke-width="5"/><path d="M-30 -20 Q-24 -56 -6 -20 M6 -20 Q24 -56 30 -20" fill="none" stroke="#a07b52" stroke-width="5"/></g>`);
B.push(`<g transform="translate(1300 900) rotate(-20)">${shadow(2, 4, 26, 7, 0.2)}<rect x="-24" y="-16" width="48" height="32" rx="2" fill="#24476b" stroke="#132a40" stroke-width="2"/><rect x="-18" y="-10" width="36" height="8" fill="#e8604f"/></g>`); // dark book (phone decoy)
B.push(`<g transform="translate(1448 924)">${shadow(2, 6, 14, 4, 0.2)}<ellipse cx="0" cy="12" rx="9" ry="3.5" fill="#a8352a"/><rect x="-9" y="-12" width="18" height="24" fill="#e8604f" stroke="#a8352a" stroke-width="1.6"/><ellipse cx="0" cy="-12" rx="9" ry="3.5" fill="#d9dde0" stroke="#8b939a" stroke-width="1.4"/><path d="M-9 0 q9 -8 18 0" fill="none" stroke="#fff" stroke-width="3"/></g>`); // soda can
B.push(`<g transform="translate(1250 780)"><ellipse rx="20" ry="7" fill="${C.yellow}" stroke="${C.yellowDark}" stroke-width="2"/><ellipse rx="12" ry="3.6" fill="none" stroke="${C.yellowDark}" stroke-width="1.2"/></g>`); // frisbee

// --- pop-up beach tent (strandtentje) ---
{
  const tx = 990, ty = 724;
  B.push(shadow(tx + 20, ty + 2, 86, 14, 0.2));
  B.push(`<path d="M${tx - 70} ${ty} Q${tx - 50} ${ty - 84} ${tx + 10} ${ty - 76} Q${tx + 66} ${ty - 66} ${tx + 74} ${ty} Z" fill="#2f6fa8" stroke="#1b3550" stroke-width="2.6"/>`);
  B.push(`<path d="M${tx - 40} ${ty} Q${tx - 32} ${ty - 58} ${tx + 8} ${ty - 56} Q${tx + 44} ${ty - 50} ${tx + 48} ${ty} Z" fill="#163452"/>`);
  B.push(`<path d="M${tx - 70} ${ty} Q${tx - 50} ${ty - 84} ${tx + 10} ${ty - 76}" fill="none" stroke="#fff" stroke-width="6" opacity="0.9"/>`);
  B.push(`<path d="M${tx + 10} ${ty - 76} Q${tx + 66} ${ty - 66} ${tx + 74} ${ty}" fill="none" stroke="#ffcf3f" stroke-width="5"/>`);
  B.push(`<path d="M${tx - 34} ${ty} Q${tx - 22} ${ty - 40} ${tx + 6} ${ty - 42} L${tx + 14} ${ty} Z" fill="url(#${ID}-pt-dots)" opacity="0.95"/>`);
  B.push(`<path d="M${tx - 76} ${ty + 2} l-8 6 M${tx + 80} ${ty + 2} l8 6" stroke="#7d8a8c" stroke-width="2"/>`);
}

// --- coolbox (left-middle foreground) ---
B.push(`<g transform="translate(560 868)">${shadow(8, 46, 70, 12, 0.25)}<rect x="-62" y="-30" width="124" height="74" rx="8" fill="#2f6fa8" stroke="#1b3550" stroke-width="3"/><rect x="-66" y="-44" width="132" height="20" rx="6" fill="#ffffff" stroke="#1b3550" stroke-width="3"/><rect x="-24" y="-52" width="48" height="10" rx="4" fill="#ffffff" stroke="#1b3550" stroke-width="2.5"/><rect x="-50" y="-14" width="100" height="10" fill="#7fc7e8" opacity="0.7"/></g>`);

// a couple of standing gulls on the sand
B.push(gullStand(470, 790, 0.95, -1), gullStand(320, 790, 1.1, 1), gullStand(1560, 760, 0.9, -1));

// final dusting of shells in the front band, nearest and biggest
for (let i = 0; i < 46; i++) {
  const x = r(0, 1600), y = r(930, 995);
  if (x > 760 && x < 1100) continue; // leave the picnic cloth clean-ish
  const s = k(y) * r(0.6, 0.9);
  B.push(R() < 0.6 ? randomShell(x, y, s) : pebble(x, y, s));
}
// pebble patches near the key and the coin (similar colours)
for (let i = 0; i < 26; i++) B.push(pebble(r(1110, 1220), r(730, 810), k(770) * r(0.6, 1)));
for (let i = 0; i < 20; i++) B.push(i % 2 ? pebble(r(1030, 1130), r(925, 990), 1.0) : cockle(r(1030, 1130), r(925, 990), 0.9, r(-80, 80), '#e9b57c', '#a96d34'));
for (let i = 0; i < 24; i++) {
  const x = r(240, 440), y = r(860, 990);
  B.push(R() < 0.7 ? randomShell(x, y, k(y) * r(0.7, 1)) : pebble(x, y, k(y)));
}
// sandcastle-side red decoys for the crab: red pebbles/shells
for (let i = 0; i < 8; i++) B.push(scallop(r(600, 700), r(790, 840), 0.8, r(-50, 50), '#f2a08a', '#b9584a'));

// ================================================================
// HIDDEN OBJECTS (drawn around the origin, roughly ±60 units)
// ================================================================
const OBJ = {
  zonnebril: `<g>
    <path d="M-46 -6 L-58 -16 M46 -6 L58 -16" stroke="#a8352a" stroke-width="4" stroke-linecap="round"/>
    <path d="M-48 -10 Q-48 -14 -40 -14 L-10 -14 Q-4 -14 -4 -8 Q-6 12 -26 14 Q-46 14 -48 -10 Z" fill="url(#${ID}-lens)" stroke="#a8352a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M48 -10 Q48 -14 40 -14 L10 -14 Q4 -14 4 -8 Q6 12 26 14 Q46 14 48 -10 Z" fill="url(#${ID}-lens)" stroke="#a8352a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-5 -10 Q0 -16 5 -10" fill="none" stroke="#a8352a" stroke-width="4"/>
    <path d="M-38 -7 L-30 -7 M-40 0 L-22 -6 M14 -7 L22 -7 M12 0 L30 -6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
  </g>`,
  sleutel: `<g>
    <path d="M-44 0 A16 16 0 1 0 -12 0 A16 16 0 1 0 -44 0 Z M-34 0 A6 6 0 1 1 -22 0 A6 6 0 1 1 -34 0 Z" fill="url(#${ID}-gold)" fill-rule="evenodd" stroke="#7d5a14" stroke-width="2.6"/>
    <path d="M-13 -4 L40 -4 L40 4 L36 4 L36 14 L30 14 L30 8 L24 8 L24 16 L18 16 L18 4 L-13 4 Z" fill="url(#${ID}-gold)" stroke="#7d5a14" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-8 -1 L34 -1" stroke="#fff3c0" stroke-width="1.6" opacity="0.8"/>
  </g>`,
  krab: `<g>
    <path d="M-20 4 L-38 -2 L-44 10 M-20 10 L-38 14 L-42 26 M-16 14 L-28 26 L-30 36 M20 4 L38 -2 L44 10 M20 10 L38 14 L42 26 M16 14 L28 26 L30 36" fill="none" stroke="#a8352a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-16 -8 L-28 -22 M16 -8 L28 -22" stroke="#a8352a" stroke-width="5" stroke-linecap="round"/>
    <path d="M-28 -22 m-10 -4 a11 10 0 1 0 18 -6 l-6 6 Z" fill="#e5483a" stroke="#9c2c20" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M28 -22 m10 -4 a11 10 0 1 1 -18 -6 l6 6 Z" fill="#e5483a" stroke="#9c2c20" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="0" cy="4" rx="26" ry="18" fill="#e5483a" stroke="#9c2c20" stroke-width="2.6"/>
    <path d="M-14 -2 q4 -4 8 0 M6 -2 q4 -4 8 0 M-6 14 q6 4 12 0" fill="none" stroke="#9c2c20" stroke-width="1.8"/>
    <path d="M-7 -12 L-8 -22 M7 -12 L8 -22" stroke="#9c2c20" stroke-width="2.4"/>
    <circle cx="-8" cy="-24" r="4" fill="#fff" stroke="#222" stroke-width="1.4"/><circle cx="8" cy="-24" r="4" fill="#fff" stroke="#222" stroke-width="1.4"/>
    <circle cx="-7.5" cy="-24" r="1.8" fill="#111"/><circle cx="8.5" cy="-24" r="1.8" fill="#111"/>
    <ellipse cx="-10" cy="-4" rx="6" ry="3" fill="#ff8a78" opacity="0.6"/>
  </g>`,
  zeester: (() => {
    let d = '';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, b = a + Math.PI / 5;
      const ox = Math.cos(a) * 38, oy = Math.sin(a) * 38;
      const ix = Math.cos(b) * 13, iy = Math.sin(b) * 13;
      const lx = Math.cos(a - 0.12) * 34, ly = Math.sin(a - 0.12) * 34;
      const rx2 = Math.cos(a + 0.12) * 34, ry2 = Math.sin(a + 0.12) * 34;
      d += `${i ? 'L' : 'M'}${n(lx)} ${n(ly)} Q${n(ox)} ${n(oy)} ${n(rx2)} ${n(ry2)} L${n(ix)} ${n(iy)} `;
    }
    let dots = '';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      for (let j = 1; j <= 3; j++) dots += `<circle cx="${n(Math.cos(a) * j * 9)}" cy="${n(Math.sin(a) * j * 9)}" r="${n(2.6 - j * 0.4)}" fill="#ffd8a8"/>`;
    }
    return `<g><path d="${d}Z" transform="translate(3 4)" fill="#7a5a2e" opacity="0.2"/><path d="${d}Z" fill="#f0843a" stroke="#b5521a" stroke-width="2.6" stroke-linejoin="round"/>${dots}<circle r="4" fill="#ffd8a8"/></g>`;
  })(),
  slipper: `<g>
    <path d="M0 -50 C22 -50 24 -22 21 0 C18 26 22 48 0 50 C-21 50 -18 26 -19 4 C-20 -20 -22 -50 0 -50 Z" fill="#2aa3a6" stroke="#145a5d" stroke-width="3"/>
    <path d="M0 -44 C16 -44 18 -22 15 0 C12 24 16 42 0 44 C-15 44 -13 24 -13 4 C-14 -18 -16 -44 0 -44 Z" fill="#7fd6cb" opacity="0.7"/>
    <path d="M-1 -32 Q-12 -14 -18 4 M-1 -32 Q12 -14 19 4" fill="none" stroke="#ffcf3f" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-1" cy="-32" r="4" fill="#ffcf3f" stroke="#c8961a" stroke-width="1.5"/>
  </g>`,
  ijsje: `<g>
    <path d="M-15 -2 L15 -2 L0 40 Z" fill="#e2a55a" stroke="#9a6326" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-10 -2 L5 26 M0 -2 L10 14 M10 -2 L-5 26 M0 -2 L-10 14" stroke="#9a6326" stroke-width="1.4"/>
    <circle cx="-1" cy="-12" r="15" fill="#f6a3b4" stroke="#c0607a" stroke-width="2.4"/>
    <circle cx="2" cy="-30" r="12" fill="#fff6e6" stroke="#c9b48e" stroke-width="2.4"/>
    <path d="M-14 -4 q2 8 6 2 q3 6 6 -1 q3 6 8 0" fill="#f6a3b4" stroke="#c0607a" stroke-width="1.6"/>
    <rect x="8" y="-46" width="5" height="20" rx="2" transform="rotate(20 10 -36)" fill="#6b3b1f"/>
    <circle cx="-3" cy="-36" r="2" fill="#e5483a"/><circle cx="-6" cy="-16" r="2.4" fill="#fff" opacity="0.7"/>
  </g>`,
  horloge: `<g>
    <rect x="-10" y="-50" width="20" height="100" rx="5" fill="#8a5a34" stroke="#4e3620" stroke-width="2.4"/>
    <circle cx="0" cy="34" r="2" fill="#4e3620"/><circle cx="0" cy="42" r="2" fill="#4e3620"/>
    <rect x="-6" y="-46" width="12" height="7" rx="2" fill="none" stroke="#c9ccd0" stroke-width="2"/>
    <circle cx="0" cy="0" r="22" fill="#c9ccd0" stroke="#6c737a" stroke-width="2.6"/>
    <circle cx="0" cy="0" r="17" fill="#fffef6" stroke="#6c737a" stroke-width="1.4"/>
    <path d="M0 -14 v3 M14 0 h-3 M0 14 v-3 M-14 0 h3" stroke="#333" stroke-width="2"/>
    <path d="M0 0 L0 -10 M0 0 L8 4" stroke="#222" stroke-width="2.4" stroke-linecap="round"/>
    <circle r="1.8" fill="#e8604f"/>
    <rect x="21" y="-3" width="5" height="6" rx="1" fill="#c9ccd0" stroke="#6c737a" stroke-width="1.4"/>
  </g>`,
  munt: `<g>
    <ellipse cx="3" cy="5" rx="24" ry="22" fill="#7a5a2e" opacity="0.2"/>
    <circle r="23" fill="url(#${ID}-gold)" stroke="#8a6418" stroke-width="2.6"/>
    <circle r="17" fill="none" stroke="#b8871f" stroke-width="2"/>
    <text x="0" y="8" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#8a6418" text-anchor="middle">1</text>
    <path d="M-12 -12 a17 17 0 0 1 10 -5" stroke="#fff6c8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </g>`,
  vis: `<g>
    <path d="M-30 0 L-54 -18 L-50 0 L-54 18 Z" fill="#f2c14e" stroke="#a47a14" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-8 -18 Q4 -32 18 -18 Z" fill="#f2c14e" stroke="#a47a14" stroke-width="2"/>
    <path d="M-34 0 C-20 -24 22 -26 44 0 C22 24 -20 22 -34 0 Z" fill="url(#${ID}-fish)" stroke="#2e5470" stroke-width="2.6"/>
    <path d="M18 -14 Q12 0 18 14" fill="none" stroke="#2e5470" stroke-width="2"/>
    <path d="M-16 -6 q4 4 0 8 M-8 -8 q4 5 0 10 M0 -8 q4 5 0 10 M8 -8 q4 5 0 10" stroke="#5f8fae" stroke-width="1.4" fill="none"/>
    <path d="M0 10 Q6 20 12 12 Z" fill="#f2c14e" stroke="#a47a14" stroke-width="1.6"/>
    <circle cx="30" cy="-4" r="5" fill="#fff" stroke="#2e5470" stroke-width="1.6"/><circle cx="31" cy="-4" r="2.4" fill="#111"/>
    <path d="M44 0 q-4 3 -8 2" stroke="#2e5470" stroke-width="1.6" fill="none"/>
  </g>`,
  pet: `<g>
    <path d="M-34 8 C-36 -26 22 -30 26 6 Z" fill="#2f6fa8" stroke="#1b3550" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M18 2 C36 0 52 6 56 14 C40 18 22 14 14 10 Z" fill="#245a8c" stroke="#1b3550" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-4 -20 Q-6 -6 -6 8 M-20 -14 Q-16 -2 -18 8" stroke="#1b3550" stroke-width="1.6" fill="none"/>
    <rect x="-36" y="4" width="54" height="7" rx="3" fill="#ffffff" stroke="#1b3550" stroke-width="2"/>
    <circle cx="-4" cy="-22" r="3.4" fill="#ffffff" stroke="#1b3550" stroke-width="1.4"/>
    <circle cx="8" cy="-6" r="6" fill="#ffcf3f" stroke="#c8961a" stroke-width="1.4"/>
  </g>`,
  eendje: `<g>
    <path d="M-34 6 C-38 -10 -26 -14 -14 -6 C-4 -2 10 -2 18 -6 C30 -10 34 8 26 20 C16 32 -24 32 -34 6 Z" fill="#ffd23f" stroke="#c48d0c" stroke-width="2.6"/>
    <path d="M-38 -6 L-30 2 L-36 6" fill="#ffd23f" stroke="#c48d0c" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="14" cy="-20" r="15" fill="#ffd23f" stroke="#c48d0c" stroke-width="2.6"/>
    <path d="M26 -18 Q40 -20 40 -12 Q34 -8 26 -12 Z" fill="#f2862e" stroke="#b45a12" stroke-width="2"/>
    <circle cx="18" cy="-24" r="3" fill="#222"/><circle cx="19" cy="-25" r="1" fill="#fff"/>
    <path d="M-12 6 Q2 0 12 8 Q0 16 -12 6 Z" fill="#f6bd1f" stroke="#c48d0c" stroke-width="1.8"/>
    <ellipse cx="6" cy="-26" rx="5" ry="3" fill="#fff" opacity="0.5"/>
  </g>`,
  fles: `<g>
    <path d="M-12 -26 L-12 -32 Q-12 -38 -6 -40 L-6 -50 L6 -50 L6 -40 Q12 -38 12 -32 L12 -26 Q18 -22 18 -12 L18 40 Q18 46 12 46 L-12 46 Q-18 46 -18 40 L-18 -12 Q-18 -22 -12 -26 Z" fill="url(#${ID}-bottle)" stroke="#1d4a2c" stroke-width="2.6" opacity="0.92"/>
    <rect x="-6" y="-58" width="12" height="10" rx="2" fill="#c08a52" stroke="#6e4f30" stroke-width="2"/>
    <rect x="-9" y="-10" width="18" height="44" rx="4" fill="#f6ead0" stroke="#b39a6a" stroke-width="1.6" opacity="0.9"/>
    <path d="M-9 4 h18 M-9 18 h18" stroke="#b04a3a" stroke-width="1.6" opacity="0.8"/>
    <path d="M-12 -16 L-12 36" stroke="#d8f5e0" stroke-width="3" opacity="0.6" stroke-linecap="round"/>
  </g>`,
  anker: `<g>
    <path d="M0 -36 L0 34" stroke="#3b444c" stroke-width="9" stroke-linecap="round"/>
    <path d="M0 -36 L0 34" stroke="#66717c" stroke-width="4" stroke-linecap="round"/>
    <path d="M-20 -24 L20 -24" stroke="#3b444c" stroke-width="8" stroke-linecap="round"/>
    <path d="M-20 -24 L20 -24" stroke="#66717c" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-10 -46 A9 9 0 1 0 10 -46 A9 9 0 1 0 -10 -46 Z M-4.5 -46 A4.5 4.5 0 1 1 4.5 -46 A4.5 4.5 0 1 1 -4.5 -46 Z" fill="#66717c" fill-rule="evenodd" stroke="#3b444c" stroke-width="2.2"/>
    <path d="M-34 10 Q-30 34 0 38 Q30 34 34 10" fill="none" stroke="#3b444c" stroke-width="9" stroke-linecap="round"/>
    <path d="M-34 10 Q-30 34 0 38 Q30 34 34 10" fill="none" stroke="#66717c" stroke-width="4" stroke-linecap="round"/>
    <path d="M-42 16 L-34 0 L-26 18 Z M42 16 L34 0 L26 18 Z" fill="#66717c" stroke="#3b444c" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="-14" cy="30" r="3" fill="#8a5a3a" opacity="0.7"/><circle cx="4" cy="-8" r="2.6" fill="#8a5a3a" opacity="0.7"/>
  </g>`,
  zonnebrand: `<g>
    <path d="M-17 -30 L17 -30 L19 36 Q19 42 13 42 L-13 42 Q-19 42 -19 36 Z" fill="url(#${ID}-tube)" stroke="#a54a10" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="-12" y="-46" width="24" height="17" rx="4" fill="#ffcf3f" stroke="#c8961a" stroke-width="2.4"/>
    <rect x="-4" y="-52" width="8" height="7" rx="2" fill="#ffcf3f" stroke="#c8961a" stroke-width="2"/>
    <rect x="-13" y="-14" width="26" height="40" rx="4" fill="#fff8ea" stroke="#d29458" stroke-width="1.4"/>
    <circle cx="0" cy="-2" r="6" fill="#ffcf3f" stroke="#e5781c" stroke-width="1.4"/>
    <path d="M0 -12 v-2 M0 8 v2 M-10 -2 h-2 M10 -2 h2 M-7 -9 l-1.5 -1.5 M7 -9 l1.5 -1.5 M-7 5 l-1.5 1.5 M7 5 l1.5 1.5" stroke="#e5781c" stroke-width="1.6"/>
    <text x="0" y="22" font-family="Verdana, sans-serif" font-size="8" font-weight="700" fill="#e5781c" text-anchor="middle">SPF50</text>
    <path d="M-12 -26 L-12 34" stroke="#fff" stroke-width="3" opacity="0.35" stroke-linecap="round"/>
  </g>`,
  vlinder: `<g>
    <path d="M-2 -4 C-20 -40 -52 -36 -44 -10 C-40 2 -20 4 -2 0 Z" fill="#f08a3c" stroke="#5a2e12" stroke-width="2.4"/>
    <path d="M2 -4 C20 -40 52 -36 44 -10 C40 2 20 4 2 0 Z" fill="#f08a3c" stroke="#5a2e12" stroke-width="2.4"/>
    <path d="M-2 2 C-26 6 -34 30 -16 32 C-6 32 -2 20 -2 2 Z" fill="#e8604f" stroke="#5a2e12" stroke-width="2.4"/>
    <path d="M2 2 C26 6 34 30 16 32 C6 32 2 20 2 2 Z" fill="#e8604f" stroke="#5a2e12" stroke-width="2.4"/>
    <path d="M-44 -12 C-46 -28 -36 -34 -26 -32 Z M44 -12 C46 -28 36 -34 26 -32 Z" fill="#2b2a33"/>
    <circle cx="-34" cy="-24" r="2.4" fill="#fff"/><circle cx="-40" cy="-16" r="2" fill="#fff"/><circle cx="34" cy="-24" r="2.4" fill="#fff"/><circle cx="40" cy="-16" r="2" fill="#fff"/>
    <circle cx="-20" cy="-16" r="4" fill="#2b2a33"/><circle cx="20" cy="-16" r="4" fill="#2b2a33"/>
    <circle cx="-16" cy="20" r="3.4" fill="#7fc7e8" stroke="#2b2a33" stroke-width="1"/><circle cx="16" cy="20" r="3.4" fill="#7fc7e8" stroke="#2b2a33" stroke-width="1"/>
    <ellipse cx="0" cy="2" rx="3.6" ry="20" fill="#3b2a1a"/>
    <path d="M-1 -16 Q-8 -32 -14 -36 M1 -16 Q8 -32 14 -36" fill="none" stroke="#3b2a1a" stroke-width="1.8"/>
    <circle cx="-14" cy="-36" r="2.4" fill="#3b2a1a"/><circle cx="14" cy="-36" r="2.4" fill="#3b2a1a"/>
  </g>`,
  telefoon: `<g>
    <rect x="-22" y="-42" width="44" height="84" rx="8" fill="#1f2630" stroke="#0c1016" stroke-width="2.4"/>
    <rect x="-18" y="-34" width="36" height="68" rx="3" fill="url(#${ID}-screen)"/>
    <circle cx="6" cy="-14" r="6" fill="#fff4bf"/>
    <path d="M-18 14 Q-6 6 4 14 T18 12 L18 34 L-18 34 Z" fill="#2aa3a6" opacity="0.85"/>
    <rect x="-14" y="-30" width="8" height="8" rx="2" fill="#fff" opacity="0.8"/><rect x="-3" y="-30" width="8" height="8" rx="2" fill="#ffcf3f" opacity="0.9"/>
    <rect x="-6" y="-40" width="12" height="3" rx="1.5" fill="#3a4450"/>
    <path d="M-14 -20 L4 32" stroke="#fff" stroke-width="2" opacity="0.25"/>
  </g>`,
};

// Round 2 (since 2026-12-23): four new things to find on the beach. Drawn around the origin
// like the rest; none of them consumes the random stream.
const OBJ2 = {
  // a washed-up moon jellyfish (oorkwal): see-through lilac bell with its four rings
  kwal: `<g>
    <ellipse cx="3" cy="14" rx="40" ry="9" fill="#7a5a2e" opacity="0.16"/>
    <path d="M-24 8 q-5 10 1 18 q6 8 0 17 M-10 10 q-4 12 2 20 q5 8 -1 17 M10 10 q4 12 -2 20 q-5 8 1 17 M24 8 q5 10 -1 18 q-6 8 0 17" fill="none" stroke="#a68bd0" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
    <path d="M-7 8 q-7 14 -1 28 q4 -5 7 1 q4 -6 7 -1 q5 -14 -1 -28 Z" fill="#eab3d3" stroke="#b56c98" stroke-width="1.6" opacity="0.9"/>
    <path d="M-38 8 C-38 -30 38 -30 38 8 Q28 15 19 8 Q9.5 15 0 8 Q-9.5 15 -19 8 Q-28 15 -38 8 Z" fill="#dcd0f4" fill-opacity="0.88" stroke="#7f68b8" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-20 -3 a5.5 5.5 0 1 1 9 4 M-6 -10 a5.5 5.5 0 1 1 9 3 M11 -6 a5.5 5.5 0 1 1 9 4 M-3 2 a5 5 0 1 1 8 3" fill="none" stroke="#c45f9e" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-26 -8 Q-20 -18 -8 -21" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity="0.8"/>
  </g>`,
  // a diving mask with its snorkel
  duikbril: `<g>
    <path d="M-30 -6 Q-50 -4 -48 12 Q-34 30 -4 30 Q24 30 36 18" fill="none" stroke="#145a5d" stroke-width="7" stroke-linecap="round"/>
    <path d="M-30 -6 Q-50 -4 -48 12 Q-34 30 -4 30 Q24 30 36 18" fill="none" stroke="#2aa3a6" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M-32 -20 Q0 -27 32 -20 Q38 -2 30 12 Q20 19 9 12 Q0 5 -9 12 Q-20 19 -30 12 Q-38 -2 -32 -20 Z" fill="#2aa3a6" stroke="#145a5d" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M-25 -14 Q0 -19 25 -14 Q30 -2 24 6 Q16 11 8 6 Q0 1 -8 6 Q-16 11 -24 6 Q-30 -2 -25 -14 Z" fill="url(#strand-glass)" stroke="#145a5d" stroke-width="1.8"/>
    <path d="M-18 -10 L-8 2 M-10 -12 L-2 -2" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
    <path d="M44 -50 L44 8 Q44 22 30 22" fill="none" stroke="#8d4b1a" stroke-width="9" stroke-linecap="round"/>
    <path d="M44 -50 L44 8 Q44 22 30 22" fill="none" stroke="#f08a3c" stroke-width="5.4" stroke-linecap="round"/>
    <rect x="38" y="-56" width="12" height="8" rx="3" fill="#ffcf3f" stroke="#8d4b1a" stroke-width="1.8"/>
    <rect x="22" y="17" width="10" height="10" rx="3" fill="#2b3a33" stroke="#111" stroke-width="1.4"/>
  </g>`,
  // a slice of watermelon
  watermeloen: `<g>
    <path d="M-38 -6 A40 40 0 0 0 42 -6 Z" fill="#7a5a2e" opacity="0.18"/>
    <path d="M-42 -12 A42 42 0 0 0 42 -12 Z" fill="#3f8f3a" stroke="#245a22" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-36 -12 A36 36 0 0 0 36 -12 Z" fill="#c9eaa0"/>
    <path d="M-32 -12 A32 32 0 0 0 32 -12 Z" fill="#f0535a"/>
    <path d="M-42 -12 L42 -12" stroke="#b8323a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-26 -12 A26 26 0 0 0 -6 13" fill="none" stroke="#ff8a8e" stroke-width="3" opacity="0.6"/>
    <g fill="#2a1a14"><ellipse cx="-16" cy="-2" rx="2" ry="3.2" transform="rotate(30 -16 -2)"/><ellipse cx="0" cy="3" rx="2" ry="3.2"/><ellipse cx="16" cy="-2" rx="2" ry="3.2" transform="rotate(-30 16 -2)"/><ellipse cx="-8" cy="11" rx="2" ry="3.2" transform="rotate(20 -8 11)"/><ellipse cx="9" cy="11" rx="2" ry="3.2" transform="rotate(-20 9 11)"/></g>
  </g>`,
  // a toy water pistol: orange body, see-through blue tank
  waterpistool: `<g>
    <ellipse cx="2" cy="40" rx="40" ry="6" fill="#7a5a2e" opacity="0.16"/>
    <path d="M-28 2 L-12 2 L-4 34 Q-3 40 -9 40 L-21 40 Q-26 40 -27 35 Z" fill="#f2793a" stroke="#a5461a" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-12 6 Q2 6 2 20 L-6 22" fill="none" stroke="#a5461a" stroke-width="3" stroke-linecap="round"/>
    <rect x="-36" y="-12" width="72" height="18" rx="8" fill="#f2793a" stroke="#a5461a" stroke-width="2.6"/>
    <rect x="34" y="-8" width="12" height="10" rx="3" fill="#ffcf3f" stroke="#a5461a" stroke-width="2"/>
    <rect x="8" y="4" width="24" height="9" rx="4" fill="#ffcf3f" stroke="#a5461a" stroke-width="2"/>
    <rect x="-26" y="-31" width="36" height="21" rx="6" fill="#8fd8f0" stroke="#2d7a9e" stroke-width="2.4" opacity="0.95"/>
    <path d="M-24 -20 Q-16 -24 -8 -20 T8 -20 L8 -14 Q8 -12 4 -12 L-20 -12 Q-24 -12 -24 -16 Z" fill="#3fa7d6" opacity="0.8"/>
    <path d="M-20 -27 h12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
    <path d="M-30 -5 h56" stroke="#ffb27a" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
  </g>`,
};

// Spot 0 is the round-1 placement and never changes. Round 2 adds harder spots (smaller, colour-
// matched, tucked behind foreground or among look-alikes) and four new objects; all of it carries
// `since` so the daily puzzles before 2026-12-23 stay exactly what they were.
const S2 = '2026-12-23';
const sp = (x, y, scale, rotate) => ({ x, y, scale, rotate, since: S2 });
const objects = [
  { id: 'vlinder', name: 'Vlinder', svg: OBJ.vlinder, x: 176, y: 352, scale: 0.42, rotate: -18,
    spots: [sp(470, 352, 0.26, -25), sp(80, 612, 0.28, 8)] },
  { id: 'ijsje', name: 'IJsje', svg: OBJ.ijsje, x: 704, y: 382, scale: 0.5, rotate: 8,
    spots: [sp(1226, 914, 0.36, 104), sp(192, 846, 0.34, -78)] },
  { id: 'vis', name: 'Vis', svg: OBJ.vis, x: 1312, y: 468, scale: 0.5, rotate: -12,
    spots: [sp(510, 792, 0.32, 172), sp(1072, 524, 0.3, 172)] },
  { id: 'pet', name: 'Pet', svg: OBJ.pet, x: 1430, y: 316, scale: 0.42, rotate: -6,
    spots: [sp(162, 655, 0.3, -20), sp(588, 820, 0.3, 8)] },
  { id: 'horloge', name: 'Horloge', svg: OBJ.horloge, x: 262, y: 780, scale: 0.55, rotate: 64,
    spots: [sp(790, 526, 0.26, 84), sp(1546, 644, 0.28, -80)] },
  { id: 'zonnebril', name: 'Zonnebril', svg: OBJ.zonnebril, x: 548, y: 650, scale: 0.6, rotate: 14,
    spots: [sp(96, 764, 0.3, -6), sp(964, 712, 0.26, 4)] },
  { id: 'eendje', name: 'Eendje', svg: OBJ.eendje, x: 862, y: 548, scale: 0.42, rotate: 0,
    spots: [sp(792, 578, 0.28, -10), sp(1494, 610, 0.3, 0)] },
  { id: 'fles', name: 'Fles', svg: OBJ.fles, x: 1000, y: 506, scale: 0.5, rotate: 74,
    spots: [sp(1296, 580, 0.3, 96), sp(338, 530, 0.3, -40)] },
  { id: 'anker', name: 'Anker', svg: OBJ.anker, x: 1318, y: 672, scale: 0.62, rotate: -28,
    spots: [sp(1212, 552, 0.34, 14), sp(1222, 812, 0.3, 60)] },
  { id: 'slipper', name: 'Slipper', svg: OBJ.slipper, x: 70, y: 870, scale: 0.75, rotate: 58,
    spots: [sp(1468, 880, 0.3, -30), sp(640, 556, 0.26, 70)] },
  { id: 'zeester', name: 'Zeester', svg: OBJ.zeester, x: 352, y: 936, scale: 0.62, rotate: 16,
    spots: [sp(735, 748, 0.26, 10), sp(472, 698, 0.3, 30)] },
  { id: 'krab', name: 'Krab', svg: OBJ.krab, x: 648, y: 820, scale: 0.6, rotate: -10,
    spots: [sp(1012, 830, 0.3, 15), sp(1134, 678, 0.3, -20)] },
  { id: 'zonnebrand', name: 'Zonnebrand', svg: OBJ.zonnebrand, x: 822, y: 884, scale: 0.62, rotate: -64,
    spots: [sp(1118, 975, 0.3, 80), sp(1004, 578, 0.28, 72)] },
  { id: 'munt', name: 'Munt', svg: OBJ.munt, x: 1080, y: 958, scale: 0.55, rotate: 12,
    spots: [sp(282, 872, 0.4, 0), sp(1252, 779, 0.38, 0)] },
  { id: 'sleutel', name: 'Sleutel', svg: OBJ.sleutel, x: 1172, y: 770, scale: 0.55, rotate: 142,
    spots: [sp(884, 866, 0.32, 30), sp(196, 958, 0.34, -20)] },
  { id: 'telefoon', name: 'Telefoon', svg: OBJ.telefoon, x: 1390, y: 884, scale: 0.62, rotate: 62,
    spots: [sp(336, 661, 0.28, -76), sp(1025, 705, 0.32, -10)] },
  // round 2
  { id: 'kwal', name: 'Kwal', svg: OBJ2.kwal, x: 1168, y: 542, scale: 0.36, rotate: 0, since: S2,
    spots: [sp(818, 556, 0.34, -6), sp(1452, 604, 0.32, 10)] },
  { id: 'duikbril', name: 'Duikbril', svg: OBJ2.duikbril, x: 934, y: 612, scale: 0.36, rotate: -12, since: S2,
    spots: [sp(1400, 584, 0.3, 0), sp(1496, 781, 0.36, -16)] },
  { id: 'watermeloen', name: 'Watermeloen', svg: OBJ2.watermeloen, x: 1062, y: 902, scale: 0.36, rotate: -10, since: S2,
    spots: [sp(575, 775, 0.3, -20), sp(1232, 642, 0.28, 6)] },
  { id: 'waterpistool', name: 'Waterpistool', svg: OBJ2.waterpistool, x: 860, y: 806, scale: 0.34, rotate: -15, since: S2,
    spots: [sp(418, 630, 0.3, 20), sp(1420, 950, 0.3, 160)] },
];

// ================================================================
// FOREGROUND (drawn above the objects; never covers more than ~40% of one)
// ================================================================
const F = [];
// marram grass leaning over the butterfly
F.push(tuft(160, 372, 1.0, '#8aa553', false), tuft(196, 378, 0.8, '#a9b96a', true));
// surf foam washing over the bottle
F.push(`<path d="M960 510 q12 -7 24 0 q12 -7 24 0 q10 -6 18 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.9"/>`);
F.push(`<circle cx="972" cy="505" r="2.4" fill="#fff"/><circle cx="1012" cy="512" r="2" fill="#fff"/>`);
// the windbreak pole and a towel corner over the slipper
F.push(`<g transform="translate(10 930) rotate(-12)"><rect x="0" y="-24" width="120" height="80" rx="5" fill="url(#${ID}-pt-zig)" stroke="#2f6fa8" stroke-width="2.5"/></g>`);
// the picnic napkin over the end of the sunscreen
F.push(`<path d="M772 862 L800 850 L808 896 L780 904 Z" fill="#fff" stroke="#c9b48e" stroke-width="1.6" opacity="0.97"/><path d="M780 872 L802 864" stroke="#e8604f" stroke-width="1.4"/>`);
// fold of the wave towel over the phone's top edge
F.push(`<path d="M1352 830 Q1388 842 1436 836 L1446 862 Q1400 870 1356 856 Z" fill="url(#${ID}-pt-waves)" stroke="#1d6f73" stroke-width="2.5"/>`);
// a strand of seaweed across the anchor
F.push(seaweed(1306, 690, 0.9, -30));
// framing: big marram tufts in the bottom-left and a gull feather/shell in front
F.push(live('strand-sway strand-sway-2', tuft(14, 1000, 1.6, '#8aa553', true)), live('strand-sway strand-sway-4', tuft(60, 1004, 1.3, '#a9b96a', false)),
  live('strand-sway strand-sway-3', tuft(1590, 1004, 1.5, '#8aa553', true)));

// ================================================================
// ROUND 2 — look-alikes around the new hiding spots, and foreground that tucks them away.
// Own seed (see `rng` at the top), drawn after everything else so nothing above moves. Nothing
// here is animated and nothing here covers a round-1 spot.
// ================================================================
rng = mulberry32(20261222);

// sea glass: little frosted green/brown/teal pebbles — decoys for the bottle
function seaGlass(x, y, s) {
  const [c, d] = pick([['#7fbf8f', '#3f7a52'], ['#a9d8c4', '#5c9a86'], ['#b58a4c', '#7a5a2e'], ['#6fae7d', '#2f6a44']]);
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r(-60, 60))}) scale(${n(s)})">` +
    `<path d="M-7 -2 L-3 -6 L6 -4 L8 2 L2 6 L-6 4 Z" fill="${c}" stroke="${d}" stroke-width="1.2" stroke-linejoin="round" opacity="0.9"/>` +
    `<path d="M-3 -3 L3 -3" stroke="#fff" stroke-width="1.2" opacity="0.7"/></g>`;
}
// bottle caps (kroonkurken): small, round and gold — decoys for the coin, not coins
function crownCap(x, y, s) {
  const c = pick(['#d9b24a', '#c9c2b0', '#e0a23c', '#b8b8b4']);
  let teeth = '';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; teeth += `${i ? 'L' : 'M'}${n(Math.cos(a) * 9)} ${n(Math.sin(a) * 9)} L${n(Math.cos(a + 0.31) * 7.4)} ${n(Math.sin(a + 0.31) * 7.4)} `; }
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">` + shadow(1.5, 2, 9, 7, 0.18) +
    `<path d="${teeth}Z" fill="${c}" stroke="#7a6230" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<circle r="5" fill="none" stroke="#7a6230" stroke-width="0.9" opacity="0.6"/></g>`;
}

// sea glass along the tide line by the breakwater and on the dune path
for (let i = 0; i < 9; i++) B.push(seaGlass(r(1255, 1345), r(566, 604), r(0.6, 0.85)));
for (let i = 0; i < 6; i++) B.push(seaGlass(r(300, 380), r(512, 552), r(0.55, 0.75)));
for (let i = 0; i < 5; i++) B.push(seaGlass(r(1030, 1110), r(512, 540), r(0.55, 0.75)));
// bottle caps among the pebbles near the coin spots
for (let i = 0; i < 6; i++) B.push(crownCap(r(240, 320), r(850, 900), r(0.6, 0.85)));
for (let i = 0; i < 4; i++) B.push(crownCap(r(1215, 1290), r(790, 820), r(0.55, 0.75)));
for (let i = 0; i < 4; i++) B.push(crownCap(r(1100, 1150), r(940, 990), r(0.7, 0.9)));
// lilac shells near the jellyfish
for (let i = 0; i < 7; i++) B.push(cockle(r(1125, 1180), r(530, 562), r(0.4, 0.55), r(-80, 80), '#e6dcf4', '#8f7cc0'));
for (let i = 0; i < 5; i++) B.push(cockle(r(1415, 1475), r(588, 622), r(0.45, 0.6), r(-80, 80), '#e6dcf4', '#8f7cc0'));
// red pebbles and shells round the swim ring (for the crab)
for (let i = 0; i < 6; i++) B.push(scallop(r(1120, 1175), r(655, 705), r(0.4, 0.55), r(-50, 50), '#f2a08a', '#b9584a'));
// dark mussels by the tent and the sunbather's towel (for the phone and the sunglasses)
for (let i = 0; i < 6; i++) B.push(mussel(r(925, 1060), r(726, 750), r(0.45, 0.6), r(-90, 90)));
for (let i = 0; i < 4; i++) B.push(mussel(r(330, 395), r(672, 700), r(0.5, 0.65), r(-90, 90)));
// orange and yellow toy bits: a small orange mould by the teal bucket, a yellow tennis ball by
// the rescue board, a lemon-yellow mould on the dotted towel's corner
B.push(mould(440, 640, 0.5, '#f2793a', '#a5461a'), mould(892, 822, 0.5, '#2aa3a6', C.tealDark));
B.push(`<g transform="translate(1520 622)">${shadow(1, 5, 7, 2, 0.2)}<circle r="6" fill="#e3ef4a" stroke="#9aa82a" stroke-width="1.4"/><path d="M-5 -3 Q0 1 5 -3 M-5 3 Q0 -1 5 3" fill="none" stroke="#fff" stroke-width="1.2"/></g>`);

// --- foreground for the round-2 spots (each covers well under 40% of the object it hides) ---
// a strand of seaweed and a tuft over the bottle on the tide line (spot 1)
F.push(seaweed(1300, 590, 0.42, 14));
// a dune tuft in front of the bottle by the sign post (spot 2)
F.push(tuft(330, 548, 0.62, '#8aa553', false));
// the beach bag's front, so the diving mask sits IN the bag (spot 2)
F.push(`<g transform="translate(1508 816) rotate(8)"><path d="M-46 -20 L46 -20 L38 34 L-38 34 Z" fill="#f6efe3" stroke="#8b7f74" stroke-width="2.5"/><path d="M-46 -6 L46 -6 M-44 8 L44 8 M-42 22 L42 22" stroke="#2f6fa8" stroke-width="5"/></g>`);
// the big deckchair's crossbar over the cap's brim (spot 1)
F.push(`<path d="M131.1 662.2 L181.5 664.3" stroke="#b58a5c" stroke-width="4.2" stroke-linecap="round"/>`);
// a teal deckchair's back leg in front of the slipper (spot 2)
F.push(`<path d="M636.1 566 L633.6 547.4" stroke="#9a7148" stroke-width="3.1" stroke-linecap="round"/>`);
// the tent's left door flap over the sunglasses (spot 2)
F.push(`<path d="M935 724 Q946 668 990 656 L996 668 Q958 668 951 724 Z" fill="#2f6fa8" stroke="#1b3550" stroke-width="2"/>`);
// the sunbather's towel corner folded over the phone (spot 1)
F.push(`<path d="M350.7 671.2 L374.5 639.6 L346.8 643.5 Z" fill="#dbe8f3" stroke="#1b3550" stroke-width="2.2" stroke-linejoin="round"/><path d="M352 664 L368 643" stroke="#7fc7e8" stroke-width="2" opacity="0.7"/>`);
// ripples over the jellyfish in the tide pool (spot 1)
F.push(`<path d="M802 560 q7 -3 14 0 M818 566 q6 -3 12 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>`);
// a shell over the ice cream on the pink towel (spot 1), a pebble on the coin (spot 1), a razor
// shell across the key (spot 2), pebbles on the anchor's fluke (spot 2)
F.push(scallop(1238, 926, 0.42, -30, '#f6efe3', '#b8a68a'));
F.push(`<ellipse cx="290" cy="879" rx="6.5" ry="4.5" fill="#9c958a" stroke="#6e665a" stroke-width="1"/><ellipse cx="288" cy="877.5" rx="2.2" ry="1.3" fill="#fff" opacity="0.35"/>`);
F.push(razor(186, 952, 0.42, -55));
F.push(`<ellipse cx="1230" cy="822" rx="5.5" ry="4" fill="#b9b1a4" stroke="#6e665a" stroke-width="1"/><ellipse cx="1214" cy="818" rx="4" ry="3" fill="#8a8a86" stroke="#6e665a" stroke-width="1"/>`);
// the swim ring over the crab's claws (spot 2)
F.push(swimRing(1110, 668, 0.75, C.coral, C.coralDark).replace(/<ellipse[^>]*opacity="0.15"\/>/, ''));
// the yellow deckchair's leg across the sunscreen lying in its shade (spot 2)
F.push(`<path d="M993.2 588 L1012.2 563.5" stroke="#9a7148" stroke-width="3.4" stroke-linecap="round"/>`);

// ================================================================
// AMBIENT ANIMATION — a breezy summer day. CSS only, transform/opacity only, every rule behind
// prefers-reduced-motion. Every loop starts from (and returns to) the drawn pose, so the still
// picture is the resting frame. Nothing here touches a hidden object or passes over one.
// ================================================================
const style = `
@media (prefers-reduced-motion: no-preference) {
  .strand-rays { transform-box: view-box; transform-origin: 1250px 92px; animation: strand-rays 7s ease-in-out infinite; }
  @keyframes strand-rays { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.07); opacity: 0.55; } }

  .strand-cloud { animation: strand-cloud 11s ease-in-out infinite alternate; }
  .strand-cloud-2 { animation-duration: 13s; animation-delay: 1.2s; }
  .strand-cloud-3 { animation-duration: 12s; animation-delay: 0.4s; animation-direction: alternate-reverse; }
  .strand-cloud-4 { animation-duration: 10s; animation-delay: 2s; }
  .strand-cloud-5 { animation-duration: 9s; animation-delay: 0.8s; animation-direction: alternate-reverse; }
  .strand-cloud-6 { animation-duration: 9.5s; animation-delay: 1.6s; }
  .strand-cloud-7 { animation-duration: 12.5s; animation-delay: 0.2s; }
  @keyframes strand-cloud { from { transform: translateX(0); } to { transform: translateX(18px); } }

  .strand-kite { transform-box: view-box; animation: strand-kite 5s ease-in-out infinite; }
  .strand-kite-1 { transform-origin: 640px 158px; }
  .strand-kite-2 { transform-origin: 1062px 168px; animation-duration: 6.2s; animation-delay: 0.7s; }
  .strand-kite-3 { transform-origin: 820px 70px; animation-duration: 4.4s; animation-delay: 1.4s; }
  @keyframes strand-kite {
    0%, 100% { transform: rotate(0deg); }
    30% { transform: rotate(3.5deg); }
    65% { transform: rotate(-2.5deg); }
  }

  .strand-gull { transform-box: fill-box; transform-origin: center; animation: strand-gull 9s ease-in-out infinite alternate; }
  .strand-gull-2 { animation-duration: 11s; animation-delay: 0.6s; }
  .strand-gull-3 { animation-duration: 10s; animation-delay: 1.3s; animation-name: strand-gull-b; }
  .strand-gull-4 { animation-duration: 8s; animation-delay: 0.3s; animation-name: strand-gull-b; }
  .strand-gull-5 { animation-duration: 12s; animation-delay: 1.9s; }
  .strand-gull-6 { animation-duration: 9.5s; animation-delay: 0.9s; animation-name: strand-gull-b; }
  @keyframes strand-gull {
    0% { transform: translate(0, 0) rotate(0deg); }
    35% { transform: translate(9px, -5px) rotate(-4deg); }
    70% { transform: translate(18px, -2px) rotate(3deg); }
    100% { transform: translate(24px, 2px) rotate(0deg); }
  }
  @keyframes strand-gull-b {
    0% { transform: translate(0, 0) rotate(0deg); }
    40% { transform: translate(-10px, 4px) rotate(4deg); }
    100% { transform: translate(-22px, -3px) rotate(-2deg); }
  }

  .strand-rotor { transform-box: view-box; transform-origin: 0 0; animation: strand-spin 11s linear infinite; }
  .strand-rotor-2 { animation-duration: 12.5s; }
  .strand-rotor-3 { animation-duration: 10s; }
  .strand-rotor-4 { animation-duration: 11.8s; }
  .strand-rotor-8 { animation-duration: 10.6s; }
  .strand-rotor-9 { animation-duration: 12s; }
  @keyframes strand-spin { to { transform: rotate(360deg); } }

  .strand-glint { animation: strand-glint 3.2s ease-in-out infinite; }
  .strand-glint-2 { animation-duration: 2.7s; animation-delay: 0.9s; }
  .strand-glint-3 { animation-duration: 3.8s; animation-delay: 1.7s; }
  @keyframes strand-glint { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }

  .strand-swell { animation: strand-swell 8s ease-in-out infinite; }
  .strand-swell-2 { animation-duration: 9s; animation-delay: 1.1s; }
  .strand-swell-3 { animation-duration: 7.4s; animation-delay: 2.2s; }
  .strand-swell-4 { animation-duration: 8.6s; animation-delay: 0.5s; }
  .strand-swell-5 { animation-duration: 7.8s; animation-delay: 1.6s; }
  @keyframes strand-swell { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-6px); } }

  .strand-boat { transform-box: fill-box; transform-origin: 50% 88%; animation: strand-boat 4.6s ease-in-out infinite; }
  .strand-boat-2 { animation-duration: 5.4s; animation-delay: 0.8s; }
  .strand-boat-3 { animation-duration: 5s; animation-delay: 1.9s; }
  @keyframes strand-boat {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    30% { transform: translateY(1.2px) rotate(2deg); }
    70% { transform: translateY(-0.6px) rotate(-1.6deg); }
  }

  .strand-bob { animation: strand-bob 3.4s ease-in-out infinite; }
  .strand-bob-2 { animation-duration: 3s; animation-delay: 1.1s; }
  @keyframes strand-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(2px); } }

  .strand-surf { animation: strand-surf 6s ease-in-out infinite; }
  .strand-surf-12, .strand-surf-14 { animation-delay: 0.6s; }
  .strand-surf-21, .strand-surf-23 { animation-delay: 1.8s; }
  .strand-surf-22, .strand-surf-24 { animation-delay: 2.4s; }
  @keyframes strand-surf {
    0%, 100% { transform: translateY(0); opacity: 1; }
    45% { transform: translateY(4px); opacity: 0.6; }
  }

  .strand-flag { transform-box: view-box; animation: strand-flag 2.6s ease-in-out infinite; }
  .strand-flag-1 { transform-origin: 440px 205px; }
  .strand-flag-2 { transform-origin: 700px 205px; animation-duration: 2.9s; animation-delay: 0.4s; }
  .strand-flag-3 { transform-origin: 752px 205px; animation-duration: 2.4s; animation-delay: 0.9s; }
  .strand-flag-4 { transform-origin: 1475px 183px; animation-duration: 3.1s; animation-delay: 0.2s; }
  .strand-flag-5 { transform-origin: 1567px 541px; animation-duration: 2.7s; animation-delay: 1.3s; }
  @keyframes strand-flag {
    0%, 100% { transform: scaleX(1) skewY(0deg); }
    30% { transform: scaleX(0.93) skewY(4deg); }
    60% { transform: scaleX(0.97) skewY(-2.5deg); }
  }

  .strand-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: strand-sway 4.8s ease-in-out infinite; }
  .strand-sway-2 { animation-duration: 5.4s; animation-delay: 0.7s; }
  .strand-sway-3 { animation-duration: 4.2s; animation-delay: 1.5s; }
  .strand-sway-4 { animation-duration: 6s; animation-delay: 2.1s; }
  .strand-sway-5 { animation-duration: 5s; animation-delay: 0.3s; }
  @keyframes strand-sway {
    0%, 100% { transform: skewX(0deg); }
    35% { transform: skewX(-5deg); }
    70% { transform: skewX(2deg); }
  }
}
`;

export default {
  id: ID,
  title: 'Het Strand',
  subtitle: 'Een zonnige dag aan de Noordzee',
  thumbColor: '#7fd6cb',
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 1255, y: 526, scale: 0.52, rotate: 0, flip: true },
    { x: 628, y: 458, scale: 0.5, rotate: 0, flip: false },
    { x: 282, y: 357, scale: 0.52, rotate: 0, flip: false },
  ] },
};
