// The rules and the track maker of "Spoorbaan" (js/puzzle-spoor.js). No DOM, so node can test
// thousands of tracks.
//
// Sides of a square: 0 up, 1 right, 2 down, 3 left. A piece is turned `rot` quarters clockwise:
//   's' straight  joins rot and rot+2
//   'c' curve     joins rot and rot+1
//   'x' crossing  one track over the other; both go straight on, so it is always bolted down
// Other squares: 'shed' (the train waits, leaves through `shedDir`), 'stat' (the station, entered
// through `statDir`) and 'obj' (a tree, a pond …, no track).
//
// On 'meester' and 'grootmeester' the passengers have numbers (`ordered`): `pass` is the order in which they get on.
// 'grootmeester' is no bigger, but full of curves (a straight piece leaves nothing to think about, a curve goes two
// ways), has bridges that belong nowhere (`lure`) and exactly one way through. Which of thousands of tracks it is was
// worked out beforehand: js/puzzle-spoor-tracks.js.
//
// A track is always made in the upright shape (never more columns than rows), so track 12 is the same
// for everybody. A wide screen shows it mirrored over the diagonal (see transpose()).

import { TRACKS } from './puzzle-spoor-tracks.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester', 'grootmeester'];     // the place is part of the seed: only add at the end
export const SCENERY = 6;                       // kinds of things per landscape
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

export function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const neighbour = (p, i, d) => {
  const x = (i % p.cols) + DX[d], y = Math.floor(i / p.cols) + DY[d];
  return x < 0 || y < 0 || x >= p.cols || y >= p.rows ? -1 : y * p.cols + x;
};
const isPiece = (c) => c.t === 's' || c.t === 'c' || c.t === 'x';
// The side where a train that comes in through `side` leaves this piece, or -1.
export function exitOf(t, rot, side) {
  if (t === 'x') return side ^ 2;
  const r = rot & 3;
  if (t === 's') return (side & 1) === (r & 1) ? side ^ 2 : -1;
  return side === r ? (r + 1) & 3 : side === ((r + 1) & 3) ? r : -1;
}
const rotFor = (t, a, b) => (t === 's' ? a & 1 : t === 'x' ? 0 : ((a + 1) & 3) === b ? a : b);

// ---- what is on the rails now ----------------------------------------------------------------
// Follows the track from the shed. `steps` are the pieces the train can reach, `end` says where the
// rails stop: the square and side that would have to take them on. `early` are the passengers (squares)
// the train meets before their turn.
export function follow(p, rots) {
  const steps = [], seen = new Set();
  let i = neighbour(p, p.shed, p.shedDir), side = p.shedDir ^ 2, from = p.shed, out = p.shedDir;
  let reached = false;
  for (;;) {
    if (i < 0) break;
    const c = p.cells[i];
    if (c.t === 'stat') { reached = side === p.statDir; break; }
    if (!isPiece(c)) break;
    const next = exitOf(c.t, rots[i], side);
    const key = i * 4 + side;
    if (next < 0 || seen.has(key)) break;
    seen.add(key);
    seen.add(i * 4 + next);
    steps.push({ i, in: side, out: next });
    from = i; out = next;
    i = neighbour(p, i, next);
    side = next ^ 2;
  }
  const on = new Set(steps.map((s) => s.i));
  const missed = p.pass.filter((q) => !on.has(q));
  let turn = 0;
  const early = [];
  if (p.ordered) for (const s of steps) if (p.pass.includes(s.i)) { if (p.pass[turn] === s.i) turn++; else early.push(s.i); }
  return { steps, reached, missed, early, won: reached && !missed.length && !early.length, end: { from, side: out } };
}

