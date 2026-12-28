// "Legpuzzel": a room cut into 12, 24 or 48 real jigsaw pieces. Setup screen, play screen and result.
//
// The room is painted ONCE to a bitmap (`pic`): the faint picture on the board, the preview and the finished
// picture are all that one canvas, and every piece is cut from it into a small canvas of its own with its
// edge and shadow baked in. From then on only `transform` changes, on one piece at a time.
//
// All positions are in scene units (1600×1000), so a phone can be turned halfway: a loose piece keeps `dx, dy`,
// how far it lies from where it belongs.
//
// Fingers in the tray: sliding along the tray scrolls it (the browser does that itself, touch-action), pulling a
// piece across it or holding it still picks it up. Everywhere else a finger on a piece moves that piece.
//
//   vv:leg:best:<scene>:<n> = ms
//   vv:leg:keuze            = { n, scene }
//   vv:leg:plaat            = false            the faint picture is off
//   vv:leg:spel             = { '<scene>:<n>': { v, title, seed, ms, when, done: [i], loose: [[i, dx, dy]], tray: [i] } }

const W = 1600, H = 1000;
const SIZES = { 12: [4, 3], 24: [6, 4], 48: [8, 6] };
// The picture plus all pieces (about 1.6 times the picture) stay under 4 million pixels on a tablet with little memory
// and under 9 million elsewhere.
const WEAK = (navigator.deviceMemory || 8) <= 4;
const PIC_MAX = WEAK ? 1440 : 2300, PIC_MIN = 900;
// Chromium without a fast graphics chip copies a 2D canvas on every frame; one that only shows a finished
// bitmap does not have that (see js/differences.js).
const STILL = !!navigator.userAgentData && 'OffscreenCanvas' in window && 'ImageBitmapRenderingContext' in window;
const SNAP = 0.3, SNAP_PX = 15;       // how near counts: part of a piece, and at least this many px
const PICK_PX = 8, TAP_PX = 10, LONG_MS = 260, LIFT_MS = 130, FLY_MS = 170;
const NS = 'http://www.w3.org/2000/svg';

const $$ = (s, r) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dict = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
function rng(a) {                      // mulberry32
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---- the cut ---------------------------------------------------------------------------------------
// One seam between two pieces: three curves with a knob in the middle, as ten points. Both neighbours use the same
// points (one of them backwards), so they fit exactly.
function seam(ax, ay, bx, by, L, r) {
  const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, s = r() < 0.5 ? -1 : 1;
  const j = (k) => (r() * 2 - 1) * k * L;
  const at = (a, o) => [ax + ux * a - uy * o * s, ay + uy * a + ux * o * s];
  const m = len / 2 + j(0.06), t = L * (0.098 + r() * 0.014), c = j(0.025), d = j(0.03);
  return [at(0, 0), at(len * 0.22, j(0.05)), at(m + d, -t + c), at(m - t, t + c), at(m - 2 * t - d, 3 * t + c),
    at(m + 2 * t - d, 3 * t + c), at(m + t, t + c), at(m + d, -t + c), at(len * 0.78, j(0.05)), at(len, 0)];
}
function makeCut(cols, rows, w, h, seed) {
  const r = rng(seed), cw = w / cols, ch = h / rows, L = Math.min(cw, ch);
  const hor = [], ver = [];
  for (let y = 0; y <= rows; y++) for (let x = 0; x < cols; x++) {
    const a = [x * cw, y * ch], b = [(x + 1) * cw, y * ch];
    hor[y * cols + x] = y === 0 || y === rows ? [a, b] : seam(...a, ...b, L, r);
  }
  for (let x = 0; x <= cols; x++) for (let y = 0; y < rows; y++) {
    const a = [x * cw, y * ch], b = [x * cw, (y + 1) * ch];
    ver[x * rows + y] = x === 0 || x === cols ? [a, b] : seam(...a, ...b, L, r);
  }
  const f = (v) => v.toFixed(2), pieces = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const sides = [hor[y * cols + x], ver[(x + 1) * rows + y], [...hor[(y + 1) * cols + x]].reverse(), [...ver[x * rows + y]].reverse()];
    let d = `M${f(x * cw)} ${f(y * ch)}`, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const see = ([a, b]) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); };
    for (const p of sides) {
      see(p[0]);
      if (p.length === 2) { d += `L${f(p[1][0])} ${f(p[1][1])}`; continue; }
      for (let i = 0; i < 9; i += 3) {
        const [a, b, c, e] = p.slice(i, i + 4);
        d += `C${[b, c, e].map((q) => `${f(q[0])} ${f(q[1])}`).join(' ')}`;
        for (let t = 0.1; t < 1; t += 0.1) { const u = 1 - t; see([0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * e[k])); }
      }
    }
    pieces.push({ i: y * cols + x, d: `${d}Z`, edge: !x || !y || x === cols - 1 || y === rows - 1, cx: (x + 0.5) * cw, cy: (y + 0.5) * ch, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } });
  }
  return { pieces, cw, ch, L };
}

// ---- the card, the medals ----------------------------------------------------------------------------
const four = makeCut(2, 2, 76, 76, 26).pieces;
const paint4 = ['#f3c56b', '#8fb8a6', '#d98260', '#6f9cbd'];
export const info = {
  id: 'leg', title: 'Legpuzzel', tagline: 'Leg een kamer in stukjes weer heel.',
  icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(8 14)" stroke="#5b3a24" stroke-width="2.4" stroke-linejoin="round">${four.map((p) => `<path d="${p.d}" fill="${paint4[p.i]}"${p.i === 1 ? ' transform="translate(11 -8) rotate(9 57 19)"' : ''}/>`).join('')}</g><path d="M22 28h16M22 34h9" stroke="#fff6e0" stroke-width="3" stroke-linecap="round" opacity=".75"/></svg>`,
};
export const medals = [
  { id: 'legpuzzel', name: 'Het laatste stukje', how: 'Leg een legpuzzel af.', icon: 'stukje' },
  { id: 'legpuzzel48', name: 'Puzzelkampioen', how: 'Leg een legpuzzel van 48 stukjes af.', icon: 'stukjes' },
];
const one = makeCut(3, 3, 42, 42, 9).pieces[4];
const ICONS = `
  <symbol id="i-stukje" viewBox="0 0 24 24"><path d="${one.d}" fill="currentColor" transform="translate(12 12) scale(1.02) translate(-21 -21)"/></symbol>
  <symbol id="i-stukjes" viewBox="0 0 24 24"><g transform="translate(2.6 2.6) scale(.247)" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round">${four.map((p) => `<path d="${p.d}"${p.i === 1 || p.i === 2 ? ' fill="currentColor"' : ''}/>`).join('')}</g></symbol>
  <symbol id="i-plaat" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3.4 2.6"/><path d="M6 16l4-5 3 3.4 2-2.2 3 3.8z" fill="currentColor" opacity=".75"/></symbol>
  <symbol id="i-rand" viewBox="0 0 24 24"><path d="M4 20V4h16" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 9v2.2a2.4 2.4 0 1 0 0 4.6V20h-4.4a2.4 2.4 0 1 0-4.4 0H9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-orde" viewBox="0 0 24 24"><g fill="currentColor"><rect x="4" y="4" width="4.4" height="4.4" rx="1.2"/><rect x="9.8" y="4" width="4.4" height="4.4" rx="1.2"/><rect x="15.6" y="4" width="4.4" height="4.4" rx="1.2"/></g><path d="M12 11v8M8.4 15.6L12 19.2l3.6-3.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></symbol>`;

