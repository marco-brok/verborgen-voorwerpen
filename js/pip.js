// Pip the magpie and the story portraits. DATA ONLY — SVG strings, no DOM, no defs, no ids.
//
// PIP_SVG is drawn around the origin, inside x -40..40, y -34..34, side view facing right,
// with his feet at the bottom (y ≈ 34 is what he perches on).
export const PIP_SVG = `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M-6 4 L-34 -7 Q-40 -8 -39.5 -2 Q-39 3 -33 6 L-6 19 Z" fill="#14202e" stroke="#090d14" stroke-width="2"/>
<path d="M-8 9 L-37 -4 Q-37 1 -31 4.5 L-8 15 Z" fill="#1f7f86"/>
<path d="M-18 8 L-37 -0.5 Q-35 3 -30 5 L-18 11 Z" fill="#3a63b0"/>
<path d="M-2 20 L-4 32 M9 19 L10 32" fill="none" stroke="#4a4f5c" stroke-width="2.6"/>
<path d="M-9 33 L-4 31 L3 33 M5 33 L10 31 L17 33" fill="none" stroke="#4a4f5c" stroke-width="2.4"/>
<path d="M8 -20 C18 -32 33 -25 30 -10 C31 4 24 20 6 22 C-9 23 -18 14 -15 5 C-10 -6 2 -9 8 -20 Z" fill="#171b26" stroke="#090d14" stroke-width="2.2"/>
<path d="M29 -3 C30 10 21 21 6 21.5 C-2 22 -8 19 -11 15 C2 15 17 11 22 -4 C25 -6 28 -6 29 -3 Z" fill="#fbf8f0"/>
<path d="M27 6 C23 16 14 21 5 21 C14 17 22 12 27 6 Z" fill="#d9dfe8"/>
<path d="M11 -5 C16 3 8 13 -5 14 C-13 14 -20 9 -28 3 C-18 2 -12 -5 -1 -7 C4 -9 9 -8 11 -5 Z" fill="#1b2b45" stroke="#090d14" stroke-width="2"/>
<path d="M9 -4 C12 1 6 6 -1 6 C-6 5 -6 -1 0 -5 C3 -7 7 -7 9 -4 Z" fill="#fbf8f0"/>
<path d="M-4 9 C-10 12 -17 8 -24 4 C-17 4 -13 3 -10 1 C-8 5 -6 7 -4 9 Z" fill="#2491a0"/>
<path d="M4 9 C-1 12 -7 13 -13 11 C-6 10 -2 9 1 7 Z" fill="#4673c4"/>
<path d="M9 -21 C11 -27 17 -30 23 -27" fill="none" stroke="#3f74b8" stroke-width="2.6"/>
<path d="M28 -19 Q36 -18 39.5 -11 Q34 -11 28 -9 Z" fill="#3b404e" stroke="#090d14" stroke-width="1.8"/>
<path d="M29 -13 Q33 -12.5 37 -12" fill="none" stroke="#090d14" stroke-width="1.2"/>
<circle cx="21" cy="-16" r="5.6" fill="#fff" stroke="#090d14" stroke-width="1.4"/>
<circle cx="22.4" cy="-15.6" r="3.5" fill="#10131a"/>
<circle cx="23.8" cy="-17.2" r="1.4" fill="#fff"/>
<path d="M15.5 -22.5 Q21 -26 26.5 -22" fill="none" stroke="#7fa8d8" stroke-width="1.6"/>
<ellipse cx="20" cy="-7.5" rx="3.2" ry="1.9" fill="#e8766a" opacity=".75"/>
</g>`;

// ---- portraits (viewBox 0 0 200 200) ----

