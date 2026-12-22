// De Kerstkamer — a Dutch living room on Christmas Eve.
//
// Everything is generated in code. The clutter (tree ornaments, needles, presents, rug motifs,
// wrapping offcuts) is built by small loops driven by a SEEDED PRNG, so the scene is identical
// on every load: a hidden object must sit in the same place relative to its decoys for every
// player, or "hard but fair" stops being true.
//
// Layout (1600×1000):
//   left    snowy window with candle arch, green curtains   x 20–440,   y 80–500
//           cream sofa with cushions and a knitted throw     x 0–450,    y 585–830
//           board game on the floor                          x 40–330,   y 860–990
//   centre  the big Christmas tree (the decoy field)         x 450–910,  y 20–790
//           presents and wrapping-paper offcuts              x 430–930,  y 720–1000
//   right   fireplace: garland, stockings, mantel, wreath    x 900–1305, y 150–815
//           sleeping dog on its bed in front of the hearth   x 990–1215, y 830–930
//           side table with kerstkransjes + hot chocolate    x 1290–1410
//           green wing chair, wall shelf, knitting basket    x 1390–1600
//
// The hidden-object placements are declared FIRST (see PLACE) because the background generators
// read them: tree ornaments, twinkling lights and snowflakes keep their distance from every spot
// of every object, so no decoy smothers a hidden object and nothing animated ever crosses one.

const ID = 'kerstkamer';

// ---------------------------------------------------------------- helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(24122026);
const R = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const f1 = (n) => Math.round(n * 10) / 10;

// f < 1 darkens toward black, f > 1 lightens toward white.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) =>
    Math.max(0, Math.min(255, Math.round(f < 1 ? c * f : c + (255 - c) * (f - 1)))));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const RED = '#a8232e';
const RED_D = '#5e0f16';
const PINE = '#2f5a3a';
const PINE_D = '#16301d';
const GOLD = '#d4a63a';
const GOLD_D = '#7a5414';
const CREAM = '#f1e4c8';
const CREAM_D = '#9a8460';

