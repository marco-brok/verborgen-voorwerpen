// "Zoek de verschillen": the same room twice, with 5, 7 or 9 differences to tap. Its menu card, the
// choice of room, the play screen and the result. js/diffmaker.js makes and draws the two pictures.
//
// Both pictures show the same view: there is ONE { x, y, z } and it is applied to both, so they
// cannot get out of step. A finger counts from the corner of the picture it is on, which makes one
// finger on each picture an ordinary pinch.
//
//   vv:verschillen:<scene>:<difficulty> = { time, stars }

import { paintRound } from './diffmaker.js';

const COUNT = { makkelijk: 5, normaal: 7, moeilijk: 9 };
const HINT_PENALTY = 15_000, HINT_MS = 3_000;
const SPAM_MISSES = 4, SPAM_WINDOW = 3_000, SPAM_LOCK = 2_000;   // the same as in the main game
const MISS_DELAY = 240;      // a double tap (= zoom) must not first count as a miss
const TOLERANCE_PX = 12;
const STAR3_S = 15, STAR3_MISSES = 2, STAR2_S = 30, STAR2_HINTS = 1;   // seconds per difference

const W = 1600, H = 1000;
const MAX = 5;               // zoom, relative to the whole picture being in view
// Two pictures of 3040×1900 plus two small ones stay under the 16 million pixels an iPhone is
// comfortable with. A computer (no touch screen) may go sharper.
const PX_TOUCH = (navigator.deviceMemory || 8) <= 4 ? 2500 : 3040, PX_MOUSE = 4000, PX_MIN = 2000;
// Chromium without a fast graphics chip copies a whole 2D canvas on every frame in which it is visible,
// even when nothing was drawn. A canvas that only shows a finished bitmap does not have that. Other browsers
// do not do this, and there the plain canvas is the surer way. (userAgentData: only Chromium has it.)
const STILL = !!navigator.userAgentData && 'OffscreenCanvas' in window && 'ImageBitmapRenderingContext' in window;
const TAP_SLOP = 8, QUICK_MS = 250, QUICK_SLOP = 15, REST_MS = 500, DOUBLE_MS = 320, DOUBLE_PX = 32;   // see viewport.js

const $$ = (s, r) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

const ICONS = `
  <symbol id="i-twins" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2.6" y="5" width="8" height="14" rx="2"/><rect x="13.4" y="5" width="8" height="14" rx="2"/></g><circle cx="6.6" cy="10" r="1.7" fill="currentColor"/><circle cx="17.4" cy="14.4" r="1.7" fill="currentColor"/></symbol>
  <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/></symbol>`;

// The card's own little drawing: two paintings of a vase, with one flower in another colour.
const vase = (flower) => `<svg viewBox="0 0 60 76"><rect x="2" y="2" width="56" height="72" rx="5" fill="#fff3da" stroke="#9a6a3c" stroke-width="4"/><path d="M4 56h52v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#d99a5f"/><path d="M30 44V24M30 40l-10-12M30 40l10-13" stroke="#5c8a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="19" cy="25" r="6" fill="#e0483e"/><circle cx="30" cy="19" r="6.5" fill="#f6b92b"/><circle cx="41" cy="25" r="6" fill="${flower}"/><path d="M21 42h18l-3 20a3 3 0 0 1-3 2h-6a3 3 0 0 1-3-2z" fill="#5f93b8" stroke="#35607f" stroke-width="2"/></svg>`;

// A canvas to draw on, and showing what was drawn.
const drawOn = (c) => (STILL ? new OffscreenCanvas(1, 1) : c);
function show(c, drawn) {
  if (c === drawn) return;
  c.width = drawn.width; c.height = drawn.height;
  c.getContext('bitmaprenderer').transferFromImageBitmap(drawn.transferToImageBitmap());
}
// Gives the memory back now instead of at some garbage collection (an iPhone counts it).
function freeCanvas(c) {
  if (STILL) c.getContext('bitmaprenderer').transferFromImageBitmap(null);
  c.width = 0; c.height = 0;
}

const said = (d) => ({
  weg: `${d.name}: weg!`, plek: `${d.name}: ergens anders`, spiegel: `${d.name}: gespiegeld`, draai: `${d.name}: gedraaid`,
  maat: `${d.name}: ander formaat`, kleur: `${d.name}: andere kleur`, ander: `${d.name} en ${d.other}: verwisseld`,
}[d.kind]);

