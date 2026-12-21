// Verborgen Voorwerpen — game engine + UI.
//
// Screens: menu → play → win (overlay). Scenes are ES modules under js/scenes/
// (format: CONTRACT.md) loaded with dynamic import, so a scene that is missing or
// broken only greys out its own card ("binnenkort") instead of breaking the menu.
//
// Every path here is relative: the site is served from a GitHub Pages subpath.

import { SCENES } from './scenes/index.js';
import { createViewport } from './viewport.js';
import * as sfx from './audio.js';
import { confetti } from './confetti.js';
import * as daily from './daily.js';

// ---- tuning --------------------------------------------------------------------
const ROUND_SIZE = 8;          // targets per round
const HINTS_PER_ROUND = 3;
const MISS_PENALTY = 10_000;   // ms added per miss
const HINT_PENALTY = 15_000;   // ms added per hint
const SPAM_MISSES = 4;         // more than this many misses …
const SPAM_WINDOW = 3_000;     // … within this window …
const SPAM_LOCK = 2_000;       // … locks tapping for this long
const TOLERANCE = 25;          // scene units around a target's box that still count
const TOLERANCE_PX = 12;       // …but never less than this many screen px (tiny phones)
const MISS_DELAY = 240;        // wait this long before scoring a miss, so a double tap
                               // (= zoom) does not first cost 10 s
const HINT_MS = 3_000;
// Star rule, also shown on the win screen.
const STARS = [
  { stars: 3, maxMs: 120_000, maxHints: 0 },
  { stars: 2, maxMs: 240_000, maxHints: 1 },
];
const RULE_HTML = '<span>★★★ onder 2:00 en zonder hints</span><span>★★ onder 4:00 met hooguit 1 hint · ★ altijd</span>';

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
function starsFor(ms, hints) {
  for (const r of STARS) if (ms < r.maxMs && hints <= r.maxHints) return r.stars;
  return 1;
}

// localStorage can throw (Safari private mode, disabled storage) — never let it.
const store = {
  get(k, d) { try { const v = localStorage.getItem('vv:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('vv:' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};

// ---- scene loading ---------------------------------------------------------------
const sceneCache = new Map();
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
      return { width: 1600, height: 1000, ...s, id: s.id || id };
    }));
  }
  return sceneCache.get(id);
}

const objTransform = (o) => `translate(${o.x} ${o.y}) rotate(${o.rotate || 0}) scale(${o.scale || 1})`;
const objMarkup = (o) => `<g class="obj" data-id="${esc(o.id)}" transform="${objTransform(o)}">${o.svg}</g>`;

function sceneMarkup(s, extraDefs = '') {
  return `<defs>${s.defs || ''}${extraDefs}</defs>`
    + `<g class="layer-bg">${s.background}</g>`
    + `<g class="layer-objs">${s.objects.map(objMarkup).join('')}</g>`
    + `<g class="layer-fg" style="pointer-events:none">${s.foreground || ''}</g>`;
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
  daily: $('#daily'), dailyThumb: $('#daily-thumb'), dailyFlag: $('#daily-flag'),
  dailyNum: $('#daily-num'), dailyDate: $('#daily-date'), dailyTitle: $('#daily-title'), dailySub: $('#daily-sub'),
  dailyResult: $('#daily-result'), dailyStreak: $('#daily-streak'), dailyCountdown: $('#daily-countdown'),
  dailyPlay: $('#daily-play'), dailyShare: $('#daily-share'), dailyPractice: $('#daily-practice'),
  shareBox: $('#share-box'), shareText: $('#share-text'),
};
const D = daily.createDaily(store);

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
  for (const n of [el.tray, el.trayToggle]) {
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
  return p;
}