// ---------------------------------------------------------------- hidden objects
// Each drawn around the origin within roughly ±60 units.
const OBJ = {
  belletje: `<g>
    <path d="M0,-50 q-22,-16 -26,-2 q4,10 26,2z M0,-50 q22,-16 26,-2 q-4,10 -26,2z" fill="${RED}" stroke="${RED_D}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-6" y="-48" width="12" height="12" rx="2" fill="#b8862a" stroke="${GOLD_D}" stroke-width="2.5"/>
    <path d="M-30,26 Q-30,-34 0,-38 Q30,-34 30,26 Q36,32 40,38 H-40 Q-36,32 -30,26z" fill="url(#${ID}-gold)" stroke="${GOLD_D}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-36,32 H36" stroke="${GOLD_D}" stroke-width="2.5"/>
    <circle cx="0" cy="45" r="8" fill="#b8862a" stroke="${GOLD_D}" stroke-width="2.5"/>
    <path d="M-15,-22 Q-21,0 -19,22" stroke="#fdf0b8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
  </g>`,
  dennenappel: (() => {
    let s = `<path d="M0,-50 Q30,-40 31,-2 Q29,38 0,54 Q-29,38 -31,-2 Q-30,-40 0,-50z" fill="#6a3e1c" stroke="#3a200c" stroke-width="3"/>`;
    // overlapping scales, row by row
    const rows = [[-38, 2, 16], [-26, 3, 22], [-14, 4, 27], [-2, 4, 29], [10, 4, 28], [22, 4, 24], [34, 3, 18], [44, 2, 10]];
    rows.forEach(([y, n, hw], ri) => {
      for (let i = 0; i < n; i++) {
        const x = -hw + (2 * hw * (i + 0.5)) / n + (ri % 2 ? 3 : -3);
        const w = (hw * 2) / n * 0.62;
        s += `<path d="M${f1(x - w)},${y - 6} Q${f1(x)},${y + 9} ${f1(x + w)},${y - 6} Q${f1(x)},${y - 1} ${f1(x - w)},${y - 6}z" fill="#a0642e" stroke="#3a200c" stroke-width="2"/>`;
      }
    });
    s += `<path d="M0,-50 q-2,-8 4,-12" stroke="#3a200c" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return `<g>${s}</g>`;
  })(),
  peperkoekmannetje: `<g>
    <g stroke="#5a2e0e" stroke-linecap="round" fill="none"><path d="M-32,-6 L32,-6" stroke-width="24"/><path d="M-9,12 L-22,46 M9,12 L22,46" stroke-width="24"/></g>
    <circle cy="-31" r="20" fill="#5a2e0e"/><rect x="-18" y="-18" width="36" height="42" rx="11" fill="#5a2e0e"/>
    <g stroke="#b86a2a" stroke-linecap="round" fill="none"><path d="M-32,-6 L32,-6" stroke-width="18"/><path d="M-9,12 L-22,46 M9,12 L22,46" stroke-width="18"/></g>
    <circle cy="-31" r="17" fill="#b86a2a"/><rect x="-15" y="-16" width="30" height="38" rx="9" fill="#b86a2a"/>
    <path d="M-36,-12 l3,6 l3,-6 l3,6 l3,-6 M24,-12 l3,6 l3,-6 l3,6 l3,-6 M-27,38 l4,4 l4,-4 l4,4 M15,38 l4,4 l4,-4 l4,4" stroke="#fff8ee" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="-6" cy="-34" r="3" fill="#fff8ee"/><circle cx="6" cy="-34" r="3" fill="#fff8ee"/>
    <path d="M-7,-25 q7,6 14,0" stroke="#fff8ee" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cy="-6" r="3.6" fill="${RED}" stroke="#fff8ee" stroke-width="1.4"/><circle cy="6" r="3.6" fill="#3f8a4a" stroke="#fff8ee" stroke-width="1.4"/>
  </g>`,
  zuurstok: `<g>
    <path d="M14,52 V-18 A20,20 0 0 0 -26,-18 V-8" stroke="#7a141c" stroke-width="18" fill="none" stroke-linecap="round"/>
    <path d="M14,52 V-18 A20,20 0 0 0 -26,-18 V-8" stroke="#fbf6ee" stroke-width="12.5" fill="none" stroke-linecap="round"/>
    <path d="M14,52 V-18 A20,20 0 0 0 -26,-18 V-8" stroke="#c8202c" stroke-width="12.5" fill="none" stroke-dasharray="6 7"/>
    <path d="M10,44 V-16" stroke="#fff" stroke-width="2.5" opacity=".7" stroke-linecap="round"/>
  </g>`,
  vogeltje: `<g>
    <path d="M-6,22 v12 M6,22 v12 M-10,34 h8 M2,34 h8" stroke="#7a5a2a" stroke-width="3" stroke-linecap="round"/>
    <path d="M-52,4 L-22,-4 Q-16,-28 8,-30 Q30,-30 36,-14 L50,-10 L36,-4 Q32,20 4,24 Q-16,24 -24,12z" fill="#7a5a3a" stroke="#38220f" stroke-width="3" stroke-linejoin="round"/>
    <path d="M36,-6 Q32,16 6,21 Q16,6 20,-10 Q30,-10 36,-6z" fill="#d84a2a"/>
    <path d="M-14,-4 Q4,-16 18,-2 Q4,10 -14,-4z" fill="#59401f" stroke="#38220f" stroke-width="2"/>
    <path d="M-44,2 L-24,-1" stroke="#38220f" stroke-width="2"/>
    <path d="M36,-14 L50,-10 L36,-5z" fill="#e8b23a" stroke="#38220f" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="24" cy="-17" r="3.6" fill="#120a04"/><circle cx="25" cy="-18" r="1.2" fill="#fff"/>
  </g>`,
  sleutel: `<g>
    <path fill-rule="evenodd" d="M-54,0 a17,17 0 1 0 34,0 a17,17 0 1 0 -34,0z M-44,0 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0z" fill="url(#${ID}-gold)" stroke="${GOLD_D}" stroke-width="3"/>
    <rect x="-22" y="-4.5" width="64" height="9" rx="2" fill="url(#${ID}-gold)" stroke="${GOLD_D}" stroke-width="2.5"/>
    <path d="M26,4 v14 h6 v-7 h4 v10 h7 v-17z" fill="url(#${ID}-gold)" stroke="${GOLD_D}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="-25" y="-7.5" width="7" height="15" rx="1.5" fill="#b8862a" stroke="${GOLD_D}" stroke-width="2"/>
    <path d="M-46,-9 a12,12 0 0 1 10,-5" stroke="#fdf0b8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </g>`,
  schaar: `<g>
    <path d="M-6,-4 L54,-15 L52,-8 L-4,4z" fill="#ccd3da" stroke="#58626c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-6,4 L54,15 L52,8 L-4,-4z" fill="#dde3e9" stroke="#58626c" stroke-width="2.5" stroke-linejoin="round"/>
    <circle r="3.4" fill="#58626c"/>
    <path fill-rule="evenodd" d="M-42,-14 a16,11 0 1 0 32,0 a16,11 0 1 0 -32,0z M-34,-14 a8,5 0 1 0 16,0 a8,5 0 1 0 -16,0z" fill="${RED}" stroke="${RED_D}" stroke-width="2.5"/>
    <path fill-rule="evenodd" d="M-42,14 a16,11 0 1 0 32,0 a16,11 0 1 0 -32,0z M-34,14 a8,5 0 1 0 16,0 a8,5 0 1 0 -16,0z" fill="${RED}" stroke="${RED_D}" stroke-width="2.5"/>
    <path d="M-12,-8 L-4,-3 M-12,8 L-4,3" stroke="${RED}" stroke-width="7"/>
  </g>`,
  bril: `<g>
    <path d="M-44,-6 L-60,-16 M44,-6 L60,-16" stroke="#3a2412" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-25" cy="0" r="19" fill="#e6f3ff" fill-opacity=".35" stroke="#3a2412" stroke-width="5"/>
    <circle cx="25" cy="0" r="19" fill="#e6f3ff" fill-opacity=".35" stroke="#3a2412" stroke-width="5"/>
    <path d="M-7,-5 q7,-8 14,0" stroke="#3a2412" stroke-width="4.5" fill="none"/>
    <path d="M-34,-9 a11,11 0 0 1 9,-5 M16,-9 a11,11 0 0 1 9,-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>`,
  want: `<g>
    <path d="M-24,-22 Q-46,-26 -46,-6 Q-44,8 -24,12z" fill="${RED}" stroke="${RED_D}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-26,38 V-16 Q-26,-50 4,-50 Q30,-50 30,-16 V38z" fill="${RED}" stroke="${RED_D}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-14,-24 l6,-6 l6,6 l-6,6z M6,-24 l6,-6 l6,6 l-6,6z M-4,-6 l6,-6 l6,6 l-6,6z M-20,8 h46" stroke="${CREAM}" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M-20,16 l5,-5 l5,5 l5,-5 l5,5 l5,-5 l5,5 l5,-5 l5,5 l5,-5" stroke="${CREAM}" stroke-width="2.6" fill="none"/>
    <rect x="-30" y="34" width="64" height="20" rx="4" fill="${CREAM}" stroke="${CREAM_D}" stroke-width="3"/>
    <path d="M-22,37 v14 M-14,37 v14 M-6,37 v14 M2,37 v14 M10,37 v14 M18,37 v14 M26,37 v14" stroke="#cdbb94" stroke-width="2.2"/>
  </g>`,
  munt: `<g>
    <circle r="22" fill="url(#${ID}-gold)" stroke="${GOLD_D}" stroke-width="3"/>
    <circle r="16" fill="none" stroke="#a87a22" stroke-width="2" stroke-dasharray="2.4 2.4"/>
    <path d="M0,-10 l2.9,6 6.6,1 -4.8,4.6 1.1,6.6 -5.8,-3.1 -5.8,3.1 1.1,-6.6 -4.8,-4.6 6.6,-1z" fill="#a87a22"/>
    <path d="M-14,-8 a16,16 0 0 1 10,-8" stroke="#fdf0b8" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>`,
  ring: `<g>
    <ellipse cx="0" cy="10" rx="32" ry="27" fill="none" stroke="${GOLD_D}" stroke-width="14"/>
    <ellipse cx="0" cy="10" rx="32" ry="27" fill="none" stroke="url(#${ID}-gold)" stroke-width="9"/>
    <path d="M-22,22 a26,20 0 0 0 20,12" stroke="#fdf0b8" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-10,-17 h20 l-3,-6 h-14z" fill="#b8862a" stroke="${GOLD_D}" stroke-width="2"/>
    <path d="M-14,-30 L14,-30 L20,-22 L0,-8 L-20,-22z" fill="#d42a44" stroke="#5e0f16" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-14,-30 L-6,-22 L6,-22 L14,-30 M-20,-22 H20 M-6,-22 L0,-8 L6,-22" stroke="#7a0f1e" stroke-width="1.5" fill="none"/>
    <path d="M-9,-27 l4,3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  </g>`,
  potlood: `<g>
    <rect x="-44" y="-7" width="72" height="14" fill="#2f7a46" stroke="#14401f" stroke-width="2.2"/>
    <rect x="-44" y="-2.5" width="72" height="5" fill="#4a9a5c"/>
    <path d="M28,-7 L50,0 L28,7z" fill="#e8c898" stroke="#8a6a3a" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M43,-2.3 L50,0 L43,2.3z" fill="#2a2a2a"/>
    <rect x="-54" y="-7.5" width="11" height="15" fill="#d4a63a" stroke="${GOLD_D}" stroke-width="2"/>
    <rect x="-64" y="-7" width="11" height="14" rx="3" fill="#f08a9a" stroke="#9a3a4a" stroke-width="2"/>
  </g>`,
  vingerhoed: (() => {
    let s = `<path d="M-24,32 L-20,-18 Q-18,-40 0,-40 Q18,-40 20,-18 L24,32z" fill="url(#${ID}-silver)" stroke="#4e5560" stroke-width="3"/>`;
    for (let r = 0; r < 5; r++) {
      const y = -28 + r * 11;
      const hw = r === 0 ? 10 : 15 + r;
      for (let x = -hw; x <= hw + 0.1; x += 7) s += `<circle cx="${f1(x)}" cy="${y}" r="2" fill="#7c848e"/>`;
    }
    s += `<rect x="-28" y="28" width="56" height="11" rx="4" fill="#c8ced6" stroke="#4e5560" stroke-width="3"/>`;
    s += `<path d="M-12,-30 Q-16,0 -15,22" stroke="#fff" stroke-width="3.5" fill="none" opacity=".75" stroke-linecap="round"/>`;
    return `<g>${s}</g>`;
  })(),
  dobbelsteen: `<g>
    <path d="M-20,-12 L-7,-26 L28,-26 L15,-12z" fill="#ffffff" stroke="#5a524a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M15,-12 L28,-26 L28,10 L15,24z" fill="#d6cfc2" stroke="#5a524a" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-20" y="-12" width="35" height="36" rx="3" fill="#f6f1e6" stroke="#5a524a" stroke-width="3"/>
    <circle cx="-11" cy="-3" r="3.6" fill="#1e1a16"/><circle cx="-2.5" cy="6" r="3.6" fill="#1e1a16"/><circle cx="6" cy="15" r="3.6" fill="#1e1a16"/>
    <circle cx="21.5" cy="-11" r="2.6" fill="#1e1a16"/><circle cx="21.5" cy="7" r="2.6" fill="#1e1a16"/>
    <ellipse cx="10" cy="-19" rx="3.8" ry="2.2" fill="#1e1a16"/>
  </g>`,
  muis: `<g>
    <path d="M-36,16 q-22,6 -28,-10 q-4,-12 -16,-10" stroke="#c48a8a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M-40,18 q-4,-36 30,-36 q32,0 46,22 q8,8 -2,15 q-32,6 -74,-1z" fill="#8c8780" stroke="#3e3a34" stroke-width="3"/>
    <circle cx="14" cy="-18" r="13" fill="#8c8780" stroke="#3e3a34" stroke-width="3"/><circle cx="14" cy="-18" r="7.5" fill="#e8a8b0"/>
    <circle cx="26" cy="-2" r="3.4" fill="#100c08"/><circle cx="27" cy="-3" r="1.1" fill="#fff"/>
    <circle cx="43" cy="7" r="4" fill="#e88a9a" stroke="#3e3a34" stroke-width="1.5"/>
    <path d="M38,8 l15,-6 M38,10 l16,2 M38,12 l13,8" stroke="#3e3a34" stroke-width="1.3"/>
    <path d="M-22,18 l-2,6 M10,18 l2,6" stroke="#c48a8a" stroke-width="3.5" stroke-linecap="round"/>
  </g>`,
  eikel: `<g>
    <path d="M-24,-4 Q-27,34 0,48 Q27,34 24,-4z" fill="#b8742e" stroke="#5a3010" stroke-width="3"/>
    <path d="M-13,6 Q-14,26 -4,36" stroke="#e0a868" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="0" cy="45" r="2.5" fill="#5a3010"/>
    <path d="M-31,-2 Q-33,-30 0,-32 Q33,-30 31,-2 Q0,7 -31,-2z" fill="#8a6a3a" stroke="#43300f" stroke-width="3"/>
    <path d="M-24,-20 l8,8 M-14,-26 l14,14 M-2,-29 l16,16 M10,-28 l14,14 M20,-22 l8,8 M-24,-8 l12,-12 M-14,-4 l18,-18 M2,-3 l18,-18 M16,-4 l10,-10" stroke="#5e4620" stroke-width="1.8"/>
    <path d="M0,-32 q2,-12 12,-16" stroke="#43300f" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>`,
  sneeuwpop: `<g>
    <circle cx="0" cy="26" r="24" fill="#fbfdff" stroke="#8a9ab0" stroke-width="3"/>
    <circle cx="0" cy="-10" r="17" fill="#fbfdff" stroke="#8a9ab0" stroke-width="3"/>
    <path d="M-16,26 a16,16 0 0 0 10,16" stroke="#cfdcec" stroke-width="4" fill="none"/>
    <path d="M-16,2 Q0,10 16,2 L18,8 Q0,16 -18,8z" fill="${RED}" stroke="${RED_D}" stroke-width="2"/>
    <path d="M10,8 l4,18 l7,-2 l-5,-16z" fill="${RED}" stroke="${RED_D}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="-14" y="-30" width="28" height="5" rx="1" fill="#22201e"/><rect x="-9" y="-48" width="18" height="20" rx="2" fill="#22201e"/>
    <rect x="-9" y="-35" width="18" height="4" fill="${RED}"/>
    <circle cx="-6" cy="-14" r="2.4" fill="#22201e"/><circle cx="6" cy="-14" r="2.4" fill="#22201e"/>
    <path d="M0,-9 l13,3 l-13,2z" fill="#f08a2a" stroke="#a04a10" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="0" cy="20" r="2.4" fill="#22201e"/><circle cx="0" cy="31" r="2.4" fill="#22201e"/>
  </g>`,
  envelop: `<g>
    <rect x="-38" y="-24" width="76" height="48" rx="2" fill="#f6eedd" stroke="#8a7a5a" stroke-width="3"/>
    <path d="M-38,-24 L0,6 L38,-24" fill="#ebe0c6" stroke="#8a7a5a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-38,24 L-8,0 M38,24 L8,0" stroke="#b8a888" stroke-width="2"/>
    <rect x="18" y="8" width="13" height="11" fill="#3f8a4a" stroke="#1e4a26" stroke-width="1.5"/>
    <circle cx="0" cy="6" r="7.5" fill="${RED}" stroke="${RED_D}" stroke-width="2"/>
  </g>`,
  schaatsje: `<g>
    <path d="M-12,-54 q14,-12 24,2" stroke="${RED}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M-30,-48 H-2 L2,-8 Q30,-4 38,8 Q40,20 30,22 H-30z" fill="#f7f3ec" stroke="#6a6058" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-30,10 H36" stroke="#d6cec2" stroke-width="3"/>
    <path d="M-30,-48 H-2 l1,8 H-30z" fill="${RED}" stroke="#6a6058" stroke-width="2"/>
    <path d="M-6,-34 l10,6 M-6,-26 l12,6 M-4,-34 l-10,6 M-2,-24 l-10,6 M2,-12 l14,4" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-22,22 v10 M22,22 v10" stroke="#7a828c" stroke-width="4"/>
    <path d="M-38,33 H34 Q50,33 48,18" stroke="#8a929c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-36,33 H30" stroke="#dfe5ec" stroke-width="1.6"/>
  </g>`,
  lepel: `<g>
    <path d="M-56,0 Q-56,-15 -32,-14 Q-16,-12 -10,-3 L48,-3 Q56,0 48,3 L-10,3 Q-16,12 -32,14 Q-56,15 -56,0z" fill="url(#${ID}-silver)" stroke="#4e5560" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-48,-4 Q-42,-10 -30,-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M30,-3 Q40,0 30,3" stroke="#7c848e" stroke-width="1.5" fill="none"/>
  </g>`,
};

// Placements: [x, y, scale, rotate] — index 0 is spot 0, the rest become `spots`.
const PLACE = {
  belletje: [[566, 430, 0.3, -6], [808, 582, 0.3, 8], [1157, 431, 0.28, 4]],
  dennenappel: [[764, 288, 0.3, 12], [1252, 768, 0.34, -32], [606, 380, 0.3, -6]],
  peperkoekmannetje: [[628, 566, 0.3, -6], [744, 452, 0.3, 10], [520, 792, 0.28, -14]],
  zuurstok: [[792, 668, 0.32, 10], [1047, 440, 0.34, -10], [684, 228, 0.28, 4]],
  vogeltje: [[548, 690, 0.3, -4], [1268, 418, 0.3, 8], [1470, 241, 0.3, 0]],
  sleutel: [[360, 481, 0.3, 176], [1338, 918, 0.27, -6], [960, 785, 0.3, -2]],
  schaar: [[492, 952, 0.34, -24], [858, 790, 0.3, 8], [700, 958, 0.32, 160]],
  bril: [[1505, 738, 0.32, -8], [410, 650, 0.3, 14], [1428, 374, 0.3, 0]],
  want: [[46, 764, 0.36, -16], [1566, 892, 0.32, -20], [32, 950, 0.3, 8]],
  munt: [[880, 930, 0.42, 0], [236, 905, 0.4, 0], [1188, 381, 0.4, 0]],
  ring: [[1318, 679, 0.33, 0], [198, 474, 0.32, 0], [736, 520, 0.32, 0]],
  potlood: [[168, 932, 0.32, -12], [612, 868, 0.3, 6], [1512, 362, 0.3, -90]],
  vingerhoed: [[1512, 898, 0.36, 0], [1020, 378, 0.34, 0], [296, 900, 0.32, 0]],
  dobbelsteen: [[174, 722, 0.38, -8], [905, 832, 0.36, 10], [1288, 946, 0.38, -6]],
  muis: [[452, 880, 0.32, 0], [1300, 812, 0.3, 0], [376, 852, 0.28, 0]],
  eikel: [[114, 468, 0.28, -12], [990, 426, 0.28, 14], [612, 316, 0.27, 0]],
  sneeuwpop: [[262, 462, 0.34, 0], [1540, 236, 0.32, 0], [698, 396, 0.28, 0]],
  envelop: [[1112, 378, 0.3, -10], [770, 842, 0.28, 4], [222, 690, 0.28, 18]],
  schaatsje: [[630, 236, 0.28, 6], [1392, 286, 0.28, -6], [796, 508, 0.27, -8]],
  lepel: [[1352, 703, 0.26, -6], [990, 952, 0.28, 20], [356, 728, 0.26, 8]],
};

// Every placement of every object as a circle (centre + generous radius). The generators use it
// to keep decoys and animated elements clear; the real check is done on rendered boxes.
const SPOTS = Object.values(PLACE).flat().map(([x, y, s]) => ({ x, y, r: 58 * s }));
const clearOf = (x, y, pad) => SPOTS.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + pad);

// ---------------------------------------------------------------- defs
const defs = `
<linearGradient id="${ID}-wall" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#5e161c"/><stop offset=".55" stop-color="#7a2026"/><stop offset="1" stop-color="#6c1c22"/>
</linearGradient>
<pattern id="${ID}-paper" width="56" height="64" patternUnits="userSpaceOnUse">
  <path d="M28,10 l5,10 -5,10 -5,-10z" fill="#c9963a" opacity=".22"/>
  <circle cx="0" cy="42" r="2.2" fill="#c9963a" opacity=".25"/><circle cx="56" cy="42" r="2.2" fill="#c9963a" opacity=".25"/>
  <path d="M28,46 q6,-6 0,-12 q-6,6 0,12z" fill="#3a0c10" opacity=".25"/>
</pattern>
<linearGradient id="${ID}-wains" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#efe0c2"/><stop offset="1" stop-color="#d9c6a0"/>
</linearGradient>
<linearGradient id="${ID}-floor" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#6a3c1c"/><stop offset="1" stop-color="#9a5e2e"/>
</linearGradient>
<linearGradient id="${ID}-sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#101d3e"/><stop offset=".6" stop-color="#26406e"/><stop offset="1" stop-color="#4a6a9a"/>
</linearGradient>
<radialGradient id="${ID}-lampglow" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ffe7a8" stop-opacity=".85"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".3"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
</radialGradient>
<linearGradient id="${ID}-pine" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#3f7a4c"/><stop offset="1" stop-color="#25503a"/>
</linearGradient>
<linearGradient id="${ID}-gold" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f6dc8a"/><stop offset=".5" stop-color="#d0a03a"/><stop offset="1" stop-color="#93681c"/>
</linearGradient>
<linearGradient id="${ID}-silver" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f2f5f8"/><stop offset=".5" stop-color="#b9c0c8"/><stop offset="1" stop-color="#858d97"/>
</linearGradient>
<radialGradient id="${ID}-fire" cx=".5" cy="1" r="1">
  <stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffb63a"/><stop offset=".75" stop-color="#e2531c"/><stop offset="1" stop-color="#a02a10"/>
</radialGradient>
<radialGradient id="${ID}-fireglow" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ff9a3a" stop-opacity=".6"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${ID}-warm" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ffcf7a" stop-opacity=".22"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${ID}-vignette" cx=".52" cy=".5" r=".78">
  <stop offset=".6" stop-color="#140608" stop-opacity="0"/><stop offset="1" stop-color="#140608" stop-opacity=".42"/>
</radialGradient>
<radialGradient id="${ID}-bauble" cx=".35" cy=".3" r=".75">
  <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/>
</radialGradient>
<linearGradient id="${ID}-velvet" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#1f4a2c"/><stop offset=".5" stop-color="#2f6a40"/><stop offset="1" stop-color="#1c4428"/>
</linearGradient>
<linearGradient id="${ID}-sofa" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#e9dcc0"/><stop offset="1" stop-color="#cdb994"/>
</linearGradient>
<linearGradient id="${ID}-stone" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#ece0c8"/><stop offset="1" stop-color="#cbb894"/>
</linearGradient>
<linearGradient id="${ID}-mug" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#8a1820"/><stop offset=".45" stop-color="#c8303a"/><stop offset="1" stop-color="#7a141c"/>
</linearGradient>
<pattern id="${ID}-knit" width="12" height="10" patternUnits="userSpaceOnUse">
  <rect width="12" height="10" fill="#b8262f"/>
  <path d="M0,0 l3,5 l3,-5 M6,0 l3,5 l3,-5 M0,5 l3,5 l3,-5 M6,5 l3,5 l3,-5" stroke="#8a1a22" stroke-width="1.2" fill="none"/>
</pattern>
<pattern id="${ID}-knitc" width="12" height="10" patternUnits="userSpaceOnUse">
  <rect width="12" height="10" fill="#efe3c8"/>
  <path d="M0,0 l3,5 l3,-5 M6,0 l3,5 l3,-5 M0,5 l3,5 l3,-5 M6,5 l3,5 l3,-5" stroke="#cdb994" stroke-width="1.2" fill="none"/>
</pattern>
<pattern id="${ID}-tartan" width="30" height="30" patternUnits="userSpaceOnUse">
  <rect width="30" height="30" fill="#a8232e"/>
  <rect y="10" width="30" height="9" fill="#7a1820"/><rect x="10" width="9" height="30" fill="#7a1820" opacity=".8"/>
  <rect y="13" width="30" height="2.5" fill="#1f4a2c"/><rect x="13" width="2.5" height="30" fill="#1f4a2c"/>
  <rect y="3" width="30" height="1.2" fill="#e8c860" opacity=".8"/><rect x="3" width="1.2" height="30" fill="#e8c860" opacity=".8"/>
</pattern>
<pattern id="${ID}-pp-stripe" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
  <rect width="16" height="16" fill="#f1e4c8"/><rect width="7" height="16" fill="#b8262f"/>
</pattern>
<pattern id="${ID}-pp-dots" width="18" height="18" patternUnits="userSpaceOnUse">
  <rect width="18" height="18" fill="#2a6a3e"/><circle cx="5" cy="5" r="2.4" fill="#f1e4c8"/><circle cx="14" cy="13" r="2.4" fill="#f1e4c8"/>
</pattern>
<pattern id="${ID}-pp-stars" width="26" height="26" patternUnits="userSpaceOnUse">
  <rect width="26" height="26" fill="#9a1e28"/>
  <path d="M7,3 l1.6,3.4 3.7,.5 -2.7,2.6 .7,3.7 -3.3,-1.8 -3.3,1.8 .7,-3.7 -2.7,-2.6 3.7,-.5z" fill="#e6be5a"/>
  <path d="M20,15 l1.3,2.7 3,.4 -2.2,2.1 .5,3 -2.6,-1.4 -2.6,1.4 .5,-3 -2.2,-2.1 3,-.4z" fill="#e6be5a"/>
</pattern>
<pattern id="${ID}-pp-check" width="20" height="20" patternUnits="userSpaceOnUse">
  <rect width="20" height="20" fill="#d8ae4a"/><rect width="10" height="10" fill="#c49434"/><rect x="10" y="10" width="10" height="10" fill="#c49434"/>
</pattern>
<pattern id="${ID}-pp-holly" width="28" height="24" patternUnits="userSpaceOnUse">
  <rect width="28" height="24" fill="#f1e4c8"/>
  <path d="M6,8 q4,-6 8,0 q-4,6 -8,0z M14,8 q4,-6 8,0 q-4,6 -8,0z" fill="#3f7a4c"/><circle cx="14" cy="11" r="2" fill="#b8262f"/>
  <circle cx="2" cy="20" r="1.6" fill="#b8262f"/><circle cx="26" cy="20" r="1.6" fill="#b8262f"/>
</pattern>
<pattern id="${ID}-rugp" width="40" height="22" patternUnits="userSpaceOnUse">
  <rect width="40" height="22" fill="#8e1e26"/>
  <path d="M0,11 l10,-7 10,7 -10,7z M20,11 l10,-7 10,7 -10,7z" fill="#a8323a"/>
  <circle cx="10" cy="11" r="2" fill="#e6c890"/><circle cx="30" cy="11" r="2" fill="#2f5a3a"/>
</pattern>
<clipPath id="${ID}-curtlow"><rect x="340" y="452" width="110" height="60"/></clipPath>
<clipPath id="${ID}-cushlow"><rect x="1500" y="712" width="100" height="40"/></clipPath>
<clipPath id="${ID}-glass"><rect x="98" y="128" width="264" height="350"/></clipPath>
<clipPath id="${ID}-firebox"><path d="M1002,790 V570 Q1002,520 1052,520 H1148 Q1198,520 1198,570 V790z"/></clipPath>
`;

// ---------------------------------------------------------------- the room
function room() {
  let s = '';
  s += `<rect width="1600" height="700" fill="url(#${ID}-wall)"/>`;
  s += `<rect width="1600" height="560" fill="url(#${ID}-paper)"/>`;
  // cornice
  s += `<rect width="1600" height="22" fill="#e6d6b4"/><rect y="22" width="1600" height="6" fill="#c8b48a"/><rect y="28" width="1600" height="3" fill="#3a0c10" opacity=".35"/>`;
  // chimney breast stands proud: light on its left edge, shadow on its right
  s += `<rect x="930" y="31" width="350" height="530" fill="#000" opacity=".06"/>`;
  s += `<rect x="924" y="31" width="7" height="530" fill="#9a3a3e" opacity=".55"/><rect x="1280" y="31" width="10" height="530" fill="#2a0608" opacity=".35"/>`;
  // wainscot with panels
  s += `<rect y="556" width="1600" height="134" fill="url(#${ID}-wains)"/>`;
  s += `<rect y="552" width="1600" height="10" fill="#e6d6b4" stroke="#9a8460" stroke-width="1.5"/>`;
  for (let x = 14; x < 1600; x += 132) {
    s += `<rect x="${x}" y="578" width="112" height="90" rx="3" fill="none" stroke="#b8a27c" stroke-width="2.5"/><rect x="${x + 4}" y="582" width="104" height="82" rx="2" fill="none" stroke="#fbf3e2" stroke-width="1.5" opacity=".7"/>`;
  }
  s += `<rect y="680" width="1600" height="16" fill="#5a2e14"/><rect y="680" width="1600" height="3" fill="#8a5028"/>`;
  // floor boards
  s += `<rect y="696" width="1600" height="304" fill="url(#${ID}-floor)"/>`;
  let y = 696, h = 16;
  while (y < 1000) {
    s += `<rect y="${f1(y)}" width="1600" height="1.6" fill="#3e200c" opacity=".55"/>`;
    let x = R(-120, 0);
    while (x < 1600) {
      const w = R(150, 300);
      s += `<rect x="${f1(x + w)}" y="${f1(y)}" width="1.6" height="${f1(h)}" fill="#3e200c" opacity=".5"/>`;
      if (rnd() < 0.5) s += `<rect x="${f1(x + 6)}" y="${f1(y + 2)}" width="${f1(w - 12)}" height="${f1(h * 0.35)}" fill="#c08048" opacity=".18"/>`;
      x += w;
    }
    y += h;
    h *= 1.12;
  }
  // rug (perspective trapezoid) with border
  s += `<path d="M396,858 H1380 L1470,1000 H300z" fill="#e6d2a8" stroke="#8a6a3a" stroke-width="2.5"/>`;
  s += `<path d="M418,868 H1360 L1440,1000 H330z" fill="#2f5a3a"/>`;
  s += `<path d="M432,876 H1346 L1418,1000 H352z" fill="url(#${ID}-rugp)"/>`;
  for (let x = 400; x < 1380; x += 14) s += `<rect x="${x}" y="852" width="3" height="7" fill="#e6d2a8"/>`;
  s += `<ellipse cx="880" cy="955" rx="190" ry="34" fill="#e6c890" opacity=".55"/><ellipse cx="880" cy="955" rx="160" ry="26" fill="#8e1e26"/><ellipse cx="880" cy="955" rx="120" ry="18" fill="none" stroke="#e6c890" stroke-width="3" stroke-dasharray="6 6"/>`;
  return s;
}

// ---------------------------------------------------------------- window
function windowArea() {
  let s = '';
  // deep recess
  s += `<rect x="72" y="104" width="316" height="400" fill="#3a0c10" opacity=".45"/>`;
  s += `<rect x="98" y="128" width="264" height="350" fill="url(#${ID}-sky)"/>`;
  s += `<g clip-path="url(#${ID}-glass)">`;
  // distant stars
  for (let i = 0; i < 30; i++) s += `<circle cx="${f1(R(100, 360))}" cy="${f1(R(132, 220))}" r="${f1(R(0.5, 1.4))}" fill="#e8eefa" opacity="${f1(R(0.4, 0.9))}"/>`;
  // houses across the street: gables with lit windows and snowy roofs
  const houses = [
    [92, 60, 250, '#2a3550', 'trap'], [152, 54, 232, '#33405c', 'klok'], [206, 62, 262, '#283252', 'trap'],
    [268, 56, 240, '#36445e', 'klok'], [324, 58, 256, '#2c3a56', 'trap'],
  ];
  for (const [x, w, top, c, kind] of houses) {
    const base = 410;
    let d;
    if (kind === 'trap') {
      const st = w / 6;
      d = `M${x},${base} V${top + 36} h${st} v-10 h${st} v-10 h${st} v-12 h${st * 0} `;
      d = `M${x},${base} V${top + 36} h${f1(st)} v-12 h${f1(st)} v-12 h${f1(st * 2)} v12 h${f1(st)} v12 h${f1(st)} V${base}z`;
    } else {
      d = `M${x},${base} V${top + 30} q${f1(w * 0.1)},0 ${f1(w * 0.16)},-14 q${f1(w * 0.1)},-18 ${f1(w * 0.34)},-20 q${f1(w * 0.24)},2 ${f1(w * 0.34)},20 q${f1(w * 0.06)},14 ${f1(w * 0.16)},14 V${base}z`;
    }
    s += `<path d="${d}" fill="${c}" stroke="#18203a" stroke-width="2"/>`;
    // snow caps on gable steps
    s += `<path d="${d}" fill="none" stroke="#e8f0fa" stroke-width="3" stroke-dasharray="${f1(w * 0.4)} 400" opacity=".0"/>`;
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 2; k++) {
        const wx = x + w * (0.2 + k * 0.42), wy = top + 48 + r * 36;
        if (wy > base - 30) continue;
        const lit = rnd() < 0.55;
        s += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(w * 0.2)}" height="20" fill="${lit ? '#ffd27a' : '#1a2238'}" stroke="#141a2e" stroke-width="1.5"/>`;
        if (lit) s += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(w * 0.2)}" height="5" fill="#e89a3a" opacity=".6"/>`;
      }
    }
  }
  // snow on the gable tops
  s += `<path d="M92,288 h10 v-2 h-10z M152,258 q12,-16 30,-20 q18,2 26,16" stroke="#eef4fc" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M232,262 h10 M268,264 q14,-16 28,-20 q16,4 22,18" stroke="#eef4fc" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M92,274 h30 M206,288 h22 M226,276 h14 M324,282 h30 M343,270 h16" stroke="#eef4fc" stroke-width="3.5" stroke-linecap="round"/>`;
  // street: snow bank, lamp post, a snowy bike
  s += `<path d="M98,406 Q160,396 230,404 T362,400 V478 H98z" fill="#dfe8f5"/>`;
  s += `<path d="M98,430 Q180,420 260,432 T362,428 V478 H98z" fill="#c4d2e6"/>`;
  s += `<circle cx="296" cy="332" r="46" fill="url(#${ID}-lampglow)"/>`;
  s += `<rect x="293" y="332" width="5" height="96" fill="#1a2030"/><path d="M286,326 h20 l-4,10 h-12z" fill="#1a2030"/><rect x="290" y="334" width="12" height="9" fill="#ffe7a8"/><path d="M286,326 h20" stroke="#eef4fc" stroke-width="3" stroke-linecap="round"/>`;
  s += `<g stroke="#1a2030" stroke-width="2.5" fill="none"><circle cx="168" cy="424" r="12"/><circle cx="204" cy="424" r="12"/><path d="M168,424 l12,-18 h18 l6,18 M180,406 l-4,-6 h8 M198,406 l2,-8 h6"/></g>`;
  s += `<path d="M162,412 q6,-4 12,0 M196,412 q6,-4 12,0 M180,404 h18" stroke="#eef4fc" stroke-width="3" stroke-linecap="round"/>`;
  // a bare snowy tree on the left
  s += `<path d="M122,410 V330 M122,360 l-16,-22 M122,348 l18,-24 M122,376 l-12,-12" stroke="#1e2638" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M106,338 l6,4 M138,324 l-6,6" stroke="#eef4fc" stroke-width="3" stroke-linecap="round"/>`;
  // static flakes (a light dusting so the animated groups never read as the only snow)
  for (let i = 0; i < 70; i++) s += `<circle cx="${f1(R(100, 360))}" cy="${f1(R(130, 476))}" r="${f1(R(0.8, 2.2))}" fill="#fff" opacity="${f1(R(0.45, 0.9))}"/>`;
  // ANIMATED snow: six groups of flakes, each kept inside a band of the glass that ends at y 430,
  // so a group's whole travel stays above the sill and clear of anything standing on it.
  for (let g = 0; g < 6; g++) {
    let flakes = '';
    for (let i = 0; i < 14; i++) {
      flakes += `<circle cx="${f1(R(104, 352))}" cy="${f1(R(136, 350))}" r="${f1(R(1.2, 2.8))}" fill="#fff"/>`;
    }
    s += `<g class="${ID}-snow ${ID}-snow${g}">${flakes}</g>`;
  }
  // snow drifts in the bottom corners of each pane
  for (const [x0, x1, yb] of [[98, 226, 246], [234, 362, 246], [98, 226, 478], [234, 362, 478]]) {
    s += `<path d="M${x0},${yb} V${yb - 12} Q${x0 + 10},${yb - 4} ${x0 + 30},${yb - 3} Q${(x0 + x1) / 2},${yb} ${x1 - 30},${yb - 2} Q${x1 - 10},${yb - 4} ${x1},${yb - 10} V${yb}z" fill="#f2f6fc" opacity=".92"/>`;
  }
  s += `</g>`;
  // window frame (white painted wood)
  const fr = '#f4efe4', frd = '#a8a090';
  s += `<path fill-rule="evenodd" d="M82,112 H378 V494 H82z M98,128 V478 H362 V128z" fill="${fr}" stroke="${frd}" stroke-width="2.5"/>`;
  s += `<rect x="226" y="128" width="8" height="350" fill="${fr}" stroke="${frd}" stroke-width="1.5"/>`;
  s += `<rect x="98" y="244" width="264" height="10" fill="${fr}" stroke="${frd}" stroke-width="1.5"/>`;
  s += `<path d="M98,128 h264 M98,128 v350" stroke="#000" stroke-width="5" opacity=".12"/>`;
  // glass sheen
  s += `<path d="M110,140 l40,0 -60,90z M250,262 l30,0 -40,70z" fill="#fff" opacity=".06"/>`;
  // electric candle arch (lichtboog) on the sill — static bulbs, it is electric
  s += `<path d="M227,484 Q227,412 288,408 Q349,412 349,484" fill="none" stroke="#2e1a0a" stroke-width="12"/>`;
  s += `<path d="M227,484 Q227,412 288,408 Q349,412 349,484" fill="none" stroke="#6a4020" stroke-width="8"/>`;
  s += `<rect x="216" y="478" width="144" height="7" rx="2" fill="#5a3418" stroke="#2e1a0a" stroke-width="1.5"/>`;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1 - i / 6);
    const cx = 288 + Math.cos(a) * 58, cy = 482 - Math.sin(a) * 74;
    s += `<rect x="${f1(cx - 3)}" y="${f1(cy - 14)}" width="6" height="14" fill="#f4ecd8" stroke="#a89870" stroke-width="1"/>`;
    s += `<circle cx="${f1(cx)}" cy="${f1(cy - 19)}" r="9" fill="#ffd98a" opacity=".3"/><path d="M${f1(cx)},${f1(cy - 25)} q4,5 0,9 q-4,-4 0,-9z" fill="#ffe7a0" stroke="#e8a83a" stroke-width="1"/>`;
  }
  // sill
  s += `<path d="M58,478 H402 L410,492 H50z" fill="#f4efe4" stroke="${frd}" stroke-width="2"/><rect x="50" y="492" width="360" height="12" fill="#e2dccd" stroke="${frd}" stroke-width="2"/>`;
  s += `<rect x="50" y="504" width="360" height="8" fill="#000" opacity=".15"/>`;
  // sill clutter: nut bowl (walnuts + hazelnuts), small amaryllis, a wooden reindeer, tealight jar
  s += `<path d="M84,468 Q86,488 114,490 Q142,488 144,468z" fill="#7a4a24" stroke="#3a200c" stroke-width="2"/>`;
  for (const [nx, ny, nr, c] of [[98, 466, 7, '#a8784a'], [112, 462, 6.5, '#b88a5a'], [128, 466, 7, '#9a6a3a'], [104, 458, 5.5, '#8a5a2e'], [134, 459, 5, '#c08a50']]) {
    s += `<circle cx="${nx}" cy="${ny}" r="${nr}" fill="${c}" stroke="#4a2a10" stroke-width="1.5"/><path d="M${nx - nr * 0.6},${ny} q${nr * 0.6},-${nr * 0.5} ${nr * 1.2},0" stroke="#4a2a10" stroke-width="1" fill="none"/>`;
  }
  // amaryllis pot
  s += `<path d="M158,486 l-4,-22 h34 l-4,22z" fill="${RED}" stroke="${RED_D}" stroke-width="2"/><rect x="152" y="460" width="38" height="6" rx="2" fill="#c8303a" stroke="${RED_D}" stroke-width="1.5"/>`;
  s += `<path d="M171,460 V398 M168,440 q-14,-30 -20,-46 M174,444 q10,-26 18,-40" stroke="#3f7a4c" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M171,398 l-14,-10 q6,-10 14,0 q8,-10 14,0z M171,398 l-6,-18 q8,-4 6,0 q4,6 0,18z" fill="#d42a3a" stroke="${RED_D}" stroke-width="1.5"/>`;
  // tealight jar
  s += `<path d="M206,486 v-22 h16 v22z" fill="#cfe0f0" fill-opacity=".45" stroke="#8a9ab0" stroke-width="1.5"/>`;
  // wooden reindeer
  s += `<g fill="#b07a40" stroke="#5a3a18" stroke-width="1.5"><rect x="380" y="456" width="18" height="10" rx="3"/><path d="M382,466 v18 M386,466 v18 M392,466 v18 M396,466 v18" stroke-width="3"/><path d="M396,458 l6,-14 h7 l-3,8z"/><path d="M404,444 l-4,-10 M406,444 l6,-10" fill="none" stroke-width="2"/></g>`;
  // curtains — pine-green velvet tied back with gold tassels
  s += `<path d="M24,92 H104 Q108,210 96,300 Q120,330 112,346 Q70,420 82,560 H22 Q14,330 24,92z" fill="url(#${ID}-velvet)" stroke="#0e2614" stroke-width="2.5"/>`;
  s += `<path d="M44,100 Q50,220 52,320 M68,100 Q76,230 74,316 M50,360 Q46,460 52,556 M64,350 Q62,460 66,556" stroke="#123620" stroke-width="3" fill="none" opacity=".7"/>`;
  s += `<path d="M436,92 H356 Q352,210 364,300 Q340,330 348,346 Q390,420 378,560 H438 Q446,330 436,92z" fill="url(#${ID}-velvet)" stroke="#0e2614" stroke-width="2.5"/>`;
  s += `<path d="M416,100 Q410,220 408,320 M392,100 Q384,230 386,316 M410,360 Q414,460 408,556 M396,350 Q398,460 394,556" stroke="#123620" stroke-width="3" fill="none" opacity=".7"/>`;
  for (const [tx, dir] of [[96, 1], [364, -1]]) {
    s += `<path d="M${tx - 10 * dir},318 q${12 * dir},-6 ${24 * dir},4" stroke="${GOLD}" stroke-width="5" fill="none"/>`;
    s += `<path d="M${tx + 12 * dir},324 l-4,20 h10z" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/><circle cx="${tx + 13 * dir}" cy="322" r="4" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/>`;
  }
  // valance with scallops and gold trim
  let v = `M14,72 H446 V112`;
  for (let i = 0; i < 9; i++) { const x0 = 446 - i * 48; v += ` Q${x0 - 24},134 ${x0 - 48},112`; }
  v += ` V72z`;
  s += `<path d="${v}" fill="#1f4a2c" stroke="#0e2614" stroke-width="2.5"/>`;
  s += `<path d="${v.replace('M14,72 H446 V112', 'M446,108')}" fill="none" stroke="${GOLD}" stroke-width="3" opacity=".9"/>`;
  s += `<rect x="10" y="66" width="440" height="10" rx="4" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/>`;
  return s;
}

