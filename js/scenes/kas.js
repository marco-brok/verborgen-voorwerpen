// De Kas — a Victorian glass greenhouse in late-afternoon sun.
// Iron-framed glass, steamy panes, potting benches crammed with terracotta, a cactus étagère,
// a pegboard of tools, a wheelbarrow and a jungle of leaves. Green-on-green is the camouflage.
// Everything is generated as SVG strings from a seeded PRNG, so the scene is identical on every
// load (the engine, the daily puzzle and the debug view all rely on that).

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(18510501); // the Crystal Palace opened on 1 May 1851
const rr = (a, b) => a + (b - a) * R();
const ri = (a, b) => Math.floor(rr(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const f1 = (n) => Math.round(n * 10) / 10;

function mix(hex, to, f) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const c = [16, 8, 0].map((s) => {
    const x = (a >> s) & 255, y = (b >> s) & 255;
    return Math.round(x + (y - x) * f).toString(16).padStart(2, '0');
  });
  return '#' + c.join('');
}
const dk = (h, f = 0.4) => mix(h, '#1f2a12', f);
const lt = (h, f = 0.4) => mix(h, '#ffffff', f);

const C = {
  iron: '#ece4cd', ironS: '#968c72', terra: '#c9694a', wood: '#b0825a', woodD: '#7a5534',
  soil: '#5b3b25', leaf: '#5f9447', leafD: '#2f5a2c', leafL: '#8dbb5e', cream: '#f4ead2',
  sack: '#c9a874', pink: '#e27aa3', purple: '#9a6cc0', gold: '#e8b546',
};
const TERRA = ['#c9694a', '#c26a45', '#d07a52', '#b85f3e', '#cf8158', '#bf6b48'];
const GREENS = ['#5f9447', '#6ea352', '#4f843d', '#7aae5a', '#568c42'];

const shadow = (cx, cy, rx, ry, o = 0.2) =>
  `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#2a1a0c" opacity="${o}"/>`;

// a tapered terracotta pot standing on `by`, top width w, height h
function pot(x, by, w, h, col = pick(TERRA), soil = true) {
  const l = x - w / 2, rh = Math.max(5, h * 0.22);
  let s = `<path d="M${f1(l + 2)} ${f1(by - h + rh)}L${f1(x - w * 0.36)} ${f1(by)}H${f1(x + w * 0.36)}L${f1(l + w - 2)} ${f1(by - h + rh)}Z" fill="${col}" stroke="${dk(col)}" stroke-width="2"/>`;
  s += `<rect x="${f1(l)}" y="${f1(by - h)}" width="${f1(w)}" height="${f1(rh)}" rx="2" fill="${lt(col, 0.1)}" stroke="${dk(col)}" stroke-width="2"/>`;
  if (soil) s += `<path d="M${f1(l + 3)} ${f1(by - h + 1.5)}H${f1(l + w - 3)}" stroke="${C.soil}" stroke-width="2.2"/>`;
  s += `<path d="M${f1(l + w * 0.2)} ${f1(by - h + rh + 3)}L${f1(x - w * 0.24)} ${f1(by - 3)}" stroke="#fff" stroke-width="${f1(Math.max(1.5, w * 0.06))}" opacity=".22"/>`;
  return s;
}
const saucer = (x, by, w, col = pick(TERRA)) =>
  `<path d="M${f1(x - w / 2)} ${f1(by - 5)}H${f1(x + w / 2)}L${f1(x + w / 2 - 4)} ${f1(by)}H${f1(x - w / 2 + 4)}Z" fill="${col}" stroke="${dk(col)}" stroke-width="1.8"/>`;

// --- plants ---------------------------------------------------------------
function leafPath(x, y, len, wid, ang, col, vein = true) {
  const a = (ang * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const P = (u, v) => `${f1(x + u * ca - v * sa)} ${f1(y + u * sa + v * ca)}`;
  let s = `<path d="M${P(0, 0)}Q${P(len * 0.45, -wid)} ${P(len, 0)}Q${P(len * 0.45, wid)} ${P(0, 0)}Z" fill="${col}" stroke="${dk(col, 0.45)}" stroke-width="1.4"/>`;
  if (vein) s += `<path d="M${P(len * 0.08, 0)}L${P(len * 0.85, 0)}" stroke="${lt(col, 0.3)}" stroke-width="1" opacity=".8"/>`;
  return s;
}
function cactusCol(x, by, h, w = 16, col = '#6f9e5a') {
  let s = `<path d="M${f1(x - w / 2)} ${by}V${f1(by - h + w / 2)}Q${f1(x - w / 2)} ${f1(by - h)} ${x} ${f1(by - h)}Q${f1(x + w / 2)} ${f1(by - h)} ${f1(x + w / 2)} ${f1(by - h + w / 2)}V${by}Z" fill="${col}" stroke="${dk(col)}" stroke-width="1.8"/>`;
  for (let i = 0; i < 2; i++) s += `<path d="M${f1(x - w / 4 + i * w / 2)} ${f1(by - h + 6)}V${by}" stroke="${dk(col, 0.25)}" stroke-width="1"/>`;
  for (let i = 0; i < h / 6; i++) s += `<path d="M${f1(x + rr(-w / 2, w / 2))} ${f1(by - rr(4, h - 3))}l${pick([-2, 2])} -2" stroke="#f4f2d8" stroke-width="1"/>`;
  return s;
}
function cactusBall(x, by, r, col = '#7aa863', flower = false) {
  let s = `<ellipse cx="${x}" cy="${f1(by - r * 0.9)}" rx="${r}" ry="${f1(r * 0.95)}" fill="${col}" stroke="${dk(col)}" stroke-width="1.8"/>`;
  for (let k = -2; k <= 2; k++) s += `<path d="M${f1(x + k * r * 0.38)} ${f1(by - r * 1.8)}Q${f1(x + k * r * 0.5)} ${f1(by - r * 0.9)} ${f1(x + k * r * 0.38)} ${f1(by - 1)}" stroke="${dk(col, 0.25)}" stroke-width="1" fill="none"/>`;
  for (let i = 0; i < r; i++) s += `<circle cx="${f1(x + rr(-r * 0.8, r * 0.8))}" cy="${f1(by - rr(3, r * 1.7))}" r=".9" fill="#fbf6dd"/>`;
  if (flower) s += `<circle cx="${x}" cy="${f1(by - r * 1.85)}" r="${f1(r * 0.32)}" fill="${C.pink}" stroke="#a0406a" stroke-width="1.2"/><circle cx="${x}" cy="${f1(by - r * 1.85)}" r="${f1(r * 0.12)}" fill="#ffe27a"/>`;
  return s;
}
function opuntia(x, by, s0 = 1) {
  let s = '';
  const pads = [[0, -14, 0, 11, 15], [-12, -36, -25, 9, 12], [12, -34, 22, 9, 12], [2, -52, 5, 7, 10]];
  for (const [dx, dy, r, w, h] of pads) {
    const cx = x + dx * s0, cy = by + dy * s0;
    s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(w * s0)}" ry="${f1(h * s0)}" transform="rotate(${r} ${f1(cx)} ${f1(cy)})" fill="#86ad62" stroke="#4b6d38" stroke-width="1.6"/>`;
    for (let i = 0; i < 5; i++) s += `<circle cx="${f1(cx + rr(-w, w) * s0 * 0.6)}" cy="${f1(cy + rr(-h, h) * s0 * 0.6)}" r="1" fill="#f1e7b0"/>`;
  }
  return s;
}
function rosette(x, cy, r, col = '#9cc0a4', tip = '#d98a9a') {
  let s = '';
  for (const [n, k] of [[9, 1], [7, 0.66], [5, 0.38]]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k;
      const px = x + Math.cos(a) * r * k * 0.55, py = cy + Math.sin(a) * r * k * 0.28;
      s += `<path d="M${f1(x)} ${f1(cy)}Q${f1(px + Math.cos(a + 1.2) * r * k * 0.3)} ${f1(py + Math.sin(a + 1.2) * r * k * 0.18 - r * k * 0.18)} ${f1(x + Math.cos(a) * r * k)} ${f1(cy + Math.sin(a) * r * k * 0.5 - r * k * 0.18)}Q${f1(px + Math.cos(a - 1.2) * r * k * 0.3)} ${f1(py + Math.sin(a - 1.2) * r * k * 0.18)} ${f1(x)} ${f1(cy)}Z" fill="${lt(col, (1 - k) * 0.4)}" stroke="${dk(col, 0.4)}" stroke-width="1.1"/>`;
      if (k === 1) s += `<circle cx="${f1(x + Math.cos(a) * r)}" cy="${f1(cy + Math.sin(a) * r * 0.5 - r * 0.18)}" r="1.3" fill="${tip}"/>`;
    }
  }
  return s;
}
function aloe(x, by, h) {
  let s = '';
  for (let i = 0; i < 9; i++) {
    const a = -90 + (i - 4) * 17 + rr(-5, 5), L = h * rr(0.6, 1);
    const rad = (a * Math.PI) / 180, tx = x + Math.cos(rad) * L, ty = by + Math.sin(rad) * L;
    const col = pick(['#7fa86a', '#8db574', '#73a05f']);
    s += `<path d="M${f1(x - 4)} ${by}Q${f1((x + tx) / 2 - 3)} ${f1((by + ty) / 2)} ${f1(tx)} ${f1(ty)}Q${f1((x + tx) / 2 + 4)} ${f1((by + ty) / 2 + 2)} ${f1(x + 4)} ${by}Z" fill="${col}" stroke="#46663a" stroke-width="1.4"/>`;
  }
  return s;
}
// a fern frond growing from (x,y) towards angle `ang` (deg), arching by `bend`
function frond(x, y, len, ang, bend = 0.25, col = pick(GREENS), size = 1) {
  const a = (ang * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const ex = x + ca * len, ey = y + sa * len;
  const cx = x + ca * len * 0.5 - sa * len * bend, cy = y + sa * len * 0.5 + ca * len * bend;
  let s = `<path d="M${f1(x)} ${f1(y)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}" stroke="${dk(col, 0.3)}" stroke-width="${f1(2 * size)}" fill="none"/>`;
  const n = Math.round(len / (7 * size));
  for (let i = 1; i < n; i++) {
    const t = i / n, it = 1 - t;
    const px = it * it * x + 2 * it * t * cx + t * t * ex, py = it * it * y + 2 * it * t * cy + t * t * ey;
    const dx = 2 * it * (cx - x) + 2 * t * (ex - cx), dy = 2 * it * (cy - y) + 2 * t * (ey - cy);
    const da = (Math.atan2(dy, dx) * 180) / Math.PI;
    const L = (4 + 14 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * size;
    s += leafPath(px, py, L, L * 0.3, da - 62, col, false) + leafPath(px, py, L, L * 0.3, da + 62, col, false);
  }
  return s;
}
// a monstera leaf with its stalk base at the origin of a group, tip pointing up
function monstera(x, y, size, rot, col = pick(['#3f7d3a', '#4a8a40', '#367335'])) {
  const L = 100, W = 60;
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${size})"><g mask="url(#kas-mons)">`;
  s += `<path d="M0 -6C${-W * 1.15} -10 ${-W * 1.0} ${-L * 0.9} 0 ${-L}C${W * 1.0} ${-L * 0.9} ${W * 1.15} -10 0 -6Z" fill="${col}" stroke="${dk(col, 0.45)}" stroke-width="2.4"/>`;
  s += `<path d="M0 -6Q2 ${-L * 0.5} 0 ${-L * 0.96}" stroke="${lt(col, 0.35)}" stroke-width="2.2" fill="none"/>`;
  for (let k = 0; k < 5; k++) {
    const yy = -L * (0.14 + k * 0.16);
    for (const sg of [-1, 1]) s += `<path d="M${sg * 2} ${f1(yy + 4)}Q${f1(sg * W * 0.3)} ${f1(yy - 2)} ${f1(sg * W * 0.62)} ${f1(yy - 10)}" stroke="${lt(col, 0.22)}" stroke-width="1.2" fill="none" opacity=".75"/>`;
  }
  s += `<path d="M-18 ${-L * 0.72}Q-8 ${-L * 0.86} 0 ${-L * 0.9}" stroke="#fff" stroke-width="2.5" opacity=".2" fill="none"/>`;
  return s + '</g></g>';
}
// palm frond: arching midrib with drooping leaflets
function palmFrond(x, y, len, ang, droop, col = pick(['#5f9a4a', '#6aa652', '#528a40'])) {
  const a = (ang * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const ex = x + ca * len, ey = y + sa * len + droop;
  const cx = x + ca * len * 0.55, cy = y + sa * len * 0.55 - Math.abs(droop) * 0.3;
  let s = `<path d="M${f1(x)} ${f1(y)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}" stroke="#6b7d3a" stroke-width="2.6" fill="none"/>`;
  const n = Math.round(len / 9);
  for (let i = 2; i <= n; i++) {
    const t = i / n, it = 1 - t;
    const px = it * it * x + 2 * it * t * cx + t * t * ex, py = it * it * y + 2 * it * t * cy + t * t * ey;
    const L = 14 + 30 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - t * 0.35);
    for (const sg of [-1, 1]) {
      const lx = px + sg * L * 0.45 * Math.abs(sa) + ca * 4, ly = py + L * 0.85;
      s += `<path d="M${f1(px)} ${f1(py)}Q${f1(px + sg * L * 0.4)} ${f1(py + L * 0.2)} ${f1(lx)} ${f1(ly)}" stroke="${col}" stroke-width="${f1(rr(3.2, 4.6))}" stroke-linecap="round" fill="none"/>`;
    }
  }
  return s;
}
function geranium(x, by, spread = 1, bloom = '#e0517a') {
  let s = '';
  for (let i = 0; i < 9; i++) {
    const a = rr(-2.8, -0.35), r = rr(10, 22) * spread;
    s += `<circle cx="${f1(x + Math.cos(a) * r * 1.3)}" cy="${f1(by + Math.sin(a) * r)}" r="${f1(rr(7, 10) * spread)}" fill="${pick(['#7ea55e', '#8db36a', '#6f9450'])}" stroke="#4d6b38" stroke-width="1.6"/>`;
  }
  for (let k = 0; k < 3; k++) {
    const fx = x + (k - 1) * 14 * spread + rr(-4, 4), fy = by - rr(30, 42) * spread;
    s += `<path d="M${x} ${by - 4}Q${f1(fx)} ${f1(fy + 14)} ${f1(fx)} ${f1(fy)}" stroke="#5a7d40" stroke-width="1.8" fill="none"/>`;
    for (let i = 0; i < 7; i++) s += `<circle cx="${f1(fx + rr(-7, 7) * spread)}" cy="${f1(fy + rr(-6, 5) * spread)}" r="${f1(rr(3, 4.4) * spread)}" fill="${pick([bloom, lt(bloom, 0.2), dk(bloom, 0.15)])}" stroke="${dk(bloom, 0.5)}" stroke-width=".9"/>`;
  }
  return s;
}
function orchid(x, by, col = '#d978b0', dir = 1, h = 70) {
  let s = '';
  for (const [a, L] of [[-160, 30], [-20, 30], [-145, 24], [-35, 22]]) s += leafPath(x, by - 2, L, 9, a, pick(['#4f843d', '#5f9447']));
  s += `<path d="M${x} ${by - 4}V${by - h + 10}" stroke="#7a6a3a" stroke-width="1.5"/>`; // bamboo stake
  s += `<path d="M${x} ${by - 4}Q${x + 2} ${by - h} ${x + dir * 30} ${by - h + 8}" stroke="#4d6b38" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < 5; i++) {
    const t = 0.35 + i * 0.16, fx = x + dir * 30 * t * t + dir * 3, fy = by - h * (0.75 + t * 0.2) + i * 4;
    s += `<g transform="translate(${f1(fx)} ${f1(fy)}) scale(${f1(0.7 + i * 0.07)})">`;
    for (const r of [0, 72, 144, 216, 288]) s += `<ellipse cx="0" cy="-6" rx="5" ry="7" transform="rotate(${r})" fill="${col}" stroke="${dk(col, 0.45)}" stroke-width="1"/>`;
    s += `<ellipse cx="0" cy="2" rx="3.4" ry="3" fill="${dk(col, 0.3)}"/><circle cx="0" cy="-1" r="1.6" fill="#ffe27a"/></g>`;
  }
  return s;
}
function seedlings(x1, x2, by, n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x1 + ((x2 - x1) * (i + 0.5)) / n + rr(-2, 2), h = rr(8, 16);
    s += `<path d="M${f1(x)} ${by}Q${f1(x + rr(-2, 2))} ${f1(by - h / 2)} ${f1(x)} ${f1(by - h)}" stroke="#7aa250" stroke-width="1.4" fill="none"/>`;
    s += leafPath(x, by - h, 7, 3, -160 + rr(-10, 10), pick(['#8dbb5e', '#7aae4e']), false) + leafPath(x, by - h, 7, 3, -20 + rr(-10, 10), pick(['#8dbb5e', '#7aae4e']), false);
  }
  return s;
}
const label = (x, by, h, ang = 0, col = '#f4ecd6') =>
  `<g transform="rotate(${ang} ${x} ${by})"><path d="M${x - 3} ${by}V${by - h}H${x + 3}V${by}Z" fill="${col}" stroke="#9a8c6a" stroke-width="1.2"/><path d="M${x - 1.5} ${by - h + 4}v8M${x + 1} ${by - h + 5}v6" stroke="#5a5a7a" stroke-width=".8"/></g>`;


// tomato plant tied to a bamboo cane, growing from the back of a bench
function tomatoPlant(x, top, bot, flip = 1) {
  let s = `<path d="M${x} ${bot}V${top - 14}" stroke="#c9a86a" stroke-width="3.2"/><path d="M${x - 1} ${bot}V${top - 14}" stroke="#e6cf96" stroke-width="1"/>`;
  let px = x, d = `M${x} ${bot}`;
  for (let y = bot - 22; y > top; y -= 22) { px = x + (px > x ? -4 : 4); d += `L${px} ${y}`; }
  s += `<path d="${d}" stroke="#5d8a3a" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
  let side = flip;
  for (let y = bot - 26; y > top - 6; y -= 15) {
    side = -side;
    const ang = side > 0 ? rr(-45, 15) : rr(165, 225), a = (ang * Math.PI) / 180, L = rr(32, 48);
    const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
    s += `<path d="M${x} ${y}L${f1(ex)} ${f1(ey)}" stroke="#5d8a3a" stroke-width="1.6"/>`;
    for (let i = 1; i <= 4; i++) {
      const t = i / 4.2, lx = x + (ex - x) * t, ly = y + (ey - y) * t, la = ang + (i % 2 ? 55 : -55);
      s += leafPath(lx, ly, rr(11, 16), 5.4, la, pick(['#5f9447', '#6ea352', '#548a3e', '#4f843d']), false);
    }
    s += leafPath(ex, ey, 12, 5, ang, pick(['#5f9447', '#6ea352']), false);
    s += `<path d="M${x} ${f1(y - 3)}h${side * 3}" stroke="#d8b878" stroke-width="2"/>`; // twine tie
  }
  return s;
}
function truss(x, y, cols) {
  let s = `<path d="M${x} ${y - 10}Q${x + 6} ${y - 4} ${x + 4} ${y + 6}" stroke="#5d8a3a" stroke-width="1.6" fill="none"/>`;
  cols.forEach((c, i) => {
    const cx = x + (i % 2 ? 7 : -3) + i * 1.5, cy = y + i * 7, r = 5.5 + (i % 2);
    s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}" fill="${c}" stroke="${dk(c, 0.45)}" stroke-width="1.2"/><circle cx="${f1(cx - 1.8)}" cy="${f1(cy - 2)}" r="1.4" fill="#fff" opacity=".55"/><path d="M${f1(cx - 3)} ${f1(cy - r + 1)}l3 2l3 -2" stroke="#4d7a30" stroke-width="1.3" fill="none"/>`;
  });
  return s;
}
const yellowFlower = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-3.2" rx="1.6" ry="3.4" transform="rotate(${r})" fill="#f2d03a" stroke="#b8941a" stroke-width=".6"/>`).join('')}<circle r="1.3" fill="#b8941a"/></g>`;
// bougainvillea: magenta bracts and small leaves scrambling along the iron frame
function bougainvillea(pts) {
  let s = '';
  for (let i = 0; i < pts.length - 1; i++) s += `<path d="M${pts[i][0]} ${pts[i][1]}Q${f1((pts[i][0] + pts[i + 1][0]) / 2 + rr(-10, 10))} ${f1((pts[i][1] + pts[i + 1][1]) / 2 + rr(-10, 10))} ${pts[i + 1][0]} ${pts[i + 1][1]}" stroke="#6a5a34" stroke-width="2.4" fill="none"/>`;
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < 7; k++) {
      const t = k / 7, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t + rr(-14, 14), y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t + rr(-10, 12);
      if (R() < 0.55) s += leafPath(x, y, rr(9, 13), 4.5, rr(0, 360), pick(['#5f9447', '#6ea352', '#4f843d']), false);
      else {
        const c = pick(['#d64d9a', '#e66aae', '#c03a88', '#e05aa4']);
        for (const r of [0, 120, 240]) s += `<path d="M${f1(x)} ${f1(y)}c-5 -3 -6 -9 0 -10c6 1 5 7 0 10z" transform="rotate(${r + ri(-15, 15)} ${f1(x)} ${f1(y)})" fill="${c}" stroke="${dk(c, 0.45)}" stroke-width=".9"/>`;
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.4" fill="#fbf3c4"/>`;
      }
    }
  }
  return s;
}

