// "Pip de robot": the rules and the fields, without a screen (tested with node: tools/robot-check.mjs).
// Pip does what the program says: V one square on, L and R turn on the spot, J jump over one square (two on, whatever is in
// between). A and B are tricks: small programs of their own, which may also call themselves. Done as soon as every
// battery has been picked up.
//
// A program is a list of rows: [main, trick A, trick B], each a list of letters.
import { FIELDS } from './puzzle-robot-fields.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];                             // up, right, down, left
export const STEPS = 400;                                                        // a program that goes on for ever is stopped

// One letter a square: . floor, # water, * battery, n e s w where Pip begins and which way he looks.
export function read(text, w) {
  const at = text.search(/[nesw]/);
  return { w, h: text.length / w, floor: [...text].map((t) => t !== '#'), cells: [...text].flatMap((t, i) => (t === '*' ? [i] : [])), at, dir: 'nesw'.indexOf(text[at]) };
}
export const rowsOf = (text) => text.split('|').map((r) => [...r]);
const swap = (s, m) => [...s].map((t) => m[t] || t).join('');

const COUNT = Math.min(...LEVELS.map((l) => FIELDS[l]?.length || 0));
export const MAX_N = COUNT * 2;
export function makeField(level, n) {
  const i = (n - 1) % MAX_N, [text, w, slots, way] = FIELDS[level][i % COUNT], turn = i >= COUNT;
  const t = turn ? text.match(new RegExp(`.{${w}}`, 'g')).map((r) => swap([...r].reverse().join(''), { e: 'w', w: 'e' })).join('') : text;
  const solution = rowsOf(turn ? swap(way, { L: 'R', R: 'L' }) : way);
  return { ...read(t, w), slots, solution, best: solution.flat().length };
}

export const begin = (f) => ({ at: f.at, dir: f.dir, left: f.cells });
// One command. { at, dir, left, no: true when it cannot be done, wet: where he would have ended up }
export function act(f, s, c) {
  if (c === 'L' || c === 'R') return { ...s, dir: (s.dir + (c === 'R' ? 1 : 3)) % 4 };
  const far = c === 'J' ? 2 : 1, x = s.at % f.w + DX[s.dir] * far, y = Math.floor(s.at / f.w) + DY[s.dir] * far, i = y * f.w + x;
  if (x < 0 || y < 0 || x >= f.w || y >= f.h || !f.floor[i]) return { ...s, no: true, wet: [x, y] };
  return { ...s, at: i, left: s.left.includes(i) ? s.left.filter((q) => q !== i) : s.left };
}
// Runs a program: { steps: [{ row, slot, c, s }], done, why: 'done' | 'end' | 'wet' | 'long' }
export function run(f, rows) {
  const steps = [], stack = [[0, 0]];
  let s = begin(f), calls = 0;
  while (stack.length) {
    const top = stack[stack.length - 1], [row, slot] = top, c = rows[row]?.[slot];
    if (c === undefined) { stack.pop(); continue; }
    top[1]++;
    if (c === 'A' || c === 'B') {
      if (++calls > STEPS) return { steps, done: false, why: 'long' };
      // The last command of a row: that row is finished, so a trick that repeats itself does not pile up.
      if (top[1] >= rows[row].length) stack.pop();
      stack.push([c === 'A' ? 1 : 2, 0]);
      steps.push({ row, slot, c, s });
      continue;
    }
    s = act(f, s, c);
    steps.push({ row, slot, c, s });
    if (s.no) return { steps, done: false, why: 'wet' };
    if (!s.left.length) return { steps, done: true, why: 'done' };
    if (steps.length > STEPS) return { steps, done: false, why: 'long' };
  }
  return { steps, done: false, why: 'end' };
}
// The shortest way without tricks from s on, as a list of letters. null: none within `limit`.
export function shortest(f, s = begin(f), limit = 60) {
  const bit = new Map(f.cells.map((c, k) => [c, 1 << k])), mask = (l) => l.reduce((a, c) => a | bit.get(c), 0), key = (q) => (q.at * 4 + q.dir) * 64 + mask(q.left);
  if (!s.left.length) return [];
  const list = [{ s, from: -1, c: '', d: 0 }], seen = new Set([key(s)]);
  for (let i = 0; i < list.length; i++) {
    if (list[i].d >= limit) return null;
    for (const c of ['V', 'J', 'L', 'R']) {
      const r = act(f, list[i].s, c);
      if (r.no) continue;
      if (!r.left.length) { const way = [c]; for (let j = i; list[j].from >= 0; j = list[j].from) way.unshift(list[j].c); return way; }
      const k = key(r);
      if (!seen.has(k)) { seen.add(k); list.push({ s: r, from: i, c, d: list[i].d + 1 }); }
    }
  }
  return null;
}
// What a hint does: { rows, row, slot }, the program with one more right command in it (what was wrong after it is taken out).
export function help(f, rows) {
  if (f.slots.length === 1) {
    // Without tricks: keep as much of what is there as can still be finished with the room that is left.
    const main = rows[0];
    for (let n = main.length; n >= 0; n--) {
      let s = begin(f), ok = true;
      for (const c of main.slice(0, n)) { s = act(f, s, c); if (s.no) { ok = false; break; } }
      const way = ok && shortest(f, { at: s.at, dir: s.dir, left: s.left }, f.slots[0] - n);
      if (way && n + way.length <= f.slots[0]) return { rows: [[...main.slice(0, n), way[0]]], row: 0, slot: n };
    }
  }
  // With tricks: towards the program we know.
  for (let r = f.slots.length - 1; r >= 0; r--) for (let k = 0; k < f.solution[r].length; k++) {
    if (rows[r]?.[k] === f.solution[r][k]) continue;
    const next = f.slots.map((_, i) => (rows[i] || []).slice());
    next[r] = [...f.solution[r].slice(0, k + 1)];
    return { rows: next, row: r, slot: k };
  }
  return { rows: f.solution.map((r) => r.slice()), row: 0, slot: f.solution[0].length - 1 };      // only something too many at the end
}
