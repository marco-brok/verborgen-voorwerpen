// "Pakhuis": push every crate to a yellow place. Crates can be pushed, never pulled, one at a time; Pip does the
// pushing. A game of its own (see CONTRACT.md, round 5): a setup screen (level and room number), the floor, the
// result. Rules and rooms are in puzzle-pakhuis-data.js, the drawings are below.
//
//   vv:pakhuis:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:pakhuis:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:pakhuis:save:<level>  = { v: 1, n, moves: [[square, step]], hints, when }   the pushes so far, played again on opening
//
// One canvas. What stands still is painted once on a second one.

import { PIP_SVG } from './pip.js';
import { LEVELS, MAX_N, makeRoom, way, push, start as begin, replay, solved, alive, explore, canDo, nextPush } from './puzzle-pakhuis-data.js';

const INK = '#3b2a20';
const THEMES = [
  { id: 'pakhuis', name: 'Het oude pakhuis', mood: 'zolder', floor: ['#f0dcbb', '#ead3ad'], wall: ['#b5654a', '#9a4f38'], back: '#6d4433' },
  { id: 'ijs', name: 'De ijsfabriek', mood: 'kerstkamer', floor: ['#eaf5fb', '#dcedf7'], wall: ['#7fb2d0', '#5f95b5'], back: '#3f6f8f' },
  { id: 'speelgoed', name: 'Het speelgoedmagazijn', mood: 'speelgoedwinkel', floor: ['#fdeccb', '#fbe2b4'], wall: ['#8f7cc9', '#7461b0'], back: '#4f4183' },
  { id: 'haven', name: 'Aan de haven', mood: 'strand', floor: ['#e3dccd', '#d8cfbd'], wall: ['#4f9a94', '#3a7f79'], back: '#285d5c' },
  { id: 'nacht', name: 'De nachtploeg', mood: 'zolder', floor: ['#7a7f99', '#70758f'], wall: ['#3f4568', '#323755'], back: '#1b1f36' },
];
const FACES = -1;                      // which way Pip looks in the drawing: 1 left, -1 right

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.400" stroke-linejoin="round"><path d="M14 6h20v18H14z" fill="#f6c88b"/><path d="M3 24h20v18H3z" fill="#e2a35a"/><path d="M25 24h20v18H25z" fill="#8fce62"/><path d="M14 24L34 6M3 42L23 24" fill="none"/><path d="M30 33l4 4 7-8" fill="none" stroke="#fffaf2" stroke-width="3.500" stroke-linecap="round"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '1 of 2 kisten', normaal: '2 of 3 kisten', moeilijk: 'Goed vooruitdenken', meester: '4 kisten, krap' };

export const info = {
  id: 'pakhuis',
  title: 'Pakhuis',
  tagline: 'Duw alle kisten op hun plek.',
  icon: ICON,
};

