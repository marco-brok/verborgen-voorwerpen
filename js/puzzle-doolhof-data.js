// "Pips doolhof": the mazes themselves. Pure logic without DOM: the same number always gives the same maze.
//
// A maze is a grid of cells with hedges between them. `open[cell]` has a bit per side without a hedge
// (1 up, 2 right, 4 down, 8 left). Everything that lies in it is a cell number:
//   things   shiny things, all needed before the nest opens
//   keys     { cell, sign }  each opens the gate with the same sign
//   gates    { a, b, sign }  stands on the open side between two cells
//   hops     { from, to }    a fallen trunk on a hedge line: you can jump it one way only
//   tunnels  [a, b]          walking into one mouth brings you out of the other
//
// Why nobody can ever be locked in: the hedges are grown as a tree, and a hop is only laid between two cells
// that can also walk to each other (no gate and no tunnel between them). Keys are never used up and a gate
// never shuts, so every step can be taken back, a hop by walking round. tools/doolhof-check.mjs proves it for
// thousands of mazes by searching every state.

export const UP = 0, RIGHT = 1, DOWN = 2, LEFT = 3;
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const LEVELS = ['makkelijk', 'normaal', 'moeilijk'];
export const SIGNS = 3;          // round red, square blue, three-cornered yellow
export const THEMES = ['lente', 'herfst', 'winter', 'strand', 'nacht'];
export const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];
export const STYLES = ['gangen', 'takjes', 'vijver', 'mix'];

// The first mazes of Moeilijk bring in one new thing at a time: [gates, hops, tunnel pairs].
const INTRO = [[1, 0, 0], [1, 0, 0], [0, 2, 0], [1, 2, 0], [0, 0, 1], [1, 0, 1], [2, 2, 0], [1, 2, 1], [2, 2, 1], [3, 3, 1]];

export function rng(a) {                      // mulberry32
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mixSeed = (a, b, c) => (Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 7, 0x85ebca6b) ^ Math.imul(c + 13, 0xc2b2ae35)) >>> 0;
const pick = (r, list) => list[Math.floor(r() * list.length)];

// What maze n of a level is made of.
export function recipe(level, n) {
  const r = rng(mixSeed(LEVELS.indexOf(level), n, 99));
  const ladder = (steps) => steps.find(([upTo]) => n <= upTo).slice(1);
  let size, things, gates = 0, hops = 0, tunnels = 0;
  if (level === 'makkelijk') {
    size = ladder([[5, 5, 6], [12, 6, 6], [24, 6, 7], [45, 7, 7], [Infinity, 7, 8]]);
    things = n <= 3 ? 1 : n <= 9 ? 2 : 1 + Math.floor(r() * 2) + (n > 30 ? 1 : Math.floor(r() * 2));
  } else if (level === 'normaal') {
    size = ladder([[5, 8, 11], [12, 9, 11], [60, 9, 12], [Infinity, 10, 13]]);
    things = n <= 5 ? 3 : n <= 20 ? 4 : n <= 60 ? 4 + Math.floor(r() * 2) : 5;
  } else {
    size = ladder([[4, 11, 15], [10, 12, 16], [24, 12, 17], [Infinity, 13, 18]]);
    things = n <= 2 ? 3 : n <= 10 ? 4 : n <= 40 ? 4 + Math.floor(r() * 2) : 5;
    [gates, hops, tunnels] = n <= INTRO.length ? INTRO[n - 1] : [
      1 + Math.floor(r() * 2) + (n > 25 && r() < 0.6 ? 1 : 0),
      2 + Math.floor(r() * 2) + (n > 60 ? 1 : 0),
      n % 3 === 0 ? 0 : n > 30 && r() < 0.35 ? 2 : 1,
    ];
  }
  // Neighbouring numbers are never made the same way, and the levels do not run in step.
  const style = STYLES[(n + LEVELS.indexOf(level)) % STYLES.length];
  return { cols: size[0], rows: size[1], things, gates, hops, tunnels, style };
}