// ---------------------------------------------------------------- wall decor
function wallDecor() {
  let s = '';
  // framed winter print between window and tree
  s += `<rect x="464" y="150" width="96" height="120" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="2.5"/>`;
  s += `<rect x="474" y="160" width="76" height="100" fill="#cfdcec"/>`;
  s += `<path d="M474,230 q20,-14 38,-4 q18,-12 38,0 V260 H474z" fill="#f4f8fc"/><path d="M500,236 l10,-30 10,30z M520,240 l8,-22 8,22z" fill="#3f6a4c"/>`;
  s += `<path d="M512,150 l-14,-26 M512,150 l14,-26" stroke="#3a2412" stroke-width="1.5"/><circle cx="512" cy="122" r="3" fill="${GOLD}"/>`;
  // a little brass wall sconce under it
  s += `<path d="M506,330 h12 v26 h-12z" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/><path d="M496,316 h32 l-6,-22 h-20z" fill="#efe2c4" stroke="#a89870" stroke-width="1.5"/>`;
  s += `<circle cx="512" cy="306" r="36" fill="url(#${ID}-lampglow)" opacity=".6"/>`;
  // Christmas cards pegged to a string across the right wall (a Dutch habit; decoys for the envelope)
  s += `<path d="M1300,84 Q1446,126 1596,92" stroke="#d8c8a4" stroke-width="1.6" fill="none"/>`;
  const cardCols = [CREAM, '#2f5a3a', '#c8303a', CREAM, '#23395e', GOLD, CREAM, '#2f5a3a'];
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.6) / 8.4;
    const x = (1 - t) * (1 - t) * 1300 + 2 * t * (1 - t) * 1446 + t * t * 1596;
    const y = (1 - t) * (1 - t) * 84 + 2 * t * (1 - t) * 126 + t * t * 92;
    const w = i % 3 === 1 ? 30 : 24, h = i % 3 === 1 ? 22 : 32, a = R(-8, 8), c = cardCols[i];
    s += `<g transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})"><rect x="${f1(x - w / 2)}" y="${f1(y + 2)}" width="${w}" height="${h}" fill="${c}" stroke="#3a2a1a" stroke-width="1.5"/>`;
    s += c === CREAM ? `<path d="M${f1(x)},${f1(y + 8)} l5,${h - 16} h-10z" fill="#3f7a4c"/>` : `<circle cx="${f1(x)}" cy="${f1(y + 2 + h / 2)}" r="${f1(Math.min(w, h) / 4)}" fill="#f1e4c8" opacity=".85"/>`;
    s += `<rect x="${f1(x - 2)}" y="${f1(y - 4)}" width="4" height="9" fill="#b07a40" stroke="#5a3a18" stroke-width="1"/></g>`;
  }
  // right wall shelf with books and trinkets
  s += `<rect x="1362" y="262" width="222" height="10" fill="#6a3a1c" stroke="#3a1e0c" stroke-width="2"/>`;
  s += `<rect x="1362" y="392" width="222" height="10" fill="#6a3a1c" stroke="#3a1e0c" stroke-width="2"/>`;
  for (const bx of [1380, 1566]) {
    s += `<path d="M${bx},272 v18 l-10,-18z M${bx},402 v18 l-10,-18z" fill="#4a2810" stroke="#2a1606" stroke-width="1.5"/>`;
  }
  // top shelf: books (left), snow globe, little village house
  let x = 1366;
  const bookCols = ['#7a2430', '#2f5a46', '#c2a26a', '#23395e', '#8e3a2e', '#3c6b52', '#b5863a', '#56303a'];
  for (let i = 0; i < 6; i++) {
    const w = R(9, 15), h = R(34, 48), c = bookCols[i % bookCols.length];
    s += `<rect x="${f1(x)}" y="${f1(262 - h)}" width="${f1(w)}" height="${f1(h)}" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1.5"/><rect x="${f1(x + 1)}" y="${f1(262 - h + 6)}" width="${f1(w - 2)}" height="2" fill="${GOLD}"/>`;
    x += w;
  }
  s += `<g transform="rotate(16 ${f1(x)} 262)"><rect x="${f1(x)}" y="220" width="13" height="42" fill="#33507a" stroke="#1a2a40" stroke-width="1.5"/></g>`;
  // snow globe
  s += `<path d="M1420,262 l4,-10 h30 l4,10z" fill="#5a3418" stroke="#2e1a0a" stroke-width="1.5"/><circle cx="1439" cy="236" r="19" fill="#d8e8f6" fill-opacity=".55" stroke="#8a9ab0" stroke-width="2"/>`;
  s += `<path d="M1428,248 l6,-14 6,14z M1440,248 l5,-10 5,10z" fill="#3f7a4c"/><path d="M1424,248 h30" stroke="#fff" stroke-width="3"/><path d="M1428,226 a12,12 0 0 1 8,-6" stroke="#fff" stroke-width="2" fill="none"/>`;
  // village house
  s += `<path d="M1496,262 v-26 l16,-14 16,14 v26z" fill="#e8d8b8" stroke="#8a7450" stroke-width="2"/><path d="M1492,238 l20,-18 20,18" stroke="#f4f8fc" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="1506" y="244" width="10" height="18" fill="#ffd27a" stroke="#8a7450" stroke-width="1.5"/><rect x="1520" y="240" width="5" height="6" fill="#ffd27a"/>`;
  // wooden star leaning at the right end
  s += `<path d="M1570,226 l4,10 11,1 -8,7 3,11 -10,-6 -10,6 3,-11 -8,-7 11,-1z" fill="#c08a4a" stroke="#6a4420" stroke-width="1.5"/>`;
  // lower shelf: books standing, a photo frame, a jar of sweets, a little pine sprig
  x = 1452;
  for (let i = 0; i < 7; i++) {
    const w = R(9, 14), h = R(36, 50), c = bookCols[(i + 3) % bookCols.length];
    s += `<rect x="${f1(x)}" y="${f1(392 - h)}" width="${f1(w)}" height="${f1(h)}" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1.5"/><rect x="${f1(x + 1)}" y="${f1(392 - h + 7)}" width="${f1(w - 2)}" height="2" fill="${GOLD}"/>`;
    x += w + 0.5;
  }
  s += `<rect x="1378" y="352" width="30" height="40" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5" transform="rotate(-5 1393 392)"/><rect x="1383" y="357" width="20" height="28" fill="#7a9ab8" transform="rotate(-5 1393 392)"/>`;
  s += `<path d="M1546,392 v-30 h26 v30z" fill="#e8f0f8" fill-opacity=".5" stroke="#8a9ab0" stroke-width="1.5"/><rect x="1544" y="356" width="30" height="7" rx="2" fill="${RED}"/>`;
  for (const [cx, cy, c] of [[1552, 384, '#d42a3a'], [1562, 386, '#3f8a4a'], [1557, 376, '#e8b23a'], [1566, 375, '#fff'], [1551, 370, '#3f8a4a']]) s += `<circle cx="${cx}" cy="${cy}" r="4" fill="${c}"/>`;
  return s;
}