// --- props ------------------------------------------------------------------
function sack(x, by, w, h, col = C.sack, band = '#7a8a4a', tex = true) {
  const l = x - w / 2, r = x + w / 2, t = by - h;
  let s = shadow(x, by, w * 0.55, 6, 0.25);
  const body = `M${f1(l + 6)} ${by}C${f1(l - 10)} ${f1(by - 8)} ${f1(l - 6)} ${f1(by - h * 0.62)} ${f1(l + 8)} ${f1(t + h * 0.16)}L${f1(l + 12)} ${f1(t)}Q${f1(x - w * 0.15)} ${f1(t - 7)} ${x} ${f1(t + 2)}Q${f1(x + w * 0.2)} ${f1(t + 8)} ${f1(r - 10)} ${f1(t - 2)}L${f1(r - 7)} ${f1(t + h * 0.18)}C${f1(r + 8)} ${f1(by - h * 0.6)} ${f1(r + 12)} ${f1(by - 8)} ${f1(r - 6)} ${by}Z`;
  s += `<path d="${body}" fill="${col}" stroke="${dk(col, 0.5)}" stroke-width="2.2"/>`;
  if (tex) s += `<path d="${body}" fill="url(#kas-burlap)" opacity=".35"/>`;
  // rolled-down top fold with a ragged lower edge
  s += `<path d="M${f1(l + 9)} ${f1(t + h * 0.14)}L${f1(l + 12)} ${f1(t)}Q${f1(x - w * 0.15)} ${f1(t - 7)} ${x} ${f1(t + 2)}Q${f1(x + w * 0.2)} ${f1(t + 8)} ${f1(r - 10)} ${f1(t - 2)}L${f1(r - 7)} ${f1(t + h * 0.18)}Q${f1(x + w * 0.2)} ${f1(t + h * 0.26)} ${x} ${f1(t + h * 0.2)}Q${f1(x - w * 0.2)} ${f1(t + h * 0.26)} ${f1(l + 9)} ${f1(t + h * 0.14)}Z" fill="${dk(col, 0.12)}" stroke="${dk(col, 0.5)}" stroke-width="1.8"/>`;
  s += `<ellipse cx="${x}" cy="${f1(t + 1)}" rx="${f1(w * 0.3)}" ry="3.5" fill="${C.soil}"/>`;
  // stencilled leaf emblem
  const ey = by - h * 0.45, er = Math.min(w, h) * 0.16;
  s += `<circle cx="${x}" cy="${f1(ey)}" r="${f1(er)}" fill="none" stroke="${band}" stroke-width="2" opacity=".85"/>`;
  s += `<path d="M${f1(x - er * 0.5)} ${f1(ey + er * 0.5)}Q${f1(x - er * 0.6)} ${f1(ey - er * 0.6)} ${f1(x + er * 0.55)} ${f1(ey - er * 0.55)}Q${f1(x + er * 0.5)} ${f1(ey + er * 0.5)} ${f1(x - er * 0.5)} ${f1(ey + er * 0.5)}Z" fill="${band}" opacity=".85"/>`;
  s += `<path d="M${f1(l + 2)} ${f1(by - h * 0.62)}q6 4 4 14M${f1(r - 4)} ${f1(by - h * 0.5)}q-6 6 -2 16" stroke="${dk(col, 0.35)}" stroke-width="1.4" fill="none"/>`;
  return s;
}
function wateringCan(x, by, w, col = '#a9b4b8', brass = false) {
  const h = w * 0.7, l = x - w / 2;
  let s = shadow(x, by, w * 0.6, 4, 0.22);
  s += `<path d="M${f1(l + w * 0.95)} ${f1(by - h * 0.25)}L${f1(l + w * 1.5)} ${f1(by - h * 1.05)}" stroke="${dk(col, 0.35)}" stroke-width="${f1(w * 0.11)}" stroke-linecap="round"/>`;
  s += `<path d="M${f1(l + w * 0.95)} ${f1(by - h * 0.25)}L${f1(l + w * 1.5)} ${f1(by - h * 1.05)}" stroke="${col}" stroke-width="${f1(w * 0.07)}" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f1(l + w * 1.55)}" cy="${f1(by - h * 1.1)}" rx="${f1(w * 0.09)}" ry="${f1(w * 0.12)}" transform="rotate(-40 ${f1(l + w * 1.55)} ${f1(by - h * 1.1)})" fill="${brass ? C.gold : col}" stroke="${dk(col)}" stroke-width="1.6"/>`;
  s += `<rect x="${f1(l)}" y="${f1(by - h)}" width="${w}" height="${f1(h)}" rx="${f1(w * 0.12)}" fill="${col}" stroke="${dk(col)}" stroke-width="2.2"/>`;
  s += `<path d="M${f1(l + w * 0.15)} ${f1(by - h)}Q${f1(l + w * 0.5)} ${f1(by - h * 1.55)} ${f1(l + w * 0.85)} ${f1(by - h)}" stroke="${dk(col)}" stroke-width="${f1(w * 0.08)}" fill="none"/>`;
  s += `<path d="M${f1(l)} ${f1(by - h * 0.7)}H${f1(l + w)}M${f1(l)} ${f1(by - h * 0.18)}H${f1(l + w)}" stroke="${dk(col, 0.25)}" stroke-width="1.5"/>`;
  s += `<rect x="${f1(l + w * 0.1)}" y="${f1(by - h * 0.92)}" width="${f1(w * 0.1)}" height="${f1(h * 0.8)}" rx="2" fill="#fff" opacity=".35"/>`;
  return s;
}
function trowel(x, y, ang, handle = '#8a5a34', blade = '#b8c2c8', s0 = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s0})"><rect x="-26" y="-4" width="22" height="8" rx="4" fill="${handle}" stroke="${dk(handle)}" stroke-width="1.6"/><path d="M-4 -1.5H4" stroke="#7d878d" stroke-width="3"/><path d="M4 0C10 -9 26 -9 34 0C26 9 10 9 4 0Z" fill="${blade}" stroke="#6d7880" stroke-width="1.6"/><path d="M8 0H30" stroke="#8a959c" stroke-width="1"/></g>`;
}
function handFork(x, y, ang, handle = '#8a5a34', s0 = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s0})"><rect x="-26" y="-4" width="22" height="8" rx="4" fill="${handle}" stroke="${dk(handle)}" stroke-width="1.6"/><path d="M-4 0H8M8 -7V7M8 -7Q20 -8 30 -6M8 0H31M8 7Q20 8 30 6" stroke="#7d878d" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
}
function twineBall(x, y, r, col = '#d8b878') {
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${dk(col, 0.45)}" stroke-width="1.8"/>`;
  for (let i = 0; i < 5; i++) s += `<path d="M${f1(x - r * 0.9)} ${f1(y - r * 0.5 + i * r * 0.28)}Q${x} ${f1(y - r * 0.9 + i * r * 0.4)} ${f1(x + r * 0.9)} ${f1(y - r * 0.2 + i * r * 0.2)}" stroke="${dk(col, 0.25)}" stroke-width="1" fill="none"/>`;
  return s;
}

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="kas-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c886"/><stop offset=".55" stop-color="#f7dda8"/><stop offset="1" stop-color="#fae9c4"/></linearGradient>
<radialGradient id="kas-sun" cx="150" cy="300" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<linearGradient id="kas-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#f4f7ee" stop-opacity=".55"/></linearGradient>
<linearGradient id="kas-beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c2" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c2" stop-opacity="0"/></linearGradient>
<linearGradient id="kas-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c49464"/><stop offset="1" stop-color="#9c6e44"/></linearGradient>
<linearGradient id="kas-floorshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a0c" stop-opacity=".38"/><stop offset=".35" stop-color="#2a1a0c" stop-opacity=".08"/><stop offset="1" stop-color="#2a1a0c" stop-opacity="0"/></linearGradient>
<linearGradient id="kas-galv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#93a0a6"/><stop offset=".45" stop-color="#dfe6e8"/><stop offset="1" stop-color="#8d9aa0"/></linearGradient>
<pattern id="kas-peg" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#c99d6c"/><circle cx="8" cy="8" r="2" fill="#7a5534"/></pattern>
<pattern id="kas-burlap" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#c9a874"/><path d="M0 1.5h6M1.5 0v6" stroke="#a8865a" stroke-width="1"/></pattern>
<mask id="kas-mons" maskUnits="userSpaceOnUse" x="-100" y="-120" width="200" height="130"><rect x="-100" y="-120" width="200" height="130" fill="#fff"/>
  <path d="M-90 -20L-20 -18L-90 -34ZM90 -20L20 -18L90 -34ZM-90 -44L-19 -38L-90 -58ZM90 -44L19 -38L90 -58ZM-90 -68L-18 -58L-86 -82ZM90 -68L18 -58L86 -82ZM-60 -92L-14 -76L-48 -104ZM60 -92L14 -76L48 -104Z" fill="#000"/>
  <ellipse cx="-12" cy="-28" rx="4.5" ry="3" fill="#000"/><ellipse cx="13" cy="-50" rx="4.5" ry="3" fill="#000"/><ellipse cx="-11" cy="-70" rx="3.6" ry="2.4" fill="#000"/></mask>
