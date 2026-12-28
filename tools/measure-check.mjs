// node tools/measure-check.mjs: does counting (js/measure.js) send only what the privacy text in index.html says?
import { readFileSync } from 'node:fs';
import { createMeasure, body, HOST, PAGE, WEBSITE, NAME_MAX } from '../js/measure.js';
import { PUZZLES } from '../js/puzzles.js';
import { CASES } from '../js/cases/index.js';

let n = 0, bad = 0;
const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('BAD', what, JSON.stringify(got), 'instead of', JSON.stringify(want)); } };
const box = (o = {}) => ({ o, getItem: (k) => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); }, removeItem: (k) => { delete o[k]; } });
const locked = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } };
const make = (more = {}) => { const out = []; return { out, m: createMeasure({ host: HOST, nav: { onLine: true }, local: box(), session: box(), post: (b) => { out.push(b); }, ...more }) }; };
const play = (m) => { m.visit(); const c = m.of('Memory'); c('begonnen', '12 kaartjes', { soort: 'samen' }); c('klaar', '12 kaartjes', { soort: 'samen' }); };

// what goes out, to the letter
{
  const { m, out } = make(), base = { website: WEBSITE, hostname: HOST, url: PAGE }, data = { niveau: '12 kaartjes', soort: 'samen' };
  play(m); m.visit();
  is('a visit and a game', out, [
    { type: 'event', payload: base },
    { type: 'event', payload: { ...base, name: 'Memory begonnen', data } },
    { type: 'event', payload: { ...base, name: 'Memory klaar', data } },
  ]);
}
// going on is not beginning again; again after the end is
{
  const { m, out } = make(), c = m.of('Pong');
  for (const s of ['begonnen', 'begonnen', 'klaar', 'begonnen']) c(s, 'normaal');
  c('begonnen', 'moeilijk');
  is('beginning', out.map((b) => `${b.payload.name} ${b.payload.data.niveau}`), ['Pong begonnen normaal', 'Pong klaar normaal', 'Pong begonnen normaal', 'Pong begonnen moeilijk']);
}
is('a numbered level', (() => { const { m, out } = make(); m.of('Rugzak')('begonnen', 2); return out[0].payload.data; })(), { niveau: 'moeilijk' });
is('no level', (() => { const { m, out } = make(); m.of('Kleurplaat')('begonnen'); return 'data' in out[0].payload; })(), false);
is('soft hyphens go', body({ game: 'Kruiswoord\u00ADpuzzel', step: 'klaar' }).payload.name, 'Kruiswoordpuzzel klaar');

// when nothing may go out
for (const [what, more] of Object.entries({
  'another host': { host: 'localhost' }, 'no internet': { nav: { onLine: false } }, 'do not track': { nav: { doNotTrack: '1' } },
  'global privacy control': { nav: { globalPrivacyControl: true } }, 'switched off': { local: box({ 'vv:tellen': 'false' }) },
})) { const { m, out } = make(more); play(m); is(what, out.length, 0); }
{
  const local = box(), { m, out } = make({ local });
  m.set(false); play(m); is('off', [out.length, m.on(), local.o], [0, false, { 'vv:tellen': 'false' }]);
  m.set(true); play(m); is('on again', [out.length > 0, m.on(), local.o], [true, true, {}]);
}
// it never throws
for (const more of [{ local: locked, session: locked }, { post() { throw new Error('no'); } }, { post: () => Promise.reject(new Error('no')) }]) {
  let ok = true; try { play(make(more).m); } catch { ok = false; } is('never throws', ok, true);
}

// every game says when it begins and when it is finished, and its name fits
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
for (const { id } of PUZZLES) {
  const own = read(`js/puzzle-${id}.js`), src = /o\.count/.test(own) ? own : read('js/puzzle-kruis-play.js');
  for (const s of ['begonnen', 'klaar']) is(`${id}: ${s}`, src.split(`o.count?.('${s}'`).length - 1, 1);
  const title = own.match(/title: '([^']+)'/)[1];
  is(`${id}: length`, `${title} begonnen`.length <= NAME_MAX, true);
}
for (const f of ['differences', 'storymode', 'casemode']) for (const s of ['begonnen', 'klaar']) is(`${f}: ${s}`, read(`js/${f}.js`).split(`o.count?.('${s}'`).length - 1, 1);
for (const c of CASES) is(`case ${c.data.title}`, !!c.data.title && `Zaak ${c.data.title} begonnen`.length <= NAME_MAX, true);

// nobody else talks to a server, and the text for the player is there
is('address in one place', read('js/game.js').includes('pikapod') || read('index.html').includes('pikapod'), false);
is('privacy text', /<summary>Privacy<\/summary>/.test(read('index.html')) && read('index.html').includes('id="opt-count"'), true);
is('no players in here', /players|nameOf/.test(read('js/measure.js').replace(/\/\/.*/g, '')), false);

console.log(`${n} checks, bad ${bad}`);
process.exit(bad ? 1 : 0);
