// De Studeerkamer — the evening study of an eccentric collector-professor.
//
// Everything is generated in code. The clutter (hundreds of book spines, bottles, fossils,
// rug motifs) is built by small loops driven by a SEEDED PRNG, so the scene is identical
// on every load: a hidden object must sit in the same place relative to its decoys for
// every player, or "fair but hard" stops being true.
//
// Layout (1600×1000):
//   left    floor-to-ceiling bookcase            x 0–395
//   centre  tall window + telescope              x 400–700
//           fireplace with portrait and mantel   x 700–1030
//   right   curiosity cabinet                    x 1050–1280
//           map, armchair with blanket, plant    x 1280–1600
//   front   the big desk (lamp, globe, papers)   x 560–1190, y 725–1000
//           Persian rug with a cat on books      x 20–600,   y 820–1000

const ID = 'studeerkamer';

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(19021887);
const R = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const f1 = (n) => Math.round(n * 10) / 10;

// f < 1 darkens toward black, f > 1 lightens toward white.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) =>
    Math.max(0, Math.min(255, Math.round(f < 1 ? c * f : c + (255 - c) * (f - 1)))));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const GOLD = '#c9a24a';
const BRASS = '#c99a3c';
const BOOK_COLORS = ['#7a2430', '#8e3a2e', '#2f5a46', '#3c6b52', '#23395e', '#33507a', '#b5863a',
  '#5a3a5e', '#6b4a2e', '#8a5a2a', '#2d4f55', '#9a3b3b', '#4a6b3a', '#c2a26a', '#56303a', '#3d3d5c'];

// ---------------------------------------------------------------- book spines
function spine(x, yb, w, h, c) {
  const d = shade(c, 0.55);
  const y = yb - h;
  let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${c}" stroke="${d}" stroke-width="1.5"/>`;
  s += `<rect x="${f1(x + 1.5)}" y="${f1(y + 1.5)}" width="${f1(Math.max(2, w * 0.22))}" height="${f1(h - 3)}" fill="#fff" opacity=".13"/>`;
  const style = rnd();
  if (style < 0.45) {
    s += `<rect x="${f1(x + 0.8)}" y="${f1(y + 7)}" width="${f1(w - 1.6)}" height="2.5" fill="${GOLD}"/>`;
    s += `<rect x="${f1(x + 0.8)}" y="${f1(yb - 10)}" width="${f1(w - 1.6)}" height="2.5" fill="${GOLD}"/>`;
  } else if (style < 0.7) {
    s += `<rect x="${f1(x + 0.8)}" y="${f1(y + 5)}" width="${f1(w - 1.6)}" height="${f1(h * 0.16)}" fill="${shade(c, 0.7)}"/>`;
    s += `<rect x="${f1(x + 0.8)}" y="${f1(yb - h * 0.2)}" width="${f1(w - 1.6)}" height="${f1(h * 0.14)}" fill="${shade(c, 0.7)}"/>`;
  }
  if (rnd() < 0.55 && w > 13) {
    s += `<rect x="${f1(x + w * 0.2)}" y="${f1(y + h * 0.3)}" width="${f1(w * 0.6)}" height="${f1(R(8, 16))}" fill="${pick(['#e8dcb8', GOLD, '#1d1a18'])}" opacity=".85"/>`;
  }
  return s;
}

function trinket(cx, yb) {
  const t = Math.floor(rnd() * 7);
  switch (t) {
    case 0: // vase
      return `<path d="M${cx - 7},${yb} q-6,-14 0,-26 l0,-8 h14 v8 q6,12 0,26z" fill="${pick(['#3e6f8a', '#8a3a4a', '#5f7f4a'])}" stroke="#222" stroke-opacity=".5" stroke-width="1.5"/><rect x="${cx - 8}" y="${yb - 36}" width="16" height="3" fill="${GOLD}"/>`;
    case 1: // small globe on stand
      return `<circle cx="${cx}" cy="${yb - 22}" r="12" fill="#5c8a8a" stroke="#2c4a4a" stroke-width="1.5"/><path d="M${cx - 8},${yb - 27} q6,-4 10,2 q-2,6 -8,4z M${cx + 2},${yb - 18} q6,0 6,5 q-5,2 -7,-1z" fill="#b8a46a"/><path d="M${cx - 14},${yb - 22} a14,14 0 0 0 28,0" fill="none" stroke="${BRASS}" stroke-width="2"/><path d="M${cx - 5},${yb} h10 l-2,-8 h-6z" fill="${BRASS}" stroke="#6a4a14"/>`;
    case 2: // brass candlestick (unlit stub)
      return `<path d="M${cx - 9},${yb} h18 l-4,-5 h-10z M${cx - 2},${yb - 5} h4 v-22 h-4z M${cx - 6},${yb - 27} h12 v-3 h-12z" fill="${BRASS}" stroke="#6a4a14" stroke-width="1"/><rect x="${cx - 3}" y="${yb - 40}" width="6" height="10" fill="#efe4c8" stroke="#a89870" stroke-width="1"/>`;
    case 3: // trinket box
      return `<rect x="${cx - 13}" y="${yb - 14}" width="26" height="14" fill="#6b3a24" stroke="#3a1e10" stroke-width="1.5"/><rect x="${cx - 14}" y="${yb - 18}" width="28" height="5" fill="#7d4a2e" stroke="#3a1e10" stroke-width="1.5"/><circle cx="${cx}" cy="${yb - 8}" r="2" fill="${GOLD}"/>`;
    case 4: // scroll
      return `<rect x="${cx - 14}" y="${yb - 10}" width="28" height="10" rx="5" fill="#e6d6ae" stroke="#9a8658" stroke-width="1.5"/><circle cx="${cx - 14}" cy="${yb - 5}" r="5" fill="#d8c494" stroke="#9a8658" stroke-width="1.5"/><rect x="${cx - 2}" y="${yb - 11}" width="4" height="12" fill="#8a2a2a"/>`;
    case 5: // tiny framed picture
      return `<rect x="${cx - 12}" y="${yb - 30}" width="24" height="30" fill="${GOLD}" stroke="#6a4a14" stroke-width="1.5" transform="rotate(-6 ${cx} ${yb})"/><rect x="${cx - 8}" y="${yb - 26}" width="16" height="22" fill="#4a5a6a" transform="rotate(-6 ${cx} ${yb})"/>`;
    default: // shell / mineral
      return `<path d="M${cx - 12},${yb} q2,-16 12,-18 q10,2 12,18z" fill="#d9b8a0" stroke="#8a6a58" stroke-width="1.5"/><path d="M${cx},${yb - 17} v17 M${cx - 6},${yb - 13} l2,13 M${cx + 6},${yb - 13} l-2,13" stroke="#8a6a58" stroke-width="1"/>`;
  }
}

// Fill one shelf compartment with standing, leaning and stacked books plus the odd trinket.
function fillShelf(x0, x1, yb, maxH, trinketRate = 0.07) {
  let s = '';
  let x = x0 + 2;
  while (x < x1 - 8) {
    const r = rnd();
    const room = x1 - x;
    if (r < 0.07 && room > 52) { // horizontal stack
      const n = 2 + Math.floor(rnd() * 3);
      const sw = R(38, 52);
      let y = yb;
      for (let i = 0; i < n; i++) {
        const h = R(8, 13);
        const w = sw - R(0, 9);
        const c = pick(BOOK_COLORS);
        const bx = x + (sw - w) / 2 + R(-2, 2);
        s += `<rect x="${f1(bx)}" y="${f1(y - h)}" width="${f1(w)}" height="${f1(h)}" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1.5"/><rect x="${f1(bx + 3)}" y="${f1(y - h + 2)}" width="${f1(w - 6)}" height="1.5" fill="#e8dcb8" opacity=".5"/>`;
        y -= h;
      }
      x += sw + 3;
    } else if (r < 0.07 + trinketRate && room > 36) {
      s += trinket(x + 16, yb);
      x += 34;
    } else if (r < 0.2 + trinketRate && room > 40) { // leaning book
      const w = R(12, 20);
      const h = maxH * R(0.6, 0.85);
      const a = R(10, 18);
      s += `<g transform="rotate(${f1(a)} ${f1(x)} ${yb})">${spine(x, yb, w, h, pick(BOOK_COLORS))}</g>`;
      x += w + h * Math.sin((a * Math.PI) / 180) + 2;
    } else {
      const w = Math.min(R(11, 26), x1 - x - 1);
      if (w < 6) break;
      const h = maxH * R(0.72, 0.98);
      s += spine(x, yb, w, h, pick(BOOK_COLORS));
      x += w + (rnd() < 0.15 ? 1.5 : 0);
    }
  }
  return s;
}

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="${ID}-wall" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#22392f"/><stop offset=".6" stop-color="#2f4d3d"/><stop offset="1" stop-color="#2a4436"/>
</linearGradient>
<pattern id="${ID}-damask" width="60" height="80" patternUnits="userSpaceOnUse">
  <path d="M30,8 q10,14 0,28 q-10,-14 0,-28z M30,44 q14,8 22,0 q-8,14 -22,8 q-14,6 -22,-8 q8,8 22,0z" fill="#3b5d4a" opacity=".55"/>
  <circle cx="0" cy="40" r="3" fill="#3b5d4a" opacity=".5"/><circle cx="60" cy="40" r="3" fill="#3b5d4a" opacity=".5"/>
</pattern>
<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0d1838"/><stop offset=".7" stop-color="#1d3266"/><stop offset="1" stop-color="#3a4f7e"/>
</linearGradient>
<radialGradient id="${ID}-moonglow" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#fff6d8" stop-opacity=".8"/><stop offset=".35" stop-color="#cfd8ff" stop-opacity=".25"/><stop offset="1" stop-color="#cfd8ff" stop-opacity="0"/>
</radialGradient>
<linearGradient id="${ID}-wood" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#4a2216"/><stop offset=".5" stop-color="#6a3320"/><stop offset="1" stop-color="#4a2216"/>
</linearGradient>
<linearGradient id="${ID}-shelfback" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1c0f0a"/><stop offset=".35" stop-color="#2e1a12"/><stop offset="1" stop-color="#3a2216"/>
</linearGradient>
<linearGradient id="${ID}-floor" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#3b1f14"/><stop offset="1" stop-color="#6b3a22"/>
</linearGradient>
<linearGradient id="${ID}-curtain" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#5a1420"/><stop offset=".25" stop-color="#8e2a36"/><stop offset=".5" stop-color="#6a1a26"/><stop offset=".75" stop-color="#94303c"/><stop offset="1" stop-color="#5a1420"/>
</linearGradient>
<linearGradient id="${ID}-marble" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#4f5e55"/><stop offset=".5" stop-color="#3c4a43"/><stop offset="1" stop-color="#55655b"/>
</linearGradient>
<radialGradient id="${ID}-fire" cx=".5" cy="1" r="1">
  <stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffb63a"/><stop offset=".75" stop-color="#e2531c"/><stop offset="1" stop-color="#a02a10"/>
</radialGradient>
<radialGradient id="${ID}-fireglow" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ff9a3a" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${ID}-lampglow" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ffe7a0" stop-opacity=".6"/><stop offset=".3" stop-color="#ffd47a" stop-opacity=".26"/><stop offset="1" stop-color="#ffc860" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${ID}-lampsoft" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ffd98a" stop-opacity=".22"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${ID}-vignette" cx=".55" cy=".55" r=".75">
  <stop offset=".55" stop-color="#0a0610" stop-opacity="0"/><stop offset="1" stop-color="#0a0610" stop-opacity=".45"/>
</radialGradient>
<linearGradient id="${ID}-gold" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f0d27a"/><stop offset=".5" stop-color="#c49a3a"/><stop offset="1" stop-color="#8a6420"/>
</linearGradient>
<linearGradient id="${ID}-velvet" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#6a1a26"/><stop offset=".5" stop-color="#8f2c38"/><stop offset="1" stop-color="#5e1520"/>
</linearGradient>
<linearGradient id="${ID}-glass" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<linearGradient id="${ID}-shade" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#2f7a4a"/><stop offset="1" stop-color="#14512c"/>
</linearGradient>
<pattern id="${ID}-tartan" width="28" height="28" patternUnits="userSpaceOnUse">
  <rect width="28" height="28" fill="#2f5a3e"/>
  <rect x="0" y="10" width="28" height="8" fill="#22402c"/><rect x="10" y="0" width="8" height="28" fill="#22402c" opacity=".8"/>
  <rect x="0" y="13" width="28" height="2" fill="#a8323e"/><rect x="13" y="0" width="2" height="28" fill="#a8323e"/>
  <rect x="0" y="3" width="28" height="1" fill="#d8b24a" opacity=".7"/><rect x="3" y="0" width="1" height="28" fill="#d8b24a" opacity=".7"/>
</pattern>
<clipPath id="${ID}-win"><path d="M445,590 V180 A100,100 0 0 1 645,180 V590 Z"/></clipPath>
<clipPath id="${ID}-framebar"><rect x="764" y="112" width="26" height="256"/></clipPath>
<clipPath id="${ID}-satchel"><rect x="780" y="880" width="112" height="120"/></clipPath>
<clipPath id="${ID}-firebox"><path d="M780,760 V600 A80,70 0 0 1 940,600 V760 Z"/></clipPath>
`;

// ---------------------------------------------------------------- the room
function room() {
  let s = '';
  // wall + damask + wainscot
  s += `<rect width="1600" height="800" fill="url(#${ID}-wall)"/>`;
  s += `<rect width="1600" height="600" fill="url(#${ID}-damask)"/>`;
  s += `<rect y="0" width="1600" height="26" fill="#3a1d12"/><rect y="26" width="1600" height="8" fill="#6a3a22"/><rect y="34" width="1600" height="3" fill="${GOLD}" opacity=".6"/>`;
  s += `<rect y="600" width="1600" height="180" fill="#4a2618"/><rect y="596" width="1600" height="10" fill="#6e3a22"/><rect y="604" width="1600" height="2" fill="${GOLD}" opacity=".5"/>`;
  for (let x = 20; x < 1600; x += 110) {
    s += `<rect x="${x}" y="622" width="90" height="140" rx="3" fill="#53291a" stroke="#341609" stroke-width="2"/><rect x="${x + 8}" y="630" width="74" height="124" rx="2" fill="none" stroke="#6b3a24" stroke-width="1.5"/>`;
  }
  // floor with perspective planks (vanishing point ~ (800,300))
  s += `<rect y="780" width="1600" height="220" fill="url(#${ID}-floor)"/>`;
  for (let xb = -900; xb <= 2500; xb += 70) {
    const xt = 800 + (xb - 800) * 0.686;
    s += `<line x1="${f1(xt)}" y1="780" x2="${xb}" y2="1000" stroke="#2a140c" stroke-width="2" opacity=".7"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const y = R(790, 995);
    const xb = -900 + Math.floor(R(0, 48)) * 70 + 35;
    const tFac = (y - 300) / 700;
    const xc = 800 + (xb - 800) * tFac;
    s += `<line x1="${f1(xc - 24 * tFac)}" y1="${f1(y)}" x2="${f1(xc + 24 * tFac)}" y2="${f1(y)}" stroke="#2a140c" stroke-width="2" opacity=".6"/>`;
  }
  // skirting board
  s += `<rect y="770" width="1600" height="18" fill="#2e150c"/><rect y="770" width="1600" height="3" fill="#7a4428"/>`;
  return s;
}