const vp = createViewport(el.svg, {
  width: 1600, height: 1000, maxZoom: 4,
  box: el.frame,
  insets: hudInsets,
  reducedMotion: reduced,
  onTap: (x, y) => onTap(x, y),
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
function show(screen) {
  for (const s of [el.menu, el.play]) s.classList.toggle('active', s === screen);
}

// ---- menu --------------------------------------------------------------------------------
const cardById = new Map();

function buildMenu() {
  el.cards.innerHTML = '';
  SCENES.forEach((id, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card loading';
    card.disabled = true;
    card.dataset.scene = id;
    card.innerHTML = `
      <div class="thumb"><span class="thumb-num">${i + 1}</span></div>
      <div class="card-body">
        <h3 class="card-title">Laden…</h3>
        <p class="card-sub">&nbsp;</p>
        <div class="card-best"></div>
      </div>`;
    el.cards.append(card);
    cardById.set(id, card);
    loadScene(id).then((s) => fillCard(card, s)).catch(() => soonCard(card));
  });
}

function fillCard(card, s) {
  card.classList.remove('loading');
  card.disabled = false;
  card.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
  $('.card-title', card).textContent = s.title || s.id;
  $('.card-sub', card).textContent = s.subtitle || '';
  card.setAttribute('aria-label', `${s.title || s.id} spelen`);
  $('.thumb', card).prepend(thumbImg(s));
  card.onclick = () => { sfx.click(); startScene(s.id); };
  updateCardBest(card, s.id);
}

// Thumbnail = the whole scene as an <img> data URI. Being its own document it
// cannot clash with the play screen's ids (and display:none gradients).
function thumbImg(s) {
  const svg = `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${s.width} ${s.height}">${sceneMarkup(s)}</svg>`;
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.onerror = () => img.remove();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return img;
}

function soonCard(card) {
  card.classList.remove('loading');
  card.classList.add('soon');
  card.disabled = true;
  $('.card-title', card).textContent = 'Binnenkort';
  $('.card-sub', card).textContent = 'Deze kamer wordt nog ingericht.';
  $('.card-best', card).innerHTML = '<span class="pill">binnenkort</span>';
}

function starIcons(n) {
  return [1, 2, 3].map((i) => `<svg class="mini-star${i <= n ? ' on' : ''}" aria-hidden="true"><use href="#i-star"/></svg>`).join('');
}

function updateCardBest(card, id) {
  const best = store.get('best:' + id, null);
  $('.card-best', card).innerHTML = best
    ? `<span class="stars-mini" aria-label="${best.stars} van 3 sterren">${starIcons(best.stars)}</span><span class="best-time">Beste: ${fmt(best.time)}</span>`
    : '<span class="pill">Nog niet gespeeld</span>';
}

function goMenu() {
  endRound();
  closeWin();
  closeShareBox();
  for (const [id, card] of cardById) if (!card.classList.contains('soon') && !card.classList.contains('loading')) updateCardBest(card, id);
  renderDaily();
  show(el.menu);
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

function dailyPuzzle(key) {
  const id = daily.sceneFor(key, SCENES);
  return { key, n: daily.puzzleNumber(key), sceneId: id };
}

function renderDaily() {
  const key = daily.todayKey();
  const p = dailyPuzzle(key);
  const token = ++dailyRender;
  const res = D.result(key);
  const st = D.streak(key);
  dailyDay = key;

  el.dailyNum.textContent = `Dagpuzzel #${p.n}`;
  el.dailyDate.textContent = daily.dutchDate(key);
  el.daily.classList.toggle('done', !!res);
  el.dailyFlag.lastElementChild.textContent = res ? 'Opgelost' : 'Vandaag';
  $('use', el.dailyFlag).setAttribute('href', res ? '#i-check' : '#i-cal');

  if (res) {
    el.dailySub.textContent = 'Je uitslag van vandaag:';
    el.dailyResult.hidden = false;
    el.dailyResult.innerHTML = `<span class="stars-mini" aria-label="${res.stars} van 3 sterren">${starIcons(res.stars)}</span>`
      + `<span class="daily-time">${fmt(res.time)}</span>`
      + `<span class="daily-detail">${res.misses} ${res.misses === 1 ? 'misser' : 'missers'} · ${res.hints} ${res.hints === 1 ? 'hint' : 'hints'}</span>`;
  } else {
    el.dailySub.textContent = 'Elke dag nieuw — en voor iedereen dezelfde acht voorwerpen. Altijd met klok.';
    el.dailyResult.hidden = true;
  }
  el.dailyStreak.hidden = st.streak < 1;
  el.dailyStreak.innerHTML = `<span class="flame" aria-hidden="true">🔥</span>${st.streak} ${st.streak === 1 ? 'dag' : 'dagen'} op rij`
    + (!res && st.streak > 0 ? '<small>— speel vandaag om hem te houden</small>' : '');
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
      el.dailySub.textContent = 'De kamer van vandaag kon niet geladen worden. Probeer het straks nog eens.';
    });
}

function fillDaily(s) {
  el.daily.classList.remove('loading', 'broken');
  el.daily.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
  el.dailyTitle.textContent = s.title || s.id;
  el.dailyPlay.disabled = false;
  const old = $('img', el.dailyThumb);
  if (old?.dataset.scene !== s.id) {
    const img = thumbImg(s);
    img.dataset.scene = s.id;
    old?.remove();
    el.dailyThumb.prepend(img);
  }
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
  const p = dailyPuzzle(key);
  try {
    const s = await loadScene(p.sceneId);
    const targets = daily.targetsFor(key, s.objects.map((o) => o.id), ROUND_SIZE);
    startRound(s, { key, n: p.n, targets, practice: !!D.result(key) });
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
  const text = daily.shareText(res);
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (e) { if (e?.name === 'AbortError') return; /* else fall through */ }
  }
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    showSnack('Gekopieerd! Plak het in een bericht.');
  } catch {
    openShareBox(text);
  }
}
function openShareBox(text) {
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

async function startScene(id) {
  try {
    const s = await loadScene(id);
    startRound(s);
  } catch (err) {
    console.warn(err);
    show(el.menu);
    flashMenuNotice('Deze kamer kon niet geladen worden.');
  }
}

// `dly` (Dagpuzzel only): { key, n, targets, practice } — fixed targets, always timed.
function startRound(scene, dly = null) {
  endRound();
  closeWin();
  const ids = dly ? dly.targets.slice() : shuffle(scene.objects.map((o) => o.id)).slice(0, Math.min(ROUND_SIZE, scene.objects.length));
  const byId = new Map(scene.objects.map((o) => [o.id, o]));
  G = {
    token: ++roundToken,
    scene, byId,
    targets: ids,
    targetSet: new Set(ids),
    found: new Set(),
    misses: 0, hintsLeft: HINTS_PER_ROUND, hintsUsed: 0,
    penalty: 0,
    t0: performance.now(), pausedAt: null, pausedTotal: 0,
    lockUntil: 0, missTimes: [],
    pendingMiss: null, hintActive: false,
    // Zen never applies to the daily: its result is shared and compared.
    zen: dly ? false : el.zen.checked,
    daily: dly,
    over: false, final: 0,
  };

  el.svg.innerHTML = sceneMarkup(scene, ENGINE_DEFS) + '<g class="layer-fx" style="pointer-events:none"></g>';
  el.svg.setAttribute('aria-label', `Zoekplaat: ${scene.title || scene.id}`);
  el.title.textContent = scene.title || scene.id;
  el.tag.hidden = !dly;
  el.tag.classList.toggle('practice', !!dly?.practice);
  el.tag.innerHTML = dly ? `<span class="tag-word">Dagpuzzel </span>#${dly.n}${dly.practice ? '<span class="tag-prac"> · oefenronde</span>' : ''}` : '';
  document.title = `${dly ? `Dagpuzzel #${dly.n} · ` : ''}${scene.title || scene.id} · Verborgen Voorwerpen`;
  el.play.classList.toggle('zen', G.zen);
  el.fx.innerHTML = '';
  vp.cancelGesture();

  const names = ids.map((id) => byId.get(id)).sort((a, b) => a.name.localeCompare(b.name, 'nl'));
  el.list.innerHTML = names.map((o) => `
    <li data-id="${esc(o.id)}"><span class="tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span><span class="name">${esc(o.name)}</span></li>`).join('');

  hidePause();
  setTray(true);
  show(el.play);
  vp.resize();
  vp.reset(false);
  updateHud();
  maybeRotateTip();
  timerIv = setInterval(updateTimer, 250);
  showToast(dly?.practice ? 'Oefenronde — je uitslag van vandaag blijft staan' : `Zoek ${ids.length} voorwerpen!`, dly?.practice ? 2400 : 1600);
}

function endRound() {
  clearInterval(timerIv);
  if (G?.pendingMiss) clearTimeout(G.pendingMiss);
  G = null;
  document.title = 'Verborgen Voorwerpen';
  document.querySelectorAll('.flyer').forEach((f) => f.remove());
  hideRotateTip();
}

const live = () => G && !G.over && G.pausedAt == null;
const elapsed = () => (G.pausedAt ?? performance.now()) - G.t0 - G.pausedTotal;
const scoreTime = () => elapsed() + G.penalty;

function updateTimer() {
  if (!G) return;
  // Only the text span: the timer also hosts the floating "+10s" badge.
  el.timerText.textContent = G.zen ? 'Zen' : fmt(G.over ? G.final : scoreTime());
}
function updateHud() {
  if (!G) return;
  updateTimer();
  el.count.textContent = `${G.found.size} / ${G.targets.length}`;
  el.hintCount.textContent = String(G.hintsLeft);
  el.hint.disabled = G.hintsLeft <= 0 || G.over;
  el.hint.classList.toggle('empty', G.hintsLeft <= 0);
}

// ---- geometry helpers --------------------------------------------------------------------
const objEl = (id) => el.svg.querySelector(`.obj[data-id="${CSS.escape(id)}"]`);

// An object's axis-aligned bounding box in scene units (rotation/scale included).
function sceneBox(id) {
  const r = objEl(id).getBoundingClientRect();
  const a = vp.toScene(r.left, r.top), b = vp.toScene(r.right, r.bottom);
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
  const id = hitTest(cx, cy);
  if (id) { found(id); return; }
  const token = G.token;
  G.pendingMiss = setTimeout(() => {
    if (!G || G.token !== token) return;
    G.pendingMiss = null;
    miss(cx, cy);
  }, MISS_DELAY);
}

function hitTest(cx, cy) {
  // 1) Direct hit on a target's own shapes. The foreground and fx layers have
  //    pointer-events:none, so elementFromPoint looks straight through them.
  const hit = document.elementFromPoint(cx, cy)?.closest?.('.obj');
  if (hit && G.targetSet.has(hit.dataset.id) && !G.found.has(hit.dataset.id)) return hit.dataset.id;
  // 2) Tolerance: near (or inside the box of) an unfound target still counts —
  //    fingers are fat and phones are small.
  const p = vp.toScene(cx, cy);
  const tol = Math.max(TOLERANCE, TOLERANCE_PX * vp.unitsPerPx());
  let best = null, bestD = Infinity, bestC = Infinity;
  for (const id of G.targets) {
    if (G.found.has(id)) continue;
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
  G.found.add(id);
  sfx.find();
  const g = objEl(id);
  const o = G.byId.get(id);
  const box = sceneBox(id);
  const crect = g.getBoundingClientRect();
  const li = el.list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
  const token = G.token;
  setTray(true);
  revealInTray(li);

  if (reduced()) {
    g.classList.add('found');
    li?.classList.add('found');
  } else {
    // Pop: a glowing copy above the foreground (so a tucked-away object pops out
    // from behind the curtain), a ring burst and sparkles, then it flies to the list.
    const fxLayer = el.svg.querySelector('.layer-fx');
    const pop = document.createElementNS(NS, 'g');
    pop.setAttribute('class', 'pop');
    pop.innerHTML = `<g filter="url(#vv-glow)"><g transform="${objTransform(o)}">${o.svg}</g></g>`;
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
    g.classList.add('found');
    setTimeout(() => {
      pop.remove(); burst.remove();
      if (!G || G.token !== token) return;
      flyToList(o, box, crect, li);
    }, 520);
  }

  updateHud();
  if (G.found.size === G.targets.length) {
    G.over = true;
    G.final = scoreTime();
    clearInterval(timerIv);
    updateTimer();
    el.hint.disabled = true;
    setTimeout(() => { if (G && G.token === token) showWin(); }, reduced() ? 500 : 1400);
  }
}

function flyToList(o, box, crect, li) {
  const done = () => { li?.classList.add('found'); };
  if (!li) return done();
  const size = clamp(Math.max(crect.width, crect.height) * 1.5, 56, 140);
  const side = Math.max(box.w, box.h) * 1.3;
  const f = document.createElement('div');
  f.className = 'flyer';
  f.style.width = f.style.height = `${size}px`;
  const cx = crect.left + crect.width / 2, cy = crect.top + crect.height / 2;
  f.style.left = `${cx - size / 2}px`;
  f.style.top = `${cy - size / 2}px`;
  f.innerHTML = `<svg viewBox="${box.cx - side / 2} ${box.cy - side / 2} ${side} ${side}" width="100%" height="100%"><g transform="${objTransform(o)}">${o.svg}</g></svg>`;
  document.body.append(f);
  revealInTray(li);
  const lr = li.getBoundingClientRect();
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
  G.misses++;
  if (!G.zen) G.penalty += MISS_PENALTY;
  sfx.miss();
  const p = frameXY(cx, cy);
  const x = document.createElement('div');
  x.className = p.y < vp.clearArea().top + 50 ? 'miss-mark below' : 'miss-mark';
  x.style.left = `${p.x}px`; x.style.top = `${p.y}px`;
  x.innerHTML = `<span class="x">✕</span>${G.zen ? '' : '<span class="pen">+10s</span>'}`;
  el.fx.append(x);
  setTimeout(() => x.remove(), 1000);
  if (!reduced()) {
    el.frame.classList.remove('shake');
    void el.frame.offsetWidth; // restart the animation
    el.frame.classList.add('shake');
  }
  if (!G.zen) bumpTimer('+10s');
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

function bumpTimer(text) {
  el.timer.classList.remove('bump');
  void el.timer.offsetWidth;
  el.timer.classList.add('bump');
  const b = document.createElement('span');
  b.className = 'timer-pen';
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
  const open = G.targets.filter((id) => !G.found.has(id));
  if (!open.length) return;
  const id = open[Math.floor(Math.random() * open.length)];
  // The tray opens first: the hint is framed in the space the open tray leaves.
  setTray(true);
  const b = sceneBox(id);
  const objR = Math.max(12, Math.hypot(b.w, b.h) / 2);
  // A circle 2–3× the object, centred off the object so it points at the area,
  // not the exact spot — but always containing the whole object. It is capped so
  // it fits in the clear part of the screen even fully zoomed out (a small phone
  // has little room between the top bar and the tray), and kept inside the scene
  // so the pan clamp can always bring all of it out from under the overlays.
  // (Pulling the centre inwards never loses the object: it lies inside the scene.)
  const r = Math.max(objR * 1.15, Math.min(clamp(objR * rand(2, 3), 70, 280), vp.fitRadius()));
  const off = rand(0.35, 0.75) * Math.max(0, r - objR);
  const ang = rand(0, Math.PI * 2);
  const cx = clamp(b.cx + Math.cos(ang) * off, Math.min(r, 800), 1600 - Math.min(r, 800));
  const cy = clamp(b.cy + Math.sin(ang) * off, Math.min(r, 500), 1000 - Math.min(r, 500));

  G.hintsLeft--; G.hintsUsed++;
  if (!G.zen) { G.penalty += HINT_PENALTY; bumpTimer('+15s'); }
  G.hintActive = true;
  sfx.hint();
  updateHud();

  const fxLayer = el.svg.querySelector('.layer-fx');
  const h = document.createElementNS(NS, 'g');
  h.setAttribute('class', 'hint');
  h.innerHTML = `<path class="hint-shade" fill-rule="evenodd" d="M-10-10H1610V1010H-10Z M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z"/>`
    + `<circle class="hint-ring" cx="${cx}" cy="${cy}" r="${r}"/>`
    + `<circle class="hint-ring r2" cx="${cx}" cy="${cy}" r="${r}"/>`;
  fxLayer.append(h);
  vp.ensureVisible(cx, cy, r);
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
function pause() {
  if (!live()) return;
  if (G.pendingMiss) { clearTimeout(G.pendingMiss); G.pendingMiss = null; }
  G.pausedAt = performance.now();
  vp.cancelGesture();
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
}
function hidePause() {
  el.pauseCover.hidden = true;
  el.play.classList.remove('paused');
  $('use', el.pause).setAttribute('href', '#i-pause');
  el.pause.setAttribute('aria-label', 'Pauze');
}

// ---- win -------------------------------------------------------------------------------------------
let stopConfetti = null;

function showWin() {
  const s = G.scene;
  const t = G.final;
  $('#win-scene').textContent = s.title || s.id;
  $('#win-misses').textContent = String(G.misses);
  $('#win-hints').textContent = `${G.hintsUsed} / ${HINTS_PER_ROUND}`;
  const starsEl = $('#win-stars');
  const rec = $('#win-record');
  const dly = G.daily;
  const winDaily = $('#win-daily');
  winDaily.hidden = !dly;
  $('#btn-share').hidden = !dly;
  el.win.classList.toggle('is-daily', !!dly);
  $('#win-best-label').textContent = dly ? 'Reeks' : 'Beste tijd';
  $('#win-title').textContent = dly ? (dly.practice ? 'Oefenronde klaar!' : 'Dagpuzzel opgelost!') : 'Alles gevonden!';
  if (dly) {
    const stars = starsFor(t, G.hintsUsed);
    // The first completion of the day is the official one; anything later is practice.
    const { official, result } = D.record(dly.key, {
      time: Math.round(t), stars, misses: G.misses, hints: G.hintsUsed,
      found: G.found.size, total: G.targets.length,
      scene: s.id, title: s.title || s.id, n: dly.n,
    });
    if (!official) dly.practice = true;
    const st = D.streak(dly.key);
    $('#win-scene').textContent = `Dagpuzzel #${dly.n} · ${s.title || s.id}`;
    $('#win-time').textContent = fmt(t);
    $('#win-best').innerHTML = `<span aria-hidden="true">🔥</span>${st.streak}`;
    $('#win-best').setAttribute('aria-label', `${st.streak} ${st.streak === 1 ? 'dag' : 'dagen'} op rij`);
    $('#win-penalty').textContent = G.penalty > 0
      ? `Waarvan ${fmt(G.penalty)} strafseconden (${G.misses}× mis, ${G.hintsUsed}× hint).`
      : 'Zonder één strafseconde. Knap!';
    $('#win-rule').innerHTML = RULE_HTML;
    // The streak itself is in the stats row ("Reeks"); this line only adds what
    // that cannot say — a record streak, the best one to beat, or "practice".
    winDaily.classList.toggle('practice', !official);
    const streakNote = st.streak > 1 && st.streak >= st.best ? 'Je langste reeks tot nu toe!'
      : st.best > st.streak ? `Beste reeks: ${st.best} ${st.best === 1 ? 'dag' : 'dagen'}` : '';
    winDaily.innerHTML = official
      ? (streakNote ? `<span class="streak"><span class="flame" aria-hidden="true">🔥</span>${streakNote}</span>` : '')
      : `<span class="prac-label">Oefenronde</span><span>Telt niet mee. Je uitslag van vandaag: <b>${fmt(result.time)}</b> ${'★'.repeat(result.stars)}</span>`;
    winDaily.hidden = !winDaily.innerHTML;
    starsEl.hidden = false;
    starsEl.setAttribute('aria-label', `${stars} van 3 sterren`);
    [...starsEl.children].forEach((st2, i) => { st2.classList.toggle('on', i < stars); st2.style.animationDelay = `${0.25 + i * 0.18}s`; });
    rec.hidden = true;
    $('#btn-again').textContent = 'Oefenen';
    $('#btn-share').dataset.day = dly.key;
  } else if (G.zen) {
    $('#win-time').textContent = 'Zen';
    $('#win-best').textContent = '–';
    $('#win-penalty').textContent = 'Zen-modus: geen klok, geen sterren — gewoon genieten.';
    $('#win-rule').innerHTML = '';
    starsEl.hidden = true;
    rec.hidden = true;
  } else {
    $('#win-best').removeAttribute('aria-label');
    const stars = starsFor(t, G.hintsUsed);
    const prev = store.get('best:' + s.id, null);
    const isRecord = !prev || t < prev.time;
    const best = { time: Math.min(prev?.time ?? Infinity, t), stars: Math.max(prev?.stars || 0, stars) };
    store.set('best:' + s.id, best);
    $('#win-time').textContent = fmt(t);
    $('#win-best').textContent = fmt(best.time);
    $('#win-penalty').textContent = G.penalty > 0
      ? `Waarvan ${fmt(G.penalty)} strafseconden (${G.misses}× mis, ${G.hintsUsed}× hint).`
      : 'Zonder één strafseconde. Knap!';
    $('#win-rule').innerHTML = RULE_HTML;
    starsEl.hidden = false;
    starsEl.setAttribute('aria-label', `${stars} van 3 sterren`);
    [...starsEl.children].forEach((st, i) => { st.classList.toggle('on', i < stars); st.style.animationDelay = `${0.25 + i * 0.18}s`; });
    rec.hidden = !(isRecord && prev);
  }
  if (!dly) $('#btn-again').textContent = 'Opnieuw';
  el.win.hidden = false;
  el.win.classList.remove('in');
  void el.win.offsetWidth;
  el.win.classList.add('in');
  sfx.win();
  if (!reduced()) stopConfetti = confetti(el.confetti);
  (dly ? $('#btn-share') : $('#btn-again')).focus({ preventScroll: true });
}
function closeWin() {
  el.win.hidden = true;
  stopConfetti?.();
  stopConfetti = null;
}

// ---- menu notices & sound toggles ------------------------------------------------------
function flashMenuNotice(text) {
  let n = $('.menu-notice');
  if (!n) { n = document.createElement('p'); n.className = 'menu-notice'; el.cards.before(n); }
  n.textContent = text;
  setTimeout(() => n.remove(), 4000);
}

function syncMute() {
  const m = sfx.isMuted();
  $('use', el.mute).setAttribute('href', m ? '#i-mute' : '#i-sound');
  el.mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
  el.mute.setAttribute('aria-pressed', String(m));
  $('use', el.menuMute).setAttribute('href', m ? '#i-mute' : '#i-sound');
  $('span', el.menuMute).textContent = m ? 'Geluid uit' : 'Geluid aan';
  el.menuMute.setAttribute('aria-pressed', String(m));
}
const toggleMute = () => { sfx.setMuted(!sfx.isMuted()); syncMute(); sfx.click(); };

// ---- wiring ------------------------------------------------------------------------------------------
el.mute.addEventListener('click', toggleMute);
el.menuMute.addEventListener('click', toggleMute);
el.zen.checked = !!store.get('zen', false);
el.zen.addEventListener('change', () => store.set('zen', el.zen.checked));
$('#btn-back').addEventListener('click', goMenu);
$('#btn-pause-menu').addEventListener('click', goMenu);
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
$('#btn-share').addEventListener('click', (e) => shareResult(e.currentTarget.dataset.day));
el.dailyPlay.addEventListener('click', () => { sfx.click(); startDaily(); });
el.dailyPractice.addEventListener('click', () => { sfx.click(); startDaily(); });
el.dailyShare.addEventListener('click', () => shareResult(dailyDay));
$('#share-close').addEventListener('click', closeShareBox);
el.shareBox.addEventListener('click', (e) => { if (e.target === el.shareBox) closeShareBox(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.shareBox.hidden) { e.stopImmediatePropagation(); closeShareBox(); } }, true);
$('#btn-menu').addEventListener('click', goMenu);

// First gesture anywhere unlocks WebAudio (iOS).
window.addEventListener('pointerdown', () => sfx.unlock(), { once: true, capture: true });

// Leaving the tab pauses the clock.
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// Keyboard: P/Esc pause, H hint, +/- zoom, 0 fit.
window.addEventListener('keydown', (e) => {
  if (!el.play.classList.contains('active') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!el.win.hidden) return;
  const k = e.key;
  if (k === 'Escape' || k === 'p' || k === 'P') { e.preventDefault(); G?.pausedAt != null ? resume() : pause(); }
  else if (G?.pausedAt != null) return;
  else if (k === 'h' || k === 'H') useHint();
  else if (k === '+' || k === '=') vp.zoomBy(1.6);
  else if (k === '-' || k === '_') vp.zoomBy(1 / 1.6);
  else if (k === '0') vp.reset(true);
  else if (k === 'f' || k === 'F') { if (fsSupported) toggleFullscreen(); }
});

// Stop iOS double-tap-to-zoom / pinch on the page chrome (the game has its own zoom).
document.addEventListener('dblclick', (e) => { if (e.target.closest('#play')) e.preventDefault(); });
document.addEventListener('gesturestart', (e) => { if (e.target.closest?.('#play')) e.preventDefault(); });

syncMute();
syncFullscreen();
buildMenu();
renderDaily();

// ?scene=<id> jumps straight into a scene (also how the _test scene is loaded).
const wanted = new URLSearchParams(location.search).get('scene');
if (wanted) startScene(wanted);
