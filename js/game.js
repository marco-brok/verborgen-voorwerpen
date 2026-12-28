// Verborgen Voorwerpen — game engine + UI.
//
// Screens: menu → play → win (overlay). Scenes are ES modules under js/scenes/
// (format: CONTRACT.md) loaded with dynamic import, so a scene that is missing or
// broken only greys out its own card ("binnenkort") instead of breaking the menu.
//
// Round 2 (CONTRACT.md "Round 2"): every round picks a hiding SPOT per object (free
// play: random, avoiding last round's; the daily: seeded in daily.js), a DIFFICULTY
// sets targets/hints/penalty/tap tolerance for free play, stars are judged per
// target, quick finds chain into COMBOS that take time off, and the very first
// round shows a short coach-mark TUTORIAL.
//
// Optional collaborators are always guarded: audio.js may or may not export
// combo/whoosh/star/streak/tick, and js/music.js is imported dynamically — the game
// runs unchanged without either.
//
// Round 3 (CONTRACT.md "Round 3") lives in its own modules, wired up in the "round 3"
// section below: js/storymode.js (chapters), js/night.js (the flashlight), js/secret.js (Pip),
// js/medals.js + js/album.js (what you collected).
//
// Round 4: free play has a round TYPE (words, shadows, riddles). js/roundtypes.js has the
// rules and the trays of the new two; G.type is always 'woorden' in the daily and the story.
//
// Round 5: in the second story found objects are USED and a chapter may end with a lock. All of
// that is js/uses.js; without `uses` in the chapter every call to it here does nothing.
//
// Round 7: a case (js/casemode.js) searches its rooms in quest rounds: no clock, nothing costs anything, and some of
// the targets are traces, which open a card. All of that hangs on G.quest, null in every other round; see "quest round".
//
// "Verstop het zelf" (js/hide.js): somebody else chose the things and their places. G.hide holds what the link said,
// null in every other round; see showWin and leaveRound.
//
// Every path here is relative: the site is served from a GitHub Pages subpath.

import { SCENES, FRESH, ROOMS } from './scenes/index.js';
import { createViewport } from './viewport.js';
import * as sfx from './audio.js';
import { confetti } from './confetti.js';
import * as daily from './daily.js';
import { createNight } from './night.js';
import { createSecret } from './secret.js';
import { createProgress } from './medals.js';
import { createAlbum, createMedalToast } from './album.js';
import { createStory } from './storymode.js';
import { ROUND_TYPES, DEFAULT_TYPE, createBoard } from './roundtypes.js';
import { createDifferences } from './differences.js';
import { createCover } from './cover.js';
import { createTabs, createPuzzles, createGoOn, whenNear } from './menutabs.js';
import { createStills } from './stills.js';
import { createUses } from './uses.js';
import { createQuestTray } from './questtray.js';
import { players } from './players.js';
import { createWho } from './who.js';
import { measure } from './measure.js';

// ---- tuning --------------------------------------------------------------------
// Difficulty (free play; the daily picks its own via daily.dailyRules). `tol` is the
// tap tolerance in scene units around a target's box. Round 1 played like Makkelijk,
// which is why old bests migrate there.
const DIFFS = {
  makkelijk: { label: 'Makkelijk', targets: 8, hints: 3, missPen: 10_000, tol: 25 },
  normaal: { label: 'Normaal', targets: 10, hints: 3, missPen: 10_000, tol: 20 },
  moeilijk: { label: 'Moeilijk', targets: 12, hints: 2, missPen: 15_000, tol: 14 },
};
const DEFAULT_DIFF = 'normaal';
const HINT_PENALTY = 15_000;   // ms added per hint
const COMBO_MS = 4_000;        // a find within this long after the previous one extends the chain
const COMBO_BONUS = 2_000;     // ms taken off per link: chain n → (n − 1) × this …
const COMBO_STEP_MAX = 4_000;  // … but never more than this for one find,
const COMBO_TOTAL_MAX = 20_000; // and never more than this per round. Uncapped, a chain of n took
                                // n(n−1) s off — a fast 12-chain erased 2 minutes, i.e. the whole clock.
const SPAM_MISSES = 4;         // more than this many misses …
const SPAM_WINDOW = 3_000;     // … within this window …
const SPAM_LOCK = 2_000;       // … locks tapping for this long
const TOLERANCE_PX = 12;       // tap tolerance is never less than this many screen px (tiny phones)
const MISS_DELAY = 240;        // wait this long before scoring a miss, so a double tap
                               // (= zoom) does not first cost 10 s
const HINT_MS = 3_000;
// Star rule, judged on time PER TARGET so 8, 10 and 12 targets are equally hard to
// ace; shown on the win screen in that round's absolute times. Compared in whole
// seconds, i.e. exactly against the clock the player saw.
const STAR3_S = 7, STAR3_MISSES = 2;     // ★★★: ≤ 7 s per target, no hints, ≤ 2 misses
const STAR2_S = 14, STAR2_HINTS = 1;     // ★★:  ≤ 14 s per target, ≤ 1 hint
const NIGHT_STARS = 1.6;                 // in the dark both limits are this much longer

const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reduceMq.matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmt(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const starLimit = (perTarget, n, night, type) => Math.round(perTarget * n * (night ? NIGHT_STARS : 1) * ROUND_TYPES[type].stars);   // s
function starsFor(ms, hints, misses, n, night = false, type = DEFAULT_TYPE) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  if (s <= starLimit(STAR3_S, n, night, type) && hints === 0 && misses <= STAR3_MISSES) return 3;
  if (s <= starLimit(STAR2_S, n, night, type) && hints <= STAR2_HINTS) return 2;
  return 1;
}
function ruleHtml(n, night = false, type = DEFAULT_TYPE) {
  const { label, more } = ROUND_TYPES[type];
  return `<span>★★★ binnen ${fmt(starLimit(STAR3_S, n, night, type) * 1000)} zonder hints en met hooguit ${STAR3_MISSES} missers</span>`
    + `<span>★★ binnen ${fmt(starLimit(STAR2_S, n, night, type) * 1000)} met hooguit ${STAR2_HINTS} hint · ★ altijd</span>`
    + (more ? `<span>${label}: ${more} keer zoveel tijd${night ? ', in het donker nog eens 1,6 keer' : ''}.</span>`
      : night ? '<span>In het donker krijg je 1,6 keer zoveel tijd.</span>' : '');
}

// Optional sound effects (the sound module grows over time): call only if exported.
function sfxCall(name, ...args) {
  const f = sfx[name];
  if (typeof f !== 'function') return;
  // Before the first user gesture a sound would only create a suspended AudioContext
  // (and a console warning) — e.g. the whoosh of a ?scene= deep link.
  if (typeof sfx.isUnlocked === 'function' && !sfx.isUnlocked()) return;
  try { f(...args); } catch { /* a sound must never break the game */ }
}
// Haptics (Android; iOS Safari has no vibrate). Silent when the sound is muted.
const HAPTIC = { find: 14, combo: [14, 40, 22], miss: [30, 70, 30], win: [30, 60, 30, 60, 90] };
function buzz(kind) {
  if (sfx.isMuted() || typeof navigator.vibrate !== 'function') return;
  try { navigator.vibrate(HAPTIC[kind]); } catch { /* not allowed (no user gesture yet) */ }
}

// What is kept, for the player of now (js/players.js). It never throws, also where storage does.
const { store } = players;

// ---- scene loading ---------------------------------------------------------------
const sceneCache = new Map();
let onScene = () => {};         // the album counts what is in a room as soon as it is loaded
function loadScene(id) {
  if (!/^[a-z0-9_-]+$/i.test(id)) return Promise.reject(new Error('bad scene id'));
  if (!sceneCache.has(id)) {
    sceneCache.set(id, import(`./scenes/${id}.js`).then((m) => {
      const s = m.default;
      if (!s || typeof s.background !== 'string' || !Array.isArray(s.objects) || s.objects.length < 1) {
        throw new Error(`scene ${id} does not follow the contract`);
      }
      // Ambient animation CSS (CONTRACT.md "living scenes"): injected once per scene.
      // Every selector in it is prefixed with the scene id, so scenes can't collide,
      // and it only applies inside the live play SVG — menu thumbnails are <img>s and stay still.
      if (typeof s.style === 'string' && s.style && !document.getElementById(`scene-style-${id}`)) {
        const st = document.createElement('style');
        st.id = `scene-style-${id}`;
        st.textContent = s.style;
        document.head.appendChild(st);
      }
      const scene = { width: 1600, height: 1000, ...s, id: s.id || id };
      onScene(scene);
      return scene;
    }).catch((e) => { sceneCache.delete(id); throw e; }));      // the next try asks again
  }
  return sceneCache.get(id);
}

// ---- hiding spots ------------------------------------------------------------------
// Spot 0 is the object's own x/y/scale/rotate; spot k is spots[k-1], whose missing
// scale/rotate fall back to the object's own.
const spotCount = (o) => 1 + (Array.isArray(o.spots) ? o.spots.length : 0);
function placement(o, k = 0) {
  const sp = k > 0 ? o.spots?.[k - 1] : null;
  if (!sp) return { x: o.x, y: o.y, scale: o.scale ?? 1, rotate: o.rotate ?? 0, k: 0 };
  return { x: sp.x, y: sp.y, scale: sp.scale ?? o.scale ?? 1, rotate: sp.rotate ?? o.rotate ?? 0, k };
}
// Free play: a random spot per object, avoiding the one it had last round in this
// scene when it has another — so replaying a room really moves things around.
const lastSpots = new Map();   // sceneId → Map(objectId → k)
// `fixed` (a chapter's `spot`): object id → the spot it must have this round.
function randomSpots(scene, fixed = {}) {
  const prev = lastSpots.get(scene.id) || new Map();
  const out = new Map();
  for (const o of scene.objects) {
    let opts = Array.from({ length: spotCount(o) }, (_, k) => k);
    if (opts.length > 1) opts = opts.filter((k) => k !== prev.get(o.id));
    const f = fixed[o.id];
    out.set(o.id, Number.isInteger(f) && f >= 0 && f < spotCount(o) ? f : opts[Math.floor(Math.random() * opts.length)]);
  }
  lastSpots.set(scene.id, out);
  return out;
}

const objTransform = (p) => `translate(${p.x} ${p.y}) rotate(${p.rotate || 0}) scale(${p.scale ?? 1})`;
const objMarkup = (o, p) => `<g class="obj" data-id="${esc(o.id)}" data-spot="${p.k}" transform="${objTransform(p)}">${o.svg}</g>`;

// `objects` (default: all) at `place` (Map id → placement; default: spot 0). A trace with `front` (js/casemode.js) lies
// on the foreground instead of under it; without one there is no such layer.
function sceneMarkup(s, extraDefs = '', objects = s.objects, place = null) {
  const draw = (list) => list.map((o) => objMarkup(o, place?.get(o.id) || placement(o))).join('');
  const front = objects.filter((o) => o.front);
  return `<defs>${s.defs || ''}${extraDefs}</defs>`
    + `<g class="layer-bg">${s.background}</g>`
    + `<g class="layer-objs">${draw(objects.filter((o) => !o.front))}</g>`
    + `<g class="layer-fg" style="pointer-events:none">${s.foreground || ''}</g>`
    + (front.length ? `<g class="layer-front">${draw(front)}</g>` : '');
}

// Engine-only defs; ids prefixed vv- so they never collide with a scene's.
const ENGINE_DEFS = `<filter id="vv-glow" x="-60%" y="-60%" width="220%" height="220%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/>
  <feFlood flood-color="#fff2a8"/><feComposite in2="b" operator="in" result="g"/>
  <feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>`;

// ---- DOM -----------------------------------------------------------------------------
const el = {
  menu: $('#menu'), play: $('#play'), win: $('#win'),
  cards: $('#cards'), zen: $('#opt-zen'), menuMute: $('#menu-mute'),
  frame: $('#frame'), svg: $('#scene'), fx: $('#frame-fx'), toast: $('#toast'),
  pauseCover: $('#pause-cover'), list: $('#find-list'),
  hudTop: $('#hud-top'), hudBottom: $('#hud-bottom'), tray: $('#tray'), trayToggle: $('#tray-toggle'),
  zoomStack: $('#zoom-stack'), safe: $('#safe-probe'),
  fs: $('#btn-fs'), menuFs: $('#menu-fs'), rotateTip: $('#rotate-tip'),
  title: $('#play-title'), count: $('#play-count'), timer: $('#timer'), timerText: $('#timer-text'),
  hint: $('#btn-hint'), hintCount: $('#hint-count'),
  pause: $('#btn-pause'), mute: $('#btn-mute'),
  confetti: $('#confetti'),
  tag: $('#play-tag'), snack: $('#snack'),
  daily: $('#daily'), dailyThumb: $('#daily-thumb'),
  dailyNum: $('#daily-num'), dailyDate: $('#daily-date'), dailyTitle: $('#daily-title'), dailySub: $('#daily-sub'),
  dailyResult: $('#daily-result'), dailyStreak: $('#daily-streak'), dailyCountdown: $('#daily-countdown'),
  dailyPlay: $('#daily-play'), dailyShare: $('#daily-share'), dailyPractice: $('#daily-practice'),
  shareBox: $('#share-box'), shareText: $('#share-text'),
  type: $('#round-type'),
  diff: $('#diff'), diffNote: $('#diff-note'), nightOpt: $('#opt-night'), menuMusic: $('#menu-music'),
  coach: $('#coach'), coachHole: $('#coach-hole'), coachBubble: $('#coach-bubble'),
  coachText: $('#coach-text'), coachStep: $('#coach-step'), coachNext: $('#coach-next'), coachSkip: $('#coach-skip'),
};
const D = daily.createDaily(store);
const board = createBoard({ tray: el.tray, list: el.list, paused: () => G?.pausedAt != null, tick: () => sfxCall('tick') });

