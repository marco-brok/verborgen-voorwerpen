// "Rugzak inpakken": everything without a page around it. The things with their shapes and drawings, the
// stories, the solver and the maker of the numbered bags (tested by tools/rugzak-check.mjs).
//
// A shape is a list of squares [x, y]. A drawing is made in 100 units per square over the box of its shape, and
// turns a quarter with it (rot 0..3, clockwise). A bag is rows of text: '#' is room, 'p' room in a side pocket.

import { BAGS } from './puzzle-rugzak-bags.js';

const INK = '#3b2a20';
const P = (d, fill, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const F = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;          // light and shade, no outline
const L = (d, colour = INK, w = 5) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const C = (x, y, r, fill, w = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
const R = (x, y, w, h, rx, fill, s = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${s ? ` stroke="${INK}" stroke-width="${s}"` : ''}/>`;
const E = (x, y, rx, ry, fill, s = 5, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${s ? ` stroke="${INK}" stroke-width="${s}"` : ''}${more}/>`;
const SHINE = 'rgba(255,255,255,.55)';
const SHADE = 'rgba(60,30,10,.18)';

// id, name, shape as rows, colour of its ground, drawing
const ITEM = (id, name, rows, ground, art, flags = {}) => ({ id, name, cells: cellsOf(rows), ground, art, ...flags });
function cellsOf(rows) {
  const out = [];
  rows.split(' ').forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'x') out.push([x, y]); }));
  return out;
}