// Round backdrop, and shoulders whose lower edge follows that circle (so no clipPath is needed).
export const disc = (fill, ring) => `<circle cx="100" cy="100" r="96" fill="${fill}" stroke="${ring}" stroke-width="5"/>`;
export const bust = (fill, stroke) => `<path d="M34 169 C40 144 66 132 100 132 C134 132 160 144 166 169 A95 95 0 0 1 34 169 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
export const neck = (skin, shade) => `<path d="M85 112 L85 138 Q100 150 115 138 L115 112 Z" fill="${skin}"/><path d="M85 122 Q100 136 115 122 L115 114 L85 114 Z" fill="${shade}"/>`;
export const head = (skin, stroke) => `<ellipse cx="56" cy="92" rx="8" ry="11" fill="${skin}" stroke="${stroke}" stroke-width="2.5"/><ellipse cx="144" cy="92" rx="8" ry="11" fill="${skin}" stroke="${stroke}" stroke-width="2.5"/><path d="M58 80 C58 48 77 38 100 38 C123 38 142 48 142 80 C142 112 124 130 100 130 C76 130 58 112 58 80 Z" fill="${skin}" stroke="${stroke}" stroke-width="2.5"/>`;
export const eyes = (c, y = 86) => `<ellipse cx="82" cy="${y}" rx="4.6" ry="5.6" fill="${c}"/><ellipse cx="118" cy="${y}" rx="4.6" ry="5.6" fill="${c}"/><circle cx="83.8" cy="${y - 2}" r="1.7" fill="#fff"/><circle cx="119.8" cy="${y - 2}" r="1.7" fill="#fff"/>`;
export const blush = (c) => `<ellipse cx="72" cy="101" rx="8" ry="5" fill="${c}" opacity=".55"/><ellipse cx="128" cy="101" rx="8" ry="5" fill="${c}" opacity=".55"/>`;
export const line = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const shape = (d, fill, stroke = 'none', w = 2.5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const oma = disc('#f6c9a0', '#dc9a68')
  // bun behind the head
  + `<circle cx="100" cy="37" r="21" fill="#d9d8de" stroke="#9d9aa8" stroke-width="2.5"/>` + line('M87 34 Q100 24 113 34 M90 45 Q102 37 115 43', '#b4b2bf', 2.5)
  + line('M112 22 L130 14', '#8a5a34', 4) + dot(131, 13, 5, '#d9534f')
  + bust('#8c5a86', '#64395f') + neck('#f3c9a8', '#e2ae8c')
  + shape('M80 134 Q90 150 100 148 Q110 150 120 134 Q112 142 100 140 Q88 142 80 134 Z', '#fff6e8', '#c9b89a')
  + dot(100, 156, 8, '#e8b64a') + dot(100, 156, 4, '#c8453c') + line('M100 166 L100 190', '#64395f')
  + head('#f7d3b4', '#c98f6c')
  + shape('M57 92 C50 52 72 33 100 33 C128 33 150 52 143 92 C138 74 136 66 128 62 C112 68 92 66 84 54 C78 66 68 70 62 74 C60 80 58 86 57 92 Z', '#e4e3e9', '#9d9aa8')
  + line('M70 58 Q80 48 90 46 M106 44 Q124 48 134 62', '#c2c0cc', 2.5)
  + line('M73 75 Q82 70 91 75 M109 75 Q118 70 127 75', '#9d9aa8')
  + eyes('#4a3428')
  + `<circle cx="82" cy="87" r="14" fill="#fff" fill-opacity=".14" stroke="#b5862f" stroke-width="3"/><circle cx="118" cy="87" r="14" fill="#fff" fill-opacity=".14" stroke="#b5862f" stroke-width="3"/>`
  + line('M96 85 Q100 82 104 85 M68 85 L58 87 M132 85 L142 87', '#b5862f')
  + line('M99 93 Q95 102 102 103', '#c98f6c', 2.5)
  + blush('#ec8177')
  + shape('M84 110 Q100 126 116 110 Q100 116 84 110 Z', '#a8463f', '#a8463f')
  + line('M68 92 L63 90 M132 92 L137 90', '#d29a78', 2)
  + dot(56, 104, 4, '#fdf3e3') + dot(144, 104, 4, '#fdf3e3');

// While her glasses are lost: the same drawing up to her eyes and from her nose on, and in between she peers.
const omazonder = oma.slice(0, oma.indexOf(eyes('#4a3428')))
  + `<ellipse cx="82" cy="87" rx="4.6" ry="4" fill="#4a3428"/><ellipse cx="118" cy="87" rx="4.6" ry="4" fill="#4a3428"/>` + dot(83.7, 85.8, 1.5, '#fff') + dot(119.7, 85.8, 1.5, '#fff')
  + line('M74 86 Q82 80 90 84 M126 86 Q118 80 110 84', '#a97558', 2.5) + line('M76 93 Q82 95 88 92.5 M124 93 Q118 95 112 92.5 M69 88 L64 85.5 M131 88 L136 85.5', '#d29a78', 2)
  + oma.slice(oma.indexOf('<path d="M99 93'));

const pip = disc('#a8d8e8', '#6aa9c4')
  + `<circle cx="150" cy="52" r="20" fill="#fde9a6"/>`
  + shape('M20 164 Q96 152 186 160 L184 172 Q96 168 26 178 Z', '#9a6a43', '#6d4527')
  + shape('M46 160 Q28 140 22 160 Q34 172 46 160 Z', '#7ba85a', '#557d3c')
  // body and tail
  + shape('M76 116 L26 90 Q12 86 14 100 Q18 112 32 122 L76 156 Z', '#14202e', '#090d14', 3) + shape('M72 126 L20 96 Q22 108 36 118 L72 144 Z', '#1f7f86') + shape('M52 116 L21 100 Q24 108 34 115 L52 128 Z', '#3a63b0')
  + shape('M80 80 C60 100 50 130 66 150 C80 168 130 170 148 146 C162 124 160 96 150 76 Z', '#171b26', '#090d14', 3.5)
  + shape('M150 100 C162 130 148 160 108 162 C90 162 78 156 72 148 C104 148 134 132 140 100 Z', '#fbf8f0')
  + shape('M94 108 C114 122 100 148 74 150 C60 152 48 150 36 148 C54 136 62 114 76 108 C82 104 90 104 94 108 Z', '#1b2b45', '#090d14', 3)
  + shape('M92 112 C98 122 88 132 74 132 C64 130 66 118 76 112 C82 108 88 108 92 112 Z', '#fbf8f0')
  + shape('M72 138 Q56 146 42 147 Q58 138 62 130 Z', '#2491a0') + shape('M90 139 Q80 148 66 149 Q80 142 84 136 Z', '#4673c4')
  // head
  + `<circle cx="116" cy="76" r="47" fill="#171b26" stroke="#090d14" stroke-width="3.5"/>`
  + line('M80 62 Q90 36 120 36', '#3f74b8', 6) + line('M84 76 Q84 62 90 54', '#2491a0', 4)
  + shape('M155 62 Q180 64 190 86 Q170 86 154 96 Z', '#3b404e', '#090d14', 3) + line('M157 82 Q172 80 185 83', '#090d14', 2)
  + `<circle cx="132" cy="68" r="19" fill="#fff" stroke="#090d14" stroke-width="3"/>` + dot(136, 70, 12, '#10131a') + dot(141, 64, 5, '#fff') + dot(132, 76, 2.2, '#fff')
  + line('M112 48 Q130 36 152 48', '#7fa8d8', 4)
  + `<ellipse cx="129" cy="98" rx="10" ry="6" fill="#e8766a" opacity=".75"/>`
  // his treasure
  + `<circle cx="181" cy="96" r="10" fill="none" stroke="#e8b63a" stroke-width="5"/>` + dot(181, 107, 4.5, '#8fe0f0') + line('M172 87 Q181 85 188 88', '#3b404e', 5);

const professor = disc('#8fc4b7', '#579587')
  + bust('#8a6a4a', '#5e452d') + neck('#efc5a3', '#dba783')
  + shape('M80 134 L100 168 L120 134 Q100 146 80 134 Z', '#fbf8f0', '#c9c2b2')
  + line('M80 134 L92 176 M120 134 L108 176', '#5e452d')
  + shape('M100 146 L80 138 L82 158 Z', '#3f7d5a', '#27543b') + shape('M100 146 L120 138 L118 158 Z', '#3f7d5a', '#27543b') + dot(100, 147, 5, '#27543b')
  + head('#f4cdae', '#c28a68')
  // wild white side tufts, bald crown
  + shape('M62 92 Q44 94 40 82 Q48 80 46 74 Q36 70 40 58 Q50 62 50 54 Q46 42 60 40 Q62 48 72 46 Q62 60 62 92 Z', '#f4f3f6', '#a5a3b0')
  + shape('M138 92 Q156 94 160 82 Q152 80 154 74 Q164 70 160 58 Q150 62 150 54 Q154 42 140 40 Q138 48 128 46 Q138 60 138 92 Z', '#f4f3f6', '#a5a3b0')
  + line('M96 40 Q94 26 104 24 M104 40 Q106 30 116 30', '#a5a3b0', 3) + line('M82 50 Q94 44 104 46', '#fff', 3)
  + line('M86 62 Q100 58 114 62', '#d3a282', 2)
  + shape('M68 72 Q80 62 94 72 Q80 70 68 72 Z', '#f4f3f6', '#a5a3b0') + shape('M106 72 Q120 62 132 72 Q120 70 106 72 Z', '#f4f3f6', '#a5a3b0')
  + eyes('#33434f', 85)
  + `<rect x="67" y="75" width="29" height="22" rx="7" fill="#fff" fill-opacity=".16" stroke="#3b3b46" stroke-width="3"/><rect x="104" y="75" width="29" height="22" rx="7" fill="#fff" fill-opacity=".16" stroke="#3b3b46" stroke-width="3"/>`
  + line('M96 83 Q100 80 104 83 M67 83 L58 86 M133 83 L142 86', '#3b3b46')
  + blush('#e88a7a')
  + `<ellipse cx="100" cy="101" rx="9" ry="10" fill="#eeb595" stroke="#c28a68" stroke-width="2.5"/>`
  + shape('M90 116 Q100 126 110 116 Z', '#8f3b36')
  + shape('M100 106 C90 102 78 104 74 114 Q66 118 62 110 Q62 124 76 123 Q90 122 100 114 Q110 122 124 123 Q138 124 138 110 Q134 118 126 114 C122 104 110 102 100 106 Z', '#f4f3f6', '#a5a3b0');

// Opa Jan is remembered: an old photograph in sepia, with the first Pip on his shoulder.
const opa = disc('#d8bd92', '#8e6c46')
  + `<circle cx="100" cy="100" r="85" fill="none" stroke="#f3e4c4" stroke-width="5"/>`
  + bust('#7d5f43', '#503a27') + neck('#e3bf94', '#c99f73')
  + shape('M82 134 L100 160 L118 134 Q100 144 82 134 Z', '#f3e4c4', '#a88a62')
  + line('M70 142 L86 182 M130 142 L114 182', '#503a27', 4) + dot(100, 170, 3.5, '#d8bd92') + dot(100, 183, 3.5, '#d8bd92')
  + head('#e8c79d', '#a87f55')
  + shape('M59 78 Q56 96 64 104 Q66 88 70 76 Z', '#b9a386', '#86704f') + shape('M141 78 Q144 96 136 104 Q134 88 130 76 Z', '#b9a386', '#86704f')
  // flat cap
  + shape('M54 68 C50 36 80 24 108 28 C136 30 154 46 148 62 Q130 58 108 62 Q80 66 54 68 Z', '#8d6e4d', '#503a27', 3)
  + shape('M56 67 Q96 54 142 60 Q152 66 146 72 Q112 62 62 78 Q52 76 56 67 Z', '#70543a', '#503a27', 3)
  + line('M72 44 Q92 34 114 36 M100 30 Q106 44 100 62', '#a88a62', 2)
  + line('M72 79 Q82 74 91 79 M109 79 Q118 74 128 79', '#7a6246', 4)
  + line('M75 89 Q82 82 89 89 M111 89 Q118 82 125 89', '#46311f', 3.5)
  + line('M70 89 L65 86 M70 93 L65 94 M130 89 L135 86 M130 93 L135 94', '#a87f55', 2)
  + blush('#c4805a')
  + line('M99 90 Q94 102 103 103', '#a87f55')
  + shape('M84 112 Q100 128 116 112 Z', '#6a3f28') + shape('M89 115 Q100 118 111 115 L109 118 Q100 121 91 118 Z', '#f3e4c4')
  + shape('M100 105 C90 103 82 108 76 115 Q90 118 100 111 Q110 118 124 115 C118 108 110 103 100 105 Z', '#cbb899', '#86704f')
  + `<g transform="translate(158 132) scale(-0.9 0.9)" stroke-linejoin="round"><path d="M-9 6 L-36 24 L-30 27 L-2 16 Z" fill="#3f2d1e"/><path d="M8 -20 C18 -32 33 -25 30 -10 C31 4 24 20 6 22 C-9 23 -18 14 -15 5 C-10 -6 2 -9 8 -20 Z" fill="#3f2d1e" stroke="#f3e4c4" stroke-width="2"/><path d="M29 -3 C30 10 21 21 6 21 C-2 22 -8 19 -11 15 C2 15 17 11 22 -4 Z" fill="#f3e4c4"/><path d="M9 -4 C12 1 6 6 -1 6 C-6 5 -6 -1 0 -5 Z" fill="#f3e4c4"/><path d="M28 -19 L40 -11 L28 -9 Z" fill="#70543a"/><circle cx="21" cy="-15" r="4.5" fill="#f3e4c4"/><circle cx="22" cy="-15" r="2.6" fill="#1f150c"/></g>`;

const koopman = disc('#f2c95c', '#c7972c')
  + bust('#3f7d5a', '#27543b') + neck('#dca57a', '#c4895e')
  + shape('M82 132 L100 166 L118 132 Q100 144 82 132 Z', '#f3ead8', '#bfae8c')
  + shape('M78 132 Q100 146 122 132 L120 144 Q100 156 80 144 Z', '#c8453c', '#8f2b25') + shape('M96 150 L86 174 L99 168 L106 176 L106 150 Z', '#c8453c', '#8f2b25')
  + line('M62 148 L58 188 M138 148 L142 188', '#e8b64a', 3)
  + head('#e8b58a', '#ad7348')
  // curly dark hair and bowler with a band
  + [[60, 66], [58, 80], [66, 56], [134, 56], [142, 66], [142, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#4b2f22" stroke="#2e1b12" stroke-width="2"/>`).join('')
  + shape('M64 56 C62 22 86 16 100 16 C118 16 138 22 136 56 Z', '#5a3b66', '#38223f', 3)
  + shape('M65 44 Q100 36 135 44 L136 54 Q100 46 64 54 Z', '#e8a13a')
  + `<ellipse cx="100" cy="56" rx="54" ry="9" fill="#5a3b66" stroke="#38223f" stroke-width="3"/>`
  + shape('M126 46 Q142 18 156 18 Q152 36 134 50 Z', '#2491a0', '#14606b') + line('M130 46 L150 24', '#bfe6ea', 1.5)
  + line('M72 74 Q82 68 92 75 M108 71 Q118 64 129 70', '#2e1b12', 4.5)
  + eyes('#2e1b12', 86)
  + [[74, 112], [80, 119], [89, 124], [100, 126], [111, 124], [120, 119], [126, 112], [84, 112], [116, 112]].map(([x, y]) => dot(x, y, 1.4, '#8a5c40')).join('')
  + blush('#d9685a')
  + line('M100 88 Q93 102 103 103', '#ad7348')
  + shape('M82 111 Q102 134 122 107 Q102 116 82 111 Z', '#7a2f2a', '#7a2f2a') + shape('M88 113 Q102 118 115 111 L113 115 Q102 121 91 117 Z', '#fff') + `<rect x="104" y="114" width="6" height="5" rx="1" fill="#f2c230"/>`
  + line('M100 107 Q90 104 80 108 Q72 110 72 102 M100 107 Q110 104 120 108 Q128 110 128 102', '#4b2f22', 4)
  + `<circle cx="144" cy="108" r="6" fill="none" stroke="#e8b63a" stroke-width="3"/>`;

