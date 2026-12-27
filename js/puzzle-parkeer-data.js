// "Parkeerplaats": the rules and the car parks, without a screen (tested with node: tools/parkeer-check.mjs).
// A car park is 6 by 6. Every car only goes forwards and backwards. Car 0 is the red one, always lying, and it leaves on
// the right: it is out once its nose is at that edge. One move is one car, however far it goes.
//
// A car: { h: lying?, line: its row (or column), len, at: where it begins along that line }. A state is the list of `at`s.
import { PARKS } from './puzzle-parkeer-parks.js';

export const SIZE = 6;
export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];

// 36 letters, row after row: '.' is free, 'A' the red car, then B, C, …
export function read(text) {
  const cars = [];
  for (let i = 0; i < 36; i++) {
    const k = text.charCodeAt(i) - 65;
    if (k < 0) continue;
    const x = i % SIZE, y = Math.floor(i / SIZE), c = cars[k];
    if (!c) cars[k] = { h: x < 5 && text[i + 1] === text[i], x, y, len: 1 }; else c.len++;
  }
  return cars.map((c) => ({ h: c.h, line: c.h ? c.y : c.x, len: c.len, at: c.h ? c.x : c.y }));
}
export function write(cars) {
  const g = Array(36).fill('.');
  cars.forEach((c, k) => { for (let j = 0; j < c.len; j++) g[c.h ? c.line * SIZE + c.at + j : (c.at + j) * SIZE + c.line] = String.fromCharCode(65 + k); });
  return g.join('');
}
// Upside down: the same puzzle, but it looks like another one.
export const flipped = (cars) => cars.map((c) => (c.h ? { ...c, line: SIZE - 1 - c.line } : { ...c, at: SIZE - c.at - c.len }));

const COUNT = Math.min(...LEVELS.map((l) => PARKS[l]?.length || 0));
export const MAX_N = COUNT * 2;
export function makePark(level, n) {
  const i = (n - 1) % MAX_N, [text, best] = PARKS[level][i % COUNT], cars = read(text);
  return { cars: i < COUNT ? cars : flipped(cars), best };
}

export const start = (cars) => cars.map((c) => c.at);
export const solved = (cars, s) => s[0] === SIZE - cars[0].len;
function taken(cars, s) {
  const g = new Uint8Array(36);
  for (let k = 0; k < cars.length; k++) { const c = cars[k], step = c.h ? 1 : SIZE; let i = c.h ? c.line * SIZE + s[k] : s[k] * SIZE + c.line; for (let j = 0; j < c.len; j++, i += step) g[i] = 1; }
  return g;
}
// How far car k can go: [first place, last place].
export function room(cars, s, k, g = taken(cars, s)) {
  const c = cars[k], cell = (p) => (c.h ? c.line * SIZE + p : p * SIZE + c.line);
  let a = s[k], b = s[k];
  while (a > 0 && !g[cell(a - 1)]) a--;
  while (b + c.len < SIZE && !g[cell(b + c.len)]) b++;
  return [a, b];
}
// All states from s on, with how they were reached. Stops at the first one that is out, unless `all`.
export function search(cars, s, { all = false, limit = Infinity } = {}) {
  const key = (q) => q.join(''), from = new Map([[key(s), null]]), list = [s], depth = [0], outs = [];
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    if (solved(cars, q)) { outs.push(i); if (!all) return { list, from, depth, outs }; }
    const g = taken(cars, q);
    for (let k = 0; k < cars.length; k++) {
      const [a, b] = room(cars, q, k, g);
      for (let p = a; p <= b; p++) {
        if (p === q[k]) continue;
        const r = q.slice(); r[k] = p;
        const id = key(r);
        if (from.has(id)) continue;
        from.set(id, [i, k, p]); list.push(r); depth.push(depth[i] + 1);
        if (list.length > limit) return null;
      }
    }
  }
  return { list, from, depth, outs };
}
// The shortest way out: [[car, place], …], [] when it is out already, null when there is none (never in our parks).
export function solve(cars, s) {
  const r = search(cars, s);
  if (!r.outs.length) return null;
  const way = [];
  for (let q = r.list[r.outs[0]]; ;) { const f = r.from.get(q.join('')); if (!f) break; way.unshift([f[1], f[2]]); q = r.list[f[0]]; }
  return way;
}
// Plays moves again from the start. null when they cannot be right (a damaged save).
export function replay(cars, moves) {
  let s = start(cars);
  for (const m of moves) {
    if (!Array.isArray(m) || !cars[m[0]] || !Number.isInteger(m[1])) return null;
    const [a, b] = room(cars, s, m[0]);
    if (m[1] < a || m[1] > b) return null;
    s = s.slice(); s[m[0]] = m[1];
  }
  return s;
}
