// node tools/spoor-check.mjs <level> <from> <to>: every track can be solved, is not solved at the start and gets harder.
// On 'grootmeester' also: exactly one way through, and no false bridge that gives itself away on the edge.
import * as D from '../js/puzzle-spoor-data.js';
const [level = 'moeilijk', a = 1, b = 200] = [process.argv[2], process.argv[3] && +process.argv[3], process.argv[4] && +process.argv[4]];
const blocks = {}; let bad = 0, t0 = Date.now(), slow = 0;
const fail = (n, m) => { bad++; if (bad < 8) console.log('FAIL', level, n, m); };
for (let n = a; n <= b; n++) {
  const s = Date.now(); const p = D.makeTrack(level, n); slow = Math.max(slow, Date.now() - s);
  const sol = p.cells.map((c) => c.sol ?? 0);
  for (const q of [p, D.transpose(p)]) {
    const so = q.cells.map((c) => c.sol ?? 0);
    const f = D.follow(q, so);
    if (!f.won) fail(n, 'solution does not win');
    if (D.follow(q, q.start).reached) fail(n, 'solved at start');
    q.cells.forEach((c, i) => { if (c.fixed && (q.start[i] & 3) !== c.sol && c.t !== 'x') fail(n, 'fixed turned'); });
    if (q.ordered !== (level === 'meester' || level === 'grootmeester')) fail(n, 'ordered');
    if (q.ordered && D.follow({ ...q, pass: [q.pass[1], q.pass[0], ...q.pass.slice(2)] }, so).won) fail(n, 'any order wins');
    // hints only
    const rots = q.start.slice(); let h = 0;
    while (!D.follow(q, rots).won) { const x = D.hintFor(q, rots); if (!x) { fail(n, 'hint stuck'); break; } rots[x.i] = x.rot; if (++h > 80) break; }
  }
  const tt = D.transpose(D.transpose(p));
  if (JSON.stringify(tt.cells) !== JSON.stringify(p.cells)) fail(n, 'transpose');
  const all = D.solve(p, { budget: 6000 });
  const any = D.solve(p, { budget: 6000, everybody: false, max: 200 });
  const k = n <= 10 ? '1-10' : n <= 30 ? '11-30' : n <= 100 ? '31-100' : n <= 500 ? '101-500' : '501+';
  const x = blocks[k] ||= { count: 0, cells: 0, len: 0, pass: 0, wrong: 0, nodes: 0, hard: [], sols: 0, short: 0, x: 0, cover: 0 };
  x.count++; x.cells += p.cols * p.rows; x.len += p.route.length; x.pass += p.pass.length; x.sols += all.solutions; x.hard.push(all.hardness);
  x.x += p.cells.filter((c) => c.t === 'x').length;
  x.wrong += p.route.filter((s2) => D.exitOf(p.cells[s2.i].t, p.start[s2.i], s2.in) !== s2.out).length;
  x.short += p.pass.length && any.shortest && any.shortest < p.route.length ? 1 : 0;
  if (p.route.length < p.cols * p.rows * 0.34) fail(n, 'short route ' + p.route.length);
  if (p.pass.length !== p.recipe.pass || new Set(p.pass).size !== p.pass.length) fail(n, 'pass ' + p.pass);
  const loose = p.cells.filter((c) => c.t === 'obj').length;                // a hard board is full of false track
  if (['moeilijk', 'meester', 'grootmeester'].includes(level) && loose > 4) fail(n, 'empty places ' + loose);
  if (p.cols > p.rows) fail(n, 'wide');
  if (level === 'grootmeester') {
    const think = D.thinking(p), real = new Set(p.route.map((r) => r.i));
    x.think = (x.think || 0) + think;
    if (!think) fail(n, 'more than one way');
    const lures = p.cells.map((c, i) => i).filter((i) => p.cells[i].t === 'x' && !real.has(i));
    if (lures.length !== p.recipe.lure) fail(n, 'false bridges ' + lures.length);
    if (lures.some((i) => [0, 1, 2, 3].some((d) => D.neighbour(p, i, d) < 0))) fail(n, 'false bridge on the edge');
  }
}
for (const [k, x] of Object.entries(blocks)) {
  x.hard.sort((u, v) => u - v);
  const m = (v) => +(v / x.count).toFixed(1);
  console.log(level, k, 'cells', m(x.cells), 'route', m(x.len), 'pass', m(x.pass), 'wrong', m(x.wrong), 'cross', m(x.x), 'sols', m(x.sols), 'hardness median', Math.round(x.hard[x.hard.length >> 1]), 'p10', Math.round(x.hard[x.hard.length / 10 | 0]), 'shortcut%', Math.round(100 * x.short / x.count), ...(x.think ? ['thinking', m(x.think)] : []));
}
console.log('bad', bad, 'ms/track', ((Date.now() - t0) / (b - a + 1)).toFixed(1), 'max gen ms', slow);
