// "Knikkerbaan": put planks, bends and trampolines on the wall, let the marble go and see whether it rolls into the
// bucket. A game of its own (see CONTRACT.md, round 5): a setup screen (level and run number), the wall, the result.
// How a marble rolls and the runs are in puzzle-knikker-data.js, the drawings are below.
//
//   vv:knikker:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:knikker:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:knikker:save:<level>  = { v: 1, n, placed: [{ t, x, y, a, held }], hints, when }   the run half done
//
// One canvas. What stands still is painted once on a second one, that is copied under the marble every frame.

import { LEVELS, MAX_N, W, H, R, STEP, makeRun, shape, bucketWalls, fits, roll } from './puzzle-knikker-data.js';

const INK = '#3b2a20';
const THEMES = [
  { id: 'speelkamer', name: 'De speelkamer', mood: 'kinderkamer', wall: ['#fbe6c4', '#f6dcb2'], back: '#c98a4b', marble: ['#3f8fe0', '#1d4f94'], fixed: '#8a6a52' },
  { id: 'keuken', name: 'In de keuken', mood: 'keuken', wall: ['#d9ecdf', '#cbe3d3'], back: '#5f9a80', marble: ['#e2453b', '#8f1d22'], fixed: '#6f7f88' },
  { id: 'zolder', name: 'Op zolder', mood: 'zolder', wall: ['#e3d3c3', '#d9c6b3'], back: '#7a5a44', marble: ['#38a35a', '#1a5a2e'], fixed: '#7d6657' },
  { id: 'strand', name: 'Aan het strand', mood: 'strand', wall: ['#cfeaf3', '#bfe1ee'], back: '#4d9db5', marble: ['#f58a1f', '#97480a'], fixed: '#7f8d96' },
  { id: 'nacht', name: 'Onder de sterren', mood: 'zolder', wall: ['#343f63', '#2d3757'], back: '#1a2038', marble: ['#ffd23f', '#a87708'], fixed: '#8a90ad' },
];
const KINDS = ['p', 'b', 't'];
const KIND = { p: { name: 'plankje', the: 'het plankje', fill: '#e8a04c', light: '#ffcf8a' }, b: { name: 'bocht', the: 'de bocht', fill: '#9a6fd6', light: '#c9aef0' }, t: { name: 'trampoline', the: 'de trampoline', fill: '#e8528a', light: '#ffc0d8' } };

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M5 13.500L27 20.500L25.500 25.500L3.500 18.500Z" fill="#e8a04c"/><path d="M43 24L24 33L22 28.500L41 19.500Z" fill="#9a6fd6" transform="translate(1.500 3)"/><path d="M8 33H22L19.500 45H10.500Z" fill="#5cb8e4"/><circle cx="17" cy="9.500" r="6" fill="#e2453b"/></g><path d="M14.500 8.500q.8-2 2.600-2.200" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '1 of 2 stukken', normaal: '2 stukken', moeilijk: '3 stukken', meester: '4 stukken' };

export const info = {
  id: 'knikker',
  title: 'Knikkerbaan',
  tagline: 'Bouw de baan en laat de knikker los.',
  icon: ICON,
};

export const medals = [
  { id: 'knikker', name: 'Knikkeraar', how: 'Laat bij Knikkerbaan de knikker in het emmertje rollen.', icon: 'check' },
  { id: 'knikkerster', name: 'Banenbouwer', how: 'Haal 3 sterren op 5 banen van Knikkerbaan bij Moeilijk.', icon: 'star' },
  { id: 'knikkermeester', name: 'Knikkermeester', how: 'Haal 3 sterren op 5 banen van Knikkerbaan bij Meester.', icon: 'star' },
];

const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];
// One for the bucket and one for each star on the way; with a hint at most two.
const starsFor = (got, hints) => Math.min(1 + got, hints ? 2 : 3);
const HOLD = 0.95;                    // how near a finger has to be to a piece, in units

