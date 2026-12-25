// Checks the bags of "Rugzak inpakken": node tools/rugzak-check.mjs [from] [to] [level 0|1|2] [again]
// again: also make every bag anew and compare it with the one that was kept (js/puzzle-rugzak-bags.js).
// Standard 1..1000 for every level, which takes a quarter of an hour; run it in parts when that is too long.
// Every bag must be solvable with its own solution, full where it has to be, without too many equal shapes.
// Difficulty is measured as the number of ways the bag can be packed (solutions, with every thing free to turn;
// things of one shape are not told apart), counted up to 1000; the table shows the middle value per band.
import { makeBag, brewBag, pack, solve, cellsAt, itemById, squaresOf, touching, clash, keyOf, LEVELS } from '../js/puzzle-rugzak-data.js';

const [from = 1, to = 1000, only] = process.argv.slice(2).filter((a) => a !== 'again').map(Number);
const LIMIT = 1000;
const BANDS = [10, 25, 50, 100, 300, 1000];
let bad = 0;
for (let level = 0; level < 3; level++) {
  if (only !== undefined && level !== only) continue;
  const bands = BANDS.map(() => ({ ways: [], pieces: 0, area: 0, ms: 0 }));
  let slowest = 0;
  for (let n = from; n <= to; n++) {
    const t0 = performance.now(), b = makeBag(level, n), ms = performance.now() - t0;
    slowest = Math.max(slowest, ms);
    const kept = pack(b.things);
    const fail = (why) => { bad++; console.log(`${LEVELS[level]} ${n}: ${why}`); };
    if (process.argv.includes('again') && pack(brewBag(level, n).things) !== kept) fail('the kept bag is not the one that would be made');
    const taken = new Set(), room = new Set(squaresOf(b.bag).map(String)), laid = [];
    for (const t of b.things) {
      const item = itemById.get(t.id), cells = cellsAt(item, t.rot).map(([x, y]) => [x + t.x, y + t.y]);
      for (const c of cells) { if (!room.has(String(c)) || taken.has(String(c))) fail('a thing sticks out or overlaps'); taken.add(String(c)); }
      for (const o of laid) if (clash(o.item, item) && touching(o.cells, cells)) fail('ice next to the flask');
      if (item.upright && (t.rot || t.start)) fail('the bottle lies down');
      if (!b.plan.turn && t.start !== t.rot) fail('turned too early');
      laid.push({ item, cells });
    }
    const empty = room.size - taken.size;
    if (empty !== b.plan.empty || (level && empty)) fail(`empty squares ${empty}`);
    if (b.things.length !== b.plan.pieces) fail('wrong number of things');
    const same = {};
    for (const t of b.things) {
      const k = [0, 1, 2, 3].map((r) => keyOf(cellsAt(itemById.get(t.id), r))).sort()[0];
      same[k] = (same[k] || 0) + 1;
    }
    if (Math.max(...Object.values(same)) > (level === 2 ? 3 : 2)) fail('too many equal shapes');
    const s = solve(b.bag, b.things, { limit: LIMIT, budget: 300000 });
    if (!s.count) fail('the solver finds no way');
    // the way the solver gives (the hint uses it) must be a true way
    const way = solve(b.bag, b.things, { limit: 1, budget: 300000, want: true }).solution;
    if (way) {
      const full = new Set();
      for (const q of way) {
        for (const [x, y] of cellsAt(itemById.get(b.things[q.i].id), q.rot)) {
          const c = `${x + q.x},${y + q.y}`;
          if (!room.has(c) || full.has(c)) fail('the solver gives a way that does not fit');
          full.add(c);
        }
      }
    }
    const band = bands[BANDS.findIndex((x) => n <= x)] || bands[bands.length - 1];
    band.ways.push(s.full ? s.count : LIMIT);      // a count cut short counts as "very many"
    band.pieces += b.things.length;
    band.area += room.size;
    band.ms += ms;
  }
  console.log(`\n${LEVELS[level]} (slowest ${Math.round(slowest)} ms)\nnumbers      ways: middle  mean log2   under 50   things  squares  ms`);
  let lo = 1;
  bands.forEach((x, i) => {
    const c = x.ways.length;
    if (c) {
      const s = [...x.ways].sort((a, b) => a - b);
      console.log(`${String(lo).padStart(4)}-${String(BANDS[i]).padEnd(5)}  ${String(s[c >> 1]).padStart(8)}  ${(s.reduce((a, v) => a + Math.log2(v), 0) / c).toFixed(2).padStart(9)}  ${String(Math.round(100 * s.filter((v) => v < 50).length / c)).padStart(6)}%  ${(x.pieces / c).toFixed(1).padStart(6)}  ${(x.area / c).toFixed(1).padStart(7)}  ${Math.round(x.ms / c)}`);
    }
    lo = BANDS[i] + 1;
  });
}
console.log(bad ? `\n${bad} faults` : '\nall bags ok');
process.exit(bad ? 1 : 0);
