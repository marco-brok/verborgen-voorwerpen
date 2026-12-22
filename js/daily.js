// Dagpuzzel — one puzzle per calendar day, the same for every player.
//
// There is no server: everything is derived from the DATE. The day key is the
// calendar date in Europe/Amsterdam (not UTC — toISOString would flip the puzzle at
// 01:00 or 02:00 Dutch time), and a seeded PRNG turns that key into a scene, its
// targets and (from round 2 on) where every object is hidden. Two phones on the same
// day therefore play the same puzzle without ever talking to each other, which is
// also what makes a shared result comparable.
//
// ==== THE STABILITY RULE (read this before touching any scene data) ====
// A day's puzzle is a pure function of (date, the data that was ELIGIBLE on that date).
// Data becomes eligible through `since: 'YYYY-MM-DD'` (CONTRACT.md "Round 2"):
//   * a scene with top-level `since` joins the daily rotation on that day;
//   * an object or spot with `since` can be a daily target / placement from that day;
//   * anything WITHOUT `since` inherits its parent's (object → scene, spot → object).
// So adding data never changes a day before its `since` — past and today's puzzles
// stay exactly what players played. Three guards make that hold even when a `since`
// is forgotten (fail CLOSED: forgotten data stays out of the daily, it never leaks
// into the past):
//   1. LAUNCH: the four launch scenes and their 16 objects each are frozen below. They
//      are always eligible whatever their files say; anything ELSE in a launch
//      scene without its own `since` (a new object, any spot) is never eligible.
//   2. A non-launch scene without a valid top-level `since` is never in the daily.
//   3. Scene rotation runs in ERAS: an era starts on each distinct scene `since`, and
//      days before the first one use the launch algorithm unchanged. A scene added
//      with since S therefore cannot move any day before S.
// Rules per day (dailyRules): before ROUND2 (2026-12-23) — 8 targets, every object at
// spot 0 (the round-1 puzzles, unchanged); from ROUND2 — 10 targets (Normaal) and a
// seeded hiding spot per object. Objects not yet eligible are not drawn at all, so an
// old day looks exactly as it did.
// js/scenes/index.js repeats every scene's `since`, so the day is known without loading any room
// (tools/check-scenes.mjs checks that it says the same as the scene files).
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

// ---- what is eligible on which day ----------------------------------------------------------
export const ROUND2 = '2026-12-23';     // first day of the round-2 rules (10 targets, spots)
const NEVER = '9999-12-31';             // effective `since` of data that must stay out of the daily
const ALWAYS = '0000-01-01';            // effective `since` of launch content (also before the epoch, for ?day= tests)
// Frozen launch content (see the stability rule at the top). Never edit.
const LAUNCH = {
  keuken: 'sleutel wekker vlinder eendje muis vingerhoed kaars schaar dobbelsteen potlood ring bril hartje theezakje munt lepel',
  zolder: 'spin harmonica sleutel vlinder kompas kaars bril zakhorloge dobbelsteen muis tol veer schaar trompet teddybeer kroon',
  strand: 'vlinder ijsje vis pet horloge zonnebril eendje fles anker slipper zeester krab zonnebrand munt sleutel telefoon',
  studeerkamer: 'sleutel potlood zandloper dobbelsteen uil kompas ganzenveer zakhorloge vergrootglas schaar paard envelop bril vlinder munt muis',
};
const LAUNCH_OBJECTS = Object.fromEntries(Object.entries(LAUNCH).map(([k, v]) => [k, new Set(v.split(' '))]));
export const isLaunchScene = (id) => Object.prototype.hasOwnProperty.call(LAUNCH, id);
const later = (a, b) => (a > b ? a : b);
const ownSince = (x) => (isValidKey(x?.since) ? x.since : null);

// Effective `since` of a scene: launch scenes ALWAYS; others need a valid own `since`.
// Accepts a scene object, a { id, since } stub or a bare id string.
export function sceneSince(s) {
  const id = typeof s === 'string' ? s : s?.id;
  if (isLaunchScene(id)) return ALWAYS;
  return (typeof s === 'object' && ownSince(s)) || NEVER;
}
export function objectSince(scene, o) {
  const ss = sceneSince(scene);
  if (isLaunchScene(scene.id)) return LAUNCH_OBJECTS[scene.id].has(o.id) ? ALWAYS : later(ownSince(o) || NEVER, ss);
  return later(ownSince(o) || ss, ss);
}
// Spot k (1-based; spot 0 is the object's own x/y and is as old as the object).
export function spotSince(scene, o, k) {
  const os = objectSince(scene, o);
  if (k === 0) return os;
  const sp = o.spots?.[k - 1];
  if (!sp) return NEVER;
  return later(ownSince(sp) || (isLaunchScene(scene.id) ? NEVER : os), os);
}

