// Checks who plays and what is kept for whom (js/players.js): node tools/players-check.mjs
import { createPlayers, LEVELS, MAX, NAME_MAX, PICS } from '../js/players.js';
import { PICS as DRAWN } from '../js/puzzle-samen-data.js';

let bad = 0, n = 0;
const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('FAIL', what, '\n  got ', got, '\n  want', want); } };
// Like the real one: the keys are own properties, the functions are not.
class Box { getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; } setItem(k, v) { this[k] = String(v); } removeItem(k) { delete this[k]; } }
const visit = (local, session = new Box()) => createPlayers({ local: () => local, session: () => session });

for (const p of PICS) is(`drawing ${p}`, !!DRAWN[p], true);
is('a picture for everybody', PICS.length >= MAX && new Set(PICS).size === PICS.length, true);

// Somebody who has played for weeks and now gets the new version.
const old = new Box(), was = { 'vv:medals': '{"eerste":"2026-12-22","nacht":"2026-12-23"}', 'vv:difficulty': '"moeilijk"', 'vv:bubbel:setup': '{"level":"meester","n":{"meester":7}}', 'vv:muted': '1', 'vv:install': '5' };
Object.assign(old, was);
let p = visit(old);
is('nothing is written by looking', { ...old }, was);
is('one player, not in use', [p.list().length, p.used(), p.ask()], [1, false, false]);
is('old progress', [p.store.get('difficulty', 'normaal'), p.store.get('bubbel:setup', null).level, p.medals('')], ['moeilijk', 'meester', 2]);
is('no level, no defaults', p.store.get('roundType', 'woorden'), 'woorden');
is('has', [p.store.has('bubbel'), p.store.has('pong')], [true, false]);
is('name when there is none', p.nameOf(p.now), 'Speler 1');

// A child comes along.
const kid = p.add({ name: '  Noor <b>', pic: 'eend', level: 'klein' });
is('cleaned', [kid.name, kid.pic, kid.level], ['Noor b', 'eend', 'klein']);
is('still the first one here', p.now.id, '');
is('the next visit asks', visit(old).ask(), true);
const tab = new Box();
visit(old, tab).choose(kid.id);
let k = visit(old, tab);
is('now it is Noor', [k.now.id, k.ask()], [kid.id, false]);
is('starts small', [k.store.get('roundType', 'woorden'), k.store.get('difficulty', 'normaal'), k.store.get('leg:keuze', null)], ['plaatjes', 'makkelijk', { n: 12 }]);
is('starts empty', [k.store.get('medals', {}), k.store.get('bubbel:setup', null), k.store.has('bubbel'), k.store.has('leg')], [{}, null, false, false]);
is('own name in a link', k.store.get('verstop:naam', ''), 'Noor b');
k.store.set('roundType', 'schaduw'); k.store.set('medals', { eerste: '2026-12-28' }); k.store.set('bubbel:setup', { level: 'normaal' });
is('own choice wins', k.store.get('roundType', 'woorden'), 'schaduw');
is('the first one keeps everything', Object.fromEntries(Object.keys(was).map((x) => [x, old[x]])), was);
is('medals apart', [k.medals(''), k.medals(kid.id)], [2, 1]);
const given = k.store.get('leg:keuze', null); given.n = 99;
is('defaults are not shared', k.store.get('leg:keuze', null), { n: 12 });

// Another level later on: only what was never chosen moves along.
is('change', k.change(kid.id, { level: 'groot', name: 'Noor' }), true);
k = visit(old, tab);
is('grown', [k.store.get('difficulty', ''), k.store.get('roundType', 'woorden'), k.store.get('pong:setup', null), k.store.get('bubbel:setup', null)], ['normaal', 'schaduw', { level: 'normaal' }, { level: 'normaal' }]);
is('a new visit begins with the last one', visit(old).now.id, kid.id);

// Two tabs: who plays in the one does not change in the other.
const tab2 = new Box(); visit(old, tab2).choose('');
is('two tabs', [visit(old, tab).now.id, visit(old, tab2).now.id], [kid.id, '']);

// Taking somebody away takes only their own things.
is('remove', k.remove(kid.id), true);
is('gone', Object.keys(old).filter((x) => x.includes('@')), []);
is('the rest is there', Object.fromEntries(Object.keys(was).map((x) => [x, old[x]])), was);
is('a tab of somebody who is gone', visit(old, tab).now.id, '');
is('the last one stays', visit(old).remove(''), false);
const opa = visit(old).add({ name: 'Opa', pic: 'kat', level: 'groot' });
visit(old, tab2).store.set('zen', true);
is('the first one can go too', visit(old).remove(''), true);
is('then this is left', Object.keys(old).sort(), ['vv:install', 'vv:muted', 'vv:spelers']);
is('and it is Opa', [visit(old).now.id, visit(old).ask()], [opa.id, false]);

// Up to MAX, all with their own picture.
const full = new Box(), many = visit(full);
for (let i = 1; i < MAX; i++) many.add({ name: `S${i}`, pic: many.free(), level: 'lezer' });
is('full', [many.list().length, many.add({ name: 'te veel' }), new Set(many.list().map((x) => x.pic)).size, new Set(many.list().map((x) => x.id)).size], [MAX, null, MAX, MAX]);
is('long name', many.change('', { name: 'x'.repeat(50) }) && many.list()[0].name.length, NAME_MAX);

// Damaged, or no storage at all: a game that works, without players.
for (const junk of ['{', 'null', '[]', '{"list":[]}', '{"list":[{"id":"../x"},null,7]}', '{"list":"x"}']) {
  const b = new Box(); b['vv:spelers'] = junk; b['vv:zen'] = 'true';
  is(`junk ${junk}`, [visit(b).now.id, visit(b).store.get('zen', false), visit(b).ask()], ['', true, false]);
}
const none = () => { throw new Error('denied'); }, shut = createPlayers({ local: none, session: none });
shut.store.set('zen', true);
is('no storage', [shut.now.id, shut.store.get('zen', 'd'), shut.works(), shut.ask(), shut.add({ name: 'x' }), shut.store.has('x')], ['', 'd', false, false, null, false]);
is('works leaves nothing', (visit(full).works(), Object.keys(full).filter((x) => x.includes('?'))), []);
is('levels', Object.keys(LEVELS), ['klein', 'lezer', 'groot']);

console.log(`${n} checks, bad ${bad}`);
process.exit(bad ? 1 : 0);
