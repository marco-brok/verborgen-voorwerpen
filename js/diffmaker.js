// Makes one round of "Zoek de verschillen": the same room twice, with N fair differences.
// Pure generation and drawing; the screen and the game itself live in js/differences.js.
//
// Both pictures are BITMAPS. A room is 1,500 to 7,000 SVG shapes and there are two of them, so live
// SVG would be far too slow to slide around on a phone. As bitmaps they move as two GPU layers, ids
// cannot clash (every SVG here is its own <img> document) and there is no ambient animation that
// could be in a different phase left and right. Outside the differences the right picture is a copy
// of the left one, so the two are the same to the last pixel wherever nothing was changed.
//
// Fair means MEASURED, not assumed. Every candidate is composed twice on a small copy of the room
// (between background and foreground, about the size a phone shows it) and the pixels are
// compared: a mirrored ball is no difference, nor is a spoon that vanished behind a curtain.

const NS = 'http://www.w3.org/2000/svg';
const W = 1600, H = 1000;
const M = 0.5;               // measuring scale: px per scene unit (800×500)
const CELL = 184, AS = 0.75; // atlas: scene units per object cell, px per unit
const TINTS = 3;             // recoloured versions per object
const EDGE = 14;             // a difference stays this far inside the picture
const APART = 34;            // and this far from every other difference
const FAR = 150;             // "moved" means at least this far
// The hidden objects are drawn for a full-screen picture; here each picture gets half the screen. The
// small ones are drawn larger, standing on the same spot, up to about this many units² of object.
const FULL = 1000, LARGER = 1.75;

// What a change must amount to. Judged by eye on the weakest of 1,000 generated ones.
//   area   scene units² that clearly change (a phone held upright shows 17 units² per css px² at rest)
//   core   the same without thin slivers
//   mean   how strongly the colours differ there (CIE76)
//   share  how much of the object that is
//   far    `share` again, after blurring (see compare)
//   see    the part of an object that must stand out from what is behind and in front of it
const RULE = {
  see: 0.55, area: 720, core: 380, mean: 27,
  share: { weg: 0.55, plek: 0.55, spiegel: 0.4, draai: 0.45, maat: 0.42, kleur: 0.5, ander: 0.55 },
  far: { weg: 0.4, plek: 0.4, spiegel: 0.45, draai: 0.4, maat: 0.35, kleur: 0.8, ander: 0.45 },
};
const DE_SEE = 12, DE_CHANGE = 17;      // CIE76 distance: "differs from its surroundings" / "clearly changed"
export const KINDS = Object.keys(RULE.share);

// ---- SVG → image --------------------------------------------------------------------------------
// The intrinsic size is the size it will be drawn at: some browsers rasterise at that size first.
function svgImage(body, viewBox, w, h) {
  const img = new Image();
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${viewBox}">${body}</svg>`);
  return new Promise((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('picture could not be drawn'));
    img.src = src;
  });
}
function canvas(w, h, opts) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, x: c.getContext('2d', opts) };
}