// ---------------------------------------------------------------- left bookcase
function bookcase() {
  let s = '';
  s += `<rect x="-10" y="0" width="406" height="800" fill="url(#${ID}-wood)"/>`;
  const rows = [[48, 175], [189, 310], [324, 445], [459, 580], [594, 715]];
  for (const [top, bot] of rows) {
    for (const [a, b] of [[18, 190], [204, 378]]) {
      s += `<rect x="${a}" y="${top}" width="${b - a}" height="${bot - top}" fill="url(#${ID}-shelfback)"/>`;
      s += fillShelf(a, b, bot, bot - top - 12, 0.08);
      s += `<rect x="${a}" y="${top}" width="${b - a}" height="14" fill="#000" opacity=".28"/>`;
    }
    s += `<rect x="10" y="${bot}" width="378" height="14" fill="#6e3a24" stroke="#3a1a0e" stroke-width="2"/><rect x="10" y="${bot}" width="378" height="3" fill="#9a5a36" opacity=".8"/>`;
  }
  // uprights and cornice
  s += `<rect x="190" y="40" width="14" height="690" fill="#5a2c1a" stroke="#3a1a0e" stroke-width="2"/>`;
  s += `<rect x="378" y="0" width="18" height="800" fill="#5e2e1c" stroke="#3a1a0e" stroke-width="2"/><rect x="380" y="0" width="4" height="800" fill="#8a4a2e" opacity=".6"/>`;
  s += `<rect x="0" y="0" width="396" height="48" fill="#4a2416"/><rect x="0" y="34" width="400" height="10" fill="#7a4228" stroke="#3a1a0e" stroke-width="2"/><rect x="0" y="40" width="400" height="2" fill="${GOLD}" opacity=".6"/>`;
  s += `<rect x="0" y="729" width="396" height="60" fill="#4a2416"/><rect x="20" y="740" width="160" height="40" fill="#5a2c1c" stroke="#3a1a0e" stroke-width="2"/><rect x="210" y="740" width="160" height="40" fill="#5a2c1c" stroke="#3a1a0e" stroke-width="2"/>`;
  s += `<circle cx="100" cy="760" r="4" fill="${BRASS}"/><circle cx="290" cy="760" r="4" fill="${BRASS}"/>`;
  // brass lock plates on the two plinth drawers (round 2): the left one holds the key in one of
  // its spots, the right one is an empty decoy. The plate is repeated in `foreground` so a key in
  // the lock disappears INTO it.
  s += lockPlate(60, 748) + lockPlate(250, 748);
  s += ladder();
  return s;
}
// The library ladder leaning on the shelves. Drawn in the background AND again, identically, in
// the foreground (round 2), so things on the shelves can sit behind its rails and rungs.
function ladder() {
  let s = `<path d="M296,808 L330,60 M356,808 L372,60" stroke="#2e140a" stroke-width="11" stroke-linecap="round"/><path d="M296,808 L330,60 M356,808 L372,60" stroke="#8a5430" stroke-width="7" stroke-linecap="round"/>`;
  for (let i = 1; i < 14; i++) {
    const t = i / 14, y = 808 - t * 748;
    s += `<line x1="${f1(296 + t * 34)}" y1="${f1(y)}" x2="${f1(356 + t * 16)}" y2="${f1(y)}" stroke="#6a3a20" stroke-width="5"/>`;
  }
  s += `<path d="M326,60 q22,-22 50,0" stroke="${BRASS}" stroke-width="4" fill="none"/>`;
  return s;
}
function lockPlate(cx, cy) {
  return `<path d="M${cx - 5},${cy - 7} h10 v9 q0,5 -5,7 q-5,-2 -5,-7z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.2"/><circle cx="${cx}" cy="${cy - 2}" r="1.6" fill="#1a0e06"/><path d="M${cx - 0.8},${cy - 1} h1.6 v4 h-1.6z" fill="#1a0e06"/>`;
}