// ---- bitmaps --------------------------------------------------------------------------------------------
const newCanvas = (w, h) => (STILL ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
function show(c, drawn) {              // put what was drawn into an element
  c.width = drawn.width; c.height = drawn.height;
  if (STILL) c.getContext('bitmaprenderer').transferFromImageBitmap(drawn.transferToImageBitmap());
  else { c.getContext('2d').drawImage(drawn, 0, 0); drawn.width = 0; }
}
function freeCanvas(c) {               // now, not at some garbage collection
  if (STILL && c.width) c.getContext('bitmaprenderer').transferFromImageBitmap(null);
  c.width = 0; c.height = 0;
}
async function paintRoom(s, w) {
  const h = Math.round(w * H / W), img = new Image();
  const objs = s.objects.map((q) => `<g transform="translate(${q.x} ${q.y}) rotate(${q.rotate || 0}) scale(${q.scale ?? 1})">${q.svg}</g>`).join('');
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error('leg: the room could not be drawn'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><defs>${s.defs || ''}</defs>${s.background}${objs}${s.foreground || ''}</svg>`);
  });
  const c = newCanvas(w, h);
  c.getContext('2d', { alpha: false }).drawImage(img, 0, 0, w, h);
  return c;
}

export function create(o) {
  const { store, sceneIds, loadScene, fmt, sfx, buzz, music } = o;
  const reduced = () => o.reduced();
  const sprite = document.querySelector('.sprite');
  if (sprite && !document.querySelector('#i-stukje')) sprite.insertAdjacentHTML('beforeend', ICONS);

  // ---- what is remembered ------------------------------------------------------------------------------
  const nOf = (v) => (SIZES[v] ? +v : 24);
  const choice = () => { const c = dict(store.get('leg:keuze', null)); return { n: nOf(c.n), scene: sceneIds.includes(c.scene) ? c.scene : null }; };
  const bestOf = (id, n) => { const t = store.get(`leg:best:${id}:${n}`, null); return Number.isFinite(t) && t > 0 ? t : null; };
  // A saved game, or null when there is none or it makes no sense.
  function saved(id, n) {
    const s = dict(store.get('leg:spel', null))[`${id}:${n}`];
    if (!s || typeof s !== 'object' || s.v !== 1 || !Number.isInteger(s.seed) || !Number.isFinite(s.ms) || s.ms < 0) return null;
    const free = new Set(Array.from({ length: n }, (_, i) => i)), take = (i) => free.delete(i);
    const arr = (v) => (Array.isArray(v) ? v : []);
    const done = arr(s.done).filter(take);
    const loose = arr(s.loose).filter((q) => Array.isArray(q) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && take(q[0]));
    const tray = [...arr(s.tray).filter(take), ...free];
    return done.length < n ? { title: typeof s.title === 'string' && s.title ? s.title : id, seed: s.seed, ms: s.ms, when: Number.isFinite(s.when) ? s.when : 0, done, loose, tray } : null;
  }
  function keep(id, n, game) {
    const all = { ...dict(store.get('leg:spel', null)) };
    if (game) all[`${id}:${n}`] = game; else delete all[`${id}:${n}`];
    store.set('leg:spel', all);
  }

  let rooms = null, play = null, el = null, G = null, token = 0;
  let hold = null, press = null;       // the piece in hand; a finger that is down and has not decided yet
  const cards = new Map(), thumbs = new Map(), titles = new Map();

  // ---- setup: a size and a room --------------------------------------------------------------------------
  function buildRooms() {
    rooms = document.createElement('section');
    rooms.id = 'lg-rooms';
    rooms.className = 'screen page';
    rooms.setAttribute('aria-labelledby', 'lg-title');
    rooms.innerHTML = `
      <div class="menu-inner page-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading"><h1 id="lg-title" tabindex="-1">Legpuzzel</h1><p class="page-sub">Kies een kamer en leg hem stukje voor stukje weer heel.</p></div>
        </header>
        <button class="lg-resume" type="button" hidden><span class="lg-resume-pic"></span><span class="lg-resume-text"><strong>Verder leggen</strong><span class="lg-resume-what"></span><span class="lg-bar"><i></i></span></span>${ico('play')}</button>
        <div class="lg-level">
          <div class="seg" role="radiogroup" aria-label="Aantal stukjes">${Object.keys(SIZES).map((n) => `<label><input type="radio" name="lg-n" value="${n}"><span>${n} stukjes</span></label>`).join('')}</div>
        </div>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="cards"></div>
      </div>`;
    o.before.before(rooms);
    rooms.querySelector('.page-back').addEventListener('click', () => { sfx('click'); toMenu(); });
    rooms.querySelector('.seg').addEventListener('change', (e) => { sfx('tick'); store.set('leg:keuze', { ...choice(), n: nOf(e.target.value) }); level(); });
    const seen = new IntersectionObserver((list) => {
      for (const x of list) if (x.isIntersecting) { seen.unobserve(x.target); drawThumb(x.target.dataset.scene); }
    }, { root: rooms, rootMargin: '300px' });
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
        titles.set(id, s.title || s.id);
        c.classList.remove('loading');
        c.disabled = false;
        c.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
        c.querySelector('.card-title').textContent = titles.get(id);
        c.addEventListener('click', () => { sfx('click'); start(s, choice().n); });
        seen.observe(c);
        level();
      }).catch(() => { c.className = 'card soon'; c.querySelector('.card-title').textContent = 'Binnenkort'; });
    }
  }
  // Pictures of the rooms: each drawn once, one after the other, and kept as a small jpeg.
  let queue = Promise.resolve();
  function drawThumb(id) {
    queue = queue.then(async () => {
      while (G) await wait(500);        // a puzzle has the device to itself
      if (thumbs.has(id)) return;
      const s = await loadScene(id), c = await paintRoom(s, 480);
      const blob = c.convertToBlob ? await c.convertToBlob({ type: 'image/jpeg', quality: 0.86 }) : await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
      c.width = 0;
      thumbs.set(id, URL.createObjectURL(blob));
      const img = new Image();
      img.alt = '';
      img.src = thumbs.get(id);
      cards.get(id).querySelector('.thumb').prepend(img);
      if (rooms.querySelector('.lg-resume').dataset.scene === id) level();
      await wait(30);
    }).catch((e) => console.warn(e));
  }
  function latest() {
    let best = null;
    for (const k of Object.keys(dict(store.get('leg:spel', null)))) {
      const [id, n] = k.split(':');
      if (!sceneIds.includes(id) || !SIZES[n]) continue;
      const s = saved(id, +n);
      if (s && (!best || s.when > best.s.when)) best = { id, n: +n, s };
    }
    return best;
  }
  function level() {
    const { n } = choice();
    for (const r of $$('[name="lg-n"]', rooms)) r.checked = +r.value === n;
    for (const [id, c] of cards) {
      if (!titles.has(id)) continue;
      const s = saved(id, n), b = bestOf(id, n);
      c.querySelector('.card-best').innerHTML = (s ? `<span class="pill lg-going">Bezig: ${s.done.length} van ${n}</span>` : '')
        + (b ? `<span class="best-time">Beste: ${fmt(b)}</span>` : s ? '' : '<span class="pill">Nog niet gelegd</span>');
    }
    const r = rooms.querySelector('.lg-resume'), l = latest();
    r.hidden = !l;
    if (r.hidden) return;
    r.dataset.scene = l.id;
    r.querySelector('.lg-resume-what').textContent = `${l.s.title} · ${l.s.done.length} van ${l.n} stukjes · ${fmt(l.s.ms)}`;
    r.querySelector('.lg-bar i').style.transform = `scaleX(${Math.max(0.02, l.s.done.length / l.n)})`;
    r.querySelector('.lg-resume-pic').style.backgroundImage = thumbs.has(l.id) ? `url(${thumbs.get(l.id)})` : '';
    r.onclick = () => { sfx('click'); loadScene(l.id).then((s) => start(s, l.n)).catch(() => openRooms('Die kamer kon niet geladen worden.')); };
  }
  function openRooms(notice = '') {
    const from = G?.scene.id || (rooms ? null : choice().scene);
    leave();
    if (!rooms) buildRooms();
    level();
    const m = rooms.querySelector('.menu-notice');
    m.hidden = !notice;
    m.textContent = notice;
    o.onOpen(rooms);
    music.mood('menu');
    const c = cards.get(from);
    if (c && !c.disabled) c.focus();
    else { rooms.scrollTop = 0; rooms.querySelector('h1').focus({ preventScroll: true }); }
  }
  function toMenu() { leave(); o.goMenu(); }

  // ---- the play screen -------------------------------------------------------------------------------------
  function buildPlay() {
    play = document.createElement('section');
    play.id = 'lg-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Legpuzzel');
    const gb = (cls, label, icon) => `<button class="glass-btn ${cls}" type="button" aria-label="${label}">${ico(icon, '')}</button>`;
    const tool = (cls, word, label, icon, toggle) => `<button class="lg-tool ${cls}" type="button" aria-label="${label}"${toggle ? ' aria-pressed="false"' : ''}>${ico(icon, '')}<span>${word}</span></button>`;
    play.innerHTML = `
      <header class="lg-top">
        <div class="lg-left">${gb('lg-back', 'Terug naar de kamers', 'back')}<div class="glass title-chip"><span class="play-title"></span><span class="play-count"></span></div></div>
        <div class="glass timer lg-timer" aria-live="off"><span class="lg-time">0:00</span></div>
        <div class="glass lg-right">${gb('bare lg-pause', 'Pauze', 'pause')}${gb('bare lg-mute', 'Geluid uit', 'sound')}</div>
      </header>
      <div class="lg-area">
        <div class="lg-table">
          <div class="lg-frame"></div>
          <canvas class="lg-pic" aria-hidden="true"></canvas>
          <div class="lg-fixed" aria-hidden="true"></div>
          <div class="lg-loose" role="group" aria-label="Losse stukjes op tafel"></div>
          <div class="lg-shine" aria-hidden="true"><i></i></div>
          <div class="lg-flash" aria-hidden="true"></div>
          <div class="toast" role="status" aria-live="polite"></div>
        </div>
        <div class="lg-panel">
          <div class="lg-tools" role="group" aria-label="Hulp">
            ${tool('lg-peek', 'Voorbeeld', 'Voorbeeld bekijken, houd ingedrukt', 'eye')}${tool('lg-ghost', 'Hulpplaat', 'Vage plaat op het bord', 'plaat', true)}${tool('lg-edges', 'Randen', 'Alleen randstukjes tonen', 'rand', true)}${tool('lg-tidy', 'Opruimen', 'Losse stukjes in de bak leggen en sorteren', 'orde')}
          </div>
          <div class="lg-tray"><div class="lg-scroll"><div class="lg-strip" role="group" aria-label="Bak met stukjes. Pijltjes kiezen, Enter pakt op."></div></div><i class="lg-fade a"></i><i class="lg-fade b"></i><p class="lg-empty" hidden></p></div>
        </div>
        <div class="lg-result" hidden></div>
        <div class="lg-drag"></div>
        <div class="lg-cover lg-wait"><div class="lg-saw" aria-hidden="true">${ico('stukje', '')}</div><p role="status">De puzzel wordt gezaagd…</p></div>
        <div class="lg-cover lg-paused" hidden><div class="pause-card">
          <h2>Gepauzeerd</h2><p>De puzzel blijft liggen zoals hij ligt.</p>
          <button class="btn primary big" type="button" data-resume>${ico('play')}Verder leggen</button>
          <button class="btn ghost" type="button" data-rooms>Andere kamer</button>
          <button class="btn ghost" type="button" data-new>Opnieuw beginnen</button>
        </div></div>
      </div>
      <canvas class="lg-confetti" aria-hidden="true" width="0" height="0"></canvas>`;
    o.before.before(play);
    const $ = (s) => play.querySelector(s);
    el = {
      title: $('.play-title'), count: $('.play-count'), time: $('.lg-time'), pause: $('.lg-pause'), mute: $('.lg-mute'),
      area: $('.lg-area'), table: $('.lg-table'), frame: $('.lg-frame'), pic: $('.lg-pic'), fixed: $('.lg-fixed'), loose: $('.lg-loose'),
      shine: $('.lg-shine'), flash: $('.lg-flash'), toast: $('.toast'), panel: $('.lg-panel'), tools: $('.lg-tools'), tray: $('.lg-tray'),
      scroll: $('.lg-scroll'), strip: $('.lg-strip'), empty: $('.lg-empty'), result: $('.lg-result'), drag: $('.lg-drag'),
      wait: $('.lg-wait'), paused: $('.lg-paused'), peek: $('.lg-peek'), ghost: $('.lg-ghost'), edges: $('.lg-edges'), tidy: $('.lg-tidy'), confetti: $('.lg-confetti'),
    };
    wire($);
  }

  const live = () => !!G && G.ready && !G.over && G.since != null;
  const elapsed = () => G.ms + (G.since == null ? 0 : performance.now() - G.since);

  // ---- where everything is ------------------------------------------------------------------------------------
  let A = null;                        // the layout: see layout()
  function layout() {
    const w = el.area.clientWidth, h = el.area.clientHeight;
    if (!w || !h || !G) return;
    if (A && A.w === w && A.h === h && A.n === G.n) return;
    letGo();                           // turning the device halfway a drag: the piece goes back
    const side = w > h * 1.08, small = Math.min(w, h) < 560, pad = small ? 7 : 14, gap = small ? 8 : 12;
    let tw = w, th = h, tray, bw;
    if (side) {
      tray = clamp(w * 0.3, 234, 340);
      bw = Math.min(w - tray - gap - 2 * pad, (h - 2 * pad) * W / H);
      tray += Math.min(w - tray - gap - 2 * pad - bw, 150) * 0.6;
      tw = w - tray - gap;
    } else {
      bw = Math.min(w - 2 * pad, (h * 0.6 - 2 * pad) * W / H);
      th = bw * H / W + 2 * pad;
      th += clamp((h - th) * 0.2, 0, 110);
      tray = h - th - gap;
    }
    const k = bw / W, r = el.area.getBoundingClientRect();
    play.classList.toggle('side', side);
    Object.assign(el.table.style, { width: `${tw}px`, height: `${th}px` });
    for (const n of [el.panel, el.result]) Object.assign(n.style, side ? { left: `${tw + gap}px`, top: '0', width: `${tray}px`, height: `${h}px` } : { left: '0', top: `${th + gap}px`, width: `${w}px`, height: `${tray}px` });
    const bx = (tw - bw) / 2, by = (th - k * H) / 2;
    for (const n of [el.frame, el.shine]) Object.assign(n.style, { left: `${bx}px`, top: `${by}px`, width: `${bw}px`, height: `${k * H}px` });
    A = { w, h, n: G.n, side, small, tw, th, k, bx, by, left: r.left, top: r.top };
    if (G.cut) { sizePic(); arrange(); }
  }
  // Canvases are laid out as large as their bitmap and then scaled down (see js/differences.js).
  function sizePic() {
    el.pic.style.width = `${G.pw / G.dpr}px`; el.pic.style.height = `${G.pw * H / W / G.dpr}px`;
    el.pic.style.transform = `translate(${A.bx}px, ${A.by}px) scale(${A.k * W * G.dpr / G.pw})`;
  }
  // How the tray is divided. The pieces in it may be larger than on a small board, or smaller than on a large one.
  function trayGrid() {
    const s = el.scroll, across = A.side ? s.clientWidth : s.clientHeight, { cw } = G.cut, gap = 3;
    let sc = clamp({ 12: 86, 24: 66, 48: 54 }[G.n] * (A.small ? 1 : 1.25) / (cw * A.k), 0.4, 1.5);
    const mw = Math.max(...G.pieces.map((p) => p.box.w)) * A.k * 0.96, mh = Math.max(...G.pieces.map((p) => p.box.h)) * A.k * 0.96;
    const one = A.side ? mw : mh;
    sc = Math.min(sc, (across / 2 - gap) / one);
    // A little smaller when that gives a whole line more.
    const lines = Math.max(1, Math.floor(across / (one * sc * 0.86 + gap)));
    sc = Math.min(sc, (across / lines - gap) / one);
    A.tray = { sc, lines, pw: A.side ? across / lines : mw * sc + gap, ph: A.side ? mh * sc + gap : across / lines };
  }
  const view = () => (G.edges ? G.tray.filter((i) => G.pieces[i].edge) : G.tray);
  function slot(j) {
    const { lines, pw, ph } = A.tray, a = Math.floor(j / lines), b = j % lines;
    return A.side ? { x: (b + 0.5) * pw, y: (a + 0.5) * ph } : { x: (a + 0.5) * pw, y: (b + 0.5) * ph };
  }
  const trayAt = () => ({ x: el.panel.offsetLeft + el.tray.offsetLeft + el.scroll.offsetLeft - el.scroll.scrollLeft, y: el.panel.offsetTop + el.tray.offsetTop + el.scroll.offsetTop - el.scroll.scrollTop });
  // The transform that puts the middle of a piece's cell at x, y.
  const tf = (p, x, y, sc) => `translate(${(x - p.ax * A.k * sc).toFixed(2)}px, ${(y - p.ay * A.k * sc).toFixed(2)}px) scale(${(A.k * G.dpr / G.m * sc).toFixed(5)})`;
  // Where a piece rests: the middle of its cell, in px of the element it lies in.
  function rest(p) {
    if (p.at !== 'tray') return { x: A.bx + (p.cx + p.dx) * A.k, y: A.by + (p.cy + p.dy) * A.k, sc: 1 };
    const q = slot(view().indexOf(p.i)), { sc } = A.tray;      // the whole shape in the middle of its place, knobs included
    return { x: q.x + (p.cx - p.box.x - p.box.w / 2) * A.k * sc, y: q.y + (p.cy - p.box.y - p.box.h / 2) * A.k * sc, sc };
  }
  function attach(p) {                 // at rest, in the right layer
    p.fly?.cancel(); p.fly = null;
    const home = p.at === 'tray' ? el.strip : p.at === 'loose' ? el.loose : el.fixed;
    if (p.el.parentNode !== home) home.append(p.el);
    const off = p.at === 'tray' && G.edges && !p.edge;
    p.el.style.display = off ? 'none' : '';
    if (off) return;
    const r = rest(p);
    p.el.style.transform = tf(p, r.x, r.y, r.sc);
  }
  // From C (px in the area, scale sc) to where it now belongs.
  function settle(p, C, ms = FLY_MS) {
    const off = p.at === 'tray' && G.edges && !p.edge;
    if (!C || off || reduced() || !p.el.animate) { attach(p); return; }
    const opt = { duration: ms, easing: 'cubic-bezier(.3,.8,.4,1)' };
    if (p.at !== 'tray') {
      attach(p);
      p.fly = p.el.animate([{ transform: tf(p, C.x, C.y, C.sc) }, { transform: p.el.style.transform }], opt);
      return;
    }
    // The tray cuts off what hangs over it, so the piece only goes in when it has arrived.
    const r = rest(p), t = trayAt();
    p.fly?.cancel();
    if (p.el.parentNode !== el.drag) el.drag.append(p.el);
    p.el.style.transform = tf(p, t.x + r.x, t.y + r.y, r.sc);
    const f = p.fly = p.el.animate([{ transform: tf(p, C.x, C.y, C.sc) }, { transform: p.el.style.transform }], opt);
    f.onfinish = () => { if (p.fly === f && G) attach(p); };
  }
  function whereIs(p) {                // px in the area, right now
    const r = rest(p), t = p.at === 'tray' ? trayAt() : { x: 0, y: 0 };
    return { x: r.x + t.x, y: r.y + t.y, sc: r.sc };
  }
  // The whole tray: its size, everybody's place, the edge fades and the words when it is empty.
  function tidyStrip() {
    const list = view(), { lines, pw, ph } = A.tray, runs = Math.ceil(list.length / lines);
    el.strip.style.width = A.side ? '100%' : `${runs * pw}px`;
    el.strip.style.height = A.side ? `${runs * ph}px` : '100%';
    const room = A.side ? el.scroll.clientHeight : el.scroll.clientWidth;
    el.scroll.classList.toggle('fits', runs * (A.side ? ph : pw) <= room + 1);
    const left = G.loose.length;
    el.empty.hidden = !!list.length || G.over;
    el.empty.textContent = left ? `De bak is leeg. Er ${left === 1 ? 'ligt nog 1 stukje' : `liggen nog ${left} stukjes`} los op tafel.` : 'De bak is leeg.';
    fades();
    roving();
  }
  function fades() {
    if (!A) return;
    const s = el.scroll, at = A.side ? s.scrollTop : s.scrollLeft, max = A.side ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth;
    el.tray.classList.toggle('more-a', at > 6);
    el.tray.classList.toggle('more-b', at < max - 6);
  }
  function arrange() {
    trayGrid();
    for (const p of G.pieces) if (p.el) attach(p);
    for (const i of G.loose) el.loose.append(G.pieces[i].el);   // the order they lie on top of each other
    for (const i of view()) el.strip.append(G.pieces[i].el);
    tidyStrip();
  }

  // ---- cutting ---------------------------------------------------------------------------------------------------
  // One piece from the picture: the clip, a light and a dark line along the inside, an outline. A free piece also
  // throws a soft shadow; once fixed it is cut again without one, or it would smudge its neighbours.
  function bake(p, fixed) {
    const { m, e, pad } = G, c = newCanvas(p.w, p.h), x = c.getContext('2d');
    const units = () => x.setTransform(m, 0, 0, m, -p.ox, -p.oy);
    units();
    if (!fixed) {
      x.shadowColor = 'rgba(28, 13, 4, .62)'; x.shadowBlur = pad * m * 0.8; x.shadowOffsetY = pad * m * 0.28;
      x.fillStyle = '#6b4a2f';
      x.fill(p.path);
      x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
    }
    x.save();
    x.clip(p.path);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(el.pic, -p.ox, -p.oy);
    x.lineJoin = 'round';
    x.lineWidth = 2 * e;
    for (const [s, col] of [[-0.7, `rgba(48, 22, 6, ${fixed ? 0.3 : 0.5})`], [0.7, `rgba(255, 248, 226, ${fixed ? 0.32 : 0.6})`]]) {
      units();
      x.translate(s * e, s * e);
      x.strokeStyle = col;
      x.stroke(p.path);
    }
    x.restore();
    units();
    x.lineWidth = e * 0.8;
    x.strokeStyle = `rgba(56, 28, 10, ${fixed ? 0.42 : 0.6})`;
    x.stroke(p.path);
    show(p.canvas, c);
  }
  const probe = document.createElement('canvas').getContext('2d');

  async function start(scene, n, fresh = false) {
    leave();
    if (!play) buildPlay();
    const mine = ++token, old = fresh ? null : saved(scene.id, n);
    if (fresh) keep(scene.id, n, null);
    store.set('leg:keuze', { n, scene: scene.id });
    const seed = old?.seed ?? Math.floor(Math.random() * 2 ** 31);     // kept with the game: the same cut next time
    G = {
      scene, n, seed, ms: old?.ms || 0, since: null, ready: false, over: false, when: old?.when || 0, edges: false,
      pieces: [], tray: old?.tray || [], loose: [], done: old?.done.length || 0, cut: null, dpr: Math.min(3, window.devicePixelRatio || 1),
    };
    titles.set(scene.id, scene.title || scene.id);
    el.title.textContent = titles.get(scene.id);
    document.title = `Legpuzzel · ${titles.get(scene.id)} · Verborgen Voorwerpen`;
    play.classList.add('drawing');
    play.classList.toggle('noghost', store.get('leg:plaat', true) === false);
    el.ghost.setAttribute('aria-pressed', String(!play.classList.contains('noghost')));
    el.wait.hidden = false;
    el.pause.disabled = false;
    hud();
    syncMute();
    o.onOpen(play);
    o.count?.('begonnen', `${n} stukjes`, { kamer: scene.id });
    music.mood(scene.id);
    A = null;
    layout();
    // Let the loading screen appear before the drawing starts.
    await wait(reduced() ? 60 : 300);
    if (mine !== token) return;
    try {
      await saw(scene, n, seed, old, () => mine === token);
    } catch (err) {
      console.warn(err);
      if (mine === token) openRooms('Deze kamer kon niet getekend worden. Probeer een andere.');
      return;
    }
    if (mine !== token) return;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (mine !== token) return;
    G.ready = true;
    G.since = performance.now();
    el.wait.hidden = true;
    play.classList.remove('drawing');
    tick = setInterval(clock, 500);
    hud();
    focusPiece(el.strip);
    say(old ? 'Verder waar je gebleven was' : A.side ? 'Trek een stukje uit de bak naar het bord' : 'Trek een stukje omhoog naar het bord', 3200);
    if (document.hidden) pause();
  }
  async function saw(scene, n, seed, old, alive) {
    const [cols, rows] = SIZES[n];
    // Sharp enough for this screen held either way, and for the tray, where pieces may be a bit larger than on the board.
    const sw = Math.max(screen.width, innerWidth), sh = Math.max(screen.height, innerHeight), long = Math.max(sw, sh), short = Math.min(sw, sh);
    const board = Math.max(A.k * W, Math.min(long * 0.74, (short - 74) * 1.6), Math.min(short, long * 0.96));
    const pw = Math.round(clamp(board * G.dpr * 1.05, PIC_MIN, PIC_MAX));
    const c = await paintRoom(scene, pw);
    if (!alive()) { c.width = 0; return; }
    // Which colour a piece mostly has, for sorting.
    const tiny = Object.assign(document.createElement('canvas'), { width: cols, height: rows }), tx = tiny.getContext('2d', { willReadFrequently: true });
    tx.imageSmoothingQuality = 'high';
    tx.drawImage(c, 0, 0, cols, rows);
    const px = tx.getImageData(0, 0, cols, rows).data;
    show(el.pic, c);
    const cut = makeCut(cols, rows, W, H, seed), m = pw / W;
    Object.assign(G, { cut, pw, m, pad: Math.min(20, cut.L * 0.09), e: clamp(1.15 / A.k, 1.2 / m, cut.L * 0.02) });
    G.pieces = cut.pieces.map((p) => {
      const ox = Math.floor((p.box.x - G.pad) * m), oy = Math.floor((p.box.y - G.pad) * m);
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'lg-piece';
      node.tabIndex = -1;
      node.dataset.i = p.i;
      node.setAttribute('aria-label', `Stukje ${p.i + 1}${p.edge ? ', randstukje' : ''}`);
      const canvas = document.createElement('canvas');
      node.append(canvas);
      const [r, g, b] = px.slice(p.i * 4, p.i * 4 + 3);
      return {
        ...p, el: node, canvas, path: new Path2D(p.d), ox, oy, w: Math.ceil((p.box.x + p.box.w + G.pad * 1.3) * m) - ox, h: Math.ceil((p.box.y + p.box.h + G.pad * 1.3) * m) - oy,
        ax: p.cx - ox / m, ay: p.cy - oy / m, at: 'tray', dx: 0, dy: 0, fly: null, rgb: [r, g, b],
      };
    });
    if (old) {
      for (const i of old.done) G.pieces[i].at = 'fixed';
      for (const [i, dx, dy] of old.loose) { Object.assign(G.pieces[i], { at: 'loose', dx: clamp(dx, -2 * W, 2 * W), dy: clamp(dy, -2 * W, 2 * W) }); G.loose.push(i); }
    } else {
      const r = rng(seed ^ 0x5bd1e995);
      G.tray = G.pieces.map((p) => p.i);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [G.tray[i], G.tray[j]] = [G.tray[j], G.tray[i]]; }
    }
    let t0 = performance.now();
    for (const p of G.pieces) {
      bake(p, p.at === 'fixed');
      p.el.style.width = `${p.w / G.dpr}px`; p.el.style.height = `${p.h / G.dpr}px`;
      if (performance.now() - t0 > 30) { await wait(0); if (!alive()) return; t0 = performance.now(); }
    }
    sizePic();
    for (const p of G.pieces) if (p.at === 'loose') inside(p);
    arrange();
    el.scroll.scrollLeft = el.scroll.scrollTop = 0;
  }
  // A loose piece stays on the table, also when the table has become smaller.
  function inside(p) {
    const e = Math.min(18, G.cut.ch * A.k / 2);
    p.dx = clamp(p.dx, (e - A.bx) / A.k - p.cx, (A.tw - e - A.bx) / A.k - p.cx);
    p.dy = clamp(p.dy, (e - A.by) / A.k - p.cy, (A.th - e - A.by) / A.k - p.cy);
  }

  // ---- picking up and putting down -----------------------------------------------------------------------------------
  let raf = 0;
  const redraw = () => { raf ||= requestAnimationFrame(drawHold); };
  function pick(p, { id = null, x = 0, y = 0, touch = false, kb = false }) {
    choose(null);
    if (!kb) hush();                   // the words on top have been read, or are in the way
    const C = whereIs(p);
    p.fly?.cancel(); p.fly = null;
    const h = G.cut.ch * A.k;
    hold = {
      p, id, kb, x, y, gx: C.x - x, gy: C.y - y, sc: C.sc, t0: performance.now(), done: false, C,
      // A finger covers what it points at, so the piece floats just above it. A mouse holds it where it took it.
      lx: touch ? 0 : (C.x - x) / C.sc, ly: touch ? -clamp(h * 0.5 + 20, 40, 84) : (C.y - y) / C.sc,
      touch,
    };
    el.drag.append(p.el);
    p.el.classList.add('held');
    p.el.style.display = '';
    sfx('tick');
    drawHold();
  }
  function drawHold() {
    raf = 0;
    if (!hold) return;
    const { p } = hold, t = reduced() ? 1 : clamp((performance.now() - hold.t0) / LIFT_MS, 0, 1), e = 1 - (1 - t) ** 2;
    let ly = hold.ly;
    // Near the bottom of the screen there is no room for a finger under the piece: there it comes closer.
    if (hold.touch) ly *= clamp((A.h - hold.y) / (-2 * ly), 0, 1);
    hold.C = { x: hold.x + mix(hold.gx, hold.lx, e), y: hold.y + mix(hold.gy, ly, e), sc: mix(hold.sc, 1.05, e) };
    p.el.style.transform = tf(p, hold.C.x, hold.C.y, hold.C.sc);
    if (t < 1) redraw();
  }
  function letGo() {                   // back to where it came from
    press && clearTimeout(press.timer);
    press = null;
    if (!hold) return;
    const { p, C, kb } = hold;
    hold = null;
    p.el.classList.remove('held');
    settle(p, C);
    if (kb) p.el.focus({ preventScroll: true });
  }
  function drop() {
    if (raf) { cancelAnimationFrame(raf); drawHold(); }
    const { p, C, kb } = hold;
    hold = null;
    p.el.classList.remove('held');
    putAt(p, C, kb);
  }
  // Somebody let go of p with its middle at C (px in the area).
  function putAt(p, C, kb = false) {
    const from = p.at, j = from === 'tray' ? view().indexOf(p.i) : 0, back = A.side ? C.x > A.tw : C.y > A.th;
    if (from !== 'tray' || !back) G.when = Date.now();      // the last move, for "Ga verder"
    if (back) {
      if (from === 'loose') intoTray(p, C); else settle(p, C);
      if (kb) p.el.focus({ preventScroll: true });
      hud(); save();
      return;
    }
    if (from === 'tray') outOfTray(p); else G.loose.splice(G.loose.indexOf(p.i), 1);
    p.dx = (C.x - A.bx) / A.k - p.cx;
    p.dy = (C.y - A.by) / A.k - p.cy;
    if (Math.hypot(p.dx, p.dy) * A.k <= clamp(G.cut.L * A.k * SNAP, SNAP_PX, G.cut.L * A.k * 0.5)) snap(p, C);
    else {
      p.at = 'loose';
      G.loose.push(p.i);
      inside(p);
      settle(p, C, 110);
      sfx('tick');
    }
    if (from === 'tray' && G.edges && !view().length) edgesOnly(false, 'Alle randstukjes zijn uit de bak');
    tidyStrip();
    hud();
    save();
    if (kb && !G.over) { if (p.at === 'loose') p.el.focus({ preventScroll: true }); else focusPiece(el.strip, j) || focusPiece(el.loose); }
  }
  // The gap is filled by the last piece of the tray: everything else keeps its place, so you still know where
  // you saw that one piece.
  function outOfTray(p) {
    const list = view(), last = G.pieces[list[list.length - 1]], was = last !== p && !last.fly ? whereIs(last) : null;
    if (last !== p) { G.tray.splice(G.tray.indexOf(last.i), 1); G.tray[G.tray.indexOf(p.i)] = last.i; } else G.tray.splice(G.tray.indexOf(p.i), 1);
    p.at = 'out';
    if (last === p) return;
    const t = trayAt();
    attach(last);
    if (was && !reduced() && last.el.animate) last.fly = last.el.animate([{ transform: tf(last, was.x - t.x, was.y - t.y, was.sc) }, { transform: last.el.style.transform }], { duration: 260, easing: 'ease-out' });
  }
  function intoTray(p, C) {
    G.loose.splice(G.loose.indexOf(p.i), 1);
    p.at = 'tray'; p.dx = p.dy = 0;
    const t = trayAt(), { lines, pw, ph } = A.tray, cx = Math.floor((C.x - t.x) / pw), cy = Math.floor((C.y - t.y) / ph);
    const j = Math.max(0, A.side ? cy * lines + clamp(cx, 0, lines - 1) : cx * lines + clamp(cy, 0, lines - 1)), list = view();
    const there = !G.edges || p.edge ? G.pieces[list[j]] : null;
    if (there) { G.tray[G.tray.indexOf(there.i)] = p.i; G.tray.push(there.i); } else G.tray.push(p.i);
    tidyStrip();
    if (there) attach(there);
    if (G.edges && !p.edge) say('Geen randstukje. Je ziet het weer als je Randen uitzet.', 2600);
    settle(p, C);
    sfx('tick');
  }
  function snap(p, C) {
    p.at = 'fixed'; p.dx = p.dy = 0;
    G.done++;
    bake(p, true);
    p.el.tabIndex = -1;
    settle(p, C, 110);
    sfx('click');
    buzz('find');
    if (!reduced() && el.flash.animate) {
      const { cw, ch } = G.cut, k = A.k;
      Object.assign(el.flash.style, { left: `${A.bx + p.cx * k - cw * k / 2}px`, top: `${A.by + p.cy * k - ch * k / 2}px`, width: `${cw * k}px`, height: `${ch * k}px` });
      el.flash.animate([{ opacity: 0.95, transform: 'scale(.8)' }, { opacity: 0, transform: 'scale(1.35)' }], { duration: 480, delay: 70, easing: 'ease-out' });
    }
    if (G.done === G.n) { finish(); return; }
    if (p.edge && G.pieces.every((q) => !q.edge || q.at === 'fixed')) { sfx('find'); say('De hele rand ligt!', 2200); }
  }
  // Without dragging: tap a piece, then tap where it should go.
  let chosen = null;
  function choose(p) {
    chosen?.el.classList.remove('chosen');
    chosen = p;
    if (!p) return;
    p.el.classList.add('chosen');
    sfx('tick');
    say('Tik nu op het bord waar dit stukje hoort', 2400);
  }
  function tap(q) {
    if (q.p) { choose(q.p === chosen ? null : q.p); return; }
    const p = chosen;
    if (!p) return;
    choose(null);
    if (q.zone === 'tray' && p.at === 'tray') return;
    const C = whereIs(p);
    // Not the finger but the piece decides where it lands; the flight starts where the piece lay.
    const land = { x: q.x, y: q.y, sc: 1 }, anim = p.el.animate && !reduced();
    p.el.classList.remove('chosen');
    putAt(p, land);
    if (!anim || p.at === 'tray' || !G) return;
    p.fly?.cancel();
    p.fly = p.el.animate([{ transform: tf(p, C.x, C.y, C.sc) }, { transform: p.el.style.transform }], { duration: 240, easing: 'cubic-bezier(.3,.8,.4,1)' });
  }

  // Which piece is under x, y (px in the area)?
  function pieceAt(x, y, zone, touch) {
    if (zone === 'tray') {
      const t = trayAt(), { lines, pw, ph } = A.tray, cx = Math.floor((x - t.x) / pw), cy = Math.floor((y - t.y) / ph), list = view();
      if (cx < 0 || cy < 0 || (A.side ? cx : cy) >= lines) return null;
      return G.pieces[list[A.side ? cy * lines + cx : cx * lines + cy]] || null;
    }
    const ux = (x - A.bx) / A.k, uy = (y - A.by) / A.k, top = [...G.loose].reverse().map((i) => G.pieces[i]);
    const hit = top.find((p) => probe.isPointInPath(p.path, ux - p.dx, uy - p.dy));
    if (hit || !touch) return hit || null;
    let best = null, d0 = 14 / A.k;    // just beside a small piece also counts
    for (const p of top) {
      const d = Math.hypot(Math.max(0, Math.abs(ux - p.dx - p.cx) - G.cut.cw / 2), Math.max(0, Math.abs(uy - p.dy - p.cy) - G.cut.ch / 2));
      if (d < d0) { best = p; d0 = d; }
    }
    return best;
  }

  function wire($) {
    const at = (e) => ({ x: e.clientX - A.left, y: e.clientY - A.top });
    const take = (q) => { clearTimeout(q.timer); press = null; pick(q.p, { id: q.id, x: q.nx, y: q.ny, touch: q.touch }); };
    el.area.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      sfx('unlock');
      const node = e.target.closest('.lg-table, .lg-scroll');
      if (!node || !live()) return;
      if (hold && !hold.kb && !(e.isPrimary && e.pointerId !== hold.id)) return;   // one piece at a time
      if (press && !e.isPrimary) return;
      letGo();                         // an "up" that never reached us, or a piece held by the keyboard
      const touch = e.pointerType !== 'mouse', zone = node === el.table ? 'table' : 'tray', c = at(e);
      if (!touch) try { node.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
      const q = press = { id: e.pointerId, ...c, nx: c.x, ny: c.y, touch, zone, p: pieceAt(c.x, c.y, zone, touch), timer: 0 };
      if (q.p && touch) q.timer = setTimeout(() => { if (press === q && q.p) { buzz('find'); take(q); } }, LONG_MS);
    });
    el.area.addEventListener('pointermove', (e) => {
      if (hold && hold.id === e.pointerId && !hold.kb) { Object.assign(hold, at(e)); redraw(); return; }
      const q = press;
      if (!q || q.id !== e.pointerId) return;
      const c = at(e), dx = Math.abs(c.x - q.x), dy = Math.abs(c.y - q.y);
      q.nx = c.x; q.ny = c.y;
      if (Math.hypot(dx, dy) >= TAP_PX) q.far = true;
      if (!q.p || q.scroll) return;
      if (q.zone === 'table' || !q.touch || el.scroll.classList.contains('fits')) { if (Math.hypot(dx, dy) >= (q.touch ? PICK_PX : 4)) take(q); return; }
      const across = A.side ? dx : dy, along = A.side ? dy : dx;
      if (across >= PICK_PX && across > along) take(q);
      else if (along >= PICK_PX) { q.scroll = true; clearTimeout(q.timer); }        // this one scrolls, and keeps scrolling
    });
    const end = (e) => {
      if (hold && !hold.kb && hold.id === e.pointerId) { if (e.type === 'pointerup') { Object.assign(hold, at(e)); drop(); } else letGo(); return; }
      const q = press;
      if (!q || q.id !== e.pointerId) return;
      clearTimeout(q.timer);
      press = null;
      if (e.type === 'pointerup' && !q.far && live()) tap(q);
    };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.area.addEventListener(t, end);
    // Once a piece is in hand the browser may no longer turn this touch into scrolling.
    el.area.addEventListener('touchmove', (e) => { if (e.cancelable && (hold || !e.target.closest('.lg-scroll, .lg-result, .lg-paused'))) e.preventDefault(); }, { passive: false });
    // Browsers hand a touch near a button to that button, unless what is under the finger is clickable itself.
    for (const n of [el.table, el.scroll]) n.addEventListener('click', () => {});
    for (const t of ['contextmenu', 'dragstart', 'gesturestart', 'dblclick']) play.addEventListener(t, (e) => e.preventDefault());
    // A screen reader "clicks" a piece.
    el.area.addEventListener('click', (e) => { const n = e.target.closest('.lg-piece'); if (n && live()) enter(G.pieces[+n.dataset.i]); });
    el.scroll.addEventListener('scroll', fades, { passive: true });
    el.scroll.addEventListener('wheel', (e) => {
      if (A?.side || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scroll.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    }, { passive: false });
    new ResizeObserver(() => layout()).observe(el.area);

    $('.lg-back').addEventListener('click', () => { sfx('click'); openRooms(); });
    $('[data-rooms]').addEventListener('click', () => { sfx('click'); openRooms(); });
    $('[data-new]').addEventListener('click', () => { sfx('click'); start(G.scene, G.n, true); });
    $('[data-resume]').addEventListener('click', resume);
    el.pause.addEventListener('click', () => (el.paused.hidden ? pause() : resume()));
    el.mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    el.ghost.addEventListener('click', () => {
      sfx('click');
      const off = play.classList.toggle('noghost');
      el.ghost.setAttribute('aria-pressed', String(!off));
      store.set('leg:plaat', !off);
    });
    el.edges.addEventListener('click', () => { if (!live()) return; sfx('click'); letGo(); edgesOnly(!G.edges); });
    el.tidy.addEventListener('click', () => { if (live()) tidy(); });
    // Hold to look. A short tap also shows it for a moment, for who does not know that yet.
    let since = 0, t = 0;
    const look = () => { if (!live()) return; clearTimeout(t); since = performance.now(); play.classList.add('peek'); };
    const stop = () => { if (!since) return; clearTimeout(t); t = setTimeout(() => play.classList.remove('peek'), Math.max(0, 1100 - (performance.now() - since))); since = 0; };
    el.peek.addEventListener('pointerdown', (e) => { if (e.button === 0) look(); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) el.peek.addEventListener(n, stop);
    el.peek.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) look(); } });
    el.peek.addEventListener('keyup', stop);
    el.peek.addEventListener('click', (e) => { if (!e.detail && !since) { look(); stop(); } });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { pause(); save(); }
      else if (G && !el.paused.hidden) setTimeout(() => { if (G && !el.paused.hidden) music.pause(); });   // game.js starts it again on return
    });
    window.addEventListener('pagehide', save);
    window.addEventListener('keydown', onKey, true);      // before game.js, which answers Escape with a trip to the menu
  }

  // ---- keyboard ---------------------------------------------------------------------------------------------------------
  // The tray is one stop for Tab and the loose pieces another; arrows walk through them.
  function roving() {
    for (const box of [el.strip, el.loose]) {
      const all = $$('.lg-piece', box).filter((n) => n.style.display !== 'none');
      if (all.length && !all.some((n) => n.tabIndex === 0)) (box === el.strip ? G.pieces[view()[0]].el : all[0]).tabIndex = 0;
    }
  }
  function focusPiece(box, j = 0) {
    const list = box === el.strip ? view() : G.loose, i = list[Math.min(j, list.length - 1)];
    if (i == null) return false;
    const n = G.pieces[i].el;
    for (const q of $$('.lg-piece', box)) q.tabIndex = -1;
    n.tabIndex = 0;
    n.focus({ preventScroll: !n.matches(':focus-visible') && document.activeElement === document.body });
    return true;
  }
  function enter(p) {
    if (hold?.kb) { drop(); return; }
    if (hold || p.at === 'fixed') return;
    const loose = p.at === 'loose', C = whereIs(p);
    pick(p, { kb: true, x: loose ? C.x : A.bx + A.k * W / 2, y: loose ? C.y : A.by + A.k * H / 2 });
    hold.lx = hold.ly = 0;
    p.el.focus({ preventScroll: true });
    say('Pijltjes verplaatsen, Enter legt neer, Escape zet terug', 3500);
  }
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function onKey(e) {
    if (!G || !play.classList.contains('active') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, dir = ARROWS[k];
    const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === 'Escape' || k === 'p') {
      handled();
      if (hold || chosen) { letGo(); choose(null); } else if (!el.paused.hidden) resume(); else if (live()) pause(); else if (k === 'Escape') openRooms();
      return;
    }
    if (!live()) return;
    const node = document.activeElement?.closest?.('.lg-piece');
    if (hold?.kb) {
      if (dir) {
        handled();
        const f = e.shiftKey ? 1 : 0.25, { cw, ch } = G.cut;
        hold.x = clamp(hold.x + dir[0] * cw * A.k * f, 8, A.tw - 8);
        hold.y = clamp(hold.y + dir[1] * ch * A.k * f, 8, A.th - 8);
        redraw();
      } else if (k === 'Enter' || k === ' ') { handled(); if (!e.repeat) drop(); } else if (k === 'Tab') handled();
      return;
    }
    if (!node) return;
    const p = G.pieces[+node.dataset.i];
    if (k === 'Enter' || k === ' ') { handled(); if (!e.repeat) enter(p); } else if (dir) {
      handled();
      const tray = p.at === 'tray', list = tray ? view() : G.loose, { lines } = A.tray;
      const step = !tray ? dir[0] + dir[1] : A.side ? dir[0] + dir[1] * lines : dir[1] + dir[0] * lines;
      const j = list.indexOf(p.i) + step;
      if (list[j] != null) focusPiece(tray ? el.strip : el.loose, j);
    }
  }

  // ---- help ----------------------------------------------------------------------------------------------------------------
  function edgesOnly(on, why) {
    if (on && !G.tray.some((i) => G.pieces[i].edge)) { say('Er liggen geen randstukjes meer in de bak', 2200); return; }
    choose(null);
    G.edges = on;
    el.edges.setAttribute('aria-pressed', String(on));
    arrange();
    el.scroll.scrollLeft = el.scroll.scrollTop = 0;
    if (why) say(why, 2200);
  }
  // Loose pieces go back into the tray, and that is put in order: the edge first, then by colour.
  function tidy() {
    letGo();
    choose(null);
    const key = ({ edge, rgb: [r, g, b] }) => {
      const hi = Math.max(r, g, b), d = hi - Math.min(r, g, b), l = (r + g + b) / 768;
      const hue = d < 22 ? 9 : Math.floor((((hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 6.5) % 6) * 2);
      return (edge ? 0 : 1000) + hue * 10 + l;
    };
    const n = G.loose.length;
    for (const i of G.loose) Object.assign(G.pieces[i], { at: 'tray', dx: 0, dy: 0 });
    G.tray = [...G.tray, ...G.loose].sort((a, b) => key(G.pieces[a]) - key(G.pieces[b]) || a - b);
    G.loose = [];
    G.when = Date.now();
    arrange();
    el.scroll.scrollLeft = el.scroll.scrollTop = 0;
    if (!reduced() && el.strip.animate) el.strip.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 260 });
    sfx('whoosh');
    say(n ? 'Opgeruimd: randen eerst, dan op kleur' : 'Gesorteerd: randen eerst, dan op kleur', 2000);
    save();
  }

  // ---- clock, texts, saving ---------------------------------------------------------------------------------------------------
  let tick = 0, toastT = 0, savedAt = 0;
  function clock() {
    const t = fmt(elapsed());
    if (el.time.textContent !== t) el.time.textContent = t;
    if (performance.now() - savedAt > 10_000) save();
  }
  function hud() {
    el.count.innerHTML = `<span class="sr">Gelegd: </span>${G.done} / ${G.n}`;
    el.edges.setAttribute('aria-pressed', String(G.edges));
    clock();
  }
  function say(text, ms) {
    el.toast.textContent = text;
    el.toast.className = 'toast show';
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.toast.className = 'toast'; }, ms);
  }
  const hush = () => { clearTimeout(toastT); el.toast.className = 'toast'; };
  function syncMute() {
    const m = o.isMuted();
    el.mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
    el.mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
    el.mute.setAttribute('aria-pressed', String(m));
  }
  function save() {
    savedAt = performance.now();
    if (!G?.cut || !G.when || G.over || !G.ready) return;
    const r1 = (v) => Math.round(v * 10) / 10;
    keep(G.scene.id, G.n, {
      v: 1, title: titles.get(G.scene.id), seed: G.seed, ms: Math.round(elapsed()), when: G.when, tray: G.tray,
      done: G.pieces.filter((p) => p.at === 'fixed').map((p) => p.i), loose: G.loose.map((i) => [i, r1(G.pieces[i].dx), r1(G.pieces[i].dy)]),
    });
  }
  function pause() {
    if (!live()) return;
    letGo();
    choose(null);
    G.ms = elapsed();
    G.since = null;
    save();
    music.pause();
    paused(true);
    play.querySelector('[data-resume]').focus({ preventScroll: true });
  }
  function resume() {
    if (!G || el.paused.hidden) return;
    G.since = performance.now();
    paused(false);
    music.resume();
    focusPiece(el.strip) || focusPiece(el.loose);
  }
  function paused(on) {
    el.paused.hidden = !on;
    play.classList.toggle('paused', on);
    play.classList.remove('peek');
    el.pause.querySelector('use').setAttribute('href', on ? '#i-play' : '#i-pause');
    el.pause.setAttribute('aria-label', on ? 'Verder leggen' : 'Pauze');
  }

  // ---- done ----------------------------------------------------------------------------------------------------------------------
  // The result takes the place of the tray, so the picture you made stays in full view.
  let stopConfetti = null, freeT = 0;
  function finish() {
    const { scene, n } = G, mine = token, prev = bestOf(scene.id, n);
    const ms = Math.max(1000, Math.round(elapsed()));
    G.ms = ms; G.since = null; G.over = true;
    clearInterval(tick);
    el.pause.disabled = true;
    hush();
    keep(scene.id, n, null);
    o.count?.('klaar', `${n} stukjes`, { kamer: scene.id });
    const best = Math.min(ms, prev ?? Infinity);
    store.set(`leg:best:${scene.id}:${n}`, best);
    play.classList.add('done');        // the picture fades in over the pieces: the lines disappear
    setTimeout(() => {
      if (mine !== token) return;
      sfx('win');
      buzz('win');
      if (!reduced()) {
        el.confetti.hidden = false;
        stopConfetti = o.confetti(el.confetti);
        freeT = setTimeout(() => { freeCanvasPlain(el.confetti); el.confetti.hidden = true; }, 4600);
      }
      showResult(ms, best, prev);
      o.award('legpuzzel');
      if (n === 48) o.award('legpuzzel48');
    }, reduced() ? 200 : 900);
    setTimeout(() => { if (mine === token) freePieces(); }, 1500);
  }
  const freeCanvasPlain = (c) => { c.width = 0; c.height = 0; };
  function showResult(ms, best, prev) {
    const { scene, n } = G, at = sceneIds.indexOf(scene.id), round = [...sceneIds.slice(at + 1), ...sceneIds.slice(0, Math.max(0, at))];
    const next = round.find((id) => !bestOf(id, n)) || round[0];
    const cell = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    el.result.innerHTML = `
      <p class="win-scene">${esc(titles.get(scene.id))} · ${n} stukjes</p>
      <h2 tabindex="-1">De puzzel is af!</h2>
      ${prev && ms < prev ? '<p class="record">Nieuw record!</p>' : ''}
      <dl class="stats">${cell('Tijd', fmt(ms))}${cell('Beste tijd', fmt(best))}</dl>
      <div class="lg-actions">
        ${next ? `<button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende kamer</span></button>` : ''}
        <button class="btn" type="button" data-again>Nog een keer</button>
        <button class="btn" type="button" data-rooms>Andere kamer</button>
      </div>`;
    const on = (s, f) => el.result.querySelector(s)?.addEventListener('click', () => { sfx('click'); f(); });
    on('[data-next]', () => loadScene(next).then((s) => start(s, n)).catch(() => openRooms('Die kamer kon niet geladen worden.')));
    on('[data-again]', () => start(scene, n, true));
    on('[data-rooms]', () => openRooms());
    if (next) loadScene(next).then((s) => { const t = el.result.querySelector('[data-next] span'); if (t && G?.scene === scene) t.textContent = `Volgende: ${s.title || s.id}`; }).catch(() => {});
    el.result.hidden = false;
    el.panel.hidden = true;
    el.result.querySelector('h2').focus({ preventScroll: true });
  }

  function freePieces() {
    if (!G) return;
    for (const p of G.pieces) { p.fly?.cancel(); freeCanvas(p.canvas); p.el.remove(); }
    G.pieces = [];
  }
  // Leaves no trace: the game is kept, the memory is given back at once.
  function leave() {
    token++;
    if (!play) return;
    clearInterval(tick);
    clearTimeout(freeT);
    clearTimeout(toastT);
    if (G) { letGo(); choose(null); save(); freePieces(); document.title = 'Verborgen Voorwerpen'; }
    G = null;
    cancelAnimationFrame(raf); raf = 0;
    if (typeof stopConfetti === 'function') stopConfetti();
    stopConfetti = null;
    freeCanvas(el.pic);
    freeCanvasPlain(el.confetti);
    el.confetti.hidden = true;
    el.result.hidden = true;
    el.result.innerHTML = '';
    el.panel.hidden = false;
    el.toast.className = 'toast';
    for (const n of [el.strip, el.loose, el.fixed, el.drag]) n.replaceChildren();
    play.classList.remove('done', 'peek');
    paused(false);
  }

  return {
    // { resume: true }: straight back to the table, for the "Ga verder" card.
    open({ resume: on = false } = {}) {
      const l = on ? latest() : null;
      if (!l) { openRooms(); return; }
      leave();
      const mine = token;
      loadScene(l.id).then((s) => { if (mine === token) start(s, l.n); })
        .catch(() => { if (mine === token) openRooms('Die kamer kon niet geladen worden.'); });
    },
    resume() { const l = latest(); return l ? `${l.s.title}, ${l.s.done.length} van ${l.n} stukjes` : ''; },
    resumeAt: () => latest()?.s.when || 0,
    close: leave,
    best() {
      for (const n of [choice().n, 48, 24, 12]) {
        const t = sceneIds.map((id) => bestOf(id, n)).filter(Boolean);
        if (t.length) return `Beste tijd ${fmt(Math.min(...t))} (${n} stukjes)`;
      }
      return '';
    },
  };
}
