// De Keuken — a cosy, cluttered Dutch grandma's kitchen.
// Everything is generated as SVG strings. Randomness comes from a seeded PRNG so the
// scene is identical on every load (the engine and the debug view rely on that).

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(19470512);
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
const dk = (h, f = 0.4) => mix(h, '#2a1608', f);
const lt = (h, f = 0.4) => mix(h, '#ffffff', f);

// palette
const C = {
  cream: '#f6ead0', terra: '#c9694a', sage: '#9db58a', mustard: '#e2b13c', sky: '#8fc0e0',
  wood: '#b98656', red: '#d9573f', white: '#fbf7ee', steel: '#b8c2c8', brass: '#d6a845',
};

const shadow = (cx, cy, rx, ry, o = 0.18) =>
  `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#3a1d0c" opacity="${o}"/>`;

// glass jar with contents and a lid
function jar(x, by, w, h, content, lid, frac = 0.72, label = true) {
  const l = x - w / 2, t = by - h;
  const ch = (h - 12) * frac;
  let s = `<rect x="${f1(l)}" y="${f1(t + 7)}" width="${w}" height="${f1(h - 7)}" rx="${f1(w * 0.2)}" fill="#e3efec" opacity=".75"/>`;
  s += `<rect x="${f1(l + 3)}" y="${f1(by - ch - 3)}" width="${w - 6}" height="${f1(ch)}" rx="${f1(w * 0.14)}" fill="${content}"/>`;
  const n = Math.floor((w * ch) / 60);
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${f1(rr(l + 6, l + w - 6))}" cy="${f1(rr(by - ch, by - 6))}" r="${f1(rr(1.2, 2.6))}" fill="${pick([dk(content, 0.3), lt(content, 0.3)])}"/>`;
  }
  s += `<rect x="${f1(l)}" y="${f1(t + 7)}" width="${w}" height="${f1(h - 7)}" rx="${f1(w * 0.2)}" fill="none" stroke="#7f9b96" stroke-width="2"/>`;
  s += `<rect x="${f1(l + 4)}" y="${f1(t + 12)}" width="${f1(w * 0.14)}" height="${f1(h - 22)}" rx="3" fill="#fff" opacity=".55"/>`;
  if (label) {
    s += `<rect x="${f1(l + w * 0.22)}" y="${f1(by - h * 0.55)}" width="${f1(w * 0.56)}" height="${f1(h * 0.2)}" rx="2" fill="#fbf3df" stroke="#a89068" stroke-width="1.2"/>`;
    s += `<path d="M${f1(l + w * 0.3)} ${f1(by - h * 0.45)}h${f1(w * 0.4)}" stroke="#8a6e4a" stroke-width="1.4"/>`;
  }
  s += `<rect x="${f1(l - 2)}" y="${f1(t)}" width="${w + 4}" height="10" rx="3" fill="${lid}" stroke="${dk(lid)}" stroke-width="2"/>`;
  s += `<path d="M${f1(l + 2)} ${f1(t + 3.5)}h${w - 4}" stroke="${lt(lid, 0.4)}" stroke-width="1.5"/>`;
  return s;
}

// a tin/canister with a band
function tin(x, by, w, h, col, band, dots = false) {
  const l = x - w / 2, t = by - h;
  let s = `<rect x="${f1(l)}" y="${f1(t)}" width="${w}" height="${h}" rx="4" fill="${col}" stroke="${dk(col)}" stroke-width="2.2"/>`;
  s += `<rect x="${f1(l)}" y="${f1(t + h * 0.35)}" width="${w}" height="${f1(h * 0.3)}" fill="${band}" stroke="${dk(col)}" stroke-width="1.5"/>`;
  if (dots) for (let i = 0; i < 5; i++) s += `<circle cx="${f1(l + 6 + ((w - 12) * i) / 4)}" cy="${f1(t + h * 0.18)}" r="2" fill="${lt(col, 0.6)}"/>`;
  s += `<rect x="${f1(l - 2)}" y="${f1(t - 5)}" width="${w + 4}" height="7" rx="2" fill="${dk(col, 0.15)}" stroke="${dk(col)}" stroke-width="2"/>`;
  s += `<rect x="${f1(l + 4)}" y="${f1(t + 4)}" width="4" height="${h - 8}" rx="2" fill="#fff" opacity=".3"/>`;
  return s;
}

function bottle(x, by, w, h, col, cap) {
  const l = x - w / 2, nw = w * 0.36, t = by - h;
  let s = `<path d="M${f1(l)} ${by}V${f1(t + h * 0.45)}Q${f1(l)} ${f1(t + h * 0.3)} ${f1(x - nw / 2)} ${f1(t + h * 0.22)}V${f1(t + 6)}H${f1(x + nw / 2)}V${f1(t + h * 0.22)}Q${f1(l + w)} ${f1(t + h * 0.3)} ${f1(l + w)} ${f1(t + h * 0.45)}V${by}Z" fill="${col}" stroke="${dk(col)}" stroke-width="2.2"/>`;
  s += `<rect x="${f1(x - nw / 2 - 1)}" y="${f1(t)}" width="${f1(nw + 2)}" height="8" rx="2" fill="${cap}" stroke="${dk(cap)}" stroke-width="1.5"/>`;
  s += `<rect x="${f1(l + 3)}" y="${f1(t + h * 0.5)}" width="${w - 6}" height="${f1(h * 0.22)}" fill="#f6ecd4" stroke="${dk(col)}" stroke-width="1"/>`;
  s += `<rect x="${f1(l + 3)}" y="${f1(t + h * 0.42)}" width="3.5" height="${f1(h * 0.5)}" rx="2" fill="#fff" opacity=".35"/>`;
  return s;
}

function potPlant(x, by, w, h, potCol, kind) {
  const l = x - w / 2;
  let s = '';
  if (kind === 'geranium') {
    for (let i = 0; i < 9; i++) {
      const a = rr(-2.6, -0.5), r = rr(14, 30);
      const cx = x + Math.cos(a) * r * 1.3, cy = by - h + Math.sin(a) * r;
      s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr(8, 12))}" fill="${pick(['#7ea55e', '#8db36a', '#6f9450'])}" stroke="#4d6b38" stroke-width="1.8"/>`;
    }
    for (let k = 0; k < 3; k++) {
      const fx = x + rr(-18, 18), fy = by - h - rr(26, 44);
      s += `<path d="M${f1(x)} ${by - h}Q${f1(fx)} ${f1(fy + 14)} ${f1(fx)} ${f1(fy)}" stroke="#5a7d40" stroke-width="2" fill="none"/>`;
      for (let i = 0; i < 6; i++) s += `<circle cx="${f1(fx + rr(-7, 7))}" cy="${f1(fy + rr(-7, 5))}" r="${f1(rr(3.5, 5))}" fill="${pick(['#e0443a', '#ea5a48', '#c9302c'])}" stroke="#8f1f1a" stroke-width="1"/>`;
    }
  } else if (kind === 'cactus') {
    s += `<path d="M${x - 9} ${by - h + 4}V${by - h - 34}Q${x} ${by - h - 46} ${x + 9} ${by - h - 34}V${by - h + 4}Z" fill="#7aa363" stroke="#46663a" stroke-width="2"/>`;
    s += `<path d="M${x - 9} ${by - h - 14}H${x - 17}V${by - h - 28}Q${x - 21} ${by - h - 34} ${x - 25} ${by - h - 28}V${by - h - 10}Q${x - 25} ${by - h - 6} ${x - 9} ${by - h - 6}" fill="#7aa363" stroke="#46663a" stroke-width="2"/>`;
    for (let i = 0; i < 8; i++) s += `<path d="M${f1(x + rr(-7, 7))} ${f1(by - h - rr(4, 38))}l2 -2" stroke="#e9f0d2" stroke-width="1.2"/>`;
    s += `<circle cx="${x}" cy="${by - h - 42}" r="4.5" fill="#ef7fa0" stroke="#a5455f" stroke-width="1.2"/>`;
  } else if (kind === 'snake') {
    for (let i = 0; i < 5; i++) {
      const bx = x - 12 + i * 6, tip = by - h - rr(40, 70), lean = rr(-10, 10);
      s += `<path d="M${bx - 4} ${by - h + 3}Q${f1(bx - 5 + lean / 2)} ${f1(tip + 30)} ${f1(bx + lean)} ${f1(tip)}Q${f1(bx + 5 + lean / 2)} ${f1(tip + 30)} ${bx + 4} ${by - h + 3}Z" fill="${pick(['#6e9a55', '#7fa862'])}" stroke="#41613a" stroke-width="1.8"/>`;
      s += `<path d="M${bx} ${by - h}Q${f1(bx + lean / 2)} ${f1(tip + 30)} ${f1(bx + lean)} ${f1(tip + 4)}" stroke="#d8d68a" stroke-width="1" fill="none" opacity=".7"/>`;
    }
  } else if (kind === 'herb') {
    for (let i = 0; i < 16; i++) {
      const cx = x + rr(-w * 0.55, w * 0.55), cy = by - h - rr(2, 26);
      s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="5.5" ry="3.6" transform="rotate(${ri(-60, 60)} ${f1(cx)} ${f1(cy)})" fill="${pick(['#8fbf62', '#7cae52', '#9ccc6e'])}" stroke="#4f7a32" stroke-width="1.2"/>`;
    }
  } else if (kind === 'ivy') {
    for (let k = 0; k < 4; k++) {
      let px = x + rr(-w / 2, w / 2), py = by - h + 2;
      const dir = k % 2 ? 1 : -1;
      for (let i = 0; i < 7; i++) {
        px += dir * rr(2, 8); py += rr(7, 12);
        s += `<path d="M${f1(px)} ${f1(py)}c-6 -2 -9 -9 -3 -12c2 4 6 2 6 0c2 3 6 6 -3 12z" fill="${pick(['#5f8f4a', '#6f9e57', '#4f7d3e'])}" stroke="#35542a" stroke-width="1.2"/>`;
      }
    }
    for (let i = 0; i < 6; i++) {
      const cx = x + rr(-w * 0.5, w * 0.5), cy = by - h - rr(0, 14);
      s += `<path d="M${f1(cx)} ${f1(cy)}c-6 -2 -9 -9 -3 -12c2 4 6 2 6 0c2 3 6 6 -3 12z" fill="${pick(['#5f8f4a', '#6f9e57'])}" stroke="#35542a" stroke-width="1.2"/>`;
    }
  }
  // the pot
  s += `<path d="M${f1(l)} ${by - h}H${f1(l + w)}L${f1(l + w * 0.88)} ${by}H${f1(l + w * 0.12)}Z" fill="${potCol}" stroke="${dk(potCol)}" stroke-width="2.2"/>`;
  s += `<rect x="${f1(l - 3)}" y="${by - h - 2}" width="${w + 6}" height="9" rx="2" fill="${lt(potCol, 0.12)}" stroke="${dk(potCol)}" stroke-width="2"/>`;
  s += `<path d="M${f1(l + w * 0.2)} ${by - h + 12}L${f1(l + w * 0.25)} ${by - 4}" stroke="#fff" stroke-width="2.5" opacity=".25"/>`;
  return s;
}

function plateFace(cx, cy, r, rim, motif) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbf8f0" stroke="#9a9384" stroke-width="2.2"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${f1(r * 0.68)}" fill="none" stroke="${rim}" stroke-width="2"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${f1(r * 0.9)}" fill="none" stroke="${rim}" stroke-width="${f1(r * 0.1)}" stroke-dasharray="${f1(r * 0.12)} ${f1(r * 0.1)}"/>`;
  if (motif) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      s += `<ellipse cx="${f1(cx + Math.cos(a) * r * 0.28)}" cy="${f1(cy + Math.sin(a) * r * 0.28)}" rx="${f1(r * 0.16)}" ry="${f1(r * 0.08)}" transform="rotate(${f1((a * 180) / Math.PI)} ${f1(cx + Math.cos(a) * r * 0.28)} ${f1(cy + Math.sin(a) * r * 0.28)})" fill="${rim}"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${f1(r * 0.09)}" fill="${C.mustard}"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="keuken-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e2bb"/><stop offset="1" stop-color="#ead09b"/></linearGradient>
<pattern id="keuken-wp" width="64" height="64" patternUnits="userSpaceOnUse">
  <g opacity=".55"><path d="M16 30q2-10 0-18" stroke="#8fa978" stroke-width="1.6" fill="none"/><ellipse cx="12" cy="22" rx="4" ry="2" fill="#a3bb8b" transform="rotate(-30 12 22)"/><ellipse cx="20" cy="18" rx="4" ry="2" fill="#a3bb8b" transform="rotate(30 20 18)"/><circle cx="16" cy="11" r="3" fill="#e5a95e"/>
  <path d="M48 62q2-10 0-18" stroke="#8fa978" stroke-width="1.6" fill="none"/><ellipse cx="44" cy="54" rx="4" ry="2" fill="#a3bb8b" transform="rotate(-30 44 54)"/><ellipse cx="52" cy="50" rx="4" ry="2" fill="#a3bb8b" transform="rotate(30 52 50)"/><circle cx="48" cy="43" r="3" fill="#d9846a"/></g>
  <circle cx="48" cy="14" r="1.6" fill="#c9a874" opacity=".6"/><circle cx="16" cy="46" r="1.6" fill="#c9a874" opacity=".6"/>
</pattern>
<pattern id="keuken-ging-r" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fbf1e2"/><rect width="10" height="20" fill="#d8513c" opacity=".5"/><rect width="20" height="10" fill="#d8513c" opacity=".5"/></pattern>
<pattern id="keuken-ging-b" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#f7f4ec"/><rect width="13" height="26" fill="#5b8fbf" opacity=".5"/><rect width="26" height="13" fill="#5b8fbf" opacity=".5"/></pattern>
<pattern id="keuken-ging-bs" width="26" height="14" patternUnits="userSpaceOnUse"><rect width="26" height="14" fill="#f7f4ec"/><rect width="13" height="14" fill="#5b8fbf" opacity=".5"/><rect width="26" height="7" fill="#5b8fbf" opacity=".5"/></pattern>
<pattern id="keuken-wicker" width="18" height="12" patternUnits="userSpaceOnUse"><rect width="18" height="12" fill="#c99a5b"/><path d="M0 3q4.5-4 9 0t9 0M0 9q4.5 4 9 0t9 0" stroke="#8e6630" stroke-width="1.6" fill="none"/><path d="M9 0v12" stroke="#a87b3f" stroke-width="1.2"/></pattern>
<pattern id="keuken-knit" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#9db58a"/><path d="M0 0l6 8 6-8" stroke="#7d966a" stroke-width="2" fill="none"/></pattern>
<pattern id="keuken-mesh" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#d7dde0"/><path d="M0 0h5M0 0v5" stroke="#7d878d" stroke-width=".9"/></pattern>
<linearGradient id="keuken-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fcde9"/><stop offset=".7" stop-color="#d9eef6"/><stop offset="1" stop-color="#f3f1df"/></linearGradient>
<linearGradient id="keuken-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f9ba3"/><stop offset=".45" stop-color="#eef2f4"/><stop offset="1" stop-color="#8a959c"/></linearGradient>
<linearGradient id="keuken-copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e99a69"/><stop offset=".5" stop-color="#c46a3d"/><stop offset="1" stop-color="#8f4524"/></linearGradient>
<linearGradient id="keuken-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf9b68"/><stop offset="1" stop-color="#a8723f"/></linearGradient>
<linearGradient id="keuken-counter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98654"/><stop offset="1" stop-color="#d9a979"/></linearGradient>
<linearGradient id="keuken-cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7bf92"/><stop offset="1" stop-color="#8ea87a"/></linearGradient>
<linearGradient id="keuken-fridge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fc6dd"/><stop offset=".35" stop-color="#c5e0ee"/><stop offset="1" stop-color="#93bcd5"/></linearGradient>
<linearGradient id="keuken-floorshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1d0c" stop-opacity=".45"/><stop offset=".5" stop-color="#3a1d0c" stop-opacity=".12"/><stop offset="1" stop-color="#3a1d0c" stop-opacity="0"/></linearGradient>
<linearGradient id="keuken-cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#1d2a40" stop-opacity=".12"/></linearGradient>
<linearGradient id="keuken-drape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a40" stop-opacity=".05"/><stop offset="1" stop-color="#1d2a40" stop-opacity=".3"/></linearGradient>
<radialGradient id="keuken-light" cx="540" cy="250" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
<radialGradient id="keuken-vig" cx="800" cy="470" r="980" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="#2a1406" stop-opacity="0"/><stop offset="1" stop-color="#2a1406" stop-opacity=".42"/></radialGradient>
<radialGradient id="keuken-apple" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ff8a6e"/><stop offset="1" stop-color="#c2352a"/></radialGradient>
<radialGradient id="keuken-orange" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffc56a"/><stop offset="1" stop-color="#e58a1f"/></radialGradient>
<radialGradient id="keuken-pear" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#dfe68a"/><stop offset="1" stop-color="#9fb446"/></radialGradient>
`;

// ---------------------------------------------------------------- background
const B = [];
const add = (s) => B.push(s);

// --- wall
add(`<rect width="1600" height="740" fill="url(#keuken-wall)"/>`);
add(`<rect width="1600" height="400" fill="url(#keuken-wp)"/>`);
// ceiling beam
add(`<rect x="0" y="0" width="1600" height="26" fill="#a8743f"/><rect x="0" y="22" width="1600" height="8" fill="#8a5a2c"/>`);
for (let x = 30; x < 1600; x += 140) add(`<path d="M${x} 6h60" stroke="#8f5f30" stroke-width="1.5" opacity=".6"/>`);
// dado rail between wallpaper and tiles
add(`<rect x="0" y="392" width="1600" height="10" fill="#c99d6a" stroke="#8a6238" stroke-width="2"/>`);

// --- backsplash: Delft-ish tiles
{
  const T = 37;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 36; col++) {
      const x = 290 + col * T, y = 402 + row * T;
      const base = pick(['#f7f3ea', '#f4f0e5', '#f9f6ee']);
      add(`<rect x="${x}" y="${y}" width="${T}" height="${T}" fill="${base}" stroke="#cfc3aa" stroke-width="1.5"/>`);
      const cx = x + T / 2, cy = y + T / 2;
      // corner ornaments join into little diamonds across tiles
      add(`<path d="M${x} ${y + 5}L${x + 5} ${y}M${x + T - 5} ${y}L${x + T} ${y + 5}M${x} ${y + T - 5}L${x + 5} ${y + T}M${x + T - 5} ${y + T}L${x + T} ${y + T - 5}" stroke="#5f8fbf" stroke-width="2"/>`);
      const m = (row * 7 + col * 3) % 4;
      if (m === 0) {
        for (let i = 0; i < 4; i++) add(`<ellipse cx="${cx}" cy="${cy - 6}" rx="3" ry="5.5" fill="#4f7fb1" transform="rotate(${i * 90} ${cx} ${cy})"/>`);
        add(`<circle cx="${cx}" cy="${cy}" r="2.4" fill="#2f5d8f"/>`);
      } else if (m === 1) {
        add(`<circle cx="${cx}" cy="${cy}" r="7.5" fill="none" stroke="#4f7fb1" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="2" fill="#4f7fb1"/>`);
      } else if (m === 2) {
        // tiny windmill
        add(`<path d="M${cx - 3} ${cy + 9}L${cx - 2} ${cy - 1}H${cx + 2}L${cx + 3} ${cy + 9}Z" fill="#4f7fb1"/><path d="M${cx - 7} ${cy - 7}L${cx + 7} ${cy + 5}M${cx + 7} ${cy - 7}L${cx - 7} ${cy + 5}" stroke="#2f5d8f" stroke-width="1.8"/>`);
      } else {
        add(`<path d="M${cx - 6} ${cy}Q${cx} ${cy - 9} ${cx + 6} ${cy}Q${cx} ${cy + 9} ${cx - 6} ${cy}Z" fill="#6d99c5"/>`);
      }
    }
  }
}

