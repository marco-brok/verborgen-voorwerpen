// The warehouses of "Pakhuis" (js/puzzle-pakhuis.js) and their rules: a crate can be pushed, never pulled, one at a
// time. No drawing in here: tools/pakhuis-make.mjs and tools/pakhuis-check.mjs use it too.

import { ROOMS } from './puzzle-pakhuis-rooms.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const MAX_N = Math.min(...LEVELS.map((l) => ROOMS[l].length)) * 8;

// '12:######/#@$.-#/…' → how few pushes it can be done in, and the plan: # wall, $ crate, . place for one, * both,
// @ who pushes (+ on a place), - floor. `turn` 0 … 7 mirrors and turns it.
export function read(text, turn = 0) {
  const [best, plan] = text.split(':');
  let rows = plan.split('/').map((r) => [...r]);
  if (turn & 1) rows = rows.map((r) => r.slice().reverse());
  if (turn & 2) rows = rows.slice().reverse();
  if (turn & 4) rows = rows[0].map((_, x) => rows.map((r) => r[x]));
  const w = rows[0].length, h = rows.length, all = rows.flat(), at = (set) => all.map((c, i) => (set.includes(c) ? i : -1)).filter((i) => i >= 0);
  return { w, h, best: +best, wall: Uint8Array.from(all, (c) => (c === '#' ? 1 : 0)), goals: at('.*+'), crates: at('$*'), pip: at('@+')[0] };
}
// After the last one they come back mirrored and turned.
export function makeRoom(level, number) { const all = ROOMS[level], k = number - 1; return read(all[k % all.length], Math.floor(k / all.length) % 8); }

const DIRS = (w) => [-w, 1, w, -1];
// The way from a to b between walls and crates: the squares after a, or null.
export function way(m, crates, a, b) {
  if (a === b) return [];
  const from = new Map([[a, -1]]), q = [a], full = new Set(crates);
  for (const i of q) for (const d of DIRS(m.w)) {
    const j = i + d;
    if (m.wall[j] || full.has(j) || from.has(j)) continue;
    from.set(j, i); q.push(j);
    if (j === b) { const out = []; for (let k = b; k !== a; k = from.get(k)) out.push(k); return out.reverse(); }
  }
  return null;
}
// Push the crate on `at` towards `d` (a step in squares): what it becomes and the walk to get behind it, or why not.
export function push(m, s, at, d) {
  const to = at + d;
  if (!s.crates.includes(at)) return { no: 'crate' };
  if (m.wall[to] || s.crates.includes(to)) return { no: 'blocked' };
  if (m.wall[at - d] || s.crates.includes(at - d)) return { no: 'room' };
  const walk = way(m, s.crates, s.pip, at - d);
  if (!walk) return { no: 'way' };
  return { walk, s: { crates: s.crates.map((c) => (c === at ? to : c)), pip: at } };
}
export const start = (m) => ({ crates: m.crates.slice(), pip: m.pip });
// A list of pushes [square, step] from the beginning; null if one of them cannot be.
export function replay(m, moves) {
  let s = start(m);
  for (const q of moves) { if (!Array.isArray(q) || !DIRS(m.w).includes(q[1])) return null; const r = push(m, s, q[0], q[1]); if (!r.s) return null; s = r.s; }
  return s;
}
export const solved = (m, s) => s.crates.every((c) => m.goals.includes(c));

// Squares from where a crate can still get to some place, if it were alone.
export function alive(m) {
  const ok = new Set(m.goals), q = [...m.goals];
  for (const i of q) for (const d of DIRS(m.w)) if (!m.wall[i + d] && !m.wall[i + 2 * d] && !ok.has(i + d)) { ok.add(i + d); q.push(i + d); }
  return ok;
}

// Every state from which it can be done, worked out backwards by pulling. A generator, so that a page can stop for
// breath. Ends with { depth, last, seen }: how many pushes the furthest take, those, and for each state the next one.
export function* explore(m, limit = Infinity) {
  const { w, h, wall, goals } = m, N = w * h, crate = new Uint8Array(N), reach = new Int32Array(N), queue = new Int32Array(N), seen = new Map();
  let mark = 0, ring = [], count = 0;
  const walk = (i) => {
    let n = 0, low = i;
    mark++; queue[n++] = i; reach[i] = mark;
    for (let q = 0; q < n; q++) for (const d of DIRS(w)) { const j = queue[q] + d; if (!wall[j] && !crate[j] && reach[j] !== mark) { reach[j] = mark; queue[n++] = j; if (j < low) low = j; } }
    return low;
  };
  const put = (c, near, from, next) => { const k = String.fromCharCode(...c, near); if (seen.has(k)) return; seen.set(k, from); next.push([c, near, k]); };
  const done = goals.slice().sort((a, b) => a - b);
  for (const g of goals) crate[g] = 1;
  const free = new Set();
  for (let i = 0; i < N; i++) if (!wall[i] && !crate[i]) free.add(walk(i));
  for (const g of goals) crate[g] = 0;
  for (const i of free) put(done, i, null, ring);
  let depth = 0, last = ring;
  while (ring.length) {
    const next = [];
    for (const [c, p, k] of ring) {
      if (++count % 400 === 0) yield;
      for (const i of c) crate[i] = 1;
      walk(p);
      const here = mark, moves = [];
      // Pull crate q towards d: stand on the square beside it, step one further.
      for (let q = 0; q < c.length; q++) for (const d of DIRS(w)) { const a = c[q] + d, b = a + d; if (reach[a] === here && !wall[a] && !crate[a] && !wall[b] && !crate[b]) moves.push([q, a, b]); }
      for (const [q, a, b] of moves) {
        crate[c[q]] = 0; crate[a] = 1;
        const near = walk(b);
        crate[a] = 0; crate[c[q]] = 1;
        put(c.map((v, z) => (z === q ? a : v)).sort((x, y) => x - y), near, k, next);
      }
      for (const i of c) crate[i] = 0;
    }
    if (seen.size > limit) return null;
    if (next.length) { last = next; depth++; }
    ring = next;
  }
  return { depth, last, seen };
}
export function exploreNow(m, limit) { const g = explore(m, limit); for (;;) { const r = g.next(); if (r.done) return r.value; } }
const keyOf = (m, s) => { let low = s.pip; const seen = new Set([s.pip]), q = [s.pip], full = new Set(s.crates); for (const i of q) for (const d of DIRS(m.w)) { const j = i + d; if (!m.wall[j] && !full.has(j) && !seen.has(j)) { seen.add(j); q.push(j); if (j < low) low = j; } } return String.fromCharCode(...s.crates.slice().sort((a, b) => a - b), low); };
export const canDo = (m, seen, s) => seen.has(keyOf(m, s));
// The next push of a shortest way, [square, step]; null when it is done or can no longer be done.
export function nextPush(m, seen, s) {
  const to = seen.get(keyOf(m, s));
  if (!to) return null;
  const then = [...to].slice(0, -1).map((c) => c.charCodeAt(0)), a = s.crates.find((c) => !then.includes(c)), z = then.find((c) => !s.crates.includes(c));
  return [a, z - a];
}
