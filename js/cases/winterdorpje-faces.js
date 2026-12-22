// The new faces of zaak 1. DATA ONLY: SVG strings (viewBox 0 0 200 200) in the style of js/pip.js, no DOM, no defs, no ids.
//
// The drawings are evidence. Harm and juf Noor are the guard and the teacher in js/scenes/museum.js, so their hair and
// clothes are the ones drawn there. The green bow tie is a clue: nobody here wears green, and Saar has none behind her either.
import { PORTRAITS, disc, bust, neck, head, eyes, blush, line, shape, dot } from '../pip.js';

const round = (x, y, r, fill, stroke, w = 2.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;

const harm = disc('#cf857b', '#97504a')
  // the closed uniform of the museum: a brass line, and the buttons on one side of it
  + bust('#35485e', '#1c2836')
  + line('M100 160 L100 193', '#c9a24a', 3.5) + [[117, 167], [116, 182]].map(([x, y]) => round(x, y, 5, '#f2c230', '#a8801a', 1.5)).join('')
  + line('M48 154 Q56 146 66 141 M152 154 Q144 146 134 141', '#c9a24a', 4)
  + `<rect x="64" y="161" width="21" height="13" rx="3" fill="#f2c230" stroke="#a8801a" stroke-width="2"/>` + line('M69 167.5 L80 167.5', '#a8801a', 2)
  + neck('#dfa981', '#c68d67')
  + shape('M75 133 Q100 150 125 133 L127 147 Q100 167 73 147 Z', '#40566f', '#1c2836')
  + head('#efbf9a', '#a9714c')
  // short hair that lies flat, except where he leaned on it
  + shape('M57 88 C48 52 60 31 88 29 L118 29 C126 29 133 31 138 35 Q146 31 151 22 Q155 33 149 41 Q156 41 162 36 Q160 49 148 53 Q149 70 143 88 Q140 66 126 55 Q96 48 72 60 Q61 68 57 88 Z', '#c2bfbd', '#68645f')
  + line('M68 50 Q82 39 106 40 M64 60 Q72 51 84 47 M124 40 Q135 44 139 55', '#9a9693', 2.5)
  + shape('M68 74 Q79 60 94 70 Q81 69 68 74 Z', '#c2bfbd', '#68645f') + shape('M107 74 Q121 65 133 76 Q120 73 107 74 Z', '#c2bfbd', '#68645f')
  + eyes('#3b3432', 86)
  // lids: one a little low, the other more than halfway
  + shape('M75 78 H89 V82.5 Q82 79.5 75 82.5 Z', '#efbf9a') + line('M74 84 Q82 78 90 84', '#6b4632', 2.5)
  + shape('M110 78 H127 V85 Q118 88 110 85 Z', '#efbf9a') + line('M109.5 84.5 Q118 88.5 126.5 84.5', '#6b4632', 3)
  + line('M75 95 Q82 98 88 95 M112 95 Q118 98 125 95', '#cf9670', 2)
  + `<ellipse cx="71" cy="102" rx="9" ry="6" fill="#e2806f" opacity=".5"/><ellipse cx="129" cy="102" rx="11" ry="9" fill="#e2705f" opacity=".5"/>`
  // the back of the chair, printed on his cheek
  + line('M121 96 Q130 92 139 94 M121.5 102 Q130 98 138 100 M123 107.5 Q130 104.5 136 106', '#d9685a', 2.5)
  + `<ellipse cx="100" cy="99" rx="8.5" ry="8.5" fill="#e6a684" stroke="#a9714c" stroke-width="2.5"/>`
  + line('M91 121 Q101 129 111 120', '#7a3a30')
  + shape('M67 115 Q83 101 100 109 Q117 101 133 115 Q115 124 100 116 Q85 124 67 115 Z', '#d0cdcb', '#68645f');

const juf = disc('#f3bccb', '#cc7f96')
  + round(100, 31, 20.5, '#8a4a22', '#43220f') + line('M88 26 Q99 15 111 25 M91 35 Q101 26 111 34', '#a9683c', 2.5)
  + shape('M53 104 C42 62 62 36 100 36 C138 36 158 62 147 104 C147 118 140 126 130 126 L70 126 C60 126 53 118 53 104 Z', '#8a4a22', '#43220f')
  + bust('#cfc0a0', '#8d7c5c') + neck('#efc19b', '#d79f78')
  + shape('M77 131 Q100 146 123 131 L125 149 Q100 168 75 149 Z', '#ddd0b2', '#8d7c5c') + line('M86 142 L85 154 M100 146 L100 158 M114 142 L115 154', '#b5a584', 2)
  // the red stripe she has in the museum too
  + line('M46 167 Q100 184 154 167', '#8f2f33', 6)
  + head('#f5caa8', '#b97f58')
  + shape('M57 96 C52 58 70 40 100 40 C130 40 148 58 143 96 C138 82 134 72 126 63 C116 58 110 54 106 50 C98 62 82 70 68 71 C63 78 60 86 57 96 Z', '#8a4a22', '#43220f')
  + line('M72 60 Q84 56 94 48 M118 50 Q128 56 134 66', '#a9683c', 2.5) + line('M84 41 Q100 34 116 41', '#8f2f33', 5.5)
  + line('M72 76 Q81 69 91 74 M109 74 Q119 69 128 76', '#5c3018', 3.5)
  + eyes('#3f2a1c', 88)
  + blush('#e9796c')
  + line('M100 93 Q96 102 102 104', '#b97f58', 2.5)
  + shape('M85 111 Q100 115 115 111 Q112 125 100 125 Q88 125 85 111 Z', '#8f3b36', '#8f3b36') + shape('M89 113.5 Q100 116.5 111 113.5 L110 117.5 Q100 119.5 90 117.5 Z', '#fff') + `<ellipse cx="100" cy="123" rx="6" ry="2.6" fill="#e0776c"/>`;

const saar = disc('#f7b56e', '#cd7f38')
  // dark curls all round, under the cap
  + [[54, 78, 14], [146, 78, 14], [48, 97, 14], [152, 97, 14], [54, 115, 13], [146, 115, 13]].map(([x, y, r]) => round(x, y, r, '#4a2b20', '#28140d')).join('')
  + bust('#fbf4e4', '#bfae8c') + neck('#eab994', '#d09b74')
  + line('M72 152 L79 137 M128 152 L121 137', '#3f6db0', 5)
  + shape('M70 152 Q100 162 130 152 L136 184 Q100 200 64 184 Z', '#fffdf7', '#2f5590')
  + line('M80 159 L78 186 M90 161 L89 189 M100 162 L100 190 M110 161 L111 189 M120 159 L122 186', '#3f6db0', 4.5)
  // a rounder face than the others
  + shape('M54 86 C54 54 76 44 100 44 C124 44 146 54 146 86 C148 116 126 132 100 132 C74 132 52 116 54 86 Z', '#f6cdab', '#b98560')
  + [[66, 70, 9], [80, 66, 9], [95, 68, 8], [122, 67, 9], [135, 71, 9]].map(([x, y, r]) => round(x, y, r, '#4a2b20', '#28140d', 2)).join('')
  + shape('M58 58 C40 46 50 18 74 25 C82 7 118 7 126 25 C150 18 160 46 142 58 L140 70 Q100 58 60 70 Z', '#ffffff', '#b3aa99', 3)
  + line('M61 61 Q100 49 139 61', '#d5cdbd', 3) + line('M80 30 L83 46 M100 23 L100 43 M120 30 L117 46', '#ddd6c8', 2.5)
  + line('M73 83 Q81 77 90 81 M110 81 Q119 77 127 83', '#28140d', 3.5)
  + eyes('#34201a', 92)
  + blush('#e8705f')
  + shape('M84 113 Q100 132 116 113 Q100 118 84 113 Z', '#a8463f', '#a8463f')
  // flour, on her nose and on one cheek
  + shape('M94 101 Q99 94 106 99 Q110 105 104 109 Q96 111 94 101 Z', '#fff', '#ecd9c4', 1.5) + line('M100 96 Q95 105 103 107', '#b98560', 2.5)
  + shape('M119 104 Q124 95 131 97 Q138 93 141 100 Q145 107 137 109 Q133 115 127 111 Q119 112 119 104 Z', '#fff', '#ecd9c4', 1.5) + dot(114, 102, 1.8, '#fff') + dot(141, 91, 1.8, '#fff') + dot(116, 110, 1.3, '#fff');

// Not a person: the rule of the game. A sheet with lines, and the glass that makes one of them readable.
const regel = disc('#dcb27c', '#976a3c')
  + shape('M52 37 L136 30 L146 150 L62 157 Z', '#fffdf4', '#b3a27c', 3)
  + line('M69 58 L122 54 M71 74 L126 69 M72 90 L94 88 M73 106 L86 105 M75 122 L88 121 M76 138 L98 136', '#a99a84', 5)
  + round(94, 34, 7, '#d9483e', '#97271f')
  + line('M143 140 L160 157', '#4b2a19', 18) + line('M143 140 L160 157', '#8a4f2c', 12)
  + round(117, 112, 36, '#dcf0f5', '#8a6420', 14) + round(117, 112, 36, 'none', '#e8b63a', 9)
  + line('M95 104 L137 100 M97 122 L126 119', '#3b2a20', 7.5) + line('M92 94 Q99 84 111 83', '#fff', 5);

// Professor Bloem after the museum closed: his portrait with one layer changed, so nothing else can differ between the two
// photos. A layer that is no longer in js/pip.js leaves "undefined" behind, and tools/check-case.mjs trips over that.
const swap = (svg, from, to) => { const [under, over] = svg.split(from); return under + to + over; };
const bow = shape('M100 146 L80 138 L82 158 Z', '#3f7d5a', '#27543b') + shape('M100 146 L120 138 L118 158 Z', '#3f7d5a', '#27543b') + dot(100, 147, 5, '#27543b');
const collar = shape('M88 136 L100 158 L112 136 Q100 146 88 136 Z', '#efc5a3', '#dba783', 2)
  + shape('M80 134 L88 136 L99 157 L87 161 L78 143 Z', '#fffdf8', '#a79f8f') + shape('M120 134 L112 136 L101 157 L113 161 L122 143 Z', '#fffdf8', '#a79f8f');
const bloemavond = swap(PORTRAITS.professor, bow, collar);

// Caught, and sorry. The red lies under his glasses, so it is his face that glows and not the picture.
const bloemrood = [
  [eyes('#33434f', 85), `<ellipse cx="73.5" cy="100" rx="11.5" ry="10" fill="#e2452f" opacity=".68"/><ellipse cx="126.5" cy="100" rx="11.5" ry="10" fill="#e2452f" opacity=".68"/>`
    // looking down: the lids are low and the eyes just show under them
    + `<ellipse cx="82" cy="89.5" rx="4.6" ry="4" fill="#33434f"/><ellipse cx="118" cy="89.5" rx="4.6" ry="4" fill="#33434f"/>` + shape('M74 79 H90 V87 Q82 91 74 87 Z M110 79 H126 V87 Q118 91 110 87 Z', '#f4cdae') + line('M74.5 87 Q82 91.5 89.5 87 M110.5 87 Q118 91.5 125.5 87', '#8a5b45', 2.5)],
  [shape('M68 72 Q80 62 94 72 Q80 70 68 72 Z', '#f4f3f6', '#a5a3b0') + shape('M106 72 Q120 62 132 72 Q120 70 106 72 Z', '#f4f3f6', '#a5a3b0'), shape('M67 74 Q79 62 94 65 Q81 68 67 74 Z', '#f4f3f6', '#a5a3b0') + shape('M133 74 Q121 62 106 65 Q119 68 133 74 Z', '#f4f3f6', '#a5a3b0')],
  [blush('#e88a7a'), ''], ['fill="#eeb595"', 'fill="#ec9c80"'],
  [shape('M90 116 Q100 126 110 116 Z', '#8f3b36'), line('M93 123 Q96.5 119 100 122 Q103.5 125 107 121', '#8f3b36')],
].reduce((svg, [from, to]) => swap(svg, from, to), bloemavond);

export const FACES = { harm, juf, saar, regel, bloemavond, bloemrood };
