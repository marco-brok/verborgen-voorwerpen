// node tools/check-case.mjs [id …]: can this case be solved, in one way only, and is everything there?
// It proves the table in the case file, not that a drawing is readable or a joke is funny: look at those.
// Without an id: every case in js/cases/index.js. An absolute path checks a case that is not in the game yet.
import { existsSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { PORTRAITS } from '../js/pip.js';

if (process.argv.length !== 3) {
  const names = process.argv.length > 3 ? process.argv.slice(2) : (await import('../js/cases/index.js')).CASES.map((c) => c.data.id);
  process.exit(names.map((n) => spawnSync(process.execPath, [process.argv[1], n], { stdio: 'inherit' }).status).some(Boolean) ? 1 : 0);
}
const arg = process.argv[2], id = arg.split('/').pop().replace(/\.js$/, '');
const at = (name) => (isAbsolute(arg) ? pathToFileURL(arg.replace(/[^/]*$/, `${name}.js`)) : new URL(`../js/cases/${name}.js`, import.meta.url));
const { CASE: C } = await import(at(id));
const load = async (n) => { try { return existsSync(at(n)) ? await import(at(n)) : null; } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; console.log(`note: ${n}.js needs ${e.url.split('/').pop()}`); return null; } };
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
const KINDS = ['talk', 'room', 'card', 'pin', 'quiz', 'trust', 'cross', 'ask', 'photos', 'accuse', 'pair', 'flip', 'order', 'end'];
const got = [], heard = new Set();
const who = (p, where) => {
  if (!C.people[p.who]) say(`${where}: unknown person ${p.who}`);
  if (!p.text?.trim()) say(`${where}: a panel without text`);
  heard.add(p.who); if (p.face) heard.add(p.face);
};
const NEED = { talk: ['panels', 'go'], room: ['lead', 'traces'], card: ['card'], pin: ['text', 'go'], quiz: ['ask', 'options', 'right', 'wrong', 'hints'], trust: ['ask'], cross: ['ask', 'cards', 'out', 'wrong', 'short', 'live', 'hints'],
  ask: ['ask', 'lines', 'go'], photos: ['ask', 'right', 'wrong', 'hints'], accuse: ['ask', 'good', 'vague', 'samen', 'wrong', 'hints'], pair: ['ask', 'sets', 'wrong', 'hints', 'about'],
  flip: ['ask', 'view', 'times', 'changes', 'hints', 'after'], order: ['ask', 'items', 'right', 'wrong', 'hints', 'after'], end: ['confess', 'frame', 'window', 'moral', 'trust'] };
