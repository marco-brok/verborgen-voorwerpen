// "Kleurplaat": colouring pages made from the game's own drawings. A game of its own (see CONTRACT.md,
// round 5): a gallery of pages, the colouring table, and nothing to win or lose.
//
//   vv:kleur:index     = [{ id, t, pct, done }]   the last pages coloured, newest first (at most KEEP)
//   vv:kleur:page:<id> = the colours of one page, small (packColours)
//   vv:kleur:done      = [id, …]                  different pages ever finished, for the medals
//
// A page is drawn ONCE to a bitmap of lines. From that bitmap the closed areas are numbered once
// (labelRegions), so filling an area and keeping the brush inside it are both a plain loop over its
// pixels. The colours are one byte per pixel on a canvas UNDER the lines.

import { PAGES, KINDS } from './puzzle-kleur-data.js';
import { PIP_SVG } from './pip.js';

export const info = {
  id: 'kleur',
  title: 'Kleurplaat',
  tagline: 'Kleur de platen uit het spel.',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><rect x="6" y="7" width="31" height="35" rx="4" fill="#fffaf2"/><path d="M21 15c5 4 8 7 8 12a8 8 0 0 1-16 0c0-5 3-8 8-12z" fill="#8fd0f5"/><path d="M40 8l4 4-17 19-6 3 2-7z" fill="#f08a2c"/><path d="M23 27l4 4" fill="none"/></g></svg>',
};

export const medals = [
  { id: 'kleur', name: 'Kleurtalent', how: 'Kleur een kleurplaat en tik op Klaar.', icon: 'feather' },
  { id: 'kleur10', name: 'Kunstschilder', how: 'Maak 10 verschillende kleurplaten af.', icon: 'star' },
];

// ---- colours ---------------------------------------------------------------------------------------
// Index in the colour buffer = place in this list + 1; 0 is white paper.
export const PALETTE = [
  ['rood', '#e5463c'], ['oranje', '#f5902f'], ['geel', '#fbd63a'], ['lichtgroen', '#a6d752'], ['groen', '#3fa457'],
  ['donkergroen', '#21704d'], ['zeegroen', '#35c1bd'], ['lichtblauw', '#93d3f6'], ['blauw', '#3f82e0'], ['donkerblauw', '#33509f'],
  ['paars', '#8d5bc7'], ['lila', '#caa8ef'], ['roze', '#f79ac0'], ['framboos', '#d9468a'], ['bruin', '#9b623b'],
  ['lichtbruin', '#d8a56a'], ['huidkleur', '#f8cfac'], ['grijs', '#aaa6a2'], ['zwart', '#4b4248'], ['regenboog', ''], ['glitter', ''],
];
export const RAINBOW = PALETTE.findIndex((c) => c[0] === 'regenboog') + 1;
export const GLITTER = PALETTE.findIndex((c) => c[0] === 'glitter') + 1;

// ---- areas (no DOM: tested by node) ----------------------------------------------------------------
const WALL = 100;          // from this much ink a pixel is a line
const SMALL = 40;          // a white speck smaller than this belongs to the line around it
const GROW = 3;            // how far an area reaches under its lines, so no white seam shows

/** Numbers the closed white areas of a line bitmap (alpha = ink). Area 0 = line. */
export function labelRegions(ink, w, h) {
  const n = w * h, lab = new Int32Array(n), stack = new Int32Array(n + 4), area = [0], box = [null];
  let count = 0;
  for (let start = 0; start < n; start++) {
    if (lab[start] || ink[start] >= WALL) continue;
    const id = ++count;
    let top = 0, size = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    stack[top++] = start;
    lab[start] = id;
    while (top) {
      const p = stack[--top], x = p % w, y = (p - x) / w;
      size++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (x > 0 && !lab[p - 1] && ink[p - 1] < WALL) { lab[p - 1] = id; stack[top++] = p - 1; }
      if (x < w - 1 && !lab[p + 1] && ink[p + 1] < WALL) { lab[p + 1] = id; stack[top++] = p + 1; }
      if (y > 0 && !lab[p - w] && ink[p - w] < WALL) { lab[p - w] = id; stack[top++] = p - w; }
      if (y < h - 1 && !lab[p + w] && ink[p + w] < WALL) { lab[p + w] = id; stack[top++] = p + w; }
    }
    area.push(size);
    box.push([x0, y0, x1, y1]);
  }
  for (let p = 0; p < n; p++) if (lab[p] && area[lab[p]] < SMALL) lab[p] = 0;
  // Grow every area a little way under the lines, all areas at the same pace.
  let edge = [];
  for (let p = 0; p < n; p++) {
    const id = lab[p];
    if (!id) continue;
    const x = p % w;
    if ((x > 0 && !lab[p - 1]) || (x < w - 1 && !lab[p + 1]) || (p >= w && !lab[p - w]) || (p < n - w && !lab[p + w])) edge.push(p);
  }
  for (let step = 0; step < GROW; step++) {
    const next = [];
    for (const p of edge) {
      const id = lab[p], x = p % w, y = (p - x) / w, b = box[id];
      const take = (q, qx, qy) => {
        if (lab[q]) return;
        lab[q] = id;
        next.push(q);
        if (qx < b[0]) b[0] = qx;
        if (qy < b[1]) b[1] = qy;
        if (qx > b[2]) b[2] = qx;
        if (qy > b[3]) b[3] = qy;
      };
      if (x > 0) take(p - 1, x - 1, y);
      if (x < w - 1) take(p + 1, x + 1, y);
      if (y > 0) take(p - w, x, y - 1);
      if (y < h - 1) take(p + w, x, y + 1);
    }
    edge = next;
  }
  // Every area also as its runs of pixels [start, length, …], so filling one is immediate.
  const spans = Array.from({ length: count + 1 }, () => []);
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w;) {
      const id = lab[p];
      let len = 1;
      while (x + len < w && lab[p + len] === id) len++;
      if (id) spans[id].push(p, len);
      x += len;
      p += len;
    }
  }
  return { w, h, lab, area, box, count, spans };
}

/** The area at a point, or else the nearest one within `reach` pixels (a finger on a line). */
export function regionNear(reg, x, y, reach) {
  const { w, h, lab, area } = reg;
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= w || y >= h) return 0;
  for (let r = 0; r <= reach; r++) {
    let found = 0;
    for (let k = -r; k <= r; k++) {
      for (const [px, py] of [[x + k, y - r], [x + k, y + r], [x - r, y + k], [x + r, y + k]]) {
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const id = lab[py * w + px];
        if (id && (!found || area[id] > area[found])) found = id;
      }
    }
    if (found) return found;
  }
  return 0;
}

/** Colours a whole area. Returns what it changed (see diff), or null when it had that colour. */
export function fillRegion(idx, reg, id, colour) {
  const spans = reg.spans[id], runs = [];
  for (let i = 0; i < spans.length; i += 2) {
    const end = spans[i] + spans[i + 1];
    for (let p = spans[i]; p < end;) {
      const start = p, old = idx[p];
      while (p < end && idx[p] === old) p++;
      if (old !== colour) runs.push(start, p - start, old);
    }
    idx.fill(colour, spans[i], end);
  }
  return runs.length ? { rect: reg.box[id], runs: Int32Array.from(runs) } : null;
}

