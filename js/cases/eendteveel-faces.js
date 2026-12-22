// The new faces of zaak 2. DATA ONLY: SVG strings (viewBox 0 0 200 200) in the style of js/pip.js, no DOM, no defs, no ids.
//
// The drawings are evidence. What somebody has on is the very thing that hangs on the coat rack later (HATS), and two of
// them have the scarf and the coat that are in the mirror. Milo is the boy in the ticket booth of js/scenes/kermis.js.
import { PORTRAITS, disc, bust, neck, head, eyes, blush, line, shape, dot } from '../pip.js';
import { HATS, COAT, SCARF, INK, scarfEnd, E, G, R } from './eendteveel-vormen.js';

// ---- what they wear --------------------------------------------------------------------------------------
// On a head a hat is wider and less high than on a hook. Only its shape is pulled: the lines stay as thick as everybody's.
const bits = (id) => HATS[id].match(/<[^>]+>/g);
const n = (v) => +v.toFixed(1);
const pull = (svg, a, b) => svg.replace(/ (d|[cr]?x|[cr]?y|width|height)="([^"]+)"/g, (_, k, v) => ` ${k}="${k === 'd'
  ? v.replace(/([a-z])([^a-z]*)/gi, (_, c, s) => { let i = 0; return c + s.replace(/-?[\d.]+/g, (q) => n(q * (/v/i.test(c) || (!/h/i.test(c) && i++ % 2) ? b : a))); })
  : n(v * (/y|^h/.test(k) ? b : a))}"`);

