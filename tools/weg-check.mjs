// "Wat is er weg?": plays thousands of games on paper. `node tools/weg-check.mjs`
import { LEVELS, TURNS, enough, fit, grid, plan } from '../js/puzzle-weg-data.js';
import { SCENES } from '../js/scenes/index.js';

const rooms = {};
for (const id of SCENES) rooms[id] = fit((await import(`../js/scenes/${id}.js`)).default.objects).map((o) => o.name);

const bad = new Set();
let games = 0;
for (let seed = 1; seed <= 3000; seed++) for (const [level, L] of Object.entries(LEVELS)) for (const ramp of [0, 1]) {
  const open = SCENES.filter((id) => enough(level, rooms[id].length)), names = rooms[open[seed % open.length]];
  const turns = plan(seed, level, names, ramp), gone = [];
  games++;
  if (turns.length !== TURNS || JSON.stringify(turns) !== JSON.stringify(plan(seed, level, names, ramp))) bad.add(`${level}: not the same twice`);
  if (turns[0].type !== 'weg' || turns.filter((t) => t.type !== 'weg').length !== L.special) bad.add(`${level}: special turns`);
  turns.forEach((t, i) => {
    const fail = (why) => bad.add(`${level} seed ${seed} turn ${i} ${t.type}: ${why}`);
    const a = t.before.map((p) => p.name), b = t.after.map((p) => p.name);
    for (const [list, room] of [[t.before, t.before.length], [t.after, t.room]]) {
      const [x, y] = grid(room);
      if (list.length < 2 || list.length > L.max || new Set(list.map((p) => p.name)).size !== list.length) fail('things');
      if (new Set(list.map((p) => `${p.c},${p.r}`)).size !== list.length || list.some((p) => p.c >= x || p.r >= y)) fail('places');
    }
    if (t.type === 'weg') {
      gone.push(...t.answers);
      if (a.filter((n) => !b.includes(n)).sort().join() !== [...t.answers].sort().join() || b.some((n) => !a.includes(n))) fail('gone');
      if (t.answers.length !== L.gone[i] || new Set(t.choices).size !== L.choices[i] || t.answers.some((n) => !t.choices.includes(n))) fail('choices');
      // Only the joke may still lie on the table: one right answer, always.
      if (t.choices.some((n) => !t.answers.includes(n) && a.includes(n) && n !== t.joke)) fail('a wrong answer was on the table');
    } else if (t.type === 'erbij') {
      if (a.some((n) => !b.includes(n)) || b.filter((n) => !a.includes(n)).sort().join() !== [...t.answers].sort().join()) fail('new');
    } else {
      const moved = t.after.filter((p, k) => p.c !== t.before[k].c || p.r !== t.before[k].r).map((p) => p.name);
      if (moved.length !== 2 || moved.some((n) => !t.answers.includes(n))) fail('swap');
    }
  });
  if (new Set(gone).size !== gone.length) bad.add(`${level} seed ${seed}: the same thing gone twice`);
}
console.log(bad.size ? [...bad].slice(0, 10).join('\n') : `ok: ${games} games`);
process.exit(bad.size ? 1 : 0);
