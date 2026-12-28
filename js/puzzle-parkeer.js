// "Parkeerplaats": the car park is full and Pip wants to drive out in the red car. The others only go forwards and
// backwards; push them aside until the way is clear. Meant for about six years old, and harder for who wants it. A game
// of its own (see CONTRACT.md, round 5): a setup screen (level and number), the car park, the result. The rules
// are in puzzle-parkeer-data.js, the parks in puzzle-parkeer-parks.js, the drawings are below.
//
//   vv:parkeer:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:parkeer:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:parkeer:save:<level>  = { v: 1, n, moves: [[car, place]], hints, when }     the moves so far, played again on opening

import { PIP_SVG } from './pip.js';
import { LEVELS, MAX_N, SIZE, makePark, start as begin, room, solve, replay, solved } from './puzzle-parkeer-data.js';

const INK = '#3b2a20';
const THEMES = [
  { id: 'winkel', name: 'Bij de winkel', mood: 'bakkerij', floor: '#8b8f9c', line: '#e9ebf0', kerb: '#d9d3c7', back: '#8fbf6a' },
  { id: 'strand', name: 'Aan het strand', mood: 'strand', floor: '#c9a86f', line: '#fdf1d3', kerb: '#f0e2bd', back: '#5fb7cf' },
  { id: 'kermis', name: 'Bij de kermis', mood: 'kermis', floor: '#7d7596', line: '#efe6ff', kerb: '#f3c6d4', back: '#e58a6c' },
  { id: 'sneeuw', name: 'In de sneeuw', mood: 'kerstkamer', floor: '#9fb0c2', line: '#ffffff', kerb: '#f4f9fd', back: '#7fa3c4' },
  { id: 'garage', name: 'In de garage', mood: 'station', floor: '#565b6b', line: '#f7d25a', kerb: '#8a8fa0', back: '#343848' },
];
// The other cars: never red, that one is Pip's.
const PAINT = [['#3f8fd6', '#8cc4f0'], ['#f7c22f', '#ffe28a'], ['#58ad4a', '#9bd68e'], ['#9a69cf', '#c9a8ea'], ['#fffaf2', '#d9dde4'], ['#ef8f2f', '#ffc587'], ['#2fa79b', '#8fdcd2'], ['#e889b5', '#f9c7dd'], ['#7a5a45', '#b89678'], ['#4a5a78', '#93a5c6'], ['#b7c93a', '#e0ec8d'], ['#8a8f99', '#c6cad2'], ['#5b6fd0', '#a9b5f2']];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="4" width="13" height="25" rx="5" fill="#3f8fd6"/><rect x="7.500" y="10" width="6" height="11" rx="2" fill="#bfe4f5"/><rect x="21" y="4" width="13" height="25" rx="5" fill="#f7c22f"/><rect x="24.500" y="10" width="6" height="11" rx="2" fill="#bfe4f5"/><rect x="4" y="32" width="26" height="13" rx="5" fill="#e23d32"/><rect x="10" y="35.500" width="12" height="6" rx="2" fill="#bfe4f5"/><path d="M34 38.500h10M40 34.500l4 4-4 4" fill="none"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '2 tot 5 zetten', normaal: '6 tot 10 zetten', moeilijk: '11 tot 15 zetten', meester: 'Bomvol' };

export const info = {
  id: 'parkeer',
  title: 'Parkeerplaats',
  tagline: 'Help Pips rode auto naar buiten.',
  icon: ICON,
};