export const ITEMS = [
  // ---- one square --------------------------------------------------------------------------------
  ITEM('appel', 'Appel', 'x', '#d8ecb4',
    P('M50 30C36 18 12 24 12 52C12 76 30 92 42 86Q50 82 58 86C70 92 88 76 88 52C88 24 64 18 50 30Z', '#e0483e')
    + F('M80 40C90 62 74 86 58 80C74 72 82 58 80 40Z', SHADE) + E(29, 46, 7, 13, SHINE, 0, ' transform="rotate(25 29 46)"')
    + L('M50 30Q48 16 56 9') + P('M54 17Q68 3 82 13Q70 29 54 17Z', '#5aa844', 4)),
  ITEM('kompas', 'Kompas', 'x', '#cfe4ea',
    R(40, 4, 20, 14, 6, '#d99a2b') + C(50, 54, 39, '#f6b92b') + C(50, 54, 28, '#fffaf2', 4)
    + P('M50 30L59 54H41Z', '#e0483e', 3) + P('M50 78L41 54H59Z', '#4a6e8c', 3) + C(50, 54, 4, INK, 0)
    + L('M20 44Q26 24 46 20', SHINE, 6)),
  ITEM('schelp', 'Schelp', 'x', '#f8dccb',
    P('M38 88L32 76Q8 62 10 40Q20 34 26 30Q28 18 40 18Q50 8 60 18Q72 18 74 30Q84 34 90 40Q92 62 68 76L62 88Z', '#f3a98c')
    + F('M50 82L74 30Q84 34 90 40Q92 62 68 76L62 88Z', SHADE) + L('M50 80L40 20M50 80L60 20M50 80L22 36M50 80L78 36', INK, 3.5)
    + L('M18 44Q22 36 30 33', SHINE, 6)),
  ITEM('koek', 'Koek', 'x', '#f2e2c2',
    P('M50 9C74 9 91 27 91 50C91 73 74 91 50 91C27 91 9 73 9 50C9 36 16 24 26 17Q30 30 42 24Q38 13 50 9Z', '#dfa259')
    + F('M88 42C96 72 70 96 40 89C66 88 88 68 88 42Z', SHADE)
    + [[34, 46], [62, 34], [68, 64], [44, 72], [52, 52], [26, 66]].map(([x, y], i) => E(x, y, 7, 6, i % 2 ? '#6b3f26' : '#80502f', 3)).join('')),
  ITEM('bal', 'Strandbal', 'x', '#c8e8ee',
    C(50, 50, 40, '#fffaf2') + F('M50 50L22 22Q50 2 78 22Z', '#e0483e') + F('M50 50L90 50Q92 74 72 84Z', '#3b8fc4')
    + F('M50 50L28 84Q8 72 10 48Z', '#f6b92b') + F('M84 30C100 66 68 98 34 86C68 88 88 62 84 30Z', SHADE)
    + L('M50 50L22 22M50 50L78 22M50 50L90 50M50 50L72 84M50 50L28 84M50 50L10 48', INK, 3) + C(50, 50, 40, 'none') + C(50, 50, 9, '#fffaf2', 4)
    + E(32, 28, 9, 5, SHINE, 0, ' transform="rotate(-35 32 28)"')),

  // ---- two squares -------------------------------------------------------------------------------
  ITEM('zonnebrand', 'Zonnebrand', 'x x', '#fbe3a8',
    R(31, 9, 38, 30, 6, '#3b8fc4') + P('M26 38H74Q88 60 86 112L80 180Q78 192 66 192H34Q22 192 20 180L14 112Q12 60 26 38Z', '#f6a12b')
    + F('M72 44Q86 70 78 178Q76 188 66 188H58Q70 120 72 44Z', SHADE) + L('M28 58Q22 90 28 160', SHINE, 8)
    + C(50, 108, 19, '#fff3c4', 4) + L('M50 77v-6M50 145v-6M19 108h6M81 108h-6M28 86l5 5M72 86l-5 5M28 130l5-5M72 130l-5-5', INK, 4)
    + L('M34 164H66', '#fffaf2', 8)),
  ITEM('thermos', 'Thermosfles', 'x x', '#fbd3c4',
    L('M36 34Q28 24 36 15T36 6M62 34Q54 24 62 15T62 8', '#d9745a', 5) + R(30, 36, 40, 24, 6, '#cfd6da')
    + R(20, 58, 60, 132, 14, '#d8483a') + F('M62 62H68Q78 64 78 74V174Q78 186 66 186H62Z', SHADE) + L('M32 72V176', SHINE, 8)
    + R(20, 98, 60, 52, 0, '#fffaf2') + P('M50 107Q68 126 61 136Q56 143 50 143Q44 143 39 136Q32 126 50 107Z', '#f6792b', 3.5)
    + P('M50 124Q58 134 50 141Q42 134 50 124Z', '#f6c12b', 0), { hot: true }),
  ITEM('ijsje', 'IJsje', 'x x', '#d4ecf8',
    P('M18 88H82L50 192Z', '#e2a85a') + L('M26 112L62 150M36 100L72 130M74 112L38 150M64 100L28 130', '#a86c2c', 4)
    + C(50, 62, 34, '#fbe9b8') + P('M13 88Q10 64 28 62Q36 48 50 56Q66 46 74 62Q92 64 87 88Q80 100 70 92Q60 102 50 93Q40 102 30 92Q20 100 13 88Z', '#f28ca8')
    + C(50, 24, 17, '#d8483a') + L('M50 10Q52 4 60 4') + E(34, 48, 8, 5, SHINE, 0) + L('M24 76Q28 70 34 70', SHINE, 6)
    + L('M84 24v22M73 35h22M76 27l16 16M92 27l-16 16', '#3b8fc4', 4), { cold: true }),
  ITEM('tandpasta', 'Tandpasta', 'x x', '#cfeee0',
    P('M16 14H84L78 26L72 160Q70 168 62 168H38Q30 168 28 160L22 26Z', '#fffaf2') + R(12, 7, 76, 14, 3, '#cfd6da')
    + F('M66 26H76L70 160Q69 165 62 165H58Z', SHADE) + P('M26 60Q50 44 74 60L72 100Q50 84 27 100Z', '#3bae8c', 0)
    + P('M27 112Q50 96 72 112L71 132Q50 116 28 132Z', '#e0483e', 0) + R(34, 168, 32, 24, 5, '#3b8fc4')
    + L('M42 171v18M50 171v18M58 171v18', INK, 3)),
  ITEM('bril', 'Zonnebril', 'xx', '#e6dcf4',
    L('M10 42L22 18Q26 12 34 14M190 42L178 18Q174 12 166 14', INK, 7) + L('M84 46Q100 32 116 46', INK, 9)
    + P('M9 38H86Q92 40 88 58Q80 86 50 86Q16 86 10 58Z', '#e0483e') + P('M114 38H191L190 58Q184 86 150 86Q120 86 112 58Q108 40 114 38Z', '#e0483e')
    + P('M19 47H78Q80 50 76 60Q68 76 50 76Q26 76 21 58Z', '#2f4858', 3) + P('M122 47H181L179 58Q174 76 150 76Q132 76 124 60Q120 50 122 47Z', '#2f4858', 3)
    + L('M30 56L42 52M133 56L145 52', SHINE, 7)),

  // ---- three squares in a row --------------------------------------------------------------------
  ITEM('potlood', 'Potlood', 'x x x', '#dcebf7',
    P('M24 68L50 9L76 68Z', '#f0cf9a') + P('M39 34L50 9L61 34Q50 40 39 34Z', INK, 3) + R(24, 68, 52, 178, 0, '#f6b92b')
    + F('M58 70H73V244H58Z', SHADE) + L('M35 76V238', SHINE, 8) + L('M42 70V244M58 70V244', INK, 3)
    + R(22, 244, 56, 22, 3, '#cfd6da') + P('M24 266H76V278Q76 292 62 292H38Q24 292 24 278Z', '#f28ca8')),
  ITEM('wortel', 'Wortel', 'x x x', '#dcefc6',
    P('M50 96Q22 80 14 36Q32 34 40 56Q32 20 50 8Q68 20 60 56Q68 34 86 36Q78 80 50 96Z', '#5aa844')
    + P('M50 88C74 88 86 100 82 124C74 180 60 260 50 292C40 260 26 180 18 124C14 100 26 88 50 88Z', '#f2812b')
    + F('M62 94Q84 100 80 124Q70 210 52 286Q66 180 62 94Z', SHADE) + L('M26 130h22M76 164h-20M32 196h18M66 230h-12', '#b85410', 5)
    + L('M30 108Q28 130 33 150', SHINE, 7)),
  ITEM('tandenborstel', 'Tandenborstel', 'x x x', '#f6dbe8',
    R(34, 8, 32, 284, 16, '#3bae8c') + F('M55 100H66V280Q62 290 52 291Z', SHADE) + R(18, 12, 30, 72, 6, '#fffaf2')
    + L('M22 25h22M22 37h22M22 49h22M22 61h22M22 72h22', '#8fc8e0', 5) + P('M48 8H62Q78 10 78 30V76Q76 92 62 94H48Z', '#3bae8c')
    + L('M43 120V176', SHINE, 7) + R(38, 196, 24, 66, 12, '#fffaf2', 3)),
  ITEM('fles', 'Fles', 'x x x', '#cdeadf',
    R(36, 6, 28, 24, 4, '#e0483e') + P('M38 30H62V58Q62 76 76 90Q86 100 86 118V276Q86 292 68 292H32Q14 292 14 276V118Q14 100 24 90Q38 76 38 58Z', '#8fd0e8')
    + F('M68 92Q82 102 82 120V276Q82 288 68 288H62Q72 200 68 92Z', SHADE) + L('M27 118V262', SHINE, 9)
    + R(14, 130, 72, 104, 0, '#fffaf2') + L('M50 218V152M33 170L50 150L67 170', '#d8483a', 12) + L('M30 224H70', INK, 6), { upright: true }),
  ITEM('stokbrood', 'Stokbrood', 'xxx', '#f3e3bf',
    P('M42 22H258C284 22 294 38 294 52C294 68 280 80 254 80H46C20 80 6 66 6 50C6 34 18 22 42 22Z', '#dc9a46')
    + F('M16 64Q30 74 46 74H254Q276 74 288 62Q282 80 254 80H46Q24 78 16 64Z', SHADE)
    + [56, 112, 168, 224].map((x) => P(`M${x} 66Q${x + 6} 36 ${x + 36} 30Q${x + 28} 58 ${x} 66Z`, '#f7d99a', 4)).join('')
    + L('M30 36Q44 31 62 31', SHINE, 6)),

  // ---- four and five in a row --------------------------------------------------------------------
  ITEM('ski', 'Ski’s', 'x x x x', '#d5e9f6',
    [[14, '#e0483e'], [56, '#f6b92b']].map(([x, c]) => P(`M${x} 52Q${x} 22 ${x + 15} 8Q${x + 30} 22 ${x + 30} 52V382Q${x + 30} 392 ${x + 15} 392Q${x} 392 ${x} 382Z`, c)
      + L(`M${x + 9} 60V150`, SHINE, 6) + R(x + 3, 196, 24, 44, 4, '#4a4a55', 4) + L(`M${x} 300h30M${x} 318h30`, '#fffaf2', 8)).join('')),
  ITEM('fluit', 'Fluit', 'xxxx', '#f6dcc8',
    P('M8 36L60 26H330L352 22H388Q396 50 388 78H352L330 74H60L8 62Q2 50 8 36Z', '#c98a4a') + F('M60 62H330L352 66H388V74L352 76L330 72H60Z', SHADE)
    + R(62, 24, 18, 52, 3, '#f6e2b8') + R(316, 24, 18, 52, 3, '#f6e2b8') + [122, 158, 194, 230, 266, 296].map((x) => C(x, 50, 9, INK, 0)).join('')
    + R(30, 42, 20, 10, 4, INK, 0) + L('M92 36H300', SHINE, 6)),
  ITEM('paraplu', 'Paraplu', 'x x x x x', '#e3dcf6',
    L('M50 392V458Q50 488 30 488Q14 488 14 470', INK, 17) + L('M50 392V458Q50 488 30 488Q14 488 14 470', '#c98a4a', 8)
    + L('M50 8V30', INK, 9) + P('M50 26Q84 100 86 250L68 390Q50 404 32 390L14 250Q16 100 50 26Z', '#8c5ab8')
    + F('M50 26Q84 100 86 250L68 390Q60 396 54 397Q66 220 50 26Z', SHADE) + L('M50 30Q34 200 40 392M50 30Q66 200 60 392', INK, 3.5)
    + L('M28 130Q24 220 30 300', SHINE, 8) + R(22, 300, 56, 24, 8, '#f6b92b') + C(50, 312, 6, '#fffaf2', 3)),
  ITEM('hengel', 'Hengel', 'x x x x x', '#d8eed0',
    L('M44 340L40 14', INK, 15) + L('M44 340L40 14', '#c98a4a', 7) + L('M40 14Q92 60 80 170V404', INK, 2.5)
    + R(31, 330, 26, 160, 11, '#3b8fc4') + L('M37 344V470', SHINE, 5) + L('M31 420h26M31 438h26M31 456h26', INK, 3)
    + C(66, 312, 21, '#cfd6da') + C(66, 312, 8, '#4a4a55', 3) + L('M74 298L88 288', INK, 7)
    + P('M80 172Q96 200 80 214Q64 200 80 172Z', '#e0483e', 4) + F('M68 200Q80 222 92 200Q80 206 68 200Z', '#fffaf2')
    + L('M80 404V424Q80 440 68 438Q60 434 64 424', '#4a4a55', 5) + L('M22 100L40 104M24 200L42 204', '#4a4a55', 4)),

  // ---- corners -----------------------------------------------------------------------------------
  ITEM('banaan', 'Banaan', 'x. xx', '#f9ecb0',
    P('M34 14L58 10L62 28Q94 70 118 104Q140 130 188 134L190 160Q170 188 122 188C60 188 16 140 16 84Q16 44 34 14Z', '#fbd23c')
    + F('M22 112Q44 178 122 182Q168 182 188 156L190 164Q170 188 122 188C74 188 36 156 22 112Z', SHADE)
    + L('M56 30Q50 110 96 146Q130 166 180 150', '#b8901a', 4) + R(34, 6, 26, 18, 5, '#8a6a2a') + E(188, 147, 7, 13, '#6b4a20', 4)
    + L('M32 56Q26 90 38 120', SHINE, 9)),
  ITEM('sok', 'Sok', 'x. xx', '#dce4f8',
    P('M16 14H84V96Q86 114 104 116L156 118Q190 122 190 154Q188 188 152 188H70Q16 186 16 130Z', '#4a7ac4')
    + P('M16 14H84V46H16Z', '#fffaf2') + L('M30 18v24M44 18v24M58 18v24M72 18v24', INK, 3)
    + F('M18 66H82V84H18Z', '#f6b92b') + F('M18 98H84Q88 108 96 113H18Z', '#f6b92b')
    + P('M154 118Q190 122 190 154Q188 188 152 188Q172 156 154 118Z', '#f6b92b', 4) + P('M16 130Q56 128 70 188Q16 186 16 130Z', '#f6b92b', 4)
    + L('M28 122Q26 150 34 164', SHINE, 7)),
  ITEM('laars', 'Laars', 'x. x. xx', '#cfeaca',
    P('M14 16H86L80 190Q82 212 120 216Q190 224 190 262V270H14Z', '#f6c12b') + R(10, 8, 80, 30, 7, '#f2912b')
    + P('M10 268H192V278Q190 292 176 292H26Q10 292 10 278Z', '#6b4a30') + F('M66 40H84L78 192Q80 210 106 216Q80 220 66 206Z', SHADE)
    + L('M28 56V240', SHINE, 10) + L('M118 222Q136 250 130 268', INK, 4) + C(48, 112, 12, '#e0483e', 4)),
  ITEM('zaklamp', 'Zaklamp', 'xx x. x.', '#d7dcf2',
    R(20, 70, 60, 222, 16, '#3bae8c') + P('M20 72Q20 24 68 20H112V92H80V104H20Z', '#3bae8c') + P('M108 18L150 8Q164 6 164 20V94Q164 108 150 106L108 94Z', '#f6b92b')
    + E(164, 57, 14, 46, '#fff6c4') + L('M183 34L194 26M186 57H197M183 80L194 88', '#e09a10', 7)
    + F('M62 110H76V272Q74 288 62 288Z', SHADE) + L('M34 120V266', SHINE, 9) + L('M32 66Q36 36 68 32H100', SHINE, 8)
    + R(38, 128, 24, 46, 11, '#e0483e', 4) + L('M20 230h60M20 250h60', INK, 4)),
  ITEM('zuurstok', 'Zuurstok', 'xx .x .x', '#cfeee8',
    L('M38 84V62Q38 30 76 30H112Q160 30 160 80V268', INK, 46) + L('M38 84V62Q38 30 76 30H112Q160 30 160 80V268', '#fffaf2', 36)
    + [[38, 62], [70, 30], [122, 31], [160, 72], [160, 130], [160, 188], [160, 246]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${[0, 90, 90, 0, 0, 0, 0][i]})"><path d="M-18 4L18 -14V4L-18 22Z" fill="#e0483e"/></g>`).join('')
    + L('M150 90V258', SHINE, 6)),

  // ---- two by two --------------------------------------------------------------------------------
  ITEM('teddy', 'Knuffelbeer', 'xx xx', '#fadbd5',
    C(48, 36, 24, '#c08050') + C(152, 36, 24, '#c08050') + C(48, 36, 10, '#f0c8a0', 0) + C(152, 36, 10, '#f0c8a0', 0)
    + E(34, 138, 26, 20, '#c08050') + E(166, 138, 26, 20, '#c08050') + E(100, 144, 56, 46, '#c08050')
    + E(56, 174, 30, 20, '#c08050') + E(144, 174, 30, 20, '#c08050') + E(56, 176, 13, 10, '#f0c8a0', 0) + E(144, 176, 13, 10, '#f0c8a0', 0)
    + C(100, 70, 55, '#cd8e5c') + E(100, 92, 29, 23, '#f6dcb8', 4) + E(100, 82, 11, 8, INK, 0) + L('M100 90v10M88 100Q100 110 112 100', INK, 4)
    + C(78, 62, 7, INK, 0) + C(122, 62, 7, INK, 0) + P('M100 130L72 118V144ZM100 130L128 118V144Z', '#e0483e', 4) + C(100, 130, 8, '#e0483e', 4)),
  ITEM('muts', 'Muts', 'xx xx', '#d3e6f8',
    C(100, 36, 28, '#fffaf2') + P('M22 138Q18 46 100 44Q182 46 178 138Z', '#d8483a') + F('M128 50Q180 68 178 138H144Q150 78 128 50Z', SHADE)
    + L('M30 100L46 84L62 100L78 84L94 100L110 84L126 100L142 84L158 100L172 86', '#fffaf2', 9)
    + R(12, 130, 176, 56, 16, '#fffaf2') + L('M36 138v40M62 138v40M88 138v40M114 138v40M140 138v40M166 138v40', '#c8bfae', 6)
    + L('M84 30Q90 18 104 18M42 108Q48 76 76 62', SHINE, 8)),
  ITEM('fototoestel', 'Fototoestel', 'xx xx', '#f6e3b4',
    L('M22 70Q4 8 100 12Q196 8 178 70', '#c9612a', 11) + R(36, 36, 56, 30, 7, '#4a4a55') + R(128, 40, 38, 22, 6, '#e0483e')
    + R(10, 56, 180, 132, 20, '#5a6b7c') + F('M12 150H188V170Q186 186 170 186H30Q14 186 12 170Z', SHADE) + R(10, 80, 180, 20, 0, '#cfd6da')
    + C(100, 126, 50, '#cfd6da') + C(100, 126, 34, '#2f4858', 4) + C(100, 126, 18, '#3b8fc4', 0) + C(88, 114, 9, SHINE, 0)
    + R(150, 108, 28, 18, 4, '#fff6c4', 4)),
  ITEM('cadeau', 'Cadeau', 'xx xx', '#d9efc8',
    R(20, 72, 160, 118, 8, '#3b8fc4') + F('M150 76H176V182Q174 186 170 186H150Z', SHADE) + R(10, 48, 180, 40, 8, '#4aa4da')
    + R(82, 48, 36, 142, 0, '#f6b92b') + P('M100 50Q60 -6 42 18Q30 46 100 50Z', '#f6b92b') + P('M100 50Q140 -6 158 18Q170 46 100 50Z', '#f6b92b')
    + C(100, 48, 14, '#f2912b') + [[46, 116], [56, 160], [144, 122], [136, 164]].map(([x, y]) => C(x, y, 9, '#fffaf2', 0)).join('') + L('M20 62H64', SHINE, 8)),

  // ---- the T and the snakes ----------------------------------------------------------------------
  ITEM('schaar', 'Schaar', 'xxx .x.', '#cfe9e6',
    P('M84 62L106 78L122 192Q116 196 110 190L84 86Z', '#d6dee2') + P('M216 62L194 78L178 192Q184 196 190 190L216 86Z', '#d6dee2')
    + L('M96 50L150 100M204 50L150 100', INK, 32) + L('M96 50L150 100M204 50L150 100', '#e0483e', 22)
    + P('M136 96L164 96L172 190L150 100L128 190Z', '#c4ced4') + P('M136 96L150 92L164 118L172 190Q160 196 156 188Z', '#e2e8ec')
    + [52, 248].map((x) => E(x, 46, 44, 36, '#e0483e') + E(x, 46, 20, 15, '#cfe9e6')).join('') + C(150, 100, 11, '#f6b92b', 4) + L('M24 34Q34 18 56 18', SHINE, 7)),
  ITEM('paddenstoel', 'Paddenstoel', 'xxx .x.', '#dbeec8',
    P('M120 80H180Q176 130 190 176Q190 192 150 192Q110 192 110 176Q124 130 120 80Z', '#fbeed6') + F('M162 84H178Q176 130 188 178Q180 188 166 189Q172 140 162 84Z', SHADE)
    + P('M8 82Q14 8 150 8Q286 8 292 82Q290 98 270 98H30Q10 98 8 82Z', '#e0483e') + F('M20 88H280Q272 98 260 96H40Z', SHADE)
    + [[58, 62, 17], [112, 34, 14], [172, 62, 20], [228, 36, 13], [256, 72, 12]].map(([x, y, r]) => C(x, y, r, '#fffaf2', 3)).join('')
    + L('M30 50Q50 28 82 22', SHINE, 8)),
  ITEM('slang', 'Speelgoedslang', '.xx xx.', '#f6e2bc',
    L('M22 162Q58 130 100 156Q150 182 150 128Q150 56 214 48L252 46', INK, 52) + L('M22 162Q58 130 100 156Q150 182 150 128Q150 56 214 48L252 46', '#6cb84a', 40)
    + L('M50 151Q75 146 100 158M146 144Q152 122 146 108M170 66Q188 50 214 48', '#f6d32b', 16)
    + E(254, 46, 36, 30, '#6cb84a') + C(250, 34, 8, '#fffaf2', 3) + C(252, 34, 4, INK, 0) + C(272, 36, 7, '#fffaf2', 3) + C(274, 36, 3.5, INK, 0)
    + L('M286 58L292 72M286 58L298 62', '#e0483e', 6) + L('M262 60Q274 64 286 56', INK, 4)),
  ITEM('slippers', 'Slippers', 'x. xx .x', '#fbe6b0',
    [[0, 0], [100, 100]].map(([x, y]) => `<g transform="translate(${x} ${y})">`
      + P('M50 8C80 8 92 34 86 72C82 100 80 118 84 148C88 178 72 194 50 194C28 194 12 178 16 148C20 118 18 100 14 72C8 34 20 8 50 8Z', '#3b8fc4')
      + F('M70 16Q92 36 84 76Q78 110 84 150Q84 184 62 192Q80 150 70 110Q84 50 70 16Z', SHADE) + L('M24 40Q28 22 44 18', SHINE, 7)
      + L('M22 92Q30 56 50 40Q70 56 78 92', INK, 18) + L('M22 92Q30 56 50 40Q70 56 78 92', '#f2812b', 10) + C(50, 40, 8, '#f6b92b', 4) + '</g>').join('')),

  // ---- five squares ------------------------------------------------------------------------------
  ITEM('schepnet', 'Schepnet', 'xx xx x.', '#cfe8f4',
    L('M54 154V290', INK, 26) + L('M54 154V290', '#c98a4a', 16) + R(36, 252, 36, 40, 9, '#e0483e')
    + E(100, 92, 88, 80, '#fffaf2') + L('M36 50L140 162M64 24L172 138M108 14L184 94M20 92L84 166M164 50L60 162M136 24L28 138M92 14L16 94M180 92L116 166', '#3bae8c', 4)
    + `<ellipse cx="100" cy="92" rx="85" ry="77" fill="none" stroke="${INK}" stroke-width="17"/><ellipse cx="100" cy="92" rx="85" ry="77" fill="none" stroke="#3bae8c" stroke-width="9"/>`
    + P('M78 104Q100 86 124 104L140 92V118L124 108Q100 126 78 104Z', '#f2812b', 4) + C(90, 102, 4, INK, 0)),
  ITEM('koekenpan', 'Koekenpan', 'xx xx .x', '#d6e8d4',
    R(128, 150, 44, 142, 17, '#c9612a') + L('M140 200V268', SHINE, 7) + C(150, 272, 7, '#fffaf2', 4) + R(132, 154, 36, 26, 4, '#4a4a55', 4)
    + C(100, 96, 88, '#55555f') + C(100, 96, 68, '#6f6f7a', 4) + L('M46 76Q58 44 92 38', SHINE, 9)
    + P('M54 100Q50 68 82 68Q96 50 122 66Q154 70 148 100Q158 134 122 132Q100 150 84 130Q50 132 54 100Z', '#fffaf2', 4) + C(102, 98, 24, '#f6b92b', 4) + C(94, 90, 7, SHINE, 0)),
  ITEM('vlag', 'Vlag', 'xx xx x.', '#e2e6b8',
    L('M26 22V288', INK, 22) + L('M26 22V288', '#c98a4a', 12) + C(26, 18, 14, '#f6b92b')
    + P('M32 30Q70 12 110 30T192 30V172Q150 190 110 172T32 172Z', '#e0483e') + F('M110 30Q130 40 150 38V178Q130 182 110 172Z', SHADE)
    + P('M108 58L120 86L150 89L127 109L134 139L108 123L82 139L89 109L66 89L96 86Z', '#fbd23c', 4) + L('M46 40Q66 32 84 36', SHINE, 7)),
  ITEM('koptelefoon', 'Koptelefoon', 'xxx x.x', '#f0dcf0',
    L('M50 104Q40 18 150 18Q260 18 250 104', INK, 34) + L('M50 104Q40 18 150 18Q260 18 250 104', '#8c5ab8', 24) + L('M84 30Q116 18 160 20', SHINE, 7)
    + [8, 208].map((x) => R(x, 80, 84, 112, 34, '#8c5ab8') + R(x + 16, 100, 52, 72, 23, '#f6b92b') + L(`M${x + 30} 116V140`, SHINE, 8)).join('')
    + R(88, 100, 16, 72, 7, '#4a4a55', 4) + R(196, 100, 16, 72, 7, '#4a4a55', 4)),
  ITEM('zeester', 'Zeester', '.x. xxx .x.', '#c8e6ea',
    P('M150 8Q166 8 172 40L188 108L262 122Q292 130 292 150Q292 170 262 178L188 192L172 262Q166 292 150 292Q134 292 128 262L112 192L38 178Q8 170 8 150Q8 130 38 122L112 108L128 40Q134 8 150 8Z', '#f6912b')
    + F('M150 150L188 108L262 122Q292 130 292 150Q292 170 262 178L188 192L172 262Q166 292 150 292Z', SHADE)
    + C(128, 136, 9, INK, 0) + C(172, 136, 9, INK, 0) + L('M130 166Q150 184 170 166', INK, 6)
    + [[150, 42], [150, 76], [44, 150], [78, 150], [224, 150], [258, 150], [150, 228], [150, 262]].map(([x, y]) => C(x, y, 8, '#ffd08a', 0)).join('')),
  ITEM('hamer', 'Hamer', 'xxx .x. .x.', '#dfe3c4',
    R(126, 70, 48, 222, 14, '#c98a4a') + F('M158 100H170V276Q168 288 158 288Z', SHADE) + R(126, 196, 48, 96, 14, '#e0483e') + L('M128 218h44M128 240h44M128 262h44', INK, 4)
    + P('M70 14H236Q250 14 252 24L290 20Q296 50 290 82L252 78Q250 90 236 90H70Q40 90 10 62Q8 30 70 14Z', '#8d99a2')
    + F('M40 74Q60 86 74 86H236L250 74Z', SHADE) + L('M72 30H230', SHINE, 10) + L('M236 16V88M110 14V90', INK, 4)),
  ITEM('parasol', 'Parasol', 'xxx .x. .x.', '#fbe4b4',
    L('M150 80V282', INK, 24) + L('M150 80V282', '#cfd6da', 14) + E(150, 284, 40, 10, '#c9a76c')
    + P('M8 96Q20 8 150 8Q280 8 292 96Q268 80 245 96Q222 80 198 96Q174 80 150 96Q126 80 102 96Q78 80 55 96Q32 80 8 96Z', '#e0483e')
    + F('M150 10Q112 40 102 96Q126 80 150 96Z', '#fffaf2') + F('M150 10Q188 40 198 96Q222 80 245 96Q230 30 150 10Z', '#fffaf2')
    + P('M8 96Q20 8 150 8Q280 8 292 96Q268 80 245 96Q222 80 198 96Q174 80 150 96Q126 80 102 96Q78 80 55 96Q32 80 8 96Z', 'none')
    + L('M150 10Q112 40 102 94M150 10Q188 40 198 94M150 10Q70 30 55 94M150 10Q230 30 245 94', INK, 3) + C(150, 8, 7, '#f6b92b', 4) + L('M34 62Q50 36 74 28', SHINE, 7)),
  ITEM('hockeystick', 'Hockeystick', 'x. x. x. xx', '#d2ecd2',
    P('M32 10H68V296Q70 340 108 338L162 328Q190 326 190 356Q190 384 160 388L104 392Q32 390 32 316Z', '#d99a55')
    + F('M54 14H65V298Q68 340 100 342Q62 346 54 310Z', SHADE) + R(32, 10, 36, 112, 6, '#e0483e') + L('M33 36l34 12M33 64l34 12M33 92l34 12', '#fffaf2', 7)
    + P('M128 334L162 328Q190 326 190 356Q190 384 160 388L130 390Z', '#4a4a55') + L('M42 150V290', SHINE, 6)),

  ITEM('schep', 'Schep', 'x. x. x. xx', '#f6dfc4',
    L('M50 70V322Q50 348 80 348H116', INK, 30) + L('M50 70V322Q50 348 80 348H116', '#c98a4a', 18) + L('M46 100V300', SHINE, 5)
    + L('M22 40Q22 14 50 14T78 40L60 76H40Z', INK, 20) + L('M22 40Q22 14 50 14T78 40L60 76H40Z', '#e0483e', 9)
    + P('M100 316Q150 306 186 314Q192 350 186 386Q140 394 100 368Q92 344 100 316Z', '#3b8fc4') + F('M186 350V386Q140 394 100 368Q150 384 186 350Z', SHADE)
    + L('M114 326Q144 320 172 324', SHINE, 7) + R(92, 326, 26, 38, 6, '#cfd6da', 4)),

  // ---- six squares -------------------------------------------------------------------------------
  ITEM('boek', 'Boek', 'xx xx xx', '#d8e6f4',
    R(22, 14, 170, 278, 10, '#fffaf2') + L('M180 34V280M172 34V282', '#c8bfae', 4) + R(10, 8, 162, 274, 12, '#3f8a78')
    + F('M12 16Q12 10 20 10H38V280H20Q12 280 12 272Z', SHADE) + L('M38 12V278', INK, 4) + R(58, 40, 94, 62, 8, '#fbeed6', 4)
    + L('M72 60H138M72 80H122', INK, 6) + P('M106 134L118 164L150 167L126 188L133 220L106 203L79 220L86 188L62 167L94 164Z', '#f6b92b', 4)
    + P('M120 278V298L134 286L148 298V278Z', '#e0483e', 4) + L('M24 30V150', SHINE, 6)),
  ITEM('koffer', 'Koffer', 'xxx xxx', '#f4e0c0',
    L('M112 44V24Q112 10 130 10H170Q188 10 188 24V44', INK, 20) + L('M112 44V24Q112 10 130 10H170Q188 10 188 24V44', '#c98a4a', 10)
    + R(8, 40, 284, 152, 22, '#c9713a') + F('M10 156H290V170Q288 190 270 190H30Q12 190 10 170Z', SHADE)
    + R(56, 40, 30, 152, 0, '#8a4a24') + R(214, 40, 30, 152, 0, '#8a4a24') + R(52, 96, 38, 30, 5, '#f6b92b', 4) + R(210, 96, 38, 30, 5, '#f6b92b', 4)
    + C(150, 100, 30, '#fffaf2', 4) + P('M150 80L157 95L173 97L161 108L165 124L150 116L135 124L139 108L127 97L143 95Z', '#e0483e', 0)
    + R(104, 144, 60, 30, 4, '#8fd0e8', 4) + L('M24 56H44M100 56H196', SHINE, 7)),
  ITEM('kaart', 'Schatkaart', 'xxx xxx', '#d8e8c8',
    P('M10 26L102 10L198 28L290 12V174L198 190L102 172L10 188Z', '#f6e2b0') + F('M102 10L198 28V190L102 172Z', SHADE)
    + L('M102 12V170M198 30V188', INK, 3) + P('M26 60Q50 36 76 52Q88 70 66 82Q34 92 26 60Z', '#9ccc7a', 3) + P('M222 136Q240 112 270 126Q280 152 256 162Q226 166 222 136Z', '#8fd0e8', 3)
    + `<path d="M46 156Q80 120 122 132T180 92T228 62" fill="none" stroke="#b8402a" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 18"/>`
    + L('M226 42L262 78M262 42L226 78', '#e0483e', 13) + P('M140 76L160 40L180 76Z', '#c9a76c', 4) + P('M152 55L160 40L168 55Z', '#fffaf2', 0)),
  ITEM('handdoek', 'Handdoek', 'xxx xxx', '#f8d8e2',
    R(14, 16, 272, 168, 12, '#3bae8c') + [44, 104, 164, 224].map((x) => F(`M${x} 19H${x + 30}V181H${x}Z`, '#fffaf2')).join('')
    + R(14, 16, 272, 168, 12, 'none') + F('M16 134H284V172Q282 182 272 182H28Q18 182 16 172Z', SHADE) + L('M14 132H286', INK, 4)
    + L('M30 16V6M62 16V6M94 16V6M126 16V6M158 16V6M190 16V6M222 16V6M254 16V6M30 184v10M62 184v10M94 184v10M126 184v10M158 184v10M190 184v10M222 184v10M254 184v10', '#2a7d65', 7)
    + L('M26 30H120', SHINE, 7)),
  ITEM('slaapzak', 'Slaapzak', 'xxx xxx', '#f9e2b8',
    R(10, 26, 280, 148, 62, '#e0703a') + F('M20 130Q40 172 80 172H220Q268 170 282 126Q286 176 224 174H74Q24 172 20 130Z', SHADE)
    + E(58, 100, 42, 62, '#f08a4a') + L('M58 100m-18 0a18 26 0 1 0 36 0a14 20 0 1 0-28 0a8 12 0 1 0 16 0', INK, 4)
    + R(118, 24, 28, 152, 6, '#3b6e8c') + R(214, 24, 28, 152, 6, '#3b6e8c') + R(116, 88, 32, 24, 5, '#f6b92b', 4) + R(212, 88, 32, 24, 5, '#f6b92b', 4)
    + L('M84 46H112M152 46H208M248 48Q264 54 272 68', SHINE, 8)),
];

