// node tools/check-riddles.mjs — every object has a riddle, no riddle gives its own word away, none is unused.
import { RIDDLES } from '../js/riddles.js';
import { SCENES } from '../js/scenes/index.js';
let bad = 0; const used = new Set(), say = (...a) => { bad++; console.log(...a); };
for (const id of SCENES) for (const o of (await import(`../js/scenes/${id}.js`)).default.objects) {
  used.add(o.name);
  if (!RIDDLES[o.name]) say(`${id}/${o.id}: no riddle for "${o.name}"`);
}
for (const [n, r] of Object.entries(RIDDLES)) {
  if (!used.has(n)) say(`unused: ${n}`);
  if (r.toLowerCase().includes(n.toLowerCase().replace(/(je|tje)$/, ''))) say(`gives itself away: ${n} — ${r}`);
  if (r.length > 72) say(`too long (${r.length}): ${n}`);
}
console.log(bad ? `${bad} problem(s)` : `ok: ${used.size} names, ${Object.keys(RIDDLES).length} riddles`);
process.exit(bad ? 1 : 0);