// ---- moving ----------------------------------------------------------------------------------------
// Everything the rules need, laid out for fast searching.
export function index(m) {
  const n = m.cols * m.rows;
  const gateAt = new Map(), hopAt = new Map(), keyAt = new Int8Array(n).fill(-1), thingAt = new Int8Array(n).fill(-1), mouth = new Int16Array(n).fill(-1);
  for (const g of m.gates) { gateAt.set(g.a * n + g.b, g.sign); gateAt.set(g.b * n + g.a, g.sign); }
  for (const h of m.hops) hopAt.set(h.from * n + h.to, true);
  for (const k of m.keys) keyAt[k.cell] = k.sign;
  m.things.forEach((c, i) => { thingAt[c] = i; });
  for (const [a, b] of m.tunnels) { mouth[a] = b; mouth[b] = a; }
  return { n, gateAt, hopAt, keyAt, thingAt, mouth, all: (1 << m.things.length) - 1 };
}

export function neighbour(m, cell, dir) {
  const x = cell % m.cols + DX[dir], y = Math.floor(cell / m.cols) + DY[dir];
  return x < 0 || y < 0 || x >= m.cols || y >= m.rows ? -1 : y * m.cols + x;
}

// One step from `cell` in direction `dir` with the keys (bits by sign) and things (bits by number) in hand.
// Returns { to, over, via } (over: the cell walked into, which differs from `to` in a tunnel), or
// { stop: 'hedge' | 'gate' | 'nest', sign } when it cannot be done.
export function step(m, ix, cell, dir, keys, got) {
  const over = neighbour(m, cell, dir);
  if (over < 0 || m.pond[over]) return { stop: 'hedge' };
  let via = 'walk';
  if (!(m.open[cell] & (1 << dir))) {
    if (!ix.hopAt.has(cell * ix.n + over)) return { stop: 'hedge' };
    via = 'hop';
  } else {
    const sign = ix.gateAt.get(cell * ix.n + over);
    if (sign !== undefined && !(keys & (1 << sign))) return { stop: 'gate', sign };
  }
  if (over === m.nest && got !== ix.all) return { stop: 'nest' };
  const other = ix.mouth[over];
  return other >= 0 ? { to: other, over, via: 'tunnel' } : { to: over, over, via };
}

// What is picked up in a cell.
export function take(ix, cell, keys, got) {
  return [ix.keyAt[cell] >= 0 ? keys | (1 << ix.keyAt[cell]) : keys, ix.thingAt[cell] >= 0 ? got | (1 << ix.thingAt[cell]) : got];
}

// Breadth first over (cell, keys, things). Returns the way to the first state that `done` accepts, as a list of
// { cell, over, via } steps, or null.
export function search(m, ix, from, done) {
  const kb = SIGNS, tb = m.things.length, size = ix.n << (kb + tb);
  const id = (c, k, g) => (((c << kb) | k) << tb) | g;
  const prev = new Int32Array(size).fill(-1), how = new Int32Array(size), queue = new Int32Array(size);
  const start = id(from.cell, from.keys, from.got);
  prev[start] = start;
  queue[0] = start;
  for (let head = 0, tail = 1; head < tail; head++) {
    const s = queue[head];
    const cell = s >> (kb + tb), keys = (s >> tb) & ((1 << kb) - 1), got = s & ((1 << tb) - 1);
    if (done(cell, keys, got)) {
      const path = [];
      for (let t = s; t !== start; t = prev[t]) path.push({ cell: t >> (kb + tb), over: how[t] >> 2, via: ['walk', 'hop', 'tunnel'][how[t] & 3] });
      return path.reverse();
    }
    for (let d = 0; d < 4; d++) {
      const q = step(m, ix, cell, d, keys, got);
      if (q.stop) continue;
      const [k2, g2] = take(ix, q.to, keys, got), t = id(q.to, k2, g2);
      if (prev[t] >= 0) continue;
      prev[t] = s;
      how[t] = (q.over << 2) | (q.via === 'walk' ? 0 : q.via === 'hop' ? 1 : 2);
      queue[tail++] = t;
    }
  }
  return null;
}