export const itemById = new Map(ITEMS.map((i) => [i.id, i]));

// ---- shapes ----------------------------------------------------------------------------------------
const norm = (cells) => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
export const sizeOf = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1];
export const keyOf = (cells) => cells.map(([x, y]) => `${x}${y}`).join('.');
const turned = new Map();
// The squares of an item after `rot` quarter turns, in reading order.
export function cellsAt(item, rot) {
  let all = turned.get(item.id);
  if (!all) {
    all = [norm(item.cells)];
    for (let r = 1; r < 4; r++) all.push(norm(all[r - 1].map(([x, y]) => [-y, x])));
    turned.set(item.id, all);
  }
  return all[rot & 3];
}
// The drawing of an item, turned, as a whole svg document of px per square.
export function artSvg(item, rot, px) {
  const [w, h] = sizeOf(cellsAt(item, 0)), [W, H] = sizeOf(cellsAt(item, rot));
  const t = ['', `translate(${h * 100} 0) rotate(90)`, `translate(${w * 100} ${h * 100}) rotate(180)`, `translate(0 ${w * 100}) rotate(270)`][rot & 3];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * px}" height="${H * px}" viewBox="0 0 ${W * 100} ${H * 100}"><g transform="${t}">${item.art}</g></svg>`;
}