// --- window light glow on the wall
add(`<rect width="1600" height="740" fill="url(#keuken-light)"/>`);

// --- sampler above the fridge
add(`<rect x="72" y="38" width="176" height="72" rx="4" fill="#a8743f" stroke="#6e4620" stroke-width="2.5"/>`);
add(`<rect x="80" y="45" width="160" height="58" fill="#f5ecd6" stroke="#c9b48c" stroke-width="1.5"/>`);
for (let i = 0; i < 26; i++) add(`<path d="M${86 + i * 6} 50l3 3-3 3" stroke="${i % 2 ? C.red : C.sage}" stroke-width="1.4" fill="none"/>`);
add(`<text x="160" y="78" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#9a3b2a" font-style="italic">Oost west, thuis best</text>`);
for (let i = 0; i < 5; i++) add(`<circle cx="${110 + i * 25}" cy="92" r="3" fill="${pick([C.red, C.mustard, C.sky])}"/>`);

// --- wall clock
{
  const cx = 1290, cy = 172;
  add(shadow(cx + 6, cy + 8, 62, 62, 0.15));
  add(`<circle cx="${cx}" cy="${cy}" r="62" fill="#a8743f" stroke="#6e4620" stroke-width="3"/>`);
  add(`<circle cx="${cx}" cy="${cy}" r="50" fill="#fbf4e2" stroke="#c9b48c" stroke-width="2"/>`);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30, big = i % 5 === 0;
    const r1 = big ? 40 : 45, r2 = 48;
    add(`<path d="M${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)}L${f1(cx + Math.cos(a) * r2)} ${f1(cy + Math.sin(a) * r2)}" stroke="#5a4632" stroke-width="${big ? 3 : 1}"/>`);
  }
  add(`<path d="M${cx} ${cy}L${cx - 14} ${cy - 22}" stroke="#2b2018" stroke-width="4.5" stroke-linecap="round"/>`);
  add(`<path d="M${cx} ${cy}L${cx + 30} ${cy + 12}" stroke="#2b2018" stroke-width="3" stroke-linecap="round"/>`);
  // second hand: ticks round once a minute (ambient animation, see `style`)
  add(`<path class="keuken-second" d="M${cx} ${cy + 8}L${cx} ${cy - 38}" stroke="${C.red}" stroke-width="1.5"/>`);
  add(`<circle cx="${cx}" cy="${cy}" r="4" fill="#2b2018"/>`);
  add(`<path d="M${cx - 34} ${cy - 30}a50 50 0 0 1 30 -16" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/>`);
}
// decorative wall plates
add(plateFace(1238, 318, 36, '#3f6fa6', true));
add(plateFace(1330, 322, 30, C.red, true));
add(`<path d="M1238 278v-6M1330 288v-6" stroke="#6e4620" stroke-width="3"/>`);

// --- calendar (with a nail and a string where the pencil hangs)
{
  const x = 1398, y = 58, w = 168, h = 270;
  add(shadow(x + w / 2 + 6, y + h / 2 + 6, w / 2, h / 2, 0.12));
  add(`<path d="M${x + w / 2} ${y - 18}L${x + 30} ${y}M${x + w / 2} ${y - 18}L${x + w - 30} ${y}" stroke="#6e4620" stroke-width="2"/><circle cx="${x + w / 2}" cy="${y - 18}" r="3.5" fill="#777"/>`);
  add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fbf7ec" stroke="#a89878" stroke-width="2"/>`);
  // tulip field picture
  add(`<rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="104" fill="#a9d3ec"/>`);
  add(`<path d="M${x + 10} ${y + 80}Q${x + 60} ${y + 66} ${x + w - 10} ${y + 76}V${y + 114}H${x + 10}Z" fill="#8fb36a"/>`);
  const stripes = ['#e0443a', '#f3c13a', '#e86fa0', '#e0443a', '#f08a2b'];
  for (let i = 0; i < 5; i++) add(`<path d="M${x + 10} ${y + 86 + i * 6}L${x + w - 10} ${y + 83 + i * 6}" stroke="${stripes[i]}" stroke-width="4"/>`);
  // windmill
  add(`<path d="M${x + 112} ${y + 82}L${x + 118} ${y + 44}H${x + 128}L${x + 134} ${y + 82}Z" fill="#7a5a44"/><path d="M${x + 102} ${y + 30}L${x + 144} ${y + 62}M${x + 144} ${y + 30}L${x + 102} ${y + 62}" stroke="#fbf7ec" stroke-width="4"/><circle cx="${x + 123}" cy="${y + 46}" r="3" fill="#3b2a20"/>`);
  add(`<circle cx="${x + 40}" cy="${y + 34}" r="10" fill="#fbe27a"/>`);
  add(`<text x="${x + w / 2}" y="${y + 132}" text-anchor="middle" font-family="Verdana,sans-serif" font-size="12" font-weight="bold" fill="#9a3b2a">DECEMBER</text>`);
  let d = 1;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    const cx = x + 18 + c * 22, cy = y + 152 + r * 22;
    if (r === 0 && c < 1) continue;
    if (d > 31) continue;
    add(`<rect x="${cx - 9}" y="${cy - 9}" width="18" height="17" fill="none" stroke="#d9ccb2" stroke-width="1"/>`);
    add(`<text x="${cx}" y="${cy + 3}" text-anchor="middle" font-family="Verdana,sans-serif" font-size="8" fill="${c === 6 ? '#c0392b' : '#5a4a3a'}">${d}</text>`);
    if (d === 5 || d === 21 || d === 25) add(`<circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="${d === 5 ? '#e08a1e' : '#d8513c'}" stroke-width="1.8"/>`);
    d++;
  }
  // nail + string for the pencil
  add(`<circle cx="${x + 22}" cy="${y + h + 6}" r="3" fill="#777"/>`);
  add(`<path d="M${x + 22} ${y + h + 6}Q${x + 60} ${y + h + 40} ${x + 95} ${y + h + 36}" stroke="#7a6a5a" stroke-width="1.5" fill="none"/>`);
}

// --- window
{
  const X = 380, Y = 72, W = 320, H = 300;
  add(`<rect x="${X - 6}" y="${Y - 6}" width="${W + 12}" height="${H + 12}" fill="#e8dcc3"/>`);
  add(`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#keuken-sky)"/>`);
  // clouds
  // the two visible clouds drift slowly (the first sits behind the curtain and stays put)
  for (const [cx, cy, s, cls] of [[440, 115, 1, ''], [600, 140, 0.8, ' class="keuken-cloud keuken-cloud-a"'], [520, 95, 0.6, ' class="keuken-cloud keuken-cloud-b"']]) {
    add(`<g${cls} opacity=".9"><ellipse cx="${cx}" cy="${cy}" rx="${30 * s}" ry="${11 * s}" fill="#fff"/><ellipse cx="${cx + 14 * s}" cy="${cy - 8 * s}" rx="${16 * s}" ry="${11 * s}" fill="#fff"/><ellipse cx="${cx - 12 * s}" cy="${cy - 5 * s}" rx="${12 * s}" ry="${9 * s}" fill="#fff"/></g>`);
  }
  // distant windmill
  add(`<path d="M612 300L620 236H632L640 300Z" fill="#9fa8b3"/><path class="keuken-sails" d="M598 214L654 262M654 214L598 262" stroke="#b4bcc5" stroke-width="5"/><circle cx="626" cy="238" r="3.5" fill="#7d8792"/>`);
  // tree
  add(`<rect x="424" y="262" width="8" height="50" fill="#6d5a45"/><circle cx="428" cy="250" r="26" fill="#8db36a"/><circle cx="412" cy="262" r="16" fill="#7aa35a"/><circle cx="446" cy="262" r="17" fill="#7aa35a"/>`);
  // gabled houses (Dutch step gables)
  let hx = 380;
  const hcols = ['#b5523b', '#8d4a36', '#c46a4a', '#7d3f2f', '#a8573e', '#94503a'];
  while (hx < 700) {
    const w = ri(40, 58), h = ri(52, 78), col = pick(hcols), top = Y + H - h;
    const s = w / 6;
    add(`<path d="M${hx} ${Y + H}V${top + 18}H${hx + s}V${top + 10}H${hx + 2 * s}V${top}H${hx + 4 * s}V${top + 10}H${hx + 5 * s}V${top + 18}H${hx + w}V${Y + H}Z" fill="${col}" stroke="${dk(col)}" stroke-width="1.5"/>`);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) add(`<rect x="${f1(hx + w * 0.2 + c * w * 0.38)}" y="${top + 26 + r * 18}" width="${f1(w * 0.22)}" height="11" fill="#f6efd8" stroke="#fff" stroke-width="1"/>`);
    hx += w + 2;
  }
  add(`<rect x="${X}" y="${Y + H - 10}" width="${W}" height="10" fill="#7aa35a"/>`);
  // frame and mullions
  add(`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" stroke="#f7f3ea" stroke-width="14"/>`);
  add(`<rect x="${X - 7}" y="${Y - 7}" width="${W + 14}" height="${H + 14}" fill="none" stroke="#b9ab8f" stroke-width="2.5"/>`);
  add(`<path d="M${X + W / 2} ${Y}V${Y + H}M${X} ${Y + 110}H${X + W}" stroke="#f7f3ea" stroke-width="10"/>`);
  add(`<path d="M${X + W / 2 - 5} ${Y}V${Y + H}M${X} ${Y + 115}H${X + W}" stroke="#cfc3aa" stroke-width="1.5"/>`);
  add(`<path d="M${X + 20} ${Y + 140}L${X + 60} ${Y + 125}M${X + 180} ${Y + 40}L${X + 230} ${Y + 20}M${X + 190} ${Y + 60}L${X + 215} ${Y + 50}" stroke="#fff" stroke-width="5" opacity=".55" stroke-linecap="round"/>`);
  add(`<rect x="${X + W / 2 - 6}" y="${Y + 168}" width="12" height="20" rx="3" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.5"/>`);
}
// curtains (red gingham café curtains with a scalloped valance)
{
  add(`<path d="M366 100H470C452 170 425 230 412 252C432 285 452 330 456 372H366Z" fill="url(#keuken-ging-r)" stroke="#9b3a2a" stroke-width="2.5"/>`);
  add(`<path d="M714 100H610C628 170 655 230 668 252C648 285 628 330 624 372H714Z" fill="url(#keuken-ging-r)" stroke="#9b3a2a" stroke-width="2.5"/>`);
  for (const x of [384, 404, 424]) add(`<path d="M${x} 104Q${x - 6} 180 ${x - 2} 250Q${x + 4} 320 ${x + 4} 370" stroke="#6b1f14" stroke-width="5" opacity=".12" fill="none"/>`);
  for (const x of [696, 676, 656]) add(`<path d="M${x} 104Q${x + 6} 180 ${x + 2} 250Q${x - 4} 320 ${x - 4} 370" stroke="#6b1f14" stroke-width="5" opacity=".12" fill="none"/>`);
  // tie-backs
  add(`<path d="M366 246Q392 262 418 248" stroke="${C.mustard}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="416" cy="249" r="6" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="1.5"/>`);
  add(`<path d="M714 246Q688 262 662 248" stroke="${C.mustard}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="664" cy="249" r="6" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="1.5"/>`);
  // valance
  let d = 'M356 58H724V104';
  for (let x = 724; x > 356; x -= 23) d += `Q${x - 11.5} 124 ${x - 23} 104`;
  d += 'Z';
  add(`<path d="${d}" fill="url(#keuken-ging-r)" stroke="#9b3a2a" stroke-width="2.5"/>`);
  add(`<rect x="350" y="52" width="380" height="9" rx="4" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="2"/><circle cx="350" cy="56" r="8" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="2"/><circle cx="730" cy="56" r="8" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="2"/>`);
}
// window sill + pots
add(`<path d="M356 372H724L732 386H348Z" fill="#f7f3ea" stroke="#b9ab8f" stroke-width="2"/><rect x="348" y="386" width="384" height="8" fill="#e5dac2" stroke="#b9ab8f" stroke-width="1.5"/>`);
add(shadow(540, 372, 170, 4, 0.12));
add(potPlant(412, 372, 40, 30, C.terra, 'geranium'));
add(potPlant(476, 372, 34, 26, '#e9e2d3', 'herb'));
add(potPlant(540, 372, 30, 24, C.mustard, 'cactus'));
add(potPlant(598, 372, 32, 28, C.sky, 'snake'));
add(potPlant(700, 372, 36, 28, C.terra, 'herb'));
// little watering can and a brass bell on the sill (yellowish decoys near the duck)
add(`<path d="M622 372V350H646V372Z" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="2"/><path d="M622 356L608 344" stroke="${dk(C.mustard)}" stroke-width="3"/><path d="M630 350Q634 338 642 350" stroke="${dk(C.mustard)}" stroke-width="2.5" fill="none"/>`);

