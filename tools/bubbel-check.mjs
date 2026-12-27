// Plays levels of Bubblepop from beginning to end: node tools/bubbel-check.mjs [level] [every how many]
// `sharp` always takes the best shot; `clumsy` aims beside it, as people do.
import { LEVELS, MAX_N, makeLevel, advise, fly, land, swap, fails, restore, count, relief } from '../js/puzzle-bubbel-data.js';
let bad = 0;
const only = process.argv[2], every = +process.argv[3] || 10;
for (const level of LEVELS.filter((l) => !only || l === only)) {
  for (const who of ['sharp', 'clumsy']) {
    const shots = [], full = []; let games = 0, most = 0, tall = 0;
    for (let n = 1; n <= MAX_N; n += every) {
      let s = makeLevel(level, n), k = 0, lost = 0;
      if (JSON.stringify(makeLevel(level, n)) !== JSON.stringify(s)) { bad++; console.log('FAIL', level, n, 'not twice the same'); }
      most = Math.max(most, count(s.f)); games++;
      for (; k < 400; k++) {
        if (JSON.stringify(restore(JSON.parse(JSON.stringify(s)))) !== JSON.stringify(s)) { bad++; console.log('FAIL', level, n, 'cannot be saved'); break; }
        const a = advise(s, 3), off = who === 'sharp' ? 0 : Math.sin(n * 3.1 + k * 1.7) * 0.06;
        if (a.swap) s = swap(s);
        const r = land(s, fly(s.f, [a.dir[0] + off, Math.min(-0.1, a.dir[1])]).cell, level);
        s = r.s; tall = Math.max(tall, s.f.rows.length);
        if (r.done) break;
        if (fails(s)) { lost++; s = relief(s); }
      }
      if (k >= 400) { bad++; console.log('FAIL', level, n, who, 'does not end'); }
      shots.push(k + 1); full.push(lost);
    }
    shots.sort((a, b) => a - b);
    console.log(level, who, games, 'games, bubbles up to', most, 'shots', shots[0], shots[shots.length >> 1], shots.at(-1), 'games that got full', full.filter(Boolean).length, 'tallest', tall);
  }
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
