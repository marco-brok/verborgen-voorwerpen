// node tools/pakhuis-check.mjs [level|all]: every warehouse can be done, in as few pushes as it says, also by hints after a mess.
import * as D from '../js/puzzle-pakhuis-data.js';
import { ROOMS } from '../js/puzzle-pakhuis-rooms.js';

const only = process.argv[2]; let bad = 0, slow = 0, most = 0; const seenAll = new Set();
const fail = (...m) => { bad++; if (bad < 12) console.log('FAIL', ...m); };
for (const level of D.LEVELS) {
  if (only && only !== 'all' && only !== level) continue;
  const own = ROOMS[level].length, best = [];
  for (let n = 1; n <= own * 8; n += n <= own ? 1 : 7) {
    const m = D.makeRoom(level, n), id = [m.w, ...m.wall, ...m.goals, '|', ...m.crates, m.pip].join();
    if (seenAll.has(id) && n <= own) fail(level, n, 'twice'); seenAll.add(id);
    if (m.crates.length !== m.goals.length || m.pip === undefined || D.solved(m, D.start(m))) fail(level, n, 'plan');
    for (let i = 0; i < m.w * m.h; i++) if ((i < m.w || i >= m.w * (m.h - 1) || i % m.w === 0 || i % m.w === m.w - 1) && !m.wall[i]) fail(level, n, 'no wall round it');
    const t0 = Date.now(), { seen } = D.exploreNow(m); slow = Math.max(slow, Date.now() - t0); most = Math.max(most, seen.size);
    // Only by what the game itself allows: push().
    let s = D.start(m), k = 0; const moves = [];
    for (let q; (q = D.nextPush(m, seen, s)) && k < 200; k++) { const r = D.push(m, s, ...q); if (!r.s) { fail(level, n, 'a hint that cannot be', r.no); break; } s = r.s; moves.push(q); }
    if (!D.solved(m, s) || k !== m.best) fail(level, n, 'pushes', k, 'said', m.best);
    if (!D.solved(m, D.replay(m, moves))) fail(level, n, 'replay');
    if (n <= own) best.push(m.best);
    // Any push from the start: either it can still be done, or the map says it cannot; a crate on a dead square never can.
    const live = D.alive(m); if (m.crates.some((c) => !live.has(c))) fail(level, n, 'starts dead');
    for (const c of m.crates) for (const d of [-m.w, 1, m.w, -1]) { const r = D.push(m, D.start(m), c, d); if (r.s && !live.has(c + d) && D.canDo(m, seen, r.s)) fail(level, n, 'called dead, is not'); }
  }
  console.log(level, own, 'rooms, pushes', Math.min(...best), 'to', Math.max(...best), 'most states', most, 'slowest', slow, 'ms bad', bad);
}
process.exitCode = bad ? 1 : 0;
