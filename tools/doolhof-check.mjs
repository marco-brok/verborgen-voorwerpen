// Checks the mazes of Pips doolhof: node tools/doolhof-check.mjs [level] [from] [to]
// For every maze: everything can be reached, and from every state a player can get into the nest can still be
// reached (a search over all states, forwards and then backwards). Over all: the way and the dead ends grow with
// the number, neighbours look different, and the same number gives the same maze.
import { LEVELS, SIGNS, makeMaze, index, step, take, deadEnds, recipe, transpose, wayHome } from '../js/puzzle-doolhof-data.js';

function states(m, ix) {
  const tb = m.things.length, id = (c, k, g) => (((c << SIGNS) | k) << tb) | g, size = ix.n << (SIGNS + tb);
  const seen = new Uint8Array(size), queue = [id(m.start, 0, 0)], back = Array.from({ length: size }, () => null);
  seen[queue[0]] = 1;
  const goals = [], cells = new Set([m.start]);
  let keysSeen = 0, gotSeen = 0;
  for (let i = 0; i < queue.length; i++) {
    const s = queue[i], c = s >> (SIGNS + tb), k = (s >> tb) & 7, g = s & ((1 << tb) - 1);
    keysSeen |= k; gotSeen |= g;
    if (c === m.nest) { goals.push(s); continue; }
    for (let d = 0; d < 4; d++) {
      const q = step(m, ix, c, d, k, g);
      if (q.stop) continue;
      cells.add(q.over); cells.add(q.to);
      const [k2, g2] = take(ix, q.to, k, g), t = id(q.to, k2, g2);
      (back[t] ||= []).push(s);
      if (!seen[t]) { seen[t] = 1; queue.push(t); }
    }
  }
  const home = new Uint8Array(size), rev = [...goals];
  for (const s of rev) home[s] = 1;
  for (let i = 0; i < rev.length; i++) for (const p of back[rev[i]] || []) if (!home[p]) { home[p] = 1; rev.push(p); }
  return { all: queue.length, stuck: queue.length - rev.length, goals: goals.length, cells, keysSeen, gotSeen };
}

const [only, from = 1, to = 2000] = process.argv.slice(2);
let bad = 0;
const fail = (level, n, what) => { bad++; if (bad < 20) console.log(`${level} ${n}: ${what}`); };
for (const level of only ? [only] : LEVELS) {
  const rows = [];
  let before = null, t0 = Date.now(), slowest = 0;
  for (let n = +from; n <= +to; n++) {
    const t = Date.now(), m = makeMaze(level, n);
    slowest = Math.max(slowest, Date.now() - t);
    const ix = index(m), r = recipe(level, n), s = states(m, ix);
    if (!s.goals) fail(level, n, 'no way home');
    if (s.stuck) fail(level, n, `${s.stuck} states from which the nest is out of reach`);
    const open = m.pond.reduce((a, p) => a + (p ? 0 : 1), 0), mouths = m.tunnels.length * 2;
    // A tunnel mouth is walked into but never stood in from that side, so both count.
    if (s.cells.size < open) fail(level, n, `${open - s.cells.size} cells cannot be reached (${mouths} mouths)`);
    if (s.gotSeen !== ix.all) fail(level, n, 'a shiny thing cannot be reached');
    if (new Set([m.start, m.nest, ...m.things, ...m.keys.map((k) => k.cell), ...m.tunnels.flat()]).size !== 2 + m.things.length + m.keys.length + mouths) fail(level, n, 'two things in one place');
    if (m.things.length !== r.things) fail(level, n, 'a shiny thing is missing');
    if (before && before.cols === m.cols && before.rows === m.rows) {
      let diff = 0;
      for (let c = 0; c < m.open.length; c++) diff += before.open[c] !== m.open[c];
      if (diff < m.open.length * 0.4) fail(level, n, 'looks like the one before');
    }
    before = m;
    if (n % 101 === 0) {
      const again = makeMaze(level, n), flip = transpose(m);
      if (String(again.open) !== String(m.open) || String(again.things) !== String(m.things)) fail(level, n, 'not the same maze twice');
      if (wayHome(flip, index(flip)).length !== m.shortest) fail(level, n, 'mirrored maze differs');
    }
    rows.push({ n, way: m.shortest, ends: deadEnds(m), cols: m.cols, rows: m.rows, gates: m.gates.length, hops: m.hops.length, tunnels: m.tunnels.length, want: [r.gates, r.hops, r.tunnels] });
  }
  console.log(`${level} ${from}..${to}: ${((Date.now() - t0) / 1000).toFixed(1)} s, slowest maze ${slowest} ms`);
  for (const [a, b] of [[1, 5], [6, 20], [21, 60], [61, 200], [201, 700], [701, 2000]]) {
    const part = rows.filter((q) => q.n >= a && q.n <= b);
    if (!part.length) continue;
    const avg = (k) => (part.reduce((s, q) => s + q[k], 0) / part.length).toFixed(1);
    const short = part.filter((q) => q.gates < q.want[0] || q.hops < q.want[1] || q.tunnels < q.want[2]).length;
    console.log(`  ${a}-${b}: way ${avg('way')} (min ${Math.min(...part.map((q) => q.way))}), dead ends ${avg('ends')}, gates ${avg('gates')} hops ${avg('hops')} tunnels ${avg('tunnels')}, fewer than asked ${short}`);
  }
}
console.log(bad ? `${bad} problems` : 'ok');
process.exit(bad ? 1 : 0);