// ---------------------------------------------------------------- window, curtains, telescope
function windowArea() {
  let s = '';
  // frame
  s += `<path d="M432,604 V178 A113,113 0 0 1 658,178 V604 Z" fill="#8a7a5c" stroke="#4a3e2a" stroke-width="3"/>`;
  s += `<path d="M445,590 V180 A100,100 0 0 1 645,180 V590 Z" fill="url(#${ID}-sky)"/>`;
  // sky contents
  s += `<g clip-path="url(#${ID}-win)">`;
  s += `<circle class="${ID}-moonhalo" cx="598" cy="150" r="70" fill="url(#${ID}-moonglow)"/>`;
  s += `<circle cx="598" cy="150" r="24" fill="#f6eecb"/><circle cx="609" cy="143" r="21" fill="url(#${ID}-sky)" opacity="0"/>`;
  s += `<circle cx="590" cy="144" r="5" fill="#e2d8b0"/><circle cx="604" cy="160" r="3.5" fill="#e2d8b0"/><circle cx="607" cy="141" r="2.5" fill="#e2d8b0"/>`;
  // Every 6th star twinkles (ANIMATION, see `style`). The class is chosen from the loop index,
  // never from rnd(): an extra rnd() call here would reshuffle every bit of clutter drawn after
  // it and move hidden objects relative to their decoys. Stars near the owl's perch stay still,
  // so nothing that changes ever sits beside a hidden object.
  let tw = 0;
  for (let i = 0; i < 70; i++) {
    const x = R(448, 642), y = R(80, 560), r = R(0.6, 1.9);
    const nearOwl = x > 470 && x < 550 && y > 325 && y < 415;
    const cls = i % 6 === 0 && !nearOwl ? ` class="${ID}-twinkle ${ID}-tw${tw++ % 4}"` : '';
    s += `<circle${cls} cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff8de" opacity="${f1(R(0.5, 1))}"/>`;
  }
  // two twinkle stars
  s += `<path class="${ID}-sparkle" d="M500,120 l3,9 9,3 -9,3 -3,9 -3,-9 -9,-3 9,-3z" fill="#fff6c8"/><path class="${ID}-sparkle ${ID}-sparkle-b" d="M530,470 l2,6 6,2 -6,2 -2,6 -2,-6 -6,-2 6,-2z" fill="#fff6c8"/>`;
  // a thin wisp of cloud that drifts across the moon (ANIMATION). Inside the window clip, so it
  // only ever shows through the glass; its rest position sits just right of the moon.
  s += `<g class="${ID}-cloud"><path d="M560,176 q10,-9 26,-7 q10,-8 26,-3 q16,-3 24,5 q8,1 8,5 q-40,5 -84,0z" fill="#c9d2f2" opacity=".2"/><path d="M572,168 q18,-5 40,-1" stroke="#e8ecff" stroke-width="1.5" fill="none" opacity=".18"/></g>`;
  // distant rooftops & a tree branch outside
  s += `<path d="M445,560 l30,-30 25,0 0,-20 12,0 0,20 20,0 30,-28 32,28 20,0 0,-40 40,0 0,90 -209,0z" fill="#101a30"/>`;
  s += `<rect x="498" y="545" width="7" height="9" fill="#f2c860" opacity=".8"/><rect class="${ID}-houselight" x="590" y="530" width="6" height="8" fill="#f2c860" opacity=".7"/>`;
  s += `<path d="M440,395 q40,-8 70,0 q30,6 60,-14 l4,4 q-30,22 -64,18 q-34,-6 -70,2z" fill="#1a1426"/>`;
  s += `<path d="M560,382 q14,-22 34,-26 l2,3 q-20,6 -32,26z M530,397 q-6,-20 4,-34 l3,1 q-8,14 -3,33z" fill="#1a1426"/>`;
  for (let i = 0; i < 10; i++) {
    const x = R(470, 600), y = R(355, 400);
    s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="3" fill="#1e1a30" transform="rotate(${f1(R(-50, 50))} ${f1(x)} ${f1(y)})"/>`;
  }
  s += `</g>`;
  // glazing bars
  s += `<g fill="#9a8a6a" stroke="#4a3e2a" stroke-width="2"><rect x="540" y="78" width="10" height="512"/><rect x="445" y="250" width="200" height="9"/><rect x="445" y="420" width="200" height="9"/></g>`;
  s += `<path d="M445,590 V180 A100,100 0 0 1 645,180 V590" fill="none" stroke="#5a4c34" stroke-width="5"/>`;
  // sill
  s += `<rect x="424" y="590" width="242" height="18" fill="#9a8a6a" stroke="#4a3e2a" stroke-width="2"/><rect x="430" y="608" width="230" height="8" fill="#000" opacity=".25"/>`;
  // a few sill things: a small potted cactus and a candle stub
  s += `<path d="M452,590 l4,-16 h22 l4,16z" fill="#b5653a" stroke="#6a3a1e" stroke-width="1.5"/><path d="M461,574 q-2,-20 6,-22 q8,2 6,22z" fill="#4f7a3e" stroke="#2a4a20" stroke-width="1.5"/>`;
  s += `<path d="M520,590 h26 l-4,-6 h-18z" fill="${BRASS}" stroke="#6a4a14"/><rect x="528" y="566" width="10" height="18" fill="#eee2c0" stroke="#a89870"/>`;
  // curtain rod
  s += `<rect x="392" y="40" width="318" height="8" rx="4" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.5"/><circle cx="392" cy="44" r="9" fill="url(#${ID}-gold)" stroke="#6a4a14"/><circle cx="710" cy="44" r="9" fill="url(#${ID}-gold)" stroke="#6a4a14"/>`;
  for (let x = 405; x < 700; x += 18) s += `<circle cx="${x}" cy="48" r="5" fill="none" stroke="${BRASS}" stroke-width="2"/>`;
  // curtains (left gathered with a tie-back, right one too)
  // The LEFT curtain sways in a draught (ANIMATION: a skew hinged at the rod, ≤ 3 units at the
  // hem). Only the left one: the right curtain's hem sits beside the compass on the sill.
  s += `<g class="${ID}-curtain">`;
  s += `<path d="M398,50 h82 q-6,180 -10,330 q-10,30 0,60 q-8,170 -30,350 h-60 z" fill="url(#${ID}-curtain)" stroke="#3a0a12" stroke-width="2"/>`;
  s += `<path d="M416,60 q6,180 22,330 M442,60 q4,180 20,330 M432,440 q-4,150 -14,340 M456,440 q-10,160 -26,340" stroke="#4a0c16" stroke-width="2" fill="none" opacity=".7"/>`;
  s += `<path d="M396,404 q40,8 78,-4" stroke="${BRASS}" stroke-width="7" fill="none"/><path d="M470,402 l-6,40 h14z" fill="#c9a24a" stroke="#6a4a14" stroke-width="1.5"/>`;
  s += `</g>`;
  s += `<path d="M622,50 h88 v730 h-60 q-22,-180 -28,-340 q10,-30 0,-60 q-4,-150 0,-330z" fill="url(#${ID}-curtain)" stroke="#3a0a12" stroke-width="2"/>`;
  s += `<path d="M648,60 q-2,180 -12,330 M676,60 v720 M664,440 q4,160 10,340 M694,60 v720" stroke="#4a0c16" stroke-width="2" fill="none" opacity=".7"/>`;
  // tie-backs with tassels
  s += `<path d="M630,400 q40,10 82,2" stroke="${BRASS}" stroke-width="7" fill="none"/>`;
  s += `<path d="M714,404 l-6,40 h14z" fill="#c9a24a" stroke="#6a4a14" stroke-width="1.5"/>`;
  // moonlight pooling on the floor
  s += `<path d="M470,610 L640,610 L760,1000 L380,1000 Z" fill="#b8c8ff" opacity=".06"/>`;
  return s;
}

function telescope() {
  let s = '';
  // tripod
  s += `<g stroke="#4a2a18" stroke-width="7" stroke-linecap="round"><line x1="560" y1="485" x2="498" y2="815"/><line x1="560" y1="485" x2="624" y2="808"/><line x1="560" y1="485" x2="566" y2="826"/></g>`;
  s += `<g stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"><line x1="560" y1="485" x2="498" y2="815"/><line x1="560" y1="485" x2="624" y2="808"/></g>`;
  s += `<path d="M520,700 L604,700" stroke="${BRASS}" stroke-width="3"/>`;
  s += `<ellipse cx="560" cy="826" rx="60" ry="8" fill="#000" opacity=".25"/>`;
  // tube, tilted toward the moon
  s += `<g transform="translate(560 480) rotate(-32)">`;
  s += `<rect x="-112" y="-12" width="200" height="24" rx="4" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2"/>`;
  s += `<rect x="86" y="-16" width="40" height="32" rx="3" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2"/>`;
  s += `<rect x="-150" y="-7" width="40" height="14" rx="2" fill="#b08a3a" stroke="#6a4a14" stroke-width="2"/>`;
  s += `<rect x="-40" y="-13" width="10" height="26" fill="#8a6420"/><rect x="30" y="-13" width="10" height="26" fill="#8a6420"/>`;
  s += `<rect x="-100" y="-9" width="180" height="4" fill="#fff" opacity=".3"/>`;
  s += `</g><circle cx="560" cy="485" r="9" fill="#6a4a14"/>`;
  return s;
}

// ---------------------------------------------------------------- fireplace
function fireplace() {
  let s = '';
  // chimney breast (slightly lighter wall) and portrait
  s += `<rect x="706" y="37" width="318" height="420" fill="#2c4838"/><rect x="706" y="37" width="318" height="420" fill="url(#${ID}-damask)"/>`;
  s += `<rect x="770" y="118" width="190" height="244" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="3"/>`;
  s += `<rect x="784" y="132" width="162" height="216" fill="#7a5a26" stroke="#5a3a10" stroke-width="2"/>`;
  s += `<rect x="790" y="138" width="150" height="204" fill="#2e2a1e"/>`;
  // the professor's ancestor: coat, cravat, face, mutton chops, bald head
  s += `<path d="M796,342 q8,-70 69,-78 q61,8 69,78z" fill="#1d2430"/>`;
  s += `<path d="M850,268 l15,32 15,-32z" fill="#e8e0cc"/><path d="M858,272 l7,16 7,-16z" fill="#7a2430"/>`;
  s += `<ellipse cx="865" cy="222" rx="34" ry="42" fill="#d9a882"/>`;
  s += `<path d="M831,220 q-6,40 18,56 q-12,-28 -6,-48z M899,220 q6,40 -18,56 q12,-28 6,-48z" fill="#cfcbc2"/>`;
  s += `<path d="M836,200 q4,-28 29,-30 q25,2 29,30 q-6,-12 -12,-14 q-17,-4 -34,0 q-6,2 -12,14z" fill="#cfcbc2"/>`;
  s += `<path d="M850,218 q5,-3 10,0 M870,218 q5,-3 10,0" stroke="#3a2418" stroke-width="2.5" fill="none"/><path d="M865,222 q-4,14 2,18" stroke="#9a6a50" stroke-width="2" fill="none"/>`;
  s += `<path d="M852,248 q13,6 26,0" stroke="#7a4a3a" stroke-width="2.5" fill="none"/>`;
  s += `<rect x="790" y="138" width="150" height="204" fill="#d8c48a" opacity=".08"/>`;
  s += `<rect x="838" y="350" width="54" height="9" fill="#e8d8a0" stroke="#6a4a14" stroke-width="1"/>`;
  // surround
  s += `<rect x="712" y="470" width="306" height="310" fill="url(#${ID}-marble)" stroke="#232c27" stroke-width="3"/>`;
  for (let i = 0; i < 9; i++) {
    const x = R(720, 1000), y = R(480, 760);
    s += `<path d="M${f1(x)},${f1(y)} q${f1(R(-20, 20))},${f1(R(8, 20))} ${f1(R(-30, 30))},${f1(R(20, 40))}" stroke="#7a8a80" stroke-width="1.2" fill="none" opacity=".6"/>`;
  }
  s += `<rect x="726" y="480" width="34" height="300" fill="#465650" stroke="#232c27" stroke-width="2"/><rect x="970" y="480" width="34" height="300" fill="#465650" stroke="#232c27" stroke-width="2"/>`;
  // firebox
  s += `<path d="M772,780 V600 A88,76 0 0 1 948,600 V780 Z" fill="#2a2420" stroke="#1a1410" stroke-width="3"/>`;
  s += `<g clip-path="url(#${ID}-firebox)"><rect x="770" y="520" width="180" height="260" fill="#2a1410"/>`;
  for (let y = 530; y < 780; y += 16) {
    const off = (y / 16) % 2 ? 0 : 18;
    for (let x = 770 + off; x < 950; x += 36) s += `<rect x="${x}" y="${y}" width="34" height="14" fill="#4a1e14" opacity=".9"/>`;
  }
  s += `<ellipse cx="860" cy="700" rx="110" ry="90" fill="url(#${ID}-fireglow)"/>`;
  // The fire is the scene's signature motion (ANIMATION, see `style`): the brick glow pulses,
  // each flame layer flickers on its own clock, two loose tongues lick up, embers rise. All of
  // it lives inside the firebox clip and well right of the magnifying glass on the hearth.
  // (Round 2: ry 58→48, cy 690→684, so the pulsing glow's box stops above the desk top at 728 —
  // the open book there now hides objects. Below 728 the desk covered it anyway.)
  s += `<ellipse class="${ID}-hearthglow" cx="862" cy="684" rx="56" ry="48" fill="url(#${ID}-fireglow)" opacity=".5"/>`;
  // flames
  s += `<path class="${ID}-flame" d="M800,725 q-6,-40 14,-62 q-2,24 12,30 q-4,-44 22,-78 q0,40 18,52 q6,-30 26,-44 q-8,34 8,56 q10,-14 24,-18 q-10,26 -2,64z" fill="url(#${ID}-fire)"/>`;
  s += `<path class="${ID}-tongue" d="M818,718 q-6,-26 2,-48 q8,22 14,48z" fill="#ff9a32" opacity=".8"/>`;
  s += `<path class="${ID}-tongue ${ID}-tongue-b" d="M896,718 q2,-30 12,-48 q4,26 -2,48z" fill="#ff9a32" opacity=".8"/>`;
  s += `<path class="${ID}-flame-inner" d="M826,725 q-2,-26 14,-38 q2,20 12,22 q2,-28 20,-44 q-4,30 10,42 q8,-10 16,-12 q-6,16 -2,30z" fill="#ffe680" opacity=".9"/>`;
  // logs + grate
  s += `<rect x="790" y="722" width="140" height="18" rx="9" fill="#5a3420" stroke="#2a160c" stroke-width="2" transform="rotate(-4 860 730)"/><rect x="800" y="732" width="120" height="16" rx="8" fill="#6a3e26" stroke="#2a160c" stroke-width="2" transform="rotate(5 860 740)"/>`;
  s += `<path d="M786,750 h148 M796,750 v-14 M820,750 v-16 M844,750 v-16 M868,750 v-16 M892,750 v-16 M916,750 v-14" stroke="#1a1410" stroke-width="4"/>`;
  // embers: fixed start points (no rnd() — see the stars), each rises ≤ 115 units and fades out
  // long before the arch, so none ever leaves the firebox toward the mantel objects.
  const EMBERS = [[826, 708, 1.8], [842, 700, 1.4], [851, 712, 2.2], [864, 704, 1.6], [873, 710, 2], [884, 702, 1.5], [895, 709, 1.9], [858, 716, 1.3]];
  EMBERS.forEach(([x, y, r], i) => {
    s += `<circle class="${ID}-ember ${ID}-ember${i}" cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? '#ffc45a' : '#ff8a2a'}" opacity="0"/>`;
  });
  s += `</g>`;
  // mantel shelf
  s += `<rect x="694" y="452" width="342" height="20" fill="#6a3420" stroke="#3a1a0e" stroke-width="2"/><rect x="694" y="452" width="342" height="4" fill="#a05a34"/><rect x="704" y="472" width="322" height="10" fill="#4a2416"/>`;
  s += `<path d="M716,482 h26 l-6,24 h-14z M988,482 h26 l-6,24 h-14z" fill="#5a2c1a" stroke="#3a1a0e" stroke-width="1.5"/>`;
  // hearth
  s += `<rect x="700" y="778" width="330" height="16" fill="#3a4540" stroke="#1e2622" stroke-width="2"/>`;
  // mantel items ------------------------------------------------
  // clock
  s += `<ellipse cx="865" cy="452" rx="54" ry="5" fill="#000" opacity=".3"/>`;
  s += `<path d="M820,452 v-48 q0,-46 45,-50 q45,4 45,50 v48z" fill="#5a2a18" stroke="#2e140a" stroke-width="2.5"/><rect x="812" y="440" width="106" height="12" fill="#6e3a22" stroke="#2e140a" stroke-width="2"/>`;
  s += `<circle cx="865" cy="404" r="29" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2"/><circle cx="865" cy="404" r="23" fill="#f2e8cc" stroke="#8a6a2a" stroke-width="1.5"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    s += `<line x1="${f1(865 + Math.sin(a) * 18)}" y1="${f1(404 - Math.cos(a) * 18)}" x2="${f1(865 + Math.sin(a) * 21)}" y2="${f1(404 - Math.cos(a) * 21)}" stroke="#2a2018" stroke-width="2"/>`;
  }
  s += `<path d="M865,404 L865,388 M865,404 L878,410" stroke="#1a1410" stroke-width="2.5" stroke-linecap="round"/>`;
  // second hand (ANIMATION: ticks once a second). The unpainted r=19 circle makes the group's
  // fill-box symmetric about the pivot, so transform-origin "center" is the clock's arbor.
  s += `<g class="${ID}-second"><circle cx="865" cy="404" r="19" fill="none"/><path d="M865,409 V386" stroke="#9a2a1e" stroke-width="1.2" stroke-linecap="round"/></g>`;
  s += `<circle cx="865" cy="404" r="2.5" fill="#1a1410"/>`;
  s += `<circle cx="865" cy="352" r="6" fill="url(#${ID}-gold)" stroke="#6a4a14"/>`;
  // candles (lit) in brass sticks
  // ANIMATION: each flame flickers and its halo breathes, on different clocks per candle.
  for (const [ci, cx] of [728, 1002].entries()) {
    s += `<path d="M${cx - 14},452 h28 l-6,-8 h-16z M${cx - 3},444 h6 v-34 h-6z M${cx - 10},410 h20 v-4 h-20z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.5"/>`;
    s += `<rect x="${cx - 5}" y="366" width="10" height="40" fill="#f2e8d0" stroke="#b8a888" stroke-width="1.5"/><path d="M${cx - 5},372 q4,4 2,12" stroke="#d8ccb0" stroke-width="2" fill="none"/>`;
    s += `<circle class="${ID}-candleglow ${ID}-cg${ci}" cx="${cx}" cy="352" r="22" fill="url(#${ID}-lampglow)"/><path class="${ID}-candle ${ID}-cf${ci}" d="M${cx},348 q-6,8 0,16 q6,-8 0,-16z" fill="#ffd25a" stroke="#ff9a2a" stroke-width="1"/><line x1="${cx}" y1="362" x2="${cx}" y2="366" stroke="#2a1a10" stroke-width="1.5"/>`;
  }
  // books + small objects
  s += `<rect x="752" y="440" width="50" height="12" fill="#2f5a46" stroke="#1a3426" stroke-width="1.5"/><rect x="756" y="430" width="44" height="10" fill="#7a2430" stroke="#4a1018" stroke-width="1.5"/><rect x="760" y="422" width="36" height="8" fill="#b5863a" stroke="#6a4a14" stroke-width="1.5"/>`;
  s += `<path d="M948,452 q-8,-18 2,-34 v-10 h14 v10 q10,16 2,34z" fill="#33507a" stroke="#1a2a44" stroke-width="2"/><path d="M950,430 h28" stroke="${GOLD}" stroke-width="2"/>`;
  // ship in a bottle lying on its side
  s += `<ellipse cx="780" cy="413" rx="0" ry="0"/>`;
  return s;
}

// ---------------------------------------------------------------- curiosity cabinet
function cabinet() {
  let s = '';
  s += `<rect x="1046" y="70" width="238" height="660" fill="#5a2a1a" stroke="#2e140a" stroke-width="3"/>`;
  s += `<path d="M1040,70 h250 l-10,-24 h-230z" fill="#6e3622" stroke="#2e140a" stroke-width="2.5"/><path d="M1110,46 q55,-34 110,0z" fill="#6e3622" stroke="#2e140a" stroke-width="2.5"/><circle cx="1165" cy="34" r="6" fill="url(#${ID}-gold)"/>`;
  const shelves = [215, 345, 475, 605];
  s += `<rect x="1060" y="84" width="210" height="620" fill="#2a1a14"/>`;
  s += `<rect x="1060" y="84" width="210" height="620" fill="#c89a6a" opacity=".08"/>`;
  let top = 84;
  for (const yb of shelves) {
    s += `<rect x="1060" y="${top}" width="210" height="12" fill="#000" opacity=".3"/>`;
    top = yb + 10;
  }
  // shelf 1 (y 215): bottles + ammonite
  s += bottles(1068, 1158, 215);
  s += `<path d="M1164,215 h22 v-10 h-22z" fill="#5a2a1a" stroke="#2e140a" stroke-width="1.5"/><circle cx="1175" cy="198" r="8" fill="#9ab8a0" stroke="#4a6a50" stroke-width="1.5"/>`;
  s += ammonite(1186, 200, 15) + ammonite(1232, 204, 11);
  s += `<path d="M1250,215 q-4,-20 6,-28 q8,6 6,28z" fill="#a6c4d8" stroke="#4a6a80" stroke-width="1.5" opacity=".9"/>`;
  // shelf 2 (y 345): bird skull on a stand, bones, shells
  s += birdSkull(1100, 330);
  s += `<path d="M1150,345 l10,-4 l40,-6 l10,6 l-4,4 l-6,-3 l-40,6 l-6,3z" fill="#e6dcc0" stroke="#8a7a5a" stroke-width="1.5"/>`;
  s += `<path d="M1172,334 v-30 h22 v30z" fill="#a6c4d8" fill-opacity=".4" stroke="#6a8aa0" stroke-width="1.5"/><path d="M1170,304 h26 v-4 h-26z" fill="#7a5a3a"/><path d="M1178,330 q6,-14 2,-22 q8,6 6,22z" fill="#c45a3a" opacity=".85"/>`;
  s += `<path d="M1204,332 q8,-10 16,0 q-8,8 -16,0z" fill="#c4a07a" stroke="#6a4a2a" stroke-width="1.2"/>`;
  s += `<path d="M1220,345 q4,-24 22,-26 q16,6 14,26z" fill="#e2c4a4" stroke="#8a6a50" stroke-width="1.5"/><path d="M1238,322 v23 M1228,330 l4,15 M1248,330 l-2,15" stroke="#8a6a50" stroke-width="1"/>`;
  // shelf 3 (y 475): jars with specimens, minerals — the knight hides here among ivory bits
  s += jar(1078, 475, 26, 46, '#9ac07a') + jar(1112, 475, 20, 34, '#d8a85a');
  s += `<path d="M1210,475 l6,-18 l8,8 l6,-14 l8,12 l4,12z" fill="#8a6aa8" stroke="#4a3466" stroke-width="1.5"/><path d="M1216,457 l4,18 M1230,451 l-2,24" stroke="#c8b0e0" stroke-width="1" opacity=".7"/>`;
  s += `<path d="M1246,475 q0,-14 8,-14 q8,0 8,14z" fill="#e6dcc0" stroke="#8a7a5a" stroke-width="1.5"/>`;
  s += `<ellipse cx="1150" cy="463" rx="9" ry="12" fill="#efe8d4" stroke="#8a7a5a" stroke-width="1.5"/><ellipse cx="1147" cy="458" rx="3" ry="4" fill="#fff" opacity=".6"/>`;
  s += `<path d="M1192,475 q-2,-22 6,-26 q6,4 4,26z" fill="#e6dcc0" stroke="#8a7a5a" stroke-width="1.5"/>`;
  s += `<path d="M1268,475 h-8 q-2,-10 4,-18 q6,6 4,18z" fill="#d8c8a8" stroke="#8a7a5a" stroke-width="1.2"/>`;
  // shelf 4 (y 605): beetle box, stones, a brass bell, small books
  s += `<rect x="1072" y="562" width="56" height="42" fill="#d8c8a0" stroke="#6a4a2a" stroke-width="3"/><rect x="1076" y="566" width="48" height="34" fill="#efe6cc"/>`;
  for (let i = 0; i < 6; i++) {
    const bx = 1084 + (i % 3) * 16, by = 575 + Math.floor(i / 3) * 15;
    s += `<ellipse cx="${bx}" cy="${by}" rx="4" ry="5.5" fill="${pick(['#2a5a3a', '#3a2a5a', '#7a3a1a', '#1a3a5a'])}"/><path d="M${bx - 5},${by - 3} l-3,-2 M${bx + 5},${by - 3} l3,-2 M${bx - 5},${by + 2} l-3,2 M${bx + 5},${by + 2} l3,2" stroke="#222" stroke-width="1"/>`;
  }
  s += `<ellipse cx="1150" cy="598" rx="12" ry="7" fill="#7a7a72" stroke="#444" stroke-width="1.5"/><ellipse cx="1170" cy="600" rx="9" ry="5" fill="#a89a80" stroke="#555" stroke-width="1.5"/>`;
  s += `<path d="M1196,604 q0,-26 14,-28 q14,2 14,28z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.5"/><circle cx="1210" cy="573" r="3" fill="${BRASS}"/>`;
  s += `<rect x="1234" y="590" width="30" height="14" fill="#7a2430" stroke="#4a1018" stroke-width="1.5"/><rect x="1236" y="578" width="26" height="12" fill="#23395e" stroke="#101a30" stroke-width="1.5"/>`;
  // round 2 decoys — fixed coordinates, NO rnd(): an extra draw here would reshuffle every bit of
  // clutter generated after it and move the original hidden objects relative to their decoys.
  // bottom compartment (y 615–704): a brown bottle, a specimen jar, a lidded box, two small books
  s += `<path d="M1176,704 v-26 q0,-6 5,-8 v-10 h6 v10 q5,2 5,8 v26z" fill="#6a3a1e" fill-opacity=".9" stroke="#2e140a" stroke-width="1.5"/><rect x="1180" y="656" width="8" height="4" fill="#b08a5a"/><rect x="1178" y="684" width="12" height="9" fill="#efe4c8" opacity=".8"/>`;
  s += jar(1220, 704, 22, 32, '#c8a060');
  s += `<rect x="1248" y="690" width="20" height="14" fill="#6b3a24" stroke="#3a1e10" stroke-width="1.5"/><rect x="1247" y="686" width="22" height="5" fill="#7d4a2e" stroke="#3a1e10" stroke-width="1.5"/><circle cx="1258" cy="697" r="1.6" fill="${GOLD}"/>`;
  s += `<rect x="1250" y="678" width="16" height="8" fill="#2f5a46" stroke="#1a3426" stroke-width="1.2"/>`;
  s += `<path d="M1150,704 q0,-16 10,-18 q10,2 10,18z" fill="#c4a07a" stroke="#6a4a2a" stroke-width="1.2"/>`;
  // on top of the cabinet: a carved box, a rolled parchment and a brass urn (the owl's company)
  s += `<rect x="1226" y="32" width="30" height="14" fill="#5e2e1c" stroke="#2e140a" stroke-width="1.5"/><rect x="1224" y="28" width="34" height="5" fill="#6e3622" stroke="#2e140a" stroke-width="1.5"/><circle cx="1241" cy="39" r="2" fill="${GOLD}"/>`;
  s += `<rect x="1088" y="38" width="26" height="8" rx="4" fill="#d8c494" stroke="#8a7650" stroke-width="1.2"/><circle cx="1089" cy="42" r="4" fill="#c8b484" stroke="#8a7650" stroke-width="1.2"/>`;
  s += `<path d="M1266,46 h14 l-2,-4 q4,-6 2,-12 h-14 q-2,6 2,12z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.2"/><path d="M1268,30 h10 v-3 h-10z" fill="${BRASS}" stroke="#6a4a14" stroke-width="1"/>`;
  // shelves boards
  for (const yb of shelves) s += `<rect x="1060" y="${yb}" width="210" height="10" fill="#7a4228" stroke="#3a1a0e" stroke-width="1.5"/>`;
  // door frames + mullions + handles
  s += `<g fill="none" stroke="#6e3622" stroke-width="8"><rect x="1060" y="84" width="210" height="620"/><line x1="1165" y1="84" x2="1165" y2="704"/></g>`;
  s += `<g fill="none" stroke="#2e140a" stroke-width="1.5"><rect x="1056" y="80" width="218" height="628"/><line x1="1161" y1="84" x2="1161" y2="704"/><line x1="1169" y1="84" x2="1169" y2="704"/></g>`;
  s += `<rect x="1156" y="380" width="5" height="20" fill="url(#${ID}-gold)"/><rect x="1170" y="380" width="5" height="20" fill="url(#${ID}-gold)"/>`;
  s += lockPlate(1165, 390);
  s += `<path d="M1046,730 v20 h10 v-20z M1274,730 v20 h10 v-20z" fill="#3a1a0e"/>`;
  return s;
}

function bottles(x0, x1, yb) {
  let s = '';
  let x = x0;
  const cols = ['#4a8a6a', '#8a3a4a', '#3a6a9a', '#b08a3a', '#6a8a3a', '#5a4a8a'];
  while (x < x1 - 10) {
    const w = R(12, 20), h = R(34, 70), c = pick(cols);
    const nk = w * 0.35;
    s += `<path d="M${f1(x)},${yb} v${f1(-h * 0.6)} q0,-8 ${f1((w - nk) / 2)},-10 v${f1(-h * 0.3)} h${f1(nk)} v${f1(h * 0.3)} q${f1((w - nk) / 2)},2 ${f1((w - nk) / 2)},10 v${f1(h * 0.6)}z" fill="${c}" fill-opacity=".85" stroke="${shade(c, 0.5)}" stroke-width="1.5"/>`;
    s += `<rect x="${f1(x + (w - nk) / 2)}" y="${f1(yb - h * 0.9 - 14)}" width="${f1(nk)}" height="6" fill="#b08a5a"/>`;
    s += `<rect x="${f1(x + 2)}" y="${f1(yb - h * 0.5)}" width="${f1(w - 4)}" height="${f1(h * 0.2)}" fill="#efe4c8"/>`;
    s += `<rect x="${f1(x + 2)}" y="${f1(yb - h * 0.55)}" width="2.5" height="${f1(h * 0.45)}" fill="#fff" opacity=".4"/>`;
    x += w + R(2, 6);
  }
  return s;
}
function ammonite(cx, cy, r) {
  let d = '';
  let a = 0, rr = r;
  d += `M${f1(cx + rr)},${cy}`;
  for (let i = 0; i < 40; i++) { a += 0.42; rr *= 0.955; d += ` L${f1(cx + Math.cos(a) * rr)},${f1(cy + Math.sin(a) * rr)}`; }
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#c8b08a" stroke="#6a5a3a" stroke-width="1.5"/><path d="${d}" fill="none" stroke="#6a5a3a" stroke-width="1.3"/>`;
  for (let i = 0; i < 14; i++) {
    const b = (i / 14) * Math.PI * 2;
    s += `<line x1="${f1(cx + Math.cos(b) * r * 0.62)}" y1="${f1(cy + Math.sin(b) * r * 0.62)}" x2="${f1(cx + Math.cos(b) * r)}" y2="${f1(cy + Math.sin(b) * r)}" stroke="#8a7a5a" stroke-width="1"/>`;
  }
  return s;
}
function birdSkull(cx, cy) {
  return `<path d="M${cx - 18},${cy + 15} h36 l-4,-6 h-28z" fill="#5a2a1a" stroke="#2e140a" stroke-width="1.5"/><rect x="${cx - 2}" y="${cy - 2}" width="4" height="12" fill="#5a2a1a"/>` +
    `<path d="M${cx - 16},${cy - 6} q0,-16 16,-16 q12,0 14,10 l26,8 l-26,4 q-4,8 -14,8 q-16,0 -16,-14z" fill="#ece2c8" stroke="#8a7a5a" stroke-width="1.8"/>` +
    `<circle cx="${cx + 4}" cy="${cy - 10}" r="5" fill="#3a2a1e"/><path d="M${cx - 12},${cy - 2} q6,4 12,0" stroke="#8a7a5a" stroke-width="1.2" fill="none"/>`;
}
function jar(x, yb, w, h, c) {
  return `<rect x="${x}" y="${yb - h}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity=".55" stroke="${shade(c, 0.45)}" stroke-width="1.5"/><rect x="${x - 2}" y="${yb - h - 6}" width="${w + 4}" height="7" fill="#7a5a3a" stroke="#3a2a1a" stroke-width="1"/>` +
    `<path d="M${x + w * 0.3},${yb - 6} q${w * 0.4},${-h * 0.4} ${w * 0.1},${-h * 0.7} q${w * 0.3},${h * 0.3} ${w * 0.3},${h * 0.7}" fill="${shade(c, 0.6)}" opacity=".7"/><rect x="${x + 3}" y="${yb - h + 4}" width="3" height="${h - 10}" fill="#fff" opacity=".35"/>`;
}

// ---------------------------------------------------------------- right wall: map + small portraits
function rightWall() {
  let s = '';
  s += `<rect x="1306" y="86" width="284" height="222" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="3"/>`;
  s += `<rect x="1318" y="98" width="260" height="198" fill="#e4cf9c"/>`;
  s += `<rect x="1318" y="98" width="260" height="198" fill="#a8c0b8" opacity=".35"/>`;
  // coastlines
  const blob = (cx, cy, rx, ry, n) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = R(0.7, 1.15);
      d += (i ? ' L' : 'M') + f1(cx + Math.cos(a) * rx * k) + ',' + f1(cy + Math.sin(a) * ry * k);
    }
    return d + 'z';
  };
  s += `<path d="${blob(1385, 175, 50, 55, 22)}" fill="#d8bc82" stroke="#7a5a2a" stroke-width="1.8"/>`;
  s += `<path d="${blob(1500, 220, 48, 40, 20)}" fill="#d8bc82" stroke="#7a5a2a" stroke-width="1.8"/>`;
  s += `<path d="${blob(1530, 130, 20, 14, 12)}" fill="#d8bc82" stroke="#7a5a2a" stroke-width="1.5"/>`;
  s += `<path d="M1380,160 l8,-6 8,6 -8,6z M1372,190 l6,-5 6,5 -6,5z" fill="#6a7a4a"/>`;
  s += `<path d="M1420,190 q40,-10 60,20" stroke="#8a2a2a" stroke-width="2" stroke-dasharray="5 4" fill="none"/><path d="M1476,204 l8,8 M1484,204 l-8,8" stroke="#8a2a2a" stroke-width="2.5"/>`;
  // compass rose (a star, not an instrument)
  s += `<g transform="translate(1356 262)"><path d="M0,-18 l4,14 14,4 -14,4 -4,14 -4,-14 -14,-4 14,-4z" fill="#7a5a2a"/><circle r="5" fill="#e4cf9c" stroke="#7a5a2a"/></g>`;
  s += `<path d="M1540,270 q10,-12 20,0 q-10,10 -20,0z" fill="#6a8a9a"/>`; // a whale-ish sea monster
  for (let i = 0; i < 8; i++) s += `<path d="M${f1(R(1330, 1560))},${f1(R(110, 290))} q4,-3 8,0 q4,3 8,0" stroke="#5a7a80" stroke-width="1.2" fill="none"/>`;
  s += `<rect x="1318" y="98" width="260" height="198" fill="none" stroke="#7a5a2a" stroke-width="2" stroke-dasharray="2 3"/>`;
  // two oval silhouettes
  for (const [cx, c] of [[1360, '#e8d8b8'], [1540, '#d8c8a8']]) {
    s += `<ellipse cx="${cx}" cy="388" rx="34" ry="44" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2"/><ellipse cx="${cx}" cy="388" rx="26" ry="35" fill="${c}"/>`;
    s += `<path d="M${cx - 18},420 q0,-16 12,-20 q-6,-6 -6,-14 q0,-14 12,-16 q12,2 12,14 q0,8 -4,12 q14,6 12,24z" fill="#2a2420"/>`;
  }
  // botanical print between them
  s += `<rect x="1416" y="340" width="70" height="96" fill="#5a2a1a" stroke="#2e140a" stroke-width="2"/><rect x="1424" y="348" width="54" height="80" fill="#efe4c8"/>`;
  s += `<path d="M1451,420 q-2,-30 2,-62" stroke="#4a6a3a" stroke-width="2" fill="none"/><path d="M1451,380 q-16,-6 -18,-18 q14,2 18,18z M1452,392 q16,-6 18,-18 q-14,2 -18,18z M1452,362 q-8,-10 0,-14 q8,4 0,14z" fill="#6a8a4a"/>`;
  // wall sconce
  s += `<path d="M1300,470 h20 v30 h-20z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.5" opacity="0"/>`;
  return s;
}

