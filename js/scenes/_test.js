// Throwaway engine test scene: simple shapes, 20 objects with hiding spots, follows
// CONTRACT.md (incl. Round 2: spots + since). NOT in the registry — load it with
// index.html?scene=_test.

// Deterministic pseudo-random clutter so screenshots are stable.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const palette = ['#c98b5a', '#d9a066', '#b5654a', '#8f6b4a', '#e2b97a', '#9c7b5b', '#c4744e'];
let clutter = '';
for (let i = 0; i < 90; i++) {
  const x = Math.round(rnd() * 1560 + 20), y = Math.round(rnd() * 420 + 520);
  const c = palette[i % palette.length];
  clutter += i % 3
    ? `<rect x="${x}" y="${y}" width="${Math.round(rnd() * 50 + 20)}" height="${Math.round(rnd() * 40 + 15)}" rx="6" fill="${c}" stroke="#6b4a33" stroke-width="2" transform="rotate(${Math.round(rnd() * 40 - 20)} ${x} ${y})"/>`
    : `<circle cx="${x}" cy="${y}" r="${Math.round(rnd() * 22 + 10)}" fill="${c}" stroke="#6b4a33" stroke-width="2"/>`;
}

// Hiding spots: a grid of free places on the wall and floor, at least 110 units apart
// and away from every spot 0, handed out two (or three) per object — so no two objects
// can ever overlap whatever spots a round picks. Some carry `since` like real data.
const taken = [[160,600],[420,700],[700,560],[960,640],[1250,560],[1480,650],[300,870],[600,900],[880,850],[1260,880],[1500,900],[290,250],[1180,200],[1420,330],[560,760],[1090,770],[140,960],[760,980],[1380,760],[700,330]];
const free = [];
for (let y = 90; y <= 940; y += 115) for (let x = 70; x <= 1530; x += 118) {
  if (taken.some(([a, b]) => Math.hypot(a - x, b - y) < 105)) continue;
  free.push([x, y]);
}
const SPOTS = Array.from({ length: 20 }, (_, i) => {
  const n = i % 3 === 0 ? 3 : 2, r = [];
  for (let k = 0; k < n && free.length; k++) {
    const [x, y] = free.splice((i * 7 + k * 13) % free.length, 1)[0];
    r.push({ x, y, rotate: (i * 37 + k * 50) % 70 - 35, scale: k === 1 ? 0.75 : undefined, ...(k === 2 ? { since: '2026-12-23' } : {}) });
  }
  return r;
});

const S = (fill, stroke) => `fill="${fill}" stroke="${stroke}" stroke-width="3"`;