/** A round brush from a to b that only paints inside area `id`. Returns the touched box, or null. */
export function stroke(idx, reg, id, ax, ay, bx, by, radius, colour) {
  const { w, h, lab } = reg;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - radius)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + radius));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by) - radius)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + radius));
  if (x1 < x0 || y1 < y0) return null;
  const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy, r2 = radius * radius;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0, p = y * w + x0; x <= x1; x++, p++) {
      if (lab[p] !== id) continue;
      const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
      const ex = x - ax - t * dx, ey = y - ay - t * dy;
      if (ex * ex + ey * ey <= r2) idx[p] = colour;
    }
  }
  return [x0, y0, x1, y1];
}

export const join = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);

/** What a step changed, as runs of [start, length, old colour]: a few kB instead of a whole bitmap. */
export function diff(before, after, w, rect) {
  const runs = [], [x0, y0, x1, y1] = rect;
  for (let y = y0; y <= y1; y++) {
    for (let p = y * w + x0, end = y * w + x1; p <= end;) {
      if (before[p] === after[p]) { p++; continue; }
      const start = p, old = before[p];
      while (p <= end && before[p] === old && after[p] !== old) p++;
      runs.push(start, p - start, old);
    }
  }
  return runs.length ? { rect, runs: Int32Array.from(runs) } : null;
}
export function undoDiff(idx, d) {
  const r = d.runs;
  for (let i = 0; i < r.length; i += 3) idx.fill(r[i + 2], r[i], r[i] + r[i + 1]);
}

// Saved: every other pixel of every other line, as run lengths, as base64.
export function packColours(idx, w, h) {
  const out = [];
  let last = -1, run = 0;
  const flush = () => {
    if (!run) return;
    out.push(last);
    let v = run;
    while (v > 127) { out.push((v & 127) | 128); v >>= 7; }
    out.push(v);
  };
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const c = idx[y * w + x];
      if (c === last) { run++; continue; }
      flush();
      last = c;
      run = 1;
    }
  }
  flush();
  let s = '';
  for (let i = 0; i < out.length; i += 4096) s += String.fromCharCode(...out.slice(i, i + 4096));
  return { v: 1, w, h, d: btoa(s) };
}
/** The half-size colours of a save, or null when it is not one (or a damaged one). */
export function unpackColours(save) {
  if (!save || save.v !== 1 || typeof save.d !== 'string' || !(save.w > 0 && save.w <= 2048) || !(save.h > 0 && save.h <= 2048)) return null;
  let s;
  try { s = atob(save.d); } catch { return null; }
  const w = Math.ceil(save.w / 2), h = Math.ceil(save.h / 2), half = new Uint8Array(w * h);
  let at = 0;
  for (let i = 0; i < s.length;) {
    const c = s.charCodeAt(i++);
    let run = 0, shift = 0, b;
    do { b = s.charCodeAt(i++); run += (b & 127) * 2 ** shift; shift += 7; } while (b & 128);
    if (!(run > 0) || at + run > half.length || c > PALETTE.length) return null;
    half.fill(c, at, at + run);
    at += run;
  }
  return at === half.length ? { w, h, half } : null;
}
export function restoreColours(save, reg) {
  const small = unpackColours(save);
  if (!small || save.w !== reg.w || save.h !== reg.h) return null;
  const { w, h, lab } = reg, idx = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = (y >> 1) * small.w;
    for (let x = 0, p = y * w; x < w; x++, p++) if (lab[p]) idx[p] = small.half[row + (x >> 1)];
  }
  return idx;
}

/** Which part of the paper has colour, 0 … 100. */
export function coloured(idx, lab) {
  let all = 0, done = 0;
  for (let p = 0; p < idx.length; p += 7) {
    if (!lab[p]) continue;
    all++;
    if (idx[p]) done++;
  }
  return all ? Math.round(done / all * 100) : 0;
}
export const howFar = (pct) => (pct < 15 ? 'net begonnen' : pct < 40 ? 'al een stukje' : pct < 70 ? 'half klaar' : 'bijna klaar');

// ---- from drawing to line art ----------------------------------------------------------------------
const NS = 'http://www.w3.org/2000/svg';
export const INK = [74, 46, 32];                 // dark brown
const INK_CSS = `rgb(${INK.join(',')})`;
const SHAPES = 'path,circle,ellipse,rect,line,polyline,polygon,text,image,use';

const rgb = (paint) => {
  const m = /^rgba?\(([^)]+)\)/.exec(paint || '');
  if (!m) return null;
  const [r, g, b, a = 1] = m[1].split(/[, /]+/).filter(Boolean).map(Number);
  return { r, g, b, a };
};
const light = (c) => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
const apart = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);