// --- shelves
function shelfBoard(y) {
  add(`<rect x="748" y="${y}" width="464" height="12" fill="url(#keuken-wood)" stroke="#7a4f28" stroke-width="2"/>`);
  for (const bx of [775, 1185]) add(`<path d="M${bx - 6} ${y + 12}V${y + 40}Q${bx - 6} ${y + 14} ${bx + 18} ${y + 12}" fill="#a8743f" stroke="#7a4f28" stroke-width="2"/>`);
  add(`<rect x="748" y="${y + 12}" width="464" height="6" fill="#3a1d0c" opacity=".12"/>`);
  // scalloped paper edging, the way grandma lines her shelves
  let d = `M748 ${y + 12}`;
  for (let x = 748; x < 1212; x += 12) d += `Q${x + 6} ${y + 22} ${x + 12} ${y + 12}`;
  add(`<path d="${d}Z" fill="#fbf3e0" stroke="#d1bf9a" stroke-width="1"/>`);
}
// top shelf contents (base y=170)
add(shadow(980, 170, 230, 5, 0.12));
add(jar(778, 170, 38, 70, '#e8c46a', C.red));        // pasta
add(jar(822, 170, 40, 84, '#8a5a3a', '#e9e2d3'));    // coffee beans
add(tin(868, 170, 38, 52, C.red, '#fbf3df', true));
add(jar(912, 170, 36, 60, '#c7413a', '#e9e2d3'));    // beans
add(jar(955, 170, 40, 92, '#f1e3c2', C.sage));      // flour
// coffee grinder
add(`<rect x="983" y="128" width="40" height="42" fill="url(#keuken-wood)" stroke="#6e4620" stroke-width="2"/><rect x="986" y="150" width="34" height="10" fill="#8a5a2c"/><circle cx="1003" cy="155" r="2" fill="${C.brass}"/><path d="M988 128L1018 128L1012 112H994Z" fill="#c9ced2" stroke="#6f7a82" stroke-width="2"/><path d="M1003 112V100H1022" stroke="#6f7a82" stroke-width="3" fill="none"/><circle cx="1024" cy="100" r="4" fill="#3b2a20"/>`);
add(bottle(1048, 170, 26, 80, '#9cb84a', '#c99d4a'));    // oil
add(bottle(1078, 170, 22, 66, '#c45a5a', '#e9e2d3'));    // vinegar
add(bottle(1104, 170, 20, 72, '#eae0c8', C.sky));         // white sauce bottle (candle-like decoy)
add(tin(1165, 170, 40, 40, C.sky, C.white));
add(`<path d="M1186 170V140H1210V170Z" fill="#eae0c8" stroke="#a89068" stroke-width="2"/>`);
shelfBoard(170);
// cups hanging on hooks under the top shelf
for (const [x, col] of [[800, C.red], [845, C.sky], [890, C.mustard], [935, C.sage], [980, '#e9e2d3']]) {
  add(`<path d="M${x} 182V192" stroke="${C.brass}" stroke-width="2.5"/>`);
  add(`<path d="M${x - 13} 194H${x + 13}L${x + 10} 222Q${x} 228 ${x - 10} 222Z" fill="${col}" stroke="${dk(col)}" stroke-width="2"/><path d="M${x + 12} 199Q${x + 22} 203 ${x + 11} 214" stroke="${dk(col)}" stroke-width="3" fill="none"/><path d="M${x - 9} 202H${x + 8}" stroke="#fff" stroke-width="2" opacity=".4"/>`);
}
// lower shelf contents (base y=320)
add(shadow(980, 320, 230, 5, 0.12));
// spice jars with silver lids — decoys for the thimble
let sx = 770;
for (let i = 0; i < 9; i++) {
  const col = pick(['#c4512a', '#e2b13c', '#7a8b3a', '#9a3a2a', '#d6c08e', '#5a3a28']);
  add(jar(sx, 320, 18, 34, col, '#b9c2c8', 0.8, false));
  sx += 19;
  if (i === 5) sx += 10;
}
// tea tins
add(tin(978, 320, 36, 62, C.sage, C.cream, true));
add(tin(1018, 320, 34, 48, C.mustard, C.red));
// teapot on the shelf
add(`<ellipse cx="1074" cy="292" rx="28" ry="26" fill="${C.terra}" stroke="${dk(C.terra)}" stroke-width="2.5"/><path d="M1047 290Q1032 286 1030 270" stroke="${dk(C.terra)}" stroke-width="6" fill="none"/><path d="M1047 290Q1032 286 1030 270" stroke="${C.terra}" stroke-width="3" fill="none"/><path d="M1100 280Q1116 290 1100 306" stroke="${dk(C.terra)}" stroke-width="4" fill="none"/><ellipse cx="1074" cy="268" rx="15" ry="5" fill="${lt(C.terra, 0.15)}" stroke="${dk(C.terra)}" stroke-width="2"/><circle cx="1074" cy="262" r="4" fill="${C.terra}" stroke="${dk(C.terra)}" stroke-width="1.5"/><path d="M1058 284Q1064 278 1070 280" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>`);
// stack of bowls & cookbooks
add(`<path d="M1110 320h46l-4 -12h-38zM1112 308h42l-4 -10h-34zM1115 298h36l-4 -9h-28z" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2"/>`);
const bookCols = [C.red, C.sage, C.mustard, C.sky, '#8a5a3a'];
let bx2 = 1162;
for (let i = 0; i < 4; i++) {
  const h = ri(48, 64), w = ri(9, 13), col = bookCols[i];
  add(`<rect x="${bx2}" y="${320 - h}" width="${w}" height="${h}" fill="${col}" stroke="${dk(col)}" stroke-width="1.8"/><path d="M${bx2 + 1} ${320 - h + 8}h${w - 2}M${bx2 + 1} ${320 - 10}h${w - 2}" stroke="${lt(col, 0.5)}" stroke-width="1.5"/>`);
  bx2 += w + 1;
}
shelfBoard(320);

// --- hanging rail with utensils
add(`<rect x="768" y="374" width="430" height="7" rx="3.5" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.5"/><circle cx="768" cy="377" r="6" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.5"/><circle cx="1198" cy="377" r="6" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.5"/>`);
const hook = (x, to) => add(`<path d="M${x} 375q-6 0 -6 6t6 6V${to}" stroke="#6f7a82" stroke-width="2.2" fill="none"/>`);
// whisk
hook(800, 392);
add(`<rect x="796" y="392" width="8" height="34" rx="3" fill="#a8743f" stroke="#6e4620" stroke-width="1.8"/>`);
for (const w of [-14, -8, -3, 3, 8, 14]) add(`<path d="M800 426Q${800 + w * 1.6} 456 800 478" stroke="#7d878d" stroke-width="1.6" fill="none"/>`);
// spatula
hook(842, 390);
add(`<rect x="838" y="390" width="8" height="46" rx="3" fill="${C.red}" stroke="${dk(C.red)}" stroke-width="1.8"/><path d="M842 436V446" stroke="#7d878d" stroke-width="3"/><rect x="830" y="446" width="24" height="34" rx="4" fill="url(#keuken-steel)" stroke="#6f7a82" stroke-width="2"/><path d="M836 452v22M842 452v22M848 452v22" stroke="#6f7a82" stroke-width="1.5"/>`);
// sieve
hook(892, 392);
add(`<path d="M892 392V412" stroke="#7d878d" stroke-width="4"/><circle cx="892" cy="440" r="26" fill="url(#keuken-mesh)" stroke="#6f7a82" stroke-width="3"/><circle cx="892" cy="440" r="26" fill="none" stroke="#c9ced2" stroke-width="1.5"/>`);
// copper frying pan
hook(960, 388);
add(`<rect x="955" y="388" width="10" height="44" rx="4" fill="#3b2a20" stroke="#1d130c" stroke-width="1.5"/><circle cx="960" cy="466" r="36" fill="url(#keuken-copper)" stroke="#7a3a1c" stroke-width="3"/><circle cx="960" cy="466" r="27" fill="none" stroke="#f0b088" stroke-width="2" opacity=".6"/><path d="M938 450a30 30 0 0 1 18 -14" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>`);
// hook that holds the scissors
hook(1010, 430);
// grater
hook(1062, 392);
add(`<path d="M1058 392Q1062 384 1066 392" stroke="#6f7a82" stroke-width="3" fill="none"/><path d="M1048 398H1076L1080 470H1044Z" fill="url(#keuken-steel)" stroke="#6f7a82" stroke-width="2"/>`);
for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) add(`<path d="M${1052 + c * 7 - r * 0.3} ${408 + r * 10}h4" stroke="#4d565c" stroke-width="2"/>`);
// potato masher
hook(1110, 392);
add(`<rect x="1105" y="392" width="10" height="40" rx="4" fill="${C.sage}" stroke="${dk(C.sage)}" stroke-width="1.8"/><path d="M1110 432V446M1096 446H1124L1118 466H1102Z" stroke="#6f7a82" stroke-width="3" fill="none"/><path d="M1100 466H1120" stroke="#6f7a82" stroke-width="4"/>`);
// small saucepan
hook(1162, 388);
add(`<rect x="1157" y="388" width="10" height="34" rx="4" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="1.8"/><circle cx="1162" cy="450" r="28" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="3"/><circle cx="1162" cy="450" r="20" fill="${lt(C.mustard, 0.25)}" stroke="${dk(C.mustard, 0.2)}" stroke-width="1.5"/>`);

// --- floor (one-point perspective terracotta/cream checkerboard)
{
  const vx = 800, vy = 300;
  const ys = [700, 726, 756, 790, 830, 876, 930, 994, 1070];
  const px = (X, y) => vx + ((X - vx) * (y - vy)) / (1000 - vy);
  for (let i = 0; i < ys.length - 1; i++) {
    for (let X = -1450, j = 0; X < 3050; X += 150, j++) {
      const y0 = ys[i], y1 = ys[i + 1];
      const base = (i + j) % 2 ? '#c8714f' : '#ecd5ad';
      const col = mix(base, R() < 0.5 ? '#ffffff' : '#5a2a14', rr(0, 0.08));
      add(`<path d="M${f1(px(X, y0))} ${y0}L${f1(px(X + 150, y0))} ${y0}L${f1(px(X + 150, y1))} ${y1}L${f1(px(X, y1))} ${y1}Z" fill="${col}" stroke="#a7835f" stroke-width="1.5"/>`);
    }
  }
  add(`<rect x="0" y="700" width="1600" height="300" fill="url(#keuken-floorshade)"/>`);
}
// skirting left of the fridge
add(`<rect x="0" y="690" width="44" height="12" fill="#c99d6a" stroke="#8a6238" stroke-width="1.5"/>`);
// broom leaning in the corner
add(`<path d="M22 396L10 690" stroke="#a8743f" stroke-width="7" stroke-linecap="round"/><path d="M-6 690L28 690L34 760L-14 760Z" fill="#d9b46a" stroke="#9a7838" stroke-width="2"/>`);
for (let i = 0; i < 8; i++) add(`<path d="M${-10 + i * 6} 700L${-12 + i * 6.4} 758" stroke="#9a7838" stroke-width="1.2"/>`);
add(`<rect x="-6" y="684" width="34" height="10" fill="${C.red}" stroke="${dk(C.red)}" stroke-width="1.5"/>`);

// --- counter and cabinets
add(shadow(945, 772, 680, 10, 0.25));
add(`<rect x="290" y="586" width="1310" height="176" fill="url(#keuken-cab)" stroke="#5f7a4e" stroke-width="2.5"/>`);
add(`<rect x="290" y="760" width="1310" height="14" fill="#5f6f4c"/>`);
// drawers row
for (let x = 296; x < 1600; x += 131) {
  add(`<rect x="${x}" y="592" width="125" height="34" rx="3" fill="#a3bc8e" stroke="#6f8a5e" stroke-width="2"/><rect x="${x + 50}" y="606" width="25" height="6" rx="3" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.2"/>`);
}
// doors, except under the sink where a gingham curtain hangs
for (let x = 296; x < 1600; x += 131) {
  if (x > 400 && x < 640) continue;
  add(`<rect x="${x}" y="632" width="125" height="122" rx="3" fill="#a3bc8e" stroke="#6f8a5e" stroke-width="2"/><rect x="${x + 12}" y="644" width="101" height="98" rx="3" fill="none" stroke="#7f9a6c" stroke-width="2"/><rect x="${x + 14}" y="646" width="97" height="4" fill="#fff" opacity=".18"/>`);
  const kx = (Math.floor((x - 296) / 131) % 2) ? x + 14 : x + 111;
  add(`<circle cx="${kx}" cy="690" r="5" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.5"/>`);
}
{
  let d = 'M427 630H689V756';
  for (let x = 689; x > 427; x -= 16) d += `Q${x - 8} 762 ${x - 16} 756`;
  add(`<path d="${d}Z" fill="url(#keuken-ging-r)" stroke="#9b3a2a" stroke-width="2"/>`);
  for (let x = 445; x < 690; x += 30) add(`<path d="M${x} 632Q${x + 4} 690 ${x} 754" stroke="#6b1f14" stroke-width="5" opacity=".12" fill="none"/>`);
  add(`<rect x="424" y="626" width="268" height="6" rx="3" fill="${C.brass}"/>`);
}
add(`<rect x="290" y="586" width="1310" height="14" fill="#2f3a22" opacity=".18"/>`);
add(`<g transform="translate(100 0)"><path d="M1352 690Q1346 700 1344 740Q1352 760 1372 756Q1384 752 1382 736L1380 700Q1370 690 1352 690Z" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="2.2"/><path d="M1380 716Q1394 712 1394 728Q1392 738 1382 738" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="2.2"/><path d="M1346 744H1382" stroke="${C.red}" stroke-width="4"/><path d="M1356 698q8 -14 16 -2" stroke="${dk(C.mustard)}" stroke-width="2" fill="none"/></g>`);
add(`<path d="M916 688Q931 680 946 688L950 748Q931 754 912 748Z" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2"/><path d="M915 700H947M914 732H949M914 738H949" stroke="#fff" stroke-width="2.5"/><path d="M914 748l-1 6M920 750v6M926 751v6M932 751v6M938 750v6M944 749l1 6" stroke="${dk(C.sky)}" stroke-width="1.6"/><path d="M922 688Q931 694 940 688" stroke="${dk(C.sky)}" stroke-width="2" fill="none"/>`);
// tea towel hanging from a drawer handle
add(`<path d="M1047 612H1077L1082 700Q1062 706 1042 700Z" fill="#fbf7ee" stroke="#a89878" stroke-width="2"/><path d="M1044 660H1080M1044 668H1080M1043 684H1081" stroke="${C.red}" stroke-width="3"/>`);
// counter top
add(`<path d="M290 548H1600V572H290Z" fill="url(#keuken-counter)" stroke="#7a4f28" stroke-width="2"/><rect x="290" y="572" width="1310" height="15" fill="#9a6a3c" stroke="#6e4620" stroke-width="2"/>`);
for (let i = 0; i < 16; i++) { const x = rr(300, 1590); add(`<path d="M${f1(x)} 556h${ri(30, 90)}" stroke="#a8743f" stroke-width="1.2" opacity=".5"/>`); }

// sink
add(`<path d="M440 551H650L644 566H446Z" fill="#6f7a82" stroke="#4d565c" stroke-width="2"/><path d="M446 556H644" stroke="#c9ced2" stroke-width="2"/>`);
add(`<path d="M470 560l10 -16 32 0 8 16z" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><path d="M478 548l20 -18 20 18z" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2"/>`);
add(`<path d="M545 552V505Q545 488 562 488Q578 488 578 505V512" stroke="url(#keuken-steel)" stroke-width="8" fill="none"/><path d="M545 552V505Q545 488 562 488Q578 488 578 505V512" stroke="#6f7a82" stroke-width="1.5" fill="none" opacity=".6"/><path d="M528 540h34" stroke="#8f9ba3" stroke-width="6" stroke-linecap="round"/><circle cx="530" cy="534" r="6" fill="${C.red}" stroke="${dk(C.red)}" stroke-width="1.5"/><circle cx="560" cy="534" r="6" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="1.5"/>`);
add(bottle(610, 560, 22, 50, '#7cb35a', '#e9e2d3'));
add(`<rect x="626" y="548" width="26" height="12" rx="3" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="1.5"/><rect x="626" y="545" width="26" height="5" rx="2" fill="#6f9450"/>`);
add(`<path d="M656 560L676 520" stroke="#a8743f" stroke-width="5" stroke-linecap="round"/><ellipse cx="678" cy="514" rx="8" ry="11" fill="#e9e2d3" stroke="#a89068" stroke-width="2"/>`);
// utensil crock left of the sink
add(shadow(340, 560, 32, 4));
add(`<path d="M321 490L329 470M336 488V458M350 490L362 466" stroke="#a8743f" stroke-width="5" stroke-linecap="round"/><path d="M357 476l10 -18 8 4 -8 18z" fill="${C.sage}" stroke="${dk(C.sage)}" stroke-width="1.5"/><ellipse cx="336" cy="452" rx="8" ry="4" fill="#3b2a20"/>`);
add(`<path d="M312 488H368L364 560H316Z" fill="${C.terra}" stroke="${dk(C.terra)}" stroke-width="2.2"/><path d="M314 506H366M315 540H365" stroke="${C.cream}" stroke-width="3"/>`);
add(`<rect x="378" y="520" width="44" height="40" rx="5" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><path d="M380 530h40" stroke="${C.sky}" stroke-width="4"/><rect x="392" y="512" width="16" height="9" rx="3" fill="#e9e2d3" stroke="#9a9384" stroke-width="1.5"/>`);

