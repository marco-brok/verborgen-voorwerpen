// "Bubblepop": shoot bubbles; three or more of one colour pop, and what hangs loose falls. A mini game (see CONTRACT.md,
// round 5): a setup screen (level and number), the bubbles, the result. The rules are in puzzle-bubbel-data.js, the
// drawings are below.
//
//   vv:bubbel:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:bubbel:prog:<level>  = { top, stars: { n: 1|2|3 }, best: { n: shots } }     opened and finished
//   vv:bubbel:save:<level>  = { v: 1, n, moves: the game (see restore()), hints, when }

import { PIP_SVG } from './pip.js';
import { LEVELS, MAX_N, RULES, W, ROW, LOW, HEIGHT, GUN, RAINBOW, xy, around, count, makeLevel, fly, land, swap, relief, fails, advise, restore } from './puzzle-bubbel-data.js';

const INK = '#2a2036', LINE = LOW * ROW + 0.35;
// light, middle, dark, edge
const HUE = [null, ['#ff9a8f', '#ee4b4b', '#c42f3c', '#8f1f2c'], ['#a5dcff', '#3f9be8', '#2473c4', '#174f8f'], ['#fff0a0', '#ffc928', '#e8a10c', '#a86f00'], ['#b9f09a', '#4fb54a', '#2f8a38', '#1d6127'], ['#e3bcff', '#a564dc', '#7c3fb8', '#542784'], ['#ffd3a1', '#f58a2c', '#d2650f', '#96440a']];
const THEMES = [
  { id: 'zee', name: 'Onder water', mood: 'koraalrif', sky: ['#2f6fc0', '#173f86'], back: '#2b4f9e' },
  { id: 'snoep', name: 'Snoepland', mood: 'kermis', sky: ['#e58bb8', '#a4538f'], back: '#8f4680' },
  { id: 'jungle', name: 'In de jungle', mood: 'kas', sky: ['#3f9a7c', '#1f5c50'], back: '#1d5247' },
  { id: 'avond', name: 'Zonsondergang', mood: 'strand', sky: ['#7b5aa8', '#c9685f'], back: '#5c4483' },
  { id: 'ruimte', name: 'In de ruimte', mood: 'ruimteschip', sky: ['#2b2a5c', '#14142f'], back: '#1a1940' },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.400"><circle cx="12" cy="12" r="8.500" fill="#ee4b4b"/><circle cx="30" cy="12" r="8.500" fill="#3f9be8"/><circle cx="21" cy="27" r="8.500" fill="#ffc928"/><circle cx="39" cy="27" r="6.500" fill="#4fb54a"/></g><path d="M21 40v4M12 37l-3 3M30 37l3 3" fill="none" stroke="#3b2a20" stroke-width="2.600" stroke-linecap="round"/><g fill="#fff" opacity=".85"><circle cx="9" cy="8.500" r="2"/><circle cx="27" cy="8.500" r="2"/><circle cx="18" cy="23.500" r="2"/><circle cx="37" cy="24.500" r="1.500"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '3 kleuren, rustig', normaal: '4 kleuren', moeilijk: '5 kleuren', meester: '6 kleuren, bomvol' };

export const info = {
  id: 'bubbel',
  title: 'Bubblepop',
  tagline: 'Schiet drie dezelfde bij elkaar. Pop!',
  icon: ICON,
};

export const medals = [
  { id: 'bubbel', name: 'Pop!', how: 'Laat bij Bubblepop alle bubbels knappen.', icon: 'check' },
  { id: 'bubbelster', name: 'Scherpschutter', how: 'Haal 3 sterren in 5 levels van Bubblepop bij Moeilijk.', icon: 'star' },
  { id: 'bubbelmeester', name: 'Bubbelmeester', how: 'Haal 3 sterren in 5 levels van Bubblepop bij Meester.', icon: 'star' },
];

const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];
const starsFor = (hints) => (hints === 0 ? 3 : hints <= 2 ? 2 : 1);

