// node tools/knikker-check.mjs [level|all]: every run, also mirrored, can be done with all stars, and not by doing nothing.
import * as D from '../js/puzzle-knikker-data.js';
import { RUNS } from '../js/puzzle-knikker-runs.js';

const only = process.argv[2]; let bad = 0; const seen = new Set();
const fail = (...m) => { bad++; if (bad < 12) console.log('FAIL', ...m); };
for (const level of D.LEVELS) {
  if (only && only !== 'all' && only !== level) continue;
  const own = RUNS[level].length, time = [], tray = {}; let alone = 0;
  for (let n = 1; n <= own * 2; n++) {
    const m = D.makeRun(level, n), id = level + JSON.stringify(m);
    if (seen.has(id)) fail(level, n, 'twice'); seen.add(id);
    if (n <= own && D.write(D.read(RUNS[level][n - 1])) !== RUNS[level][n - 1]) fail(level, n, 'read and write');
    m.key.forEach((p, i) => { if (!D.fits(m, m.key.filter((_, j) => j !== i), p)) fail(level, n, 'piece does not fit', i); });
    const s = D.outcome(m, m.key);
    if (s.over !== 'in' || s.got.length !== 2 || m.stars.length !== 2) fail(level, n, 'the way does not work:', s.over, s.got.length);
    if (!D.steady(m)) fail(level, n, 'by a hair');
    if (D.outcome(m, []).over === 'in') fail(level, n, 'goes in by itself');
    if (m.key.length > 1 && m.key.some((_, i) => D.outcome(m, m.key.filter((__, j) => j !== i)).over === 'in')) alone++;
    time.push(s.t); tray[m.key.map((p) => p.t).sort().join('')] = (tray[m.key.map((p) => p.t).sort().join('')] || 0) + 1;
  }
  console.log(level, own, 'runs, and mirrored. Seconds', Math.min(...time).toFixed(1), 'to', Math.max(...time).toFixed(1), 'trays', Object.keys(tray).length, 'with a piece too many', alone, 'bad', bad);
}
process.exitCode = bad ? 1 : 0;
