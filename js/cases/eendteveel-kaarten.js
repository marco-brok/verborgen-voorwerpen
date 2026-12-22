// Zaak 2: the evidence cards, the photos to put in order and the pictures of the last question. DATA ONLY: SVG strings
// for a viewBox of 0 0 400 300, no DOM, one id (the glass of the mirror).
//
// The drawings are evidence. The duck, the lock of hair, the label, the scarf, the hats and the signs come from
// eendteveel-vormen.js. On `eend2` and on `paard` the lock is the very same piece, as large and as tilted.

import { P, L, R, E, G, INK, SCARF, COAT, mane, label, duck, scarfEnd, HATS, hook, SIGNS, oliebol, RACK, shelf } from './eendteveel-vormen.js';

const n = (v) => +v.toFixed(2);
const C = (x, y, r, ...ink) => E(x, y, r, r, ...ink);
const faint = (o, ...s) => `<g opacity="${o}">${s.join('')}</g>`;
// The shapes are made for the rooms. Here they are five to eight times as large, and so would be their outline: same shape, thinner pen.
const thin = (svg, k) => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${n(w * k)}"`);
// The same row of numbers every time, so a picture never changes.
const dice = (seed) => (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
const many = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join('');

const WOOD = '#a8703f', WOOD_D = '#4f2e16', WOOD_L = '#c99258', GOLD = '#e2b04a', GOLD_D = '#8a6020', CREAM = '#f4e6c6', MINT = '#8fc9ae', MINT_D = '#3f7c66', RED = '#c4473c', RED_D = '#7a241f';
const LABEL = 1.7;      // the size of the label, on the duck and on the book
// The hand on both labels. Drawn, so it is the same everywhere: each letter from its place on the line, and how wide it is.
const HANDWRITING = {
  P: ['v-10q5.4 -.8 5.4 2.6t-5.4 2.9', 6.4], a: ['m3.8 -5q-.7 -1.2 -1.9 -1.2q-1.9 0 -1.9 3.2t1.7 3q1.6 0 2.1 -2.8m0 -3.3v4.8q0 1.5 1 1.3', 6], s: ['m3.4 -5.3q-.4 -.9 -1.6 -.9q-1.6 0 -1.6 1.6q0 1.2 1.6 1.6q1.7 .4 1.7 1.6q0 1.4 -1.7 1.4q-1.2 0 -1.8 -1', 4.8],
  k: ['v-10m3.5 3.9l-3.5 3.3l3.7 2.8', 5.1], i: ['m0 -6v4.7q0 1.4 1 1.2m-1 -8.9v.1', 2.8], j: ['m.9 -6v7.2q0 2.2 -1.8 1.9m1.8 -12.1v.1', 2.9], e: ['m.2 -3.3h3.4q.2 -2.9 -1.6 -2.9q-2 0 -2 3.1t2.2 3.1q1.1 0 1.6 -1.1', 5.1],
  n: ['m0 -6v6m0 -3.6q.5 -2.6 2.1 -2.6q1.6 0 1.6 2.2v4', 5.2], o: ['m2.1 -6.2q-2.1 0 -2.1 3.1t2.1 3.1t2.1 -3.1t-2.1 -3.1', 5.7], p: ['m0 -6v9.4m0 -7.6q.6 -2 2 -2q1.9 0 1.9 3.1t-1.9 3.1q-1.4 0 -2 -1.6', 5.4],
  m: ['m0 -6v6m0 -4q.4 -2.2 1.7 -2.2q1.2 0 1.2 2v4.2m0 -4q.4 -2.2 1.7 -2.2q1.2 0 1.2 2v4.2', 7.2], u: ['m0 -6v3.8q0 2.2 1.6 2.2q1.5 0 2.1 -2.4m0 -3.6v6', 5.3], r: ['m0 -6v6m0 -3.2q.5 -3 2.7 -2.8', 4.2],
  1: ['m0 -7.4l2.2 -2.6v10', 4.3], 2: ['m.2 -7.8q.4 -2.2 2.2 -2.2q2.1 0 2.1 2.4q0 2.4 -4.5 7.6h4.9', 6.2], '!': ['m0 -10v6.6m0 3.3v.1', 1], ' ': ['', 2.5],
};
const written = (text) => { let at = 0; return [...text].map((c) => { const d = `M${n(at)} 0${HANDWRITING[c][0]}`; at += HANDWRITING[c][1] + 0.2; return d; }).join(''); };
// The label as it is everywhere, with the clock smaller and to the left, so there is room for words. The hole for the string stays free.
const tag = (words) => {
  const [paper, hole, ...clock] = label().split('/>').slice(0, -1).map((s) => s + '/>');
  return paper + hole + G(-22.6, 0, clock.join(''), 0.76) + words.map((t, i) => `<g transform="translate(-2 ${i * 19.6 - 5}) skewX(-7) scale(.93 1.15)">${L(written(t), '#5a3a22', 1.55)}</g>`).join('');
};
// The middle of the hole, for a label at x, y.
const holeOf = (x, y, s, turn) => { const a = turn * Math.PI / 180; return `${n(x - 43 * s * Math.cos(a))} ${n(y - 43 * s * Math.sin(a))}`; };

// ---- 1 the box ----------------------------------------------------------------------------------------------
const straw = (() => {
  const r = dice(7), tones = ['#f7dc8c', '#c98f2c', '#f0c75c', '#a87222'];
  const stalks = (count, x0, y0, x1, y1, lean, long) => {
    const d = ['', '', '', ''];
    for (let i = 0; i < count; i++) { const a = lean(r), l = r(long * 0.6, long), x = r(x0, x1), y = r(y0, y1), dx = Math.cos(a) * l, dy = Math.sin(a) * l; d[i % 4] += `M${n(x - dx / 2)} ${n(y - dy / 2)}q${n(dx / 2 - dy * 0.12)} ${n(dy / 2 + dx * 0.12)} ${n(dx)} ${n(dy)}`; }
    return d.map((s, i) => L(s, tones[i], 2.4)).join('');
  };
  return { loose: stalks(250, 34, 98, 256, 268, (q) => q(0, 3.14), 34), flat: stalks(46, 88, 140, 204, 226, (q) => q(-0.16, 0.16), 44) };
})();
const HOLLOW = 'M70 124Q146 117 222 123Q228 182 223 243Q146 249 69 244Q64 182 70 124Z';
const doos = R(0, 0, 400, 300, '#7b5333') + [['#b57773', 330], ['#5d8885', 296], ['#c98f8f', 256], ['#7fa7a2', 216], ['#e0b3ad', 176]].map(([c, q]) => C(150, 186, q, c, '#4a3a34', 1.6) + `<circle cx="150" cy="186" r="${q - 7}" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="8 6" opacity=".35"/>`).join('')
  + '<path d="M210 0H400V150L190 300H-20V160Z" fill="#ffeaa6" opacity=".3"/>' + [[150, 30], [96, 52], [186, 58], [330, 262], [352, 236], [306, 284]].map(([x, y], i) => C(x, y, 2 + (i % 2), '#fff8df')).join('')
  // the lid, against the box
  + G(292, 96, faint(0.3, R(-112, -78, 236, 178, '#1c100a', 'none', 0, 6)) + R(-118, -88, 236, 178, WOOD, WOOD_D, 4, 5) + L('M-116 -30H116M-116 30H116', WOOD_D, 2.6) + L('M-104 -62Q-40 -68 20 -60M-60 -46Q0 -42 60 -48M-90 4Q-20 -4 50 6M20 52Q70 46 108 54M-100 62Q-50 68 0 60', '#8a5a2e', 2)
    + C(47, -4, 54, CREAM, GOLD_D, 4) + C(47, -4, 47, 'none', '#dcc48e', 2.2) + G(47, -2, oliebol(39)), 1, 9)
  + G(-5, 0, faint(0.35, R(20, 88, 262, 212, '#1c100a', 'none', 0, 6))
  + R(12, 76, 266, 214, WOOD, WOOD_D, 4.4, 5) + L('M14 78L34 98M276 78L256 98M14 288L34 268M276 288L256 268', WOOD_D, 2.6) + L('M44 87H240M60 280H226M23 118V250M267 112V240', WOOD_L, 3)
  + R(32, 96, 226, 174, '#6e4210', WOOD_D, 3, 3) + R(34, 98, 222, 170, '#dba93f') + straw.loose
  + P(HOLLOW, '#83551a', '#5c390c', 4) + P('M82 146Q146 140 217 145Q220 186 216 236Q146 242 80 238Q78 190 82 146Z', '#c38d36') + straw.flat
  + L('M58 150l26 -8M62 206l24 10M100 252l10 -22M178 254l-6 -24M232 176l-24 6M232 224l-20 -10M120 112l6 20M196 110l-10 22', '#f7dc8c', 2.8));

// ---- 2 the sketch ----------------------------------------------------------------------------------------------
const PAPER = '#ecd9a8', PENCIL = '#5f4a30';
// Grandpa's hand: every pencil line twice, and the paint a little past the line.
const sketched = (() => {
  const d = duck({ ripple: false, ring: false, body: '#f0c752' }), line = d.replace(/fill="#\w+"/g, 'fill="none"').replace(/stroke="#\w+"/g, `stroke="${PENCIL}"`);
  return G(0.9, 0.7, d.replace(/ stroke="#\w+"/g, '')) + thin(line, 0.8) + faint(0.55, G(-0.7, 0.5, thin(line, 0.36), 1, -2.4)) + L('M8.4 4.6l5.4 -5.2M4 6.4l8.6 -8.4M-.6 7.2l6 -5.8', PENCIL, 0.55) + E(5.6, -21, 3.3, 3.3, 'none', '#5d6b8c', 1.5);
})();
// The horse without the line of the neck through its jaw and its eye.
const MARKS = { ...SIGNS, paard: SIGNS.paard.replace('M-22 -6 L-40 -44 Q-44 -56 -30 -56 L-20 -52 L-2 -14 M', 'M-22 -6L-34 -38M-30 -54L-20 -52M') };
const schets = R(0, 0, 400, 300, '#6e4526') + R(3, 3, 394, 294, 'none', '#a8703f', 4) + R(13, 13, 374, 274, PAPER, '#3f2412', 3)
  + P('M15 15H60Q24 26 15 62ZM385 15H330Q376 26 385 72ZM15 285V236Q26 274 70 285ZM385 285H322Q374 274 385 226Z', '#d6b87c') + faint(0.5, L('M200 16V284', '#cdb27a', 3) + L('M202 16V284', '#fbf0cc', 2))
  // the lines he set out first, along a ruler
  + faint(0.3, L('M26 38H376M22 98H380M24 252H378', PENCIL, 1.3))
  + [['oliebol', 0.76], ['paard', 0.72, -3], ['spook', 0.84], ['hengel', 0.72, -1], ['hoed', 0.7]].map(([sign, size, dx = 0], i) => {
    const x = 56 + i * 72;
    return G(x, 90, sketched, 1.82, [-2, 1, 0, -1, 2][i]) + L(`M${x - 31} 113q5 -5 10 0t10 0t10 0t10 0t10 0t10 0`, '#6f8f9b', 2.6) + L(`M${x} 125q-1.4 10 0 21m-5 -6.4l5 6.8l5.6 -6`, PENCIL, 2.2) + G(x + dx, 206, MARKS[sign], size);
  }).join('');

// ---- 3 the strip of sheet ------------------------------------------------------------------------------------------
// Its torn side fits into the torn eye of HATS.laken, tooth by tooth.
const TEETH = 'L291 109L319 129L290 156L317 182L297 212';
const STRIP = `M172 44L196 34L214 42L238 30L262 40L302 32L296 58L303 74L297 86${TEETH}L303 230L292 246L298 268L278 260L264 284L246 264L228 288L212 268L192 284L178 266Q184 236 172 206Q160 172 172 136Q182 100 170 72Q168 56 172 44Z`;
const lap = R(0, 0, 400, 300, '#7a5434') + L('M322 0L300 300M398 0L392 300M352 40l-2 60M364 170l-3 70', '#5b3c24', 3.4) + P('M196 66L284 -7H300V310H196Z', '#3b5b59', '#26403f', 4)
  + R(-10, 60, 214, 250, '#4f7a78', '#26403f', 5) + L('M0 122H196M0 168H196M0 214H196M0 260H196', '#436a68', 4) + R(20, 50, 52, 260, '#8a5a36', '#4a2e1c', 4.4) + C(46, 132, 8, '#c9a043', '#7a5a1e', 3) + C(46, 236, 8, '#c9a043', '#7a5a1e', 3)
  + R(-10, 42, 222, 48, '#8a5a36', '#4a2e1c', 5, 3) + L('M0 58H84M12 75H70', '#a87448', 3)
  + P('M212 44V178L82 44Z', '#c9a043', '#7a5a1e', 5) + L('M120 53H190', '#f0d68a', 5) + C(138, 64, 5, '#7a5a1e') + C(200, 140, 5, '#7a5a1e')
  + faint(0.32, G(12, 9, P(STRIP, '#120c10')))
  + P(STRIP, '#f7f4ee') + P('M192 62Q188 150 203 272L211 272L219 276Q202 160 204 56ZM250 40Q238 110 246 150Q236 210 247 264L257 273Q246 214 256 152Q248 106 262 42Z', '#e2ddea') + L(STRIP, '#6f6880', 5)
  + P(`M297 86${TEETH}C272 208 256 184 256 149C256 114 272 90 297 86Z`, '#241d33') + L(`M297 86${TEETH}`, '#6f6880', 5)
  + L('M302 72q15 0 20 11M300 232q14 -2 19 10M263 282q-3 8 5 13M193 282q-6 4 -4 13M299 46q12 -5 17 3', '#efeaf3', 2.6)
  // the point of the fitting went through it
  + P('M176 65Q198 60 222 71Q200 87 176 65Z', '#4b4460') + L('M206 78Q214 96 212 122M196 78Q188 92 188 110M214 68Q228 74 240 88', '#b9b3c6', 3) + P('M184 66L203 38L214 68Q199 78 184 66Z', '#c9a043', '#7a5a1e', 4) + L('M203 47L196 64', '#f0d68a', 3);

// ---- 4 the sixth duck: it stays where it is when the label goes up --------------------------------------------------
const cord = (d, w = 4) => L(d, '#6b4a26', w + 3) + L(d, '#f0dfb4', w);
const S = 8, DX = 154, DY = 212;
// The lock, as large as duck() makes it at size S. This one drawing is on the duck and on the horse.
const LOCK = 0.55 * S, lock = (x, y) => G(x, y, mane(CREAM, 1.15) + L('M-20 -53Q-11 -46 -12.4 -33Q-8 -25.5 -1.4 -21.4M-15.6 -50.6Q-8.6 -43 -8.8 -32Q-5.4 -26 -0.6 -22.6', '#cdb684', 0.6), LOCK);
const lone = G(DX, DY, thin(duck({ ring: false, grain: true, ripple: false }), 0.4), S) + L(`M${DX - 70} ${DY + 38}q46 14 104 2M${DX - 34} ${DY - 124}q16 -10 34 -8`, '#c08f24', 2.6)
  + L(`M${DX - 44} ${DY - 140}q14 -12 30 -13`, '#fbe48e', 6) + C(DX - 20, DY - 116.5, 4.2, '#fff');
// What is behind it, once more along the lock: a hair's breadth of the head would show there.
const haired = (behind) => { const at = [DX + 12.6 * S, DY + 9.2 * S]; return G(...at, L('M-14.4 -52.3Q-6 -45.7 -6 -34', behind, 3.4), LOCK) + lock(...at); };
const WORDS = ['Pas kijken', 'om 12 uur!'];
const eend = R(0, 0, 400, 300, '#5fa9b8') + P('M0 0H400V34Q200 -8 0 34Z', '#6d5b72') + P('M-12 27Q200 -16 412 27V60Q200 14 -12 60Z', CREAM, GOLD_D, 4) + L('M-12 65Q200 19 412 65', '#2f6a7a', 6)
  + G(369, 98, duck(), 1.34) + L('M20 104q18 -9 36 0M352 196q16 -8 32 0M8 272q14 -7 28 0M340 266q18 -8 36 0', '#bfe7ef', 4) + E(DX, DY + 40, 186, 40, '#bfe7ef', 'none', 0, 'opacity=".5"')
  + lone + haired('#5fa9b8') + P(`M${DX - 134} ${DY + 40}Q${DX} ${DY + 62} ${DX + 134} ${DY + 38}Q${DX + 100} ${DY + 74} ${DX} ${DY + 74}T${DX - 134} ${DY + 40}Z`, '#8fc8d4', 'none', 0) + L(`M${DX - 118} ${DY + 47}Q${DX} ${DY + 64} ${DX + 116} ${DY + 45}`, '#e4f6f9', 4)
  + G(245, 126, tag(WORDS), LABEL, 7) + cord(`M92 160Q118 184 142 164Q165 146 ${holeOf(245, 126, LABEL, 7)}`);
const SKIN = '#f7d3b4', SKIN_D = '#a0664a';
const eend2 = R(0, 0, 400, 300, '#7e2427') + [[30, 40], [110, 10], [270, 20], [350, 170], [20, 150], [390, 60]].map(([x, y]) => P(`M${x} ${y - 24}L${x + 13} ${y}L${x} ${y + 24}L${x - 13} ${y}Z`, '#8e3a30')).join('')
  + P('M-10 222H410V310H-10Z', '#b98652', '#5e3a1c', 4) + L('M0 244H400M0 286H400M250 262H400', '#a57343', 3) + E(DX + 4, DY + 64, 168, 24, '#f7efe0', '#c9b58a', 3) + E(DX + 4, DY + 62, 150, 18, 'none', '#d8c8a4', 3, 'stroke-dasharray="2 9" stroke-linecap="round"') + E(DX, DY + 64, 118, 11, '#8a6a4a', 'none', 0, 'opacity=".5"')
  + lone
  // Oma lifts the label: one finger behind it, her thumb in front
  + P('M352 212Q346 176 356 146Q360 112 366 92Q374 74 388 80Q402 87 408 104V210Z', SKIN, SKIN_D, 4)
  + G(322, 84, tag(WORDS), 1.5, -62) + cord(`M92 160Q130 184 180 172T${holeOf(322, 84, 1.5, -62)}`) + haired('#7e2427')
  + P('M348 220Q352 196 343 176Q330 150 332 128Q335 110 350 110Q364 112 367 130Q371 152 386 166Q400 178 408 200V226Z', SKIN, SKIN_D, 4) + P('M340 131Q341 117 350 117Q359 119 360 133Q351 140 340 131Z', '#fdeadd', '#d39a7a', 2.6) + L('M350 163q8 -1 13 -6M353 169q8 0 12 -5', '#d39a7a', 2.6)
  + P('M330 304L342 228Q372 216 404 224V304Z', '#8c5a86', '#64395f', 5) + L('M352 250Q350 276 344 300M378 246Q380 272 376 300', '#75486f', 4) + P('M337 238Q338 226 343 215Q374 203 404 212V236Q370 226 337 238Z', CREAM, '#b99f6c', 4);

// ---- 5 the suitcase --------------------------------------------------------------------------------------------------
const TICKET = 'M-42 -26H42V-11A11 11 0 0 0 42 11V26H-42V11A11 11 0 0 0 -42 -11Z';
const cobbles = (seed, y0, y1, h) => { const r = dice(seed); let s = ''; for (let y = y0, row = 0; y < y1; y += h, h *= 1.12, row++) for (let x = -20 - (row % 2) * 26; x < 400;) { const w = h * r(1.5, 2.2); s += R(n(x), n(y), n(w - 5), n(h - 5), ['#97808a', '#8a7584', '#a38b8c', '#7d6b80'][Math.floor(r(0, 4))], 'none', 0, n(h * 0.28)); x += w; } return s; };
const koffer = R(0, 0, 400, 300, '#6d5b72') + cobbles(5, 34, 300, 34) + R(-6, -10, 412, 42, '#9a653c', '#55331e', 4) + L('M0 6H400', '#b98050', 3)
  + E(204, 272, 178, 19, '#231828', 'none', 0, 'opacity=".45"')
  // the sleeve hangs out on the right
  + P('M300 150Q344 132 366 160Q386 196 380 240L336 246Q330 204 306 184Z', '#6f97c8', '#2c4668', 4.6) + P('M331 240L384 233L389 262Q360 274 336 268Z', '#fbf4e4', '#2c4668', 4.4) + C(348, 255, 4.4, '#6f97c8', '#2c4668', 2.4) + L('M344 158Q364 188 360 226M322 172Q342 190 346 214', '#4c74a8', 3.6)
  // the handle
  + L('M150 92V72Q150 48 174 48H214Q238 48 238 72V92', '#3b1f0d', 18) + L('M150 92V72Q150 48 174 48H214Q238 48 238 72V92', '#8a5a32', 8) + R(136, 80, 28, 13, GOLD, GOLD_D, 3, 3) + R(224, 80, 28, 13, GOLD, GOLD_D, 3, 3)
  // the lower half, what is squeezed between, and the upper half that does not close any more
  + P('M42 160H336V240Q336 267 306 269Q190 279 74 269Q42 267 42 240Z', '#935a33', '#3b1f0d', 5)
  + P('M46 168Q60 150 82 160Q108 146 136 162Q166 150 194 162Q226 148 252 160Q292 144 336 156V178Q190 194 46 180Z', '#fbf4e4', '#a89878', 3.4) + P('M196 160Q226 146 252 160Q256 172 250 184Q220 188 198 184Q192 172 196 160Z', '#7fb59a', '#2f5c48', 3.4) + L('M70 166q8 6 6 14M160 164q-4 8 2 16M292 158q-8 8 -6 18', '#cdbf9f', 3)
  + P('M36 158V124Q36 96 72 92Q190 76 306 86Q340 88 342 116V136Q190 170 36 158Z', '#a5673a', '#3b1f0d', 5)
  + L('M54 118Q56 108 76 106Q190 91 300 100Q322 102 324 112', '#c99260', 4.4) + L('M60 253Q190 264 318 253', '#6e3d1c', 3)
  + P('M36 122Q38 95 74 91Q70 122 36 134ZM342 114Q338 88 304 86Q310 116 342 126ZM42 228V240Q42 267 76 269Q74 236 42 226ZM336 228V240Q336 267 302 269Q306 236 336 226Z', '#c99a5c', '#3b1f0d', 4)
  // the strap
  + P('M82 88L114 85L112 273L82 270Z', '#5a2f18', '#2c170a', 4.4) + L('M90 94V264M105 93V266', '#8a5a32', 2) + R(75, 184, 44, 34, 'none', '#2c170a', 12, 6) + R(75, 184, 44, 34, 'none', GOLD, 6.4, 6) + L('M97 186V216', GOLD, 5)
  // whose it is
  + G(216, 205, P(TICKET, '#2c170a').replace('/>', ' opacity=".4" transform="translate(2.4 3.4)"/>') + P(TICKET, '#fbf1d6', '#5a3a22', 2.6) + '<path d="M27 -20V22" fill="none" stroke="#5a3a22" stroke-width="2.6" stroke-linecap="round" stroke-dasharray=".6 5.6"/>' + C(-34.4, -18.6, 2.8, '#5a3a22')
    + L('M-27 12.4V-11L-20.2 2.4L-13.4 -11V12.4M-6.6 -11V12.4M.2 -11V12.4H6.6M21 .6Q21 12.8 16 12.8T11 .6T16 -11.4T21 .6Z', '#2b3a66', 4.4), 1.75, 5)
  + cord('M198 40Q200 56 206 66Q226 108 158.9 167.3M210 40Q213 54 221 64Q252 106 158.9 167.3', 3.2);

// ---- 6 the photo of five o'clock --------------------------------------------------------------------------------------
// Whoever stands beside the camera, in the units of the glass of js/scenes/kermis.js: an ellipse of 27.5 by 35.5 round 0,0.
// Its upper edge leaves only the lowest strip of what is round the neck, so nobody who has such a scarf is ruled out by it.
// The scarf goes round in blocks, as on the portraits.
const DROP = P('M0 -5Q3.8 0 3.3 2.2A3.3 3.3 0 0 1 -3.3 2.2Q-3.8 0 0 -5Z', '#f2fbfd', '#22586a', 1.2) + L('M-1.4 2.4q.4 1.2 1.6 1.4', '#8fc8d4', 0.8);
const under = [[-19, -36], [-13.4, -31.4], [-7.6, -29.2], [-1.4, -29.2], [4.4, -31.4], [10, -36]];
const roll = under.slice(1).map(([x, y], i) => P(`M${under[i]}V-50H${x}V${y}Z`, SCARF[i % 2])).join('') + P(`M${under[0]}Q-14 -31.6 -7.6 -29.2Q-4.5 -28.4 -1.4 -29.2Q5 -31.6 10 -36V-50H-19Z`, 'none', INK, 1.5);
const HAND = P('M-4.8 -2L-5.6 8V14A1.4 1.4 0 0 0 -2.8 14V15.6A1.4 1.4 0 0 0 0 15.6V15A1.4 1.4 0 0 0 2.8 15V13A1.3 1.3 0 0 0 5.4 13V7L8 10.4A1.4 1.4 0 0 0 10.2 8.6L6 1.4L4.8 -2Z', '#f0c49c', '#8a5638', 1.3) + L('M-2.8 14V9.4M0 15V9M2.8 14V9.4', '#8a5638', 0.9);
const inGlass = P('M-31 48L-25.6 -4Q-26 -21 -14 -27L-9 -34H1L6 -28.6Q13.4 -26 12 -15L6.4 2L8 48Z', COAT[0], COAT[1], 1.7) + L('M-17 -6Q-18.6 14 -17.6 40', COAT[1], 1.3) + L('M4.4 -27Q2.6 -4 3 44', COAT[1], 1.3)
  // the arm: wet up to the elbow
  + G(12.4, 3.4, HAND, 1.02, 25) + P('M6 -29.4Q21.6 -27 26.8 -14Q29 -6 24 -1.4L16.8 8L6.4 0L13 -7.6Q11 -12.6 6 -15Z', COAT[0], COAT[1], 1.7) + P('M27.4 -12Q28.6 -5.6 24 -1.4L16.8 8L6.4 0L13 -7.6Q20 -13.4 27.4 -12Z', '#26121e', COAT[1], 1.5) + L('M11.6 -.6L17.4 -7M15.6 3L22 -4.4', '#7d5e73', 1.2)
  // the end hangs in the middle: on the portraits it is on different sides
  + G(-10.6, -31, scarfEnd(11.8, 49, 5), 1, 2) + roll + G(1.8, 28.6, DROP, 0.86) + G(10.6, 25, DROP, 1) + G(19.8, 14.4, DROP, 0.96);
const MX = 254, MY = 157, M = 2.7, glass = `cx="${MX}" cy="${MY}" rx="${n(28 * M)}" ry="${n(36 * M)}"`;
// The booth, a fifth larger than in the room, with Milo behind his window.
const booth = R(-43, 66, 86, 230, MINT, MINT_D, 3, 4) + P('M-54 66Q-34 52 0 10Q34 52 54 66Z', RED, RED_D, 3) + L('M0 12V65M-21 44L-29 65M21 44L29 65', CREAM, 3.4) + C(0, 8, 6, GOLD, GOLD_D, 2)
  + R(-37, 70, 74, 19, CREAM, GOLD_D, 2.4, 3) + '<text x="0" y="83.6" font-family="Verdana, sans-serif" font-size="11.6" font-weight="700" fill="#5a1f1c" text-anchor="middle" textLength="62" lengthAdjust="spacingAndGlyphs">KAARTJES</text>'
  + R(-33, 94, 66, 76, '#f6cd78', GOLD_D, 3, 6)
  // Milo
  + P('M-25 170Q-26 145 -8 142H8Q26 145 25 170Z', '#6f97c8', '#35527c', 2.4) + P('M-8 142L0 151L8 142L5 138H-5Z', '#a9c4e4', '#35527c', 1.6) + C(0, 126, 17, '#eab790', '#9c6a48', 2) + P('M-18.4 125Q-19 101 0 104.6Q19 100 18.4 124Q10 111 -1 113Q-13 113 -18.4 125Z', '#8a4a24', '#55290f', 1.8)
  + C(-6.2, 127, 2, '#2a1a20') + C(6.2, 127, 2, '#2a1a20') + L('M-5.6 134.4Q0 139 5.6 134.4', '#8a3a30', 2)
  + G(19.6, 118, P('M-2.4 -11H2.4V7L0 13L-2.4 7Z', '#f0c23c', '#5a3a12', 1.5) + P('M-2.4 7H2.4L0 13Z', '#f7e0ba', '#5a3a12', 1.2) + C(0, 12.4, 1.2, '#2a1a20') + R(-2.4, -13.6, 4.8, 4, '#e593a8', '#5a3a12', 1.2), 1, 202) + L('M-14 146Q-15.6 139 -13 136M14 146Q15.6 139 13 136', '#3b3a4a', 4) + [-15, 15].map((x) => E(x, 150, 7.4, 8.4, '#3a9a94', '#1b5450', 2) + L(`M${x - 2.6} 146q2.4 2 0 5M${x + 3} 148q-2 2 .4 5`, '#7cc9c2', 1.4)).join('')
  + R(-49, 170, 98, 13, '#9a653c', '#55331e', 2.6, 3) + R(-35, 194, 70, 110, CREAM, '#b99f6c', 2.6, 6) + P('M0 210L6.6 224L22 226L11 237L14 252L0 245L-14 252L-11 237L-22 226L-6.6 224Z', RED, RED_D, 2);
const stamp = ['M-31 -5L-26 -9V9', 'M-19 -9H-9L-15 9', 'M-2 -4V-3.6M-2 4V4.4', 'M13 0Q13 9 8.5 9T4 0T8.5 -9T13 0', 'M27 0Q27 9 22.5 9T18 0T22.5 -9T27 0'].join('');
const spiegel = R(0, 0, 400, 300, '#5a3a6c') + R(96, -10, 20, 320, '#6d4a80', '#c99a3e', 4, 10) + R(MX - 58 * M, -10, 116 * M, 320, CREAM, GOLD_D, 6)
  + G(MX, MY, R(-43.5, -48, 87, 96, MINT, GOLD_D, 1.7, 40) + E(0, 0, 30.4, 38.4, '#cfe4ee', GOLD_D, 7.4) + E(0, 0, 30.4, 38.4, 'none', GOLD, 4.8), M)
  + `<clipPath id="et-spiegel"><ellipse ${glass}/></clipPath><g clip-path="url(#et-spiegel)">${G(MX, MY, inGlass, M)}</g><ellipse ${glass} fill="none" stroke="${GOLD_D}" stroke-width="3"/>`
  + L(`M${MX - 72} ${MY + 6}Q${MX - 72} ${MY - 24} ${MX - 62} ${MY - 48}`, '#fff', 6)
  + many(6, (i) => P(`M${-89 + i * 84} -4H${i * 84 - 5}Q${-15 + i * 84} 33 ${-47 + i * 84} 33T${-89 + i * 84} -4Z`, i % 2 ? CREAM : RED, i % 2 ? '#b99f6c' : RED_D, 4) + C(-47 + i * 84, 35, 6, GOLD, GOLD_D, 2.4))
  + G(62, 44, booth, 1.2) + G(348, 268, L(stamp, '#2c1206', 6.4) + L(stamp, '#ffb545', 3))
  + '<path fill-rule="evenodd" d="M0 0H400V300H0ZM13 13V287H387V13Z" fill="#f8f1e0" stroke="#c9bb98" stroke-width="2"/>';

// ---- 7 the book --------------------------------------------------------------------------------------------------------
const boek = R(0, 0, 400, 300, '#2f6b3f') + [[-10, 0], [130, 0], [270, 0], [410, 0], [60, 100], [200, 100], [340, 100], [-10, 200], [130, 200], [270, 200], [410, 200], [60, 300], [340, 300]].map(([x, y]) => L(`M${x} ${y}L${x - 70} ${y + 100}M${x} ${y}L${x + 70} ${y + 100}`, '#24542f', 4) + C(x, y, 8, '#24542f', '#173a20', 3)).join('')
  + G(182, 150, faint(0.35, R(-84, -108, 214, 252, '#0d1f12', 'none', 0, 8))
    // the pages, and the back cover under them
    + R(-92, -112, 210, 250, '#6e3a1e', '#46210f', 5, 8) + R(-92, -116, 202, 246, '#f3e4c0', '#a88a55', 3, 3) + L('M104 -104V122M98 -106V120M-80 124H108M-80 118H104', '#cdb684', 2)
    + R(-102, -126, 196, 244, '#8a4a2a', '#46210f', 5, 8) + R(-102, -126, 30, 244, '#6e3a1e', '#46210f', 4, 6) + R(-60, -112, 140, 216, 'none', GOLD, 3.6, 4) + R(-53, -105, 126, 202, 'none', '#c08a3a', 2, 2)
    + L('M-100 -96H-74M-100 -84H-74M-100 74H-74M-100 86H-74', GOLD, 4)
    // corners that saw many kitchens
    + P('M94 -96L64 -126H86Q94 -126 94 -118ZM94 88L64 118H86Q94 118 94 110Z', '#c08a5a', '#46210f', 3.4) + L('M74 -120l14 14M80 112l10 -10', '#e4bd8c', 2.6)
    + C(10, -46, 60, '#6e3a1e', GOLD, 4) + G(10, -46, oliebol(47))
    + cord('M-104 30H96M10 -128V120', 4.4) + G(80, 91, tag(['Pas open', 'om 12 uur!']), LABEL, 8) + cord(`M10 30Q-26 2 -34 20T10 30Q44 0 54 18T10 30M10 30L-16 60M10 30Q-4 56 ${holeOf(80, 91, LABEL, 8)}`, 4), 1, -5);

// ---- 9 the horse: the head of `horse()` in js/scenes/kermis.js, line for line ----------------------------------------------
const HX = 312, HY = 318, COATS = ['#c98a55', '#70421f'];
const reins = 'M-58 -36 L-44 -30 M-52 -46 L-44 -30 L-30 -30 L-6 -18';
const horse = E(6, -2, 40, 20, COATS[0]) + P('M-22 -6 L-40 -44 Q-44 -56 -30 -56 L-20 -52 L-2 -14Z', COATS[0]) + L('M-2 -14L-20 -52L-30 -56Q-44 -56 -40 -44L-25.8 -14.1A40 20 0 0 0 6 18', COATS[1], 1.3)
  + L('M-31 -42Q-27 -30 -19.6 -18M-26 -39Q-22 -29 -13.6 -16M-29 -4Q-24 4 -16 8', '#b0733f', 0.9)
  + P('M-30 -54 Q-48 -58 -64 -38 Q-66 -26 -54 -28 L-34 -38 Z', COATS[0], COATS[1], 1.3) + P('M-36 -55 l2 -13 8 11', COATS[0], COATS[1], 1.3) + P('M-33.4 -57.4l1 -6 3.4 5.2Z', '#a5673a')
  + L('M-59 -41.4Q-51 -51.4 -41 -53', '#e2ad7c', 1.5) + L('M-41 -33.6Q-37 -37 -37.4 -43.6M-49 -38.6Q-46 -36.8 -42.6 -38M-47 -50Q-44 -51 -41.6 -50.2', '#b0733f', 0.9)
  + C(-44, -44, 2.9, '#2a1a20') + C(-44.9, -45, 0.9, '#fff') + E(-61, -34, 1.5, 1.1, COATS[1]) + L('M-63 -30.6Q-59 -30 -56 -32', COATS[1], 0.9)
  + L(reins, RED_D, 2.8) + L(reins, RED, 1.7) + C(-44, -30, 1.9, GOLD, GOLD_D, 0.7) + C(-30, -30, 1.7, GOLD, GOLD_D, 0.7)
  + P('M-4 -22 q12 -10 24 0', '#55331e', '#2a1408', 1.3) + P('M-10 -20 Q8 -28 26 -20 L30 8 Q10 18 -12 10Z', MINT, MINT_D, 1.3) + C(-3, -7.4, 2.9, GOLD, GOLD_D, 0.7) + C(9, -9.4, 2.9, GOLD, GOLD_D, 0.7);
const paard = R(0, 0, 400, 300, '#523460') + [-24, 88, 200, 312].map((x) => R(x, 44, 96, 300, '#654472', '#8f6a3c', 3, 46)).join('')
  + R(366, 20, 24, 290, GOLD, GOLD_D, 4) + many(7, (i) => L(`M369 ${76 + i * 40}L387 ${56 + i * 40}`, CREAM, 6))
  + many(6, (i) => P(`M${i * 80} -4H${80 + i * 80}Q${70 + i * 80} 34 ${40 + i * 80} 34T${i * 80} -4Z`, i % 2 ? CREAM : RED, i % 2 ? '#b99f6c' : RED_D, 4) + C(40 + i * 80, 36, 6.4, GOLD, GOLD_D, 2.4))
  + G(HX, HY, horse, LOCK) + lock(HX, HY);

// ---- 8 the third photo: the one with the folded corner -----------------------------------------------------------------------
const three = ['muts', 'veer', 'laken'], third = shelf({ candle: 48, hats: three, book: true, mark: 'ezelsoor' });
// The coat rack from close by and from the left, so what hangs there is large and the two free hooks still fit.
const rack = R(0, 0, 400, 300, '#7e2427') + [[20, 214], [98, 252], [186, 236], [274, 252], [352, 214], [98, 24], [186, 12], [274, 24], [352, 12], [20, 12], [274, 140], [394, 140]].map(([x, y]) => P(`M${x} ${y - 24}L${x + 13} ${y}L${x} ${y + 24}L${x - 13} ${y}Z`, '#8e3a30')).join('')
  + P('M-10 304Q0 252 92 246Q200 240 308 246Q400 252 410 304Z', '#2f6b3f', '#173a20', 5) + L('M70 304L104 270L138 304M166 304L200 268L234 304M262 304L296 270L330 304', '#24542f', 4) + [[104, 270], [200, 268], [296, 270]].map(([x, y]) => C(x, y, 6, '#1f4a29')).join('')
  + P('M-10 40L410 58V88L-10 82Z', '#9a653c', '#4a2712', 5) + L('M-6 50L406 66', '#bb8350', 4)
  + [[310, 123, 26], [365, 121, 24]].map(([x, y, q]) => C(x, y, q + 2, '#ffdf8e', 'none', 0, 'opacity=".13"') + C(x, y, q, '#ffdf8e', 'none', 0, 'opacity=".15"') + `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#ffe9b0" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 9.4"/>`).join('')
  + [[52, 82, 1.4, 'muts'], [147, 84, 1.3, 'veer'], [237, 86, 1.28, 'laken'], [310, 88, 1.5], [365, 89, 1.4]].map(([x, y, s, id]) => G(x, y, hook + (id ? G(0, id === 'veer' ? -3 : 3, HATS[id]) : ''), s)).join('');

export const CARDS = { doos, schets, lap, eend, eend2, koffer, spiegel, boek, kapstok: third, paard };
export const HELP = { kapstok: rack };

// ---- the four photos to put in order -----------------------------------------------------------------------------------------
export const ORDER = {
  een: shelf({ candle: 96, hats: ['veer'], book: false, mark: 'scheur' }), drie: shelf({ candle: 72, hats: three, book: false, mark: 'vlek' }),
  boek: third, vijf: shelf({ candle: 24, hats: RACK, book: true, mark: 'duim' }),
};

// ---- for whom is the duck: a sign, burnt into a slice of wood ----------------------------------------------------------------
const slab = (q, wob) => { const at = (i) => { const a = i * Math.PI / 6, k = 1 + [0, 0.018, -0.012, 0.02, 0.004, -0.02, 0.01, 0.024, -0.006, 0.016, -0.018, 0.008][i % 12] * wob; return [Math.cos(a) * 172 * q * k, Math.sin(a) * 134 * q * k]; }; let d = ''; for (let i = 0; i < 12; i++) { const [x, y] = at(i), [u, v] = at(i + 1); d += `${i ? 'Q' : `M${n((at(11)[0] + x) / 2)} ${n((at(11)[1] + y) / 2)}Q`}${n(x)} ${n(y)} ${n((x + u) / 2)} ${n((y + v) / 2)}`; } return d + 'Z'; };
const blank = R(0, 0, 400, 300, '#2f5560') + [40, 110, 180, 250].map((y) => L(`M0 ${y}H400`, '#284a54', 4)).join('') + faint(0.4, G(206, 160, P(slab(1.02, 1), '#0f2329')))
  + G(200, 150, P(slab(1, 1), '#7a4c28', '#3f2412', 6) + P(slab(0.93, 1), '#e6c48e', '#b3844a', 4) + [0.8, 0.62, 0.42, 0.22].map((q, i) => G([-3, -6, -10, -13][i], [1, 3, 5, 6][i], P(slab(q, 2 - i * 0.3), 'none', '#d3a96b', 3))).join('')
    + L('M158 -20L118 -14M-150 44L-112 34M112 98L99 82', '#a87848', 3.4));
// The scorch round a line: the same sign once more under it, wider and lighter.
const burnt = (sign) => sign.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${+w + 7}"`).replaceAll('#5a3418', '#c08a50');
export const PICTURES = Object.fromEntries(['spook', 'hengel', 'kaartje', 'hoed'].map((k) => [k, blank + G(200, 150, burnt(SIGNS[k]) + SIGNS[k], 2.1)]));