// ---------------------------------------------------------------- the Christmas tree
const TX = 680;
// [top, bottom, half-width at bottom]
const TIERS = [[58, 200, 78], [128, 322, 128], [232, 452, 172], [356, 590, 208], [476, 748, 230]];
function treeHalfWidth(y) {
  let w = -1;
  for (const [t, b, hw] of TIERS) if (y >= t && y <= b) w = Math.max(w, (hw * (y - t)) / (b - t));
  return w;
}
function jagged(ax, ay, bx, by, n, out) {
  // teeth between A and B, bulging toward `out` (unit normal); returns path commands after A
  let d = '';
  for (let j = 0; j < n; j++) {
    const t0 = j / n, t1 = (j + 1) / n, tm = (t0 + t1) / 2;
    const tx = ax + (bx - ax) * t1 + out[0] * 7, ty = ay + (by - ay) * t1 + out[1] * 7;
    const cx = ax + (bx - ax) * tm - out[0] * 5, cy = ay + (by - ay) * tm - out[1] * 5;
    d += ` Q${f1(cx)},${f1(cy)} ${f1(tx)},${f1(ty)}`;
  }
  return d;
}
function tierPath(t, b, hw) {
  const n = Math.max(3, Math.round((b - t) / 26));
  const len = Math.hypot(hw, b - t);
  const nr = [(b - t) / len, -hw / len], nl = [-(b - t) / len, -hw / len];
  let d = `M${TX},${t - 4}`;
  d += jagged(TX, t, TX + hw, b, n, nr);
  const m = Math.max(4, Math.round((2 * hw) / 30));
  for (let i = 0; i < m; i++) {
    const x1 = TX + hw - (2 * hw * (i + 1)) / m, xm = TX + hw - (2 * hw * (i + 0.5)) / m;
    d += ` Q${f1(xm)},${f1(b - 14)} ${f1(x1)},${f1(b + (i % 2 ? 6 : 2))}`;
  }
  d += jagged(TX - hw, b, TX, t, n, nl);
  return d + 'z';
}