// stove hob with kettle and pan
add(`<rect x="760" y="551" width="234" height="14" rx="3" fill="#3b3b3b" stroke="#222" stroke-width="2"/>`);
for (let x = 770; x < 990; x += 14) add(`<path d="M${x} 553v10" stroke="#5a5a5a" stroke-width="2"/>`);
add(shadow(830, 552, 50, 5, 0.25));
add(`<path d="M790 552Q784 500 830 492Q876 500 870 552Z" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2.5"/><path d="M866 520Q890 512 900 490" stroke="${dk(C.sky)}" stroke-width="7" fill="none"/><path d="M866 520Q890 512 900 490" stroke="${C.sky}" stroke-width="3.5" fill="none"/><path d="M806 494Q830 450 854 494" stroke="#3b2a20" stroke-width="5" fill="none"/><ellipse cx="830" cy="492" rx="16" ry="5" fill="${lt(C.sky, 0.2)}" stroke="${dk(C.sky)}" stroke-width="2"/><circle cx="830" cy="486" r="4" fill="#3b2a20"/><path d="M800 520Q806 504 820 500" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/>`);
add(`<circle cx="814" cy="530" r="4" fill="#fff" opacity=".85"/><circle cx="830" cy="534" r="4" fill="#fff" opacity=".85"/><circle cx="846" cy="530" r="4" fill="#fff" opacity=".85"/>`);
add(shadow(950, 553, 52, 5, 0.25));
add(`<rect x="904" y="514" width="92" height="40" rx="6" fill="url(#keuken-copper)" stroke="#7a3a1c" stroke-width="2.5"/><path d="M904 524H882M996 524H1018" stroke="#3b2a20" stroke-width="6" stroke-linecap="round"/><path d="M900 514Q950 494 1000 514Z" fill="#c9ced2" stroke="#6f7a82" stroke-width="2"/><rect x="942" y="498" width="16" height="7" rx="3" fill="#3b2a20"/>`);

// cutting board, bread, sugar bowl with cubes (cube decoys near the die)
add(`<path d="M1010 458Q1040 446 1066 452L1086 552Q1050 560 1022 554Z" fill="url(#keuken-wood)" stroke="#6e4620" stroke-width="2.5"/><circle cx="1040" cy="470" r="6" fill="#ead09b" stroke="#6e4620" stroke-width="2"/>`);
add(shadow(1060, 560, 40, 4));
add(`<path d="M1024 560Q1022 526 1060 524Q1098 526 1096 560Z" fill="#d79a52" stroke="#8a5a2c" stroke-width="2.5"/><path d="M1040 534q6 8 0 14M1058 530q6 8 0 16M1076 532q6 8 0 14" stroke="#8a5a2c" stroke-width="2" fill="none"/>`);
add(shadow(1130, 560, 26, 3));
add(`<path d="M1106 534H1154Q1152 560 1130 560Q1108 560 1106 534Z" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><path d="M1108 543H1152" stroke="#3f6fa6" stroke-width="3"/>`);
for (const [x, y] of [[1114, 524], [1124, 522], [1134, 524], [1144, 526], [1120, 516], [1132, 514]]) add(`<rect x="${x - 5}" y="${y}" width="10" height="10" rx="1.5" fill="#fff" stroke="#b9b2a2" stroke-width="1.2"/>`);
for (const [x, y, r] of [[1182, 553, 12], [1196, 558, -8], [1148, 562, 20]]) add(`<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="1.5" fill="#fff" stroke="#b9b2a2" stroke-width="1.2" transform="rotate(${r} ${x} ${y})"/>`);

// dish rack with plates and cups
{
  add(shadow(1345, 562, 110, 5, 0.2));
  const cols = ['#3f6fa6', C.red, C.sage, '#3f6fa6', C.mustard, C.red, C.sky];
  for (let i = 0; i < 7; i++) {
    const x = 1262 + i * 17;
    add(`<ellipse cx="${x}" cy="510" rx="7" ry="36" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><ellipse cx="${x}" cy="510" rx="4" ry="30" fill="none" stroke="${cols[i]}" stroke-width="2"/>`);
  }
  for (const [x, col] of [[1404, C.sage], [1436, C.red]]) add(`<path d="M${x - 13} 552H${x + 13}L${x + 10} 520Q${x} 514 ${x - 10} 520Z" fill="${col}" stroke="${dk(col)}" stroke-width="2"/>`);
  add(`<path d="M1240 552H1456M1240 530H1456M1246 552V520M1450 552V520" stroke="#7d878d" stroke-width="3" fill="none"/>`);
  for (let x = 1254; x < 1390; x += 17) add(`<path d="M${x} 552V528" stroke="#7d878d" stroke-width="2"/>`);
  add(`<path d="M1236 558H1460" stroke="#6f7a82" stroke-width="4" stroke-linecap="round"/>`);
}
// vintage radio
add(shadow(1545, 562, 55, 5, 0.25));
add(`<rect x="1492" y="486" width="104" height="74" rx="14" fill="url(#keuken-wood)" stroke="#6e4620" stroke-width="2.5"/><rect x="1502" y="496" width="52" height="54" rx="8" fill="#e8d6ae" stroke="#8a6238" stroke-width="2"/>`);
for (let y = 502; y < 548; y += 6) add(`<path d="M1506 ${y}h44" stroke="#b89a6a" stroke-width="1.5"/>`);
add(`<rect x="1560" y="498" width="28" height="16" rx="3" fill="#f6efd8" stroke="#8a6238" stroke-width="1.5"/><path d="M1574 500v12" stroke="${C.red}" stroke-width="1.5"/><circle cx="1566" cy="532" r="6" fill="#6e4620"/><circle cx="1582" cy="532" r="6" fill="#6e4620"/><path d="M1520 486L1500 450" stroke="#7d878d" stroke-width="2"/>`);

// --- fridge
{
  const X = 40, Y = 160, W = 252, H = 626;
  add(shadow(X + W / 2 + 10, Y + H + 2, W / 2 + 20, 12, 0.3));
  add(`<rect x="${X + W - 6}" y="${Y + 10}" width="18" height="${H - 10}" rx="6" fill="#7fa7c0" stroke="#4f7690" stroke-width="2"/>`);
  add(`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="26" fill="url(#keuken-fridge)" stroke="#4f7690" stroke-width="3"/>`);
  add(`<path d="M${X + 4} ${Y + 178}H${X + W - 4}" stroke="#4f7690" stroke-width="3"/><path d="M${X + 4} ${Y + 182}H${X + W - 4}" stroke="#e8f4fa" stroke-width="2"/>`);
  add(`<rect x="${X + W - 26}" y="${Y + 40}" width="12" height="110" rx="6" fill="url(#keuken-steel)" stroke="#6f7a82" stroke-width="2"/><rect x="${X + W - 26}" y="${Y + 210}" width="12" height="150" rx="6" fill="url(#keuken-steel)" stroke="#6f7a82" stroke-width="2"/>`);
  add(`<rect x="${X + 18}" y="${Y + 8}" width="10" height="${H - 30}" rx="5" fill="#fff" opacity=".22"/>`);
  add(`<rect x="${X + 80}" y="${Y + 16}" width="86" height="12" rx="6" fill="url(#keuken-steel)" stroke="#6f7a82" stroke-width="1"/>`);
  add(`<rect x="${X + 30}" y="${Y + H - 4}" width="18" height="10" rx="2" fill="#4d565c"/><rect x="${X + W - 48}" y="${Y + H - 4}" width="18" height="10" rx="2" fill="#4d565c"/><rect x="${X + 60}" y="${Y + H - 34}" width="${W - 120}" height="16" rx="4" fill="#7fa7c0" stroke="#4f7690" stroke-width="1.5"/>`);
  for (let x = X + 66; x < X + W - 66; x += 8) add(`<path d="M${x} ${Y + H - 30}v8" stroke="#4f7690" stroke-width="2"/>`);

  // notes, drawings and magnets
  const note = (x, y, w, h, rot, col, lines, magnet) => {
    let s = `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#1d3a4f" opacity=".15"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" stroke="${dk(col, 0.3)}" stroke-width="1.5"/>`;
    for (let i = 0; i < lines; i++) s += `<path d="M${x + 6} ${y + 14 + i * 9}h${f1(rr(w * 0.4, w - 12))}" stroke="#6b6b8a" stroke-width="1.6"/>`;
    s += `<circle cx="${x + w / 2}" cy="${y + 3}" r="6.5" fill="${magnet}" stroke="${dk(magnet)}" stroke-width="1.8"/><circle cx="${x + w / 2 - 2}" cy="${y + 1}" r="2" fill="#fff" opacity=".5"/></g>`;
    add(s);
  };
  note(62, 200, 64, 78, -6, '#fbf3c8', 6, C.red);
  note(150, 196, 58, 54, 5, '#f6d8e0', 4, C.sage);
  // photo (polaroid of the grandkids at the beach)
  add(`<g transform="rotate(8 120 305)"><rect x="92" y="272" width="60" height="68" fill="#fff" stroke="#bbb" stroke-width="1.5"/><rect x="98" y="278" width="48" height="44" fill="#a9d3ec"/><rect x="98" y="306" width="48" height="16" fill="#ecd5ad"/><circle cx="114" cy="302" r="5" fill="#e8b48a"/><path d="M110 307h8v10h-8z" fill="${C.red}"/><circle cx="130" cy="300" r="5" fill="#e8b48a"/><path d="M126 305h8v12h-8z" fill="${C.sky}"/><circle cx="122" cy="268" r="6" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="1.5"/></g>`);
  // shopping list
  note(196, 270, 52, 96, -3, '#fffaf0', 9, C.sky);
  // child's drawing
  add(`<g transform="rotate(-4 110 420)"><rect x="66" y="370" width="96" height="76" fill="#fff" stroke="#c9c2b2" stroke-width="1.5"/><circle cx="146" cy="388" r="9" fill="#f6d040"/><path d="M146 372v-4M158 388h4M134 388h-4M154 378l3-3" stroke="#f6d040" stroke-width="2"/><path d="M82 432v-24l18-14 18 14v24z" fill="#f08a6a" stroke="#b0553a" stroke-width="1.5"/><rect x="95" y="418" width="9" height="14" fill="#6b4a2a"/><path d="M128 432v-18M128 418l-6 6M128 418l6 6M128 432l-5 8M128 432l5 8" stroke="#333" stroke-width="1.5"/><circle cx="128" cy="410" r="4" fill="none" stroke="#333" stroke-width="1.5"/><path d="M66 440h96" stroke="#7cbf5a" stroke-width="5"/></g>`);
  add(`<rect x="104" y="364" width="14" height="10" rx="2" fill="${C.red}" stroke="${dk(C.red)}" stroke-width="1.5"/>`);
  // letter magnets O M A
  const letters = [['O', C.red, 186, 420], ['M', C.sky, 210, 424], ['A', C.mustard, 234, 418]];
  for (const [t, col, x, y] of letters) add(`<text x="${x}" y="${y}" font-family="Verdana,sans-serif" font-weight="bold" font-size="24" fill="${col}" stroke="${dk(col)}" stroke-width="1.5">${t}</text>`);
  // fruit magnets: lemon, strawberry, banana, pear
  add(`<ellipse cx="96" cy="482" rx="15" ry="11" fill="#f2d33a" stroke="#a88a14" stroke-width="2" transform="rotate(-20 96 482)"/><path d="M84 487l-4 3M108 477l4 -3" stroke="#a88a14" stroke-width="2"/><path d="M90 478q6 -4 12 -2" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>`);
  add(`<path d="M224 470q-14 0 -12 12q4 14 12 18q8 -4 12 -18q2 -12 -12 -12z" fill="#e0443a" stroke="#8f1f1a" stroke-width="2"/><path d="M216 468l8 4 8 -4-8 -4z" fill="#6f9450"/>`);
  for (const [x, y] of [[218, 480], [228, 482], [222, 490], [230, 492], [216, 492]]) add(`<circle cx="${x}" cy="${y}" r="1.2" fill="#fbe27a"/>`);
  add(`<path d="M140 540q20 14 44 -6q-6 18 -28 18q-14 0 -16 -12z" fill="#f2d33a" stroke="#a88a14" stroke-width="2"/><path d="M182 532l4 -4" stroke="#6b4a2a" stroke-width="3"/>`);
  add(`<path d="M76 560q-10 10 -6 22q6 10 16 6q10 -4 6 -18q-4 -8 -2 -14q-8 -2 -14 4z" fill="#b9cc5a" stroke="#6f7f22" stroke-width="2"/><path d="M84 548l3 -6" stroke="#6b4a2a" stroke-width="2.5"/>`);
  // round magnets & a brass bottle opener magnet (key-coloured decoy)
  for (const [x, y, col] of [[200, 600, C.sky], [120, 620, C.red], [236, 560, C.sage], [70, 650, C.mustard], [180, 690, '#e86fa0']]) add(`<circle cx="${x}" cy="${y}" r="8" fill="${col}" stroke="${dk(col)}" stroke-width="2"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="2.5" fill="#fff" opacity=".5"/>`);
  add(`<g transform="rotate(30 150 440)"><rect x="138" y="434" width="30" height="10" rx="5" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.8"/><circle cx="136" cy="439" r="9" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.8"/><circle cx="136" cy="439" r="4" fill="#c5e0ee"/></g>`);
  // recipe card + postcard lower down
  note(150, 600, 70, 50, 4, '#fbe9c8', 4, C.mustard);
  add(`<g transform="rotate(-7 100 720)"><rect x="66" y="690" width="76" height="52" fill="#a9d3ec" stroke="#5b8fb3" stroke-width="1.5"/><path d="M66 724q20 -12 40 0t36 -4v22H66z" fill="#8fb36a"/><path d="M78 712l10-14h6l10 14z" fill="${C.red}"/><circle cx="104" cy="688" r="6" fill="${C.sage}" stroke="${dk(C.sage)}" stroke-width="1.5"/></g>`);
  note(180, 720, 48, 40, 6, '#e6f0d0', 3, C.red);

  // top of the fridge: wicker basket, jug, alarm-clock spot, cookie tin
  add(shadow(166, 160, 120, 5, 0.25));
  add(`<path d="M52 118H138L132 160H58Z" fill="url(#keuken-wicker)" stroke="#7a5524" stroke-width="2.5"/><path d="M60 118Q95 82 130 118" stroke="#8e6630" stroke-width="5" fill="none"/><rect x="50" y="114" width="90" height="8" rx="3" fill="#b5864a" stroke="#7a5524" stroke-width="2"/>`);
  add(`<circle cx="76" cy="110" r="10" fill="url(#keuken-apple)" stroke="#8f1f1a" stroke-width="1.5"/><circle cx="96" cy="108" r="11" fill="url(#keuken-orange)" stroke="#a5600f" stroke-width="1.5"/><circle cx="116" cy="111" r="9" fill="url(#keuken-pear)" stroke="#6f7f22" stroke-width="1.5"/>`);
  add(`<path d="M150 160V128Q150 118 158 116H170L174 108H178L176 120Q176 128 174 136V160Z" fill="${C.cream}" stroke="#a89068" stroke-width="2"/><path d="M150 138H176" stroke="${C.sky}" stroke-width="3"/>`);
  add(`<ellipse cx="258" cy="160" rx="30" ry="5" fill="#3f6fa6"/><rect x="228" y="124" width="60" height="36" rx="4" fill="#3f6fa6" stroke="#22456f" stroke-width="2"/><ellipse cx="258" cy="124" rx="31" ry="7" fill="#5b8fbf" stroke="#22456f" stroke-width="2"/><path d="M236 140h44" stroke="${C.mustard}" stroke-width="3"/><circle cx="246" cy="148" r="3" fill="#fbf3df"/><circle cx="258" cy="148" r="3" fill="#fbf3df"/><circle cx="270" cy="148" r="3" fill="#fbf3df"/>`);
}