<radialGradient id="kas-vig" cx="800" cy="480" r="980" gradientUnits="userSpaceOnUse"><stop offset=".6" stop-color="#1e2a10" stop-opacity="0"/><stop offset="1" stop-color="#1e2a10" stop-opacity=".4"/></radialGradient>
<radialGradient id="kas-warm" cx="260" cy="200" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".22"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
`;

// ---------------------------------------------------------------- background
const B = [];
const add = (s) => B.push(s);

// --- outside, seen through the glass ---
add(`<rect width="1600" height="540" fill="url(#kas-sky)"/>`);
add(`<rect width="1600" height="540" fill="url(#kas-sun)"/>`);
add(`<circle cx="150" cy="300" r="36" fill="#fff8dc" opacity=".9"/>`);
// distant trees: hazy blobs
for (let i = 0; i < 46; i++) {
  const x = rr(-20, 1620), y = rr(330, 410), r = rr(26, 54);
  add(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${pick(['#c7cf9c', '#bcc893', '#b4c28d', '#cbd3a4'])}"/>`);
}
add(`<rect x="0" y="400" width="1600" height="140" fill="#b0bf88"/>`);
for (let i = 0; i < 40; i++) {
  const x = rr(-20, 1620), y = rr(420, 470), r = rr(18, 34);
  add(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${pick(['#9fb47a', '#a7ba80', '#97ad73'])}"/>`);
}
// an old brick garden wall and a lawn outside
add(`<rect x="0" y="470" width="1600" height="70" fill="#d2a383"/>`);
for (let row = 0; row < 5; row++) for (let i = 0; i < 70; i++) add(`<rect x="${i * 24 + (row % 2) * 12}" y="${472 + row * 9}" width="22" height="7" fill="${pick(['#d6a88a', '#cc9a7c', '#d9b090'])}"/>`);
add(`<rect x="0" y="515" width="1600" height="25" fill="#a9c07e"/>`);
// glass tint over the whole outside view
add(`<rect width="1600" height="540" fill="#eaf4e6" opacity=".26"/>`);

// --- roof: glass panes receding to the ridge ---
const MUL = Array.from({ length: 15 }, (_, i) => Math.round(i * 114.3));
add(`<path d="M0 0H1600V140H0Z" fill="#f2f7ee" opacity=".22"/>`);
for (const x0 of MUL) {
  const x1 = 800 + (x0 - 800) * 1.55;
  add(`<path d="M${x0} 140L${f1(x1)} 0" stroke="${C.ironS}" stroke-width="9"/><path d="M${x0} 140L${f1(x1)} 0" stroke="${C.iron}" stroke-width="6"/>`);
}
for (const y of [44, 92]) add(`<rect x="0" y="${y - 3}" width="1600" height="6" fill="${C.iron}" stroke="${C.ironS}" stroke-width="1.2"/>`);
// leaves blown onto the roof glass
for (let i = 0; i < 14; i++) add(leafPath(rr(40, 1560), rr(8, 120), rr(10, 16), 5, rr(0, 360), pick(['#8a7a3a', '#9a8a4a', '#7a6a32']), false).replace(/<path /g, '<path opacity=".45" '));
// condensation beads on the roof panes
for (let i = 0; i < 160; i++) add(`<circle cx="${f1(rr(0, 1600))}" cy="${f1(rr(4, 128))}" r="${f1(rr(0.8, 2.2))}" fill="#fff" opacity="${f1(rr(0.3, 0.6))}"/>`);

// --- the back glass wall ---
// steamed-up lower panes: fog rises from the warm soil
add(`<rect x="0" y="300" width="1600" height="230" fill="url(#kas-fog)"/>`);
for (let i = 0; i < 900; i++) {
  const y = 530 - Math.pow(R(), 1.6) * 330;
  add(`<circle cx="${f1(rr(0, 1600))}" cy="${f1(y)}" r="${f1(rr(0.7, 2.4))}" fill="#fff" opacity="${f1(rr(0.25, 0.6))}"/>`);
}
// drip trails where beads have run down
for (let i = 0; i < 34; i++) {
  const x = rr(0, 1600), y = rr(330, 470), L = rr(14, 50);
  add(`<path d="M${f1(x)} ${f1(y)}v${f1(L)}" stroke="#fff" stroke-width="1.4" opacity=".45"/><circle cx="${f1(x)}" cy="${f1(y + L + 1.5)}" r="2" fill="#fff" opacity=".7"/>`);
}
// glazing bars, mullions, transom
for (let i = 0; i < 14; i++) add(`<rect x="${MUL[i] + 56}" y="148" width="3" height="380" fill="#ddd5bd" opacity=".9"/>`);
for (const x of MUL) add(`<rect x="${x - 5}" y="140" width="10" height="390" fill="${C.iron}" stroke="${C.ironS}" stroke-width="1.5"/>`);
add(`<rect x="0" y="326" width="1600" height="8" fill="${C.iron}" stroke="${C.ironS}" stroke-width="1.5"/>`);
// eave beam with Victorian spandrel brackets
add(`<rect x="-2" y="130" width="1604" height="18" fill="${C.iron}" stroke="${C.ironS}" stroke-width="2"/><path d="M0 135H1600" stroke="#fff" stroke-width="2" opacity=".6"/>`);
for (const x of MUL) {
  add(`<path d="M${x - 34} 148H${x + 34}Q${x + 7} 152 ${x + 5} 186H${x - 5}Q${x - 7} 152 ${x - 34} 148Z" fill="${C.iron}" stroke="${C.ironS}" stroke-width="1.6"/>`);
  add(`<circle cx="${x - 15}" cy="156" r="4" fill="none" stroke="${C.ironS}" stroke-width="1.4"/><circle cx="${x + 15}" cy="156" r="4" fill="none" stroke="${C.ironS}" stroke-width="1.4"/><circle cx="${x}" cy="139" r="3" fill="${C.ironS}"/>`);
}
// an old thermometer screwed to a mullion
add(`<g transform="translate(686 372)"><rect x="-9" y="0" width="18" height="78" rx="4" fill="#f4ecd6" stroke="#8a7a5a" stroke-width="1.8"/><path d="M0 8V62" stroke="#d8d0c0" stroke-width="4" stroke-linecap="round"/><path d="M0 34V62" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="66" r="5" fill="#c0392b"/>${[12, 20, 28, 36, 44, 52].map((y) => `<path d="M4 ${y}h3" stroke="#8a7a5a" stroke-width="1"/>`).join('')}</g>`);
// stone sill and brick dwarf wall
add(`<rect x="0" y="520" width="1600" height="16" fill="#e6dcc3" stroke="#a0947a" stroke-width="2"/><path d="M0 523H1600" stroke="#fff" stroke-width="2" opacity=".6"/>`);
add(`<rect x="0" y="536" width="1600" height="166" fill="#9e5638"/>`);
for (let row = 0; row < 10; row++) for (let i = 0; i < 36; i++) {
  add(`<rect x="${i * 48 + (row % 2) * 24 - 24}" y="${538 + row * 16.4}" width="45" height="13.5" rx="1" fill="${pick(['#b86a46', '#ad5f3e', '#c27652', '#a95b3b', '#b46a4a'])}"/>`);
}
add(`<rect x="0" y="536" width="1600" height="166" fill="#2a1a0c" opacity=".12"/>`);

// --- floor: terracotta quarry tiles in perspective ---
{
  const ys = [700, 716, 736, 761, 791, 828, 872, 926, 1000];
  const VX = 800, VY = 380;
  const xAt = (X, y) => VX + (X - VX) * (y - VY) / (1000 - VY);
  for (let r = 0; r < ys.length - 1; r++) {
    for (let c = -14; c < 15; c++) {
      const X0 = 800 + c * 150, X1 = X0 + 150, y0 = ys[r], y1 = ys[r + 1];
      const col = (r + c) % 2 ? pick(['#c9805a', '#c47a55']) : pick(['#b96f4b', '#b46a47', '#bd7350']);
      add(`<path d="M${f1(xAt(X0, y0))} ${y0}L${f1(xAt(X1, y0))} ${y0}L${f1(xAt(X1, y1))} ${y1}L${f1(xAt(X0, y1))} ${y1}Z" fill="${col}" stroke="#8a4f33" stroke-width="2"/>`);
    }
  }
  add(`<rect x="0" y="700" width="1600" height="300" fill="url(#kas-floorshade)"/>`);
  // spilled compost and grit on the tiles
  for (let i = 0; i < 160; i++) add(`<circle cx="${f1(rr(0, 1600))}" cy="${f1(rr(720, 1000))}" r="${f1(rr(0.8, 2.6))}" fill="${pick(['#5b3b25', '#6e4a30', '#8a6a4a', '#d8c9a8'])}" opacity="${f1(rr(0.5, 0.9))}"/>`);
  // moss in the joints near the wall
  for (let i = 0; i < 60; i++) add(`<ellipse cx="${f1(rr(0, 1600))}" cy="${f1(rr(702, 740))}" rx="${f1(rr(3, 9))}" ry="1.6" fill="#7d9a4a" opacity=".55"/>`);
}


// bougainvillea scrambling along the eave and down two mullions
add(bougainvillea([[0, 168], [114, 176], [229, 160], [343, 178], [343, 250], [350, 300]]));
add(bougainvillea([[1600, 166], [1486, 178], [1371, 162], [1257, 176], [1257, 250]]));

// --- tall palm in the back right corner (fronds sway — see style) ---
{
  add(`<path d="M1512 760Q1505 500 1520 330" stroke="#8a7550" stroke-width="16" fill="none"/>`);
  for (let i = 0; i < 18; i++) add(`<path d="M${1504 + (i % 2) * 2} ${750 - i * 24}l16 -6" stroke="#6e5a3a" stroke-width="2"/>`);
  const fr = [[-150, 230, 60], [-120, 220, 40], [-60, 180, 30], [-30, 200, 70], [-170, 210, 80], [-95, 180, 20]];
  fr.forEach(([a, L, d], i) => add(`<g class="kas-palm kas-palm-${i % 3}">${palmFrond(1520, 330, L, a, d)}</g>`));
  add(pot(1520, 820, 96, 70, '#b85f3e'));
}

// --- hanging baskets on chains (they sway gently — see style) ---
function basket(x, chainTop, by, w, trailCol, flowers) {
  let s = `<g class="kas-sway" style="animation-delay:${f1(-rr(0, 6))}s;transform-origin:${x}px ${chainTop}px">`;
  s += `<path d="M${x} ${chainTop}L${x - w / 2 + 4} ${by - 16}M${x} ${chainTop}L${x + w / 2 - 4} ${by - 16}M${x} ${chainTop}V${by - 18}" stroke="#6b6a5a" stroke-width="1.6" stroke-dasharray="3 2"/>`;
  s += `<circle cx="${x}" cy="${chainTop}" r="4" fill="none" stroke="#6b6a5a" stroke-width="2"/>`;
  // plants poking out of the top
  for (let i = 0; i < 12; i++) s += leafPath(x + rr(-w / 2, w / 2), by - 16, rr(10, 18), 5, rr(-160, -20), pick(GREENS), false);
  if (flowers) for (let i = 0; i < 9; i++) s += `<circle cx="${f1(x + rr(-w / 2, w / 2))}" cy="${f1(by - rr(18, 30))}" r="${f1(rr(3, 4.5))}" fill="${pick(flowers)}" stroke="${dk(flowers[0], 0.5)}" stroke-width=".8"/>`;
  s += `<path d="M${x - w / 2} ${by - 16}H${x + w / 2}Q${x + w / 2 - 4} ${by + 12} ${x} ${by + 14}Q${x - w / 2 + 4} ${by + 12} ${x - w / 2} ${by - 16}Z" fill="#8a6a42" stroke="#5a4226" stroke-width="2"/>`;
  s += `<path d="M${x - w / 2 + 3} ${by - 8}Q${x} ${by - 2} ${x + w / 2 - 3} ${by - 8}M${x - w / 2 + 8} ${by + 2}Q${x} ${by + 8} ${x + w / 2 - 8} ${by + 2}" stroke="#5a4226" stroke-width="1.2" fill="none"/>`;
  // trailing strands
  for (let k = 0; k < 7; k++) {
    let px = x + (k - 3) * (w / 7), py = by - 4;
    const L = ri(5, 9);
    for (let i = 0; i < L; i++) {
      px += rr(-4, 4) + (k - 3) * 0.6; py += rr(9, 13);
      s += `<path d="M${f1(px)} ${f1(py)}c-6 -2 -9 -9 -3 -12c2 4 6 2 6 0c2 3 6 6 -3 12z" fill="${pick(trailCol)}" stroke="#35542a" stroke-width="1.1"/>`;
    }
  }
  return s + '</g>';
}
add(basket(470, 150, 228, 74, ['#5f8f4a', '#6f9e57', '#4f7d3e'], ['#e27aa3', '#f19ac0']));
add(basket(800, 150, 214, 64, ['#7fa860', '#8db56c', '#6c9a52'], null));
add(basket(1090, 150, 222, 70, ['#5f8f4a', '#4f7d3e', '#6f9e57'], ['#9a6cc0', '#b48ad6']));

// --- the cactus étagère (left) ---
const ETA = { x1: 22, x2: 292, shelves: [312, 432, 552, 672, 792] };
{
  const { x1, x2, shelves } = ETA;
  add(shadow((x1 + x2) / 2, 902, 150, 10, 0.25));
  for (const px of [x1, x2 - 12]) add(`<rect x="${px}" y="272" width="12" height="630" fill="url(#kas-wood)" stroke="${C.woodD}" stroke-width="2"/><circle cx="${px + 6}" cy="266" r="8" fill="#b88a5e" stroke="${C.woodD}" stroke-width="2"/>`);
  for (const y of shelves) {
    add(`<rect x="${x1 - 6}" y="${y - 8}" width="${x2 - x1 + 12}" height="8" fill="#d0a476" stroke="${C.woodD}" stroke-width="1.6"/>`);
    add(`<rect x="${x1 - 6}" y="${y}" width="${x2 - x1 + 12}" height="12" fill="#a9794c" stroke="${C.woodD}" stroke-width="2"/>`);
    add(`<rect x="${x1 - 6}" y="${y + 12}" width="${x2 - x1 + 12}" height="6" fill="#2a1a0c" opacity=".15"/>`);
  }
}
// shelf 1 (y 312): small cacti and succulents
{
  const b = 306;
  add(cactusCol(44, b - 18, 40, 13) + pot(44, b, 28, 22));
  add(cactusBall(80, b - 16, 12, '#7aa863', true) + pot(80, b, 30, 18));
  add(rosette(124, b - 22, 16) + pot(124, b, 30, 20, '#e8dcc4'));
  add(saucer(166, b, 34) + opuntia(166, b - 22, 0.7) + pot(166, b - 4, 28, 20));
  add(cactusBall(212, b - 15, 10, '#86b06a') + cactusBall(226, b - 15, 8, '#7aa863') + pot(218, b, 40, 17, '#d07a52'));
  add(cactusCol(262, b - 20, 34, 11, '#7fa86a') + cactusCol(254, b - 20, 20, 8, '#7fa86a') + pot(260, b, 30, 22));
}
// shelf 2 (y 432)
{
  const b = 426;
  add(aloe(50, b - 22, 40) + pot(50, b, 36, 24));
  add(rosette(98, b - 18, 14, '#a8c4b0', '#e08a8a') + pot(98, b, 26, 17, '#e8dcc4'));
  add(saucer(140, b, 32) + saucer(140, b - 5, 30) + saucer(140, b - 10, 28));
  add(cactusBall(186, b - 18, 13, '#6e9e58') + pot(186, b, 32, 20));
  add(cactusCol(232, b - 22, 46, 15, '#6f9e5a') + pot(232, b, 30, 24, '#b85f3e'));
  add(rosette(268, b - 16, 12, '#b7c9a0', '#c27a9a') + pot(268, b, 22, 16));
}
// shelf 3 (y 552)
{
  const b = 546;
  add(pot(48, b, 40, 30) + `<path d="M28 ${b - 30}h40" stroke="${C.soil}" stroke-width="3"/>`);
  add(opuntia(48, b - 28, 0.9));
  add(`<rect x="82" y="${b - 36}" width="28" height="36" rx="5" fill="#dbe9e0" opacity=".85" stroke="#7f9b96" stroke-width="1.8"/>`);
  for (let i = 0; i < 26; i++) add(`<circle cx="${f1(rr(86, 106))}" cy="${f1(rr(b - 24, b - 4))}" r="${f1(rr(1.6, 2.8))}" fill="${pick(['#d8cbb0', '#b8a88a', '#e9dfc8', '#9a8c74'])}"/>`);
  add(`<rect x="80" y="${b - 40}" width="32" height="7" rx="2" fill="#c9694a" stroke="#7a3a22" stroke-width="1.6"/>`);
  add(cactusBall(150, b - 16, 14, '#7aa863', true) + cactusBall(166, b - 14, 9, '#86b06a') + pot(156, b, 46, 18, '#c26a45'));
  add(rosette(210, b - 20, 17, '#9cc0a4') + pot(210, b, 32, 20, '#e8dcc4'));
  add(cactusCol(258, b - 22, 52, 14, '#6f9e5a') + pot(258, b, 30, 24));
}
// shelf 4 (y 672): trailing string-of-pearls, ferns
{
  const b = 666;
  add(frond(60, b - 24, 46, -130, 0.2) + frond(62, b - 24, 50, -60, -0.2) + frond(60, b - 24, 40, -95, 0.1));
  add(pot(60, b, 40, 26));
  for (let k = 0; k < 5; k++) {
    let px = 120 + k * 7, py = b - 22;
    for (let i = 0; i < 9; i++) { px += rr(-3, 3); py += rr(4, 7); add(`<circle cx="${f1(px)}" cy="${f1(py)}" r="2.6" fill="#8dbb5e" stroke="#4f7a32" stroke-width=".8"/>`); }
  }
  add(pot(134, b, 34, 24, '#d07a52'));
  add(pot(190, b, 30, 22) + pot(190, b - 22, 26, 18, '#c26a45', false) + pot(190, b - 40, 22, 15, '#cf8158', false));
  add(cactusBall(246, b - 22, 12, '#7aa863') + pot(246, b, 34, 24));
}
// shelf 5 (y 792): bigger pots and a bag of grit
{
  const b = 786;
  add(sack(70, b, 70, 46, '#d8c9a8', '#8a7a5a'));
  add(pot(150, b, 54, 40, '#b85f3e'));
  add(rosette(150, b - 46, 22, '#9cc0a4'));
  add(pot(232, b, 44, 32) + aloe(232, b - 30, 34));
}
// floor in front of the étagère
add(pot(80, 930, 70, 50, '#c26a45') + saucer(80, 934, 80));
add(pot(200, 912, 44, 30, '#cf8158'));

// --- pegboard of tools (centre right, above bench 2) ---
const PEG = { x1: 930, x2: 1222, y1: 300, y2: 610 };
{
  const { x1, x2, y1, y2 } = PEG;
  add(`<rect x="${x1 - 8}" y="${y1 - 8}" width="${x2 - x1 + 16}" height="${y2 - y1 + 16}" fill="#9a6c42" stroke="${C.woodD}" stroke-width="2"/>`);
  add(`<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="url(#kas-peg)"/>`);
  // shelf along the top of the board
  add(`<rect x="${x1 - 14}" y="${y1 - 22}" width="${x2 - x1 + 28}" height="8" fill="#d0a476" stroke="${C.woodD}" stroke-width="1.6"/><rect x="${x1 - 14}" y="${y1 - 14}" width="${x2 - x1 + 28}" height="10" fill="#a9794c" stroke="${C.woodD}" stroke-width="2"/>`);
  // things on the shelf
  const sb = y1 - 24;
  add(`<rect x="940" y="${sb - 34}" width="26" height="34" rx="4" fill="#dbe9e0" opacity=".9" stroke="#7f9b96" stroke-width="1.8"/>`);
  for (let i = 0; i < 18; i++) add(`<circle cx="${f1(rr(944, 962))}" cy="${f1(rr(sb - 24, sb - 4))}" r="${f1(rr(1.2, 2))}" fill="${pick(['#3a2a1a', '#6a4a2a', '#2a2a2a'])}"/>`);
  add(`<rect x="938" y="${sb - 38}" width="30" height="7" rx="2" fill="#8a6a42" stroke="#5a4226" stroke-width="1.5"/>`);
  add(`<rect x="976" y="${sb - 28}" width="22" height="28" rx="4" fill="#e3efe6" opacity=".9" stroke="#7f9b96" stroke-width="1.8"/>`);
  for (let i = 0; i < 14; i++) add(`<circle cx="${f1(rr(980, 994))}" cy="${f1(rr(sb - 20, sb - 4))}" r="1.8" fill="${pick(['#e2c15a', '#d8a84a', '#c98a3a'])}"/>`);
  add(`<rect x="974" y="${sb - 32}" width="26" height="6" rx="2" fill="#5f8f4a" stroke="#35542a" stroke-width="1.5"/>`);
  // a spray mister
  add(`<path d="M1018 ${sb}V${sb - 30}Q1018 ${sb - 36} 1024 ${sb - 36}H1034Q1040 ${sb - 36} 1040 ${sb - 30}V${sb}Z" fill="#8fc0e0" opacity=".85" stroke="#4f7a9a" stroke-width="1.8"/><rect x="1022" y="${sb - 48}" width="14" height="12" rx="2" fill="#f4f1ea" stroke="#8a8a8a" stroke-width="1.6"/><path d="M1036 ${sb - 44}h10M1030 ${sb - 38}l-6 10" stroke="#8a8a8a" stroke-width="2.4"/>`);
  add(pot(1070, sb, 30, 22) + cactusBall(1070, sb - 22, 10, '#7aa863'));
  add(`<rect x="1094" y="${sb - 24}" width="40" height="24" rx="3" fill="#c49a5a" stroke="#7a5a2a" stroke-width="1.8"/><path d="M1094 ${sb - 16}h40" stroke="#7a5a2a" stroke-width="1.2"/>`);
  add(twineBall(1158, sb - 12, 12, '#7aa862'));
  add(pot(1196, sb, 26, 20, '#cf8158') + saucer(1196, sb, 32));
  // tools on hooks
  const hook = (x, y) => `<path d="M${x} ${y}v6q0 4 4 4" stroke="#6d7880" stroke-width="2.2" fill="none"/>`;
  add(hook(956, 330) + `<g transform="translate(956 336)"><rect x="-4" y="0" width="8" height="40" rx="3" fill="#a06a3a" stroke="#6a4020" stroke-width="1.6"/><path d="M-14 40H14M-14 40V62M-7 40V62M0 40V64M7 40V62M14 40V62" stroke="#7d878d" stroke-width="3" fill="none" stroke-linecap="round"/></g>`); // hand rake
  add(hook(1000, 330) + trowel(1000, 372, 90, '#5f8f4a', '#b8c2c8', 1.1)); // trowel, green handle
  add(hook(1044, 330) + handFork(1044, 372, 90, '#8a5a34', 1.1)); // fork
  add(hook(1090, 330) + `<g transform="translate(1090 336)"><rect x="-3" y="0" width="6" height="56" rx="3" fill="#c49a5a" stroke="#7a5a2a" stroke-width="1.6"/><path d="M-3 56L0 76L3 56" fill="#c49a5a" stroke="#7a5a2a" stroke-width="1.6"/><path d="M-3 46h6M-3 38h6" stroke="#7a5a2a" stroke-width="1"/></g>`); // dibber
  add(hook(1130, 330) + `<g transform="translate(1130 338)"><path d="M0 0V60" stroke="#a06a3a" stroke-width="6" stroke-linecap="round"/><path d="M-12 60H12L8 74H-8Z" fill="#9aa4aa" stroke="#6d7880" stroke-width="1.6"/></g>`); // small hoe
  add(hook(1180, 330) + `<g transform="translate(1180 340)"><circle cx="0" cy="24" r="22" fill="none" stroke="#5f8f4a" stroke-width="4"/><circle cx="0" cy="24" r="16" fill="none" stroke="#4f7d3e" stroke-width="4"/><circle cx="0" cy="24" r="10" fill="none" stroke="#5f8f4a" stroke-width="3.5"/></g>`); // coil of green wire
  add(hook(982, 410) + hook(1092, 410) + hook(1137, 414)); // spare hooks
  // lower row of hooks
  add(hook(960, 460) + `<g transform="translate(960 470)"><path d="M-14 0H14L10 30H-10Z" fill="#7aa862" stroke="#4d6b38" stroke-width="1.6"/><path d="M-10 10H10M-11 20H11" stroke="#4d6b38" stroke-width="1"/></g>`); // plant sleeve
  add(hook(1010, 460) + `<path d="M1010 470v44" stroke="#c9a874" stroke-width="2"/><path d="M1012 470v40" stroke="#b8975e" stroke-width="2"/><path d="M1008 470v46" stroke="#d8b878" stroke-width="2"/>`); // raffia
  add(hook(1060, 460) + `<g transform="translate(1060 470)"><rect x="-12" y="0" width="24" height="10" rx="3" fill="#a06a3a" stroke="#6a4020" stroke-width="1.6"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-10 + i * 3.4} 10v18" stroke="#d8c9a8" stroke-width="2"/>`).join('')}</g>`); // brush
  add(hook(1110, 460) + `<g transform="translate(1110 468)"><path d="M0 0V24" stroke="#6d7880" stroke-width="2"/><ellipse cx="0" cy="38" rx="16" ry="14" fill="#c9ced2" stroke="#6d7880" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${-9 + (i % 3) * 9}" cy="${30 + Math.floor(i / 3) * 8}" r="1.8" fill="#6d7880"/>`).join('')}</g>`); // watering rose
  add(hook(1160, 460) + `<g transform="translate(1160 470)"><path d="M-6 0h12v6h-12z" fill="#8a5a34"/><path d="M0 6V40" stroke="#5f8f4a" stroke-width="4" stroke-linecap="round"/><path d="M-6 40h12l-6 12z" fill="#7d878d"/></g>`); // weeder
  add(hook(1200, 460) + `<path d="M1200 470q-12 20 0 40q12 20 0 40" stroke="#d8b878" stroke-width="2.4" fill="none"/>`); // hanging twine
  // a seed-sowing chart pinned up
  add(`<rect x="1150" y="410" width="54" height="40" fill="#f4ecd6" stroke="#a89068" stroke-width="1.5" transform="rotate(4 1177 430)"/><path d="M1158 420h38M1158 428h30M1158 436h36M1158 444h24" stroke="#8a7a5a" stroke-width="1.2" transform="rotate(4 1177 430)"/><circle cx="1176" cy="412" r="3" fill="#c9694a"/>`);
}