function bauble(x, y, r, c) {
  return `<path d="M${f1(x)},${f1(y - r - 3)} v-5" stroke="#c9a24a" stroke-width="1"/>` +
    `<rect x="${f1(x - 2.5)}" y="${f1(y - r - 4)}" width="5" height="4" fill="#d0a640" stroke="#7a5414" stroke-width=".8"/>` +
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" stroke="${shade(c, 0.5)}" stroke-width="1.6"/>` +
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${ID}-bauble)"/>`;
}
function ornament(x, y) {
  const k = rnd();
  const hook = (h) => `<path d="M${f1(x)},${f1(y - h)} v-6" stroke="#c9a24a" stroke-width="1"/>`;
  if (k < 0.42) {
    return bauble(x, y, R(7, 12.5), pick(['#b3232e', '#b3232e', '#d4a63a', '#d4a63a', '#efe2c4', '#c8ccd4', '#7a1a26', '#2e6b6e']));
  }
  if (k < 0.5) { // striped bauble — decoy for the candy cane
    const r = R(8, 11);
    return bauble(x, y, r, '#f4ece0') + `<path d="M${f1(x - r + 1)},${f1(y - 3)} h${f1(2 * r - 2)} M${f1(x - r + 1)},${f1(y + 3)} h${f1(2 * r - 2)}" stroke="#c8202c" stroke-width="3"/>`;
  }
  if (k < 0.58) { // gold teardrop / finial — decoy for bell and pinecone
    const h = R(14, 20);
    const c = pick(['#d4a63a', '#8a5a2e', '#b3232e']);
    return hook(h / 2 + 2) + `<path d="M${f1(x)},${f1(y - h / 2)} Q${f1(x + h * 0.45)},${f1(y)} ${f1(x)},${f1(y + h / 2)} Q${f1(x - h * 0.45)},${f1(y)} ${f1(x)},${f1(y - h / 2)}z" fill="${c}" stroke="${shade(c, 0.5)}" stroke-width="1.5"/><path d="M${f1(x - 2)},${f1(y - h / 4)} v${f1(h / 3)}" stroke="#fff" stroke-width="1.5" opacity=".6"/>`;
  }
  if (k < 0.66) { // straw star
    const r = R(9, 12);
    let d = '';
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * i) / 8, rr = i % 2 ? r * 0.45 : r;
      d += `${i ? 'L' : 'M'}${f1(x + Math.cos(a) * rr)},${f1(y + Math.sin(a) * rr)}`;
    }
    return hook(r) + `<path d="${d}z" fill="#ead6a0" stroke="#a8864a" stroke-width="1.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="${RED}"/>`;
  }
  if (k < 0.73) { // gingerbread heart — decoy for the gingerbread man
    const r = R(8, 10);
    return hook(r * 0.8) + `<path d="M${f1(x)},${f1(y + r)} L${f1(x - r)},${f1(y - r * 0.1)} A${f1(r * 0.5)},${f1(r * 0.5)} 0 0 1 ${f1(x)},${f1(y - r * 0.6)} A${f1(r * 0.5)},${f1(r * 0.5)} 0 0 1 ${f1(x + r)},${f1(y - r * 0.1)}z" fill="#a8622a" stroke="#5a2e0e" stroke-width="1.5"/><path d="M${f1(x)},${f1(y + r * 0.6)} L${f1(x - r * 0.7)},${f1(y - r * 0.1)}" stroke="#fff8ee" stroke-width="1.4" stroke-dasharray="2 2"/>`;
  }
  if (k < 0.8) { // kerstkransje on a red ribbon — decoy for the ring
    const r = R(6.5, 8.5);
    return `<path d="M${f1(x)},${f1(y - r)} v-7" stroke="${RED}" stroke-width="2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="#7a4a1c" stroke-width="${f1(r * 0.85)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="#d8a060" stroke-width="${f1(r * 0.6)}"/><circle cx="${f1(x - r * 0.5)}" cy="${f1(y - r * 0.7)}" r="1.2" fill="#fff"/><circle cx="${f1(x + r * 0.8)}" cy="${f1(y + r * 0.2)}" r="1.2" fill="#fff"/>`;
  }
  if (k < 0.87) { // glass icicle
    const h = R(16, 24);
    return hook(1) + `<path d="M${f1(x - 3.5)},${f1(y)} L${f1(x + 3.5)},${f1(y)} L${f1(x)},${f1(y + h)}z" fill="#dfeaf4" stroke="#8a9ab0" stroke-width="1.2"/>`;
  }
  if (k < 0.93) { // red bow
    return `<path d="M${f1(x)},${f1(y)} q-10,-8 -12,0 q2,7 12,0z M${f1(x)},${f1(y)} q10,-8 12,0 q-2,7 -12,0z M${f1(x)},${f1(y)} l-5,10 M${f1(x)},${f1(y)} l5,10" fill="${RED}" stroke="${RED_D}" stroke-width="1.5"/>`;
  }
  // small brown glass pod — decoy for the acorn
  return hook(8) + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="6" ry="8.5" fill="#8a5a2e" stroke="#3e2410" stroke-width="1.5"/><path d="M${f1(x - 6)},${f1(y - 3)} q6,-6 12,0" fill="#c9a24a" stroke="#7a5414" stroke-width="1"/>`;
}

const LIGHT_COLS = ['#ffd84a', '#ff5a4a', '#6ab8ff', '#7ae07a', '#fff4c8'];
function tree() {
  let s = '';
  // stand: a red enamel bucket mostly hidden by presents
  s += `<path d="M640,800 l-8,-56 h96 l-8,56z" fill="${RED}" stroke="${RED_D}" stroke-width="2.5"/><rect x="628" y="738" width="104" height="10" rx="3" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/>`;
  s += `<rect x="670" y="720" width="20" height="24" fill="#5a3418"/>`;
  // soft glow on the wall behind the tree
  s += `<ellipse cx="${TX}" cy="420" rx="320" ry="380" fill="url(#${ID}-warm)"/>`;
  // tiers, bottom first so each upper tier overhangs the one below
  const tiers = TIERS.slice().reverse();
  tiers.forEach(([t, b, hw], idx) => {
    if (idx > 0 || true) s += `<path d="${tierPath(t, b + 8, hw + 4)}" fill="#0c2414" opacity=".35"/>`;
    s += `<path d="${tierPath(t, b, hw)}" fill="url(#${ID}-pine)" stroke="${PINE_D}" stroke-width="2.5" stroke-linejoin="round"/>`;
    // needle texture
    const area = hw * (b - t);
    const n = Math.round(area / 260);
    for (let i = 0; i < n; i++) {
      const y = R(t + 12, b - 4);
      const w = (hw * (y - t)) / (b - t) - 6;
      if (w < 4) continue;
      const x = TX + R(-w, w);
      const c = rnd() < 0.5 ? '#4f8a58' : '#1d3d27';
      s += `<path d="M${f1(x - 4)},${f1(y - 4)} L${f1(x)},${f1(y)} L${f1(x + 4)},${f1(y - 4)}" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
    }
  });
  // trunk peeking out under the bottom tier
  // tinsel garlands: gold rope swags across the tree
  const swags = [[170, 205], [272, 318], [380, 432], [500, 548], [618, 668]];
  for (const [ya, yb] of swags) {
    const wa = treeHalfWidth(ya) - 8, wb = treeHalfWidth(yb) - 10;
    const d = `M${f1(TX - wa)},${ya} Q${TX},${f1((ya + yb) / 2 + 40)} ${f1(TX + wb)},${yb}`;
    s += `<path d="${d}" stroke="#8a6418" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`;
    s += `<path d="${d}" stroke="#f3d27a" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-dasharray="2 3"/>`;
  }
  // ornaments: jittered grid inside the silhouette, never on top of a hidden ornament
  for (let y = 96; y < 740; y += 23) {
    const w = treeHalfWidth(y) - 14;
    if (w < 6) continue;
    for (let x = TX - w; x <= TX + w; x += R(26, 34)) {
      const ox = x + R(-5, 5), oy = y + R(-6, 6);
      if (rnd() < 0.18) continue;
      if (!clearOf(ox, oy, 6)) continue;
      s += ornament(ox, oy);
    }
  }
  // fairy lights: a dark wire per swag with bulbs. Bulbs whose glow box comes near ANY spot stay
  // still; the others get one of four staggered twinkle classes (opacity only).
  const lightSwags = [[130, 178], [228, 260], [336, 372], [446, 486], [560, 604], [676, 716]];
  let tw = 0, still = 0;
  lightSwags.forEach(([ya, yb], li) => {
    const flip = li % 2;
    const y0 = flip ? yb : ya, y1 = flip ? ya : yb;
    const w0 = treeHalfWidth(y0) - 6, w1 = treeHalfWidth(y1) - 6;
    const x0 = TX - w0, x1 = TX + w1, cy = (y0 + y1) / 2 + 34;
    s += `<path d="M${f1(x0)},${y0} Q${TX},${cy} ${f1(x1)},${y1}" stroke="#123020" stroke-width="1.4" fill="none"/>`;
    const n = Math.round((x1 - x0) / 24);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const bx = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * TX + t * t * x1;
      const by = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
      const c = LIGHT_COLS[(i + li) % LIGHT_COLS.length];
      // every third eligible bulb stays steady too: fewer moving parts, and it reads as real lights
      const anim = clearOf(bx, by + 3, 16) && (i + li) % 3 !== 0;
      const cls = anim ? ` class="${ID}-tw ${ID}-tw${tw++ % 4}"` : '';
      if (!anim) still++;
      s += `<circle${cls} cx="${f1(bx)}" cy="${f1(by + 3)}" r="7" fill="${c}" opacity=".45"/>`;
      s += `<ellipse cx="${f1(bx)}" cy="${f1(by + 3)}" rx="2.6" ry="3.6" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width=".8"/><rect x="${f1(bx - 1.6)}" y="${f1(by - 2)}" width="3.2" height="2.4" fill="#123020"/>`;
    }
  });
  // topper: a gold star with a halo
  s += `<circle cx="${TX}" cy="50" r="44" fill="url(#${ID}-lampglow)" opacity=".8"/>`;
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 5, r = i % 2 ? 13 : 32;
    d += `${i ? 'L' : 'M'}${f1(TX + Math.cos(a) * r)},${f1(50 + Math.sin(a) * r)}`;
  }
  s += `<path d="${d}z" fill="url(#${ID}-gold)" stroke="${GOLD_D}" stroke-width="2.5" stroke-linejoin="round"/>`;
  s += `<path d="M${TX},26 L${TX + 5},44" stroke="#fdf0b8" stroke-width="2.5" stroke-linecap="round"/>`;
  return s;
}

// ---------------------------------------------------------------- presents
function box(x, y, w, h, dp, paper, ribbon, side) {
  // front face at (x,y,w,h); top face rises `dp` up and right
  const top = `M${x},${y} l${dp},${-dp * 0.6} h${w} l${-dp},${dp * 0.6}z`;
  const sd = `M${x + w},${y} l${dp},${-dp * 0.6} v${h} l${-dp},${dp * 0.6}z`;
  let s = `<ellipse cx="${x + w / 2 + dp / 2}" cy="${y + h + 2}" rx="${w / 2 + dp}" ry="6" fill="#000" opacity=".25"/>`;
  s += `<path d="${sd}" fill="${side}" stroke="#2a1a10" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paper}" stroke="#2a1a10" stroke-width="2"/>`;
  s += `<path d="${top}" fill="${paper}" stroke="#2a1a10" stroke-width="2" stroke-linejoin="round"/><path d="${top}" fill="#fff" opacity=".18"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity=".08"/>`;
  // ribbon bands
  const rc = ribbon;
  s += `<rect x="${x + w / 2 - 4}" y="${y}" width="8" height="${h}" fill="${rc}" stroke="${shade(rc, 0.55)}" stroke-width="1"/>`;
  s += `<path d="M${x + w / 2 - 4 + dp / 2},${y - dp * 0.3} l${-dp / 2 + 0},${dp * 0.3} h8 l${dp / 2},${-dp * 0.3}z" fill="${rc}"/>`;
  s += `<path d="M${x + dp / 2},${y - dp * 0.3} h${w}" stroke="${rc}" stroke-width="6"/>`;
  s += `<path d="M${x + w},${y + h / 2} l${dp},${-dp * 0.6}" stroke="${rc}" stroke-width="6"/>`;
  return s;
}
function bow(x, y, c, k = 1) {
  const d = shade(c, 0.55);
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0 q-22,-18 -26,-2 q4,10 26,2z M0,0 q22,-18 26,-2 q-4,10 -26,2z" fill="${c}" stroke="${d}" stroke-width="2"/>` +
    `<path d="M0,0 l-10,16 M0,0 l12,14" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M0,0 l-10,16 M0,0 l12,14" stroke="${d}" stroke-width="1" /><circle r="5" fill="${c}" stroke="${d}" stroke-width="2"/></g>`;
}
function presents() {
  let s = '';
  const P = (id) => `url(#${ID}-pp-${id})`;
  s += box(470, 742, 110, 86, 22, P('stars'), GOLD, '#6a1018');
  s += bow(536, 730, GOLD, 1.0);
  s += box(726, 736, 96, 72, 20, P('dots'), RED, '#1a4026');
  s += bow(786, 726, RED, 0.9);
  s += box(822, 770, 76, 80, 18, P('check'), '#2f5a3a', '#9a7428');
  s += bow(870, 760, '#2f5a3a', 0.8);
  s += box(586, 786, 100, 76, 20, P('holly'), RED, '#b8a27c');
  s += bow(646, 776, RED, 0.85);
  s += box(452, 820, 56, 70, 14, P('stripe'), '#2f5a3a', '#7a1820');
  s += box(690, 818, 70, 52, 16, '#c8a040', RED, '#8a6a20');
  s += bow(732, 808, RED, 0.7);
  s += box(752, 860, 92, 40, 16, P('stars'), '#f1e4c8', '#6a1018');
  s += box(640, 870, 84, 34, 14, P('dots'), GOLD, '#1a4026');
  s += bow(684, 866, GOLD, 0.6);
  // a round hatbox
  s += `<ellipse cx="905" cy="884" rx="34" ry="10" fill="#000" opacity=".25"/><path d="M872,844 v38 a33,9 0 0 0 66,0 v-38z" fill="#efe2c4" stroke="#2a1a10" stroke-width="2"/><ellipse cx="905" cy="844" rx="33" ry="9" fill="#f6ecd4" stroke="#2a1a10" stroke-width="2"/>`;
  s += `<path d="M872,862 a33,9 0 0 0 66,0" stroke="${RED}" stroke-width="5" fill="none"/>`;
  // gift tags hanging off ribbons (decoys for the envelope)
  for (const [tx, ty, r] of [[598, 830, -20], [836, 812, 14], [512, 860, 8], [770, 884, -6]]) {
    s += `<g transform="rotate(${r} ${tx} ${ty})"><path d="M${tx},${ty} h22 l6,7 -6,7 h-22z" fill="#f6eedd" stroke="#8a7a5a" stroke-width="1.5"/><circle cx="${tx + 22}" cy="${ty + 7}" r="1.8" fill="#8a7a5a"/></g>`;
  }
  return s;
}

// wrapping-paper offcuts, curls of ribbon, a tape roll and a spool on the floor
function offcuts() {
  let s = '';
  const papers = [`url(#${ID}-pp-stars)`, `url(#${ID}-pp-dots)`, `url(#${ID}-pp-stripe)`, `url(#${ID}-pp-holly)`, `url(#${ID}-pp-check)`];
  const cuts = [[440, 912, 70], [520, 968, 56], [600, 940, 60], [400, 980, 50], [680, 975, 46], [560, 905, 40], [940, 960, 44], [1150, 968, 40]];
  cuts.forEach(([x, y, w], i) => {
    const h = w * R(0.4, 0.7), a = R(-30, 30);
    s += `<g transform="rotate(${f1(a)} ${x} ${y})"><path d="M${x - w / 2},${f1(y - h / 2)} l${f1(w * 0.3)},${f1(-h * 0.1)} l${f1(w * 0.7)},${f1(h * 0.2)} l${f1(-w * 0.1)},${f1(h * 0.8)} l${f1(-w * 0.9)},${f1(h * 0.1)}z" fill="${papers[i % papers.length]}" stroke="#2a1a10" stroke-width="1.5"/></g>`;
  });
  // ribbon curls
  for (const [x, y, c] of [[470, 990, GOLD], [640, 930, RED], [575, 990, '#2f5a3a'], [720, 950, GOLD], [415, 935, RED], [1040, 975, GOLD]]) {
    s += `<path d="M${x},${y} q8,-12 16,0 q8,12 16,0 q8,-12 16,0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  // gold sequins/confetti
  for (let i = 0; i < 40; i++) {
    const x = R(420, 1000), y = R(900, 995);
    if (!clearOf(x, y, 3)) continue;
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R(1.5, 3.5))}" fill="${pick(['#e6be5a', '#d4a63a', '#f3d27a', '#c8202c'])}"/>`;
  }
  // tape roll + ribbon spool
  s += `<ellipse cx="622" cy="912" rx="16" ry="9" fill="none" stroke="#cfd8e0" stroke-width="7" opacity=".8"/><ellipse cx="622" cy="912" rx="16" ry="9" fill="none" stroke="#8a96a4" stroke-width="1.2"/>`;
  s += `<ellipse cx="560" cy="958" rx="14" ry="8" fill="${RED}" stroke="${RED_D}" stroke-width="2"/><ellipse cx="560" cy="958" rx="5" ry="3" fill="#e6d2a8"/><path d="M574,958 q20,6 30,-4" stroke="${RED}" stroke-width="3" fill="none"/>`;
  return s;
}

