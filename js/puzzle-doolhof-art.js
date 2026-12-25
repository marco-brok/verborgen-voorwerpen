// The drawings of "Pips doolhof": the garden with its hedges (painted once per maze on a canvas) and the small
// loose things (gates, keys, the nest). Nothing here knows the rules.
import { neighbour, rng, RIGHT, DOWN } from './puzzle-doolhof-data.js';

// ground, speckles on it, hedge from dark to light, leaves on it, water
export const LOOKS = {
  lente: { ground: '#f1dfb2', speck: ['#dcc58f', '#fff0c9', '#c9d98a'], hedge: ['#356b30', '#56a043', '#8fcd5c'], leaf: ['#b4e27a', '#3f7f34'], water: ['#5fb3d4', '#a9dcec'] },
  herfst: { ground: '#d9b380', speck: ['#c29a66', '#ecc995', '#b5782f'], hedge: ['#7c3f1c', '#b4621f', '#e2963a'], leaf: ['#f4bf4e', '#98381c'], water: ['#5d97ab', '#9fc6cf'] },
  winter: { ground: '#c9dbee', speck: ['#b6cbe2', '#eef5fc', '#d8e6f4'], hedge: ['#24473b', '#37705a', '#f8fbff'], leaf: ['#ffffff', '#5c9a7e'], water: ['#a9d3ea', '#e4f4fc'] },
  strand: { ground: '#fdf1cb', speck: ['#ecd59c', '#fffbea', '#f3bfa8'], hedge: ['#85551f', '#bb8338', '#e3ad5a'], leaf: ['#f8dda0', '#b98643'], water: ['#35a9c4', '#a5e2e8'] },
  nacht: { ground: '#343d6b', speck: ['#2b335c', '#454f82', '#3b4a6e'], hedge: ['#0f2b2d', '#1f524b', '#3f8570'], leaf: ['#5da98a', '#123432'], water: ['#1d2a55', '#56679c'] },
};

export const SIGN_COLOR = ['#e0483e', '#3b7fd4', '#f2a91e'];
export const SIGN_NAME = ['rode rondje', 'blauwe vierkant', 'gele driehoek'];
// The mark of a gate and its key: shape as well as colour. Drawn around 0,0 with radius r.
export function signShape(sign, r, extra = '') {
  const at = `fill="${SIGN_COLOR[sign]}" stroke="#4a2c1a" stroke-width="${(r * 0.18).toFixed(1)}" stroke-linejoin="round" ${extra}`;
  if (sign === 0) return `<circle r="${r}" ${at}/>`;
  if (sign === 1) return `<rect x="${-r * 0.9}" y="${-r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="${r * 0.2}" ${at}/>`;
  return `<path d="M0 ${-r * 1.15} L${r * 1.15} ${r * 0.85} L${-r * 1.15} ${r * 0.85} Z" ${at}/>`;
}
export const keySvg = (sign) => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#fffaf0" opacity=".92"/><g transform="rotate(-35)">
  <path d="M0 0H36M28 0V13M37 0V10" fill="none" stroke="#4a2c1a" stroke-width="16" stroke-linecap="round"/><path d="M0 0H36M28 0V13M37 0V10" fill="none" stroke="${SIGN_COLOR[sign]}" stroke-width="9" stroke-linecap="round"/>
  <g transform="translate(-17 0) rotate(35)">${signShape(sign, 20)}<circle r="6" fill="#fffaf0"/></g></g></svg>`;
// A gate across a path: `upright` when it stands between two cells side by side.
export const gateSvg = (sign, upright) => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><g class="dh-bars"${upright ? ' transform="rotate(90)"' : ''}>
  <path d="M-44 -11H44M-44 11H44M-22 -18V18M22 -18V18" fill="none" stroke="#4a2c1a" stroke-width="13" stroke-linecap="round"/>
  <path d="M-44 -11H44M-44 11H44M-22 -18V18M22 -18V18" fill="none" stroke="${SIGN_COLOR[sign]}" stroke-width="7" stroke-linecap="round"/></g>
  <g class="dh-badge"><circle r="29" fill="#fffaf0" stroke="#4a2c1a" stroke-width="4"/>${signShape(sign, 18)}</g></svg>`;

