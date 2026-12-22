// De Markt — a busy Dutch Saturday market on a cobbled square in front of the canal houses.
//
// Like the other scenes this is generated procedurally: small helpers build SVG strings and a
// seeded PRNG (mulberry32) scatters the clutter, so the markup is identical on every load (the
// engine, the daily puzzle and saved progress all rely on the picture never shifting).
//
// Layout, back to front: sky + clouds → church tower (copper spire, clock) → a row of gabled canal
// houses (step, neck, bell and cornice gables, hoist beams, window boxes) with two flags → bunting
// strung between old lamp posts → the canal with its quay and "Amsterdammertjes" bollards → the
// cobbled square → five stalls left to right: flowers, cheese, fruit & veg, fish, antiques →
// on the cobbles in front: tulip buckets, the stroopwafel cart (with a balloon tied on), fruit
// crates, the antiques rug, baskets and bags, pigeons and a parked omafiets.
//
// Camouflage zones (round 2 is about hard-but-fair hiding): the fruit crates (a pear among green
// apples, a carrot among sweet potatoes, a frog among the greens) and the antiques stall (brass,
// leather, wood and silver trinkets around the key, wallet, glasses, ring, spoon and slicer).
// Decoys are similar in colour and size but never a second instance of a hidden kind: there are no
// carrots, pears, keys, coins, rings, spoons, dice or bells anywhere in the clutter.

const ID = 'markt';

// ---------- deterministic randomness ----------
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(20261222);
const r = (a, b) => a + R() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const n = (v) => Math.round(v * 10) / 10;
// Ambient animation: wrap markup in a classed <g> so the CSS in `style` can move it. Always a NEW
// group — a CSS transform on an element replaces its own transform attribute, so never animate an
// element that is already positioned with one. Purely additive: the still picture is unchanged.
const live = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const tr = (x, y, s = 1, rot = 0) => `translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}`;

// ---------- palette ----------
const C = {
  brick: '#b04a36', brickDark: '#7a2e22', canal: '#2f5d4e', canalDark: '#1d3d33',
  cheese: '#f2c14e', cheeseDark: '#b8861c', sky: '#8fd0f0', cream: '#f3ead6',
  wood: '#a8784a', woodDark: '#6b4a2c', woodLight: '#c99a64', metal: '#4f5f5a',
  cobble: '#a99a8a', grout: '#7b6e62', white: '#ffffff',
};

// ---------- small drawing helpers ----------
function shadow(x, y, rx, ry, o = 0.2) {
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#3a2a1e" opacity="${o}"/>`;
}
function tinyText(x, y, txt, size = 8, col = '#3a2a1e', weight = 700, anchor = 'middle') {
  return `<text x="${n(x)}" y="${n(y)}" font-family="Verdana, sans-serif" font-size="${size}" font-weight="${weight}" fill="${col}" text-anchor="${anchor}">${txt}</text>`;
}
// a price card on a stick (tiny label only)
function priceCard(x, y, txt, rot = 0, col = '#fffdf4') {
  return `<g transform="${tr(x, y, 1, rot)}"><line x1="0" y1="6" x2="0" y2="18" stroke="#8a6a46" stroke-width="1.4"/>` +
    `<rect x="-14" y="-8" width="28" height="15" rx="2" fill="${col}" stroke="#7a6a52" stroke-width="1.2"/>` +
    tinyText(0, 3, txt, 7.5, '#c0392b') + `</g>`;
}

function cloud(x, y, s) {
  const puffs = [[-60, 8, 34], [-28, -12, 40], [10, -22, 46], [50, -8, 38], [82, 8, 28], [20, 10, 44], [-30, 12, 34]];
  const base = puffs.map(([dx, dy, rr]) => `<circle cx="${n(x + dx * s)}" cy="${n(y + dy * s)}" r="${n(rr * s)}"/>`).join('');
  const shade = puffs.map(([dx, dy, rr]) => `<circle cx="${n(x + dx * s + 4 * s)}" cy="${n(y + dy * s + 8 * s)}" r="${n(rr * s * 0.92)}"/>`).join('');
  return `<g fill="#d3e9f5">${shade}</g><g fill="#ffffff">${base}</g>` +
    `<rect x="${n(x - 90 * s)}" y="${n(y + 18 * s)}" width="${n(190 * s)}" height="${n(26 * s)}" rx="${n(13 * s)}" fill="#fff"/>`;
}

// ================================================================
// DEFS
// ================================================================
const defs = `
<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#5eb3e4"/><stop offset="0.55" stop-color="#97d2f0"/><stop offset="1" stop-color="#dff2fb"/>
</linearGradient>
<linearGradient id="${ID}-water" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#4f8a78"/><stop offset="1" stop-color="#2c5a4c"/>
</linearGradient>
<linearGradient id="${ID}-glass" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#9fd0e6"/><stop offset="0.45" stop-color="#3d6a80"/><stop offset="1" stop-color="#22394a"/>
</linearGradient>
<linearGradient id="${ID}-copper" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#3f7f6c"/><stop offset="0.45" stop-color="#7cc0a6"/><stop offset="1" stop-color="#2f6556"/>
</linearGradient>
<linearGradient id="${ID}-ground" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#8f8173"/><stop offset="1" stop-color="#6f6256"/>
</linearGradient>
<linearGradient id="${ID}-gold" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ffe189"/><stop offset="0.5" stop-color="#e0ab35"/><stop offset="1" stop-color="#a97a18"/>
</linearGradient>
<linearGradient id="${ID}-brass" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f3d98a"/><stop offset="0.5" stop-color="#c9a046"/><stop offset="1" stop-color="#8a6620"/>
</linearGradient>
<linearGradient id="${ID}-silver" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f4f6f8"/><stop offset="0.5" stop-color="#b9c1c8"/><stop offset="1" stop-color="#7c868f"/>
</linearGradient>
<linearGradient id="${ID}-chrome" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#cfd6dc"/><stop offset="0.7" stop-color="#8d979f"/><stop offset="1" stop-color="#d7dde2"/>
</linearGradient>
<linearGradient id="${ID}-ice" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="#c9e2ee"/>
</linearGradient>
<linearGradient id="${ID}-zinc" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#8e989e"/><stop offset="0.4" stop-color="#d4dadd"/><stop offset="1" stop-color="#7b858b"/>
</linearGradient>
<linearGradient id="${ID}-shade" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#2a1e14" stop-opacity="0.35"/><stop offset="1" stop-color="#2a1e14" stop-opacity="0"/>
</linearGradient>
<pattern id="${ID}-pt-grass" width="8" height="10" patternUnits="userSpaceOnUse">
  <rect width="8" height="10" fill="#4f9a3c"/><path d="M1 10 L2 2 M4 10 L5 0 M7 10 L6 3" stroke="#78c457" stroke-width="1.2"/>
</pattern>
<pattern id="${ID}-pt-lace" width="16" height="12" patternUnits="userSpaceOnUse">
  <rect width="16" height="12" fill="#f7f1e3"/><circle cx="8" cy="6" r="3" fill="none" stroke="#d9ccb0" stroke-width="1"/><circle cx="0" cy="0" r="2" fill="#e6dcc4"/><circle cx="16" cy="12" r="2" fill="#e6dcc4"/>
</pattern>
<pattern id="${ID}-pt-rug" width="28" height="28" patternUnits="userSpaceOnUse">
  <rect width="28" height="28" fill="#8e2f2a"/><path d="M14 2 L26 14 L14 26 L2 14 Z" fill="#b84a3a" stroke="#e0b25a" stroke-width="1.4"/><circle cx="14" cy="14" r="3" fill="#2f5d7a"/>
</pattern>
<pattern id="${ID}-pt-tartan" width="20" height="20" patternUnits="userSpaceOnUse">
  <rect width="20" height="20" fill="#2f5d4e"/><rect y="7" width="20" height="5" fill="#b04a36" opacity="0.8"/><rect x="7" width="5" height="20" fill="#b04a36" opacity="0.6"/><path d="M0 2 H20 M2 0 V20" stroke="#f2c14e" stroke-width="0.8"/>
</pattern>
<pattern id="${ID}-pt-wicker" width="12" height="8" patternUnits="userSpaceOnUse">
  <rect width="12" height="8" fill="#c99a5b"/><path d="M0 4 Q3 0 6 4 T12 4" fill="none" stroke="#8d6434" stroke-width="1.6"/>
</pattern>
<pattern id="${ID}-pt-gingham" width="12" height="12" patternUnits="userSpaceOnUse">
  <rect width="12" height="12" fill="#fff"/><rect width="6" height="12" fill="#c8372d" opacity="0.45"/><rect width="12" height="6" fill="#c8372d" opacity="0.45"/>
</pattern>
`;

// ================================================================
// BACKGROUND
// ================================================================
const B = [];

// --- sky & clouds ---
B.push(`<rect width="1600" height="460" fill="url(#${ID}-sky)"/>`);
[[150, 70, 0.9], [520, 120, 0.6], [880, 58, 0.75], [1330, 92, 0.95], [1560, 190, 0.5], [300, 205, 0.42]]
  .forEach(([x, y, s], i) => B.push(live(`markt-cloud markt-cloud-${i + 1}`, cloud(x, y, s))));
// a few far-off birds (static)
B.push(`<path d="M640 70 q5 -5 10 0 q5 -5 10 0 M690 92 q4 -4 8 0 q4 -4 8 0 M1180 160 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#4b5560" stroke-width="1.8" stroke-linecap="round"/>`);

// ---------- horizontal bands of the picture ----------
const HOUSE_BASE = 382;   // where the facades meet the canal
const QUAY = 410;         // top of the quay wall; cobbles start just below
const AW_TOP = 436, AW_BOT = 492, VAL_BOT = 512; // stall awnings
const COUNTER = 655, SKIRT_BOT = 748, GROUND = 752; // stall counters and where their legs stand

// --- church tower (behind the houses) ---
{
  const x0 = 1030, x1 = 1120, cx = 1075;
  let g = '';
  // spire: copper gone green, with seams
  g += `<path d="M${cx - 22} 62 L${cx} 14 L${cx + 22} 62 Z" fill="url(#${ID}-copper)" stroke="#1f4a3e" stroke-width="2.4" stroke-linejoin="round"/>`;
  g += `<path d="M${cx - 8} 60 L${cx - 1} 18 M${cx + 8} 60 L${cx + 1} 18" stroke="#2f6556" stroke-width="1.4"/>`;
  g += `<line x1="${cx}" y1="14" x2="${cx}" y2="-2" stroke="#3a3328" stroke-width="2"/><circle cx="${cx}" cy="10" r="3.6" fill="url(#${ID}-gold)" stroke="#8a6418" stroke-width="1"/>`;
  // weathercock
  g += `<path d="M${cx - 9} 0 Q${cx - 4} -8 ${cx + 2} -6 L${cx + 6} -11 L${cx + 7} -5 Q${cx + 10} -2 ${cx + 6} 1 Z" fill="url(#${ID}-gold)" stroke="#8a6418" stroke-width="1"/>`;
  // open lantern with columns
  g += `<rect x="${cx - 26}" y="60" width="52" height="8" fill="#d8ccb2" stroke="#6f6656" stroke-width="1.6"/>`;
  g += `<rect x="${cx - 22}" y="68" width="44" height="28" fill="#2c3a36"/>`;
  for (let i = 0; i < 5; i++) g += `<rect x="${n(cx - 22 + i * 10)}" y="68" width="4" height="28" fill="#e4d9c2" stroke="#8a806c" stroke-width="0.8"/>`;
  g += `<rect x="${cx - 28}" y="94" width="56" height="7" fill="#d8ccb2" stroke="#6f6656" stroke-width="1.6"/>`;
  // belfry stage (sandstone) with two louvred arches
  g += `<rect x="${x0 + 8}" y="100" width="${x1 - x0 - 16}" height="56" fill="#e2d4b4" stroke="#8a7c62" stroke-width="2"/>`;
  [cx - 17, cx + 17].forEach((ax) => {
    g += `<path d="M${ax - 9} 148 L${ax - 9} 120 Q${ax} 108 ${ax + 9} 120 L${ax + 9} 148 Z" fill="#33302a" stroke="#8a7c62" stroke-width="1.6"/>`;
    for (let y = 124; y < 146; y += 5) g += `<line x1="${ax - 8}" y1="${y}" x2="${ax + 8}" y2="${y + 2}" stroke="#7d6e58" stroke-width="1.6"/>`;
  });
  g += `<rect x="${x0 + 2}" y="152" width="${x1 - x0 - 4}" height="8" fill="#d8ccb2" stroke="#6f6656" stroke-width="1.6"/>`;
  // brick body
  g += `<rect x="${x0}" y="158" width="${x1 - x0}" height="${HOUSE_BASE - 158}" fill="#a94b35" stroke="#6e2c1f" stroke-width="2.4"/>`;
  for (let y = 166; y < HOUSE_BASE; y += 9) for (let x = x0 + ((y / 9) % 2 ? 6 : 14); x < x1 - 6; x += 20) g += `<line x1="${x}" y1="${y}" x2="${x + 9}" y2="${y}" stroke="#8a3a28" stroke-width="1" opacity="0.6"/>`;
  g += `<rect x="${x0}" y="158" width="9" height="${HOUSE_BASE - 158}" fill="#c9bb9c" opacity="0.9"/><rect x="${x1 - 9}" y="158" width="9" height="${HOUSE_BASE - 158}" fill="#bfb090" opacity="0.9"/>`;
  // clock
  g += `<circle cx="${cx}" cy="196" r="23" fill="#24476b" stroke="#e0b25a" stroke-width="3"/>`;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g += `<circle cx="${n(cx + Math.cos(a) * 17)}" cy="${n(196 + Math.sin(a) * 17)}" r="1.6" fill="#f3d98a"/>`; }
  g += `<path d="M${cx} 196 L${cx} 182 M${cx} 196 L${cx + 10} 200" stroke="#f3d98a" stroke-width="2.6" stroke-linecap="round"/>`;
  // tall arched church window and a stone band
  g += `<path d="M${cx - 13} 330 L${cx - 13} 262 Q${cx} 242 ${cx + 13} 262 L${cx + 13} 330 Z" fill="url(#${ID}-glass)" stroke="#d8ccb2" stroke-width="3"/>`;
  g += `<path d="M${cx} 250 L${cx} 330 M${cx - 13} 290 L${cx + 13} 290" stroke="#d8ccb2" stroke-width="1.6"/>`;
  g += `<rect x="${x0}" y="232" width="${x1 - x0}" height="6" fill="#d8ccb2" opacity="0.9"/>`;
  B.push(`<g>${g}</g>`);
}

// --- canal houses ---
function windowEl(x, y, w, h, frame, arch = false, shutter = null) {
  let g = '';
  if (shutter) g += `<rect x="${n(x - w * 0.42)}" y="${n(y)}" width="${n(w * 0.4)}" height="${n(h)}" fill="${shutter}" stroke="#00000055" stroke-width="1"/><rect x="${n(x + w * 1.02)}" y="${n(y)}" width="${n(w * 0.4)}" height="${n(h)}" fill="${shutter}" stroke="#00000055" stroke-width="1"/>` +
    `<path d="M${n(x - w * 0.42)} ${n(y)} L${n(x - w * 0.02)} ${n(y + h)} M${n(x - w * 0.02)} ${n(y)} L${n(x - w * 0.42)} ${n(y + h)} M${n(x + w * 1.02)} ${n(y)} L${n(x + w * 1.42)} ${n(y + h)} M${n(x + w * 1.42)} ${n(y)} L${n(x + w * 1.02)} ${n(y + h)}" stroke="#ffffff55" stroke-width="1"/>`;
  const top = arch ? `M${n(x)} ${n(y + w * 0.4)} Q${n(x + w / 2)} ${n(y - w * 0.2)} ${n(x + w)} ${n(y + w * 0.4)}` : `M${n(x)} ${n(y)} L${n(x + w)} ${n(y)}`;
  g += `<path d="${top} L${n(x + w)} ${n(y + h)} L${n(x)} ${n(y + h)} Z" fill="url(#${ID}-glass)" stroke="${frame}" stroke-width="3"/>`;
  g += `<path d="M${n(x + w / 2)} ${n(y + (arch ? w * 0.12 : 0))} V${n(y + h)} M${n(x)} ${n(y + h * 0.45)} H${n(x + w)}" stroke="${frame}" stroke-width="1.8"/>`;
  g += `<path d="M${n(x + 3)} ${n(y + h * 0.4)} L${n(x + w * 0.4)} ${n(y + 4)}" stroke="#ffffff" stroke-width="2" opacity="0.4"/>`;
  g += `<rect x="${n(x - 3)}" y="${n(y + h)}" width="${n(w + 6)}" height="3.5" fill="${frame}"/>`;
  return g;
}
function windowBox(x, y, w) {
  let g = `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="8" fill="#6b4a2c" stroke="#3e2a18" stroke-width="1.2"/>`;
  for (let i = 0; i < w / 5; i++) {
    const fx = x + 3 + i * 5 + r(-1, 1), fy = y - r(1, 7);
    g += `<circle cx="${n(fx)}" cy="${n(fy + 3)}" r="3.4" fill="#4f8a3c"/>`;
    g += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${n(r(2, 3))}" fill="${pick(['#e8475a', '#f06a8a', '#ffffff', '#e8475a', '#c8372d'])}"/>`;
  }
  return g;
}
function house(x, w, eave, top, type, facade, trim, dark, opts = {}) {
  const base = HOUSE_BASE, cx = x + w / 2, H = eave - top;
  // gp = the gable outline from the left eave to the right eave; the facade closes it at the canal
  let gp;
  if (type === 'trap') {
    const st = 3, sw = w * 0.13, sh = H / (st + 1);
    gp = `M${x} ${eave}`;
    for (let i = 0; i < st; i++) gp += ` L${n(x + i * sw)} ${n(eave - (i + 1) * sh)} L${n(x + (i + 1) * sw)} ${n(eave - (i + 1) * sh)}`;
    gp += ` L${n(x + st * sw)} ${top} L${n(x + w - st * sw)} ${top}`;
    for (let i = st - 1; i >= 0; i--) gp += ` L${n(x + w - (i + 1) * sw)} ${n(eave - (i + 1) * sh)} L${n(x + w - i * sw)} ${n(eave - (i + 1) * sh)}`;
    gp += ` L${x + w} ${eave}`;
  } else if (type === 'hals') {
    const nw = w * 0.44;
    gp = `M${x} ${eave} Q${n(cx - nw / 2)} ${eave} ${n(cx - nw / 2)} ${n(eave - H * 0.5)} L${n(cx - nw / 2)} ${n(top + H * 0.2)} Q${n(cx)} ${n(top - H * 0.14)} ${n(cx + nw / 2)} ${n(top + H * 0.2)} L${n(cx + nw / 2)} ${n(eave - H * 0.5)} Q${n(cx + nw / 2)} ${eave} ${x + w} ${eave}`;
  } else if (type === 'klok') {
    gp = `M${x} ${eave} C${n(x + w * 0.04)} ${n(eave - H * 0.45)} ${n(x + w * 0.3)} ${n(eave - H * 0.45)} ${n(x + w * 0.3)} ${n(eave - H * 0.78)} Q${n(cx)} ${n(top - H * 0.2)} ${n(x + w * 0.7)} ${n(eave - H * 0.78)} C${n(x + w * 0.7)} ${n(eave - H * 0.45)} ${n(x + w * 0.96)} ${n(eave - H * 0.45)} ${x + w} ${eave}`;
  } else if (type === 'punt') {
    gp = `M${x} ${eave} L${n(cx)} ${top} L${x + w} ${eave}`;
  } else {
    gp = `M${x} ${top} L${x + w} ${top}`;
  }
  const p = `M${x} ${base} L${gp.slice(1)} L${x + w} ${base} Z`;
  let g = `<path d="${p}" fill="${facade}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>`;
  if (opts.brick) {
    let d = '';
    for (let y = eave + 8; y < base; y += 8) for (let bx = x + ((y / 8) % 2 ? 4 : 12); bx < x + w - 6; bx += 18) {
      if (R() < 0.55) d += `M${n(bx)} ${n(y)} h8`;
    }
    g += `<path d="${d}" stroke="${dark}" stroke-width="1" opacity="0.35"/>`;
  }
  // trim along the gable edge (sandstone / white paint)
  if (type !== 'lijst') g += `<path d="${gp}" fill="none" stroke="${trim}" stroke-width="3.4" stroke-linejoin="round" opacity="0.95"/>`;
  else {
    g += `<rect x="${x - 4}" y="${top - 6}" width="${w + 8}" height="12" fill="${trim}" stroke="${dark}" stroke-width="1.6"/>`;
    for (let i = 0; i < w / 10; i++) g += `<rect x="${n(x + 2 + i * 10)}" y="${top + 6}" width="5" height="5" fill="${trim}" opacity="0.9"/>`;
  }
  // gable ornament + hoist beam
  if (type !== 'lijst') {
    g += `<circle cx="${n(cx)}" cy="${n(type === 'hals' ? top - H * 0.04 : top - 4)}" r="4" fill="${trim}" stroke="${dark}" stroke-width="1.2"/>`;
    g += `<rect x="${n(cx - 3)}" y="${n(top + H * 0.22)}" width="6" height="14" fill="#4a3222"/><path d="M${n(cx)} ${n(top + H * 0.22 + 14)} v6 q0 4 -4 3" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>`;
    // gable window(s)
    const gw = Math.min(22, w * 0.16);
    if (type === 'hals' || type === 'klok' || type === 'punt') g += windowEl(cx - gw / 2, eave - H * 0.42, gw, H * 0.32, trim, type !== 'punt');
    else g += windowEl(cx - gw - 4, eave - H * 0.45, gw, H * 0.32, trim) + windowEl(cx + 4, eave - H * 0.45, gw, H * 0.32, trim);
  } else {
    g += windowEl(cx - 11, top + 18, 22, 22, trim, true);
  }
  // facade windows: floors from just under the eave down to the canal
  const cols = w >= 135 ? 3 : 2;
  const ww = Math.min(26, (w - 24) / cols * 0.62), gap = (w - cols * ww) / (cols + 1);
  let row = 0;
  for (let y = (type === 'lijst' ? top + 54 : eave + 14); y < base - 30; y += 56, row++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + gap + c * (ww + gap);
      g += windowEl(wx, y, ww, 38, trim, opts.arch && row === 0, opts.shutter && row > 0 ? opts.shutter : null);
      if (opts.boxes && row === 1) g += windowBox(wx - 4, y + 41, ww + 8);
    }
  }
  // a soft shade on the right edge so neighbours read as separate houses
  g += `<rect x="${x + w - 7}" y="${eave}" width="7" height="${base - eave}" fill="#000" opacity="0.12"/>`;
  return `<g>${g}</g>`;
}
const HOUSES = [
  [-20, 150, 190, 104, 'trap', '#a8442f', '#efe6d0', '#6e2a1c', { brick: true, boxes: true }],
  [130, 122, 176, 80, 'hals', '#ece0c4', '#ffffff', '#8a7c62', { shutter: '#2f5d4e' }],
  [252, 140, 200, 120, 'klok', '#3d6b5a', '#f3ead6', '#1d3d33', { arch: true }],
  [392, 128, 168, 70, 'trap', '#7e3426', '#efe6d0', '#4e1d14', { brick: true }],
  [520, 150, 150, 134, 'lijst', '#d8a64a', '#fff6de', '#8a6420', { boxes: true }],
  [670, 122, 186, 92, 'hals', '#6f8496', '#ffffff', '#3e4f5e', {}],
  [792, 140, 192, 100, 'trap', '#b5523a', '#efe6d0', '#7a2e22', { brick: true, shutter: '#2f5d4e' }],
  [932, 98, 214, 150, 'punt', '#f1ece0', '#2f5d4e', '#8a8270', {}],
  [1120, 140, 186, 96, 'klok', '#9c3d2c', '#efe6d0', '#62251a', { brick: true, arch: true }],
  [1260, 120, 200, 110, 'trap', '#2f5d4e', '#f3ead6', '#1d3d33', { boxes: true }],
  [1380, 140, 170, 76, 'hals', '#e9cfc0', '#ffffff', '#9a7a6a', { shutter: '#b04a36' }],
  [1520, 110, 158, 140, 'lijst', '#5c5148', '#efe6d0', '#2e2822', { brick: true }],
];
HOUSES.forEach((h) => B.push(house(...h)));

