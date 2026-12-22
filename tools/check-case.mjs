// node tools/check-case.mjs [id]: can this case be solved, in one way only, and is everything there?
// It proves the table in the case file, not that a drawing is readable or a joke is funny: look at those.
import { existsSync } from 'node:fs';
import { PORTRAITS } from '../js/pip.js';

const id = process.argv[2] || 'winterdorpje';
const at = (name) => new URL(`../js/cases/${name}.js`, import.meta.url);
const { CASE: C } = await import(at(id));
const load = async (n) => (existsSync(at(n)) ? import(at(n)) : null);
const art = await load(`${id}-art`), faces = await load(`${id}-faces`), menu = await load(`${id}-menu`);
let bad = 0;
const say = (...a) => { bad++; console.log(...a); };
const list = (v) => (v == null ? [] : [].concat(v));
const S = C.suspects, ids = new Set();

// ---- the answer ------------------------------------------------------------------------------------
const clues = Object.entries(C.proof);
const left = (which) => S.filter((s) => which.every(([, p]) => p.fits.includes(s)));
if (left(clues).join() !== C.culprit) say(`all clues together leave: ${left(clues)}`);
for (const [k] of clues) {
  const rest = left(clues.filter(([x]) => x !== k));
  if (rest.join() !== C.culprit) say(`without "${k}" these are left: ${rest}`);
}
for (const s of S) if (s !== C.culprit) {
  const out = clues.filter(([, p]) => !p.fits.includes(s));
  if (out.length < 2) say(`${s} is ruled out by ${out.length} clue(s), at least two are needed`);
}
for (const [k, p] of clues) for (const c of p.cards) if (!C.cards[c]) say(`clue ${k}: unknown card ${c}`);

// ---- the steps --------------------------------------------------------------------------------------
const KINDS = ['talk', 'room', 'card', 'pin', 'quiz', 'trust', 'cross', 'ask', 'photos', 'accuse', 'pair', 'end'];
const got = [], heard = new Set();
const who = (p, where) => {
  if (!C.people[p.who]) say(`${where}: unknown person ${p.who}`);
  if (!p.text?.trim()) say(`${where}: a panel without text`);
  heard.add(p.who); if (p.face) heard.add(p.face);
};
const NEED = { talk: ['panels', 'go'], room: ['lead', 'traces'], card: ['card'], pin: ['text', 'go'], quiz: ['ask', 'options', 'right', 'wrong', 'hints'], trust: ['ask'], cross: ['ask', 'cards', 'out', 'wrong', 'short', 'live', 'hints'],
  ask: ['ask', 'lines', 'go'], photos: ['ask', 'right', 'wrong', 'hints'], accuse: ['ask', 'good', 'vague', 'samen', 'wrong', 'hints'], pair: ['ask', 'sets', 'wrong', 'hints', 'about'], end: ['confess', 'frame', 'window', 'moral', 'trust'] };