export function createDifferences(o) {
  const { before, card, store, sceneIds, loadScene, thumbImg, starIcons, fmt, sfx, buzz, diffs, diffId, music } = o;
  const app = document.querySelector('#app');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('.sprite').insertAdjacentHTML('beforeend', ICONS);

  // ---- bests and stars ---------------------------------------------------------------------------
  const key = (id, d) => `verschillen:${id}:${d}`;
  const getBest = (id, d) => { const b = store.get(key(id, d), null); return b && Number.isFinite(b.time) ? { time: b.time, stars: clamp(+b.stars || 1, 1, 3) } : null; };
  const starsFor = (ms, hints, misses, n) => {
    const s = Math.floor(ms / 1000);
    return s <= STAR3_S * n && !hints && misses <= STAR3_MISSES ? 3 : s <= STAR2_S * n && hints <= STAR2_HINTS ? 2 : 1;
  };

  // ---- menu card -----------------------------------------------------------------------------------
  card.innerHTML = `
    <div class="vs-art" aria-hidden="true">${vase('#b06bd1')}${vase('#4a90c9')}</div>
    <div class="mode-body">
      <p class="mode-kicker">Twee platen</p>
      <h2 class="mode-title" id="vs-card-title">Zoek de verschillen</h2>
      <p class="mode-sub">Twee keer dezelfde kamer. Of toch niet helemaal?</p>
      <div class="mode-actions"><button class="btn primary" type="button" id="vs-open">${ico('play')}<span>Kies een kamer</span></button></div>
    </div>`;
  card.querySelector('#vs-open').addEventListener('click', () => { sfx('click'); openRooms(); });

  // ---- choosing a room -------------------------------------------------------------------------------
  const rooms = document.createElement('section');
  rooms.id = 'vs-rooms';
  rooms.className = 'screen page';
  rooms.setAttribute('aria-labelledby', 'vs-title');
  rooms.innerHTML = `
    <div class="menu-inner page-inner">
      <header class="page-head">
        <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
        <div class="page-heading">
          <h1 id="vs-title" tabindex="-1">Zoek de verschillen</h1>
          <p class="page-sub">Kies een kamer en tik aan wat er anders is. Dat mag in allebei de platen.</p>
        </div>
      </header>
      <div class="vs-level">
        <div class="seg" role="radiogroup" aria-label="Moeilijkheid">
          ${Object.keys(COUNT).map((d) => `<label><input type="radio" name="vs-diff" value="${d}"><span>${esc(diffs[d].label)}</span></label>`).join('')}
        </div>
        <p class="diff-note"></p>
      </div>
      <p class="menu-notice" role="alert" hidden></p>
      <div class="cards"></div>
    </div>`;
  before.before(rooms);
  const cards = new Map();
  function level() {
    const d = diffId(), D = diffs[d];
    for (const r of $$('[name="vs-diff"]', rooms)) r.checked = r.value === d;
    rooms.querySelector('.diff-note').textContent = `${COUNT[d]} verschillen · ${D.hints} hints · misser +${D.missPen / 1000} s`;
    for (const [id, c] of cards) {
      const b = getBest(id, d);
      c.querySelector('.card-best').innerHTML = b
        ? `<span class="stars-mini" role="img" aria-label="${b.stars} van 3 sterren">${starIcons(b.stars)}</span><span class="best-time">Beste: ${fmt(b.time)}</span>`
        : '<span class="pill">Nog niet gespeeld</span>';
    }
  }
  function buildCards() {
    if (cards.size) return;
    for (const id of sceneIds) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'card loading';
      c.disabled = true;
      c.dataset.scene = id;
      c.innerHTML = '<div class="thumb"></div><div class="card-body"><h2 class="card-title">Laden…</h2><div class="card-best"></div></div>';
      rooms.querySelector('.cards').append(c);
      cards.set(id, c);
      loadScene(id).then((s) => {
        c.classList.remove('loading');
        c.disabled = false;
        c.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
        c.querySelector('.card-title').textContent = s.title || s.id;
        const img = thumbImg(s);
        img.loading = 'lazy';
        c.querySelector('.thumb').prepend(img);
        c.addEventListener('click', () => { sfx('click'); start(s); });
      }).catch(() => { c.className = 'card soon'; c.querySelector('.card-title').textContent = 'Binnenkort'; });
    }
  }
  function openRooms(notice = '') {
    const from = G?.scene.id;
    leave();
    buildCards();
    level();
    const n = rooms.querySelector('.menu-notice');
    n.hidden = !notice;
    n.textContent = notice;
    o.onOpen(rooms);
    music.mood('menu');
    if (from && cards.has(from)) cards.get(from).focus();
    else { rooms.scrollTop = 0; rooms.querySelector('h1').focus({ preventScroll: true }); }
  }
  function toMenu() { leave(); o.goMenu(); card.querySelector('#vs-open').focus({ preventScroll: true }); }
  rooms.querySelector('.page-back').addEventListener('click', () => { sfx('click'); toMenu(); });
  // The setting is the menu's own; its switch there does the storing (and its own repainting).
  rooms.querySelector('.seg').addEventListener('change', (e) => {
    const there = document.querySelector(`#diff input[value="${CSS.escape(e.target.value)}"]`);
    if (there) { there.checked = true; there.dispatchEvent(new Event('change', { bubbles: true })); } else store.set('difficulty', e.target.value);
    level();
  });

  // ---- the play screen ---------------------------------------------------------------------------------
  const play = document.createElement('section');
  play.id = 'vs-play';
  play.className = 'screen page';
  play.setAttribute('aria-label', 'Zoek de verschillen');
  const gb = (cls, label, icon, extra = '') => `<button class="glass-btn ${cls}" type="button" aria-label="${label}"${extra}><svg aria-hidden="true"><use href="#i-${icon}"/></svg></button>`;
  const pane = (name) => `<div class="vs-pane" role="img" aria-label="${name}"><div class="vs-layer"><canvas class="vs-hi"></canvas><canvas class="vs-lo"></canvas></div><svg class="vs-marks" aria-hidden="true"><g></g></svg><div class="vs-fx" aria-hidden="true"></div></div>`;
  play.innerHTML = `
    <header class="vs-top">
      <div class="vs-left">${gb('vs-back', 'Terug naar de kamers', 'back')}<div class="glass title-chip"><span class="play-title"></span><span class="play-count"></span></div></div>
      <div class="glass timer" aria-live="off" title="Tijd inclusief strafseconden"><span class="vs-time">0:00</span></div>
      <div class="glass vs-right">${gb('bare vs-pause', 'Pauze', 'pause')}${gb('bare vs-mute', 'Geluid uit', 'sound')}${gb('bare vs-fs', 'Volledig scherm', 'fs-on', ' hidden')}</div>
    </header>
    <div class="vs-stage" tabindex="0" role="group" aria-label="Twee platen. Pijltjes verplaatsen het kruisje, Enter tikt, plus en min zoomen.">
      ${pane('Eerste plaat')}${pane('Tweede plaat')}
      <div class="toast" role="status" aria-live="polite"></div>
      <div class="vs-cover vs-wait"><div class="vs-spin" aria-hidden="true"></div><p role="status">Twee platen tekenen…</p></div>
      <div class="vs-cover vs-paused" hidden><div class="pause-card">
        <h2>Gepauzeerd</h2><p>De klok staat stil. Niet stiekem verder zoeken!</p>
        <button class="btn primary big" type="button" data-resume>${ico('play')}Verder spelen</button>
        <button class="btn ghost" type="button" data-rooms>Andere kamer</button>
      </div></div>
    </div>
    <footer class="vs-bottom">
      <div class="glass vs-zoom" role="group" aria-label="Zoomen">${gb('bare', 'Uitzoomen', 'minus', ' data-zoom="0.625"')}${gb('bare', 'Inzoomen', 'plus', ' data-zoom="1.6"')}${gb('bare', 'Hele plaat tonen', 'fit', ' data-zoom="0"')}</div>
      <div class="vs-pips" role="img"></div>
      <button class="hint-fab vs-hint" type="button" aria-label="Hint gebruiken">${ico('bulb', '')}<span class="badge"></span></button>
    </footer>`;
  before.before(play);
  const $ = (s) => play.querySelector(s);
  const el = {
    stage: $('.vs-stage'), title: $('.play-title'), count: $('.play-count'), timer: $('.timer'), time: $('.vs-time'),
    pause: $('.vs-pause'), mute: $('.vs-mute'), fs: $('.vs-fs'), toast: $('.toast'), wait: $('.vs-wait'), paused: $('.vs-paused'),
    pips: $('.vs-pips'), hint: $('.vs-hint'), badge: $('.vs-hint .badge'),
  };
  const panes = $$('.vs-pane', play).map((node) => ({
    node, layer: node.querySelector('.vs-layer'), hi: node.querySelector('.vs-hi'), lo: node.querySelector('.vs-lo'),
    marks: node.querySelector('.vs-marks > g'), fx: node.querySelector('.vs-fx'),
  }));

  let G = null, token = 0, tick = 0;
  const lastIds = new Map();      // scene id → object ids that differed last round
  const live = () => G && G.ready && !G.over && G.pausedAt == null;
  const elapsed = () => (G.pausedAt ?? performance.now()) - G.t0 - G.pausedTotal;
  const score = () => elapsed() + G.penalty;

  // ---- the view: one for both ---------------------------------------------------------------------------
  let st = { x: W / 2, y: H / 2, z: 1 }, size = { w: 0, h: 0 }, fit = 1, layerW = W, raf = 0, anim = 0, loT = 0;
  const upp = (z = st.z) => 1 / (fit * z);       // scene units per css px
  const dpr = () => window.devicePixelRatio || 1;
  const toScene = (p) => ({ x: st.x + (p.x - size.w / 2) * upp(), y: st.y + (p.y - size.h / 2) * upp() });
  const toPane = (x, y) => ({ x: size.w / 2 + (x - st.x) / upp(), y: size.h / 2 + (y - st.y) / upp() });
  function clamped(s) {
    const z = clamp(s.z, 1, MAX), u = upp(z), e = 24 * Math.min(1, (z - 1) * 2) * u;
    const lim = (v, half, len) => (2 * half >= len + 2 * e - 1e-6 ? len / 2 : clamp(v, half - e, len + e - half));
    return { x: lim(s.x, size.w * u / 2, W), y: lim(s.y, size.h * u / 2, H), z };
  }
  function draw() {
    raf = 0;
    const k = fit * st.z, d = dpr();
    const tx = Math.round((size.w / 2 - st.x * k) * d) / d, ty = Math.round((size.h / 2 - st.y * k) * d) / d;
    // The small copy is exactly as large as the screen shows it at rest: sharper than shrinking the big one.
    // The big one stays ready underneath it: hidden, a tablet has to load it in the first frame of a zoom.
    const small = panes[0].lo.width > 0 && k * d * W <= panes[0].lo.width * 1.3;
    for (const p of panes) {
      p.layer.style.transform = `translate(${tx}px, ${ty}px) scale(${k * W / layerW})`;
      p.lo.style.visibility = small ? 'inherit' : 'hidden';
      p.marks.setAttribute('transform', `translate(${tx} ${ty}) scale(${k})`);
    }
    for (const b of $$('[data-zoom]', play)) b.disabled = +b.dataset.zoom > 1 ? st.z >= MAX - 0.01 : st.z <= 1.01;
  }
  function set(s, animate = false) {
    cancelAnimationFrame(anim); anim = 0;
    const to = clamped(s);
    if (animate && !reduced()) {
      const from = { ...st }, u0 = upp(from.z), u1 = upp(to.z), t0 = performance.now();
      const step = (now) => {
        const t = clamp((now - t0) / 300, 0, 1), e = 1 - (1 - t) ** 3;
        st = t < 1 ? { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: 1 / (fit * (u0 + (u1 - u0) * e)) } : to;
        anim = t < 1 ? requestAnimationFrame(step) : 0;
        draw();
      };
      anim = requestAnimationFrame(step);
      return;
    }
    st = to;
    raf ||= requestAnimationFrame(draw);    // several moves in one frame are drawn once
  }
  function zoomAt(p, factor, animate) {     // the point under `p` (pane px) stays where it is
    const s = toScene(p), z = clamp(st.z * factor, 1, MAX);
    set({ x: s.x - (p.x - size.w / 2) * upp(z), y: s.y - (p.y - size.h / 2) * upp(z), z }, animate);
  }
  const whole = (animate) => set({ x: W / 2, y: H / 2, z: 1 }, animate);
  function showCircle(x, y, r) {             // bring a circle into view, moving as little as possible
    const z = Math.min(st.z, Math.max(1, Math.min(size.w, size.h) / (2.5 * r * fit))), u = upp(z);
    const m = r * 1.15 + 8 * u, hw = size.w * u / 2, hh = size.h * u / 2;
    const near = (v, at, half) => (m > half ? at : clamp(v, at + m - half, at - m + half));
    set({ x: near(st.x, x, hw), y: near(st.y, y, hh), z }, true);
  }
  function layout() {
    const sw = el.stage.clientWidth, sh = el.stage.clientHeight;
    if (!sw || !sh) return;
    const side = matchMedia('(orientation: landscape)').matches, gap = 8;
    const w = Math.floor(side ? (sw - gap) / 2 : sw), h = Math.floor(side ? Math.min(sh, w * 0.75) : Math.min((sh - gap) / 2, w * 0.9));
    if (w === size.w && h === size.h) return;
    size = { w, h };
    fit = Math.min(w / W, h / H);
    for (const p of panes) {
      p.node.style.width = `${w}px`; p.node.style.height = `${h}px`;
    }
    set(st);
    sizeLayers();
    clearTimeout(loT);
    if (G?.ready) loT = setTimeout(makeSmall, 150);
  }
  new ResizeObserver(layout).observe(el.stage);
  // Laid out as large as the big bitmap really is and then scaled down: a browser that paints a canvas
  // into its layer at layout size would otherwise lose the detail that zooming in is for.
  function sizeLayers() {
    layerW = Math.round((panes[0].hi.width || W * fit * dpr()) / dpr());
    for (const p of panes) { p.layer.style.width = `${layerW}px`; p.layer.style.height = `${layerW * H / W}px`; }
    raf ||= requestAnimationFrame(draw);
  }
  function makeSmall() {
    if (!G?.ready) return;
    const w = Math.round(W * fit * dpr()), full = panes[0].hi.width;
    for (const p of panes) {
      if (!full || w > full * 0.75) { freeCanvas(p.lo); continue; }
      const c = drawOn(p.lo);
      c.width = w; c.height = Math.round(H * fit * dpr());
      const x = c.getContext('2d', { alpha: false });
      x.imageSmoothingQuality = 'high';
      x.drawImage(p.hi, 0, 0, c.width, c.height);
      show(p.lo, c);
    }
    draw();
  }

  // ---- fingers, mouse, wheel --------------------------------------------------------------------------------
  // The same rules as js/viewport.js: a short sliding touch is still a tap, a tap beside a resting
  // finger counts, and a second quick tap on a difference is a tap and not a zoom.
  const fingers = new Map();
  let gest = null, lastTap = null;
  const local = (e, node) => { const r = node.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY }; };
  // Distance on the screen, not within a picture: with a finger on each picture squeezing would zoom in.
  const two = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.cx - b.cx, a.cy - b.cy) || 1, still: a.still && b.still }; };
  const dropFingers = () => { fingers.clear(); gest = null; lastTap = null; };
  panes.forEach((p, i) => {
    // Browsers hand a touch within ~10 px of a button to that button, unless what is under the
    // finger is clickable itself. That is all this listener is for.
    p.node.addEventListener('click', () => {});
    // Otherwise the browser takes a quick drag for a fling, and a tap on a button right after it
    // only stops that fling: no click, no hint.
    p.node.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    p.node.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.isPrimary && fingers.size) { fingers.clear(); gest = null; }   // an "up" that never reached us
      try { p.node.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
      const at = local(e, p.node);
      fingers.set(e.pointerId, { ...at, x0: at.x, y0: at.y, t0: e.timeStamp, still: true, pane: i });
      cancelAnimationFrame(anim); anim = 0;
      if (fingers.size === 1) gest = { type: 'tap', sx: at.x, sy: at.y, st0: st };
      else if (fingers.size === 2) { const m = two(); gest = { type: 'pinch', d0: m.d, p0: toScene(m), z0: st.z }; }
    });
    p.node.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (!f || !gest) return;
      Object.assign(f, local(e, p.node));
      const moved = Math.hypot(f.x - f.x0, f.y - f.y0);
      if (moved >= TAP_SLOP) f.still = false;
      if (moved >= QUICK_SLOP) f.far = true;
      if (gest.type === 'tap' && Math.hypot(f.x - gest.sx, f.y - gest.sy) >= TAP_SLOP) {
        if (gest.rest) { gest.sx = f.x; gest.sy = f.y; gest.st0 = st; }
        gest.type = 'pan';
        gest.fromTap = !gest.rest;
      }
      if (gest.type === 'pan') {
        const u = upp(gest.st0.z);
        set({ x: gest.st0.x - (f.x - gest.sx) * u, y: gest.st0.y - (f.y - gest.sy) * u, z: gest.st0.z });
      } else if (gest.type === 'pinch' && fingers.size >= 2) {
        const m = two();
        if (!gest.on) { if (m.still) return; gest.on = true; }
        const z = clamp(gest.z0 * m.d / gest.d0, 1, MAX);
        set({ x: gest.p0.x - (m.x - size.w / 2) * upp(z), y: gest.p0.y - (m.y - size.h / 2) * upp(z), z });
      }
    });
    const end = (e) => {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      const held = e.timeStamp - f.t0;
      let isTap = false;
      if (e.type === 'pointerup' && gest) {
        if (gest.type === 'tap') isTap = !gest.rest || held < REST_MS;
        else if (gest.type === 'pinch') isTap = !gest.on && held < REST_MS;
        else if (gest.fromTap && e.pointerType === 'touch' && held < QUICK_MS && !f.far) { isTap = true; set(gest.st0); }
      }
      fingers.delete(e.pointerId);
      if (isTap) tap({ x: f.x0, y: f.y0 }, f.pane);
      if (fingers.size === 1 && gest?.type === 'pinch') {
        const q = [...fingers.values()][0];
        gest = gest.on ? { type: 'pan', sx: q.x, sy: q.y, st0: st } : { type: 'tap', rest: true, sx: q.x0, sy: q.y0, st0: st };
      } else if (!fingers.size) gest = null;
    };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) p.node.addEventListener(t, end);
    p.node.addEventListener('wheel', (e) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      zoomAt(local(e, p.node), Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)));
    }, { passive: false });
  });
  for (const t of ['gesturestart', 'gesturechange', 'dblclick']) play.addEventListener(t, (e) => e.preventDefault());

  function tap(p, i) {
    const now = performance.now();
    if (lastTap && now - lastTap.t < DOUBLE_MS && lastTap.i === i && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < DOUBLE_PX
      && !(live() && now >= G.lockUntil && hitTest(p))) {
      lastTap = null;
      if (G?.pending) { clearTimeout(G.pending.t); G.pending = null; }
      if (st.z >= MAX - 0.01) whole(true); else zoomAt(p, 2, true);
      return;
    }
    lastTap = { t: now, i, ...p };
    act(p, i);
  }

  // ---- playing -------------------------------------------------------------------------------------------------
  const gapTo = (b, p) => Math.hypot(Math.max(b.x - p.x, 0, p.x - b.x - b.w), Math.max(b.y - p.y, 0, p.y - b.y - b.h));
  function hitTest(at, open = true) {
    const p = toScene(at), tol = Math.max(G.diff.tol, TOLERANCE_PX * upp());
    let best = null, d0 = Infinity;
    for (const d of G.diffs) {
      if (d.found === open) continue;
      for (const b of d.boxes) { const g = gapTo(b, p); if (g <= tol && g < d0) { best = d; d0 = g; } }
    }
    return best;
  }
  function act(p, i) {
    sfx('unlock');
    if (!live()) return;
    if (performance.now() < G.lockUntil) { showLock(); return; }
    const hit = hitTest(p);
    // A miss still waiting for a possible double tap came first.
    if (hit && G.pending) { const w = G.pending; clearTimeout(w.t); G.pending = null; miss(w.p, w.i); }
    if (hit) { found(hit); return; }
    if (hitTest(p, false)) return;      // tapping a circle again costs nothing
    const mine = G, wait = { p, i };
    wait.t = setTimeout(() => {
      if (G !== mine) return;
      if (G.pending === wait) G.pending = null;
      miss(p, i);
    }, MISS_DELAY);
    G.pending = wait;
  }

  const ringOf = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(26, Math.hypot(b.w, b.h) / 2 + 5) });
  function found(d) {
    d.found = true;
    G.found++;
    const c = d.boxes.map(ringOf);
    let link = '';
    if (c.length > 1) {                 // moved: one difference in two places, tied together
      const a = Math.atan2(c[1].y - c[0].y, c[1].x - c[0].x), q = [Math.cos(a), Math.sin(a)];
      link = ['back', ''].map((cls) => `<path class="vs-link ${cls}" d="M${c[0].x + q[0] * c[0].r} ${c[0].y + q[1] * c[0].r}L${c[1].x - q[0] * c[1].r} ${c[1].y - q[1] * c[1].r}"/>`).join('');
    }
    for (const p of panes) {
      p.marks.insertAdjacentHTML('beforeend', `<g class="vs-ring">${link}${c.map((k) => ['back', ''].map((cls) => `<circle class="${cls}" cx="${k.x}" cy="${k.y}" r="${k.r}"/>`).join('')).join('')}</g>`);
      if (!reduced()) {
        for (const k of c) {
          const b = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          for (const [n, v] of Object.entries({ class: 'burst', cx: k.x, cy: k.y, r: k.r })) b.setAttribute(n, v);
          p.marks.append(b);
          setTimeout(() => b.remove(), 650);
        }
      }
    }
    // The line has said its piece after a while and would only be in the way.
    if (link) setTimeout(() => { for (const l of $$('.vs-link', play)) l.classList.add('gone'); }, 2500);
    sfx('find');
    say(said(d), 1900);
    hud();
    if (G.found < G.diffs.length) { buzz('find'); return; }
    G.over = true;
    G.final = score();
    clearInterval(tick);
    clock();
    hud();
    const mine = G;
    whole(true);                       // all the circles in one look before the result covers them
    setTimeout(() => { if (G === mine) finish(); }, reduced() ? 900 : 1700);
  }

  function miss(p, i) {
    if (!live()) return;
    const zen = G.zen, pen = G.diff.missPen;
    G.misses++;
    if (!zen) { G.penalty += pen; bump(`+${pen / 1000}s`); }
    sfx('miss');
    buzz('miss');
    const x = document.createElement('div');
    x.className = p.y < 50 ? 'miss-mark below' : 'miss-mark';
    x.style.left = `${p.x}px`; x.style.top = `${p.y}px`;
    x.innerHTML = `<span class="x">✕</span>${zen ? '' : `<span class="pen">+${pen / 1000}s</span>`}`;
    panes[i].fx.append(x);
    setTimeout(() => x.remove(), 1000);
    if (!reduced()) { const n = panes[i].node; n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); }
    const now = performance.now();
    G.missTimes = [...G.missTimes.filter((t) => now - t < SPAM_WINDOW), now];
    if (G.missTimes.length > SPAM_MISSES) {
      G.lockUntil = now + SPAM_LOCK;
      G.missTimes = [];
      sfx('lock');
      showLock();
    }
  }
  let lockIv = 0;
  function showLock() {
    clearInterval(lockIv);
    play.classList.add('locked');
    const step = () => {
      const left = G ? G.lockUntil - performance.now() : 0;
      if (left > 0) { say(`Rustig aan! Niet zomaar tikken… ${Math.ceil(left / 1000)}`, left + 100, 'warn'); return; }
      clearInterval(lockIv);
      play.classList.remove('locked');
      el.toast.className = 'toast';
    };
    lockIv = setInterval(step, 200);
    step();
  }
  let toastT = 0;
  function say(text, ms, kind = '') {
    if (el.toast.textContent !== text) el.toast.textContent = text;
    el.toast.className = `toast show ${kind}`;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.toast.className = 'toast'; }, ms);
  }
  function bump(text) {
    el.timer.classList.remove('bump'); void el.timer.offsetWidth; el.timer.classList.add('bump');
    for (const n of $$('.timer-pen', el.timer)) n.remove();
    const b = document.createElement('span');
    b.className = 'timer-pen';
    b.textContent = text;
    el.timer.append(b);
    setTimeout(() => b.remove(), 1100);
    clock();
  }

  function hint() {
    if (!live() || !G.hints || G.hinting) return;
    const open = G.diffs.filter((d) => !d.found);
    const d = open[Math.floor(Math.random() * open.length)], c = ringOf(d.boxes[Math.floor(Math.random() * d.boxes.length)]);
    // Two to three times the difference and off its middle: it points at the area, not at the answer.
    const r = Math.max(c.r * 1.2, Math.min(clamp(c.r * (2 + Math.random()), 100, 240), 400));
    const off = (0.35 + Math.random() * 0.4) * (r - c.r), a = Math.random() * Math.PI * 2;
    const x = clamp(c.x + Math.cos(a) * off, r, W - r), y = clamp(c.y + Math.sin(a) * off, r, H - r);
    G.hints--;
    G.hintsUsed++;
    if (!G.zen) { G.penalty += HINT_PENALTY; bump('+15s'); }
    G.hinting = true;
    sfx('hint');
    hud();
    for (const p of panes) {
      p.marks.insertAdjacentHTML('afterbegin', `<g class="hint"><path class="hint-shade" fill-rule="evenodd" d="M-900-900H2500V1900H-900Z M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z"/><circle class="hint-ring" cx="${x}" cy="${y}" r="${r}"/><circle class="hint-ring r2" cx="${x}" cy="${y}" r="${r}"/></g>`);
    }
    showCircle(x, y, r);
    const mine = G;
    setTimeout(() => {
      for (const n of $$('.hint', play)) { n.classList.add('out'); setTimeout(() => n.remove(), 450); }
      if (G === mine) { G.hinting = false; hud(); }
    }, HINT_MS);
  }

  function clock() {
    const t = G.zen ? 'Zen' : fmt(G.over ? G.final : score());
    if (el.time.textContent !== t) el.time.textContent = t;
  }
  function hud() {
    const n = G.diffs.length;
    el.count.textContent = `${G.found} / ${n}`;
    el.pips.innerHTML = G.diffs.map((_, i) => `<i class="${i < G.found ? 'on' : ''}">${i < G.found ? ico('check', '') : ''}</i>`).join('');
    el.pips.setAttribute('aria-label', `${G.found} van ${n} verschillen gevonden`);
    el.badge.textContent = String(G.hints);
    el.hint.disabled = !G.hints || G.over || !G.ready;
    el.hint.classList.toggle('empty', !G.hints);
  }
  function syncMute() {
    const m = o.isMuted();
    el.mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
    el.mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
    el.mute.setAttribute('aria-pressed', String(m));
  }
  function syncFs() {
    const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
    el.fs.hidden = !o.canFullscreen;
    el.fs.querySelector('use').setAttribute('href', on ? '#i-fs-off' : '#i-fs-on');
    el.fs.setAttribute('aria-label', on ? 'Volledig scherm verlaten' : 'Volledig scherm');
  }

  // ---- a round --------------------------------------------------------------------------------------------------
  async function start(scene) {
    leave();
    const d = diffId(), mine = ++token;
    G = {
      scene, d, diff: diffs[d], diffs: Array(COUNT[d]).fill(null), found: 0, ready: false, over: false,
      hints: diffs[d].hints, hintsUsed: 0, misses: 0, penalty: 0, missTimes: [], lockUntil: 0, pending: null, hinting: false,
      zen: store.get('zen', false) === true, t0: performance.now(), pausedAt: null, pausedTotal: 0,
    };
    el.title.textContent = scene.title || scene.id;
    document.title = `Zoek de verschillen · ${scene.title || scene.id} · Verborgen Voorwerpen`;
    play.classList.toggle('zen', G.zen);
    play.classList.add('drawing');
    el.wait.hidden = false;
    el.time.textContent = G.zen ? 'Zen' : '0:00';
    hud();
    syncMute();
    syncFs();
    o.onOpen(play);
    o.count?.('begonnen', d, { kamer: scene.id });
    music.mood(scene.id);
    size = { w: 0, h: 0 };
    layout();
    whole();
    el.stage.focus({ preventScroll: true });
    // Let the loading screen appear before the drawing starts.
    await new Promise((r) => setTimeout(r, reduced() ? 60 : 320));
    if (mine !== token) return;
    const most = matchMedia('(any-pointer: coarse)').matches ? PX_TOUCH : PX_MOUSE;
    const [a, b] = panes.map((p) => drawOn(p.hi));
    let round = null;
    try {
      round = await paintRound(scene, {
        a, b, count: COUNT[d], avoid: lastIds.get(scene.id),
        width: clamp(W * fit * MAX * dpr(), PX_MIN, most), alive: () => mine === token,
      });
      if (round && !round.diffs.length) throw new Error('no differences');
    } catch (err) {
      console.warn(err);
      if (mine === token) openRooms('Deze kamer kon niet getekend worden. Probeer een andere.');
      return;
    }
    if (!round || mine !== token) return;
    lastIds.set(scene.id, new Set(round.diffs.map((x) => x.id)));
    G.diffs = round.diffs.map((x) => ({ ...x, found: false }));
    G.ready = true;
    show(panes[0].hi, a);
    show(panes[1].hi, b);
    sizeLayers();
    makeSmall();
    // Two frames, so the pictures are really on the screen when the clock starts.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (mine !== token) return;
    G.t0 = performance.now();
    el.wait.hidden = true;
    play.classList.remove('drawing');
    hud();
    tick = setInterval(clock, 250);
    say(`Zoek ${G.diffs.length} verschillen!`, 1900);
    if (document.hidden) pause();
  }
  // Leaves no trace: the pictures' memory is given back at once.
  function leave() {
    token++;
    clearInterval(tick);
    clearTimeout(loT);
    if (G?.pending) clearTimeout(G.pending.t);
    if (G) document.title = 'Verborgen Voorwerpen';
    G = null;
    dropFingers();
    cross = null;
    lower();
    setPaused(false);
    el.toast.className = 'toast';
    for (const p of panes) { freeCanvas(p.hi); freeCanvas(p.lo); p.marks.innerHTML = ''; p.fx.innerHTML = ''; }
  }

  function setPaused(on) {
    el.paused.hidden = !on;
    play.classList.toggle('paused', on);
    el.pause.querySelector('use').setAttribute('href', on ? '#i-play' : '#i-pause');
    el.pause.setAttribute('aria-label', on ? 'Verder spelen' : 'Pauze');
  }
  function pause() {
    if (!live()) return;
    if (G.pending) { clearTimeout(G.pending.t); G.pending = null; }
    G.pausedAt = performance.now();
    dropFingers();
    music.pause();
    setPaused(true);
    play.querySelector('[data-resume]').focus({ preventScroll: true });
  }
  function resume() {
    if (G?.pausedAt == null) return;
    const d = performance.now() - G.pausedAt;
    G.pausedTotal += d;
    G.lockUntil += d;
    G.pausedAt = null;
    setPaused(false);
    music.resume();
    el.stage.focus({ preventScroll: true });
  }

  // ---- result ----------------------------------------------------------------------------------------------------
  const win = document.createElement('div');
  win.id = 'vs-win';
  win.className = 'overlay';
  win.hidden = true;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-modal', 'true');
  win.setAttribute('aria-labelledby', 'vs-win-title');
  app.append(win);
  let stopConfetti = null, starT = [];
  function lower() {
    stopConfetti?.();
    stopConfetti = null;
    starT.forEach(clearTimeout);
    starT = [];
    if (win.hidden) return;
    win.hidden = true;
    win.innerHTML = '';
    for (const s of $$('.screen', document)) s.inert = false;
  }
  function finish() {
    const { scene, d, diff, misses, hintsUsed, zen } = G, t = G.final, n = G.diffs.length;
    const stars = zen ? 0 : starsFor(t, hintsUsed, misses, n), prev = getBest(scene.id, d);
    const best = zen ? prev : { time: Math.min(Math.round(t), prev?.time ?? Infinity), stars: Math.max(stars, prev?.stars ?? 0) };
    if (!zen) store.set(key(scene.id, d), best);
    o.count?.('klaar', d, { kamer: scene.id });
    o.award(['verschil', ...(d === 'moeilijk' && !misses ? ['verschilscherp'] : [])]);
    const cell = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    win.innerHTML = `
      <canvas class="confetti" aria-hidden="true"></canvas>
      <div class="win-card">
        <p class="win-scene">${esc(scene.title || scene.id)} · ${esc(diff.label)}</p>
        <h2 id="vs-win-title">Alle verschillen gevonden!</h2>
        ${stars ? `<div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.45 + k * 0.38}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>` : ''}
        ${!zen && prev && t < prev.time ? '<p class="record">Nieuw record!</p>' : ''}
        <dl class="stats">${cell('Tijd', zen ? 'Zen' : fmt(t))}${cell('Missers', misses)}${cell('Hints', `${hintsUsed} / ${diff.hints}`)}${cell('Beste tijd', best ? fmt(best.time) : '–')}</dl>
        <p class="win-penalty">${zen ? 'Zen-modus: geen klok en geen sterren.' : G.penalty ? `Waarvan ${fmt(G.penalty)} strafseconden (${misses}× mis, ${hintsUsed}× hint).` : 'Zonder één strafseconde. Knap!'}</p>
        ${zen ? '' : `<p class="rule"><span>★★★ binnen ${fmt(STAR3_S * n * 1000)} zonder hints en met hooguit ${STAR3_MISSES} missers</span><span>★★ binnen ${fmt(STAR2_S * n * 1000)} met hooguit ${STAR2_HINTS} hint · ★ altijd</span></p>`}
        <div class="win-actions">
          <button class="btn primary big" type="button" data-again>Opnieuw</button>
          <button class="btn big" type="button" data-rooms>Andere kamer</button>
          <button class="btn big" type="button" data-menu>Menu</button>
        </div>
      </div>`;
    win.querySelector('[data-again]').addEventListener('click', () => { sfx('click'); start(scene); });
    win.querySelector('[data-rooms]').addEventListener('click', () => { sfx('click'); openRooms(); });
    win.querySelector('[data-menu]').addEventListener('click', () => { sfx('click'); toMenu(); });
    win.hidden = false;
    win.scrollTop = 0;
    win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
    for (const s of $$('.screen', document)) s.inert = true;    // Tab stays in the dialog
    sfx('win');
    buzz('win');
    starT = Array.from({ length: stars }, (_, k) => setTimeout(() => sfx('star', k), 450 + k * 380));
    if (!reduced()) stopConfetti = o.confetti(win.querySelector('canvas'));
    win.querySelector('[data-again]').focus({ preventScroll: true });
  }

  // ---- buttons and keys ----------------------------------------------------------------------------------------------
  $('.vs-back').addEventListener('click', () => { sfx('click'); openRooms(); });
  $('.vs-paused [data-rooms]').addEventListener('click', () => { sfx('click'); openRooms(); });
  $('[data-resume]').addEventListener('click', resume);
  el.pause.addEventListener('click', () => (G?.pausedAt != null ? resume() : pause()));
  el.mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
  el.fs.addEventListener('click', o.toggleFullscreen);
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, syncFs);
  el.hint.addEventListener('click', hint);
  const middle = () => ({ x: size.w / 2, y: size.h / 2 });
  for (const b of $$('[data-zoom]', play)) b.addEventListener('click', () => (+b.dataset.zoom ? zoomAt(middle(), +b.dataset.zoom, true) : whole(true)));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (G?.pausedAt != null) setTimeout(() => { if (G?.pausedAt != null) music.pause(); });   // game.js starts it again on return
  });

  // Without a mouse: the arrows move a cross over both pictures, Enter or space taps there.
  let cross = null;
  function moveCross(dx, dy) {
    const step = Math.max(8, 14 * upp());
    cross = cross ? { x: clamp(cross.x + dx * step, 0, W), y: clamp(cross.y + dy * step, 0, H) } : { x: st.x, y: st.y };
    for (const p of panes) {
      let c = p.marks.querySelector('.vs-cross');
      if (!c) { p.marks.insertAdjacentHTML('beforeend', '<g class="vs-cross"><path class="back" d="M-26 0H26M0-26V26"/><path d="M-26 0H26M0-26V26"/></g>'); c = p.marks.querySelector('.vs-cross'); }
      c.setAttribute('transform', `translate(${cross.x} ${cross.y})`);
    }
    const at = toPane(cross.x, cross.y), m = 30;
    if (at.x < m || at.y < m || at.x > size.w - m || at.y > size.h - m) set({ ...st, x: st.x + (at.x - clamp(at.x, m, size.w - m)) * upp(), y: st.y + (at.y - clamp(at.y, m, size.h - m)) * upp() });
  }
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  // In the capture phase: game.js answers Escape on any page with a trip to the menu.
  window.addEventListener('keydown', (e) => {
    if (!play.classList.contains('active') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (!win.hidden) { if (k === 'Escape') { handled(); openRooms(); } return; }
    if (k === 'Escape' || k === 'p') { handled(); if (G?.pausedAt != null) resume(); else if (live()) pause(); else if (k === 'Escape' && !G?.over) openRooms(); return; }
    if (!live()) return;
    if (ARROWS[k]) { handled(); const f = e.shiftKey ? 4 : 1; moveCross(ARROWS[k][0] * f, ARROWS[k][1] * f); }
    else if ((k === 'Enter' || k === ' ') && document.activeElement === el.stage) { handled(); if (cross && !e.repeat) act(toPane(cross.x, cross.y), 0); }
    else if (k === 'h') hint();
    else if (k === '+' || k === '=') zoomAt(cross ? toPane(cross.x, cross.y) : middle(), 1.6, true);
    else if (k === '-' || k === '_') zoomAt(cross ? toPane(cross.x, cross.y) : middle(), 1 / 1.6, true);
    else if (k === '0') whole(true);
    else if (k === 'f' && o.canFullscreen) o.toggleFullscreen();
  }, true);

  return { open: openRooms, start };
}
