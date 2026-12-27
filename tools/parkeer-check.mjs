// Checks every car park of Parkeerplaats, also upside down: node tools/parkeer-check.mjs
import { LEVELS, MAX_N, makePark, start, solve, replay, solved, write, read } from '../js/puzzle-parkeer-data.js';
let bad = 0;
const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const level of LEVELS) {
  let min = 99, max = 0, slow = 0; const seen = new Set();
  for (let n = 1; n <= MAX_N; n++) {
    const { cars, best } = makePark(level, n), text = write(cars);
    if (seen.has(text)) fail(level, n, 'twice');
    seen.add(text);
    if (JSON.stringify(read(text)) !== JSON.stringify(cars) && write(read(text)) !== text) fail(level, n, 'reads back otherwise');
    if (text.replace(/\./g, '').length !== cars.reduce((a, c) => a + c.len, 0)) fail(level, n, 'cars on top of each other');
    if (!cars[0].h || cars[0].len !== 2) fail(level, n, 'the red one');
    const t0 = performance.now(), way = solve(cars, start(cars));
    slow = Math.max(slow, performance.now() - t0);
    if (way?.length !== best) fail(level, n, 'takes', way?.length, 'not', best);
    else if (!solved(cars, replay(cars, way))) fail(level, n, 'the way does not lead out');
    min = Math.min(min, best); max = Math.max(max, best);
  }
  console.log(level, MAX_N, 'parks, moves', min, 'to', max, 'slowest', Math.round(slow), 'ms');
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
