// Checks the pure part of js/puzzle-kleur.js on thousands of made-up drawings.
//   node tools/kleur-check.mjs
import assert from 'node:assert/strict';
import { PALETTE, coloured, diff, fillRegion, join, labelRegions, packColours, regionNear, restoreColours, stroke, undoDiff, unpackColours } from '../js/puzzle-kleur.js';
import { PAGES, KINDS } from '../js/puzzle-kleur-data.js';

const SEEDS = 3000;
for (let s = 1; s <= SEEDS; s++) {
  let seed = s;
  const rnd = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
  const w = 60 + rnd(60), h = 60 + rnd(60), ink = new Uint8Array(w * h);
  // A few boxes drawn with lines 4 pixels wide: closed areas inside each other and across.
  for (let k = 0; k < 1 + rnd(5); k++) {
    const x0 = rnd(w - 30), y0 = rnd(h - 30), x1 = x0 + 20 + rnd(w - x0 - 20), y1 = y0 + 20 + rnd(h - y0 - 20);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (x < x0 + 4 || x >= x1 - 4 || y < y0 + 4 || y >= y1 - 4) ink[y * w + x] = 255;
  }
  const reg = labelRegions(ink, w, h);
  assert(reg.count >= 1, `seed ${s}: no area`);
  // Every white pixel of a real area has its number, and two neighbours on white share it.
  for (let p = 0; p < w * h - 1; p++) if (p % w < w - 1 && !ink[p] && !ink[p + 1]) assert.equal(reg.lab[p], reg.lab[p + 1]);
  const idx = new Uint8Array(w * h), steps = [];
  for (let k = 0; k < 8; k++) {
    const x = rnd(w), y = rnd(h), id = regionNear(reg, x, y, 8);
    if (!id) continue;
    const before = idx.slice(), colour = rnd(PALETTE.length + 1);
    const filled = rnd(2) ? fillRegion(idx, reg, id, colour) : null;
    let rect = filled?.rect;
    if (!rect) rect = join(stroke(idx, reg, id, x, y, rnd(w), rnd(h), 2 + rnd(9), colour), stroke(idx, reg, id, x, y, x, y, 3, colour));
    if (!rect) continue;
    // Nothing outside the chosen area ever changes.
    for (let p = 0; p < w * h; p++) if (idx[p] !== before[p]) assert.equal(reg.lab[p], id, `seed ${s}: paint left its area`);
    const d = filled || diff(before, idx, w, rect);
    if (filled) for (let p = 0; p < w * h; p++) assert.equal(idx[p], reg.lab[p] === id ? colour : before[p]);
    if (d) steps.push([d, before]);
  }
  const save = packColours(idx, w, h), small = unpackColours(save), back = restoreColours(save, reg);
  assert(small && back, `seed ${s}: save does not come back`);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (reg.lab[y * w + x]) assert.equal(back[y * w + x], idx[y * w + x]);
  assert(coloured(idx, reg.lab) >= 0 && coloured(idx, reg.lab) <= 100);
  while (steps.length) { const [d, before] = steps.pop(); undoDiff(idx, d); assert.deepEqual(idx, before, `seed ${s}: undo`); }
}
for (const bad of [null, 5, {}, { v: 1, w: 9, h: 9, d: '@@' }, { v: 1, w: 9, h: 9, d: btoa('\x01\x7f') }, { v: 1, w: 1e9, h: 9, d: '' }]) assert.equal(unpackColours(bad), null);
assert(PAGES.length >= 30 && new Set(PAGES.map((p) => p.id)).size === PAGES.length);
for (const p of PAGES) assert(p.name && KINDS.some(([k]) => k === p.kind) && (p.room ? p.box.length === 4 : p.items.length), p.id);
process.stdout.write(`ok: ${SEEDS} drawings, ${PAGES.length} pages\n`);