// two Dutch flags on poles sticking out of the facades
function flagPole(x, y, len, ang) {
  const a = (ang * Math.PI) / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
  return { pole: `<line x1="${n(x)}" y1="${n(y)}" x2="${n(ex)}" y2="${n(ey)}" stroke="#e9e4d8" stroke-width="3" stroke-linecap="round"/><circle cx="${n(ex)}" cy="${n(ey)}" r="2.6" fill="url(#${ID}-gold)"/>`, ex, ey };
}
{
  const f1 = flagPole(392, 214, 54, -140);
  B.push(f1.pole);
  B.push(live('markt-flag markt-flag-1', `<g transform="${tr(f1.ex + 2, f1.ey + 2)}"><path d="M0 0 L-46 4 L-46 14 L0 10 Z" fill="#c8372d"/><path d="M0 10 L-46 14 L-46 24 L0 20 Z" fill="#ffffff"/><path d="M0 20 L-46 24 L-46 34 L0 30 Z" fill="#24476b"/><path d="M0 0 L-46 4 L-46 34 L0 30 Z" fill="none" stroke="#00000033" stroke-width="1"/></g>`));
  const f2 = flagPole(1380, 196, 50, -40);
  B.push(f2.pole);
  B.push(live('markt-flag markt-flag-2', `<g transform="${tr(f2.ex - 2, f2.ey + 2)}"><path d="M0 0 L44 4 L44 14 L0 10 Z" fill="#c8372d"/><path d="M0 10 L44 14 L44 24 L0 20 Z" fill="#ffffff"/><path d="M0 20 L44 24 L44 34 L0 30 Z" fill="#24476b"/><path d="M0 0 L44 4 L44 34 L0 30 Z" fill="none" stroke="#00000033" stroke-width="1"/></g>`));
}

// --- canal and quay ---
B.push(`<rect x="0" y="${HOUSE_BASE}" width="1600" height="${QUAY - HOUSE_BASE}" fill="url(#${ID}-water)"/>`);
HOUSES.forEach(([x, w, , , , col]) => B.push(`<rect x="${x + 4}" y="${HOUSE_BASE + 2}" width="${w - 8}" height="${QUAY - HOUSE_BASE - 6}" fill="${col}" opacity="0.28"/>`));
for (let i = 0; i < 70; i++) {
  const x = r(0, 1600), y = r(HOUSE_BASE + 4, QUAY - 4), w = r(10, 40);
  B.push(`<path d="M${n(x)} ${n(y)} q${n(w / 2)} -2 ${n(w)} 0" fill="none" stroke="#cfe8de" stroke-width="1.3" opacity="${n(r(0.3, 0.7))}"/>`);
}
B.push(`<rect x="0" y="${QUAY}" width="1600" height="12" fill="#b9b2a4" stroke="#7d766a" stroke-width="1.6"/>`);
B.push(`<rect x="0" y="${QUAY + 10}" width="1600" height="4" fill="#5e574d" opacity="0.6"/>`);

// --- the stalls' footprints (used by the cobbles, the frames and the props) ---
const STALLS = [
  { id: 'bloem', x0: 8, x1: 298, a: '#c8372d', b: '#fbf3e4', back: '#f1e4cf' },
  { id: 'kaas', x0: 322, x1: 598, a: '#f2b632', b: '#fff8e6', back: '#f6ecd2' },
  { id: 'groente', x0: 622, x1: 968, a: '#3f8a4a', b: '#f6f3e6', back: '#ece6d2' },
  { id: 'vis', x0: 992, x1: 1222, a: '#2f6fa8', b: '#f4f8fb', back: '#e6eef2' },
  { id: 'antiek', x0: 1246, x1: 1592, a: '#b04a36', b: '#f3e3c4', back: '#e9dcc2' },
];
const LAMPS = [310, 610, 980, 1234];

// --- cobbles: rows of setts getting bigger towards the viewer. Grouped by colour into a handful
// of paths so thousands of stones stay cheap. Stones fully hidden behind a stall are skipped.
{
  const top = QUAY + 14;
  B.push(`<rect x="0" y="${top}" width="1600" height="${1000 - top}" fill="url(#${ID}-ground)"/>`);
  const COLS = ['#a99a8a', '#b4a594', '#9e8f80', '#bfb1a0', '#a59484', '#968979'];
  const paths = COLS.map(() => []);
  const hi = [];
  const hidden = (x, y) => y > 520 && y < SKIRT_BOT - 4 && STALLS.some((s) => x > s.x0 + 14 && x < s.x1 - 14);
  let row = 0;
  for (let y = top + 3; y < 1010; row++) {
    const t = (y - top) / (1000 - top);
    const h = 5 + t * 18, cw = h * 1.75;
    for (let x = (row % 2 ? -cw / 2 : 0) + r(-3, 3); x < 1610; x += cw) {
      if (hidden(x, y)) continue;
      const w = cw * r(0.84, 0.94), hh = h * r(0.78, 0.9);
      const cx = x + r(-1, 1), cy = y + h / 2;
      paths[ri(0, COLS.length - 1)].push(`M${n(cx)} ${n(cy)}a${n(w / 2)} ${n(hh / 2)} 0 1 0 ${n(w)} 0a${n(w / 2)} ${n(hh / 2)} 0 1 0 ${n(-w)} 0`);
      if (R() < 0.4) hi.push(`M${n(cx + w * 0.2)} ${n(cy - hh * 0.18)}h${n(w * 0.35)}`);
    }
    y += h;
  }
  paths.forEach((d, i) => B.push(`<path d="${d.join('')}" fill="${COLS[i]}" stroke="#7b6e62" stroke-width="0.9"/>`));
  B.push(`<path d="${hi.join('')}" stroke="#e8ddcf" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>`);
  // a drain cover and a few puddle-dark patches
  B.push(`<g transform="${tr(1250, 965)}"><ellipse rx="34" ry="11" fill="#3e3a35" stroke="#25221f" stroke-width="2"/><path d="M-26 -4 h52 M-30 0 h60 M-26 4 h52" stroke="#5c5650" stroke-width="2"/></g>`);
}

// --- old lamp posts on the quay, carrying the bunting ---
function lamp(x) {
  return `<g><rect x="${x - 4}" y="270" width="8" height="${QUAY + 8 - 270}" fill="#2f4a40" stroke="#16261f" stroke-width="1.4"/>` +
    `<rect x="${x - 7}" y="${QUAY - 2}" width="14" height="12" rx="2" fill="#2f4a40" stroke="#16261f" stroke-width="1.4"/>` +
    `<path d="M${x - 12} 268 L${x + 12} 268 L${x + 8} 244 L${x - 8} 244 Z" fill="#f6e9b8" stroke="#16261f" stroke-width="2"/>` +
    `<path d="M${x} 244 V268" stroke="#16261f" stroke-width="1.4"/>` +
    `<path d="M${x - 11} 244 L${x} 234 L${x + 11} 244 Z" fill="#2f4a40" stroke="#16261f" stroke-width="1.6"/><circle cx="${x}" cy="231" r="2.6" fill="#2f4a40"/>` +
    `<path d="M${x - 16} 272 h32" stroke="#16261f" stroke-width="3" stroke-linecap="round"/></g>`;
}
LAMPS.forEach((x) => B.push(lamp(x)));

// --- bunting: five strings between the lamps; each string's flags sway in two alternating sets ---
{
  const BUNT = ['#c8372d', '#ffffff', '#2f6fa8', '#f28c28', '#f2c14e', '#3f8a4a'];
  const ends = [-10, ...LAMPS, 1610];
  let k = 0;
  for (let i = 0; i < ends.length - 1; i++) {
    const xa = ends[i] + (i ? 14 : 0), xb = ends[i + 1] - (i < ends.length - 2 ? 14 : 0), y = 272, sag = 34;
    B.push(`<path d="M${xa} ${y} Q${n((xa + xb) / 2)} ${y + sag * 2} ${xb} ${y}" fill="none" stroke="#5a4a3a" stroke-width="1.4"/>`);
    const sets = [[], []];
    const cnt = Math.floor((xb - xa) / 24);
    for (let j = 1; j < cnt; j++) {
      const t = j / cnt, fx = (1 - t) * (1 - t) * xa + 2 * t * (1 - t) * (xa + xb) / 2 + t * t * xb;
      const fy = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + sag * 2) + t * t * y;
      const col = BUNT[(k++) % BUNT.length];
      sets[j % 2].push(`<path d="M${n(fx - 8)} ${n(fy)} L${n(fx + 8)} ${n(fy)} L${n(fx)} ${n(fy + 19)} Z" fill="${col}" stroke="#00000030" stroke-width="1" stroke-linejoin="round"/>`);
    }
    sets.forEach((s, j) => B.push(live(`markt-bunt markt-bunt-${i * 2 + j + 1}`, s.join(''))));
  }
}

// ================================================================
// STALLS — shared frame
// ================================================================
function stallBack(s) {
  let g = `<rect x="${s.x0 + 6}" y="${AW_BOT - 8}" width="${s.x1 - s.x0 - 12}" height="${COUNTER - AW_BOT + 8}" fill="${s.back}"/>`;
  for (let x = s.x0 + 30; x < s.x1 - 20; x += r(34, 52)) g += `<path d="M${n(x)} ${AW_BOT} q4 ${n((COUNTER - AW_BOT) / 2)} -2 ${COUNTER - AW_BOT}" fill="none" stroke="#00000014" stroke-width="3"/>`;
  return g;
}
function stallPosts(s) {
  let g = '';
  [s.x0 + 2, s.x1 - 9].forEach((px) => {
    g += `<rect x="${px}" y="${AW_BOT - 4}" width="7" height="${GROUND - AW_BOT + 4}" fill="#55645e" stroke="#2c3632" stroke-width="1.2"/>`;
    g += `<rect x="${px - 3}" y="${GROUND - 4}" width="13" height="6" rx="2" fill="#3a4642"/>`;
  });
  return g;
}
// striped awning (static) + scalloped valance (animated separately)
function awning(s) {
  const N = Math.round((s.x1 - s.x0) / 26);
  const tl = s.x0 - 6, trr = s.x1 + 6, bl = s.x0 - 18, br = s.x1 + 18;
  let g = '';
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N;
    const xt0 = tl + (trr - tl) * a, xt1 = tl + (trr - tl) * b, xb0 = bl + (br - bl) * a, xb1 = bl + (br - bl) * b;
    g += `<path d="M${n(xt0)} ${AW_TOP} L${n(xt1)} ${AW_TOP} L${n(xb1)} ${AW_BOT} L${n(xb0)} ${AW_BOT} Z" fill="${i % 2 ? s.b : s.a}"/>`;
  }
  g += `<path d="M${tl} ${AW_TOP} L${trr} ${AW_TOP} L${br} ${AW_BOT} L${bl} ${AW_BOT} Z" fill="none" stroke="#00000040" stroke-width="2" stroke-linejoin="round"/>`;
  g += `<path d="M${tl + 4} ${AW_TOP + 6} L${trr - 4} ${AW_TOP + 6}" stroke="#ffffff" stroke-width="3" opacity="0.35"/>`;
  g += `<rect x="${tl - 2}" y="${AW_TOP - 5}" width="${trr - tl + 4}" height="6" rx="3" fill="#55645e"/>`;
  let v = '';
  const vw = (br - bl) / N;
  for (let i = 0; i < N; i++) {
    const x = bl + i * vw;
    v += `<path d="M${n(x)} ${AW_BOT} L${n(x + vw)} ${AW_BOT} L${n(x + vw)} ${AW_BOT + 8} Q${n(x + vw / 2)} ${VAL_BOT + 4} ${n(x)} ${AW_BOT + 8} Z" fill="${i % 2 ? s.b : s.a}" stroke="#00000030" stroke-width="1"/>`;
  }
  return { awn: g, val: v };
}
function counter(s, plank = '#b0814f', plankDark = '#6b4a2c') {
  return `<rect x="${s.x0 - 2}" y="${COUNTER}" width="${s.x1 - s.x0 + 4}" height="11" rx="2" fill="${plank}" stroke="${plankDark}" stroke-width="1.8"/>` +
    `<path d="M${s.x0 + 2} ${COUNTER + 3} H${s.x1 - 2}" stroke="#ffffff" stroke-width="1.4" opacity="0.3"/>`;
}
function grassSkirt(x0, x1, y0, y1) {
  let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#${ID}-pt-grass)" stroke="#2f6a26" stroke-width="1.6"/>`;
  let d = '';
  for (let x = x0 + 2; x < x1; x += 4) d += `M${x} ${y1} l${n(r(-2, 2))} ${n(r(4, 8))}`;
  g += `<path d="${d}" stroke="#4f9a3c" stroke-width="1.6"/>`;
  return g;
}
// a vendor behind the counter: head, shoulders, apron
function vendor(x, y, skin, hair, shirt, apron, hat = null, flip = 1) {
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${flip} 1)">`;
  g += `<path d="M-30 80 Q-32 26 -18 20 L18 20 Q32 26 30 80 Z" fill="${shirt}" stroke="#00000040" stroke-width="1.6"/>`;
  g += `<path d="M-15 26 L15 26 L18 80 L-18 80 Z" fill="${apron}" stroke="#00000030" stroke-width="1.4"/>`;
  g += `<path d="M-15 26 L-8 20 M15 26 L8 20" stroke="${apron}" stroke-width="3"/>`;
  g += `<rect x="-5" y="8" width="10" height="14" fill="${skin}"/>`;
  g += `<ellipse cx="0" cy="-4" rx="14" ry="16" fill="${skin}" stroke="#00000033" stroke-width="1.2"/>`;
  g += `<path d="M-14 -6 Q-14 -24 0 -22 Q14 -24 14 -6 Q10 -14 0 -14 Q-8 -14 -14 -6 Z" fill="${hair}"/>`;
  g += `<circle cx="-5" cy="-3" r="1.6" fill="#222"/><circle cx="5" cy="-3" r="1.6" fill="#222"/><path d="M-4 6 Q0 9 4 6" stroke="#7a3a2a" stroke-width="1.4" fill="none"/>`;
  g += `<ellipse cx="-9" cy="3" rx="3" ry="2" fill="#e88a7a" opacity="0.5"/><ellipse cx="9" cy="3" rx="3" ry="2" fill="#e88a7a" opacity="0.5"/>`;
  if (hat) g += hat;
  return g + `</g>`;
}

