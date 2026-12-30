// "Spoorbaan": turn the pieces of track until the little steam train can ride from its shed to the
// station, past everybody who is waiting. A game of its own (see CONTRACT.md, round 5): a setup
// screen (level and track number), the board, the ride, the result. Rules and tracks are in
// puzzle-spoor-data.js, the drawings are below.
//
//   vv:spoor:setup         = { level, n: { <level>: n } }   what was chosen last
//   vv:spoor:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:spoor:save:<level>  = { v: 1, n, wide, rots: [0..3], hints, when }     the track half done
//
// Every drawing is turned into a bitmap once; pieces and the train only move with transforms.

import { LEVELS, makeTrack, transpose, follow, hintFor, rng } from './puzzle-spoor-data.js';

// ---- drawings ------------------------------------------------------------------------------------
// A square is 100 x 100. Everything is seen from above, a little from the front: flat colours, brown
// outlines, a soft shadow to the lower right.
const INK = '#3b2a20';
const THEMES = [
  { id: 'weide', name: 'Lenteweide', mood: 'boerderij', back: '#5f8c3a', grass: ['#9fce5e', '#95c656'], tile: '#c3e08f', edge: '#7fa84a', tuft: '#6da23b', dot: ['#fff7d6', '#f6b92b', '#f29ab2'], water: '#6fbfe0', things: ['een boom', 'een vijver', 'een huisje', 'een koe', 'bloemen', 'een schaap'] },
  { id: 'strand', name: 'Het strand', mood: 'strand', back: '#3f9cc0', grass: ['#f3dc9d', '#eed392'], tile: '#fbecc0', edge: '#cfa95c', tuft: '#cda75a', dot: ['#fff4dc', '#e8976a', '#b9d8e8'], water: '#4fb5d8', things: ['een palm', 'een parasol', 'een bootje', 'een strandhuisje', 'een zandkasteel', 'een krab'] },
  { id: 'herfst', name: 'Herfstbos', mood: 'kas', back: '#8a5f2c', grass: ['#cfa650', '#c59b47'], tile: '#e4c47a', edge: '#9d7430', tuft: '#9a6f27', dot: ['#d9602c', '#e9a02a', '#a8452a'], water: '#6c9fb8', things: ['een oranje boom', 'een rode boom', 'een vijver', 'een huisje', 'pompoenen', 'een paddenstoel'] },
  { id: 'sneeuw', name: 'In de sneeuw', mood: 'kerstkamer', back: '#7f9fbb', grass: ['#f2f7fc', '#e8f0f8'], tile: '#ffffff', edge: '#a9c0d6', tuft: '#b9cde0', dot: ['#ffffff', '#c6dbee', '#d8e6f4'], water: '#aad6ee', things: ['een dennenboom', 'een sneeuwpop', 'een bevroren vijver', 'een huisje', 'een slee', 'een pinguïn'] },
  { id: 'nacht', name: 'Bij nacht', mood: 'zolder', night: true, back: '#17243a', grass: ['#35566a', '#315064'], tile: '#48697a', edge: '#23384c', tuft: '#47707a', dot: ['#ffe9a0', '#cfe0ff', '#ffe9a0'], water: '#2d5f8c', things: ['een boom', 'een vijver met de maan', 'een huisje met licht', 'een slapende koe', 'een tent met licht', 'een lantaarn'] },
];

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const paint = (fill, sw = 2.5, stroke = INK) => `fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}`;
const path = (d, fill, sw, stroke) => `<path d="${d}" ${paint(fill, sw, stroke)}/>`;
const line = (d, stroke, sw, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${more}/>`;
const circ = (x, y, r, fill, sw, stroke) => `<circle cx="${x}" cy="${y}" r="${r}" ${paint(fill, sw, stroke)}/>`;
const ell = (x, y, rx, ry, fill, sw, stroke) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(fill, sw, stroke)}/>`;
const box = (x, y, w, h, fill, sw, r = 3, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${paint(fill, sw, stroke)}/>`;
const shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1f1408" opacity=".22"/>`;

// ---- track ----
const STRAIGHT = { mid: 'M50 0V100', rails: ['M39 0V100', 'M61 0V100'], dash: '6.5 6', offset: -3 };
const CURVE = { mid: 'M50 0A50 50 0 0 0 100 50', rails: ['M39 0A61 61 0 0 0 100 61', 'M61 0A39 39 0 0 0 100 39'], dash: '6.6 6.49', offset: -3.2 };
function track(t, lit, night) {
  const bed = lit ? ['#c96f22', '#ffcb52', '#ffe595'] : night ? ['#2c2a33', '#77706c', '#99918a'] : ['#7d6248', '#c4ab8a', '#ddc9a8'];
  const wood = lit ? '#9c531d' : night ? '#3f2a1e' : '#7a4d2b';
  let g = line(t.mid, bed[0], 44) + line(t.mid, bed[1], 39) + line(t.mid, bed[2], 30, ' stroke-dasharray="0.1 8.3" stroke-linecap="round" opacity=".85"');
  g += line(t.mid, wood, 33, ` stroke-dasharray="${t.dash}" stroke-dashoffset="${t.offset}"`);
  for (const d of t.rails) g += line(d, lit ? '#8a3f12' : '#33373d', 6) + line(d, lit ? '#fff3c4' : night ? '#aab6c6' : '#dfe6ee', 2.2);
  return g;
}
// One track passes under the other, which crosses it on a wooden bridge. The bridge is also drawn
// on its own, to lie over a train that goes underneath.
const crossing = (flat, high, night) => `<g transform="rotate(90 50 50)">${track(STRAIGHT, flat, night)}</g>${deck(high, night)}`;
function deck(high, night) {
  return box(29, 17, 50, 70, '#1f1408', 0, 6).replace('<rect', '<rect opacity=".3"')
    + box(27, 9, 46, 82, high ? '#e0a04c' : '#a5744a', 3, 7)
    + track(STRAIGHT, high, night).replace(/stroke-width="(44|39)"/g, 'stroke-width="34"')
    + [28, 72].map((x) => box(x - 3.5, 15, 7, 70, '#8a5a34', 2.2, 3) + [17, 50, 83].map((y) => circ(x, y, 5, '#c58a52', 2)).join('')).join('');
}

// The engine shed, open to the right.
const SHED_FLOOR = svg(100, 100, track({ mid: 'M22 50H100', rails: ['M22 39H100', 'M22 61H100'], dash: '6.5 6', offset: 0 }, true));
const shed = (night) => svg(100, 100, `${box(7, 17, 52, 78, '#1f1408', 0, 6).replace('<rect', '<rect opacity=".22"')}
  ${box(3, 9, 51, 82, '#a4503a', 3, 5)}${box(3, 9, 44, 82, '#c8603f', 3, 5)}
  ${line('M25 12V88', '#8c3d28', 4)}${[24, 38, 52, 66, 78].map((y) => line(`M7 ${y}H43`, '#a84c31', 2)).join('')}
  ${path('M47 27Q58 30 58 50Q58 70 47 73Z', '#2a1a12', 2.5)}
  ${box(12, 17, 13, 13, '#8a8078', 2.5, 2)}${circ(18.5, 23.5, 3.5, '#3b2a20', 0)}
  ${box(30, 60, 12, 14, night ? '#ffdc6e' : '#cfe6f2', 2.5, 2)}${line('M36 60V74', INK, 1.6)}`);
// The station square: the track ends at a buffer, with a platform beside it (drawn for a train
// coming from the left). The building stands upright, at the far end or beside the track.
const station = (lit, night) => svg(100, 100, `${track({ mid: 'M0 50H70', rails: ['M0 39H70', 'M0 61H70'], dash: '6.5 6', offset: 0 }, lit, night)}
  ${box(2, 72, 94, 23, '#b9b3ab', 2.5, 3)}${line('M4 76H94', '#f6d44a', 3, ' stroke-dasharray="7 5"')}
  ${box(70, 30, 8, 40, '#c0453a', 2.5, 3)}${circ(70, 39, 4.5, '#3b2a20', 0)}${circ(70, 61, 4.5, '#3b2a20', 0)}`);
const hall = (night) => svg(100, 50, `${shade(52, 45, 48, 5)}${box(9, 19, 82, 27, '#f1e2bd', 2.6, 2)}
  ${path('M3 23L14 7H86L97 23Z', '#c8503f', 2.8)}${line('M20 8L15 22M35 8L33 22M65 8L67 22M80 8L85 22', '#a3392c', 1.8)}
  ${[15, 29, 61, 75].map((x) => box(x, 27, 10, 12, night ? '#ffdc6e' : '#cfe6f2', 2, 4)).join('')}
  ${box(43, 29, 14, 17, '#35766f', 2.4, 6)}
  ${circ(50, 16, 11, '#fffaf2', 2.8)}${line('M50 9.5V16H55', INK, 2.4, ' stroke-linecap="round"')}
  ${line('M88 22V1', '#5a3a20', 3, ' stroke-linecap="round"')}${path('M87 2L70 6.5L87 12Z', '#f6b92b', 2)}`);

// ---- the train, facing right ----
const wheels = (xs) => xs.map((x) => box(x - 6, 3, 12, 8, '#2b2d33', 2, 3) + box(x - 6, 33, 12, 8, '#2b2d33', 2, 3)).join('');
const LOCO = svg(62, 44, `${box(5, 8, 54, 32, '#1f1408', 0, 8).replace('<rect', '<rect opacity=".25"')}${wheels([13, 31, 47])}
  ${box(52, 8, 6, 28, '#c0453a', 2.2, 2)}${circ(59, 13, 2.6, '#8a8f97', 1.4)}${circ(59, 31, 2.6, '#8a8f97', 1.4)}
  ${box(18, 11, 36, 22, '#3f8f5a', 2.6, 8)}${line('M22 16H50', '#8fd1a0', 3, ' stroke-linecap="round"')}
  ${line('M31 11V33M43 11V33', '#f3c64e', 2.4)}
  ${circ(47, 22, 6.5, '#2b2d33', 2.4, '#f3c64e')}${circ(47, 22, 2.6, '#111', 0)}${circ(36, 22, 4.6, '#f3c64e', 2)}
  ${box(3, 7, 19, 30, '#c0453a', 2.8, 4)}${box(6, 11, 13, 22, '#8c2f28', 0, 3)}${line('M7 16H18M7 22H18M7 28H18', '#c0453a', 2)}
  ${circ(55, 22, 3, '#ffe9a0', 1.6)}`);
const car = (main, dark) => svg(50, 44, `${box(5, 8, 42, 32, '#1f1408', 0, 6).replace('<rect', '<rect opacity=".25"')}${wheels([11, 39])}
  ${box(1, 19, 6, 6, '#2b2d33', 0, 1)}${box(43, 19, 6, 6, '#2b2d33', 0, 1)}
  ${box(4, 6, 42, 32, main, 2.8, 6)}${box(9, 11, 32, 22, dark, 2, 5)}${line('M11 22H39', main, 3)}
  ${[13, 21, 29, 37].map((x) => box(x - 3, 7.5, 6, 3.4, '#ffe9a0', 0, 1) + box(x - 3, 33.2, 6, 3.4, '#ffe9a0', 0, 1)).join('')}`);

// ---- people who wait: standing, seen from the front, in a corner of a square ----
const person = (body, hat, skin, extra) => svg(40, 50, `${shade(21, 46, 13, 4)}
  ${line('M16 39V45M24 39V45', INK, 4, ' stroke-linecap="round"')}${path('M10 40Q10 22 20 22Q30 22 30 40Z', body, 2.4)}
  ${circ(20, 15, 9.5, skin, 2.4)}${circ(17, 15.5, 1.5, INK, 0)}${circ(23, 15.5, 1.5, INK, 0)}${line('M17 19.5Q20 22 23 19.5', INK, 1.4, ' stroke-linecap="round"')}
  ${hat}${extra}`);
const case_ = (x, c) => box(x, 34, 11, 10, c, 2, 2) + line(`M${x + 3} 34v-3h5v3`, INK, 1.8);
const PEOPLE = [
  person('#e0483e', path('M10 13Q11 3 20 3Q29 3 30 13Q20 8 10 13Z', '#f6b92b', 2.2), '#f7d3b4', case_(27, '#96643a')),
  person('#3f74b8', box(9, 7, 22, 4, '#5a3a20', 2, 2) + box(13, 1, 14, 8, '#5a3a20', 2, 2), '#c98f6c', case_(2, '#c9a046')),
  person('#8c5a86', circ(20, 4.5, 4.5, '#d9d8de', 2) + path('M10.5 14Q11 5 20 5.500Q29 5 29.500 14Q20 9 10.500 14Z', '#d9d8de', 2), '#f7d3b4', circ(31, 33, 5, '#e8b64a', 2)),
  person('#3f9d5a', path('M11 11Q14 2 24 4L33 9L29 12Q20 9 11 11Z', '#e07a3f', 2.2), '#8d5a3b', line('M31 30V10', INK, 1.4) + ell(31, 7, 6, 7, '#e0483e', 2)),
  person('#f08fb0', path('M10 15Q8 3 20 4Q32 3 30 15L27 9Q20 7 13 9Z', '#7a4a28', 2.2), '#f7d3b4', case_(1, '#35607f')),
];

// ---- things without rails ----
const house = (wall, roof, night, snow) => `${shade(56, 82, 36, 10)}${box(22, 44, 56, 36, wall, 3, 3)}${path('M14 48L50 15L86 48Z', roof, 3)}
  ${box(65, 19, 9, 17, '#a4503a', 2.5, 1)}${snow ? path('M14 48L50 15L86 48L76 46Q68 52 62 43Q56 48 50 35Q42 50 36 43Q30 52 24 46Z', '#fff', 2) : ''}
  ${box(43, 57, 15, 23, '#7a4d2b', 2.5, 2)}${[28, 63].map((x) => box(x, 55, 11, 11, night ? '#ffdc6e' : '#cfe6f2', 2.2, 1) + line(`M${x + 5.5} 55v11M${x} 60.500h11`, INK, 1.2)).join('')}`;
const tree = (a, b) => `${shade(56, 82, 30, 10)}${box(45, 58, 11, 24, '#8a5a34', 2.5, 3)}
  ${circ(34, 48, 18, a, 3)}${circ(66, 48, 18, a, 3)}${circ(50, 33, 23, a, 3)}${circ(50, 50, 17, a, 0)}${circ(42, 27, 9, b, 0)}${circ(63, 44, 5, b, 0)}${circ(31, 45, 5, b, 0)}`;
const pine = (a, snow) => `${shade(56, 83, 28, 9)}${box(45, 68, 10, 15, '#8a5a34', 2.5, 2)}
  ${[[74, 34], [57, 28], [41, 22]].map(([y, w]) => path(`M${50 - w} ${y}L50 ${y - 31}L${50 + w} ${y}Q50 ${y + 8} ${50 - w} ${y}Z`, a, 3) + (snow ? path(`M50 ${y - 31}L${50 + w * 0.5} ${y - 15}Q56 ${y - 10} 50 ${y - 16}Q44 ${y - 9} ${50 - w * 0.5} ${y - 15}Z`, '#fff', 0) : '')).join('')}`;
const pond = (water, extra) => `${path('M14 52Q10 28 36 24Q54 14 72 28Q94 36 86 60Q84 82 56 80Q28 88 18 72Q12 64 14 52Z', water, 3.5)}${line('M28 42h16M54 66h18M60 36h9', '#fff', 2.6, ' stroke-linecap="round" opacity=".7"')}${extra}`;
const cow = (asleep) => `${shade(52, 76, 36, 11)}${[30, 42, 62, 72].map((x) => box(x, 60, 7, 17, '#fff', 2.5, 2)).join('')}
  ${ell(52, 50, 29, 21, '#fffaf2', 3)}${path('M40 32Q56 33 53 45Q46 54 39 46Z', '#3b2a20', 0)}${ell(69, 58, 9, 7, '#3b2a20', 0)}${line('M80 44q10 4 6 18', INK, 2.6)}
  ${circ(24, 38, 15, '#fffaf2', 3)}${ell(10, 33, 6, 4, '#3b2a20', 2)}${ell(37, 28, 6, 4, '#3b2a20', 2)}${ell(21, 47, 11, 7.500, '#f4a9a0', 2.5)}${circ(17, 47, 1.4, INK, 0)}${circ(25, 47, 1.4, INK, 0)}
  ${asleep ? line('M16 36q3 3 6 0M27 36q3 3 6 0', INK, 2, ' stroke-linecap="round"') + line('M56 10h9l-9 9h9M72 3h6l-6 6h6', '#dfe8ff', 2.4, ' stroke-linecap="round" stroke-linejoin="round"') : circ(19, 36, 2.4, INK, 0) + circ(30, 36, 2.4, INK, 0)}`;
const flower = (x, y, c) => [[0, -7], [7, -2], [4, 6], [-4, 6], [-7, -2]].map(([dx, dy]) => circ(x + dx, y + dy, 5.5, c, 1.6)).join('') + circ(x, y, 4.500, '#f6b92b', 1.6);
const SCENES_ART = {
  weide: () => [
    tree('#4f9a3a', '#83c356'),
    pond('#6fbfe0', `${ell(52, 52, 15, 10, '#ffd84d', 2.5)}${circ(64, 43, 8, '#ffd84d', 2.5)}${path('M70 43l9 2-9 4z', '#e07a3f', 2)}${circ(66, 41, 1.6, INK, 0)}`),
    house('#f4e4cb', '#c8503f'),
    cow(false),
    shade(52, 72, 34, 14) + flower(32, 40, '#fff') + flower(66, 33, '#f29ab2') + flower(56, 66, '#fff') + flower(26, 70, '#c79be0') + flower(78, 62, '#f29ab2'),
    `${shade(54, 76, 30, 9)}${[36, 46, 58, 68].map((x) => box(x, 62, 5, 15, '#3b2a20', 0, 2)).join('')}${[[40, 45], [56, 40], [70, 50], [60, 62], [42, 60], [54, 53]].map(([x, y]) => circ(x, y, 14, '#fffaf2', 2.8)).join('')}${ell(52, 52, 17, 14, '#fffaf2', 0)}${ell(26, 46, 12, 15, '#4a3a32', 2.5)}${circ(22, 43, 2.2, '#fff', 0)}${circ(30, 43, 2.2, '#fff', 0)}${circ(27, 32, 7, '#fffaf2', 2.5)}`,
  ],
  strand: () => [
    `${shade(58, 80, 30, 9)}${path('M46 82Q44 56 54 36L62 38Q54 58 58 82Z', '#a9713f', 3)}${['M58 36Q34 16 12 32Q36 30 56 42Z', 'M58 36Q50 8 24 8Q44 20 52 40Z', 'M56 36Q72 8 92 16Q70 20 62 42Z', 'M58 36Q86 28 92 52Q74 40 56 42Z', 'M58 38Q42 40 34 60Q50 46 62 44Z'].map((d) => path(d, '#3f9d5a', 2.8)).join('')}${circ(54, 43, 6, '#8a5a34', 2)}${circ(65, 44, 6, '#8a5a34', 2)}`,
    `${shade(60, 68, 30, 20)}${box(16, 62, 56, 24, '#4a90c9', 2.5, 4)}${line('M30 62v24M46 62v24M60 62v24', '#fff', 6)}${circ(54, 40, 30, '#fffaf2', 3)}${[0, 120, 240].map((a) => `<path d="M54 40L54 10A30 30 0 0 1 80 25Z" transform="rotate(${a} 54 40)" ${paint('#e0483e', 2.5)}/>`).join('')}${circ(54, 40, 5, '#f6b92b', 2.5)}`,
    pond('#4fb5d8', `${path('M26 54H74L64 68H36Z', '#c0453a', 3)}${line('M50 54V24', INK, 3)}${path('M52 26L70 48H52Z', '#fffaf2', 2.5)}${path('M48 30L34 48H48Z', '#f6b92b', 2.5)}`),
    `${shade(56, 82, 32, 9)}${box(24, 40, 52, 42, '#fffaf2', 3, 2)}${line('M37 41v40M50 41v40M63 41v40', '#4a90c9', 6)}${path('M18 44L50 16L82 44Z', '#e0483e', 3)}${box(41, 57, 18, 25, '#35607f', 2.5, 7)}`,
    `${shade(54, 76, 36, 11)}${box(22, 52, 56, 24, '#e3b65c', 3, 2)}${[16, 66].map((x) => box(x, 34, 18, 42, '#ecc471', 3, 2) + path(`M${x - 2} 34V26h6v4h4v-4h6v4h4v-4h2v8Z`, '#ecc471', 2.5)).join('')}${path('M42 76V66Q50 56 58 66V76Z', '#8a6226', 2.5)}${line('M50 52V24', INK, 2.6)}${path('M51 25l16 5-16 6z', '#e0483e', 2.2)}`,
    `${shade(52, 70, 32, 11)}${line('M30 58L14 66M32 66L22 78M70 58L86 66M68 66L78 78', '#b8432f', 5, ' stroke-linecap="round"')}${line('M28 48Q14 40 20 28M72 48Q86 40 80 28', '#b8432f', 6, ' stroke-linecap="round"')}${circ(20, 25, 9, '#e8624a', 2.8)}${circ(80, 25, 9, '#e8624a', 2.8)}${ell(50, 58, 26, 18, '#e8624a', 3)}${circ(42, 44, 6, '#fff', 2.5)}${circ(58, 44, 6, '#fff', 2.5)}${circ(42, 44, 2.4, INK, 0)}${circ(58, 44, 2.4, INK, 0)}${line('M41 62Q50 69 59 62', INK, 2.4, ' stroke-linecap="round"')}`,
  ],
  herfst: () => [
    tree('#e2842c', '#f6b92b') + ell(24, 82, 7, 3.5, '#d9602c', 1.5) + ell(76, 88, 7, 3.5, '#f6b92b', 1.5),
    tree('#b84a2c', '#e2842c') + ell(22, 80, 7, 3.5, '#b84a2c', 1.5),
    pond('#6c9fb8', ell(36, 56, 9, 5, '#e2842c', 2) + ell(64, 48, 9, 5, '#b84a2c', 2) + ell(56, 68, 7, 4, '#f6b92b', 2)),
    house('#efd9ae', '#8a4a30'),
    `${shade(54, 76, 36, 12)}${[[36, 60, 19], [66, 62, 16], [53, 42, 13]].map(([x, y, r]) => ell(x, y, r * 1.15, r, '#e8862a', 3) + ell(x, y, r * 0.5, r, 'none', 2, '#b8611a') + line(`M${x} ${y - r}q1 -7 7 -8`, '#4f7a2c', 4, ' stroke-linecap="round"')).join('')}`,
    `${shade(56, 80, 30, 9)}${box(39, 50, 20, 30, '#f4e4cb', 3, 8)}${path('M15 54Q18 18 50 18Q82 18 85 54Q50 64 15 54Z', '#d4462f', 3)}${circ(37, 36, 6, '#fffaf2', 1.8)}${circ(60, 30, 5, '#fffaf2', 1.8)}${circ(68, 46, 5, '#fffaf2', 1.8)}${box(66, 66, 11, 16, '#f4e4cb', 2.5, 4)}${path('M58 68Q62 56 71 56Q82 56 84 68Z', '#d4462f', 2.5)}`,
  ],
  sneeuw: () => [
    pine('#2f6a50', true),
    `${shade(54, 84, 30, 9)}${circ(50, 66, 21, '#fff', 3)}${circ(50, 34, 15, '#fff', 3)}${box(38, 8, 24, 15, '#3b2a20', 2, 2)}${box(31, 21, 38, 5, '#3b2a20', 2, 2)}${circ(45, 32, 2.4, INK, 0)}${circ(56, 32, 2.4, INK, 0)}${path('M50 36l17 4-17 3z', '#e07a3f', 2)}${path('M36 46Q50 54 64 46V53Q50 60 36 53Z', '#e0483e', 2.2)}${circ(50, 62, 2.8, INK, 0)}${circ(50, 73, 2.8, INK, 0)}`,
    pond('#aad6ee', line('M32 66L60 36M48 70L72 48', '#fff', 3.5, ' stroke-linecap="round"')),
    house('#c9785a', '#5a6b80', true, true),
    `${shade(54, 74, 36, 10)}${line('M20 72H72Q86 72 86 60', '#7a4d2b', 6, ' stroke-linecap="round"')}${line('M30 72V54M66 72V54', '#7a4d2b', 5)}${box(20, 44, 58, 13, '#c0453a', 3, 3)}${line('M22 50.500H76', '#f3c64e', 2.5)}${box(38, 24, 24, 22, '#3f9d5a', 2.8, 2)}${line('M50 24v22M38 35h24', '#f6b92b', 4)}`,
    `${shade(53, 84, 26, 8)}${path('M36 82h-10q4-9 14-6zM64 82h10q-4-9-14-6z', '#e8962a', 2.5)}${path('M50 12Q76 14 74 52Q82 62 74 66Q70 84 50 82Q30 84 26 66Q18 62 26 52Q24 14 50 12Z', '#31404f', 3)}${ell(50, 57, 17, 23, '#fff', 0)}${circ(43, 30, 6, '#fff', 0)}${circ(57, 30, 6, '#fff', 0)}${circ(44, 31, 2.6, INK, 0)}${circ(56, 31, 2.6, INK, 0)}${path('M43 38h14l-7 9z', '#f6a92b', 2)}`,
  ],
  nacht: () => [
    tree('#27503f', '#3c7359'),
    pond('#2d5f8c', `${path('M58 34a14 14 0 1 0 8 25a17 17 0 0 1-8-25z', '#ffe9a0', 0)}${circ(34, 62, 1.8, '#fff', 0)}${circ(72, 66, 1.4, '#fff', 0)}`),
    `<circle cx="50" cy="60" r="44" fill="#ffdc6e" opacity=".14"/>${house('#8a7a90', '#4a3552', true)}`,
    cow(true),
    `${shade(54, 80, 36, 10)}<circle cx="50" cy="62" r="40" fill="#ffb84d" opacity=".16"/>${path('M12 80L48 24Q52 20 56 26L88 80Z', '#d9734a', 3)}${path('M36 80L51 42L66 80Z', '#ffd56a', 2.8)}${line('M52 23V14', INK, 3)}${circ(20, 20, 2, '#fff', 0)}${circ(84, 30, 1.6, '#fff', 0)}`,
    `<circle cx="50" cy="36" r="34" fill="#ffe08a" opacity=".2"/>${shade(53, 84, 18, 6)}${box(46, 44, 8, 40, '#26303c', 2, 2)}${box(38, 80, 24, 6, '#26303c', 2, 2)}${path('M36 24H64L58 48H42Z', '#ffe08a', 3)}${path('M32 26L50 10L68 26Z', '#26303c', 2.5)}${line('M50 25v22', '#8a6a2a', 2)}`,
  ],
};

// Everything a board in this landscape needs: name → { svg, w, h } in squares.
function sprites(theme) {
  const n = !!theme.night, one = (body, w = 1, h = 1) => ({ svg: body, w, h });
  const piece = (body) => one(svg(100, 100, body));
  const out = {
    s: piece(track(STRAIGHT, false, n)), slit: piece(track(STRAIGHT, true)),
    c: piece(track(CURVE, false, n)), clit: piece(track(CURVE, true)),
    deck0: piece(deck(false, n)), deck1: piece(deck(true, n)),
    x00: piece(crossing(false, false, n)), x10: piece(crossing(false, true, n)), x01: piece(crossing(true, false, n)), x11: piece(crossing(true, true, n)),
    shedfloor: one(SHED_FLOOR), shed: one(shed(n)), stat: one(station(false, n)), statlit: one(station(true, n)), hall: one(hall(n), 1, 0.5),
    loco: one(LOCO, 0.7, 0.5), car1: one(car('#3f74b8', '#2f5a92'), 0.57, 0.5), car2: one(car('#e0a03a', '#b87c22'), 0.57, 0.5),
  };
  PEOPLE.forEach((p, i) => { out[`pass${i}`] = one(p, 0.4, 0.5); });
  SCENES_ART[theme.id]().forEach((body, i) => { out[`obj${i}`] = piece(body); });
  return out;
}

// The ground under it all: a square for every place, a raised tile where a piece can lie, a plate
// with four bolts where it is screwed down.
function groundSvg(p, theme) {
  const R = rng(p.n * 31 + 7);
  let g = '';
  p.cells.forEach((c, i) => {
    const x = (i % p.cols) * 100, y = Math.floor(i / p.cols) * 100;
    g += `<rect x="${x}" y="${y}" width="100" height="100" fill="${theme.grass[((i % p.cols) + Math.floor(i / p.cols)) % 2]}"/>`;
    const tuft = () => {
      const tx = x + 12 + R() * 76, ty = y + 12 + R() * 76;
      g += R() < 0.6 ? line(`M${tx - 6} ${ty - 5}L${tx - 2} ${ty + 3}L${tx} ${ty - 8}L${tx + 3} ${ty + 3}L${tx + 8} ${ty - 4}`, theme.tuft, 2.4, ' stroke-linecap="round" stroke-linejoin="round"')
        : circ(tx, ty, 2.6 + R() * 2, theme.dot[Math.floor(R() * 3)], 0);
    };
    if (c.t === 's' || c.t === 'c' || c.t === 'x') {
      if (c.fixed) {
        g += box(x + 3, y + 5, 94, 93, '#4d555f', 0, 12) + box(x + 3, y + 3, 94, 91, theme.night ? '#6a7684' : '#aeb4ba', 3, 12, '#4d555f');
        for (const [bx, by] of [[14, 14], [86, 14], [14, 83], [86, 83]]) g += circ(x + bx, y + by, 7.5, '#e3e7ea', 2.6, '#3f464f') + line(`M${x + bx - 4} ${y + by - 2}l8 4`, '#3f464f', 2.4);
      } else g += box(x + 3, y + 6, 94, 92, theme.edge, 0, 14) + box(x + 3, y + 3, 94, 90, theme.tile, 2, 14, theme.edge);
    } else { tuft(); tuft(); tuft(); }
  });
  return svg(p.cols * 100, p.rows * 100, g);
}

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 42h40M8 39v6M18 39v6M28 39v6M38 39v6" fill="none"/><path d="M9 18h14v18H9z" fill="#c0453a"/><path d="M23 23h17v13H23z" fill="#3f8f5a"/><path d="M7 14h18v5H7zM31 14h7v9h-7z" fill="#3b2a20"/><path d="M13 22h6v6h-6z" fill="#cfe6f2"/><circle cx="14" cy="36" r="5" fill="#f6b92b"/><circle cx="27" cy="37" r="4" fill="#f6b92b"/><circle cx="37" cy="37" r="4" fill="#f6b92b"/></g><g fill="#fffaf2" stroke="#3b2a20" stroke-width="1.8"><circle cx="34" cy="8" r="4"/><circle cx="42" cy="5" r="3"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester', grootmeester: 'Grootmeester' };
const ABOUT = { makkelijk: 'Een kleine baan', normaal: 'Met reizigers', moeilijk: 'Groot, met bruggen', meester: 'Reizigers op volgorde', grootmeester: 'Vol bochten en valse bruggen' };
const SIDES = ['boven', 'rechts', 'onder', 'links'];
const MAX_N = 9999;
// The train in cells: where each vehicle's middle is behind the loco's, and how long each is.
const CARS = [{ key: 'loco', back: 0, len: 0.62 }, { key: 'car1', back: 0.57, len: 0.5 }, { key: 'car2', back: 1.09, len: 0.5 }];
const WAIT_S = 0.26;          // where the loco stands while it waits, its nose out of the shed
const STATION_IN = 0.56;      // how far into the station square the nose of the loco stops

export const info = {
  id: 'spoor',
  title: 'Spoorbaan',
  tagline: 'Draai de rails en laat de trein rijden.',
  icon: ICON,
};

export const medals = [
  { id: 'spoor', name: 'Machinist', how: 'Breng de trein bij Spoorbaan naar het station.', icon: 'check' },
  { id: 'spoorster', name: 'Stationschef', how: 'Haal 3 sterren op 5 banen van Spoorbaan bij Moeilijk.', icon: 'star' },
  { id: 'spoormeester', name: 'Spoormeester', how: 'Haal 3 sterren op 5 banen van Spoorbaan bij Meester.', icon: 'star' },
  { id: 'spoorgroot', name: 'Spoorlegende', how: 'Haal 3 sterren op 5 banen van Spoorbaan bij Grootmeester.', icon: 'star' },
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];
const starsFor = (hints) => (hints === 0 ? 3 : hints <= 2 ? 2 : 1);

// ---- the way of the train ------------------------------------------------------------------------
// A line of straight and curved stretches, in cells, from the middle of the shed (s = 0). Points
// before the start and past the end lie on the straight continuation.
function railway(p, steps) {
  const mid = (i) => [(i % p.cols) + 0.5, Math.floor(i / p.cols) + 0.5];
  const toward = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const edge = (i, side, d = 0.5) => { const [x, y] = mid(i); return [x + toward[side][0] * d, y + toward[side][1] * d]; };
  const parts = [];
  let len = 0;
  const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); parts.push({ from: len, len: l, a, b }); len += l; };
  const arc = (i, side, out) => {
    const [x, y] = mid(i), c = [x + (toward[side][0] + toward[out][0]) / 2, y + (toward[side][1] + toward[out][1]) / 2];
    const a = edge(i, side), b = edge(i, out), a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    let turn = Math.atan2(b[1] - c[1], b[0] - c[0]) - a0;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    if (turn < -Math.PI) turn += 2 * Math.PI;
    parts.push({ from: len, len: Math.PI / 4, c, a0, turn });
    len += Math.PI / 4;
  };
  line(mid(p.shed), edge(p.shed, p.shedDir));
  const at = [];                                  // where along the way each square is passed
  for (const s of steps) {
    const before = len;
    if (s.out === (s.in ^ 2)) line(edge(s.i, s.in), edge(s.i, s.out)); else arc(s.i, s.in, s.out);
    at.push({ i: s.i, s: (before + len) / 2 });
  }
  line(edge(p.stat, p.statDir), edge(p.stat, p.statDir, 0.5 - STATION_IN));
  const point = (s) => {
    let k = 0;
    while (k < parts.length - 1 && s > parts[k].from + parts[k].len) k++;
    const q = parts[k], t = (s - q.from) / q.len;
    if (q.c) {
      const a = q.a0 + q.turn * clamp(t, 0, 1);
      return [q.c[0] + Math.cos(a) * 0.5, q.c[1] + Math.sin(a) * 0.5];
    }
    return [q.a[0] + (q.b[0] - q.a[0]) * t, q.a[1] + (q.b[1] - q.a[1]) * t];
  };
  return { point, len, at };
}

