// node tools/check-hide.mjs: links of "Verstop het zelf" survive the round trip, and nothing damaged gets in.
import assert from 'node:assert/strict';
import { SCENES } from '../js/scenes/index.js';
import { encode, decode, findLink, resolve, cleanName, isLink, STEP, COUNT, SIZES, TURNS } from '../js/hidecode.js';

const R = (n) => Math.floor(Math.random() * n);
const make = (n) => Array.from({ length: 48 }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, n)
  .map((i) => ({ i, x: R(201) * STEP, y: R(126) * STEP, size: R(SIZES), turn: R(TURNS) }));

for (let k = 0; k < 20000; k++) {
  const from = ['', 'Opa', 'Zoë en Bo', 'Jan-Piet 2', 'Оля'][k % 5], room = SCENES[k % SCENES.length];
  const d = { room, from, items: make(1 + (k % 12)) }, h = encode(d);
  assert.match(h, /^#[A-Za-z0-9.%-]+[A-Za-z0-9]$/);
  assert.ok(isLink(h));
  assert.deepEqual(decode(h), d);
  assert.deepEqual(decode(`${h}.`), d);            // the end of a sentence stuck to it
  // pasted: the whole message, two of them of which the first is cut off, an address bar that shows the name as it is
  assert.equal(findLink(`Vind jij ze?\nhttps://x.nl/${h}\nGroetjes!`), h);
  // (2 off: no whole link has that length. With 4 or 5 off it has, for one object less, and the check lets 1 in 400 through)
  assert.equal(findLink(`x/${h.slice(0, -2)} en x/${h}`), h);
  assert.equal(findLink(`https://x.nl/${decodeURIComponent(h)}`), h);
}
const worst = { room: 'keuken', from: '', items: [{ i: 47, x: 1600, y: 1000, size: SIZES - 1, turn: TURNS - 1 }] };
assert.deepEqual(decode(encode(worst)), worst);

assert.ok(encode({ room: 'speelgoedwinkel', from: '', items: make(COUNT) }).length <= 43);
assert.equal(encode({ ...worst, room: 'nergens' }), null);

// These links are out in the world: they have to stay readable.
const old = { room: 'keuken', from: 'Opa', items: [{ i: 0, x: 0, y: 0, size: 0, turn: 0 }, { i: 19, x: 812, y: 455, size: 4, turn: 23 }] };
assert.deepEqual(decode('#v1.keuken.Opa.000000033oenrbyc'), old);
const long = '#v1.speelgoedwinkel.Zo%C3%AB%20en%20Bo.0h6ez6005pytcv33n8y7q15jo2kl1wz2dqs0x8lt9n2lvycsi1j3klspwr';
assert.deepEqual(decode(long), {"room":"speelgoedwinkel","from":"Zoë en Bo","items":[{"i":3,"x":0,"y":1000,"size":0,"turn":0},{"i":0,"x":1600,"y":0,"size":1,"turn":7},{"i":19,"x":803,"y":455,"size":2,"turn":14},{"i":7,"x":411,"y":701,"size":3,"turn":21},{"i":12,"x":77,"y":33,"size":4,"turn":4},{"i":5,"x":1290,"y":512,"size":5,"turn":11},{"i":16,"x":640,"y":268,"size":6,"turn":18},{"i":9,"x":999,"y":850,"size":7,"turn":1}]});
assert.equal(findLink(`Vind jij ze? https://x.nl/${long} Groetjes`), long);
const now = { room: 'ruimteschip', from: 'Zoë en Bo', items: [{ i: 0, x: 0, y: 0, size: 0, turn: 0 }, { i: 19, x: 816, y: 456, size: 4, turn: 23 }] };
assert.equal(encode(now), '#2Zo%C3%AB%20en%20Bo.A4KxslUY4SDq');
assert.deepEqual(decode('#2Zo%C3%AB%20en%20Bo.A4KxslUY4SDq'), now);

let through = 0, tried = 0;
for (let k = 0; k < 20000; k++) {
  const h = encode({ room: 'keuken', from: 'Opa', items: make(COUNT) }), at = 6 + R(h.length - 6);
  const bad = k % 2 ? h.slice(0, at) : h.slice(0, at) + 'abc123'[R(6)] + h.slice(at + 1);
  if (bad === h) continue;
  tried++;
  if (decode(bad)) through++;
}
assert.ok(through / tried < 0.01, `${through} of ${tried} damaged links got through`);
for (const h of ['', '#', '#v1', '#v1...', '#v2.keuken..0000000aa', '#v1.keuken.%E0%A4%A.000000000', '#v1.keuken.<b>.000000000', null, undefined, '#v1.../x..00']) assert.equal(decode(h), null);
for (const t of ['', 'hallo', 'https://x.nl/', '#v1.', '#v1.keuken.Opa.kapot', '#2Opa.kapot', '#1 van de 8', '#2 is kwijt. Echt']) assert.equal(findLink(t), null);
assert.equal(cleanName('  <img src=x>  Oma.  '), 'img srcx Oma');
for (const id of SCENES) {
  const s = (await import(`../js/scenes/${id}.js`)).default;
  assert.ok(s.objects.length <= 48);
  assert.ok(resolve(s, decode(encode({ room: id, from: '', items: s.objects.slice(0, 8).map((_, i) => ({ i, x: 1, y: 1, size: 4, turn: 0 })) })).items));
  assert.equal(resolve(s, [{ i: 47, x: 0, y: 0, size: 0, turn: 0 }]), null);
}
console.log('ok');