// ================================================================
// PROPS — flowers
// ================================================================
const TULIP = [['#e8384f', '#a3192c'], ['#f6c82e', '#b8891a'], ['#f28c28', '#b55a12'], ['#f37fa6', '#b84a72'], ['#ffffff', '#b9b2a4'], ['#8e4fb8', '#5a2a80'], ['#c8372d', '#7a1a14']];
function tulipHead(x, y, s, col, dark, rot = 0) {
  return `<g transform="${tr(x, y, s, rot)}"><path d="M-7 -4 Q-8 8 0 9 Q8 8 7 -4 Q4 -1 3 -8 Q0 -3 -3 -8 Q-4 -1 -7 -4 Z" fill="${col}" stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M-2 -6 Q0 2 0 8" stroke="${dark}" stroke-width="0.8" fill="none" opacity="0.6"/></g>`;
}
// a bucket full of tulips; returns { stems, heads } so the heads can nod as one group
function tulipBucket(x, y, w, h, cols, count, height, opts = {}) {
  let stems = '', heads = '';
  for (let i = 0; i < count; i++) {
    const sx = x + r(-w * 0.32, w * 0.32), lean = r(-w * 0.45, w * 0.45), th = height * r(0.75, 1.05);
    const hx = sx + lean, hy = y - h - th;
    stems += `<path d="M${n(sx)} ${n(y - h + 4)} Q${n(sx + lean * 0.2)} ${n(y - h - th * 0.5)} ${n(hx)} ${n(hy + 6)}" fill="none" stroke="#4f8a3c" stroke-width="2"/>`;
    if (i % 3 === 0) stems += `<path d="M${n(sx)} ${n(y - h)} Q${n(sx + (lean > 0 ? -12 : 12))} ${n(y - h - th * 0.4)} ${n(sx + (lean > 0 ? -4 : 4))} ${n(y - h - th * 0.7)} Q${n(sx + (lean > 0 ? -2 : 2))} ${n(y - h - th * 0.3)} ${n(sx)} ${n(y - h)} Z" fill="#6aa84f" stroke="#3f7a32" stroke-width="1"/>`;
    const [c, d] = Array.isArray(cols[0]) ? pick(cols) : cols;
    heads += tulipHead(hx, hy, opts.s || 1, c, d, lean * 0.6);
  }
  const bucket = `<path d="M${n(x - w / 2)} ${n(y - h)} L${n(x + w / 2)} ${n(y - h)} L${n(x + w * 0.4)} ${y} L${n(x - w * 0.4)} ${y} Z" fill="url(#${ID}-zinc)" stroke="#5c666c" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<rect x="${n(x - w / 2 - 1)}" y="${n(y - h - 2)}" width="${n(w + 2)}" height="4" rx="2" fill="#aeb7bc" stroke="#5c666c" stroke-width="1"/>` +
    `<path d="M${n(x - w * 0.42)} ${n(y - h * 0.5)} H${n(x + w * 0.42)}" stroke="#6e787e" stroke-width="1" opacity="0.6"/>`;
  return { stems, heads, bucket };
}
function bouquet(x, y, s, rot, cols, paper = '#f3ead6') {
  let g = `<g transform="${tr(x, y, s, rot)}">`;
  for (let i = 0; i < 7; i++) { const [c, d] = pick(cols); g += tulipHead(r(-12, 12), r(-42, -28), 0.85, c, d, r(-20, 20)); }
  g += `<path d="M-18 -30 L18 -30 L4 20 L-4 20 Z" fill="${paper}" stroke="#a89a7a" stroke-width="1.4" stroke-linejoin="round"/>`;
  g += `<path d="M-14 -24 L2 18 M10 -28 L0 16" stroke="#a89a7a" stroke-width="0.8" opacity="0.6"/>`;
  g += `<path d="M-4 6 Q0 2 4 6 L6 12 M-4 6 L-7 12" stroke="#c8372d" stroke-width="1.8" fill="none"/>`;
  return g + `</g>`;
}
function potPlant(x, y, s, bloom) {
  let g = `<g transform="${tr(x, y, s)}">` + shadow(2, 1, 14, 3, 0.2);
  g += `<path d="M-11 -16 L11 -16 L8 0 L-8 0 Z" fill="#c8693c" stroke="#8a3f1c" stroke-width="1.4"/><rect x="-12" y="-19" width="24" height="5" rx="1.5" fill="#d67a4a" stroke="#8a3f1c" stroke-width="1.2"/>`;
  for (let i = 0; i < 5; i++) g += `<ellipse cx="${n(r(-9, 9))}" cy="${n(r(-28, -20))}" rx="6" ry="3.4" transform="rotate(${n(r(-40, 40))} 0 -22)" fill="#4f8a3c" stroke="#2f6a26" stroke-width="0.8"/>`;
  for (let i = 0; i < 6; i++) g += `<circle cx="${n(r(-7, 7))}" cy="${n(r(-38, -28))}" r="${n(r(2.4, 3.4))}" fill="${bloom}" stroke="#00000030" stroke-width="0.6"/>`;
  return g + `</g>`;
}
function wateringCan(x, y, s) {
  return `<g transform="${tr(x, y, s)}">` + shadow(4, 1, 26, 4, 0.2) +
    `<path d="M-16 0 L-16 -30 L16 -30 L16 0 Z" fill="url(#${ID}-zinc)" stroke="#5c666c" stroke-width="1.6"/>` +
    `<path d="M16 -8 L40 -34 L44 -30 L20 -2" fill="#b4bdc2" stroke="#5c666c" stroke-width="1.4"/><ellipse cx="42" cy="-33" rx="4" ry="2.5" fill="#8e989e"/>` +
    `<path d="M-16 -24 Q-30 -24 -28 -10 Q-26 -4 -16 -6" fill="none" stroke="#5c666c" stroke-width="3"/>` +
    `<path d="M-10 -30 Q0 -44 10 -30" fill="none" stroke="#5c666c" stroke-width="3"/></g>`;
}


// ================================================================
// PROPS — cheese
// ================================================================
// a whole wheel lying flat, seen from the front: convex rind, lighter top
function wheel(x, y, w, h, rind, dark, stamp = true) {
  const e = h * 0.26, t = y - h;
  let g = `<path d="M${n(x - w / 2)} ${n(t + e)} Q${n(x - w / 2 - 5)} ${n(y - h / 2)} ${n(x - w / 2)} ${n(y - e)} A${n(w / 2)} ${n(e)} 0 0 0 ${n(x + w / 2)} ${n(y - e)} Q${n(x + w / 2 + 5)} ${n(y - h / 2)} ${n(x + w / 2)} ${n(t + e)} Z" fill="${rind}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/>`;
  g += `<ellipse cx="${n(x)}" cy="${n(t + e)}" rx="${n(w / 2)}" ry="${n(e)}" fill="${rind}" stroke="${dark}" stroke-width="1.8"/>`;
  g += `<ellipse cx="${n(x - w * 0.1)}" cy="${n(t + e - 1)}" rx="${n(w * 0.3)}" ry="${n(e * 0.45)}" fill="#ffffff" opacity="0.25"/>`;
  g += `<path d="M${n(x - w / 2 + 3)} ${n(y - h / 2)} Q${n(x)} ${n(y - h / 2 + e)} ${n(x + w / 2 - 3)} ${n(y - h / 2)}" fill="none" stroke="${dark}" stroke-width="1" opacity="0.35"/>`;
  if (stamp) g += `<ellipse cx="${n(x + w * 0.12)}" cy="${n(y - h * 0.42)}" rx="${n(Math.min(9, w * 0.09))}" ry="${n(Math.min(5, h * 0.12))}" fill="none" stroke="${dark}" stroke-width="1.2" opacity="0.7"/>`;
  return g;
}
// a cheese wedge: pale triangle face with a few holes and a rind back
function wedge(x, y, s, rot, rind = '#e8a23a', flip = 1) {
  return `<g transform="${tr(x, y, 1, rot)} scale(${n(s * flip)} ${n(s)})"><path d="M-20 8 L20 8 L20 -6 Q0 -10 -20 8 Z" fill="${rind}" stroke="#a66a14" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M-20 8 L20 8 L20 -2 Z" fill="#f9e3a0" stroke="#c99a3a" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<circle cx="10" cy="4" r="1.6" fill="#e9c66a"/><circle cx="15" cy="1" r="1.1" fill="#e9c66a"/></g>`;
}
function edam(x, y, rr) {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${rr}" fill="#c8372d" stroke="#7a1a14" stroke-width="1.6"/><ellipse cx="${n(x - rr * 0.35)}" cy="${n(y - rr * 0.4)}" rx="${n(rr * 0.35)}" ry="${n(rr * 0.2)}" fill="#fff" opacity="0.35"/>`;
}
function cheeseKnife(x, y, s, rot) {
  // decoy for the slicer: a pointed knife with holes, black handle
  return `<g transform="${tr(x, y, s, rot)}"><rect x="-30" y="-3.5" width="20" height="7" rx="3" fill="#2b2b2b"/>` +
    `<path d="M-10 -4 L22 -4 Q30 -2 30 0 L22 5 L-10 4 Z" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="1.2"/>` +
    `<circle cx="2" cy="0" r="1.6" fill="#5c666c"/><circle cx="10" cy="0" r="1.6" fill="#5c666c"/><circle cx="18" cy="0" r="1.4" fill="#5c666c"/></g>`;
}

// ================================================================
// PROPS — fruit & veg
// ================================================================
const FRUIT = {
  apple: (x, y, rr, col = '#c8372d', dark = '#7a1a14') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${col}" stroke="${dark}" stroke-width="1.2"/><path d="M${n(x)} ${n(y - rr + 2)} l1 -4" stroke="#5a3a1a" stroke-width="1.4"/><ellipse cx="${n(x - rr * 0.38)}" cy="${n(y - rr * 0.35)}" rx="${n(rr * 0.3)}" ry="${n(rr * 0.18)}" fill="#fff" opacity="0.35"/>`,
  greenApple: (x, y, rr) => FRUIT.apple(x, y, rr, pick(['#9cc94a', '#b5d35a', '#8fbf3f']), '#4f7a1f'),
  orange: (x, y, rr) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#f28c28" stroke="#b55a12" stroke-width="1.2"/><circle cx="${n(x + rr * 0.2)}" cy="${n(y + rr * 0.1)}" r="1" fill="#b55a12" opacity="0.6"/><ellipse cx="${n(x - rr * 0.35)}" cy="${n(y - rr * 0.35)}" rx="${n(rr * 0.28)}" ry="${n(rr * 0.16)}" fill="#fff" opacity="0.3"/>`,
  lemon: (x, y, rr) => `<path d="M${n(x - rr * 1.25)} ${n(y)} Q${n(x - rr)} ${n(y - rr * 0.95)} ${n(x)} ${n(y - rr * 0.9)} Q${n(x + rr)} ${n(y - rr * 0.95)} ${n(x + rr * 1.25)} ${n(y)} Q${n(x + rr)} ${n(y + rr * 0.95)} ${n(x)} ${n(y + rr * 0.9)} Q${n(x - rr)} ${n(y + rr * 0.95)} ${n(x - rr * 1.25)} ${n(y)} Z" fill="#f6d93a" stroke="#b8a01a" stroke-width="1.2"/>`,
  tomato: (x, y, rr) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#e23a2a" stroke="#8a1a10" stroke-width="1.2"/><path d="M${n(x - 4)} ${n(y - rr + 2)} L${n(x)} ${n(y - rr + 5)} L${n(x + 4)} ${n(y - rr + 2)} M${n(x)} ${n(y - rr + 5)} V${n(y - rr - 1)}" stroke="#3f7a32" stroke-width="1.6" fill="none"/><ellipse cx="${n(x - rr * 0.4)}" cy="${n(y - rr * 0.3)}" rx="${n(rr * 0.25)}" ry="${n(rr * 0.15)}" fill="#fff" opacity="0.4"/>`,
  pepper: (x, y, rr, col = '#e23a2a', dark = '#8a1a10') => `<path d="M${n(x - rr)} ${n(y - rr * 0.6)} Q${n(x - rr * 1.1)} ${n(y + rr)} ${n(x - rr * 0.3)} ${n(y + rr)} Q${n(x)} ${n(y + rr * 0.6)} ${n(x + rr * 0.3)} ${n(y + rr)} Q${n(x + rr * 1.1)} ${n(y + rr)} ${n(x + rr)} ${n(y - rr * 0.6)} Q${n(x)} ${n(y - rr * 1.1)} ${n(x - rr)} ${n(y - rr * 0.6)} Z" fill="${col}" stroke="${dark}" stroke-width="1.2"/><path d="M${n(x)} ${n(y - rr * 0.8)} v-4" stroke="#3f7a32" stroke-width="2.2"/>`,
  yellowPepper: (x, y, rr) => FRUIT.pepper(x, y, rr, '#f6c82e', '#a8821a'),
  sweetPotato: (x, y, rr) => `<g transform="rotate(${n(r(-30, 30))} ${n(x)} ${n(y)})"><path d="M${n(x - rr * 1.6)} ${n(y)} Q${n(x - rr)} ${n(y - rr * 0.9)} ${n(x + rr * 0.6)} ${n(y - rr * 0.7)} Q${n(x + rr * 1.8)} ${n(y)} ${n(x + rr * 0.6)} ${n(y + rr * 0.7)} Q${n(x - rr)} ${n(y + rr * 0.9)} ${n(x - rr * 1.6)} ${n(y)} Z" fill="#c65a3a" stroke="#7a2e1a" stroke-width="1.2"/><path d="M${n(x - rr * 0.6)} ${n(y - 2)} h4 M${n(x + rr * 0.2)} ${n(y + 2)} h3" stroke="#7a2e1a" stroke-width="1" opacity="0.6"/></g>`,
  onion: (x, y, rr) => `<path d="M${n(x)} ${n(y - rr * 1.3)} Q${n(x + rr * 1.2)} ${n(y - rr * 0.4)} ${n(x + rr * 0.9)} ${n(y + rr * 0.5)} Q${n(x)} ${n(y + rr * 1.1)} ${n(x - rr * 0.9)} ${n(y + rr * 0.5)} Q${n(x - rr * 1.2)} ${n(y - rr * 0.4)} ${n(x)} ${n(y - rr * 1.3)} Z" fill="#d9a04a" stroke="#8a5a1a" stroke-width="1.2"/><path d="M${n(x)} ${n(y - rr * 1.1)} Q${n(x - rr * 0.4)} ${n(y)} ${n(x)} ${n(y + rr * 0.8)} M${n(x)} ${n(y - rr * 1.1)} Q${n(x + rr * 0.4)} ${n(y)} ${n(x)} ${n(y + rr * 0.8)}" stroke="#8a5a1a" stroke-width="0.8" fill="none" opacity="0.6"/>`,
  potato: (x, y, rr) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr * 1.2)}" ry="${n(rr * 0.85)}" transform="rotate(${n(r(-25, 25))} ${n(x)} ${n(y)})" fill="#c9a66b" stroke="#80643a" stroke-width="1.2"/><circle cx="${n(x - 3)}" cy="${n(y - 1)}" r="0.9" fill="#80643a"/><circle cx="${n(x + 4)}" cy="${n(y + 2)}" r="0.9" fill="#80643a"/>`,
  kiwi: (x, y, rr) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr * 1.1)}" ry="${n(rr * 0.85)}" fill="#8a6a3a" stroke="#5a4020" stroke-width="1.2"/>`,
  plum: (x, y, rr) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr * 0.9)}" ry="${n(rr)}" fill="#6a2f6a" stroke="#3a1a3a" stroke-width="1.2"/><ellipse cx="${n(x - rr * 0.3)}" cy="${n(y - rr * 0.4)}" rx="${n(rr * 0.25)}" ry="${n(rr * 0.15)}" fill="#fff" opacity="0.3"/>`,
  lettuce: (x, y, rr) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#8fc45a" stroke="#4f8a2c" stroke-width="1.2"/><path d="M${n(x - rr * 0.7)} ${n(y)} Q${n(x)} ${n(y - rr * 0.8)} ${n(x + rr * 0.7)} ${n(y)} M${n(x - rr * 0.4)} ${n(y + rr * 0.4)} Q${n(x)} ${n(y - rr * 0.2)} ${n(x + rr * 0.4)} ${n(y + rr * 0.4)}" stroke="#4f8a2c" stroke-width="1" fill="none"/>`,
  broccoli: (x, y, rr) => `<path d="M${n(x - 3)} ${n(y + rr)} L${n(x - 2)} ${n(y)} L${n(x + 2)} ${n(y)} L${n(x + 3)} ${n(y + rr)} Z" fill="#8fbf5a"/><circle cx="${n(x - rr * 0.5)}" cy="${n(y - 2)}" r="${n(rr * 0.6)}" fill="#3f7a32" stroke="#22501c" stroke-width="1"/><circle cx="${n(x + rr * 0.5)}" cy="${n(y - 2)}" r="${n(rr * 0.6)}" fill="#3f7a32" stroke="#22501c" stroke-width="1"/><circle cx="${n(x)}" cy="${n(y - rr * 0.6)}" r="${n(rr * 0.65)}" fill="#4a8a3a" stroke="#22501c" stroke-width="1"/>`,
  cauli: (x, y, rr) => `<path d="M${n(x - rr * 1.3)} ${n(y + rr * 0.3)} Q${n(x)} ${n(y + rr * 1.3)} ${n(x + rr * 1.3)} ${n(y + rr * 0.3)} L${n(x)} ${n(y)} Z" fill="#6aa84f" stroke="#3f7a32" stroke-width="1"/><circle cx="${n(x - rr * 0.45)}" cy="${n(y)}" r="${n(rr * 0.55)}" fill="#f4eedc" stroke="#b9ad8a" stroke-width="1"/><circle cx="${n(x + rr * 0.45)}" cy="${n(y)}" r="${n(rr * 0.55)}" fill="#f4eedc" stroke="#b9ad8a" stroke-width="1"/><circle cx="${n(x)}" cy="${n(y - rr * 0.4)}" r="${n(rr * 0.6)}" fill="#f8f3e4" stroke="#b9ad8a" stroke-width="1"/>`,
  cucumber: (x, y, rr) => `<rect x="${n(x - rr * 2.2)}" y="${n(y - rr * 0.5)}" width="${n(rr * 4.4)}" height="${n(rr)}" rx="${n(rr * 0.5)}" transform="rotate(${n(r(-20, 20))} ${n(x)} ${n(y)})" fill="#3f7a32" stroke="#22501c" stroke-width="1.2"/>`,
  grapes: (x, y, rr) => { let g = ''; for (let i = 0; i < 9; i++) g += `<circle cx="${n(x + r(-rr, rr))}" cy="${n(y + r(-rr * 0.6, rr * 0.8))}" r="${n(rr * 0.38)}" fill="${pick(['#6a3f8a', '#7a4f9a', '#5a2f7a'])}" stroke="#3a1a50" stroke-width="0.8"/>`; return g; },
};
// a slatted crate seen from the front, heaped with produce. y is the bottom of the crate.
function crate(x, y, w, h, kind, rr, opts = {}) {
  const rim = y - h;
  let heap = '';
  const rows = opts.rows ?? 3;
  for (let row = 0; row < rows; row++) {
    const yy = rim + 2 - row * rr * 1.1 + (row ? 0 : rr * 0.4);
    const inset = row * rr * 0.6;
    for (let xx = x - w / 2 + rr + inset + r(-2, 2); xx < x + w / 2 - rr - inset + 2; xx += rr * 1.75 + r(-1, 2)) {
      heap += FRUIT[kind](xx + r(-2, 2), yy + r(-2, 2), rr * r(0.88, 1.08));
    }
  }
  const wood = opts.wood || '#c99a64', dark = opts.dark || '#7a5530';
  let front = `<rect x="${n(x - w / 2)}" y="${n(rim)}" width="${w}" height="${h}" fill="${wood}" stroke="${dark}" stroke-width="1.8"/>`;
  for (let i = 1; i < 3; i++) front += `<path d="M${n(x - w / 2)} ${n(rim + (h * i) / 3)} H${n(x + w / 2)}" stroke="${dark}" stroke-width="1.4"/>`;
  front += `<rect x="${n(x - w / 2)}" y="${n(rim)}" width="6" height="${h}" fill="${dark}" opacity="0.35"/><rect x="${n(x + w / 2 - 6)}" y="${n(rim)}" width="6" height="${h}" fill="${dark}" opacity="0.35"/>`;
  if (h > 24) front += `<rect x="${n(x - 9)}" y="${n(rim + 4)}" width="18" height="5" rx="2.5" fill="#3a2a1a" opacity="0.7"/>`;
  return opts.split ? { heap, front } : heap + front;
}

// ================================================================
// PROPS — fish
// ================================================================
function mackerel(x, y, s, rot) {
  return `<g transform="${tr(x, y, s, rot)}"><path d="M-30 0 L-42 -10 L-40 0 L-42 10 Z" fill="#3d6a80" stroke="#22394a" stroke-width="1.2"/>` +
    `<path d="M-32 0 C-20 -12 20 -13 34 0 C20 11 -20 10 -32 0 Z" fill="#dfe8ec" stroke="#4a6a7a" stroke-width="1.4"/>` +
    `<path d="M-30 -2 C-18 -12 18 -12 32 -2 L30 -4 C16 -11 -16 -10 -30 -2 Z" fill="#2f6a6a"/>` +
    `<path d="M-20 -7 l4 4 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 4" stroke="#1d3d33" stroke-width="1.2" fill="none"/>` +
    `<circle cx="26" cy="-1" r="2.4" fill="#fff" stroke="#22394a" stroke-width="0.8"/><circle cx="26.4" cy="-1" r="1.1" fill="#111"/></g>`;
}
function haringFillet(x, y, s, rot) {
  // decoy-free: haring is the stall's own goods, cut and flat (not a hidden object here)
  return `<g transform="${tr(x, y, s, rot)}"><path d="M-22 0 Q-10 -8 18 -5 L26 -9 L24 0 L26 9 L18 5 Q-10 8 -22 0 Z" fill="#c9d3d8" stroke="#6c7a82" stroke-width="1.2"/>` +
    `<path d="M-20 -1 Q-6 -6 18 -4" stroke="#5a6a74" stroke-width="2.4" fill="none" opacity="0.7"/>` +
    `<circle cx="-6" cy="2" r="1.2" fill="#f4f1e6"/><circle cx="2" cy="3" r="1.2" fill="#f4f1e6"/><circle cx="-12" cy="3" r="1" fill="#f4f1e6"/></g>`;
}
function salmon(x, y, s, rot) {
  return `<g transform="${tr(x, y, s, rot)}"><path d="M-26 -8 Q0 -12 26 -6 L24 8 Q0 12 -26 8 Z" fill="#f29a72" stroke="#b85a3a" stroke-width="1.4"/>` +
    `<path d="M-18 -8 Q-14 0 -18 8 M-8 -10 Q-4 0 -8 10 M2 -10 Q6 0 2 10 M12 -9 Q16 0 12 9" stroke="#fde0d0" stroke-width="1.4" fill="none"/></g>`;
}
function shrimpPile(x, y, w) {
  let g = '';
  for (let i = 0; i < w / 4; i++) g += `<path d="M${n(x - w / 2 + r(0, w))} ${n(y + r(-6, 2))} q4 -5 8 0 q-2 4 -6 3" fill="#f6a08a" stroke="#c0604a" stroke-width="0.8"/>`;
  return g;
}
function flagPick(x, y, rot = 0) {
  return `<g transform="${tr(x, y, 1, rot)}"><line x1="0" y1="0" x2="0" y2="-14" stroke="#d9c4a0" stroke-width="1"/><path d="M0 -14 h8 v2 h-8 Z" fill="#c8372d"/><path d="M0 -12 h8 v2 h-8 Z" fill="#fff"/><path d="M0 -10 h8 v2 h-8 Z" fill="#24476b"/></g>`;
}


