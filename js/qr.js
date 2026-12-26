// A QR code of a text, drawn here: no library and no request. Pure logic, no DOM (tools/check-qr.mjs tests it).
// Bytes only, error correction M (15% may be dirty or folded), versions 1 to 15 (412 bytes), after ISO/IEC 18004.

const FIX = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24];      // correction bytes per block, by version
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10];

// ---- arithmetic in GF(256) ----
const EXP = [], LOG = [];
for (let i = 0, v = 1; i < 255; i++) { EXP[i] = v; LOG[v] = i; v = v << 1 ^ (v >> 7) * 0x11d; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
function divisor(n) {
  let p = [1];
  for (let i = 0; i < n; i++) p = [...p, 0].map((c, k) => c ^ (k ? mul(p[k - 1], EXP[i]) : 0));
  return p.slice(1);
}
function rest(data, div) {
  const r = Array(div.length).fill(0);
  for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((d, i) => { r[i] ^= mul(d, f); }); }
  return r;
}

// How many bytes fit in a version once the patterns are taken off, and where its small squares are.
function room(v) {
  let bits = (16 * v + 128) * v + 64;
  if (v > 1) { const a = Math.floor(v / 7) + 2; bits -= (25 * a - 10) * a - 55; if (v > 6) bits -= 36; }
  return bits >> 3;
}
function squares(v) {
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2, size = v * 4 + 17, step = Math.ceil((size - 13) / (n * 2 - 2)) * 2;
  return [6, ...Array.from({ length: n - 1 }, (_, i) => size - 7 - (n - 2 - i) * step)];
}
const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
  (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

// Rows of booleans, true is dark; without the white edge of 4 that belongs around it. null: too long.
export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1;
  const fits = () => room(v) - FIX[v - 1] * BLOCKS[v - 1], wide = () => (v > 9 ? 16 : 8);
  while (4 + wide() + bytes.length * 8 > fits() * 8) if (++v > FIX.length) return null;

  // the bytes, filled up
  const bits = [], put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push(val >> i & 1); };
  put(4, 4); put(bytes.length, wide());
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, fits() * 8 - bits.length));
  put(0, (8 - bits.length % 8) % 8);
  for (let pad = 0xec; bits.length < fits() * 8; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));

  // in blocks, each with its own correction, and woven together
  const n = BLOCKS[v - 1], fix = FIX[v - 1], all = room(v), short = n - all % n, len = Math.floor(all / n) - fix, div = divisor(fix);
  const blocks = [];
  for (let i = 0, at = 0; i < n; i++) { const d = data.slice(at, at += len + (i >= short ? 1 : 0)); blocks.push({ d, e: rest(d, div) }); }
  const out = [];
  for (let i = 0; i <= len; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
  for (let i = 0; i < fix; i++) for (const b of blocks) out.push(b.e[i]);

  // the fixed patterns
  const size = v * 4 + 17, m = Array.from({ length: size }, () => Array(size).fill(false)), taken = m.map((r) => r.slice());
  const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) { m[y][x] = !!on; taken[y][x] = true; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  }
  const sq = squares(v), last = sq.length - 1;
  sq.forEach((cy, i) => sq.forEach((cx, j) => {
    if ((!i && !j) || (!i && j === last) || (i === last && !j)) return;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  }));
  const format = (mask) => {
    let r = mask;                              // level M is 00
    for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537;
    const f = (mask << 10 | r) ^ 0x5412, bit = (i) => f >> i & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, 1);
  };
  format(0);
  if (v > 6) {
    let r = v;
    for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25;
    const f = v << 12 | r;
    for (let i = 0; i < 18; i++) { const a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, f >> i & 1); set(b, a, f >> i & 1); }
  }

  // the bytes in zigzag, two columns at a time
  let k = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let s = 0; s < size; s++) for (const x of [right, right - 1]) {
      const y = (right + 1) & 2 ? s : size - 1 - s;
      if (!taken[y][x]) { m[y][x] = !!(out[k >> 3] >> (7 - (k & 7)) & 1); k++; }
    }
  }

  // the mask that gives the calmest picture
  const turn = (f) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!taken[y][x] && !f(x, y)) m[y][x] = !m[y][x]; };
  let best = 0, least = Infinity;
  MASKS.forEach((f, i) => { turn(f); format(i); const p = unrest(m); if (p < least) { least = p; best = i; } turn(f); });
  turn(MASKS[best]);
  format(best);
  return m;
}
function unrest(m) {
  const size = m.length;
  let p = 0, dark = 0;
  for (const line of [...m, ...m.map((_, x) => m.map((r) => r[x]))]) {
    const s = line.map(Number).join('');
    for (const run of s.match(/0{5,}|1{5,}/g) || []) p += run.length - 2;
    for (const bad of ['10111010000', '00001011101']) for (let at = s.indexOf(bad); at >= 0; at = s.indexOf(bad, at + 1)) p += 40;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (m[y][x]) dark++;
    if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3;
  }
  return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
}

// As one path, a square being 1 by 1, with the white edge around it.
export function qrSvg(text, label = '') {
  const m = qr(text);
  if (!m) return null;
  const n = m.length + 8;
  let d = '';
  m.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path d="${d}"/></svg>`;
}
