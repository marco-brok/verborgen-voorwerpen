// "Pong": the rules, without a screen (tested with node: tools/pong-check.mjs).
// The court is W across and L long. Side 0 plays at y = L - EDGE, side 1 (Pip, or the second player) at y = EDGE.
export const W = 10, L = 16, EDGE = 1.6, BALL = 0.32, THICK = 0.42, STEP = 1 / 120, ITEM = 0.75;
export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const MAX_N = 100;
// goal: points to win; ball: speed at the serve and at most; half: half a bat (side 0, side 1);
// pip: how fast he runs and how far he can be off, in the first match and in the last; items: extras in the field
export const RULES = {
  makkelijk: { goal: 5, ball: [6.5, 10], half: [1.7, 1.25], pip: [[4, 2.9], [5, 2.4]], items: false },
  normaal: { goal: 7, ball: [8.5, 14], half: [1.45, 1.25], pip: [[5.5, 2.5], [7, 2.1]], items: true },
  moeilijk: { goal: 7, ball: [10.5, 18], half: [1.3, 1.3], pip: [[8, 2.1], [10, 1.8]], items: true },
  meester: { goal: 7, ball: [12.5, 22], half: [1.15, 1.35], pip: [[11, 2], [14, 1.75]], items: true },
};
export const KINDS = ['groot', 'klein', 'bal'];                                // a bigger bat, a smaller one for the other, one more ball
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function match(level, n, { two = false, score = [0, 0], seed = 1 } = {}) {
  const r = RULES[level], t = (n - 1) / (MAX_N - 1), mix = (i) => r.pip[0][i] + (r.pip[1][i] - r.pip[0][i]) * t;
  return { r, two, run: mix(0), off: mix(1), seed: seed | 0, score: [...score], bat: [W / 2, W / 2], want: [W / 2, W / 2], balls: [], wait: 1, to: 0, err: 0,
    item: null, soon: 6, big: [0, 0], small: [0, 0], rally: 0, longest: 0, over: false };
}
function rnd(s) { let a = s.seed = (s.seed + 0x6d2b79f5) | 0, t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export const half = (s, side) => (s.two ? s.r.half[0] : s.r.half[side]) * (s.big[side] > 0 ? 1.5 : 1) * (s.small[side] > 0 ? 0.65 : 1);
// Where a ball will be across when it comes to `y`, walls and all.
export function ahead(b, y) {
  const a = BALL, w = W - 2 * BALL, x = b.x + b.vx * Math.max(0, (y - b.y) / b.vy) - a, m = ((x % (2 * w)) + 2 * w) % (2 * w);
  return a + (m > w ? 2 * w - m : m);
}
// The ball that is first to arrive at a side.
export const coming = (s, side) => s.balls.filter((b) => (side ? b.vy < 0 : b.vy > 0)).sort((a, b) => (side ? a.y - b.y : b.y - a.y))[0];

function serve(s) {
  const v = s.r.ball[0], a = (rnd(s) - 0.5) * 1.1;
  s.balls = [{ x: W / 2, y: L / 2, vx: Math.sin(a) * v, vy: Math.cos(a) * v * (s.to ? -1 : 1), v, by: -1 }];
  s.err = (rnd(s) * 2 - 1) * s.off;
  s.rally = 0;
}
// One STEP further. What happened comes back as a list: 'wall', 'hit0', 'hit1', 'point0', 'point1', 'serve' or [kind, side].
export function tick(s) {
  const out = [], dt = STEP;
  if (s.over) return out;
  for (const k of ['big', 'small']) for (const i of [0, 1]) s[k][i] = Math.max(0, s[k][i] - dt);
  // Pip
  if (!s.two) {
    const b = coming(s, 1), near = b && b.y < L * 0.72;
    s.want[1] = near ? ahead(b, EDGE) + s.err : W / 2;
    const d = s.want[1] - s.bat[1], most = s.run * (near ? 1 : 0.4) * dt;
    s.bat[1] += clamp(d, -most, most);
  }
  for (const i of s.two ? [0, 1] : [0]) s.bat[i] += clamp(s.want[i] - s.bat[i], -45 * dt, 45 * dt);
  for (const i of [0, 1]) { const h = Math.min(half(s, i), W / 2); s.bat[i] = clamp(s.bat[i], h, W - h); }
  if (!s.balls.length) { s.wait -= dt; if (s.wait <= 0) { serve(s); out.push('serve'); } return out; }
  if (s.r.items && !s.item) { s.soon -= dt; if (s.soon <= 0) s.item = { x: 1.5 + rnd(s) * (W - 3), y: L / 2 + (rnd(s) - 0.5) * 4, kind: KINDS[Math.floor(rnd(s) * 3)] }; }
  for (const b of [...s.balls]) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if ((b.x < BALL && b.vx < 0) || (b.x > W - BALL && b.vx > 0)) { b.vx = -b.vx; out.push('wall'); }
    const side = b.vy > 0 ? 0 : 1, gap = side ? b.y - BALL - (EDGE + THICK / 2) : L - EDGE - THICK / 2 - BALL - b.y, h = half(s, side);
    if (gap <= 0 && gap > -0.55 && Math.abs(b.x - s.bat[side]) <= h + BALL * 0.8) {
      // Where it lands on the bat says where it goes; every hit is a little faster.
      const a = clamp((b.x - s.bat[side]) / h, -1, 1) * 0.98;
      b.v = Math.min(s.r.ball[1], b.v * 1.05);
      b.vx = Math.sin(a) * b.v; b.vy = Math.cos(a) * b.v * (side ? 1 : -1);
      b.by = side;
      s.rally++; s.longest = Math.max(s.longest, s.rally);
      if (!side) s.err = (rnd(s) * 2 - 1) * s.off;
      out.push(`hit${side}`);
    }
    const it = s.item;
    if (it && b.by >= 0 && Math.hypot(b.x - it.x, b.y - it.y) < ITEM + BALL) {
      if (it.kind === 'groot') s.big[b.by] = 10; else if (it.kind === 'klein') s.small[1 - b.by] = 10; else s.balls.push({ ...b, vx: Math.abs(b.vx) < 1 ? 2 : -b.vx });
      s.item = null; s.soon = 7 + rnd(s) * 5;
      out.push([it.kind, b.by]);
    }
    if (b.y < -0.5 || b.y > L + 0.5) {
      const won = b.y < 0 ? 0 : 1;
      s.balls.splice(s.balls.indexOf(b), 1);
      s.score[won]++;
      out.push(`point${won}`);
      if (s.score[won] >= s.r.goal) { s.over = true; s.balls = []; return out; }
      if (!s.balls.length) { s.wait = 1; s.to = 1 - won; }
    }
  }
  return out;
}
export const starsOf = ([me, him]) => (me <= him ? 0 : him <= 2 ? 3 : him <= 4 ? 2 : 1);
// A score that was kept, or null.
export function restore(level, v) {
  const ok = (n) => Number.isInteger(n) && n >= 0 && n < RULES[level].goal;
  return Array.isArray(v) && v.length === 2 && v.every(ok) ? v : null;
}