// ================================================================
// PROPS — antiques & bric-à-brac (brass, silver, leather, wood, porcelain)
// ================================================================
const ANT = {
  teapot: (x, y, s, col = '#f4f1e8', dark = '#7a8a9a', deco = '#2f5a9a') => `<g transform="${tr(x, y, s)}">${shadow(2, 0, 22, 3, 0.18)}<path d="M-16 0 Q-22 -18 -10 -26 L10 -26 Q22 -18 16 0 Z" fill="${col}" stroke="${dark}" stroke-width="1.6"/><path d="M16 -16 Q28 -18 30 -28 L26 -28 Q24 -20 16 -20" fill="${col}" stroke="${dark}" stroke-width="1.4"/><path d="M-16 -20 Q-28 -20 -26 -10 Q-24 -4 -16 -6" fill="none" stroke="${dark}" stroke-width="3"/><path d="M-10 -26 Q0 -34 10 -26 Z" fill="${col}" stroke="${dark}" stroke-width="1.4"/><circle cx="0" cy="-32" r="2.6" fill="${col}" stroke="${dark}" stroke-width="1.2"/><path d="M-10 -12 q5 -5 10 0 q5 5 10 0" stroke="${deco}" stroke-width="1.8" fill="none"/></g>`,
  cup: (x, y, s, col = '#f4f1e8', deco = '#2f5a9a') => `<g transform="${tr(x, y, s)}"><ellipse cx="0" cy="0" rx="16" ry="4" fill="${col}" stroke="#8a95a0" stroke-width="1.2"/><path d="M-9 -2 L-8 -14 L8 -14 L9 -2 Z" fill="${col}" stroke="#8a95a0" stroke-width="1.2"/><path d="M8 -12 q7 0 6 5 q-1 4 -6 3" fill="none" stroke="#8a95a0" stroke-width="1.6"/><path d="M-6 -9 h12" stroke="${deco}" stroke-width="1.6"/></g>`,
  candlestick: (x, y, s) => `<g transform="${tr(x, y, s)}"><ellipse cx="0" cy="0" rx="10" ry="3" fill="url(#${ID}-brass)" stroke="#7a5a18" stroke-width="1.2"/><path d="M-3 -2 L-2 -30 L2 -30 L3 -2 Z" fill="url(#${ID}-brass)" stroke="#7a5a18" stroke-width="1.2"/><ellipse cx="0" cy="-16" rx="4" ry="2" fill="#c9a046" stroke="#7a5a18" stroke-width="1"/><ellipse cx="0" cy="-31" rx="6" ry="2" fill="url(#${ID}-brass)" stroke="#7a5a18" stroke-width="1"/><rect x="-2.5" y="-44" width="5" height="13" fill="#f4eedc" stroke="#b9ad8a" stroke-width="0.8"/></g>`,
  kettle: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(2, 0, 22, 3, 0.18)}<path d="M-18 0 Q-22 -20 0 -24 Q22 -20 18 0 Z" fill="#c8693c" stroke="#7a3a1a" stroke-width="1.6"/><path d="M18 -10 L32 -22 L30 -14 L20 -4" fill="#c8693c" stroke="#7a3a1a" stroke-width="1.2"/><path d="M-12 -22 Q0 -40 12 -22" fill="none" stroke="#5a3a1a" stroke-width="3"/><ellipse cx="-8" cy="-14" rx="5" ry="3" fill="#f6c09a" opacity="0.5"/></g>`,
  bottle: (x, y, s, col) => `<g transform="${tr(x, y, s)}"><path d="M-8 0 L-8 -22 Q-8 -28 -3 -30 L-3 -38 L3 -38 L3 -30 Q8 -28 8 -22 L8 0 Z" fill="${col}" stroke="#00000055" stroke-width="1.2" opacity="0.85"/><path d="M-5 -24 V-4" stroke="#fff" stroke-width="1.6" opacity="0.5"/></g>`,
  vase: (x, y, s, col, dark) => `<g transform="${tr(x, y, s)}"><path d="M-8 0 Q-16 -14 -8 -26 L-6 -34 L6 -34 L8 -26 Q16 -14 8 0 Z" fill="${col}" stroke="${dark}" stroke-width="1.4"/><path d="M-9 -16 q9 -6 18 0" stroke="#ffffff" stroke-width="1.4" fill="none" opacity="0.6"/></g>`,
  plate: (x, y, rr, rot = 0) => {
    let petals = '';
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; petals += `<ellipse cx="${n(Math.cos(a) * rr * 0.3)}" cy="${n(Math.sin(a) * rr * 0.3)}" rx="${n(rr * 0.17)}" ry="${n(rr * 0.11)}" transform="rotate(${n((a * 180) / Math.PI)} ${n(Math.cos(a) * rr * 0.3)} ${n(Math.sin(a) * rr * 0.3)})" fill="#2f5a9a"/>`; }
    return `<g transform="${tr(x, y, 1, rot)}"><circle r="${rr}" fill="#f6f4ee" stroke="#6a7f9a" stroke-width="1.4"/><circle r="${n(rr * 0.72)}" fill="none" stroke="#2f5a9a" stroke-width="1.2"/>${petals}<circle r="${n(rr * 0.12)}" fill="#2f5a9a"/><circle r="${n(rr * 0.88)}" fill="none" stroke="#2f5a9a" stroke-width="0.8" stroke-dasharray="2 3"/></g>`;
  },
  frame: (x, y, w, h, pic, rot = 0) => `<g transform="${tr(x, y, 1, rot)}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#${ID}-brass)" stroke="#6a4a14" stroke-width="1.4"/><rect x="${-w / 2 + 4}" y="${-h / 2 + 4}" width="${w - 8}" height="${h - 8}" fill="${pic}"/><path d="M${-w / 2 + 4} ${h / 2 - 8} Q0 ${-h / 4} ${w / 2 - 4} ${h / 2 - 10}" stroke="#ffffff55" stroke-width="2" fill="none"/></g>`,
  book: (x, y, w, h, col, rot = 0) => `<g transform="${tr(x, y, 1, rot)}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="1.5" fill="${col}" stroke="#00000066" stroke-width="1.2"/><path d="M${-w / 2 + 3} ${-h / 2 + 3} V${h / 2 - 3}" stroke="#e0b25a" stroke-width="1"/><rect x="${-w / 2 + 6}" y="-2" width="${w - 12}" height="3" fill="#e0b25a" opacity="0.8"/></g>`,
  windmill: (x, y, s) => `<g transform="${tr(x, y, s)}"><path d="M-8 0 L-5 -22 L5 -22 L8 0 Z" fill="#7a5530" stroke="#3e2a18" stroke-width="1.2"/><path d="M-6 -22 L0 -30 L6 -22 Z" fill="#3e2a18"/><path d="M0 -24 L-16 -40 M0 -24 L16 -8 M0 -24 L-16 -8 M0 -24 L16 -40" stroke="#f3ead6" stroke-width="3"/><circle cx="0" cy="-24" r="2" fill="#3e2a18"/></g>`,
  dog: (x, y, s) => `<g transform="${tr(x, y, s)}"><path d="M-10 0 L-10 -14 Q-10 -20 -4 -20 L6 -20 Q10 -28 14 -24 L14 -14 L10 -12 L10 0 Z" fill="#f4f1e8" stroke="#8a95a0" stroke-width="1.2"/><circle cx="-4" cy="-12" r="3" fill="#c8693c"/><circle cx="11" cy="-20" r="1" fill="#222"/></g>`,
  tin: (x, y, w, h, col, rot = 0) => `<g transform="${tr(x, y, 1, rot)}"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="2" fill="${col}" stroke="#00000066" stroke-width="1.2"/><rect x="${-w / 2 - 1}" y="${-h - 2}" width="${w + 2}" height="5" rx="1.5" fill="${col}" stroke="#00000066" stroke-width="1"/><rect x="${-w / 2 + 3}" y="${-h + 3}" width="${w - 6}" height="${Math.max(2, h - 7)}" fill="#f3ead6" opacity="0.6"/></g>`,
  fork: (x, y, s, rot) => `<g transform="${tr(x, y, s, rot)}"><rect x="-22" y="-2" width="24" height="4" rx="2" fill="url(#${ID}-silver)" stroke="#6c737a" stroke-width="0.8"/><path d="M2 -4 L12 -4 M2 -1.3 L12 -1.3 M2 1.3 L12 1.3 M2 4 L12 4 M2 -4 V4" stroke="#8d979f" stroke-width="1.2"/></g>`,
  knife: (x, y, s, rot) => `<g transform="${tr(x, y, s, rot)}"><rect x="-22" y="-2" width="18" height="4" rx="2" fill="url(#${ID}-silver)" stroke="#6c737a" stroke-width="0.8"/><path d="M-4 -2.4 L16 -2.4 Q19 0 16 2.4 L-4 2.4 Z" fill="#e4e8ec" stroke="#6c737a" stroke-width="0.8"/></g>`,
  cakeServer: (x, y, s, rot) => `<g transform="${tr(x, y, s, rot)}"><rect x="-26" y="-2.5" width="20" height="5" rx="2.5" fill="#efe6d0" stroke="#8a7c62" stroke-width="1"/><path d="M-6 -2 L4 -2 L20 -8 L22 8 L4 2 L-6 2 Z" fill="url(#${ID}-silver)" stroke="#6c737a" stroke-width="1"/><path d="M8 -1 l8 -3 M8 2 l8 2" stroke="#8d979f" stroke-width="0.8"/></g>`,
  domino: (x, y, rot) => `<g transform="${tr(x, y, 1, rot)}"><rect x="-5" y="-9" width="10" height="18" rx="1.5" fill="#2b2b2b" stroke="#111" stroke-width="0.8"/><path d="M-4 0 H4" stroke="#ddd" stroke-width="0.8"/><circle cx="0" cy="-4.5" r="1.1" fill="#fff"/><circle cx="-2" cy="4" r="1.1" fill="#fff"/><circle cx="2" cy="6" r="1.1" fill="#fff"/></g>`,
  thimble: (x, y) => `<path d="M${n(x - 4)} ${n(y)} L${n(x - 3.4)} ${n(y - 7)} Q${n(x)} ${n(y - 10)} ${n(x + 3.4)} ${n(y - 7)} L${n(x + 4)} ${n(y)} Z" fill="url(#${ID}-brass)" stroke="#7a5a18" stroke-width="0.8"/>`,
  bead: (x, y, col) => `<circle cx="${n(x)}" cy="${n(y)}" r="2.4" fill="${col}" stroke="#00000055" stroke-width="0.6"/>`,
  button: (x, y, rr, col) => `<circle cx="${n(x)}" cy="${n(y)}" r="${rr}" fill="${col}" stroke="#00000066" stroke-width="0.8"/><circle cx="${n(x - rr * 0.3)}" cy="${n(y)}" r="0.7" fill="#00000088"/><circle cx="${n(x + rr * 0.3)}" cy="${n(y)}" r="0.7" fill="#00000088"/>`,
  brooch: (x, y) => `<g transform="${tr(x, y)}"><ellipse rx="6" ry="4.5" fill="url(#${ID}-brass)" stroke="#7a5a18" stroke-width="1"/><ellipse rx="3" ry="2.2" fill="#2f6a9a"/></g>`,
  magnifier: (x, y, s, rot) => `<g transform="${tr(x, y, s, rot)}"><rect x="-30" y="-3" width="18" height="6" rx="3" fill="#5a3a1a"/><circle cx="0" cy="0" r="12" fill="#cfe6ef" fill-opacity="0.5" stroke="url(#${ID}-brass)" stroke-width="3.4"/></g>`,
  camera: (x, y, s) => `<g transform="${tr(x, y, s)}"><rect x="-18" y="-22" width="36" height="22" rx="3" fill="#2b2b2b" stroke="#111" stroke-width="1.2"/><rect x="-18" y="-16" width="36" height="10" fill="#8a6a4a"/><circle cx="0" cy="-11" r="8" fill="#3a3a3a" stroke="url(#${ID}-silver)" stroke-width="2.4"/><circle cx="0" cy="-11" r="3.4" fill="#5a7a9a"/><rect x="8" y="-26" width="7" height="4" fill="#b9c1c8"/></g>`,
};
function skates(x, y, s, rot) {
  // old Frisian wooden ice skates with curled blade tips
  return `<g transform="${tr(x, y, s, rot)}"><path d="M-30 0 L24 0 Q34 0 34 -10 Q34 -16 28 -14" fill="none" stroke="url(#${ID}-silver)" stroke-width="3"/>` +
    `<rect x="-28" y="-10" width="50" height="8" rx="3" fill="#a8784a" stroke="#5a3a1a" stroke-width="1.2"/><path d="M-20 -10 q-4 -10 6 -12 M10 -10 q4 -10 -6 -12" stroke="#6b3a1a" stroke-width="2" fill="none"/></g>`;
}
function birdcage(x, y, s) {
  let g = `<g transform="${tr(x, y, s)}"><path d="M0 -50 V-44" stroke="#5a4a2a" stroke-width="1.6"/><circle cx="0" cy="-52" r="3" fill="none" stroke="#5a4a2a" stroke-width="1.6"/>`;
  g += `<path d="M-20 0 V-26 Q-20 -44 0 -44 Q20 -44 20 -26 V0 Z" fill="#00000010" stroke="url(#${ID}-brass)" stroke-width="2"/>`;
  for (let i = -14; i <= 14; i += 7) g += `<path d="M${i} 0 V-30 Q${i * 0.6} -42 0 -44" stroke="url(#${ID}-brass)" stroke-width="1.2" fill="none"/>`;
  g += `<rect x="-22" y="-2" width="44" height="5" rx="1.5" fill="#8a6620"/><path d="M-12 -14 H12" stroke="#8a6620" stroke-width="1.4"/></g>`;
  return g;
}
function mirror(x, y, rr) {
  return `<circle cx="${x}" cy="${y}" r="${rr + 5}" fill="url(#${ID}-brass)" stroke="#6a4a14" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${rr}" fill="#cde6f0" stroke="#8a6620" stroke-width="1"/><path d="M${x - rr * 0.5} ${y + rr * 0.2} L${x + rr * 0.1} ${y - rr * 0.6} M${x - rr * 0.2} ${y + rr * 0.5} L${x + rr * 0.5} ${y - rr * 0.3}" stroke="#ffffff" stroke-width="2.4" opacity="0.7"/>`;
}
function suitcase(x, y, w, h, col) {
  return `<g transform="${tr(x, y)}">${shadow(4, 0, w / 2 + 4, 4, 0.22)}<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="5" fill="${col}" stroke="#3a2a1a" stroke-width="1.8"/><path d="M${-w / 2 + 10} ${-h} V0 M${w / 2 - 10} ${-h} V0" stroke="#5a3a1a" stroke-width="4"/><path d="M-10 ${-h} Q-10 ${-h - 10} 0 ${-h - 10} Q10 ${-h - 10} 10 ${-h}" fill="none" stroke="#3a2a1a" stroke-width="3"/><circle cx="${-w / 2 + 6}" cy="${-h + 6}" r="2" fill="url(#${ID}-brass)"/><circle cx="${w / 2 - 6}" cy="${-h + 6}" r="2" fill="url(#${ID}-brass)"/></g>`;
}
function records(x, y) {
  let g = `<g transform="${tr(x, y)}">${shadow(4, 0, 44, 4, 0.22)}`;
  const cols = ['#c8372d', '#2f6fa8', '#f2c14e', '#3f8a4a', '#2b2b2b', '#e9cfc0', '#8e4fb8'];
  for (let i = 0; i < 9; i++) g += `<rect x="${-34 + i * 7}" y="${-52 + (i % 3) * 2}" width="18" height="40" rx="1" transform="rotate(${-8 + i * 2} ${-26 + i * 7} -12)" fill="${cols[i % cols.length]}" stroke="#00000066" stroke-width="1"/>`;
  g += `<rect x="-40" y="-30" width="80" height="30" fill="#c99a64" stroke="#7a5530" stroke-width="1.6"/><path d="M-40 -15 H40" stroke="#7a5530" stroke-width="1.2"/>`;
  return g + `</g>`;
}
function gramophone(x, y, s) {
  return `<g transform="${tr(x, y, s)}">${shadow(4, 0, 34, 5, 0.22)}<rect x="-28" y="-24" width="56" height="24" rx="2" fill="#8a5a34" stroke="#4e3620" stroke-width="1.6"/><rect x="-22" y="-19" width="44" height="14" fill="#6b4a2c"/>` +
    `<path d="M10 -24 L14 -50" stroke="url(#${ID}-brass)" stroke-width="4"/><path d="M12 -48 Q8 -60 -6 -86 Q30 -96 44 -70 Q26 -60 16 -50 Z" fill="url(#${ID}-brass)" stroke="#6a4a14" stroke-width="1.6"/><path d="M-6 -86 Q18 -84 44 -70" stroke="#6a4a14" stroke-width="1" fill="none"/></g>`;
}