// ---------------------------------------------------------------- armchair + side table + plant
function armchair() {
  let s = '';
  s += `<ellipse cx="1440" cy="945" rx="170" ry="18" fill="#000" opacity=".3"/>`;
  // back + wings
  s += `<path d="M1330,820 V600 q0,-70 110,-76 q110,6 110,76 V820z" fill="url(#${ID}-velvet)" stroke="#3a0a12" stroke-width="3"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const bx = 1372 + c * 46 + (r % 2 ? 23 : 0), by = 590 + r * 46;
    if (bx < 1530) s += `<circle cx="${bx}" cy="${by}" r="3.5" fill="#4a0c16"/><path d="M${bx},${by} l-20,22 M${bx},${by} l20,22" stroke="#4a0c16" stroke-width="1.2" opacity=".5"/>`;
  }
  s += `<path d="M1300,640 q-6,-60 40,-60 q24,0 28,60 v140 h-68z" fill="#7a2230" stroke="#3a0a12" stroke-width="3"/>`;
  s += `<path d="M1580,640 q6,-60 -40,-60 q-24,0 -28,60 v140 h68z" fill="#7a2230" stroke="#3a0a12" stroke-width="3"/>`;
  // seat cushion
  s += `<path d="M1340,770 q100,-20 200,0 v46 q-100,12 -200,0z" fill="#9a3440" stroke="#3a0a12" stroke-width="3"/><path d="M1350,776 q90,-14 180,0" stroke="#c45a64" stroke-width="2" fill="none" opacity=".6"/>`;
  // arms
  s += `<path d="M1286,760 q-6,-34 30,-36 q34,2 36,36 v150 h-66z" fill="#8a2a36" stroke="#3a0a12" stroke-width="3"/><path d="M1290,760 q0,-26 26,-28" stroke="#b84a56" stroke-width="3" fill="none"/>`;
  s += `<path d="M1594,760 q6,-34 -30,-36 q-34,2 -36,36 v150 h66z" fill="#8a2a36" stroke="#3a0a12" stroke-width="3"/>`;
  // skirt + legs
  s += `<path d="M1340,816 q100,10 200,0 v90 h-200z" fill="#7a2230" stroke="#3a0a12" stroke-width="3"/>`;
  for (let x = 1350; x < 1540; x += 14) s += `<line x1="${x}" y1="890" x2="${x}" y2="906" stroke="#d8b24a" stroke-width="2"/>`;
  s += `<rect x="1340" y="886" width="200" height="5" fill="#d8b24a"/>`;
  s += `<path d="M1292,910 h14 l-3,30 h-8z M1574,910 h14 l-3,30 h-8z" fill="#3a1a0e"/>`;
  // blanket draped over the left arm (the part behind the glasses lives in foreground)
  s += `<path d="M1282,742 q34,-22 74,-10 q14,4 16,30 q2,60 -6,120 q-2,30 4,50 h-70 q8,-40 0,-80 q-14,-50 -18,-110z" fill="url(#${ID}-tartan)" stroke="#16301e" stroke-width="2.5"/>`;
  s += `<path d="M1300,760 q6,60 2,130 M1330,752 q8,70 4,170 M1356,750 q4,60 -4,120" stroke="#122818" stroke-width="3" fill="none" opacity=".55"/>`;
  s += `<path d="M1282,742 q34,-22 74,-10 q14,4 16,30" stroke="#5a8a6a" stroke-width="3" fill="none" opacity=".6"/>`;
  for (let i = 0; i < 12; i++) s += `<line x1="${1292 + i * 6}" y1="932" x2="${1291 + i * 6}" y2="946" stroke="#d8b24a" stroke-width="2"/>`;
  // an open book face-down on the seat
  s += `<path d="M1462,782 l34,-9 34,9 -4,9 -30,-7 -30,7z" fill="#33507a" stroke="#1a2a44" stroke-width="2"/>`;
  return s;
}

function sideTable() {
  // small round table between desk and armchair, with tea cup and a pipe
  let s = '';
  s += `<ellipse cx="1240" cy="845" rx="46" ry="12" fill="#6a3420" stroke="#3a1a0e" stroke-width="2"/><rect x="1235" y="851" width="10" height="70" fill="#5a2a1a"/><path d="M1210,930 q30,-14 60,0" stroke="#5a2a1a" stroke-width="7" fill="none"/>`;
  s += `<ellipse cx="1226" cy="838" rx="16" ry="5" fill="#efe6d4" stroke="#8a7a5a" stroke-width="1.5"/><path d="M1216,836 v-12 h20 v12z" fill="#f2ead8" stroke="#8a7a5a" stroke-width="1.5"/><path d="M1236,826 q8,0 6,7 q-2,4 -6,3" stroke="#8a7a5a" stroke-width="2" fill="none"/><path d="M1216,826 h20" stroke="#7a2430" stroke-width="2"/>`;
  // steam off the tea (ANIMATION: two wisps rise and fade in turn)
  s += `<g class="${ID}-steam"><path d="M1222,816 q-4,-8 2,-14" stroke="#fff" stroke-width="1.5" fill="none" opacity=".35"/></g>`;
  s += `<g class="${ID}-steam ${ID}-steam-b"><path d="M1230,816 q4,-8 -2,-14" stroke="#fff" stroke-width="1.5" fill="none" opacity=".35"/></g>`;
  s += `<path d="M1250,838 q14,2 20,-4 l4,-10 h8 l-2,12 q-6,8 -30,8z" fill="#4a2a18" stroke="#1e0e06" stroke-width="1.5"/>`;
  return s;
}

function plantBack() {
  let s = '';
  s += `<path d="M1520,1000 l-10,-80 h90 v80z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2.5"/><rect x="1504" y="910" width="100" height="14" fill="#c9a24a" stroke="#6a4a14" stroke-width="2"/>`;
  const leaf = (x, y, len, ang, c) => {
    const rad = (ang * Math.PI) / 180;
    const ex = x + Math.cos(rad) * len, ey = y + Math.sin(rad) * len;
    const nx = -Math.sin(rad) * len * 0.22, ny = Math.cos(rad) * len * 0.22;
    const mx = (x + ex) / 2, my = (y + ey) / 2;
    return `<path d="M${f1(x)},${f1(y)} Q${f1(mx + nx)},${f1(my + ny)} ${f1(ex)},${f1(ey)} Q${f1(mx - nx)},${f1(my - ny)} ${f1(x)},${f1(y)}z" fill="${c}" stroke="#1e3a1a" stroke-width="2"/><path d="M${f1(x)},${f1(y)} L${f1(ex)},${f1(ey)}" stroke="#1e3a1a" stroke-width="1.2" opacity=".6"/>`;
  };
  const angs = [-160, -150, -138, -126, -115, -104, -95, -86, -76, -64, -52, -40, -28, -172];
  for (const a of angs) s += leaf(1556, 912, R(120, 175), a + R(-4, 4), pick(['#3f6e3a', '#4a7d40', '#36623a', '#56884a', '#2f5a30']));
  for (const a of [-140, -110, -80, -55]) s += leaf(1556, 912, R(80, 105), a + R(-6, 6), pick(['#5a9050', '#4a7d40']));
  return { s, leaf };
}

// ---------------------------------------------------------------- the desk
function desk() {
  let s = '';
  // globe on a stand (behind/left on the desk)
  s += `<ellipse cx="640" cy="738" rx="40" ry="7" fill="#000" opacity=".3"/>`;
  s += `<path d="M618,740 h44 l-8,-12 h-28z" fill="#6a3420" stroke="#3a1a0e" stroke-width="2"/><rect x="636" y="700" width="8" height="30" fill="#6a3420"/>`;
  s += `<circle cx="640" cy="652" r="50" fill="#3f7a8a" stroke="#1e4450" stroke-width="2.5"/>`;
  s += `<path d="M606,630 q16,-14 30,-6 q6,12 -6,20 q-10,10 -2,22 q-10,4 -20,-8 q-8,-14 -2,-28z M652,618 q16,-2 24,10 q-4,8 -14,6 q-8,10 -2,22 q10,6 8,20 q-12,2 -18,-12 q-6,-24 2,-46z" fill="#c8b478" stroke="#7a6a3a" stroke-width="1.5"/>`;
  s += `<path d="M590,652 a50,50 0 0 0 100,0" fill="none" stroke="#5a5a52" stroke-width="0"/><path d="M640,602 v100 M590,652 q50,14 100,0" stroke="#e6dcb8" stroke-width="1" opacity=".4" fill="none"/>`;
  s += `<path d="M584,668 a58,58 0 0 1 112,-36" fill="none" stroke="url(#${ID}-gold)" stroke-width="6"/><path d="M590,632 a52,52 0 0 0 84,64" fill="none" stroke="url(#${ID}-gold)" stroke-width="3" opacity=".8"/>`;
  s += `<ellipse cx="622" cy="634" rx="12" ry="8" fill="#fff" opacity=".2"/>`;
  // desk top (perspective trapezoid) + thickness
  s += `<path d="M600,728 H1150 L1192,796 H558 Z" fill="#6e3a24" stroke="#2e140a" stroke-width="3"/>`;
  s += `<path d="M612,734 H1138 L1172,790 H580 Z" fill="#2f5a3e" stroke="#1a3426" stroke-width="2"/>`; // green leather inlay
  s += `<path d="M622,740 H1128" stroke="${GOLD}" stroke-width="1.5" opacity=".6"/>`;
  s += `<rect x="552" y="796" width="646" height="16" fill="#7a4228" stroke="#2e140a" stroke-width="2.5"/><rect x="552" y="796" width="646" height="4" fill="#a8603a"/>`;
  // front: two pedestals and a kneehole
  s += `<rect x="566" y="812" width="618" height="200" fill="#5a2c1a" stroke="#2e140a" stroke-width="3"/>`;
  s += `<rect x="770" y="830" width="210" height="190" fill="#2a160e"/><rect x="770" y="830" width="210" height="24" fill="#000" opacity=".4"/>`;
  s += `<path d="M770,950 H980 V1000 H770z" fill="#4a2616"/>`;
  for (const x of [790, 830, 872, 916, 960]) s += `<line x1="${x}" y1="950" x2="${x + (x - 875) * 0.15}" y2="1000" stroke="#2a140c" stroke-width="2"/>`;
  s += `<rect x="770" y="950" width="210" height="6" fill="#000" opacity=".3"/>`;
  // leather satchel in the kneehole (buckles = brass decoys)
  s += `<ellipse cx="850" cy="992" rx="70" ry="8" fill="#000" opacity=".35"/>`;
  s += `<path d="M796,992 q-6,-50 10,-70 h88 q16,20 10,70z" fill="#7a4424" stroke="#3a1a0a" stroke-width="2.5"/>`;
  s += `<path d="M808,922 q42,-34 84,0" stroke="#5a2e16" stroke-width="7" fill="none"/>`;
  s += `<path d="M800,940 h100 q-4,22 -50,26 q-46,-4 -50,-26z" fill="#8a5030" stroke="#3a1a0a" stroke-width="2"/>`;
  s += `<rect x="826" y="954" width="10" height="26" fill="#5a2e16"/><rect x="864" y="954" width="10" height="26" fill="#5a2e16"/>`;
  s += `<rect x="823" y="962" width="16" height="11" rx="2" fill="none" stroke="url(#${ID}-gold)" stroke-width="3"/><rect x="861" y="962" width="16" height="11" rx="2" fill="none" stroke="url(#${ID}-gold)" stroke-width="3"/>`;
  s += `<path d="M806,936 h88" stroke="#c88a5a" stroke-width="1.5" stroke-dasharray="4 3" opacity=".6"/>`;
  s += `<rect x="900" y="900" width="10" height="60" rx="2" fill="#e8dcb8" stroke="#8a7a5a" stroke-width="1.5" transform="rotate(14 905 960)"/>`;
  for (const px of [580, 994]) {
    for (let i = 0; i < 3; i++) {
      const y = 826 + i * 58;
      s += `<rect x="${px}" y="${y}" width="176" height="50" rx="3" fill="#6a3420" stroke="#2e140a" stroke-width="2"/><rect x="${px + 8}" y="${y + 7}" width="160" height="36" rx="2" fill="none" stroke="#8a4a2c" stroke-width="1.5"/>`;
      s += `<path d="M${px + 74},${y + 26} q14,-10 28,0" stroke="url(#${ID}-gold)" stroke-width="4" fill="none"/><circle cx="${px + 74}" cy="${y + 26}" r="3" fill="${BRASS}"/><circle cx="${px + 102}" cy="${y + 26}" r="3" fill="${BRASS}"/>`;
      s += `<path d="M${px + 84},${y + 12} h8 v6 h-8z" fill="${BRASS}" opacity=".8"/>`;
    }
  }
  s += `<ellipse cx="540" cy="992" rx="40" ry="7" fill="#000" opacity=".3"/>`;
  s += `<path d="M506,992 l-8,-66 h84 l-8,66z" fill="#a8823a" stroke="#5a4018" stroke-width="2.5"/>`;
  for (let y = 934; y < 990; y += 9) s += `<path d="M${500 + (y - 926) * 0.12},${y} H${580 - (y - 926) * 0.12}" stroke="#6a4a1a" stroke-width="2"/>`;
  for (let x = 510; x < 578; x += 9) s += `<path d="M${x},928 L${x + (540 - x) * 0.12},990" stroke="#7a5a22" stroke-width="1.5"/>`;
  s += `<ellipse cx="540" cy="926" rx="42" ry="6" fill="#8a6a2a" stroke="#5a4018" stroke-width="2"/>`;
  for (const [x, y] of [[524, 918], [548, 914], [562, 922]]) s += `<path d="M${x - 11},${y + 4} q-2,-14 10,-16 q14,0 13,12 q2,10 -12,10 q-10,0 -11,-6z" fill="#efe6cc" stroke="#9a8a6a" stroke-width="1.5"/><path d="M${x - 4},${y - 4} l6,4 l4,-6" stroke="#9a8a6a" stroke-width="1" fill="none"/>`;
  // ---- things on the desk ----
  // stack of books (left)
  let y = 760;
  for (const [w, h, c] of [[96, 16, '#7a2430'], [88, 14, '#23395e'], [92, 15, '#2f5a46'], [80, 12, '#b5863a']]) {
    const x = 690 - w / 2 + R(-4, 4);
    s += `<rect x="${f1(x)}" y="${y - h}" width="${w}" height="${h}" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1.5"/><rect x="${f1(x + 4)}" y="${y - h + 3}" width="${w - 8}" height="2" fill="#efe4c8" opacity=".6"/>`;
    y -= h;
  }
  // open book (centre)
  s += `<path d="M800,778 q40,-14 76,-4 v-46 q-38,-10 -76,4z" fill="#f2e8cc" stroke="#8a7a5a" stroke-width="1.8"/>`;
  s += `<path d="M876,774 q36,-10 76,4 l0,-46 q-40,-14 -76,-4z" fill="#ece0c0" stroke="#8a7a5a" stroke-width="1.8"/>`;
  s += `<path d="M796,780 q40,-14 80,-4 q40,-10 80,4 v5 q-40,-12 -80,-2 q-40,-10 -80,2z" fill="#6a2a1e" stroke="#3a140a" stroke-width="1.5"/>`;
  for (let i = 0; i < 7; i++) {
    s += `<path d="M808,${738 + i * 5.5} q30,-8 60,-3" stroke="#6a5a4a" stroke-width="1" fill="none" opacity=".55"/>`;
    s += `<path d="M884,${736 + i * 5.5} q30,-4 60,3" stroke="#6a5a4a" stroke-width="1" fill="none" opacity=".55"/>`;
  }
  s += `<path d="M898,744 q10,-14 24,-4 q-10,4 -8,14 q-10,-2 -16,-10z" fill="none" stroke="#5a4a3a" stroke-width="1.2"/>`; // sketch
  // loose papers
  s += `<path d="M720,770 l56,-8 6,30 -56,8z" fill="#efe6cc" stroke="#9a8a6a" stroke-width="1.5"/><path d="M728,774 l40,-6 M730,780 l40,-6 M732,786 l30,-4" stroke="#8a7a6a" stroke-width="1" opacity=".6"/>`;
  s += `<path d="M960,780 l58,4 -2,14 -58,-4z" fill="#e8dcbc" stroke="#9a8a6a" stroke-width="1.5"/>`;
  s += `<path d="M1040,754 l50,-6 4,24 -50,6z" fill="#f2ead2" stroke="#9a8a6a" stroke-width="1.5"/><path d="M1048,760 l34,-4 M1050,766 l34,-4" stroke="#8a7a6a" stroke-width="1" opacity=".6"/>`;
  // ink pot
  s += `<ellipse cx="986" cy="764" rx="18" ry="5" fill="#000" opacity=".3"/><path d="M972,762 v-18 q0,-6 14,-6 q14,0 14,6 v18z" fill="#1d2a4a" stroke="#0a1020" stroke-width="2"/><rect x="980" y="732" width="12" height="7" fill="url(#${ID}-gold)" stroke="#6a4a14"/><rect x="975" y="746" width="4" height="12" fill="#fff" opacity=".3"/>`;
  // wax seal stick + seal stamp decoys (red)
  s += `<rect x="1006" y="760" width="34" height="6" rx="2" fill="#a8323e" transform="rotate(-12 1006 760)"/>`;
  // a folded map and a pile of notes on the right
  s += `<path d="M1124,772 l40,-8 26,10 -40,8z" fill="#e4cf9c" stroke="#8a6a3a" stroke-width="1.5"/><path d="M1144,768 l26,10" stroke="#8a6a3a" stroke-width="1"/><path d="M1134,774 q10,-4 18,0" stroke="#8a2a2a" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>`;
  // brass letter tray
  s += `<path d="M1124,780 h56 l-4,10 h-48z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.5"/>`;
  // banker's lamp
  s += `<ellipse cx="1112" cy="772" rx="32" ry="7" fill="#000" opacity=".35"/>`;
  s += `<path d="M1086,772 h52 l-6,-12 h-40z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2"/><rect x="1108" y="660" width="8" height="100" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1"/>`;
  s += `<path d="M1112,660 v-12" stroke="#6a4a14" stroke-width="4"/>`;
  s += `<ellipse cx="1112" cy="656" rx="56" ry="10" fill="#ffe9a8"/>`;
  s += `<path d="M1056,656 q4,-38 56,-42 q52,4 56,42z" fill="url(#${ID}-shade)" stroke="#0e3a1e" stroke-width="2.5"/><path d="M1070,640 q10,-20 40,-22" stroke="#7ac08a" stroke-width="3" fill="none" opacity=".6"/>`;
  s += `<path d="M1150,660 v22" stroke="${BRASS}" stroke-width="1.5"/><circle cx="1150" cy="686" r="3.5" fill="${BRASS}"/>`;
  return s;
}