const TWIG = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
export const NEST_SVG = `<svg viewBox="-50 -50 100 100" aria-hidden="true">
  <ellipse class="dh-glow" rx="49" ry="47" fill="#ffe27a" opacity=".75"/>
  <ellipse cy="8" rx="42" ry="33" fill="#7a4a24" stroke="#4a2c1a" stroke-width="4"/><ellipse cy="2" rx="29" ry="19" fill="#4f2f17"/>
  <ellipse cx="-8" cy="5" rx="8" ry="10" fill="#eef6f4"/><ellipse cx="9" cy="6" rx="8" ry="10" fill="#dcefee"/>
  ${TWIG('M-41 4Q-20 36 12 36M-36 20Q0 44 40 14M-30 -12Q-48 8 -34 28M32 -14Q50 6 36 28M-18 28Q14 40 42 6', '#b9803f', 5)}${TWIG('M-38 12Q-10 40 30 28M-26 -16Q0 -28 28 -16', '#d9a45c', 3.5)}
  <g class="dh-lid">${TWIG('M-36 -18L30 24M-14 -30L40 8M-42 2L8 32M36 -18L-30 24M14 -30L-40 8M42 2L-8 32', '#4a2c1a', 9)}${TWIG('M-36 -18L30 24M-14 -30L40 8M-42 2L8 32M36 -18L-30 24M14 -30L-40 8M42 2L-8 32', '#d9a45c', 5)}</g></svg>`;

// A button is not among the things of the rooms, so it is drawn here in the same manner.
export const BUTTON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-30 -30 60 60"><circle r="26" fill="#e8657a" stroke="#8f2b45" stroke-width="3"/><circle r="17" fill="none" stroke="#a93a55" stroke-width="2.5"/><g fill="#5a1a2c"><circle cx="-6" cy="-6" r="3.6"/><circle cx="6" cy="-6" r="3.6"/><circle cx="-6" cy="6" r="3.6"/><circle cx="6" cy="6" r="3.6"/></g><path d="M-6 -6L6 6M6 -6L-6 6" stroke="#fff3e0" stroke-width="2.4" stroke-linecap="round"/><path d="M-18 -8a20 20 0 0 1 10 -11" fill="none" stroke="#ffd0d6" stroke-width="3" stroke-linecap="round"/></svg>';

// ---- the garden --------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
const disc = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, rx, ry, fill, turn = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fill(); };
const line = (g, pts, color, width) => {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};

const DECOR = {
  lente(g, x, y, s, r) {
    const petal = r() < 0.6 ? '#ffc4d8' : '#fffdf4';
    for (let i = 0; i < 5; i++) disc(g, x + Math.cos(i * TAU / 5) * s * 0.55, y + Math.sin(i * TAU / 5) * s * 0.55, s * 0.48, petal);
    disc(g, x, y, s * 0.38, '#f5b82e');
  },
  herfst(g, x, y, s) {
    oval(g, x, y + s * 0.15, s * 1.15, s * 0.95, '#b9530f');
    for (const k of [-0.55, 0.55]) oval(g, x + k * s, y, s * 0.6, s * 0.85, '#e9791c');
    oval(g, x, y, s * 0.55, s * 0.95, '#f79a2e');
    line(g, [[x, y - s * 0.75], [x + s * 0.3, y - s * 1.25]], '#4f6b22', s * 0.34);
  },
  winter(g, x, y, s, r) {
    disc(g, x, y, s * 0.95, '#ffffff');
    if (r() < 0.4) for (const [dx, dy] of [[-0.35, -0.2], [0.35, 0], [0, 0.4]]) disc(g, x + dx * s, y + dy * s, s * 0.27, '#d6343a');
  },
  strand(g, x, y, s, r) {
    disc(g, x + s * 0.2, y + s * 0.3, s, 'rgba(90,55,15,.25)');
    disc(g, x, y, s, '#b98643');
    for (let i = 0; i < 6; i++) disc(g, x + Math.cos(i * TAU / 6) * s * 0.78, y + Math.sin(i * TAU / 6) * s * 0.78, s * 0.3, '#f4d796');
    disc(g, x, y - s * 0.1, s * 0.62, '#e8bd70');
    if (r() < 0.5) {
      line(g, [[x, y], [x, y - s * 1.7]], '#6d4527', s * 0.18);
      g.fillStyle = r() < 0.5 ? '#e0483e' : '#3b7fd4';
      g.beginPath(); g.moveTo(x, y - s * 1.75); g.lineTo(x + s, y - s * 1.45); g.lineTo(x, y - s * 1.1); g.fill();
    }
  },
  nacht(g, x, y, s) {
    const glow = g.createRadialGradient(x, y, 0, x, y, s * 3.6);
    glow.addColorStop(0, 'rgba(255,206,100,.55)');
    glow.addColorStop(1, 'rgba(255,206,100,0)');
    disc(g, x, y, s * 3.6, glow);
    disc(g, x, y, s * 0.95, '#4a2c1a');
    disc(g, x, y, s * 0.68, '#ffc53d');
    disc(g, x - s * 0.15, y - s * 0.18, s * 0.3, '#fff6c8');
  },
};