// ================================================================
// PROPS — street: cart, bikes, pigeons, bags
// ================================================================
function wheelSpoked(x, y, rr, col = '#2b2b2b', tyre = 4) {
  let d = '';
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; d += `M${n(x)} ${n(y)} L${n(x + Math.cos(a) * rr)} ${n(y + Math.sin(a) * rr)}`; }
  return `<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="${col}" stroke-width="${tyre}"/><circle cx="${x}" cy="${y}" r="${rr - tyre}" fill="none" stroke="#b9c1c8" stroke-width="1.4"/><path d="${d}" stroke="#9aa3aa" stroke-width="0.8"/><circle cx="${x}" cy="${y}" r="4" fill="#b9c1c8" stroke="#555" stroke-width="1"/>`;
}
// a Dutch "omafiets": upright black bike with mudguards, chain guard, rear rack. No bell!
function bike(x, y, s, frame = '#1f2326', flip = 1) {
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s * flip)} ${n(s)})">`;
  g += shadow(0, 70, 110, 8, 0.22);
  g += wheelSpoked(-62, 30, 40) + wheelSpoked(62, 30, 40);
  g += `<path d="M-104 30 A42 42 0 0 1 -30 0" fill="none" stroke="${frame}" stroke-width="5"/><path d="M20 4 A42 42 0 0 1 104 30" fill="none" stroke="${frame}" stroke-width="5"/>`;
  g += `<path d="M-62 30 L-14 30 L-26 -26 M-62 30 L-26 -26 M-14 30 L44 -26 L52 -6 L62 30 M-26 -26 L44 -26" fill="none" stroke="${frame}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<path d="M-40 18 L-6 18 Q2 24 -6 36 L-40 36 Z" fill="${frame}" opacity="0.9"/>`;
  g += `<circle cx="-14" cy="30" r="9" fill="none" stroke="#555" stroke-width="2"/>`;
  g += `<path d="M-30 -26 L-34 -36" stroke="#888" stroke-width="3"/><path d="M-50 -40 Q-34 -46 -20 -40 Q-24 -32 -34 -34 Q-46 -33 -50 -40 Z" fill="#6b4a2c" stroke="#3e2a18" stroke-width="1.4"/>`;
  g += `<path d="M-50 -14 L-96 -14 M-60 -14 L-62 30 M-90 -14 L-62 30" stroke="#555" stroke-width="2.4" fill="none"/>`;
  g += `<path d="M44 -26 L40 -48 Q54 -54 66 -46" fill="none" stroke="${frame}" stroke-width="4.4" stroke-linecap="round"/><path d="M40 -48 Q28 -52 22 -44" fill="none" stroke="${frame}" stroke-width="4.4" stroke-linecap="round"/>`;
  g += `<rect x="62" y="-50" width="12" height="7" rx="3" fill="#3e2a18"/><rect x="14" y="-48" width="12" height="7" rx="3" fill="#3e2a18"/>`;
  g += `<path d="M52 -14 l10 -4 l2 8 l-10 2 Z" fill="#c9ccd0" stroke="#555" stroke-width="1"/>`;
  return g + `</g>`;
}
function pigeon(x, y, s, flip = 1, peck = false) {
  // standing side-on, facing right: plump grey body, two black wing bars, a shimmering neck
  let g = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s * flip)} ${n(s)})">`;
  g += shadow(0, 1, 17, 3, 0.25);
  g += `<path d="M-2 -6 L-3 0 M4 -6 L5 0" stroke="#d9707a" stroke-width="2.2" stroke-linecap="round"/>`;
  g += `<path d="M-14 -14 L-30 -6 L-28 -2 L-12 -8 Z" fill="#4f5a66" stroke="#3a424c" stroke-width="1"/>`;
  g += `<path d="M-16 -12 C-16 -24 2 -28 10 -20 C14 -14 12 -6 4 -5 C-6 -4 -14 -6 -16 -12 Z" fill="#a3aebb" stroke="#5c6672" stroke-width="1.2"/>`;
  g += `<path d="M-15 -13 C-10 -21 0 -21 4 -15 C-2 -11 -10 -10 -15 -13 Z" fill="#8994a2"/><path d="M-9 -16 l7 2 M-11 -13 l7 2" stroke="#2f363e" stroke-width="1.6" stroke-linecap="round"/>`;
  if (peck) {
    g += `<path d="M6 -20 Q14 -16 16 -8 L10 -7 Q7 -12 3 -14 Z" fill="#6f8f8a"/><path d="M8 -17 Q12 -14 13 -10" stroke="#9a6aa8" stroke-width="2" opacity="0.7" fill="none"/>`;
    g += `<circle cx="15" cy="-6" r="4.6" fill="#8a96a4" stroke="#5c6672" stroke-width="1"/><path d="M18 -4 L21 1" stroke="#d8b4b4" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="-7.5" r="1" fill="#e0602a"/>`;
  } else {
    g += `<path d="M4 -24 Q6 -30 10 -32 L14 -24 Q12 -18 8 -16 Z" fill="#6f8f8a"/><path d="M6 -26 Q9 -24 11 -20" stroke="#9a6aa8" stroke-width="2" opacity="0.7" fill="none"/>`;
    g += `<circle cx="11" cy="-33" r="5" fill="#8a96a4" stroke="#5c6672" stroke-width="1"/><path d="M15.5 -33 L20 -31.5 L15.5 -30.5 Z" fill="#d8b4b4"/><circle cx="12" cy="-34" r="1" fill="#e0602a"/>`;
  }
  return g + `</g>`;
}
// a shopper seen from behind: coat, legs, grey bun, handbag
function shopper(x, y, s, coat, coatDark, hair = '#c9c4bc') {
  let g = `<g transform="${tr(x, y, s)}">` + shadow(4, 0, 30, 5, 0.25);
  g += `<path d="M-12 0 L-10 -54 M10 0 L9 -54" stroke="#4a3a3a" stroke-width="9" stroke-linecap="round"/>`;
  g += `<path d="M-20 0 Q-20 -6 -10 -6 L-6 -6 L-6 2 Z M20 0 Q20 -6 10 -6 L6 -6 L6 2 Z" fill="#2b2b2b"/>`;
  g += `<path d="M-30 -46 Q-28 -120 -16 -132 L16 -132 Q28 -120 30 -46 Z" fill="${coat}" stroke="${coatDark}" stroke-width="2"/>`;
  g += `<path d="M0 -132 V-48 M-30 -60 H30" stroke="${coatDark}" stroke-width="1.6" opacity="0.6"/>`;
  g += `<path d="M-28 -118 Q-40 -90 -36 -66" stroke="${coat}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M28 -118 Q40 -90 40 -70" stroke="${coat}" stroke-width="11" stroke-linecap="round" fill="none"/>`;
  g += `<circle cx="-36" cy="-62" r="5" fill="#f1c9a5"/><circle cx="40" cy="-66" r="5" fill="#f1c9a5"/>`;
  g += `<rect x="-6" y="-140" width="12" height="10" fill="#f1c9a5"/><circle cx="0" cy="-152" r="15" fill="${hair}" stroke="#8a857c" stroke-width="1.4"/><circle cx="0" cy="-166" r="7" fill="${hair}" stroke="#8a857c" stroke-width="1.4"/>`;
  g += `<path d="M-18 -128 Q-30 -100 -24 -84" stroke="#5a3a1a" stroke-width="2.4" fill="none"/><path d="M-36 -86 L-14 -86 L-12 -62 L-38 -62 Z" fill="#6b3a2a" stroke="#3a1a10" stroke-width="1.6"/>`;
  return g + `</g>`;
}
function bollard(x, y, s) {
  // an "Amsterdammertje": brown-red cast-iron post with three crosses
  return `<g transform="${tr(x, y, s)}">${shadow(4, 0, 16, 4, 0.25)}<path d="M-10 0 L-10 -70 Q-10 -84 0 -86 Q10 -84 10 -70 L10 0 Z" fill="#7a2a1e" stroke="#3e130c" stroke-width="2"/>` +
    `<rect x="-12" y="-12" width="24" height="10" fill="#6a2418" stroke="#3e130c" stroke-width="1.4"/>` +
    `<path d="M-4 -60 l8 8 M4 -60 l-8 8 M-4 -46 l8 8 M4 -46 l-8 8 M-4 -32 l8 8 M4 -32 l-8 8" stroke="#c9a86a" stroke-width="2"/>` +
    `<path d="M-6 -78 V-14" stroke="#ffffff" stroke-width="2" opacity="0.2"/></g>`;
}
function wickerBasket(x, y, w, h) {
  return `<g transform="${tr(x, y)}">${shadow(4, 0, w / 2 + 4, 5, 0.22)}<path d="M${-w / 2} ${-h} Q0 ${-h - h * 1.3} ${w / 2} ${-h}" fill="none" stroke="#8d6434" stroke-width="4"/>` +
    `<path d="M${-w / 2} ${-h} L${w / 2} ${-h} L${w / 2 - 6} 0 L${-w / 2 + 6} 0 Z" fill="url(#${ID}-pt-wicker)" stroke="#6b4a24" stroke-width="1.6"/><rect x="${-w / 2 - 2}" y="${-h - 3}" width="${w + 4}" height="6" rx="3" fill="#b0824a" stroke="#6b4a24" stroke-width="1.2"/></g>`;
}
function toteBag(x, y, w, h, col, rot = 0) {
  return `<g transform="${tr(x, y, 1, rot)}">${shadow(4, 0, w / 2 + 2, 4, 0.2)}<path d="M${-w * 0.3} ${-h} Q${-w * 0.3} ${-h - h * 0.6} 0 ${-h - h * 0.6} Q${w * 0.3} ${-h - h * 0.6} ${w * 0.3} ${-h}" fill="none" stroke="${col}" stroke-width="4"/>` +
    `<path d="M${-w / 2} ${-h} L${w / 2} ${-h} L${w / 2 + 3} 0 L${-w / 2 - 3} 0 Z" fill="${col}" stroke="#00000055" stroke-width="1.4"/></g>`;
}
function trolley(x, y, s) {
  return `<g transform="${tr(x, y, s)}">${shadow(6, 2, 30, 5, 0.22)}<path d="M14 -110 L18 -4" stroke="#2b2b2b" stroke-width="4"/><path d="M8 -112 h14" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M-24 -86 Q-26 -96 -14 -98 L12 -98 Q22 -96 20 -86 L22 -14 Q22 -6 14 -6 L-18 -6 Q-26 -6 -26 -14 Z" fill="url(#${ID}-pt-tartan)" stroke="#1d3d33" stroke-width="1.8"/>` +
    `<path d="M-22 -86 Q0 -80 20 -86" stroke="#1d3d33" stroke-width="1.4" fill="none"/>` + wheelSpoked(-12, -2, 9, '#2b2b2b', 3) + `</g>`;
}


// ================================================================
// ASSEMBLY — the five stalls, left to right
// ================================================================
const VAL = [];      // animated valances (pushed after each stall's awning)
let nod = 0;         // counter for nodding tulip groups
const nodding = (heads) => live(`markt-nod markt-nod-${++nod}`, heads);

// ---------- 1. flower stall ----------
{
  const s = STALLS[0];
  B.push(stallBack(s), stallPosts(s));
  // hanging dried bunches on the back rail
  B.push(`<path d="M${s.x0 + 14} 522 H${s.x1 - 14}" stroke="#6b4a2c" stroke-width="3"/>`);
  [[40, '#d9a04a'], [74, '#b84a72'], [108, '#e8d27a'], [142, '#8e4fb8']].forEach(([x, c]) => {
    B.push(`<g transform="${tr(x, 522)}"><path d="M0 0 V8" stroke="#6b4a2c" stroke-width="1.4"/><path d="M-3 8 L3 8 L2 26 L-2 26 Z" fill="#8a6a3a"/>` +
      Array.from({ length: 7 }, () => `<circle cx="${n(r(-7, 7))}" cy="${n(r(28, 40))}" r="${n(r(2.4, 3.6))}" fill="${c}" stroke="#00000030" stroke-width="0.6"/>`).join('') + `</g>`);
  });
  B.push(vendor(246, 552, '#f1c9a5', '#8a5a2a', '#e9e4d8', '#3f8a4a'));
  // two tiers of buckets
  B.push(`<rect x="${s.x0 + 8}" y="598" width="200" height="8" fill="#8a6a46" stroke="#5a3a1a" stroke-width="1.4"/>`);
  B.push(`<rect x="${s.x0 + 8}" y="632" width="240" height="8" fill="#8a6a46" stroke="#5a3a1a" stroke-width="1.4"/>`);
  const tier1 = [[38, TULIP[0]], [80, TULIP[4]], [122, TULIP[5]], [166, TULIP[3]]];
  tier1.forEach(([x, c], i) => { const t = tulipBucket(x, 598, 30, 24, c, 9, 30); B.push(t.stems, i % 2 ? t.heads : nodding(t.heads), t.bucket); });
  const tier2 = [[34, TULIP[1]], [78, TULIP[2]], [124, TULIP[6]], [170, TULIP[3]], [216, TULIP[1]]];
  tier2.forEach(([x, c], i) => { const t = tulipBucket(x, 632, 32, 26, c, 10, 30); B.push(t.stems, i === 1 || i === 4 ? nodding(t.heads) : t.heads, t.bucket); });
  B.push(counter(s, '#9a7148', '#5a3a1a'));
  // on the counter: a roll of wrapping paper, ribbon spools, a half-wrapped bouquet
  B.push(`<rect x="196" y="640" width="70" height="14" rx="7" fill="#f3ead6" stroke="#a89a7a" stroke-width="1.4"/><ellipse cx="266" cy="647" rx="4" ry="7" fill="#d9ccb0" stroke="#a89a7a" stroke-width="1"/>`);
  B.push(`<circle cx="276" cy="648" r="6" fill="#c8372d" stroke="#7a1a14" stroke-width="1"/><circle cx="288" cy="649" r="5" fill="#f2c14e" stroke="#a8821a" stroke-width="1"/>`);
  B.push(bouquet(256, 676, 0.9, 80, [TULIP[0], TULIP[1], TULIP[3]]));
  // the florist's bench clutter: cut stems, a twine spool, rubber bands, a sachet of flower food
  for (let i = 0; i < 9; i++) { const x = r(30, 180); B.push(`<path d="M${n(x)} 652 l${n(r(10, 22))} ${n(r(-3, 1))}" stroke="#5a9a3c" stroke-width="2.2" stroke-linecap="round"/>`); }
  B.push(`<g transform="${tr(150, 648)}"><rect x="-8" y="-8" width="16" height="12" rx="2" fill="#c9a66b" stroke="#80643a" stroke-width="1.2"/><ellipse cx="0" cy="-8" rx="8" ry="2.4" fill="#d9bd86" stroke="#80643a" stroke-width="1"/><path d="M-8 -3 h16 M-8 0 h16" stroke="#a8885a" stroke-width="0.8"/></g>`);
  [[64, '#c8372d'], [74, '#f2c14e'], [128, '#3f8a4a']].forEach(([x, c]) => B.push(`<ellipse cx="${x}" cy="651" rx="6" ry="3" fill="none" stroke="${c}" stroke-width="1.6"/>`));
  B.push(`<rect x="36" y="642" width="16" height="11" rx="1.5" fill="#fffdf4" stroke="#7a6a52" stroke-width="1"/><path d="M40 646 h8" stroke="#3f8a3c" stroke-width="1.6"/>`);
  B.push(grassSkirt(s.x0 - 2, s.x1 + 2, COUNTER + 11, SKIRT_BOT));
  B.push(priceCard(70, 690, '€4,99', -6), priceCard(210, 700, '€3,50', 4));
  const aw = awning(s); B.push(aw.awn); VAL.push(aw.val);
}

// ---------- 2. cheese stall ----------
{
  const s = STALLS[1];
  B.push(stallBack(s), stallPosts(s));
  B.push(vendor(528, 548, '#f3d2b8', '#e8d27a', '#ffffff', '#2f6fa8', `<path d="M-15 -14 Q-15 -28 0 -28 Q15 -28 15 -14 Z" fill="#ffffff" stroke="#c9ccd0" stroke-width="1.2"/>`));
  // back shelves stacked with wheels
  [566, 616].forEach((y) => B.push(`<rect x="${s.x0 + 8}" y="${y}" width="160" height="7" fill="#9a7148" stroke="#5a3a1a" stroke-width="1.4"/>`));
  const RIND = [['#f2c14e', '#b8861c'], ['#e8a23a', '#a66a14'], ['#2b2b2b', '#111111'], ['#7fa04a', '#4f6a2a'], ['#c9873a', '#7a4a14']];
  [[356, 566], [408, 566], [460, 566], [356, 616], [408, 616], [460, 616]].forEach(([x, y], i) => {
    const [a, d] = RIND[i % RIND.length];
    B.push(wheel(x, y, 48, 18, a, d), wheel(x, y - 17, 46, 17, RIND[(i + 2) % 5][0], RIND[(i + 2) % 5][1]));
  });
  B.push(`<rect x="560" y="520" width="30" height="16" rx="2" fill="#fff8e6" stroke="#b8861c" stroke-width="1.2"/>` + tinyText(575, 531, 'KAAS', 8, '#2f6fa8'));
  // on the counter: a stack of big wheels, a cut wheel, wedges, baby edams, a tasting board
  B.push(wheel(366, COUNTER, 70, 22, '#f2c14e', '#b8861c'), wheel(366, COUNTER - 21, 66, 21, '#e8a23a', '#a66a14'), wheel(366, COUNTER - 41, 62, 20, '#f2c14e', '#b8861c'));
  // cut wheel: rind on the left, pale inside face on the right
  B.push(wheel(450, COUNTER, 76, 26, '#e8a23a', '#a66a14', false) + `<path d="M450 ${COUNTER - 26} L488 ${COUNTER - 19} L488 ${COUNTER - 6} L450 ${COUNTER} Z" fill="#f9e3a0" stroke="#c99a3a" stroke-width="1.4"/><circle cx="466" cy="${COUNTER - 12}" r="2" fill="#e9c66a"/><circle cx="476" cy="${COUNTER - 16}" r="1.4" fill="#e9c66a"/>`);
  B.push(wedge(418, COUNTER - 30, 0.8, 0), wedge(500, COUNTER - 4, 0.9, -4), wedge(522, COUNTER - 4, 0.8, 6, '#2b2b2b', -1));
  [[548, 646, 9], [566, 646, 9], [584, 646, 8.5], [557, 631, 9], [575, 631, 8.5], [566, 617, 8.5]].forEach(([x, y, rr]) => B.push(edam(x, y, rr)));
  // tasting board with cubes and toothpicks
  B.push(`<rect x="404" y="${COUNTER - 7}" width="40" height="7" rx="2" fill="#c99a64" stroke="#7a5530" stroke-width="1.2"/>`);
  for (let i = 0; i < 6; i++) B.push(`<rect x="${408 + i * 6}" y="${COUNTER - 13 + (i % 2) * 2}" width="5" height="5" fill="#f9e3a0" stroke="#c99a3a" stroke-width="0.8"/><line x1="${410 + i * 6}" y1="${COUNTER - 12}" x2="${411 + i * 6}" y2="${COUNTER - 19}" stroke="#d9c4a0" stroke-width="0.8"/>`);
  B.push(cheeseKnife(518, COUNTER - 20, 0.7, -10));
  B.push(counter(s, '#b0814f', '#6b4a2c'));
  // skirt: Delft-blue tiles
  {
    let g = `<rect x="${s.x0 - 2}" y="${COUNTER + 11}" width="${s.x1 - s.x0 + 4}" height="${SKIRT_BOT - COUNTER - 11}" fill="#f4f8fb" stroke="#2f5a9a" stroke-width="1.6"/>`;
    for (let x = s.x0; x < s.x1 - 4; x += 28) for (let y = COUNTER + 13; y < SKIRT_BOT - 6; y += 28) {
      g += `<rect x="${x + 1}" y="${y}" width="26" height="26" fill="none" stroke="#9fb4cc" stroke-width="1"/><circle cx="${x + 14}" cy="${y + 13}" r="5" fill="none" stroke="#2f5a9a" stroke-width="1.4"/><path d="M${x + 4} ${y + 3} l3 3 M${x + 24} ${y + 3} l-3 3 M${x + 4} ${y + 23} l3 -3 M${x + 24} ${y + 23} l-3 -3" stroke="#2f5a9a" stroke-width="1.2"/>`;
    }
    B.push(g);
  }
  B.push(priceCard(400, 600, '€12,50', -4, '#fff8e6'), priceCard(560, 604, '€8,95', 6, '#fff8e6'));
  const aw = awning(s); B.push(aw.awn); VAL.push(aw.val);
}

// ---------- 3. fruit & vegetable stall ----------
{
  const s = STALLS[2];
  B.push(stallBack(s), stallPosts(s));
  B.push(vendor(700, 548, '#e0b090', '#3a2a1a', '#3f6a9a', '#3f8a4a'));
  // bananas hanging from the awning bar
  B.push(`<path d="M934 ${AW_BOT} V520" stroke="#6b4a2c" stroke-width="1.6"/>`);
  for (let i = 0; i < 6; i++) B.push(`<path d="M934 520 Q${926 + i * 3} ${540 + i} ${918 + i * 5} ${556 + (i % 2) * 4} Q${922 + i * 5} ${548} ${936} 522 Z" fill="#f6d93a" stroke="#a8901a" stroke-width="1.2"/>`);
  // back shelf of crates
  B.push(`<rect x="${s.x0 + 8}" y="596" width="${s.x1 - s.x0 - 16}" height="7" fill="#9a7148" stroke="#5a3a1a" stroke-width="1.4"/>`);
  [['cauli', 760, 9], ['lettuce', 822, 10], ['broccoli', 880, 9], ['grapes', 936, 9]].forEach(([k, x, rr]) => B.push(crate(x, 596, 56, 18, k, rr, { rows: 2 })));
  // two rows of tilted crates on the counter
  const ROW1 = [['apple', 9], ['plum', 8], ['kiwi', 8], ['cucumber', 6], ['tomato', 9]];
  const ROW2 = [['greenApple', 9.5], ['orange', 9.5], ['sweetPotato', 8], ['lemon', 8], ['yellowPepper', 9]];
  ROW1.forEach(([k, rr], i) => B.push(crate(660 + i * 68, 628, 64, 20, k, rr, { rows: 3 })));
  ROW2.forEach(([k, rr], i) => B.push(crate(660 + i * 68, COUNTER, 66, 24, k, rr, { rows: 3 })));
  B.push(priceCard(668, 606, '€2,49', -8), priceCard(800, 598, '€1,99', 6), priceCard(940, 608, '€0,99', -4));
  B.push(counter(s, '#9a7148', '#5a3a1a'));
  B.push(grassSkirt(s.x0 - 2, s.x1 + 2, COUNTER + 11, SKIRT_BOT));
  const aw = awning(s); B.push(aw.awn); VAL.push(aw.val);
}