// ---------------------------------------------------------------- fireplace
function fireplace() {
  let s = '';
  // wreath on the chimney breast
  s += `<circle cx="1105" cy="226" r="84" fill="#0c2414" opacity=".3"/>`;
  for (let i = 0; i < 46; i++) {
    const a = (Math.PI * 2 * i) / 46, r = R(62, 76);
    const x = 1105 + Math.cos(a) * r, y = 222 + Math.sin(a) * r;
    s += `<path d="M${f1(x)},${f1(y)} q${f1(R(-14, 14))},${f1(R(-14, 14))} ${f1(R(-18, 18))},${f1(R(-18, 18))}" stroke="${pick(['#2f5a3a', '#3f7a4c', '#24482e'])}" stroke-width="${f1(R(8, 12))}" stroke-linecap="round" fill="none"/>`;
  }
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * i) / 16 + 0.2, r = 70;
    s += `<circle cx="${f1(1105 + Math.cos(a) * r)}" cy="${f1(222 + Math.sin(a) * r)}" r="${i % 3 ? 4 : 7}" fill="${i % 3 ? '#c8202c' : GOLD}" stroke="${i % 3 ? RED_D : GOLD_D}" stroke-width="1.2"/>`;
  }
  s += bow(1105, 296, RED, 1.5);
  s += `<path d="M1105,138 V40" stroke="${RED}" stroke-width="5"/>`;
  // surround: cream stone pillars and lintel
  s += `<rect x="930" y="410" width="340" height="380" fill="url(#${ID}-stone)" stroke="#8a7450" stroke-width="2.5"/>`;
  s += `<rect x="930" y="410" width="340" height="96" fill="#000" opacity=".05"/>`;
  s += `<rect x="1010" y="428" width="180" height="58" rx="4" fill="none" stroke="#b8a27c" stroke-width="2.5"/><path d="M1080,456 q20,-18 40,0 q-20,18 -40,0z" fill="#d8c8a4" stroke="#b8a27c" stroke-width="2"/>`;
  s += `<rect x="944" y="512" width="44" height="270" fill="none" stroke="#b8a27c" stroke-width="2"/><rect x="1212" y="512" width="44" height="270" fill="none" stroke="#b8a27c" stroke-width="2"/>`;
  // firebox: soot-dark brick, logs, fire (ANIMATION classes on the flames and the glow)
  s += `<path d="M1002,790 V570 Q1002,520 1052,520 H1148 Q1198,520 1198,570 V790z" fill="#2a1410" stroke="#6a5438" stroke-width="3"/>`;
  s += `<g clip-path="url(#${ID}-firebox)">`;
  for (let y = 526; y < 790; y += 14) {
    const off = ((y - 526) / 14) % 2 ? 14 : 0;
    for (let x = 996 + off; x < 1200; x += 28) s += `<rect x="${x}" y="${y}" width="26" height="12" fill="#4a2018" opacity=".7"/>`;
  }
  s += `<ellipse class="${ID}-hearthglow" cx="1100" cy="740" rx="110" ry="80" fill="url(#${ID}-fireglow)"/>`;
  s += `<g class="${ID}-flame"><path d="M1040,766 Q1030,700 1060,660 Q1062,690 1076,700 Q1074,640 1104,606 Q1106,652 1124,668 Q1132,640 1128,622 Q1162,664 1160,710 Q1170,694 1168,680 Q1184,724 1160,766z" fill="url(#${ID}-fire)"/></g>`;
  s += `<g class="${ID}-flame-in"><path d="M1066,766 Q1058,724 1080,700 Q1084,720 1094,724 Q1094,684 1112,664 Q1118,700 1132,712 Q1146,736 1136,766z" fill="#fff0a0" opacity=".9"/></g>`;
  s += `<path class="${ID}-tongue" d="M1050,760 q-8,-30 6,-52 q4,24 10,30z" fill="#ffb63a" opacity=".8"/>`;
  s += `<path class="${ID}-tongue ${ID}-tongue-b" d="M1150,760 q10,-34 -2,-58 q-6,26 -12,34z" fill="#ffb63a" opacity=".8"/>`;
  s += `</g>`;
  // logs + grate
  s += `<path d="M1030,770 L1172,770 L1176,782 L1026,782z" fill="#2a2a2a"/>`;
  s += `<rect x="1028" y="752" width="110" height="22" rx="11" fill="#6a3e1c" stroke="#2e1a0a" stroke-width="2.5" transform="rotate(-6 1083 763)"/>`;
  s += `<rect x="1070" y="756" width="104" height="20" rx="10" fill="#7a4a24" stroke="#2e1a0a" stroke-width="2.5" transform="rotate(7 1122 766)"/>`;
  s += `<circle cx="1032" cy="768" r="9" fill="#c89a5a" stroke="#2e1a0a" stroke-width="2"/><circle cx="1032" cy="768" r="4" fill="none" stroke="#8a5a2a" stroke-width="1.2"/>`;
  s += `<path d="M1060,784 h80" stroke="#ff8a2a" stroke-width="3" opacity=".7"/>`;
  // hearth slab
  s += `<rect x="898" y="788" width="404" height="26" fill="#cbb894" stroke="#8a7450" stroke-width="2.5"/><rect x="898" y="788" width="404" height="5" fill="#f1e4c8" opacity=".6"/>`;
  // fire tools on the left
  s += `<g stroke="#2a2420" stroke-width="3" stroke-linecap="round" fill="none"><path d="M948,786 V650 M938,786 h20 M936,656 l12,-8 12,8"/><path d="M944,650 L930,770 M952,650 L966,768"/></g>`;
  s += `<path d="M926,770 h10 l2,14 h-14z" fill="#2a2420"/><path d="M960,770 q8,4 10,14 h-12z" fill="#2a2420"/><circle cx="948" cy="644" r="5" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/>`;
  // log basket on the right of the hearth
  s += `<path d="M1206,800 l-6,-52 h100 l-6,52z" fill="#8a6234" stroke="#4a3018" stroke-width="2.5"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${1204 + i * 16},752 l${i < 3 ? 3 : -3},46" stroke="#5a3e1e" stroke-width="2"/>`;
  s += `<path d="M1202,766 h96 M1204,782 h92" stroke="#5a3e1e" stroke-width="2"/>`;
  s += `<circle cx="1222" cy="742" r="12" fill="#c89a5a" stroke="#4a3018" stroke-width="2"/><circle cx="1278" cy="744" r="11" fill="#c89a5a" stroke="#4a3018" stroke-width="2"/><circle cx="1250" cy="734" r="10" fill="#b8864a" stroke="#4a3018" stroke-width="2"/>`;
  s += `<path d="M1222,742 m-5,0 a5,5 0 1 0 10,0 a5,5 0 1 0 -10,0 M1278,744 m-4,0 a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0" fill="none" stroke="#8a5a2a" stroke-width="1.2"/>`;
  // mantel shelf with corbels
  s += `<rect x="906" y="390" width="398" height="22" rx="3" fill="#6a3a1c" stroke="#3a1e0c" stroke-width="2.5"/><rect x="906" y="390" width="398" height="5" fill="#8a5028"/>`;
  s += `<path d="M936,412 h24 l-6,22 h-12z M1240,412 h24 l-6,22 h-12z" fill="#5a3014" stroke="#3a1e0c" stroke-width="2"/>`;
  return s;
}

// items standing on the mantel (drawn before the garland so the greenery hangs in front)
function mantelTop() {
  let s = '';
  // nutcracker
  s += `<g stroke="#2a1a10" stroke-width="1.8">
    <rect x="922" y="378" width="40" height="12" rx="2" fill="#2f5a3a"/>
    <rect x="928" y="350" width="11" height="28" fill="#1e2a4a"/><rect x="945" y="350" width="11" height="28" fill="#1e2a4a"/>
    <rect x="926" y="314" width="32" height="38" rx="3" fill="${RED}"/><path d="M942,314 v38" stroke="${GOLD}" stroke-width="3"/>
    <rect x="919" y="318" width="8" height="28" rx="3" fill="${RED}"/><rect x="957" y="318" width="8" height="28" rx="3" fill="${RED}"/>
    <rect x="930" y="290" width="24" height="24" rx="3" fill="#f2d0b0"/><rect x="930" y="306" width="24" height="9" fill="#f4f0e8"/>
    <rect x="928" y="262" width="28" height="30" rx="2" fill="#1e1a18"/><rect x="928" y="284" width="28" height="5" fill="${GOLD}"/>
  </g><circle cx="937" cy="298" r="1.8" fill="#1a1010"/><circle cx="947" cy="298" r="1.8" fill="#1a1010"/>`;
  // two brass candlesticks with tall cream candles (ANIMATED flames)
  for (const cx of [994, 1214]) {
    s += `<path d="M${cx - 12},390 h24 l-5,-7 h-14z M${cx - 3},383 h6 v-30 h-6z M${cx - 8},353 h16 v-4 h-16z" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/>`;
    s += `<rect x="${cx - 5}" y="${cx === 994 ? 300 : 306}" width="10" height="${cx === 994 ? 49 : 43}" fill="#f4ecd8" stroke="#a89870" stroke-width="1.5"/>`;
    const fy = cx === 994 ? 300 : 306;
    s += `<circle class="${ID}-halo" cx="${cx}" cy="${fy - 9}" r="15" fill="url(#${ID}-lampglow)"/>`;
    s += `<path class="${ID}-candle" d="M${cx},${fy - 18} q6,8 3,14 q-3,3 -6,0 q-3,-6 3,-14z" fill="#ffd25a" stroke="#e88a2a" stroke-width="1"/>`;
    s += `<path d="M${cx},${fy} v-4" stroke="#2a1a10" stroke-width="1.5"/>`;
  }
  // christmas cards standing in a row
  const cards = [[1046, 352, '#2f5a3a'], [1076, 346, CREAM], [1136, 350, RED], [1166, 356, '#23395e']];
  for (const [x, y, c] of cards) {
    s += `<path d="M${x},390 L${x + 4},${y} L${x + 24},${y + 4} L${x + 26},390z" fill="${c}" stroke="#3a2a1a" stroke-width="1.5"/>`;
    s += `<path d="M${x + 14},${y + 12} l4,10 h-8z" fill="${c === CREAM ? '#3f7a4c' : '#f1e4c8'}" opacity=".9"/>`;
  }
  // wooden reindeer
  s += `<g fill="#b07a40" stroke="#5a3a18" stroke-width="1.5"><rect x="1244" y="356" width="32" height="14" rx="5"/><path d="M1248,370 v20 M1254,370 v20 M1266,370 v20 M1272,370 v20" stroke-width="3.5"/><path d="M1272,358 l8,-18 h10 l-4,10z"/><path d="M1284,340 l-6,-12 M1287,340 l8,-12 M1281,332 l-6,-2 M1291,332 l6,-2" fill="none" stroke-width="2.2"/><path d="M1246,358 l-6,-4" stroke-width="2.5"/></g>`;
  return s;
}

// pine garland swagged across the mantel front, plus the stockings hanging from it
function garland() {
  let s = '';
  // stockings (behind the garland greenery)
  const st = [[968, RED, CREAM, 'knit'], [1054, '#2f5a3a', CREAM, ''], [1150, CREAM, RED, 'stripe'], [1232, RED, CREAM, '']];
  for (const [x, c, cuff, pat] of st) {
    const fill = pat === 'knit' ? `url(#${ID}-knit)` : pat === 'stripe' ? `url(#${ID}-pp-stripe)` : c;
    s += `<path d="M${x},404 v8" stroke="${GOLD_D}" stroke-width="2"/>`;
    s += `<path d="M${x - 16},420 V492 Q${x - 16},512 ${x + 4},514 H${x + 22} Q${x + 34},512 ${x + 34},500 Q${x + 34},490 ${x + 20},488 H${x + 14} V420z" fill="${fill}" stroke="#2a1a10" stroke-width="2"/>`;
    s += `<path d="M${x - 16},500 q10,14 30,14" stroke="#000" stroke-width="3" opacity=".15" fill="none"/>`;
    s += `<rect x="${x - 19}" y="412" width="36" height="16" rx="3" fill="${cuff}" stroke="#2a1a10" stroke-width="2"/>`;
    s += `<path d="M${x + 20},512 q12,-2 13,-12" stroke="${cuff}" stroke-width="5" fill="none"/>`;
  }
  // garland: dense pine tufts along three swags, with berries and small gold baubles
  const pts = [[902, 396], [1004, 428], [1104, 398], [1204, 428], [1306, 396]];
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * 18 * (y1 < y0 ? 1 : 0.4) + (k % 2 ? 0 : 0);
      for (let j = 0; j < 2; j++) {
        s += `<path d="M${f1(x)},${f1(y)} q${f1(R(-10, 10))},${f1(R(-8, 8))} ${f1(R(-14, 14))},${f1(R(-6, 12))}" stroke="${pick(['#2f5a3a', '#3f7a4c', '#24482e', '#4f8a58'])}" stroke-width="${f1(R(5, 8))}" stroke-linecap="round" fill="none"/>`;
      }
      if (i % 4 === 2 && clearOf(x, y, 4)) s += `<circle cx="${f1(x + R(-6, 6))}" cy="${f1(y + R(-2, 6))}" r="3.2" fill="#c8202c" stroke="${RED_D}" stroke-width="1"/>`;
      if (i % 9 === 4 && clearOf(x, y, 6)) s += bauble(x, y + 9, 5.5, pick([GOLD, RED, CREAM]));
    }
  }
  return s;
}

