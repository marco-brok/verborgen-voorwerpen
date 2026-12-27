// Solves levels of Kleuren gieten: node tools/gieten-check.mjs [level] [every how many]
import { LEVELS, MAX_N, makeLevel, solve, pour, done, restore, darkness, FULL } from '../js/puzzle-gieten-data.js';
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const level of LEVELS.filter((l) => !process.argv[2] || l === process.argv[2])) {
  const long = []; let slow = 0, slowHint = 0, lost = 0; const seen = new Set(), many = {};
  for (let n = 1; n <= MAX_N; n += +process.argv[3] || 1) {
    let a = performance.now(), t = makeLevel(level, n); slow = Math.max(slow, performance.now() - a);
    if (seen.has(t.join())) fail(level, n, 'is there twice'); seen.add(t.join());
    if (makeLevel(level, n).join() !== t.join()) fail(level, n, 'not twice the same');
    const count = {}; for (const c of t.join('')) count[c] = (count[c] || 0) + 1;
    if (Object.values(count).some((c) => c !== FULL)) fail(level, n, 'colours do not fit');
    many[t.length - 2] = (many[t.length - 2] || 0) + 1;
    a = performance.now(); const way = solve(t); slowHint = Math.max(slowHint, performance.now() - a);
    if (!way) { fail(level, n, 'cannot be done'); continue; }
    let q = t; way.forEach((m, i) => { q = q && pour(q, ...m); if (i === way.length >> 1 && restore(level, n, { list: way.slice(0, i + 1), hid: darkness(level, t) })?.t.join() !== q.join()) fail(level, n, 'cannot be saved'); });
    if (!q || !done(q)) fail(level, n, 'the way does not end well');
    long.push(way.length);
    // Somebody who pours at random: how long the hint thinks at worst.
    let r = t; for (let i = 0; i < 12; i++) { const m = []; r.forEach((_, x) => r.forEach((_, y) => { if (pour(r, x, y)) m.push([x, y]); })); if (!m.length) break; r = pour(r, ...m[(n * 31 + i * 17) % m.length]); }
    a = performance.now(); if (!done(r) && !solve(r)) lost++; slowHint = Math.max(slowHint, performance.now() - a);
  }
  long.sort((a, b) => a - b);
  console.log(level, 'levels', long.length, 'colours', JSON.stringify(many), 'pours', long[0], long[long.length >> 1], long.at(-1), 'ms to make', Math.round(slow), 'ms for a hint', Math.round(slowHint), 'lost after 12 random pours', lost);
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
