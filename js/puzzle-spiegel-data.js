// "Spiegelstralen": the rules and the rooms, without a screen (tested with node: tools/spiegel-check.mjs).
// A torch sends a beam through the room. Every mirror stands like / or like \ and turns over with a tap. All lamps must have
// light of their own colour. A beam goes through a lamp, stops at a block, and a half mirror lets it through AND turns it.
import { ROOMS } from './puzzle-spiegel-rooms.js';

export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];                             // up, right, down, left
const TURN = [[1, 0, 3, 2], [3, 2, 1, 0]];                                        // where a beam goes at / and at \

// One letter a square: . free, # block, a b mirror (/ and \), c d half mirror, 0-3 torch, 4-7 torch of the second colour (its
// way as in DX), x y lamp of the first and the second colour.
export function read(text, w) {
  const size = text.length, room = { w, h: size / w, kind: new Uint8Array(size), mirrors: [], torches: [], lamps: [], turns: [] };
  for (let i = 0; i < size; i++) {
    const t = text[i];
    if (t === '#') room.kind[i] = 1;
    else if ('abcd'.includes(t)) { room.kind[i] = t < 'c' ? 2 : 3; room.mirrors.push(i); room.turns.push(t === 'a' || t === 'c' ? 0 : 1); }
    else if (t >= '0' && t <= '7') { room.kind[i] = 1; room.torches.push({ at: i, dir: +t % 4, colour: +t >> 2 }); }
    else if (t === 'x' || t === 'y') room.lamps.push({ at: i, colour: t === 'x' ? 0 : 1 });
  }
  room.index = new Map(room.mirrors.map((m, k) => [m, k]));
  return room;
}
export const mirrored = (text, w) => text.match(new RegExp(`.{${w}}`, 'g')).map((r) => [...r].reverse().map((t) => ({ a: 'b', b: 'a', c: 'd', d: 'c', 1: '3', 3: '1', 5: '7', 7: '5' }[t] || t)).join('')).join('');

const COUNT = Math.min(...LEVELS.map((l) => ROOMS[l]?.length || 0));
export const MAX_N = COUNT * 2;
export function makeRoom(level, n) {
  const i = (n - 1) % MAX_N, [text, w, best] = ROOMS[level][i % COUNT];
  return { ...read(i < COUNT ? text : mirrored(text, w), w), best };
}

// Where the light goes: { segs: [[from square, way, colour, how far along]], lit: [per lamp], ask }. `ask` is the first mirror
// that was met while nobody knows yet how it stands (turns[k] < 0); the beam stops there.
export function trace(room, turns) {
  const { w, h, kind, index } = room, segs = [], seen = new Set(), light = new Set();
  let ask = -1;
  const todo = room.torches.map((t) => [t.at, t.dir, t.colour, 0]);
  while (todo.length) {
    let [at, dir, colour, far] = todo.shift();
    for (;;) {
      const id = (at * 4 + dir) * 2 + colour;
      if (seen.has(id)) break;
      seen.add(id);
      segs.push([at, dir, colour, far]);
      const x = at % w + DX[dir], y = Math.floor(at / w) + DY[dir];
      if (x < 0 || y < 0 || x >= w || y >= h) break;
      at = y * w + x; far++;
      if (kind[at] === 1) break;
      light.add(at * 2 + colour);
      if (kind[at] < 2) continue;
      const k = index.get(at);
      if (turns[k] < 0) { if (ask < 0) ask = k; break; }
      const turned = TURN[turns[k]][dir];
      if (kind[at] === 3) todo.push([at, turned, colour, far]); else dir = turned;
    }
  }
  return { segs, lit: room.lamps.map((l) => light.has(l.at * 2 + l.colour)), ask };
}
export const solved = (room, turns) => trace(room, turns).lit.every(Boolean);

// Every way to light all lamps, as [how each mirror must stand, or -1 when that does not matter]. null when there is more
// to look through than `limit`.
export function ways(room, limit = Infinity) {
  const out = [], turns = Array(room.mirrors.length).fill(-1);
  let nodes = 0;
  const go = () => {
    if (++nodes > limit) return false;
    const { lit, ask } = trace(room, turns);
    if (lit.every(Boolean)) { out.push(turns.slice()); return true; }
    if (ask < 0) return true;
    for (const t of [0, 1]) { turns[ask] = t; if (!go()) return false; }
    turns[ask] = -1;
    return true;
  };
  return go() ? { list: out, nodes } : null;
}
// The mirrors still to be turned over, for the way that takes the fewest.
export function wrong(room, turns) {
  let best = null;
  for (const way of ways(room).list) { const q = way.flatMap((t, k) => (t >= 0 && t !== turns[k] ? [k] : [])); if (!best || q.length < best.length) best = q; }
  return best;
}