// The scarf round a neck, and the end that hangs down. STRIPE is how long a stripe is, on both and for both who wear it:
// neither of them may show his stripes better than the other.
const STRIPE = 14, WIDE = 27;
const loop = (d) => [[INK, WIDE + 1.5], [SCARF[1], WIDE - 3.5], [SCARF[0], WIDE - 3.5]].map(([c, w], i) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${i > 1 ? ` stroke-linecap="butt" stroke-dasharray="${STRIPE}"` : ''}/>`).join('');
const end = (x, y, turn, count = 3) => G(x, y, scarfEnd(WIDE, STRIPE * count, count), 1, turn);

// ---- laughing, for the last picture of all (GUESTS) ---------------------------------------------------------
const shut = (y, c, w = 4.6) => [82, 118].map((x) => line(`M${x - 8} ${y + 3} Q${x} ${y - 9} ${x + 8} ${y + 3}`, c, w)).join('');
const laugh = (y, w = 18) => shape(`M${100 - w} ${y} Q100 ${y + 6} ${100 + w} ${y} Q${97 + w} ${y + 18} 100 ${y + 18} Q${103 - w} ${y + 18} ${100 - w} ${y} Z`, '#8f3b36', '#7a2f2a')
  + shape(`M${103 - w} ${y + 1.6} Q100 ${y + 7} ${97 + w} ${y + 1.6} L${95 + w} ${y + 7} Q100 ${y + 11} ${105 - w} ${y + 7} Z`, '#fff') + E(100, y + 14.8, w * 0.42, 2.6, '#dd7a6e');

// ---- Bram: a big man, and shy --------------------------------------------------------------------------------
const [KNIT, ZIGZAG, CUFF, RIBS, BALL, WOOL] = bits('muts');
const BEARD = ['#8d5434', '#43210f', '#b67d52'], CURL = 'M-12 8 C-17 -4 -6 -15 6 -11 C15 -8 14 5 4 6 C-4 6 -5 -3 2 -4';
const BRAM = '#f0bf9b', BRAM_D = '#ad744e';
const glance = (x) => E(x, 86, 8, 7.5, '#fffdf8', BRAM_D, 2) + dot(x - 4, 87, 4.8, '#3a2418') + dot(x - 5.4, 85.2, 1.5, '#fff');
const down = (x) => shape(`M${x - 8} 88.6 Q${x} 92.6 ${x + 8} 88.6 Q${x + 5} 95.6 ${x} 95.6 Q${x - 5} 95.6 ${x - 8} 88.6 Z`, '#fffdf8') + shape(`M${x - 5} 90 H${x + 4} Q${x + 3.4} 95.6 ${x - 0.6} 95.6 Q${x - 4.4} 95.6 ${x - 5} 90 Z`, '#3a2418') + line(`M${x - 9} 88.4 Q${x} 92.8 ${x + 9} 88.4`, '#6f4029', 2.8)
  + line(`M${x - 6} 81.6 Q${x} 79 ${x + 6} 81.6`, '#d59a76', 2);
// Only what he feels is different, so one can fade into the other: [eyes, cheeks, nose, mouth, brows].
const BRAMS = {
  shy: [glance(82) + glance(118), [70, 130].map((x) => E(x, 97, 9, 6, '#e2806f', 'none', 0, 'opacity=".55"')), '#e9a886', line('M92 120 Q100 125.5 108 120', '#5f2018', 3.5), 'M69 78 Q79 71 92 74 M131 78 Q121 71 108 74'],
  red: [down(82) + down(118), [72, 128].map((x) => E(x, 97, 12.5, 9, '#e2452f', 'none', 0, 'opacity=".62"')), '#ec9377', line('M90 121 Q102 127 111 117', '#5f2018', 3.5), 'M69 80 Q79 71 92 73 M131 80 Q121 71 108 73'],
  glad: [shut(87, '#3a2418'), [71, 129].map((x) => E(x, 98, 11, 7.5, '#e2452f', 'none', 0, 'opacity=".5"')), '#ec9377', laugh(116.5, 16), 'M68 75 Q79 66 92 71 M132 75 Q121 66 108 71'],
};
const bram = ([look, cheeks, nose, mouth, brows]) => disc('#eeab8d', '#c07252')
  + shape('M15 144 C24 126 58 118 100 118 C142 118 176 126 185 144 A95 95 0 0 1 15 144 Z', COAT[0], COAT[1], 3) + line('M38 169 Q33 161 36 152 M162 169 Q167 161 164 152', COAT[1])
  + loop('M100 82 C63 82 42 93 42 117 C42 149 70 163.5 100 163.5 C130 163.5 158 149 158 117 C158 93 137 82 100 82') + end(112, 141, -5)
  + head(BRAM, BRAM_D) + cheeks.join('') + look
  // the beard, from one side of the hat to the other
  + shape('M56 70 C49 78 46 88 47 96 C38 102 37 113 44 119 C40 128 47 137 58 138 C62 147.5 76 151.5 84 147 C92 155 108 155 116 147 C124 151.5 138 147.5 142 138 C153 137 160 128 156 119 C163 113 162 102 153 96 C154 88 151 78 144 70 C143 86 139 99 130 103 C120 107 110 101 100 101 C90 101 80 107 70 103 C61 99 57 86 56 70 Z', BEARD[0], BEARD[1], 3)
  + line('M52 106 Q54 115 62 117 M56 126 Q62 131 70 129 M80 138.5 Q86 142 92 138.5 M108 142 Q116 140 119 134.5 M130 131 Q140 129 142 122 M148 109 Q148 117 142 118.5', BEARD[2], 2.5)
  + mouth
  + shape('M100 107 C93 100 78 101 70 115 C82 120 94 117 100 111 C106 117 118 120 130 115 C122 101 107 100 100 107 Z', '#a0643f', BEARD[1])
  + E(100, 97, 9.5, 8.5, nose, BRAM_D, 2.5)
  // it sticks there every day
  + G(70, 129, line(CURL, '#7a4a1c', 8) + line(CURL, '#f4dca4', 4.5))
  + line(brows, BEARD[1], 4.5)
  + G(100, 9.4, [KNIT, ZIGZAG, CUFF, RIBS].map((x) => pull(x, 1.42, 0.76)).join('')) + G(100, 7.2, BALL + WOOL, 1.15);

// ---- Wil: laughs with her whole face ------------------------------------------------------------------------------
const [CROWN, SEAMS, BRIM, ...FLOAT] = bits('regen');
const GREY = ['#c6c8cf', '#777a86', '#9da0ab'];
const GRIN = shape('M79 106 Q100 112.5 121 106 Q118.6 124 100 124 Q81.4 124 79 106 Z', '#8f3b36', '#7a2f2a')
  + shape('M82 107.6 Q88.5 109.9 95 110.4 L95 117.8 Q88.6 117.2 84.2 115 Z M104 110.5 Q111.5 109.9 118 107.6 L115.8 115 Q111 117.4 104 118 Z', '#fff') + line('M88.8 110.2 V116.2 M110.8 110.2 V116.4', '#c9b9b4', 1.4) + E(100, 121, 6.4, 2.3, '#dd7a6e');
const wil = (mouth) => disc('#a3d3e6', '#5f9dba')
  + shape('M54 62 C46 78 45 92 47 104 L153 104 C155 92 154 78 146 62 Z', GREY[0], GREY[1])
  + bust(...COAT) + E(100, 131, 36, 20, COAT[1]) + neck('#e6b08a', '#cd9068') + loop('M100 108 C72 108 57 117 57 131 C57 150 78 158 100 158 C122 158 143 150 143 131 C143 117 128 108 100 108') + end(66, 140, 5)
  + head('#efbd95', '#ad754c')
  + [1, -1].map((f) => `<g transform="translate(100 0) scale(${f} 1)">` + shape('M-42 58 C-54 72 -57 88 -55 101 L-36 103 C-39 94 -39 84 -34 68 Z', GREY[0], GREY[1]) + line('M-46 78 L-49.4 100 M-41 80 L-42.6 101', GREY[2], 2.4) + '</g>').join('')
  + line('M73 78 Q82 69 92 76 M108 76 Q118 69 127 78', GREY[1], 4)
  + eyes('#33434f', 87) + line('M75 95 Q82 91.5 90 95 M110 95 Q118 91.5 125 95 M129 85 L133.4 82.4 M129.4 89.4 L134 89.6 M71 85 L66.6 82.4 M70.6 89.4 L66 89.6', '#c98a62', 2)
  + blush('#e8705f')
  + line('M99 90 Q94 101 102 102', '#ad754c', 2.8)
  + mouth
  // the hat, with the long side at the back
  + '<g transform="rotate(4 100 60)">' + G(100, -2.4, pull(CROWN, 1.85, 1.1) + pull(SEAMS, 1.85, 1.1)) + G(100, -21, pull(BRIM, 1.85, 1.6)) + '</g>' + G(75, -3, FLOAT.join(''), 1.25);

// ---- Floor: a ghost that is afraid ------------------------------------------------------------------------------------
const [SHEET, , EYE, TORN, THREAD] = bits('laken');
const RED = ['#d9762f', '#8a3f12', '#f0a35c'];
// The same sheet, open in front from her forehead down.
const HOOD = SHEET.replace('Q12 86 5 77 Q-1 86 -8 77 Q-15 86 -20 76', 'C19 64 20 56 20 44 C20 30 11.5 24 0 24 C-11.5 24 -20 30 -20 44 C-20 56 -19 64 -20 76');
const plait = (x, flip) => `<g transform="translate(${x} 112) scale(${flip} 1)">` + [0, 12, 24, 36].map((y, i) => E(-4.6, y + 4, 8.4 - i * 0.7, 5.8, RED[0], RED[1], 2.2, `transform="rotate(35 -4.6 ${y + 4})"`) + E(4.6, y, 8.4 - i * 0.7, 5.8, RED[0], RED[1], 2.2, `transform="rotate(-35 4.6 ${y})"`)).join('')
  + shape('M-5 47 Q-9 60 -4 66 L0 60 L4 66 Q9 60 5 47 Z', RED[0], RED[1], 2.2) + R(-7, 43, 14, 7, '#c8453c', '#7d2620', 2, 3) + '</g>';
const floor = (mouth) => disc('#a08fd0', '#65549d')
  + shape('M52 170 V90 C54 60 74 50 100 50 C126 50 146 60 148 90 V170 Z', '#857ca3')
  + bust('#e8b64a', '#8a6020') + shape('M78 131 Q79 153 100 153 Q121 153 122 131 Z', '#f6d3b6') + line('M78 133.2 Q80 153 100 153 Q120 153 122 133.2', '#8a6020', 3) + neck('#f6d3b6', '#dfae8c')
  + G(0, 4, head('#f9dbc0', '#c08a66')
    + shape('M57 86 C57 58 76 46 100 46 C124 46 143 58 143 86 C140 72 133 63 122 65 C116 58 106 57 100 64 C94 57 84 58 78 65 C67 63 60 72 57 86 Z', RED[0], RED[1])
    + line('M82 56 Q88 52 94 51.6 M106 52 Q118 53 126 60', RED[2], 2.5)
    + [81, 119].map((x) => E(x, 87, 10.5, 11.5, '#fff', '#8a5a40', 2.2) + dot(x, 87.6, 5.6, '#2c4a44') + dot(x + 2, 85, 1.9, '#fff')).join('')
    + line('M71 73.6 Q79 68 90 69 M129 73.6 Q121 68 110 69', RED[1], 3)
    + blush('#ec8177') + [[76, 106], [82, 102.6], [88, 106.4], [94, 100], [106, 100], [112, 106.4], [118, 102.6], [124, 106]].map(([x, y]) => dot(x, y, 2.1, '#c06d3c')).join('')
    + line('M99 95 Q96 102 102 103', '#c08a66', 2.5) + mouth)
  + G(100, 3, pull(HOOD, 2.25, 1.95)) + line('M44 84 Q38 114 41 146 M156 84 Q162 114 159 146', '#cbc6d6', 3)
  + G(100, -16, EYE + TORN + THREAD, 1.4)
  + plait(58, 1) + plait(142, -1);

// ---- Milo: polite, and he counts ------------------------------------------------------------------------------------
const [BAND, SHINE, ...MUFFS] = bits('oor');
const muff = (i, x) => G(x, 145, G(i ? -22 : 22, -60, MUFFS.slice(i * 2, i * 2 + 2).join('')), 1.05);
const BLUE = ['#6f97c8', '#35527c'], HAIR = ['#8a4a24', '#4f2610'];
const TICKETS = [0, 11, 22].map((y) => shape(`M0 ${y} H18 v3.6 a2 2 0 0 0 0 4 v3.6 H0 v-3.6 a2 2 0 0 0 0 -4 Z`, '#f8dc86', '#8a6020', 2) + line(`M5.4 ${y + 4} H12.6 M5.4 ${y + 7.2} H9.6`, '#8a6020', 1.5)).join('');
// [brows, eyes, mouth]
const MILOS = {
  polite: ['M72 78 Q81 71 91 73 M128 78 Q119 71 109 73', eyes('#2a1a20', 88), line('M90 114 Q100 121 110 114', '#8a3a30', 3)],
  // he looks at the others, and does not dare to believe it yet
  unsure: ['M71 78 Q80 73.4 91 69.6 M129 78 Q120 73.4 109 69.6', [79, 115].map((x) => E(x, 91, 4.6, 5.2, '#2a1a20') + dot(x - 1.4, 89.2, 1.5, '#fff') + line(`M${x - 5} 85 Q${x + 2} 82.4 ${x + 10} 86.4`, HAIR[1], 2.6)).join(''), line('M91 116.4 Q96 113 100.5 115.4 T110 114.4', '#8a3a30', 3)],
  glad: ['M71 74 Q81 66 92 70 M129 74 Q119 66 108 70', shut(89, '#2a1a20'), laugh(107.5)],
};
const milo = ([brows, look, mouth]) => disc('#b4dcb4', '#6aa673')
  + G(100, 104, pull(BAND, 1.6, 0.86) + pull(SHINE, 1.6, 0.86))
  + bust(...BLUE) + neck('#e3ab82', '#cb8f66')
  + shape('M80 131 L100 150 L120 131 L126 140 L108 160 L100 150 L92 160 L74 140 Z', '#a9c4e4', BLUE[1])
  + line('M100 151 V194', BLUE[1]) + dot(100, 168, 2.6, '#f6ead0') + dot(100, 182, 2.6, '#f6ead0')
  + head('#efbf98', '#9c6a48')
  + shape('M56 86 C48 44 64 16 100 24 C136 14 154 44 144 88 C141 74 134 60 118 50 C100 50 72 62 56 86 Z', ...HAIR)
  + line('M70 52 Q80 36 98 34 M112 34 Q130 38 136 56', '#b0683a', 2.5)
  + line(brows, HAIR[1], 3.5) + look + blush('#e8857a') + line('M100 93 Q96 102 102 103', '#9c6a48', 2.5) + mouth
  // tucked in between his hair and his ear
  + G(147, 66, R(-20, -4, 38, 8, '#f2c230', '#8a6020', 2, 1) + shape('M17 -4 L29 0 L17 4 Z', '#f3dcb0', '#8a6020', 2) + dot(26.6, 0, 1.8, '#2a1a20') + R(-26, -4, 7, 8, '#e08a8a', '#8a6020', 2, 2), 1, -58)
  + E(144, 92, 8, 11, '#efbf98', '#9c6a48', 2.5) + line('M143 87 Q148 91 144 97', '#c98f66', 2)
  + shape('M107 166 H137 V183 Q137 187 133 187 H111 Q107 187 107 183 Z', '#83a7d3', BLUE[1]) + G(113, 158, TICKETS, 1, -5)
  + muff(0, 65) + muff(1, 135);

const O = shape('M91 111 Q100 115 109 111 Q108 121 100 121 Q92 121 91 111 Z', '#a8463f', '#8f3b36', 2);
export const FACES = { bram: bram(BRAMS.shy), bramrood: bram(BRAMS.red), wil: wil(GRIN), floor: floor(O), milo: milo(MILOS.polite) };

// ---- the six round the pond on the last picture (eendteveel-slot.js), without the disc behind them ----------------------
// Before twelve everybody waits; after it everybody laughs. Oma and Sjaak are the portraits of js/pip.js with one layer
// changed: a layer that is no longer there leaves "undefined" behind, and tools/check-case.mjs trips over that.
const swap = (svg, ...pairs) => pairs.reduce((s, [from, to]) => { const [under, over] = s.split(from); return under + to + over; }, svg);
const bare = (set) => Object.fromEntries(Object.entries(set).map(([who, svg]) => [who, svg.slice(svg.indexOf('/>') + 2)]));
const GOLD_TOOTH = shape('M82 111 Q102 134 122 107 Q102 116 82 111 Z', '#7a2f2a', '#7a2f2a') + shape('M88 113 Q102 118 115 111 L113 115 Q102 121 91 117 Z', '#fff') + '<rect x="104" y="114" width="6" height="5" rx="1" fill="#f2c230"/>';
export const GUESTS = {
  still: bare({ floor: FACES.floor, wil: wil(line('M84 109 Q100 119 116 109', '#8f3b36', 3.4)), oma: PORTRAITS.oma, bram: FACES.bramrood, sjaak: swap(PORTRAITS.koopman, [GOLD_TOOTH, line('M91 115 Q102 121 112 113', '#7a2f2a', 3)]), milo: milo(MILOS.unsure) }),
  glad: bare({ floor: floor(laugh(106, 15)), wil: FACES.wil, oma: swap(PORTRAITS.oma, [eyes('#4a3428'), shut(88, '#4a3428')], [shape('M84 110 Q100 126 116 110 Q100 116 84 110 Z', '#a8463f', '#a8463f'), laugh(107.5, 16)]), milo: milo(MILOS.glad), bram: bram(BRAMS.glad), sjaak: PORTRAITS.koopman }),
};