function rug() {
  let s = '';
  s += `<path d="M60,826 H600 L640,1000 H0 V900z" fill="#000" opacity=".25" transform="translate(4 6)"/>`;
  s += `<path d="M60,826 H600 L640,1000 H10 Z" fill="#7a1e2a" stroke="#3a0a12" stroke-width="3"/>`;
  s += `<path d="M78,840 H586 L618,990 H34 Z" fill="none" stroke="#23395e" stroke-width="14"/>`;
  s += `<path d="M78,840 H586 L618,990 H34 Z" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="6 6"/>`;
  s += `<path d="M100,858 H568 L594,976 H62 Z" fill="none" stroke="#c9a24a" stroke-width="2" opacity=".7"/>`;
  // central medallion
  s += `<ellipse cx="330" cy="915" rx="120" ry="42" fill="#23395e" stroke="${GOLD}" stroke-width="2"/><ellipse cx="330" cy="915" rx="80" ry="26" fill="#9a3440" stroke="#d8b24a" stroke-width="2"/>`;
  s += `<path d="M330,895 l16,20 -16,20 -16,-20z" fill="#d8b24a" stroke="#6a4a14"/>`;
  // scattered small motifs — gold dots and lozenges: decoys for the coin
  for (let i = 0; i < 26; i++) {
    const t = rnd();
    const y = R(864, 972);
    const xmin = 104 - (y - 858) * 0.3, xmax = 568 + (y - 858) * 0.22;
    const x = R(xmin + 10, xmax - 10);
    if (Math.abs(x - 330) < 130 && Math.abs(y - 915) < 46) continue;
    if (t < 0.45) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R(4, 7))}" fill="#d8b24a" stroke="#6a4a14" stroke-width="1.2"/>`;
    else if (t < 0.75) s += `<path d="M${f1(x)},${f1(y - 8)} l7,8 -7,8 -7,-8z" fill="#2f5a46" stroke="#d8b24a" stroke-width="1.2"/>`;
    else s += `<path d="M${f1(x - 8)},${f1(y)} q8,-10 16,0 q-8,10 -16,0z" fill="#e8dcb8" opacity=".75"/>`;
  }
  // fringe
  for (let x = 14; x < 640; x += 9) s += `<line x1="${x}" y1="999" x2="${x - 1}" y2="1000" stroke="#e8dcb8" stroke-width="2"/>`;
  return s;
}

