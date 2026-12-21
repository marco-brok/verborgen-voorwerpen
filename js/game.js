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
  stage: $('#stage'), frame: $('#frame'), svg: $('#scene'), fx: $('#frame-fx'), toast: $('#toast'),
  pauseCover: $('#pause-cover'), list: $('#find-list'),
  title: $('#play-title'), count: $('#play-count'), timer: $('#timer'),
  hint: $('#btn-hint'), hintCount: $('#hint-count'),
  pause: $('#btn-pause'), mute: $('#btn-mute'),
  confetti: $('#confetti'),
};

// The frame is sized to the scene's aspect ratio, as large as the stage allows;
// the stage's own background is the letterbox.
function fitFrame() {
  const r = el.stage.getBoundingClientRect();
  const pad = r.width < 500 ? 6 : 12;
  let w = Math.max(0, r.width - pad * 2), h = Math.max(0, r.height - pad * 2);
  if (w / h > 1.6) w = h * 1.6; else h = w / 1.6;
  el.frame.style.width = `${Math.floor(w)}px`;
  el.frame.style.height = `${Math.floor(h)}px`;
}
new ResizeObserver(fitFrame).observe(el.stage);

const vp = createViewport(el.svg, {
  width: 1600, height: 1000, maxZoom: 4,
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
  // Thumbnail = the whole scene as an <img> data URI. Being its own document it
  // cannot clash with the play screen's ids (and display:none gradients).
  const svg = `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${s.width} ${s.height}">${sceneMarkup(s)}</svg>`;
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.onerror = () => img.remove();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  $('.thumb', card).prepend(img);
  card.onclick = () => { sfx.click(); startScene(s.id); };
  updateCardBest(card, s.id);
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
  for (const [id, card] of cardById) if (!card.classList.contains('soon') && !card.classList.contains('loading')) updateCardBest(card, id);
  show(el.menu);
  if (location.search) history.replaceState(null, '', location.pathname);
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

function startRound(scene) {
  endRound();
  closeWin();
  const ids = shuffle(scene.objects.map((o) => o.id)).slice(0, Math.min(ROUND_SIZE, scene.objects.length));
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
    zen: el.zen.checked,
    over: false, final: 0,
  };

  el.svg.innerHTML = sceneMarkup(scene, ENGINE_DEFS) + '<g class="layer-fx" style="pointer-events:none"></g>';
  el.svg.setAttribute('aria-label', `Zoekplaat: ${scene.title || scene.id}`);
  el.title.textContent = scene.title || scene.id;
  document.title = `${scene.title || scene.id} · Verborgen Voorwerpen`;
  el.play.classList.toggle('zen', G.zen);
  el.fx.innerHTML = '';
  vp.cancelGesture();
  vp.reset(false);

  const names = ids.map((id) => byId.get(id)).sort((a, b) => a.name.localeCompare(b.name, 'nl'));
  el.list.innerHTML = names.map((o) => `
    <li data-id="${esc(o.id)}"><span class="tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span><span class="name">${esc(o.name)}</span></li>`).join('');

  hidePause();
  show(el.play);
  fitFrame();
  updateHud();
  timerIv = setInterval(updateTimer, 250);
  showToast(`Zoek ${ids.length} voorwerpen!`, 1600);
}

function endRound() {
  clearInterval(timerIv);
  if (G?.pendingMiss) clearTimeout(G.pendingMiss);
  G = null;
  document.title = 'Verborgen Voorwerpen';
  document.querySelectorAll('.flyer').forEach((f) => f.remove());
}

const live = () => G && !G.over && G.pausedAt == null;
const elapsed = () => (G.pausedAt ?? performance.now()) - G.t0 - G.pausedTotal;
const scoreTime = () => elapsed() + G.penalty;

function updateTimer() {
  if (!G) return;
  el.timer.textContent = G.zen ? 'Zen' : fmt(G.over ? G.final : scoreTime());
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
  const lr = li.getBoundingClientRect();
  const tx = lr.left + Math.min(28, lr.width / 2) - cx, ty = lr.top + lr.height / 2 - cy;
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
  x.className = p.y < 60 ? 'miss-mark below' : 'miss-mark';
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
  const b = sceneBox(id);
  const objR = Math.max(12, Math.hypot(b.w, b.h) / 2);
  // A circle 2–3× the object, centred off the object so it points at the area,
  // not the exact spot — but always containing the whole object.
  const r = clamp(objR * rand(2, 3), 70, 280);
  const off = rand(0.35, 0.75) * Math.max(0, r - objR);
  const ang = rand(0, Math.PI * 2);
  const cx = clamp(b.cx + Math.cos(ang) * off, r * 0.3, 1600 - r * 0.3);
  const cy = clamp(b.cy + Math.sin(ang) * off, r * 0.3, 1000 - r * 0.3);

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
  if (G.zen) {
    $('#win-time').textContent = 'Zen';
    $('#win-best').textContent = '–';
    $('#win-penalty').textContent = 'Zen-modus: geen klok, geen sterren — gewoon genieten.';
    $('#win-rule').innerHTML = '';
    starsEl.hidden = true;
    rec.hidden = true;
  } else {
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
  el.win.hidden = false;
  el.win.classList.remove('in');
  void el.win.offsetWidth;
  el.win.classList.add('in');
  sfx.win();
  if (!reduced()) stopConfetti = confetti(el.confetti);
  $('#btn-again').focus({ preventScroll: true });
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
$('#btn-zoom-in').addEventListener('click', () => vp.zoomBy(1.6));
$('#btn-zoom-out').addEventListener('click', () => vp.zoomBy(1 / 1.6));
$('#btn-zoom-reset').addEventListener('click', () => vp.reset(true));
$('#btn-again').addEventListener('click', () => { const s = G?.scene; closeWin(); if (s) startRound(s); });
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
});

// Stop iOS double-tap-to-zoom / pinch on the page chrome (the game has its own zoom).
document.addEventListener('dblclick', (e) => { if (e.target.closest('#play')) e.preventDefault(); });

syncMute();
buildMenu();

// ?scene=<id> jumps straight into a scene (also how the _test scene is loaded).
const wanted = new URLSearchParams(location.search).get('scene');
if (wanted) startScene(wanted);