// The outline of a set of squares (100 units each) as a path with round corners. `d` moves it outwards
// (negative: inwards).
export function outline(cells, d = 0, radius = 18) {
  const has = new Set(cells.map(([x, y]) => `${x},${y}`));
  const next = new Map();
  for (const [x, y] of cells) {            // the edges with nothing beyond them, clockwise
    if (!has.has(`${x},${y - 1}`)) next.set(`${x},${y}`, [x + 1, y]);
    if (!has.has(`${x + 1},${y}`)) next.set(`${x + 1},${y}`, [x + 1, y + 1]);
    if (!has.has(`${x},${y + 1}`)) next.set(`${x + 1},${y + 1}`, [x, y + 1]);
    if (!has.has(`${x - 1},${y}`)) next.set(`${x},${y + 1}`, [x, y]);
  }
  let out = '';
  while (next.size) {
    const first = next.keys().next().value, loop = [];
    for (let at = first; next.has(at);) {
      const to = next.get(at);
      next.delete(at);
      loop.push(at.split(',').map(Number));
      at = `${to[0]},${to[1]}`;
    }
    const corners = loop.filter((p, i) => {
      const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length];
      return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
    });
    const n = corners.length;
    const moved = corners.map((p, i) => {
      const a = corners[(i + n - 1) % n], b = corners[(i + 1) % n];
      const n1 = [Math.sign(p[1] - a[1]), -Math.sign(p[0] - a[0])], n2 = [Math.sign(b[1] - p[1]), -Math.sign(b[0] - p[0])];
      return [p[0] * 100 + (n1[0] + n2[0]) * d, p[1] * 100 + (n1[1] + n2[1]) * d];
    });
    for (let i = 0; i < n; i++) {
      const p = moved[i], a = moved[(i + n - 1) % n], b = moved[(i + 1) % n];
      const near = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, k = Math.min(radius, l / 2) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
      const s = near(a), e = near(b);
      out += `${i ? 'L' : 'M'}${s[0]} ${s[1]}Q${p[0]} ${p[1]} ${e[0]} ${e[1]}`;
    }
    out += 'Z';
  }
  return out;
}

