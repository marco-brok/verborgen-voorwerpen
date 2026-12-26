// node tools/check-hide.mjs: links of "Verstop het zelf" survive the round trip, and nothing damaged gets in.
import assert from 'node:assert/strict';
import { SCENES } from '../js/scenes/index.js';
import { encode, decode, findLink, resolve, cleanName, COUNT, SIZES, TURNS } from '../js/hidecode.js';

const R = (n) => Math.floor(Math.random() * n);
const make = (n) => Array.from({ length: 48 }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, n)
  .map((i) => ({ i, x: R(1601), y: R(1001), size: R(SIZES), turn: R(TURNS) }));

for (let k = 0; k < 20000; k++) {
  const from = ['', 'Opa', 'Zoë en Bo', 'Jan-Piet 2', 'Оля'][k % 5], room = SCENES[k % SCENES.length];
  const d = { room, from, items: make(1 + (k % 12)) }, h = encode(d);
  assert.match(h, /^#[A-Za-z0-9.%-]+[a-z0-9]$/);
  assert.deepEqual(decode(h), d);
  assert.deepEqual(decode(`${h}.`), d);            // the end of a sentence stuck to it
  // pasted: the whole message, two of them of which the first is cut off, an address bar that shows the name as it is
  assert.equal(findLink(`Vind jij ze?\nhttps://x.nl/${h}\nGroetjes!`), h);
  assert.equal(findLink(`x/${h.slice(0, -4)} en x/${h}`), h);
  assert.equal(findLink(`https://x.nl/${decodeURIComponent(h)}`), h);
}
const worst = { room: 'keuken', from: '', items: [{ i: 47, x: 1600, y: 1000, size: SIZES - 1, turn: TURNS - 1 }] };
assert.deepEqual(decode(encode(worst)), worst);

// This link is out in the world: it has to stay readable.
const old = { room: 'keuken', from: 'Opa', items: [{ i: 0, x: 0, y: 0, size: 0, turn: 0 }, { i: 19, x: 812, y: 455, size: 4, turn: 23 }] };
assert.equal(encode(old), '#v1.keuken.Opa.000000033oenrbyc');
assert.deepEqual(decode('#v1.keuken.Opa.000000033oenrbyc'), old);

let through = 0, tried = 0;
for (let k = 0; k < 20000; k++) {
  const h = encode({ room: 'keuken', from: 'Opa', items: make(COUNT) }), at = 15 + R(h.length - 15);
  const bad = k % 2 ? h.slice(0, at) : h.slice(0, at) + 'abc123'[R(6)] + h.slice(at + 1);
  if (bad === h) continue;
  tried++;
  if (decode(bad)) through++;
}
assert.ok(through / tried < 0.01, `${through} of ${tried} damaged links got through`);
for (const h of ['', '#', '#v1', '#v1...', '#v2.keuken..0000000aa', '#v1.keuken.%E0%A4%A.000000000', '#v1.keuken.<b>.000000000', null, undefined, '#v1.../x..00']) assert.equal(decode(h), null);
for (const t of ['', 'hallo', 'https://x.nl/', '#v1.', '#v1.keuken.Opa.kapot']) assert.equal(findLink(t), null);
assert.equal(cleanName('  <img src=x>  Oma.  '), 'img srcx Oma');
for (const id of SCENES) {
  const s = (await import(`../js/scenes/${id}.js`)).default;
  assert.ok(s.objects.length <= 48);
  assert.ok(resolve(s, decode(encode({ room: id, from: '', items: s.objects.slice(0, 8).map((_, i) => ({ i, x: 1, y: 1, size: 4, turn: 0 })) })).items));
  assert.equal(resolve(s, [{ i: 47, x: 0, y: 0, size: 0, turn: 0 }]), null);
}
console.log('ok');
