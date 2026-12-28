// "Kleuren gieten": pour from tube to tube until every tube holds one colour. A mini game (see CONTRACT.md, round 5): a
// setup screen (level and number), the tubes, the result. The rules are in puzzle-gieten-data.js, the drawings are below.
//
//   vv:gieten:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:gieten:prog:<level>  = { top, stars: { n: 1|2|3 }, best: { n: pours } }     opened and finished
//   vv:gieten:save:<level>  = { v: 1, n, moves: { list, hid } (see restore()), hints, when }

import { FULL, EXTRA, LEVELS, MAX_N, run, whole, done, pour, moves, solve, makeLevel, darkness, restore } from './puzzle-gieten-data.js';

const INK = '#2a2036';
// what it is called, the colour, darker for the sign and the edge
const HUE = {
  a: ['rood', '#ef4d4d', '#a3202e'], b: ['blauw', '#3f8fe8', '#14488f'], c: ['geel', '#ffd23c', '#a87400'], d: ['groen', '#4fb54a', '#1d6127'],
  e: ['paars', '#9a5bd6', '#4d2280'], f: ['oranje', '#f7892b', '#94440a'], g: ['roze', '#ff9ccb', '#b03c78'], h: ['lichtblauw', '#7fe0ee', '#157a8c'],
  i: ['bruin', '#a06b43', '#4f2d14'], j: ['wit', '#f4f1ea', '#8a8478'],
};
const THEMES = [
  { id: 'lab', name: 'Het toverlab', mood: 'ruimteschip', sky: ['#4a3f86', '#2a2358'] },
  { id: 'ijs', name: 'De ijssalon', mood: 'kermis', sky: ['#c46f96', '#8d4470'] },
  { id: 'kas', name: 'In de kas', mood: 'kas', sky: ['#3d8a72', '#1d5247'] },
  { id: 'strand', name: 'Het strandtentje', mood: 'strand', sky: ['#3b86b5', '#1f5580'] },
  { id: 'zee', name: 'Onder water', mood: 'koraalrif', sky: ['#2f62b0', '#173a78'] },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.400" stroke-linejoin="round"><path d="M6 8v28a5.500 5.500 0 0 0 11 0V8z" fill="#fffaf0"/><path d="M6 27h11v9a5.500 5.500 0 0 1-11 0z" fill="#ef4d4d"/><path d="M6 18h11v9H6z" fill="#ffd23c"/><path d="M18.500 8v28a5.500 5.500 0 0 0 11 0V8z" fill="#fffaf0"/><path d="M18.500 23h11v13a5.500 5.500 0 0 1-11 0z" fill="#3f8fe8"/><path d="M31 8v28a5.500 5.500 0 0 0 11 0V8z" fill="#fffaf0"/><path d="M31 30h11v6a5.500 5.500 0 0 1-11 0z" fill="#4fb54a"/><path d="M31 18h11v12H31z" fill="#ef4d4d"/></g><path d="M4.500 8h14M17 8h14M29.500 8h14" stroke="#3b2a20" stroke-width="3" stroke-linecap="round"/></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '3 tot 5 kleuren', normaal: '5 tot 7 kleuren', moeilijk: '8 tot 10 kleuren', meester: 'verborgen kleuren' };

export const info = {
  id: 'gieten',
  title: 'Kleuren gieten',
  tagline: 'Giet tot elke buis één kleur heeft.',
  icon: ICON,
};

export const medals = [
  { id: 'gieten', name: 'Goed gemikt', how: 'Los een level van Kleuren gieten op.', icon: 'check' },
  { id: 'gietenster', name: 'Kleurenmenger', how: 'Haal 3 sterren in 5 levels van Kleuren gieten bij Moeilijk.', icon: 'star' },
  { id: 'gietenmeester', name: 'Gietmeester', how: 'Haal 3 sterren in 5 levels van Kleuren gieten bij Meester.', icon: 'star' },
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
    const v = store.get(`gieten:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    const best = {};
    if (v?.best && typeof v.best === 'object') for (const [k, b] of Object.entries(v.best)) if (int(+k, 1, MAX_N) && int(b, 1, 9999)) best[+k] = b;
    return { top, stars, best };
  }
  function setup() {
    const v = store.get('gieten:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`gieten:save:${level}`, null);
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
    home.id = 'gieten';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'gieten-title');
    home.innerHTML = `
      <div class="menu-inner page-inner gt-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="gieten-title" tabindex="-1">Kleuren gieten</h1>
            <p class="page-sub">Giet tot er in elke buis nog maar één kleur zit.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="gt-panel">
          <fieldset class="gt-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="gt-level" value="${l}"><span class="gt-tile"><span class="gt-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="gt-pick" role="group" aria-label="Welk level">
            <button class="btn gt-prev" type="button" aria-label="Vorig level">${ico('back')}</button>
            <div class="gt-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn gt-next" type="button" aria-label="Volgend level">${ico('back')}</button>
          </div>
          <button class="btn primary big gt-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the tubes --------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'gieten-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Kleuren gieten');
    play.innerHTML = `
      <header class="gt-top">
        <button class="glass-btn gt-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass gt-name"><b></b><small></small></div>
        <button class="glass-btn gt-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="gt-say" role="status" aria-live="polite"></p>
      <div class="gt-stage"><div class="gt-board" role="application" tabindex="0" aria-label="De buizen. Met de pijltjes kies je een buis, met Enter pak je hem op en giet je hem leeg."><canvas aria-hidden="true"></canvas></div></div>
      <span class="gt-voice" aria-live="assertive"></span>
      <footer class="gt-foot">
        <button class="btn gt-undo" type="button" aria-label="Laatste keer gieten terugnemen">${ico('redo')}<span>Terug</span></button>
        <button class="btn gt-empty" type="button" aria-label="Opnieuw beginnen">${ico('close')}<span>Opnieuw</span></button>
        <button class="btn gt-hint" type="button" aria-label="Hint: een goede volgende stap">${ico('bulb')}<span>Hint</span></button>
        <button class="btn gt-more" type="button" aria-label="Extra lege buis">${ico('plus')}<span>Buis</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'gieten-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'gieten-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.gt-stage'), board = $('.gt-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.gt-say'), voice = $('.gt-voice');
    const mute = $('.gt-mute'), undoBtn = $('.gt-undo'), emptyBtn = $('.gt-empty'), hintBtn = $('.gt-hint'), moreBtn = $('.gt-more');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const stuck = () => G && !G.won && !moves(G.t).length;
    const status = () => {
      const left = G.t.filter((s) => s && !whole(s)).length;
      if (stuck()) return `Je zit vast. Tik op Terug${G.extra < EXTRA ? ', of pak een extra buis' : ''}.`;
      if (G.sel !== null) return 'Tik nu op de buis waar het in moet.';
      if (!G.list.length) return RULES_TEXT[G.level] || 'Tik op een buis en dan op een andere. Alleen dezelfde kleuren mogen op elkaar!';
      return `Nog ${left} ${left === 1 ? 'buis' : 'buizen'} te sorteren`;
    };
    const RULES_TEXT = { meester: 'Je ziet alleen de bovenste kleur. Giet weg wat erop zit, dan zie je wat eronder zit!' };

    // ---- painting ----------------------------------------------------------------------------------
    // Everything in tubes: one is WIDE wide and TALL high; every tube has a cell of CW by CH.
    const WIDE = 1, TALL = 3.9, LAYER = 0.86, CW = 1.42, CH = 5.05, HEAD = 0.75;
    // Every colour has a sign of its own as well, so that nobody has to tell them apart by colour alone.
    const star = (c, n, r1, r2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
    const SIGN = {
      a: (c) => { c.beginPath(); c.moveTo(0, 0.2); c.bezierCurveTo(-0.34, -0.04, -0.18, -0.26, 0, -0.1); c.bezierCurveTo(0.18, -0.26, 0.34, -0.04, 0, 0.2); },
      b: (c) => { c.beginPath(); c.moveTo(0, -0.23); c.bezierCurveTo(0.06, -0.1, 0.17, 0, 0.17, 0.08); c.arc(0, 0.07, 0.17, 0, Math.PI); c.bezierCurveTo(-0.17, 0, -0.06, -0.1, 0, -0.23); },
      c: (c) => star(c, 5, 0.23, 0.1),
      d: (c) => { c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; c.moveTo(Math.cos(a) * 0.115 + 0.105, Math.sin(a) * 0.115); c.arc(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0.105, 0, 7); } },
      e: (c) => { c.beginPath(); c.arc(0, 0, 0.2, 0.6, 5.2); c.arc(0.1, -0.05, 0.155, 4.6, 0.9, true); c.closePath(); },
      f: (c) => star(c, 4, 0.24, 0.08),
      g: (c) => { c.beginPath(); c.arc(0, 0, 0.2, 0, 7); c.moveTo(0.1, 0); c.arc(0, 0, 0.1, 0, 7, true); },
      h: (c) => { c.beginPath(); c.moveTo(0, -0.2); c.lineTo(0.22, 0.17); c.lineTo(-0.22, 0.17); c.closePath(); },
      i: (c) => { c.beginPath(); c.rect(-0.16, -0.16, 0.32, 0.32); },
      j: (c) => { c.beginPath(); c.rect(-0.07, -0.21, 0.14, 0.42); c.rect(-0.21, -0.07, 0.42, 0.14); },
    };
    // Where tube i stands: the middle of its bottom.
    const spot = (i) => {
      const { cols, rows, t } = G, r = Math.floor(i / cols), last = r === rows - 1 ? t.length - r * cols : cols;
      return [(cols - last) * CW / 2 + (i % cols + 0.5) * CW, HEAD + r * CH + TALL];
    };
    function shape(c, grow = 0) {
      const w = WIDE / 2 - 0.06 + grow, r = w;
      c.beginPath(); c.moveTo(-w, -TALL - 0.1); c.lineTo(-w, -r); c.arc(0, -r, r, Math.PI, 0, true); c.lineTo(w, -TALL - 0.1);
    }
    // A tube at the origin, tilted by `a`. `fill`: [[colour, from, to, dark]] with heights in layers.
    function tube(fill, a, x) {
      const c = ctx, lean = Math.tan(clamp(a, -1.05, 1.05)) * WIDE / 2;
      c.save(); shape(c); c.closePath(); c.fillStyle = 'rgba(255, 255, 255, .16)'; c.fill(); c.clip();
      const y = (h) => -(h * LAYER) - (h ? 0.1 : -0.2);
      for (const [k, from, to, dark] of fill) {
        if (to <= from) continue;
        // The top of a liquid stays level, however the tube leans.
        c.beginPath(); c.moveTo(-0.6, from ? y(from) + lean : 0.3); c.lineTo(-0.6, y(to) + lean); c.lineTo(0.6, y(to) - lean); c.lineTo(0.6, from ? y(from) - lean : 0.3); c.closePath();
        c.fillStyle = dark ? '#5d5870' : HUE[k][1]; c.fill();
        c.strokeStyle = c.fillStyle; c.lineWidth = 0.02; c.stroke();
      }
      for (const [k, from, to, dark] of fill) for (let h = Math.floor(from); h < to; h++) {
        const top = Math.min(h + 1, to); if (top - h < 0.7) continue;
        c.save(); c.translate(0, (y(h) + y(h + 1)) / 2 - (h ? 0 : 0.06)); c.rotate(-a);
        if (dark) { c.font = '900 .52px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255, 255, 255, .8)'; c.fillText('?', 0, 0.03); } else { SIGN[k](c); c.globalAlpha = 0.55; c.fillStyle = HUE[k][2]; c.fill(); }
        c.restore();
      }
      const e = fill[fill.length - 1];
      if (e && e[2] > e[1]) { c.beginPath(); c.moveTo(-0.6, y(e[2]) + lean); c.lineTo(0.6, y(e[2]) - lean); c.strokeStyle = 'rgba(255, 255, 255, .55)'; c.lineWidth = 0.07; c.stroke(); }
      c.restore();
      c.beginPath(); c.moveTo(-0.27, -TALL + 0.35); c.lineTo(-0.27, -0.75); c.lineCap = 'round'; c.lineWidth = 0.1; c.strokeStyle = 'rgba(255, 255, 255, .4)'; c.stroke();
      shape(c); c.lineWidth = 0.09; c.strokeStyle = x || '#fff'; c.stroke();
      c.beginPath(); c.moveTo(-0.52, -TALL - 0.1); c.lineTo(0.52, -TALL - 0.1); c.lineWidth = 0.15; c.stroke();
    }
    const layers = (s, hid = 0) => [...s].map((k, h) => [k, h, h + 1, h < hid]);
    function cork(size) {
      const c = ctx; c.save(); c.translate(0, -TALL - 0.16 - (1 - size) * 0.9); c.globalAlpha = clamp(size * 2, 0, 1);
      c.beginPath(); c.roundRect(-0.36, -0.3, 0.72, 0.52, 0.1); c.fillStyle = '#d9a066'; c.fill(); c.lineWidth = 0.07; c.strokeStyle = '#7a4b22'; c.stroke();
      c.beginPath(); c.arc(-0.12, -0.08, 0.05, 0, 7); c.arc(0.15, 0.05, 0.04, 0, 7); c.fillStyle = '#a86f3a'; c.fill(); c.restore();
    }
    const ease = (t) => t * t * (3 - 2 * t);
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const c = ctx, still = o.reduced(), k0 = canvas.width / cw;
      let moving = false;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(k0, 0, 0, k0, left * k0, up * k0);
      let q = G.act, e = 0;
      if (q) { e = still ? 1 : (now - q.t0) / q.ms; if (e >= 1) { q = G.act = null; arrived(now); if (!G) return; } else moving = true; }
      const flow = q ? ease(clamp((e - 0.3) / 0.45, 0, 1)) * q.k : 0;
      G.t.forEach((s, i) => {
        if (q && i === q.a) return;
        const [x, y] = spot(i), sel = G.sel === i, tip = G.tip?.[1] === i, wrong = G.no?.i === i ? (now - G.no.t0) / 350 : 1;
        // Up when it is chosen, quickly but not at once.
        const goal = sel ? 1 : 0; let l = G.lift[i] ?? 0;
        if (l !== goal) { l = still ? goal : clamp(l + Math.sign(goal - l) * 0.16, 0, 1); G.lift[i] = l; if (l !== goal) moving = true; }
        c.save(); c.translate(x, y - ease(l) * 0.42);
        if (wrong < 1 && !still) { moving = true; c.translate(Math.sin(wrong * Math.PI * 5) * 0.09 * (1 - wrong), 0); }
        const at = q && i === q.b;
        const fill = at ? [...layers(q.to, G.hid[i]), [q.colour, q.to.length, q.to.length + flow, false]] : layers(s, G.hid[i]);
        const cursor = G.keys && G.cur === i;
        if (sel || tip || cursor) { shape(c, 0.13); c.closePath(); c.lineWidth = 0.09; c.strokeStyle = tip || sel ? '#ffe37a' : '#fff'; c.setLineDash(cursor && !sel && !tip ? [0.15, 0.15] : []); c.stroke(); c.setLineDash([]); }
        tube(fill, 0, tip || sel ? '#ffe37a' : '#fff');
        if (tip) { const b = still ? 0 : Math.sin(now / 180) * 0.09; if (!still) moving = true; c.beginPath(); c.moveTo(-0.24, -TALL - 0.72 + b); c.lineTo(0.24, -TALL - 0.72 + b); c.lineTo(0, -TALL - 0.36 + b); c.closePath(); c.fillStyle = '#ffe37a'; c.fill(); }
        if (whole(s) && !at) { const g = G.shut[i], p = !g || still ? 1 : clamp((now - g) / 220, 0, 1); if (p < 1) moving = true; cork(ease(p)); }
        c.restore();
      });
      if (q) {
        // The tube that pours turns about its lip, which hangs over the other one.
        const [x1, y1] = spot(q.a), [x2, y2] = spot(q.b), d = q.dir, w = WIDE / 2 - 0.06, p = ease(e < 0.3 ? e / 0.3 : e > 0.78 ? (1 - e) / 0.22 : 1);
        const x = x1 + d * w + (x2 - d * 0.1 - x1 - d * w) * p, y = y1 - TALL - 0.42 * (e < 0.3 ? 1 : p) + (y2 - 0.5 - (y1 - 0.42)) * p, a = d * p * (0.95 + flow / FULL * 0.45);
        const k = q.from[q.from.length - 1], keep = q.from.slice(0, -q.k);
        if (flow > 0 && flow < q.k) { c.beginPath(); c.moveTo(x, y - 0.02); c.lineTo(x2 - d * 0.02, y2 - (q.to.length + flow) * LAYER); c.lineWidth = 0.17; c.lineCap = 'round'; c.strokeStyle = HUE[k][1]; c.stroke(); }
        c.save(); c.translate(x, y); c.rotate(a); c.translate(-d * w, TALL);
        tube([...layers(keep, G.hid[q.a] === undefined ? 0 : q.hid), [k, keep.length, q.from.length - flow, false]], a);
        c.restore();
      }
      // a tube is ready: stars fly off
      G.bits = G.bits.filter((b) => {
        const t = (now - b.t0) / 700; if (t >= 1 || still) return false; moving = true;
        c.save(); c.translate(b.x + b.dx * t, b.y + b.dy * t + t * t * 1.4); c.rotate(t * 4); c.scale(1 - t * 0.6, 1 - t * 0.6); c.globalAlpha = 1 - t; star(c, 5, 0.2, 0.09); c.fillStyle = b.c; c.fill(); c.restore();
        return true;
      });
      if (moving) draw();
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    let cw = 1, left = 0, up = 0;                                              // how many tubes wide the canvas is, where the first one starts
    function layout() {
      if (!G) return;
      const w = stage.clientWidth, h = stage.clientHeight, n = G.t.length;
      if (!w || !h) return;
      // As many rows as gives the biggest tubes.
      let best = 0;
      for (let rows = 1; rows <= 4; rows++) {
        const cols = Math.ceil(n / rows), size = Math.min((w - 4) / (cols * CW), (h - 4) / (rows * CH + HEAD - 0.6), 92);
        if (size > best * 1.02) { best = size; G.rows = Math.ceil(n / cols); G.cols = cols; }
      }
      cs = best; cw = w / cs;
      left = (cw - G.cols * CW) / 2; up = Math.max(0, (h / cs - (G.rows * CH + HEAD - 0.6)) / 2);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      cancelAnimationFrame(raf);
      paint(performance.now());
    }
    new ResizeObserver(layout).observe(stage);

    // ---- pouring ------------------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won;
    function buttons() {
      undoBtn.disabled = !G || G.won || !G.list.length;
      emptyBtn.disabled = !G || G.won || !G.list.length;
      hintBtn.disabled = !G || G.won;
      moreBtn.disabled = !G || G.won || G.extra >= EXTRA;
      undoBtn.classList.toggle('wait', !!stuck());
      moreBtn.classList.toggle('wait', !!stuck() && G.extra < EXTRA);
    }
    // What is on top can be seen, and stays known.
    const look = () => { G.hid = G.t.map((s, i) => Math.min(G.hid[i] ?? 0, Math.max(0, s.length - run(s)))); };
    // Somebody quick need not wait for the pouring: the next touch ends it.
    function hurry() { if (G?.act) { G.act = null; arrived(performance.now()); } }
    function tap(i) {
      if (!ready()) return;
      hurry();
      if (!ready()) return;
      const { t, sel } = G;
      if (sel === null) {
        if (!t[i] || whole(t[i])) { refuse(i); return; }
        if (G.tip && G.tip[0] !== i) G.tip = null;
        G.sel = i; sfx('tick');
      } else if (sel === i) { G.sel = null; G.tip = null; sfx('tick'); } else {
        const next = pour(t, sel, i);
        if (next) { go(sel, i, next); return; }
        // Not there: then this is the one to pour from.
        if (t[i] && !whole(t[i])) { G.sel = i; G.tip = null; }
        refuse(i);
      }
      say(status());
      draw();
    }
    function refuse(i) { G.no = { i, t0: performance.now() }; sfx('miss'); draw(); }
    function go(a, b, next) {
      const { t } = G, now = performance.now(), k = next[b].length - t[b].length, x1 = spot(a)[0], x2 = spot(b)[0], mid = G.cols * CW / 2;
      const dir = Math.abs(x1 - x2) < 0.1 ? (x2 > mid ? 1 : -1) : x1 < x2 ? 1 : -1;
      G.act = { a, b, k, dir, from: t[a], to: t[b], hid: G.hid[a], colour: t[a][t[a].length - 1], t0: now, ms: 620 + k * 90 };
      G.plan = G.plan && G.plan[0]?.[0] === a && G.plan[0][1] === b ? G.plan.slice(1) : null;
      G.past.push(t); G.list.push([a, b]); G.t = next;
      G.sel = null; G.tip = null; G.lift[a] = 0;
      sfx('whoosh');
      buttons();
      G.won = done(next);
      if (!G.won) { const was = G.hid; look(); save(); G.hid = was; say(status()); }
      draw();
    }
    // The liquid is in: what comes to light, is a tube ready, is everything.
    function arrived(now) {
      const [, b] = G.list[G.list.length - 1];
      look();
      G.lift = {};
      if (whole(G.t[b])) {
        G.shut[b] = now;
        const [x, y] = spot(b), c = HUE[G.t[b][0]][1];
        for (let i = 0; i < 10; i++) G.bits.push({ x, y: y - TALL, dx: Math.cos(i * 0.63) * 1.7, dy: Math.sin(i * 0.63) * 1.5 - 0.6, c: i % 2 ? '#ffe37a' : c, t0: now });
        sfx('combo', Math.min(8, 1 + G.t.filter(whole).length)); buzz('find');
      } else sfx('plons');
      draw();
      if (G.won) out(); else if (stuck()) sfx('miss');
    }
    function undo() {
      if (!ready() || !G.list.length) return;
      hurry();
      if (G.past[G.past.length - 1].length < G.t.length) G.extra--;
      G.t = G.past.pop(); G.list.pop();
      G.sel = G.tip = G.plan = null; G.shut = {}; G.lift = {};
      G.hid.length = G.t.length;
      sfx('tick');
      after(true);
    }
    function empty() {
      if (!ready() || !G.list.length) return;
      hurry();
      sfx('whoosh');
      G.t = G.past[0]; G.past = []; G.list = []; G.extra = 0;
      G.sel = G.tip = G.plan = null; G.shut = {}; G.lift = {};
      G.hid.length = G.t.length;
      after(true);
    }
    function after(again) { G.cur = Math.min(G.cur, G.t.length - 1); save(); buttons(); say(status()); if (again) layout(); else draw(); }
    // One more empty tube. That costs a star, like a hint.
    function more() {
      if (!ready() || G.extra >= EXTRA) return;
      hurry();
      G.past.push(G.t); G.list.push([]); G.t = G.t.concat(''); G.hid.push(0);
      G.extra++; G.hints++;
      G.sel = G.tip = G.plan = null;
      sfx('pin');
      after(true);
      say('Een extra lege buis! Dat kost wel een ster.', 3200);
    }
    function hint() {
      if (!ready()) return;
      hurry();
      if (!G.plan?.length) G.plan = solve(G.t);
      if (!G.plan) { sfx('miss'); say(`Zo kom je er niet meer uit. Tik een paar keer op Terug${G.extra < EXTRA ? ', of pak een extra buis' : ''}.`, 4500); undoBtn.classList.add('wait'); return; }
      if (!G.tip) G.hints++;                                                  // asking twice for the same is free
      G.tip = G.plan[0];
      G.sel = G.tip[0];
      sfx('hint');
      save();
      draw();
      say('Giet de opgetilde buis in de buis met het pijltje.', 4000);
      if (G.keys) G.cur = G.tip[1];
    }
    function save() {
      if (!G || G.won) return;
      store.set(`gieten:save:${G.level}`, G.list.length || G.hints ? { v: 1, n: G.n, moves: { list: G.list, hid: G.hid }, hints: G.hints, when: Date.now() } : null);
    }

    // ---- out -----------------------------------------------------------------------------------------
    const count = () => G.list.filter((m) => m.length).length;
    function out() {
      G.won = true;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      const was = pr.best[n] || 0, did = count();
      pr.best[n] = was ? Math.min(was, did) : did;
      G.was = was;
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`gieten:prog:${level}`, pr);
      store.set(`gieten:save:${level}`, null);
      store.set('gieten:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['gieten', full && level === 'moeilijk' && 'gietenster', full && level === 'meester' && 'gietenmeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('Alles zit goed!');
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
      const { level, n, hints, stars, was } = G, did = count();
      const fresh = themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const verdict = `In ${did} keer gieten${hints ? `, met ${hints} keer hulp` : ''}. ${was ? did < was ? `Een nieuw record! Het was ${was}.` : `Je record is ${was}.` : 'Kan het de volgende keer in minder?'}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Kleuren gieten · ${NAMES[level]} · level ${n}</p>
          <h2 id="gieten-win-title">Netjes gesorteerd!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="gt-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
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
      cancelAnimationFrame(raf);                                               // the painting stops under the dialog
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
      canvas.width = canvas.height = 0;
      play.classList.remove('ready');
      document.title = 'Verborgen Voorwerpen';
    }
    function start(level, n) {
      clear();
      const kept = saved(level), theme = themeOf(n), was = kept?.n === n ? restore(level, n, kept.moves) : null, t = was ? was.t : makeLevel(level, n);
      store.set('gieten:setup', { level, n: { ...setup().n, [level]: n } });
      // t: the tubes; hid: how much is dark; sel: the one that is lifted; plan: the rest of the way the hint is following
      G = { level, n, theme, t, past: was ? was.past : [], list: was ? was.list : [], extra: was ? was.extra : 0, hid: was ? was.hid : darkness(level, t), hints: was ? kept.hints : 0, cols: 1, rows: 1, sel: null, tip: null, plan: null, act: null, no: null, cur: 0, keys: false, lift: {}, shut: {}, bits: [], ready: false, won: false, readyAt: performance.now() + 250 };
      play.dataset.theme = theme.id;
      $('.gt-name b').textContent = `Level ${n}`;
      $('.gt-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Kleuren gieten · Verborgen Voorwerpen';
      music.mood(theme.mood);
      sfx('whoosh');
      try {
        G.ready = true;
        layout();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
      } catch (err) {
        console.warn(err);
        openHome('Het level kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="gt-level"]')) r.checked = r.value === level;
      $('.gt-which b', home).textContent = `Level ${n}`;
      $('.gt-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.gt-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.gt-prev', home).disabled = n <= 1;
      $('.gt-next', home).disabled = n >= pr.top;
      $('.gt-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="gt-level"]:checked', home).value;
      store.set('gieten:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('gieten:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.gt-prev', home).addEventListener('click', () => step(-1));
    $('.gt-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.gt-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.gt-back').addEventListener('click', () => { sfx('click'); openHome(); });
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
    moreBtn.addEventListener('click', more);

    // ---- fingers, mouse ------------------------------------------------------------------------------
    // Tap the one and then the other, or drag from the one to the other.
    let held = null;
    function which(e) {
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / cs - left, y = (e.clientY - r.top) / cs - up;
      let best = null, far = 1.1;
      for (let i = 0; i < G.t.length; i++) { const [a, b] = spot(i); if (y < b - TALL - 0.75 || y > b + 0.45) continue; const d = Math.abs(x - a); if (d < far) { far = d; best = i; } }
      return best;
    }
    stage.addEventListener('pointerdown', (e) => {
      if (!ready() || held || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const i = which(e);
      G.keys = false;
      if (i === null) return;
      tap(i);
      held = { id: e.pointerId, i };
      try { stage.setPointerCapture(e.pointerId); } catch { /* gone already */ }
    });
    function letGo(e, cancelled) {
      if (held?.id !== e.pointerId) return;
      const from = held.i;
      held = null;
      if (cancelled || !ready() || G.sel !== from) return;
      const i = which(e);
      if (i !== null && i !== from) tap(i);
    }
    stage.addEventListener('pointerup', (e) => letGo(e, false));
    for (const t of ['pointercancel', 'lostpointercapture']) stage.addEventListener(t, (e) => letGo(e, true));
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    function tell() {
      const i = G.cur, s = G.t[i], hid = G.hid[i] || 0;
      voice.textContent = `Buis ${i + 1}${G.sel === i ? ', gekozen' : ''}: ${!s ? 'leeg' : whole(s) ? `klaar, ${HUE[s[0]][0]}` : 'van boven af ' + [...s].map((k, h) => (h < hid ? 'onbekend' : HUE[k][0])).reverse().join(', ')}`;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey || e.metaKey || e.ctrlKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready()) return;
      if (e.key === 'h' || e.key === 'H') { handled(); hint(); return; }
      if (e.key === 'Backspace') { handled(); undo(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === board) { handled(); if (!e.repeat) { G.keys = true; tap(G.cur); if (ready()) tell(); } return; }
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -G.cols, ArrowDown: G.cols }[e.key];
      if (!d) return;
      handled();
      G.keys = true;
      if (G.cur + d >= 0 && G.cur + d < G.t.length) G.cur += d;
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