// --- floor clutter left: crate of vegetables and a potato sack behind the mouse
{
  add(shadow(150, 990, 130, 12, 0.3));
  // potatoes & onions heaped in the crate
  for (let i = 0; i < 18; i++) {
    const x = rr(52, 242), y = rr(852, 880);
    if (R() < 0.5) add(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rr(12, 17))}" ry="${f1(rr(9, 12))}" fill="${pick(['#c9a06a', '#b98c56', '#d4ae78'])}" stroke="#7a5a30" stroke-width="1.8"/><circle cx="${f1(x + 3)}" cy="${f1(y - 2)}" r="1.4" fill="#7a5a30"/>`);
    else add(`<path d="M${f1(x - 13)} ${f1(y + 6)}Q${f1(x - 15)} ${f1(y - 10)} ${f1(x)} ${f1(y - 16)}Q${f1(x + 15)} ${f1(y - 10)} ${f1(x + 13)} ${f1(y + 6)}Q${f1(x)} ${f1(y + 12)} ${f1(x - 13)} ${f1(y + 6)}Z" fill="${pick(['#d98a4a', '#c77a3a', '#b4556a'])}" stroke="#7a3f1a" stroke-width="1.8"/><path d="M${f1(x)} ${f1(y - 16)}l2 -6" stroke="#7a3f1a" stroke-width="1.5"/>`);
  }
  // leeks poking out
  add(`<path d="M214 872L232 822M228 874L252 830" stroke="#dfe8c8" stroke-width="9" stroke-linecap="round"/><path d="M232 822L242 796M232 822L224 798M252 830L268 808M252 830L252 804" stroke="#6f9a4a" stroke-width="7" stroke-linecap="round"/>`);
  add(`<path d="M36 878H262L256 992H42Z" fill="#c99a62" stroke="#7a5524" stroke-width="3"/>`);
  for (const y of [906, 948]) add(`<rect x="40" y="${y}" width="218" height="6" fill="#7a5524" opacity=".5"/>`);
  add(`<rect x="110" y="890" width="70" height="40" rx="3" fill="#f6efd8" stroke="#7a5524" stroke-width="1.5"/><path d="M118 904h54M118 914h40" stroke="${C.red}" stroke-width="2.5"/>`);
  add(`<rect x="34" y="874" width="232" height="10" rx="2" fill="#d9ae76" stroke="#7a5524" stroke-width="2"/>`);
}
// a pair of yellow wooden clogs (klompen) on the rug, side view with the opening at the heel
function klomp(x, y, r, flip) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip ? -1 : 1} 1)"><path d="M-36 6Q-40 -12 -30 -20Q-22 -24 -8 -20Q4 -17 16 -12Q32 -6 40 -12Q44 -6 38 2Q30 8 10 8H-30Q-36 8 -36 6Z" fill="#f2c94a" stroke="#9a7414" stroke-width="2.5"/><ellipse cx="-19" cy="-20" rx="12" ry="4" fill="#6e4a14"/><path d="M0 -10q10 4 20 0" stroke="${C.red}" stroke-width="2.5" fill="none"/><circle cx="10" cy="-6" r="2.2" fill="${C.red}"/><path d="M-30 -8V4" stroke="#fff" stroke-width="2.5" opacity=".35"/></g>`;
}
// small grey bucket next to the cabinets (mouse-coloured decoy)
add(shadow(316, 818, 28, 6, 0.25));
add(`<path d="M290 770H342L336 818H296Z" fill="#a9aeb3" stroke="#5e646a" stroke-width="2.2"/><path d="M292 776Q316 744 340 776" stroke="#5e646a" stroke-width="2" fill="none"/><path d="M294 784H338" stroke="#c9ced2" stroke-width="2"/>`);

// --- braided rug under the table
{
  const cols = [C.mustard, C.terra, C.sage, C.cream, C.sky, C.terra, C.mustard];
  for (let i = 0; i < cols.length; i++) {
    const rx = 560 - i * 70, ry = 78 - i * 9;
    add(`<ellipse cx="810" cy="958" rx="${rx}" ry="${ry}" fill="${cols[i]}" stroke="${dk(cols[i], 0.3)}" stroke-width="2" stroke-dasharray="7 4"/>`);
  }
}

add(shadow(342, 958, 62, 8, 0.25));
add(klomp(318, 944, -4, false));
add(klomp(362, 958, 6, false));

// --- table with blue gingham cloth
add(shadow(810, 955, 430, 22, 0.25));
add(`<rect x="414" y="940" width="16" height="62" fill="#8a5a2c" stroke="#5a3a1c" stroke-width="2"/><rect x="1192" y="940" width="16" height="62" fill="#8a5a2c" stroke="#5a3a1c" stroke-width="2"/>`);
add(`<path d="M472 778L472 846L404 954L404 880Z" fill="url(#keuken-ging-bs)" stroke="#2f5d8f" stroke-width="2"/><path d="M472 778L472 846L404 954L404 880Z" fill="#1d2a40" opacity=".22"/>`);
add(`<path d="M1148 778L1148 846L1218 954L1218 880Z" fill="url(#keuken-ging-bs)" stroke="#2f5d8f" stroke-width="2"/><path d="M1148 778L1148 846L1218 954L1218 880Z" fill="#1d2a40" opacity=".22"/>`);
add(`<path d="M472 776H1148L1218 880H404Z" fill="url(#keuken-ging-bs)" stroke="#2f5d8f" stroke-width="2.5"/><path d="M472 776H1148L1218 880H404Z" fill="url(#keuken-cloth)"/>`);
{
  let d = 'M404 880H1218V952';
  for (let x = 1218; x > 404; x -= 37) d += `Q${x - 18.5} 966 ${x - 37} 952`;
  add(`<path d="${d}Z" fill="url(#keuken-ging-b)" stroke="#2f5d8f" stroke-width="2.5"/><path d="${d}Z" fill="url(#keuken-drape)"/>`);
  for (let x = 440; x < 1210; x += 74) add(`<path d="M${x} 884Q${x + 6} 920 ${x} 958" stroke="#1d2a40" stroke-width="7" opacity=".08" fill="none"/>`);
  add(`<path d="M404 880H1218" stroke="#fff" stroke-width="3" opacity=".35"/>`);
}