// ---- overlay bands ---------------------------------------------------------------------
// The scene runs under every control, so the viewport needs to know how much of
// each screen edge the UI takes: its pan clamp lets the scene travel that far
// further (so nothing can stay stuck under a button), and hints are framed inside
// what is left. Measured from LAYOUT boxes (offsetTop/Left), which ignore
// transforms — so folding the tray away or a button's press animation never moves
// the clamp, and a hint can expand the tray and frame itself in the same tick.
const HUD_AIR = 6;   // px of breathing room between an overlay and "clear"

function layoutBox(node) {
  if (!node || node.offsetParent === null) return null;   // display:none
  let x = 0, y = 0, n = node;
  while (n && n !== el.play) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { left: x, top: y, right: x + node.offsetWidth, bottom: y + node.offsetHeight };
}

function hudInsets() {
  const W = el.play.clientWidth, H = el.play.clientHeight;
  const cs = getComputedStyle(el.safe);
  const safe = (k) => parseFloat(cs[`padding${k}`]) || 0;
  const p = { top: safe('Top'), right: safe('Right'), bottom: safe('Bottom'), left: safe('Left') };
  // Full-width bands: the top bar and the tray (including the handle on top of it).
  const top = layoutBox(el.hudTop);
  if (top) p.top = Math.max(p.top, top.bottom + HUD_AIR);
  for (const n of [el.tray, el.trayToggle, uses.back]) {
    const b = layoutBox(n);
    if (b) p.bottom = Math.max(p.bottom, H - b.top + HUD_AIR);
  }
  // Floating buttons go into whichever band they cost the least screen in: the
  // zoom stack (mid right edge) widens the right band, the hint button above the
  // tray in portrait deepens the bottom band, beside it in landscape costs nothing.
  for (const n of [$('#btn-hint'), el.zoomStack]) {
    const b = layoutBox(n);
    if (!b || b.top >= H - p.bottom || b.bottom <= p.top) continue;
    const addR = W - b.left + HUD_AIR - p.right, addB = H - b.top + HUD_AIR - p.bottom;
    if (addR / W <= addB / H) p.right += Math.max(0, addR); else p.bottom += Math.max(0, addB);
  }
  // The bag (js/uses.js) is the same thing on the left.
  const bag = layoutBox(uses.bag);
  if (bag && bag.top < H - p.bottom) {
    const addL = bag.right + HUD_AIR - p.left, addB = H - bag.top + HUD_AIR - p.bottom;
    if (addL / W <= addB / H) p.left += Math.max(0, addL); else p.bottom += Math.max(0, addB);
  }
  return p;
}

const cover = createCover({ svg: el.svg, onSlow: () => el.play.classList.add('calm') });
const vp = createViewport(el.svg, {
  cover,
  // While the view moves the effects only follow if there are any: it costs a repaint per frame.
  onView: (v, moving) => (!moving || cover.fx.querySelector('.layer-fx > *')) && cover.fx.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`),
  width: 1600, height: 1000, maxZoom: 4,
  box: el.frame,
  insets: hudInsets,
  reducedMotion: reduced,
  ambient: '.layer-bg, .layer-fg',   // held still while the view moves
  onTap: (x, y) => onTap(x, y),
  // A quick second tap on something still to be found is a tap, not a double-tap zoom.
  isTarget: (x, y) => !!(live() && performance.now() >= G.lockUntil && (uses.wants(x, y) || hitTest(x, y) || secret.waiting(x, y))),
  onDoubleTap: () => { if (G?.pendingMiss) { clearTimeout(G.pendingMiss); G.pendingMiss = null; } },
  onChange: (z) => {
    el.svg.classList.toggle('zoomed', z > 1.01);
    $('#btn-zoom-in').disabled = z >= 3.99;
    $('#btn-zoom-out').disabled = z <= 1.01;
    $('#btn-zoom-reset').disabled = z <= 1.01;
  },
});
// Screen resized / rotated / fullscreen toggled → keep the centre, re-clamp.
new ResizeObserver(() => vp.resize()).observe(el.frame);
// Overlays changed size (tray wrapped to two rows, …) → re-clamp to the new bands.
new ResizeObserver(() => {
  el.hudBottom.style.setProperty('--tray-h', `${el.tray.offsetHeight}px`);
  vp.refresh(true);
}).observe(el.tray);
new ResizeObserver(() => vp.refresh(true)).observe(el.hudTop);

// ---- screens --------------------------------------------------------------------------
// Switching is instant for the game state; the transition is only paint. The screen
// being left keeps showing (class `leaving`, inert) while the new one animates in
// over or out from under it — transform/opacity only, and nothing at all with
// reduced motion.
let screenAnims = [];
let leaveT = 0;
// In DOM order, i.e. bottom to top: the menu, its sub-pages (album, story, puzzles), the play screen.
const SCREENS = () => document.querySelectorAll('#app > .screen');
// `instant`: from one tab of the menu to another (js/menutabs.js).
function show(screen, instant = false) {
  const prev = [...SCREENS()].find((s) => s.classList.contains('active'));
  for (const s of SCREENS()) s.classList.toggle('active', s === screen);
  for (const a of screenAnims) a.cancel();
  screenAnims = [];
  clearTimeout(leaveT);
  for (const s of SCREENS()) s.classList.remove('leaving');
  if (!prev || prev === screen || instant || reduced()) return;
  if (prev === el.play || screen === el.play) sfxCall('whoosh', screen === el.play ? 'in' : 'out');
  prev.classList.add('leaving');
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  const anim = (node, kf, o) => { if (node) screenAnims.push(node.animate(kf, { easing: ease, fill: 'backwards', ...o })); };
  let ms;
  if (screen === el.play) {
    // The scene zooms in over the menu; the bars slide in a beat later.
    ms = 450;
    anim(el.play, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    anim(el.frame, [{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: ms });
    anim(el.hudTop, [{ transform: 'translateY(-24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: 140 });
    anim(el.hudBottom, [{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: 180 });
    anim($('.menu-inner', prev), [{ transform: 'none' }, { transform: 'scale(.96)' }], { duration: ms, fill: 'forwards' });
  } else if (prev !== el.play) {
    // Menu ↔ story/album: the sub-page lies on top, so it is always the one that moves.
    ms = 260;
    const away = [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }];
    if (screen === el.menu) anim(prev, away.reverse(), { duration: ms, fill: 'forwards', easing: 'ease-in' });
    else anim(screen, away, { duration: ms });
  } else {
    // Back to the menu: the scene fades and drifts away, the menu settles in under it.
    ms = 400;
    anim(el.play, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards', easing: 'ease-in' });
    anim(el.frame, [{ transform: 'none' }, { transform: 'scale(1.06)' }], { duration: ms, fill: 'forwards' });
    anim($('.menu-inner', screen), [{ transform: 'translateY(18px) scale(.98)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ms, delay: 60 });
  }
  leaveT = setTimeout(() => {
    prev.classList.remove('leaving');
    for (const a of screenAnims) if (a.effect?.getTiming().fill === 'forwards') a.cancel();
  }, ms + 40);
}

// ---- menu --------------------------------------------------------------------------------
const cardById = new Map();

// Runs when the Spelen tab is first opened.
function buildMenu() {
  el.cards.innerHTML = '';
  const older = SCENES.filter((id) => !FRESH.includes(id));
  const head = (text) => { const h = document.createElement('h2'); h.className = 'cards-sub'; h.textContent = text; el.cards.append(h); };
  [...FRESH, ...older].forEach((id, i) => {
    if (FRESH.length && i === 0) head('Nieuw');
    if (FRESH.length && i === FRESH.length) head('Eerdere kamers');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card loading';
    card.disabled = true;
    card.dataset.scene = id;
    card.innerHTML = `
      <div class="thumb"></div>
      <div class="card-body">
        <h3 class="card-title">Laden…</h3>
        <div class="card-best"></div>
      </div>`;
    el.cards.append(card);
    cardById.set(id, card);
    const known = ROOMS[id];
    if (!known) { loadScene(id).then((s) => fillCard(card, s)).catch(() => soonCard(card)); return; }
    fillCard(card, { id, title: known.title, thumbColor: known.color });
  });
}

// ---- difficulty ------------------------------------------------------------------------------
const nightOn = () => store.get('night', false) === true;   // free play's "Nacht" switch
const diffId = () => (DIFFS[store.get('difficulty', DEFAULT_DIFF)] ? store.get('difficulty', DEFAULT_DIFF) : DEFAULT_DIFF);
const typeId = () => { const t = store.get('roundType', DEFAULT_TYPE); return Object.hasOwn(ROUND_TYPES, t) ? t : DEFAULT_TYPE; };
function syncDiff() {
  const d = diffId(), D0 = DIFFS[d], ty = typeId(), T0 = ROUND_TYPES[ty];
  for (const r of el.type.querySelectorAll('input')) r.checked = r.value === ty;
  for (const r of el.diff.querySelectorAll('input')) r.checked = r.value === d;
  $('#chip-now').textContent = [T0.label, D0.label, nightOn() && 'Nacht', el.zen.checked && 'Zen'].filter(Boolean).join(' · ');
  el.diffNote.textContent = `${D0.targets} ${T0.noun} · ${D0.hints} hints · misser +${D0.missPen / 1000}\u00a0s${nightOn() || T0.stars > 1 ? ' · meer tijd voor sterren' : ''}`;
  for (const [id, card] of cardById) if (!card.classList.contains('soon') && !card.classList.contains('loading')) updateCardBest(card, id);
}

// Bests are kept per scene PER difficulty: vv:best:<scene>:<difficulty>. Round 1 kept
// one per scene (vv:best:<scene>, 8 targets) — that is Makkelijk now, so it is read as
// Makkelijk's (merged with any newer one) and never deleted.
// A night round has its own best: the same key with :nacht behind it. So does each round type
// but Woorden, whose keys are the old ones: vv:best:<scene>:<difficulty>:schaduw[:nacht].
const bestKey = (id, d, night = false, type = DEFAULT_TYPE) => `best:${id}:${d}${type === DEFAULT_TYPE ? '' : `:${type}`}${night ? ':nacht' : ''}`;
const okBest = (b) => (b && Number.isFinite(b.time) ? { time: b.time, stars: clamp(+b.stars || 1, 1, 3) } : null);
function mergeBest(a, b) {
  if (!a || !b) return a || b;
  return { time: Math.min(a.time, b.time), stars: Math.max(a.stars, b.stars) };
}
function getBest(id, d, night = false, type = DEFAULT_TYPE) {
  const b = okBest(store.get(bestKey(id, d, night, type), null));
  return d === 'makkelijk' && !night && type === DEFAULT_TYPE ? mergeBest(b, okBest(store.get('best:' + id, null))) : b;
}

function fillCard(card, s) {
  card.classList.remove('loading');
  card.disabled = false;
  card.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
  $('.card-title', card).textContent = s.title || s.id;
  whenNear(card, () => loadScene(s.id).then((full) => $('.thumb', card).prepend(still(full)), () => soonCard(card)));
  card.onclick = () => { sfx.click(); startScene(s.id); };
  updateCardBest(card, s.id);
}

// The whole scene as an <img> data URI. Being its own document it cannot clash with the play
// screen's ids (and display:none gradients). The menu shows small photographs of it (js/stills.js).
const sceneUri = (s, w = s.width, h = s.height) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${s.width} ${s.height}">${sceneMarkup(s)}</svg>`);
const still = createStills(sceneUri);
function thumbImg(s) {
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.onerror = () => img.remove();
  img.src = sceneUri(s);
  return img;
}

function soonCard(card) {
  card.classList.remove('loading');
  card.classList.add('soon');
  card.disabled = true;
  $('.card-title', card).textContent = 'Binnenkort';
  $('.card-best', card).innerHTML = '';
}

function starIcons(n) {
  return [1, 2, 3].map((i) => `<svg class="mini-star${i <= n ? ' on' : ''}" aria-hidden="true"><use href="#i-star"/></svg>`).join('');
}

function updateCardBest(card, id) {
  const best = getBest(id, diffId(), nightOn(), typeId());
  $('.card-best', card).innerHTML = `<span class="stars-mini">${starIcons(best?.stars || 0)}</span>${best ? `<span class="best-time">${fmt(best.time)}</span>` : ''}`;
  card.setAttribute('aria-label', `${$('.card-title', card).textContent}, ${best ? `${best.stars} van 3 sterren, beste tijd ${fmt(best.time)}` : 'nog niet gespeeld'}`);
}

function goMenu() {
  endRound();
  puzzles.leave();
  closeWin(true);
  closeShareBox();
  for (const [id, card] of cardById) if (!card.classList.contains('soon') && !card.classList.contains('loading')) updateCardBest(card, id);
  renderDaily();
  renderModeCards();
  puzzles.refresh();
  goOn.render();
  greet();
  show(el.menu);
  setMood('menu');
  hide?.leave();
  hide?.forget();
  // Drop ?scene= (a reload should land on the menu) but keep the ?day= test override.
  const q = new URLSearchParams(location.search);
  if (q.has('scene')) {
    q.delete('scene');
    const rest = q.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
  }
}

// ---- Dagpuzzel (menu card) ---------------------------------------------------------------
// Which day the card shows. Captured when the card is rendered, so a round started
// at 23:59 is still that day's puzzle when it ends at 00:02.
let dailyDay = null;
let dailyScene = null;      // the loaded scene object for dailyDay, or null
let dailyRender = 0;        // guards against a slow scene load landing on a newer render

// The rotation needs every registered scene's `since` (a new scene joins the daily on
// its own date — daily.js). The registry repeats it, so only the daily's own room is loaded
// (tools/check-scenes.mjs keeps the two the same).
const sceneMeta = SCENES.map((id) => ({ id, since: ROOMS[id]?.since }));
async function dailyPuzzle(key) {
  const id = daily.sceneFor(key, sceneMeta);
  return { key, n: daily.puzzleNumber(key), sceneId: id, rules: daily.dailyRules(key) };
}
const COUNT_WORD = { 8: 'acht', 10: 'tien', 12: 'twaalf' };

async function renderDaily() {
  const key = daily.todayKey();
  const token = ++dailyRender;
  dailyDay = key;
  const p = await dailyPuzzle(key);
  if (token !== dailyRender) return;
  const res = D.result(key);
  const st = D.streak(key);
  tabs.dot(!res);

  el.dailyNum.textContent = `Dagpuzzel #${p.n}`;
  el.dailyDate.textContent = res ? 'Opgelost' : daily.dutchDate(key);
  el.daily.classList.toggle('done', !!res);

  el.dailySub.hidden = !!res;
  if (res) {
    el.dailyResult.hidden = false;
    el.dailyResult.innerHTML = `<span class="stars-mini" aria-label="${res.stars} van 3 sterren">${starIcons(res.stars)}</span>`
      + `<span class="daily-time">${fmt(res.time)}</span>`
      + `<span class="daily-detail">${res.misses} ${res.misses === 1 ? 'misser' : 'missers'} · ${res.hints} ${res.hints === 1 ? 'hint' : 'hints'}</span>`;
  } else {
    const n = p.rules.targets;
    const word = String(COUNT_WORD[n] || n);
    el.dailySub.textContent = `${word[0].toUpperCase()}${word.slice(1)} voorwerpen, voor iedereen dezelfde.`;
    el.dailyResult.hidden = true;
  }
  el.dailyStreak.hidden = st.streak < 1;
  el.dailyStreak.innerHTML = `<span class="flame" aria-hidden="true">🔥</span>${st.streak} ${st.streak === 1 ? 'dag' : 'dagen'} op rij`;
  el.dailyPlay.hidden = !!res;
  el.dailyShare.hidden = !res;
  el.dailyPractice.hidden = !res;
  el.dailyCountdown.hidden = !res;
  tickCountdown();

  if (dailyScene?.id === p.sceneId) { fillDaily(dailyScene); return; }
  el.daily.classList.add('loading');
  el.dailyPlay.disabled = true;
  el.dailyTitle.textContent = 'Laden…';
  if (!p.sceneId) return;
  loadScene(p.sceneId).then((s) => { if (token === dailyRender) { dailyScene = s; fillDaily(s); } })
    .catch(() => {
      if (token !== dailyRender) return;
      el.daily.classList.remove('loading');
      el.daily.classList.add('broken');
      el.dailyTitle.textContent = 'Vandaag even niet';
      el.dailySub.hidden = false;
      el.dailySub.textContent = 'De kamer kon niet geladen worden. Probeer het straks nog eens.';
    });
}

function fillDaily(s) {
  el.daily.classList.remove('loading', 'broken');
  el.daily.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
  el.dailyTitle.textContent = s.title || s.id;
  el.dailyPlay.disabled = false;
  if ($('img', el.dailyThumb)?.dataset.scene !== s.id) whenNear(el.dailyThumb, () => {
    const img = still(s);
    img.dataset.scene = s.id;
    $('img', el.dailyThumb)?.remove();
    el.dailyThumb.prepend(img);
  });
}

// "Nieuwe puzzel over 3:12:45" — to the real midnight in Amsterdam. When it runs
// out (and no ?day= override pins the date) the card re-renders for the new day.
function tickCountdown() {
  const ms = daily.msToMidnight();
  if (!daily.overrideDay() && dailyDay && daily.todayKey() !== dailyDay) { renderDaily(); return; }
  if (el.dailyCountdown.hidden) return;
  const s = Math.ceil(ms / 1000);
  const hms = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  el.dailyCountdown.innerHTML = `Nieuwe puzzel over <b>${hms}</b>`;
}
setInterval(() => { if (el.menu.classList.contains('active')) tickCountdown(); }, 1000);

async function startDaily() {
  const key = dailyDay || daily.todayKey();
  try {
    const p = await dailyPuzzle(key);
    const s = await loadScene(p.sceneId);
    const pz = daily.puzzleFor(key, s);
    startRound(s, {
      key, n: p.n, practice: !!D.result(key),
      diff: pz.difficulty, targets: pz.targets, objects: pz.objects, spots: pz.spots,
    });
  } catch (err) {
    console.warn(err);
    show(el.menu);
    flashMenuNotice('De dagpuzzel kon niet geladen worden.');
  }
}

// ---- sharing ----------------------------------------------------------------------------------
// Web Share where there is one (phones), else the clipboard with a "Gekopieerd!",
// else the text in a box to select by hand. A dismissed share sheet is not an error.
async function shareResult(key) {
  const res = D.result(key);
  if (!res) return;
  return shareOut(daily.shareText(res));
}
// Says how it went: 'shared', 'copied', 'shown', or false when the player thought better of it.
async function shareOut(text, title) {
  if (navigator.share) {
    try { await navigator.share({ text }); return 'shared'; }
    catch (e) { if (e?.name === 'AbortError') return false; /* else fall through */ }
  }
  return copyOut(text, title);
}
async function copyOut(text, title) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    showSnack('Gekopieerd! Plak het in een bericht.');
    return 'copied';
  } catch {
    openShareBox(text, title);
    return 'shown';
  }
}
function openShareBox(text, title = 'Deel je uitslag') {
  $('#share-title').textContent = title;
  el.shareText.value = text;
  el.shareBox.hidden = false;
  el.shareText.focus({ preventScroll: true });
  el.shareText.select();
}
function closeShareBox() {
  if (el.shareBox.hidden) return;
  el.shareBox.hidden = true;
  (el.win.hidden ? el.dailyShare : $('#btn-share')).focus?.({ preventScroll: true });
}
let snackT = 0;
function showSnack(text, ms = 2200) {
  el.snack.textContent = text;
  el.snack.classList.add('show');
  clearTimeout(snackT);
  snackT = setTimeout(() => el.snack.classList.remove('show'), ms);
}