export function create(o) {
  const { before, store, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  function prog(level) {
    const v = store.get(`bubbel:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    const best = {};
    if (v?.best && typeof v.best === 'object') for (const [k, b] of Object.entries(v.best)) if (int(+k, 1, MAX_N) && int(b, 1, 9999)) best[+k] = b;
    return { top, stars, best };
  }
  function setup() {
    const v = store.get('bubbel:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`bubbel:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot level ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'bubbel';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'bubbel-title');
    home.innerHTML = `
      <div class="menu-inner page-inner bp-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="bubbel-title" tabindex="-1">Bubblepop</h1>
            <p class="page-sub">Schiet drie bubbels van dezelfde kleur bij elkaar.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="bp-panel">
          <fieldset class="bp-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="bp-level" value="${l}"><span class="bp-tile"><span class="bp-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="bp-pick" role="group" aria-label="Welk level">
            <button class="btn bp-prev" type="button" aria-label="Vorig level">${ico('back')}</button>
            <div class="bp-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn bp-next" type="button" aria-label="Volgend level">${ico('back')}</button>
          </div>
          <button class="btn primary big bp-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the bubbles ------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'bubbel-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Bubblepop');
    play.innerHTML = `
      <header class="bp-top">
        <button class="glass-btn bp-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass bp-name"><b></b><small></small></div>
        <button class="glass-btn bp-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="bp-say" role="status" aria-live="polite"></p>
      <div class="bp-stage"><div class="bp-board" role="application" tabindex="0" aria-label="De bubbels. Met de pijltjes links en rechts mik je, met Enter schiet je, met omlaag wissel je van bubbel."><canvas aria-hidden="true"></canvas></div></div>
      <span class="bp-voice" aria-live="assertive"></span>
      <footer class="bp-foot">
        <button class="btn bp-undo" type="button" aria-label="Wissel van bubbel">${ico('redo')}<span>Wissel</span></button>
        <button class="btn bp-empty" type="button" aria-label="Opnieuw beginnen">${ico('close')}<span>Opnieuw</span></button>
        <button class="btn bp-hint" type="button" aria-label="Hint: een goed schot">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'bubbel-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'bubbel-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.bp-stage'), board = $('.bp-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.bp-say'), voice = $('.bp-voice');
    const mute = $('.bp-mute'), undoBtn = $('.bp-undo'), emptyBtn = $('.bp-empty'), hintBtn = $('.bp-hint');
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0, pip = null;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const status = () => {
      const { s, L } = G, left = count(s.f);
      if (!s.shots) return 'Wijs aan waar de bubbel heen moet en laat los. Drie van dezelfde kleur knappen!';
      if (s.came < L.most && s.dry === L.push - 1) return 'Pas op: nog één misser en er komt een rij bij!';
      return `Nog ${left} ${left === 1 ? 'bubbel' : 'bubbels'}`;
    };

    // ---- painting ----------------------------------------------------------------------------------
    // Everything in bubbles: the field is W wide and HEIGHT high.
    async function pipPicture() {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="352" height="320" viewBox="-44 -40 88 80">${PIP_SVG}</svg>`);
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 352; c.height = 320;
      c.getContext('2d').drawImage(img, 0, 0);
      return c;
    }
    // Every colour has a picture of its own as well, so that nobody has to tell them apart by colour alone.
    const star = (c, n, r1, r2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
    const SIGN = [null,
      (c) => { c.beginPath(); c.moveTo(0, 0.2); c.bezierCurveTo(-0.34, -0.04, -0.18, -0.26, 0, -0.1); c.bezierCurveTo(0.18, -0.26, 0.34, -0.04, 0, 0.2); },
      (c) => { c.beginPath(); c.moveTo(0, -0.23); c.bezierCurveTo(0.06, -0.1, 0.17, 0, 0.17, 0.08); c.arc(0, 0.07, 0.17, 0, Math.PI); c.bezierCurveTo(-0.17, 0, -0.06, -0.1, 0, -0.23); },
      (c) => star(c, 5, 0.23, 0.1),
      (c) => { c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; c.moveTo(Math.cos(a) * 0.115 + 0.105, Math.sin(a) * 0.115); c.arc(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0.105, 0, 7); } },
      (c) => { c.beginPath(); c.arc(0, 0, 0.2, 0.6, 5.2); c.arc(0.1, -0.05, 0.155, 4.6, 0.9, true); c.closePath(); },
      (c) => star(c, 4, 0.24, 0.13),
    ];
    const sprites = [];
    function makeSprites(px) {
      const size = Math.ceil(px * 1.04);
      if (sprites.size === size) return;
      sprites.size = size;
      for (let k = 1; k <= RAINBOW; k++) {
        const s = sprites[k] = document.createElement('canvas'), c = s.getContext('2d');
        s.width = s.height = size;
        c.scale(size, size); c.translate(0.5, 0.5);
        const g = c.createRadialGradient(-0.14, -0.18, 0.04, 0, 0, 0.5);
        if (k === RAINBOW) {
          c.save(); c.beginPath(); c.arc(0, 0, 0.45, 0, 7); c.clip();
          HUE.slice(1).forEach((h, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.5, i * Math.PI / 3, (i + 1) * Math.PI / 3 + 0.02); c.closePath(); c.fillStyle = h[1]; c.fill(); });
          c.restore(); c.beginPath(); c.arc(0, 0, 0.16, 0, 7); c.fillStyle = '#fff'; c.fill();
        } else {
          g.addColorStop(0, HUE[k][0]); g.addColorStop(0.55, HUE[k][1]); g.addColorStop(1, HUE[k][2]);
          c.beginPath(); c.arc(0, 0, 0.45, 0, 7); c.fillStyle = g; c.fill();
          SIGN[k](c); c.fillStyle = 'rgba(255, 255, 255, .88)'; c.fill();
        }
        c.beginPath(); c.arc(0, 0, 0.455, 0, 7); c.lineWidth = 0.045; c.strokeStyle = k === RAINBOW ? INK : HUE[k][3]; c.stroke();
        c.beginPath(); c.ellipse(-0.17, -0.25, 0.13, 0.07, -0.6, 0, 7); c.fillStyle = 'rgba(255, 255, 255, .75)'; c.fill();
      }
    }
    const bubble = (k, x, y, size = 1, alpha = 1) => { if (alpha < 1) ctx.globalAlpha = Math.max(0, alpha); ctx.drawImage(sprites[k], x - size * 0.52, y - size * 0.52, size * 1.04, size * 1.04); ctx.globalAlpha = 1; };
    function paintGround() {
      const c = ground.getContext('2d'), [a, b] = G.theme.sky;
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / W;
      c.setTransform(k, 0, 0, k, 0, 0);
      const g = c.createLinearGradient(0, 0, 0, HEIGHT); g.addColorStop(0, a); g.addColorStop(1, b);
      c.fillStyle = g; c.fillRect(0, 0, W, HEIGHT);
      c.fillStyle = 'rgba(255, 255, 255, .13)';
      for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i * 3.7 + G.n) % W, (i * 5.3) % HEIGHT, 0.08 + (i % 4) * 0.07, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(255, 255, 255, .6)'; c.lineWidth = 0.05; c.setLineDash([0.18, 0.18]); c.beginPath(); c.moveTo(0, LINE); c.lineTo(W, LINE); c.stroke(); c.setLineDash([]);
      // the place it is shot from
      c.beginPath(); c.arc(GUN[0], GUN[1], 0.68, 0, 7); c.fillStyle = 'rgba(255, 255, 255, .25)'; c.fill(); c.strokeStyle = 'rgba(255, 255, 255, .7)'; c.lineWidth = 0.05; c.stroke();
    }
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const { s, L } = G, still = o.reduced(), c = ctx, k0 = canvas.width / W;
      let moving = false;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.setTransform(k0, 0, 0, k0, 0, 0);
      const f = G.shot ? G.shot.f : s.f;
      // a new row slides in from above
      let down = 0;
      if (G.slide) { const t = clamp((now - G.slide) / 260, 0, 1); if (t < 1 && !still) { down = -(1 - t) * ROW; moving = true; } else G.slide = 0; }
      const knock = G.knock && !still ? (now - G.knock.t) / 180 : 1; if (knock < 1) moving = true; else G.knock = null;
      f.rows.forEach((row, r) => row.forEach((v, i) => {
        if (!v) return;
        let [x, y] = xy(f, r, i); y += down;
        // What was hit gives way a little.
        if (knock < 1) { const dx = x - G.knock.x, dy = y - G.knock.y, d = Math.hypot(dx, dy); if (d > 0.1 && d < 2.1) { const q = Math.sin(knock * Math.PI) * 0.09 / d; x += dx * q; y += dy * q; } }
        bubble(v, x, y);
      }));
      if (ready()) aimLine();
      // how many misses are left before a row comes
      if (s.came < L.most) for (let i = 0; i < L.push; i++) { c.beginPath(); c.arc(W - 0.35 - i * 0.34, HEIGHT - 0.3, 0.11, 0, 7); c.fillStyle = i < L.push - s.dry ? '#fff' : 'rgba(255, 255, 255, .28)'; c.fill(); }
      // Pip, the next bubble, the one to shoot
      const hop = G.won && !still ? Math.abs(Math.sin(now / 150)) * 0.35 : 0; if (hop) moving = true;
      c.drawImage(pip, 0.15, GUN[1] - 0.95 - hop, 1.75, 1.59);
      if (!G.won) {
        const t = G.dealt && !still ? clamp((now - G.dealt) / 180, 0, 1) : 1; if (t < 1) moving = true;
        bubble(s.next, GUN[0] - 1.75, GUN[1] + 0.3, 0.68 * (G.shot ? 1 : t));
        if (!G.shot) bubble(s.now, GUN[0] - 1.75 * (1 - t), GUN[1] + 0.3 * (1 - t), 0.68 + 0.32 * t);
      }
      if (G.shot) {
        const q = G.shot, gone = still ? Infinity : (now - q.t0) / 1000 * 21;
        let left = gone, i = 1, p = q.path[q.path.length - 1];
        for (; i < q.path.length; i++) { const [x1, y1] = q.path[i - 1], [x2, y2] = q.path[i], d = Math.hypot(x2 - x1, y2 - y1); if (left < d) { p = [x1 + (x2 - x1) * left / d, y1 + (y2 - y1) * left / d]; break; } left -= d; }
        bubble(q.colour, p[0], p[1]);
        moving = true;
        if (i >= q.path.length) { settle(now); if (!G) return; }
      }
      // what pops and what falls
      G.bits = G.bits.filter((b) => {
        const t = (now - b.t0) / 1000;
        if (t < 0) { bubble(b.k, b.x, b.y); return true; }
        if (still) return false;
        if (b.fall) { const y = b.y + t * t * 13 - t * b.up; if (y > HEIGHT + 1) return false; bubble(b.k, b.x + b.side * t, y); return true; }
        if (t > 0.3) return false;
        const e = t / 0.3;
        bubble(b.k, b.x, b.y, 1 + e * 0.45, 1 - e * 1.6);
        c.fillStyle = HUE[b.k][1]; c.globalAlpha = 1 - e;
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + b.x; c.beginPath(); c.arc(b.x + Math.cos(a) * (0.3 + e * 0.6), b.y + Math.sin(a) * (0.3 + e * 0.6), 0.09 * (1 - e) + 0.02, 0, 7); c.fill(); }
        c.globalAlpha = 1;
        return true;
      });
      if (G.bits.length) moving = true;
      // how many went at once
      if (G.word) {
        const t = (now - G.word.t0) / 900;
        if (t < 1) { c.globalAlpha = clamp(2 - t * 2, 0, 1); c.font = `900 ${Math.min(1.3, 0.75 + G.word.n * 0.03)}px system-ui, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 0.16; c.strokeStyle = INK; c.fillStyle = '#fff'; const y = G.word.y - (still ? 0 : t * 0.8); c.strokeText(`${G.word.n}!`, G.word.x, y); c.fillText(`${G.word.n}!`, G.word.x, y); c.globalAlpha = 1; moving = true; } else G.word = null;
      }
      if (moving) draw();
    }
    function aimLine() {
      const { s, L, aim, tip } = G, dir = aim || tip;
      if (!dir) return;
      const c = ctx, r = fly(s.f, dir, L.line);
      if (!r) return;
      c.strokeStyle = tip && !aim ? '#ffe37a' : '#fff'; c.lineWidth = 0.13; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([0.01, 0.36]);
      const path = r.cell ? r.path.slice(0, -1).concat([r.path[r.path.length - 1]]) : r.path;
      c.beginPath(); path.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]);
      if (r.cell) { const [x, y] = path[path.length - 1]; c.beginPath(); c.arc(x, y, 0.43, 0, 7); c.fillStyle = 'rgba(255, 255, 255, .28)'; c.fill(); c.lineWidth = 0.06; c.stroke(); }
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    function layout() {
      if (!G) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      cs = Math.min((w - 6) / W, (h - 6) / HEIGHT, 78);
      board.style.width = `${cs * W}px`;
      board.style.height = `${cs * HEIGHT}px`;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cs * W * dpr); canvas.height = Math.round(cs * HEIGHT * dpr);
      makeSprites(cs * dpr);
      paintGround();
      cancelAnimationFrame(raf);
      paint(performance.now());
    }
    new ResizeObserver(layout).observe(stage);

    // ---- shooting ------------------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won && !G.shot && !G.over;
    function buttons() {
      undoBtn.disabled = !G || G.won;
      emptyBtn.disabled = !G || G.won || !G.s.shots;
      hintBtn.disabled = !G || G.won;
    }
    // Swap the two bubbles. (The first button; it costs nothing.)
    function undo() {
      if (!ready()) return;
      G.s = swap(G.s);
      G.tip = null;
      G.dealt = performance.now();
      sfx('tick');
      save();
      draw();
    }
    function empty() {
      if (!ready() || !G.s.shots) return;
      sfx('whoosh');
      G.s = makeLevel(G.level, G.n);
      G.tip = G.aim = null;
      G.bits = [];
      save();
      buttons();
      draw();
      say(status());
    }
    function hint() {
      if (!ready()) return;
      const a = advise(G.s);
      if (a.swap) { G.s = swap(G.s); G.dealt = performance.now(); }
      G.hints++;
      G.tip = a.dir;
      G.angle = Math.atan2(-a.dir[1], a.dir[0]) * 180 / Math.PI;
      sfx('hint');
      save();
      draw();
      say(`${a.swap ? 'Gewisseld! ' : ''}Schiet langs de gele stippen.`, 3600);
    }
    function shoot(dir) {
      const r = ready() && fly(G.s.f, dir);
      G.aim = null;
      if (!r) { draw(); return; }
      G.tip = null;
      G.shot = { ...r, colour: G.s.now, f: G.s.f, t0: performance.now(), res: land(G.s, r.cell, G.level) };
      sfx('whoosh');
      draw();
    }
    function settle(now) {
      const { res, path, cell, f } = G.shot, [x, y] = path[path.length - 1], n = res.popped.length + res.fell.length;
      G.shot = null;
      G.s = res.s;
      G.dealt = now;
      G.knock = n ? null : { x, y, t: now };
      const far = ([a, b]) => { const [p, q] = xy(f, a, b); return Math.hypot(p - x, q - y); };
      for (const [a, b, k] of res.popped) { const [p, q] = xy(f, a, b); G.bits.push({ k, x: p, y: q, t0: now + Math.min(260, far([a, b]) * 55) }); }
      for (const [a, b, k] of res.fell) { const [p, q] = xy(f, a, b); G.bits.push({ k, x: p, y: q, fall: true, up: 1 + (a * 7 + b * 3) % 3, side: ((a * 5 + b * 11) % 7 - 3) * 0.35, t0: now + 160 }); }
      if (n) {
        sfx('plons');
        sfx('combo', Math.min(8, Math.max(2, Math.round(n / 2))));
        buzz('find');
        if (n >= 5) G.word = { n, x: clamp(x, 1, W - 1), y: Math.max(1.4, y), t0: now };
      } else sfx('pin');
      if (res.row) { G.slide = now; sfx('clunk'); }
      buttons();
      if (res.done) { out(); return; }
      save();
      if (res.full) { G.over = true; const mine = token; later(() => { if (mine === token) tooFull(); }, 600); return; }
      if (G.s.next === RAINBOW && n >= 10) say('Wauw! Je krijgt een regenboogbubbel. Die past overal bij!', 3600); else say(status());
    }
    // The bubbles came past the line: room can be made, that costs a star. Nobody has to begin again.
    function tooFull() {
      win.innerHTML = `
        <div class="win-card">
          <p class="win-scene">Bubblepop · ${NAMES[G.level]} · level ${G.n}</p>
          <h2 id="bubbel-win-title">Oei, te vol!</h2>
          <p class="bp-verdict">De bubbels zijn over de streep. Pip kan ruimte maken, dan speel je gewoon door. Dat kost wel een ster.</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-room>${ico('play')}<span>Maak ruimte</span></button>
            <button class="btn big" type="button" data-again>Opnieuw</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (s, f) => $(s, win).addEventListener('click', () => { sfx('click'); f(); });
      on('[data-room]', () => {
        const was = G.s.f;
        lower();
        G.s = relief(G.s);
        G.over = false;
        G.hints++;
        const now = performance.now();
        was.rows.forEach((row, r) => row.forEach((k, i) => { if (k && !G.s.f.rows[r]?.[i]) { const [x, y] = xy(was, r, i); G.bits.push({ k, x, y, fall: true, up: 2, side: (i - 4) * 0.3, t0: now + i * 25 }); } }));
        sfx('plons');
        save();
        say(status());
        draw();
        board.focus({ preventScroll: true });
      });
      on('[data-again]', () => { store.set(`bubbel:save:${G.level}`, null); start(G.level, G.n); });
      on('[data-home]', () => openHome());
      win.hidden = false;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;
      sfx('miss');
      $('[data-room]', win).focus({ preventScroll: true });
    }
    function save() {
      if (!G || G.won) return;
      store.set(`bubbel:save:${G.level}`, G.s.shots || G.hints ? { v: 1, n: G.n, moves: G.s, hints: G.hints, when: Date.now() } : null);
    }

    // ---- out -----------------------------------------------------------------------------------------
    function out() {
      G.won = true;
      G.aim = G.tip = null;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      const was = pr.best[n] || 0;
      pr.best[n] = was ? Math.min(was, G.s.shots) : G.s.shots;
      G.was = was;
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`bubbel:prog:${level}`, pr);
      store.set(`bubbel:save:${level}`, null);
      store.set('bubbel:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['bubbel', full && level === 'moeilijk' && 'bubbelster', full && level === 'meester' && 'bubbelmeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('Alles weg!');
      sfx('lock');
      buzz('find');
      draw();
      later(() => { if (mine === token) result(); }, o.reduced() ? 400 : 1500);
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
      const { level, n, hints, stars, was } = G, did = G.s.shots;
      const fresh = themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const verdict = `In ${did} ${did === 1 ? 'schot' : 'schoten'}${hints ? `, met ${hints} keer hulp` : ''}. ${was ? did < was ? `Een nieuw record! Het was ${was}.` : `Je record is ${was}.` : G.s.big >= 8 ? `Grootste klapper: ${G.s.big} bubbels!` : 'Kan het de volgende keer in minder?'}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Bubblepop · ${NAMES[level]} · level ${n}</p>
          <h2 id="bubbel-win-title">Alles is geknapt!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="bp-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgend level</span></button>
            <button class="btn big" type="button" data-again>Nog een keer</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (s, f) => $(s, win).addEventListener('click', () => { sfx('click'); f(); });
      on('[data-next]', () => start(level, Math.min(MAX_N, n + 1)));
      on('[data-again]', () => start(level, n));
      on('[data-home]', () => openHome());
      cancelAnimationFrame(raf);                                               // Pip's cheering stops under the dialog
      raf = 0;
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

    // ---- a level ----------------------------------------------------------------------------------------
    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(sayTimer);
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      canvas.width = canvas.height = ground.width = ground.height = 0;
      play.classList.remove('ready');
      document.title = 'Verborgen Voorwerpen';
    }
    async function start(level, n) {
      clear();
      const mine = token, kept = saved(level), theme = themeOf(n), was = kept?.n === n ? restore(kept.moves) : null, s = was || makeLevel(level, n);
      store.set('bubbel:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, L: RULES[level], theme, s, hints: was ? kept.hints : 0, aim: null, angle: 90, tip: null, shot: null, bits: [], word: null, slide: 0, knock: null, dealt: 0, over: false, ready: false, won: false, readyAt: performance.now() + 250 };
      play.dataset.theme = theme.id;
      $('.bp-name b').textContent = `Level ${n}`;
      $('.bp-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Bubblepop · Verborgen Voorwerpen';
      music.mood(theme.mood);
      sfx('whoosh');
      try {
        pip ||= await pipPicture();
        if (mine !== token) return;
        G.ready = true;
        layout();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
        if (fails(G.s)) { G.over = true; tooFull(); }
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('Het level kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="bp-level"]')) r.checked = r.value === level;
      $('.bp-which b', home).textContent = `Level ${n}`;
      $('.bp-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.bp-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.bp-prev', home).disabled = n <= 1;
      $('.bp-next', home).disabled = n >= pr.top;
      $('.bp-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="bp-level"]:checked', home).value;
      store.set('bubbel:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('bubbel:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.bp-prev', home).addEventListener('click', () => step(-1));
    $('.bp-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.bp-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.bp-back').addEventListener('click', () => { sfx('click'); openHome(); });
    undoBtn.addEventListener('click', undo);
    emptyBtn.addEventListener('click', empty);
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });


    // ---- fingers, mouse ------------------------------------------------------------------------------
    // Pointing aims, letting go shoots. Letting go down by the gun does nothing, so that a shot can be taken back; a tap on
    // the bubbles down there swaps them.
    let held = null;
    const place = (e) => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / cs, (e.clientY - r.top) / cs]; };
    function point(e) {
      const [x, y] = place(e), dx = x - GUN[0], dy = y - GUN[1];
      if (y > GUN[1] - 0.8) { G.aim = null; return; }
      const a = clamp(Math.atan2(-dy, dx) * 180 / Math.PI, 8, 172);
      G.angle = a;
      G.aim = aimed(a);
    }
    const aimed = (a) => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
    stage.addEventListener('pointerdown', (e) => {
      if (!ready() || held !== null || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const [x, y] = place(e);
      if (y > GUN[1] - 0.8) { if (Math.abs(x - GUN[0] + 0.7) < 2) undo(); return; }
      held = e.pointerId;
      try { stage.setPointerCapture(held); } catch { /* gone already */ }
      point(e);
      draw();
    });
    stage.addEventListener('pointermove', (e) => {
      if (!ready()) return;
      if (e.pointerId !== held && !(held === null && e.pointerType === 'mouse')) return;   // a mouse shows the line without a button too
      point(e);
      draw();
    });
    function letGo(e, cancelled) {
      if (e.pointerId !== held) return;
      held = null;
      if (!ready()) return;
      const dir = G.aim;
      if (cancelled || !dir) { G.aim = null; draw(); return; }
      shoot(dir);
    }
    stage.addEventListener('pointerup', (e) => letGo(e, false));
    for (const t of ['pointercancel', 'lostpointercapture']) stage.addEventListener(t, (e) => letGo(e, true));
    stage.addEventListener('pointerleave', () => { if (held === null && G?.aim) { G.aim = null; draw(); } });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    const COLOUR = ['', 'rood', 'blauw', 'geel', 'groen', 'paars', 'oranje', 'regenboog'];
    function tell() {
      const r = fly(G.s.f, aimed(G.angle)), v = r && around(G.s.f, ...r.cell).map(([a, b]) => G.s.f.rows[a]?.[b]).filter(Boolean);
      voice.textContent = `${COLOUR[G.s.now]}, komt naast ${v?.length ? [...new Set(v)].map((k) => `${v.filter((q) => q === k).length} ${COLOUR[k]}`).join(', ') : 'niets'}`;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey || e.metaKey || e.ctrlKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready() || held !== null) return;
      if (e.key === 'h' || e.key === 'H') { handled(); hint(); return; }
      if (e.key === 'ArrowDown') { handled(); undo(); tell(); return; }
      if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') && document.activeElement === board) { handled(); if (!e.repeat) shoot(aimed(G.angle)); return; }
      const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
      if (!d) return;
      handled();
      G.angle = clamp(G.angle + d * (e.shiftKey ? 5 : 1.5), 8, 172);
      G.aim = aimed(G.angle);
      draw(); tell();
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to where it was, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, level ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