// --- bench 2 (right of centre) ---
const BN2 = { x1: 896, x2: 1254, top: 628, legB: 892, shelf: 800 };
function bench(b) {
  let s = shadow((b.x1 + b.x2) / 2, b.legB, (b.x2 - b.x1) * 0.55, 10, 0.28);
  for (const lx of [b.x1 + 10, b.x2 - 26]) s += `<rect x="${lx}" y="${b.top}" width="16" height="${b.legB - b.top}" fill="#9a6c42" stroke="${C.woodD}" stroke-width="2"/>`;
  // slatted lower shelf
  s += `<rect x="${b.x1 + 6}" y="${b.shelf - 6}" width="${b.x2 - b.x1 - 12}" height="6" fill="#c49464" stroke="${C.woodD}" stroke-width="1.4"/><rect x="${b.x1 + 6}" y="${b.shelf}" width="${b.x2 - b.x1 - 12}" height="10" fill="#9a6c42" stroke="${C.woodD}" stroke-width="2"/>`;
  // top: surface strip + front edge
  s += `<rect x="${b.x1}" y="${b.top - 14}" width="${b.x2 - b.x1}" height="14" fill="#cfa173" stroke="${C.woodD}" stroke-width="1.6"/>`;
  for (let i = 1; i < 4; i++) s += `<path d="M${b.x1 + 4} ${b.top - 14 + i * 3.5}H${b.x2 - 4}" stroke="#b88a5e" stroke-width=".8"/>`;
  s += `<rect x="${b.x1 - 4}" y="${b.top}" width="${b.x2 - b.x1 + 8}" height="18" fill="url(#kas-wood)" stroke="${C.woodD}" stroke-width="2"/>`;
  s += `<rect x="${b.x1 - 4}" y="${b.top + 18}" width="${b.x2 - b.x1 + 8}" height="8" fill="#2a1a0c" opacity=".18"/>`;
  return s;
}
add(bench(BN2));

// --- bench 1 (long potting bench, left of centre) ---
const BN1 = { x1: 312, x2: 872, top: 612, legB: 886, shelf: 792 };
add(bench(BN1));


// tomatoes on canes along the back of bench 1 (red fruit = ladybird decoys, leaves = frog cover)
{
  const b = BN1.top - 10;
  for (const [x, top, f] of [[414, 372, 1], [520, 352, -1], [606, 382, 1], [672, 360, -1], [748, 376, 1], [846, 356, -1]]) add(tomatoPlant(x, top, b, f));
  add(truss(424, 430, ['#d94a32', '#e8673a', '#d94a32']) + truss(508, 470, ['#8fb34a', '#e8673a', '#d94a32', '#d94a32']));
  add(truss(616, 420, ['#d94a32', '#c93a2a']) + truss(662, 500, ['#e8673a', '#f08a3a', '#8fb34a']));
  add(truss(758, 440, ['#d94a32', '#d94a32', '#e8673a']) + truss(836, 410, ['#8fb34a', '#a8c05a']) + truss(858, 500, ['#d94a32', '#e8673a']));
  for (const [x, y] of [[404, 400], [530, 392], [596, 456], [684, 420], [738, 410], [858, 452], [440, 520], [770, 520]]) add(yellowFlower(x, y));
}