// ---- colour --------------------------------------------------------------------------------------
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const fl = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
function lab(d, i, out) {
  const r = LIN[d[i]], g = LIN[d[i + 1]], b = LIN[d[i + 2]];
  const x = fl((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = fl(0.2126 * r + 0.7152 * g + 0.0722 * b), z = fl((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
  out[0] = 116 * y - 16; out[1] = 500 * (x - y); out[2] = 200 * (y - z);
}
function toHsl(hex) {
  let s = hex.slice(1);
  if (s.length === 3) s = s.replace(/./g, '$&$&');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return [0, 0, l];
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}
function toHex(h, s, l) {
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const HEX = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi;
// Turns the hues round; an object without any colour of its own (a silver spoon) is painted instead.
function recolour(svg, turn) {
  const all = (svg.match(HEX) || []).map(toHsl);
  const grey = all.filter((c) => c[1] > 0.22 && c[2] > 0.12 && c[2] < 0.95).length < all.length * 0.4;
  return svg.replace(HEX, (hex) => {
    const [h, s, l] = toHsl(hex);
    if (grey) return l > 0.1 ? toHex(turn, 0.55, Math.min(l, 0.8)) : hex;
    return s < 0.1 ? hex : toHex((h + turn) % 360, Math.max(s, 0.35), l);
  });
}

// ---- placements ------------------------------------------------------------------------------------
const spots = (o) => [{ x: o.x, y: o.y, s: o.scale ?? 1, r: o.rotate ?? 0 },
  ...(o.spots || []).map((p) => ({ x: p.x, y: p.y, s: p.scale ?? o.scale ?? 1, r: p.rotate ?? o.rotate ?? 0 }))];
// A state is one drawn object: { o: index, tint: 0 (own colours) … TINTS, x, y, r, sx, sy }.
const state = (o, p, extra) => ({ o, tint: 0, x: p.x, y: p.y, r: p.r, sx: p.s, sy: p.s, ...extra });
const n2 = (n) => +n.toFixed(3);
const transform = (t) => `translate(${n2(t.x)} ${n2(t.y)}) rotate(${n2(t.r)}) scale(${n2(t.sx)} ${n2(t.sy)})`;
const grow = (b, d) => ({ x: b.x - d, y: b.y - d, w: b.w + 2 * d, h: b.h + 2 * d });
const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const union = (l) => {
  const x = Math.min(...l.map((b) => b.x)), y = Math.min(...l.map((b) => b.y));
  return { x, y, w: Math.max(...l.map((b) => b.x + b.w)) - x, h: Math.max(...l.map((b) => b.y + b.h)) - y };
};
const midX = (b) => b.x + b.w / 2, midY = (b) => b.y + b.h / 2;

// ---- the maker --------------------------------------------------------------------------------------
// `count` differences · `avoid`: object ids to keep for last (last round's) · `rng`: () → [0, 1)
// → { diffs, a, b } where a and b are the SVG markup of the objects in either picture and a
//   diff is { kind, name, other?, boxes: [{x,y,w,h}, …], big? , left } (`left`: changed in the left picture).
export async function makeRound(scene, { count, avoid = new Set(), rng = Math.random, bg, fg }) {
  const objs = scene.objects, defs = `<defs>${scene.defs || ''}</defs>`;
  const rand = (a, b) => a + rng() * (b - a);
  const pick = (l) => l[Math.floor(rng() * l.length)];
  const shuffle = (l) => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  // Every object in its own and in other colours, side by side on one sheet.
  const tints = objs.map((o) => { const t = rand(0, 360); return [o.svg, ...Array.from({ length: TINTS }, (_, k) => recolour(o.svg, [150, 205, 265][k] + (t % 30) - 15))]; });
  const cols = 1 + TINTS, cp = CELL * AS;
  const perRow = 3;    // objects per row of the sheet
  const sheetW = cp * cols * perRow, sheetH = cp * Math.ceil(objs.length / perRow);
  const cellAt = (o, t) => [((o % perRow) * cols + t) * CELL, Math.floor(o / perRow) * CELL];
  const sheet = canvas(sheetW, sheetH, { willReadFrequently: true });
  sheet.x.drawImage(await svgImage(defs + tints.map((l, o) => l.map((svg, t) => {
    const [x, y] = cellAt(o, t);
    return `<svg x="${x}" y="${y}" width="${CELL}" height="${CELL}" viewBox="${-CELL / 2} ${-CELL / 2} ${CELL} ${CELL}">${svg}</svg>`;
  }).join('')).join(''), `0 0 ${sheetW / AS} ${sheetH / AS}`, sheetW, sheetH), 0, 0, sheetW, sheetH);

  const small = { bg: canvas(W * M, H * M, { willReadFrequently: true }), fg: canvas(W * M, H * M, { willReadFrequently: true }) };
  small.bg.x.drawImage(bg, 0, 0, W * M, H * M);
  if (fg) small.fg.x.drawImage(fg, 0, 0, W * M, H * M);
  const pad = canvas(400, 400, { willReadFrequently: true });

  // Where an object lies on its cell, in its own units.
  const own = objs.map((_, o) => {
    const [x, y] = cellAt(o, 0).map((v) => Math.round(v * AS));
    const n = Math.floor(cp), d = sheet.x.getImageData(x, y, n, n).data;
    const b = alphaBox(d, n, n);
    let solid = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 90) solid++;
    return b ? { x: b.x / AS - CELL / 2, y: b.y / AS - CELL / 2, w: b.w / AS, h: b.h / AS, solid: solid / AS / AS } : null;
  });

  function drawState(x, t) {
    const [cx, cy] = cellAt(t.o, t.tint), a = t.r * Math.PI / 180, c = Math.cos(a) * M, s = Math.sin(a) * M;
    x.setTransform(c * t.sx, s * t.sx, -s * t.sy, c * t.sy, t.x * M - drawState.dx, t.y * M - drawState.dy);
    x.drawImage(sheet.c, cx * AS, cy * AS, cp, cp, -CELL / 2, -CELL / 2, CELL, CELL);
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  // The part of the small room around `box`, in whole measuring pixels.
  function region(box) {
    const x = Math.max(0, Math.floor(box.x * M) - 2), y = Math.max(0, Math.floor(box.y * M) - 2);
    const r = { x, y, w: Math.min(W * M, Math.ceil((box.x + box.w) * M) + 2) - x, h: Math.min(H * M, Math.ceil((box.y + box.h) * M) + 2) - y };
    return r.w > 0 && r.h > 0 && r.w <= pad.c.width && r.h <= pad.c.height ? r : null;
  }
  function shot(r, states, room = true) {
    const x = pad.x;
    x.clearRect(0, 0, r.w, r.h);
    if (room) x.drawImage(small.bg.c, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
    drawState.dx = r.x; drawState.dy = r.y;
    for (const t of states) if (t) drawState(x, t);
    if (room && fg) x.drawImage(small.fg.c, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
    return x.getImageData(0, 0, r.w, r.h).data;
  }
  // The tight box of a drawn object (scene units).
  function boxOf(t) {
    const b = own[t.o], a = t.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    if (!b) return null;
    const xs = [], ys = [];
    for (const px of [b.x, b.x + b.w]) for (const py of [b.y, b.y + b.h]) {
      xs.push(t.x + c * px * t.sx - s * py * t.sy); ys.push(t.y + s * px * t.sx + c * py * t.sy);
    }
    const loose = union(xs.map((x, i) => ({ x, y: ys[i], w: 0, h: 0 })));
    const r = region(loose);
    const k = r && alphaBox(shot(r, [t], false), r.w, r.h);
    return k && { x: (r.x + k.x) / M, y: (r.y + k.y) / M, w: k.w / M, h: k.h / M };
  }
  // How different is the room with `a` from the room with `b` (states or null)?
  const la = [0, 0, 0], lb = [0, 0, 0];
  function compare(box, a, b, limit, blind = false) {
    const r = region(box);
    if (!r) return { area: 0, core: 0, share: 0, mean: 0, far: 0 };
    const pa = shot(r, [a]).slice(), pb = shot(r, [b]).slice(), alpha = shot(r, [a, b], false);
    const on = new Uint8Array(r.w * r.h);
    let n = 0, solid = 0, core = 0, sum = 0;
    for (let i = 0, k = 0; k < on.length; i += 4, k++) {
      if (alpha[i + 3] > 90) solid++;
      if (pa[i] === pb[i] && pa[i + 1] === pb[i + 1] && pa[i + 2] === pb[i + 2]) continue;
      lab(pa, i, la); lab(pb, i, lb);
      // `blind`: leave out red against green, which one player in twelve hardly sees.
      const d = Math.hypot(la[0] - lb[0], blind ? 0 : la[1] - lb[1], la[2] - lb[2]);
      if (d >= limit) { on[k] = 1; n++; sum += d; }
    }
    for (let y = 1; y < r.h - 1; y++) for (let x = 1; x < r.w - 1; x++) {
      const k = y * r.w + x;
      if (on[k] && on[k - 1] && on[k + 1] && on[k - r.w] && on[k + r.w]) core++;
    }
    // The same through half-closed eyes: every point is the average of the 14×14 units around it.
    // A slim umbrella leaning the other way changes nearly all its pixels and still looks the same.
    let far = 0;
    const R = 3, sa = [0, 0, 0], sb = [0, 0, 0];
    for (let y = R; y < r.h - R; y += 2) for (let x = R; x < r.w - R; x += 2) {
      for (let c = 0; c < 3; c++) sa[c] = sb[c] = 0;
      for (let v = y - R; v <= y + R; v++) for (let i = (v * r.w + x - R) * 4, e = i + 8 * R; i <= e; i += 4) {
        for (let c = 0; c < 3; c++) { sa[c] += pa[i + c]; sb[c] += pb[i + c]; }
      }
      for (let c = 0; c < 3; c++) { sa[c] = Math.round(sa[c] / 49); sb[c] = Math.round(sb[c] / 49); }
      lab(sa, 0, la); lab(sb, 0, lb);
      if (Math.hypot(la[0] - lb[0], la[1] - lb[1], la[2] - lb[2]) >= DE_SEE) far += 4;
    }
    const u = 1 / (M * M);
    return { area: n * u, core: core * u, share: solid ? n / solid : 0, mean: n ? sum / n : 0, far: solid ? far / solid : 0 };
  }
  // Shift `t` so that its box lines up with `b`: same middle, or standing on the same spot.
  function align(t, b, bottom) {
    const now = boxOf(t);
    if (!now) return null;
    return { ...t, x: t.x + midX(b) - midX(now), y: t.y + (bottom ? b.y + b.h - now.y - now.h : midY(b) - midY(now)) };
  }

  // Object `o` at spot `p`, larger if it is small, as far as `clear(box)` allows. → { t, b }
  function put(o, p, clear) {
    const t0 = state(o, p), b0 = boxOf(t0);
    if (!b0) return { t: t0, b: null };
    const f = Math.min(LARGER, Math.max(1, Math.sqrt(FULL / (own[o].solid * p.s * p.s))));
    for (const k of [f, (f + 1) / 2]) {
      const t = align({ ...t0, sx: p.s * k, sy: p.s * k }, b0, true), b = t && boxOf(t);
      if (b && clear(b)) return { t, b };
    }
    return { t: t0, b: b0 };
  }

  // ---- one difference ------------------------------------------------------------------------------
  const inside = (b) => b.x >= EDGE && b.y >= EDGE && b.x + b.w <= W - EDGE && b.y + b.h <= H - EDGE;
  const passes = (kind, m) => m.area >= RULE.area && m.core >= RULE.core && m.mean >= RULE.mean && m.share >= RULE.share[kind] && m.far >= RULE.far[kind];
  const seen = new Map();
  function visible(t, b) {     // does it stand out, and is it not (mostly) behind the foreground?
    const key = [t.o, t.tint, t.x, t.y, t.r, t.sx].join();
    if (!seen.has(key)) seen.set(key, compare(b, t, null, DE_SEE));
    const m = seen.get(key);
    return m.share >= RULE.see && m.area >= RULE.area * 0.8;
  }

  // → { before, after, boxes, m, … } or null. `spare`: objects that may be taken out of the room.
  function change(kind, o, place, spare) {
    const t = place[o].t, box = place[o].b;
    if (!inside(box) || !visible(t, box)) return null;
    const both = (n, extra) => {
      const nb = n && boxOf(n);
      if (!nb || !inside(nb) || !visible(n, nb)) return null;
      const all = union([box, nb]);
      const m = compare(all, t, n, DE_CHANGE, kind === 'kleur');
      return passes(kind, m) ? { before: t, after: n, boxes: [all], m, ...extra } : null;
    };
    switch (kind) {
      case 'weg': {
        const m = compare(box, t, null, DE_CHANGE);
        return passes(kind, m) ? { before: t, after: null, boxes: [box], m } : null;
      }
      case 'plek': {
        const m = compare(box, t, null, DE_CHANGE);
        if (!passes(kind, m)) return null;
        for (const p of shuffle(spots(objs[o]))) {
          const { t: n, b: nb } = put(o, p, (b) => inside(b) && place.every((q, i) => i === o || !q.b || !hits(grow(b, 4), q.b)));
          if (!nb || !inside(nb) || Math.hypot(midX(nb) - midX(box), midY(nb) - midY(box)) < FAR || hits(grow(nb, APART), box) || !visible(n, nb)) continue;
          const m2 = compare(nb, n, null, DE_CHANGE);
          if (passes(kind, m2)) return { before: t, after: n, boxes: [box, nb], m: m2.area < m.area ? m2 : m };
        }
        return null;
      }
      case 'spiegel': return both(align({ ...t, sx: -t.sx }, box));
      case 'draai': return both(align({ ...t, r: t.r + pick([-1, 1]) * rand(60, 150) }, box));
      case 'maat': {
        const big = rng() < 0.6, f = big ? rand(1.45, 1.6) : rand(0.55, 0.64);
        return both(align({ ...t, sx: t.sx * f, sy: t.sy * f }, box, true), { big });
      }
      case 'kleur': return both({ ...t, tint: 1 + Math.floor(rng() * TINTS) });
      case 'ander': {
        for (const q of spare.slice(0, 4)) {
          const b = own[q];
          if (q === o || !b) continue;
          const f = Math.hypot(own[o].w, own[o].h) * Math.abs(t.sx) / Math.hypot(b.w, b.h);
          const got = both(align({ o: q, tint: 0, x: t.x, y: t.y, r: 0, sx: f, sy: f }, box, true), { other: q });
          if (got) return got;
        }
        return null;
      }
      default: return null;
    }
  }

  // ---- the round -----------------------------------------------------------------------------------
  let best = null;
  for (let attempt = 0; attempt < 5 && (best?.diffs.length ?? 0) < count; attempt++) {
    await new Promise((r) => setTimeout(r));    // let the loading screen breathe
    const place = [];
    objs.forEach((o, i) => place.push(put(i, pick(spots(o)), (b) => inside(b) && place.every((q) => !q.b || !hits(grow(b, 4), q.b)))));
    const gone = new Set(), used = new Set(), diffs = [];
    place.forEach((p, i) => { if (!p.b) used.add(i); });
    const late = (i) => (avoid.has(objs[i].id) ? 1 : 0);
    const order = shuffle(objs.map((_, i) => i)).sort((a, b) => late(a) - late(b));
    const taken = Object.fromEntries(KINDS.map((k) => [k, 0]));
    const tired = new Set();     // kinds with no object left for them
    while (diffs.length < count) {
      // The kind seen least so far, so a round is always a mix.
      const kinds = shuffle(KINDS.filter((k) => !tired.has(k))).sort((a, b) => taken[a] - taken[b]);
      if (!kinds.length) break;
      const kind = kinds[0];
      let done = false;
      for (const o of order) {
        if (used.has(o) || gone.has(o)) continue;
        const spare = order.filter((i) => i !== o && !used.has(i) && !gone.has(i)).reverse();
        const c = change(kind, o, place, spare);
        if (!c) continue;
        const free = c.boxes.every((b) => diffs.every((d) => d.boxes.every((e) => !hits(grow(b, APART), e)))
          && place.every((p, i) => i === o || i === c.other || gone.has(i) || !p.b || !hits(grow(b, 3), p.b)));
        if (!free) continue;
        used.add(o);
        if (c.other != null) gone.add(c.other);
        diffs.push({ ...c, kind, o, left: rng() < 0.5 });
        taken[kind]++;
        done = true;
        break;
      }
      if (!done) tired.add(kind);
    }
    if (!best || diffs.length > best.diffs.length) best = { diffs, place, gone };
  }
  for (const { c } of [sheet, small.bg, small.fg, pad]) c.width = c.height = 0;   // give the memory back now

  const by = new Map(best.diffs.map((d) => [d.o, d]));
  const svgOf = (t) => `<g transform="${transform(t)}">${tints[t.o][t.tint]}</g>`;
  const side = (left) => best.place.map((p, i) => {
    if (best.gone.has(i)) return '';
    const d = by.get(i), t = !d ? p.t : d.left === left ? d.after : d.before;
    return t ? svgOf(t) : '';
  }).join('');
  return {
    a: side(true), b: side(false),
    diffs: best.diffs.map((d) => ({
      kind: d.kind, id: objs[d.o].id, name: objs[d.o].name, other: d.other == null ? '' : objs[d.other].name,
      big: !!d.big, left: d.left, boxes: d.boxes, m: d.m,
    })),
  };
}

function alphaBox(d, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (d[i] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// ---- both pictures ----------------------------------------------------------------------------------
// Makes a round and paints it on two canvases of `width` px wide. `alive()` turning false stops the
// work. → the round, or null when it was stopped.
export async function paintRound(scene, { a, b, width, alive = () => true, ...opts }) {
  const w = Math.round(width), h = Math.round(width * H / W), defs = `<defs>${scene.defs || ''}</defs>`;
  const picture = (body) => svgImage(defs + body, `0 0 ${W} ${H}`, w, h);
  const [bg, fg] = await Promise.all([picture(scene.background), scene.foreground ? picture(scene.foreground) : null]);
  if (!alive()) return null;
  const round = await makeRound(scene, { ...opts, bg, fg });
  if (!alive()) return null;
  const [oa, ob] = await Promise.all([picture(round.a), picture(round.b)]);
  if (!alive()) return null;
  for (const c of [a, b]) { c.width = w; c.height = h; }
  const xa = a.getContext('2d', { alpha: false }), xb = b.getContext('2d', { alpha: false });
  xa.drawImage(bg, 0, 0, w, h);
  xb.drawImage(a, 0, 0);
  xa.drawImage(oa, 0, 0, w, h);
  xb.drawImage(ob, 0, 0, w, h);
  if (fg) for (const x of [xa, xb]) x.drawImage(fg, 0, 0, w, h);
  // Drawing the same shapes twice can still differ by a shade here and there. So everywhere outside
  // the differences the right picture IS the left one.
  xb.beginPath();
  xb.rect(0, 0, w, h);
  for (const d of round.diffs) {
    for (const b of d.boxes) {
      const g = grow(b, 6), k = w / W, x = Math.floor(g.x * k), y = Math.floor(g.y * k);
      xb.rect(x, y, Math.ceil((g.x + g.w) * k) - x, Math.ceil((g.y + g.h) * k) - y);
    }
  }
  xb.clip('evenodd');       // the boxes never touch each other (APART), so each one is a hole
  xb.drawImage(a, 0, 0);
  return round;
}
