// Dagpuzzel — one puzzle per calendar day, the same for every player.
//
// There is no server: everything is derived from the DATE. The day key is the
// calendar date in Europe/Amsterdam (not UTC — toISOString would flip the puzzle at
// 01:00 or 02:00 Dutch time), and a seeded PRNG turns that key into a scene and its
// eight targets. Two phones on the same day therefore play the same puzzle without
// ever talking to each other, which is also what makes a shared result comparable.
//
// This module is pure logic plus localStorage bookkeeping (through the caller's
// try/catch `store`); game.js owns all DOM.

const TZ = 'Europe/Amsterdam';
const DAY_MS = 86_400_000;
// Puzzle #1 is the launch day. Days before it (only reachable with ?day= while
// testing) get #0 and below; nobody plays those for real.
const EPOCH = '2026-12-21';
const KEEP_DAYS = 60;          // results older than this many entries are pruned
const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// ---- the calendar, in Amsterdam ---------------------------------------------------
const wallFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
// The Amsterdam wall clock at instant `ts`, as numbers.
function wall(ts) {
  const p = {};
  for (const { type, value } of wallFmt.formatToParts(ts)) p[type] = +value;
  return { y: p.year, m: p.month, d: p.day, h: p.hour % 24, mi: p.minute, s: p.second };
}
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

// A key → midnight UTC of that date. Only for date ARITHMETIC (day differences,
// next day); never an instant anybody lives at.
function keyUTC(key) {
  const [, y, m, d] = KEY_RE.exec(key);
  return Date.UTC(+y, +m - 1, +d);
}
function isValidKey(key) {
  if (typeof key !== 'string' || !KEY_RE.test(key)) return false;
  const t = new Date(keyUTC(key));
  return keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()) === key;
}

export function dayKey(ts = Date.now()) {
  const w = wall(ts);
  return keyOf(w.y, w.m, w.d);
}
export function addDays(key, n) {
  const t = new Date(keyUTC(key) + n * DAY_MS);
  return keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}
export const daysBetween = (a, b) => Math.round((keyUTC(b) - keyUTC(a)) / DAY_MS);
export const puzzleNumber = (key) => daysBetween(EPOCH, key) + 1;

// Testing hook: ?day=YYYY-MM-DD pretends today is that date. It only changes WHICH
// key is "today"; every rule below (results, streak) still runs on keys, so the
// stored data stays consistent with what real days would have produced.
let override = null;
try {
  const q = new URLSearchParams(location.search).get('day');
  if (isValidKey(q)) override = q;
} catch { /* no location (never in the browser) */ }
export const overrideDay = () => override;
export const todayKey = () => override || dayKey();

// Milliseconds until the next midnight in Amsterdam. Computed through the time
// zone's real offset (two passes, the textbook way), so the 23- and 25-hour days
// of the DST switches count down correctly too.
function tzOffset(ts) {
  const w = wall(ts);
  return Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s) - Math.floor(ts / 1000) * 1000;
}
export function msToMidnight(now = Date.now()) {
  const U = keyUTC(addDays(dayKey(now), 1));      // next date's 00:00 as if it were UTC
  const at = U - tzOffset(U - tzOffset(U));
  return Math.max(0, at - now);
}

const dateFmt = new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
// "maandag 21 december" — formatted from the key itself (as a UTC date), so it can
// never disagree with the key by a time-zone hop.
export const dutchDate = (key) => dateFmt.format(new Date(keyUTC(key) + 12 * 3600_000));