export function create(o) {
  const { before, store, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  function prog(level) {
    const v = store.get(`spoor:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('spoor:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`spoor:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N) || !Array.isArray(v.rots) || v.rots.length > 80 || !v.rots.every((r) => int(r, 0, 3) !== null)) return null;
    return { level, n: v.n, wide: v.wide === true, rots: v.rots, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot baan ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'spoor';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'spoor-title');
    home.innerHTML = `
      <div class="menu-inner page-inner sp-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="spoor-title" tabindex="-1">Spoorbaan</h1>
            <p class="page-sub">Draai de rails en breng de trein naar het station.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="sp-panel">
          <fieldset class="sp-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="sp-level" value="${l}"><span class="sp-tile"><span class="sp-trains" aria-hidden="true">${ICON.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="sp-pick" role="group" aria-label="Welke baan">
            <button class="btn sp-prev" type="button" aria-label="Vorige baan">${ico('back')}</button>
            <div class="sp-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn sp-next" type="button" aria-label="Volgende baan">${ico('back')}</button>
          </div>
          <button class="btn primary big sp-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the board ---------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'spoor-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Spoorbaan');
    play.innerHTML = `
      <header class="sp-top">
        <button class="glass-btn sp-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass sp-name"><b></b><small></small></div>
        <button class="glass-btn sp-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="sp-say" role="status" aria-live="polite"></p>
      <div class="sp-stage">
        <div class="sp-board" role="group" aria-label="De spoorbaan. Pijltjes kiezen een vak, Enter draait het.">
          <canvas class="sp-ground" aria-hidden="true"></canvas>
          <div class="sp-cells"></div>
          <div class="sp-station" aria-hidden="true"></div>
          <div class="sp-train" aria-hidden="true"></div>
          <div class="sp-over" aria-hidden="true"></div>
          <div class="sp-fx" aria-hidden="true"></div>
        </div>
        <div class="sp-wait" aria-hidden="true">${ICON}</div>
      </div>
      <footer class="sp-foot">
        <div class="glass sp-count" hidden><span></span><b></b></div>
        <button class="btn sp-hint" type="button" aria-label="Hint: een stuk goed draaien">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'spoor-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'spoor-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.sp-stage'), board = $('.sp-board'), ground = $('.sp-ground'), cellsBox = $('.sp-cells'), trainBox = $('.sp-train');
    const over = $('.sp-over'), stationBox = $('.sp-station'), fx = $('.sp-fx'), sayBox = $('.sp-say'), mute = $('.sp-mute'), countBox = $('.sp-count'), hintBtn = $('.sp-hint');

    let G = null, token = 0, cs = 60, raf = 0, smoke = 0, stopConfetti = null, focusAt = 0;
    let timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    let sayTimer = 0;
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = G.sentence; }, ms);
    }

    // ---- pictures ------------------------------------------------------------------------------------
    // Each drawing becomes a bitmap once, for the landscape and the size of a square now.
    let art = null;                                    // { theme, px, urls }
    function freeArt() {
      if (art) for (const u of Object.values(art.urls)) if (u.startsWith('blob:')) URL.revokeObjectURL(u);
      art = null;
    }
    async function rasterise(svg, w, h) {
      const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `));
      const img = new Image();
      img.src = uri;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const blob = await new Promise((r) => c.toBlob(r));
      c.width = c.height = 0;
      return blob ? URL.createObjectURL(blob) : uri;
    }
    const pxFor = () => Math.round(clamp(cs * Math.min(2, window.devicePixelRatio || 1), 64, (navigator.deviceMemory || 8) <= 2 ? 160 : 256));
    async function makeArt(theme, px) {
      const urls = {};
      await Promise.all(Object.entries(sprites(theme)).map(async ([key, s]) => {
        urls[key] = await rasterise(s.svg, Math.round(px * s.w), Math.round(px * s.h));
      }));
      return { theme: theme.id, px, urls };
    }
    async function paintGround(mine) {
      const p = G.p, dpr = Math.min(2, window.devicePixelRatio || 1);
      const k = Math.min(cs * dpr, 2048 / Math.max(p.cols, p.rows), 200);
      const w = Math.round(k * p.cols), h = Math.round(k * p.rows);
      const url = await rasterise(groundSvg(p, G.theme), w, h);
      const img = new Image();
      img.src = url;
      await img.decode();
      if (mine === token && G) {
        ground.width = w; ground.height = h;
        ground.getContext('2d').drawImage(img, 0, 0);
        G.groundAt = cs;
      }
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    }

    // ---- layout: the largest squares that fit --------------------------------------------------------
    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      cs = Math.floor(Math.min(W / G.p.cols, H / G.p.rows, 184));
      board.style.setProperty('--cs', `${cs}px`);
      board.style.width = `${cs * G.p.cols}px`;
      board.style.height = `${cs * G.p.rows}px`;
      if (G.ride) G.ride.draw(); else park();
      // Much larger than the bitmaps were made for: draw them again.
      if (G.ready && art && (pxFor() > art.px * 1.25 || cs > G.groundAt * 1.25)) redraw();
    }
    async function redraw() {
      const mine = token;
      if (G.redrawing) return;
      G.redrawing = true;
      const next = await makeArt(G.theme, pxFor());
      if (mine !== token || !G) { for (const u of Object.values(next.urls)) URL.revokeObjectURL(u); return; }
      const old = art;
      art = next;
      for (const img of board.querySelectorAll('img[data-art]')) img.src = art.urls[img.dataset.art];
      for (const u of Object.values(old.urls)) URL.revokeObjectURL(u);
      await paintGround(mine);
      if (mine === token && G) G.redrawing = false;
    }
    new ResizeObserver(layout).observe(stage);

    // ---- building the board ---------------------------------------------------------------------------
    const img = (key, cls = '') => `<img class="${cls}" data-art="${key}" src="${art.urls[key]}" alt="" draggable="false">`;
    const place = (i) => `--x:${i % G.p.cols};--y:${Math.floor(i / G.p.cols)}`;
    function fill() {
      const p = G.p;
      cellsBox.innerHTML = p.cells.map((c, i) => {
        let inner = '';
        if (c.t === 's' || c.t === 'c') inner = `<span class="sp-turn" style="transform:rotate(${G.rots[i] * 90}deg)">${img(c.t)}${img(`${c.t}lit`, 'lit')}</span>`;
        else if (c.t === 'x') inner = img('x00', 'sp-x');
        else if (c.t === 'obj') inner = img(`obj${c.o}`);
        else if (c.t === 'stat') inner = `<span class="sp-turn" style="transform:rotate(${((p.statDir + 1) & 3) * 90}deg)">${img('stat')}${img('statlit', 'lit')}</span>`;
        else inner = `<span class="sp-turn" style="transform:rotate(${((p.shedDir + 3) & 3) * 90}deg)">${img('shedfloor')}</span>`;
        return `<button class="sp-cell t-${c.t}" type="button" tabindex="-1" data-i="${i}" style="${place(i)}">${inner}</button>`;
      }).join('');
      over.innerHTML = `<span class="sp-shed" style="${place(p.shed)}">${`<span class="sp-turn" style="transform:rotate(${((p.shedDir + 3) & 3) * 90}deg)">${img('shed')}</span>`}</span>`

        + p.pass.map((i, k) => `<span class="sp-pass" data-i="${i}" style="${place(i)};--d:${k * -0.7}s">${img(`pass${k % 5}`)}${p.ordered ? `<b>${k + 1}</b>` : ''}</span>`).join('');
      // At the far end of the track, or beside a track that comes in from the side.
      const hallAt = p.statDir & 1 ? ' side' : p.statDir === 0 ? ' low' : '';
      stationBox.innerHTML = `<span class="sp-hall${hallAt}" style="${place(p.stat)}">${img('hall')}</span>`;
      trainBox.innerHTML = [...CARS].reverse().map((c) => `<span class="sp-car ${c.key}" style="--len:${c.len}">${img(c.key)}</span>`).join('')
        + p.cells.map((c, i) => (c.t === 'x' ? `<span class="sp-deck" data-i="${i}" style="${place(i)}">${img('deck0')}</span>` : '')).join('');
      fx.innerHTML = '<span class="sp-end" hidden></span>' + '<span class="sp-puff"></span>'.repeat(12);
      cellsBox.children[focusAt].tabIndex = 0;
    }

    // What a square is, for who cannot see it.
    function label(i, f) {
      const p = G.p, c = p.cells[i], r = G.rots[i] & 3;
      let what;
      if (c.t === 's') what = `recht stuk van ${r & 1 ? 'links naar rechts' : 'boven naar onder'}`;
      else if (c.t === 'c') what = `bocht van ${SIDES[r]} naar ${SIDES[(r + 1) & 3]}`;
      else if (c.t === 'x') what = 'brug, twee sporen over elkaar';
      else if (c.t === 'shed') what = `loods met de trein, uitgang ${SIDES[p.shedDir]}`;
      else if (c.t === 'stat') what = `station, ingang ${SIDES[p.statDir]}`;
      else what = G.theme.things[c.o];
      const more = [c.fixed && c.t !== 'x' ? 'zit vast' : '', p.pass.includes(i) ? (p.ordered ? `hier wacht reiziger ${p.pass.indexOf(i) + 1}${f.early.includes(i) ? ', nog niet aan de beurt' : ''}` : 'hier wacht een reiziger') : '', f.steps.some((s) => s.i === i) ? 'de trein kan hier komen' : ''].filter(Boolean);
      return `Rij ${Math.floor(i / p.cols) + 1}, vak ${(i % p.cols) + 1}: ${[what, ...more].join(', ')}`;
    }

    // ---- the rails the train can reach ----------------------------------------------------------------
    function light() {
      const p = G.p, f = follow(p, G.rots);
      const lit = new Map();
      for (const s of f.steps) lit.set(s.i, (lit.get(s.i) || 0) | (s.in & 1 ? 2 : 1));
      [...cellsBox.children].forEach((node, i) => {
        const c = p.cells[i];
        if (c.t === 'x') {
          const a = lit.get(i) || 0, key = `x${a & 1 ? 1 : 0}${a & 2 ? 1 : 0}`, pic = node.firstElementChild;
          pic.dataset.art = key;
          pic.src = art.urls[key];
          const top = trainBox.querySelector(`.sp-deck[data-i="${i}"] img`);
          top.dataset.art = a & 1 ? 'deck1' : 'deck0';
          top.src = art.urls[top.dataset.art];
        } else node.classList.toggle('on', lit.has(i) || (c.t === 'stat' && f.reached));
        node.setAttribute('aria-label', label(i, f));
      });
      for (const node of over.querySelectorAll('.sp-pass')) {
        const i = +node.dataset.i, early = f.early.includes(i);
        node.classList.toggle('seen', lit.has(i) && !early);
        node.classList.toggle('early', early);
      }
      if (p.pass.length) $('b', countBox).textContent = `${p.pass.length - f.missed.length - f.early.length}/${p.pass.length}`;
      // A little glowing dot where the rails stop.
      const end = $('.sp-end', fx);
      end.hidden = f.reached || G.done || !f.steps.length;
      const { from, side } = f.end;
      end.style.setProperty('--x', (from % p.cols) + 0.5 + [0, 0.5, 0, -0.5][side]);
      end.style.setProperty('--y', Math.floor(from / p.cols) + 0.5 + [-0.5, 0, 0.5, 0][side]);
      return f;
    }

    // ---- turning -----------------------------------------------------------------------------------
    function wiggle(node, cls = 'shake') {
      node.classList.remove(cls);
      void node.offsetWidth;
      node.classList.add(cls);
    }
    function turnTo(i, by) {
      G.rots[i] += by;
      cellsBox.children[i].firstElementChild.style.transform = `rotate(${G.rots[i] * 90}deg)`;
    }
    function tap(i) {
      if (!G?.ready || G.done || performance.now() < G.readyAt) return;
      const c = G.p.cells[i], node = cellsBox.children[i];
      if (c.t === 'x') { wiggle(node); sfx('clunk'); say('Een brug draait niet. Je mag er twee keer overheen.', 2600); return; }
      if (c.fixed) { wiggle(node); sfx('clunk'); say('Dit stuk zit vastgeschroefd.', 2200); return; }
      if (c.t === 'obj' || c.t === 'stat' || c.t === 'shed') {
        wiggle(node, 'hop');
        sfx('tick');
        if (c.t === 'shed') { puff(); say('De trein staat klaar. Leg de rails goed!', 2200); }
        return;
      }
      const had = follow(G.p, G.rots);
      turnTo(i, 1);
      sfx('tick');
      after(had);
    }
    function after(had) {
      const f = light(), p = G.p;
      save();
      if (f.won) { arrive(); return; }
      const early = f.early.find((q) => !had.early.includes(q));
      if (early !== undefined) {
        const next = p.pass.findIndex((q) => f.missed.includes(q) || f.early.includes(q));
        say(`Nummer ${p.pass.indexOf(early) + 1} is nog niet aan de beurt. Haal eerst nummer ${next + 1} op.`, 3600);
        sfx('miss');
        wiggle(over.querySelector(`.sp-pass[data-i="${early}"]`), 'call');
      } else if (f.reached && !had.reached) {
        say(f.missed.length ? 'Nog niet iedereen is mee! Rij eerst daarlangs.' : 'Haal iedereen op volgorde op: 1, 2, 3 …', 3200);
        sfx('miss');
        for (const q of f.missed) { const n = over.querySelector(`.sp-pass[data-i="${q}"]`); if (n) wiggle(n, 'call'); }
      } else if (f.steps.length > G.far) sfx('pin');
      G.far = Math.max(G.far, f.steps.length);
    }
    function hint() {
      if (!G?.ready || G.done || performance.now() < G.hintAt) return;
      G.hintAt = performance.now() + 800;
      const h = hintFor(G.p, G.rots);
      if (!h) return;
      const had = follow(G.p, G.rots), c = G.p.cells[h.i];
      G.hints++;
      turnTo(h.i, (h.rot - G.rots[h.i]) & (c.t === 's' ? 1 : 3));
      wiggle(cellsBox.children[h.i], 'shine');
      sfx('hint');
      say('Kijk, dit stuk ligt nu goed.', 2400);
      after(had);
    }
    function save() {
      if (!G || G.done) return;
      store.set(`spoor:save:${G.level}`, { v: 1, n: G.n, wide: G.wide, rots: G.rots.map((r) => r & 3), hints: G.hints, when: Date.now() });
    }

    // ---- the train ---------------------------------------------------------------------------------
    // Puts each vehicle on the way with its wheels on the rails: two points a wheelbase apart.
    function drawTrain(way, s) {
      const nodes = [...trainBox.querySelectorAll('.sp-car')].reverse();
      const bridges = [...trainBox.querySelectorAll('.sp-deck')].map((n) => [(+n.dataset.i % G.p.cols) + 0.5, Math.floor(+n.dataset.i / G.p.cols) + 0.5]);
      CARS.forEach((car, k) => {
        const c = s - car.back, a = way.point(c + car.len * 0.3), b = way.point(c - car.len * 0.3);
        const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, angle = Math.atan2(a[1] - b[1], a[0] - b[0]);
        const n = nodes[k];
        // Going sideways past a bridge is going underneath it.
        const under = Math.abs(Math.cos(angle)) > 0.7 && bridges.some(([bx, by]) => Math.abs(y - by) < 0.15 && Math.abs(x - bx) < 0.25 + car.len / 2);
        n.classList.toggle('under', under);
        n.style.visibility = c < -0.22 ? 'hidden' : 'visible';     // still inside the shed
        n.style.transform = `translate3d(${x * cs}px, ${y * cs}px, 0) rotate(${angle}rad)`;
      });
    }
    // Waiting at the shed, only as far as the first edge is known.
    function park() {
      if (!G?.ready) return;
      drawTrain(railway(G.p, []), WAIT_S);
    }
    let puffAt = 0;
    function puff() {
      if (!G?.ready || o.reduced() || !fx.animate) return;
      const loco = $('.sp-car.loco', trainBox), m = /translate3d\(([-\d.]+)px, ([-\d.]+)px.*rotate\(([-\d.]+)rad\)/.exec(loco.style.transform);
      if (!m) return;
      const x = +m[1] + Math.cos(+m[3]) * cs * 0.18, y = +m[2] + Math.sin(+m[3]) * cs * 0.18;
      const n = fx.children[1 + (puffAt++ % 12)];
      n.animate([
        { transform: `translate(${x}px, ${y}px) scale(.35)`, opacity: 0.95 },
        { transform: `translate(${x + cs * 0.12}px, ${y - cs * 0.55}px) scale(1.25)`, opacity: 0 },
      ], { duration: 1100, easing: 'ease-out' });
    }

    // ---- arriving ----------------------------------------------------------------------------------
    function arrive() {
      G.done = true;
      const { level, n, hints, p } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`spoor:prog:${level}`, pr);
      store.set(`spoor:save:${level}`, null);
      store.set('spoor:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const award = ['spoor'];
      if (level === 'moeilijk' && Object.values(pr.stars).filter((s) => s === 3).length >= 5) award.push('spoorster');
      if (level === 'meester' && Object.values(pr.stars).filter((s) => s === 3).length >= 5) award.push('spoormeester');
      if (level === 'grootmeester' && Object.values(pr.stars).filter((s) => s === 3).length >= 5) award.push('spoorgroot');
      o.count?.('klaar', level);
      o.award(award);
      G.stars = stars;
      hintBtn.disabled = true;
      light();
      say(p.pass.length ? 'Iedereen aan boord, daar gaan we!' : 'De rails liggen goed, daar gaat de trein!');
      clearInterval(smoke);
      later(ride, o.reduced() ? 100 : 420);
    }
    function ride() {
      const mine = token, way = railway(G.p, follow(G.p, G.rots).steps);
      const goal = way.len - CARS[0].len / 2;
      const time = clamp(1400 + way.len * 150, 2400, 6500);
      const waiting = way.at.filter((a) => G.p.pass.includes(a.i)).map((a) => ({ ...a, node: over.querySelector(`.sp-pass[data-i="${a.i}"]`) }));
      let t0 = null, s = WAIT_S, lastPuff = 0, ended = false;
      // People climb aboard as the loco passes them.
      const getIn = () => {
        for (const w of waiting) {
          if (!w.gone && s >= w.s - 0.1) { w.gone = true; w.node?.classList.add('gone'); if (!ended) sfx('find'); }
        }
      };
      const stop = () => {
        if (ended) return;
        ended = true;
        cancelAnimationFrame(raf);
        s = goal;
        drawTrain(way, s);
        getIn();
        sfx('stamp');
        buzz('find');
        play.classList.add('arrived');
        say('De trein is er!');
        later(() => { if (mine === token) result(); }, o.reduced() ? 300 : 900);
      };
      const from = performance.now();
      // A finger that was still tapping pieces does not skip the ride by accident.
      G.ride = { draw: () => drawTrain(way, s), skip: () => { if (performance.now() - from > 600) stop(); } };
      sfx('whoosh');
      if (o.reduced()) { stop(); return; }
      const frame = (now) => {
        if (mine !== token || ended) return;
        t0 ??= now;
        const t = clamp((now - t0) / time, 0, 1);
        // Gathers speed, rides, and slows down into the station.
        const eased = t < 0.2 ? (t * t) / 0.32 : t > 0.8 ? 1 - ((1 - t) * (1 - t)) / 0.32 : (t - 0.1) / 0.8;
        s = WAIT_S + (goal - WAIT_S) * eased;
        drawTrain(way, s);
        getIn();
        if (now - lastPuff > 170) { lastPuff = now; puff(); }
        if (t >= 1) stop(); else raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }

    // ---- result --------------------------------------------------------------------------------------
    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function result() {
      const { level, n, hints, stars } = G;
      const fresh = themeOf(n + 1) !== themeOf(n);
      // Now and then, to who rides the hard ones without a hint and has not found the next level.
      const higher = { moeilijk: 'meester', meester: 'grootmeester' }[level];
      const up = higher && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(higher).stars).length;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Spoorbaan · ${NAMES[level]} · baan ${n}</p>
          <h2 id="spoor-win-title">De trein is er!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="sp-verdict">${hints ? `Met ${hints} ${hints === 1 ? 'hint' : 'hints'}. Goed gereden!` : 'Helemaal zelf gedaan. Knap!'}${fresh ? ` Hierna: ${esc(themeOf(n + 1).name.toLowerCase())}.` : ''}${up ? ` Klaar voor ${NAMES[higher]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende baan</span></button>
            <button class="btn big" type="button" data-again>Nog een keer</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (s, f) => $(s, win).addEventListener('click', () => { sfx('click'); f(); });
      on('[data-next]', () => start(level, Math.min(MAX_N, n + 1)));
      on('[data-again]', () => start(level, n));
      on('[data-home]', () => openHome());
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 300 + k * 300);
      if (!o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $('[data-next]', win).focus({ preventScroll: true });
    }

    // ---- a track -------------------------------------------------------------------------------------
    // Leaves nothing behind: timers, the ride, pictures and confetti.
    function clear() {
      token++;
      cancelAnimationFrame(raf);
      clearInterval(smoke);
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      for (const n of [cellsBox, stationBox, trainBox, over, fx]) n.replaceChildren();
      ground.width = ground.height = 0;
      freeArt();
      play.classList.remove('arrived', 'ready');
      document.title = 'Verborgen Voorwerpen';
    }

    async function start(level, n) {
      clear();
      const mine = token, kept = saved(level);
      let old = kept && kept.n === n ? kept : null;
      store.set('spoor:setup', { level, n: { ...setup().n, [level]: n } });
      let p = makeTrack(level, n);
      if (old && old.rots.length !== p.cells.length) old = null;
      const wide = old ? old.wide : window.innerWidth > window.innerHeight;
      if (wide) p = transpose(p);
      const rots = p.start.map((r, i) => (old && !p.cells[i].fixed ? old.rots[i] : r & 3));
      const theme = themeOf(n);
      const sentence = level === 'grootmeester' ? 'Op volgorde: 1, 2, 3 … Niet elke brug hoort erbij.' : p.ordered ? 'Haal ze op volgorde op: 1, 2, 3 …' : p.pass.length ? 'Haal iedereen op en rij naar het station.' : 'Tik op de rails en maak de weg naar het station.';
      focusAt = p.shed;
      G = { level, n, p, rots, wide, theme, sentence, hints: old?.hints ?? 0, ready: false, done: false, ride: null, far: 0, readyAt: 0, hintAt: 0, groundAt: 0 };
      if (follow(p, G.rots).won) G.rots = p.start.slice();
      play.dataset.theme = theme.id;
      $('.sp-name b').textContent = `Baan ${n}`;
      $('.sp-name small').textContent = theme.name;
      countBox.hidden = !p.pass.length;
      hintBtn.disabled = false;
      say(sentence);
      syncMute();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Spoorbaan · Verborgen Voorwerpen';
      music.mood(theme.mood);
      layout();
      sfx('whoosh');
      try {
        const made = await makeArt(theme, pxFor());
        if (mine !== token) { for (const u of Object.values(made.urls)) URL.revokeObjectURL(u); return; }
        art = made;
        if (p.pass.length) $('span', countBox).innerHTML = img('pass0');
        await paintGround(mine);
        if (mine !== token) return;
        fill();
        G.ready = true;
        G.readyAt = performance.now() + 250;            // the second tap of a double tap on a button
        layout();
        G.far = light().steps.length;
        play.classList.add('ready');
        cellsBox.children[focusAt].focus({ preventScroll: true });
        if (!o.reduced()) smoke = setInterval(() => { if (play.classList.contains('active') && !document.hidden) puff(); }, 1300);
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('De baan kon niet gelegd worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="sp-level"]')) r.checked = r.value === level;
      $('.sp-which b', home).textContent = `Baan ${n}`;
      $('.sp-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.sp-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.sp-prev', home).disabled = n <= 1;
      $('.sp-next', home).disabled = n >= pr.top;
      $('.sp-start span', home).textContent = kept?.n === n ? 'Verder rijden' : 'Start';
    }
    function openHome(notice = '') {
      clear();
      showSetup();
      const p = $('.menu-notice', home);
      p.hidden = !notice;
      p.textContent = notice;
      o.onOpen(home);
      music.mood('menu');
      home.scrollTop = 0;
      $('h1', home).focus({ preventScroll: true });
    }
    function toMenu() { clear(); o.goMenu(); }

    home.addEventListener('change', () => {
      const level = $('[name="sp-level"]:checked', home).value;
      store.set('spoor:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('spoor:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.sp-prev', home).addEventListener('click', () => step(-1));
    $('.sp-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.sp-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.sp-back').addEventListener('click', () => { sfx('click'); openHome(); });
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- fingers, mouse, keys ------------------------------------------------------------------------
    function focusCell(i) {
      cellsBox.children[focusAt]?.setAttribute('tabindex', '-1');
      focusAt = i;
      cellsBox.children[i].tabIndex = 0;
    }
    // A piece turns as soon as it is touched: nothing scrolls or drags here. During the ride a tap
    // anywhere goes straight to the station.
    play.addEventListener('pointerdown', (e) => {
      if (!G || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (G.done) { if (!e.target.closest('header')) G.ride?.skip(); return; }
      const cell = e.target.closest('.sp-cell');
      if (!cell) return;
      focusCell(+cell.dataset.i);
      tap(+cell.dataset.i);
    });
    // Enter, space and screen readers come as a click without a pointer.
    cellsBox.addEventListener('click', (e) => {
      const cell = e.target.closest('.sp-cell');
      if (!cell || e.detail !== 0 || !G) return;
      if (G.done) G.ride?.skip(); else tap(+cell.dataset.i);
    });
    play.addEventListener('dblclick', (e) => e.preventDefault());
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !G?.ready || !win.hidden) return;
      if (e.key === 'h' || e.key === 'H') { handled(); hint(); return; }
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { handled(); return; }
      const dir = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
      if (dir === undefined) return;
      handled();
      const { cols, rows } = G.p;
      const x = clamp((focusAt % cols) + [0, 1, 0, -1][dir], 0, cols - 1), y = clamp(Math.floor(focusAt / cols) + [-1, 0, 1, 0][dir], 0, rows - 1);
      focusCell(y * cols + x);
      cellsBox.children[focusAt].focus({ preventScroll: true });
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to the track, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, baan ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