// ---- solving ---------------------------------------------------------------------------------
// Tries every way the pieces can be laid from the shed. `nodes` (how many squares were tried) per
// solution is the measure of how hard a track is: that is what somebody has to puzzle through.
export function solve(p, { budget = 20000, max = 20, everybody = true } = {}) {
  const n = p.cols * p.rows, used = new Uint8Array(n), waits = new Uint8Array(n);
  p.pass.forEach((q, k) => { waits[q] = k + 1; });
  const need = everybody ? p.pass.length : 0, goal = neighbour(p, p.stat, p.statDir);
  const seen = new Uint32Array(n), queue = new Int16Array(n);
  let stamp = 0, nodes = 0, got = 0, shortest = 1e9, done = false;
  const found = [];

  // Can the station (and everybody still waiting) still be reached over unused squares?
  function open(start) {
    stamp++;
    let head = 0, tail = 0, people = 0, station = false;
    seen[start] = stamp;
    queue[tail++] = start;
    while (head < tail) {
      const i = queue[head++];
      if (i === goal) station = true;
      if (waits[i] && !used[i]) people++;
      for (let d = 0; d < 4; d++) {
        const j = neighbour(p, i, d);
        if (j < 0 || seen[j] === stamp || used[j] === 3 || !isPiece(p.cells[j])) continue;
        seen[j] = stamp;
        queue[tail++] = j;
      }
    }
    return station && (!need || people >= need - got);
  }

  function walk(i, side, len) {
    if (done || i < 0) return;
    const c = p.cells[i];
    if (c.t === 'stat') {
      if (side === p.statDir && got >= need) {
        found.push(len);
        shortest = Math.min(shortest, len);
        if (found.length >= max) done = true;
      }
      return;
    }
    if (!isPiece(c)) return;
    const axis = c.t === 'x' ? 1 << (side & 1) : 3;
    if (used[i] & axis) return;
    if (p.ordered && need && waits[i] && !used[i] && waits[i] !== got + 1) return;        // not their turn yet
    if (++nodes > budget) { done = true; return; }
    const fresh = !used[i];
    used[i] |= axis;
    if (fresh && waits[i] && need) got++;
    if (c.t === 'c' && !c.fixed) {
      for (const out of [(side + 1) & 3, (side + 3) & 3]) {
        const j = neighbour(p, i, out);
        if (j >= 0 && (p.cells[j].t === 'stat' || (used[j] !== 3 && isPiece(p.cells[j]) && open(j)))) walk(j, out ^ 2, len + 1);
      }
    } else {
      const out = c.fixed ? exitOf(c.t, c.sol, side) : side ^ 2;
      if (out >= 0) walk(neighbour(p, i, out), out ^ 2, len + 1);
    }
    used[i] &= ~axis;
    if (fresh && waits[i] && need) got--;
  }

  walk(neighbour(p, p.shed, p.shedDir), p.shedDir ^ 2, 0);
  return { nodes, solutions: found.length, shortest: found.length ? shortest : 0, hardness: nodes / Math.max(1, found.length) };
}

// ---- making a track --------------------------------------------------------------------------
// How big and how crowded track n of a level is.
export function recipe(level, n) {
  const p = Math.min(1, (n - 1) / 60);              // 0 at the first track, 1 from track 61 on
  if (level === 'makkelijk') {
    const [cols, rows] = n <= 8 ? [4, 4] : n <= 24 ? [4, 5] : [5, 5];
    const cells = cols * rows;
    return {
      cols, rows, length: Math.round(cells * (0.42 + 0.16 * p)), pass: 0, cross: 0,
      extra: Math.min(3, Math.floor((n - 1) / 8)), fixed: 0, wrong: 2 + Math.floor((n - 1) / 2), pool: 3, from: 0, to: 0.6,
    };
  }
  if (level === 'normaal') {
    const [cols, rows] = n <= 6 ? [5, 5] : n <= 20 ? [5, 6] : [6, 6];
    const cells = cols * rows;
    return {
      cols, rows, length: Math.round(cells * (0.46 + 0.1 * p)), pass: n <= 5 ? 1 : 2, cross: n > 14 && n % 3 === 0 ? 1 : 0,
      extra: 0.5 + 0.35 * p, fixed: n > 10 ? 1 : 0, wrong: 99, pool: 6, from: 0.25, to: 0.85,
    };
  }
  if (level === 'meester') {
    const [cols, rows] = n <= 4 ? [7, 9] : n <= 14 ? [8, 9] : [8, 10];
    return {
      cols, rows, length: Math.round(cols * rows * (0.48 + 0.06 * p)), pass: n <= 4 ? 4 : n <= 30 ? 5 : 6, ordered: true,
      cross: n <= 4 ? 2 : n <= 30 ? 3 : 4, extra: 0.95 + 0.05 * p, fixed: n <= 14 ? 2 : 1, wrong: 99, budget: 9000, pool: 40, from: 0.8, to: 1,
    };
  }
  if (level === 'grootmeester') {
    return {
      cols: 8, rows: 10, length: 43, pass: [4, 5, 3, 4, 6][n % 5], ordered: true, cross: [2, 1, 2, 3][n % 4], lure: [2, 3, 4][n % 3],
      extra: 1, fixed: 1, wrong: 99, ahead: 0.1, toX: 0.45, flat: 0.15, budget: 9000, pool: 60, from: 1, to: 1,
    };
  }
  const [cols, rows] = n <= 8 ? [6, 7] : n <= 20 ? [7, 7] : [7, 8];
  const cells = cols * rows;
  return {
    cols, rows, length: Math.round(cells * (0.5 + 0.08 * p)), pass: n <= 10 ? 3 : n <= 30 ? 4 : 5,
    cross: n <= 3 ? 1 : n <= 25 ? 2 : 3, extra: 0.92 + 0.08 * p, fixed: 3 + Math.round(2 * p), wrong: 99, pool: 40, from: 0.8, to: 1,
  };
}