// ---- game state ------------------------------------------------------------------------------
let G = null;
let roundToken = 0;
let timerIv = 0;

async function startScene(id, opts) {
  try {
    const s = await loadScene(id);
    startRound(s, null, opts);
  } catch (err) {
    console.warn(err);
    show(el.menu);
    flashMenuNotice('Deze kamer kon niet geladen worden.');
  }
}

// A chapter or a case counts itself, and trying out what you hid yourself is not playing.
function countRound(step) {
  const { daily: dly, hide: hid, story: chap, type, diffKey, scene } = G;
  if (chap || hid?.mine) return;
  const kamer = scene.id;
  if (dly) measure.of('Dagpuzzel')(step, diffKey, { kamer, soort: dly.practice ? 'oefenen' : '' });
  else if (hid) measure.of('Verstopt door een ander')(step, undefined, { kamer, soort: type });
  else measure.of('Kamer zoeken')(step, diffKey, { kamer, soort: type });
}

// `dly` (Dagpuzzel only): { key, n, practice, diff, targets, objects, spots } — the
// day's fixed targets, drawn objects and spots (daily.puzzleFor); always timed.
// `opts.hide` (js/hide.js): { mine, from, objects, place, type?, back } — these objects in these places, all of them to be found.
// `opts.tutorial` forces the coach marks (they also show on the first round ever).
// `opts.story` (js/storymode.js only): { index, chapter } — the chapter's own targets, hints
// and night, on Normaal's penalty and tolerance; spots are random like in free play. With `quest` in it: see "quest round".
function startRound(scene, dly = null, opts = {}) {
  endRound();
  closeWin();
  const chap = opts.story || null;   // { index, chapter }
  const hid = opts.hide || null;
  const quest = chap?.quest || null, help = quest?.level === 'samen';
  const diffKey = dly ? dly.diff : chap || hid ? DEFAULT_DIFF : diffId();
  const diff = chap ? { ...DIFFS[help ? 'makkelijk' : DEFAULT_DIFF], hints: quest ? Infinity : chap.chapter.hints } : DIFFS[diffKey] || DIFFS[DEFAULT_DIFF];
  const type = dly || chap ? DEFAULT_TYPE : hid?.type || typeId();
  const objects = hid ? hid.objects : dly ? dly.objects : scene.objects;
  const spots = hid ? null : dly ? new Map(Object.entries(dly.spots)) : randomSpots(scene, chap?.chapter.spot);
  const place = hid ? hid.place : new Map(objects.map((o) => [o.id, placement(o, spots.get(o.id) || 0)]));
  const ids = hid ? shuffle(objects.map((o) => o.id)) : dly ? dly.targets.slice() : chap ? chap.chapter.targets.slice() : shuffle(objects.map((o) => o.id)).slice(0, Math.min(diff.targets, objects.length));
  const byId = new Map(objects.map((o) => [o.id, o]));
  const tutorial = !!opts.tutorial || !store.get('tutorial', false);
  const now = performance.now();
  G = {
    token: ++roundToken,
    scene, byId, place,
    diffKey, diff, type,
    targets: ids,
    targetSet: new Set(ids),
    found: new Set(),
    misses: 0, hintsLeft: diff.hints, hintsUsed: 0,
    penalty: 0, bonus: 0,
    chain: 0, lastFindAt: null, bestCombo: 0,
    // The tutorial holds the clock exactly like a pause (without the cover).
    t0: now, pausedAt: tutorial ? now : null, pausedTotal: 0,
    tutorial,
    lockUntil: 0, missTimes: [],
    pendingMiss: null, hintActive: false,
    // Zen never applies to the daily: its result is shared and compared.
    zen: dly ? false : !!quest || el.zen.checked,
    daily: dly,
    story: chap, hide: hid, night: dly || hid ? false : chap ? !!chap.chapter.night : nightOn(),
    over: false, final: 0,
    // quest round: finds still flying to the tray, traces whose card is still to come, misses in a row, since when it is quiet
    quest, air: 0, cards: [], showing: false, foundAt: 0, inARow: 0, quiet: 0,
  };

  el.svg.innerHTML = sceneMarkup(scene, ENGINE_DEFS, objects, place);
  cover.fx.innerHTML = '<g class="layer-fx"></g>';
  secret.place(scene, !dly && !hid);      // he could sit on top of what somebody hid
  el.svg.setAttribute('aria-label', `Zoekplaat: ${scene.title || scene.id}`);
  el.title.textContent = scene.title || scene.id;
  el.tag.hidden = !dly;
  el.tag.classList.toggle('practice', !!dly?.practice);
  el.tag.innerHTML = dly ? `<span class="tag-word">Dagpuzzel </span>#${dly.n}${dly.practice ? '<span class="tag-prac"> · oefenronde</span>' : ''}` : '';
  if (hid) { el.tag.hidden = false; el.tag.textContent = hid.mine ? 'Proef' : hid.from ? `Van ${hid.from}` : 'Verstopt'; }
  if (chap) {
    el.tag.hidden = false;
    el.tag.innerHTML = quest ? esc(quest.tag) : `<span class="tag-word">Hoofdstuk </span>${chap.index + 1}`;
  }
  $('#btn-back').setAttribute('aria-label', quest ? quest.back : chap ? 'Terug naar de hoofdstukken' : hid?.mine ? 'Terug naar verstoppen' : 'Terug naar menu');
  $('#btn-pause-menu').textContent = quest ? quest.menu : chap ? 'Naar de hoofdstukken' : hid?.mine ? 'Terug naar verstoppen' : 'Naar het menu';
  $('.pause-card p', el.play).textContent = quest ? `${quest.lead}\nNeem rustig de tijd.` : PAUSE_TEXT;
  document.title = `${dly ? `Dagpuzzel #${dly.n} · ` : ''}${scene.title || scene.id} · Verborgen Voorwerpen`;
  el.play.classList.toggle('zen', G.zen);
  el.play.classList.toggle('quest', !!quest);
  el.fx.innerHTML = '';
  vp.cancelGesture();

  uses.start(chap?.chapter, byId);
  // What still has to come out of something is on the list from the start, as a "?", at the end.
  const names = ids.map((id) => byId.get(id)).sort((a, b) => uses.later(a.id) - uses.later(b.id) || a.name.localeCompare(b.name, 'nl'));
  if (!board.start(type, scene, ids.map((id) => byId.get(id)))) el.list.innerHTML = names.map((o) => (uses.later(o.id) ? uses.laterItem(o) : `
    <li data-id="${esc(o.id)}">${listItem(o)}</li>`)).join('');
  if (quest) questTray.start({ scene, lead: quest.lead, things: names.filter((o) => !o.trace), traces: ids.map((id) => byId.get(id)).filter((o) => o.trace), asks: quest.asks, help });

  el.list.dataset.count = String(ids.length);

  countRound('begonnen');
  hidePause();
  setTray(true);
  show(el.play);
  vp.resize();
  vp.reset(false);
  // The tray lies over the bottom of the room. What is asked first must not be behind it: only its height, not its place.
  if (quest) vp.ensureVisible(800, place.get(questTray.now).y, 70, false);
  night.start(G.night);
  startCover();
  uses.hide();
  updateHud();
  timerIv = setInterval(quest ? watchQuiet : updateTimer, 250);
  setMood(scene.id);
  aim.x = 800; aim.y = 500;
  el.frame.focus({ preventScroll: true });
  if (G.tutorial) startCoach();
  else startToast();
}
const listItem = (o) => `<span class="tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span><span class="name">${esc(o.name)}</span>`;
// Paint the room to a bitmap for zooming and panning (js/cover.js), once the round is running.
function startCover() {
  const { scene, byId, place, targetSet } = G;
  const all = [...byId.values()], pip = el.svg.querySelector('.layer-objs > .secret')?.outerHTML || '';
  const markup = (list) => sceneMarkup(scene, ENGINE_DEFS, list, place).replace('</g><g class="layer-fg"', () => `${pip}</g><g class="layer-fg"`);
  // A trace that stays never leaves the bitmap; its tick is what comes later.
  const [stay, go] = [true, false].map((k) => [...targetSet].filter((id) => !!byId.get(id).stays === k));
  const ticks = stay.map((id) => ({ id: `seen:${id}`, at: seenAt(sceneBox(id)) }));
  cover.start({
    full: markup(all) + ticks.map((t) => seenMark(t.at)).join(''), bare: markup(all.filter((o) => !go.includes(o.id))),
    boxes: [...go.map((id) => ({ id, ...sceneBox(id), later: uses.later(id) })),
      ...ticks.map(({ id, at }) => ({ id, x: at.x - SEEN_R - 2, y: at.y - SEEN_R - 2, w: 2 * SEEN_R + 4, h: 2 * SEEN_R + 4, later: true }))],
    pxPerUnit: Math.min(3, window.devicePixelRatio || 1) / vp.unitsPerPx(),
    calm: () => !vp.moving && (live() || uses.looking),
  });
}

