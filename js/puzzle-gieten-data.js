// "Kleuren gieten": the rules, without a screen (tested with node: tools/gieten-check.mjs).
// A tube is a string, bottom first, a letter per layer: 'aabc'. A game is a list of tubes. Pouring takes everything of one
// colour from the top of a tube, as much as fits, onto the same colour or into an empty tube. Every colour in a tube: done.
export const FULL = 4, EXTRA = 2;                                              // layers in a tube; how many tubes may be asked for
export const LEVELS = ['makkelijk', 'normaal', 'moeilijk', 'meester'];
export const MAX_N = 300;
// colours at the first level and from the 40th on; `dark`: only the top can be seen
export const RULES = {
  makkelijk: { colours: [3, 5] },
  normaal: { colours: [5, 7] },
  moeilijk: { colours: [8, 10] },
  meester: { colours: [7, 10], dark: true },
};

// Whole numbers only, so that a level is the same one on every device.
function random(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// How many layers of one colour lie on top.
export function run(s) { let k = s.length && 1; while (k && k < s.length && s[s.length - 1 - k] === s[s.length - 1]) k++; return k; }
export const whole = (s) => s.length === FULL && run(s) === FULL;
export const done = (t) => t.every((s) => !s || whole(s));

// The tubes after pouring a into b, or null when that cannot be done.
export function pour(t, a, b) {
  const from = t[a], to = t[b];
  if (a === b || !from || to === undefined || to.length >= FULL || (to && to[to.length - 1] !== from[from.length - 1])) return null;
  const k = Math.min(run(from), FULL - to.length), out = t.slice();
  out[a] = from.slice(0, -k);
  out[b] = to + from.slice(-k);
  return out;
}
// Every way to pour that is of any use.
export function moves(t) {
  const out = [], empty = t.indexOf('');
  t.forEach((from, a) => {
    if (!from || whole(from)) return;
    const k = run(from);
    t.forEach((to, b) => {
      if (a === b || to.length >= FULL) return;
      if (to ? to[to.length - 1] === from[from.length - 1] : b === empty && k < from.length) out.push([a, b]);
    });
  });
  return out;
}
const bits = (t) => t.reduce((n, s) => { for (let i = 0; i < s.length; i++) if (!i || s[i] !== s[i - 1]) n++; return n; }, 0);

// A way to finish, as a list of [from, to]; null when there is none (or none was found within `most` positions).
export function solve(t, most = 20000) {
  const colours = new Set(t.join('')).size, seen = new Set(), rows = [];
  const add = (q, g, back, move) => { const f = 2 * g + 5 * (bits(q) - colours); (rows[f] ||= []).push({ q, g, back, move }); };
  add(t, 0, null, null);
  for (let f = 0, looked = 0; f < rows.length;) {
    const e = rows[f]?.pop();
    if (!e) { f++; continue; }
    const key = e.q.slice().sort().join();
    if (seen.has(key)) continue;
    seen.add(key);
    if (done(e.q)) { const way = []; for (let x = e; x.move; x = x.back) way.unshift(x.move); return way; }
    if (++looked > most) return null;
    for (const m of moves(e.q)) add(pour(e.q, ...m), e.g + 1, e, m);
    f = 0;
  }
  return null;
}

export function makeLevel(level, n) {
  const R = random(n * 7927 + LEVELS.indexOf(level) * 104723 + 5), [lo, hi] = RULES[level].colours, grow = Math.min(1, (n - 1) / 40);
  const k = lo + Math.round((hi - lo) * grow * (0.5 + R() * 0.5));
  const mix = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const colours = mix([...'abcdefghij']).slice(0, k);
  for (;;) {
    const all = mix(colours.flatMap((c) => Array(FULL).fill(c))).join('');
    const t = Array.from({ length: k }, (_, i) => all.slice(i * FULL, (i + 1) * FULL)).concat('', '');
    if (!t.some((s) => s && run(s) > 2) && solve(t, 5000)) return t;
  }
}
// How many layers are still dark, seen from the bottom, for every tube.
export const darkness = (level, t) => t.map((s) => (RULES[level].dark ? s.length - run(s) : 0));

// A saved game, played again: { t, past, hid, list, extra } or null. `list` holds [from, to], or [] for a tube asked for.
export function restore(level, n, v) {
  if (!v || !Array.isArray(v.list) || v.list.length > 2000 || !Array.isArray(v.hid)) return null;
  let t = makeLevel(level, n), extra = 0;
  const past = [], first = darkness(level, t);
  for (const m of v.list) {
    if (!Array.isArray(m)) return null;
    past.push(t);
    if (!m.length) { if (++extra > EXTRA) return null; t = t.concat(''); } else t = pour(t, ...m);
    if (!t) return null;
  }
  if (done(t)) return null;
  return { t, past, extra, list: v.list, hid: t.map((_, i) => (Number.isInteger(v.hid[i]) && v.hid[i] >= 0 ? Math.min(v.hid[i], first[i] || 0) : 0)) };
}