// under bench 1: sacks on the floor, crate and cat on the shelf
add(sack(376, 900, 96, 92));
add(sack(452, 906, 80, 70, '#d2b484', '#9a6a3a'));
// crate of bulbs on the lower shelf
{
  const b = BN1.shelf - 4;
  add(`<rect x="540" y="${b - 42}" width="96" height="42" fill="#c49a5a" stroke="#7a5a2a" stroke-width="2"/>`);
  for (let i = 0; i < 9; i++) add(`<circle cx="${f1(548 + i * 10 + rr(-2, 2))}" cy="${f1(b - 42 + rr(-6, 2))}" r="${f1(rr(5, 7))}" fill="${pick(['#c9a06a', '#b8864f', '#d8b47a'])}" stroke="#7a5a2a" stroke-width="1.3"/>`);
  add(`<rect x="540" y="${b - 28}" width="96" height="9" fill="#b0864a" stroke="#7a5a2a" stroke-width="1.4"/><rect x="540" y="${b - 12}" width="96" height="9" fill="#b0864a" stroke="#7a5a2a" stroke-width="1.4"/>`);
}
// stacked pots on the lower shelf
{
  const b = BN1.shelf - 4;
  add(pot(345, b, 40, 30, '#c26a45') + pot(345, b - 26, 38, 26, '#cf8158', false) + pot(345, b - 48, 36, 24, '#c9694a', false));
  add(pot(390, b, 30, 22) + pot(390, b - 18, 28, 18, '#d07a52', false));
  add(pot(470, b, 44, 34, '#bf6b48'));
  add(saucer(510, b, 30) + saucer(510, b - 5, 28));
}
// the cat, asleep on a folded sack on the lower shelf (breathes — see style)
{
  const b = BN1.shelf - 4;
  add(`<path d="M656 ${b}Q652 ${b - 16} 668 ${b - 18}H800Q814 ${b - 14} 810 ${b}Z" fill="url(#kas-burlap)" stroke="#7a5a30" stroke-width="2"/>`);
  add(`<g class="kas-cat">` +
    `<path d="M682 ${b - 16}C676 ${b - 52} 716 ${b - 70} 752 ${b - 64}C790 ${b - 58} 806 ${b - 36} 800 ${b - 16}Z" fill="#9a9aa3" stroke="#55555f" stroke-width="2.4"/>` +
    `<path d="M712 ${b - 58}q8 6 4 16M734 ${b - 64}q6 8 2 18M756 ${b - 62}q4 8 0 18M776 ${b - 54}q2 8 -2 16" stroke="#77777f" stroke-width="2.4" fill="none"/>` +
    `</g>`);
  add(`<path d="M796 ${b - 18}C820 ${b - 18} 822 ${b - 2} 790 ${b - 4}H700" stroke="#55555f" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M796 ${b - 18}C820 ${b - 18} 822 ${b - 2} 790 ${b - 4}H700" stroke="#9a9aa3" stroke-width="7" fill="none" stroke-linecap="round"/>`);
  add(`<g transform="translate(690 ${b - 30})"><path d="M-22 14C-28 -6 -12 -20 2 -18C16 -16 22 -4 18 12Z" fill="#9a9aa3" stroke="#55555f" stroke-width="2.4"/><path d="M-18 -6L-20 -24L-6 -16Z" fill="#9a9aa3" stroke="#55555f" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 -17L14 -30L16 -10Z" fill="#9a9aa3" stroke="#55555f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-16 -9L-17 -19L-10 -14Z" fill="#e8a8b4"/><path d="M-12 0q4 3 8 0M4 0q4 3 8 0" stroke="#33333a" stroke-width="1.8" fill="none"/><path d="M-2 6l2 2l2 -2" stroke="#c97a8a" stroke-width="1.8" fill="none"/><path d="M-6 9l-14 -1M-6 10l-13 4M8 9l14 -1M8 10l13 4" stroke="#e8e8ee" stroke-width=".9"/></g>`);
}
// pots and a fern at the right end of bench 1's shelf
add(pot(842, BN1.shelf - 4, 34, 26, '#c9694a'));


// under bench 1: a galvanised bucket and a stack of empty seed trays on the floor
add(shadow(742, 884, 34, 5, 0.25) + `<path d="M712 832H772L766 884H718Z" fill="#9aa6ab" stroke="#5f6a72" stroke-width="2"/><path d="M722 838L726 878" stroke="#c9d1d4" stroke-width="4" opacity=".6"/><ellipse cx="742" cy="832" rx="30" ry="6" fill="#7d878d" stroke="#5f6a72" stroke-width="2"/><path d="M714 846H770M716 870H768" stroke="#8a959c" stroke-width="1.6"/><path d="M712 834Q742 800 772 834" stroke="#5f6a72" stroke-width="2.4" fill="none"/>`);
add(shadow(604, 884, 50, 5, 0.25) + [0, 1, 2, 3].map((i) => `<rect x="${560 + i * 2}" y="${872 - i * 9}" width="88" height="10" fill="${i % 2 ? '#a9794c' : '#9a6c42'}" stroke="${C.woodD}" stroke-width="1.6"/>`).join(''));
// a brass garden tap on the brick wall between the benches
add(`<g transform="translate(884 660)"><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#c9a14a" stroke="#6a5014" stroke-width="1.6"/><path d="M0 0V16Q0 22 6 22" stroke="#c9a14a" stroke-width="7" fill="none"/><path d="M0 0V16Q0 22 6 22" stroke="#6a5014" stroke-width="1" fill="none"/><path d="M-8 -12H8M0 -12V-6" stroke="#b03a2a" stroke-width="3.4" stroke-linecap="round"/></g>`);
// green wire plant rings pushed into a couple of pots (ring decoys)
add(`<ellipse cx="546" cy="566" rx="14" ry="4" fill="none" stroke="#4f7d3e" stroke-width="1.8"/><path d="M533 566V600M559 566V600" stroke="#4f7d3e" stroke-width="1.4"/>`);

// --- on top of bench 1 ---
{
  const b = BN1.top - 6;
  // nested stack of pots at the far left
  add(pot(336, b, 34, 26, '#c26a45') + pot(336, b - 20, 32, 22, '#cf8158', false) + pot(336, b - 38, 30, 20, '#c9694a', false) + pot(336, b - 54, 28, 18, '#d07a52', false));
  // wooden seed tray with rows of seedlings and labels
  add(seedlings(372, 508, b - 22, 18));
  add(seedlings(380, 500, b - 14, 16));
  add(label(392, b - 12, 30, -6) + label(446, b - 12, 26, 5) + label(488, b - 12, 32, -3));
  add(`<rect x="366" y="${b - 18}" width="148" height="18" fill="#a9794c" stroke="${C.woodD}" stroke-width="2"/><path d="M366 ${b - 10}H514" stroke="#8a5a34" stroke-width="1"/>`);
  // big geranium in a pot
  add(geranium(546, b - 34, 1.15, '#e0517a') + pot(546, b, 46, 36, '#c9694a'));
  // galvanised watering can
  add(wateringCan(612, b, 58, '#a9b4b8'));
  // herb pots with labels
  add(`<g>${Array.from({ length: 14 }, () => leafPath(722 + rr(-18, 18), b - 30 - rr(0, 14), rr(8, 14), 4, rr(-170, -10), pick(['#8fbf62', '#7cae52', '#9ccc6e']), false)).join('')}</g>`);
  add(label(712, b - 26, 34, -8, '#f4ecd6') + label(728, b - 26, 30, 6, '#f4ecd6'));
  add(pot(720, b, 40, 30, '#cf8158'));
  // tradescantia (purple-green) that trails over the bench front — trails are in the foreground
  add(pot(780, b, 34, 26, '#d07a52'));
  for (let i = 0; i < 10; i++) add(leafPath(780 + rr(-16, 16), b - 26, rr(10, 15), 4.5, rr(-170, -10), pick(['#7a6aa0', '#6a8f5a', '#8a78b0']), true));
  // sieve, twine ball and a trowel at the right end
  add(`<ellipse cx="836" cy="${b - 4}" rx="30" ry="7" fill="#8a6a42" stroke="#5a4226" stroke-width="2"/><ellipse cx="836" cy="${b - 7}" rx="26" ry="5" fill="#5b3b25"/>`);
  for (let i = 0; i < 14; i++) add(`<circle cx="${f1(rr(816, 856))}" cy="${f1(rr(b - 10, b - 5))}" r="1.3" fill="#8a6a4a"/>`);
  add(twineBall(816, b - 18, 11));
  add(trowel(850, b - 20, -20, '#8a5a34', '#b8c2c8', 0.9));
  // soil spilled along the bench top
  for (let i = 0; i < 70; i++) add(`<circle cx="${f1(rr(320, 868))}" cy="${f1(rr(b - 6, b + 2))}" r="${f1(rr(0.8, 2.2))}" fill="${pick(['#5b3b25', '#6e4a30', '#8a6a4a'])}"/>`);
}

// --- on top of bench 2 ---
{
  const b = BN2.top - 6;
  add(orchid(916, b - 24, '#d978b0', 1, 80) + pot(916, b, 34, 26, '#f4ecd6'));
  add(orchid(962, b - 24, '#f4f1ea', 1, 70) + pot(962, b, 30, 24, '#e8dcc4'));
  add(orchid(1004, b - 24, '#9a6cc0', -1, 76) + pot(1004, b, 32, 25, '#f4ecd6'));
  // plastic-free seed tray with labels
  add(seedlings(1036, 1140, b - 20, 14));
  add(label(1050, b - 12, 30, 4) + label(1104, b - 12, 28, -5));
  add(`<rect x="1030" y="${b - 16}" width="116" height="16" fill="#a9794c" stroke="${C.woodD}" stroke-width="2"/>`);
  // glass cloche over a seedling
  add(seedlings(1186, 1206, b - 6, 2));
  add(`<path d="M1166 ${b}V${b - 30}Q1166 ${b - 58} 1196 ${b - 58}Q1226 ${b - 58} 1226 ${b - 30}V${b}Z" fill="#e8f3f0" opacity=".45" stroke="#7f9b96" stroke-width="2"/><circle cx="1196" cy="${b - 62}" r="5" fill="#e8f3f0" stroke="#7f9b96" stroke-width="2"/><path d="M1176 ${b - 40}Q1178 ${b - 50} 1186 ${b - 52}" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>`);
  add(`<rect x="1232" y="${b - 30}" width="14" height="30" rx="2" fill="#5f8f4a" stroke="#35542a" stroke-width="1.6"/><rect x="1230" y="${b - 34}" width="18" height="6" rx="2" fill="#f4f1ea" stroke="#8a8a8a" stroke-width="1.2"/>`); // plant food bottle
  for (let i = 0; i < 40; i++) add(`<circle cx="${f1(rr(902, 1250))}" cy="${f1(rr(b - 6, b + 2))}" r="${f1(rr(0.8, 2))}" fill="${pick(['#5b3b25', '#6e4a30', '#8a6a4a'])}"/>`);
}
// under bench 2: a bag of compost, a pot stack
add(sack(960, BN2.shelf - 4, 92, 60, '#7a8a4a', '#d8c9a8', false));
add(pot(1040, BN2.shelf - 4, 40, 30) + pot(1040, BN2.shelf - 30, 36, 24, '#cf8158', false));
add(saucer(1090, BN2.shelf - 4, 36) + saucer(1090, BN2.shelf - 9, 34) + saucer(1090, BN2.shelf - 14, 32));
add(wateringCan(1160, BN2.shelf - 4, 52, '#5f8f4a'));

// --- hose reel on the floor ---
{
  const x = 1250, y = 890;
  add(shadow(x, 944, 54, 8, 0.28));
  add(`<path d="M${x - 40} 944L${x - 30} ${y}M${x + 40} 944L${x + 30} ${y}" stroke="#6d7880" stroke-width="5"/>`);
  add(`<circle cx="${x}" cy="${y}" r="44" fill="#4f7d3e" stroke="#2f4f26" stroke-width="2.5"/>`);
  for (let r = 40; r > 12; r -= 5) add(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${r % 10 ? '#6aa052' : '#5a8f46'}" stroke-width="4"/>`);
  add(`<circle cx="${x}" cy="${y}" r="10" fill="#9aa4aa" stroke="#5f6a72" stroke-width="2"/><path d="M${x} ${y}l20 -22" stroke="#6d7880" stroke-width="4"/>`);
  add(`<path d="M${x - 38} ${y + 18}Q${x - 70} 960 ${x - 130} 952Q${x - 170} 946 ${x - 196} 966" stroke="#2f4f26" stroke-width="8" fill="none"/><path d="M${x - 38} ${y + 18}Q${x - 70} 960 ${x - 130} 952Q${x - 170} 946 ${x - 196} 966" stroke="#5a8f46" stroke-width="5" fill="none"/>`);
}

// --- big monstera in a big pot (right) ---
{
  add(shadow(1410, 928, 100, 12, 0.3));
  const stems = [[1380, -40, 300, 1.35], [1430, -10, 340, 1.4], [1400, 25, 280, 1.25], [1450, 45, 240, 1.25], [1370, -72, 220, 1.15], [1420, 8, 190, 1.05], [1390, -22, 200, 1.1], [1440, 62, 150, 1.0], [1360, -50, 130, 0.95]];
  for (const [sx, rot, L, sz] of stems) {
    const a = ((rot - 90) * Math.PI) / 180, ex = sx + Math.cos(a) * L * 0.85, ey = 790 + Math.sin(a) * L * 0.85;
    add(`<path d="M${sx} 790Q${f1(sx + (ex - sx) * 0.2)} ${f1(790 + (ey - 790) * 0.6)} ${f1(ex)} ${f1(ey)}" stroke="#4f7d3e" stroke-width="5" fill="none"/>`);
    add(monstera(ex, ey, sz, rot));
  }
  add(pot(1410, 930, 164, 140, '#c26a45'));
  add(`<path d="M1342 830H1478" stroke="#a8553a" stroke-width="3"/><path d="M1352 870H1468" stroke="#a8553a" stroke-width="2"/>`);
  // white salt bloom and moss on the old pot
  for (let i = 0; i < 14; i++) add(`<ellipse cx="${f1(rr(1350, 1470))}" cy="${f1(rr(840, 900))}" rx="${f1(rr(3, 10))}" ry="${f1(rr(1.5, 4))}" fill="${pick(['#efe2cc', '#e8d8c0'])}" opacity="${f1(rr(0.25, 0.55))}"/>`);
  for (let i = 0; i < 30; i++) add(`<circle cx="${f1(rr(1360, 1462))}" cy="${f1(rr(900, 926))}" r="${f1(rr(1.5, 4))}" fill="${pick(['#7d9a4a', '#6a8a3e', '#8fae5a'])}" opacity=".8"/>`);
  add(`<path d="M1346 806${Array.from({ length: 6 }, (_, i) => `Q${1357 + i * 22} 822 ${1368 + i * 22} 806`).join('')}" stroke="#a8553a" stroke-width="2.2" fill="none"/>`);
}


// --- right-hand floor: bricks, a bag of bulbs, a pot of ivy and a fern ---
add(`<g>${[[1528, 938], [1572, 938], [1550, 918]].map(([x, y]) => `<rect x="${x - 22}" y="${y - 10}" width="44" height="20" rx="2" fill="${pick(['#b86a46', '#ad5f3e', '#c27652'])}" stroke="#6e3a22" stroke-width="2"/><path d="M${x - 20} ${y - 6}h40" stroke="#d9906a" stroke-width="1.4" opacity=".6"/>`).join('')}</g>`);
add(sack(1560, 880, 70, 60, '#d2b484', '#8a5a2a'));
for (let i = 0; i < 5; i++) add(`<ellipse cx="${f1(1536 + i * 10)}" cy="${f1(822 + (i % 2) * 3)}" rx="6" ry="5" fill="${pick(['#c9a06a', '#b8864f', '#d8b47a'])}" stroke="#7a5a2a" stroke-width="1.2"/>`);
add([[-150, 60], [-120, 70], [-90, 66], [-60, 72], [-30, 60], [-170, 50]].map(([a, L]) => frond(1300, 940, L, a, 0.3, pick(GREENS), 0.8)).join(''));
add(pot(1300, 976, 50, 38, '#cf8158') + saucer(1300, 978, 58));
// under the étagère: a pot stack and a bag of bulbs on the floor
add(pot(60, 896, 36, 26, '#c26a45') + pot(60, 874, 34, 22, '#cf8158', false));
add(sack(230, 898, 56, 44, '#d8c9a8', '#7a8a4a'));

// --- the wheelbarrow (front centre) ---
const WB = { x: 960, y: 900 };
{
  const { x, y } = WB;
  add(shadow(x, 986, 150, 12, 0.3));
  add(`<path d="M${x - 110} ${y + 10}L${x - 100} ${y + 80}M${x - 30} ${y + 10}L${x - 40} ${y + 78}" stroke="#6a4a2a" stroke-width="7" stroke-linecap="round"/>`);
  // handles reaching back-left
  add(`<path d="M${x - 120} ${y - 10}L${x - 210} ${y + 30}M${x - 110} ${y + 6}L${x - 196} ${y + 50}" stroke="#7a5534" stroke-width="9" stroke-linecap="round"/><path d="M${x - 120} ${y - 10}L${x - 210} ${y + 30}M${x - 110} ${y + 6}L${x - 196} ${y + 50}" stroke="#a87a4e" stroke-width="5" stroke-linecap="round"/>`);
  // tray: back rim, soil, then front lip in the foreground (see F)
  add(`<path d="M${x - 132} ${y - 36}L${x + 120} ${y - 50}L${x + 100} ${y + 20}L${x - 112} ${y + 24}Z" fill="#9a6c42" stroke="${C.woodD}" stroke-width="2.4"/>`);
  add(`<path d="M${x - 124} ${y - 30}Q${x} ${y - 58} ${x + 112} ${y - 44}L${x + 108} ${y - 22}Q${x} ${y - 30} ${x - 118} ${y - 12}Z" fill="${C.soil}"/>`);
  for (let i = 0; i < 60; i++) add(`<circle cx="${f1(rr(x - 116, x + 104))}" cy="${f1(rr(y - 44, y - 16))}" r="${f1(rr(1, 3))}" fill="${pick(['#6e4a30', '#4a2e1a', '#8a6a4a'])}"/>`);
  add(pot(x + 60, y - 38, 30, 22, '#cf8158') + `<path d="M${x + 50} ${y - 60}q4 -14 10 -18q6 6 8 18" fill="#7aae5a" stroke="#4d6b38" stroke-width="1.4"/>`);
  add(leafPath(x - 70, y - 40, 22, 6, -140, '#6ea352') + leafPath(x - 66, y - 40, 20, 6, -60, '#5f9447'));
  // wheel at the front right
  add(`<circle cx="${x + 112}" cy="${y + 50}" r="36" fill="#5a4226" stroke="#3a2a16" stroke-width="3"/><circle cx="${x + 112}" cy="${y + 50}" r="28" fill="#9a6c42" stroke="${C.woodD}" stroke-width="2"/>`);
  for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; add(`<path d="M${x + 112} ${y + 50}l${f1(Math.cos(a) * 26)} ${f1(Math.sin(a) * 26)}" stroke="${C.woodD}" stroke-width="3"/>`); }
  add(`<circle cx="${x + 112}" cy="${y + 50}" r="6" fill="#6d7880" stroke="#3a3a3a" stroke-width="1.6"/>`);
}