const winkelier = disc('#d9b8e0', '#a87cb4')
  // big auburn curls behind
  + [[62, 58, 22], [138, 58, 22], [52, 86, 20], [148, 86, 20], [56, 114, 18], [144, 114, 18], [82, 40, 22], [118, 40, 22], [100, 36, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8572f" stroke="#83391c" stroke-width="2.5"/>`).join('')
  + bust('#e2726a', '#ad463f') + neck('#c98a62', '#b3754f')
  + shape('M80 134 Q100 160 120 134 Q100 142 80 134 Z', '#c98a62')
  + shape('M70 152 Q100 162 130 152 L136 184 Q100 200 64 184 Z', '#4aa3a0', '#2c7270')
  + line('M70 152 L78 137 M130 152 L122 137', '#2c7270', 4)
  // a little spinning top on her apron
  + shape('M90 169 Q100 163 110 169 L100 184 Z', '#f2c230', '#a8801a', 2) + line('M100 165 L100 158', '#a8801a') + line('M94 172 L106 172', '#c8453c', 2.5)
  + head('#d99b72', '#9c6340')
  + shape('M60 78 C58 46 78 36 100 36 C122 36 142 46 140 78 C132 66 126 58 122 52 C104 68 82 70 66 66 C63 70 61 74 60 78 Z', '#c2613a', '#83391c')
  + shape('M63 57 Q100 32 137 57 L134 66 Q100 42 66 66 Z', '#f2c230', '#b8901a') + dot(120, 49, 5, '#c8453c') + dot(129, 54, 4, '#3f7d5a')
  + line('M73 76 Q82 71 91 76 M109 76 Q118 71 127 76', '#83391c')
  + eyes('#3a2418', 87)
  + line('M75 83 L70 79 M125 83 L130 79', '#3a2418', 2.5)
  + blush('#d4584f')
  + line('M100 92 Q96 101 102 103', '#9c6340', 2.5)
  + shape('M85 111 Q100 129 115 111 Q100 115 85 111 Z', '#b73a48', '#b73a48') + line('M90 113.5 Q100 116 110 113.5', '#fff', 3)
  + `<circle cx="54" cy="108" r="7" fill="none" stroke="#f2c230" stroke-width="3.5"/><circle cx="146" cy="108" r="7" fill="none" stroke="#f2c230" stroke-width="3.5"/>`;

const conducteur = disc('#9dbbe6', '#628ac4')
  + bust('#27406e', '#152646') + neck('#f0c3a0', '#dba480')
  + shape('M80 134 L100 164 L120 134 Q100 146 80 134 Z', '#fbf8f0', '#c9c2b2')
  + shape('M95 142 L105 142 L108 166 L100 176 L92 166 Z', '#c8453c', '#8f2b25')
  + line('M80 134 L92 178 M120 134 L108 178', '#152646')
  + [[74, 162], [72, 180], [126, 162], [128, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#f2c230" stroke="#a8801a" stroke-width="1.5"/>`).join('')
  // whistle on a cord
  + line('M118 136 Q146 152 134 168', '#e8e2d0', 2) + `<rect x="126" y="166" width="16" height="9" rx="4" fill="#cfd6de" stroke="#7b8794" stroke-width="2"/>`
  + head('#f5cbaa', '#c08763')
  + shape('M59 68 Q56 90 63 98 Q65 82 71 70 Z', '#d9822f', '#a35c1a') + shape('M141 68 Q144 90 137 98 Q135 82 129 70 Z', '#d9822f', '#a35c1a')
  + shape('M58 62 C50 28 78 20 100 20 C122 20 150 28 142 62 Z', '#2f4c80', '#152646', 3)
  + shape('M58 52 Q100 44 142 52 L142 66 Q100 58 58 66 Z', '#1d3158', '#152646') + line('M59 58 Q100 50 141 58', '#f2c230', 3)
  + shape('M62 65 Q100 55 138 65 Q128 78 100 74 Q72 78 62 65 Z', '#141c2e', '#090d14') + line('M74 67 Q90 63 104 64', '#5a6b8c', 2)
  + `<circle cx="100" cy="37" r="10" fill="#f2c230" stroke="#a8801a" stroke-width="2.5"/>` + line('M94 37 L106 37 M100 33 L100 41', '#a8801a', 2)
  + line('M73 82 Q82 78 90 82 M110 82 Q118 78 127 82', '#a35c1a', 3.5)
  + eyes('#2f4a5c', 90)
  + blush('#ea8676')
  + [[70, 96], [76, 94], [124, 94], [130, 96]].map(([x, y]) => dot(x, y, 1.3, '#c8855c')).join('')
  + line('M100 92 Q95 102 103 104', '#c08763')
  + shape('M87 114 Q100 126 113 114 Z', '#8f3b36')
  + shape('M100 107 C90 103 80 107 78 117 Q90 119 100 112 Q110 119 122 117 C120 107 110 103 100 107 Z', '#e0903a', '#a35c1a');

export const PORTRAITS = { oma, pip, professor, opa, koopman, winkelier, conducteur, omazonder };
