// Checks every sheet of "Van punt naar punt" without a browser: node tools/punten-check.mjs
// At the sheet sizes of the six screens: every number has a free place, no two numbers overlap or
// lie on another dot, and on the smallest phone the dots are far enough apart.
import { SHEETS, layout, labelsOf, boxOf, starsFor } from '../js/puzzle-punten.js';

const SIZES = [[304, 456], [374, 548], [400, 308], [491, 378], [752, 926], [912, 702]];
const LEAST = [44, 26, 26], COUNT = [[6, 12], [15, 30], [35, 70]];
const bad = [];
const must = (ok, what) => { if (!ok) bad.push(what); };
for (const s of SHEETS) {
  const n = s.dots.length / 2, [lo, hi] = COUNT[s.level];
  must(n >= lo && n <= hi, `${s.id}: ${n} dots`);
  must(s.count !== 'abc' || n <= 26, `${s.id}: more dots than letters`);
  must(new Set(labelsOf(s)).size === n, `${s.id}: a number twice`);
  for (const [W, H] of SIZES) {
    const g = layout(s, W, H), at = `${s.id} ${W}x${H}`;
    must(g.nums.every((p) => p.ok), `${at}: no room for ${g.nums.filter((p) => !p.ok).length} numbers (font ${g.font})`);
    if (W < H) must(g.near >= LEAST[s.level], `${at}: dots ${g.near.toFixed(1)} px apart`);
    const boxes = g.nums.map((p, i) => boxOf(p, labelsOf(s)[i], g.font));
    boxes.forEach((a, i) => {
      must(boxes.every((b, j) => j <= i || a.l >= b.r || b.l >= a.r || a.t >= b.b || b.t >= a.b), `${at}: numbers overlap at ${i + 1}`);
      must(g.pts.every(([x, y]) => x < a.l || x > a.r || y < a.t || y > a.b), `${at}: number ${i + 1} on a dot`);
    });
  }
}
for (let n = 6; n <= 70; n++) must(starsFor(n, 0, 0) === 3 && starsFor(n, 99, 9) === 1, `stars for ${n}`);
for (let l = 0; l < 3; l++) must(SHEETS.filter((s) => s.level === l).length >= 15, `level ${l}: too few sheets`);
must(new Set(SHEETS.map((s) => s.id)).size === SHEETS.length, 'a sheet twice');
process.stdout.write(bad.length ? `${bad.join('\n')}\n${bad.length} problems\n` : `ok: ${SHEETS.length} sheets\n`);
process.exitCode = bad.length ? 1 : 0;