// ---------- 4. fish stall ----------
{
  const s = STALLS[3];
  B.push(stallBack(s), stallPosts(s));
  // menu board
  B.push(`<rect x="1004" y="516" width="62" height="62" rx="3" fill="#24323a" stroke="#6b4a2c" stroke-width="3"/>` +
    tinyText(1035, 530, 'HARING', 8, '#ffffff') + tinyText(1035, 544, 'KIBBELING', 7, '#f2c14e') + tinyText(1035, 558, 'MAKREEL', 7, '#ffffff') + tinyText(1035, 571, 'GARNALEN', 6.5, '#f37fa6'));
  B.push(vendor(1112, 550, '#f1c9a5', '#6a6a6a', '#ffffff', '#2f6fa8', `<path d="M-15 -12 L-13 -26 L13 -26 L15 -12 Z" fill="#ffffff" stroke="#c9ccd0" stroke-width="1.2"/>`));
  // fryer and paper roll
  B.push(`<rect x="1160" y="560" width="52" height="40" rx="3" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="1.6"/><rect x="1166" y="552" width="40" height="10" fill="#8d979f"/><path d="M1172 556 h28" stroke="#5c666c" stroke-width="2"/>`);
  B.push(`<rect x="1004" y="586" width="40" height="10" rx="5" fill="#f6f4ee" stroke="#a89a7a" stroke-width="1.2"/>`);
  // the sloping ice bed with fish
  B.push(`<path d="M${s.x0 + 4} 604 L${s.x1 - 4} 604 L${s.x1 + 2} ${COUNTER} L${s.x0 - 2} ${COUNTER} Z" fill="url(#${ID}-ice)" stroke="#9fb4cc" stroke-width="1.6"/>`);
  for (let i = 0; i < 40; i++) B.push(`<rect x="${n(r(s.x0 + 6, s.x1 - 10))}" y="${n(r(606, COUNTER - 6))}" width="${n(r(3, 6))}" height="${n(r(3, 5))}" rx="1" fill="#ffffff" stroke="#c9e2ee" stroke-width="0.6"/>`);
  [[1030, 618, -6], [1080, 616, 4], [1130, 619, -3]].forEach(([x, y, a]) => B.push(mackerel(x, y, 0.62, a)));
  B.push(salmon(1186, 618, 0.7, -4));
  [[1012, 642], [1040, 640], [1068, 643]].forEach(([x, y], i) => B.push(haringFillet(x, y, 0.72, -6 + i * 4)));
  B.push(flagPick(1018, 640, -10), flagPick(1046, 638, 6), flagPick(1072, 641, -4));
  B.push(shrimpPile(1110, 646, 34));
  B.push(`<path d="M1150 646 a7 7 0 0 1 14 0 Z M1168 648 a7 7 0 0 1 14 0 Z" fill="#f6d93a" stroke="#b8a01a" stroke-width="1.2"/>`);
  for (let i = 0; i < 8; i++) B.push(`<circle cx="${n(r(1188, 1214))}" cy="${n(r(638, 650))}" r="3" fill="#4f8a3c"/>`);
  B.push(counter(s, '#d4dadd', '#7b858b'));
  B.push(`<rect x="${s.x0 - 2}" y="${COUNTER + 11}" width="${s.x1 - s.x0 + 4}" height="${SKIRT_BOT - COUNTER - 11}" fill="#f6f8f8" stroke="#8d979f" stroke-width="1.6"/>`);
  for (let x = s.x0; x < s.x1; x += 18) B.push(`<path d="M${x} ${COUNTER + 11} V${SKIRT_BOT}" stroke="#d4dadd" stroke-width="1"/>`);
  B.push(`<rect x="${s.x0 - 2}" y="${COUNTER + 30}" width="${s.x1 - s.x0 + 4}" height="10" fill="#2f6fa8"/>`);
  B.push(priceCard(1100, 600, '€2,75', 4, '#ffffff'));
  const aw = awning(s); B.push(aw.awn); VAL.push(aw.val);
}

// ---------- 5. antiques & bric-à-brac ----------
// The table top is drawn as a real surface (seen a little from above) so small things can lie flat.
const TABLE_BACK = 620, TABLE_FRONT = 666;
{
  const s = STALLS[4];
  B.push(stallBack(s), stallPosts(s));
  // hanging on the back: a mirror, framed prints, plates, skates, a brass bed-warmer
  B.push(mirror(1280, 548, 16));
  B.push(ANT.frame(1326, 540, 34, 42, '#7a9a6a', -3), ANT.frame(1562, 548, 40, 34, '#c98a5a', 2), ANT.frame(1376, 572, 26, 20, '#5a7aa8'));
  B.push(ANT.plate(1514, 528, 12), ANT.plate(1488, 552, 9), ANT.plate(1540, 572, 8));
  B.push(skates(1378, 528, 0.68, -8));
  B.push(`<g transform="${tr(1590, 520, 1, 20)}"><rect x="-2" y="0" width="4" height="40" fill="#6b4a2c"/><circle cx="0" cy="50" r="13" fill="url(#${ID}-brass)" stroke="#6a4a14" stroke-width="1.4"/><circle cx="-3" cy="47" r="4" fill="#fff3c0" opacity="0.6"/></g>`);
  B.push(vendor(1436, 556, '#f1d0b5', '#dcdcdc', '#7a5a8a', '#8a6a46'));
  // table surface
  B.push(`<path d="M${s.x0 - 4} ${TABLE_BACK} L${s.x1 + 4} ${TABLE_BACK} L${s.x1 + 8} ${TABLE_FRONT} L${s.x0 - 8} ${TABLE_FRONT} Z" fill="url(#${ID}-pt-lace)" stroke="#b9ad8a" stroke-width="1.4"/>`);
  B.push(`<path d="M${s.x0 - 4} ${TABLE_BACK} L${s.x1 + 4} ${TABLE_BACK} L${s.x1 + 6} ${TABLE_BACK + 10} L${s.x0 - 6} ${TABLE_BACK + 10} Z" fill="#3a2a1e" opacity="0.08"/>`);
  // back row: the tall pieces stand along the back edge
  B.push(ANT.teapot(1266, TABLE_BACK + 6, 0.85), ANT.candlestick(1292, TABLE_BACK + 4, 0.95), ANT.kettle(1326, TABLE_BACK + 6, 0.8));
  B.push(ANT.vase(1354, TABLE_BACK + 4, 0.95, '#2f5a9a', '#1a3a6a'), ANT.bottle(1374, TABLE_BACK + 4, 0.85, '#3f8a6a'), ANT.bottle(1388, TABLE_BACK + 6, 0.7, '#8a3a6a'));
  B.push(ANT.windmill(1490, TABLE_BACK + 4, 0.85), ANT.dog(1514, TABLE_BACK + 6, 0.85), ANT.vase(1536, TABLE_BACK + 4, 0.8, '#c8693c', '#7a3a1a'));
  B.push(ANT.teapot(1562, TABLE_BACK + 6, 0.7, '#2f5a9a', '#1a3a6a', '#f6f4ee'), ANT.candlestick(1584, TABLE_BACK + 4, 0.8));
  B.push(ANT.book(1412, TABLE_BACK + 2, 30, 8, '#6b3a2a'), ANT.book(1414, TABLE_BACK - 6, 26, 8, '#2f5d4e'), ANT.book(1411, TABLE_BACK - 13, 28, 7, '#8a2a2a'));
  B.push(ANT.camera(1460, TABLE_BACK + 6, 0.75));
  // middle & front: things lying flat
  // a jewellery box with beads and brooches
  B.push(`<g transform="${tr(1288, 650)}"><path d="M-22 -10 L22 -10 L24 8 L-24 8 Z" fill="#6b3a2a" stroke="#3a1a10" stroke-width="1.4"/><path d="M-19 -8 L19 -8 L20 5 L-20 5 Z" fill="#8a1a2a"/><path d="M-22 -10 L-18 -24 L18 -24 L22 -10 Z" fill="#7a4a3a" stroke="#3a1a10" stroke-width="1.4"/><path d="M-14 -20 L14 -20" stroke="url(#${ID}-brass)" stroke-width="1.6"/></g>`);
  B.push(ANT.bead(1274, 644, '#f4f1e8'), ANT.bead(1279, 646, '#f4f1e8'), ANT.bead(1284, 647, '#f4f1e8'), ANT.bead(1289, 647, '#f4f1e8'), ANT.bead(1294, 646, '#f4f1e8'));
  B.push(ANT.brooch(1300, 650), ANT.brooch(1278, 652));
  // a bowl of old buttons
  B.push(`<ellipse cx="1340" cy="652" rx="17" ry="7" fill="#e9e4d8" stroke="#8a95a0" stroke-width="1.2"/>`);
  for (let i = 0; i < 12; i++) B.push(ANT.button(1328 + r(0, 24), 648 + r(-2, 4), r(2.2, 3), pick(['#c8372d', '#2f6fa8', '#f2c14e', '#2b2b2b', '#e9cfc0', '#3f8a4a', '#8a6a46'])));
  // cutlery bundle, a cake server, a magnifying glass, dominoes, thimbles
  B.push(ANT.fork(1376, 650, 0.9, 8), ANT.knife(1380, 656, 0.9, 4), ANT.fork(1384, 661, 0.8, -6), ANT.cakeServer(1412, 640, 0.8, -12));
  B.push(ANT.magnifier(1452, 650, 0.75, 20));
  [[1488, 644, 80], [1500, 648, 70], [1494, 658, 95], [1510, 656, 88]].forEach(([x, y, a]) => B.push(ANT.domino(x, y, a)));
  B.push(ANT.thimble(1528, 650), ANT.thimble(1536, 654), ANT.thimble(1544, 648));
  B.push(ANT.cup(1566, 656, 0.75, '#f6f4ee', '#3f8a4a'));
  B.push(ANT.tin(1586, 662, 14, 10, '#2f6fa8'));
  // a lace cloth hanging down as the skirt, scalloped hem
  {
    let hem = `M${s.x0 - 8} ${TABLE_FRONT}`;
    for (let x = s.x0 - 8; x < s.x1 + 8; x += 16) hem += ` L${x} ${SKIRT_BOT - 6} q8 10 16 0`;
    B.push(`<path d="${hem} L${s.x1 + 8} ${TABLE_FRONT} Z" fill="url(#${ID}-pt-lace)" stroke="#b9ad8a" stroke-width="1.4"/>`);
    B.push(`<rect x="${s.x0 - 8}" y="${TABLE_FRONT - 2}" width="${s.x1 - s.x0 + 16}" height="5" fill="#e6dcc4" stroke="#b9ad8a" stroke-width="1"/>`);
  }
  const aw = awning(s); B.push(aw.awn); VAL.push(aw.val);
}
VAL.forEach((v, i) => B.push(live(`markt-val markt-val-${i + 1}`, v)));


// ================================================================
// ON THE COBBLES — props in front of the stalls, back to front
// ================================================================
// soft shadows the stalls cast forward
STALLS.forEach((s) => B.push(`<rect x="${s.x0 - 6}" y="${GROUND - 2}" width="${s.x1 - s.x0 + 12}" height="20" fill="url(#${ID}-shade)"/>`));

// --- flowers: a row of big buckets in front of the flower stall ---
{
  const FRONT = [[30, TULIP[2]], [76, TULIP[0]], [122, TULIP[4]], [168, TULIP[1]], [214, TULIP[3]], [262, TULIP[6]]];
  FRONT.forEach(([x, c], i) => {
    const t = tulipBucket(x, 800, 40, 34, c, 13, 44, { s: 1.15 });
    B.push(shadow(x + 4, 800, 24, 5, 0.25), t.stems, i === 0 || i === 1 || i === 5 ? nodding(t.heads) : t.heads, t.bucket);
  });
  B.push(potPlant(40, 842, 1.1, '#f37fa6'), potPlant(286, 838, 1, '#8e4fb8'), potPlant(244, 852, 0.9, '#ffffff'));
  B.push(wateringCan(312, 862, 0.75));
  // dropped petals
  [[96, 828], [182, 846], [322, 828], [60, 870], [206, 880]].forEach(([x, y]) => B.push(`<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="${pick(['#e8384f', '#f6c82e', '#f37fa6'])}" stroke="#00000030" stroke-width="0.6"/>`));
}

// --- the stroopwafel cart (in front of the cheese stall) ---
const CART = { x: 452, top: 806 };
{
  const { x, top } = CART;
  let g = shadow(x + 10, 948, 120, 10, 0.25);
  // handles
  g += `<path d="M${x - 92} ${top + 30} L${x - 132} ${top + 12}" stroke="#6b4a2c" stroke-width="5" stroke-linecap="round"/>`;
  // body
  g += `<rect x="${x - 92}" y="${top + 8}" width="184" height="80" rx="4" fill="#9a3a2a" stroke="#5a1a10" stroke-width="2"/>`;
  g += `<rect x="${x - 70}" y="${top + 22}" width="140" height="40" rx="3" fill="#f3e3c4" stroke="#b8861c" stroke-width="1.6"/>`;
  g += tinyText(x, top + 38, 'VERSE', 9, '#9a3a2a') + tinyText(x, top + 53, 'STROOPWAFELS', 10, '#9a3a2a');
  g += `<path d="M${x - 92} ${top + 72} H${x + 92}" stroke="#f2c14e" stroke-width="3"/>`;
  // counter plank
  g += `<rect x="${x - 98}" y="${top}" width="196" height="10" rx="2" fill="#c99a64" stroke="#7a5530" stroke-width="1.6"/>`;
  // the iron: two black discs on a stand, handle out to the left
  g += `<path d="M${x - 70} ${top} L${x - 64} ${top - 8} L${x - 24} ${top - 8} L${x - 18} ${top} Z" fill="#3a3a3a" stroke="#1a1a1a" stroke-width="1.4"/>`;
  g += `<ellipse cx="${x - 44}" cy="${top - 12}" rx="28" ry="6" fill="#2b2b2b" stroke="#111" stroke-width="1.4"/><ellipse cx="${x - 44}" cy="${top - 18}" rx="27" ry="6" fill="#3a3a3a" stroke="#111" stroke-width="1.4"/>`;
  g += `<path d="M${x - 70} ${top - 18} L${x - 92} ${top - 26}" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/><path d="M${x - 92} ${top - 26} l-10 -3" stroke="#6b4a2c" stroke-width="6" stroke-linecap="round"/>`;
  g += `<path d="M${x - 62} ${top - 19} h36" stroke="#6a6a6a" stroke-width="1" opacity="0.7"/>`;
  // stacks of stroopwafels (golden discs with a grid)
  const waffle = (wx, wy) => `<ellipse cx="${wx}" cy="${wy}" rx="16" ry="4.5" fill="#d99a3a" stroke="#8a5a14" stroke-width="1.2"/><path d="M${wx - 10} ${wy - 1} h20 M${wx - 6} ${wy - 3} v5 M${wx} ${wy - 4} v7 M${wx + 6} ${wy - 3} v5" stroke="#a86a1a" stroke-width="0.8"/>`;
  for (let i = 0; i < 6; i++) g += waffle(x + 2, top - 4 - i * 5);
  for (let i = 0; i < 4; i++) g += waffle(x + 38, top - 4 - i * 5);
  // paper bags and a syrup pot with a brush
  g += `<path d="M${x + 60} ${top} L${x + 62} ${top - 26} L${x + 80} ${top - 26} L${x + 82} ${top} Z" fill="#e9dcc2" stroke="#a89a7a" stroke-width="1.2"/><path d="M${x + 62} ${top - 26} l4 -4 l14 0 l2 4" fill="#d9ccb0" stroke="#a89a7a" stroke-width="1"/>`;
  g += `<path d="M${x + 86} ${top} L${x + 84} ${top - 14} L${x + 98} ${top - 14} L${x + 96} ${top} Z" fill="#7a3a1a" stroke="#3a1a10" stroke-width="1.2"/><path d="M${x + 92} ${top - 14} L${x + 100} ${top - 30}" stroke="#a8784a" stroke-width="2.4"/>`;
  // wheels
  g += wheelSpoked(x - 56, 916, 30, '#3a2a1a', 5) + wheelSpoked(x + 56, 916, 30, '#3a2a1a', 5);
  // sign pole with a round sign; the balloon is tied to it (balloon drawn separately so it can bob)
  g += `<path d="M${x + 92} ${top + 8} V708" stroke="#6b4a2c" stroke-width="4"/>`;
  g += `<circle cx="${x + 92}" cy="704" r="16" fill="#f2c14e" stroke="#9a3a2a" stroke-width="3"/>` + `<ellipse cx="${x + 92}" cy="704" rx="9" ry="3" fill="#d99a3a" stroke="#8a5a14" stroke-width="1"/>`;
  B.push(`<g>${g}</g>`);
}

// --- fruit & veg: crates on the ground in front of the stall ---
{
  B.push(shadow(700, 830, 70, 7, 0.25), shadow(880, 832, 90, 7, 0.25));
  B.push(crate(660, 832, 74, 30, 'potato', 9, { rows: 1 }), crate(660, 800, 70, 26, 'onion', 8.5, { rows: 2 }));
  B.push(crate(744, 828, 76, 30, 'apple', 10, { rows: 2 }));
  B.push(crate(826, 824, 74, 28, 'lettuce', 12, { rows: 2 }));
  // a burlap sack of potatoes, rolled down
  B.push(`<path d="M876 832 Q868 790 884 772 L944 772 Q958 790 950 832 Z" fill="#b89a6a" stroke="#7a643a" stroke-width="1.8"/><path d="M880 786 Q914 798 948 786 L946 776 Q914 786 882 776 Z" fill="#a8885a" stroke="#7a643a" stroke-width="1.2"/>`);
  for (let i = 0; i < 9; i++) B.push(FRUIT.potato(888 + (i % 5) * 13, 772 - (i > 4 ? 8 : 0) + r(-2, 2), 7));
  // leeks standing in a crate at the end
  {
    let g = '';
    for (let i = 0; i < 7; i++) {
      const lx = 958 + i * 6 + r(-2, 2);
      g += `<path d="M${lx} 820 V${n(752 - r(0, 16))}" stroke="#f4f1e0" stroke-width="5.4"/><path d="M${lx} ${n(770 - r(0, 6))} l${n(r(-10, -4))} -30 M${lx} ${n(766 - r(0, 6))} l${n(r(4, 10))} -32" stroke="#3f7a32" stroke-width="4" stroke-linecap="round"/>`;
    }
    B.push(g, crate(976, 834, 52, 24, 'potato', 0.01, { rows: 0 }));
  }
}

// --- fish: a polystyrene box of ice on the cobbles, a shopper's tartan trolley ---
{
  B.push(shadow(1046, 804, 44, 5, 0.25));
  B.push(`<path d="M1006 774 Q1046 752 1086 774 Z" fill="url(#${ID}-ice)" stroke="#9fb4cc" stroke-width="1.2"/>`, mackerel(1032, 768, 0.5, -14), haringFillet(1062, 768, 0.6, 10));
  B.push(`<rect x="1004" y="772" width="84" height="32" rx="2" fill="#f6f8f8" stroke="#9aa6ac" stroke-width="1.8"/><path d="M1004 780 H1088" stroke="#dfe6ea" stroke-width="2"/>` + tinyText(1046, 797, 'VERS', 8, '#2f6fa8'));
  for (let i = 0; i < 10; i++) B.push(`<rect x="${n(r(1008, 1080))}" y="${n(r(766, 772))}" width="5" height="4" rx="1" fill="#ffffff" stroke="#c9e2ee" stroke-width="0.6"/>`);
  B.push(trolley(1214, 872, 0.92));
  B.push(shopper(1158, 900, 1.08, '#3f6a5a', '#1d3d33'));
}

// --- antiques: a rug on the cobbles with more things on it ---
{
  B.push(`<path d="M1262 774 L1600 774 L1600 896 L1236 896 Z" fill="url(#${ID}-pt-rug)" stroke="#5a1a14" stroke-width="2"/>`);
  B.push(`<path d="M1262 774 L1600 774 L1600 896 L1236 896 Z" fill="none" stroke="#e0b25a" stroke-width="2" stroke-dasharray="1 5"/>`);
  let fr = '';
  for (let x = 1240; x < 1600; x += 6) fr += `M${x} 896 v9`;
  B.push(`<path d="${fr}" stroke="#e8dcc0" stroke-width="1.6"/>`);
  B.push(records(1300, 826));
  B.push(gramophone(1408, 834, 0.8));
  B.push(suitcase(1534, 846, 72, 40, '#8a5a34'));
  B.push(ANT.book(1586, 862, 30, 9, '#2f5d4e', -4), ANT.book(1584, 853, 28, 9, '#8a2a2a', 3));
  // an enamel jug and a wooden box of old tools
  B.push(`<g transform="${tr(1300, 886)}">${shadow(2, 0, 16, 3, 0.2)}<path d="M-12 0 L-10 -28 Q0 -34 10 -28 L12 0 Z" fill="#f4f1e8" stroke="#4a6a8a" stroke-width="1.6"/><path d="M-10 -28 L-16 -32" stroke="#4a6a8a" stroke-width="2"/><path d="M12 -22 q8 2 6 10 q-2 6 -7 4" fill="none" stroke="#4a6a8a" stroke-width="2.4"/><rect x="-12" y="-4" width="24" height="4" fill="#2f5a9a"/></g>`);
  B.push(`<g transform="${tr(1466, 884)}">${shadow(4, 0, 34, 4, 0.22)}<rect x="-30" y="-20" width="60" height="20" fill="#a8784a" stroke="#5a3a1a" stroke-width="1.6"/><path d="M-26 -20 L-18 -34 M-6 -20 L8 -30 M14 -20 L20 -36" stroke="#7c868f" stroke-width="3" stroke-linecap="round"/><path d="M-30 -20 Q0 -44 30 -20" fill="none" stroke="#5a3a1a" stroke-width="3"/></g>`);
}