function startToast() {
  const dly = G.daily;
  maybeRotateTip();
  // On its side a phone has no room for it: it would lie over what is searched for. The tray says it there.
  if (G.quest) { if (!matchMedia('(max-height: 500px) and (orientation: landscape)').matches) say(G.quest.lead, 4500); return; }
  const n = G.targets.length;
  showToast(dly?.practice ? 'Oefenronde: je uitslag van vandaag blijft staan'
    : G.hide ? (G.hide.from ? `Vind jij alles van ${G.hide.from}?` : 'Vind jij alles?')
    : dly || G.story ? `Zoek ${n} voorwerpen!` : `${G.diff.label}: ${ROUND_TYPES[G.type].goal(n)}`, dly?.practice ? 2400 : 1800);
  if (G.night) nightTip();
}

function endRound() {
  clearInterval(timerIv);
  if (G?.pendingMiss) clearTimeout(G.pendingMiss);
  G = null;
  cover.clear();
  board.clear();
  questTray.clear();
  uses.stop();
  closeCoach();
  el.fx.innerHTML = '';
  document.title = 'Verborgen Voorwerpen';
  document.querySelectorAll('.flyer').forEach((f) => f.remove());
  hideRotateTip();
}

const live = () => G && !G.over && G.pausedAt == null;
const elapsed = () => (G.pausedAt ?? performance.now()) - G.t0 - G.pausedTotal;
// Penalties add, combo bonuses subtract — never below zero.
const scoreTime = () => Math.max(0, elapsed() + G.penalty - G.bonus);

function updateTimer() {
  if (!G) return;
  // Only the text span: the timer also hosts the floating "+10s" badge.
  // Written only when it changes: every write repaints, and that is slow over a busy scene.
  const text = G.zen ? 'Zen' : fmt(G.over ? G.final : scoreTime());
  if (el.timerText.textContent !== text) el.timerText.textContent = text;
}
function updateHud() {
  if (!G) return;
  updateTimer();
  el.count.textContent = `${G.found.size} / ${G.targets.length}`;
  el.hintCount.textContent = G.quest ? '' : String(G.hintsLeft);
  el.hint.disabled = G.hintsLeft <= 0 || G.over;
  el.hint.classList.toggle('empty', G.hintsLeft <= 0);
}

// ---- geometry helpers --------------------------------------------------------------------
const objEl = (id) => el.svg.querySelector(`.obj[data-id="${CSS.escape(id)}"]`);

// An object's axis-aligned bounding box in scene units (rotation/scale included).
function sceneBox(id) {
  const r = objEl(id).getBoundingClientRect();
  const a = vp.measured(r.left, r.top), b = vp.measured(r.right, r.bottom);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
}

function frameXY(cx, cy) {
  const r = el.frame.getBoundingClientRect();
  return { x: cx - r.left, y: cy - r.top };
}

// ---- tapping -----------------------------------------------------------------------------------
function onTap(cx, cy) {
  sfx.unlock();
  if (!live()) return;
  if (performance.now() < G.lockUntil) { showLock(); return; }
  if (uses.tap(cx, cy)) return;
  if (tapPip(cx, cy)) return;
  const id = hitTest(cx, cy);
  if (id) {
    // A miss still waiting for a possible double tap came first: score it first, so it
    // is not dropped when this find ends the round, nor breaks this find's combo.
    if (G.pendingMiss) { clearTimeout(G.pendingMiss); G.pendingMiss = null; miss(...G.pendingAt); }
    found(id);
    return;
  }
  if (tapPip(cx, cy, true) || uses.ask(cx, cy)) return;
  const token = G.token;
  const t = setTimeout(() => {
    if (!G || G.token !== token) return;
    if (G.pendingMiss === t) G.pendingMiss = null;   // a later tap may own the slot by now
    miss(cx, cy);
  }, MISS_DELAY);
  G.pendingMiss = t;
  G.pendingAt = [cx, cy];
}

function hitTest(cx, cy) {
  // 1) Direct hit on a target's own shapes. The foreground and fx layers have
  //    pointer-events:none, so elementFromPoint looks straight through them.
  const hit = document.elementFromPoint(cx, cy)?.closest?.('.obj');
  if (hit && G.targetSet.has(hit.dataset.id) && !G.found.has(hit.dataset.id)) return hit.dataset.id;
  // 2) Tolerance: near (or inside the box of) an unfound target still counts —
  //    fingers are fat and phones are small.
  const p = vp.toScene(cx, cy);
  const tol = Math.max(G.diff.tol, TOLERANCE_PX * vp.unitsPerPx());
  let best = null, bestD = Infinity, bestC = Infinity;
  for (const id of G.targets) {
    if (G.found.has(id) || uses.later(id)) continue;
    const b = sceneBox(id);
    const dx = Math.max(b.x - p.x, 0, p.x - (b.x + b.w));
    const dy = Math.max(b.y - p.y, 0, p.y - (b.y + b.h));
    const d = Math.hypot(dx, dy);
    const c = Math.hypot(p.x - b.cx, p.y - b.cy);
    if (d <= tol && (d < bestD || (d === bestD && c < bestC))) { best = id; bestD = d; bestC = c; }
  }
  return best;
}