// ---------------------------------------------------------------- sofa
function sofa() {
  let s = '';
  s += `<ellipse cx="226" cy="834" rx="240" ry="16" fill="#000" opacity=".3"/>`;
  // back
  s += `<path d="M20,712 V610 Q20,584 50,584 H400 Q430,584 430,610 V712z" fill="url(#${ID}-sofa)" stroke="#8a7450" stroke-width="2.5"/>`;
  s += `<path d="M120,590 V700 M225,588 V700 M330,590 V700" stroke="#b8a27c" stroke-width="2"/>`;
  for (const bx of [70, 172, 278, 380]) s += `<circle cx="${bx}" cy="640" r="2.5" fill="#a89070"/>`;
  // cushions leaning on the back
  s += `<path d="M64,700 Q54,640 74,612 Q120,600 166,616 Q176,660 162,702z" fill="url(#${ID}-tartan)" stroke="#4a0a10" stroke-width="2.5"/>`;
  s += `<path d="M168,702 Q160,646 178,618 Q218,606 256,620 Q264,660 254,704z" fill="#2f5a3a" stroke="${PINE_D}" stroke-width="2.5"/>`;
  s += `<path d="M190,640 l20,-12 20,12 -20,12z M196,664 l14,-8 14,8 -14,8z" fill="none" stroke="#d4a63a" stroke-width="2"/>`;
  s += `<path d="M330,704 Q322,650 336,620 Q370,610 398,626 Q404,664 396,706z" fill="#d4a63a" stroke="${GOLD_D}" stroke-width="2.5"/>`;
  s += `<path d="M342,640 q24,-10 46,4 M340,662 q26,-8 50,4 M342,684 q24,-6 48,4" stroke="#b8862a" stroke-width="2" fill="none"/>`;
  // seat cushions
  s += `<path d="M66,700 H226 V744 H62z" fill="#efe2c6" stroke="#8a7450" stroke-width="2.5"/><path d="M226,700 H386 L390,744 H226z" fill="#ebdcbe" stroke="#8a7450" stroke-width="2.5"/>`;
  s += `<path d="M70,704 H222 M230,704 H382" stroke="#fff8e8" stroke-width="2" opacity=".7"/>`;
  // base + legs
  s += `<rect x="14" y="742" width="422" height="70" rx="6" fill="#d9c8a4" stroke="#8a7450" stroke-width="2.5"/>`;
  s += `<path d="M20,790 H430" stroke="#b8a27c" stroke-width="2" stroke-dasharray="4 4"/>`;
  s += `<path d="M36,812 l4,18 h8 l2,-18z M400,812 l4,18 h8 l2,-18z" fill="#4a2810"/>`;
  // arms (rolled)
  s += `<path d="M0,820 V668 Q0,640 30,640 Q66,640 66,668 V820z" fill="#e6d6b4" stroke="#8a7450" stroke-width="2.5"/><ellipse cx="33" cy="660" rx="30" ry="18" fill="#efe2c6" stroke="#8a7450" stroke-width="2"/>`;
  s += `<path d="M384,820 V668 Q384,640 414,640 Q450,640 450,668 V820z" fill="#e6d6b4" stroke="#8a7450" stroke-width="2.5"/><ellipse cx="417" cy="660" rx="30" ry="18" fill="#efe2c6" stroke="#8a7450" stroke-width="2"/>`;
  // knitted red throw over the left arm and down the side
  s += `<path d="M-4,622 Q40,604 92,618 Q96,660 86,700 Q100,760 84,830 H-4z" fill="url(#${ID}-knit)" stroke="#5e0f16" stroke-width="2.5"/>`;
  s += `<path d="M2,680 Q44,672 88,686 M2,708 Q44,700 92,714" stroke="#efe3c8" stroke-width="4" fill="none"/><path d="M6,694 l8,-6 8,6 8,-6 8,6 8,-6 8,6 8,-6 8,6 8,-6" stroke="#efe3c8" stroke-width="2" fill="none"/>`;
  for (let x = 4; x < 86; x += 7) s += `<path d="M${x},830 v12" stroke="#a8232e" stroke-width="3" stroke-linecap="round"/>`;
  // sweets and a stray domino tile on the seat (decoys for the die)
  for (const [x, y, c] of [[104, 724, '#c8202c'], [132, 734, GOLD], [214, 728, '#2f6a40'], [246, 736, '#f1e4c8'], [92, 738, '#f1e4c8']]) {
    if (!clearOf(x, y, 2)) continue;
    s += `<path d="M${x - 11},${y - 4} l5,4 -5,4z M${x + 11},${y - 4} l-5,4 5,4z" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1"/><ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1.5"/><path d="M${x - 3},${y - 2} q3,-2 6,0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>`;
  }
  s += `<g transform="rotate(14 150 738)"><rect x="140" y="730" width="22" height="12" rx="2" fill="#f6f1e6" stroke="#5a524a" stroke-width="1.5"/><path d="M151,731 v10" stroke="#5a524a" stroke-width="1"/><circle cx="145" cy="736" r="1.5" fill="#1e1a16"/><circle cx="156" cy="734" r="1.5" fill="#1e1a16"/><circle cx="157" cy="739" r="1.5" fill="#1e1a16"/></g>`;
  // a paperback left on the seat
  s += `<g transform="rotate(-8 304 736)"><rect x="276" y="726" width="54" height="12" rx="2" fill="#23395e" stroke="#101a30" stroke-width="1.5"/><rect x="278" y="728" width="50" height="4" fill="#f1e4c8"/></g>`;
  return s;
}

// ---------------------------------------------------------------- board game on the floor
function boardGame() {
  let s = '';
  // board (perspective quad)
  s += `<path d="M70,878 L318,866 L340,962 L52,976z" fill="#2a4a6a" stroke="#14283c" stroke-width="2.5"/>`;
  s += `<path d="M82,884 L308,873 L326,954 L66,966z" fill="#f1e4c8"/>`;
  // a spiral of coloured squares
  const cols = ['#c8202c', '#e6be5a', '#3f8a4a', '#6ab8ff', '#f1e4c8'];
  for (let i = 0; i < 34; i++) {
    const a = i * 0.42, r = 12 + i * 2.7;
    const x = 196 + Math.cos(a) * r * 1.35, y = 920 + Math.sin(a) * r * 0.42;
    s += `<rect x="${f1(x - 6)}" y="${f1(y - 4)}" width="12" height="8" fill="${cols[i % 5]}" stroke="#3a2a1a" stroke-width="1"/>`;
  }
  s += `<circle cx="196" cy="920" r="9" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1.5"/>`;
  // pawns (cones)
  for (const [x, y, c] of [[118, 902, '#c8202c'], [278, 940, '#3f8a4a'], [254, 892, '#2a5aa8'], [96, 950, '#e6be5a']]) {
    s += `<path d="M${x - 6},${y} L${x},${y - 18} L${x + 6},${y}z" fill="${c}" stroke="${shade(c, 0.5)}" stroke-width="1.5"/><circle cx="${x}" cy="${y - 19}" r="4.5" fill="${c}" stroke="${shade(c, 0.5)}" stroke-width="1.5"/>`;
  }
  // box lid leaning on the floor beside it
  s += `<path d="M2,912 L46,904 L60,994 L8,1000z" fill="#c8202c" stroke="#5e0f16" stroke-width="2.5"/><path d="M12,926 L40,920 L50,980 L16,984z" fill="#e6be5a" opacity=".6"/>`;
  // a mug of tea on a saucer next to the board
  s += `<ellipse cx="360" cy="942" rx="26" ry="8" fill="#efe2c4" stroke="#8a7450" stroke-width="2"/><path d="M346,940 v-24 h28 v24 q-14,6 -28,0z" fill="#2f5a3a" stroke="${PINE_D}" stroke-width="2"/><path d="M374,922 q10,0 8,8 q-2,6 -8,4" stroke="#2f5a3a" stroke-width="4" fill="none"/><ellipse cx="360" cy="916" rx="14" ry="3.5" fill="#8a4a1c"/>`;
  return s;
}

// ---------------------------------------------------------------- dog
function dog() {
  let s = '';
  s += `<ellipse cx="1104" cy="906" rx="124" ry="30" fill="#000" opacity=".3"/>`;
  s += `<ellipse cx="1104" cy="892" rx="118" ry="36" fill="url(#${ID}-tartan)" stroke="#4a0a10" stroke-width="2.5"/>`;
  s += `<ellipse cx="1104" cy="886" rx="96" ry="24" fill="#5a0e16" opacity=".55"/>`;
  // body (ANIMATED: breathing)
  s += `<g class="${ID}-dogbody">`;
  s += `<path d="M1030,890 Q1022,846 1072,836 Q1130,826 1172,846 Q1204,862 1190,892 Q1150,906 1090,904 Q1040,904 1030,890z" fill="#c8884a" stroke="#6a3e18" stroke-width="2.5"/>`;
  s += `<path d="M1080,846 Q1124,836 1160,852" stroke="#e0a868" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M1120,870 q20,-6 36,6" stroke="#8a5424" stroke-width="2" fill="none"/>`;
  s += `</g>`;
  // tail curling round the front
  s += `<path d="M1184,880 Q1204,898 1184,910 Q1162,918 1138,913" stroke="#c8884a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M1184,880 Q1204,898 1184,910 Q1162,918 1138,913" stroke="#6a3e18" stroke-width="1.5" fill="none" opacity=".6"/>`;
  // front paws + head resting on them
  s += `<path d="M1010,904 q-8,-10 6,-14 h40 q10,6 0,14z" fill="#d8985a" stroke="#6a3e18" stroke-width="2"/>`;
  s += `<path d="M996,884 Q990,856 1018,848 Q1048,842 1062,864 Q1070,888 1048,898 Q1018,906 996,884z" fill="#c8884a" stroke="#6a3e18" stroke-width="2.5"/>`;
  s += `<path d="M984,886 q-8,-2 -8,6 q2,8 12,6z" fill="#e0a868" stroke="#6a3e18" stroke-width="2"/><ellipse cx="980" cy="888" rx="5" ry="4" fill="#2a1a10"/>`;
  s += `<path d="M1040,856 Q1066,850 1068,876 Q1064,898 1050,900 Q1050,876 1040,856z" fill="#8a5424" stroke="#4a2a10" stroke-width="2"/>`;
  s += `<path d="M1006,872 q8,6 16,0" stroke="#2a1a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M1008,850 q8,-6 18,-2" stroke="#e0a868" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // a rope toy by the bed
  s += `<path d="M1206,930 q14,-8 30,0" stroke="${RED}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M1206,930 q14,-8 30,0" stroke="#efe3c8" stroke-width="7" stroke-dasharray="4 4" fill="none"/>`;
  return s;
}

// ---------------------------------------------------------------- side table
function sideTable() {
  let s = '';
  s += `<ellipse cx="1350" cy="834" rx="50" ry="9" fill="#000" opacity=".28"/>`;
  s += `<path d="M1344,704 h12 v116 h-12z" fill="#5a3014" stroke="#3a1e0c" stroke-width="2"/><path d="M1314,830 q36,-18 72,0" stroke="#5a3014" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="1350" cy="704" rx="62" ry="15" fill="#6a3a1c" stroke="#3a1e0c" stroke-width="2.5"/><ellipse cx="1350" cy="700" rx="62" ry="15" fill="#8a5028" stroke="#3a1e0c" stroke-width="2.5"/>`;
  // lace doily
  s += `<ellipse cx="1350" cy="699" rx="48" ry="10" fill="#f6eedd" opacity=".8"/><ellipse cx="1350" cy="699" rx="48" ry="10" fill="none" stroke="#f6eedd" stroke-width="3" stroke-dasharray="2 3"/>`;
  // plate of kerstkransjes (ring cookies with almond flakes and sugar)
  s += `<ellipse cx="1320" cy="690" rx="30" ry="8.5" fill="#f4f0e8" stroke="#a89880" stroke-width="2"/><ellipse cx="1320" cy="689" rx="21" ry="5.5" fill="none" stroke="#3f7a4c" stroke-width="1.5"/>`;
  for (const [kx, ky] of [[1305, 684], [1322, 681], [1336, 686], [1312, 690]]) {
    if (!clearOf(kx, ky, -6)) continue;
    s += `<ellipse cx="${kx}" cy="${ky}" rx="8" ry="4" fill="none" stroke="#7a4a1c" stroke-width="5"/><ellipse cx="${kx}" cy="${ky}" rx="8" ry="4" fill="none" stroke="#d8a060" stroke-width="3"/><circle cx="${kx - 3}" cy="${ky - 3}" r="1" fill="#fff"/>`;
  }
  // hot chocolate: red mug with whipped cream (ANIMATED steam above it)
  s += `<path d="M1366,694 v-34 h30 v34 q-15,6 -30,0z" fill="url(#${ID}-mug)" stroke="#4a0a10" stroke-width="2"/>`;
  s += `<path d="M1396,668 q12,0 10,10 q-2,8 -10,6" stroke="#a8232e" stroke-width="5" fill="none"/>`;
  s += `<path d="M1364,662 q4,-10 10,-6 q4,-8 10,-2 q6,-6 10,2 q6,0 2,8z" fill="#fbf6ee" stroke="#c8b8a0" stroke-width="1.5"/>`;
  s += `<path d="M1372,676 l4,-6 4,6 4,-6 4,6" stroke="#f1e4c8" stroke-width="2" fill="none"/>`;
  s += `<path class="${ID}-steam" d="M1374,644 q-6,-10 0,-18 q6,-8 0,-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
  s += `<path class="${ID}-steam ${ID}-steam-b" d="M1388,646 q6,-10 0,-18 q-6,-8 0,-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`;
  // tealight in a red glass
  s += `<path d="M1398,700 v-16 h14 v16z" fill="#c8303a" fill-opacity=".7" stroke="#5e0f16" stroke-width="1.5"/>`;
  s += `<circle class="${ID}-halo ${ID}-halo-b" cx="1405" cy="678" r="10" fill="url(#${ID}-lampglow)"/>`;
  s += `<path class="${ID}-candle ${ID}-cf1" d="M1405,672 q4,5 2,9 q-2,2 -4,0 q-2,-4 2,-9z" fill="#ffd25a" stroke="#e88a2a" stroke-width="1"/>`;
  return s;
}

// ---------------------------------------------------------------- armchair
function armchair() {
  let s = '';
  s += `<ellipse cx="1500" cy="884" rx="110" ry="14" fill="#000" opacity=".3"/>`;
  // wing back
  s += `<path d="M1428,760 V560 Q1428,506 1500,500 Q1580,500 1590,560 V760z" fill="url(#${ID}-velvet)" stroke="#0e2614" stroke-width="2.5"/>`;
  for (const [bx, by] of [[1470, 560], [1510, 552], [1550, 560], [1490, 610], [1530, 610], [1470, 660], [1510, 656], [1550, 660]]) s += `<circle cx="${bx}" cy="${by}" r="3" fill="#123620"/><path d="M${bx},${by} l-12,-10 M${bx},${by} l12,-10" stroke="#123620" stroke-width="1.2" opacity=".6"/>`;
  s += `<path d="M1600,520 Q1590,520 1590,560 V760 H1600z" fill="#163a22"/>`;
  // seat
  s += `<path d="M1440,730 H1600 V770 H1436z" fill="#2f6a40" stroke="#0e2614" stroke-width="2.5"/>`;
  // tartan cushion
  s += `<path d="M1520,732 Q1510,680 1524,650 Q1564,640 1598,652 V736z" fill="url(#${ID}-tartan)" stroke="#4a0a10" stroke-width="2.5"/>`;
  // front skirt + legs
  s += `<rect x="1430" y="766" width="176" height="96" fill="#24563a" stroke="#0e2614" stroke-width="2.5"/>`;
  s += `<path d="M1432,846 H1604" stroke="${GOLD}" stroke-width="2" stroke-dasharray="3 3"/>`;
  s += `<path d="M1444,862 l2,18 h8 l2,-18z" fill="#4a2810"/>`;
  // left arm (rolled)
  s += `<path d="M1410,872 V700 Q1410,668 1442,668 Q1474,668 1474,700 V872z" fill="url(#${ID}-velvet)" stroke="#0e2614" stroke-width="2.5"/>`;
  s += `<ellipse cx="1442" cy="690" rx="30" ry="18" fill="#2f6a40" stroke="#0e2614" stroke-width="2"/><path d="M1426,690 a14,10 0 1 0 30,0" stroke="#123620" stroke-width="2" fill="none"/>`;
  // cream knitted throw draped over the arm
  s += `<path d="M1424,668 Q1470,660 1500,676 Q1506,736 1494,800 Q1470,806 1446,798 Q1452,740 1424,712z" fill="url(#${ID}-knitc)" stroke="${CREAM_D}" stroke-width="2.5"/>`;
  s += `<path d="M1440,690 Q1470,684 1498,696 M1446,770 Q1472,768 1494,776" stroke="${RED}" stroke-width="3.5" fill="none"/><path d="M1444,730 l6,-6 6,6 6,-6 6,6 6,-6 6,6 6,-6" stroke="${RED}" stroke-width="2" fill="none"/>`;
  for (let x = 1448; x < 1494; x += 6) s += `<path d="M${x},800 v10" stroke="#d8c8a4" stroke-width="2.5" stroke-linecap="round"/>`;
  return s;
}