// --- the omafiets parked bottom-left, and shopping on the cobbles ---
B.push(bike(150, 900, 0.95));
B.push(wickerBasket(620, 990, 64, 34));
B.push(`<path d="M600 958 L586 920 M606 958 L598 916" stroke="#f4f1e0" stroke-width="5"/><path d="M586 920 l-8 -18 M598 916 l2 -20" stroke="#3f7a32" stroke-width="4" stroke-linecap="round"/>`);
B.push(`<path d="M634 958 L660 918" stroke="#d9a04a" stroke-width="9" stroke-linecap="round"/><path d="M640 948 l6 -6 M648 936 l6 -6 M654 926 l4 -4" stroke="#a8702a" stroke-width="1.4"/>`);
B.push(toteBag(966, 992, 54, 44, '#e9dcc2', 4));
B.push(`<path d="M950 948 L946 926 M962 948 L966 922" stroke="#3f7a32" stroke-width="4" stroke-linecap="round"/><circle cx="978" cy="946" r="9" fill="#9cc94a" stroke="#4f7a1f" stroke-width="1.2"/>`);
// a second omafiets, with a wooden crate on its front carrier
B.push(bike(786, 926, 0.88, '#2f4a6a'));
{
  const cx = 846, cy = 884;
  B.push(`<path d="M${cx - 6} ${cy + 18} L${cx + 4} ${cy + 34}" stroke="#555" stroke-width="2.4"/>`);
  B.push(`<path d="M${cx - 14} ${cy - 2} q10 -26 30 -30" stroke="#d9a04a" stroke-width="9" stroke-linecap="round"/><path d="M${cx + 10} ${cy - 2} l-2 -30 M${cx + 18} ${cy - 2} l6 -28" stroke="#f4f1e0" stroke-width="4.4"/><path d="M${cx + 8} ${cy - 30} l-8 -12 M${cx + 24} ${cy - 30} l6 -12" stroke="#3f7a32" stroke-width="3.4" stroke-linecap="round"/>`);
  B.push(`<rect x="${cx - 30}" y="${cy - 4}" width="60" height="26" fill="#c99a64" stroke="#7a5530" stroke-width="1.8"/><path d="M${cx - 30} ${cy + 9} H${cx + 30}" stroke="#7a5530" stroke-width="1.4"/>`);
}
B.push(bollard(1478, 1004, 1.05), bollard(1556, 1010, 1.1));
// bottle caps & crumbs (little round decoys on the cobbles)
[[806, 944, '#c8372d'], [1322, 952, '#c9ccd0'], [544, 978, '#f2c14e'], [1424, 990, '#2f6fa8']].forEach(([x, y, c]) => B.push(`<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="#00000066" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#ffffff66" stroke-width="1"/>`));
for (let i = 0; i < 26; i++) B.push(`<circle cx="${n(r(1000, 1240))}" cy="${n(r(905, 995))}" r="${n(r(1.2, 2.4))}" fill="#d9a04a" opacity="0.9"/>`);
// a till receipt and a sugar-paper wrapper (pale little decoys near the bike)
B.push(`<path d="M642 982 l20 -4 l2 10 l-20 4 Z" fill="#fbf8f0" stroke="#b9b2a4" stroke-width="1"/><path d="M646 984 h12 M647 987 h10" stroke="#b9b2a4" stroke-width="0.8"/>`);
B.push(`<rect x="736" y="996" width="9" height="7" rx="1" fill="#f4f1e8" stroke="#a89a7a" stroke-width="0.8"/>`);
// a crumpled paper bag
B.push(`<path d="M1330 930 l18 -6 l10 8 l-4 14 l-20 4 Z" fill="#e9dcc2" stroke="#a89a7a" stroke-width="1.2"/><path d="M1336 932 l12 4 M1340 944 l10 -6" stroke="#a89a7a" stroke-width="0.8"/>`);

// --- life: pigeons, the balloon, steam from the iron ---
B.push(live('markt-pigeon markt-pigeon-1', pigeon(1014, 934, 1, 1, true)));
B.push(live('markt-pigeon markt-pigeon-2', pigeon(1092, 968, 1.1, -1)));
B.push(live('markt-pigeon markt-pigeon-3', pigeon(1160, 924, 0.95, -1, true)));
B.push(live('markt-pigeon markt-pigeon-4', pigeon(1226, 984, 1.05, 1)));
B.push(`<path d="M${CART.x + 92} 700 Q${CART.x + 120} 640 ${CART.x + 156} 572" fill="none" stroke="#5a4a3a" stroke-width="1"/>`);
B.push(live('markt-balloon', `<g><path d="M${CART.x + 156} 572 l-3 6 h6 Z" fill="#c45a1a"/><ellipse cx="${CART.x + 156}" cy="550" rx="17" ry="21" fill="#f28c28" stroke="#b55a12" stroke-width="1.6"/><ellipse cx="${CART.x + 150}" cy="542" rx="5" ry="8" fill="#ffffff" opacity="0.4"/></g>`));
for (let i = 0; i < 3; i++) B.push(live(`markt-steam markt-steam-${i + 1}`, `<path d="M${CART.x - 54 + i * 10} ${CART.top - 26} q-8 -12 0 -24 q8 -12 0 -24" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`));


// ================================================================
// HIDDEN OBJECTS (drawn around the origin, roughly ±50 units)
// ================================================================
const OBJ = {
  sleutel: `<g>
    <path d="M-42 0 A14 14 0 1 0 -14 0 A14 14 0 1 0 -42 0 Z M-33 0 A5 5 0 1 1 -23 0 A5 5 0 1 1 -33 0 Z" fill="url(#${ID}-brass)" fill-rule="evenodd" stroke="#6a4a10" stroke-width="2.6"/>
    <path d="M-15 -5 L36 -5 L41 0 L36 4 L31 4 L29 10 L25 4 L21 11 L17 4 L13 10 L9 4 L-15 4 Z" fill="url(#${ID}-brass)" stroke="#6a4a10" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-8 -1 L33 -1" stroke="#6a4a10" stroke-width="1.4"/><path d="M-38 -7 a10 10 0 0 1 8 -5" stroke="#fff6c8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </g>`,
  portemonnee: `<g>
    <ellipse cx="3" cy="25" rx="34" ry="5" fill="#3a2a1e" opacity="0.25"/>
    <rect x="-18" y="-30" width="30" height="16" rx="2" fill="#2f6fa8" stroke="#1a3a6a" stroke-width="2"/><rect x="-14" y="-26" width="8" height="6" rx="1" fill="#f2c14e"/>
    <rect x="-34" y="-22" width="68" height="44" rx="7" fill="#7a4a2a" stroke="#3e2410" stroke-width="2.8"/>
    <rect x="-29" y="-17" width="58" height="34" rx="5" fill="none" stroke="#d9a86a" stroke-width="1.6" stroke-dasharray="3 2.4"/>
    <path d="M34 -9 L14 -9 Q8 -9 8 -3 L8 3 Q8 9 14 9 L34 9 Z" fill="#5e3820" stroke="#3e2410" stroke-width="2.2"/>
    <circle cx="17" cy="0" r="3.6" fill="url(#${ID}-brass)" stroke="#6a4a10" stroke-width="1.2"/>
    <path d="M-28 -14 Q-10 -18 4 -15" stroke="#a8784a" stroke-width="2" fill="none" opacity="0.7"/>
  </g>`,
  bril: `<g>
    <path d="M-36 -4 L-44 -10 M36 -4 L44 -10" stroke="#4a2a14" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-19" cy="0" r="15" fill="#d6eef6" fill-opacity="0.45" stroke="#6b3a1a" stroke-width="5"/>
    <circle cx="19" cy="0" r="15" fill="#d6eef6" fill-opacity="0.45" stroke="#6b3a1a" stroke-width="5"/>
    <circle cx="-19" cy="0" r="15" fill="none" stroke="#c9873a" stroke-width="1.6" stroke-dasharray="4 5"/>
    <circle cx="19" cy="0" r="15" fill="none" stroke="#c9873a" stroke-width="1.6" stroke-dasharray="4 5"/>
    <path d="M-5 -4 Q0 -10 5 -4" stroke="#6b3a1a" stroke-width="4" fill="none"/>
    <path d="M-27 -4 L-19 -10 M13 -6 L22 -11" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
  </g>`,
  horloge: `<g>
    <path d="M-9 -16 L-8 -44 Q0 -48 8 -44 L9 -16 Z M-9 16 L-8 44 Q0 48 8 44 L9 16 Z" fill="#8a4a2a" stroke="#4a2410" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-6 30 h12 M-6 36 h12" stroke="#4a2410" stroke-width="1.4"/><rect x="-5" y="-42" width="10" height="6" rx="1" fill="none" stroke="url(#${ID}-gold)" stroke-width="2"/>
    <circle r="18" fill="url(#${ID}-gold)" stroke="#7a5a14" stroke-width="2.4"/>
    <circle r="13.5" fill="#fffdf2" stroke="#b8861c" stroke-width="1.2"/>
    <path d="M0 -11 v3 M11 0 h-3 M0 11 v-3 M-11 0 h3" stroke="#333" stroke-width="1.8"/>
    <path d="M0 0 L0 -8 M0 0 L6 3" stroke="#222" stroke-width="2.2" stroke-linecap="round"/><circle r="1.6" fill="#c8372d"/>
    <rect x="17" y="-3" width="5" height="6" rx="1" fill="url(#${ID}-gold)" stroke="#7a5a14" stroke-width="1.2"/>
  </g>`,
  munt: `<g>
    <ellipse cx="3" cy="4" rx="25" ry="24" fill="#3a2a1e" opacity="0.22"/>
    <circle r="24" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="2.4"/>
    <circle r="15.5" fill="url(#${ID}-gold)" stroke="#8a6418" stroke-width="1.8"/>
    <text x="0" y="6.5" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#8a6418" text-anchor="middle">2</text>
    <circle r="20" fill="none" stroke="#8d979f" stroke-width="1" stroke-dasharray="1.6 3"/>
    <path d="M-11 -10 a15 15 0 0 1 9 -5" stroke="#fff6c8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </g>`,
  ring: `<g>
    <ellipse cx="0" cy="8" rx="19" ry="15" fill="none" stroke="#7a5a14" stroke-width="8"/>
    <ellipse cx="0" cy="8" rx="19" ry="15" fill="none" stroke="url(#${ID}-gold)" stroke-width="5.4"/>
    <path d="M-12 18 Q0 24 12 18" stroke="#fff3c0" stroke-width="1.8" fill="none" opacity="0.8"/>
    <path d="M-7 -6 L-4 -13 L4 -13 L7 -6 Z" fill="url(#${ID}-gold)" stroke="#7a5a14" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M-8 -14 L-4 -22 L4 -22 L8 -14 L0 -6 Z" fill="#d6304f" stroke="#7a1028" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M-4 -19 L0 -15 L3 -20" stroke="#ffd0da" stroke-width="1.4" fill="none"/>
  </g>`,
  wortel: `<g>
    <path d="M26 -3 Q40 -20 50 -24 M26 0 Q42 -6 54 -4 M26 3 Q38 12 46 20 M27 -1 Q36 -14 38 -26" fill="none" stroke="#3f8a3c" stroke-width="4" stroke-linecap="round"/>
    <path d="M-44 2 Q-12 -6 24 -10 Q32 -1 24 10 Q-12 8 -44 2 Z" fill="#f28c28" stroke="#a8500e" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-22 -1 l5 4 M-8 -4 l4 5 M6 -6 l4 5 M14 2 l5 -4" stroke="#a8500e" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-30 -1 Q-6 -6 18 -7" stroke="#ffc07a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>
  </g>`,
  peer: `<g>
    <path d="M0 -30 Q9 -30 9 -16 Q10 -7 18 2 Q25 14 16 25 Q6 33 -6 31 Q-21 28 -20 14 Q-20 2 -10 -6 Q-8 -14 -8 -20 Q-8 -30 0 -30 Z" fill="#c4cf4a" stroke="#6a7a14" stroke-width="2.4"/>
    <path d="M0 -30 Q2 -38 7 -42" stroke="#5a3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M4 -37 Q14 -46 22 -38 Q12 -32 4 -37 Z" fill="#4f9a3c" stroke="#2f6a26" stroke-width="1.4"/>
    <ellipse cx="8" cy="14" rx="8" ry="10" fill="#e08a3a" opacity="0.35"/>
    <path d="M-12 4 Q-14 14 -8 22" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.45" stroke-linecap="round"/>
    <circle cx="-4" cy="-6" r="0.9" fill="#6a7a14"/><circle cx="6" cy="8" r="0.9" fill="#6a7a14"/><circle cx="-8" cy="20" r="0.9" fill="#6a7a14"/>
  </g>`,
  kaasschaaf: `<g>
    <rect x="-48" y="-7" width="40" height="14" rx="7" fill="#a8784a" stroke="#5a3a1a" stroke-width="2.4"/>
    <circle cx="-36" cy="0" r="1.8" fill="#d9c4a0"/><circle cx="-22" cy="0" r="1.8" fill="#d9c4a0"/>
    <path d="M-10 -3.5 L6 -5 L6 5 L-10 3.5 Z" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="1.6"/>
    <path d="M4 -16 L40 -18 Q50 -18 50 -8 L50 8 Q50 18 40 18 L4 16 Z" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M12 -5 L42 -7" stroke="#2f363c" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M12 -2 L42 -4" stroke="#ffffff" stroke-width="1.4" opacity="0.8"/>
    <path d="M14 8 L40 6" stroke="#ffffff" stroke-width="2" opacity="0.5" stroke-linecap="round"/>
  </g>`,
  fietsbel: `<g>
    <path d="M-7 8 L-7 18 Q0 24 7 18 L7 8" fill="none" stroke="#5c666c" stroke-width="3.4"/>
    <ellipse cx="0" cy="8" rx="21" ry="5.5" fill="#8d979f" stroke="#5c666c" stroke-width="1.6"/>
    <path d="M-19 7 Q-21 -17 0 -19 Q21 -17 19 7 Z" fill="url(#${ID}-chrome)" stroke="#5c666c" stroke-width="2.4"/>
    <path d="M-18 -1 Q0 4 18 -1" stroke="#c8372d" stroke-width="2.6" fill="none"/>
    <circle cx="0" cy="-19" r="3.4" fill="url(#${ID}-chrome)" stroke="#5c666c" stroke-width="1.4"/>
    <path d="M16 3 L31 -7 L35 -2 L20 8 Z" fill="#3a3a3a" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/>
    <ellipse cx="-7" cy="-9" rx="4" ry="6" fill="#ffffff" opacity="0.8"/>
  </g>`,
  handschoen: `<g>
    <path d="M-15 12 L-16 -8 Q-17 -14 -12 -14 L-12 -34 Q-12 -40 -7 -40 Q-2 -40 -2 -34 L-2 -38 Q-2 -44 3 -44 Q8 -44 8 -38 L8 -34 Q8 -40 13 -40 Q18 -40 18 -34 L18 -24 Q18 -30 23 -30 Q28 -30 28 -24 L27 6 Q26 14 18 14 Z" fill="#d9a04a" stroke="#7a5214" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-15 -6 Q-28 -14 -32 -6 Q-30 2 -15 8 Z" fill="#d9a04a" stroke="#7a5214" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-2 -34 V-12 M8 -36 V-12 M18 -26 V-10" stroke="#7a5214" stroke-width="1.6"/>
    <path d="M-14 -2 L26 -2 M-14 4 L26 4" stroke="#c8372d" stroke-width="2.6"/><path d="M-12 1 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3" stroke="#ffffff" stroke-width="1.6" fill="none"/>
    <rect x="-17" y="12" width="46" height="16" rx="3" fill="#c48a34" stroke="#7a5214" stroke-width="2.4"/>
    <path d="M-12 13 V27 M-6 13 V27 M0 13 V27 M6 13 V27 M12 13 V27 M18 13 V27 M24 13 V27" stroke="#7a5214" stroke-width="1.3"/>
  </g>`,
  paraplu: `<g>
    <path d="M0 -60 L0 -52" stroke="#9aa3aa" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 -52 L8 -38 Q11 0 5 28 L-5 28 Q-11 0 -8 -38 Z" fill="#24476b" stroke="#0f2238" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M0 -50 Q3 -10 2 28 M-4 -40 Q-6 0 -3 28" stroke="#3f6a94" stroke-width="1.6" fill="none"/>
    <path d="M-10 -6 L10 -6 L10 2 L-10 2 Z" fill="#c8372d" stroke="#7a1a14" stroke-width="1.6"/><circle cx="6" cy="-2" r="1.6" fill="#f3d98a"/>
    <path d="M0 28 L0 40" stroke="#9aa3aa" stroke-width="3.4"/>
    <path d="M0 38 L0 46 Q0 60 -11 60 Q-20 60 -20 50" fill="none" stroke="#6b3a1a" stroke-width="7" stroke-linecap="round"/>
    <path d="M1 44 Q0 56 -10 57" fill="none" stroke="#a8784a" stroke-width="2" stroke-linecap="round"/>
  </g>`,
  pet: `<g>
    <ellipse cx="6" cy="10" rx="40" ry="5" fill="#3a2a1e" opacity="0.25"/>
    <path d="M14 0 C30 -2 46 2 52 10 C38 14 22 12 10 8 Z" fill="#5e5246" stroke="#2e2822" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-36 8 C-38 -14 -12 -24 14 -16 C28 -12 34 -4 34 6 Z" fill="#7a6a58" stroke="#2e2822" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-30 -2 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 M-26 -10 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3" stroke="#a8967e" stroke-width="1.2" fill="none" opacity="0.8"/>
    <path d="M-36 8 L34 6" stroke="#2e2822" stroke-width="2.2"/>
    <circle cx="-4" cy="-19" r="2.4" fill="#5e5246" stroke="#2e2822" stroke-width="1"/>
  </g>`,
  schaar: `<g>
    <path d="M0 -2 L44 -11 L46 -7 L4 3 Z" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M0 2 L44 11 L46 7 L4 -3 Z" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="2" cy="0" r="3" fill="#8d979f" stroke="#3a4248" stroke-width="1.2"/>
    <path d="M-2 -3 L-10 -9" stroke="#e8642a" stroke-width="6" stroke-linecap="round"/><path d="M-2 3 L-10 9" stroke="#e8642a" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="-21" cy="-12" rx="13" ry="8.5" fill="none" stroke="#e8642a" stroke-width="6"/>
    <ellipse cx="-21" cy="12" rx="13" ry="8.5" fill="none" stroke="#e8642a" stroke-width="6"/>
    <ellipse cx="-21" cy="-12" rx="13" ry="8.5" fill="none" stroke="#9a3a10" stroke-width="1.2"/><ellipse cx="-21" cy="12" rx="13" ry="8.5" fill="none" stroke="#9a3a10" stroke-width="1.2"/>
  </g>`,
  klompje: `<g>
    <ellipse cx="2" cy="15" rx="44" ry="5" fill="#3a2a1e" opacity="0.25"/>
    <path d="M-46 0 Q-50 -12 -40 -12 L-12 -12 Q-6 -24 10 -24 L32 -24 Q44 -22 44 -8 L44 6 Q42 14 30 14 L-30 14 Q-44 14 -46 0 Z" fill="#f2c14e" stroke="#9a6a14" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-6 -15 Q12 -22 34 -18 Q30 -12 10 -12 Q0 -12 -6 -15 Z" fill="#7a4a14"/>
    <path d="M-40 -6 Q-10 -6 20 -2 Q34 0 40 -6" stroke="#ffffff" stroke-width="2.6" fill="none" opacity="0.6"/>
    <circle cx="-22" cy="4" r="4" fill="#c8372d"/><circle cx="-14" cy="5" r="3" fill="#2f6fa8"/><circle cx="-30" cy="5" r="3" fill="#2f6fa8"/><path d="M-22 8 v5 M-22 10 l-4 2 M-22 10 l4 2" stroke="#3f8a3c" stroke-width="1.4"/>
    <path d="M30 -20 Q36 -4 30 12" stroke="#9a6a14" stroke-width="1.4" fill="none" opacity="0.7"/>
  </g>`,
  theelepel: `<g>
    <path d="M-10 -2 L30 -3.4 Q38 -3.4 38 0 Q38 3.4 30 3.4 L-10 2 Z" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="1.8"/>
    <ellipse cx="33" cy="0" rx="3" ry="1.6" fill="#8d979f"/>
    <ellipse cx="-22" cy="0" rx="14" ry="9" fill="url(#${ID}-silver)" stroke="#5c666c" stroke-width="2"/>
    <ellipse cx="-23" cy="1" rx="9" ry="5" fill="#c9d0d6" stroke="#8d979f" stroke-width="1"/>
    <path d="M-30 -4 Q-24 -7 -17 -5" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`,
  vlinder: `<g>
    <path d="M-2 -4 C-20 -40 -52 -36 -44 -10 C-40 2 -20 4 -2 0 Z" fill="#c8432a" stroke="#3a1a10" stroke-width="2.4"/>
    <path d="M2 -4 C20 -40 52 -36 44 -10 C40 2 20 4 2 0 Z" fill="#c8432a" stroke="#3a1a10" stroke-width="2.4"/>
    <path d="M-2 2 C-26 6 -34 30 -16 32 C-6 32 -2 20 -2 2 Z" fill="#a8341f" stroke="#3a1a10" stroke-width="2.4"/>
    <path d="M2 2 C26 6 34 30 16 32 C6 32 2 20 2 2 Z" fill="#a8341f" stroke="#3a1a10" stroke-width="2.4"/>
    <circle cx="-30" cy="-20" r="8" fill="#2f5a9a" stroke="#1a1a2a" stroke-width="2"/><circle cx="-30" cy="-20" r="3.4" fill="#f2c14e"/>
    <circle cx="30" cy="-20" r="8" fill="#2f5a9a" stroke="#1a1a2a" stroke-width="2"/><circle cx="30" cy="-20" r="3.4" fill="#f2c14e"/>
    <circle cx="-16" cy="22" r="4" fill="#2f5a9a" stroke="#1a1a2a" stroke-width="1.4"/><circle cx="16" cy="22" r="4" fill="#2f5a9a" stroke="#1a1a2a" stroke-width="1.4"/>
    <ellipse cx="0" cy="4" rx="3.6" ry="18" fill="#2b1a10"/>
    <path d="M-1 -12 Q-8 -28 -14 -32 M1 -12 Q8 -28 14 -32" fill="none" stroke="#2b1a10" stroke-width="1.8"/>
    <circle cx="-14" cy="-32" r="2.4" fill="#2b1a10"/><circle cx="14" cy="-32" r="2.4" fill="#2b1a10"/>
  </g>`,
  kikker: `<g>
    <ellipse cx="0" cy="20" rx="30" ry="5" fill="#3a2a1e" opacity="0.25"/>
    <path d="M-28 18 Q-34 4 -20 2 L-12 12 Z M28 18 Q34 4 20 2 L12 12 Z" fill="#4f8a3c" stroke="#22501c" stroke-width="2"/>
    <ellipse cx="0" cy="6" rx="22" ry="15" fill="#6aaa4a" stroke="#22501c" stroke-width="2.4"/>
    <ellipse cx="0" cy="11" rx="12" ry="8" fill="#c9e08a"/>
    <path d="M-10 16 L-14 22 M-6 16 L-6 22 M10 16 L14 22 M6 16 L6 22" stroke="#22501c" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="-11" cy="-8" r="8" fill="#6aaa4a" stroke="#22501c" stroke-width="2.2"/><circle cx="11" cy="-8" r="8" fill="#6aaa4a" stroke="#22501c" stroke-width="2.2"/>
    <circle cx="-11" cy="-9" r="4.6" fill="#fff8d0"/><circle cx="11" cy="-9" r="4.6" fill="#fff8d0"/><circle cx="-10" cy="-9" r="2.4" fill="#111"/><circle cx="12" cy="-9" r="2.4" fill="#111"/>
    <path d="M-12 2 Q0 8 12 2" stroke="#22501c" stroke-width="1.8" fill="none"/>
    <circle cx="-14" cy="6" r="1.8" fill="#3f7a32"/><circle cx="15" cy="8" r="2" fill="#3f7a32"/>
  </g>`,
  muis: `<g>
    <ellipse cx="0" cy="12" rx="26" ry="4" fill="#3a2a1e" opacity="0.25"/>
    <path d="M-22 8 Q-36 12 -42 2 Q-46 -8 -38 -12" fill="none" stroke="#d48a96" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-24 8 Q-28 -10 -8 -14 Q10 -16 20 -6 Q30 2 28 6 Q22 10 10 10 L-20 10 Q-24 10 -24 8 Z" fill="#9a9aa4" stroke="#4e4e58" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="6" cy="-14" r="8" fill="#9a9aa4" stroke="#4e4e58" stroke-width="2"/><circle cx="6" cy="-14" r="4.6" fill="#f0a8b4"/>
    <circle cx="18" cy="-4" r="2.2" fill="#111"/><circle cx="18.6" cy="-4.6" r="0.7" fill="#fff"/>
    <circle cx="29" cy="4" r="2.6" fill="#e07a8a"/>
    <path d="M26 2 L38 -2 M26 4 L38 5 M26 5 L36 10" stroke="#4e4e58" stroke-width="0.9"/>
    <path d="M-10 10 l-2 3 M6 10 l2 3" stroke="#d48a96" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-16 -4 Q-6 -10 6 -8" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.4"/>
  </g>`,
  dobbelsteen: `<g>
    <ellipse cx="4" cy="22" rx="24" ry="5" fill="#3a2a1e" opacity="0.25"/>
    <path d="M0 -24 L22 -12 L0 0 L-22 -12 Z" fill="#ffffff" stroke="#5c5c5c" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-22 -12 L0 0 L0 24 L-22 12 Z" fill="#ecebe6" stroke="#5c5c5c" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22 -12 L0 0 L0 24 L22 12 Z" fill="#d6d4cc" stroke="#5c5c5c" stroke-width="2.2" stroke-linejoin="round"/>
    <ellipse cx="0" cy="-12" rx="4.4" ry="2.6" fill="#c8372d"/>
    <ellipse cx="-16" cy="-2" rx="2.4" ry="3" fill="#222"/><ellipse cx="-6" cy="12" rx="2.4" ry="3" fill="#222"/>
    <ellipse cx="6" cy="-4" rx="2.4" ry="3" fill="#222"/><ellipse cx="11" cy="6" rx="2.4" ry="3" fill="#222"/><ellipse cx="16" cy="16" rx="2.4" ry="3" fill="#222"/>
  </g>`,
};