// What a given day's daily uses.
export function dailyRules(key) {
  return key < ROUND2
    ? { difficulty: 'makkelijk', targets: 8, spots: false }
    : { difficulty: 'normaal', targets: 10, spots: true };
}

// ---- the puzzle --------------------------------------------------------------------------
// Scenes rotate in cycles: every block of N days (N = number of scenes) plays each
// scene once, in a seeded order per cycle — so a scene never comes back for N days
// at most… except across a cycle boundary, where the new cycle's first scene could
// equal the old cycle's last. Swapping its first two fixes that without looking
// further back (the swap never touches the LAST slot, which is what the next cycle
// compares against), so it stays a pure function of the date.
//
// `scenes`: ids or { id, since } (scene objects work too). Days before the first
// non-launch `since` run the launch algorithm on the launch scenes — byte for byte
// what puzzle #1 was generated with. From each `since` on a new ERA starts: cycles
// count from the era's first day over the scenes eligible then, seeded per era, and
// the era's first cycle avoids repeating the day before it.
function launchSceneFor(key, ids) {
  const N = ids.length;
  if (N === 0) return null;
  if (N === 1) return ids[0];
  const idx = daysBetween(EPOCH, key);
  if (N === 2) return ids[((idx % 2) + 2) % 2];
  const c = Math.floor(idx / N);
  const sorted = ids.slice().sort();          // registry ORDER must not matter
  const perm = seededShuffle(sorted, `vv-daily-cycle-${c}`);
  const prev = seededShuffle(sorted, `vv-daily-cycle-${c - 1}`);
  if (perm[0] === prev[N - 1]) [perm[0], perm[1]] = [perm[1], perm[0]];
  return perm[idx - c * N];
}

export function sceneFor(key, scenes) {
  const list = scenes.map((s) => ({ id: typeof s === 'string' ? s : s.id, since: sceneSince(s) }))
    .filter((s, i, a) => s.since !== NEVER && a.findIndex((t) => t.id === s.id) === i);
  const eraStart = list.filter((s) => s.since !== ALWAYS && s.since <= key).map((s) => s.since).sort().pop();
  if (!eraStart) return launchSceneFor(key, list.filter((s) => s.since === ALWAYS).map((s) => s.id));
  const sorted = list.filter((s) => s.since <= key).map((s) => s.id).sort();
  const N = sorted.length;
  const idx = daysBetween(eraStart, key);
  if (N <= 2) return sorted[idx % N];
  const c = Math.floor(idx / N);
  const perm = seededShuffle(sorted, `vv-daily-era-${eraStart}-cycle-${c}`);
  const prevLast = c === 0
    ? sceneFor(addDays(eraStart, -1), scenes)   // the previous era's last day (bounded recursion)
    : seededShuffle(sorted, `vv-daily-era-${eraStart}-cycle-${c - 1}`)[N - 1];
  if (perm[0] === prevLast) [perm[0], perm[1]] = [perm[1], perm[0]];
  return perm[idx - c * N];
}

// The day's targets: a seeded pick from the scene's object ids, sorted first so the
// result does not depend on the order objects happen to be listed in the file.
export function targetsFor(key, objectIds, n) {
  return seededShuffle(objectIds.slice().sort(), `vv-daily-${key}`).slice(0, Math.min(n, objectIds.length));
}

// The whole day's puzzle for a loaded scene:
//   objects — the objects drawn (only those eligible on `key`, in file order)
//   targets — the ids to find
//   spots   — { objectId: spotIndex } (0 = the object's own x/y)
// Each object's spot is seeded by (day, object id) alone, so adding an object or a
// later spot elsewhere never moves it.
export function puzzleFor(key, scene) {
  const rules = dailyRules(key);
  const objects = scene.objects.filter((o) => objectSince(scene, o) <= key);
  const targets = targetsFor(key, objects.map((o) => o.id), rules.targets);
  const spots = {};
  for (const o of objects) {
    let k = 0;
    if (rules.spots) {
      const ok = [0, ...(o.spots || []).map((_, i) => i + 1)].filter((j) => spotSince(scene, o, j) <= key);
      k = ok[Math.floor(mulberry32(hash(`vv-daily-spot-${key}-${o.id}`))() * ok.length)];
    }
    spots[o.id] = k;
  }
  return { ...rules, objects, targets, spots };
}

// ---- results & streak (storage goes through the caller's try/catch store) ---------
// vv:daily:results = { 'YYYY-MM-DD': { time, stars, misses, hints, found, total, scene, title, n, streak, combo? } }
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
    r.combo >= 3 ? `⚡ combo ×${r.combo}` : null,
    `🔥 ${plural(r.streak, 'dag', 'dagen')} op rij`,
    shareUrl(),
  ].filter(Boolean).join('\n');
}