// ---- stories -----------------------------------------------------------------------------------------
export const STORIES = [
  { id: 'strand', title: 'Naar het strand', bag: ['#e8604f', '#b83c30', '#ffd9a0'], floor: ['#8fd3dc', '#f3dca8'],
    items: ['schep', 'bal', 'schelp', 'zonnebrand', 'bril', 'slippers', 'parasol', 'zeester', 'schepnet', 'handdoek', 'ijsje', 'appel', 'boek', 'fles'] },
  { id: 'kamperen', title: 'Kamperen', bag: ['#4f8f4a', '#33662f', '#d8e8b0'], floor: ['#33546a', '#6d8f5a'],
    items: ['slaapzak', 'zaklamp', 'koekenpan', 'hamer', 'kompas', 'hengel', 'paddenstoel', 'thermos', 'banaan', 'koek', 'sok', 'fles'] },
  { id: 'oma', title: 'Naar oma', bag: ['#9a6ab4', '#6f448a', '#f2d6f4'], floor: ['#f4c9c0', '#c99a78'],
    items: ['cadeau', 'teddy', 'stokbrood', 'paraplu', 'boek', 'appel', 'koek', 'tandenborstel', 'tandpasta', 'sok', 'koffer', 'fles', 'thermos'] },
  { id: 'school', title: 'Op schoolreis', bag: ['#3b7cc4', '#245690', '#cfe4ff'], floor: ['#f6d97a', '#e8a35c'],
    items: ['potlood', 'fototoestel', 'koptelefoon', 'koffer', 'schaar', 'fluit', 'banaan', 'appel', 'koek', 'hockeystick', 'vlag', 'boek', 'fles'] },
  { id: 'sneeuw', title: 'In de sneeuw', bag: ['#d8483a', '#a02e24', '#ffe0d0'], floor: ['#a9c8e4', '#eef5fb'],
    items: ['schep', 'ski', 'muts', 'laars', 'sok', 'wortel', 'zuurstok', 'thermos', 'teddy', 'cadeau', 'koek', 'kompas', 'slaapzak', 'fles'] },
  { id: 'speur', title: 'Op speurtocht', bag: ['#b4803c', '#80561f', '#f4e0b0'], floor: ['#3f7a68', '#2b4a48'],
    items: ['kaart', 'kompas', 'zaklamp', 'schaar', 'slang', 'potlood', 'vlag', 'hamer', 'laars', 'fluit', 'koek', 'paddenstoel', 'fles'] },
];
export const storyOf = (level, n) => STORIES[(n - 1 + level * 2) % STORIES.length];

