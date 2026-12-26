// node tools/check-qr.mjs: js/qr.js still draws what it drew when every length from 1 to 412 bytes was read back by a
// real reader (jsQR) and compared square by square with another maker (python qrcode), 2026-12-26.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { qr, qrSvg } from '../js/qr.js';

const all = createHash('sha256');
for (let n = 1; n <= 412; n++) all.update(qr('https://marco-brok.github.io/verborgen-voorwerpen/#2Zo%C3%AB.'.slice(0, n).padEnd(n, 'aZ3k9Qx').slice(0, n)).map((r) => r.map(Number).join('')).join(''));
assert.equal(all.digest('hex'), '0a965a02e14185469d567e18179b187f5a233023f22e4219b0f00c4437593e14');
assert.equal(qr('x'.repeat(413)), null);
assert.equal(qrSvg('x'.repeat(413)), null);
console.log('ok');
