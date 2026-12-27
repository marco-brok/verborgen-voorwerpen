// Makes the fields of Pip de robot (js/puzzle-robot-fields.js).
//   node tools/robot-make.mjs bake <ms> <seed> > part.json
//   node tools/robot-make.mjs pick part*.json > js/puzzle-robot-fields.js
// First comes a program, then the field it walks through: so every field can be done.
import { readFileSync } from 'node:fs';
import { DX, DY, read, run, shortest, rowsOf } from '../js/puzzle-robot-data.js';

const WANT = 150;
function bake(ms, seed) {
  let a = seed * 7919;
  const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (n) => Math.floor(R() * n), any = (s) => s[int(s.length)], out = { makkelijk: [], normaal: [], moeilijk: [], meester: [] }, t0 = Date.now();
  const cmds = (n, set) => Array.from({ length: n }, () => any(set)).join('');
  while (Date.now() - t0 < ms) {
    const level = any(Object.keys(out)), plain = level === 'makkelijk' || level === 'normaal';
    let way, most = 200, max = 7;
    if (level === 'makkelijk') { way = cmds(3 + int(5), 'VVVVLRJ'); max = 5; }
    else if (level === 'normaal') { way = cmds(9 + int(6), 'VVVVLRJ'); max = 6; }
    else if (level === 'moeilijk') { way = `${cmds(4 + int(3), 'AAAVLRJ')}|${cmds(3 + int(3), 'VVVLRJ')}`; max = 7; }
    else if (R() < 0.5) { way = `${cmds(1 + int(3), 'VLRJ')}A|${cmds(3 + int(4), 'VVVLRJJ')}A`; most = 12 + int(18); }   // a trick that goes on and on
    else way = `${cmds(3 + int(2), 'AABVLR')}|${cmds(3 + int(2), 'BBVLRJ')}|${cmds(2 + int(3), 'VVLRJ')}`;
    const rows = rowsOf(way);
    if (/LR|RL|LLL|RRR|LL.*LL/.test(way) || (!plain && !way.split('|')[0].includes('A')) || (rows[2] && (!way.split('|')[1].includes('B') || (way.split('|')[0].match(/[AB]/g) || []).length < 2))) continue;
    // Walk it on endless floor.
    const path = [], over = [], stack = [[0, 0]];
    let x = 0, y = 0, dir = int(4), n = 0, all = '', calls = 0; const d0 = dir;
    path.push([0, 0]);
    while (stack.length && n < most) {
      const top = stack.at(-1), c = rows[top[0]][top[1]];
      if (!c) { stack.pop(); continue; }
      top[1]++;
      if (c === 'A' || c === 'B') { if (++calls > 60) break; if (top[1] >= rows[top[0]].length) stack.pop(); stack.push([c === 'A' ? 1 : 2, 0]); continue; }
      n++; all += c;
      if (c === 'L' || c === 'R') { dir = (dir + (c === 'R' ? 1 : 3)) % 4; continue; }
      if (c === 'J') over.push([x + DX[dir], y + DY[dir]]);
      x += DX[dir] * (c === 'J' ? 2 : 1); y += DY[dir] * (c === 'J' ? 2 : 1);
      path.push([x, y]);
    }
    if (/LR|RL|LLL|RRR/.test(all) || !/[LR]/.test(all) && level !== 'makkelijk') continue;
    const last = path.at(-1).join();
    if (path.slice(0, -1).some((p) => p.join() === last)) continue;               // the last battery must be new at the end
    const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    if (w > max || h > max || w < 2 || h < 2 && level !== 'makkelijk') continue;
    const W = Math.max(w, 3), H = Math.max(h, 3), sx = int(W - w + 1), sy = int(H - h + 1), id = ([px, py]) => (py - y0 + sy) * W + px - x0 + sx;
    const g = Array(W * H).fill('#');
    path.forEach((p) => { g[id(p)] = '.'; });
    const wet = new Set(over.map(id));
    g.forEach((t, i) => { if (t === '#' && !wet.has(i) && R() < (plain ? 0.35 : 0.2)) g[i] = '.'; });
    // Batteries: the end, and some places on the way.
    const cells = [...new Set(path.slice(1, -1).map(id))].filter((i) => i !== id(path[0]) && i !== id(path.at(-1)));
    for (let k = plain ? int(level === 'normaal' ? 4 : 2) : 1 + int(3); k > 0 && cells.length; k--) g[cells.splice(int(cells.length), 1)[0]] = '*';
    g[id(path.at(-1))] = '*';
    g[id(path[0])] = 'nesw'[d0];
    const text = g.join(''), f = read(text, W), short = shortest(f);
    if (!short) continue;
    if (plain) {
      const n2 = short.length, [lo, hi] = level === 'makkelijk' ? [2, 6] : [8, 14];
      if (n2 < lo || n2 > hi) continue;
      out[level].push([text, W, [n2 + (level === 'makkelijk' ? 3 : 2)], short.join(''), n2 + (short.includes('J') ? 1 : 0)]);
      continue;
    }
    // The tricks must be needed: written out it must not fit in all the room there is, by far.
    const used = rows.map((r) => r.length), slots = used.map((k, i) => (i === 0 ? Math.max(k, 3) : k)), room = slots.reduce((p, q) => p + q, 0);
    const res = run(f, rows);
    if (!res.done || short.length < room + 3 || new Set(res.steps.map((s) => `${s.row}.${s.slot}`)).size < used.reduce((p, q) => p + q, 0)) continue;
    out[level].push([text, W, slots, way, short.length + used.length * 2 + (/A$/.test(way) && !rows[2] ? 2 : 0)]);
  }
  return out;
}
function pick(files) {
  const parts = files.map((f) => JSON.parse(readFileSync(f, 'utf8'))), lines = [];
  for (const level of ['makkelijk', 'normaal', 'moeilijk', 'meester']) {
    const seen = new Set(), list = [];
    for (const r of parts.flatMap((p) => p[level])) {
      // The same program, or the same left and right the other way round, only once.
      const like = [r[3], [...r[3]].map((c) => ({ L: 'R', R: 'L' }[c] || c)).join('')].sort()[0];
      const key = level === 'makkelijk' ? r[0] : like;
      if (seen.has(key)) continue;
      seen.add(key); list.push(r);
    }
    const by = new Map();
    for (const r of list) { if (!by.has(r[4])) by.set(r[4], []); by.get(r[4]).push(r); }
    const queues = [...by].sort((p, q) => p[0] - q[0]).map((e) => e[1]), take = [];
    while (take.length < WANT && queues.some((q) => q.length)) for (const q of queues) if (q.length && take.length < WANT) take.push(q.shift());
    take.sort((p, q) => p[4] - q[4]);
    const wave = take.map((t, i) => [i + ((i * 7) % 11) * (i < 8 ? 0 : 2.5), t]).sort((p, q) => p[0] - q[0]).map((e) => e[1]);
    // The first level with a trick: one place more than is needed in the main row.
    if (level === 'moeilijk') for (const t of wave) t[2] = [t[2][0] + 1, t[2][1]];
    console.error(level, 'of', list.length, 'took', wave.length, 'hard', wave[0]?.[4], 'to', Math.max(...wave.map((t) => t[4])), 'widest', Math.max(...wave.map((t) => t[1])), 'slots', wave.slice(0, 3).map((t) => t[2].join('+')).join(' '), wave.at(-1)?.[2].join('+'));
    lines.push(`  ${level}: [\n${wave.map(([t, w, s, p]) => `    ['${t}', ${w}, [${s.join(', ')}], '${p}'],`).join('\n')}\n  ],`);
  }
  return `// The fields of Pip de robot, made by tools/robot-make.mjs: [the field, its width, room in every row, a program that does\n// it]. Never change or reorder them once they are out: number 12 is the same one for everybody.\nexport const FIELDS = {\n${lines.join('\n')}\n};\n`;
}
const [, , cmd, ...rest] = process.argv;
if (cmd === 'bake') console.log(JSON.stringify(bake(+rest[0], +rest[1])));
if (cmd === 'pick') process.stdout.write(pick(rest));
