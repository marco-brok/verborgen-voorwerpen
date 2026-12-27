// Checks every room of Spiegelstralen, also mirrored: node tools/spiegel-check.mjs
import { LEVELS, MAX_N, makeRoom, solved, wrong } from '../js/puzzle-spiegel-data.js';
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const level of LEVELS) {
  let max = 0, slow = 0; const seen = new Set();
  for (let n = 1; n <= MAX_N; n++) {
    const m = makeRoom(level, n), id = [m.w, [...m.kind], m.turns, m.lamps.map((l) => l.at + '.' + l.colour), m.torches.map((t) => t.at + '.' + t.dir)].join();
    if (seen.has(id)) fail(level, n, 'twice');
    seen.add(id);
    if (solved(m, m.turns)) fail(level, n, 'done before it starts');
    const t0 = performance.now(), q = wrong(m, m.turns);
    slow = Math.max(slow, performance.now() - t0);
    if (q?.length !== m.best) { fail(level, n, 'takes', q?.length, 'not', m.best); continue; }
    const t = m.turns.slice();
    for (const k of q) t[k] = 1 - t[k];
    if (!solved(m, t)) fail(level, n, 'the way does not light everything');
    max = Math.max(max, m.best);
  }
  console.log(level, MAX_N, 'rooms, turns up to', max, 'slowest', Math.round(slow), 'ms');
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