// knitting basket, slippers and a stack of books around the armchair
function cornerFloor() {
  let s = '';
  // books stacked on the floor by the side table
  const stack = [[1300, 966, 74, 14, '#23395e'], [1306, 952, 64, 14, '#7a2430'], [1298, 938, 70, 14, '#2f5a46'], [1310, 924, 56, 13, '#c2a26a']];
  for (const [x, y, w, h, c] of stack) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="1.5"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="3" fill="#f1e4c8" opacity=".7"/>`;
  // slippers
  s += `<path d="M1402,968 q-4,-16 18,-18 h34 q14,4 10,16 q-20,8 -62,2z" fill="${RED}" stroke="${RED_D}" stroke-width="2"/><path d="M1430,952 q20,-6 32,6" fill="#f1e4c8" stroke="${CREAM_D}" stroke-width="1.5"/>`;
  s += `<path d="M1410,990 q-4,-16 18,-18 h34 q14,4 10,16 q-20,8 -62,2z" fill="${RED}" stroke="${RED_D}" stroke-width="2"/><path d="M1438,974 q20,-6 32,6" fill="#f1e4c8" stroke="${CREAM_D}" stroke-width="1.5"/>`;
  // knitting basket with yarn balls and needles
  s += `<ellipse cx="1540" cy="968" rx="62" ry="12" fill="#000" opacity=".3"/>`;
  s += `<path d="M1480,898 h124 l-10,70 h-104z" fill="#a8783e" stroke="#5a3e1e" stroke-width="2.5"/>`;
  for (let y = 910; y < 966; y += 11) s += `<path d="M1484,${y} h116" stroke="#7a5428" stroke-width="2"/>`;
  for (let x = 1492; x < 1600; x += 14) s += `<path d="M${x},900 l-1,66" stroke="#8a6234" stroke-width="1.5"/>`;
  for (const [yx, yy, yr, c] of [[1500, 892, 15, '#2f5a3a'], [1532, 886, 17, CREAM], [1576, 890, 15, '#c8202c'], [1554, 900, 12, GOLD]]) {
    if (!clearOf(yx, yy, -10)) continue;
    s += `<circle cx="${yx}" cy="${yy}" r="${yr}" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="2"/><path d="M${yx - yr * 0.7},${yy - yr * 0.3} q${yr * 0.7},${yr * 0.6} ${yr * 1.4},0 M${yx - yr * 0.6},${yy + yr * 0.3} q${yr * 0.6},-${yr * 0.6} ${yr * 1.2},0" stroke="${shade(c, 0.7)}" stroke-width="1.5" fill="none"/>`;
  }
  s += `<path d="M1520,890 L1552,840 M1528,892 L1572,848" stroke="#c8ccd4" stroke-width="3" stroke-linecap="round"/><circle cx="1552" cy="840" r="3.5" fill="${RED}"/><circle cx="1572" cy="848" r="3.5" fill="${RED}"/>`;
  return s;
}

// ---------------------------------------------------------------- hanging paper star
function hangingStar() {
  const cx = 862, cy = 150;
  let s = `<path d="M${cx},31 V${cy - 34}" stroke="#d8c8a4" stroke-width="1.5"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="48" fill="url(#${ID}-lampglow)" opacity=".7"/>`;
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 8, r = i % 2 ? 14 : 32;
    d += `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * r)},${f1(cy + Math.sin(a) * r)}`;
  }
  // ANIMATED: the star slowly turns on its thread (a horizontal squash reads as rotation)
  s += `<g class="${ID}-star"><path d="${d}z" fill="#f6e6b0" stroke="#a8864a" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<path d="M${cx},${cy - 32} L${cx},${cy + 32} M${cx - 32},${cy} L${cx + 32},${cy}" stroke="#d8b870" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="6" fill="#ffd25a"/></g>`;
  return s;
}

// ---------------------------------------------------------------- assemble
const background = `<g>
${room()}
${windowArea()}
${wallDecor()}
${hangingStar()}
${fireplace()}
${mantelTop()}
${garland()}
${sofa()}
${boardGame()}
${tree()}
${presents()}
${offcuts()}
${sideTable()}
${armchair()}
${cornerFloor()}
${dog()}
<rect x="0" y="0" width="1600" height="1000" fill="#ffb84a" opacity=".04"/>
</g>`;

// ---------------------------------------------------------------- foreground
// Things that sit IN FRONT of hidden objects: pine tufts on the tree, the rim of the nut bowl,
// the curtain hem, a card on the mantel, the rim of the knitting basket, a wrapping offcut and
// the armchair cushion. Each covers a part (never more than ~35%) of the object behind it.
// The colour the tree's gradient has at (x, y): the tier drawn last there is the one on top.
function pineAt(x, y) {
  const top = TIERS.find(([t, b, hw]) => y >= t && y <= b && Math.abs(x - TX) <= (hw * (y - t)) / (b - t));
  const t = top ? (y - top[0]) / (top[1] - top[0]) : 0.5;
  const mix = (a, b) => Math.round(a + (b - a) * t).toString(16).padStart(2, '0');
  return '#' + mix(0x3f, 0x25) + mix(0x7a, 0x50) + mix(0x4c, 0x3a);
}
function tuft(x, y, w, h) {
  // a branch tip drooping in front: same fill as the tree there, outlined only along its teeth
  let top = `M${f1(x - w)},${f1(y - h * 0.4)} Q${f1(x)},${f1(y - h * 1.3)} ${f1(x + w)},${f1(y - h * 0.4)}`;
  let teeth = `M${f1(x + w)},${f1(y - h * 0.4)}`;
  for (let i = 0; i < 3; i++) {
    const x1 = x + w - (2 * w * (i + 1)) / 3, xm = x + w - (2 * w * (i + 0.5)) / 3;
    teeth += ` Q${f1(xm)},${f1(y - h * 0.1)} ${f1(x1)},${f1(y + h * (i === 1 ? 0.55 : 0.35))}`;
  }
  let s = `<path d="${top}${teeth.replace(/^M[^ ]+/, '')}z" fill="${pineAt(x, y)}"/>`;
  s += `<path d="${teeth}" stroke="${PINE_D}" stroke-width="2" fill="none" stroke-linejoin="round"/>`;
  for (let i = 0; i < 2; i++) {
    const nx = x - w * 0.35 + i * w * 0.7, ny = y - h * 0.2;
    s += `<path d="M${f1(nx - 3.5)},${f1(ny - 3)} L${f1(nx)},${f1(ny)} L${f1(nx + 3.5)},${f1(ny - 3)}" stroke="${i ? '#1d3d27' : '#4f8a58'}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>`;
  }
  return s;
}
const foreground = `<g>
${tuft(580, 444, 13, 10)}
${tuft(772, 304, 14, 10)}
${tuft(546, 708, 13, 7)}
<path d="M82,472 Q86,490 114,491 Q142,490 146,472 Q114,481 82,472z" fill="#7a4a24" stroke="#3a200c" stroke-width="2"/>
<path d="M92,480 Q114,488 136,480" stroke="#a0683a" stroke-width="2" fill="none"/>
<g clip-path="url(#${ID}-curtlow)"><path d="M436,92 H356 Q352,210 364,300 Q340,330 348,346 Q390,420 378,560 H438 Q446,330 436,92z" fill="url(#${ID}-velvet)" stroke="#0e2614" stroke-width="2.5"/>
<path d="M410,360 Q414,460 408,556 M396,350 Q398,460 394,556" stroke="#123620" stroke-width="3" fill="none" opacity=".7"/></g>
<path d="M1122,392 L1127,360 L1147,365 L1149,392z" fill="${CREAM}" stroke="#3a2a1a" stroke-width="1.5"/>
<path d="M1131,372 l6,1 -3,8z" fill="${RED}"/><path d="M1133,385 h10" stroke="#3f7a4c" stroke-width="2"/>
<path d="M1478,904 h128 l-1,8 h-126z" fill="#a8783e" stroke="#5a3e1e" stroke-width="2"/>
<path d="M1482,908 h120" stroke="#7a5428" stroke-width="1.5"/>
<g transform="rotate(-18 428 886)"><path d="M414,874 l26,-3 4,22 -28,4z" fill="url(#${ID}-pp-stars)" stroke="#2a1a10" stroke-width="1.5"/></g>
<g clip-path="url(#${ID}-cushlow)"><path d="M1520,732 Q1510,680 1524,650 Q1564,640 1598,652 V736z" fill="url(#${ID}-tartan)" stroke="#4a0a10" stroke-width="2.5"/></g>
<rect width="1600" height="1000" fill="url(#${ID}-vignette)"/>
</g>`;

// ---------------------------------------------------------------- objects list
const NAMES = {
  belletje: 'Belletje', dennenappel: 'Dennenappel', peperkoekmannetje: 'Peperkoekmannetje', zuurstok: 'Zuurstok',
  vogeltje: 'Vogeltje', sleutel: 'Sleutel', schaar: 'Schaar', bril: 'Bril', want: 'Want', munt: 'Munt', ring: 'Ring',
  potlood: 'Potlood', vingerhoed: 'Vingerhoed', dobbelsteen: 'Dobbelsteen', muis: 'Muis', eikel: 'Eikel',
  sneeuwpop: 'Sneeuwpop', envelop: 'Envelop', schaatsje: 'Schaatsje', lepel: 'Lepel',
};
const objects = Object.entries(PLACE).map(([id, list]) => {
  const [x, y, scale, rotate] = list[0];
  return {
    id, name: NAMES[id], svg: OBJ[id], x, y, scale, rotate,
    spots: list.slice(1).map(([sx, sy, ss, sr]) => ({ x: sx, y: sy, scale: ss, rotate: sr })),
  };
});

// ---------------------------------------------------------------- ambient animation
// CSS only, transform/opacity only, every selector and keyframe prefixed with the scene id.
// No animated element's box touches any spot of any object (verified by sampling the running
// animations against every spot box).
const style = `
@media (prefers-reduced-motion: no-preference) {
  .${ID}-snow { animation: ${ID}-fall 7s linear infinite; }
  .${ID}-snow1 { animation-duration: 8.5s; animation-delay: -2.1s; }
  .${ID}-snow2 { animation-duration: 6.3s; animation-delay: -4.4s; }
  .${ID}-snow3 { animation-duration: 9.2s; animation-delay: -6.0s; }
  .${ID}-snow4 { animation-duration: 7.6s; animation-delay: -1.2s; }
  .${ID}-snow5 { animation-duration: 10.4s; animation-delay: -7.7s; }

  .${ID}-tw { animation: ${ID}-twinkle 3.2s ease-in-out infinite; }
  .${ID}-tw1 { animation-duration: 4.1s; animation-delay: -1.3s; }
  .${ID}-tw2 { animation-duration: 3.7s; animation-delay: -2.6s; }
  .${ID}-tw3 { animation-duration: 5.2s; animation-delay: -0.7s; }

  .${ID}-flame, .${ID}-flame-in, .${ID}-tongue, .${ID}-candle { transform-box: fill-box; transform-origin: 50% 100%; }
  .${ID}-flame { animation: ${ID}-flicker 2.3s ease-in-out infinite; }
  .${ID}-flame-in { animation: ${ID}-flicker-in 1.7s ease-in-out -0.6s infinite; }
  .${ID}-tongue { animation: ${ID}-lick 1.4s ease-in-out -0.3s infinite; }
  .${ID}-tongue-b { animation-duration: 1.9s; animation-delay: -1.1s; }
  .${ID}-hearthglow { animation: ${ID}-glow 2.9s ease-in-out -1s infinite; }

  .${ID}-candle { animation: ${ID}-candle 1.9s ease-in-out infinite; }
  .${ID}-cf1 { animation-duration: 2.4s; animation-delay: -0.9s; }
  .${ID}-halo { transform-box: fill-box; transform-origin: center; animation: ${ID}-halo 2.7s ease-in-out infinite; }
  .${ID}-halo-b { animation-duration: 3.3s; animation-delay: -1.4s; }

  .${ID}-steam { animation: ${ID}-steam 4s ease-out infinite; }
  .${ID}-steam-b { animation-delay: -2s; }

  .${ID}-dogbody { transform-box: fill-box; transform-origin: 50% 100%; animation: ${ID}-breathe 4.4s ease-in-out infinite; }

  .${ID}-star { transform-box: fill-box; transform-origin: center; animation: ${ID}-turn 14s ease-in-out infinite; }
}
@keyframes ${ID}-fall {
  0% { transform: translate(0, 0); opacity: 0; }
  15% { opacity: 1; }
  80% { opacity: .9; }
  100% { transform: translate(10px, 76px); opacity: 0; }
}
@keyframes ${ID}-twinkle {
  0%, 100% { opacity: .5; }
  40% { opacity: .1; }
  65% { opacity: .75; }
}
@keyframes ${ID}-flicker {
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  20% { transform: scale(1.02, 1.07) skewX(-2deg); }
  45% { transform: scale(0.98, 0.95) skewX(1.5deg); }
  70% { transform: scale(1.01, 1.05) skewX(2.5deg); }
  85% { transform: scale(0.99, 0.97) skewX(-1deg); }
}
@keyframes ${ID}-flicker-in {
  0%, 100% { transform: scale(1, 1) skewX(0deg); opacity: .9; }
  30% { transform: scale(0.96, 1.1) skewX(3deg); opacity: 1; }
  60% { transform: scale(1.03, 0.92) skewX(-2deg); opacity: .8; }
  80% { transform: scale(1, 1.06) skewX(1deg); opacity: .95; }
}
@keyframes ${ID}-lick {
  0%, 100% { transform: scale(0.9, 0.7); opacity: .35; }
  40% { transform: scale(1, 1.15) skewX(-4deg); opacity: .9; }
  65% { transform: scale(0.95, 0.95) skewX(3deg); opacity: .65; }
}
@keyframes ${ID}-glow {
  0%, 100% { opacity: .55; }
  35% { opacity: .9; }
  60% { opacity: .65; }
  80% { opacity: .82; }
}
@keyframes ${ID}-candle {
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  25% { transform: scale(0.94, 1.12) skewX(-4deg); }
  50% { transform: scale(1.04, 0.94) skewX(2deg); }
  75% { transform: scale(0.97, 1.06) skewX(4deg); }
}
@keyframes ${ID}-halo {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: .7; }
}
@keyframes ${ID}-steam {
  0% { transform: translate(0, 4px); opacity: 0; }
  35% { opacity: .6; }
  100% { transform: translate(2px, -14px); opacity: 0; }
}
@keyframes ${ID}-breathe {
  0%, 100% { transform: scale(1, 1); }
  45% { transform: scale(1.012, 1.04); }
}
@keyframes ${ID}-turn {
  0%, 100% { transform: scaleX(1); }
  50% { transform: scaleX(-1); }
}
`;

export default {
  id: ID,
  title: 'De Kerstkamer',
  subtitle: 'Kerstavond, de boom staat te glinsteren…',
  thumbColor: '#a8232e',
  since: '2026-12-23',
  width: 1600,
  height: 1000,
  defs,
  style,
  background,
  foreground,
  objects,
  // Pip the magpie (round 3): where he may perch, one spot per round.
  secret: { spots: [
    { x: 560, y: 531, scale: 0.52, rotate: 0, flip: false },
    { x: 330, y: 51, scale: 0.55, rotate: 0, flip: true },
    { x: 1148, y: 246, scale: 0.54, rotate: 0, flip: true },
  ] },
};