export const medals = [
  { id: 'parkeer', name: 'Vrije weg', how: 'Rijd bij Parkeerplaats met de rode auto naar buiten.', icon: 'check' },
  { id: 'parkeerster', name: 'Parkeerwachter', how: 'Haal 3 sterren op 5 plaatsen van Parkeerplaats bij Moeilijk.', icon: 'star' },
  { id: 'parkeermeester', name: 'Parkeermeester', how: 'Haal 3 sterren op 5 plaatsen van Parkeerplaats bij Meester.', icon: 'star' },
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
    const v = store.get(`parkeer:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('parkeer:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`parkeer:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot plaats ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'parkeer';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'parkeer-title');
    home.innerHTML = `
      <div class="menu-inner page-inner pk-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="parkeer-title" tabindex="-1">Parkeerplaats</h1>
            <p class="page-sub">Schuif de auto’s opzij, dan kan Pip naar buiten.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="pk-panel">
          <fieldset class="pk-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="pk-level" value="${l}"><span class="pk-tile"><span class="pk-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="pk-pick" role="group" aria-label="Welke parkeerplaats">
            <button class="btn pk-prev" type="button" aria-label="Vorige plaats">${ico('back')}</button>
            <div class="pk-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn pk-next" type="button" aria-label="Volgende plaats">${ico('back')}</button>
          </div>
          <button class="btn primary big pk-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the car park ------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'parkeer-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Parkeerplaats');
    play.innerHTML = `
      <header class="pk-top">
        <button class="glass-btn pk-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass pk-name"><b></b><small></small></div>
        <button class="glass-btn pk-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="pk-say" role="status" aria-live="polite"></p>
      <div class="pk-stage"><div class="pk-board" role="application" tabindex="0" aria-label="De parkeerplaats. Kies met Enter een auto en rijd met de pijltjes."><canvas aria-hidden="true"></canvas></div></div>
      <span class="pk-voice" aria-live="assertive"></span>
      <footer class="pk-foot">
        <button class="btn pk-undo" type="button" aria-label="Laatste zet terugnemen">${ico('redo')}<span>Terug</span></button>
        <button class="btn pk-empty" type="button" aria-label="Opnieuw beginnen">${ico('close')}<span>Opnieuw</span></button>
        <button class="btn pk-hint" type="button" aria-label="Hint: de volgende goede zet">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'parkeer-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'parkeer-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.pk-stage'), board = $('.pk-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.pk-say'), voice = $('.pk-voice');
    const mute = $('.pk-mute'), undoBtn = $('.pk-undo'), emptyBtn = $('.pk-empty'), hintBtn = $('.pk-hint');
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0, pip = null;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const status = () => (G.moves.length ? `${G.moves.length} ${G.moves.length === 1 ? 'zet' : 'zetten'}` : 'Schuif de auto’s opzij. Pip wil met de rode auto naar buiten!');

    // ---- painting ----------------------------------------------------------------------------------
    // Everything is drawn in squares: the park is 6 by 6, with a kerb (PAD) around it and the road out (ROAD) on the right.
    const PAD = 0.32, ROAD = 1.05, WIDE = PAD + SIZE + ROAD, HIGH = PAD * 2 + SIZE;
    async function pipPicture() {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="352" height="320" viewBox="-44 -40 88 80">${PIP_SVG}</svg>`);
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 352; c.height = 320;
      c.getContext('2d').drawImage(img, 0, 0);
      return c;
    }
    const rect = (c, x, y, w, h, r, fill, line = 0, stroke = INK) => {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); }
    };
    function paintGround() {
      const { theme, cars } = G, c = ground.getContext('2d'), row = cars[0].line;
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / WIDE;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = theme.back; c.fillRect(0, 0, WIDE, HIGH);
      // the road out
      c.fillStyle = theme.floor; c.fillRect(PAD + SIZE - 0.1, PAD + row, ROAD + 0.2, 1);
      c.strokeStyle = INK; c.lineWidth = 0.05; c.beginPath();
      for (const y of [PAD + row, PAD + row + 1]) { c.moveTo(PAD + SIZE + 0.2, y); c.lineTo(WIDE, y); }
      c.stroke();
      rect(c, 0.05, 0.05, SIZE + PAD * 2 - 0.1, HIGH - 0.1, 0.34, theme.kerb, 0.06);
      rect(c, PAD, PAD, SIZE, SIZE, 0.12, theme.floor, 0.05);
      c.fillStyle = theme.floor; c.fillRect(PAD + SIZE - 0.06, PAD + row, PAD + 0.12, 1);
      c.strokeStyle = theme.line; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath();
      for (let x = 0; x <= SIZE; x++) for (let y = 0; y <= SIZE; y++) {
        if (!x || !y || x === SIZE || y === SIZE) continue;
        c.moveTo(PAD + x - 0.1, PAD + y); c.lineTo(PAD + x + 0.1, PAD + y); c.moveTo(PAD + x, PAD + y - 0.1); c.lineTo(PAD + x, PAD + y + 0.1);
      }
      c.stroke();
      // an arrow on the road
      const ax = PAD + SIZE + 0.5, ay = PAD + row + 0.5;
      c.lineWidth = 0.1; c.lineJoin = 'round'; c.strokeStyle = theme.line; c.beginPath(); c.moveTo(ax - 0.05, ay); c.lineTo(ax + 0.38, ay); c.moveTo(ax + 0.2, ay - 0.18); c.lineTo(ax + 0.38, ay); c.lineTo(ax + 0.2, ay + 0.18); c.stroke();
    }
    // A car seen from above, its nose to the right: from 0 to len, one square wide.
    function drawCar(k, len) {
      const c = ctx, [a, b] = k ? PAINT[(k - 1) % PAINT.length] : ['#e23d32', '#f58273'], L = len - 0.12, glass = '#bfe4f5';
      rect(c, 0.08, 0.16, L - 0.04, 0.8, 0.2, 'rgba(20, 15, 25, .28)');
      c.fillStyle = '#2c2730';
      for (const x of [0.32, len - 0.66]) for (const y of [0.05, 0.83]) c.fillRect(x, y, 0.34, 0.12);
      if (len === 3 && k % 2) {                                                // a lorry: a cab and a load
        rect(c, 0.06, 0.09, 2.08, 0.82, 0.08, b, 0.055);
        c.strokeStyle = 'rgba(40, 25, 20, .22)'; c.lineWidth = 0.04; c.beginPath(); for (const x of [0.45, 0.85, 1.25, 1.65]) { c.moveTo(x, 0.16); c.lineTo(x, 0.84); } c.stroke();
        rect(c, 2.2, 0.11, 0.72, 0.78, 0.16, a, 0.055);
        rect(c, 2.5, 0.19, 0.2, 0.62, 0.07, glass, 0.04);
      } else if (len === 3) {                                                 // a bus
        rect(c, 0.06, 0.09, L, 0.82, 0.16, a, 0.055);
        rect(c, 0.3, 0.27, 2.1, 0.46, 0.1, b, 0.035);
        for (const x of [0.62, 1.2, 1.78]) rect(c, x, 0.38, 0.3, 0.24, 0.05, glass, 0.03);
        rect(c, 2.56, 0.17, 0.2, 0.66, 0.07, glass, 0.04);
      } else {
        rect(c, 0.06, 0.1, L, 0.8, 0.24, a, 0.055);
        rect(c, 0.4, 0.19, 1.08, 0.62, 0.15, glass, 0.04);
        rect(c, 0.62, 0.19, 0.6, 0.62, 0.1, b, 0.04);
        c.strokeStyle = 'rgba(255, 255, 255, .55)'; c.lineWidth = 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.3, 0.17); c.lineTo(0.5, 0.17); c.stroke();
      }
      for (const y of [0.24, 0.76]) { c.beginPath(); c.arc(len - 0.13, y, 0.07, 0, 7); c.fillStyle = '#fff3a8'; c.fill(); c.lineWidth = 0.03; c.strokeStyle = INK; c.stroke(); }
    }
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const { cars, s, pos } = G, still = o.reduced(), dt = Math.min(50, now - (G.t || now)) / 1000;
      G.t = now;
      let moving = false;
      cars.forEach((c, k) => {
        const goal = G.drag?.k === k ? G.drag.p : k === 0 && G.won ? SIZE + 1.5 : s[k], d = goal - pos[k];
        if (!d) return;
        const most = (k === 0 && G.won ? 5.5 : G.drag?.k === k ? 40 : 11) * (dt || 0.016);
        pos[k] = still || Math.abs(d) <= most ? goal : pos[k] + Math.sign(d) * most;
        if (pos[k] !== goal) moving = true;
      });
      const gate = G.won ? 1 : 0;
      if (G.gate !== gate) { G.gate = still ? gate : clamp(G.gate + (gate - G.gate > 0 ? 1 : -1) * dt * 4, 0, 1); if (G.gate !== gate) moving = true; }
      const k0 = canvas.width / WIDE, c = ctx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.setTransform(k0, 0, 0, k0, 0, 0);
      const row = cars[0].line;
      cars.forEach((car, k) => {
        c.save();
        let shake = 0;
        if (G.shake?.k === k && !still) { const t = (now - G.shake.at) / 320; if (t < 1) { shake = Math.sin(t * 25) * 0.05 * (1 - t); moving = true; } }
        if (car.h) c.translate(PAD + pos[k] + shake, PAD + car.line); else { c.translate(PAD + car.line + 1, PAD + pos[k] + shake); c.rotate(Math.PI / 2); }
        // Not all of them parked the same way round.
        if (k && (k * 7 + car.line) % 3 === 0) { c.translate(car.len, 1); c.rotate(Math.PI); }
        drawCar(k, car.len);
        if (G.drag?.k === k || G.pick === k) rect(c, 0.02, 0.05, car.len - 0.04, 0.9, 0.24, null, 0.07, '#fff3a8');
        if (!k) c.drawImage(pip, 0.42, -0.02, 1.02, 0.93);
        c.restore();
      });
      // the barrier: it turns up when the red car comes
      c.save();
      c.translate(PAD + SIZE + 0.17, PAD + row - 0.02);
      c.rotate(-G.gate * 1.45);
      rect(c, -0.07, 0, 0.14, 1.04, 0.06, '#fffaf2', 0.04);
      c.fillStyle = '#e23d32'; for (const y of [0.12, 0.46, 0.8]) c.fillRect(-0.05, y, 0.1, 0.16);
      c.restore();
      c.beginPath(); c.arc(PAD + SIZE + 0.17, PAD + row - 0.04, 0.12, 0, 7); c.fillStyle = '#5a5360'; c.fill(); c.lineWidth = 0.04; c.strokeStyle = INK; c.stroke();
      if (moving) draw();
    }
    const draw = () => { if (!raf) { if (G && performance.now() - (G.t || 0) > 60) G.t = performance.now(); raf = requestAnimationFrame(paint); } };

    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      cs = Math.min((W - 6) / WIDE, (H - 6) / HIGH, 120);
      board.style.width = `${cs * WIDE}px`;
      board.style.height = `${cs * HIGH}px`;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cs * WIDE * dpr); canvas.height = Math.round(cs * HIGH * dpr);
      paintGround();
      cancelAnimationFrame(raf);
      paint(performance.now());
    }
    new ResizeObserver(layout).observe(stage);

    // ---- driving -------------------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won;
    function buttons() {
      undoBtn.disabled = !G || G.won || !(G.moves.length || G.kept);
      emptyBtn.disabled = !G || G.won || !G.moves.length;
      hintBtn.disabled = !G || G.won;
    }
    // One move. The same car twice in a row is one move, and back where it was is none.
    function drive(k, to) {
      if (to === G.s[k]) { draw(); return; }
      const last = G.moves[G.moves.length - 1];
      G.s = G.s.slice();
      G.s[k] = to;
      if (last?.[0] === k) {
        const was = replay(G.cars, G.moves.slice(0, -1))[k];
        G.moves = G.moves.slice(0, -1);
        if (to !== was) G.moves.push([k, to]);
      } else G.moves = [...G.moves, [k, to]];
      G.kept = null;
      sfx('pin');
      save();
      buttons();
      draw();
      if (solved(G.cars, G.s)) out(); else say(status());
    }
    function rewind(moves) { G.moves = moves; G.s = replay(G.cars, moves); G.drag = null; save(); buttons(); draw(); say(status()); }
    function undo() {
      if (!ready() || G.drag) return;
      // Right after starting over: that itself can be taken back.
      if (G.kept) { const was = G.kept; G.kept = null; sfx('click'); rewind(was); return; }
      if (!G.moves.length) return;
      sfx('click');
      rewind(G.moves.slice(0, -1));
    }
    function empty() {
      if (!ready() || G.drag || !G.moves.length) return;
      const was = G.moves;
      sfx('whoosh');
      rewind([]);
      G.kept = was;
      buttons();
    }
    function hint() {
      if (!ready() || G.drag) return;
      const way = solve(G.cars, G.s);
      if (!way?.length) return;
      G.hints++;
      sfx('hint');
      drive(way[0][0], way[0][1]);
      if (!G.won) { save(); say(way.length === 2 ? 'Kijk! Nu kan Pip naar buiten.' : 'Kijk, zo komt er ruimte.', 2600); }
    }
    function save() {
      if (!G || G.won) return;
      store.set(`parkeer:save:${G.level}`, G.moves.length || G.hints ? { v: 1, n: G.n, moves: G.moves, hints: G.hints, when: Date.now() } : null);
    }

    // ---- out -----------------------------------------------------------------------------------------
    function out() {
      G.won = true;
      G.drag = null;
      G.pick = null;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`parkeer:prog:${level}`, pr);
      store.set(`parkeer:save:${level}`, null);
      store.set('parkeer:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['parkeer', full && level === 'moeilijk' && 'parkeerster', full && level === 'meester' && 'parkeermeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('Daar gaat Pip!');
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
      const { level, n, hints, stars, best } = G, did = G.moves.length;
      const fresh = themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const verdict = `${did} ${did === 1 ? 'zet' : 'zetten'}${hints ? ` en ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}. ${did <= best ? 'Minder kan niet. Knap!' : `Het kan ook in ${best}!`}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Parkeerplaats · ${NAMES[level]} · plaats ${n}</p>
          <h2 id="parkeer-win-title">Pip is eruit!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="pk-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende plaats</span></button>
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

    // ---- a car park ----------------------------------------------------------------------------------------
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
      const mine = token, kept = saved(level), { cars, best } = makePark(level, n), theme = themeOf(n);
      let moves = kept && kept.n === n && Array.isArray(kept.moves) && kept.moves.length < 2000 ? kept.moves : [], s = replay(cars, moves);
      if (!s || solved(cars, s)) { moves = []; s = begin(cars); }
      store.set('parkeer:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, cars, best, theme, s, moves, pos: s.slice(), hints: kept?.n === n ? kept.hints : 0, kept: null, drag: null, pick: null, shake: null, gate: 0, ready: false, won: false, readyAt: performance.now() + 250 };
      play.dataset.theme = theme.id;
      $('.pk-name b').textContent = `Plaats ${n}`;
      $('.pk-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Parkeerplaats · Verborgen Voorwerpen';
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
        if (mine === token) openHome('De parkeerplaats kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="pk-level"]')) r.checked = r.value === level;
      $('.pk-which b', home).textContent = `Plaats ${n}`;
      $('.pk-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.pk-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.pk-prev', home).disabled = n <= 1;
      $('.pk-next', home).disabled = n >= pr.top;
      $('.pk-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="pk-level"]:checked', home).value;
      store.set('parkeer:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('parkeer:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.pk-prev', home).addEventListener('click', () => step(-1));
    $('.pk-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.pk-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.pk-back').addEventListener('click', () => { sfx('click'); openHome(); });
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
    let finger = null;
    const units = (e) => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / cs - PAD, (e.clientY - r.top) / cs - PAD]; };
    board.addEventListener('pointerdown', (e) => {
      if (!ready() || finger !== null || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const [x, y] = units(e);
      // The car under the finger; between two cars the nearest one.
      let k = -1, near = 0.3;
      G.cars.forEach((c, i) => {
        const [cx, cy, w, h] = c.h ? [G.s[i], c.line, c.len, 1] : [c.line, G.s[i], 1, c.len], d = Math.hypot(Math.max(cx - x, 0, x - cx - w), Math.max(cy - y, 0, y - cy - h));
        if (d < near) { near = d; k = i; }
      });
      if (k < 0) return;
      const [lo, hi] = room(G.cars, G.s, k);
      finger = e.pointerId;
      G.pick = null;
      G.drag = { k, lo, hi, from: G.cars[k].h ? x : y, at: G.s[k], p: G.s[k], moved: false, hit: false };
      try { board.setPointerCapture(finger); } catch { /* gone already */ }
      sfx('tick');
      draw();
    });
    board.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger || !G?.drag) return;
      const g = G.drag, [x, y] = units(e), d = (G.cars[g.k].h ? x : y) - g.from, wish = g.at + d;
      if (Math.abs(d) > 0.15) g.moved = true;
      // The red one may be pulled on over the edge, on to the road.
      const hi = g.k === 0 && g.hi === SIZE - G.cars[0].len ? g.hi + 1 : g.hi;
      g.p = clamp(wish, g.lo, hi);
      const hit = wish < g.lo - 0.25 || wish > hi + 0.25;
      if (hit && !g.hit) { sfx('clunk'); buzz('miss'); }
      g.hit = hit;
      draw();
    });
    function letGo(cancelled) {
      finger = null;
      const g = G?.drag;
      if (!g) return;
      G.drag = null;
      if (cancelled) { draw(); return; }
      if (!g.moved) {
        G.shake = { k: g.k, at: performance.now() };
        say(g.lo === g.hi ? 'Deze auto staat klem. Eerst een andere!' : G.cars[g.k].h ? 'Schuif deze naar links of rechts.' : 'Schuif deze omhoog of omlaag.', 2400);
        draw();
        return;
      }
      drive(g.k, clamp(Math.round(g.p), g.lo, g.hi));
    }
    board.addEventListener('pointerup', (e) => { if (e.pointerId === finger) letGo(false); });
    for (const t of ['pointercancel', 'lostpointercapture']) board.addEventListener(t, (e) => { if (e.pointerId === finger) letGo(true); });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    function tell() {
      const k = G.pick, c = G.cars[k], [lo, hi] = room(G.cars, G.s, k), a = G.s[k] - lo, b = hi - G.s[k];
      voice.textContent = `${k ? (c.len === 3 ? 'Lange auto' : 'Auto') + ' ' + k : 'De rode auto'}, ${c.h ? 'rij' : 'kolom'} ${c.line + 1}. ${c.h ? 'Links' : 'Boven'} ${a} vrij, ${c.h ? 'rechts' : 'onder'} ${b} vrij.`;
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
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === board) {
        handled();
        G.pick = ((G.pick ?? -1) + 1) % G.cars.length;
        sfx('tick'); draw(); tell();
        return;
      }
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [1, -1], ArrowRight: [1, 1] }[e.key];
      if (!d) return;
      handled();
      const k = G.pick ??= 0, [lo, hi] = room(G.cars, G.s, k), to = G.s[k] + d[1];
      if (+G.cars[k].h !== d[0] || to < lo || to > hi) { if (!e.repeat) sfx('clunk'); draw(); tell(); return; }
      drive(k, to);
      if (ready()) tell();
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to the car park, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, plaats ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