function found(id) {
  const o = G.byId.get(id);
  G.found.add(id);
  if (!o.stays) cover.found(id);
  sfx.find();
  const g = objEl(id);
  const p = G.place.get(id);
  const box = sceneBox(id);
  if (G.quest) stir(); else combo(box);
  if (!o.trace && !G.hide?.mine) progress.find(G.scene, id, G.chain);
  const crect = g.getBoundingClientRect();
  const li = el.list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
  const token = G.token;
  setTray(true);
  board.found(id);
  questTray.found(id);
  uses.found(id);
  revealInTray(li);
  if (o.stays) markSeen(id, box);

  if (reduced()) {
    if (!o.stays) g.classList.add('found');
    li?.classList.add('found');
    uses.land(id);
    if (G.quest) setTimeout(() => { if (G?.token === token) landed(o); }, 400);
  } else {
    // Pop: a glowing copy above the foreground (so a tucked-away object pops out
    // from behind the curtain), a ring burst and sparkles, then it flies to the list.
    const fxLayer = cover.fx.querySelector('.layer-fx');
    const pop = document.createElementNS(NS, 'g');
    pop.setAttribute('class', 'pop');
    pop.innerHTML = `<g filter="url(#vv-glow)"><g transform="${objTransform(p)}">${o.svg}</g></g>`;
    fxLayer.append(pop);
    const r0 = Math.max(18, Math.hypot(box.w, box.h) / 2);
    const burst = document.createElementNS(NS, 'g');
    burst.innerHTML = `<circle class="burst" cx="${box.cx}" cy="${box.cy}" r="${r0}"/>`
      + `<circle class="burst b2" cx="${box.cx}" cy="${box.cy}" r="${r0}"/>`;
    fxLayer.append(burst);
    for (let i = 0; i < 10; i++) {
      const s = document.createElementNS(NS, 'circle');
      const a = (i / 10) * Math.PI * 2 + rand(-0.2, 0.2);
      const dist = r0 * rand(1.4, 2.2);
      s.setAttribute('cx', box.cx); s.setAttribute('cy', box.cy);
      s.setAttribute('r', String(Math.max(3, r0 * 0.09)));
      s.setAttribute('class', 'spark');
      s.setAttribute('fill', i % 2 ? '#fff2a8' : '#f6b92b');
      fxLayer.append(s);
      s.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * dist}px, ${Math.sin(a) * dist}px) scale(.3)`, opacity: 0 },
      ], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => s.remove(), () => s.remove());
    }
    if (!o.stays) g.classList.add('found');
    setTimeout(() => {
      pop.remove(); burst.remove();
      if (!G || G.token !== token) return;
      flyToList(o, p, box, crect, li);
    }, 520);
  }

  updateHud();
  if (G.found.size === G.targets.length) {
    G.over = true;
    G.final = scoreTime();
    clearInterval(timerIv);
    updateTimer();
    el.hint.disabled = true;
    night.lightsOn();
    if (G.quest) { buzz('find'); return; }   // landed() takes it from here
    setTimeout(() => { if (G && G.token === token) showWin(); }, reduced() ? 500 : 1400);
  } else {
    buzz(G.chain >= 2 ? 'combo' : 'find');
  }
}

// Combo: a find within COMBO_MS (Raadsel: longer, there is reading to do) of the previous one (clock time, pauses excluded)
// extends the chain; from the 2nd link on it shows a burst and takes
// (chain − 1) × COMBO_BONUS off the clock, capped per find and per round. A miss breaks the chain.
function combo(box) {
  const t = elapsed();
  G.chain = G.lastFindAt != null && t - G.lastFindAt <= (ROUND_TYPES[G.type].comboMs || COMBO_MS) ? G.chain + 1 : 1;
  G.lastFindAt = t;
  G.bestCombo = Math.max(G.bestCombo, G.chain);
  if (G.chain < 2) return;
  const step = Math.min(COMBO_BONUS * (G.chain - 1), COMBO_STEP_MAX);
  const bonus = G.zen ? step : Math.max(0, Math.min(step, COMBO_TOTAL_MAX - G.bonus));
  if (!G.zen) G.bonus += bonus;
  sfxCall('combo', G.chain);
  // The burst sits just above the object (below it when that is under the top bar).
  const m = el.svg.getScreenCTM();
  const fr = el.frame.getBoundingClientRect();
  const x = m.a * box.cx + m.e - fr.left, yTop = m.d * box.y + m.f - fr.top, yBot = m.d * (box.y + box.h) + m.f - fr.top;
  const below = yTop < vp.clearArea().top + 60;
  const b = document.createElement('div');
  b.className = `combo-burst${below ? ' below' : ''}`;
  b.style.top = `${below ? yBot + 8 : yTop - 8}px`;
  b.innerHTML = `<b>Combo ×${G.chain}</b>${G.zen || !bonus ? '' : `<span>−${bonus / 1000}s</span>`}`;
  el.fx.append(b);
  const half = b.offsetWidth / 2 + 10;   // keep the whole burst on screen
  b.style.left = `${clamp(x, half, Math.max(half, fr.width - half))}px`;
  setTimeout(() => b.remove(), 1300);
  if (!G.zen && bonus) bumpTimer(`−${bonus / 1000}s`, 'bonus');
}

function flyToList(o, p, box, crect, li) {
  const mine = G, done = () => { li?.classList.add('found'); uses.land(o.id); if (mine.quest && G === mine) landed(o); };
  if (!li) return done();
  const size = clamp(Math.max(crect.width, crect.height) * 1.5, 56, 140);
  const side = Math.max(box.w, box.h) * 1.3;
  const f = document.createElement('div');
  f.className = 'flyer';
  f.style.width = f.style.height = `${size}px`;
  const cx = crect.left + crect.width / 2, cy = crect.top + crect.height / 2;
  f.style.left = `${cx - size / 2}px`;
  f.style.top = `${cy - size / 2}px`;
  f.innerHTML = `<svg viewBox="${box.cx - side / 2} ${box.cy - side / 2} ${side} ${side}" width="100%" height="100%"><g transform="${objTransform(p)}">${o.svg}</g></svg>`;
  document.body.append(f);
  revealInTray(li);
  const lr = (uses.slot(o.id) || li.querySelector('.fly-to') || li).getBoundingClientRect();
  const tx = lr.left + lr.width / 2 - cx, ty = lr.top + lr.height / 2 - cy;
  f.animate([
    { transform: 'translate(0,0) scale(1.15)', opacity: 1 },
    { transform: `translate(${tx * 0.45}px, ${ty * 0.45 - 50}px) scale(.85)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${tx}px, ${ty}px) scale(.22)`, opacity: 0.4 },
  ], { duration: 680, easing: 'cubic-bezier(.45,0,.6,1)' }).finished
    .then(() => { f.remove(); done(); }, () => { f.remove(); done(); });
}

function miss(cx, cy) {
  if (!live()) return;
  if (G.quest) { softMiss(cx, cy); return; }
  G.misses++;
  G.chain = 0;
  const pen = G.diff.missPen;
  if (!G.zen) G.penalty += pen;
  sfx.miss();
  buzz('miss');
  const p = frameXY(cx, cy);
  const x = document.createElement('div');
  x.className = p.y < vp.clearArea().top + 50 ? 'miss-mark below' : 'miss-mark';
  x.style.left = `${p.x}px`; x.style.top = `${p.y}px`;
  x.innerHTML = `<span class="x">✕</span>${G.zen ? '' : `<span class="pen">+${pen / 1000}s</span>`}`;
  el.fx.append(x);
  setTimeout(() => x.remove(), 1000);
  if (!reduced()) {
    el.frame.classList.remove('shake');
    void el.frame.offsetWidth; // restart the animation
    el.frame.classList.add('shake');
  }
  if (!G.zen) bumpTimer(`+${pen / 1000}s`);
  const now = performance.now();
  G.missTimes = G.missTimes.filter((t) => now - t < SPAM_WINDOW);
  G.missTimes.push(now);
  if (G.missTimes.length > SPAM_MISSES) {
    G.lockUntil = now + SPAM_LOCK;
    G.missTimes = [];
    sfx.lock();
    showLock();
  }
  updateHud();
}

function bumpTimer(text, kind = '') {
  el.timer.classList.remove('bump', 'bump-good');
  void el.timer.offsetWidth;
  el.timer.classList.add(kind === 'bonus' ? 'bump-good' : 'bump');
  el.timer.querySelectorAll('.timer-pen').forEach((n) => n.remove());
  const b = document.createElement('span');
  b.className = `timer-pen ${kind}`;
  b.textContent = text;
  el.timer.append(b);
  setTimeout(() => b.remove(), 1100);
  updateTimer();
}

// Spam lock: message with a live countdown; the scene greys out until it ends.
function showLock() {
  clearInterval(showLock.iv);
  el.frame.classList.add('locked');
  const tick = () => {
    const left = G ? G.lockUntil - performance.now() : 0;
    if (left <= 0 || !G) {
      clearInterval(showLock.iv);
      el.frame.classList.remove('locked');
      el.toast.className = 'toast';
      return;
    }
    showToast(`Rustig aan! Niet zomaar tikken… ${Math.ceil(left / 1000)}`, left + 100, 'warn');
  };
  tick();
  showLock.iv = setInterval(tick, 200);
}

let toastT = 0;
function showToast(text, ms = 1500, kind = '') {
  el.toast.textContent = text;
  el.toast.className = `toast show ${kind}`;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.toast.className = 'toast'; }, ms);
}

// ---- hints ---------------------------------------------------------------------------------------
function useHint() {
  if (!live() || G.hintsLeft <= 0 || G.hintActive) return;
  const open = G.targets.filter((id) => !G.found.has(id) && !uses.later(id));
  if (el.toast.classList.contains('use')) el.toast.className = 'toast';   // a long line, and the hint may be under it
  // Something in hand, or nothing left to find before something is used: the hint is where to use it.
  const place = uses.hint(!open.length);
  if (!open.length && !place) return;
  // Shadows, riddles and traces: the one the player is on. Words: any.
  const id = place ? null : (G.quest ? questTray.now : board.hintTarget(HINT_MS)) ?? open[Math.floor(Math.random() * open.length)];
  // The tray opens first: the hint is framed in the space the open tray leaves.
  setTray(true);
  const b = place || sceneBox(id);
  const objR = Math.max(12, Math.hypot(b.w, b.h) / 2);
  // A circle 2–3× the object, centred off the object so it points at the area,
  // not the exact spot — but always containing the whole object. It is capped so
  // it fits in the clear part of the screen even fully zoomed out (a small phone
  // has little room between the top bar and the tray), and kept inside the scene
  // so the pan clamp can always bring all of it out from under the overlays.
  // (Pulling the centre inwards never loses the object: it lies inside the scene.)
  const r = place ? Math.min(Math.max(place.r * 1.4, 60), vp.fitRadius()) : Math.max(objR * 1.15, Math.min(clamp(objR * rand(2, 3), 70, 280), vp.fitRadius()));
  const off = place ? 0 : rand(0.35, 0.75) * Math.max(0, r - objR);
  const ang = rand(0, Math.PI * 2);
  const cx = clamp(b.cx + Math.cos(ang) * off, Math.min(r, 800), 1600 - Math.min(r, 800));
  const cy = clamp(b.cy + Math.sin(ang) * off, Math.min(r, 500), 1000 - Math.min(r, 500));

  G.hintsLeft--; G.hintsUsed++;
  if (!G.zen) { G.penalty += HINT_PENALTY; bumpTimer('+15s'); }
  G.hintActive = true;
  sfx.hint();
  updateHud();

  const fxLayer = cover.fx.querySelector('.layer-fx');
  const h = document.createElementNS(NS, 'g');
  h.setAttribute('class', 'hint');
  h.innerHTML = `<path class="hint-shade" fill-rule="evenodd" d="M-10-10H1610V1010H-10Z M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z"/>`
    + `<circle class="hint-ring" cx="${cx}" cy="${cy}" r="${r}"/>`
    + `<circle class="hint-ring r2" cx="${cx}" cy="${cy}" r="${r}"/>`;
  fxLayer.append(h);
  vp.ensureVisible(cx, cy, r);
  night.hint(cx, cy, r, HINT_MS);
  const token = G.token;
  setTimeout(() => {
    h.classList.add('out');
    setTimeout(() => h.remove(), 450);
    if (G && G.token === token) { G.hintActive = false; updateHud(); }
  }, HINT_MS);
}

// ---- tray -------------------------------------------------------------------------------------
// Folds away so the whole scene is visible; opens by itself on a find or a hint.
function setTray(open) {
  el.hudBottom.classList.toggle('collapsed', !open);
  el.trayToggle.setAttribute('aria-expanded', String(open));
  el.trayToggle.setAttribute('aria-label', open ? 'Lijst inklappen' : 'Lijst uitklappen');
}
const trayOpen = () => !el.hudBottom.classList.contains('collapsed');

// When the row scrolls sideways (very narrow screens), bring a card into view —
// by hand, because scrollIntoView would also scroll the overflow:hidden screens.
function revealInTray(li) {
  if (!li) return;
  const ul = el.list;
  if (ul.scrollWidth <= ul.clientWidth + 1) return;
  const l = li.offsetLeft - ul.offsetLeft, r = l + li.offsetWidth;
  if (l < ul.scrollLeft) ul.scrollLeft = l - 8;
  else if (r > ul.scrollLeft + ul.clientWidth) ul.scrollLeft = r - ul.clientWidth + 8;
}

// ---- rotate tip (phones held upright; shown once ever) --------------------------------------
const portraitPhone = matchMedia('(orientation: portrait) and (max-width: 600px)');
let tipT = 0;
function maybeRotateTip() {
  if (!portraitPhone.matches || store.get('rotateTip', false)) return;
  store.set('rotateTip', true);
  el.rotateTip.hidden = false;
  clearTimeout(tipT);
  tipT = setTimeout(hideRotateTip, 7000);
}
function hideRotateTip() {
  clearTimeout(tipT);
  el.rotateTip.hidden = true;
}
portraitPhone.addEventListener?.('change', (e) => { if (!e.matches) hideRotateTip(); });

// ---- fullscreen ------------------------------------------------------------------------------
// Fullscreen API on the whole document (webkit-prefixed for older Safari). iPhone
// Safari has no element fullscreen at all, so there the buttons stay hidden; the
// installable manifest + "Zet op beginscherm" is the way to lose the browser chrome.
const docEl = document.documentElement;
const fsSupported = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled)
  && !!(docEl.requestFullscreen || docEl.webkitRequestFullscreen);
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function toggleFullscreen() {
  try {
    const p = fsElement()
      ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      : (docEl.requestFullscreen || docEl.webkitRequestFullscreen).call(docEl, { navigationUI: 'hide' });
    p?.catch?.(() => {});
  } catch { /* refused (e.g. not a user gesture) — nothing to do */ }
}
// Launched from the home screen as a fullscreen app there is nothing to toggle.
// (Chrome also reports display-mode: fullscreen during API fullscreen, so only
// hide the button while we are NOT the ones who made it fullscreen.)
const appFullscreen = matchMedia('(display-mode: fullscreen)');
function syncFullscreen() {
  const on = !!fsElement();
  for (const b of [el.fs, el.menuFs]) {
    b.hidden = !fsSupported || (appFullscreen.matches && !on);
    $('use', b).setAttribute('href', on ? '#i-fs-off' : '#i-fs-on');
    b.setAttribute('aria-pressed', String(on));
  }
  el.fs.setAttribute('aria-label', on ? 'Volledig scherm verlaten' : 'Volledig scherm');
  $('span', el.menuFs).textContent = on ? 'Scherm verkleinen' : 'Volledig scherm';
}

// ---- pause ---------------------------------------------------------------------------------------
const PAUSE_TEXT = $('.pause-card p', el.play).textContent;
function pause() {
  if (!live() || underCard()) return;
  if (G.pendingMiss) { clearTimeout(G.pendingMiss); G.pendingMiss = null; }
  G.pausedAt = performance.now();
  vp.cancelGesture();
  musicPause();
  el.pauseCover.hidden = false;
  el.play.classList.add('paused');
  $('use', el.pause).setAttribute('href', '#i-play');
  el.pause.setAttribute('aria-label', 'Verder spelen');
  $('#btn-resume').focus({ preventScroll: true });
}
function resume() {
  if (!G || G.pausedAt == null) return;
  const d = performance.now() - G.pausedAt;
  G.pausedTotal += d;
  G.lockUntil += d;
  G.pausedAt = null;
  hidePause();
  musicResume();
  el.frame.focus({ preventScroll: true });
  if (G.quest) showCards();
}
function hidePause() {
  el.pauseCover.hidden = true;
  el.play.classList.remove('paused');
  $('use', el.pause).setAttribute('href', '#i-pause');
  el.pause.setAttribute('aria-label', 'Pauze');
}

// ---- win -------------------------------------------------------------------------------------------
let stopConfetti = null;

let starTimers = [];

function showWin() {
  const s = G.scene;
  const t = G.final;
  const n = G.targets.length;
  if (G.story) { finishChapter(); return; }
  countRound('klaar');
  $('#win-scene').textContent = `${s.title || s.id} · ${G.diff.label} · ${ROUND_TYPES[G.type].label}${G.night ? ' · Nacht' : ''}`;
  $('#win-misses').textContent = String(G.misses);
  $('#win-hints').textContent = `${G.hintsUsed} / ${G.diff.hints}`;
  const winCombo = $('#win-combo');
  winCombo.hidden = G.bestCombo < 2;
  winCombo.innerHTML = `<span><span class="bolt" aria-hidden="true">⚡</span> Beste combo <b>×${G.bestCombo}</b></span>`
    + (G.bonus > 0 ? `<span class="combo-bonus">${G.bonus < 60_000 ? `−${Math.round(G.bonus / 1000)} s` : `−${fmt(G.bonus)}`} combobonus</span>` : '');
  const penaltyLine = () => (G.penalty > 0
    ? `Waarvan ${fmt(G.penalty)} strafseconden (${G.misses}× mis, ${G.hintsUsed}× hint).`
    : 'Zonder één strafseconde. Knap!');
  let stars = 0;
  const starsEl = $('#win-stars');
  const rec = $('#win-record');
  const dly = G.daily;
  const winDaily = $('#win-daily');
  winDaily.hidden = !dly;
  $('#btn-share').hidden = !dly;
  el.win.classList.toggle('is-daily', !!dly);
  const hid = G.hide;
  el.win.classList.toggle('is-hide', !!hid);
  $('#btn-hide').hidden = !hid || hid.mine;
  $('#btn-again').hidden = !!hid;           // you know where everything is
  $('#btn-menu').textContent = hid?.mine ? 'Terug' : 'Menu';
  $('#btn-share span').innerHTML = hid ? 'Laat het weten' : 'Deel<span class="share-long"> je uitslag</span>';
  $('#win-best-label').textContent = dly ? 'Reeks' : 'Beste tijd';
  $('#win-title').textContent = dly ? (dly.practice ? 'Oefenronde klaar!' : 'Dagpuzzel opgelost!') : 'Alles gevonden!';
  if (hid) {
    $('#win-title').textContent = hid.mine ? 'Het klopt!' : 'Alles gevonden!';
    $('#win-scene').textContent = hid.mine ? 'Zo is jouw verstopplek' : `${hid.from ? `Verstopt door ${hid.from}` : 'Voor jou verstopt'} · ${s.title || s.id}`;
    stars = G.zen ? 0 : starsFor(t, G.hintsUsed, G.misses, n, false, G.type);
    $('#win-time').textContent = G.zen ? 'Zen' : fmt(t);
    $('#win-penalty').textContent = G.zen ? '' : penaltyLine();
    $('#win-rule').innerHTML = '';
    starsEl.hidden = !stars;
    rec.hidden = true;
    $('#btn-share').hidden = hid.mine;
  } else if (dly) {
    stars = starsFor(t, G.hintsUsed, G.misses, n);
    // The first completion of the day is the official one; anything later is practice.
    const { official, result } = D.record(dly.key, {
      time: Math.round(t), stars, misses: G.misses, hints: G.hintsUsed,
      found: G.found.size, total: G.targets.length,
      scene: s.id, title: s.title || s.id, n: dly.n, combo: G.bestCombo,
    });
    if (official) setTimeout(() => sfxCall('streak', D.streak(dly.key).streak), 1200);
    if (!official) dly.practice = true;
    const st = D.streak(dly.key);
    $('#win-scene').textContent = `Dagpuzzel #${dly.n} · ${s.title || s.id}`;
    $('#win-time').textContent = fmt(t);
    $('#win-best').innerHTML = `<span aria-hidden="true">🔥</span>${st.streak}`;
    $('#win-best').setAttribute('aria-label', `${st.streak} ${st.streak === 1 ? 'dag' : 'dagen'} op rij`);
    $('#win-penalty').textContent = penaltyLine();
    $('#win-rule').innerHTML = ruleHtml(n);
    // The streak itself is in the stats row ("Reeks"); this line only adds what
    // that cannot say — a record streak, the best one to beat, or "practice".
    winDaily.classList.toggle('practice', !official);
    const streakNote = st.streak > 1 && st.streak >= st.best ? 'Je langste reeks tot nu toe!'
      : st.best > st.streak ? `Beste reeks: ${st.best} ${st.best === 1 ? 'dag' : 'dagen'}` : '';
    winDaily.innerHTML = official
      ? (streakNote ? `<span class="streak"><span class="flame" aria-hidden="true">🔥</span>${streakNote}</span>` : '')
      : `<span class="prac-label">Oefenronde</span><span>Telt niet mee. Je uitslag van vandaag: <b>${fmt(result.time)}</b> ${'★'.repeat(result.stars)}</span>`;
    winDaily.hidden = !winDaily.innerHTML;
    rec.hidden = true;
    $('#btn-again').textContent = 'Oefenen';
    $('#btn-share').dataset.day = dly.key;
  } else if (G.zen) {
    $('#win-time').textContent = 'Zen';
    $('#win-best').textContent = '–';
    $('#win-penalty').textContent = 'Zen-modus: geen klok en geen sterren. Gewoon genieten.';
    $('#win-rule').innerHTML = '';
    starsEl.hidden = true;
    rec.hidden = true;
  } else {
    $('#win-best').removeAttribute('aria-label');
    stars = starsFor(t, G.hintsUsed, G.misses, n, G.night, G.type);
    const prev = getBest(s.id, G.diffKey, G.night, G.type);
    const isRecord = !prev || t < prev.time;
    const best = mergeBest(prev, { time: Math.round(t), stars });
    store.set(bestKey(s.id, G.diffKey, G.night, G.type), best);
    $('#win-time').textContent = fmt(t);
    $('#win-best').textContent = fmt(best.time);
    $('#win-penalty').textContent = penaltyLine();
    $('#win-rule').innerHTML = ruleHtml(n, G.night, G.type);
    rec.hidden = !(isRecord && prev);
  }
  if (!hid) progress.round({ scene: s, misses: G.misses, stars, diff: G.diffKey, night: G.night, type: G.type, hints: G.hintsUsed });
  G.stars = stars;
  if (stars) {
    // Stars pop in one by one, each with its own sound.
    starsEl.hidden = false;
    starsEl.setAttribute('aria-label', `${stars} van 3 sterren`);
    const step = 0.38;   // the star sounds are meant ~350–400 ms apart
    [...starsEl.children].forEach((st, i) => { st.classList.toggle('on', i < stars); st.style.animationDelay = `${0.45 + i * step}s`; });
    starTimers.forEach(clearTimeout);
    starTimers = Array.from({ length: stars }, (_, i) => setTimeout(() => sfxCall('star', i), (0.45 + i * step) * 1000));
  }
  if (!dly) $('#btn-again').textContent = 'Opnieuw';
  for (const a of el.win.getAnimations?.() || []) a.cancel();
  el.win.hidden = false;
  el.win.classList.remove('in');
  void el.win.offsetWidth;
  el.win.classList.add('in');
  sfx.win();
  buzz('win');
  if (!reduced()) stopConfetti = confetti(el.confetti);
  (hid?.mine ? $('#btn-menu') : dly || hid ? $('#btn-share') : $('#btn-again')).focus({ preventScroll: true });
}
// `animated`: fade the dialog out (on the way back to the menu) instead of dropping it.
let closeWinT = 0;
function closeWin(animated = false) {
  clearTimeout(closeWinT);
  starTimers.forEach(clearTimeout);
  starTimers = [];
  const stop = () => { el.win.hidden = true; stopConfetti?.(); stopConfetti = null; };
  if (!animated || el.win.hidden || reduced()) { for (const a of el.win.getAnimations?.() || []) a.cancel(); stop(); return; }
  const fade = el.win.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
  // Hide on a timer, not on `finished`: a starved frame loop (slow device, heavy scene)
  // must not leave an invisible dialog catching clicks over the menu.
  closeWinT = setTimeout(() => { if (fade.playState !== 'idle') { stop(); fade.cancel(); } }, 320);
  fade.addEventListener('cancel', () => clearTimeout(closeWinT));
}