// ---- bags ------------------------------------------------------------------------------------------
export const LEVELS = ['Makkelijk', 'Normaal', 'Moeilijk'];
const rect = (w, h) => Array(h).fill('#'.repeat(w));
// Moeilijk bags. A strange form leaves fewer ways to pack it than a plain box.
const FORMS = [
  rect(6, 6), rect(6, 7), rect(6, 8),
  ['.####.', '######', '######', '######', '######', '######', '######', '.####.'],   // four corners gone
  ['#####..', '#####..', '#####pp', '#####pp', '#####pp', '#####pp', '#####..'],     // a side pocket
  ['####..', '####..', '######', '######', '######', '######', '######', '######'],   // a corner missing
  ['.#####.', '.#####.', 'p#####p', 'p#####p', 'p#####p', 'p#####p', '.#####.'],     // two pockets
  ['##..##', '######', '######', '######', '######', '######', '######', '.####.'],   // a notch at the top
  ['######', '######', '######', '.####.', '.####.', '######', '######'],             // a waist
  ['####..', '####..', '#####.', '######', '######', '.#####', '..####', '..####'],   // slanting
];

export const BOTTLE_FROM = 4, ICE_FROM = 9;       // the Moeilijk bags in which a rule is first met

// What bag number n of a level is like.
export function planOf(level, n) {
  if (level === 0) {
    const tall = n > 8;
    return { bag: rect(4, tall ? 5 : 4), pieces: n <= 3 ? 3 : n <= 8 ? (n % 2 ? 3 : 4) : n <= 18 ? 4 : (n % 2 ? 4 : 5), empty: n % 3 === 2 ? 2 : n % 3 === 0 ? 1 : 0, turn: n > 10 };
  }
  if (level === 1) {
    const [w, h] = n <= 6 ? [5, 5] : n <= 14 ? (n % 2 ? [5, 5] : [5, 6]) : [5, 6];
    return { bag: rect(w, h), pieces: h === 5 ? 6 + (n > 4 && n % 3 === 0 ? 1 : 0) : n <= 20 ? 7 : 7 + (n % 2), empty: 0, turn: true };
  }
  const bag = n <= 2 ? FORMS[0] : n <= 5 ? FORMS[[1, 3, 0][n - 3]] : n <= 12 ? FORMS[[4, 1, 5, 2][n % 4]] : FORMS[[4, 8, 7, 9, 6, 3, 5][n % 7]];
  const area = bag.join('').replace(/\./g, '').length;
  const bottle = n === BOTTLE_FROM || (n > BOTTLE_FROM && n % 2 === 0), ice = n === ICE_FROM || (n > ICE_FROM && n % 3 === 0);
  // Later bags hold larger things: that leaves fewer ways to pack them. The things with a rule are small.
  const ruled = (bottle ? 1 : 0) + (ice ? 2 : 0), theirs = (bottle ? 3 : 0) + (ice ? 4 : 0);
  return { bag, pieces: Math.min(12, Math.max(9, ruled + Math.round((area - theirs) / (n <= 12 ? 4 : 5)))), empty: 0, turn: true, bottle, ice };
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickW = (r, list, weight) => {
  let sum = 0;
  for (const x of list) sum += weight(x);
  let at = r() * sum;
  for (const x of list) { at -= weight(x); if (at <= 0) return x; }
  return list[list.length - 1];
};

// All shapes there are drawings for, in every way round, once each.
let shapes = null;
function allShapes() {
  if (shapes) return shapes;
  const seen = new Map();
  for (const it of ITEMS) {
    const family = [0, 1, 2, 3].map((r) => keyOf(cellsAt(it, r))).sort()[0];
    for (let r = 0; r < 4; r++) {
      const cells = cellsAt(it, r), key = keyOf(cells);
      if (!seen.has(key) && !it.upright) seen.set(key, { key, family, cells, size: cells.length });
    }
  }
  return (shapes = [...seen.values()]);
}

export const squaresOf = (bag) => bag.flatMap((row, y) => [...row].map((ch, x) => (ch === '.' ? null : [x, y])).filter(Boolean));
// May two things lie side by side?
export const clash = (a, b) => (a.hot && b.cold) || (a.cold && b.hot);
export const touching = (a, b) => a.some(([x, y]) => b.some(([u, v]) => Math.abs(x - u) + Math.abs(y - v) === 1));

// Count the ways to put all things into the bag: things of the same shape and rule count once. Stops at
// `limit` ways or after `budget` steps. `fixed` = [{ i, rot, x, y }] already lie there. A bag has at most 64
// squares, so what is taken fits in two numbers of 32 bits.
export function solve(bag, things, { limit = 2, budget = 60000, fixed = [], turn = true, want = false } = {}) {
  const W = bag[0].length, H = bag.length, N = W * H;
  const wall = new Uint8Array(N).fill(1);
  for (const [x, y] of squaresOf(bag)) wall[y * W + x] = 0;
  const near = Array.from({ length: N }, (_, c) => [c % W ? c - 1 : -1, c % W < W - 1 ? c + 1 : -1, c - W, c + W].filter((d) => d >= 0 && d < N && !wall[d]));
  const bits = (cells) => { let lo = 0, hi = 0; for (const c of cells) if (c < 32) lo |= 1 << c; else hi |= 1 << (c - 32); return [lo, hi]; };
  const board = wall.slice(), out = { count: 0, nodes: 0, full: true, solution: null }, placed = [];
  let lo = 0, hi = 0, hotLo = 0, hotHi = 0, coldLo = 0, coldHi = 0;     // taken, and next to a hot or a cold thing
  const take = (p) => {
    for (const c of p.cells) board[c] = 1;
    lo |= p.lo; hi |= p.hi;
    if (p.hot) { hotLo |= p.nextLo; hotHi |= p.nextHi; }
    if (p.cold) { coldLo |= p.nextLo; coldHi |= p.nextHi; }
  };
  const placing = (item, cells, x, y) => {
    const at = cells.map(([a, b]) => (y + b) * W + x + a);
    const [l, h] = bits(at), [nl, nh] = bits(at.flatMap((c) => near[c]));
    return { cells: at, lo: l, hi: h, nextLo: nl, nextHi: nh, hot: !!item.hot, cold: !!item.cold };
  };

  const groups = [], groupOf = new Map(), fixedI = new Set(fixed.map((f) => f.i));
  for (const f of fixed) {
    const item = itemById.get(things[f.i].id);
    take(placing(item, cellsAt(item, f.rot), f.x, f.y));
    placed.push({ i: f.i, rot: f.rot, x: f.x, y: f.y });
  }
  things.forEach((t, i) => {
    if (fixedI.has(i)) return;
    const item = itemById.get(t.id), rots = item.upright ? [0] : turn ? [0, 1, 2, 3] : [t.rot || 0];
    const forms = new Map();
    for (const r of rots) { const c = cellsAt(item, r), k = keyOf(c); if (!forms.has(k)) forms.set(k, { rot: r, cells: c }); }
    const key = `${[...forms.keys()].sort()}|${item.hot ? 'h' : ''}${item.cold ? 'c' : ''}`;
    let g = groupOf.get(key);
    if (!g) { g = { forms: [...forms.values()], size: item.cells.length, members: [], used: 0, item }; groupOf.set(key, g); groups.push(g); }
    g.members.push(i);
  });
  // For every square: all the ways a thing can cover it.
  const covering = Array.from({ length: N }, () => []);
  for (const g of groups) {
    for (const { rot, cells } of g.forms) {
      const [w, h] = sizeOf(cells);
      for (let y = 0; y + h <= H; y++) for (let x = 0; x + w <= W; x++) {
        if (cells.some(([a, b]) => wall[(y + b) * W + x + a])) continue;
        const p = { ...placing(g.item, cells, x, y), g, key: keyOf(cells), rot, x, y };
        for (const c of p.cells) covering[c].push(p);
      }
    }
  }
  let free = 0;
  for (const v of board) if (!v) free++;
  let need = 0, left = 0;
  for (const g of groups) { need += g.size * g.members.length; left += g.members.length; }
  const spare = free - need;
  if (spare < 0) return out;

  // Squares in a hole that the things left cannot fill up exactly stay empty for ever.
  const seen = new Int32Array(N), stack = new Int8Array(N), sums = new Uint8Array(N + 1);
  let stamp = 0;
  function lost() {
    sums.fill(0);
    sums[0] = 1;
    for (const g of groups) for (let k = g.used; k < g.members.length; k++) for (let v = N; v >= g.size; v--) if (sums[v - g.size]) sums[v] = 1;
    stamp++;
    let waste = 0;
    for (let s = 0; s < N; s++) {
      if (board[s] || seen[s] === stamp) continue;
      let top = 0, size = 0;
      stack[top++] = s;
      seen[s] = stamp;
      while (top) {
        size++;
        for (const d of near[stack[--top]]) if (!board[d] && seen[d] !== stamp) { seen[d] = stamp; stack[top++] = d; }
      }
      let fits = size;
      while (!sums[fits]) fits--;
      waste += size - fits;
    }
    return waste;
  }
  function go(gaps) {
    if (!left) {
      out.count++;
      // Things of one group may be drawn lying differently: each gets the quarter turns that give ITS shape.
      if (want && !out.solution) out.solution = placed.map(({ i, key, rot, x, y }) => ({ i, x, y, rot: key ? [0, 1, 2, 3].find((r) => keyOf(cellsAt(itemById.get(things[i].id), r)) === key) ?? rot : rot }));
      return out.count >= limit;
    }
    if (++out.nodes > budget) { out.full = false; return true; }
    let from = -1, open = 9;              // the empty square that is shut in the most
    for (let c = 0; c < N; c++) {
      if (board[c]) continue;
      let n = 0;
      for (const d of near[c]) if (!board[d]) n++;
      if (n < open) { open = n; from = c; if (!n) break; }
    }
    for (const p of covering[from]) {
      const g = p.g;
      if (g.used === g.members.length || (p.lo & lo) || (p.hi & hi)) continue;
      if (p.cold && ((p.lo & hotLo) || (p.hi & hotHi))) continue;
      if (p.hot && ((p.lo & coldLo) || (p.hi & coldHi))) continue;
      const was = [lo, hi, hotLo, hotHi, coldLo, coldHi];
      take(p);
      const i = g.members[g.used++];
      placed.push({ i, key: p.key, rot: p.rot, x: p.x, y: p.y });
      left--;
      const stop = (!left || lost() <= gaps) && go(gaps);
      left++;
      placed.pop();
      g.used--;
      for (const c of p.cells) board[c] = 0;
      [lo, hi, hotLo, hotHi, coldLo, coldHi] = was;
      if (stop) return true;
    }
    if (gaps > 0) {                       // leave this square empty
      const was = [lo, hi], [l, h] = bits([from]);
      board[from] = 1;
      lo |= l;
      hi |= h;
      const stop = go(gaps - 1);
      board[from] = 0;
      [lo, hi] = was;
      if (stop) return true;
    }
    return false;
  }
  go(spare);
  return out;
}

// Fill the bag with shapes: `count` of them, `empty` squares left open. `keep` lie there already, `preset` are
// things with a rule that must be in. Null when it does not work out.
function fill(bag, count, empty, r, level, late, preset, keep = []) {
  const W = bag[0].length, H = bag.length;
  const free = new Set(squaresOf(bag).map(([x, y]) => y * W + x));
  const list = [], used = new Map();
  let area = free.size - empty, tries = 0;
  const maxSame = level === 2 ? 3 : 2;
  const most = 6, least = level === 0 ? 2 : 1;
  const put = (p) => {
    for (const [x, y] of p.cells) free.delete(y * W + x);
    used.set(p.family, (used.get(p.family) || 0) + 1);
    list.push(p);
    area -= p.cells.length;
  };
  const take = () => { const p = list.pop(); for (const [x, y] of p.cells) free.add(y * W + x); used.set(p.family, used.get(p.family) - 1); area += p.cells.length; };
  keep.forEach(put);
  for (const want of preset) {                 // the things with a rule go in first, anywhere they fit
    if (list.some((p) => p.id === want.id)) continue;
    const spots = [];
    for (const c of free) {
      const x = c % W, y = (c / W) | 0;
      for (const cells of want.forms) {
        const at = cells.map(([a, b]) => [x + a, y + b]);
        if (at.every(([u, v]) => u < W && v < H && free.has(v * W + u)) && !list.some((p) => p.id && clash(itemById.get(p.id), itemById.get(want.id)) && touching(at, p.cells))) spots.push(at);
      }
    }
    if (!spots.length) return null;
    put({ cells: spots[Math.floor(r() * spots.length)], family: want.family, id: want.id });
  }
  const bySizeMax = (size) => (size === 1 ? (level !== 2 ? 2 : late > 1 ? 0 : 1) : size === 2 && level === 2 ? (late > 1 ? 1 : 2) : size === 5 ? 2 : maxSame);
  function go(gaps) {
    const k = count - list.length;
    if (!k) return area === 0;
    if (++tries > 200 || area < k * least || area > k * most) return false;
    let first = -1;
    for (const c of free) if (first < 0 || c < first) first = c;
    const fx = first % W, fy = (first / W) | 0, aim = area / k;
    const options = [];
    for (const s of allShapes()) {
      if ((used.get(s.family) || 0) >= bySizeMax(s.size)) continue;
      const x = fx - s.cells[0][0], y = fy - s.cells[0][1];
      const at = s.cells.map(([a, b]) => [x + a, y + b]);
      if (at.every(([u, v]) => u >= 0 && u < W && v < H && free.has(v * W + u))) options.push({ s, at });
    }
    // Sizes near the average, every size as often however many shapes have it; later bags like crooked shapes.
    const bySize = [0, 0, 0, 0, 0, 0, 0];
    for (const o of options) bySize[o.s.size]++;
    const crook = (s) => { const [w, h] = sizeOf(s.cells); return (w * h > s.size ? 1 + 2 * late : 1) / (level === 2 && s.size < 3 ? 1 + 2 * late : 1); };
    for (let t = 0; t < 6 && options.length; t++) {
      const o = pickW(r, options, (q) => (Math.exp(-((q.s.size - aim) ** 2) / 1.8) + 0.002) / bySize[q.s.size] * crook(q.s) / (1 + 2 * (used.get(q.s.family) || 0)));
      options.splice(options.indexOf(o), 1);
      put({ cells: o.at, family: o.s.family });
      if (go(gaps)) return true;
      take();
    }
    if (gaps > 0) {
      free.delete(first);
      const ok = go(gaps - 1);
      free.add(first);
      if (ok) return true;
    }
    return false;
  }
  return go(empty) ? list : null;
}

// Take a few neighbouring shapes out of a filled bag, to fill that corner again in another way.
function loosen(list, r) {
  const out = [list[Math.floor(r() * list.length)]];
  const many = 3 + Math.floor(r() * 3);
  while (out.length < many) {
    const near = list.filter((p) => !out.includes(p) && out.some((q) => touching(p.cells, q.cells)));
    if (!near.length) break;
    out.push(near[Math.floor(r() * near.length)]);
  }
  return list.filter((p) => !out.includes(p));
}

// Give every shape a drawing: things of the story first, different ones as long as there are.
function dress(list, story, r) {
  const taken = new Map(list.filter((p) => p.id).map((p) => [p.id, 1]));
  const out = [];
  for (const p of list) {
    const key = keyOf(norm(p.cells));
    let id = p.id, rot = 0;
    if (!id) {
      const options = [];
      for (const it of ITEMS) {
        if (it.upright || it.cold || (it.hot && list.some((q) => q.id === 'ijsje'))) continue;
        const rots = [0, 1, 2, 3].filter((k) => keyOf(cellsAt(it, k)) === key);
        if (rots.length) options.push({ it, rot: rots[0] });
      }
      if (!options.length) return null;
      const fewest = Math.min(...options.map((o) => taken.get(o.it.id) || 0));
      const rest = options.filter((o) => (taken.get(o.it.id) || 0) === fewest);
      const o = pickW(r, rest, (q) => (story.items.includes(q.it.id) ? 12 : 1) * (q.rot === 0 ? 3 : 1));
      id = o.it.id;
      rot = o.rot;
      taken.set(id, fewest + 1);
    } else {
      rot = [0, 1, 2, 3].find((k) => keyOf(cellsAt(itemById.get(id), k)) === key);
    }
    const at = norm(p.cells);
    out.push({ id, rot, x: Math.min(...p.cells.map((c) => c[0])) - Math.min(...at.map((c) => c[0])), y: Math.min(...p.cells.map((c) => c[1])) });
  }
  return out;
}

// The number of ways we hope a bag can be packed: fewer as the numbers go up.
export const hopeFor = (level, n) => Math.max(1, Math.round([14, 60, 500][level] * 0.5 ** ((n - 1) / [9, 9, 8][level])));

// Making a bag takes up to a second, and several on an old tablet: the first ones were made beforehand
// (tools/rugzak-bags.mjs writes js/puzzle-rugzak-bags.js). Five signs a thing: which, rot, x, y, start.
const SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export const pack = (things) => things.map((t) => [ITEMS.findIndex((i) => i.id === t.id), t.rot, t.x, t.y, t.start].map((v) => SIGNS[v]).join('')).join('');
const unpack = (s) => s.match(/.{5}/g).map((five) => { const [i, rot, x, y, start] = [...five].map((c) => SIGNS.indexOf(c)); return { id: ITEMS[i].id, rot, x, y, start }; });

// Bag number n of a level, always the same one. `things`: where each belongs (the solution) and how it lies
// outside (`start`, the quarter turns it has there).
export function makeBag(level, n) {
  const ready = BAGS[level]?.[n - 1];
  if (!ready) return brewBag(level, n);
  const plan = planOf(level, n), things = unpack(ready);
  return { level, n, bag: plan.bag, story: storyOf(level, n), things, plan: { ...plan, pieces: things.length } };
}
export function brewBag(level, n) {
  const plan = planOf(level, n), story = storyOf(level, n), hope = hopeFor(level, n);
  const preset = [];
  const I = (id, rots) => ({ id, family: [0, 1, 2, 3].map((k) => keyOf(cellsAt(itemById.get(id), k))).sort()[0], forms: rots.map((k) => cellsAt(itemById.get(id), k)) });
  if (plan.bottle) preset.push(I('fles', [0]));
  if (plan.ice) preset.push(I('thermos', [0, 1]), I('ijsje', [0, 1]));
  // Try fillings and keep the one whose number of ways is nearest to what we hope for; from the second on,
  // mostly by changing one corner of the best so far. Everything counts in solver steps, never in time.
  const late = Math.min(2.5, n / 12), top = level === 2 ? Math.max(600, hope * 3) : Math.max(48, hope * 3);
  const rounds = level === 0 ? 24 : 24 + Math.min(30, n);
  let best = null, spent = 0, count = plan.pieces;
  for (let k = 0; k < 900; k++) {
    if (!best && k % 120 === 119) count++;            // it cannot be filled with so few things: one more
    if (best && (k >= rounds || best.off < 0.1 || spent > 110000)) break;
    const r = rng(((level + 1) * 7919 + n * 104729 + k * 15485863) >>> 0);
    const change = best && k % 8 !== 0;
    // (a bag that cannot be filled with the crooked shapes alone gets the small ones back)
    const list = fill(plan.bag, count, plan.empty, r, level, best || k < 60 ? late : 0, preset, change ? loosen(best.list, r) : []);
    const things = list && dress(list, story, r);
    if (!things) continue;
    const s = solve(plan.bag, things, { limit: top, budget: 12000 });
    spent += s.nodes + 200;
    // A count that stopped early is no count: how thick the ways lie says how many there may be.
    const whole = s.full && s.count < top;
    const ways = whole ? Math.max(1, s.count) : Math.max(s.count, Math.round((30000 * (s.count + 1)) / s.nodes));
    const off = Math.abs(Math.log(ways / hope));
    if (!best || off < best.off) best = { list, things, off };
  }
  const r = rng((n * 2654435761 + level) >>> 0);
  const things = best.things.map((t) => {
    const item = itemById.get(t.id);
    let start = t.rot;
    if (plan.turn && !item.upright && r() < (level === 0 ? 0.45 : 0.8)) start = Math.floor(r() * 4);
    return { ...t, start: item.upright ? 0 : start };
  });
  for (let i = things.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [things[i], things[j]] = [things[j], things[i]]; }
  return { level, n, bag: plan.bag, story, things, plan: { ...plan, pieces: things.length } };
}