for (const s of C.steps) {
  const w = `step ${s.id}`;
  if (ids.has(s.id)) say(`${w}: this id is used twice`);
  ids.add(s.id);
  if (!KINDS.includes(s.kind)) { say(`${w}: unknown kind ${s.kind}`); continue; }
  if (!s.next) say(`${w}: no "next" for the board`);
  for (const k of NEED[s.kind]) if (s[k] == null) say(`${w}: ${k} is missing`);
  for (const k of ['panels', 'after', 'confess', 'vague', 'samen', 'towardSay']) if (s.kind !== 'accuse' || k !== 'samen' || Array.isArray(s[k])) list(s[k]).forEach((p) => typeof p === 'object' && who(p, w));
  if (['quiz', 'photos', 'order'].includes(s.kind)) s.wrong.forEach((p) => who(p, w));
  if (s.kind === 'room') {
    // The assignment stays in the tray for the whole round: short enough for two lines, and its numbers have to be right.
    // Zelf may ask for `more` things; then there is a lead for each of the two.
    const leads = typeof s.lead === 'string' ? [[s.lead, s.things.length + list(s.more).length]] : [[s.lead.samen, s.things.length], [s.lead.zelf, s.things.length + list(s.more).length]];
    for (const [text, things] of leads) {
      const n = text.match(/\d+/g);
      if (text.length > 60) say(`${w}: lead is ${text.length} characters, 60 is the most`);
      if (n && n.join() !== `${things},${s.traces.length}`) say(`${w}: lead says ${n.join(' and ')}, but there are ${things} things and ${s.traces.length} traces`);
    }
    const R = C.rooms[s.room], scene = (await import(`../js/scenes/${R.scene}.js`)).default;
    for (const t of s.traces) { if (!R.traces[t]) say(`${w}: unknown trace ${t}`); if (!C.cards[t]) say(`${w}: trace ${t} has no card`); got.push(t); }
    for (const t of [...s.things, ...list(s.more)]) {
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
  if (s.kind === 'flip') {
    const { box, room, alt } = s.view, [x, y, bw, bh] = box; if (!C.rooms[room]) say(`${w}: unknown room ${room}`); if (!alt) say(`${w}: no alt`);
    if (Math.abs(bw / bh - 4 / 3) > .02 || bw < 360 || bw > 640) say(`${w}: the photo has to be 4:3 and 360 to 640 wide`);
    if (x < 0 || y < 0 || x + bw > 1600 || y + bh > 1000) say(`${w}: the photo sticks out of the room`);
    for (const c of s.changes) { if (c.r < bw * .07) say(`${w}: ${c.id} is too small to hit`); if (c.at[0] < x || c.at[0] > x + bw || c.at[1] < y || c.at[1] > y + bh) say(`${w}: ${c.id} lies outside the photo`); if (!c.text) say(`${w}: ${c.id} has no text`); }
    if (s.card) got.push(s.card);
  }
  if (s.kind === 'order') { const k = s.items.map((i) => i.id).sort().join(); if (k !== [...s.right].sort().join()) say(`${w}: the right order is not made of these items`); if (s.items.length < 3 || s.items.length > 5) say(`${w}: 3 to 5 pictures`); if (s.items.map((i) => i.id).join() === s.right.join()) say(`${w}: they already lie in the right order`); }
  if (s.kind === 'cross') { s.cards.forEach(seen); if (s.out.includes(C.culprit) || !s.out.length) say(`${w}: the wrong faces go out`); for (const p of S) if (!s.live[p]) say(`${w}: ${p} says nothing`);
    if (s.by) { const q = s.by.map((k) => C.proof[k] || say(`${w}: unknown proof ${k}`)).filter(Boolean); if (S.filter((x) => q.some((p) => !p.fits.includes(x))).sort().join() !== [...s.out].sort().join()) say(`${w}: ${s.by} do not say that exactly ${s.out} go out`); q.forEach((p) => { if (!p.cards.some((c) => got.includes(c))) say(`${w}: one of its proofs was not seen yet`); }); }
    else if (!clues.some(([, q]) => s.cards.every((c) => q.cards.includes(c)) && S.filter((x) => !q.fits.includes(x)).sort().join() === [...s.out].sort().join())) say(`${w}: no clue in the table says that ${s.out} go out`); }
  if (s.kind === 'ask') { for (const p of S) if (!s.lines[p]) say(`${w}: nothing about ${p}`); if (s.teller) heard.add(s.teller); }
  if (s.kind === 'accuse') {
    for (const p of S) if (p !== C.culprit) { if (!s.wrong[p]) say(`${w}: no answer when ${p} is accused`); else s.wrong[p].forEach((x) => who(x, w)); }
    for (const [c, ps] of Object.entries(s.good)) { seen(c); ps.forEach((x) => who(x, w)); if (!clues.some(([, p]) => p.fits.includes(C.culprit) && p.fits.length < S.length && p.cards.includes(c))) say(`${w}: ${c} says nothing about ${C.culprit}`); }
    if (s.help && !C.steps.some((x) => x.id === s.help.step && x.kind === 'photos')) say(`${w}: help.step does not exist`);
  }
  if (s.kind === 'pair') { s.sets.flat().forEach(seen); if (s.sets[0].some((c) => s.sets[1].includes(c))) say(`${w}: a card is on both sides`); if (s.about === C.culprit) say(`${w}: about the culprit`); }
  if (s.kind === 'end') for (const p of S) if (!s.trust[p]) say(`${w}: no answer for who trusted ${p} least`);
}
for (const [c, k] of Object.entries(C.cards)) {
  if (!got.includes(c)) say(`card ${c} is never found`);
  if (!k.alt) say(`card ${c}: no alt`);
  for (const x of [k, k.later]) if (x?.said) who(x.said, `card ${c}`);
  if (k.later && (!C.steps.some((s) => s.id === k.later.from) || !k.later.alt || !k.later.pic)) say(`card ${c}: later needs a step, a picture and an alt`);
}
if (new Set(Object.values(C.cards).map((c) => c.nr)).size !== Object.keys(C.cards).length) say('two cards have the same number');
if (C.steps.at(-1).kind !== 'end') say('the last step is not the ending');
if (C.nr > 1) {
  if (!C.helper || !C.people[C.helper]) say('no helper: who gives the hints?');
  if (!C.steps.some((s) => s.kind === 'flip' || s.kind === 'order')) say('nothing new: use flip or order');
  if (!Array.isArray(C.steps.at(-1).confess)) say('nobody confesses');
  const kinds = new Set(clues.map(([k]) => k)); if (kinds.size < 3) say('at least three different proofs');
  const rounds = C.steps.filter((s) => s.kind === 'room').length; if (rounds < 3) say(`only ${rounds} search rounds`);
  if (C.steps.length < 17 || C.steps.length > 26) say(`${C.steps.length} steps`);
}

// ---- the words -------------------------------------------------------------------------------------
let words = 0;
(function walk(v, k) {
  if (typeof v === 'string') {
    if (k === 'alt' || !/ /.test(v)) return;
    words += v.split(/\s+/).length;
    for (const x of v.split(/(?<=[.!?])\s+/)) if (x.length > 90) say(`too long (${x.length}): ${x}`);
    if (/[\u2013\u2014]| - |hoofdstuk|level/i.test(v)) say(`not a word for this game: ${v}`);
  } else if (v && typeof v === 'object') for (const [a, b] of Object.entries(v)) walk(b, Array.isArray(v) ? k : a);
})(C, '');

// ---- the drawings ----------------------------------------------------------------------------------
const known = { bloem: PORTRAITS.professor, sjaak: PORTRAITS.koopman, tol: PORTRAITS.winkelier, pip: PORTRAITS.pip, ...Object.fromEntries(Object.entries(C.fromPip || {}).map(([k, p]) => [k, PORTRAITS[p] || say(`js/pip.js has no portrait ${p}`)])), ...faces?.FACES };
if (faces) for (const f of [...heard, ...Object.values(C.evening || {})]) if (!known[f]) say(`no portrait for ${f}`);
if (art) {
  for (const [c, k] of Object.entries(C.cards)) for (const p of [c, k.later?.pic]) if (p && !art.CARDS[p]) say(`no picture ${p} for card ${c}`);
  for (const s of C.steps) {
    if (s.kind === 'flip') for (const i of [0, 1]) if (typeof art.FLIP?.[s.id]?.[i] !== 'string') say(`step ${s.id}: photo ${i + 1} is not drawn`);
    if (s.kind === 'order') for (const i of s.items) if (!art.ORDER?.[i.id]) say(`step ${s.id}: no picture ${i.id}`);
    if (s.kind === 'quiz') for (const o of s.options) if (o.picture && !art.PICTURES?.[o.picture]) say(`step ${s.id}: no picture ${o.picture}`);
  }
  for (const [r, R] of Object.entries(C.rooms)) for (const t of Object.keys(R.traces)) if (!art.TRACES[t]) say(`no drawing for trace ${t} (${r})`);
  for (const c of C.steps.filter((s) => s.kind === 'cross').flatMap((s) => s.cards)) if (!art.HELP[c]) say(`no help picture for ${c}`);
  for (const k of ['gap', 'whole', 'window', 'corner']) if (!art.END[k]) say(`no END.${k}`);
  if (!(art.GAP?.x > 0 && art.GAP?.y > 0)) say('no GAP: where does the last piece belong?');
  const all = JSON.stringify({ ...art, ...faces, ...menu });
  for (const m of all.matchAll(/\bid=\\"([^"\\]+)/g)) if (!/^[a-z]{2}-/.test(m[1])) say(`id ${m[1]} needs a prefix of its own`);
  if (/undefined|NaN/.test(all)) say('undefined or NaN in a drawing');
}
for (const [n, m] of [['art', art], ['faces', faces], ['menu', menu]]) if (!m) console.log(`note: js/cases/${id}-${n}.js is not there yet`);
console.log(bad ? `${bad} problem(s)` : `ok: ${C.title}: ${C.steps.length} steps, ${Object.keys(C.cards).length} cards, about ${words} words in the file, one culprit, also without any single clue`);
process.exit(bad ? 1 : 0);
