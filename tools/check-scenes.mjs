// node tools/check-scenes.mjs [--write]: js/scenes/index.js (ROOMS) says the same as the scene files, and every scene
// follows the numbers in CONTRACT.md. --write fills ROOMS in from the files.
import { readFileSync, writeFileSync } from 'node:fs';
import { SCENES, FRESH, ROOMS } from '../js/scenes/index.js';
import { PICKS } from '../js/puzzle-sudoku.js';
let bad = 0; const say = (...a) => { bad++; console.log(...a); };
const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const real = {};
for (const id of SCENES) {
  const s = (await import(`../js/scenes/${id}.js`)).default;
  real[id] = { title: s.title, color: s.thumbColor, ...(s.since ? { since: s.since } : {}) };
  if (s.id !== id) say(`${id}: id is ${s.id}`);
  if (s.objects.length !== 20 || new Set(s.objects.map((o) => o.id)).size !== 20) say(`${id}: not 20 different objects`);
  if (new Set(s.objects.map((o) => o.name)).size !== 20) say(`${id}: two objects with one name`);
  if (s.secret?.spots.length !== 3) say(`${id}: Pip needs 3 spots`);
  const ids = new Set(s.objects.map((o) => o.id)), picks = (PICKS[id] || '').split(' ').filter(Boolean).map((p) => p.split(':'));
  if (picks.length < 6 || picks.some(([p, a]) => !ids.has(p) || !/^(de|het)$/.test(a))) say(`${id}: sudoku pictures are not right`);
}
for (const id of FRESH) if (!SCENES.includes(id)) say(`FRESH: unknown ${id}`);
if (process.argv.includes('--write')) {
  const f = new URL('../js/scenes/index.js', import.meta.url), src = readFileSync(f, 'utf8');
  const body = Object.entries(real).map(([id, r]) => `  ${id}: { title: ${q(r.title)}, color: ${q(r.color)}${r.since ? `, since: ${q(r.since)}` : ''} },`).join('\n');
  writeFileSync(f, src.replace(/(export const ROOMS = \{\n)[\s\S]*?(\};)/, `$1${body}\n$2`));
} else for (const id of SCENES) if (JSON.stringify(ROOMS[id]) !== JSON.stringify(real[id])) say(`ROOMS.${id} differs from the file: run with --write`);
console.log(bad ? `${bad} problem(s)` : `ok: ${SCENES.length} rooms`);
process.exit(bad ? 1 : 0);
