// Checks every field of Pip de robot, also mirrored: node tools/robot-check.mjs
import { LEVELS, MAX_N, makeField, run, shortest, help } from '../js/puzzle-robot-data.js';
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const level of LEVELS) {
  let max = 0, long = 0, tips = 0; const seen = new Set();
  for (let n = 1; n <= MAX_N; n++) {
    const f = makeField(level, n), id = [f.w, f.floor, f.cells, f.at, f.dir].join();
    if (seen.has(id)) fail(level, n, 'twice');
    seen.add(id);
    const r = run(f, f.solution);
    if (!r.done) fail(level, n, 'its program does not do it:', r.why);
    if (f.solution.length !== f.slots.length || f.solution.some((q, k) => q.length > f.slots[k])) fail(level, n, 'does not fit');
    const short = shortest(f);
    if (f.slots.length === 1 ? short.length !== f.best : short.length <= f.slots.reduce((a, b) => a + b, 0)) fail(level, n, 'length', short.length);
    // Hints alone must bring you there, also after some nonsense.
    for (const rows of [f.slots.map(() => []), f.slots.map((k) => Array(k).fill('L'))]) {
      let p = rows, k = 0;
      while (!run(f, p).done && k++ < 40) p = help(f, p).rows;
      if (k >= 40 || p.some((q, i) => q.length > f.slots[i])) fail(level, n, 'hints do not lead there');
      tips = Math.max(tips, k);
    }
    max = Math.max(max, f.best); long = Math.max(long, r.steps.length);
  }
  console.log(level, MAX_N, 'fields, up to', max, 'commands,', long, 'steps,', tips, 'hints');
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