// Spot 0 is the original placement; `spots` are the alternative placements (round 2).
const S = '2026-12-23';
const sp = (x, y, scale, rotate) => ({ x, y, scale, rotate, since: S });
const objects = [
  { id: 'wortel', name: 'Wortel', svg: OBJ.wortel, x: 796, y: 620, scale: 0.42, rotate: -22,
    spots: [sp(608, 944, 0.46, -64), sp(706, 850, 0.44, 12)] },
  { id: 'peer', name: 'Peer', svg: OBJ.peer, x: 672, y: 628, scale: 0.4, rotate: 14,
    spots: [sp(846, 868, 0.42, -10), sp(866, 622, 0.4, -18)] },
  { id: 'kikker', name: 'Kikker', svg: OBJ.kikker, x: 814, y: 578, scale: 0.42, rotate: 0,
    spots: [sp(462, 403, 0.36, 0), sp(828, 784, 0.44, -6)] },
  { id: 'muis', name: 'Muis', svg: OBJ.muis, x: 488, y: 606, scale: 0.42, rotate: 0,
    spots: [sp(452, 940, 0.48, 0), sp(906, 846, 0.42, 0)] },
  { id: 'kaasschaaf', name: 'Kaasschaaf', svg: OBJ.kaasschaaf, x: 470, y: 644, scale: 0.42, rotate: -10,
    spots: [sp(1418, 654, 0.4, -6), sp(1340, 888, 0.42, 4)] },
  { id: 'klompje', name: 'Klompje', svg: OBJ.klompje, x: 366, y: 588, scale: 0.36, rotate: 0,
    spots: [sp(1342, 624, 0.36, 0), sp(1356, 860, 0.38, -4)] },
  { id: 'munt', name: 'Munt', svg: OBJ.munt, x: 568, y: 962, scale: 0.52, rotate: 10,
    spots: [sp(1330, 656, 0.44, 0), sp(1402, 872, 0.46, -12)] },
  { id: 'dobbelsteen', name: 'Dobbelsteen', svg: OBJ.dobbelsteen, x: 1500, y: 650, scale: 0.36, rotate: 8,
    spots: [sp(676, 968, 0.42, -6), sp(474, 794, 0.36, 0)] },
  { id: 'sleutel', name: 'Sleutel', svg: OBJ.sleutel, x: 1360, y: 662, scale: 0.38, rotate: -14,
    spots: [sp(234, 962, 0.42, 30), sp(1470, 858, 0.4, -24)] },
  { id: 'ring', name: 'Ring', svg: OBJ.ring, x: 1298, y: 630, scale: 0.46, rotate: 0,
    spots: [sp(1392, 946, 0.52, 10), sp(100, 648, 0.48, 0)] },
  { id: 'bril', name: 'Bril', svg: OBJ.bril, x: 1452, y: 636, scale: 0.36, rotate: 8,
    spots: [sp(1408, 810, 0.38, 0), sp(486, 554, 0.34, -4)] },
  { id: 'horloge', name: 'Horloge', svg: OBJ.horloge, x: 1540, y: 648, scale: 0.4, rotate: 72,
    spots: [sp(1580, 886, 0.4, 20)] },
  { id: 'theelepel', name: 'Theelepel', svg: OBJ.theelepel, x: 1582, y: 662, scale: 0.42, rotate: 12,
    spots: [sp(424, 644, 0.42, -12), sp(532, 801, 0.4, -8)] },
  { id: 'schaar', name: 'Schaar', svg: OBJ.schaar, x: 232, y: 646, scale: 0.42, rotate: 10,
    spots: [sp(334, 894, 0.42, 20)] },
  { id: 'vlinder', name: 'Vlinder', svg: OBJ.vlinder, x: 170, y: 552, scale: 0.34, rotate: 10,
    spots: [sp(168, 716, 0.36, -16), sp(286, 806, 0.32, 0)] },
  { id: 'paraplu', name: 'Paraplu', svg: OBJ.paraplu, x: 1234, y: 726, scale: 0.44, rotate: 172,
    spots: [sp(314, 772, 0.44, 186)] },
  { id: 'pet', name: 'Pet', svg: OBJ.pet, x: 1186, y: 546, scale: 0.4, rotate: -4,
    spots: [sp(1212, 772, 0.4, 0), sp(1530, 790, 0.42, 0)] },
  { id: 'portemonnee', name: 'Portemonnee', svg: OBJ.portemonnee, x: 1026, y: 598, scale: 0.4, rotate: 0,
    spots: [sp(950, 944, 0.4, -12)] },
  { id: 'fietsbel', name: 'Fietsbel', svg: OBJ.fietsbel, x: 198, y: 843, scale: 0.4, rotate: 0,
    spots: [sp(1272, 848, 0.42, -8)] },
  { id: 'handschoen', name: 'Handschoen', svg: OBJ.handschoen, x: 912, y: 766, scale: 0.44, rotate: -70,
    spots: [sp(1478, 910, 0.42, 0), sp(76, 880, 0.42, -80)] },
];


// ================================================================
// FOREGROUND (drawn above the objects; each piece is an exact copy of the background part it
// repeats, so the picture does not change — it only lets an object sit INSIDE a crate or box)
// ================================================================
const F = [];
const front = (x, y, w, h) => crate(x, y, w, h, 'apple', 1, { rows: 0, split: true }).front;
F.push(front(660, COUNTER, 66, 24));            // green apples — the pear sits in the heap
F.push(front(796, COUNTER, 66, 24));            // sweet potatoes — the carrot
F.push(front(864, COUNTER, 66, 24));            // lemons — the pear (spot 2)
F.push(front(822, 596, 56, 18));                // lettuces on the back shelf — the frog
F.push(front(826, 824, 74, 28));                // lettuces on the cobbles — the frog (spot 2)
// the wicker basket body (carrot, spot 1)
F.push(`<g transform="${tr(620, 990)}"><path d="M-32 -34 L32 -34 L26 0 L-26 0 Z" fill="url(#${ID}-pt-wicker)" stroke="#6b4a24" stroke-width="1.6"/><rect x="-34" y="-37" width="68" height="6" rx="3" fill="#b0824a" stroke="#6b4a24" stroke-width="1.2"/></g>`);
// the bike crate (pear, spot 1)
F.push(`<rect x="816" y="880" width="60" height="26" fill="#c99a64" stroke="#7a5530" stroke-width="1.8"/><path d="M816 893 H876" stroke="#7a5530" stroke-width="1.4"/>`);
// the tote bag body (wallet, spot 1)
F.push(`<g transform="${tr(966, 992, 1, 4)}"><path d="M-27 -44 L27 -44 L30 0 L-30 0 Z" fill="#e9dcc2" stroke="#00000055" stroke-width="1.4"/></g>`);
// the tool box (key, spot 2)
F.push(`<g transform="${tr(1466, 884)}"><rect x="-30" y="-20" width="60" height="20" fill="#a8784a" stroke="#5a3a1a" stroke-width="1.6"/></g>`);
// the front of the jewellery box (ring)
F.push(`<g transform="${tr(1288, 650)}"><path d="M-22 -10 L22 -10 L24 8 L-24 8 Z" fill="#6b3a2a" stroke="#3a1a10" stroke-width="1.4"/><path d="M-6 -2 h12 v5 h-12 Z" fill="url(#${ID}-brass)" stroke="#6a4a10" stroke-width="0.8"/></g>`);
// two tulips nodding over the butterfly's wing tips (static)
F.push(tulipHead(154, 560, 1, '#f37fa6', '#b84a72', -14), tulipHead(180, 548, 1, '#f37fa6', '#b84a72', 12));
// a cheese wedge in front of the mouse's tail on the shelf
F.push(wedge(474, 614, 0.7, 0, '#f2c14e'));
// the rolled rim of the potato sack (glove)
F.push(`<path d="M880 786 Q914 798 948 786 L946 776 Q914 786 882 776 Z" fill="#a8885a" stroke="#7a643a" stroke-width="1.2"/>`);
// a domino lying against the die
F.push(ANT.domino(1488, 660, 70));


// ================================================================
// AMBIENT ANIMATION — a breezy Saturday morning. CSS only, transform/opacity only, every rule behind
// prefers-reduced-motion. Each loop starts from (and returns to) the drawn pose, so the still picture
// is the resting frame. Nothing here passes over any spot of any hidden object (checked by sampling
// every animated box against every spot box over the loops).
// 38 animated elements: 6 clouds, 2 flags, 10 bunting sets, 5 valances, 7 tulip bunches,
// 4 pigeons, 1 balloon, 3 steam wisps.
// ================================================================
const style = `
@media (prefers-reduced-motion: no-preference) {
  .markt-cloud { animation: markt-cloud 12s ease-in-out infinite alternate; }
  .markt-cloud-2 { animation-duration: 14s; animation-delay: 1.1s; }
  .markt-cloud-3 { animation-duration: 11s; animation-delay: 0.4s; animation-direction: alternate-reverse; }
  .markt-cloud-4 { animation-duration: 13s; animation-delay: 2s; }
  .markt-cloud-5 { animation-duration: 10s; animation-delay: 0.8s; animation-direction: alternate-reverse; }
  .markt-cloud-6 { animation-duration: 12.5s; animation-delay: 1.6s; }
  @keyframes markt-cloud { from { transform: translateX(0); } to { transform: translateX(22px); } }

  .markt-flag { transform-box: fill-box; animation: markt-flag 2.8s ease-in-out infinite; }
  .markt-flag-1 { transform-origin: 100% 0; }
  .markt-flag-2 { transform-origin: 0 0; animation-duration: 3.2s; animation-delay: 0.6s; }
  @keyframes markt-flag {
    0%, 100% { transform: scaleX(1) skewY(0deg); }
    30% { transform: scaleX(0.92) skewY(4deg); }
    65% { transform: scaleX(0.97) skewY(-3deg); }
  }

  .markt-bunt { transform-box: fill-box; transform-origin: 50% 0; animation: markt-bunt 3.4s ease-in-out infinite; }
  .markt-bunt-2, .markt-bunt-5, .markt-bunt-8 { animation-delay: 0.9s; animation-duration: 3.8s; }
  .markt-bunt-3, .markt-bunt-6, .markt-bunt-9 { animation-delay: 0.4s; animation-duration: 3.1s; }
  .markt-bunt-4, .markt-bunt-7, .markt-bunt-10 { animation-delay: 1.5s; animation-duration: 4.2s; }
  @keyframes markt-bunt {
    0%, 100% { transform: skewX(0deg); }
    35% { transform: skewX(-4deg); }
    70% { transform: skewX(2.5deg); }
  }

  .markt-val { transform-box: fill-box; transform-origin: 50% 0; animation: markt-val 4.6s ease-in-out infinite; }
  .markt-val-2 { animation-duration: 5.2s; animation-delay: 0.7s; }
  .markt-val-3 { animation-duration: 4.2s; animation-delay: 1.4s; }
  .markt-val-4 { animation-duration: 5.6s; animation-delay: 0.3s; }
  .markt-val-5 { animation-duration: 4.9s; animation-delay: 2s; }
  @keyframes markt-val {
    0%, 100% { transform: scaleY(1) skewX(0deg); }
    40% { transform: scaleY(1.1) skewX(-1.2deg); }
    75% { transform: scaleY(0.96) skewX(0.8deg); }
  }

  .markt-nod { transform-box: fill-box; transform-origin: 50% 100%; animation: markt-nod 5s ease-in-out infinite; }
  .markt-nod-2 { animation-duration: 5.8s; animation-delay: 0.9s; }
  .markt-nod-3 { animation-duration: 4.6s; animation-delay: 1.7s; }
  .markt-nod-4 { animation-duration: 6.2s; animation-delay: 0.4s; }
  .markt-nod-5 { animation-duration: 5.4s; animation-delay: 2.3s; }
  .markt-nod-6 { animation-duration: 4.8s; animation-delay: 1.2s; }
  .markt-nod-7 { animation-duration: 6s; animation-delay: 0.2s; }
  @keyframes markt-nod {
    0%, 100% { transform: rotate(0deg); }
    35% { transform: rotate(2deg); }
    70% { transform: rotate(-1.5deg); }
  }

  .markt-pigeon { transform-box: fill-box; transform-origin: 50% 100%; animation: markt-peck 2.6s ease-in-out infinite; }
  .markt-pigeon-2 { animation-name: markt-bob; animation-duration: 3.4s; animation-delay: 0.6s; }
  .markt-pigeon-3 { animation-duration: 2.2s; animation-delay: 1.1s; }
  .markt-pigeon-4 { animation-name: markt-bob; animation-duration: 3s; animation-delay: 1.8s; }
  @keyframes markt-peck {
    0%, 60%, 100% { transform: rotate(0deg); }
    70% { transform: rotate(7deg); }
    80% { transform: rotate(0deg); }
    88% { transform: rotate(6deg); }
  }
  @keyframes markt-bob {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    25% { transform: translateY(-1.5px) rotate(-3deg); }
    50% { transform: translateY(0) rotate(0deg); }
  }

  .markt-balloon { transform-box: fill-box; transform-origin: 50% 100%; animation: markt-balloon 4.4s ease-in-out infinite; }
  @keyframes markt-balloon {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    35% { transform: translate(2px, -3px) rotate(3deg); }
    70% { transform: translate(-1px, -1px) rotate(-2deg); }
  }

  .markt-steam { transform-box: fill-box; transform-origin: 50% 100%; animation: markt-steam 3.2s ease-out infinite; }
  .markt-steam-2 { animation-delay: 1.1s; animation-duration: 3.6s; }
  .markt-steam-3 { animation-delay: 2.1s; animation-duration: 3s; }
  @keyframes markt-steam {
    0% { transform: translateY(6px) scale(0.7); opacity: 0; }
    25% { opacity: 1; }
    100% { transform: translateY(-14px) scale(1.1); opacity: 0; }
  }
}
`;

export default {
  id: ID,
  title: 'De Markt',
  subtitle: 'Zaterdag op de markt',
  thumbColor: '#f2b632',
  since: '2026-12-23',   // a new scene: its first daily puzzle
  width: 1600,
  height: 1000,
  defs,
  style,
  background: `<g>${B.join('\n')}</g>`,
  foreground: `<g>${F.join('\n')}</g>`,
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 1234, y: 218, scale: 0.55, rotate: 0, flip: false },
    { x: 114, y: 842, scale: 0.55, rotate: 0, flip: false },
    { x: 1300, y: 762, scale: 0.52, rotate: 0, flip: true },
  ] },
};