function catOnBooks() {
  let s = '';
  // stack of books on the rug
  s += `<ellipse cx="420" cy="944" rx="80" ry="10" fill="#000" opacity=".3"/>`;
  let y = 944;
  for (const [w, h, c] of [[140, 22, '#23395e'], [128, 20, '#7a2430'], [134, 18, '#b5863a'], [118, 20, '#2f5a46']]) {
    const x = 420 - w / 2 + R(-6, 6);
    s += `<rect x="${f1(x)}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="2"/><rect x="${f1(x + 4)}" y="${y - h + 4}" width="${w - 8}" height="3" fill="#efe4c8" opacity=".55"/><rect x="${f1(x + w - 18)}" y="${y - h}" width="6" height="${h}" fill="${GOLD}" opacity=".7"/>`;
    y -= h;
  }
  // sleeping ginger cat (top of stack ≈ 864)
  s += `<ellipse cx="420" cy="862" rx="70" ry="6" fill="#000" opacity=".25"/>`;
  // ANIMATION: the body breathes (a 2–3 % rise from the books, the head stays put) and the tail
  // tip twitches now and then.
  s += `<g class="${ID}-catbody"><path d="M362,864 q-8,-46 46,-52 q52,-2 62,40 q2,12 -6,12z" fill="#d9822e" stroke="#7a3e10" stroke-width="2.5"/>`;
  s += `<path d="M380,826 q8,10 4,24 M402,816 q8,14 2,30 M426,816 q6,14 0,32 M448,826 q4,10 -2,22" stroke="#a85a1a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  s += `<path class="${ID}-cattail" d="M362,864 q-20,0 -16,-16 q2,-6 10,-4" stroke="#d9822e" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  // head resting on paws
  s += `<ellipse cx="462" cy="846" rx="26" ry="20" fill="#e08e3a" stroke="#7a3e10" stroke-width="2.5"/>`;
  s += `<path d="M444,834 l-4,-22 16,12z M474,830 l10,-20 4,24z" fill="#e08e3a" stroke="#7a3e10" stroke-width="2.5" stroke-linejoin="round"/><path d="M446,830 l-1,-10 6,6z M478,828 l4,-9 1,10z" fill="#f2b0a0"/>`;
  s += `<path d="M450,848 q5,4 10,0 M468,848 q5,4 10,0" stroke="#3a1a08" stroke-width="2" fill="none"/><path d="M462,856 l-3,-3 h6z" fill="#c45a64"/>`;
  s += `<ellipse cx="452" cy="864" rx="14" ry="6" fill="#f2d2b0" stroke="#7a3e10" stroke-width="2"/><ellipse cx="476" cy="864" rx="12" ry="6" fill="#f2d2b0" stroke="#7a3e10" stroke-width="2"/>`;
  return s;
}

function floorClutter() {
  let s = '';
  // books and a waste-paper basket around the desk / armchair
  s += `<ellipse cx="1214" cy="980" rx="44" ry="7" fill="#000" opacity=".3"/>`;
  s += `<path d="M1180,990 l6,-60 h56 l6,60z" fill="#8a6a3a" stroke="#4a3418" stroke-width="2" opacity="0"/>`;
  // crumpled paper balls
  for (const [x, y] of [[690, 988], [1310, 990], [520, 812], [40, 860]]) {
    s += `<path d="M${x - 9},${y} q-2,-12 8,-14 q12,0 11,10 q2,10 -10,11 q-8,0 -9,-7z" fill="#efe6cc" stroke="#9a8a6a" stroke-width="1.5"/><path d="M${x - 4},${y - 6} l6,3 l3,-5" stroke="#9a8a6a" stroke-width="1" fill="none"/>`;
  }
  // a rolled map leaning by the window curtain
  for (const [x, a, h, c] of [[416, -10, 120, '#e4cf9c'], [430, 4, 96, '#d8c08a'], [444, 12, 110, '#efe0b4'], [424, -2, 80, '#cdb27a']]) {
    s += `<g transform="rotate(${a} ${x} 800)"><rect x="${x - 7}" y="${800 - h}" width="14" height="${h}" rx="3" fill="${c}" stroke="#8a6a3a" stroke-width="2"/><ellipse cx="${x}" cy="${800 - h}" rx="7" ry="3" fill="${shade(c, 0.85)}" stroke="#8a6a3a" stroke-width="1.5"/><rect x="${x - 7}" y="${800 - h * 0.6}" width="14" height="4" fill="#8a2a2a"/></g>`;
  }
  s += `<path d="M396,812 l6,-52 h66 l6,52z" fill="#8a6a3a" stroke="#4a3418" stroke-width="2.5"/>`;
  for (let y = 770; y < 810; y += 8) s += `<line x1="${400 + (y - 760) * 0.1}" y1="${y}" x2="${470 - (y - 760) * 0.1}" y2="${y}" stroke="#5a4020" stroke-width="2"/>`;
  for (let x = 410; x < 466; x += 10) s += `<line x1="${x}" y1="762" x2="${x}" y2="810" stroke="#6a4c26" stroke-width="1.5"/>`;
  return s;
}

// ---------------------------------------------------------------- composition
const plant = plantBack();

const background = `<g>
${room()}
${bookcase()}
${windowArea()}
${fireplace()}
${cabinet()}
${rightWall()}
<circle cx="1112" cy="640" r="420" fill="url(#${ID}-lampglow)"/>
<circle class="${ID}-roomglow" cx="860" cy="680" r="260" fill="url(#${ID}-fireglow)" opacity=".7"/>
${rug()}
${floorClutter()}
${telescope()}
${armchair()}
${sideTable()}
${plant.s}
${desk()}
${catOnBooks()}
</g>`;

// the four plant leaves that reach over the armchair (foreground)
function plantFront() {
  return plant.leaf(1556, 912, 120, -158, '#4a7d40') + plant.leaf(1556, 912, 112, -136, '#56884a') +
    plant.leaf(1556, 912, 150, -100, '#3f6e3a') + plant.leaf(1556, 912, 120, -62, '#56884a');
}

// Round 2 occluders: exact repeats of background pieces, drawn again ABOVE the objects so the
// new, harder spots can sit partly behind them. Being identical copies, they change nothing in
// the picture where no object is underneath — and none of them touches a spot-0 object.
function roundTwoForeground() {
  let s = ladder();
  s += lockPlate(60, 748) + lockPlate(1165, 390);
  // the left side of the portrait frame (an envelope is tucked behind it) — the full frame rects,
  // clipped, so the gold gradient lines up exactly with the background copy
  s += `<g clip-path="url(#${ID}-framebar)"><rect x="770" y="118" width="190" height="244" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="3"/><rect x="784" y="132" width="162" height="216" fill="#7a5a26" stroke="#5a3a10" stroke-width="2"/></g>`;
  // the ink pot (a quill stands in it)
  s += `<path d="M972,762 v-18 q0,-6 14,-6 q14,0 14,6 v18z" fill="#1d2a4a" stroke="#0a1020" stroke-width="2"/><rect x="980" y="732" width="12" height="7" fill="url(#${ID}-gold)" stroke="#6a4a14"/><rect x="975" y="746" width="4" height="12" fill="#fff" opacity=".3"/>`;
  // the front lip of the brass letter tray
  s += `<path d="M1124,780 h56 l-4,10 h-48z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="1.5"/>`;
  // one more crumpled ball in the waste basket, in front of the others
  s += `<path d="M536,935 q-2,-12 8,-14 q12,0 11,10 q2,10 -10,11 q-8,0 -9,-7z" fill="#efe6cc" stroke="#9a8a6a" stroke-width="1.5"/><path d="M541,929 l6,3 l3,-5" stroke="#9a8a6a" stroke-width="1" fill="none"/>`;
  // the satchel's front, flap and buckles (clipped clear of the mouse's spot beside it)
  s += `<g clip-path="url(#${ID}-satchel)"><path d="M796,992 q-6,-50 10,-70 h88 q16,20 10,70z" fill="#7a4424" stroke="#3a1a0a" stroke-width="2.5"/>`;
  s += `<path d="M800,940 h100 q-4,22 -50,26 q-46,-4 -50,-26z" fill="#8a5030" stroke="#3a1a0a" stroke-width="2"/>`;
  s += `<rect x="826" y="954" width="10" height="26" fill="#5a2e16"/><rect x="864" y="954" width="10" height="26" fill="#5a2e16"/>`;
  s += `<rect x="823" y="962" width="16" height="11" rx="2" fill="none" stroke="url(#${ID}-gold)" stroke-width="3"/><rect x="861" y="962" width="16" height="11" rx="2" fill="none" stroke="url(#${ID}-gold)" stroke-width="3"/>`;
  s += `<path d="M806,936 h88" stroke="#c88a5a" stroke-width="1.5" stroke-dasharray="4 3" opacity=".6"/></g>`;
  // the book lying face-down on the armchair seat (a playing card is under it)
  s += `<path d="M1462,782 l34,-9 34,9 -4,9 -30,-7 -30,7z" fill="#33507a" stroke="#1a2a44" stroke-width="2"/>`;
  return s;
}

const foreground = `<g>
<path d="M1318,748 q22,-14 46,-8 q12,4 12,26 q-2,30 -8,54 q-22,4 -40,-6 q4,-30 -10,-66z" fill="url(#${ID}-tartan)" stroke="#16301e" stroke-width="2.5"/>
<path d="M1336,752 q10,30 6,64" stroke="#122818" stroke-width="3" fill="none" opacity=".5"/>
${plantFront()}
<path d="M1060,84 h210 v620 h-210z" fill="url(#${ID}-glass)"/>
<path d="M1176,940 h64 v14 h-64z M1180,926 h56 v14 h-56z" fill="#7a2430" stroke="#3a0a12" stroke-width="2"/>
<rect x="1172" y="954" width="72" height="16" fill="#23395e" stroke="#101a30" stroke-width="2"/>
${roundTwoForeground()}
<rect width="1600" height="1000" fill="url(#${ID}-vignette)"/>
<circle cx="1112" cy="680" r="520" fill="url(#${ID}-lampsoft)"/>
</g>`;