// ---- seeded randomness ---------------------------------------------------------------
// cyrb-style 32-bit string hash → mulberry32. Tiny, fast, and identical in every
// JS engine (only 32-bit integer maths), which is the whole requirement.
function hash(str) {
  let h = 0x811c9dc5 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x5bd1e995);
    h ^= h >>> 15;
  }
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededShuffle(arr, seedStr) {
  const rnd = mulberry32(hash(seedStr));
  const r = arr.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

// ---- the puzzle --------------------------------------------------------------------------
// Scenes rotate in cycles: every block of N days (N = number of scenes) plays each
// scene once, in a seeded order per cycle — so a scene never comes back for N days
// at most… except across a cycle boundary, where the new cycle's first scene could
// equal the old cycle's last. Swapping its first two fixes that without looking
// further back (the swap never touches the LAST slot, which is what the next cycle
// compares against), so it stays a pure function of the date.
export function sceneFor(key, scenes) {
  const N = scenes.length;
  if (N === 0) return null;
  if (N === 1) return scenes[0];
  const idx = daysBetween(EPOCH, key);
  if (N === 2) return scenes[((idx % 2) + 2) % 2];
  const c = Math.floor(idx / N);
  const sorted = scenes.slice().sort();          // registry ORDER must not matter
  const perm = seededShuffle(sorted, `vv-daily-cycle-${c}`);
  const prev = seededShuffle(sorted, `vv-daily-cycle-${c - 1}`);
  if (perm[0] === prev[N - 1]) [perm[0], perm[1]] = [perm[1], perm[0]];
  return perm[idx - c * N];
}

// The day's targets: a seeded pick from the scene's object ids, sorted first so the
// result does not depend on the order objects happen to be listed in the file.
export function targetsFor(key, objectIds, n) {
  return seededShuffle(objectIds.slice().sort(), `vv-daily-${key}`).slice(0, Math.min(n, objectIds.length));
}

// ---- results & streak (storage goes through the caller's try/catch store) ---------
// vv:daily:results = { 'YYYY-MM-DD': { time, stars, misses, hints, found, total, scene, title, n, streak } }
// vv:daily:streak  = { lastDay, streak, best }
export function createDaily(store) {
  const results = () => { const r = store.get('daily:results', {}); return r && typeof r === 'object' ? r : {}; };
  const rawStreak = () => {
    const s = store.get('daily:streak', null);
    return s && typeof s === 'object' ? { lastDay: s.lastDay || null, streak: +s.streak || 0, best: +s.best || 0 } : { lastDay: null, streak: 0, best: 0 };
  };

  return {
    result: (key) => results()[key] || null,

    // The streak as it stands TODAY: still alive if the last solved day is today or
    // yesterday; a gap means it is already broken, even before the next win resets it.
    streak(today = todayKey()) {
      const s = rawStreak();
      const alive = s.lastDay && (s.lastDay === today || s.lastDay === addDays(today, -1));
      return { streak: alive ? s.streak : 0, best: s.best, lastDay: s.lastDay, playedToday: s.lastDay === today };
    },

    // Record a completed round. Only the FIRST completion of a day is official;
    // returns { official, result } where result is the stored (official) one.
    record(key, r) {
      const all = results();
      if (all[key]) return { official: false, result: all[key] };
      const s = rawStreak();
      // A day before the last solved one can only come from ?day= testing: record
      // it, but never let it move the streak backwards.
      if (!s.lastDay || key > s.lastDay) {
        s.streak = s.lastDay === addDays(key, -1) ? s.streak + 1 : 1;
        s.lastDay = key;
        s.best = Math.max(s.best, s.streak);
        store.set('daily:streak', s);
      }
      const result = { ...r, streak: s.lastDay === key ? s.streak : 1 };
      all[key] = result;
      const keep = Object.keys(all).sort().slice(-KEEP_DAYS);
      store.set('daily:results', Object.fromEntries(keep.map((k) => [k, all[k]])));
      return { official: true, result };
    },
  };
}

// ---- sharing -----------------------------------------------------------------------------
// The link points at wherever the game is actually hosted (GitHub Pages subpath,
// localhost, a fork) — origin + path, no query (?day=…), no hash, no index.html.
export function shareUrl() {
  return location.origin + location.pathname.replace(/index\.html$/, '');
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export function fmtClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}
export function shareText(r) {
  return [
    `Verborgen Voorwerpen · Dagpuzzel #${r.n}`,
    `${r.title} ${'⭐'.repeat(r.stars)} ${fmtClock(r.time)}`,
    `🔍 ${r.found}/${r.total} · ${plural(r.misses, 'misser', 'missers')} · ${plural(r.hints, 'hint', 'hints')}`,
    `🔥 ${plural(r.streak, 'dag', 'dagen')} op rij`,
    shareUrl(),
  ].join('\n');
}