export const medals = [
  { id: 'pakhuis', name: 'Kistenduwer', how: 'Duw bij Pakhuis alle kisten op hun plek.', icon: 'check' },
  { id: 'pakhuisster', name: 'Magazijnchef', how: 'Haal 3 sterren in 5 zalen van Pakhuis bij Moeilijk.', icon: 'star' },
  { id: 'pakhuismeester', name: 'Pakhuismeester', how: 'Haal 3 sterren in 5 zalen van Pakhuis bij Meester.', icon: 'star' },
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
    const v = store.get(`pakhuis:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('pakhuis:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`pakhuis:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot zaal ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'pakhuis';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'pakhuis-title');
    home.innerHTML = `
      <div class="menu-inner page-inner ph-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="pakhuis-title" tabindex="-1">Pakhuis</h1>
            <p class="page-sub">Duw de kisten naar de gele vakken. Trekken kan niet!</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="ph-panel">
          <fieldset class="ph-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="ph-level" value="${l}"><span class="ph-tile"><span class="ph-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="ph-pick" role="group" aria-label="Welke zaal">
            <button class="btn ph-prev" type="button" aria-label="Vorige zaal">${ico('back')}</button>
            <div class="ph-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn ph-next" type="button" aria-label="Volgende zaal">${ico('back')}</button>
          </div>
          <button class="btn primary big ph-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the floor ---------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'pakhuis-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Pakhuis');
    play.innerHTML = `
      <header class="ph-top">
        <button class="glass-btn ph-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass ph-name"><b></b><small></small></div>
        <button class="glass-btn ph-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="ph-say" role="status" aria-live="polite"></p>
      <div class="ph-stage"><div class="ph-board" role="application" tabindex="0" aria-label="Het pakhuis. Met de pijltjes loopt Pip; tegen een kist aan duwt Pip hem."><canvas aria-hidden="true"></canvas></div></div>
      <span class="ph-voice" aria-live="assertive"></span>
      <footer class="ph-foot">
        <button class="btn ph-undo" type="button" aria-label="Laatste duw terugnemen">${ico('redo')}<span>Terug</span></button>
        <button class="btn ph-empty" type="button" aria-label="Opnieuw beginnen">${ico('close')}<span>Opnieuw</span></button>
        <button class="btn ph-hint" type="button" aria-label="Hint: Pip doet de volgende goede duw">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'pakhuis-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'pakhuis-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.ph-stage'), board = $('.ph-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.ph-say'), voice = $('.ph-voice');
    const mute = $('.ph-mute'), undoBtn = $('.ph-undo'), emptyBtn = $('.ph-empty'), hintBtn = $('.ph-hint');
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0, pip = null;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const stuck = () => G.s.crates.filter((c) => !G.live.has(c));
    function status() {
      const { m, s, moves } = G, left = s.crates.filter((c) => !m.goals.includes(c)).length;
      if (!moves.length) return m.crates.length === 1 ? 'Sleep de kist naar het gele vak. Pip duwt!' : 'Sleep de kisten naar de gele vakken. Pip duwt!';
      if (stuck().length) return 'Die kist kan daar niet meer weg. Tik op Terug.';
      return `Nog ${left} ${left === 1 ? 'kist' : 'kisten'} · ${moves.length} ${moves.length === 1 ? 'duw' : 'duwen'}`;
    }

    // ---- painting ------------------------------------------------------------------------------------
    async function pipPicture() {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="352" height="320" viewBox="-44 -40 88 80">${PIP_SVG}</svg>`);
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 352; c.height = 320;
      c.getContext('2d').drawImage(img, 0, 0);
      return c;
    }
    // Drawn in squares: the canvas is scaled so that one square is 1 x 1.
    const rect = (c, x, y, w, h, r, fill, line = 0, stroke = INK) => {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); }
    };
    function paintGround() {
      const { m, theme } = G, { w, h } = m, c = ground.getContext('2d');
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / w;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = theme.back; c.fillRect(0, 0, w, h);
      const open = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !m.wall[y * w + x];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y)) {
        c.fillStyle = theme.floor[(x + y) & 1]; c.fillRect(x, y, 1.01, 1.01);
        c.fillStyle = 'rgba(60, 35, 10, .16)';
        if (!open(x, y - 1)) c.fillRect(x, y, 1, 0.12);
        if (!open(x - 1, y)) c.fillRect(x, y, 0.07, 1);
      }
      // The places: a yellow frame painted on the floor.
      for (const g of m.goals) {
        const x = g % w, y = Math.floor(g / w);
        rect(c, x + 0.1, y + 0.1, 0.8, 0.8, 0.12, 'rgba(255, 205, 50, .5)', 0);
        c.setLineDash([0.17, 0.1]); rect(c, x + 0.1, y + 0.1, 0.8, 0.8, 0.12, null, 0.075, '#c98a00'); c.setLineDash([]);
        c.beginPath(); c.arc(x + 0.5, y + 0.5, 0.13, 0, 7); c.fillStyle = '#c98a00'; c.fill();
      }
      // Walls only where there is a floor beside them. Those above a floor show their front.
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (open(x, y) || ![-1, 0, 1].some((a) => [-1, 0, 1].some((b) => open(x + a, y + b)))) continue;
        c.fillStyle = theme.wall[0]; c.fillRect(x, y, 1.01, 1.01);
        if (open(x, y + 1)) {
          c.fillStyle = theme.wall[1]; c.fillRect(x, y + 0.5, 1.01, 0.51);
          c.strokeStyle = 'rgba(40, 20, 10, .28)'; c.lineWidth = 0.03; c.beginPath();
          c.moveTo(x, y + 0.75); c.lineTo(x + 1, y + 0.75); c.moveTo(x + 0.33, y + 0.5); c.lineTo(x + 0.33, y + 0.75); c.moveTo(x + 0.83, y + 0.5); c.lineTo(x + 0.83, y + 0.75); c.moveTo(x + 0.58, y + 0.75); c.lineTo(x + 0.58, y + 1); c.moveTo(x + 0.08, y + 0.75); c.lineTo(x + 0.08, y + 1); c.stroke();
        }
      }
      c.strokeStyle = INK; c.lineWidth = 0.05; c.lineCap = 'round'; c.beginPath();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y)) {
        if (!open(x - 1, y)) { c.moveTo(x, y); c.lineTo(x, y + 1); }
        if (!open(x + 1, y)) { c.moveTo(x + 1, y); c.lineTo(x + 1, y + 1); }
        if (!open(x, y - 1)) { c.moveTo(x, y); c.lineTo(x + 1, y); c.moveTo(x, y - 0.5); c.lineTo(x + 1, y - 0.5); }
        if (!open(x, y + 1)) { c.moveTo(x, y + 1); c.lineTo(x + 1, y + 1); }
      }
      c.stroke();
    }
    function drawCrate(x, y, look, big = 1) {
      const c = ctx;
      c.save(); c.translate(x + 0.5, y + 0.5); c.scale(big, big); c.translate(-0.5, -0.5);
      rect(c, 0.1, 0.14, 0.86, 0.84, 0.08, 'rgba(40, 20, 5, .25)');
      const [a, b, d] = look.home ? ['#8fce62', '#6fb244', '#b9e692'] : look.dead ? ['#c4b3a6', '#a3917f', '#dcd0c6'] : ['#e2a35a', '#c27f3a', '#f6c88b'];
      rect(c, 0.06, 0.06, 0.88, 0.86, 0.09, a, 0.055);
      c.strokeStyle = b; c.lineWidth = 0.035; c.beginPath(); for (const q of [0.33, 0.49, 0.65]) { c.moveTo(0.2, q); c.lineTo(0.8, q); } c.stroke();
      c.strokeStyle = INK; c.lineCap = 'butt'; c.lineWidth = 0.19; c.beginPath(); c.moveTo(0.2, 0.78); c.lineTo(0.8, 0.2); c.stroke();
      c.strokeStyle = d; c.lineWidth = 0.11; c.stroke();
      rect(c, 0.13, 0.13, 0.74, 0.72, 0.04, null, 0.12, d); rect(c, 0.195, 0.195, 0.61, 0.59, 0.02, null, 0.03); rect(c, 0.06, 0.06, 0.88, 0.86, 0.09, null, 0.055);
      if (look.home) { c.beginPath(); c.arc(0.5, 0.49, 0.22, 0, 7); c.fillStyle = '#fffaf2'; c.fill(); c.lineWidth = 0.05; c.strokeStyle = INK; c.stroke(); c.strokeStyle = '#3d8a24'; c.lineWidth = 0.08; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0.4, 0.5); c.lineTo(0.47, 0.57); c.lineTo(0.6, 0.41); c.stroke(); }
      if (look.held) rect(c, 0.02, 0.02, 0.96, 0.94, 0.12, null, 0.07, '#ffe37a');
      c.restore();
    }
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const { m, theme } = G, { w } = m, k = canvas.width / w, still = o.reduced();
      let moving = false;
      // What is being shown lags behind what is so: the steps still to be seen, one after the other.
      if (still) G.show = [];
      while (G.show.length) {
        const a = G.show[0];
        a.t0 ||= now;
        const ms = (a.crate ? 150 : 85) / Math.max(1, G.show.length / 7);
        if (now - a.t0 < ms) { a.t = (now - a.t0) / ms; break; }
        G.show.shift();
        if (G.show[0]) G.show[0].t0 = a.t0 + ms;
        if (a.after) a.after();
        if (!G) return;
      }
      const a = G.show[0], xy = (i) => [i % w, Math.floor(i / w)], mix = (p, q, t) => { const [x, y] = xy(p), [u, v] = xy(q); return [x + (u - x) * t, y + (v - y) * t]; };
      const shown = a ? a.crates : G.s.crates, bird = a ? mix(a.from, a.to, a.t || 0) : xy(G.s.pip);
      if (a) { moving = true; const dx = (a.to % w) - (a.from % w); if (dx) G.face = Math.sign(dx); }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(ground, 0, 0);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const drawBird = () => {
        const hop = a && !a.crate ? Math.sin((a.t || 0) * Math.PI) * 0.12 : 0, lean = a?.crate ? 0.12 : 0, size = 1.02;
        ctx.save(); ctx.translate(bird[0] + 0.5, bird[1] + 0.86);
        ctx.fillStyle = 'rgba(30, 15, 5, .25)'; ctx.beginPath(); ctx.ellipse(0, 0.03, 0.3, 0.09, 0, 0, 7); ctx.fill();
        const cheer = G.won && !still ? Math.abs(Math.sin(now / 160)) * 0.22 : 0; if (cheer) moving = true;
        ctx.translate(0, -hop - cheer); ctx.scale(-G.face * FACES, 1); ctx.rotate(-lean * FACES);
        ctx.drawImage(pip, -size / 2, -size * 0.86, size, size * 0.91);
        ctx.restore();
      };
      const list = shown.map((c) => ({ c, at: a?.crate === c ? mix(a.crate, a.crate + a.d, a.t || 0) : xy(c) }));
      list.sort((p, q) => p.at[1] - q.at[1]);
      let done = false;
      for (const { c, at } of list) {
        if (!done && at[1] > bird[1] + 0.01) { drawBird(); done = true; }
        const home = m.goals.includes(c) && a?.crate !== c, pop = G.pops[c] ? clamp((now - G.pops[c]) / 300, 0, 1) : 1;
        if (pop < 1 && !still) moving = true;
        const shake = G.shake && G.shake.c === c && !still ? (now - G.shake.at) / 320 : 1;
        if (shake < 1) moving = true;
        drawCrate(at[0] + (shake < 1 ? Math.sin(shake * 25) * 0.05 * (1 - shake) : 0), at[1], { home, dead: !G.live.has(c) && !a, held: G.drag?.c === c }, home && !still ? 1 + Math.sin(pop * Math.PI) * 0.12 : 1);
      }
      if (!done) drawBird();
      if (moving) draw();
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      cs = Math.min((W - 6) / G.m.w, (H - 6) / G.m.h, 112);
      board.style.width = `${cs * G.m.w}px`;
      board.style.height = `${cs * G.m.h}px`;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cs * G.m.w * dpr); canvas.height = Math.round(cs * G.m.h * dpr);
      paintGround();
      cancelAnimationFrame(raf);
      paint(performance.now());
    }
    new ResizeObserver(layout).observe(stage);

    // ---- walking and pushing ---------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won && !G.thinking;
    function buttons() {
      undoBtn.disabled = !G || G.won || !(G.moves.length || G.kept);
      emptyBtn.disabled = !G || G.won || !G.moves.length;
      hintBtn.disabled = !G || G.won || G.thinking;
    }
    function steps(walk) { let from = G.s.pip; for (const to of walk) { G.show.push({ from, to, crates: G.s.crates }); from = to; } }
    function walkTo(i) {
      const walk = way(G.m, G.s.crates, G.s.pip, i);
      if (!walk) { sfx('clunk'); say('Daar kan Pip niet komen.', 2200); return false; }
      if (!walk.length) return true;
      steps(walk);
      G.s = { ...G.s, pip: i };
      sfx('tick');
      draw();
      return true;
    }
    // One push. True when it went.
    function shove(c, d, quiet = false) {
      const r = push(G.m, G.s, c, d);
      if (!r.s) {
        if (!quiet) {
          G.shake = { c, at: performance.now() };
          sfx('clunk');
          say(r.no === 'blocked' ? 'Daar is geen plek voor de kist.' : 'Pip kan er niet achter komen om te duwen.', 2400);
          draw();
        }
        return false;
      }
      steps(r.walk);
      const crates = G.s.crates, to = c + d, home = G.m.goals.includes(to), mine = token;
      G.show.push({ from: c - d, to: c, crates, crate: c, d, after: () => { if (mine === token && G && home) { G.pops[to] = performance.now(); sfx('lock'); } } });
      G.s = r.s;
      G.moves.push([c, d]);
      G.kept = null;
      sfx('pin');
      if (o.reduced() && home) sfx('lock');
      save();
      buttons();
      draw();
      if (solved(G.m, G.s)) { arrive(); return true; }
      if (!G.live.has(to)) { sfx('miss'); say(status()); } else say(status());
      return true;
    }
    function rewind(moves) { G.moves = moves; G.s = replay(G.m, moves); G.show = []; G.pops = {}; G.drag = null; save(); buttons(); draw(); say(status()); }
    function undo() {
      if (!ready()) return;
      // Right after starting over: that itself can be taken back.
      if (G.kept) { const was = G.kept; G.kept = null; sfx('click'); rewind(was); return; }
      if (!G.moves.length) return;
      sfx('click');
      rewind(G.moves.slice(0, -1));
    }
    function empty() {
      if (!ready() || !G.moves.length) return;
      const was = G.moves;
      sfx('whoosh');
      rewind([]);
      G.kept = was;
      buttons();
    }
    // Pip does the next right push. When it can no longer be done, back to where it still could.
    async function hint() {
      if (!ready() || G.drag) return;
      const mine = token, g = G;
      if (!g.seen) {
        g.thinking = true;
        buttons();
        say('Even denken …');
        const work = explore(g.m);
        for (;;) {
          const t0 = performance.now(); let r;
          do r = work.next(); while (!r.done && performance.now() - t0 < 14);
          if (r.done) { g.seen = r.value.seen; break; }
          await new Promise((f) => setTimeout(f, 0));
          if (mine !== token) return;
        }
        g.thinking = false;
      }
      g.hints++;
      g.kept = null;
      sfx('hint');
      if (!canDo(g.m, g.seen, g.s)) {
        let moves = g.moves.slice();
        while (moves.length && !canDo(g.m, g.seen, replay(g.m, moves))) moves = moves.slice(0, -1);
        const back = g.moves.length - moves.length;
        rewind(moves);
        say(`Zo kon het niet meer. Pip ging ${back} ${back === 1 ? 'duw' : 'duwen'} terug.`, 3600);
        return;
      }
      const q = nextPush(g.m, g.seen, g.s);
      shove(q[0], q[1]);
      if (!g.won) say('Kijk, zo duwt Pip hem goed.', 2400);
      buttons();
    }
    function save() {
      if (!G || G.won) return;
      store.set(`pakhuis:save:${G.level}`, G.moves.length || G.hints ? { v: 1, n: G.n, moves: G.moves, hints: G.hints, when: Date.now() } : null);
    }

    // ---- all in place ----------------------------------------------------------------------------------
    function arrive() {
      G.won = true;
      G.drag = null;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`pakhuis:prog:${level}`, pr);
      store.set(`pakhuis:save:${level}`, null);
      store.set('pakhuis:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['pakhuis', full && level === 'moeilijk' && 'pakhuisster', full && level === 'meester' && 'pakhuismeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('Alles staat op zijn plek!');
      buzz('find');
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
      const { level, n, hints, stars, m } = G, did = G.moves.length;
      const fresh = themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const verdict = `${did} duwen${hints ? ` en ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}. ${did <= m.best ? 'Minder kan niet. Knap!' : `Het kan ook in ${m.best}!`}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Pakhuis · ${NAMES[level]} · zaal ${n}</p>
          <h2 id="pakhuis-win-title">Alles op zijn plek!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="ph-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende zaal</span></button>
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

    // ---- a room ----------------------------------------------------------------------------------------
    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      cancelAnimationFrame(raf);
      raf = 0;
      finger = null;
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
      const mine = token, kept = saved(level), m = makeRoom(level, n), theme = themeOf(n);
      let moves = kept && kept.n === n && Array.isArray(kept.moves) && kept.moves.length < 2000 ? kept.moves : [], s = replay(m, moves);
      if (!s || solved(m, s)) { moves = []; s = begin(m); }
      store.set('pakhuis:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, m, theme, s, moves, live: alive(m), hints: kept?.n === n ? kept.hints : 0, kept: null, seen: null, thinking: false, show: [], pops: {}, shake: null, face: 1, drag: null, ready: false, won: false, readyAt: performance.now() + 250 };
      play.dataset.theme = theme.id;
      $('.ph-name b').textContent = `Zaal ${n}`;
      $('.ph-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Pakhuis · Verborgen Voorwerpen';
      music.mood(theme.mood);
      sfx('whoosh');
      try {
        pip ||= await pipPicture();
        if (mine !== token) return;
        G.ready = true;
        layout();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('Het pakhuis kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="ph-level"]')) r.checked = r.value === level;
      $('.ph-which b', home).textContent = `Zaal ${n}`;
      $('.ph-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.ph-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.ph-prev', home).disabled = n <= 1;
      $('.ph-next', home).disabled = n >= pr.top;
      $('.ph-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="ph-level"]:checked', home).value;
      store.set('pakhuis:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('pakhuis:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.ph-prev', home).addEventListener('click', () => step(-1));
    $('.ph-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.ph-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.ph-back').addEventListener('click', () => { sfx('click'); openHome(); });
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
    // A crate follows the finger, a square at a time, and Pip walks round to push it. A tap on the floor: Pip goes
    // there. A tap on a crate Pip stands against: one push.
    let finger = null;
    const units = (e) => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / cs, (e.clientY - r.top) / cs]; };
    board.addEventListener('pointerdown', (e) => {
      if (!ready() || finger !== null || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const [x, y] = units(e), { w, h } = G.m;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = Math.floor(y) * w + Math.floor(x);
      if (G.s.crates.includes(i)) {
        finger = e.pointerId;
        G.drag = { c: i, moved: false, told: '', dx: Math.floor(x) + 0.5 - x, dy: Math.floor(y) + 0.5 - y };
        try { board.setPointerCapture(finger); } catch { /* gone already */ }
        draw();
      } else if (!G.m.wall[i]) walkTo(i);
    });
    board.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger || !G?.drag) return;
      const [x, y] = units(e), { w } = G.m;
      for (let guard = 0; guard < 12 && G?.drag; guard++) {
        const g = G.drag, dx = x + g.dx - ((g.c % w) + 0.5), dy = y + g.dy - (Math.floor(g.c / w) + 0.5);
        const wish = [[Math.abs(dx), Math.sign(dx)], [Math.abs(dy), Math.sign(dy) * w]].filter((q) => q[0] > 0.55).sort((a, b) => b[0] - a[0]);
        if (!wish.length) { g.told = ''; return; }
        const went = wish.find((q) => shove(g.c, q[1], true));
        if (went) { if (G) { g.c += went[1]; g.moved = true; g.told = ''; } continue; }
        // Says why not once, not at every twitch of the finger.
        const why = `${g.c}:${wish[0][1]}`;
        if (g.told !== why) { g.told = why; g.moved = true; shove(g.c, wish[0][1]); }
        return;
      }
    });
    function letGo(cancelled) {
      finger = null;
      const g = G?.drag;
      if (!g) return;
      G.drag = null;
      if (!g.moved && !cancelled && ready()) {
        const d = g.c - G.s.pip;
        if ([-G.m.w, 1, G.m.w, -1].includes(d)) shove(g.c, d); else { sfx('tick'); say('Sleep de kist, dan loopt Pip erachter.', 2400); }
      }
      draw();
    }
    board.addEventListener('pointerup', (e) => { if (e.pointerId === finger) letGo(false); });
    for (const t of ['pointercancel', 'lostpointercapture']) board.addEventListener(t, (e) => { if (e.pointerId === finger) letGo(true); });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    function tell() {
      const { m, s } = G, at = (i) => (m.wall[i] ? 'muur' : s.crates.includes(i) ? (m.goals.includes(i) ? 'kist op zijn plek' : 'kist') : m.goals.includes(i) ? 'geel vak' : 'vrij');
      voice.textContent = `Rij ${Math.floor(s.pip / m.w)}, vak ${s.pip % m.w}. Boven ${at(s.pip - m.w)}, rechts ${at(s.pip + 1)}, onder ${at(s.pip + m.w)}, links ${at(s.pip - 1)}`;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (onPlay && win.hidden && (e.metaKey || e.ctrlKey) && e.key === 'z') { handled(); undo(); return; }
      if (e.metaKey || e.ctrlKey) return;
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready() || finger !== null) return;
      if (e.key === 'h' || e.key === 'H') { handled(); hint(); return; }
      if (e.key === 'Backspace' || e.key === 'u') { handled(); undo(); return; }
      const d = { ArrowUp: -G.m.w, ArrowRight: 1, ArrowDown: G.m.w, ArrowLeft: -1 }[e.key];
      if (!d) return;
      handled();
      if (G.show.length > 4) return;                                          // a key held down does not run ahead
      const to = G.s.pip + d;
      if (G.s.crates.includes(to)) shove(to, d); else if (!G.m.wall[to]) walkTo(to); else if (!e.repeat) sfx('clunk');
      if (G) tell();
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to the room, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, zaal ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