// What a fill or stroke really shows: a colour with its opacity, or null (nothing, a glow, a texture).
function paintOf(value, svg) {
  const url = /^url\(["']?#([^"')]+)/.exec(value || '');
  if (!url) return rgb(value);
  const g = svg.querySelector(`[id="${url[1]}"]`);
  if (!g || !/Gradient$/.test(g.nodeName)) return null;
  const stops = [...g.querySelectorAll('stop')].map((s) => {
    const cs = getComputedStyle(s), c = rgb(cs.stopColor);
    return c && { ...c, a: c.a * +cs.stopOpacity };
  }).filter(Boolean);
  if (!stops.length || stops.some((s) => s.a < 0.5)) return null;
  return stops[stops.length >> 1];
}

/** Turns the drawing in `svg` (already in the page, sized W×H) into white shapes with even dark lines.
    opt: line (width in px) · min (smaller details go) · solid (dark dots up to this size stay dark) ·
    tube (a stroke this wide becomes a shape of its own). */
export function toLines(svg, W, H, opt) {
  const { line, min = line * 2.2, solid = line * 5, tube = line * 2.6 } = opt;
  const view = svg.getBoundingClientRect(), jobs = [], shapes = [];
  const opacities = new Map();
  const opacityOf = (n) => {
    if (n === svg) return 1;
    let o = opacities.get(n);
    if (o === undefined) {
      const cs = getComputedStyle(n);
      o = cs.display === 'none' || cs.visibility === 'hidden' ? 0 : +cs.opacity * opacityOf(n.parentNode);
      opacities.set(n, o);
    }
    return o;
  };
  // First read everything, then change: reading between changes is slow.
  for (const n of svg.querySelectorAll(SHAPES)) {
    if (n.closest('clipPath,mask,defs,symbol,pattern,marker')) continue;
    const drop = () => jobs.push({ n });
    if (n.nodeName === 'text' || n.nodeName === 'image' || n.nodeName === 'use') { drop(); continue; }
    const r = n.getBoundingClientRect(), x = r.left - view.left, y = r.top - view.top;
    if (x > W || y > H || x + r.width < 0 || y + r.height < 0) { drop(); continue; }
    const cs = getComputedStyle(n), op = opacityOf(n);
    if (op < 0.55) { drop(); continue; }                     // shadows, shine, light
    const m = n.getCTM(), scale = m ? Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1 : 1;
    const fill = paintOf(cs.fill, svg), pen = paintOf(cs.stroke, svg);
    const width = (parseFloat(cs.strokeWidth) || 0) * scale;
    const hasFill = !!fill && fill.a * +cs.fillOpacity >= 0.55 && !/^(line)$/.test(n.nodeName);
    const hasPen = !!pen && pen.a * +cs.strokeOpacity >= 0.55 && width > 0.25;
    const size = Math.max(r.width, r.height);
    const box = [x, y, x + r.width, y + r.height];
    if (!hasFill && !hasPen) { drop(); continue; }
    // The last shape that this one lies on: shading and texture have about its colour.
    const under = () => {
      for (let i = shapes.length - 1; i >= 0; i--) {
        const s = shapes[i], b = s.box;
        if (box[0] >= b[0] - line && box[1] >= b[1] - line && box[2] <= b[2] + line && box[3] <= b[3] + line) return s;
      }
      return null;
    };
    if (hasFill) {
      const dot = light(fill) < 75 && size <= solid && size >= line && Math.min(r.width, r.height) > size * 0.45;
      if (dot) { jobs.push({ n, fill: INK_CSS }); continue; }
      if (size < min || Math.min(r.width, r.height) < line * 0.9) { drop(); continue; }
      if (!hasPen) {
        const s = under();
        if (s && (apart(s.fill, fill) < (opt.shade ?? 62) || (light(fill) > 225 && size < (s.box[2] - s.box[0]) * 0.4))) { drop(); continue; }
      }
      shapes.push({ box, fill });
      jobs.push({ n, fill: '#fff', pen: Math.min(line, Math.max(line * 0.6, size * 0.14)) / scale });
      continue;
    }
    if (width >= tube) {
      if (size < min) { drop(); continue; }
      shapes.push({ box, fill: pen });
      jobs.push({ n, tube: [(width + line * 1.7) / scale, width / scale] });
      continue;
    }
    const s = under();
    if (size < (opt.minLine ?? min * 1.6) || light(pen) > 215 || (s && apart(s.fill, pen) < (opt.texture ?? 75))) { drop(); continue; }
    jobs.push({ n, fill: 'none', pen: line * (width > line ? 1 : 0.8) / scale });
  }
  const set = (n, fill, pen, width) => {
    n.removeAttribute('style');
    n.removeAttribute('class');
    for (const a of ['opacity', 'fill-opacity', 'stroke-opacity', 'stroke-dasharray', 'filter', 'mask']) n.removeAttribute(a);
    n.setAttribute('fill', fill);
    n.setAttribute('stroke', pen);
    n.setAttribute('stroke-width', width);
    n.setAttribute('stroke-linejoin', 'round');
    n.setAttribute('stroke-linecap', 'round');
  };
  for (const j of jobs) {
    if (j.tube) {
      const under = j.n.cloneNode(true);
      set(under, 'none', INK_CSS, j.tube[0]);
      set(j.n, 'none', '#fff', j.tube[1]);
      j.n.before(under);
    } else if (j.fill) set(j.n, j.fill, j.pen ? INK_CSS : 'none', j.pen || 0);
    else j.n.remove();
  }
  for (const g of svg.querySelectorAll('g,a,svg')) {
    for (const a of ['opacity', 'style', 'class', 'filter', 'mask', 'fill-opacity', 'stroke-opacity']) g.removeAttribute(a);
  }
}

// Extra drawings for the pages with one large thing, in a 1000×1000 page.
const DECO = {
  grond: '<path d="M-20 850 Q260 815 500 845 T1020 835 V1020 H-20 Z" fill="#9c6" />',
  gras: '<path d="M70 880 l18-52 16 40 20-60 16 58 22-38 8 52 Z M790 900 l18-52 16 40 20-60 16 58 22-38 8 52 Z" fill="#6a4"/>',
  zon: '<g fill="#fc3" stroke="#a70" stroke-width="3"><circle cx="135" cy="135" r="62"/><path d="M135 20 l18 36 h-36 Z M135 250 l18-36 h-36 Z M20 135 l36-18 v36 Z M250 135 l-36-18 v36 Z M54 54 l38 12-26 26 Z M216 54 l-38 12 26 26 Z M54 216 l38-12-26-26 Z M216 216 l-38-12 26-26 Z"/></g>',
  wolk: '<path d="M700 180 a55 55 0 0 1 60-75 a75 75 0 0 1 130-5 a55 55 0 0 1 45 100 q-5 5-20 5 h-180 q-35 0-35-25 Z" fill="#eee" stroke="#99a" stroke-width="3"/>',
  sterren: '<g fill="#fc3" stroke="#a70" stroke-width="3"><path d="M130 80 l20 44 48 5-36 32 10 47-42-24-42 24 10-47-36-32 48-5 Z"/><path d="M870 180 l18 38 41 5-30 28 8 41-37-20-37 20 8-41-30-28 41-5 Z"/><path d="M850 690 l15 32 34 4-25 23 7 34-31-17-31 17 7-34-25-23 34-4 Z"/></g>',
  hartjes: '<g fill="#f68" stroke="#a35" stroke-width="3"><path d="M135 200 c-95-60-85-130-40-135 q28-2 40 28 q12-30 40-28 c45 5 55 75-40 135 Z"/><path d="M860 260 c-75-48-68-104-32-108 q22-2 32 22 q10-24 32-22 c36 4 43 60-32 108 Z"/></g>',
  water: '<path d="M-20 760 q65-45 130 0 t130 0 t130 0 t130 0 t130 0 t130 0 t130 0 t130 0 V1020 H-20 Z" fill="#8cf"/><path d="M60 870 q55-35 110 0 t110 0 M620 900 q55-35 110 0 t110 0" fill="none" stroke="#369" stroke-width="12"/>',
  bellen: '<g fill="#cef" stroke="#469" stroke-width="3"><circle cx="120" cy="200" r="55"/><circle cx="200" cy="90" r="34"/><circle cx="875" cy="330" r="46"/><circle cx="830" cy="130" r="65"/><circle cx="110" cy="640" r="38"/></g>',
  kleed: '<ellipse cx="500" cy="860" rx="470" ry="105" fill="#d77" stroke="#833" stroke-width="3"/><ellipse cx="500" cy="860" rx="340" ry="68" fill="#fd9" stroke="#833" stroke-width="3"/>',
  tafel: '<path d="M-20 820 H1020 V1020 H-20 Z" fill="#c96"/><path d="M-20 885 H1020" stroke="#853" stroke-width="12" fill="none"/>',
  maan: '<path d="M170 60 a95 95 0 1 0 85 150 a78 78 0 0 1-85-150 Z" fill="#fd8" stroke="#a70" stroke-width="3"/>',
  berg: '<path d="M-20 850 L220 520 L390 750 L600 430 L1020 850 Z" fill="#aaa" stroke="#555" stroke-width="3"/>',
};

// Puts the drawing of a page together and returns it as an <svg> in the document.
async function compose(page, loadScene, W, H) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  // Off the screen, not hidden: what a drawing hides itself has to stay readable.
  svg.style.cssText = `position:fixed;left:-30000px;top:0;width:${W}px;height:${H}px;pointer-events:none`;
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  const place = (q, x, y, scale, rot) => `<g data-id="${q.id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${q.svg}</g>`;
  if (page.room) {
    const s = await loadScene(page.room);
    const objects = s.objects.filter((q) => !page.skip?.includes(q.id) && (!page.keep || page.keep.includes(q.id)));
    svg.setAttribute('viewBox', page.box.join(' '));
    svg.innerHTML = `<defs>${s.defs || ''}</defs>${page.bare ? '' : s.background}${objects.map((q) => place(q, q.x, q.y, q.scale ?? 1, q.rotate || 0)).join('')}${page.bare ? '' : s.foreground || ''}`;
    document.body.append(svg);
  } else {
    const items = await Promise.all(page.items.map(async (it) => {
      if (it.o === 'pip') return { it, q: { id: 'pip', svg: PIP_SVG }, defs: '' };
      const [room, id] = it.o.split('/'), s = await loadScene(room), q = s.objects.find((k) => k.id === id);
      if (!q) throw new Error(`no ${it.o}`);
      return { it, q, defs: /url\(|href=/.test(q.svg) ? s.defs || '' : '' };
    }));
    const deco = (list) => (list || []).map((d) => DECO[d]).join('');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    svg.innerHTML = `<defs>${items.map((i) => i.defs).join('')}</defs>${deco(page.back)}${items.map(({ q }) => `<g><g>${q.svg}</g></g>`).join('')}${deco(page.front)}`;
    document.body.append(svg);
    // Each thing drawn so large that its longest side is `s`, with its middle at x, y.
    const groups = [...svg.querySelectorAll(':scope > g > g')].filter((g) => g.parentNode.parentNode === svg && !g.parentNode.getAttribute('fill'));
    items.forEach(({ it }, i) => {
      const g = groups[i], b = g.getBBox(), k = it.s / Math.max(b.width, b.height);
      g.parentNode.setAttribute('transform', `translate(${it.x} ${it.y}) rotate(${it.r || 0}) scale(${it.flip ? -k : k} ${k}) translate(${-(b.x + b.width / 2)} ${-(b.y + b.height / 2)})`);
    });
  }
  return svg;
}

export const shapeOf = (page) => (page.room ? page.box[2] / page.box[3] : 1);

/** The page as a canvas of ink on nothing, plus its ink values (for labelRegions). */
export async function drawPage(page, loadScene, long) {
  const k = shapeOf(page);
  const W = Math.round(k >= 1 ? long : long * k), H = Math.round(k >= 1 ? long / k : long);
  const svg = await compose(page, loadScene, W, H);
  let uri;
  try {
    toLines(svg, W, H, { line: long / (page.fine || 210), ...page.opt });
    svg.removeAttribute('style');
    uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  } finally { svg.remove(); }
  const img = new Image();
  img.src = uri;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const x = canvas.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff';
  x.fillRect(0, 0, W, H);
  x.drawImage(img, 0, 0, W, H);
  const data = x.getImageData(0, 0, W, H), d = data.data, ink = new Uint8Array(W * H);
  const dark = light({ r: INK[0], g: INK[1], b: INK[2] }), edge = Math.round(long / 500);
  for (let i = 0, p = 0; p < ink.length; i += 4, p++) {
    const px = p % W, py = (p - px) / W;
    let a = Math.round((255 - light({ r: d[i], g: d[i + 1], b: d[i + 2] })) * 255 / (255 - dark));
    a = a < 12 ? 0 : a > 255 ? 255 : a;
    if (px < edge || py < edge || px >= W - edge || py >= H - edge) a = 255;      // a frame around the paper
    ink[p] = a;
    d[i] = INK[0]; d[i + 1] = INK[1]; d[i + 2] = INK[2]; d[i + 3] = a;
  }
  x.putImageData(data, 0, 0);
  return { canvas, ink, w: W, h: H };
}

// ---- the game ------------------------------------------------------------------------------------------
const KEEP = 12, UNDO = 30, ZOOM = 6;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const draw = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const PICS = {
  emmer: draw('<path d="M9 19l17-10 13 21-17 10z" fill="#8fd0f5"/><path d="M9 19c4 3 13-1 17-10" fill="none"/><path d="M40 27c3 5 5 8 5 11a4.5 4.5 0 0 1-9 0c0-3 2-6 4-11z" fill="#e5463c"/>'),
  kwast: draw('<path d="M40 5c3 1 4 3 3 6L28 29l-7-6z" fill="#d8a56a"/><path d="M20 24l8 7-3 4-8-7z" fill="#aaa6a2"/><path d="M17 29l8 7c-3 8-12 9-20 6 6-2 4-10 12-13z" fill="#e5463c"/>'),
  gum: draw('<path d="M7 31L27 10l15 14-16 17H16z" fill="#f79ac0"/><path d="M17 21l15 14" fill="none"/><path d="M26 41h17" fill="none"/>'),
  undo: draw('<path d="M19 8L7 19l12 11v-7c10-1 16 3 17 15 9-12 3-27-17-23z" fill="#fbd63a"/>'),
  anew: draw('<path d="M11 6h18l9 9v27H11z" fill="#fff"/><path d="M29 6v9h9" fill="none"/><path d="M30 27a7 7 0 1 0-1 6M30 21v6h-6" fill="none" stroke-width="3"/>'),
  save: draw('<path d="M7 27v13h34V27" fill="#93d3f6"/><path d="M24 7v23M15 22l9 9 9-9" fill="none" stroke-width="4.5"/>'),
  done: draw('<circle cx="24" cy="24" r="19" fill="#3fa457"/><path d="M14 25l7 7 14-15" fill="none" stroke="#fff" stroke-width="5.5"/>'),
};
const TOOLS = [['emmer', 'Emmer: tik op een vak'], ['kwast', 'Kwast: verf met je vinger'], ['gum', 'Gum']];
const KIND_WORDS = [
  'Wat een prachtige kleuren!', 'Zo mooi heeft Pip het nog nooit gezien.', 'Die mag op de koelkast!',
  'Knap gekleurd, hoor!', 'Pip wordt er helemaal blij van.', 'Echt een kunstwerk!',
];
const PIP = `<svg viewBox="-42 -36 84 72" aria-hidden="true">${PIP_SVG}</svg>`;

export function create(o) {
  const { before, store, loadScene, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored --------------------------------------------------------------------------------
  const pageOf = (id) => PAGES.find((p) => p.id === id);
  const list = () => {
    const l = store.get('kleur:index', []);
    return (Array.isArray(l) ? l : []).filter((e) => e && pageOf(e.id) && Number.isFinite(e.t) && Number.isFinite(e.pct)).slice(0, KEEP);
  };
  const finished = () => {
    const l = store.get('kleur:done', []);
    return Array.isArray(l) ? l.filter((id) => pageOf(id)) : [];
  };
  const forget = (id) => store.set(`kleur:page:${id}`, null);
  // Newest first, at most KEEP. A full storage drops the oldest pages until the new one fits.
  function keep(entry, colours) {
    const others = list().filter((e) => e.id !== entry.id);
    while (others.length > KEEP - 1) forget(others.pop().id);
    for (;;) {
      try {
        store.set(`kleur:page:${entry.id}`, colours);
        store.set('kleur:index', [entry, ...others]);
      } catch { /* full: try again with less */ }
      if (store.get(`kleur:page:${entry.id}`, null)?.d === colours.d && store.get('kleur:index', [])?.[0]?.t === entry.t) return;
      if (!others.length) return;
      forget(others.pop().id);
    }
  }
  const last = () => list().find((e) => !e.done);
  const best = () => {
    const n = finished().length;
    return n ? `${n} ${n === 1 ? 'plaat' : 'platen'} klaar` : '';
  };

  function build() {
    // ---- the gallery ---------------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'kleur';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'kl-title');
    home.innerHTML = `
      <div class="menu-inner page-inner kl-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu"><svg class="ico" aria-hidden="true"><use href="#i-back"/></svg></button>
          <div class="page-heading">
            <h1 id="kl-title" tabindex="-1">Kleurplaat</h1>
            <p class="page-sub">Kies een plaat en ga lekker kleuren.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="kl-sections"></div>
      </div>`;
    before.before(home);

    // ---- the table -----------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'kl-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Kleurplaat');
    const act = (name, label, extra = '') => `<button class="kl-btn" type="button" data-act="${name}" aria-label="${label}" title="${label}"${extra}>${PICS[name]}</button>`;
    play.innerHTML = `
      <header class="kl-top">
        <button class="glass-btn kl-back" type="button" aria-label="Terug naar de platen">${ico('back')}</button>
        <h2 class="kl-name"></h2>
        <button class="glass-btn kl-mute" type="button" aria-label="Geluid uit">${ico('sound')}</button>
      </header>
      <div class="kl-ends">${act('save', 'Bewaren als plaatje')}<button class="kl-btn kl-done" type="button" data-act="done" aria-label="Klaar!">${PICS.done}<b>Klaar!</b></button></div>
      <div class="kl-stage" tabindex="0" role="application">
        <div class="kl-paper"><canvas class="kl-colour"></canvas><canvas class="kl-lines"></canvas><span class="kl-cursor" hidden></span></div>
        <p class="kl-wait" hidden>${PIP}<span>Pip tekent de plaat…</span></p>
        <p class="kl-coach" hidden>Kies een kleur en tik op de plaat.</p>
        <button class="glass-btn kl-whole" type="button" aria-label="Hele plaat zien" hidden>${ico('fit')}</button>
      </div>
      <div class="kl-tools" role="group" aria-label="Gereedschap">
        ${TOOLS.map(([id, label]) => act(id, label, ' aria-pressed="false"')).join('')}
        ${act('undo', 'Stap terug')}${act('anew', 'Opnieuw beginnen')}
      </div>
      <div class="kl-palette" role="radiogroup" aria-label="Kleuren">
        ${PALETTE.map(([name, hex], i) => `<button class="kl-blob${hex ? '' : ` ${name}`}" type="button" role="radio" data-c="${i + 1}" aria-checked="false" aria-label="${name}"${hex ? ` style="--c:${hex}"` : ''}><i></i></button>`).join('')}
      </div>
      <p class="sr" role="status" aria-live="polite"></p>`;
    before.before(play);

    const over = document.createElement('div');
    over.id = 'kl-over';
    over.className = 'overlay';
    over.hidden = true;
    over.setAttribute('role', 'dialog');
    over.setAttribute('aria-modal', 'true');
    app.append(over);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.kl-stage'), paper = $('.kl-paper'), colourCv = $('.kl-colour'), lineCv = $('.kl-lines');
    const cursor = $('.kl-cursor'), coach = $('.kl-coach'), wait = $('.kl-wait'), whole = $('.kl-whole'), live = $('[role="status"]'), mute = $('.kl-mute');
    const say = (text) => { live.textContent = text; };

    let G = null, token = 0, tool = 'emmer', colour = 1;
    let timers = new Set(), saveT = 0, spread = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

    // ---- pixels on the screen ------------------------------------------------------------------------
    const word = (hex) => { const n = parseInt(hex.slice(1), 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
    const LUT = [0, ...PALETTE.map(([, hex]) => (hex ? word(hex) : 0))];
    const BOW = ['#f4554a', '#f9922f', '#fbd63a', '#7fce55', '#3fbfd0', '#4a82e8', '#9a62d0', '#f071b4'].map(word);
    const GOLD = ['#f6bf2c', '#ffd44f', '#eaa91c', '#ffe07a'].map(word);
    function pixel(c, x, y) {
      if (c < RAINBOW) return LUT[c];
      const k = G.w / 1400;
      if (c === RAINBOW) return BOW[((x + y * 0.6) / (46 * k) | 0) % BOW.length];
      const size = Math.max(3, 7 * k | 0), gx = x / size | 0, gy = y / size | 0;
      let hash = Math.imul(gx, 374761393) + Math.imul(gy, 668265263);
      hash = Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 16;
      return hash % 19 === 0 ? 0xffffffff : GOLD[hash % 4];
    }
    // Writes the colours of a box to the canvas. `only` limits it to one area, inside a growing circle.
    function paint(rect) {
      const [x0, y0, x1, y1] = rect, { w, idx, px } = G;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0, p = y * w + x0; x <= x1; x++, p++) px[p] = idx[p] ? pixel(idx[p], x, y) : 0;
      }
      G.ctx.putImageData(G.image, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    }
    // The new colour spreads from the finger: a ring at a time, each pixel only once.
    function pour(id, rect, x, y, c) {
      finishPour();
      if (o.reduced()) { paint(rect); return; }
      const [x0, y0, x1, y1] = rect, far = Math.hypot(Math.max(x - x0, x1 - x), Math.max(y - y0, y1 - y)) + 1;
      const mine = G, t0 = performance.now(), ms = 130 + 160 * Math.min(1, far / G.w);
      let done = 0;
      const step = (now) => {
        if (G !== mine) return;
        const t = clamp((now - t0) / ms, 0, 1), r = far * t * (2 - t);
        const { w, idx, px, reg: { lab } } = G;
        const ya = Math.max(y0, Math.floor(y - r)), yb = Math.min(y1, Math.ceil(y + r));
        for (let row = ya; row <= yb; row++) {
          const dy = row - y, out = Math.sqrt(Math.max(0, r * r - dy * dy)), inner = done * done - dy * dy > 0 ? Math.sqrt(done * done - dy * dy) - 1 : -1;
          const spans = inner < 0 ? [[x - out, x + out]] : [[x - out, x - inner], [x + inner, x + out]];
          for (const [a, b] of spans) {
            for (let col = Math.max(x0, Math.floor(a)), end = Math.min(x1, Math.ceil(b)); col <= end; col++) {
              const p = row * w + col;
              if (lab[p] === id) px[p] = c ? pixel(idx[p], col, row) : 0;
            }
          }
        }
        done = r;
        G.ctx.putImageData(G.image, 0, 0, x0, ya, x1 - x0 + 1, Math.max(1, yb - ya + 1));
        if (t < 1) spread = requestAnimationFrame(step);
        else { spread = 0; G.pouring = null; }
      };
      G.pouring = rect;
      spread = requestAnimationFrame(step);
    }
    function finishPour() {
      if (!spread) return;
      cancelAnimationFrame(spread);
      spread = 0;
      if (G?.pouring) paint(G.pouring);
      if (G) G.pouring = null;
    }

    // ---- steps, undo, saving ------------------------------------------------------------------------
    const ready = () => !!G?.reg && !G.ending && over.hidden;
    const commit = (before, rect) => record(rect && diff(before, G.idx, G.w, rect));
    function record(d) {
      if (!d) return false;
      G.steps.push(d);
      if (G.steps.length > UNDO) G.steps.shift();
      changed();
      return true;
    }
    function changed() {
      G.dirty = true;
      coach.hidden = true;
      $('[data-act="undo"]').disabled = !G.steps.length;
      clearTimeout(saveT);
      saveT = setTimeout(save, 900);
    }
    function save() {
      clearTimeout(saveT);
      if (!G?.reg || !G.dirty) return;
      G.dirty = false;
      const pct = coloured(G.idx, G.reg.lab);
      if (!pct && !G.was) {       // an empty page is not worth a place in the list
        forget(G.page.id);
        store.set('kleur:index', list().filter((e) => e.id !== G.page.id));
        return;
      }
      keep({ id: G.page.id, t: Date.now(), pct, done: false }, packColours(G.idx, G.w, G.h));
    }

    function fill(id, x, y, c) {
      finishPour();
      const d = fillRegion(G.idx, G.reg, id, c);
      if (!record(d)) return;
      pour(id, d.rect, x, y, c);
      sfx(c ? 'plons' : 'whoosh');
      buzz('tick');
      say(c ? `Vak gekleurd: ${PALETTE[c - 1][0]}.` : 'Vak weer wit.');
    }
    function undo() {
      if (!ready()) return;
      finishPour();
      const d = G.steps.pop();
      if (!d) return;
      undoDiff(G.idx, d);
      paint(d.rect);
      sfx('tick');
      say('Een stap terug.');
      changed();
    }

    // ---- the view: fitting, zooming, dragging -----------------------------------------------------------
    function layout() {
      if (!G?.w) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      G.fit = Math.min((W - 8) / G.w, (H - 8) / G.h);
      paper.style.width = `${G.w * G.fit}px`;
      paper.style.height = `${G.h * G.fit}px`;
      view(G.z, G.tx, G.ty);
    }
    // z = zoom, tx/ty = how far the middle of the paper is from the middle of the stage.
    function view(z, tx, ty) {
      G.z = clamp(z, 1, ZOOM);
      const mx = Math.max(0, (G.w * G.fit * G.z - stage.clientWidth) / 2 + (G.z > 1 ? 24 : 0));
      const my = Math.max(0, (G.h * G.fit * G.z - stage.clientHeight) / 2 + (G.z > 1 ? 24 : 0));
      G.tx = clamp(tx, -mx, mx);
      G.ty = clamp(ty, -my, my);
      paper.style.transform = `translate(-50%, -50%) translate(${G.tx}px, ${G.ty}px) scale(${G.z})`;
      whole.hidden = G.z <= 1.01;
    }
    // Screen point → point of the bitmap, and the size of one bitmap pixel on the screen.
    function where(cx, cy) {
      const r = stage.getBoundingClientRect(), s = G.fit * G.z;
      return { x: (cx - r.left - r.width / 2 - G.tx) / s + G.w / 2, y: (cy - r.top - r.height / 2 - G.ty) / s + G.h / 2, s };
    }
    function zoomAt(z, cx, cy, from = { z: G.z, tx: G.tx, ty: G.ty, cx, cy }) {
      const r = stage.getBoundingClientRect(), k = clamp(z, 1, ZOOM) / from.z;
      const px = from.cx - r.left - r.width / 2, py = from.cy - r.top - r.height / 2;
      view(z, cx - r.left - r.width / 2 - (px - from.tx) * k, cy - r.top - r.height / 2 - (py - from.ty) * k);
    }
    new ResizeObserver(layout).observe(stage);

    // ---- fingers ------------------------------------------------------------------------------------
    const fingers = new Map();
    let drawing = null, pinch = null;
    const reach = (s) => Math.round(14 / s);

    function begin(e) {
      const at = where(e.clientX, e.clientY);
      const id = regionNear(G.reg, at.x, at.y, reach(at.s));
      drawing = { pointer: e.pointerId, id, at, down: at, cx: e.clientX, cy: e.clientY, t: performance.now(), moved: false, before: null, rect: null };
    }
    function brush(from, to) {
      const radius = Math.max(4, (tool === 'gum' ? 20 : 15) / to.s);
      const rect = stroke(G.idx, G.reg, drawing.id, from.x, from.y, to.x, to.y, radius, tool === 'gum' ? 0 : colour);
      if (!rect) return;
      drawing.rect = join(drawing.rect, rect);
      paint(rect);
    }
    function move(e) {
      const d = drawing;
      if (!d || d.pointer !== e.pointerId || tool === 'emmer' || !d.id) return;
      if (!d.moved) {
        if (Math.hypot(e.clientX - d.cx, e.clientY - d.cy) < 7) return;
        d.moved = true;
        finishPour();
        d.before = G.idx.slice();
        sfx('pencil');
      }
      const events = e.getCoalescedEvents?.() || [];
      for (const q of events.length ? events : [e]) {
        const to = where(q.clientX, q.clientY);
        brush(d.at, to);
        d.at = to;
      }
    }
    function end(e) {
      const d = drawing;
      if (!d || d.pointer !== e.pointerId) return;
      drawing = null;
      if (d.moved) { commit(d.before, d.rect); return; }
      if (!d.id) return;
      if (tool === 'emmer') { fill(d.id, d.down.x, d.down.y, colour); return; }
      if (tool === 'gum') { fill(d.id, d.down.x, d.down.y, 0); return; }
      finishPour();                       // a single dab with the brush
      drawing = d;
      d.before = G.idx.slice();
      brush(d.down, d.down);
      drawing = null;
      if (commit(d.before, d.rect)) sfx('pencil');
    }
    // A second finger means zooming: what the first one had just begun is taken back.
    function drop() {
      const d = drawing;
      drawing = null;
      if (!d?.moved) return;
      if (performance.now() - d.t > 700) { commit(d.before, d.rect); return; }
      if (d.rect) { G.idx.set(d.before); paint(d.rect); }
    }
    const two = () => {
      const [a, b] = [...fingers.values()];
      return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };
    stage.addEventListener('pointerdown', (e) => {
      if (!ready() || e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      cursor.hidden = true;
      try { stage.setPointerCapture(e.pointerId); } catch { /* the pointer is gone already */ }
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 1 && !pinch) begin(e);
      else if (fingers.size === 2) {
        drop();
        pinch = { ...two(), z: G.z, tx: G.tx, ty: G.ty };
      }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!fingers.has(e.pointerId) || !ready()) return;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && fingers.size >= 2) { const t = two(); zoomAt(pinch.z * t.d / pinch.d, t.cx, t.cy, pinch); } else move(e);
    });
    const lift = (e, cancelled) => {
      if (!fingers.delete(e.pointerId)) return;
      if (drawing?.pointer === e.pointerId) { if (cancelled) drop(); else if (ready()) end(e); else drawing = null; }
      if (!fingers.size) pinch = null;           // the finger left over after zooming does not colour
      else if (fingers.size === 1) pinch = { done: true };
    };
    stage.addEventListener('pointerup', (e) => lift(e, false));
    stage.addEventListener('pointercancel', (e) => lift(e, true));
    stage.addEventListener('lostpointercapture', (e) => lift(e, true));
    stage.addEventListener('wheel', (e) => {
      if (!ready()) return;
      e.preventDefault();
      zoomAt(G.z * Math.exp(-e.deltaY / 400), e.clientX, e.clientY);
    }, { passive: false });
    play.addEventListener('dblclick', (e) => e.preventDefault());
    whole.addEventListener('click', () => { if (G) { sfx('click'); view(1, 0, 0); } });

    // ---- choosing tool and colour ----------------------------------------------------------------------
    function pick(t, c) {
      tool = t;
      colour = c;
      for (const [id] of TOOLS) $(`[data-act="${id}"]`).setAttribute('aria-pressed', String(id === tool));
      for (const b of $('.kl-palette').children) {
        const on = +b.dataset.c === colour;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      }
    }
    $('.kl-palette').addEventListener('click', (e) => {
      const b = e.target.closest('.kl-blob');
      if (!b) return;
      sfx('tick');
      pick(tool === 'gum' ? 'emmer' : tool, +b.dataset.c);
      say(`Kleur: ${PALETTE[colour - 1][0]}.`);
    });

    // ---- dialogs: start again, and the end -------------------------------------------------------------------
    function raise(html, label) {
      over.innerHTML = html;
      over.setAttribute('aria-label', label);
      over.hidden = false;
      over.classList.remove('in'); void over.offsetWidth; over.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;
    }
    function lower() {
      if (over.hidden) return;
      over.hidden = true;
      over.className = 'overlay';
      over.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function anew() {
      if (!ready()) return;
      if (!G.idx.some((c) => c)) { sfx('lock'); say('De plaat is nog wit.'); return; }
      drop();
      sfx('click');
      raise(`
        <div class="win-card kl-ask">
          <div class="kl-ask-pic">${PICS.anew}</div>
          <h2>Alles weer wit?</h2>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-no>Nee, laat maar</button>
            <button class="btn big" type="button" data-yes>Ja, opnieuw</button>
          </div>
        </div>`, 'Opnieuw beginnen');
      $('[data-no]', over).addEventListener('click', () => { sfx('click'); lower(); stage.focus({ preventScroll: true }); });
      $('[data-yes]', over).addEventListener('click', () => {
        lower();
        finishPour();
        const before = G.idx.slice();
        G.idx.fill(0);
        commit(before, [0, 0, G.w - 1, G.h - 1]);
        paint([0, 0, G.w - 1, G.h - 1]);
        view(1, 0, 0);
        sfx('whoosh');
        stage.focus({ preventScroll: true });
      });
      $('[data-no]', over).focus({ preventScroll: true });
    }

    function done() {
      if (!ready()) return;
      if (!G.idx.some((c) => c)) { sfx('lock'); coach.textContent = 'Kleur eerst iets, dan ben je klaar.'; coach.hidden = false; say(coach.textContent); return; }
      drop();
      finishPour();
      clearTimeout(saveT);
      G.ending = true;
      keep({ id: G.page.id, t: Date.now(), pct: coloured(G.idx, G.reg.lab), done: true }, packColours(G.idx, G.w, G.h));
      const all = finished();
      if (!all.includes(G.page.id)) { all.push(G.page.id); store.set('kleur:done', all); }
      o.count?.('klaar');
      o.award(all.length >= 10 ? ['kleur', 'kleur10'] : ['kleur']);
      view(1, 0, 0);
      cursor.hidden = true;
      // Little stars on the lines, once.
      const glints = [];
      if (!o.reduced()) {
        for (let tries = 0; glints.length < 26 && tries < 4000; tries++) {
          const p = Math.random() * G.ink.length | 0, x = p % G.w, y = p / G.w | 0;
          if (G.ink[p] < 200 || x < 20 || y < 20 || x > G.w - 20 || y > G.h - 20) continue;
          const s = document.createElement('i');
          s.className = 'kl-glint';
          s.style.cssText = `left:${x / G.w * 100}%;top:${y / G.h * 100}%;animation-delay:${glints.length * 30}ms`;
          paper.append(s);
          glints.push(s);
        }
      }
      const words = KIND_WORDS[all.length % KIND_WORDS.length];
      const mine = token;
      let gone = false;
      const leave = () => {
        if (gone || mine !== token) return;
        gone = true;
        openHome();
      };
      later(() => {
        raise(`<div class="kl-bravo">${PIP}<p>${esc(words)}</p><button class="btn primary big" type="button">Naar de platen</button></div>`, words);
        over.classList.add('kl-clear');
        over.onclick = () => { over.onclick = null; leave(); };
        $('button', over).focus({ preventScroll: true });
        later(leave, 4200);
      }, o.reduced() ? 0 : 500);
      say(words);
      sfx('win');
      buzz('win');
    }

    // ---- bewaren ------------------------------------------------------------------------------------------
    async function exportPng() {
      if (!ready()) return;
      finishPour();
      const c = document.createElement('canvas');
      c.width = G.w;
      c.height = G.h;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, G.w, G.h);
      x.drawImage(colourCv, 0, 0);
      x.drawImage(lineCv, 0, 0);
      // Without waiting: sharing only works straight from the tap.
      const bytes = atob(c.toDataURL('image/png').split(',')[1]), data = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) data[i] = bytes.charCodeAt(i);
      c.width = c.height = 0;
      const name = `kleurplaat-${G.page.id}.png`, blob = new Blob([data], { type: 'image/png' });
      sfx('stamp');
      const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: G.page.name }); return; } catch (err) {
          if (err?.name === 'AbortError') return;
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      say('Het plaatje is bewaard.');
      note('Het plaatje is bewaard.');
    }
    let noteT = 0;
    function note(text) {
      coach.textContent = text;
      coach.hidden = false;
      clearTimeout(noteT);
      noteT = later(() => { coach.hidden = true; }, 2200);
    }

    $('.kl-tools').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const what = b.dataset.act;
      if (what === 'undo') undo();
      else if (what === 'anew') anew();
      else { sfx('tick'); pick(what, colour); say(b.getAttribute('aria-label')); }
    });
    $('[data-act="save"]').addEventListener('click', exportPng);
    $('[data-act="done"]').addEventListener('click', done);

    // ---- opening a page --------------------------------------------------------------------------------
    async function start(page) {
      clear();
      const mine = token, entry = list().find((e) => e.id === page.id);
      G = { page, was: !!entry, z: 1, tx: 0, ty: 0, steps: [], dirty: false, reg: null };
      $('.kl-name').textContent = page.name;
      stage.setAttribute('aria-label', `Plaat ${page.name}. Pijltjes verplaatsen de stip, Enter kleurt, plus en min vergroten.`);
      paper.hidden = true;
      wait.hidden = false;
      coach.hidden = true;
      $('[data-act="undo"]').disabled = true;
      pick(tool, colour);
      syncMute();
      say('De plaat wordt getekend.');
      o.onOpen(play);
      o.count?.('begonnen');
      document.title = 'Kleurplaat · Verborgen Voorwerpen';
      stage.focus({ preventScroll: true });
      sfx('whoosh');
      music.mood(page.room || page.items[0].o.split('/')[0]);
      try {
        // Two frames first, so that the waiting Pip is on the screen while the lines are drawn.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        if (mine !== token) return;
        const long = (navigator.deviceMemory || 8) <= 3 ? 1200 : 1500;
        const art = await drawPage(page, loadScene, long);
        if (mine !== token) return;
        const reg = labelRegions(art.ink, art.w, art.h);
        Object.assign(G, { reg, ink: art.ink, w: art.w, h: art.h });
        G.idx = (entry && restoreColours(store.get(`kleur:page:${page.id}`, null), reg)) || new Uint8Array(art.w * art.h);
        for (const cv of [colourCv, lineCv]) { cv.width = art.w; cv.height = art.h; }
        lineCv.getContext('2d').drawImage(art.canvas, 0, 0);
        art.canvas.width = art.canvas.height = 0;
        G.ctx = colourCv.getContext('2d');
        G.image = G.ctx.createImageData(art.w, art.h);
        G.px = new Uint32Array(G.image.data.buffer);
        paint([0, 0, art.w - 1, art.h - 1]);
        wait.hidden = true;
        paper.hidden = false;
        layout();
        if (!entry && !finished().length) { coach.textContent = 'Kies een kleur en tik op de plaat.'; coach.hidden = false; }
        say(`${page.name} ligt klaar.`);
      } catch {
        if (mine === token) openHome('Die plaat kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // Leaves nothing behind: the work is saved, timers stopped and the bitmaps given back.
    function clear() {
      finishPour();
      save();
      token++;
      timers.forEach(clearTimeout);
      timers = new Set();
      clearTimeout(saveT);
      over.onclick = null;
      lower();
      fingers.clear();
      drawing = pinch = null;
      G = null;
      for (const cv of [colourCv, lineCv]) cv.width = cv.height = 0;
      for (const s of paper.querySelectorAll('.kl-glint')) s.remove();
      cursor.hidden = true;
      document.title = 'Verborgen Voorwerpen';
    }

    // ---- the gallery -----------------------------------------------------------------------------------
    // The picture of a page that is being coloured: its saved colours under its small line drawing.
    function thumb(canvas, page, src) {
      const img = new Image();
      img.onload = () => {
        const W = canvas.width = img.naturalWidth, H = canvas.height = img.naturalHeight;
        const x = canvas.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, W, H);
        const small = unpackColours(store.get(`kleur:page:${page.id}`, null));
        if (small) {
          const data = x.getImageData(0, 0, W, H), px = new Uint32Array(data.data.buffer);
          for (let y = 0; y < H; y++) {
            for (let k = 0; k < W; k++) {
              const c = small.half[(y * small.h / H | 0) * small.w + (k * small.w / W | 0)];
              if (c) px[y * W + k] = c === RAINBOW ? BOW[((k + y) / 9 | 0) % BOW.length] : c === GLITTER ? GOLD[(k * 7 + y * 3) % 4] : LUT[c];
            }
          }
          x.putImageData(data, 0, 0);
        }
        x.globalCompositeOperation = 'multiply';
        x.drawImage(img, 0, 0);
      };
      img.src = src;
    }
    // The small pictures are half a megabyte: they come when the gallery is first opened, not with the menu.
    let small = null;
    async function pictures() {
      small ||= import('./puzzle-kleur-thumbs.js').then((m) => m.THUMBS);
      let all;
      try { all = await small; } catch { small = null; return; }   // only the names, then
      for (const b of home.querySelectorAll('.kl-card')) {
        const src = all[b.dataset.id], c = $('canvas', b);
        if (!src) continue;
        if (c) thumb(c, pageOf(b.dataset.id), src); else $('img', b).src = src;
      }
    }
    function card(page, entry) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'kl-card';
      b.dataset.id = page.id;
      const state = entry ? (entry.done ? 'klaar' : howFar(entry.pct)) : finished().includes(page.id) ? 'klaar' : '';
      b.setAttribute('aria-label', `${page.name}${state ? `, ${state}` : ''}`);
      b.innerHTML = `<span class="kl-frame">${entry ? '<canvas></canvas>' : '<img alt="" draggable="false">'}${state === 'klaar' ? `<span class="kl-tick">${PICS.done}</span>` : ''}</span><span class="kl-label">${esc(page.name)}</span>`;
      return b;
    }
    function gallery() {
      const host = $('.kl-sections', home), mine = list();
      host.innerHTML = '';
      const section = (title, cards, cls = '') => {
        if (!cards.length) return;
        const s = document.createElement('section');
        s.innerHTML = `<h2>${title}</h2><div class="kl-grid ${cls}"></div>`;
        s.lastElementChild.append(...cards);
        host.append(s);
      };
      section('Van jou', mine.map((e) => card(pageOf(e.id), e)), 'mine');
      for (const [kind, title] of KINDS) section(title, PAGES.filter((p) => p.kind === kind && !mine.some((e) => e.id === p.id)).map((p) => card(p)));
      pictures();
    }
    function openHome(notice = '') {
      const from = G?.page.id;
      clear();
      gallery();
      const p = $('.menu-notice', home);
      p.hidden = !notice;
      p.textContent = notice;
      o.onOpen(home);
      music.mood('menu');
      home.scrollTop = 0;
      const back = from && home.querySelector(`.kl-card[data-id="${from}"]`);
      (back || $('h1', home)).focus({ preventScroll: !back });
    }
    function toMenu() { clear(); o.goMenu(); }

    home.addEventListener('click', (e) => {
      const b = e.target.closest('.kl-card');
      if (b && !home.classList.contains('leaving')) { sfx('click'); start(pageOf(b.dataset.id)); }
    });
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.kl-back').addEventListener('click', () => { sfx('click'); openHome(); });
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- keys -----------------------------------------------------------------------------------------------
    // The cursor lives on the paper (in bitmap pixels). With the brush, Enter puts it down or lifts it.
    let key = null;
    function showCursor() {
      cursor.hidden = false;
      cursor.style.left = `${key.x / G.w * 100}%`;
      cursor.style.top = `${key.y / G.h * 100}%`;
      cursor.style.transform = `translate(-50%, -50%) scale(${1 / G.z})`;
      cursor.classList.toggle('down', !!key.before);
    }
    function liftKey() {
      if (!key?.before) return;
      commit(key.before, key.rect);
      key.before = null;
    }
    function onKey(e) {
      if (!ready()) return;
      const s = G.fit * G.z;
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!key || key.page !== G) key = { page: G, x: G.w / 2, y: G.h / 2, before: null };
      if (move) {
        const step = (e.shiftKey ? 5 : 22) / s;
        const from = { x: key.x, y: key.y, s };
        key.x = clamp(key.x + move[0] * step, 0, G.w - 1);
        key.y = clamp(key.y + move[1] * step, 0, G.h - 1);
        if (key.before) {
          drawing = { id: key.id, rect: key.rect };
          brush(from, { x: key.x, y: key.y, s });
          key.rect = drawing.rect;
          drawing = null;
        }
        // Keep the cursor in sight when zoomed in.
        const x = (key.x - G.w / 2) * s + G.tx, y = (key.y - G.h / 2) * s + G.ty, mx = stage.clientWidth / 2 - 30, my = stage.clientHeight / 2 - 30;
        view(G.z, G.tx - (x - clamp(x, -mx, mx)), G.ty - (y - clamp(y, -my, my)));
        const id = regionNear(G.reg, key.x, key.y, reach(s));
        const c = id ? G.idx[Math.round(key.y) * G.w + Math.round(key.x)] : 0;
        say(c ? PALETTE[c - 1][0] : 'wit');
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (e.repeat) return true;
        const id = regionNear(G.reg, key.x, key.y, reach(s));
        if (tool === 'emmer') { if (id) fill(id, Math.round(key.x), Math.round(key.y), colour); }
        else if (key.before) { liftKey(); say('Kwast opgetild.'); }
        else if (id) {
          finishPour();
          Object.assign(key, { id, before: G.idx.slice(), rect: null });
          drawing = { id, rect: null };
          brush({ x: key.x, y: key.y, s }, { x: key.x, y: key.y, s });
          key.rect = drawing.rect;
          drawing = null;
          say('Verf met de pijltjes. Enter tilt op.');
        }
      } else if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '0') {
        const r = stage.getBoundingClientRect();
        if (e.key === '0') view(1, 0, 0);
        else zoomAt(G.z * (e.key === '-' ? 1 / 1.5 : 1.5), r.left + r.width / 2 + (key.x - G.w / 2) * s + G.tx, r.top + r.height / 2 + (key.y - G.h / 2) * s + G.ty);
      } else return false;
      showCursor();
      return true;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') {
        handled();
        sfx('click');
        if (!over.hidden) { if (G?.ending) openHome(); else lower(); }
        else if (onPlay) openHome();
        else toMenu();
        return;
      }
      if (!onPlay || !over.hidden) return;
      if (e.target.closest?.('.kl-palette') && /^Arrow/.test(e.key)) {
        handled();
        const step = /Left|Up/.test(e.key) ? -1 : 1, n = PALETTE.length;
        pick(tool === 'gum' ? 'emmer' : tool, (colour - 1 + step + n) % n + 1);
        const b = $(`.kl-blob[data-c="${colour}"]`);
        b.focus();
        sfx('tick');
        say(`Kleur: ${PALETTE[colour - 1][0]}.`);
        return;
      }
      if (e.target.closest?.('button')) return;
      if (e.key === 'Backspace') { handled(); undo(); return; }
      if (onKey(e)) handled();
    }, true);
    stage.addEventListener('blur', () => { liftKey(); cursor.hidden = true; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
    window.addEventListener('pagehide', save);

    return { openHome, clear, resume: () => { const e = last(); if (e) start(pageOf(e.id)); else openHome(); } };
  }

  return {
    open(opts) { built ||= build(); if (opts?.resume) built.resume(); else built.openHome(); },
    close() { built?.clear(); },
    best,
    resume() { const e = last(); return e ? `${pageOf(e.id).name}, ${howFar(e.pct)}` : ''; },
    resumeAt() { return last()?.t || 0; },
  };
}