// --- loose things on the floor ---
add(wateringCan(640, 962, 62, '#c26a45', true)); // a copper watering can
add([[-160, 80], [-130, 95], [-100, 90], [-60, 96], [-30, 84], [-10, 70], [-175, 66], [-80, 70]].map(([a, L]) => frond(540, 926, L, a, 0.3, pick(GREENS), 0.95)).join(''));
add(pot(540, 966, 58, 44, '#b85f3e') + saucer(540, 968, 66));
add(saucer(720, 990, 36, '#bf6b48'));
add(trowel(1214, 990, 10, '#8a5a34', '#b8c2c8', 1));
for (let i = 0; i < 6; i++) add(`<ellipse cx="${f1(rr(300, 1300))}" cy="${f1(rr(930, 995))}" rx="${f1(rr(3, 6))}" ry="${f1(rr(1.5, 3))}" fill="#7aae5a" opacity=".8" transform="rotate(${ri(0, 180)} 0 0)"/>`);
// fallen leaves on the tiles
for (const [x, y, a] of [[300, 960, -30], [520, 920, 40], [1060, 960, -10], [1180, 970, 60], [770, 945, 120]]) add(leafPath(x, y, 18, 6, a, pick(['#9ab060', '#b5b060', '#7aae5a'])));

// --- the robin on the rim of the monstera pot (hops — see style) ---
add(`<g class="kas-robin"><g transform="translate(1458 778)">
<path d="M-14 0L-24 -4L-22 4Z" fill="#6a5a44" stroke="#3a2e22" stroke-width="1.2"/>
<ellipse cx="0" cy="-6" rx="14" ry="10" fill="#8a7458" stroke="#3a2e22" stroke-width="1.6"/>
<path d="M4 -14C14 -14 16 -2 8 2C2 4 -2 0 0 -6Z" fill="#e2703a"/>
<g class="kas-robin-head"><circle cx="8" cy="-16" r="7.5" fill="#8a7458" stroke="#3a2e22" stroke-width="1.6"/><path d="M8 -12C14 -14 16 -10 12 -6Z" fill="#e2703a"/><circle cx="10" cy="-18" r="1.6" fill="#1a1410"/><path d="M15 -16l5 1l-5 1.6Z" fill="#3a2e22"/></g>
<path d="M-6 -6q6 4 12 0" stroke="#5a4a36" stroke-width="1.2" fill="none"/>
<path d="M-2 4v6M3 4v6" stroke="#5a3a22" stroke-width="1.4"/>
</g></g>`);

// condensation drops that slide down the panes (animated — see style)
for (const [x, y, d] of [[640, 352, 0], [1296, 344, -3], [1560, 360, -6.5]]) {
  add(`<g class="kas-drop" style="animation-delay:${d}s"><path d="M${x} ${y - 14}V${y}" stroke="#fff" stroke-width="1.6" opacity=".55"/><ellipse cx="${x}" cy="${y + 2}" rx="2.6" ry="3.4" fill="#fff" opacity=".85"/></g>`);
}
// water dripping from the middle hanging basket
for (const d of [0, -1.1, -2.3]) add(`<ellipse class="kas-drip" style="animation-delay:${d}s" cx="800" cy="232" rx="2" ry="3" fill="#cfe6f2" stroke="#7fa8bf" stroke-width=".8"/>`);

const background = `<g>${B.join('')}</g>`;

// ---------------------------------------------------------------- foreground
const F = [];
// sunbeams slanting in from the low sun on the left (static wash)
F.push(`<path d="M120 0H300L1040 1000H700Z" fill="url(#kas-beam)" opacity=".5"/>`);
F.push(`<path d="M420 0H520L1330 1000H1170Z" fill="url(#kas-beam)" opacity=".35"/>`);
// shimmer in the upper part of the beams (animated)
F.push(`<path class="kas-shimmer" d="M140 0H290L420 180H260Z" fill="#fff4cc" opacity=".18"/>`);
F.push(`<path class="kas-shimmer kas-shimmer-b" d="M430 0H515L640 170H560Z" fill="#fff4cc" opacity=".14"/>`);
// dust motes floating in the beam (upper area only)
for (let i = 0; i < 12; i++) {
  const x = rr(190, 520), y = rr(150, 300);
  F.push(`<circle class="kas-mote" style="animation-delay:${f1(-rr(0, 9))}s;animation-duration:${f1(rr(7, 11))}s" cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr(1, 2))}" fill="#fff8de" opacity=".8"/>`);
}
// tradescantia trails hanging over the front of bench 1
for (let k = 0; k < 4; k++) {
  let px = 770 + k * 7, py = BN1.top - 4;
  for (let i = 0; i < 4 + k; i++) { px += rr(-4, 5); py += rr(9, 12); F.push(leafPath(px, py, 13, 4.5, rr(40, 140), pick(['#7a6aa0', '#6a8f5a', '#8a78b0']))); }
}
// foreground occluders: a few leaves and trails that tuck hiding places partly out of sight
// tomato leaflets in front of the trusses
for (const [x, y, a] of [[500, 492, 200], [506, 496, 150], [622, 484, -20], [614, 490, 30], [858, 414, -30], [838, 420, 210], [694, 432, -10]]) F.push(leafPath(x, y, 15, 5.6, a, pick(['#5f9447', '#6ea352', '#548a3e'])));
// geranium leaves over the front of its blooms
for (const [x, y] of [[566, 540], [536, 546]]) F.push(`<circle cx="${x}" cy="${y}" r="8.5" fill="${pick(['#7ea55e', '#8db36a'])}" stroke="#4d6b38" stroke-width="1.6"/>`);
// ivy trailing from shelf 3 of the étagère down over shelf 4
for (let k = 0; k < 3; k++) {
  let px = 36 + k * 10, py = 548;
  for (let i = 0; i < 6 + k; i++) { px += rr(-3, 4); py += rr(10, 13); F.push(`<path d="M${f1(px)} ${f1(py)}c-6 -2 -9 -9 -3 -12c2 4 6 2 6 0c2 3 6 6 -3 12z" fill="${pick(['#5f8f4a', '#6f9e57', '#4f7d3e'])}" stroke="#35542a" stroke-width="1.1"/>`); }
}
// orchid leaves drooping over the front of the bench-2 pots
F.push(leafPath(958, 600, 30, 8, 30, '#4f843d') + leafPath(1000, 600, 26, 8, 150, '#5f9447'));
// an old towel hung over the front of bench 1's lower shelf
F.push(`<path d="M402 786H448L450 832Q442 838 436 830Q428 840 420 830Q412 838 404 832Z" fill="#b89a66" stroke="#6e5a34" stroke-width="2"/><path d="M402 786H448L450 832Q442 838 436 830Q428 840 420 830Q412 838 404 832Z" fill="url(#kas-burlap)" opacity=".45"/><path d="M403 796H449" stroke="#6e5a34" stroke-width="1.4" opacity=".7"/>`);
// fern fronds from the floor pot lean over the tiles
F.push([[-176, 70], [-150, 60]].map(([a, L]) => frond(540, 926, L, a, 0.35, '#5f9447', 0.95)).join(''));
// more tucking: the herb pot's front, the bulb crate's front, an aerial root, leaves and fronds
F.push(pot(720, BN1.top - 6, 40, 30, '#cf8158', false));
F.push(`<rect x="540" y="${BN1.shelf - 38}" width="96" height="34" fill="#c49a5a" stroke="#7a5a2a" stroke-width="2"/><rect x="540" y="${BN1.shelf - 28}" width="96" height="9" fill="#b0864a" stroke="#7a5a2a" stroke-width="1.4"/><rect x="540" y="${BN1.shelf - 12}" width="96" height="9" fill="#b0864a" stroke="#7a5a2a" stroke-width="1.4"/><path d="M548 ${BN1.shelf - 38}v34M628 ${BN1.shelf - 38}v34" stroke="#7a5a2a" stroke-width="1.6"/>`);
F.push(`<path d="M1352 640Q1370 760 1384 860Q1388 884 1380 900" stroke="#6a4a2a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M1352 640Q1370 760 1384 860Q1388 884 1380 900" stroke="#9a7a4a" stroke-width="2" fill="none" stroke-linecap="round"/>`);
for (const [x, y, a] of [[510, 488, -10], [612, 478, 20], [1290, 452, 200]]) F.push(leafPath(x, y, 16, 5.6, a, pick(['#5f9447', '#6ea352'])));
F.push(`<g transform="translate(1008 556) scale(.8)">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-6" rx="5" ry="7" transform="rotate(${r})" fill="#9a6cc0" stroke="${dk('#9a6cc0', 0.45)}" stroke-width="1"/>`).join('')}<ellipse cx="0" cy="2" rx="3.4" ry="3" fill="${dk('#9a6cc0', 0.3)}"/><circle cx="0" cy="-1" r="1.6" fill="#ffe27a"/></g>`);
for (let i = 0; i < 5; i++) F.push(leafPath(698 + i * 6, 580, rr(9, 12), 4, rr(-150, -30), pick(['#8fbf62', '#7cae52', '#9ccc6e']), false));
F.push(leafPath(746, 974, 18, 6, -160, '#b5b060'));
F.push(frond(150, 1010, 165, -6, 0.2, '#4f843d', 1.1));
// a rake leaning against bench 1, its handle crossing the sacks
F.push(`<path d="M484 992L418 628" stroke="#5a3a1e" stroke-width="8" stroke-linecap="round"/><path d="M484 992L418 628" stroke="#a87a4e" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-10 416 622)"><path d="M392 622H440" stroke="#6d7880" stroke-width="5" stroke-linecap="round"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${394 + i * 7.5} 622v-12" stroke="#6d7880" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`);
// the seed tray front on bench 2, the sieve rim on bench 1
F.push(`<rect x="1030" y="${BN2.top - 22}" width="116" height="16" fill="#a9794c" stroke="${C.woodD}" stroke-width="2"/><path d="M1030 ${BN2.top - 14}H1146" stroke="#8a5a34" stroke-width="1"/>`);
F.push(`<path d="M806 ${BN1.top - 10}A30 7 0 0 0 866 ${BN1.top - 10}" fill="none" stroke="#5a4226" stroke-width="5"/><path d="M806 ${BN1.top - 10}A30 7 0 0 0 866 ${BN1.top - 10}" fill="none" stroke="#8a6a42" stroke-width="3"/>`);
// leaves over a few more hiding places
for (const [x, y, a, c] of [[548, 536, 10, '#8db36a'], [422, 406, 200, '#6ea352'], [618, 474, 200, '#5f9447'], [884, 524, -20, '#6ea352'], [868, 482, 10, '#548a3e'], [834, 416, -10, '#5f9447'], [708, 992, -30, '#b5b060']]) F.push(leafPath(x, y, 16, 5.6, a, c));
// the wheelbarrow wheel and the garden hose run in front of whatever lies behind them
F.push(`<path d="M1212 908Q1180 960 1120 952Q1080 946 1054 966" stroke="#2f4f26" stroke-width="8" fill="none"/><path d="M1212 908Q1180 960 1120 952Q1080 946 1054 966" stroke="#5a8f46" stroke-width="5" fill="none"/>`);
{
  const x = WB.x + 112, y = WB.y + 50;
  F.push(`<circle cx="${x}" cy="${y}" r="36" fill="#5a4226" stroke="#3a2a16" stroke-width="3"/><circle cx="${x}" cy="${y}" r="28" fill="#9a6c42" stroke="${C.woodD}" stroke-width="2"/>`);
  for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; F.push(`<path d="M${x} ${y}l${f1(Math.cos(a) * 26)} ${f1(Math.sin(a) * 26)}" stroke="${C.woodD}" stroke-width="3"/>`); }
  F.push(`<circle cx="${x}" cy="${y}" r="6" fill="#6d7880" stroke="#3a3a3a" stroke-width="1.6"/>`);
}
// two fronds of the small floor fern lean out over the tiles
F.push(frond(1300, 940, 56, 8, 0.35, '#5f9447', 0.8) + frond(1300, 940, 50, -170, -0.3, '#6ea352', 0.8));
// fern on the floor, bottom-left corner
F.push(`<g>${[[-30, 140], [-55, 170], [-80, 150], [-110, 120], [-10, 110], [-140, 90]].map(([a, L]) => frond(150, 1010, L, a, 0.25, pick(GREENS), 1.15)).join('')}</g>`);
// monstera leaves in the bottom-right corner
F.push(monstera(1612, 1012, 1.3, -58, '#3f7d3a') + monstera(1540, 1048, 1.05, -22, '#4a8a40'));
// front lip of the wheelbarrow tray
F.push(`<path d="M${WB.x - 116} ${WB.y - 18}Q${WB.x} ${WB.y - 30} ${WB.x + 108} ${WB.y - 26}L${WB.x + 100} ${WB.y + 20}L${WB.x - 112} ${WB.y + 24}Z" fill="#a87a4e" stroke="${C.woodD}" stroke-width="2.4"/><path d="M${WB.x - 112} ${WB.y - 4}L${WB.x + 104} ${WB.y - 8}" stroke="${C.woodD}" stroke-width="1.4"/><path d="M${WB.x - 112} ${WB.y + 10}L${WB.x + 102} ${WB.y + 6}" stroke="${C.woodD}" stroke-width="1.4"/>`);
// butterflies fluttering high under the glass (animated)
function butterfly(x, y, col, cls) {
  return `<g transform="translate(${x} ${y})"><g class="kas-bfly ${cls}"><g class="kas-wing kas-wing-l"><path d="M0 0C-6 -14 -20 -16 -20 -6C-20 2 -8 2 0 0Z" fill="${col}" stroke="${dk(col, 0.5)}" stroke-width="1.2"/><path d="M0 1C-8 2 -14 10 -9 13C-5 15 -1 8 0 2Z" fill="${lt(col, 0.3)}" stroke="${dk(col, 0.5)}" stroke-width="1.2"/></g><g class="kas-wing kas-wing-r"><path d="M0 0C6 -14 20 -16 20 -6C20 2 8 2 0 0Z" fill="${col}" stroke="${dk(col, 0.5)}" stroke-width="1.2"/><path d="M0 1C8 2 14 10 9 13C5 15 1 8 0 2Z" fill="${lt(col, 0.3)}" stroke="${dk(col, 0.5)}" stroke-width="1.2"/></g><ellipse cx="0" cy="2" rx="1.6" ry="7" fill="#3a2a22"/></g></g>`;
}
F.push(butterfly(620, 190, '#f2a33a', 'kas-bfly-a'));
F.push(butterfly(1260, 230, '#f4f1ea', 'kas-bfly-b'));
F.push(butterfly(300, 210, '#9ac0e8', 'kas-bfly-c'));
// warm light and vignette
F.push(`<rect width="1600" height="1000" fill="url(#kas-warm)"/>`);
F.push(`<rect width="1600" height="1000" fill="url(#kas-vig)"/>`);
const foreground = `<g>${F.join('')}</g>`;

