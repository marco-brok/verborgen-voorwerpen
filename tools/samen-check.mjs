// Checks "Wat hoort bij elkaar?": node tools/samen-check.mjs
import { CLASH, GROUPS, PAIRS, PICS, ROUNDS, SAY, TURNS, kindOf, oddFor, pairsFor } from '../js/puzzle-samen-data.js';
let bad = 0; const fail = (...a) => { bad++; if (bad < 20) console.log('FAIL', ...a); };
const all = PAIRS.flat(); if (new Set(all).size !== all.length) fail('a picture in two pairs');
for (const id of [...all, ...CLASH.flat(), ...Object.values(GROUPS).flat()]) if (!PICS[id]) fail('no picture', id);
for (const id of CLASH.flat()) if (!all.includes(id)) fail('clash without a pair', id);
const grouped = Object.values(GROUPS).flat(); if (new Set(grouped).size !== grouped.length) fail('in two groups');
for (const g of Object.keys(GROUPS)) if (!SAY[g] || GROUPS[g].length < 4) fail('group', g);
const used = {}; let again = 0;
for (let game = 0; game < 4000; game++) {
  const seen = [];
  for (let k = 0; k < ROUNDS; k++) {
    if (kindOf(k) === 'paren') {
      const { pairs, cards } = pairsFor(k, game % 4, Math.random, seen);
      if (cards.slice().sort().join() !== pairs.flat().sort().join() || new Set(cards).size !== cards.length) fail(k, 'cards');
      for (const [a, b] of CLASH) if (cards.includes(a) && cards.includes(b)) fail(k, 'clash', a, b);
      again += pairs.filter((p) => seen.includes(p[0])).length; seen.push(...cards); for (const id of cards) used[id] = 1;
    } else {
      const turns = oddFor(game % 4, Math.random, seen); if (turns.length !== TURNS) fail(k, 'turns');
      for (const t of turns) { const n = t.cards.filter((id) => GROUPS[t.group].includes(id)).length; if (n < 3 || n !== t.cards.length - 1 || GROUPS[t.group].includes(t.odd) || !t.cards.includes(t.odd) || new Set(t.cards).size !== t.cards.length) fail(k, 'odd', t); for (const id of t.cards) used[id] = 1; seen.push(...t.cards); }
    }
  }
}
const never = [...new Set([...all, ...grouped])].filter((id) => !used[id]); if (never.length) fail('never used', never);
console.log('pairs', PAIRS.length, 'pictures', Object.keys(used).length, 'pairs seen again within a game', (again / 4000).toFixed(2), 'bad', bad);
process.exit(bad ? 1 : 0);