export default {
  id: '_test',
  title: 'Testkamer',
  subtitle: 'Simpele vormen voor de engine',
  thumbColor: '#c98b5a',
  width: 1600, height: 1000,
  defs: `<linearGradient id="_test-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dcb8"/><stop offset="1" stop-color="#e7c595"/></linearGradient>`,
  background: `<g>
    <rect width="1600" height="1000" fill="url(#_test-wall)"/>
    <rect y="500" width="1600" height="500" fill="#b98a5e"/>
    <rect x="80" y="120" width="420" height="260" rx="14" fill="#9fc6dd" stroke="#6b4a33" stroke-width="6"/>
    <rect x="1050" y="90" width="460" height="30" fill="#8f6b4a"/>
    <rect x="1050" y="260" width="460" height="30" fill="#8f6b4a"/>
    ${clutter}
  </g>`,
  foreground: `<path d="M1180 1000 C1150 820 1260 760 1320 700 C1300 820 1260 900 1300 1000 Z" fill="#5f8f4e" stroke="#3f6b34" stroke-width="3" opacity="0.95"/>`,
  objects: [
    { id: 'bal', name: 'Bal', x: 160, y: 600, svg: `<circle r="30" ${S('#e0483e', '#9b2a22')}/>` },
    { id: 'blok', name: 'Blok', x: 420, y: 700, rotate: 15, svg: `<rect x="-28" y="-28" width="56" height="56" ${S('#4a90c9', '#2b5f8a')}/>` },
    { id: 'ster', name: 'Ster', x: 700, y: 560, svg: `<path d="M0-36 10-11 36-11 15 5 23 31 0 15-23 31-15 5-36-11-10-11Z" ${S('#f6b92b', '#a8780f')}/>` },
    { id: 'driehoek', name: 'Driehoek', x: 960, y: 640, svg: `<path d="M0-34 32 28-32 28Z" ${S('#3f9d5a', '#246338')}/>` },
    { id: 'hart', name: 'Hart', x: 1250, y: 560, scale: 0.8, svg: `<path d="M0 30C-40 0-36-30-16-30-6-30 0-20 0-14 0-20 6-30 16-30 36-30 40 0 0 30Z" ${S('#e86a8f', '#a33b5c')}/>` },
    { id: 'maan', name: 'Maan', x: 1480, y: 650, svg: `<path d="M10-32A34 34 0 1 0 10 32 26 26 0 1 1 10-32Z" ${S('#ffe9a8', '#b8a050')}/>` },
    { id: 'ring', name: 'Ring', x: 300, y: 870, svg: `<circle r="24" fill="none" stroke="#d4a72c" stroke-width="9"/>` },
    { id: 'kruis', name: 'Kruis', x: 600, y: 900, rotate: 20, svg: `<path d="M-10-32H10V-10H32V10H10V32H-10V10H-32V-10H-10Z" ${S('#b06bd1', '#6f3a8a')}/>` },
    { id: 'diamant', name: 'Diamant', x: 880, y: 850, svg: `<path d="M0-34 26 0 0 34-26 0Z" ${S('#7fd3d8', '#3c8a8e')}/>` },
    { id: 'druppel', name: 'Druppel', x: 1260, y: 880, svg: `<path d="M0-36C14-14 24 0 24 12A24 24 0 0 1-24 12C-24 0-14-14 0-36Z" ${S('#5aa9e6', '#2f6e9f')}/>` },
    { id: 'pijl', name: 'Pijl', x: 1500, y: 900, rotate: -30, svg: `<path d="M-34-8H8V-22L34 0 8 22V8H-34Z" ${S('#e07a3f', '#9a4a1e')}/>` },
    { id: 'wolk', name: 'Wolk', x: 290, y: 250, svg: `<path d="M-40 16A16 16 0 0 1-30-14 22 22 0 0 1 12-22 18 18 0 0 1 40 6 14 14 0 0 1 30 26H-30A12 12 0 0 1-40 16Z" ${S('#ffffff', '#8aa7b8')}/>` },
    { id: 'paddenstoel', name: 'Paddenstoel', x: 1180, y: 200, scale: 0.9, svg: `<path d="M-36 0A36 30 0 0 1 36 0Z" ${S('#e0483e', '#9b2a22')}/><rect x="-10" y="0" width="20" height="30" ${S('#fff3dd', '#a08a6a')}/><circle cx="-14" cy="-12" r="5" fill="#fff"/><circle cx="10" cy="-18" r="4" fill="#fff"/>` },
    { id: 'vis', name: 'Vis', x: 1420, y: 330, svg: `<path d="M-34 0C-20-22 16-22 24 0 16 22-20 22-34 0ZM24 0 40-16V16Z" ${S('#f39b4a', '#a35c1c')}/><circle cx="-18" cy="-4" r="4" fill="#3b2a20"/>` },
    { id: 'zeshoek', name: 'Zeshoek', x: 560, y: 760, since: '2026-12-23', svg: `<path d="M-30 0-15-26H15L30 0 15 26H-15Z" ${S('#8bc34a', '#4f7a22')}/>` },
    { id: 'knoop', name: 'Knoop', x: 1090, y: 770, since: '2026-12-23', svg: `<circle r="26" ${S('#c9a0dc', '#7a4f8f')}/><circle cx="-8" cy="-8" r="4" fill="#7a4f8f"/><circle cx="8" cy="-8" r="4" fill="#7a4f8f"/><circle cx="-8" cy="8" r="4" fill="#7a4f8f"/><circle cx="8" cy="8" r="4" fill="#7a4f8f"/>` },
    { id: 'bliksem', name: 'Bliksem', x: 140, y: 960, svg: `<path d="M6-36-18 4H0L-8 36 18-6H0Z" ${S('#ffd54a', '#a8860f')}/>` },
    { id: 'ovaal', name: 'Ovaal', x: 760, y: 980, scale: 0.9, svg: `<ellipse rx="34" ry="20" ${S('#ff8a65', '#b34f2c')}/>` },
    { id: 'blad', name: 'Blad', x: 1380, y: 760, rotate: 25, since: '2026-12-23', svg: `<path d="M0-34C24-16 24 16 0 34-24 16-24-16 0-34Z" ${S('#66bb6a', '#2e7d32')}/><path d="M0-30V30" stroke="#2e7d32" stroke-width="3"/>` },
    { id: 'kroon', name: 'Kroon', x: 700, y: 330, svg: `<path d="M-32 20-28-20-12 0 0-26 12 0 28-20 32 20Z" ${S('#f6c343', '#a8780f')}/>` },
  ].map((o, i) => ({ ...o, spots: SPOTS[i] })),
};