// Where the centre of a cell lies; `edge` is half a hedge.
export const centre = (m, cell, c, edge) => [edge + (cell % m.cols + 0.5) * c, edge + (Math.floor(cell / m.cols) + 0.5) * c];

// Paints the whole maze. c: size of a cell, wall: width of a hedge, both in CSS pixels; k: device pixels per CSS px.
export function paintGarden(canvas, m, c, wall, k, theme) {
  const look = LOOKS[theme], { cols, rows } = m, e = wall / 2;
  const W = cols * c + wall, H = rows * c + wall;
  canvas.width = Math.round(W * k);
  canvas.height = Math.round(H * k);
  const g = canvas.getContext('2d');
  g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const r = rng((m.n * 2654435761 + cols) >>> 0);
  g.fillStyle = look.ground;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < cols * rows * 5; i++) disc(g, r() * W, r() * H, c * (0.015 + r() * 0.03), look.speck[i % 3]);

  // water
  const wet = [...m.pond.keys()].filter((i) => m.pond[i]);
  if (wet.length) {
    g.fillStyle = look.water[0];
    for (const i of wet) g.fillRect(e + (i % cols) * c - 0.5, e + Math.floor(i / cols) * c - 0.5, c + 1, c + 1);
    for (const i of wet) {
      const [x, y] = centre(m, i, c, e);
      for (let j = 0; j < 2; j++) {
        const px = x + (r() - 0.5) * c * 0.5, py = y + (j - 0.5) * c * 0.45;
        line(g, [[px - c * 0.17, py], [px - c * 0.06, py - c * 0.04], [px + c * 0.06, py], [px + c * 0.17, py - c * 0.04]], look.water[1], c * 0.045);
      }
    }
    const [x, y] = centre(m, wet[Math.floor(r() * wet.length)], c, e);
    if (theme === 'winter') { line(g, [[x - c * 0.3, y - c * 0.2], [x, y], [x + c * 0.1, y + c * 0.28]], '#ffffff', c * 0.04); }
    else if (theme === 'nacht') { disc(g, x, y, c * 0.2, '#fff3b8'); disc(g, x + c * 0.09, y - c * 0.05, c * 0.17, look.water[0]); }
    else {
      oval(g, x, y, c * 0.24, c * 0.19, '#4f9a3c');
      g.fillStyle = look.water[0];
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * 0.3, y - c * 0.07); g.lineTo(x + c * 0.3, y + c * 0.12); g.fill();
      DECOR.lente(g, x - c * 0.07, y - c * 0.03, c * 0.09, r);
    }
  }

  // hedge lines: the rim, and every closed side between two cells that is not water on both sides
  const hopLines = new Set(m.hops.map((h) => Math.min(h.from, h.to) * cols * rows + Math.max(h.from, h.to)));
  const segs = [];
  for (let x = 0; x < cols; x++) segs.push([[x, 0], [x + 1, 0]], [[x, rows], [x + 1, rows]]);
  for (let y = 0; y < rows; y++) segs.push([[0, y], [0, y + 1]], [[cols, y], [cols, y + 1]]);
  for (let i = 0; i < cols * rows; i++) {
    for (const d of [RIGHT, DOWN]) {
      const q = neighbour(m, i, d);
      if (q < 0 || (m.open[i] & (1 << d)) || (m.pond[i] && m.pond[q]) || hopLines.has(i * cols * rows + q)) continue;
      const x = i % cols, y = Math.floor(i / cols);
      segs.push(d === RIGHT ? [[x + 1, y], [x + 1, y + 1]] : [[x, y + 1], [x + 1, y + 1]]);
    }
  }
  const at = ([x, y]) => [e + x * c, e + y * c];
  // One path per layer, so overlapping pieces melt together: no seams at the corners.
  const hedge = new Path2D();
  for (const [a, b] of segs) { hedge.moveTo(...at(a)); hedge.lineTo(...at(b)); }
  const layer = (color, width, dx, dy) => {
    g.save();
    g.translate(dx, dy);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(hedge);
    g.restore();
  };
  layer('rgba(50,30,10,.13)', wall * 1.5, wall * 0.3, wall * 0.55);
  layer('rgba(50,30,10,.2)', wall * 1.1, wall * 0.18, wall * 0.35);
  layer(look.hedge[0], wall, 0, 0);
  layer(look.hedge[1], wall * 0.74, -wall * 0.04, -wall * 0.1);
  layer(look.hedge[2], wall * (theme === 'winter' ? 0.62 : 0.36), -wall * 0.07, -wall * 0.18);
  for (const [a, b] of segs) {
    const [x1, y1] = at(a), [x2, y2] = at(b);
    for (let j = 0; j < 4; j++) {
      const t = (j + r()) / 4;
      disc(g, x1 + (x2 - x1) * t + (r() - 0.5) * wall * 0.55, y1 + (y2 - y1) * t + (r() - 0.6) * wall * 0.55, wall * (0.09 + r() * 0.09), look.leaf[j % 2]);
    }
  }
  // things that grow or stand where hedges meet
  const corners = new Map();
  for (const s of segs) for (const [x, y] of s) corners.set(y * (cols + 1) + x, [x, y]);
  const size = Math.min(wall * (theme === 'herfst' || theme === 'strand' ? 1 : 0.75), c * 0.17);
  for (const [x, y] of corners.values()) {
    const outer = (x === 0 || x === cols) && (y === 0 || y === rows);
    if (!outer && r() > (theme === 'lente' ? 0.3 : theme === 'nacht' ? 0.09 : 0.14)) continue;
    const [px, py] = at([x, y]);
    DECOR[theme](g, Math.min(W - size * 1.3, Math.max(size * 1.3, px)), Math.min(H - size * 1.3, Math.max(size * 1.3, py)), size, r);
  }

  // fallen trunks, with an arrow the way you can jump
  for (const h of m.hops) {
    const [ax, ay] = centre(m, h.from, c, e), [bx, by] = centre(m, h.to, c, e);
    g.save();
    g.translate((ax + bx) / 2, (ay + by) / 2);
    g.rotate(Math.atan2(by - ay, bx - ax));          // x: the way of the jump, y: along the trunk
    line(g, [[c * 0.07, -c * 0.34], [c * 0.07, c * 0.38]], 'rgba(40,20,5,.3)', c * 0.3);
    line(g, [[0, -c * 0.36], [0, c * 0.36]], '#5a3318', c * 0.3);
    line(g, [[0, -c * 0.35], [0, c * 0.35]], '#a5672f', c * 0.22);
    line(g, [[-c * 0.05, -c * 0.3], [-c * 0.05, c * 0.3]], '#c98a48', c * 0.06);
    oval(g, 0, c * 0.37, c * 0.14, c * 0.09, '#e8bd7c');
    oval(g, 0, c * 0.37, c * 0.07, c * 0.04, '#a5672f');
    for (const x of [-c * 0.3, c * 0.27]) {
      line(g, [[x - c * 0.07, -c * 0.17], [x + c * 0.09, 0], [x - c * 0.07, c * 0.17]], '#4a2c1a', c * 0.15);
      line(g, [[x - c * 0.07, -c * 0.17], [x + c * 0.09, 0], [x - c * 0.07, c * 0.17]], '#ffe27a', c * 0.08);
    }
    g.restore();
  }
  // holes: both mouths of a pair have the same rim and as many dots
  m.tunnels.forEach((pair, t) => {
    for (const cell of pair) {
      const [x, y] = centre(m, cell, c, e), rim = ['#b45ad0', '#1fb5a8'][t % 2];
      disc(g, x, y, c * 0.43, '#4a2c1a');
      disc(g, x, y, c * 0.38, rim);
      disc(g, x, y, c * 0.27, '#241308');
      oval(g, x, y + c * 0.08, c * 0.17, c * 0.1, '#4b2b14');
      for (let d = 0; d <= t; d++) disc(g, x + (d - t / 2) * c * 0.17, y - c * 0.325, c * 0.065, '#fff8e8');
    }
  });
}