// A self-avoiding walk from the edge of the board; it may cross itself at right angles over a
// straight stretch. Returns the squares it goes through (without the shed), or null.
function walkRoute(r, R, cross) {
  const { cols, rows, length } = r, p = { cols, rows }, n = cols * rows;
  const edge = [];
  for (let i = 0; i < n; i++) {
    const x = i % cols, y = Math.floor(i / cols);
    if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) edge.push(i);
  }
  const shed = edge[Math.floor(R() * edge.length)];
  const inward = [0, 1, 2, 3].filter((d) => neighbour(p, shed, d) >= 0);
  const shedDir = inward[Math.floor(R() * inward.length)];
  const used = new Array(n).fill(null);        // per square: the step that lies there
  used[shed] = { shed: true };
  const path = [];
  let budget = 600, crossings = 0;
  function go(i, side) {
    if (--budget < 0 || i < 0) return false;
    const there = used[i];
    if (there) {
      // Over a straight piece of our own track.
      if (crossings >= cross || there.shed || there.x || there.in === undefined || there.out !== (there.in ^ 2) || (there.in & 1) === (side & 1)) return false;
      there.x = true;
      crossings++;
      path.push({ i, in: side, out: side ^ 2, second: true });
      if (go(neighbour(p, i, side ^ 2), side)) return true;
      path.pop();
      crossings--;
      there.x = false;
      return false;
    }
    const step = { i, in: side };
    used[i] = step;
    path.push(step);
    if (path.length >= length && crossings >= cross) {
      const d = Math.abs((i % cols) - (shed % cols)) + Math.abs(Math.floor(i / cols) - Math.floor(shed / cols));
      if (d >= Math.floor((cols + rows) / 4)) return true;
    }
    if (path.length < length + 6) {
      const order = [(side + 1) & 3, (side + 3) & 3];
      if (R() < 0.5) order.reverse();
      order.splice(R() < (cross > crossings ? r.toX ?? 0.65 : r.ahead ?? 0.34) ? 0 : R() < 0.5 ? 1 : 2, 0, side ^ 2);
      for (const out of order) {
        step.out = out;
        if (go(neighbour(p, i, out), out ^ 2)) return true;
      }
    }
    path.pop();
    used[i] = null;
    return false;
  }
  if (!go(neighbour(p, shed, shedDir), shedDir ^ 2)) return null;
  const xs = path.map((s) => s.i % cols), ys = path.map((s) => Math.floor(s.i / cols));
  xs.push(shed % cols); ys.push(Math.floor(shed / cols));
  if (Math.max(...xs) - Math.min(...xs) + 1 < cols - 1 || Math.max(...ys) - Math.min(...ys) + 1 < rows - 1) return null;
  return { shed, shedDir, path };
}