// ---------------------------------------------------------------- hidden objects
const ST = 'stroke-linejoin="round" stroke-linecap="round"';
// a spiral for the snail's shell
const spiral = (() => {
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, a = t * Math.PI * 4.2, r = 2 + t * 15;
    d += `${i ? 'L' : 'M'}${f1(4 + Math.cos(a) * r)} ${f1(-6 + Math.sin(a) * r)}`;
  }
  return d;
})();
const OBJ = {
  slak: `<g ${ST}><path d="M-38 6L-42 -14M-31 4L-30 -16" stroke="#7a7250" stroke-width="2.4" fill="none"/><circle cx="-42" cy="-15" r="2.8" fill="#3a3626"/><circle cx="-30" cy="-17" r="2.8" fill="#3a3626"/><path d="M-44 18Q-48 4 -36 2Q-14 4 8 6L36 14Q40 19 32 20Z" fill="#c4b98e" stroke="#6f6a4a" stroke-width="2.4"/><path d="M-36 12q20 2 64 4" stroke="#a89e74" stroke-width="1.4" fill="none"/><circle cx="4" cy="-6" r="20" fill="#b9814c" stroke="#5e3a1c" stroke-width="2.6"/><path d="${spiral}" fill="none" stroke="#5e3a1c" stroke-width="2.2"/><path d="M-10 -18a18 18 0 0 1 12 -6" stroke="#e6c08c" stroke-width="2.4" fill="none"/></g>`,
  kikker: `<g ${ST}><path d="M-22 18Q-40 16 -34 2Q-28 -4 -20 6Z" fill="#5f9a3e" stroke="#2f5a1e" stroke-width="2.2"/><path d="M22 18Q40 16 34 2Q28 -4 20 6Z" fill="#5f9a3e" stroke="#2f5a1e" stroke-width="2.2"/><ellipse cx="0" cy="6" rx="24" ry="18" fill="#6fa84a" stroke="#2f5a1e" stroke-width="2.4"/><ellipse cx="0" cy="13" rx="14" ry="9" fill="#cfe08e"/><circle cx="-12" cy="-10" r="8.5" fill="#6fa84a" stroke="#2f5a1e" stroke-width="2.2"/><circle cx="12" cy="-10" r="8.5" fill="#6fa84a" stroke="#2f5a1e" stroke-width="2.2"/><circle cx="-12" cy="-10" r="5" fill="#fff"/><circle cx="12" cy="-10" r="5" fill="#fff"/><circle cx="-11" cy="-9" r="3" fill="#1a1a12"/><circle cx="13" cy="-9" r="3" fill="#1a1a12"/><path d="M-12 2Q0 9 12 2" stroke="#2f5a1e" stroke-width="2" fill="none"/><path d="M-16 24h-8M-16 24l-6 -4M16 24h8M16 24l6 -4" stroke="#2f5a1e" stroke-width="2.2"/><circle cx="-6" cy="-2" r="2" fill="#4a7e2e"/><circle cx="16" cy="6" r="2.4" fill="#4a7e2e"/><circle cx="-18" cy="8" r="2" fill="#4a7e2e"/></g>`,
  lieveheersbeestje: `<g ${ST}><path d="M-10 -2l-8 -4M-11 6l-9 2M-9 13l-7 6M10 -2l8 -4M11 6l9 2M9 13l7 6M-4 -16l-6 -8M4 -16l6 -8" stroke="#1e1a18" stroke-width="1.8" fill="none"/><ellipse cx="0" cy="-13" rx="9" ry="6.5" fill="#1e1a18"/><circle cx="-4" cy="-15" r="1.8" fill="#fff"/><circle cx="4" cy="-15" r="1.8" fill="#fff"/><ellipse cx="0" cy="3" rx="15" ry="14" fill="#d9302a" stroke="#5a1410" stroke-width="2"/><path d="M0 -10V17" stroke="#3a0c08" stroke-width="1.8"/><circle cx="-7" cy="-2" r="3.2" fill="#1e1a18"/><circle cx="7" cy="-2" r="3.2" fill="#1e1a18"/><circle cx="-8" cy="9" r="3" fill="#1e1a18"/><circle cx="8" cy="9" r="3" fill="#1e1a18"/><path d="M-9 -6a9 9 0 0 1 5 -3" stroke="#ff9a8a" stroke-width="2" fill="none"/></g>`,
  sleutel: `<g ${ST}><path d="M-48 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0zM-40 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z" fill-rule="evenodd" fill="#b08a4a" stroke="#5e4620" stroke-width="2.6"/><rect x="-22" y="-6" width="7" height="12" rx="2" fill="#b08a4a" stroke="#5e4620" stroke-width="2.2"/><rect x="-16" y="-3.5" width="54" height="7" rx="3" fill="#b08a4a" stroke="#5e4620" stroke-width="2.2"/><path d="M26 3h12v14h-4v-6h-3v6h-5z" fill="#b08a4a" stroke="#5e4620" stroke-width="2.2"/><path d="M-42 -7a9 9 0 0 1 8 -4M-10 -1h40" stroke="#e8cf8c" stroke-width="1.8"/></g>`,
  schaar: `<g ${ST}><path d="M-4 -5L48 1L46 5L-4 3Z" fill="#c9d1d6" stroke="#5f6a72" stroke-width="2.4"/><path d="M-4 5L48 -1L46 -5L-4 -3Z" fill="#dde3e7" stroke="#5f6a72" stroke-width="2.4"/><path d="M-39 -14a15 10 0 1 0 30 0a15 10 0 1 0 -30 0zM-32 -14a8 5 0 1 0 16 0a8 5 0 1 0 -16 0z" fill-rule="evenodd" fill="#5d8f3e" stroke="#2f5a1e" stroke-width="2.4"/><path d="M-39 14a15 10 0 1 0 30 0a15 10 0 1 0 -30 0zM-32 14a8 5 0 1 0 16 0a8 5 0 1 0 -16 0z" fill-rule="evenodd" fill="#5d8f3e" stroke="#2f5a1e" stroke-width="2.4"/><path d="M-12 -8L-2 -3M-12 8L-2 3" stroke="#2f5a1e" stroke-width="6"/><path d="M-12 -8L-2 -3M-12 8L-2 3" stroke="#5d8f3e" stroke-width="3"/><circle cx="0" cy="0" r="3.4" fill="#5f6a72"/></g>`,
  handschoen: `<g ${ST}><rect x="-21" y="-44" width="10" height="34" rx="5" fill="#c9a070" stroke="#6e4e2a" stroke-width="2.2"/><rect x="-10" y="-52" width="10" height="40" rx="5" fill="#c9a070" stroke="#6e4e2a" stroke-width="2.2"/><rect x="1" y="-50" width="10" height="38" rx="5" fill="#c9a070" stroke="#6e4e2a" stroke-width="2.2"/><rect x="12" y="-42" width="9" height="30" rx="4.5" fill="#c9a070" stroke="#6e4e2a" stroke-width="2.2"/><rect x="-36" y="-20" width="11" height="28" rx="5.5" transform="rotate(-38 -30 -6)" fill="#c9a070" stroke="#6e4e2a" stroke-width="2.2"/><path d="M-22 -22H22V18Q22 26 14 26H-14Q-22 26 -22 18Z" fill="#c9a070" stroke="#6e4e2a" stroke-width="2.2"/><path d="M-14 -6q8 6 18 2" stroke="#a8804e" stroke-width="1.6" fill="none"/><rect x="-24" y="22" width="48" height="22" rx="3" fill="#6f9a4a" stroke="#3a5a26" stroke-width="2.2"/><path d="M-24 29H24M-24 36H24" stroke="#a8c878" stroke-width="2"/><path d="M-6 -46v20" stroke="#e8c898" stroke-width="2" opacity=".7"/></g>`,
  bril: `<g ${ST}><circle cx="-20" cy="0" r="15" fill="#e8f4fa" fill-opacity=".45" stroke="#8a6a2a" stroke-width="3.4"/><circle cx="20" cy="0" r="15" fill="#e8f4fa" fill-opacity=".45" stroke="#8a6a2a" stroke-width="3.4"/><path d="M-6 -3Q0 -9 6 -3" stroke="#8a6a2a" stroke-width="3" fill="none"/><path d="M-35 -2L-48 -10M35 -2L48 -10" stroke="#8a6a2a" stroke-width="3"/><path d="M-28 -7a9 9 0 0 1 7 -4M12 -7a9 9 0 0 1 7 -4" stroke="#fff" stroke-width="2.4" fill="none"/></g>`,
  potlood: `<g ${ST}><rect x="-58" y="-7" width="12" height="14" rx="3" fill="#ef8fa0" stroke="#a5455f" stroke-width="2.2"/><rect x="-48" y="-7.5" width="10" height="15" fill="#c9ced2" stroke="#6d7880" stroke-width="2"/><rect x="-38" y="-7" width="78" height="14" fill="#5f9447" stroke="#2f5a2c" stroke-width="2.2"/><path d="M-38 -2.3H40M-38 2.3H40" stroke="#2f5a2c" stroke-width="1.2"/><path d="M40 -7L56 0L40 7Z" fill="#f1d3a5" stroke="#9a7a4a" stroke-width="2"/><path d="M50 -2.6L58 0L50 2.6Z" fill="#3b3b3b"/></g>`,
  zaadzakje: `<g ${ST}><path d="M-22 -26H22V30H-22Z" fill="#f2e6c8" stroke="#8a7a5a" stroke-width="2.2"/><path d="M-22 -26L-18 -34H18L22 -26Z" fill="#e2d4b0" stroke="#8a7a5a" stroke-width="2"/><rect x="-17" y="-20" width="34" height="32" rx="2" fill="#bfe0d8" stroke="#6a8a7a" stroke-width="1.4"/><path d="M-4 12L2 -10L8 12Z" fill="#ec8a2a" stroke="#9a4a10" stroke-width="1.6"/><path d="M2 -10L-6 -20M2 -10L2 -21M2 -10L10 -19" stroke="#4f8a3a" stroke-width="2.4"/><path d="M0 -2h4M1 4h5" stroke="#9a4a10" stroke-width="1"/><path d="M-15 18H15M-15 24H8" stroke="#6a5a3a" stroke-width="2"/></g>`,
  fluitje: `<g ${ST}><path d="M-6 -12C-14 -26 -32 -24 -34 -12" stroke="#c0392b" stroke-width="2.4" fill="none"/><circle cx="-6" cy="-14" r="4" fill="none" stroke="#7d878d" stroke-width="2.4"/><rect x="-40" y="-8" width="16" height="10" rx="2" fill="#aab3b9" stroke="#5f6a72" stroke-width="2.2"/><path d="M-26 -10H10Q26 -10 26 6Q26 22 10 22Q-4 22 -6 8H-26Z" fill="#d6dde1" stroke="#5f6a72" stroke-width="2.4"/><rect x="-14" y="-10" width="9" height="6" fill="#5f6a72"/><circle cx="10" cy="6" r="7" fill="none" stroke="#aab3b9" stroke-width="1.6"/><path d="M-20 -6H8" stroke="#fff" stroke-width="2" opacity=".8"/></g>`,
  horloge: `<g ${ST}><rect x="-9" y="-46" width="18" height="34" rx="4" fill="#8a5a34" stroke="#4a2e16" stroke-width="2.2"/><rect x="-9" y="12" width="18" height="34" rx="4" fill="#8a5a34" stroke="#4a2e16" stroke-width="2.2"/><circle cx="0" cy="30" r="1.8" fill="#4a2e16"/><circle cx="0" cy="38" r="1.8" fill="#4a2e16"/><rect x="-11" y="-42" width="22" height="5" rx="1.5" fill="none" stroke="#c9a14a" stroke-width="2"/><circle cx="0" cy="0" r="17" fill="#d6a845" stroke="#7a5a14" stroke-width="2.4"/><circle cx="0" cy="0" r="12.5" fill="#fbf4e2" stroke="#7a5a14" stroke-width="1.2"/><path d="M0 -10v2M10 0h-2M0 10v-2M-10 0h2" stroke="#5a4632" stroke-width="1.6"/><path d="M0 0V-8M0 0L6 3" stroke="#2b2018" stroke-width="2"/><rect x="16" y="-3" width="5" height="6" rx="1" fill="#d6a845" stroke="#7a5a14" stroke-width="1.4"/></g>`,
  munt: `<g ${ST}><circle cx="0" cy="0" r="18" fill="#dcae3a" stroke="#8f6c18" stroke-width="2.8"/><circle cx="0" cy="0" r="12.5" fill="none" stroke="#b8902a" stroke-width="1.8"/><path d="M-3 -6L2 -9V8M-4 8H7" stroke="#8f6c18" stroke-width="2.6" fill="none"/><path d="M-11 -9a15 15 0 0 1 9 -5" stroke="#fff3c4" stroke-width="2.4" fill="none"/></g>`,
  vergrootglas: `<g ${ST}><path d="M14 14L44 44" stroke="#3a2416" stroke-width="11"/><path d="M14 14L44 44" stroke="#6a4024" stroke-width="7"/><path d="M12 12L20 20" stroke="#c9a14a" stroke-width="10"/><circle cx="-4" cy="-4" r="22" fill="#dff1fb" fill-opacity=".45" stroke="#c9a14a" stroke-width="5"/><circle cx="-4" cy="-4" r="22" fill="none" stroke="#7a5a14" stroke-width="1.2"/><path d="M-16 -12a14 14 0 0 1 10 -8" stroke="#fff" stroke-width="3" fill="none"/></g>`,
  hommel: `<g ${ST}><ellipse cx="-6" cy="-14" rx="12" ry="7" transform="rotate(-30 -6 -14)" fill="#eef6fa" fill-opacity=".75" stroke="#7a8a9a" stroke-width="1.4"/><ellipse cx="6" cy="-15" rx="12" ry="7" transform="rotate(20 6 -15)" fill="#eef6fa" fill-opacity=".75" stroke="#7a8a9a" stroke-width="1.4"/><path d="M-8 10l-3 7M0 12v8M8 10l3 7" stroke="#1e1a18" stroke-width="2"/><ellipse cx="2" cy="0" rx="20" ry="14" fill="#f2c230" stroke="#3a2a10" stroke-width="2.2"/><path d="M-6 -13Q-9 0 -6 13M5 -14Q2 0 5 14" stroke="#1e1a18" stroke-width="6" fill="none"/><path d="M16 -8Q22 0 16 8Q21 4 22 0Q21 -4 16 -8Z" fill="#fbf6ea"/><circle cx="-20" cy="-1" r="8" fill="#1e1a18"/><circle cx="-23" cy="-3" r="1.6" fill="#fff"/><path d="M-24 -8l-5 -7M-20 -9l-2 -8" stroke="#1e1a18" stroke-width="1.6"/></g>`,
  rups: `<g ${ST}>${[[30, 2, 7], [21, -3, 8], [11, -6, 8.5], [0, -6, 9], [-11, -4, 9], [-22, 0, 9.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8cc04a" stroke="#3f6a1e" stroke-width="2"/><circle cx="${x}" cy="${y - r * 0.4}" r="1.6" fill="#f2e05a"/><path d="M${x - 2} ${y + r - 1}v4M${x + 2} ${y + r - 1}v4" stroke="#3f6a1e" stroke-width="1.6"/>`).join('')}<circle cx="-32" cy="2" r="10" fill="#9ccc5a" stroke="#3f6a1e" stroke-width="2.2"/><circle cx="-36" cy="0" r="2.4" fill="#1a1a12"/><path d="M-36 6q3 2 6 0" stroke="#3f6a1e" stroke-width="1.4" fill="none"/><path d="M-34 -7l-4 -9M-28 -7l1 -9" stroke="#3f6a1e" stroke-width="1.8"/><circle cx="-38" cy="-16" r="1.8" fill="#3f6a1e"/><circle cx="-27" cy="-16" r="1.8" fill="#3f6a1e"/></g>`,
  tuinkabouter: `<g ${ST}><path d="M-14 -16L2 -62L16 -14Z" fill="#d9402e" stroke="#7a1a10" stroke-width="2.4"/><path d="M2 -62q8 4 6 12" stroke="#7a1a10" stroke-width="2" fill="none"/><path d="M-16 34L-18 8Q-18 -4 0 -4Q18 -4 18 8L16 34Z" fill="#3f6fa6" stroke="#1f3f66" stroke-width="2.4"/><rect x="-17" y="18" width="34" height="6" fill="#4a2e16"/><rect x="-4" y="17" width="8" height="8" fill="none" stroke="#e2b13c" stroke-width="2"/><circle cx="0" cy="-10" r="10" fill="#f2c4a8" stroke="#a06a4a" stroke-width="2"/><path d="M-12 -8Q-14 16 0 22Q14 16 12 -8Q6 0 0 -2Q-6 0 -12 -8Z" fill="#f6f2ea" stroke="#9a9488" stroke-width="2"/><circle cx="0" cy="-7" r="3.4" fill="#e8907a"/><circle cx="-4" cy="-12" r="1.6" fill="#2b2018"/><circle cx="4" cy="-12" r="1.6" fill="#2b2018"/><path d="M-16 -15H17" stroke="#7a1a10" stroke-width="3"/><path d="M-18 34h14v6h-16zM4 34h14l2 6h-16z" fill="#4a2e16" stroke="#2a1a0c" stroke-width="1.6"/></g>`,
  eikel: `<g ${ST}><path d="M-16 -4Q-16 26 0 30Q16 26 16 -4Z" fill="#c08a3e" stroke="#6e4a1a" stroke-width="2.4"/><path d="M-8 2Q-8 18 -2 24" stroke="#e2b46a" stroke-width="2.4" fill="none"/><path d="M-20 -4Q-20 -20 0 -20Q20 -20 20 -4Q10 0 0 0Q-10 0 -20 -4Z" fill="#7a5a2e" stroke="#4a3216" stroke-width="2.4"/><path d="M-14 -12l4 4M-6 -16l4 4M2 -17l4 4M10 -14l4 4M-10 -6l4 -4M-2 -8l4 -4M6 -8l4 -4" stroke="#4a3216" stroke-width="1.3"/><path d="M0 -20q2 -8 6 -10" stroke="#4a3216" stroke-width="3" fill="none"/></g>`,
  veer: `<g ${ST}><path d="M-2 -46Q16 -30 12 0Q8 22 2 34L-2 34Q-16 10 -14 -14Q-12 -34 -2 -46Z" fill="#d8ccb4" stroke="#7a6a4e" stroke-width="2"/><path d="M-12 -10l8 4M-13 2l9 4M10 -18l-8 6M11 -4l-9 6" stroke="#f4ece0" stroke-width="2.4"/><path d="M-8 -30l6 4M8 -30l-6 6M-12 12l7 4M9 10l-7 6" stroke="#9a8a6c" stroke-width="1.6"/><path d="M-2 -44Q0 0 0 48" stroke="#8a7a5e" stroke-width="2.2" fill="none"/></g>`,
  ring: `<g ${ST}><path d="M-17 6a17 13 0 1 0 34 0a17 13 0 1 0 -34 0zM-11 6a11 8 0 1 0 22 0a11 8 0 1 0 -22 0z" fill-rule="evenodd" fill="#e3b53e" stroke="#8a6516" stroke-width="2.4"/><path d="M-8 -10L0 -20L8 -10L0 -2Z" fill="#6fc3e8" stroke="#2f6f9a" stroke-width="2"/><path d="M-3 -12L0 -16" stroke="#fff" stroke-width="2"/><path d="M-12 12a12 9 0 0 0 9 5" stroke="#fff3c4" stroke-width="2" fill="none"/></g>`,
  theekopje: `<g ${ST}><ellipse cx="0" cy="18" rx="34" ry="8" fill="#f8f2e6" stroke="#9a8a74" stroke-width="2.2"/><ellipse cx="0" cy="16" rx="22" ry="4" fill="none" stroke="#d98aa0" stroke-width="1.6"/><path d="M22 -6a10 9 0 1 1 0 16" stroke="#9a8a74" stroke-width="5" fill="none"/><path d="M22 -6a10 9 0 1 1 0 16" stroke="#f8f2e6" stroke-width="2.4" fill="none"/><path d="M-24 -12H24Q24 14 0 16Q-24 14 -24 -12Z" fill="#f8f2e6" stroke="#9a8a74" stroke-width="2.2"/><ellipse cx="0" cy="-12" rx="24" ry="5" fill="#b8742a" stroke="#9a8a74" stroke-width="2"/><path d="M-22 -4H22" stroke="#d6a845" stroke-width="2"/>${[-14, -2, 10].map((x) => `<circle cx="${x}" cy="4" r="3" fill="#e27aa3"/><circle cx="${x + 4}" cy="7" r="1.6" fill="#7aae5a"/>`).join('')}</g>`,
};
const SINCE = '2026-12-23';
const sp = (x, y, scale, rotate) => ({ x, y, scale, rotate, since: SINCE });
const objects = [
  { id: 'slak', name: 'Slak', x: 1376, y: 872, scale: 0.42, rotate: 0, spots: [sp(446, 860, 0.4, -12), sp(884, 470, 0.38, -80)] },
  { id: 'kikker', name: 'Kikker', x: 256, y: 952, scale: 0.42, rotate: 0, spots: [sp(1240, 838, 0.4, 0), sp(706, 568, 0.36, 0)] },
  { id: 'lieveheersbeestje', name: 'Lieveheersbeestje', x: 516, y: 478, scale: 0.62, rotate: 20, spots: [sp(552, 526, 0.6, -15), sp(846, 404, 0.6, -30)] },
  { id: 'sleutel', name: 'Sleutel', x: 982, y: 440, scale: 0.42, rotate: 90, spots: [sp(232, 660, 0.4, -10), sp(700, 986, 0.42, 160)] },
  { id: 'schaar', name: 'Schaar', x: 792, y: 604, scale: 0.42, rotate: 8, spots: [sp(900, 866, 0.45, -20), sp(1135, 440, 0.42, 90)] },
  { id: 'handschoen', name: 'Handschoen', x: 384, y: 816, scale: 0.5, rotate: -60, spots: [sp(960, 742, 0.45, 80), sp(800, 926, 0.45, 30)] },
  { id: 'bril', name: 'Bril', x: 140, y: 416, scale: 0.42, rotate: 0, spots: [sp(952, 272, 0.38, 0), sp(964, 614, 0.38, -5)] },
  { id: 'potlood', name: 'Potlood', x: 732, y: 564, scale: 0.36, rotate: -84, spots: [sp(1078, 598, 0.34, -95), sp(200, 543, 0.38, 2)] },
  { id: 'zaadzakje', name: 'Zaadzakje', x: 600, y: 740, scale: 0.45, rotate: 8, spots: [sp(164, 648, 0.45, -8), sp(1112, 772, 0.42, 6)] },
  { id: 'fluitje', name: 'Fluitje', x: 1008, y: 268, scale: 0.4, rotate: -10, spots: [sp(108, 778, 0.42, 0), sp(1116, 976, 0.42, 20)] },
  { id: 'horloge', name: 'Horloge', x: 122, y: 540, scale: 0.4, rotate: 90, spots: [sp(512, 782, 0.4, 90), sp(958, 868, 0.4, 60)] },
  { id: 'munt', name: 'Munt', x: 300, y: 985, scale: 0.6, rotate: 0, spots: [sp(836, 598, 0.55, 0), sp(1176, 952, 0.6, 0)] },
  { id: 'vergrootglas', name: 'Vergrootglas', x: 1092, y: 443, scale: 0.4, rotate: -135, spots: [sp(450, 600, 0.4, -60), sp(1338, 970, 0.42, 20)] },
  { id: 'hommel', name: 'Hommel', x: 996, y: 548, scale: 0.42, rotate: 10, spots: [sp(410, 396, 0.42, -10), sp(150, 512, 0.4, 0)] },
  { id: 'rups', name: 'Rups', x: 1330, y: 440, scale: 0.42, rotate: -30, spots: [sp(600, 470, 0.4, 20), sp(80, 630, 0.4, -20)] },
  { id: 'tuinkabouter', name: 'Tuinkabouter', x: 140, y: 905, scale: 0.42, rotate: 0, spots: [sp(424, 760, 0.4, 0), sp(196, 770, 0.38, 0)] },
  { id: 'eikel', name: 'Eikel', x: 1030, y: 860, scale: 0.5, rotate: 20, spots: [sp(358, 600, 0.46, 0), sp(100, 296, 0.46, 0)] },
  { id: 'veer', name: 'Veer', x: 470, y: 965, scale: 0.45, rotate: -70, spots: [sp(900, 520, 0.4, -85), sp(1540, 912, 0.42, 80)] },
  { id: 'ring', name: 'Ring', x: 72, y: 422, scale: 0.55, rotate: 0, spots: [sp(1238, 612, 0.52, 0), sp(760, 962, 0.55, 0)] },
  { id: 'theekopje', name: 'Theekopje', x: 190, y: 293, scale: 0.5, rotate: 0, spots: [sp(1012, 782, 0.42, 0), sp(860, 600, 0.4, 0)] },
].map((o) => ({ ...o, svg: OBJ[o.id] }));

// ---------------------------------------------------------------- ambient animation
const style = `
@media (prefers-reduced-motion: no-preference) {
  .kas-sway { transform-box: view-box; animation: kas-sway 7s ease-in-out infinite alternate; }
  @keyframes kas-sway { from { transform: rotate(-1.6deg); } to { transform: rotate(1.6deg); } }

  .kas-palm { transform-box: view-box; transform-origin: 1520px 330px; animation: kas-palm 6s ease-in-out infinite alternate; }
  .kas-palm-1 { animation-duration: 7.5s; animation-delay: -2s; }
  .kas-palm-2 { animation-duration: 5.2s; animation-delay: -4s; }
  @keyframes kas-palm { from { transform: rotate(-1.4deg); } to { transform: rotate(1.2deg); } }

  .kas-shimmer { animation: kas-shimmer 6s ease-in-out infinite alternate; }
  .kas-shimmer-b { animation-duration: 8s; animation-delay: -3s; }
  @keyframes kas-shimmer { from { opacity: .05; } to { opacity: .3; } }

  .kas-mote { transform-box: fill-box; animation: kas-mote 9s ease-in-out infinite; }
  @keyframes kas-mote {
    0%   { opacity: 0;  transform: translate(0, 0); }
    25%  { opacity: .9; }
    50%  { transform: translate(14px, 10px); }
    75%  { opacity: .7; }
    100% { opacity: 0;  transform: translate(26px, 4px); }
  }

  .kas-drop { animation: kas-drop 9s ease-in infinite; }
  @keyframes kas-drop {
    0%, 30%  { transform: translateY(0); opacity: 0; }
    36%      { opacity: 1; }
    80%      { transform: translateY(120px); opacity: .9; }
    90%, 100% { transform: translateY(128px); opacity: 0; }
  }

  .kas-drip { animation: kas-drip 3.4s ease-in infinite; }
  @keyframes kas-drip {
    0%, 20% { transform: translateY(0); opacity: 0; }
    28%     { opacity: 1; }
    80%     { transform: translateY(110px); opacity: .9; }
    86%, 100% { transform: translateY(120px); opacity: 0; }
  }

  .kas-cat { transform-box: fill-box; transform-origin: 50% 100%; animation: kas-breathe 4.4s ease-in-out infinite; }
  @keyframes kas-breathe { 0%, 100% { transform: scale(1, 1); } 45% { transform: scale(1.012, 1.05); } }

  .kas-robin { animation: kas-hop 8s ease-in-out infinite; }
  @keyframes kas-hop {
    0%, 30%  { transform: translate(0, 0); }
    34%      { transform: translate(-6px, -9px); }
    38%, 62% { transform: translate(-12px, 0); }
    66%      { transform: translate(-6px, -9px); }
    70%, 100% { transform: translate(0, 0); }
  }
  .kas-robin-head { transform-box: fill-box; transform-origin: 30% 80%; animation: kas-tilt 5s ease-in-out infinite; }
  @keyframes kas-tilt { 0%, 40%, 100% { transform: rotate(0); } 50%, 70% { transform: rotate(-14deg); } }

  .kas-bfly { animation: kas-fly-a 14s ease-in-out infinite; }
  .kas-bfly-b { animation-name: kas-fly-b; animation-duration: 17s; animation-delay: -5s; }
  .kas-bfly-c { animation-name: kas-fly-c; animation-duration: 12s; animation-delay: -8s; }
  @keyframes kas-fly-a {
    0%, 100% { transform: translate(0, 0) rotate(-8deg); }
    25% { transform: translate(60px, -22px) rotate(10deg); }
    50% { transform: translate(110px, 14px) rotate(-4deg); }
    75% { transform: translate(40px, 30px) rotate(6deg); }
  }
  @keyframes kas-fly-b {
    0%, 100% { transform: translate(0, 0) rotate(6deg); }
    30% { transform: translate(-70px, -20px) rotate(-10deg); }
    60% { transform: translate(-120px, 18px) rotate(4deg); }
    80% { transform: translate(-40px, 26px) rotate(-6deg); }
  }
  @keyframes kas-fly-c {
    0%, 100% { transform: translate(0, 0) rotate(0); }
    35% { transform: translate(50px, 26px) rotate(12deg); }
    70% { transform: translate(-30px, 18px) rotate(-10deg); }
  }
  .kas-wing { transform-box: fill-box; animation: kas-flap .32s ease-in-out infinite alternate; }
  .kas-wing-l { transform-origin: 100% 50%; }
  .kas-wing-r { transform-origin: 0% 50%; }
  @keyframes kas-flap { from { transform: scaleX(1); } to { transform: scaleX(.25); } }
}
`;

export default {
  id: 'kas',
  title: 'De Kas',
  subtitle: 'Warm, groen en vol verstopte spulletjes',
  thumbColor: '#7fb069',
  since: '2026-12-23',
  width: 1600,
  height: 1000,
  defs,
  background,
  foreground,
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 778, y: 505, scale: 0.52, rotate: 0, flip: true },
    { x: 196, y: 907, scale: 0.55, rotate: 0, flip: false },
    { x: 262, y: 770, scale: 0.5, rotate: 0, flip: true },
  ] },
  style,
};