export function create(o) {
  const { before, store, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  function prog(level) {
    const v = store.get(`knikker:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('knikker:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`knikker:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, placed: v.placed, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot baan ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'knikker';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'knikker-title');
    home.innerHTML = `
      <div class="menu-inner page-inner kb-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="knikker-title" tabindex="-1">Knikkerbaan</h1>
            <p class="page-sub">Zet de stukken neer en laat de knikker in het emmertje rollen.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="kb-panel">
          <fieldset class="kb-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="kb-level" value="${l}"><span class="kb-tile"><span class="kb-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="kb-pick" role="group" aria-label="Welke baan">
            <button class="btn kb-prev" type="button" aria-label="Vorige baan">${ico('back')}</button>
            <div class="kb-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn kb-next" type="button" aria-label="Volgende baan">${ico('back')}</button>
          </div>
          <button class="btn primary big kb-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the wall ----------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'knikker-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Knikkerbaan');
    play.innerHTML = `
      <header class="kb-top">
        <button class="glass-btn kb-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass kb-name"><b></b><small></small></div>
        <button class="glass-btn kb-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="kb-say" role="status" aria-live="polite"></p>
      <div class="kb-stage"><div class="kb-board" role="application" tabindex="0" aria-label="De knikkerbaan. 1, 2 en 3 zetten een stuk neer, N kiest het volgende, pijltjes schuiven, R draait, Delete haalt weg, spatie laat de knikker los."><canvas aria-hidden="true"></canvas></div></div>
      <span class="kb-voice" aria-live="assertive"></span>
      <footer class="kb-foot">
        <div class="kb-tray">${KINDS.map((t) => `<button class="kb-part" type="button" data-t="${t}"><canvas aria-hidden="true"></canvas><b></b></button>`).join('')}</div>
        <button class="btn kb-hint" type="button" aria-label="Hint: een stuk goed neerzetten">${ico('bulb')}<span>Hint</span></button>
        <button class="btn primary kb-go" type="button">${ico('play')}<span>Los!</span></button>
      </footer>
      <canvas class="kb-carry" aria-hidden="true" hidden></canvas>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'knikker-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'knikker-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.kb-stage'), board = $('.kb-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.kb-say'), voice = $('.kb-voice');
    const mute = $('.kb-mute'), hintBtn = $('.kb-hint'), goBtn = $('.kb-go'), carry = $('.kb-carry'), parts = [...play.querySelectorAll('.kb-part')];
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 30, dpr = 1, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const left = (t) => G.m.key.filter((p) => p.t === t).length - G.placed.filter((p) => p.t === t).length;
    function status() {
      if (!G.placed.length) return 'Sleep een stuk naar de muur. Tik erop om te draaien.';
      if (KINDS.some((t) => left(t) > 0)) return 'Tik op een stuk om te draaien. Klaar? Laat los!';
      return 'Alles staat. Laat de knikker los!';
    }

    // ---- painting ------------------------------------------------------------------------------------
    // Everything is drawn in units: the canvas is scaled to W x H.
    const lineTo = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
    const strokes = (c, pts, list) => { c.lineCap = c.lineJoin = 'round'; for (const [w, s] of list) { c.lineWidth = w; c.strokeStyle = s; lineTo(c, pts); c.stroke(); } };
    const disc = (c, x, y, r, fill, w = 0.06) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
    function drawPiece(c, p, look = {}) {
      const s = shape(p), k = KIND[p.t], fill = look.bad ? '#b9aaa0' : look.fixed || k.fill, light = look.bad ? '#d8cdc6' : look.fixed ? 'rgba(255, 255, 255, .28)' : k.light;
      if (look.chosen) strokes(c, s, [[0.62, 'rgba(255, 210, 63, .85)']]);
      if (p.t === 't') {
        // A frame with a springy cloth on both sides; it sags or swings where it was hit.
        const [a, b] = s, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, push = look.push || 0;
        strokes(c, s, [[0.32, INK], [0.2, look.fixed || '#fff']]);
        c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 + nx * push, (a[1] + b[1]) / 2 + ny * push, b[0], b[1]); c.lineWidth = 0.13; c.strokeStyle = look.bad ? '#b9aaa0' : k.fill; c.stroke();
        for (const q of s) disc(c, q[0], q[1], 0.17, look.bad ? '#b9aaa0' : k.fill, 0.06);
        return;
      }
      strokes(c, s, [[0.34, INK], [0.22, fill], [0.06, light]]);
      if (look.fixed) for (const q of [s[0], s[s.length - 1]]) disc(c, q[0], q[1], 0.055, '#efe7dc', 0.03);
    }
    function drawStar(c, x, y, r, on = true, turn = 0) {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = turn + (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      c.closePath(); c.lineJoin = 'round';
      c.fillStyle = on ? '#ffc93c' : 'rgba(255, 255, 255, .25)'; c.strokeStyle = on ? INK : 'rgba(59, 42, 32, .35)'; c.lineWidth = 0.07;
      c.fill(); c.stroke();
    }
    function drawBucket(c, front) {
      const b = G.m.bucket, [[p, q], [r, s]] = bucketWalls(b);
      if (!front) { c.fillStyle = '#2f6f98'; c.strokeStyle = INK; c.lineWidth = 0.08; c.beginPath(); c.ellipse(b.x, b.y - 0.55, 0.76, 0.17, 0, 0, 7); c.fill(); c.stroke(); return; }
      c.beginPath(); c.moveTo(p[0] - 0.04, p[1]); c.lineTo(q[0], q[1]); c.quadraticCurveTo(b.x, q[1] + 0.16, s[0], s[1]); c.lineTo(r[0] + 0.04, r[1]); c.quadraticCurveTo(b.x, r[1] + 0.34, p[0] - 0.04, p[1]); c.closePath();
      c.fillStyle = '#5cb8e4'; c.fill(); c.lineWidth = 0.08; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
      drawStar(c, b.x, b.y + 0.12, 0.2);
    }
    function paintGround() {
      const { m, theme } = G, c = ground.getContext('2d');
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / W;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = theme.wall[0]; c.fillRect(0, 0, W, H);
      c.fillStyle = theme.wall[1];
      for (let x = 0; x < W; x += 2) c.fillRect(x, 0, 1, H);
      if (theme.id === 'nacht') { c.fillStyle = '#ffe9a0'; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.25 + (i % 4) * 0.12; c.beginPath(); c.arc((i * 3.7) % W, (i * 5.3) % H, 0.03 + (i % 3) * 0.015, 0, 7); c.fill(); } c.globalAlpha = 1; }
      // Little holes in the wall, where pieces go.
      c.fillStyle = theme.id === 'nacht' ? 'rgba(255, 255, 255, .16)' : 'rgba(90, 60, 30, .15)';
      for (let x = 1; x < W; x++) for (let y = 2; y < H; y++) { c.beginPath(); c.arc(x, y, 0.045, 0, 7); c.fill(); }
      // The tube the marble comes out of.
      const { x } = m.start;
      c.lineWidth = 0.08; c.strokeStyle = INK; c.fillStyle = '#7fc4a0';
      c.beginPath(); c.rect(x - 0.42, -0.2, 0.84, 1.1); c.fill(); c.stroke();
      c.beginPath(); c.rect(x - 0.54, 0.82, 1.08, 0.24); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255, 255, 255, .4)'; c.fillRect(x - 0.28, 0, 0.12, 0.76);
      for (const q of m.pegs) { disc(c, q.x, q.y, 0.2, theme.fixed, 0.07); disc(c, q.x - 0.05, q.y - 0.05, 0.05, 'rgba(255, 255, 255, .6)', 0); }
      for (const p of m.fixed) if (p.t !== 't') drawPiece(c, p, { fixed: theme.fixed });
      drawBucket(c, false);
    }
    function drawMarble(c, x, y, turn) {
      const [a, b] = G.theme.marble;
      disc(c, x, y, R - 0.03, a, 0.06);
      c.save(); c.beginPath(); c.arc(x, y, R - 0.06, 0, 7); c.clip();
      c.translate(x, y); c.rotate(turn); c.strokeStyle = b; c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.3, 0.08); c.quadraticCurveTo(0, -0.2, 0.3, 0.08); c.stroke(); c.restore();
      disc(c, x - 0.08, y - 0.09, 0.06, 'rgba(255, 255, 255, .85)', 0);
    }
    function paint(now) {
      raf = 0;
      if (!G) return;
      const { m, run } = G, still = o.reduced();
      if (run && !run.s.over) advance(now);
      if (!G) return;
      const k = canvas.width / W;
      let moving = !!(G.run && !G.run.s.over);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(ground, 0, 0);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      // The way it went last time, to learn from.
      ctx.fillStyle = G.theme.id === 'nacht' ? 'rgba(255, 255, 255, .55)' : 'rgba(59, 42, 32, .38)';
      for (const [x, y] of G.trail) { ctx.beginPath(); ctx.arc(x, y, 0.065, 0, 7); ctx.fill(); }
      const got = G.run ? G.run.s.got : [];
      m.stars.forEach((q, i) => {
        if (!got.includes(i)) { drawStar(ctx, q.x, q.y, 0.36); return; }
        const t = still ? 1 : clamp((now - G.starAt[i]) / 500, 0, 1);
        if (t < 1) { moving = true; ctx.globalAlpha = 1 - t; drawStar(ctx, q.x, q.y - t * 0.8, 0.36 + t * 0.4, true, t * 3); ctx.globalAlpha = 1; }
      });
      const push = (n) => { const h = G.springs[n]; if (h === undefined || still) return 0; const t = (now - h) / 420; if (t >= 1) return 0; moving = true; return Math.sin(t * 16) * 0.3 * (1 - t); };
      m.fixed.forEach((p, n) => { if (p.t === 't') drawPiece(ctx, p, { fixed: G.theme.fixed, push: push(-1 - n) }); });
      G.placed.forEach((p, n) => {
        if (G.drag?.p === p && G.drag.out) return;
        drawPiece(ctx, p, { chosen: G.chosen === p && !G.run, bad: G.drag?.p === p && !G.drag.ok, push: push(n) });
        if (p.held) disc(ctx, p.x, p.y, 0.13, '#ffd23f', 0.05);
      });
      const s = G.run ? G.run.s : m.start;
      if (!(G.run?.s.over === 'floor')) drawMarble(ctx, s.x, s.y, (G.run?.turn || 0));
      drawBucket(ctx, true);
      if (G.run?.s.over === 'in') { const t = clamp((now - G.run.end) / 700, 0, 1); if (t < 1 && !still) { moving = true; ctx.globalAlpha = 1 - t; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; drawStar(ctx, m.bucket.x + Math.cos(a) * t * 1.7, m.bucket.y - 0.5 + Math.sin(a) * t * 1.5, 0.18, true, a + t * 4); } ctx.globalAlpha = 1; } }
      if (moving) draw();
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    function layout() {
      if (!G) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      cs = Math.min((w - 8) / W, (h - 8) / H, 78);
      board.style.width = `${cs * W}px`;
      board.style.height = `${cs * H}px`;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cs * W * dpr); canvas.height = Math.round(cs * H * dpr);
      paintGround();
      cancelAnimationFrame(raf);
      paint(performance.now());
      tray();
    }
    new ResizeObserver(layout).observe(stage);

    // ---- the pieces in the tray ------------------------------------------------------------------------
    function tray() {
      for (const b of parts) {
        const t = b.dataset.t, all = G.m.key.filter((p) => p.t === t).length, n = left(t);
        b.hidden = !all;
        if (!all) continue;
        $('b', b).textContent = n;
        b.classList.toggle('none', !n);
        b.disabled = !!G.run;
        b.setAttribute('aria-label', `${KIND[t].name}, nog ${n}. Tik of sleep om neer te zetten.`);
        const c = $('canvas', b), w = 62 * 2, h = 56 * 2;
        if (c.width !== w) { c.width = w; c.height = h; const x = c.getContext('2d'); x.setTransform(44, 0, 0, 44, w / 2, h / 2); drawPiece(x, { t, x: 0, y: 0, a: t === 'b' ? 6 : 1 }); }
      }
      hintBtn.disabled = !!G.run;
      goBtn.classList.toggle('stop', !!G.run);
      $('span', goBtn).textContent = G.run ? 'Stop' : 'Los!';
      $('use', goBtn).setAttribute('href', G.run ? '#i-close' : '#i-play');
    }
    const others = (p) => G.placed.filter((q) => q !== p);
    const half = (v) => Math.round(v * 2) / 2;
    function changed() { save(); tray(); draw(); }
    // By a tap on the tray: the free place nearest the middle, or nearest the line the marble takes.
    function drop(t) {
      if (!ready() || !left(t)) { sfx('clunk'); return; }
      const from = G.trail.length ? G.trail[Math.floor(G.trail.length * 0.6)] : [G.m.start.x, 4.5];
      let best = null;
      for (let x = 1; x < W; x += 0.5) for (let y = 2; y < H; y += 0.5) { const p = { t, x, y, a: t === 'b' ? 6 : 1 }, d = Math.hypot(x - from[0], y - from[1]); if ((!best || d < best.d) && fits(G.m, G.placed, p)) best = { d, p }; }
      if (!best) return;
      G.placed.push(best.p); G.chosen = best.p;
      sfx('pin');
      changed();
      say(status());
    }
    // The next way round. Where that does not fit it moves over a little, so that no way is ever skipped for want of room.
    const ASIDE = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) ASIDE.push([i / 2, j / 2]);
    ASIDE.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
    function turn(p) {
      if (p.held) { sfx('clunk'); say('Dit stuk staat al goed en zit vast.', 2200); return; }
      for (let k = 1; k < 8; k++) for (const [i, j] of ASIDE) {
        const q = { ...p, x: p.x + i, y: p.y + j, a: (p.a + k) % 8 };
        if (fits(G.m, others(p), q)) { Object.assign(p, q); sfx('tick'); changed(); return; }
      }
      sfx('clunk'); say('Hier kan het niet draaien. Schuif het een stukje op.', 2600);
    }
    function hint() {
      if (!ready() || G.drag) return;
      const same = (p, q) => p.t === q.t && p.x === q.x && p.y === q.y && p.a === q.a;
      const next = G.m.key.find((q) => !G.placed.some((p) => p.held && same(p, q)));
      if (!next) { say('Alle stukken staan goed. Laat de knikker los!', 2600); return; }
      G.hints++;
      const p = { ...next, held: true };
      // What is in its place goes back into the tray, and so does one of its kind when there is none left.
      G.placed = G.placed.filter((q) => q.held || (!same(q, p) && fits({ ...G.m, fixed: [...G.m.fixed, p] }, [], q)));
      if (!left(p.t)) { const i = G.placed.findIndex((q) => q.t === p.t && !q.held); G.placed.splice(i, 1); }
      G.placed.push(p); G.chosen = null;
      sfx('hint');
      changed();
      say(`Kijk, zo staat ${KIND[p.t].the} goed.`, 2600);
    }
    function save() {
      if (!G || G.won) return;
      store.set(`knikker:save:${G.level}`, G.placed.length || G.hints ? { v: 1, n: G.n, placed: G.placed, hints: G.hints, when: Date.now() } : null);
    }
    const ready = () => G?.ready && !G.run && !G.won;

    // ---- letting go ------------------------------------------------------------------------------------
    function go() {
      if (!G?.ready || G.won) return;
      if (G.run) { if (!G.run.s.over || G.run.wait) { sfx('click'); back(); say(status()); } return; }
      if (G.drag) letGo();
      G.chosen = null;
      G.trail = [];
      G.starAt = {}; G.springs = {};
      G.tries++;
      G.run = { s: roll(G.m, G.placed), from: 0, turn: 0, dot: 0, noise: 0, end: 0, wait: false };
      sfx('whoosh');
      say('Daar gaat hij!');
      tray();
      draw();
    }
    function back() { if (G) { G.run = null; tray(); draw(); } }
    // Bring the marble up to the clock, in the fixed steps of puzzle-knikker-data.js.
    function advance(now) {
      const run = G.run, s = run.s;
      if (!run.from) run.from = now;
      // After a hitch (or a hidden tab) it goes on where it was.
      if ((now - run.from) / 1000 - s.t > 0.12) run.from = now - s.t * 1000 - 50;
      const until = o.reduced() ? 99 : (now - run.from) / 1000;
      while (s.t < until && !s.over) {
        const x = s.x, had = s.got.length, bump = s.step();
        run.turn += (s.x - x) / R;
        if (s.t > run.dot) { G.trail.push([s.x, s.y]); run.dot += 0.07; }
        if (s.got.length > had) { G.starAt[s.got[had]] = now; sfx('star', had); buzz('find'); }
        if (bump && bump.what === 't') { G.springs[bump.n] = now; sfx('combo', 2 + (G.tries % 3)); }
        else if (bump && bump.hard > 1.6 && now - run.noise > 70) { run.noise = now; sfx(bump.hard > 5 ? 'clunk' : 'pin'); }
      }
      if (s.over) ended(now);
    }
    function ended(now) {
      const run = G.run, mine = token, over = run.s.over;
      run.end = now;
      if (over === 'in') { arrive(); return; }
      run.wait = true;
      sfx('miss');
      const off = Math.abs(run.s.x - G.m.bucket.x);
      say(over === 'still' ? 'De knikker ligt stil. Zet dat stuk wat schuiner.' : over === 'long' ? 'Hij blijft maar stuiteren! Probeer iets anders.' : off < 1.8 ? 'Oh, bijna! Volg de stippen: waar ging het mis?' : 'Mis! De stippen laten zien hoe hij rolde.', 5000);
      later(() => { if (mine === token && G.run === run) back(); }, 900);
    }

    // ---- in the bucket ---------------------------------------------------------------------------------
    function arrive() {
      G.won = true;
      const mine = token, { level, n, hints } = G, got = G.run.s.got.length, stars = starsFor(got, hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`knikker:prog:${level}`, pr);
      store.set(`knikker:save:${level}`, null);
      store.set('knikker:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['knikker', full && level === 'moeilijk' && 'knikkerster', full && level === 'meester' && 'knikkermeester'].filter(Boolean));
      G.stars = stars; G.got = got;
      sfx('plons');
      buzz('find');
      say('In het emmertje!');
      later(() => { if (mine === token) result(); }, o.reduced() ? 300 : 1000);
    }
    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function result() {
      const { level, n, hints, stars, got } = G;
      const fresh = themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who gets every star here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const missed = 2 - got;
      const verdict = missed ? `Er ${missed === 1 ? 'hangt nog een ster' : 'hangen nog twee sterren'}. Kan de knikker daarlangs?` : hints ? `Alle sterren, met ${hints} ${hints === 1 ? 'hint' : 'hints'}.` : 'Alle sterren, helemaal zelf. Knap!';
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Knikkerbaan · ${NAMES[level]} · baan ${n}</p>
          <h2 id="knikker-win-title">In het emmertje!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="kb-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende baan</span></button>
            <button class="btn big" type="button" data-again>${missed ? 'Verder bouwen' : 'Nog een keer'}</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (s, f) => $(s, win).addEventListener('click', () => { sfx('click'); f(); });
      on('[data-next]', () => start(level, Math.min(MAX_N, n + 1)));
      // With stars still hanging the pieces stay where they are.
      on('[data-again]', () => start(level, n, missed ? { placed: G.placed, hints: G.hints, trail: G.trail } : null));
      on('[data-home]', () => openHome());
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 300 + k * 300);
      if (!o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $('[data-next]', win).focus({ preventScroll: true });
    }

    // ---- a run -----------------------------------------------------------------------------------------
    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      cancelAnimationFrame(raf);
      raf = 0;
      finger = null;
      carry.hidden = true;
      clearTimeout(sayTimer);
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      canvas.width = canvas.height = ground.width = ground.height = 0;
      play.classList.remove('ready');
      document.title = 'Verborgen Voorwerpen';
    }
    // What was stored may come from anywhere: only pieces that this run has and that fit where they are.
    function sound(m, list) {
      const out = [];
      if (Array.isArray(list)) for (const q of list) {
        if (!q || !KINDS.includes(q.t) || int(q.a, 0, 7) === null || int(q.x * 2, 0, W * 2) === null || int(q.y * 2, 0, H * 2) === null) continue;
        const p = { t: q.t, x: q.x, y: q.y, a: q.a, ...(q.held === true && m.key.some((k) => k.t === q.t && k.x === q.x && k.y === q.y && k.a === q.a) ? { held: true } : {}) };
        if (out.filter((r) => r.t === p.t).length < m.key.filter((r) => r.t === p.t).length && fits(m, out, p)) out.push(p);
      }
      return out;
    }
    function start(level, n, keep = null) {
      clear();
      const kept = saved(level), m = makeRun(level, n), theme = themeOf(n), old = keep || (kept && kept.n === n ? kept : null);
      store.set('knikker:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, m, theme, placed: sound(m, old?.placed), hints: old?.hints ?? 0, trail: keep?.trail || [], starAt: {}, springs: {}, run: null, chosen: null, drag: null, tries: 0, ready: false, won: false, readyAt: performance.now() + 250 };
      play.dataset.theme = theme.id;
      $('.kb-name b').textContent = `Baan ${n}`;
      $('.kb-name small').textContent = theme.name;
      say(status());
      syncMute();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Knikkerbaan · Verborgen Voorwerpen';
      music.mood(theme.mood);
      G.ready = true;
      layout();
      sfx('whoosh');
      play.classList.add('ready');
      board.focus({ preventScroll: true });
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="kb-level"]')) r.checked = r.value === level;
      $('.kb-which b', home).textContent = `Baan ${n}`;
      $('.kb-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.kb-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.kb-prev', home).disabled = n <= 1;
      $('.kb-next', home).disabled = n >= pr.top;
      $('.kb-start span', home).textContent = kept?.n === n ? 'Verder bouwen' : 'Start';
    }
    function openHome(notice = '') {
      clear();
      showSetup();
      const p = $('.menu-notice', home);
      p.hidden = !notice;
      p.textContent = notice;
      o.onOpen(home);
      music.mood('menu');
      home.scrollTop = 0;
      $('h1', home).focus({ preventScroll: true });
    }
    function toMenu() { clear(); o.goMenu(); }

    home.addEventListener('change', () => {
      const level = $('[name="kb-level"]:checked', home).value;
      store.set('knikker:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('knikker:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.kb-prev', home).addEventListener('click', () => step(-1));
    $('.kb-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.kb-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.kb-back').addEventListener('click', () => { sfx('click'); openHome(); });
    hintBtn.addEventListener('click', hint);
    goBtn.addEventListener('click', () => { if (G && performance.now() > G.readyAt) go(); });
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- fingers, mouse ------------------------------------------------------------------------------
    // A piece is dragged from the tray or from where it is; over the wall it jumps from hole to hole, outside it
    // hangs under the finger. A finger covers what it holds, so a piece from the tray floats a little above it.
    let finger = null;
    const units = (e) => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / cs, (e.clientY - r.top) / cs]; };
    function pick(e, p, fresh) {
      const [x, y] = units(e);
      finger = e.pointerId;
      G.drag = { p, fresh, was: { x: p.x, y: p.y }, dx: fresh ? 0 : p.x - x, dy: fresh ? (e.pointerType === 'mouse' ? 0 : -1.2) : p.y - y, at: [e.clientX, e.clientY], moved: false, out: fresh, ok: !fresh };
    }
    function move(e) {
      const d = G.drag;
      if (!d.moved && Math.hypot(e.clientX - d.at[0], e.clientY - d.at[1]) < 8) return;
      if (!d.moved) { d.moved = true; if (d.fresh) G.placed.push(d.p); G.chosen = d.p; }
      const [x, y] = units(e), px = x + d.dx, py = y + d.dy;
      d.out = px < -0.3 || px > W + 0.3 || py < 0.3 || py > H + 0.3;
      if (!d.out) {
        const q = { ...d.p, x: clamp(half(px), 0, W), y: clamp(half(py), 1.5, H) };
        d.ok = fits(G.m, others(d.p), q);
        // Near a place where it fits it goes there by itself.
        if (!d.ok) { let best = 0.8; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const r = { ...q, x: q.x + i / 2, y: q.y + j / 2 }, far = Math.hypot(r.x - px, r.y - py); if (far < best && fits(G.m, others(d.p), r)) { best = far; q.x = r.x; q.y = r.y; d.ok = true; } } }
        if (q.x !== d.p.x || q.y !== d.p.y) { d.p.x = q.x; d.p.y = q.y; if (d.ok) sfx('tick'); }
      }
      carry.hidden = !d.out;
      if (d.out) {
        const s = Math.ceil(cs * 3.2);
        if (carry.width !== s * 2 || carry.dataset.p !== d.p.t + d.p.a) { carry.width = carry.height = s * 2; carry.dataset.p = d.p.t + d.p.a; carry.style.width = carry.style.height = `${s}px`; const c = carry.getContext('2d'); c.setTransform(cs * 2, 0, 0, cs * 2, s, s); drawPiece(c, { ...d.p, x: 0, y: 0 }); }
        carry.style.transform = `translate(${e.clientX + d.dx * cs * (d.fresh ? 1 : 0) - s / 2}px, ${e.clientY + d.dy * cs - s / 2}px)`;
      }
      draw();
    }
    function letGo(cancelled = false) {
      const d = G?.drag;
      finger = null;
      carry.hidden = true;
      if (!d) return;
      G.drag = null;
      if (!d.moved) { if (!cancelled) { if (d.fresh) drop(d.p.t); else { G.chosen = d.p; turn(d.p); draw(); } } return; }
      if (d.out || (d.fresh && !d.ok)) { G.placed = others(d.p); G.chosen = null; sfx(d.out ? 'whoosh' : 'clunk'); if (!d.out) say('Daar past het niet.', 2000); }
      else if (!d.ok) { Object.assign(d.p, d.was); sfx('clunk'); say('Daar past het niet.', 2000); } else { sfx('pin'); say(status()); }
      changed();
    }
    board.addEventListener('pointerdown', (e) => {
      if (!ready() || finger !== null || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const [x, y] = units(e);
      let p = null, best = HOLD;
      for (const q of G.placed) for (const [i, a] of shape(q).entries()) { const all = [a, ...(i ? [[(a[0] + shape(q)[i - 1][0]) / 2, (a[1] + shape(q)[i - 1][1]) / 2]] : [])]; for (const [ax, ay] of all) { const d = Math.hypot(ax - x, ay - y); if (d < best) { best = d; p = q; } } }
      if (!p) { G.chosen = null; draw(); return; }
      if (p.held) { sfx('clunk'); say('Dit stuk staat al goed en zit vast.', 2200); return; }
      pick(e, p, false);
      try { board.setPointerCapture(finger); } catch { /* gone already */ }
    });
    for (const b of parts) {
      b.addEventListener('pointerdown', (e) => {
        if (!ready() || finger !== null || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const t = b.dataset.t;
        if (!left(t)) { sfx('clunk'); say('Die staan al allemaal op de muur.', 2200); return; }
        pick(e, { t, x: 5, y: 5, a: t === 'b' ? 6 : 1 }, true);
        try { b.setPointerCapture(finger); } catch { /* gone already */ }
      });
      b.addEventListener('click', (e) => { if (e.detail === 0) drop(b.dataset.t); });    // Enter, or a screen reader
    }
    for (const el of [board, ...parts]) {
      el.addEventListener('pointermove', (e) => { if (e.pointerId === finger && G?.drag) move(e); });
      el.addEventListener('pointerup', (e) => { if (e.pointerId === finger) letGo(); });
      for (const t of ['pointercancel', 'lostpointercapture']) el.addEventListener(t, (e) => { if (e.pointerId === finger) letGo(true); });
    }
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    function tell(p) { voice.textContent = p ? `${KIND[p.t].name}, ${p.x} van links, ${p.y} van boven, stand ${p.a + 1} van 8` : 'Niets gekozen'; }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !G?.ready || !win.hidden || finger !== null) return;
      const key = e.key.toLowerCase();
      if (key === 'h') { handled(); hint(); return; }
      if (document.activeElement !== board) return;
      if (key === ' ' || key === 'enter') { handled(); if (!e.repeat) go(); return; }
      if (!ready()) return;
      if ('123'.includes(key)) { handled(); drop(KINDS[+key - 1]); tell(G.chosen); return; }
      const free = G.placed.filter((p) => !p.held);
      if (key === 'n') { handled(); G.chosen = free[(free.indexOf(G.chosen) + 1) % free.length] || null; tell(G.chosen); draw(); return; }
      const p = G.chosen;
      if (!p) return;
      if (key === 'r') { handled(); turn(p); tell(p); return; }
      if (key === 'delete' || key === 'backspace') { handled(); G.placed = others(p); G.chosen = null; sfx('whoosh'); changed(); return; }
      const dir = { arrowup: [0, -1], arrowright: [1, 0], arrowdown: [0, 1], arrowleft: [-1, 0] }[key];
      if (!dir) return;
      handled();
      // Over what is in the way.
      for (let k = 1; k < 26; k++) { const q = { ...p, x: p.x + dir[0] * k * 0.5, y: p.y + dir[1] * k * 0.5 }; if (fits(G.m, others(p), q)) { p.x = q.x; p.y = q.y; sfx('tick'); changed(); tell(p); return; } }
      sfx('clunk');
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to the run, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, baan ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