function build(level, n, R) {
  const r = recipe(level, n);
  let w = null;
  // A crossing asks for luck: after many tries one fewer is good enough.
  for (let t = 0; !w; t++) w = walkRoute(r, R, Math.max(0, r.cross - Math.floor(t / 40)));
  const { cols, rows } = r, size = cols * rows;
  const last = w.path.pop();
  const route = w.path;
  const cells = Array.from({ length: size }, () => null);
  cells[w.shed] = { t: 'shed' };
  cells[last.i] = { t: 'stat' };
  for (const s of route) {
    if (s.second) { cells[s.i] = { t: 'x', sol: 0, fixed: true }; continue; }
    const t = s.out === (s.in ^ 2) ? 's' : 'c';
    cells[s.i] = { t, sol: rotFor(t, s.in, s.out), fixed: false };
  }
  // Passengers: spread along the route, one in every stretch of it.
  const stops = route.filter((s) => cells[s.i].t !== 'x').map((s) => s.i);
  const pass = [];
  for (let k = 0; k < r.pass; k++) {
    const a = 1 + Math.floor((k * (stops.length - 1)) / r.pass), b = 1 + Math.floor(((k + 1) * (stops.length - 1)) / r.pass);
    pass.push(stops[Math.min(stops.length - 1, a + Math.floor(R() * Math.max(1, b - a)))]);
  }
  // The rest of the board: pieces that belong nowhere, and things that stand in the way.
  const free = [];
  for (let i = 0; i < size; i++) if (!cells[i]) free.push(i);
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
  const extras = level !== 'makkelijk' ? Math.round(free.length * r.extra) : Math.min(free.length, r.extra);
  // Bridges that belong nowhere, never on the edge: a real one cannot be there, so everybody would see it.
  const inside = (i) => [0, 1, 2, 3].every((d) => neighbour(r, i, d) >= 0);
  const lures = r.lure ? free.filter(inside).slice(0, r.lure) : [], lure = lures.length;
  if (lure) free.splice(0, free.length, ...lures, ...free.filter((i) => !lures.includes(i)));
  let thing = Math.floor(R() * SCENERY);            // each kind in turn: no row of six crabs
  free.forEach((i, k) => {
    if (k < lure) cells[i] = { t: 'x', sol: 0, fixed: true };
    else if (k < extras) {
      const t = R() < (r.flat ?? 0.38) ? 's' : 'c';
      cells[i] = { t, sol: Math.floor(R() * 4), fixed: false };
    } else cells[i] = { t: 'obj', o: thing++ % SCENERY };
  });
  // Bolted pieces: some of the route (in their right place) and some that only look inviting.
  const loose = [...new Set(route.map((s) => s.i))].filter((i) => cells[i].t !== 'x');
  const spare = free.slice(lure, extras);
  for (let k = 0; k < r.fixed; k++) {
    const list = k % 2 && spare.length ? spare : loose;
    const i = list[Math.floor(R() * list.length)];
    cells[i].fixed = true;
  }
  return {
    level, n, cols, rows, cells, shed: w.shed, shedDir: w.shedDir, stat: last.i, statDir: last.in, pass, ordered: !!r.ordered,
    route: route.map((s) => ({ i: s.i, in: s.in, out: s.out })), recipe: r,
  };
}

// Turns the loose pieces: `wrong` of the route's pieces end up wrong, the others are left right.
function scramble(p, R) {
  const rots = p.cells.map((c) => (isPiece(c) ? c.sol : 0));
  const onRoute = new Set(p.route.map((s) => s.i));
  p.cells.forEach((c, i) => { if (isPiece(c) && !c.fixed && !onRoute.has(i)) rots[i] = Math.floor(R() * 4); });
  const loose = [...new Set(p.route.map((s) => s.i))].filter((i) => !p.cells[i].fixed);
  for (let i = loose.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [loose[i], loose[j]] = [loose[j], loose[i]]; }
  const turn = (i) => { const c = p.cells[i]; rots[i] = (c.sol + (c.t === 's' ? 1 : 1 + Math.floor(R() * 3))) & 3; };
  loose.slice(0, p.recipe.wrong).forEach(turn);
  // Never solved already, and the train does not start with most of the way behind it. (Bolted
  // pieces do not count: they cannot be turned away.)
  const most = p.level === 'makkelijk' ? Math.ceil(p.route.length / 2) : 2;
  for (;;) {
    const f = follow(p, rots);
    const turnable = f.steps.filter((q) => !p.cells[q.i].fixed && p.cells[q.i].t !== 'x');
    if (!f.reached && turnable.length <= most) return rots;
    const q = turnable[Math.min(most, turnable.length - 1)];
    rots[q ? q.i : loose[0]] += 1;
  }
}