// ---------------------------------------------------------------- hidden objects
const OBJ = {
  sleutel: `<g>
    <circle cx="-34" cy="0" r="16" fill="#c99a3c" stroke="#6a4a14" stroke-width="3"/><circle cx="-34" cy="0" r="7" fill="#2a1a10" stroke="#6a4a14" stroke-width="2"/>
    <path d="M-38,-12 a12,12 0 0 1 10,-2" stroke="#f0d27a" stroke-width="2" fill="none"/>
    <rect x="-20" y="-4" width="60" height="8" rx="2" fill="#c99a3c" stroke="#6a4a14" stroke-width="2.5"/>
    <path d="M24,4 v12 h6 v-6 h4 v8 h6 v-14z" fill="#c99a3c" stroke="#6a4a14" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="-24" y="-6" width="6" height="12" rx="1" fill="#b08a3a" stroke="#6a4a14" stroke-width="2"/>
  </g>`,
  vergrootglas: `<g>
    <rect x="12" y="-5" width="48" height="11" rx="5" fill="#5a2a1a" stroke="#2e140a" stroke-width="2.5" transform="rotate(40)"/>
    <rect x="12" y="-6" width="10" height="13" fill="#c99a3c" stroke="#6a4a14" stroke-width="2" transform="rotate(40)"/>
    <circle cx="-8" cy="-8" r="26" fill="#bfe3f0" fill-opacity=".55" stroke="#c99a3c" stroke-width="7"/>
    <circle cx="-8" cy="-8" r="26" fill="none" stroke="#6a4a14" stroke-width="1.5"/><circle cx="-8" cy="-8" r="30" fill="none" stroke="#6a4a14" stroke-width="1.5"/>
    <path d="M-22,-18 a18,18 0 0 1 14,-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
  </g>`,
  bril: `<g>
    <path d="M-52,-8 l-8,-6 M52,-8 l8,-6" stroke="#8a6420" stroke-width="3" stroke-linecap="round"/>
    <circle cx="-24" cy="0" r="18" fill="#dff2ff" fill-opacity=".35" stroke="#c99a3c" stroke-width="4"/>
    <circle cx="24" cy="0" r="18" fill="#dff2ff" fill-opacity=".35" stroke="#c99a3c" stroke-width="4"/>
    <path d="M-6,-3 q6,-8 12,0" stroke="#c99a3c" stroke-width="4" fill="none"/>
    <path d="M-42,-4 h-10 M42,-4 h10" stroke="#c99a3c" stroke-width="4" stroke-linecap="round"/>
    <path d="M-32,-8 a10,10 0 0 1 8,-5 M16,-8 a10,10 0 0 1 8,-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </g>`,
  ganzenveer: `<g>
    <path d="M-48,46 L40,-44" stroke="#8a7a5a" stroke-width="3" stroke-linecap="round"/>
    <path d="M-30,28 Q-40,-14 30,-50 Q46,-56 42,-40 Q20,10 -30,28z" fill="#efe6d2" stroke="#9a8a6a" stroke-width="2"/>
    <path d="M-24,18 l-12,-8 M-14,8 l-14,-12 M-4,-2 l-14,-14 M6,-12 l-12,-16 M16,-22 l-8,-16 M26,-32 l-4,-12 M-20,22 l10,-2 M-8,12 l12,-4 M4,2 l14,-4 M14,-10 l14,-4 M24,-22 l12,-4" stroke="#b8a88a" stroke-width="1.5"/>
    <path d="M-48,46 l-6,8 6,-2z" fill="#3a2a1a" stroke="#3a2a1a" stroke-width="2"/>
  </g>`,
  zakhorloge: `<g>
    <path d="M0,-26 q-10,-14 -24,-10 q-14,6 -18,20 q-4,12 -16,12" stroke="#c99a3c" stroke-width="3" fill="none" stroke-dasharray="4 2"/>
    <rect x="-5" y="-31" width="10" height="8" rx="2" fill="#c99a3c" stroke="#6a4a14" stroke-width="2"/>
    <circle cx="0" cy="-34" r="5" fill="none" stroke="#c99a3c" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="24" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="18" fill="#f6efd8" stroke="#8a6a2a" stroke-width="1.5"/>
    <path d="M0,-15 v3 M15,0 h-3 M0,15 v-3 M-15,0 h3" stroke="#2a2018" stroke-width="2"/>
    <path d="M0,0 L0,-11 M0,0 L8,5" stroke="#1a1410" stroke-width="2.2" stroke-linecap="round"/><circle r="2" fill="#1a1410"/>
  </g>`,
  munt: `<g>
    <circle cx="0" cy="0" r="16" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="11.5" fill="none" stroke="#8a6420" stroke-width="1.5" stroke-dasharray="2 2"/>
    <path d="M-3,-7 q6,-2 6,4 q0,3 -3,4 l4,6 h-8 q2,-4 0,-6 q-4,-4 1,-8z" fill="#a07a2a"/>
    <path d="M-10,-6 a12,12 0 0 1 8,-6" stroke="#fff3b8" stroke-width="2" fill="none"/>
  </g>`,
  paard: `<g>
    <path d="M-22,48 h44 v-8 h-44z" fill="#efe6d0" stroke="#7a6a4a" stroke-width="2.5"/>
    <path d="M-17,40 h34 l-4,-10 h-26z" fill="#efe6d0" stroke="#7a6a4a" stroke-width="2.5"/>
    <path d="M-13,30 q-4,-20 4,-34 q-12,4 -20,0 q-6,-6 0,-12 q12,-12 18,-24 l2,-12 l8,10 q20,4 22,30 q2,22 -6,42z" fill="#efe6d0" stroke="#7a6a4a" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="-2" cy="-26" r="2.5" fill="#3a2a1a"/><path d="M-24,-6 l3,-1" stroke="#3a2a1a" stroke-width="2"/>
    <path d="M10,-30 q8,14 6,40" stroke="#c8bca0" stroke-width="3" fill="none"/>
  </g>`,
  kompas: `<g>
    <circle cx="0" cy="-26" r="5" fill="none" stroke="#c99a3c" stroke-width="3"/>
    <circle cx="0" cy="0" r="24" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="18" fill="#f2ead0" stroke="#8a6a2a" stroke-width="1.5"/>
    <path d="M0,-15 v3 M15,0 h-3 M0,15 v-3 M-15,0 h3 M10,-10 l-2,2 M-10,10 l2,-2 M10,10 l-2,-2 M-10,-10 l2,2" stroke="#6a5a3a" stroke-width="1.5"/>
    <path d="M0,-14 L4,0 L-4,0z" fill="#c0303a"/><path d="M0,14 L4,0 L-4,0z" fill="#2a3a5a"/><circle r="2" fill="#c99a3c"/>
  </g>`,
  schaar: `<g>
    <path d="M-6,-4 L52,-14 L50,-8 L-4,4z" fill="#c4ccd4" stroke="#5a646e" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-6,4 L52,14 L50,8 L-4,-4z" fill="#d4dce4" stroke="#5a646e" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="3" fill="#5a646e"/>
    <ellipse cx="-24" cy="-14" rx="16" ry="11" fill="#1e2a3a" stroke="#0e1420" stroke-width="2"/><ellipse cx="-24" cy="-14" rx="9" ry="5" fill="#6e3a22"/>
    <ellipse cx="-24" cy="14" rx="16" ry="11" fill="#1e2a3a" stroke="#0e1420" stroke-width="2"/><ellipse cx="-24" cy="14" rx="9" ry="5" fill="#6e3a22"/>
    <path d="M-10,-8 L-4,-3 M-10,8 L-4,3" stroke="#1e2a3a" stroke-width="6"/>
  </g>`,
  envelop: `<g>
    <rect x="-38" y="-24" width="76" height="48" rx="2" fill="#f2e6c8" stroke="#8a7a5a" stroke-width="2.5"/>
    <path d="M-38,-24 L0,6 L38,-24" fill="#e6d6b0" stroke="#8a7a5a" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-38,24 L-8,0 M38,24 L8,0" stroke="#b8a888" stroke-width="1.8"/>
    <circle cx="0" cy="5" r="8" fill="#a8232e" stroke="#5a0a12" stroke-width="2"/><path d="M-3,3 l3,4 l3,-4" stroke="#e05060" stroke-width="1.5" fill="none"/>
  </g>`,
  potlood: `<g>
    <rect x="-44" y="-7" width="72" height="14" fill="#f0b82a" stroke="#8a6410" stroke-width="2"/>
    <rect x="-44" y="-2.5" width="72" height="5" fill="#ffd25a"/>
    <path d="M28,-7 L50,0 L28,7z" fill="#e8c898" stroke="#8a6a3a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M43,-2.3 L50,0 L43,2.3z" fill="#2a2a2a"/>
    <rect x="-54" y="-7.5" width="11" height="15" fill="#b8bcc0" stroke="#5a5e62" stroke-width="2"/>
    <rect x="-64" y="-7" width="11" height="14" rx="3" fill="#f08a9a" stroke="#9a3a4a" stroke-width="2"/>
  </g>`,
  dobbelsteen: `<g>
    <path d="M-18,-12 L-6,-24 L26,-24 L14,-12z" fill="#ffffff" stroke="#6a6058" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M14,-12 L26,-24 L26,8 L14,20z" fill="#d8d0c0" stroke="#6a6058" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="-18" y="-12" width="32" height="32" rx="2" fill="#f4eee2" stroke="#6a6058" stroke-width="2.5"/>
    <circle cx="-10" cy="-4" r="3" fill="#a8232e"/><circle cx="-2" cy="4" r="3" fill="#a8232e"/><circle cx="6" cy="12" r="3" fill="#a8232e"/>
    <circle cx="20" cy="-10" r="2.2" fill="#2a2420"/><circle cx="20" cy="4" r="2.2" fill="#2a2420"/>
    <ellipse cx="10" cy="-18" rx="3" ry="1.8" fill="#2a2420"/>
  </g>`,
  uil: `<g>
    <path d="M-30,44 h60" stroke="#2a1a10" stroke-width="6" stroke-linecap="round"/>
    <path d="M-22,-24 l-6,-18 l16,10z M22,-24 l6,-18 l-16,10z" fill="#6a4a2e" stroke="#3a2414" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="0" cy="8" rx="26" ry="36" fill="#7a5634" stroke="#3a2414" stroke-width="2.5"/>
    <ellipse cx="0" cy="18" rx="16" ry="22" fill="#c8a478"/>
    <path d="M-8,10 q3,3 6,0 M2,10 q3,3 6,0 M-8,20 q3,3 6,0 M2,20 q3,3 6,0 M-4,30 q3,3 6,0" stroke="#7a5634" stroke-width="1.5" fill="none"/>
    <circle cx="-11" cy="-12" r="10" fill="#f6e6a8" stroke="#3a2414" stroke-width="2"/><circle cx="11" cy="-12" r="10" fill="#f6e6a8" stroke="#3a2414" stroke-width="2"/>
    <circle cx="-11" cy="-12" r="5" fill="#1a1008"/><circle cx="11" cy="-12" r="5" fill="#1a1008"/>
    <circle cx="-9" cy="-14" r="1.6" fill="#fff"/><circle cx="13" cy="-14" r="1.6" fill="#fff"/>
    <path d="M-4,-4 L4,-4 L0,4z" fill="#e8a83a" stroke="#7a4a10" stroke-width="1.5"/>
    <path d="M-26,0 q-8,22 4,38 M26,0 q8,22 -4,38" stroke="#4a3018" stroke-width="3" fill="none"/>
    <path d="M-8,42 l-4,6 M-4,42 v6 M8,42 l4,6 M4,42 v6" stroke="#e8a83a" stroke-width="2.5"/>
  </g>`,
  vlinder: `<g>
    <path d="M-2,-4 Q-30,-40 -46,-26 Q-52,-6 -6,2z" fill="#e8d85a" stroke="#6a6010" stroke-width="2.5"/>
    <path d="M2,-4 Q30,-40 46,-26 Q52,-6 6,2z" fill="#e8d85a" stroke="#6a6010" stroke-width="2.5"/>
    <path d="M-4,2 Q-34,8 -30,30 Q-14,36 -2,8z" fill="#d8c84a" stroke="#6a6010" stroke-width="2.5"/>
    <path d="M4,2 Q34,8 30,30 Q14,36 2,8z" fill="#d8c84a" stroke="#6a6010" stroke-width="2.5"/>
    <circle cx="-34" cy="-22" r="5" fill="#2a1a10"/><circle cx="34" cy="-22" r="5" fill="#2a1a10"/>
    <circle cx="-34" cy="-22" r="2" fill="#fff4c8"/><circle cx="34" cy="-22" r="2" fill="#fff4c8"/>
    <circle cx="-20" cy="20" r="3.5" fill="#e8822a"/><circle cx="20" cy="20" r="3.5" fill="#e8822a"/>
    <ellipse cx="0" cy="2" rx="3.5" ry="16" fill="#2a1a10"/>
    <path d="M-1,-12 q-6,-12 -12,-16 M1,-12 q6,-12 12,-16" stroke="#2a1a10" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`,
  zandloper: `<g>
    <rect x="-24" y="-50" width="48" height="9" rx="2" fill="#6a3420" stroke="#2e140a" stroke-width="2.5"/>
    <rect x="-24" y="41" width="48" height="9" rx="2" fill="#6a3420" stroke="#2e140a" stroke-width="2.5"/>
    <path d="M-16,-41 Q-16,-12 -3,0 Q-16,12 -16,41 H16 Q16,12 3,0 Q16,-12 16,-41z" fill="#dff0f4" fill-opacity=".55" stroke="#6a7a80" stroke-width="2"/>
    <path d="M-10,-20 Q-6,-8 0,-2 Q6,-8 10,-20z" fill="#e8b85a"/>
    <path d="M0,0 v26" stroke="#e8b85a" stroke-width="1.8"/>
    <path d="M-14,41 Q0,22 14,41z" fill="#e8b85a" stroke="#b8883a" stroke-width="1"/>
    <rect x="-22" y="-41" width="5" height="82" fill="#7a4228" stroke="#2e140a" stroke-width="1.5"/><rect x="17" y="-41" width="5" height="82" fill="#7a4228" stroke="#2e140a" stroke-width="1.5"/>
  </g>`,
  ring: `<g>
    <ellipse cx="0" cy="8" rx="22" ry="13" fill="none" stroke="#6a4a14" stroke-width="10"/>
    <ellipse cx="0" cy="8" rx="22" ry="13" fill="none" stroke="url(#${ID}-gold)" stroke-width="6.5"/>
    <path d="M-16,17 a22,13 0 0 0 26,3" stroke="#fff3b8" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M-9,-5 h18 l-3,7 h-12z" fill="url(#${ID}-gold)" stroke="#6a4a14" stroke-width="2" stroke-linejoin="round"/>
    <path d="M0,-22 l10,9 -10,9 -10,-9z" fill="#c0303a" stroke="#5a0a12" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-4,-15 l4,-4 3,3" stroke="#ff9aa4" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`,
  postzegel: `<g>
    <rect x="-21" y="-26" width="42" height="52" fill="#f2ead4" stroke="#f2ead4" stroke-width="6" stroke-dasharray="3 2.6"/>
    <rect x="-21" y="-26" width="42" height="52" fill="none" stroke="#a89a78" stroke-width="1"/>
    <rect x="-15" y="-20" width="30" height="34" fill="#b8323e" stroke="#6a1018" stroke-width="1.5"/>
    <path d="M-6,12 q-2,-8 2,-12 q-4,-3 -3,-8 q1,-9 8,-10 q7,0 8,7 l3,4 -3,1 q1,5 -2,7 q2,5 0,11z" fill="#f2ead4"/>
    <rect x="-15" y="17" width="30" height="5" fill="#b8323e" opacity=".6"/>
    <path d="M6,-26 q6,10 0,20 q-6,10 0,20 M14,-26 q6,10 0,20 q-6,10 0,20" stroke="#2a2a34" stroke-width="1.6" fill="none" opacity=".55"/>
  </g>`,
  speelkaart: `<g>
    <rect x="-22" y="-30" width="44" height="60" rx="4" fill="#fbf7ec" stroke="#6a6458" stroke-width="2.5"/>
    <rect x="-17" y="-25" width="34" height="50" rx="2" fill="none" stroke="#d8cfb8" stroke-width="1"/>
    <path d="M0,14 C-16,2 -16,-12 -7,-12 C-3,-12 -1,-9 0,-6 C1,-9 3,-12 7,-12 C16,-12 16,2 0,14z" fill="#c0303a" stroke="#6a1018" stroke-width="1.5"/>
    <path d="M-16,-24 l3,-0 l2,4 M-17,-15 l3,-8 3,8 M-16,-18 h5" stroke="#c0303a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M-14,-11 c-3,-2 -3,-5 -1,-5 c1,0 1,1 1,1.5 c0,-0.5 0,-1.5 1,-1.5 c2,0 2,3 -1,5z" fill="#c0303a"/>
    <path d="M16,17 l-3,8 -3,-8 M15,20 h-5" stroke="#c0303a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  </g>`,
  liniaal: `<g>
    <rect x="-60" y="-8" width="120" height="16" rx="1.5" fill="#dcb46a" stroke="#7a5420" stroke-width="2"/>
    <rect x="-58" y="-6.5" width="116" height="3" fill="#fff" opacity=".28"/>
    <path d="${Array.from({ length: 21 }, (_, i) => `M${-50 + i * 5},-8 v${i % 10 === 0 ? 9 : i % 2 ? 3.5 : 6}`).join(' ')}" stroke="#4a3010" stroke-width="1.3"/>
    <circle cx="-55" cy="2" r="2.4" fill="#5a3a14"/>
  </g>`,
  muis: `<g>
    <path d="M-34,10 q-24,4 -30,-14 q-4,-12 -14,-10" stroke="#c48a8a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-38,14 q-4,-34 30,-34 q30,0 44,22 q8,6 -2,14 q-30,6 -72,-2z" fill="#9a948e" stroke="#4a4640" stroke-width="2.5"/>
    <circle cx="16" cy="-18" r="12" fill="#9a948e" stroke="#4a4640" stroke-width="2.5"/><circle cx="16" cy="-18" r="7" fill="#e8a8b0"/>
    <circle cx="26" cy="-2" r="3" fill="#1a1410"/><circle cx="27" cy="-3" r="1" fill="#fff"/>
    <circle cx="42" cy="6" r="3.5" fill="#e88a9a"/>
    <path d="M38,6 l14,-6 M38,8 l15,2 M38,10 l12,8" stroke="#4a4640" stroke-width="1.2"/>
    <path d="M-20,15 l-2,5 M10,15 l2,5" stroke="#c48a8a" stroke-width="3" stroke-linecap="round"/>
  </g>`,
};