export const startState = (m) => ({ cell: m.start, keys: 0, got: 0 });
export const wayHome = (m, ix, from = startState(m)) => search(m, ix, from, (c) => c === m.nest);

// The way to the nearest thing still needed (a shiny thing, or a key not yet in hand), else to the nest.
export function wayToNext(m, ix, from) {
  const wanted = search(m, ix, from, (c, k, g) => g !== from.got || k !== from.keys);
  return wanted || wayHome(m, ix, from);
}

export function deadEnds(m) {
  let count = 0;
  for (let c = 0; c < m.cols * m.rows; c++) {
    const b = m.open[c];
    if (!m.pond[c] && c !== m.start && c !== m.nest && b && !(b & (b - 1))) count++;
  }
  return count;
}

// ---- growing ---------------------------------------------------------------------------------------
function join(m, a, b) {
  const dir = b === a - m.cols ? UP : b === a + m.cols ? DOWN : b === a + 1 ? RIGHT : LEFT;
  m.open[a] |= 1 << dir;
  m.open[b] |= 1 << ((dir + 2) % 4);
}
function cut(m, a, b) {
  for (let d = 0; d < 4; d++) if (neighbour(m, a, d) === b) m.open[a] &= ~(1 << d);
  for (let d = 0; d < 4; d++) if (neighbour(m, b, d) === a) m.open[b] &= ~(1 << d);
}
const around = (m, c) => [0, 1, 2, 3].map((d) => neighbour(m, c, d)).filter((q) => q >= 0 && !m.pond[q]);
const linked = (m, c) => [0, 1, 2, 3].filter((d) => m.open[c] & (1 << d)).map((d) => neighbour(m, c, d));

// A pond in the middle with a path most of the way round it.
function dig(m, r) {
  const { cols, rows } = m;
  const w = cols >= 9 ? 2 + Math.floor(r() * 2) : cols >= 7 ? 2 : 1, h = rows >= 11 ? 2 + Math.floor(r() * 2) : 2;
  const x0 = 1 + Math.floor((cols - w - 2) / 2 + r() * 0.99), y0 = 2 + Math.floor(r() * Math.max(1, rows - h - 3));
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) m.pond[y * cols + x] = 1;
  const ring = [];
  for (let x = x0 - 1; x <= x0 + w; x++) ring.push([x, y0 - 1]);
  for (let y = y0; y <= y0 + h; y++) ring.push([x0 + w, y]);
  for (let x = x0 + w - 1; x >= x0 - 1; x--) ring.push([x, y0 + h]);
  for (let y = y0 + h - 1; y >= y0; y--) ring.push([x0 - 1, y]);
  const cells = ring.map(([x, y]) => y * cols + x);
  const gap = Math.floor(r() * cells.length);          // one hedge stays, so there is only one way between two places
  for (let i = 1; i < cells.length; i++) join(m, cells[(gap + i - 1) % cells.length], cells[(gap + i) % cells.length]);
  return cells;
}

// "Growing tree": from the cells reached so far one is taken (the newest makes long winding paths, any one
// makes many short branches) and a path is cut to a neighbour that has none yet.
function grow(m, r, style) {
  const newest = { gangen: 1, takjes: 0.08, vijver: 0.7, mix: 0.55 }[style];
  const straight = style === 'gangen' ? 0.55 : 0.2;
  const seen = new Uint8Array(m.cols * m.rows), active = [], cameBy = [];
  const add = (c, d) => { seen[c] = 1; cameBy[c] = d; active.push(c); };
  if (style === 'vijver') for (const c of dig(m, r)) add(c, -1);
  else add(Math.floor(r() * m.cols * m.rows), -1);
  while (active.length) {
    const i = r() < newest ? active.length - 1 : Math.floor(r() * active.length);
    const c = active[i], free = around(m, c).filter((q) => !seen[q]);
    if (!free.length) { active.splice(i, 1); continue; }
    const on = cameBy[c] >= 0 ? neighbour(m, c, cameBy[c]) : -1;
    const to = free.includes(on) && r() < straight ? on : pick(r, free);
    join(m, c, to);
    add(to, [0, 1, 2, 3].find((d) => neighbour(m, c, d) === to));
  }
}