// ---- menu notices & sound toggles ------------------------------------------------------
function flashMenuNotice(text) {
  let n = $('.menu-notice', el.menu);
  if (!n) { n = document.createElement('p'); n.className = 'menu-notice'; n.setAttribute('role', 'alert'); }
  $('.panel:not([hidden]) > .tab-head', el.menu)?.after(n);
  n.textContent = text;
  setTimeout(() => n.remove(), 4000);
}

// ---- music (js/music.js, optional) -----------------------------------------------------------
// Loaded dynamically and every call guarded, so a missing or broken music module only
// means silence. The master mute (sound button) silences music too; the menu's
// "Muziek" switch turns music alone on/off. `mood` is 'menu' or a scene id.
const MUS = { mod: null, mood: 'menu', playing: null, paused: false };
function musicCall(fn, ...args) {
  const f = MUS.mod?.[fn];
  if (typeof f !== 'function') return undefined;
  try { return f(...args); } catch (e) { console.warn('[music]', e); return undefined; }
}
const musicOn = () => musicCall('isMusicOn') !== false;
function syncMusic() {
  if (!MUS.mod) return;
  if (sfx.isMuted() || !musicOn()) {
    if (MUS.playing) musicCall('stopMusic');
    MUS.playing = null;
    return;
  }
  if (MUS.playing !== MUS.mood) {
    if (MUS.paused) musicCall('resumeMusic');
    musicCall('startMusic', MUS.mood);
    MUS.playing = MUS.mood; MUS.paused = false;
  }
}
function setMood(mood) { MUS.mood = mood; syncMusic(); }
function musicPause() { if (MUS.playing && !MUS.paused) { musicCall('pauseMusic'); MUS.paused = true; } }
function musicResume() { if (MUS.playing && MUS.paused && !MUS.hush) { musicCall('resumeMusic'); MUS.paused = false; } }
function syncMusicButton() {
  if (!el.menuMusic) return;
  el.menuMusic.hidden = !MUS.mod;
  const on = MUS.mod ? musicOn() : false;
  el.menuMusic.setAttribute('aria-pressed', String(on));
  $('span', el.menuMusic).textContent = on ? 'Muziek aan' : 'Muziek uit';
  el.menuMusic.classList.toggle('off', !on);
}
import('./music.js').then((m) => {
  MUS.mod = m;
  syncMusicButton();
  syncMusic();
}).catch(() => null);

function syncMute() {
  const m = sfx.isMuted();
  $('use', el.mute).setAttribute('href', m ? '#i-mute' : '#i-sound');
  el.mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
  el.mute.setAttribute('aria-pressed', String(m));
  $('use', el.menuMute).setAttribute('href', m ? '#i-mute' : '#i-sound');
  $('span', el.menuMute).textContent = m ? 'Geluid uit' : 'Geluid aan';
  el.menuMute.setAttribute('aria-pressed', String(m));
}
const toggleMute = () => { sfx.setMuted(!sfx.isMuted()); syncMute(); sfx.click(); syncMusic(); };
const toggleMusic = () => {
  musicCall('setMusicOn', !musicOn());
  syncMusicButton();
  sfx.click();
  syncMusic();
};

// ---- first-run tutorial (coach marks over the real UI) ---------------------------------------
// Three steps: the list, the scene, the hint button. The clock is held from the start
// of the round (G.pausedAt) and released when the coach closes. Done-ness is stored.
const COACH = [
  { text: () => (G?.quest ? 'Hier staat wat je zoekt.' : ROUND_TYPES[G?.type || DEFAULT_TYPE].coach), target: () => el.tray, place: 'above' },
  { text: () => (!G?.night ? 'Knijp of scroll om in te zoomen, sleep om rond te kijken.'
    : matchMedia('(pointer: coarse)').matches ? 'Het is donker! Sleep met één vinger om bij te lichten. Schuiven en zoomen doe je met twee.'
      : 'Het is donker! Je muis is een zaklamp. Scroll om in te zoomen, sleep om rond te kijken.'), target: 'scene', place: 'center', gesture: true },
  { text: 'Vast? Gebruik een hint.', target: () => el.hint, place: 'above' },
];
let coachStep = -1;
function startCoach() {
  coachStep = 0;
  el.coach.hidden = false;
  vp.cancelGesture();
  renderCoach();
  el.coachNext.focus({ preventScroll: true });
}
function renderCoach() {
  if (coachStep < 0 || !G) return;
  const step = COACH[coachStep];
  const pr = el.play.getBoundingClientRect();
  let r;
  if (step.target === 'scene') {
    const c = vp.clearArea();
    r = { left: c.left + 12, top: c.top + 4, width: Math.max(0, c.w - 24), height: Math.max(0, c.h - 8) };
  } else {
    // Layout boxes, not client rects: the bars may still be sliding in (transform).
    const b = layoutBox(step.target());
    if (!b) return;
    // The tray's handle pokes out above it: light it too.
    const hb = step.target() === el.tray ? layoutBox(el.trayToggle) : null;
    if (hb) b.top = Math.min(b.top, hb.top + 4);
    r = { left: b.left - 8, top: b.top - 8, width: b.right - b.left + 16, height: b.bottom - b.top + 16 };
  }
  const h = el.coachHole.style;
  h.left = `${r.left}px`; h.top = `${r.top}px`; h.width = `${r.width}px`; h.height = `${r.height}px`;
  el.coachHole.classList.toggle('round', step.target !== 'scene' && step.target() === el.hint);
  el.coachText.textContent = typeof step.text === 'function' ? step.text() : step.text;
  el.coachStep.textContent = `${coachStep + 1} / ${COACH.length}`;
  el.coachBubble.classList.toggle('gesture', !!step.gesture);
  el.coachNext.textContent = coachStep === COACH.length - 1 ? 'Begin!' : 'Volgende';
  el.coachSkip.hidden = coachStep === COACH.length - 1;
  // Bubble: above the target (arrow down), or centred in the scene.
  const bw = el.coachBubble.offsetWidth, bh = el.coachBubble.offsetHeight;
  const W = pr.width, H = pr.height;
  let x, y, arrow = 'none';
  if (step.place === 'center') {
    x = r.left + r.width / 2 - bw / 2; y = r.top + r.height / 2 - bh / 2;
  } else {
    x = r.left + r.width / 2 - bw / 2; y = r.top - bh - 16; arrow = 'down';
    if (y < 8) { y = r.top + r.height + 16; arrow = 'up'; }
  }
  x = clamp(x, 10, W - bw - 10); y = clamp(y, 8, H - bh - 8);
  el.coachBubble.style.left = `${x}px`; el.coachBubble.style.top = `${y}px`;
  el.coachBubble.dataset.arrow = arrow;
  el.coachBubble.style.setProperty('--ax', `${clamp(r.left + r.width / 2 - x, 22, bw - 22)}px`);
}
function nextCoach() {
  if (coachStep < 0) return;
  sfxCall('tick');
  if (coachStep < COACH.length - 1) { coachStep++; renderCoach(); el.coachNext.focus({ preventScroll: true }); } else endCoach();
}
function endCoach() {
  if (coachStep < 0) return;
  store.set('tutorial', true);
  closeCoach();
  if (!G || !G.tutorial) return;
  // Release the clock: the round starts now.
  G.tutorial = false;
  G.pausedTotal += performance.now() - G.pausedAt;
  G.pausedAt = null;
  el.frame.focus({ preventScroll: true });
  startToast();
}
function closeCoach() {
  coachStep = -1;
  if (el.coach) el.coach.hidden = true;
}
// "Toon uitleg" in the menu: a free round in the first room that loads, with the coach.
async function showTutorial() {
  sfx.click();
  for (const id of SCENES) {
    try { await loadScene(id); } catch { continue; }
    startScene(id, { tutorial: true });
    return;
  }
}