for (const s of C.steps) {
  const w = `step ${s.id}`;
  if (ids.has(s.id)) say(`${w}: this id is used twice`);
  ids.add(s.id);
  if (!KINDS.includes(s.kind)) { say(`${w}: unknown kind ${s.kind}`); continue; }
  if (!s.next) say(`${w}: no "next" for the board`);
  for (const k of NEED[s.kind]) if (s[k] == null) say(`${w}: ${k} is missing`);
  for (const k of ['panels', 'after', 'confess', 'vague', 'samen', 'towardSay']) if (s.kind !== 'accuse' || k !== 'samen' || Array.isArray(s[k])) list(s[k]).forEach((p) => typeof p === 'object' && who(p, w));
  if (['quiz', 'photos'].includes(s.kind)) s.wrong.forEach((p) => who(p, w));
  if (s.kind === 'room') {
    // The assignment stays in the tray for the whole round: short enough for two lines, and its numbers have to be right.
    const n = s.lead.match(/\d+/g);
    if (s.lead.length > 60) say(`${w}: lead is ${s.lead.length} characters, 60 is the most`);
    if (n && n.join() !== `${s.things.length},${s.traces.length}`) say(`${w}: lead says ${n.join(' and ')}, but there are ${s.things.length} things and ${s.traces.length} traces`);
    const R = C.rooms[s.room], scene = (await import(`../js/scenes/${R.scene}.js`)).default;
    for (const t of s.traces) { if (!R.traces[t]) say(`${w}: unknown trace ${t}`); if (!C.cards[t]) say(`${w}: trace ${t} has no card`); got.push(t); }
    for (const t of s.things) {
      const o = scene.objects.find((x) => x.id === t);
      if (!o) { say(`${w}: ${R.scene} has no ${t}`); continue; }
      const free = [o, ...o.spots].filter((p) => Object.values(R.traces).every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= q.r + 34));
      const pin = R.pin?.[t];
      if (pin == null ? !free.length : !free.includes([o, ...o.spots][pin])) say(`${w}: no free place for ${t}`);
    }
    for (const [o, k] of Object.entries(R.pin || {})) if (!scene.objects.find((x) => x.id === o) || k > scene.objects.find((x) => x.id === o).spots.length) say(`${w}: pin ${o}:${k} does not exist`);
    if (!scene.secret.spots.some((p) => Object.values(R.traces).every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= q.r + 60))) say(`${w}: no place left for Pip`);
    for (const [t, q] of Object.entries(R.traces)) if (!q.ask) say(`${w}: trace ${t} has no question`);
  }
  if (s.kind === 'card') got.push(s.card);
  const seen = (c) => { if (!got.includes(c)) say(`${w}: card ${c} is not found yet`); };
  if (s.kind === 'quiz') { if (!s.options.some((o) => o.id === s.right)) say(`${w}: the right answer is not an option`); s.options.forEach((o) => o.card && seen(o.card)); if (s.card) seen(s.card); }
  if (s.kind === 'cross') { s.cards.forEach(seen); if (s.out.includes(C.culprit) || !s.out.length) say(`${w}: the wrong faces go out`); for (const p of S) if (!s.live[p]) say(`${w}: ${p} says nothing`);
    const p = clues.find(([, q]) => s.cards.every((c) => q.cards.includes(c)) && S.filter((x) => !q.fits.includes(x)).sort().join() === [...s.out].sort().join()); if (!p) say(`${w}: no clue in the table says that ${s.out} go out`); }
  if (s.kind === 'ask') for (const p of S) if (!s.lines[p]) say(`${w}: ${p} says nothing`);
  if (s.kind === 'accuse') {
    for (const p of S) if (p !== C.culprit) { if (!s.wrong[p]) say(`${w}: no answer when ${p} is accused`); else s.wrong[p].forEach((x) => who(x, w)); }
    for (const [c, ps] of Object.entries(s.good)) { seen(c); ps.forEach((x) => who(x, w)); if (!clues.some(([, p]) => p.fits.includes(C.culprit) && p.fits.length < S.length && p.cards.includes(c))) say(`${w}: ${c} says nothing about ${C.culprit}`); }
    if (s.help && !C.steps.some((x) => x.id === s.help.step && x.kind === 'photos')) say(`${w}: help.step does not exist`);
  }
  if (s.kind === 'pair') { s.sets.flat().forEach(seen); if (s.sets[0].some((c) => s.sets[1].includes(c))) say(`${w}: a card is on both sides`); if (s.about === C.culprit) say(`${w}: about the culprit`); }
  if (s.kind === 'end') for (const p of S) if (!s.trust[p]) say(`${w}: no answer for who trusted ${p} least`);
}
for (const c of Object.keys(C.cards)) { if (!got.includes(c)) say(`card ${c} is never found`); if (!C.cards[c].alt) say(`card ${c}: no alt`); }
if (C.steps.at(-1).kind !== 'end') say('the last step is not the ending');

// ---- the words -------------------------------------------------------------------------------------
let words = 0;
(function walk(v, k) {
  if (typeof v === 'string') {
    if (k === 'alt' || !/ /.test(v)) return;
    words += v.split(/\s+/).length;
    for (const x of v.split(/(?<=[.!?])\s+/)) if (x.length > 90) say(`too long (${x.length}): ${x}`);
    if (/[\u2013\u2014]|hoofdstuk|level/i.test(v)) say(`not a word for this game: ${v}`);
  } else if (v && typeof v === 'object') for (const [a, b] of Object.entries(v)) walk(b, Array.isArray(v) ? k : a);
})(C, '');

// ---- the drawings ----------------------------------------------------------------------------------
const known = { bloem: PORTRAITS.professor, sjaak: PORTRAITS.koopman, tol: PORTRAITS.winkelier, pip: PORTRAITS.pip, ...faces?.FACES };
if (faces) for (const f of [...heard, ...Object.values(C.evening)]) if (!known[f]) say(`no portrait for ${f}`);
if (art) {
  for (const c of Object.keys(C.cards)) if (!art.CARDS[c]) say(`no picture for card ${c}`);
  for (const [r, R] of Object.entries(C.rooms)) for (const t of Object.keys(R.traces)) if (!art.TRACES[t]) say(`no drawing for trace ${t} (${r})`);
  for (const c of C.steps.find((s) => s.kind === 'cross').cards) if (!art.HELP[c]) say(`no help picture for ${c}`);
  for (const k of ['gap', 'whole', 'window', 'corner']) if (!art.END[k]) say(`no END.${k}`);
  const all = JSON.stringify({ ...art, ...faces, ...menu });
  for (const m of all.matchAll(/\bid=\\"([^"\\]+)/g)) if (!m[1].startsWith('wd-')) say(`id ${m[1]} does not start with wd-`);
  if (/undefined|NaN/.test(all)) say('undefined or NaN in a drawing');
}
for (const [n, m] of [['art', art], ['faces', faces], ['menu', menu]]) if (!m) console.log(`note: js/cases/${id}-${n}.js is not there yet`);
console.log(bad ? `${bad} problem(s)` : `ok: ${C.title}: ${C.steps.length} steps, ${Object.keys(C.cards).length} cards, about ${words} words in the file, one culprit, also without any single clue`);
process.exit(bad ? 1 : 0);
