// The gardens of "Waterleiding" (js/puzzle-water.js) and their rules. No drawing in here: tools/water-check.mjs
// uses it too.
//
// A garden is a square of n x n. Every colour has a tap and a flower; pipes run over the middle of the
// squares, never cross, and together lie on every square that is not a stone. Each garden has exactly ONE
// way to do that. Finding such gardens takes seconds for a large one, so they were made beforehand
// (tools/water-make.mjs) and are in puzzle-water-boards.js. When a level runs out they come back turned or
// mirrored, which is a different puzzle to the eye: 8 times as many as were made.

import { BOARDS } from './puzzle-water-boards.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const MAX_N = Math.min(...LEVELS.map((l) => BOARDS[l].length)) * 8;

const mix = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// '5' + '00drr…,…': the size, then each pipe as its first square (two digits, base 36) and its steps.
export function read(text) {
  const n = +text[0], step = { u: -n, r: 1, d: n, l: -1 };
  return { n, paths: text.slice(1).split(',').map((s) => {
    const p = [parseInt(s.slice(0, 2), 36)];
    for (const c of s.slice(2)) p.push(p[p.length - 1] + step[c]);
    return p;
  }) };
}

// makeGarden(level, number) → { n, paths: [[square, …]], kinds: [which flower], stones: Set }. The first square
// of a path has the tap, the last one the flower.
export const KINDS = 9;
export function makeGarden(level, number) {
  const all = BOARDS[level], k = number - 1, turn = Math.floor(k / all.length) % 8, m = read(all[k % all.length]), n = m.n;
  const to = (i) => {
    let x = i % n, y = Math.floor(i / n);
    if (turn & 1) x = n - 1 - x;
    if (turn & 2) y = n - 1 - y;
    if (turn & 4) [x, y] = [y, x];
    return y * n + x;
  };
  const paths = m.paths.map((p) => p.map(to)), used = new Set(paths.flat()), stones = new Set();
  for (let i = 0; i < n * n; i++) if (!used.has(i)) stones.add(i);
  const rand = mix((LEVELS.indexOf(level) + 1) * 1000003 + number * 7919), kinds = Array.from({ length: KINDS }, (_, i) => i);
  for (let i = KINDS - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  return { n, paths, kinds: kinds.slice(0, paths.length), stones };
}

export const near = (n, a, b) => (Math.abs(a - b) === n) || (Math.abs(a - b) === 1 && Math.floor(a / n) === Math.floor(b / n));
// Does pipe k reach from its tap to its flower (in either direction)?
export const joined = (g, k, p) => p.length > 1 && g.paths[k].includes(p[0]) && [g.paths[k][0], g.paths[k][g.paths[k].length - 1]].every((e) => e === p[0] || e === p[p.length - 1]);
export function state(g, laid) {
  const wet = new Set(laid.flat()), done = laid.map((p, k) => joined(g, k, p));
  const dry = g.n * g.n - g.stones.size - wet.size, all = done.every(Boolean);
  return { done, dry, all, won: all && dry === 0 };
}

// Pipe k along squares, over what lay there: the others are cut where it crosses them, and keep the part
// that is still on their own beginning.
export function lay(laid, k, path) {
  const on = new Set(path);
  return laid.map((p, j) => {
    if (j === k) return path;
    const at = p.findIndex((i) => on.has(i));
    return at < 0 ? p : at < 2 ? [] : p.slice(0, at);
  });
}

// Is this a possible state of the garden? (What was stored may come from anywhere.)
export function valid(g, laid) {
  if (!Array.isArray(laid) || laid.length !== g.paths.length) return false;
  const seen = new Set();
  return laid.every((p, k) => {
    if (!Array.isArray(p)) return false;
    const ends = [g.paths[k][0], g.paths[k][g.paths[k].length - 1]];
    return p.every((i, s) => {
      if (!Number.isInteger(i) || i < 0 || i >= g.n * g.n || seen.has(i) || g.stones.has(i)) return false;
      seen.add(i);
      if (s ? !near(g.n, p[s - 1], i) : !ends.includes(i)) return false;
      return !g.paths.some((q, j) => (q[0] === i || q[q.length - 1] === i) && (j !== k || (s && s !== p.length - 1)));
    });
  });
}

// The pipe a hint puts right: one that lies wrong first, else the longest that is not there yet.
export function hintFor(g, laid) {
  const same = (p, q) => p.length === q.length && (p.every((v, i) => v === q[i]) || p.every((v, i) => v === q[q.length - 1 - i]));
  const open = g.paths.map((q, k) => k).filter((k) => !same(laid[k], g.paths[k]));
  open.sort((a, b) => joined(g, b, laid[b]) - joined(g, a, laid[a]) || g.paths[b].length - g.paths[a].length);
  return open.length ? open[0] : -1;
}