// --- things on the table (back to front)
// paper grocery bag with baguette and leek
add(shadow(508, 846, 46, 7, 0.22));
add(`<path d="M478 742L520 640" stroke="#e1b06a" stroke-width="16" stroke-linecap="round"/><path d="M478 742L520 640" stroke="#b5803e" stroke-width="16" stroke-linecap="round" stroke-dasharray="2 14" opacity=".7"/><path d="M528 744L550 668" stroke="#eef3dc" stroke-width="11" stroke-linecap="round"/><path d="M550 668L566 632M550 668L548 628M550 668L536 636" stroke="#6f9a4a" stroke-width="7" stroke-linecap="round"/>`);
add(`<path d="M466 732H552L546 846H472Z" fill="#d6b07a" stroke="#8a6238" stroke-width="2.5"/><path d="M466 732L476 744L486 732L496 744L506 732L516 744L526 732L536 744L546 732L552 732" stroke="#8a6238" stroke-width="2" fill="#e5c28e"/><path d="M490 760l-6 70M530 760l4 70" stroke="#b58e58" stroke-width="2" opacity=".6"/>`);
// fruit bowl
add(shadow(616, 848, 62, 8, 0.25));
{
  const fruit = [];
  for (let i = 0; i < 8; i++) fruit.push([rr(574, 658), rr(790, 812), pick(['apple', 'orange', 'pear'])]);
  fruit.sort((a, b) => a[1] - b[1]);
  add(`<path d="M608 806Q600 770 628 760Q660 752 668 778Q666 790 650 798" fill="#f2d33a" stroke="#a88a14" stroke-width="2.5"/><path d="M608 806Q604 778 628 766" stroke="#a88a14" stroke-width="1.5" fill="none"/>`);
  for (const [x, y, t] of fruit) {
    if (t === 'pear') add(`<path d="M${f1(x)} ${f1(y - 20)}Q${f1(x + 7)} ${f1(y - 10)} ${f1(x + 12)} ${f1(y + 4)}Q${f1(x)} ${f1(y + 16)} ${f1(x - 12)} ${f1(y + 4)}Q${f1(x - 7)} ${f1(y - 10)} ${f1(x)} ${f1(y - 20)}Z" fill="url(#keuken-pear)" stroke="#6f7f22" stroke-width="2"/><path d="M${f1(x)} ${f1(y - 20)}l2 -6" stroke="#5a3a1c" stroke-width="2"/>`);
    else add(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${t === 'apple' ? 14 : 13}" fill="url(#keuken-${t})" stroke="${t === 'apple' ? '#8f1f1a' : '#a5600f'}" stroke-width="2"/>${t === 'apple' ? `<path d="M${f1(x)} ${f1(y - 13)}l1 -6" stroke="#5a3a1c" stroke-width="2"/><ellipse cx="${f1(x + 5)}" cy="${f1(y - 17)}" rx="5" ry="2.5" fill="#6f9450"/>` : ''}`);
  }
  for (let i = 0; i < 9; i++) add(`<circle cx="${f1(rr(640, 668))}" cy="${f1(rr(796, 812))}" r="5" fill="#8a4a8a" stroke="#4f2450" stroke-width="1.2"/>`);
  add(`<path d="M560 812H672Q666 846 616 848Q566 846 560 812Z" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2.5"/><ellipse cx="616" cy="812" rx="56" ry="6" fill="none" stroke="${dk(C.sky)}" stroke-width="2"/><path d="M574 826Q616 838 658 826" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`);
  for (let i = 0; i < 5; i++) add(`<circle cx="${584 + i * 16}" cy="830" r="2.5" fill="#fff" opacity=".8"/>`);
}
// tulip jug
add(shadow(792, 818, 24, 5, 0.22));
{
  const tcols = ['#e0443a', '#f3c13a', '#e86fa0', '#e0443a', '#f08a2b', '#e86fa0'];
  const heads = [[756, 676], [778, 660], [800, 668], [822, 680], [790, 700], [766, 704]];
  heads.forEach(([hx, hy], i) => {
    add(`<path d="M792 770Q${(792 + hx) / 2} ${hy + 40} ${hx} ${hy + 10}" stroke="#5f8f3a" stroke-width="3" fill="none"/>`);
  });
  add(`<path d="M770 760Q752 740 760 716Q770 740 780 752Z" fill="#7aa35a" stroke="#4f7d3e" stroke-width="1.5"/><path d="M812 758Q834 736 826 712Q816 738 806 750Z" fill="#7aa35a" stroke="#4f7d3e" stroke-width="1.5"/>`);
  heads.forEach(([hx, hy], i) => {
    const c = tcols[i];
    add(`<path d="M${hx - 9} ${hy - 6}L${hx - 5} ${hy - 14}L${hx} ${hy - 7}L${hx + 5} ${hy - 14}L${hx + 9} ${hy - 6}Q${hx + 10} ${hy + 10} ${hx} ${hy + 11}Q${hx - 10} ${hy + 10} ${hx - 9} ${hy - 6}Z" fill="${c}" stroke="${dk(c)}" stroke-width="1.8"/><path d="M${hx - 3} ${hy - 4}Q${hx - 5} ${hy + 4} ${hx - 2} ${hy + 8}" stroke="#fff" stroke-width="1.5" opacity=".4" fill="none"/>`);
  });
  add(`<path d="M776 818Q768 790 778 772L776 762H808L806 772Q816 790 808 818Z" fill="#f7f3ea" stroke="#9a9384" stroke-width="2.2"/><path d="M806 776Q822 782 810 800" stroke="#9a9384" stroke-width="3" fill="none"/><circle cx="792" cy="796" r="7" fill="none" stroke="#3f6fa6" stroke-width="2"/><path d="M784 796h16M792 788v16" stroke="#3f6fa6" stroke-width="1.5"/>`);
}
// a bee pottering about above the tulips: two nested groups drift on x and y with different
// periods, which traces a lazy figure-of-eight while the bee itself stays upright
add(`<g transform="translate(792 634)"><g class="keuken-bee-x"><g class="keuken-bee-y"><g transform="scale(.9)">`
  + `<ellipse cx="-2" cy="-5" rx="4.5" ry="2.8" fill="#fff" opacity=".85" stroke="#8fa3ad" stroke-width=".8" transform="rotate(-25 -2 -5)"/>`
  + `<ellipse cx="2.5" cy="-5.5" rx="4.5" ry="2.8" fill="#fff" opacity=".85" stroke="#8fa3ad" stroke-width=".8" transform="rotate(20 2.5 -5.5)"/>`
  + `<ellipse cx="0" cy="0" rx="6.5" ry="4.4" fill="#f2c425" stroke="#5a3a10" stroke-width="1.2"/>`
  + `<path d="M-2.2 -4V4M1.6 -4.2V4.2" stroke="#3a2a10" stroke-width="1.7"/>`
  + `<circle cx="6.4" cy="-.6" r="2.6" fill="#3a2a10"/><path d="M-6.5 0h-2" stroke="#3a2a10" stroke-width="1.2"/>`
  + `</g></g></g></g>`);
// newspaper (glasses lie on it)
add(`<g transform="rotate(-4 744 850)"><rect x="670" y="822" width="152" height="54" fill="#3a1d0c" opacity=".12" transform="translate(4 4)"/><rect x="670" y="822" width="152" height="54" fill="#efeadf" stroke="#9a9384" stroke-width="2"/><path d="M746 822V876" stroke="#c9c2b2" stroke-width="1.5"/><rect x="676" y="827" width="64" height="8" fill="#6b6b6b"/><rect x="752" y="828" width="30" height="22" fill="#b9b2a2"/>`);
for (let i = 0; i < 4; i++) B.push(`<path d="M676 ${842 + i * 8}h${ri(50, 64)}M788 ${830 + i * 6}h${ri(22, 30)}M752 ${856 + i * 5}h${ri(50, 64)}" stroke="#8a8578" stroke-width="2"/>`);
add(`</g>`);
// milk bottle, cookie plate
add(shadow(866, 812, 16, 4, 0.2));
add(`<path d="M852 812V770Q852 760 858 754V740H874V754Q880 760 880 770V812Z" fill="#fbfbf7" stroke="#9a9384" stroke-width="2"/><rect x="856" y="736" width="20" height="7" rx="2" fill="${C.red}" stroke="${dk(C.red)}" stroke-width="1.5"/><path d="M852 790H880" stroke="${C.sky}" stroke-width="5"/><path d="M857 768v38" stroke="#fff" stroke-width="3" opacity=".9"/>`);
add(shadow(912, 852, 66, 10, 0.22));
add(`<ellipse cx="912" cy="842" rx="68" ry="20" fill="#fbf8f0" stroke="#9a9384" stroke-width="2.2"/><ellipse cx="912" cy="842" rx="52" ry="13" fill="none" stroke="#3f6fa6" stroke-width="1.8"/><ellipse cx="912" cy="842" rx="64" ry="17" fill="none" stroke="#3f6fa6" stroke-width="2" stroke-dasharray="4 4"/>`);
{
  const cookies = [[870, 840], [892, 846], [934, 846], [956, 838], [944, 830], [884, 830], [914, 852], [930, 824], [868, 824], [952, 820]];
  for (const [x, y] of cookies) {
    add(`<ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="#d4a062" stroke="#8a5a2c" stroke-width="1.8"/><ellipse cx="${x}" cy="${y - 1.5}" rx="10" ry="5.5" fill="${pick(['#ef8fa0', '#f6efe0', '#e0526a', '#f6efe0'])}" stroke="#b0606e" stroke-width="1"/>`);
    for (let k = 0; k < 3; k++) add(`<circle cx="${f1(x + rr(-7, 7))}" cy="${f1(y + rr(-4, 2))}" r="1" fill="${pick(['#fff', C.sky, C.mustard])}"/>`);
  }
}
// teapot (sky blue with white dots)
add(shadow(1010, 846, 50, 8, 0.22));
add(`<path d="M972 820Q952 812 950 790" stroke="${dk(C.sky)}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M972 820Q952 812 950 790" stroke="${C.sky}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M1046 798Q1070 806 1050 834" stroke="${dk(C.sky)}" stroke-width="6" fill="none"/>`);
add(`<ellipse cx="1010" cy="814" rx="40" ry="32" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2.5"/><ellipse cx="1010" cy="786" rx="20" ry="6" fill="${lt(C.sky, 0.2)}" stroke="${dk(C.sky)}" stroke-width="2"/><circle cx="1010" cy="779" r="5" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="1.5"/>`);
for (let i = 0; i < 14; i++) add(`<circle cx="${f1(rr(980, 1040))}" cy="${f1(rr(796, 838))}" r="2.6" fill="#fff" opacity=".85"/>`);
add(`<rect x="980" y="842" width="60" height="6" rx="3" fill="${dk(C.sky, 0.2)}"/><path d="M986 802Q992 794 1002 792" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>`);
// cheese wheel (Gouda with a wedge cut out)
add(shadow(1068, 874, 48, 7, 0.22));
add(`<path d="M1022 846V866Q1022 878 1066 878Q1110 878 1110 866V846" fill="#e0a52a" stroke="#9a6a10" stroke-width="2.2"/><path d="M1022 846Q1022 832 1066 832Q1110 832 1110 846Q1110 858 1066 860L1066 846L1040 856Q1022 852 1022 846Z" fill="#f4cf5a" stroke="#9a6a10" stroke-width="2.2"/><path d="M1066 846L1066 860L1066 878" stroke="#9a6a10" stroke-width="2"/><path d="M1040 856L1040 874" stroke="#9a6a10" stroke-width="1.5"/><path d="M1042 857L1066 848V876L1042 874Z" fill="#f7dc7a"/>`);
add(`<path d="M1082 820L1114 838L1080 846Z" fill="#f7dc7a" stroke="#9a6a10" stroke-width="2"/>`);
// jam jar
add(jar(1124, 830, 30, 40, '#a8243a', '#ffffff', 0.85, true));
add(`<path d="M1107 792l8 -6l8 6l8 -6l8 6" stroke="${C.red}" stroke-width="2" fill="none"/>`);
// cup & saucer
add(shadow(1170, 856, 30, 5, 0.22));
add(`<ellipse cx="1170" cy="852" rx="30" ry="7" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><path d="M1152 826H1188L1184 848Q1170 854 1156 848Z" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><ellipse cx="1170" cy="826" rx="18" ry="4" fill="#a86a3a" stroke="#9a9384" stroke-width="1.5"/><path d="M1188 830Q1198 834 1186 844" stroke="#9a9384" stroke-width="3" fill="none"/><path d="M1154 836H1186" stroke="${C.red}" stroke-width="2.5"/>`);
// carrots lying at the front edge
for (let i = 0; i < 3; i++) {
  const x = 452 + i * 10, y = 858 + i * 5;
  add(`<path d="M${x} ${y}L${x + 78} ${y - 6}L${x + 78} ${y + 6}Z" fill="#ec8a2e" stroke="#a5560f" stroke-width="2" stroke-linejoin="round"/><path d="M${x + 30} ${y - 2}l4 3M${x + 52} ${y}l4 -3" stroke="#a5560f" stroke-width="1.5"/><path d="M${x + 78} ${y}l16 -10M${x + 78} ${y}l18 -2M${x + 78} ${y}l14 8" stroke="#6f9a4a" stroke-width="3"/>`);
}
// egg box
add(`<path d="M548 856H658L652 876H554Z" fill="#c9c2b2" stroke="#8a8578" stroke-width="2"/>`);
for (let i = 0; i < 5; i++) add(`<ellipse cx="${562 + i * 21}" cy="852" rx="9" ry="7" fill="${i % 2 ? '#f3e2c4' : '#e7c79a'}" stroke="#a88a60" stroke-width="1.5"/>`);

// --- cat basket with a sleeping ginger cat
{
  add(shadow(1430, 985, 160, 14, 0.3));
  add(`<ellipse cx="1430" cy="900" rx="148" ry="44" fill="#8e6630" stroke="#5e3f18" stroke-width="3"/>`);
  add(`<ellipse cx="1430" cy="902" rx="128" ry="34" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="2"/>`);
  // cat: body, tail, head
  // body + stripes breathe together (keuken-cat-body)
  add(`<g class="keuken-cat-body"><ellipse cx="1446" cy="884" rx="92" ry="38" fill="#e8964a" stroke="#9a5420" stroke-width="2.5"/>`);
  for (const [x, w] of [[1410, 18], [1440, 20], [1470, 18], [1500, 14]]) add(`<path d="M${x} 850q-8 ${w} 0 ${w * 2}" stroke="#b8682a" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  add(`</g>`);
  add(`<g class="keuken-cat-tail"><path d="M1530 880Q1550 920 1480 926Q1420 930 1380 914" stroke="#9a5420" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M1530 880Q1550 920 1480 926Q1420 930 1380 914" stroke="#e8964a" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M1384 916l-6 -2" stroke="#fff4e4" stroke-width="12" stroke-linecap="round"/></g>`);
  add(`<path d="M1346 862L1340 832L1362 848Z" fill="#e8964a" stroke="#9a5420" stroke-width="2.2"/><path class="keuken-cat-ear" d="M1388 848L1392 822L1372 842Z" fill="#e8964a" stroke="#9a5420" stroke-width="2.2"/><path d="M1346 856L1344 840L1356 850Z" fill="#f2b0a0"/>`);
  add(`<ellipse cx="1366" cy="876" rx="34" ry="28" fill="#e8964a" stroke="#9a5420" stroke-width="2.5"/><ellipse cx="1360" cy="890" rx="16" ry="10" fill="#fff4e4"/>`);
  add(`<path d="M1346 872q5 5 10 0M1370 870q5 5 10 0" stroke="#5a2e10" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M1360 884l3 3 3 -3z" fill="#d46a6a"/><path d="M1346 886h-18M1346 890l-16 4M1376 886h18M1376 890l16 4" stroke="#7a4a2a" stroke-width="1" opacity=".7"/><path d="M1356 856l4 -8M1366 854v-8M1376 856l-3 -8" stroke="#b8682a" stroke-width="2.5"/>`);
  add(`<text class="keuken-z keuken-z-a" x="1468" y="836" font-family="Verdana,sans-serif" font-size="14" font-weight="bold" fill="#7a5a44" opacity=".7">z</text><text class="keuken-z keuken-z-b" x="1482" y="818" font-family="Verdana,sans-serif" font-size="11" font-weight="bold" fill="#7a5a44" opacity=".6">z</text>`);
  // front of the basket
  add(`<path d="M1282 900Q1284 990 1430 992Q1576 990 1578 900Q1560 940 1430 944Q1300 940 1282 900Z" fill="url(#keuken-wicker)" stroke="#5e3f18" stroke-width="3"/><path d="M1284 902Q1300 942 1430 946Q1560 942 1576 902" stroke="#b5864a" stroke-width="7" fill="none"/>`);
}
// a pair of yellow wooden clogs (klompen) and a market basket
add(shadow(1556, 850, 50, 7, 0.25));
add(`<path d="M1516 800Q1556 740 1596 800" stroke="#8e6630" stroke-width="6" fill="none"/><circle cx="1528" cy="796" r="12" fill="url(#keuken-apple)" stroke="#8f1f1a" stroke-width="1.5"/><circle cx="1552" cy="792" r="12" fill="url(#keuken-apple)" stroke="#8f1f1a" stroke-width="1.5"/><circle cx="1576" cy="797" r="11" fill="url(#keuken-pear)" stroke="#6f7f22" stroke-width="1.5"/><path d="M1504 800H1608L1598 850H1514Z" fill="url(#keuken-wicker)" stroke="#5e3f18" stroke-width="2.5"/><rect x="1500" y="796" width="110" height="8" rx="3" fill="#b5864a" stroke="#5e3f18" stroke-width="2"/>`);
// cat bowls + yarn ball (round decoys near the coin)
add(shadow(1250, 916, 30, 6, 0.25));
add(`<path d="M1222 900H1278L1270 918H1230Z" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="2"/><ellipse cx="1250" cy="900" rx="28" ry="6" fill="#8a5a2c" stroke="${dk(C.sky)}" stroke-width="2"/>`);
for (let i = 0; i < 10; i++) add(`<circle cx="${f1(rr(1232, 1268))}" cy="${f1(rr(896, 902))}" r="2.6" fill="#b5803e" stroke="#6e4620" stroke-width=".8"/>`);
add(shadow(1236, 978, 20, 5, 0.25));
add(`<circle cx="1236" cy="962" r="17" fill="${C.mustard}" stroke="${dk(C.mustard)}" stroke-width="2"/><path d="M1222 954q14 -6 28 6M1222 966q14 -12 26 8M1230 948q10 10 6 30" stroke="${dk(C.mustard, 0.3)}" stroke-width="1.6" fill="none"/><path d="M1220 970Q1200 990 1170 986" stroke="${C.mustard}" stroke-width="2" fill="none"/>`);
// a brass button and a bottle cap on the floor (more coin-like decoys)
add(`<circle cx="1186" cy="992" r="7" fill="${C.red}" stroke="${dk(C.red)}" stroke-width="1.5"/><circle cx="1186" cy="992" r="3" fill="none" stroke="${dk(C.red)}" stroke-width="1"/>`);

// ---------------------------------------------------------------- round 2 clutter
// Added 2026-12-23 to give the new hiding spots somewhere to live. Appended at the END of the
// background and drawn WITHOUT the shared PRNG (R): every earlier R() call — and the foreground's
// macramé leaves, which draw from the same stream — must come out exactly as before, so the round-1
// picture does not shift by a pixel. Some pieces are also repeated in the foreground (see below) so
// an object can sit INSIDE them rather than on top of them.

// brass keyhole plates under every drawer pull (one of them gets the key)
const keyPlate = (cx) => `<rect x="${cx - 3.2}" y="614.5" width="6.4" height="10" rx="1.2" fill="${C.brass}" stroke="${dk(C.brass)}" stroke-width="1.2"/><circle cx="${cx}" cy="618" r="1.5" fill="#3b2a20"/><path d="M${cx} 618.5v3.5" stroke="#3b2a20" stroke-width="1.3"/>`;
for (let x = 296; x < 1600; x += 131) add(keyPlate(x + 62.5));

// open cookie tin (koektrommel) on the counter between the sink and the hob; its lid leans on the tiles
const trommelFront = `<path d="M699 534V554Q726 564 753 554V534Q726 543 699 534Z" fill="#c0392b" stroke="#7a1f18" stroke-width="2.2"/><path d="M700 541Q726 550 752 541" stroke="${C.mustard}" stroke-width="3" fill="none"/>`
  + [706, 716, 726, 736, 746].map((x, i) => `<circle cx="${x}" cy="${f1(549 + (i === 0 || i === 4 ? -1.5 : i === 2 ? 2.5 : 1.2))}" r="1.8" fill="#fbf3df"/>`).join('')
  + `<path d="M703 538v12" stroke="#fff" stroke-width="2.5" opacity=".3"/>`;
add(shadow(727, 560, 32, 4));
add(`<g transform="rotate(14 750 520)"><ellipse cx="750" cy="520" rx="18" ry="25" fill="#c0392b" stroke="#7a1f18" stroke-width="2.2"/><ellipse cx="750" cy="520" rx="12" ry="18" fill="none" stroke="${C.mustard}" stroke-width="2"/>`
  + [[750, 508], [742, 521], [758, 521], [750, 533], [750, 521]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 4 ? 2.6 : 2}" fill="${i === 4 ? C.mustard : '#fbf3df'}"/>`).join('') + `</g>`);
add(`<ellipse cx="726" cy="534" rx="27" ry="6" fill="#5e1712" stroke="#7a1f18" stroke-width="2"/>`);
for (const [x, y, ice] of [[708, 531, '#ef8fa0'], [722, 528, '#f6efe0'], [737, 530, '#e0526a'], [747, 533, '#f6efe0'], [714, 535, '#f6efe0']]) {
  add(`<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#d4a062" stroke="#8a5a2c" stroke-width="1.5"/><ellipse cx="${x}" cy="${y - 1}" rx="6" ry="3" fill="${ice}" stroke="#b0606e" stroke-width=".8"/>`);
}
add(trommelFront);

// a wooden step stool against the cabinets with grandma's sewing tin on it
const stoolFront = `<path d="M1230 750L1226 812H1235L1238 750Z" fill="#b98656" stroke="#6e4620" stroke-width="2"/><path d="M1294 750L1298 812H1289L1286 750Z" fill="#b98656" stroke="#6e4620" stroke-width="2"/><rect x="1229" y="786" width="66" height="7" rx="2" fill="#a8743f" stroke="#6e4620" stroke-width="1.8"/>`;
add(shadow(1262, 812, 48, 5, 0.22));
add(`<path d="M1244 750L1242 800H1249L1250 750ZM1274 750L1276 800H1283L1280 750Z" fill="#8a5a2c" stroke="#5a3a1c" stroke-width="1.8"/>`);
add(stoolFront);
add(`<path d="M1228 738H1296L1303 745H1221Z" fill="#cf9b68" stroke="#6e4620" stroke-width="2"/><rect x="1221" y="745" width="82" height="8" rx="2" fill="#a8743f" stroke="#6e4620" stroke-width="2"/><path d="M1236 741h40" stroke="#e0b88a" stroke-width="1.5"/>`);
// the sewing tin: a blue biscuit tin with spools, a pincushion and pins inside
const sewFront = `<path d="M1238 726V738Q1262 745 1286 738V726Q1262 733 1238 726Z" fill="#3f6fa6" stroke="#22456f" stroke-width="2"/><path d="M1239 731Q1262 738 1285 731" stroke="#f2d9a0" stroke-width="1.6" fill="none"/>`;
add(`<ellipse cx="1262" cy="726" rx="24" ry="5.5" fill="#22456f" stroke="#22456f" stroke-width="2"/>`);
for (const [x, col, h] of [[1246, C.red, 13], [1256, '#f6efd8', 10], [1278, C.sage, 12]]) add(`<rect x="${x - 4.5}" y="${729 - h}" width="9" height="${h}" rx="1.5" fill="${col}" stroke="${dk(col)}" stroke-width="1.3"/><path d="M${x - 5.5} ${729 - h}h11M${x - 5.5} 729h11" stroke="#a8743f" stroke-width="2.2"/><path d="M${x - 3} ${732 - h}h6M${x - 3} ${735 - h}h6" stroke="${lt(col, 0.4)}" stroke-width="1"/>`);
add(`<circle cx="1268" cy="721" r="6" fill="#d9573f" stroke="#8f1f1a" stroke-width="1.5"/><path d="M1268 715v12M1262 721h12" stroke="#8f1f1a" stroke-width="1" opacity=".6"/><path d="M1265 716l-3 -6M1271 717l4 -5" stroke="#9aa3a8" stroke-width="1.2"/><circle cx="1262" cy="710" r="1.4" fill="${C.sky}"/><circle cx="1275" cy="712" r="1.4" fill="${C.mustard}"/>`);
add(sewFront);

// a tied stack of old magazines on the floor next to the stool
add(shadow(1352, 815, 46, 4, 0.22));
for (const [i, col] of [[0, '#e9e2d3'], [1, '#c9694a'], [2, '#efeadf'], [3, '#8fc0e0'], [4, '#efeadf']]) {
  const y = 806 - i * 5, dx = [0, 3, -2, 2, -1][i];
  add(`<rect x="${1312 + dx}" y="${y}" width="80" height="6" rx="1" fill="${col}" stroke="${dk(col, 0.45)}" stroke-width="1.4"/>`);
}
add(`<path d="M1315 783H1393L1392 787H1314Z" fill="#f6f2e8" stroke="#9a9384" stroke-width="1.2"/><path d="M1352 783V812M1314 796H1394" stroke="#a8865a" stroke-width="1.8"/>`);

const background = `<g>${B.join('')}</g>`;

// ---------------------------------------------------------------- foreground
const F = [];
// hanging macramé plant at the top left
F.push(`<path d="M330 26L306 120M330 26L354 120M330 26V122" stroke="#e5d3b0" stroke-width="2.2"/>`);
{
  const leaves = [];
  for (let k = 0; k < 5; k++) {
    let px = 330 + (k - 2) * 12, py = 128;
    const dir = k < 2 ? -1 : 1;
    for (let i = 0; i < 9 - Math.abs(k - 2); i++) {
      px += dir * rr(1, 6); py += rr(12, 18);
      leaves.push([px, py, ri(-40, 40)]);
    }
  }
  for (const [x, y, r] of leaves) F.push(`<path d="M${f1(x)} ${f1(y)}c-10 -4 -14 -16 -2 -20c4 -1 6 2 4 6c-2 -4 8 -6 8 2c2 8 -4 10 -10 12z" transform="rotate(${r} ${f1(x)} ${f1(y)})" fill="${pick(['#6f9e57', '#5f8f4a', '#7fae62'])}" stroke="#35542a" stroke-width="1.3"/>`);
}
F.push(`<path d="M302 116H358L350 150Q330 158 310 150Z" fill="${C.terra}" stroke="${dk(C.terra)}" stroke-width="2.2"/><path d="M304 124H356" stroke="${C.cream}" stroke-width="3"/>`);
// leafy begonia on the sill: its leaves overlap the duck's tail
F.push(`<path d="M684 372V350H716V372Z" fill="${C.terra}" stroke="${dk(C.terra)}" stroke-width="2"/>`);
for (const [x, y, r, s] of [[676, 352, -40, 1.1], [690, 336, -10, 1.2], [708, 342, 30, 1.1], [664, 340, -70, 0.9], [700, 322, 10, 0.9]]) {
  F.push(`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C-14 -4 -16 -22 0 -30C16 -22 14 -4 0 0Z" fill="#7a9e4a" stroke="#405f28" stroke-width="1.8"/><path d="M0 -2V-26" stroke="#c4d68a" stroke-width="1.4"/><circle cx="-5" cy="-14" r="1.6" fill="#d8e6a8"/><circle cx="5" cy="-20" r="1.6" fill="#d8e6a8"/></g>`);
}
// jute potato sack that hides part of the mouse
F.push(`<path d="M332 822Q318 786 336 760Q330 748 340 742Q352 750 366 742Q372 752 366 762Q384 790 372 822Z" fill="#c9a874" stroke="#7a5a30" stroke-width="2.5"/><path d="M336 760Q352 768 366 762" stroke="#7a5a30" stroke-width="2" fill="none"/><path d="M340 780l26 30M366 780l-24 30" stroke="#a8865a" stroke-width="1.2" opacity=".7"/><ellipse cx="352" cy="824" rx="26" ry="4" fill="#3a1d0c" opacity=".2"/>`);
// knitted blanket draped over the basket's front-left rim (covers part of the coin)
F.push(`<path d="M1278 892Q1300 880 1330 896L1340 986Q1316 996 1290 988Q1282 940 1278 892Z" fill="url(#keuken-knit)" stroke="#5f7a4e" stroke-width="2.5"/><path d="M1290 988l-2 6M1300 990l-1 6M1310 991v6M1320 990l1 6M1330 989l2 6" stroke="#7d966a" stroke-width="2.5"/>`);
// kettle steam: the original wisp plus two copies that are invisible in the still image;
// animated, the three rise and fade in turn so the kettle keeps puffing.
{
  const wisp = 'd="M904 486Q896 466 908 452Q920 438 910 420M918 482Q914 466 924 456" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"';
  F.push(`<path class="keuken-steam keuken-steam-a" ${wisp} opacity=".45"/>`);
  F.push(`<path class="keuken-steam keuken-steam-b" ${wisp} opacity="0"/>`);
  F.push(`<path class="keuken-steam keuken-steam-c" ${wisp} opacity="0"/>`);
}
// Round 2 occluders: copies of background pieces drawn again ABOVE the objects, so an object at one
// of the new spots sits inside a crock, a crate or a tin instead of floating in front of it. Each is
// pixel-identical to the background piece it repeats, so with no object behind it nothing changes.
F.push(`<path d="M564 551H598V566H564Z" fill="#6f7a82"/><path d="M564 551H598M564 566H598" stroke="#4d565c" stroke-width="2"/><path d="M564 556H598" stroke="#c9ced2" stroke-width="2"/>`); // sink lip (duck), stopping short of the soap bottle
F.push(`<path d="M312 488H368L364 560H316Z" fill="${C.terra}" stroke="${dk(C.terra)}" stroke-width="2.2"/><path d="M314 506H366M315 540H365" stroke="${C.cream}" stroke-width="3"/>`); // utensil crock (scissors)
F.push(`<path d="M1106 534H1154Q1152 560 1130 560Q1108 560 1106 534Z" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><path d="M1108 543H1152" stroke="#3f6fa6" stroke-width="3"/>`); // sugar bowl (spoon)
F.push(`<path d="M1152 826H1188L1184 848Q1170 854 1156 848Z" fill="#fbf8f0" stroke="#9a9384" stroke-width="2"/><ellipse cx="1170" cy="826" rx="18" ry="4" fill="#a86a3a" stroke="#9a9384" stroke-width="1.5"/><path d="M1154 836H1186" stroke="${C.red}" stroke-width="2.5"/>`); // tea cup (spoon)
F.push(`<path d="M36 878H262L256 992H42Z" fill="#c99a62" stroke="#7a5524" stroke-width="3"/><rect x="40" y="906" width="218" height="6" fill="#7a5524" opacity=".5"/><rect x="40" y="948" width="218" height="6" fill="#7a5524" opacity=".5"/><rect x="110" y="890" width="70" height="40" rx="3" fill="#f6efd8" stroke="#7a5524" stroke-width="1.5"/><path d="M118 904h54M118 914h40" stroke="${C.red}" stroke-width="2.5"/><rect x="34" y="874" width="232" height="10" rx="2" fill="#d9ae76" stroke="#7a5524" stroke-width="2"/>`); // vegetable crate (mouse, mushroom)
F.push(`<path d="M1504 800H1608L1598 850H1514Z" fill="url(#keuken-wicker)" stroke="#5e3f18" stroke-width="2.5"/><rect x="1500" y="796" width="110" height="8" rx="3" fill="#b5864a" stroke="#5e3f18" stroke-width="2"/>`); // market basket (mushroom)
F.push(trommelFront); // cookie tin (heart, sweet)
F.push(sewFront); // sewing tin (thimble)
F.push(stoolFront); // stool legs + rail (mouse)
F.push(keyPlate(1406.5)); // the drawer lock the key is pushed into
F.push(`<g transform="rotate(-3 222 318)"><circle cx="222" cy="273" r="6.5" fill="${C.sky}" stroke="${dk(C.sky)}" stroke-width="1.8"/><circle cx="220" cy="271" r="2" fill="#fff" opacity=".5"/></g>`); // shopping-list magnet (pencil)
// warm vignette
F.push(`<rect width="1600" height="1000" fill="url(#keuken-vig)"/>`);
const foreground = `<g>${F.join('')}</g>`;

// ---------------------------------------------------------------- hidden objects
const ST = 'stroke-linejoin="round" stroke-linecap="round"';
const OBJ = {
  sleutel: `<g ${ST}><path d="M-44 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0zM-35 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0z" fill-rule="evenodd" fill="#d9a93a" stroke="#8a6516" stroke-width="3"/><rect x="-14" y="-6" width="8" height="12" rx="2" fill="#d9a93a" stroke="#8a6516" stroke-width="2.5"/><rect x="-7" y="-4" width="52" height="8" rx="3" fill="#d9a93a" stroke="#8a6516" stroke-width="2.5"/><path d="M30 3h14v14h-5v-6h-3v6h-6z" fill="#d9a93a" stroke="#8a6516" stroke-width="2.5"/><path d="M-38 -8a10 10 0 0 1 10 -5M0 -1.5h36" stroke="#f6dc8c" stroke-width="2"/></g>`,
  schaar: `<g ${ST}><path d="M-4 -5L48 1L46 5L-4 3Z" fill="#c9d1d6" stroke="#6d7880" stroke-width="2.5"/><path d="M-4 5L48 -1L46 -5L-4 -3Z" fill="#dde3e7" stroke="#6d7880" stroke-width="2.5"/><path d="M-39 -14a15 10 0 1 0 30 0a15 10 0 1 0 -30 0zM-32 -14a8 5 0 1 0 16 0a8 5 0 1 0 -16 0z" fill-rule="evenodd" fill="#3f6fa6" stroke="#1f3f66" stroke-width="2.5"/><path d="M-39 14a15 10 0 1 0 30 0a15 10 0 1 0 -30 0zM-32 14a8 5 0 1 0 16 0a8 5 0 1 0 -16 0z" fill-rule="evenodd" fill="#3f6fa6" stroke="#1f3f66" stroke-width="2.5"/><path d="M-12 -8L-2 -3M-12 8L-2 3" stroke="#1f3f66" stroke-width="6"/><path d="M-12 -8L-2 -3M-12 8L-2 3" stroke="#3f6fa6" stroke-width="3"/><circle cx="0" cy="0" r="3.5" fill="#6d7880"/></g>`,
  bril: `<g ${ST}><circle cx="-22" cy="0" r="17" fill="#dff1fb" fill-opacity=".55" stroke="#5a3420" stroke-width="4.5"/><circle cx="22" cy="0" r="17" fill="#dff1fb" fill-opacity=".55" stroke="#5a3420" stroke-width="4.5"/><path d="M-6 -4Q0 -11 6 -4" stroke="#5a3420" stroke-width="4" fill="none"/><path d="M-39 -3L-50 -14M39 -3L50 -14" stroke="#5a3420" stroke-width="4"/><path d="M-30 -8a10 10 0 0 1 8 -4M14 -8a10 10 0 0 1 8 -4" stroke="#fff" stroke-width="2.5" fill="none"/></g>`,
  vingerhoed: `<g ${ST}><path d="M-15 16L-13 -8Q-12 -20 0 -20Q12 -20 13 -8L15 16Z" fill="#c7ced3" stroke="#5f6a72" stroke-width="2.5"/><rect x="-18" y="13" width="36" height="8" rx="3" fill="#aab3b9" stroke="#5f6a72" stroke-width="2.5"/>${[-14, -7, 0, 7].map((y, r) => [-8, -3, 2, 7].filter((x) => Math.abs(x + 0.5) < 9 + r).map((x) => `<circle cx="${x + (r % 2 ? 2.5 : 0) - 1}" cy="${y}" r="1.7" fill="#7d878d"/>`).join('')).join('')}<path d="M-8 -12Q-9 0 -9 10" stroke="#fff" stroke-width="2.5" opacity=".6" fill="none"/></g>`,
  munt: `<g ${ST}><circle cx="0" cy="0" r="20" fill="#e1b23b" stroke="#94711b" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="none" stroke="#b8902a" stroke-width="1.8"/><path d="M-3 -6L2 -9V8M-4 8H7" stroke="#94711b" stroke-width="2.8" fill="none"/><path d="M-12 -10a16 16 0 0 1 10 -6" stroke="#fff3c4" stroke-width="2.5" fill="none"/></g>`,
  ring: `<g ${ST}><path d="M-19 6a19 15 0 1 0 38 0a19 15 0 1 0 -38 0zM-12 6a12 9 0 1 0 24 0a12 9 0 1 0 -24 0z" fill-rule="evenodd" fill="#e3b53e" stroke="#8a6516" stroke-width="2.5"/><path d="M-8 -12L0 -22L8 -12L0 -4Z" fill="#6fc3e8" stroke="#2f6f9a" stroke-width="2.2"/><path d="M-3 -14L0 -18" stroke="#fff" stroke-width="2"/><path d="M-14 12a13 10 0 0 0 10 6" stroke="#fff3c4" stroke-width="2" fill="none"/></g>`,
  potlood: `<g ${ST}><rect x="-60" y="-7" width="12" height="14" rx="3" fill="#ef8fa0" stroke="#a5455f" stroke-width="2.2"/><rect x="-50" y="-7.5" width="11" height="15" fill="#c9ced2" stroke="#6d7880" stroke-width="2"/><path d="M-46 -7v14M-42 -7v14" stroke="#6d7880" stroke-width="1.2"/><rect x="-40" y="-7" width="80" height="14" fill="#2f6fb0" stroke="#1d4570" stroke-width="2.2"/><path d="M-40 -2.3H40M-40 2.3H40" stroke="#1d4570" stroke-width="1.2"/><path d="M40 -7L56 0L40 7Z" fill="#f1d3a5" stroke="#9a7a4a" stroke-width="2"/><path d="M50 -2.6L58 0L50 2.6Z" fill="#3b3b3b"/></g>`,
  vlinder: `<g ${ST}><path d="M0 -2C-8 -32 -44 -36 -42 -12C-40 2 -16 4 0 0Z" fill="#d8513c" stroke="#5a1a0c" stroke-width="2.5"/><path d="M0 -2C8 -32 44 -36 42 -12C40 2 16 4 0 0Z" fill="#d8513c" stroke="#5a1a0c" stroke-width="2.5"/><path d="M0 3C-16 4 -34 20 -22 31C-12 38 -3 19 0 5Z" fill="#f0a08a" stroke="#5a1a0c" stroke-width="2.5"/><path d="M0 3C16 4 34 20 22 31C12 38 3 19 0 5Z" fill="#f0a08a" stroke="#5a1a0c" stroke-width="2.5"/><path d="M-38 -16C-36 -28 -22 -30 -14 -24M38 -16C36 -28 22 -30 14 -24" stroke="#3a1a08" stroke-width="5" fill="none"/><circle cx="-30" cy="-20" r="2.4" fill="#fff"/><circle cx="-22" cy="-27" r="2" fill="#fff"/><circle cx="30" cy="-20" r="2.4" fill="#fff"/><circle cx="22" cy="-27" r="2" fill="#fff"/><circle cx="-18" cy="22" r="4" fill="#3a1a08"/><circle cx="18" cy="22" r="4" fill="#3a1a08"/><ellipse cx="0" cy="2" rx="3.5" ry="17" fill="#3a2a22"/><path d="M-1 -14Q-6 -28 -12 -32M1 -14Q6 -28 12 -32" stroke="#3a2a22" stroke-width="2" fill="none"/><circle cx="-12" cy="-32" r="2" fill="#3a2a22"/><circle cx="12" cy="-32" r="2" fill="#3a2a22"/></g>`,
  lepel: `<g ${ST}><path d="M-12 -3.5Q10 -5 48 -5.5Q55 -5.5 55 0Q55 5.5 48 5.5Q10 5 -12 3.5Z" fill="#d6dde1" stroke="#5f6a72" stroke-width="2.5"/><ellipse cx="-30" cy="0" rx="20" ry="13" fill="#d6dde1" stroke="#5f6a72" stroke-width="2.5"/><ellipse cx="-31" cy="0" rx="13" ry="8" fill="#b4bdc3"/><path d="M-38 -5a10 6 0 0 1 10 -2M0 -2H44" stroke="#fff" stroke-width="2.2" fill="none"/></g>`,
  eendje: `<g ${ST}><path d="M-28 6L-42 -10L-24 -2Z" fill="#f5c925" stroke="#a07c0e" stroke-width="2.5"/><ellipse cx="-2" cy="10" rx="32" ry="18" fill="#f5c925" stroke="#a07c0e" stroke-width="2.5"/><circle cx="16" cy="-14" r="15" fill="#f5c925" stroke="#a07c0e" stroke-width="2.5"/><path d="M28 -16Q44 -14 42 -7Q36 -3 28 -8Z" fill="#f0812a" stroke="#a5480f" stroke-width="2.2"/><circle cx="20" cy="-18" r="2.8" fill="#2b2018"/><circle cx="21" cy="-19" r="1" fill="#fff"/><path d="M-12 6Q4 0 14 10Q2 20 -14 12Z" fill="#e8b416" stroke="#a07c0e" stroke-width="2"/><path d="M6 -22a10 10 0 0 1 8 -4" stroke="#fff6c4" stroke-width="2.5" fill="none"/></g>`,
  wekker: `<g ${ST}><path d="M-14 22L-22 34M14 22L22 34" stroke="#5a2a1a" stroke-width="5"/><circle cx="-19" cy="-24" r="11" fill="#d6a845" stroke="#7a5a14" stroke-width="2.5"/><circle cx="19" cy="-24" r="11" fill="#d6a845" stroke="#7a5a14" stroke-width="2.5"/><path d="M0 -26V-36M-6 -37H6" stroke="#7a5a14" stroke-width="3.5"/><circle cx="0" cy="2" r="28" fill="#4f84b8" stroke="#22456f" stroke-width="3"/><circle cx="0" cy="2" r="21" fill="#fbf4e2" stroke="#22456f" stroke-width="1.5"/>${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${f1(Math.cos(a) * 16)} ${f1(2 + Math.sin(a) * 16)}L${f1(Math.cos(a) * 19)} ${f1(2 + Math.sin(a) * 19)}" stroke="#5a4632" stroke-width="${i % 3 ? 1.2 : 2.4}"/>`; }).join('')}<path d="M0 2V-11M0 2L9 7" stroke="#2b2018" stroke-width="2.8"/><circle cx="0" cy="2" r="2.2" fill="#2b2018"/></g>`,
  kaars: `<g ${ST}><ellipse cx="0" cy="32" rx="24" ry="6" fill="#d6a845" stroke="#7a5a14" stroke-width="2.5"/><path d="M22 30a8 8 0 1 1 8 -8" stroke="#7a5a14" stroke-width="3" fill="none"/><path d="M-11 28V-28H11V28Z" fill="#f3ead6" stroke="#9a8a6a" stroke-width="2.5"/><path d="M-11 -28Q-11 -18 -7 -18Q-4 -18 -4 -24Q-2 -14 2 -14Q5 -14 5 -26Q8 -20 11 -24V-28Z" fill="#fbf6ea" stroke="#9a8a6a" stroke-width="1.6"/><path d="M-6 -12V24" stroke="#fff" stroke-width="2.5" opacity=".35"/><path d="M0 -28V-35" stroke="#2b2018" stroke-width="2"/><path d="M0 -56C8 -46 8 -38 0 -35C-8 -38 -8 -46 0 -56Z" fill="#ffcf4a" stroke="#e08a1e" stroke-width="2"/><path d="M0 -46C3 -42 3 -39 0 -38C-3 -39 -3 -42 0 -46Z" fill="#fff6c4"/></g>`,
  dobbelsteen: `<g ${ST}><path d="M-18 -12L-8 -22H22L12 -12Z" fill="#f4f1ea" stroke="#6d6d6d" stroke-width="2.2"/><path d="M12 -12L22 -22V8L12 18Z" fill="#d9d5cc" stroke="#6d6d6d" stroke-width="2.2"/><rect x="-18" y="-12" width="30" height="30" rx="3" fill="#fff" stroke="#6d6d6d" stroke-width="2.2"/>${[[-11, -5], [5, -5], [-3, 3], [-11, 11], [5, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#c0392b"/>`).join('')}<ellipse cx="2" cy="-17" rx="3.2" ry="1.8" fill="#c0392b"/><ellipse cx="15" cy="-6" rx="1.4" ry="2.4" fill="#c0392b"/><ellipse cx="19" cy="4" rx="1.4" ry="2.4" fill="#c0392b"/></g>`,
  theezakje: `<g ${ST}><path d="M0 -20Q8 -36 24 -36Q36 -36 38 -26" stroke="#8a8578" stroke-width="1.8" fill="none"/><rect x="-16" y="-20" width="32" height="42" rx="3" fill="#efe1c2" stroke="#a08458" stroke-width="2.5"/><path d="M-16 -12H16" stroke="#a08458" stroke-width="2"/><rect x="-12" y="-6" width="24" height="24" rx="2" fill="#8a5a2c" opacity=".35"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${-8 + (i % 4) * 5.5}" cy="${-1 + Math.floor(i / 4) * 6}" r="1.4" fill="#6e4620" opacity=".6"/>`).join('')}<rect x="-3" y="-22" width="6" height="4" fill="#c9ced2" stroke="#6d7880" stroke-width="1"/><rect x="30" y="-32" width="22" height="18" rx="2" fill="#5f8f4a" stroke="#35542a" stroke-width="2.2"/><path d="M35 -23h12" stroke="#fff" stroke-width="2"/></g>`,
  hartje: `<g ${ST}><path d="M0 24C-36 0 -32 -32 -12 -30C-5 -29 0 -23 0 -16C0 -23 5 -29 12 -30C32 -32 36 0 0 24Z" fill="#d4a062" stroke="#8a5a2c" stroke-width="2.5"/><path d="M0 16C-26 -2 -23 -24 -11 -23C-5 -22 0 -17 0 -11C0 -17 5 -22 11 -23C23 -24 26 -2 0 16Z" fill="#e0405a" stroke="#9a1f34" stroke-width="1.8"/><path d="M-16 -14a7 7 0 0 1 6 -4" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g>`,
  // round 2 (since 2026-12-23)
  wasknijper: `<g ${ST}><path d="M-3 -38L-10.5 -36Q-9.5 -20 -6.5 -6L-6 36Q-3.5 38.5 -1 36L-.6 -6Q-1.2 -22 -3 -38Z" fill="#dcb07a" stroke="#8a6238" stroke-width="2.2"/><path d="M3 -38L10.5 -36Q9.5 -20 6.5 -6L6 36Q3.5 38.5 1 36L.6 -6Q1.2 -22 3 -38Z" fill="#e9c592" stroke="#8a6238" stroke-width="2.2"/><path d="M-1.2 15Q0 11 1.2 15V24Q0 27 -1.2 24Z" fill="#5a3a1c"/><path d="M-5.5 -30Q-5 -20 -4 -12M4 6V30M-4 8V28" stroke="#b58a52" stroke-width="1" opacity=".7"/><rect x="-10.5" y="-11" width="21" height="9" rx="3" fill="#c9ced2" stroke="#5f6a72" stroke-width="2"/><path d="M-6.5 -11v9M-2.5 -11v9M1.5 -11v9M5.5 -11v9" stroke="#7d878d" stroke-width="1.3"/><path d="M10 -7Q14 -10 11 -16" stroke="#5f6a72" stroke-width="1.8" fill="none"/></g>`,
  lieveheersbeestje: `<g ${ST}><path d="M-10 -3l-7 -4M-12 4l-8 0M-10 11l-6 5M10 -3l7 -4M12 4l8 0M10 11l6 5" stroke="#1d1d22" stroke-width="2.2"/><path d="M-3 -17Q-6 -23 -10 -24M3 -17Q6 -23 10 -24" stroke="#1d1d22" stroke-width="1.8" fill="none"/><circle cx="0" cy="-12" r="7" fill="#1d1d22"/><circle cx="-3.4" cy="-14.5" r="1.6" fill="#fff"/><circle cx="3.4" cy="-14.5" r="1.6" fill="#fff"/><ellipse cx="0" cy="3" rx="13.5" ry="14.5" fill="#d8312a" stroke="#6a1410" stroke-width="2.2"/><path d="M0 -11V17.5" stroke="#3a0e0a" stroke-width="1.8"/>${[[-6.5, -3, 3.2], [6.5, -3, 3.2], [-7.5, 7, 2.8], [7.5, 7, 2.8], [-3.5, 13, 2.2], [3.5, 13, 2.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d1d22"/>`).join('')}<path d="M-9 -5a11 11 0 0 1 5 -5" stroke="#fff" stroke-width="2.2" fill="none" opacity=".65"/></g>`,
  paddenstoel: `<g ${ST}><path d="M-8 2Q-9 16 -10.5 22Q0 26.5 10.5 22Q9 16 8 2Z" fill="#f3e6cc" stroke="#9a8060" stroke-width="2.2"/><path d="M-8.5 9Q0 12.5 8.5 9" stroke="#c9b48c" stroke-width="2.2" fill="none"/><path d="M-3 13Q-4 18 -5 21" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-24 2Q0 11 24 2Q0 -3 -24 2Z" fill="#e2c9a0" stroke="#8a6238" stroke-width="1.8"/><path d="M-16 4.5l-1 2.5M-9 6l-.5 3M-2 6.8V9.6M5 6.5l.5 3M12 5.4l1 2.6M18 3.8l1.2 2.4" stroke="#a8865a" stroke-width="1.2"/><path d="M-25 2Q-25 -24 0 -24Q25 -24 25 2Q0 -4 -25 2Z" fill="#b07a4a" stroke="#6e4620" stroke-width="2.5"/><path d="M-16 -11Q-11 -19 -2 -20" stroke="#dcaa7c" stroke-width="3" fill="none" opacity=".8"/><ellipse cx="8" cy="-13" rx="3" ry="1.8" fill="#c99668"/><ellipse cx="14" cy="-6" rx="2.2" ry="1.4" fill="#c99668"/><ellipse cx="-6" cy="-7" rx="2.4" ry="1.4" fill="#c99668"/></g>`,
  snoepje: `<g ${ST}><path d="M-11 -3.5L-30 -13Q-26.5 0 -30 13L-11 3.5Z" fill="#f6c6d4" stroke="#b0606e" stroke-width="2"/><path d="M11 -3.5L30 -13Q26.5 0 30 13L11 3.5Z" fill="#f6c6d4" stroke="#b0606e" stroke-width="2"/><path d="M-26 -6l7 2.5M-26 6l7 -2.5M26 -6l-7 2.5M26 6l-7 -2.5" stroke="#d98aa0" stroke-width="1.4"/><circle cx="0" cy="0" r="13" fill="#e8577a" stroke="#9a2a48" stroke-width="2.2"/><path d="M-9.5 -8.5Q-1 -5 -5 11.5M1 -12.8Q8.5 -2 3 12.6M9 -8.5Q12.5 -1 10.2 6" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M-8 -6.5a9 9 0 0 1 5 -3.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/></g>`,
  muis: `<g ${ST}><path d="M-26 12C-46 16 -54 -2 -42 -10" stroke="#c98e96" stroke-width="3" fill="none"/><path d="M-28 14C-32 -8 -6 -18 12 -10C22 -6 30 0 35 8C30 14 20 16 6 16L-24 16Z" fill="#9a9aa3" stroke="#55555f" stroke-width="2.5"/><circle cx="8" cy="-11" r="10" fill="#9a9aa3" stroke="#55555f" stroke-width="2.5"/><circle cx="8" cy="-11" r="5.5" fill="#f0b3bd"/><circle cx="22" cy="0" r="2.6" fill="#1d1d22"/><circle cx="23" cy="-1" r=".9" fill="#fff"/><circle cx="35" cy="7" r="3" fill="#e88a9b" stroke="#a5455f" stroke-width="1"/><path d="M30 8l12 -4M30 9l13 3M30 10l10 8" stroke="#55555f" stroke-width="1"/><ellipse cx="-14" cy="17" rx="5" ry="2.5" fill="#f0b3bd"/><ellipse cx="10" cy="17" rx="5" ry="2.5" fill="#f0b3bd"/></g>`,
};

// Spot 0 (x/y/scale/rotate) is the round-1 placement and never changes. Round 2 adds harder spots —
// smaller, colour-matched, inside crocks and tins (see the occluders in the foreground), among
// look-alikes — each with `since`, so every daily puzzle before 2026-12-23 stays exactly what it was.
const S2 = '2026-12-23';
const sp = (x, y, scale, rotate) => ({ x, y, scale, rotate, since: S2 });

const objects = [
  { id: 'sleutel', name: 'Sleutel', svg: OBJ.sleutel, x: 184, y: 630, scale: 0.55, rotate: 18, spots: [sp(1406.5, 630, 0.4, -90), sp(300, 987, 0.42, -8)] },
  { id: 'wekker', name: 'Wekker', svg: OBJ.wekker, x: 202, y: 140, scale: 0.55, rotate: 0, spots: [sp(1574, 473, 0.36, 0), sp(722, 806, 0.4, 0)] },
  { id: 'vlinder', name: 'Vlinder', svg: OBJ.vlinder, x: 404, y: 178, scale: 0.5, rotate: 18, spots: [sp(690, 290, 0.38, -20), sp(402, 318, 0.34, 10)] },
  { id: 'eendje', name: 'Badeendje', svg: OBJ.eendje, x: 662, y: 360, scale: 0.48, rotate: 0, spots: [sp(584, 541, 0.4, 0), sp(1018, 258, 0.36, 0)] },
  { id: 'muis', name: 'Muis', svg: OBJ.muis, x: 386, y: 806, scale: 0.55, rotate: 0, spots: [sp(150, 864, 0.45, 0), sp(1262, 800, 0.42, 0)] },
  { id: 'vingerhoed', name: 'Vingerhoed', svg: OBJ.vingerhoed, x: 893, y: 308, scale: 0.55, rotate: 0, spots: [sp(510, 368, 0.45, 0), sp(1270, 724, 0.4, 0)] },
  { id: 'kaars', name: 'Kaars', svg: OBJ.kaars, x: 1136, y: 148, scale: 0.6, rotate: 0, spots: [sp(900, 789, 0.42, 0), sp(361, 358, 0.38, 0)] },
  { id: 'schaar', name: 'Schaar', svg: OBJ.schaar, x: 1010, y: 462, scale: 0.7, rotate: 90, spots: [sp(348, 478, 0.55, 90), sp(434, 868, 0.5, -8)] },
  { id: 'dobbelsteen', name: 'Dobbelsteen', svg: OBJ.dobbelsteen, x: 1166, y: 551, scale: 0.5, rotate: 0, spots: [sp(430, 553, 0.42, 0), sp(474, 381, 0.4, 0)] },
  { id: 'potlood', name: 'Potlood', svg: OBJ.potlood, x: 1499, y: 401, scale: 0.62, rotate: 80, spots: [sp(790, 858, 0.4, -15), sp(222, 297, 0.42, 87)] },
  { id: 'ring', name: 'Ring', svg: OBJ.ring, x: 1472, y: 551, scale: 0.52, rotate: 0, spots: [sp(639, 539, 0.42, 0), sp(1018, 312, 0.4, 0)] },
  { id: 'bril', name: 'Bril', svg: OBJ.bril, x: 726, y: 852, scale: 0.6, rotate: -8, spots: [sp(1133, 283, 0.4, 0), sp(1352, 786, 0.42, 0)] },
  { id: 'hartje', name: 'Hartje', svg: OBJ.hartje, x: 912, y: 832, scale: 0.42, rotate: 0, spots: [sp(712, 530, 0.36, -10), sp(1194, 852, 0.34, 0)] },
  { id: 'theezakje', name: 'Theezakje', svg: OBJ.theezakje, x: 1112, y: 872, scale: 0.55, rotate: 14, spots: [sp(978, 306, 0.4, 0), sp(1086, 806, 0.4, 0)] },
  { id: 'munt', name: 'Munt', svg: OBJ.munt, x: 1280, y: 968, scale: 0.6, rotate: 0, spots: [sp(838, 311, 0.42, 0), sp(540, 381, 0.4, 0)] },
  { id: 'lepel', name: 'Lepel', svg: OBJ.lepel, x: 640, y: 980, scale: 0.6, rotate: -8, spots: [sp(1128, 524, 0.5, -60), sp(1180, 816, 0.42, -60)] },
  // round 2 (since 2026-12-23): four new things to find
  { id: 'wasknijper', name: 'Wasknijper', svg: OBJ.wasknijper, x: 488, y: 740, scale: 0.55, rotate: 6, since: S2, spots: [sp(1052, 488, 0.5, 70), sp(1062, 604, 0.5, 0)] },
  { id: 'lieveheersbeestje', name: 'Lieveheersbeestje', svg: OBJ.lieveheersbeestje, x: 820, y: 735, scale: 0.55, rotate: 20, since: S2, spots: [sp(203, 507, 0.45, -30), sp(1556, 784, 0.5, 15)] },
  { id: 'paddenstoel', name: 'Paddenstoel', svg: OBJ.paddenstoel, x: 82, y: 860, scale: 0.5, rotate: 0, since: S2, spots: [sp(1028, 540, 0.45, 0), sp(1522, 798, 0.45, -10)] },
  { id: 'snoepje', name: 'Snoepje', svg: OBJ.snoepje, x: 958, y: 824, scale: 0.45, rotate: -15, since: S2, spots: [sp(270, 117, 0.4, 10), sp(740, 530, 0.38, 8)] },
];

// ---------------------------------------------------------------- ambient animation
// CONTRACT "Ambient animation": transform/opacity only, every selector and keyframe prefixed
// keuken-, all inside prefers-reduced-motion: no-preference. Nothing here touches a hidden
// object or passes over one — each effect sits clear of every object box (checked in debug mode).
const style = `
@media (prefers-reduced-motion: no-preference) {
  /* kettle steam: three wisps rise and fade, a third of the cycle apart */
  .keuken-steam { transform-box: fill-box; transform-origin: 50% 100%;
    animation: keuken-steam 4.8s ease-out infinite; }
  .keuken-steam-a { animation-delay: -1.2s; }
  .keuken-steam-b { animation-delay: -2.8s; }
  .keuken-steam-c { animation-delay: -4.4s; }
  @keyframes keuken-steam {
    0%   { opacity: 0;   transform: translate(-2px, 12px) scale(.85, .8); }
    25%  { opacity: .5; }
    65%  { opacity: .3; }
    100% { opacity: 0;   transform: translate(4px, -26px) scale(1.1, 1.05); }
  }

  /* the sleeping cat breathes slowly, flicks an ear now and then, twitches its tail */
  .keuken-cat-body { transform-box: fill-box; transform-origin: 50% 100%;
    animation: keuken-breathe 4.2s ease-in-out infinite; }
  @keyframes keuken-breathe {
    0%, 100% { transform: scale(1, 1); }
    45%      { transform: scale(1.012, 1.05); }
  }
  .keuken-cat-ear { transform-box: fill-box; transform-origin: 40% 88%;
    animation: keuken-ear 9s ease-in-out infinite 2s; }
  @keyframes keuken-ear {
    0%, 86%, 100% { transform: rotate(0); }
    88% { transform: rotate(-16deg); }
    90% { transform: rotate(5deg); }
    92% { transform: rotate(-9deg); }
    95% { transform: rotate(0); }
  }
  .keuken-cat-tail { transform-box: fill-box; transform-origin: 97% 0%;
    animation: keuken-tail 11s ease-in-out infinite 5s; }
  @keyframes keuken-tail {
    0%, 78%, 100% { transform: rotate(0); }
    82% { transform: rotate(-2.4deg); }
    86% { transform: rotate(.8deg); }
    90% { transform: rotate(-1.4deg); }
    94% { transform: rotate(0); }
  }
  .keuken-z { transform-box: fill-box; transform-origin: 50% 50%;
    animation: keuken-z 5s ease-in-out infinite; }
  .keuken-z-b { animation-delay: -2.5s; }
  @keyframes keuken-z {
    0%   { opacity: 0;  transform: translate(-4px, 8px) scale(.8); }
    30%  { opacity: .7; }
    70%  { opacity: .6; }
    100% { opacity: 0;  transform: translate(5px, -12px) scale(1.1); }
  }

  /* wall clock: the second hand ticks once round a minute */
  .keuken-second { transform-box: fill-box; transform-origin: 50% 82.6087%;
    animation: keuken-tick 60s steps(60, end) infinite; }
  @keyframes keuken-tick { to { transform: rotate(360deg); } }

  /* outside: the windmill turns (anticlockwise, as Dutch mills do) and two clouds drift */
  .keuken-sails { transform-box: fill-box; transform-origin: 50% 50%;
    animation: keuken-sails 18s linear infinite; }
  @keyframes keuken-sails { to { transform: rotate(-360deg); } }
  .keuken-cloud { animation: keuken-drift 12s ease-in-out infinite alternate; }
  .keuken-cloud-b { animation-duration: 9s; animation-delay: -4s; }
  @keyframes keuken-drift {
    from { transform: translateX(-10px); }
    to   { transform: translateX(12px); }
  }

  /* a bee pottering above the tulips: different x / y periods make a lazy figure-of-eight */
  .keuken-bee-x { transform-box: fill-box; transform-origin: 50% 50%;
    animation: keuken-bee-x 12s ease-in-out infinite; }
  .keuken-bee-y { animation: keuken-bee-y 3s ease-in-out infinite alternate; }
  /* the brief scaleX flip at each end is the bee turning round */
  @keyframes keuken-bee-x {
    0%   { transform: translateX(-26px) scaleX(1); }
    46%  { transform: translateX(24px) scaleX(1); }
    50%  { transform: translateX(26px) scaleX(-1); }
    96%  { transform: translateX(-24px) scaleX(-1); }
    100% { transform: translateX(-26px) scaleX(1); }
  }
  @keyframes keuken-bee-y { from { transform: translateY(-7px); } to { transform: translateY(7px); } }
}
`;

export default {
  id: 'keuken',
  title: 'De Keuken',
  subtitle: 'Oma kookt, maar waar ligt alles?',
  thumbColor: '#f4c27a',
  width: 1600,
  height: 1000,
  defs,
  background,
  foreground,
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 385, y: 243, scale: 0.52, rotate: 0, flip: false },
    { x: 197, y: 859, scale: 0.55, rotate: 0, flip: false },
    { x: 128, y: 111, scale: 0.52, rotate: 0, flip: true },
  ] },
  style,
};
