// Checks the rounds of Schaduwen: node tools/schaduw-check.mjs
import { ALIKE, KINDS, PICS, ROUNDS, round } from '../js/puzzle-schaduw-data.js';
let bad = 0; const fail = (...a) => { bad++; if (bad < 20) console.log('FAIL', ...a); };
const drawn = new Set(KINDS.map((k) => PICS[k][1])); if (drawn.size !== KINDS.length) fail('the same drawing twice');
for (const g of ALIKE) for (const id of g) if (!PICS[id]) fail('unknown', id);
const group = (id) => ALIKE.findIndex((g) => g.includes(id)), used = {}; let again = 0;
for (let game = 0; game < 4000; game++) {
  const seen = [];
  for (let k = 0; k < ROUNDS; k++) {
    const { pics, shadows } = round(k, game % 4, Math.random, seen), alike = pics.length - new Set(pics.map((id) => (group(id) < 0 ? id : `g${group(id)}`))).size;
    if (new Set(pics).size !== pics.length || pics.slice().sort().join() !== shadows.slice().sort().join()) fail(k, 'not in pairs', pics, shadows);
    if (pics.length < 3 || pics.length > 6) fail(k, 'count', pics.length);
    if (k < 2 ? alike : !alike) fail(k, 'alike', pics);
    again += pics.filter((id) => seen.includes(id)).length;
    for (const id of pics) used[id] = (used[id] || 0) + 1;
    seen.push(...pics);
  }
}
if (Object.keys(used).length !== KINDS.length) fail('never used', KINDS.filter((k) => !used[k]));
console.log('pictures', KINDS.length, 'seen again within a game', (again / 4000).toFixed(2), 'bad', bad);
process.exit(bad ? 1 : 0);