// ---- round 3: night, Pip, album + medals, story --------------------------------------------------
// The features live in their own modules; this is only where they meet the engine.
const night = createNight({ play: el.play, frame: el.frame, svg: el.svg, above: cover.fx, vp, reduced, live });
const secret = createSecret({ svg: el.svg, fxSvg: cover.fx, vp, reduced });
const uses = createUses({
  play: el.play, hud: el.hudBottom, frame: el.frame, fxDom: el.fx, list: el.list, listItem, svg: el.svg, cover, vp, night, store, reduced, live,
  sfx: sfxCall, buzz, toast: showToast, tapPip,
  // Using something is not finding something, but it does keep a running combo alive.
  onUse: () => { const t = elapsed(); if (G.lastFindAt != null && t - G.lastFindAt <= COMBO_MS) G.lastFindAt = t; },
});
new ResizeObserver(() => vp.refresh(true)).observe(uses.bag);
const questTray = createQuestTray({ tray: el.tray, list: el.list, listItem, tick: () => sfxCall('tick') });
const progress = createProgress({
  store, sceneIds: SCENES, diffIds: Object.keys(DIFFS), getBest,
  onMedal: createMedalToast({ sfx: sfxCall }),
});
const album = createAlbum({
  before: el.play, progress, sceneIds: SCENES, loadScene, still,
  pipArt: () => secret.art, sfx: sfxCall, onOpen: (screen) => show(screen, true),
});
const storyDeps = {
  before: el.play, store, loadScene, thumbImg, starIcons, fmt, sfx: sfxCall,
  confetti: (canvas) => (reduced() ? null : confetti(canvas)),
  startRound: (scene, st) => startRound(scene, null, { story: st }),
  goMenu,
  onOpen: (screen) => { endRound(); show(screen); setMood('menu'); },
};
const story = createStory({ ...storyDeps, count: measure.of('Verhaal 1'), card: $('#story-card'), onAllDone: () => progress.storyDone() });
// The second story is only there when its file is; without it there is no card.
let story2 = null;
{
  const card = $('#story2-card') || Object.assign(document.createElement('section'), { id: 'story2-card', className: 'mode story-card' });
  if (!card.isConnected) $('#story-card').after(card);
  card.setAttribute('aria-labelledby', 'story2-card-title');
  card.hidden = true;
  import('./story2.js').then((m) => {
    story2 = createStory({
      ...storyDeps, id: 'story2', story: m.STORY2 || m.STORY || m.default, card, kicker: 'Verhaal 2', count: measure.of('Verhaal 2'),
      onAllDone: () => progress.award(['verhaal2']),
    });
    card.hidden = false;
    goOn.render();
  }).catch((e) => { console.warn('[story2]', e); });
}
// Verstop het zelf: without it the button on Spelen stays away, and so does what a link asks for.
let hide = null;
const hideReady = import('./hide.js').then(({ createHide }) => {
  hide = createHide({
    ...kit, card: $('#hide-card'), menu: el.menu, rooms: ROOMS, still, typeId, share: shareOut, copy: copyOut, url: daily.shareUrl,
    notice: (text) => showSnack(text, 5000), startRound: (scene, h) => startRound(scene, null, { hide: h }),
    openLink: (hash) => { history.replaceState(null, '', hash); fromLink(); },
  });
  $('#hide-card').hidden = false;
}).catch((e) => console.warn('[verstop]', e));
// Also when the game is open already and somebody taps a link.
async function fromLink() {
  const { hash } = location;
  if (!/^#(v\d+\.|\d[^.#]*\.)/.test(hash)) return;      // isLink() of js/hidecode.js, which may not be there
  await hideReady;
  if (location.hash !== hash) return;
  if (!hide) { showSnack('Deze link doet het even niet. Probeer het straks nog eens.', 5000); return; }
  if (!el.menu.classList.contains('active')) { goMenu(); history.replaceState(null, '', hash); }
  hide.receive(hash);
}
window.addEventListener('hashchange', fromLink);
// What the finder tells whoever hid it.
function shareFound() {
  const { hide: h, scene, zen, final, stars, misses, hintsUsed, targets } = G;
  const did = zen ? '' : `${'⭐'.repeat(stars)} ${fmt(final)} · ${misses} ${misses === 1 ? 'misser' : 'missers'} · ${hintsUsed} ${hintsUsed === 1 ? 'hint' : 'hints'}`;
  return shareOut([`Ik heb alles gevonden wat ${h.from || 'jij'} had verstopt in ‘${scene.title}’: ${targets.length} van ${targets.length}!`, did, `Verstop jij ook iets voor mij?`, daily.shareUrl()].filter(Boolean).join('\n'), 'Laat het weten');
}
// The cases, on the same terms: one that does not work leaves its card empty, and an empty card does not show.
const zaken = [];
// A silence that stays silent, also for who looks at something else in between.
const hush = { pause() { musicPause(); MUS.hush = true; }, resume() { MUS.hush = false; musicResume(); } };
Promise.all([import('./casemode.js'), import('./cases/index.js')]).then(([{ createCase }, { CASES }]) => {
  for (const c of CASES) {
    try {
      zaken.push(createCase(c, { ...storyDeps, count: measure.of(`Zaak ${c.data.title}`), sceneMarkup, still, award: progress.award, reduced, buzz, music: hush }));
    } catch (e) { console.warn('[zaak]', c.card, e); $(`#${c.card}`)?.replaceChildren(); }
  }
  goOn.render();
}).catch((e) => console.warn('[zaak]', e));
// What a game of its own gets from the engine (CONTRACT.md, round 5).
const kit = {
  before: el.play, store, sceneIds: SCENES, loadScene, thumbImg, starIcons, fmt, confetti,
  sfx: sfxCall, buzz, award: progress.award, goMenu, reduced,
  onOpen: (screen) => { endRound(); show(screen); },
  music: { mood: setMood, pause: musicPause, resume: musicResume },
  isMuted: sfx.isMuted, toggleMute, canFullscreen: fsSupported, toggleFullscreen,
  measure,
};
createDifferences({ ...kit, count: measure.of('Zoek de verschillen'), card: $('#vs-card'), diffs: DIFFS, diffId });
const puzzles = createPuzzles({
  host: $('#games'), o: kit, onMedals: album.refresh,
  onFail: () => { show(el.menu); flashMenuNotice('Deze puzzel doet het even niet. Probeer het later nog eens.'); },
  small: players.now.level === 'klein',
});
const tabs = createTabs({
  menu: el.menu, album, show, store, sfx: sfxCall, reduced,
  home: players.now.level === 'klein' ? 'spelen' : 'vandaag',
  first: {
    zoeken: buildMenu, puzzels: puzzles.load, mini: puzzles.load, album: puzzles.load,
    vandaag: () => setTimeout(() => puzzles.loadKnown().then(() => goOn.render()), 200),   // after the first paint
  },
});
const goOn = createGoOn({ store, puzzles, toRooms: () => { tabs.go('spelen'); tabs.part('zoeken'); },
  // A room to show there: another one every day, but not the daily's own.
  roomPicture(node) {
    const d = new Date().getDate(), id = [d, d + 1].map((n) => SCENES[n % SCENES.length]).find((x) => x !== dailyScene?.id);
    loadScene(id).then((s) => whenNear(node, () => node.append(still(s))), () => {});
  },
});
// One line for who has never played anything.
const greet = () => { $('#hello').hidden = !!store.get('tutorial', false); };
greet();
function renderModeCards() {
  story.renderCard(); story2?.renderCard(); album.refresh();
  for (const z of zaken) try { z.renderCard(); } catch (e) { console.warn('[zaak]', e); }   // it must not keep anyone out of the menu
}

// Leaving a round: a chapter goes back to the chapters, anything else to the menu.
// The screen that fades out still takes a tap: then there is no round any more, and nothing to leave.
const leaveRound = () => { if (G?.hide?.mine) backToHiding(); else if (G) (G.story ? G.story.from.open() : goMenu()); };

function backToHiding() { const { back } = G.hide; closeWin(); endRound(); back(); }

function tapPip(cx, cy, near = false) {
  const hit = secret.tap(cx, cy, near);
  if (hit === 'new') {
    sfxCall(typeof sfx.pip === 'function' ? 'pip' : 'streak');
    buzz('combo');
    showToast('Je hebt Pip gevonden!', 2400);
    progress.foundPip(G.scene);
  }
  return !!hit;
}

async function finishChapter() {
  // A lock comes first; the clock has already stopped. Not solved: the player went away.
  const mine = G, { lock } = G.story.chapter;
  if (lock && (!(await uses.lock(lock)) || G !== mine)) return;
  // Every use is a step of its own, worth the time of one object and a half.
  const s = G.scene, zen = G.zen, n = G.targets.length + uses.count * 1.5;
  const stars = zen ? 0 : starsFor(G.final, G.hintsUsed, G.misses, n, G.night);
  progress.round({ scene: s, misses: G.misses, stars, diff: G.diffKey, night: G.night });
  if (!lock) { sfx.win(); buzz('win'); }   // a lock that opens has just done that
  G.story.from.finish(G.story.index, {
    stars, time: G.final, misses: G.misses, hintsUsed: G.hintsUsed, zen, rule: zen ? '' : ruleHtml(n, G.night),
  });
}

// ---- quest round (js/casemode.js) ----------------------------------------------------------------
// startRound(room, …, { story: { index, chapter: { targets, spot }, from, quest } }), where
// quest = { tag, back, menu, lead, level: 'samen' | 'zelf', asks: { traceId: question }, onTrace(id) → Promise }.
// `room` is a copy of a scene with traces among its objects: { …, trace: true, front?, stays? }. Traces that are not
// a target are scenery. Things still count for the album, traces never do.
const CARD_REST = 250, QUEST_REST = 700;    // ms after the last find before the round is over
const SOFT_MISSES = 3;
const SHINE_AFTER = 30_000, SHINE_MS = 3_000;
const SEEN_R = 13;

const underCard = () => !!G?.quest && el.play.inert;   // a card or a conversation lies over the room
const say = (text, ms = 2600) => showToast(text.replace(/([.!?]) /g, '$1\n'), ms, 'use');   // a line per sentence
const stir = () => { G.air++; G.inARow = 0; G.foundAt = performance.now(); el.toast.className = 'toast'; $('.shine', cover.fx)?.remove(); };

// The tick on a trace that keeps lying there. Also drawn into the bitmap, hence the plain attributes.
const seenAt = (b) => ({ x: Math.round(b.cx + b.w * 0.4), y: Math.round(b.cy - b.h * 0.4) });
const seenMark = ({ x, y }) => `<g class="seen-mark" transform="translate(${x} ${y})"><g><circle r="${SEEN_R - 1.5}" fill="#fffaf2" stroke="#3f9d5a" stroke-width="3"/>`
  + '<path d="M-5.4.4L-1.6 4.4L5.6-4" fill="none" stroke="#3f9d5a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
function markSeen(id, box) {
  const g = document.createElementNS(NS, 'g');
  g.innerHTML = seenMark(seenAt(box));
  g.firstElementChild.dataset.for = id;
  el.svg.append(g.firstElementChild);
  objEl(id).classList.add('seen');
  cover.came(`seen:${id}`);
}

// A find is in the tray. Traces then open their card, one at a time and only when nothing is flying any more: a card
// is a dialog, and what flies is above everything. Paused meanwhile: resume() comes back for it.
function landed(o) {
  G.air--;
  if (o.trace) G.cards.push(o.id);
  questTray.land(o.id);
  showCards();
}
async function showCards() {
  const mine = G;
  if (mine.showing || mine.air || mine.pausedAt != null) return;
  mine.showing = true;
  let rest = Math.max(CARD_REST, QUEST_REST - (performance.now() - mine.foundAt));
  while (mine.cards.length && !mine.air && mine.pausedAt == null) {
    try { await mine.quest.onTrace?.(mine.cards.shift()); } catch (e) { console.warn('[quest]', e); }
    if (G !== mine) return;
    rest = 0;
  }
  mine.showing = false;
  mine.quiet = elapsed();
  if (mine.over && !mine.air) setTimeout(() => { if (G === mine) mine.story.from.finish(mine.story.index, { misses: mine.misses, hintsUsed: mine.hintsUsed }); }, rest);
}

// The trace here that is not asked for: found before, or not part of this round.
function traceAt(cx, cy) {
  const q = vp.toScene(cx, cy);
  return [...G.byId.values()].find((o) => {
    if (!o.trace || (G.found.has(o.id) ? !o.stays : G.targetSet.has(o.id))) return false;
    const b = sceneBox(o.id);
    return q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  });
}
function softMiss(cx, cy) {
  sfxCall('tick');
  const o = traceAt(cx, cy), tick = o && el.svg.querySelector(`.seen-mark[data-for="${CSS.escape(o.id)}"]`);
  if (tick && !reduced()) { tick.classList.remove('hop'); tick.getBoundingClientRect(); tick.classList.add('hop'); return; }
  const p = frameXY(cx, cy), ring = document.createElement('div');
  ring.className = 'tap-ring';
  ring.style.left = `${p.x}px`; ring.style.top = `${p.y}px`;
  el.fx.append(ring);
  setTimeout(() => ring.remove(), 600);
  if (tick) return;
  // "That simply belongs here" would be a lie about a trace.
  if (o) { say('Goed gezien! Maar nu zoeken we iets anders.'); return; }
  G.misses++;
  if (++G.inARow < SOFT_MISSES) return;
  G.inARow = 0;
  say('Mooi, maar dat hoort hier gewoon.');
}

// Samen: nothing found for a while, so something still to be found glitters. What is on the screen now goes first.
function watchQuiet() {
  if (!live() || G.quest.level !== 'samen') return;
  if (underCard() || G.air || G.hintActive) G.quiet = elapsed();
  if (elapsed() - G.quiet < SHINE_AFTER) return;
  G.quiet = elapsed();
  const c = vp.clearArea(), inView = (id) => {
    const r = objEl(id).getBoundingClientRect(), p = frameXY(r.left + r.width / 2, r.top + r.height / 2);
    return p.x > c.left && p.x < c.right && p.y > c.top && p.y < c.bottom;
  };
  const rank = (id) => (id === questTray.now ? 2 : +!!G.byId.get(id).trace);
  const open = G.targets.filter((id) => !G.found.has(id)).sort((a, b) => rank(b) - rank(a));
  shine(sceneBox(open.find(inView) || open[0]));
}
function shine(b) {
  const r = Math.max(36, Math.hypot(b.w, b.h) * 0.66), g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'shine');
  g.innerHTML = '<defs><radialGradient id="vv-shine"><stop offset=".15" stop-color="#fff4b8" stop-opacity=".3"/><stop offset=".55" stop-color="#fff0a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>'
    + `<circle class="shine-glow" cx="${b.cx}" cy="${b.cy}" r="${r}" fill="url(#vv-shine)"/>`
    + [[-0.55, -0.5, 1.5, 0], [0.6, -0.3, 1.1, 0.35], [0.1, 0.6, 1.3, 0.7], [-0.7, 0.35, 0.9, 1], [0.35, -0.75, 1, 0.9]].map(([x, y, k, wait]) => `<g transform="translate(${b.cx + x * r} ${b.cy + y * r}) scale(${k})">`
      + `<path class="shine-star" style="animation-delay:${wait}s" d="M0-13Q1.6-1.6 13 0Q1.6 1.6 0 13Q-1.6 1.6-13 0Q-1.6-1.6 0-13Z" fill="#fffdf0" stroke="#e9a514" stroke-width="1.2"/></g>`).join('');
  cover.fx.querySelector('.layer-fx').append(g);
  setTimeout(() => g.remove(), SHINE_MS);
}