// Round 2 (2026-12-23): every object gained 1–2 extra hiding places (`spots`) and four new
// objects joined. Spot 0 (x/y/scale/rotate) of the original 16 is untouched — the daily puzzles
// up to 2026-12-21 are derived from it. The new spots are deliberately meaner than the originals:
// smaller, colour-matched (brass among brass, ivory among bone and paper, brown among wood) and
// often partly behind something in `foreground` (the library ladder, the portrait frame, the ink
// pot, the letter tray, the satchel, the book on the armchair). Each is still a plausible place to
// put that thing down — a key in a lock, a quill in the ink, a butterfly pinned in the beetle box.
const NEW = '2026-12-23';
const objects = [
  { id: 'sleutel', name: 'Sleutel', svg: OBJ.sleutel, x: 112, y: 300, scale: 0.55, rotate: -6,
    spots: [
      { x: 60, y: 760, scale: 0.4, rotate: -90, since: NEW },      // in the bookcase drawer lock
      { x: 1165, y: 401, scale: 0.36, rotate: -90, since: NEW },   // in the cabinet door lock, between the brass handles
    ] },
  { id: 'potlood', name: 'Potlood', svg: OBJ.potlood, x: 258, y: 438, scale: 0.6, rotate: -3,
    spots: [
      { x: 341, y: 143, scale: 0.5, rotate: -90, since: NEW },     // upright among the spines, behind the ladder
      { x: 776, y: 448, scale: 0.36, rotate: 0, since: NEW },      // on the mantel in front of the gold book
    ] },
  { id: 'zandloper', name: 'Zandloper', svg: OBJ.zandloper, x: 96, y: 553, scale: 0.52,
    spots: [
      { x: 1203, y: 685, scale: 0.36, rotate: 0, since: NEW },     // bottom of the curiosity cabinet among jars
      { x: 500, y: 571, scale: 0.38, rotate: 0, since: NEW },      // window sill against the night sky
    ] },
  { id: 'dobbelsteen', name: 'Dobbelsteen', svg: OBJ.dobbelsteen, x: 248, y: 704, scale: 0.55, rotate: 8,
    spots: [
      { x: 537, y: 922, scale: 0.36, rotate: -14, since: NEW },    // among the paper balls in the waste basket
      { x: 1147, y: 338, scale: 0.34, rotate: 6, since: NEW },     // by the bird skull's beak, ivory on bone
    ] },
  { id: 'uil', name: 'Uil', svg: OBJ.uil, x: 508, y: 368, scale: 0.55,
    spots: [
      { x: 1072, y: 30, scale: 0.36, rotate: 0, since: NEW },      // on top of the curiosity cabinet
      { x: 344, y: 296, scale: 0.32, rotate: 0, since: NEW },      // owl bookend between the ladder rails
    ] },
  { id: 'kompas', name: 'Kompas', svg: OBJ.kompas, x: 614, y: 576, scale: 0.6,
    spots: [
      { x: 1232, y: 590, scale: 0.4, rotate: 10, since: NEW },     // cabinet bottom shelf by the brass bell
      { x: 704, y: 692, scale: 0.36, rotate: -8, since: NEW },     // on the book stack under the globe's brass ring
    ] },
  { id: 'ganzenveer', name: 'Ganzenveer', svg: OBJ.ganzenveer, x: 958, y: 156, scale: 0.6, rotate: 15,
    spots: [
      { x: 969, y: 720, scale: 0.4, rotate: -90, since: NEW },     // standing in the ink pot
      { x: 826, y: 912, scale: 0.36, rotate: -20, since: NEW },    // poking out of the satchel under the flap
    ] },
  { id: 'zakhorloge', name: 'Zakhorloge', svg: OBJ.zakhorloge, x: 930, y: 436, scale: 0.55,
    spots: [
      { x: 1210, y: 205, scale: 0.34, rotate: 0, since: NEW },     // between the two ammonites
      { x: 707, y: 442, scale: 0.32, rotate: 0, since: NEW },      // far left end of the mantel by the candlestick
    ] },
  { id: 'vergrootglas', name: 'Vergrootglas', svg: OBJ.vergrootglas, x: 768, y: 760, scale: 0.5, rotate: 20,
    spots: [
      { x: 150, y: 696, scale: 0.34, rotate: -30, since: NEW },    // leaning against the books, bottom-left shelf
      { x: 1228, y: 462, scale: 0.3, rotate: -50, since: NEW },    // cabinet, lens over the amethyst cluster
    ] },
  { id: 'schaar', name: 'Schaar', svg: OBJ.schaar, x: 1028, y: 778, scale: 0.45, rotate: -12,
    spots: [
      { x: 1262, y: 843, scale: 0.3, rotate: 4, since: NEW },      // side table, beside the pipe
      { x: 228, y: 540, scale: 0.3, rotate: -4, since: NEW },      // on top of a lying stack of books
    ] },
  { id: 'paard', name: 'Schaakpaard', svg: OBJ.paard, x: 1178, y: 452, scale: 0.42,
    spots: [
      { x: 1127, y: 201, scale: 0.29, rotate: 0, since: NEW },     // in front of the labelled bottles
      { x: 557, y: 576, scale: 0.29, rotate: 0, since: NEW },      // window sill beside the white candle stub
    ] },
  { id: 'envelop', name: 'Envelop', svg: OBJ.envelop, x: 1340, y: 292, scale: 0.55, rotate: -14,
    spots: [
      { x: 762, y: 296, scale: 0.4, rotate: -76, since: NEW },     // tucked behind the portrait frame
      { x: 1152, y: 776, scale: 0.38, rotate: -8, since: NEW },    // in the brass letter tray
    ] },
  { id: 'bril', name: 'Bril', svg: OBJ.bril, x: 1394, y: 780, scale: 0.55, rotate: 4,
    spots: [
      { x: 878, y: 752, scale: 0.4, rotate: -3, since: NEW },      // on the open book
      { x: 1104, y: 468, scale: 0.34, rotate: 0, since: NEW },     // in front of the specimen jars
    ] },
  { id: 'vlinder', name: 'Vlinder', svg: OBJ.vlinder, x: 1502, y: 826, scale: 0.55, rotate: -20,
    spots: [
      { x: 1462, y: 402, scale: 0.28, rotate: 12, since: NEW },    // pinned on the botanical print
      { x: 1100, y: 583, scale: 0.26, rotate: 0, since: NEW },     // pinned in the beetle box
    ] },
  { id: 'munt', name: 'Munt', svg: OBJ.munt, x: 180, y: 940, scale: 0.72,
    spots: [
      { x: 302, y: 302, scale: 0.48, rotate: 0, since: NEW },      // propped by the brass candlestick on the second shelf
      { x: 1097, y: 763, scale: 0.46, rotate: 0, since: NEW },      // against the brass foot of the desk lamp
    ] },
  { id: 'muis', name: 'Muis', svg: OBJ.muis, x: 942, y: 978, scale: 0.5,
    spots: [
      { x: 1160, y: 597, scale: 0.3, rotate: 0, since: NEW },      // cabinet bottom shelf among the grey stones
      { x: 1254, y: 963, scale: 0.38, rotate: 0, since: NEW },     // peeking out behind the books by the side table
    ] },
  // ---- added 2026-12-23
  { id: 'ring', name: 'Ring', svg: OBJ.ring, x: 584, y: 582, scale: 0.36, rotate: 0, since: NEW,   // window sill
    spots: [
      { x: 1212, y: 337, scale: 0.34, rotate: -10, since: NEW },    // cabinet, among the shells
      { x: 112, y: 896, scale: 0.36, rotate: 8, since: NEW },      // on the rug among the gold dots
    ] },
  { id: 'postzegel', name: 'Postzegel', svg: OBJ.postzegel, x: 1068, y: 762, scale: 0.4, rotate: -8, since: NEW, // on the notes
    spots: [
      { x: 824, y: 752, scale: 0.32, rotate: 6, since: NEW },      // a bookmark on the open book's left page
      { x: 478, y: 968, scale: 0.36, rotate: 18, since: NEW },     // on the rug border among the pale motifs
    ] },
  { id: 'speelkaart', name: 'Speelkaart', svg: OBJ.speelkaart, x: 1448, y: 787, scale: 0.42, rotate: -64, since: NEW, // half under the book on the seat
    spots: [
      { x: 232, y: 286, scale: 0.38, rotate: -6, since: NEW },     // leaning against the spines, second shelf
      { x: 781, y: 980, scale: 0.36, rotate: 84, since: NEW },     // dropped on the floor beside the satchel
    ] },
  { id: 'liniaal', name: 'Liniaal', svg: OBJ.liniaal, x: 128, y: 140, scale: 0.5, rotate: -78, since: NEW, // leaning in the top shelf
    spots: [
      { x: 160, y: 812, scale: 0.46, rotate: 2, since: NEW },      // on the floorboards by the bookcase
      { x: 1170, y: 42, scale: 0.42, rotate: 0, since: NEW },      // on top of the curiosity cabinet, wood on wood
    ] },
];

// ---------------------------------------------------------------- ambient animation
// CSS only, transform/opacity only, every selector and keyframe prefixed with the scene id.
// Nothing here touches a hidden object: each animated element was placed (and verified with
// bounding boxes) clear of all 16 of them. The one wide element, `roomglow`, is the firelight
// wash in the BACKGROUND layer — it sits under the objects and only changes opacity.
// Negative delays start every loop mid-cycle, so the first frame already looks lived-in.
const style = `
@media (prefers-reduced-motion: no-preference) {
  .${ID}-flame, .${ID}-flame-inner, .${ID}-tongue, .${ID}-candle {
    transform-box: fill-box; transform-origin: 50% 100%;
  }
  .${ID}-flame { animation: ${ID}-flicker 2.3s ease-in-out infinite; }
  .${ID}-flame-inner { animation: ${ID}-flicker-in 1.7s ease-in-out -0.6s infinite; }
  .${ID}-tongue { animation: ${ID}-lick 1.4s ease-in-out -0.3s infinite; }
  .${ID}-tongue-b { animation-duration: 1.9s; animation-delay: -1.1s; }
  .${ID}-hearthglow { animation: ${ID}-glow 2.9s ease-in-out -1s infinite; }
  .${ID}-roomglow { animation: ${ID}-roomglow 5.3s ease-in-out -2s infinite; }

  .${ID}-ember { animation: ${ID}-rise 4.2s ease-out infinite; }
  .${ID}-ember1 { animation-name: ${ID}-rise-l; animation-duration: 5.1s; animation-delay: -1.7s; }
  .${ID}-ember2 { animation-name: ${ID}-rise-r; animation-duration: 4.6s; animation-delay: -3.4s; }
  .${ID}-ember3 { animation-duration: 5.8s; animation-delay: -0.8s; }
  .${ID}-ember4 { animation-name: ${ID}-rise-l; animation-duration: 4.4s; animation-delay: -2.6s; }
  .${ID}-ember5 { animation-name: ${ID}-rise-r; animation-duration: 6.2s; animation-delay: -4.9s; }
  .${ID}-ember6 { animation-name: ${ID}-rise-l; animation-duration: 5.4s; animation-delay: -0.2s; }
  .${ID}-ember7 { animation-name: ${ID}-rise-r; animation-duration: 3.9s; animation-delay: -2.1s; }

  .${ID}-candle { animation: ${ID}-candle 1.9s ease-in-out infinite; }
  .${ID}-cf1 { animation-duration: 2.4s; animation-delay: -0.9s; }
  .${ID}-candleglow { transform-box: fill-box; transform-origin: center;
    animation: ${ID}-halo 2.7s ease-in-out infinite; }
  .${ID}-cg1 { animation-duration: 3.3s; animation-delay: -1.4s; }

  .${ID}-second { transform-box: fill-box; transform-origin: center;
    animation: ${ID}-tick 60s steps(60, end) -17s infinite; }

  .${ID}-moonhalo { animation: ${ID}-moon 9s ease-in-out infinite; }
  .${ID}-cloud { animation: ${ID}-drift 26s linear -9s infinite; }
  .${ID}-sparkle { transform-box: fill-box; transform-origin: center;
    animation: ${ID}-sparkle 4.6s ease-in-out infinite; }
  .${ID}-sparkle-b { animation-duration: 6.1s; animation-delay: -2.5s; }
  .${ID}-twinkle { animation: ${ID}-twinkle 5s ease-in-out infinite; }
  .${ID}-tw1 { animation-duration: 6.3s; animation-delay: -2.1s; }
  .${ID}-tw2 { animation-duration: 7.4s; animation-delay: -4.6s; }
  .${ID}-tw3 { animation-duration: 4.1s; animation-delay: -1.3s; }
  .${ID}-houselight { animation: ${ID}-house 12s ease-in-out -3s infinite; }

  .${ID}-curtain { transform-box: fill-box; transform-origin: 50% 0;
    animation: ${ID}-sway 11s ease-in-out -4s infinite; }

  .${ID}-catbody { transform-box: fill-box; transform-origin: 50% 100%;
    animation: ${ID}-breathe 4.2s ease-in-out infinite; }
  .${ID}-cattail { transform-box: fill-box; transform-origin: 100% 100%;
    animation: ${ID}-tail 9s ease-in-out -2s infinite; }

  .${ID}-steam { animation: ${ID}-steam 4s ease-out infinite; }
  .${ID}-steam-b { animation-delay: -2s; }
}
@keyframes ${ID}-flicker {
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  20% { transform: scale(1.02, 1.07) skewX(-2deg); }
  45% { transform: scale(0.98, 0.95) skewX(1.5deg); }
  70% { transform: scale(1.01, 1.05) skewX(2.5deg); }
  85% { transform: scale(0.99, 0.97) skewX(-1deg); }
}
@keyframes ${ID}-flicker-in {
  0%, 100% { transform: scale(1, 1) skewX(0deg); opacity: .9; }
  30% { transform: scale(0.96, 1.1) skewX(3deg); opacity: 1; }
  60% { transform: scale(1.03, 0.92) skewX(-2deg); opacity: .8; }
  80% { transform: scale(1, 1.06) skewX(1deg); opacity: .95; }
}
@keyframes ${ID}-lick {
  0%, 100% { transform: scale(0.9, 0.7); opacity: .35; }
  40% { transform: scale(1, 1.18) skewX(-4deg); opacity: .9; }
  65% { transform: scale(0.95, 0.95) skewX(3deg); opacity: .65; }
}
@keyframes ${ID}-glow {
  0%, 100% { opacity: .45; }
  35% { opacity: .8; }
  60% { opacity: .55; }
  80% { opacity: .72; }
}
@keyframes ${ID}-roomglow {
  0%, 100% { opacity: .7; }
  30% { opacity: .58; }
  55% { opacity: .76; }
  80% { opacity: .62; }
}
@keyframes ${ID}-rise {
  0% { transform: translate(0, 0); opacity: 0; }
  12% { opacity: 1; }
  70% { opacity: .7; }
  100% { transform: translate(4px, -110px); opacity: 0; }
}
@keyframes ${ID}-rise-l {
  0% { transform: translate(0, 0); opacity: 0; }
  12% { opacity: 1; }
  50% { transform: translate(-7px, -52px); }
  75% { opacity: .6; }
  100% { transform: translate(-3px, -100px); opacity: 0; }
}
@keyframes ${ID}-rise-r {
  0% { transform: translate(0, 0); opacity: 0; }
  15% { opacity: 1; }
  50% { transform: translate(8px, -56px); }
  75% { opacity: .6; }
  100% { transform: translate(3px, -108px); opacity: 0; }
}
@keyframes ${ID}-candle {
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  25% { transform: scale(0.94, 1.12) skewX(-4deg); }
  50% { transform: scale(1.04, 0.94) skewX(2deg); }
  75% { transform: scale(0.97, 1.06) skewX(4deg); }
}
@keyframes ${ID}-halo {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.12); opacity: .75; }
}
@keyframes ${ID}-tick { to { transform: rotate(360deg); } }
@keyframes ${ID}-moon {
  0%, 100% { opacity: 1; }
  50% { opacity: .78; }
}
@keyframes ${ID}-drift {
  0% { transform: translateX(-150px); opacity: 0; }
  12% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translateX(110px); opacity: 0; }
}
@keyframes ${ID}-sparkle {
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
  50% { transform: scale(0.6) rotate(20deg); opacity: .45; }
}
@keyframes ${ID}-twinkle {
  0%, 100% { opacity: .9; }
  45% { opacity: .2; }
  60% { opacity: .5; }
}
@keyframes ${ID}-house {
  0%, 40%, 100% { opacity: .7; }
  50%, 78% { opacity: .12; }
}
@keyframes ${ID}-sway {
  0%, 100% { transform: skewX(0deg); }
  30% { transform: skewX(0.3deg); }
  70% { transform: skewX(-0.2deg); }
}
@keyframes ${ID}-breathe {
  0%, 100% { transform: scale(1, 1); }
  45% { transform: scale(1.012, 1.035); }
}
@keyframes ${ID}-tail {
  0%, 78%, 100% { transform: rotate(0deg); }
  82% { transform: rotate(-9deg); }
  86% { transform: rotate(3deg); }
  90% { transform: rotate(-5deg); }
  95% { transform: rotate(0deg); }
}
@keyframes ${ID}-steam {
  0% { transform: translate(0, 2px); opacity: 0; }
  35% { opacity: 1; }
  100% { transform: translate(1px, -12px); opacity: 0; }
}
`;

export default {
  id: ID,
  title: 'De Studeerkamer',
  subtitle: 'De professor verzamelt álles…',
  thumbColor: '#2f5a46',
  width: 1600,
  height: 1000,
  defs,
  style,
  background,
  foreground,
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 155, y: 540, scale: 0.55, rotate: 0, flip: false },
    { x: 330, y: 684, scale: 0.52, rotate: 0, flip: false },
    { x: 1112, y: 28, scale: 0.55, rotate: 0, flip: true },
  ] },
};