// Steps from the nearest of `from`, never through a hedge; `wall` adds sides that count as one.
function flood(m, from, wall = () => false) {
  const dist = new Int32Array(m.cols * m.rows).fill(-1), prev = new Int32Array(m.cols * m.rows).fill(-1), queue = [...from];
  for (const c of from) dist[c] = 0;
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i];
    for (const q of linked(m, c)) {
      if (dist[q] >= 0 || wall(c, q)) continue;
      dist[q] = dist[c] + 1;
      prev[q] = c;
      queue.push(q);
    }
  }
  return { dist, prev, cells: queue };
}
const farthest = (f) => f.cells[f.cells.length - 1];
function pathTo(f, c) {
  const out = [];
  for (let q = c; q >= 0; q = f.prev[q]) out.push(q);
  return out.reverse();
}

function attempt(level, n, k) {
  const rec = recipe(level, n), r = rng(mixSeed(LEVELS.indexOf(level), n, k));
  const { cols, rows, style } = rec, size = cols * rows;
  const m = { level, n, cols, rows, style, open: new Uint8Array(size), pond: new Uint8Array(size), start: 0, nest: 0, things: [], keys: [], gates: [], hops: [], tunnels: [] };
  grow(m, r, style);
  // Pip starts at one end of the longest way and the nest is at the other.
  const all = [...Array(size).keys()].filter((c) => !m.pond[c]);
  let a = farthest(flood(m, [pick(r, all)])), b = farthest(flood(m, [a]));
  if (r() < 0.5) [a, b] = [b, a];
  m.start = a;
  m.nest = b;
  const taken = new Set([a, b]);
  const leaf = (c) => linked(m, c).length === 1;
  const far = (cells, dist) => cells.reduce((best, c) => (best === null || dist[c] > dist[best] ? c : best), null);
  const tunnelWall = new Set();          // sides cut for a tunnel
  const side = (p, q) => Math.min(p, q) * size + Math.max(p, q);

  // Tunnels: a hedge is put across the way, and a pair of holes is the only way from one half to the other.
  // A second pair does the same again in the half behind the first.
  for (let t = 0; t < rec.tunnels; t++) {
    const origin = t && m.tunnels.length ? m.tunnels[0][1] : m.start;
    const way = pathTo(flood(m, [origin]), m.nest);
    const spots = [];
    for (let i = 2; i < way.length - 3; i++) spots.push(i);
    let done = false;
    while (spots.length && !done) {
      const i = spots.splice(Math.floor(r() * spots.length), 1)[0];
      const p = way[i], q = way[i + 1];
      if (taken.has(p) || taken.has(q)) continue;
      cut(m, p, q);
      const near = flood(m, [origin]), beyond = flood(m, [q]);
      const ends = (f, not) => f.cells.filter((c) => leaf(c) && !taken.has(c) && c !== not && c !== origin);
      const inNear = far(ends(near, p === origin ? -1 : q), flood(m, [p]).dist), inBeyond = far(ends(beyond, q), beyond.dist);
      if (inNear !== null && inBeyond !== null && beyond.cells.length >= (t ? 5 : 8) && near.cells.length >= (t ? 5 : 8)) {
        m.tunnels.push([inNear, inBeyond]);
        taken.add(inNear).add(inBeyond);
        tunnelWall.add(side(p, q));
        done = true;
      } else join(m, p, q);
    }
  }
  const mouth = new Map();
  for (const [p, q] of m.tunnels) { mouth.set(p, q); mouth.set(q, p); }
  // Everywhere that can be reached from the start when the gates in `shut` are closed.
  const reach = (shut) => {
    const dist = new Int32Array(size).fill(-1), queue = [m.start], prev = new Int32Array(size).fill(-1);
    dist[m.start] = 0;
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i];
      for (let q of linked(m, c)) {
        if (shut.has(side(c, q))) continue;
        q = mouth.get(q) ?? q;
        if (dist[q] >= 0) continue;
        dist[q] = dist[c] + 1;
        prev[q] = c;
        queue.push(q);
      }
    }
    return { dist, prev, cells: queue };
  };

  // Gates stand on the way to the nest, each key lies in the part before its gate (and after the gate before).
  if (rec.gates) {
    const signs = [0, 1, 2].sort(() => r() - 0.5);
    const way = [...pathTo(reach(new Set()), m.nest)];
    const steps = [];
    for (let i = 1; i < way.length - 2; i++) {
      const p = way[i], q = way[i + 1];
      if (linked(m, p).includes(q) && !mouth.has(p) && !mouth.has(q) && p !== m.start) steps.push(i);
    }
    let from = 0;
    const shut = new Set(), places = [];
    for (let g = 0; g < rec.gates && steps.length; g++) {
      const aim = way.length * (g + 0.6 + r() * 0.5) / (rec.gates + 0.4);
      const i = steps.filter((s) => s > from + 2).sort((x, y) => Math.abs(x - aim) - Math.abs(y - aim))[0];
      if (i === undefined) break;
      from = i;
      places.push([way[i], way[i + 1]]);
      shut.add(side(way[i], way[i + 1]));
    }
    let before = new Set();
    places.forEach(([p, q], g) => {
      const open = reach(new Set(places.slice(g).map(([x, y]) => side(x, y))));
      const onWay = new Set(way);
      const off = flood(m, way).dist;
      const spots = open.cells.filter((c) => !before.has(c) && !taken.has(c) && !mouth.has(c) && c !== p && c !== q && !onWay.has(c));
      const ends = spots.filter(leaf);
      const any = open.cells.filter((c) => !before.has(c) && !taken.has(c) && c !== p && c !== q);
      const list = (ends.length ? ends : spots.length ? spots : any).sort((x, y) => off[y] - off[x] || open.dist[y] - open.dist[x]);
      before = new Set(open.cells);
      if (!list.length) return;
      const cell = list[Math.floor(r() * Math.min(3, list.length))];
      taken.add(cell);
      m.keys.push({ cell, sign: signs[g] });
      m.gates.push({ a: p, b: q, sign: signs[g] });
    });
  }

  // Shiny things, in dead ends, far from one another.
  const whole = reach(new Set()).cells;
  const marks = [m.start, m.nest, ...m.keys.map((q) => q.cell)];
  const nearest = () => {
    const dist = new Int32Array(size).fill(1e6), queue = [...marks];
    for (const c of marks) dist[c] = 0;
    for (let i = 0; i < queue.length; i++) for (let q of linked(m, queue[i])) { q = mouth.get(q) ?? q; if (dist[q] > dist[queue[i]] + 1) { dist[q] = dist[queue[i]] + 1; queue.push(q); } }
    return dist;
  };
  const behind = m.gates.length || m.tunnels.length ? reach(new Set(m.gates.map((g) => side(g.a, g.b)))) : null;
  for (let t = 0; t < rec.things; t++) {
    const free = whole.filter((c) => !taken.has(c));
    let list = free.filter(leaf);
    if (!list.length) list = free;
    // The first one lies behind the last gate, so the keys are really needed.
    if (!t && m.gates.length) { const deep = list.filter((c) => behind.dist[c] < 0); if (deep.length) list = deep; }
    const dist = nearest();
    list.sort((x, y) => dist[y] - dist[x]);
    const cell = list[Math.floor(r() * Math.min(level === 'makkelijk' ? 4 : 3, list.length))];
    taken.add(cell);
    marks.push(cell);
    m.things.push(cell);
  }

  // Fallen trunks: a short cut in one direction across a hedge, between places far apart on foot.
  if (rec.hops) {
    const wall = (p, q) => tunnelWall.has(side(p, q)) || m.gates.some((g) => side(g.a, g.b) === side(p, q));
    const home = flood(m, [m.nest]).dist;
    const lines = [];
    for (const c of all) for (const d of [RIGHT, DOWN]) {
      const q = neighbour(m, c, d);
      if (q >= 0 && !m.pond[q] && !(m.open[c] & (1 << d))) lines.push([c, q]);
    }
    const used = new Set();
    while (m.hops.length < rec.hops && lines.length) {
      let [p, q] = lines.splice(Math.floor(r() * lines.length), 1)[0];
      if ([p, q].some((c) => used.has(c) || c === m.start || c === m.nest || mouth.has(c))) continue;
      const d = flood(m, [p], wall).dist[q];      // walking distance without gates or holes; -1: not at all
      if (d < 9) continue;
      if ((home[q] > home[p]) === (r() < 0.6)) [p, q] = [q, p];
      m.hops.push({ from: p, to: q });
      for (const c of [p, q, ...around(m, p), ...around(m, q)]) used.add(c);
    }
  }
  return m;
}