// The same track from the other end: some people start at the station.
export const reverse = (p) => ({
  ...p, shed: p.stat, shedDir: p.statDir, stat: p.shed, statDir: p.shedDir, pass: p.pass.slice().reverse(),
  cells: p.cells.map((c) => (c.t === 'stat' ? { ...c, t: 'shed' } : c.t === 'shed' ? { ...c, t: 'stat' } : c)),
});
// How much there is to try for who picks the best end to start, or 0 when there is more than one way through.
export function thinking(p, budget = 60000) {
  const a = solve(p, { budget, max: 2 });
  return a.solutions !== 1 || a.nodes > budget ? 0 : Math.min(a.nodes, solve(reverse(p), { budget, max: 2 }).nodes);
}
// Candidate k for track n of 'grootmeester' (tools/spoor-make.mjs chooses, TRACKS holds what it chose).
export function candidate(n, k) {
  const R = rng((LEVELS.indexOf('grootmeester') + 1) * 1000003 + n * 7919 + Math.imul(k, 104729));
  const p = build('grootmeester', n, R);
  return { p, R };
}

// Track n of a level. Of a handful of candidates the easier or harder one is taken, by how far
// along the level you are.
export function makeTrack(level, n) {
  if (level === 'grootmeester' && TRACKS[n - 1]) {
    const { p, R } = candidate(n, TRACKS[n - 1]);
    p.start = scramble(p, R);
    return p;
  }
  const seed = (LEVELS.indexOf(level) + 1) * 1000003 + n * 7919;
  const R = rng(seed), r = recipe(level, n);
  const all = [];
  for (let k = 0; k < r.pool; k++) {
    const p = build(level, n, R);
    all.push({ p, k, h: solve(p, { budget: r.budget || 3000 }).hardness });
  }
  all.sort((a, b) => a.h - b.h || a.k - b.k);
  const q = r.from + (r.to - r.from) * Math.min(1, (n - 1) / 40);
  const best = all[Math.round(q * (all.length - 1))].p;
  best.start = scramble(best, R);
  return best;
}

// The same track mirrored over the diagonal, for a screen that is wider than it is high.
export function transpose(p) {
  const at = (i) => (i % p.cols) * p.rows + Math.floor(i / p.cols);
  const turn = (t, r) => (t === 's' ? (3 - r) & 3 : t === 'c' ? (2 - r) & 3 : 0);
  const cells = new Array(p.cells.length), start = new Array(p.cells.length);
  p.cells.forEach((c, i) => {
    cells[at(i)] = 'sol' in c ? { ...c, sol: turn(c.t, c.sol) } : { ...c };
    start[at(i)] = turn(c.t, p.start[i] & 3);
  });
  return {
    ...p, cols: p.rows, rows: p.cols, cells, start, shed: at(p.shed), shedDir: 3 - p.shedDir, stat: at(p.stat), statDir: 3 - p.statDir,
    pass: p.pass.map(at), route: p.route.map((s) => ({ i: at(s.i), in: 3 - s.in, out: 3 - s.out })),
  };
}

// The first piece along the route that does not lie right, and how to lay it.
export function hintFor(p, rots) {
  for (const s of p.route) {
    const c = p.cells[s.i];
    if (!c.fixed && exitOf(c.t, rots[s.i], s.in) !== s.out) return { i: s.i, rot: c.sol };
  }
  return null;
}
