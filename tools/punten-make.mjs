// Makes js/puzzle-punten-data.js: draws every object of tools/punten-sheets.mjs to a bitmap, traces
// its outer contour and lays the dots on it (corners first, long curves evenly). If the outline alone
// cannot hold enough dots, shapes inside the drawing follow as lines of their own.
//   node tools/punten-make.mjs                 writes the data
//   node tools/punten-make.mjs --look <dir>    also writes contact sheets to look at (320x568 layout)
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import SHEETS from './punten-sheets.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../', import.meta.url);

// The drawing area of a sheet on the smallest phone, and the least distance between two dots there.
const AREA = { w: 272, h: 400 };
const GAP = [48, 29, 27];

async function art(at) {
  if (at === 'pip') return { svg: (await import(new URL('js/pip.js', root))).PIP_SVG, defs: '' };
  const [room, id] = at.split('/');
  const scene = (await import(new URL(`js/scenes/${room}.js`, root))).default;
  const obj = scene.objects.find((o) => o.id === id);
  if (!obj) throw new Error('no drawing ' + at);
  return { svg: obj.svg, defs: /url\(|href=/.test(obj.svg) ? scene.defs || '' : '' };
}

// Runs in the page: the mask of the drawing, its outline in object units and the grey details.
async function trace({ svg, defs, rot = 0, open = 0, inner }) {
  const NS = 'http://www.w3.org/2000/svg';
  const host = document.createElementNS(NS, 'svg');
  host.setAttribute('width', '10');
  host.setAttribute('height', '10');
  host.innerHTML = `<defs>${defs}</defs><g transform="rotate(${rot})">${svg}</g>`;
  document.body.append(host);
  const top = host.lastChild;
  const leaves = [...top.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon,use,text')];
  const b = top.getBBox();
  // The box of the drawing in turned coordinates.
  const rad = rot * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
    const X = x * cos - y * sin, Y = x * sin + y * cos;
    x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
  }
  const pad = Math.max(x1 - x0, y1 - y0) * 0.08;
  const vb = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
  const k = 800 / Math.max(vb[2], vb[3]), W = Math.ceil(vb[2] * k), H = Math.ceil(vb[3] * k);
  const render = async (inner) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="${vb.join(' ')}"><defs>${defs}</defs>${inner}</svg>`);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, W, H);
    return x.getImageData(0, 0, W, H).data;
  };
  const cut = top.cloneNode(true);
  const cutLeaves = [...cut.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon,use,text')];
  const data = await render(cut.outerHTML);
  let mask = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) mask[i] = data[i * 4 + 3] > 150 ? 1 : 0;
  // Grow and shrink with a round brush (two-pass distance).
  const distance = (m, value) => {
    const d = new Float32Array(W * H).map((_, i) => (m[i] === value ? 0 : 1e6));
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 1e6 : d[y * W + x]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = Math.min(d[y * W + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41);
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) d[y * W + x] = Math.min(d[y * W + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41);
    return d;
  };
  const grow = (m, r) => { const d = distance(m, 1); return m.map((_, i) => (d[i] <= r ? 1 : 0)); };
  const shrink = (m, r) => { const d = distance(m, 0); return m.map((_, i) => (d[i] > r ? 1 : 0)); };
  // Gaps of a few pixels close up, so that parts which touch become one outline.
  mask = shrink(grow(mask, 6), 6);
  if (open) mask = grow(shrink(mask, open), open);
  // The largest piece of a mask, and its outline (Moore boundary following, clockwise on the screen).
  const outline = (m) => {
    const label = new Int32Array(W * H);
    let bestId = 0, bestN = 0, id = 0;
    for (let s = 0; s < W * H; s++) {
      if (!m[s] || label[s]) continue;
      label[s] = ++id;
      const stack = [s];
      let n = 0;
      while (stack.length) {
        const p = stack.pop(), x = p % W, y = (p / W) | 0;
        n++;
        for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) if (q >= 0 && m[q] && !label[q]) { label[q] = id; stack.push(q); }
      }
      if (n > bestN) { bestN = n; bestId = id; }
    }
    const ring = [];
    if (!bestN) return { label, bestId, bestN, ring };
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && label[y * W + x] === bestId;
    let start = 0;
    while (label[start] !== bestId) start++;
    const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    let x = start % W, y = (start / W) | 0, from = 6, first = null;
    const sx = x, sy = y;
    for (let guard = 0; guard < 40000; guard++) {
      let d = -1;
      for (let i = 1; i <= 8; i++) {
        const j = (from + i) % 8;
        if (inside(x + DIR[j][0], y + DIR[j][1])) { d = j; break; }
      }
      if (d < 0) break;
      if (x === sx && y === sy) { if (first === null) first = d; else if (d === first) break; }
      ring.push([x, y]);
      x += DIR[d][0]; y += DIR[d][1];
      from = (d + 4) % 8;
    }
    return { label, bestId, bestN, ring };
  };
  const { label, bestId, bestN, ring } = outline(mask);
  const toUnit = ([px, py]) => [vb[0] + (px + 0.5) / k, vb[1] + (py + 0.5) / k];

  // Shapes inside the drawing, as far as they can be seen: one leaf painted in a colour of its own.
  const parts = [];
  if (inner) {
    for (let i = 0; i < cutLeaves.length; i++) {
      const n = cutLeaves[i];
      const style = getComputedStyle(leaves[i]);
      if (style.fill === 'none' || +style.fillOpacity < 0.6) continue;
      const keep = ['fill', 'stroke', 'fill-opacity', 'opacity'].map((a) => [a, n.getAttribute(a)]);
      n.setAttribute('fill', '#ff00fe'); n.setAttribute('stroke', '#ff00fe'); n.setAttribute('fill-opacity', '1'); n.setAttribute('opacity', '1');
      const px = await render(cut.outerHTML);
      for (const [a, v] of keep) if (v === null) n.removeAttribute(a); else n.setAttribute(a, v);
      let m = new Uint8Array(W * H);
      for (let p = 0; p < W * H; p++) m[p] = px[p * 4] > 225 && px[p * 4 + 1] < 40 && px[p * 4 + 2] > 225 && px[p * 4 + 3] > 200 ? 1 : 0;
      m = shrink(grow(m, 5), 5);
      const o = outline(m);
      if (o.bestN > bestN * 0.006 && o.bestN < bestN * 0.9) parts.push({ area: o.bestN, ring: o.ring.map(toUnit) });
    }
  }

  // Details: leaves well inside the outline, not too small, no glints or shadows.
  const core = shrink(label.map((v) => (v === bestId ? 1 : 0)), 16);
  const found = [];
  const total = bestN / (k * k);
  leaves.forEach((n, i) => {
    let q;
    try { q = n.getBBox(); } catch { return; }
    const m = host.getScreenCTM().inverse().multiply(n.getScreenCTM());
    const pts = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([a, c]) => [m.a * a + m.c * c + m.e, m.b * a + m.d * c + m.f]);
    const l = Math.min(...pts.map((p) => p[0])), r = Math.max(...pts.map((p) => p[0])), t = Math.min(...pts.map((p) => p[1])), bt = Math.max(...pts.map((p) => p[1]));
    let seen = 1;
    for (let p = n; p && p !== top; p = p.parentNode) seen *= +(p.getAttribute('opacity') ?? 1);
    const cs = getComputedStyle(n);
    const white = /255, 25[0-5]|254, 2/.test(cs.fill) && (r - l) * (bt - t) < total * 0.02;
    const area = (r - l) * (bt - t) / total;
    const px = ((l + r) / 2 - vb[0]) * k | 0, py = ((t + bt) / 2 - vb[1]) * k | 0;
    let ok = 0;
    for (const [a, c] of [[px, py], [(l - vb[0]) * k + 3 | 0, py], [(r - vb[0]) * k - 3 | 0, py], [px, (t - vb[1]) * k + 3 | 0], [px, (bt - vb[1]) * k - 3 | 0]]) ok += core[c * W + a] ? 1 : 0;
    if (ok >= 4 && area > 0.004 && area < 0.6 && seen > 0.8 && !white && +cs.fillOpacity > 0.8 && +cs.strokeOpacity > 0.8 && !found.some((f) => Math.abs(f.l - l) + Math.abs(f.t - t) + Math.abs(f.r - r) + Math.abs(f.b - bt) < (r - l + bt - t) * 0.35)) found.push({ i, l, t, r, b: bt, area: (r - l) * (bt - t) });
  });
  const kept = [...found].sort((a, c) => c.area - a.area).slice(0, 7).map(({ i }) => {
    const n = leaves[i], copy = n.cloneNode(true);
    const m = host.getScreenCTM().inverse().multiply(n.getScreenCTM());
    for (const e of [copy, ...copy.querySelectorAll('*')]) for (const a of ['fill', 'stroke', 'stroke-width', 'style', 'opacity', 'class', 'transform', 'stroke-dasharray', 'fill-opacity', 'stroke-opacity']) e.removeAttribute(a);
    const mat = [m.a, m.b, m.c, m.d, m.e, m.f].map((v) => +v.toFixed(3));
    if (mat.join() !== '1,0,0,1,0,0') copy.setAttribute('transform', `matrix(${mat.join(' ')})`);
    return copy.outerHTML.replace(/ xmlns="[^"]*"/g, '').replace(/\s+/g, ' ');
  });
  host.remove();
  return { ring: ring.map(toUnit), view: vb, details: kept, parts: parts.sort((a, c) => c.area - a.area).map((p) => p.ring) };
}

// ---- dots on the outline --------------------------------------------------------------------------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

// ring: the outline as points; gap: the least distance between two dots, in the same units.
// taken: dots already on the sheet; none of the new ones comes nearer than gap to them.
function choose(ring, n, gap, taken = []) {
  const N = ring.length;
  const along = [0];
  for (let i = 1; i <= N; i++) along.push(along[i - 1] + dist(ring[i - 1], ring[i % N]));
  const free = (i) => !taken.some((p) => dist(p, ring[i]) < gap);
  let top = -1;
  for (let i = 0; i < N; i++) if ((top < 0 || ring[i][1] < ring[top][1]) && free(i)) top = i;
  if (top < 0) return [];
  let far = top;
  for (let i = 0; i < N; i++) if (free(i) && dist(ring[i], ring[top]) > dist(ring[far], ring[top])) far = i;
  if (dist(ring[far], ring[top]) < gap) return [];
  const chosen = [top, far].sort((a, b) => a - b);
  while (chosen.length < n) {
    let best = null;
    for (let s = 0; s < chosen.length; s++) {
      const a = chosen[s], b = chosen[(s + 1) % chosen.length];
      const span = (b - a + N) % N, len = (along[b] - along[a] + along[N]) % along[N];
      let dev = -1, at = -1, mid = -1, midOff = 1e9;
      for (let j = 1; j < span; j++) {
        const i = (a + j) % N;
        if (!free(i) || chosen.some((c) => dist(ring[c], ring[i]) < gap)) continue;
        const d = segDist(ring[i], ring[a], ring[b]);
        if (d > dev) { dev = d; at = i; }
        const off = Math.abs((along[i] - along[a] + along[N]) % along[N] - len / 2);
        if (off < midOff) { midOff = off; mid = i; }
      }
      if (at < 0) continue;
      const score = dev + len * 0.11;
      if (!best || score > best.score) best = { score, i: dev > len * 0.07 ? at : mid, s };
    }
    if (!best) break;
    chosen.splice(best.s + 1, 0, best.i);
    chosen.sort((a, b) => a - b);
  }
  return chosen;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<!doctype html><body></body>');

// One drawing: its outline, box, details and inner shapes, all in the drawing's own units.
async function read(at, level, s) {
  return page.evaluate(trace, { ...await art(at), rot: s.rot, open: s.open, inner: level > 0 });
}
const lengthOf = (ring) => ring.reduce((sum, p, i) => sum + dist(p, ring[(i + 1) % ring.length]), 0);
// Dot 1 of a line is the highest one; on from there clockwise.
function fromTop(ring, idx) {
  idx.sort((x, y) => x - y);
  let first = 0;
  idx.forEach((v, i) => { if (ring[v][1] < ring[idx[first]][1]) first = i; });
  return [...idx.slice(first), ...idx.slice(0, first)];
}

// Two drawings on one sheet (units: pixels of the smallest phone): one above the other or side by
// side, whichever holds the most dots.
async function pair(s) {
  const both = [await read(s.at, 0, s), await read(s.with, 0, {})];
  const tries = [
    [{ x: 0, y: 0, w: 272, h: 196 }, { x: 0, y: 204, w: 272, h: 196 }],
    [{ x: 0, y: 0, w: 132, h: 400 }, { x: 140, y: 0, w: 132, h: 400 }],
  ].map((cells) => {
    const items = both.map((t, i) => {
      const c = cells[i], k = Math.min(c.w * 1.1 / t.view[2], c.h * 1.1 / t.view[3]), [vx, vy, vw, vh] = t.view;
      const x = c.x + c.w / 2 - (vx + vw / 2) * k, y = c.y + c.h / 2 - (vy + vh / 2) * k;
      return { at: i ? s.with : s.at, rot: i ? 0 : s.rot || 0, x, y, k, ring: t.ring.map((p) => [x + p[0] * k, y + p[1] * k]) };
    });
    const dots = [], cuts = [], [a, b] = items.map((it) => lengthOf(it.ring));
    items.forEach((it, i) => {
      const want = i ? s.n - dots.length : Math.round(s.n * a / (a + b));
      const got = fromTop(it.ring, choose(it.ring, want, GAP[s.level], dots)).map((j) => it.ring[j]);
      if (i) cuts.push(dots.length);
      dots.push(...got);
    });
    return { items, dots, cuts };
  });
  return tries[1].dots.length > tries[0].dots.length ? tries[1] : tries[0];
}

const out = [], notes = [];
for (const s of SHEETS) {
  let items, view, det = '', dots = [], cuts = [];
  if (s.with) {
    ({ items, dots, cuts } = await pair(s));
    view = [0, 0, 272, 400];
  } else {
    const t = await read(s.at, s.level, s);
    view = t.view;
    items = [{ at: s.at, rot: s.rot || 0, x: 0, y: 0, k: 1 }];
    if (s.level < 2) det = t.details.join('');
    const fit = Math.min(AREA.w / view[2], AREA.h / view[3]);
    const gap = GAP[s.level] / fit;
    const idx = choose(t.ring, s.n, gap);
    dots = fromTop(t.ring, idx).map((i) => t.ring[i]);
    // More dots than the outline holds: shapes inside it, largest first, each a line of its own.
    for (const ring of t.parts) {
      const left = s.n - dots.length;
      if (left < 3) break;
      // A shape that runs along a line already there would only blur it.
      const drawn = [t.ring, ...t.parts.slice(0, t.parts.indexOf(ring))];
      const same = drawn.some((o) => ring.filter((p, i) => i % 6 === 0 && o.some((q, j) => j % 3 === 0 && dist(p, q) * fit < 9)).length > ring.length / 6 * 0.6);
      if (same) continue;
      const got = choose(ring, Math.min(left, Math.max(4, Math.round(lengthOf(ring) * fit / 32))), gap, dots);
      if (got.length < 3) continue;
      // Too few free places would make a crooked shape that says nothing.
      const poly = got.map((i) => ring[i]);
      if (ring.some((p) => Math.min(...poly.map((a, i) => segDist(p, a, poly[(i + 1) % poly.length]))) * fit > 9)) continue;
      cuts.push(dots.length);
      dots.push(...fromTop(ring, got).map((i) => ring[i]));
    }
  }
  const fit = Math.min(AREA.w / view[2], AREA.h / view[3]);
  let least = 1e9;
  dots.forEach((p, i) => dots.forEach((q, j) => { if (i < j) least = Math.min(least, dist(p, q) * fit); }));
  notes.push(`${s.id} ${dots.length}/${s.n} gap ${least.toFixed(0)} lines ${cuts.length + 1}`);
  const num = (v) => +v.toFixed(3);
  out.push({ id: s.id, level: s.level, name: s.name, count: s.count || '', art: items.map((i) => [i.at, i.rot, num(i.x), num(i.y), num(i.k)]), view: view.map((v) => +v.toFixed(1)), cuts, dots: dots.flat().map((v) => +v.toFixed(1)), det });
}
console.log(notes.join('\n'));
writeFileSync(new URL('js/puzzle-punten-data.js', root), `// Made by tools/punten-make.mjs from tools/punten-sheets.mjs. Do not edit by hand.
// art: [room/object, turn, x, y, scale] per drawing; view: the box of the sheet in the same units;
// dots: x, y pairs in the order to join; cuts: the dots where a new line begins.
export default [
${out.map((s) => '  ' + JSON.stringify(s) + ',').join('\n')}
];
`);

const look = process.argv.indexOf('--look');
if (look > 0) {
  const dir = process.argv[look + 1];
  mkdirSync(dir, { recursive: true });
  const { labelsOf, layout, linesOf } = await import(new URL('js/puzzle-punten.js', root));
  const cell = async (s) => {
    const items = await Promise.all(s.art.map(async ([at, rot, x, y, k]) => ({ ...await art(at), rot, x, y, k })));
    const g = layout(s, 300, 424);
    const lines = linesOf(s).map(([a, b]) => `<polygon points="${g.pts.slice(a, b).map((p) => p.join(',')).join(' ')}" fill="none" stroke="#000" stroke-width="2"/>`).join('');
    const nums = g.nums.map((p, i) => `<text x="${p.x}" y="${p.y + g.font * 0.36}" font-size="${g.font}" text-anchor="middle" font-weight="800" font-family="Nunito,sans-serif" fill="${p.ok ? '#222' : '#f00'}">${labelsOf(s)[i]}</text>`).join('');
    const dots = g.pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${g.r}" fill="${i && !s.cuts.includes(i) ? '#333' : '#e80'}"/>`).join('');
    const det = s.det ? `<g transform="translate(${g.tx} ${g.ty}) scale(${g.k})" fill="none" stroke="#bbb" stroke-width="${1 / g.k}">${s.det}</g>` : '';
    const colour = `<g transform="translate(${g.tx} ${g.ty}) scale(${g.k})">${items.map((a) => `<defs>${a.defs}</defs><g transform="translate(${a.x} ${a.y}) scale(${a.k}) rotate(${a.rot})">${a.svg}</g>`).join('')}</g>`;
    const wrap = (inner, title) => `<figure style="margin:0"><svg width="300" height="424" style="background:#fffdf6;border:1px solid #999">${inner}</svg><figcaption style="font:12px sans-serif">${title}</figcaption></figure>`;
    return wrap(`${det}${dots}${nums}`, `${s.id} L${s.level} ${g.pts.length}`) + wrap(`${colour}${lines}${dots}`, s.name);
  };
  await page.setViewportSize({ width: 1216, height: 884 });
  for (let i = 0; i < out.length; i += 4) {
    let html = '';
    for (const s of out.slice(i, i + 4)) html += await cell(s);
    await page.setContent(`<!doctype html><body style="margin:0;display:grid;grid-template-columns:repeat(4,304px);background:#ddd">${html}</body>`);
    await page.screenshot({ path: `${dir}/c${String(i / 4).padStart(2, '0')}.png` });
  }
}
await browser.close();