const CANDIDATES = 8;
// Maze n: a few are grown and the higher the number, the longer and branchier the one that is kept.
export function makeMaze(level, n) {
  const made = [];
  for (let k = 0; k < CANDIDATES; k++) {
    const m = attempt(level, n, k), way = wayHome(m, index(m));
    m.shortest = way.length;
    made.push({ m, value: m.shortest + 2 * deadEnds(m) + 60 * (m.gates.length + m.tunnels.length + m.hops.length) });
  }
  made.sort((x, y) => x.value - y.value);
  const rise = Math.min(1, Math.log(n) / Math.log(300));
  const at = Math.round(rise * (CANDIDATES - 2)) + (mixSeed(n, 3, 5) % 2);
  return made[at].m;
}

// The same maze mirrored along its diagonal, for a wide screen.
export function transpose(m) {
  const t = (c) => (c % m.cols) * m.rows + Math.floor(c / m.cols);
  const size = m.cols * m.rows, open = new Uint8Array(size), pond = new Uint8Array(size);
  for (let c = 0; c < size; c++) {
    const b = m.open[c];
    open[t(c)] = ((b & 1) << 3) | ((b & 8) >> 3) | ((b & 2) << 1) | ((b & 4) >> 1);
    pond[t(c)] = m.pond[c];
  }
  return {
    ...m, cols: m.rows, rows: m.cols, open, pond, start: t(m.start), nest: t(m.nest), things: m.things.map(t),
    keys: m.keys.map((k) => ({ cell: t(k.cell), sign: k.sign })),
    gates: m.gates.map((g) => ({ a: t(g.a), b: t(g.b), sign: g.sign })),
    hops: m.hops.map((h) => ({ from: t(h.from), to: t(h.to) })),
    tunnels: m.tunnels.map(([a, b]) => [t(a), t(b)]),
  };
}

// Three stars, less with hints, and one less for walking more than the given times the shortest way.
export function starsFor(level, hints, steps, shortest) {
  const long = steps > shortest * { makkelijk: 3, normaal: 2.4, moeilijk: 2.2 }[level];
  const lamp = level === 'makkelijk' ? (hints >= 4 ? 2 : hints >= 2 ? 1 : 0) : hints >= 3 ? 2 : hints ? 1 : 0;
  return Math.max(1, 3 - lamp - (long ? 1 : 0));
}