// How the flashlight works, the first two times it is dark.
function nightTip() {
  const seen = +store.get('nightTip', 0) || 0;
  if (seen >= 2) return;
  store.set('nightTip', seen + 1);
  const token = G.token;
  setTimeout(() => {
    if (!live() || G.token !== token) return;
    showToast(matchMedia('(pointer: coarse)').matches ? 'Eén vinger: licht. Twee vingers: schuiven en zoomen.' : 'Je muis is je zaklamp.', 4000);
  }, 1900);
}

el.nightOpt.checked = nightOn();
el.nightOpt.addEventListener('change', () => {
  store.set('night', el.nightOpt.checked);
  sfxCall('tick');
  syncDiff();
});
// The album counts what is in the rooms, so it follows them as they load. Once they are all in,
// medals that older saves already prove are handed out in one go.
// The rooms nobody asked for yet come one by one, when the menu has been there for a while and never during a round.
onScene = (s) => progress.addScene(s);
(async () => {
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  await pause(3000);
  for (const id of SCENES) {
    while (G) await pause(1000);
    if (!sceneCache.has(id)) { await loadScene(id).catch(() => {}); await pause(150); }
  }
  await Promise.all(SCENES.map((id) => loadScene(id).catch(() => {})));
  while (document.querySelector('.overlay:not([hidden])')) await pause(500);      // a case that is ending gives its own
})().then(() => {
  const fresh = progress.award([], true);
  if (fresh.length && !G) showSnack(fresh.length === 1 ? `Medaille verdiend: ${fresh[0].name}` : `Je hebt al ${fresh.length} medailles! Kijk maar in je album.`, 3600);
  renderModeCards();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.querySelector('.screen.page.active')) goMenu();
});

// ---- wiring ------------------------------------------------------------------------------------------
el.mute.addEventListener('click', toggleMute);
el.menuMute.addEventListener('click', toggleMute);
el.menuMusic?.addEventListener('click', toggleMusic);
el.diff.addEventListener('change', (e) => {
  if (!DIFFS[e.target.value]) return;
  store.set('difficulty', e.target.value);
  sfxCall('tick');
  syncDiff();
});
el.type.addEventListener('change', (e) => {
  if (!Object.hasOwn(ROUND_TYPES, e.target.value)) return;
  store.set('roundType', e.target.value);
  sfxCall('tick');
  syncDiff();
});
el.coachNext.addEventListener('click', nextCoach);
el.coachSkip.addEventListener('click', () => { sfx.click(); endCoach(); });
$('#btn-tutorial').addEventListener('click', showTutorial);
new ResizeObserver(() => renderCoach()).observe(el.play);
{
  const opt = $('#opt-count');
  opt.checked = measure.on() && !measure.refused();
  opt.disabled = measure.refused();       // the browser says no for all sites
  opt.addEventListener('change', () => { measure.set(opt.checked); sfxCall('tick'); });
}
el.zen.checked = !!store.get('zen', false);
el.zen.addEventListener('change', () => { store.set('zen', el.zen.checked); sfxCall('tick'); syncDiff(); });
$('#btn-back').addEventListener('click', leaveRound);
$('#btn-pause-menu').addEventListener('click', leaveRound);
el.pause.addEventListener('click', () => (G?.pausedAt != null ? resume() : pause()));
$('#btn-resume').addEventListener('click', resume);
el.hint.addEventListener('click', useHint);
el.trayToggle.addEventListener('click', () => { sfx.click(); setTray(!trayOpen()); });
el.fs.addEventListener('click', toggleFullscreen);
el.menuFs.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', syncFullscreen);
document.addEventListener('webkitfullscreenchange', syncFullscreen);
appFullscreen.addEventListener?.('change', syncFullscreen);
el.rotateTip.addEventListener('click', hideRotateTip);
$('#btn-zoom-in').addEventListener('click', () => vp.zoomBy(1.6));
$('#btn-zoom-out').addEventListener('click', () => vp.zoomBy(1 / 1.6));
$('#btn-zoom-reset').addEventListener('click', () => vp.reset(true));
$('#btn-again').addEventListener('click', () => {
  const s = G?.scene, dly = G?.daily;
  closeWin();
  if (dly) startRound(s, { ...dly, practice: true });   // a replay of the day is practice
  else if (s) startRound(s);
});
$('#btn-share').addEventListener('click', (e) => (G?.hide ? shareFound() : shareResult(e.currentTarget.dataset.day)));
$('#btn-hide').addEventListener('click', () => { if (!hide) return; sfx.click(); closeWin(); goMenu(); hide.open(); });
el.dailyPlay.addEventListener('click', () => { sfx.click(); startDaily(); });
el.dailyPractice.addEventListener('click', () => { sfx.click(); startDaily(); });
el.dailyShare.addEventListener('click', () => shareResult(dailyDay));
$('#share-close').addEventListener('click', closeShareBox);
el.shareBox.addEventListener('click', (e) => { if (e.target === el.shareBox) closeShareBox(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.shareBox.hidden) { e.stopImmediatePropagation(); closeShareBox(); } }, true);
$('#btn-menu').addEventListener('click', () => (G?.hide?.mine ? backToHiding() : goMenu()));

// First gesture anywhere unlocks WebAudio (iOS).
window.addEventListener('pointerdown', () => sfx.unlock(), { once: true, capture: true });

// Leaving the tab pauses the clock (and the music; back on the menu it carries on).
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pause(); musicPause(); } else if (!G || G.pausedAt == null || G.tutorial) musicResume();
});

// Without a mouse the picture is one stop of Tab: the arrows move a ring over it (Shift: small steps), Enter or
// Space taps there. A mouse or a finger puts the ring away again, and then the arrows do what they do elsewhere.
// Only for who came here with Tab: for everybody else the arrows go to the next riddle.
const aim = { x: 800, y: 500, on: false };
let byKey = false;
window.addEventListener('pointerdown', () => { byKey = false; if (aim.on) aimOn(false); }, true);
window.addEventListener('keydown', (e) => { if (e.key === 'Tab') byKey = true; }, true);
function drawAim() {
  $('.aim', cover.fx)?.remove();
  if (!G || !aim.on) return;
  const r = 20 * vp.unitsPerPx(), g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'aim');
  g.innerHTML = `<circle cx="${aim.x}" cy="${aim.y}" r="${r}"/><circle cx="${aim.x}" cy="${aim.y}" r="${r}"/>`;
  cover.fx.append(g);
  if (!G.night) return;      // the lamp goes along, as it does with a mouse
  const [clientX, clientY] = aimAt();
  el.frame.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX, clientY }));
}
const aimAt = () => { const m = el.svg.getScreenCTM(); return [m.a * aim.x + m.e, m.d * aim.y + m.f]; };
const aimOn = (on) => { aim.on = on; drawAim(); };
el.frame.tabIndex = 0;
el.frame.setAttribute('role', 'application');
el.frame.setAttribute('aria-label', 'Zoekplaat. Pijltjes: zoeken. Enter: aantikken.');
el.frame.addEventListener('focus', () => aimOn(byKey));
el.frame.addEventListener('blur', () => aimOn(false));
el.frame.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!live() || e.metaKey || e.ctrlKey || e.altKey || (!d && e.key !== 'Enter' && e.key !== ' ')) return;
  if (!aim.on) { if (!d || !byKey) return; aimOn(true); }
  e.preventDefault();
  e.stopPropagation();
  if (!d) { if (!e.repeat) onTap(...aimAt()); return; }
  const step = (e.shiftKey ? 6 : 24) * vp.unitsPerPx();
  aim.x = clamp(aim.x + d[0] * step, 0, 1600);
  aim.y = clamp(aim.y + d[1] * step, 0, 1000);
  vp.ensureVisible(aim.x, aim.y, 24);
  drawAim();
});

// A key held down is one press: Enter would otherwise press the button of every next screen as well, and Escape leave twice.
window.addEventListener('keydown', (e) => {
  if (!e.repeat || (e.key !== 'Enter' && e.key !== 'Escape')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);

// Keyboard: P/Esc pause, H hint, +/- zoom, 0 fit, ←/→ another riddle. While the coach is up: Enter/→ next, Esc skip.
window.addEventListener('keydown', (e) => {
  if (!el.play.classList.contains('active') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!el.win.hidden || underCard()) return;
  if (coachStep >= 0) {
    if (e.key === 'Escape') { e.preventDefault(); endCoach(); } else if (e.key === 'ArrowRight') { e.preventDefault(); nextCoach(); }
    return;
  }
  const k = e.key;
  if (k === 'Escape' || k === 'p' || k === 'P') { e.preventDefault(); G?.pausedAt != null ? resume() : pause(); }
  else if (G?.pausedAt != null) return;
  else if (k === 'h' || k === 'H') useHint();
  else if (k === '+' || k === '=') vp.zoomBy(1.6);
  else if (k === '-' || k === '_') vp.zoomBy(1 / 1.6);
  else if (k === '0') vp.reset(true);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { if ((G?.quest ? questTray : board).turn(k === 'ArrowLeft' ? -1 : 1)) e.preventDefault(); }
  else if (k === 'f' || k === 'F') { if (fsSupported) toggleFullscreen(); }
});

// Stop iOS double-tap-to-zoom / pinch on the page chrome (the game has its own zoom).
document.addEventListener('dblclick', (e) => { if (e.target.closest('#play')) e.preventDefault(); });
document.addEventListener('gesturestart', (e) => e.preventDefault());   // Safari's own page zoom: nowhere, see html in style.css

syncMute();
syncFullscreen();
syncDiff();
renderDaily();
syncMusicButton();
setMood('menu');

// ?scene=<id> jumps straight into a scene (also how the _test scene is loaded).
const wanted = new URLSearchParams(location.search).get('scene');
tabs.start(!!wanted);
const who = createWho({
  players, menu: el.menu, page: album.screen, sfx: sfxCall, notice: (text) => showSnack(text, 3600),
  quiet: () => !G && (el.menu.classList.contains('active') || album.screen.classList.contains('active'))
    && ![...document.querySelectorAll('[role="dialog"], dialog[open]')].some((n) => n.getClientRects().length),
});
who.start({ link: !!wanted || location.hash.length > 1 });
measure.visit();
if (!wanted) fromLink();
if (wanted) startScene(wanted).then(tabs.wake);   // it did not load: then this is the menu after all
window.vvReady = true;                   // index.html looks for this: everything that was needed has loaded
