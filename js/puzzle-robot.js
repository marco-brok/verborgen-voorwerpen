// "Pip de robot": lay down commands, press Start, and Pip does exactly what they say. The first steps of programming, for
// about six years old; from Moeilijk on there are tricks (small programs that can be used again and again). A
// game of its own (see CONTRACT.md, round 5): a setup screen (level and field number), the field, the result. The
// rules are in puzzle-robot-data.js, the fields in puzzle-robot-fields.js, the drawings are below.
//
//   vv:robot:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:robot:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:robot:save:<level>  = { v: 1, n, moves: [[letter]], hints, when }         the program so far, row by row

import { LEVELS, MAX_N, makeField, begin, run, help } from './puzzle-robot-data.js';

const INK = '#3b2a20';
const THEMES = [
  { id: 'vijver', name: 'In de vijver', mood: 'kas', floor: ['#a9d977', '#9dce6b'], side: '#6f9f45', water: '#5fb2dc', back: '#3f86ad' },
  { id: 'strand', name: 'Aan zee', mood: 'strand', floor: ['#f7dfa4', '#f1d594'], side: '#cfa75d', water: '#4fc0c9', back: '#2f8f99' },
  { id: 'lab', name: 'In de werkplaats', mood: 'werkplaats', floor: ['#d5dbe6', '#c8d0de'], side: '#909bb0', water: '#5b6f94', back: '#415171' },
  { id: 'ijs', name: 'Op het ijs', mood: 'kerstkamer', floor: ['#f3faff', '#e4f1fa'], side: '#a9c8de', water: '#3f7fb5', back: '#2c608d' },
  { id: 'maan', name: 'Op de maan', mood: 'ruimteschip', floor: ['#cfc8e6', '#c2b9dd'], side: '#8a7fb0', water: '#372f5e', back: '#241e45' },
];
const line = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CMD = {
  V: { name: 'Vooruit', icon: line('M12 20V5M5.500 11.500L12 5l6.500 6.500') },
  L: { name: 'Draai naar links', icon: line('M19 19v-5a6 6 0 0 0-6-6H5M9.500 3.500L5 8l4.500 4.500') },
  R: { name: 'Draai naar rechts', icon: line('M5 19v-5a6 6 0 0 1 6-6h8M14.500 3.500L19 8l-4.500 4.500') },
  J: { name: 'Springen', icon: line('M4 18C5 7 17 5 19.500 15M14.500 12l5 3.500 2.500-5.500M11 20h2') },
  A: { name: 'Kunstje ster', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.700.8-5 4.600 1.300 6.700L12 17.500l-5.900 3.300 1.300-6.700-5-4.600 6.700-.8z" fill="currentColor"/></svg>' },
  B: { name: 'Kunstje ruit', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8.500 10L12 22 3.500 12z" fill="currentColor"/></svg>' },
};
const PIPJE = '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="#3b2a20" stroke-width="1.500" stroke-linejoin="round"><path d="M9 6l3-5 3 5z" fill="#f2a33c"/><ellipse cx="12" cy="13" rx="8" ry="9" fill="#33415f"/><circle cx="8.500" cy="9.500" r="2.800" fill="#fff"/><circle cx="15.500" cy="9.500" r="2.800" fill="#fff"/><circle cx="12" cy="16.500" r="3" fill="#ffe14d"/></g></svg>';

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M24 8V4" fill="none"/><circle cx="24" cy="4" r="2" fill="#ffe14d"/><rect x="9" y="9" width="30" height="22" rx="8" fill="#33415f"/><circle cx="18" cy="18" r="5" fill="#fff"/><circle cx="30" cy="18" r="5" fill="#fff"/><path d="M20.500 24h7L24 29z" fill="#f2a33c"/><rect x="3" y="34" width="12.500" height="11" rx="3" fill="#5aa9e6"/><rect x="17.800" y="34" width="12.500" height="11" rx="3" fill="#f7c22f"/><rect x="32.500" y="34" width="12.500" height="11" rx="3" fill="#7cc576"/></g><g fill="#3b2a20"><circle cx="18" cy="18" r="2"/><circle cx="30" cy="18" r="2"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '2 tot 6 opdrachten', normaal: 'Langere wegen', moeilijk: 'Met een kunstje', meester: 'Kunstjes in kunstjes' };

export const info = {
  id: 'robot',
  title: 'Pip de robot',
  tagline: 'Vertel Pip met pijltjes waar hij heen moet.',
  icon: ICON,
};

export const medals = [
  { id: 'robot', name: 'Eerste programma', how: 'Laat Pip de robot alle batterijen pakken.', icon: 'check' },
  { id: 'robotster', name: 'Programmeur', how: 'Haal 3 sterren op 5 velden van Pip de robot bij Moeilijk.', icon: 'star' },
  { id: 'robotmeester', name: 'Robotmeester', how: 'Haal 3 sterren op 5 velden van Pip de robot bij Meester.', icon: 'star' },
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
    const v = store.get(`robot:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('robot:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`robot:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot veld ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'robot';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'robot-title');
    home.innerHTML = `
      <div class="menu-inner page-inner rb-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="robot-title" tabindex="-1">Pip de robot</h1>
            <p class="page-sub">Leg pijltjes neer, druk op Start en kijk wat Pip doet.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="rb-panel">
          <fieldset class="rb-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="rb-level" value="${l}"><span class="rb-tile"><span class="rb-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="rb-pick" role="group" aria-label="Welk veld">
            <button class="btn rb-prev" type="button" aria-label="Vorig veld">${ico('back')}</button>
            <div class="rb-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn rb-next" type="button" aria-label="Volgend veld">${ico('back')}</button>
          </div>
          <button class="btn primary big rb-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the field ------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'robot-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Pip de robot');
    play.innerHTML = `
      <header class="rb-top">
        <button class="glass-btn rb-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass rb-name"><b></b><small></small></div>
        <button class="glass-btn rb-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="rb-say" role="status" aria-live="polite"></p>
      <div class="rb-stage"><div class="rb-board" role="application" tabindex="0" aria-label="Het veld. Met de pijltjes leg je opdrachten neer: omhoog is vooruit, links en rechts is draaien, spatie is springen. Enter is Start."><canvas aria-hidden="true"></canvas></div></div>
      <div class="rb-prog"></div>
      <button class="btn primary rb-go" type="button">${ico('play')}<span>Start</span></button>
      <div class="rb-keys" role="group" aria-label="Opdrachten"></div>
      <span class="rb-voice" aria-live="assertive"></span>
      <footer class="rb-foot">
        <button class="btn rb-undo" type="button" aria-label="Laatste opdracht weghalen">${ico('redo')}</button>
        <button class="btn rb-empty" type="button" aria-label="Alles weghalen">${ico('close')}</button>
        <button class="btn rb-hint" type="button" aria-label="Hint: een goede opdracht erbij">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'robot-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'robot-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.rb-stage'), board = $('.rb-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.rb-say'), voice = $('.rb-voice');
    const mute = $('.rb-mute'), undoBtn = $('.rb-undo'), emptyBtn = $('.rb-empty'), hintBtn = $('.rb-hint'), goBtn = $('.rb-go'), progBox = $('.rb-prog'), keysBox = $('.rb-keys');
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const status = () => {
      if (G.rows.some((r) => r.length)) return 'Klaar? Druk op Start!';
      if (G.f.slots.length > 1) return G.level === 'meester' ? 'Kunstjes zijn kleine programma’s. Een kunstje mag ook een kunstje doen!' : 'De paarse ster doet alles wat in de paarse rij staat.';
      return 'Leg pijltjes neer voor Pip en druk op Start. Pak alle batterijen!';
    };

    // ---- painting ----------------------------------------------------------------------------------
    const rect = (c, x, y, w, h, r, fill, line = 0, stroke = INK) => {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); }
    };
    function paintGround() {
      const { theme, f } = G, { w, h } = f, c = ground.getContext('2d');
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / w;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = theme.water; c.fillRect(0, 0, w, h);
      c.lineCap = 'round'; c.lineWidth = 0.05; c.strokeStyle = 'rgba(255, 255, 255, .35)';
      f.floor.forEach((ok, i) => {
        const x = i % w, y = Math.floor(i / w);
        if (ok) return;
        c.beginPath(); c.moveTo(x + 0.25, y + 0.42); c.quadraticCurveTo(x + 0.35, y + 0.32, x + 0.45, y + 0.42); c.quadraticCurveTo(x + 0.55, y + 0.52, x + 0.65, y + 0.42); c.stroke();
      });
      f.floor.forEach((ok, i) => { if (ok) rect(c, i % w + 0.04, Math.floor(i / w) + 0.1, 0.92, 0.88, 0.16, theme.side, 0.04); });
      f.floor.forEach((ok, i) => { if (ok) rect(c, i % w + 0.04, Math.floor(i / w) + 0.04, 0.92, 0.86, 0.16, theme.floor[(i % w + Math.floor(i / w)) & 1], 0.04); });
      c.setLineDash([0.1, 0.12]); c.beginPath(); c.arc(f.at % w + 0.5, Math.floor(f.at / w) + 0.47, 0.33, 0, 7); c.strokeStyle = 'rgba(60, 40, 30, .4)'; c.lineWidth = 0.05; c.stroke(); c.setLineDash([]);
    }
    function drawBattery(x, y, now) {
      const c = ctx, hop = o.reduced() ? 0 : Math.sin(now / 400 + x) * 0.03;
      c.save(); c.translate(x + 0.5, y + 0.47 + hop);
      rect(c, -0.08, -0.32, 0.16, 0.1, 0.03, '#c9ced8', 0.04);
      rect(c, -0.18, -0.25, 0.36, 0.52, 0.08, '#58ad4a', 0.05);
      c.beginPath(); c.moveTo(0.04, -0.17); c.lineTo(-0.1, 0.04); c.lineTo(0, 0.04); c.lineTo(-0.04, 0.2); c.lineTo(0.1, -0.02); c.lineTo(0, -0.02); c.closePath(); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 0.025; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
      c.restore();
    }
    // Pip the robot from above, his beak pointing up.
    function drawPip(x, y, turn, big, now) {
      const c = ctx, oval = (a, b, p, q, fill, line = 0.045) => { c.beginPath(); c.ellipse(a, b, p, q, 0, 0, 7); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
      c.save(); c.translate(x + 0.5, y + 0.47);
      c.fillStyle = 'rgba(30, 20, 10, .22)'; c.beginPath(); c.ellipse(0, 0.06 + (big - 1) * 0.6, 0.34, 0.32, 0, 0, 7); c.fill();
      c.scale(big, big); c.rotate(turn * Math.PI / 2);
      for (const q of [-1, 1]) { rect(c, q * 0.31 - 0.07, -0.16, 0.14, 0.4, 0.06, '#4a4f5c', 0.04); }
      c.beginPath(); c.moveTo(-0.1, 0.2); c.lineTo(-0.13, 0.43); c.lineTo(0.13, 0.43); c.lineTo(0.1, 0.2); c.closePath(); c.fillStyle = '#1f7f86'; c.fill(); c.lineWidth = 0.045; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(-0.09, -0.27); c.lineTo(0, -0.46); c.lineTo(0.09, -0.27); c.closePath(); c.fillStyle = '#f2a33c'; c.fill(); c.stroke();
      oval(0, 0.03, 0.27, 0.32, '#33415f');
      oval(0, 0.13, 0.15, 0.15, '#fbf8f0', 0.03);
      for (const q of [-1, 1]) { oval(q * 0.13, -0.15, 0.095, 0.095, '#fff', 0.035); c.beginPath(); c.arc(q * 0.13, -0.18, 0.045, 0, 7); c.fillStyle = INK; c.fill(); }
      const lamp = G.run && !o.reduced() ? Math.sin(now / 90) > 0 : G.won;
      c.beginPath(); c.arc(0, 0.13, 0.07, 0, 7); c.fillStyle = lamp ? '#ffe14d' : '#e0594a'; c.fill(); c.lineWidth = 0.03; c.stroke();
      c.restore();
    }
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const { f } = G, { w } = f, c = ctx, still = o.reduced(), a = G.anim, k0 = canvas.width / w;
      let { at, dir } = G.s, big = 1, x = at % w, y = Math.floor(at / w), left = G.s.left;
      if (a) {
        const t = still ? 1 : clamp((now - a.t0) / a.ms, 0, 1), e = t * t * (3 - 2 * t), go = a.no ? Math.sin(t * Math.PI) * 0.62 : e;
        const [x1, y1] = a.wet || [x, y];
        x = a.x + (x1 - a.x) * go; y = a.y + (y1 - a.y) * go;
        dir = a.dir + a.turn * e;
        if (a.jump) big = 1 + Math.sin(t * Math.PI) * 0.28;
        if (t < 0.6) left = a.left;
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.setTransform(k0, 0, 0, k0, 0, 0);
      for (const i of left) drawBattery(i % w, Math.floor(i / w), now);
      if (G.won && !still) { dir += now / 300; big = 1.05 + Math.sin(now / 120) * 0.06; }
      drawPip(x, y, dir, big, now);
      // The batteries bob and Pip blinks: only while something goes on, so that a page left open does nothing.
      if (!still && (G.run || G.won)) draw();
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      cs = Math.min((W - 6) / G.f.w, (H - 6) / G.f.h, 116);
      board.style.width = `${cs * G.f.w}px`;
      board.style.height = `${cs * G.f.h}px`;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cs * G.f.w * dpr); canvas.height = Math.round(cs * G.f.h * dpr);
      paintGround();
      cancelAnimationFrame(raf);
      paint(performance.now());
    }
    new ResizeObserver(layout).observe(stage);

    // ---- the program ---------------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won && !G.run;
    const count = () => G.rows.reduce((a, r) => a + r.length, 0);
    function buttons() {
      undoBtn.disabled = !G || G.won || !!G.run || !(count() || G.kept);
      emptyBtn.disabled = !G || G.won || !!G.run || !count();
      hintBtn.disabled = !G || G.won || !!G.run;
      goBtn.disabled = !G || G.won;
      goBtn.classList.toggle('wait', ready() && G.rows[0].length > 0);        // something to start: the button draws the eye
      goBtn.innerHTML = G?.run ? `${ico('close')}<span>Stop</span>` : `${ico('play')}<span>Start</span>`;
      for (const b of keysBox.children) b.disabled = !G || G.won || !!G.run;
    }
    // The rows with their places. The place where the next command comes has a mark.
    function showRows(bad = null) {
      progBox.innerHTML = G.f.slots.map((k, r) => `<div class="rb-row r${r}${G.cur[0] === r ? ' now' : ''}" role="group" aria-label="${['Programma', 'Kunstje ster', 'Kunstje ruit'][r]}"><button class="rb-tag" type="button" data-row="${r}" aria-label="Verder in ${['het programma', 'kunstje ster', 'kunstje ruit'][r]}">${r ? CMD['.AB'[r]].icon : PIPJE}</button><div class="rb-slots">${Array.from({ length: k }, (_, i) => {
        const c = G.rows[r][i], here = G.cur[0] === r && G.cur[1] === i;
        return `<button class="rb-slot${c ? ` c${c}` : ''}${here ? ' here' : ''}${bad && bad[0] === r && bad[1] === i ? ' bad' : ''}" type="button" data-row="${r}" data-slot="${i}" aria-label="${c ? `${CMD[c].name}, weghalen` : 'Leeg'}">${c ? CMD[c].icon : ''}</button>`;
      }).join('')}</div></div>`).join('');
      buttons();
    }
    function changed(quiet) { G.kept = null; save(); showRows(); if (!quiet) say(status()); }
    function add(c) {
      if (!ready()) return;
      const [r, i] = G.cur;
      if (G.rows[r].length >= G.f.slots[r]) { sfx('clunk'); say('Deze rij is vol. Tik op een pijltje om het weg te halen.', 2800); return; }
      G.rows[r].splice(i, 0, c);
      G.cur = [r, i + 1];
      sfx('pin');
      changed();
    }
    function tapSlot(r, i) {
      if (!ready()) return;
      if (i < G.rows[r].length) { G.rows[r].splice(i, 1); G.cur = [r, i]; sfx('click'); changed(); return; }
      G.cur = [r, G.rows[r].length];
      sfx('tick');
      showRows();
    }
    function undo() {
      if (!ready()) return;
      // Right after starting over: that itself can be taken back.
      if (G.kept) { G.rows = G.kept; G.cur = [0, G.rows[0].length]; sfx('click'); changed(); return; }
      let [r, i] = G.cur;
      if (!i) { r = G.rows.findIndex((q) => q.length); if (r < 0) return; i = G.rows[r].length; }
      G.rows[r].splice(i - 1, 1);
      G.cur = [r, i - 1];
      sfx('click');
      changed();
    }
    function empty() {
      if (!ready() || !count()) return;
      const was = G.rows;
      G.rows = G.f.slots.map(() => []);
      G.cur = [0, 0];
      sfx('whoosh');
      changed();
      G.kept = was;
      buttons();
    }
    function hint() {
      if (!ready()) return;
      if (run(G.f, G.rows).done) { sfx('hint'); say('Dit programma klopt! Druk maar op Start.', 3000); return; }
      const q = help(G.f, G.rows);
      G.hints++;
      G.rows = q.rows;
      G.cur = [q.row, q.slot + 1];
      sfx('hint');
      changed(true);
      progBox.querySelector(`[data-row="${q.row}"][data-slot="${q.slot}"]`)?.classList.add('tip');
      say(`Deze is goed: ${CMD[q.rows[q.row][q.slot]].name.toLowerCase()}.`, 3000);
    }
    function save() {
      if (!G || G.won) return;
      store.set(`robot:save:${G.level}`, count() || G.hints ? { v: 1, n: G.n, moves: G.rows, hints: G.hints, when: Date.now() } : null);
    }

    // ---- Pip goes --------------------------------------------------------------------------------------
    function home0() { G.s = begin(G.f); G.anim = null; G.run = null; draw(); }
    function halt(text, bad = null) {
      home0();
      showRows(bad);
      if (text) say(text, 4200);
    }
    function go() {
      if (!G?.ready || G.won) return;
      if (G.run) { sfx('click'); halt('Pip staat weer klaar.'); return; }
      if (!G.rows[0].length) { sfx('clunk'); say(G.rows.some((r) => r.length) ? 'De bovenste rij is nog leeg. Daar begint Pip!' : 'Leg eerst een pijltje neer.', 2800); return; }
      const res = run(G.f, G.rows);
      G.run = { res, i: 0 };
      G.s = begin(G.f);
      sfx('click');
      say('Daar gaat Pip!');
      buttons();
      walkOn();
    }
    function walkOn() {
      const r = G.run, { steps, why } = r.res, me = r, q = steps[r.i];
      for (const el of progBox.querySelectorAll('.doing')) el.classList.remove('doing');
      if (!q || (why === 'long' && r.i > 45)) {
        const n = G.s.left.length;
        sfx('miss');
        later(() => { if (G?.run === me) halt(why === 'long' ? 'Pip blijft maar doorgaan zo! Verander iets.' : `Bijna! Nog ${n} ${n === 1 ? 'batterij' : 'batterijen'}.`); }, 700);
        return;
      }
      progBox.querySelector(`[data-row="${q.row}"][data-slot="${q.slot}"]`)?.classList.add('doing');
      const was = G.s, call = q.c === 'A' || q.c === 'B', { w } = G.f, ms = o.reduced() ? 260 : (call ? 200 : q.c === 'J' ? 520 : 430) * (r.i > 30 ? 0.45 : r.i > 14 ? 0.65 : 1);
      G.anim = { t0: performance.now(), ms: ms * 0.9, x: was.at % w, y: Math.floor(was.at / w), dir: was.dir, turn: q.c === 'L' ? -1 : q.c === 'R' ? 1 : 0, jump: q.c === 'J', no: q.s.no, wet: q.s.wet, left: was.left };
      G.s = q.s;
      const got = q.s.left.length < was.left.length;
      sfx(call ? 'combo' : q.c === 'J' ? 'whoosh' : 'tick', call ? 2 : undefined);
      draw();
      r.i++;
      if (q.s.no) {
        const [x, y] = q.s.wet, out = x < 0 || y < 0 || x >= w || y >= G.f.h;
        later(() => { if (G?.run === me) { sfx(out ? 'clunk' : 'plons'); buzz('miss'); } }, ms * 0.5);
        later(() => { if (G?.run === me) halt(out ? 'Boing! Daar houdt het veld op.' : 'Plons! Daar is water. Pip droogt zich af.', [q.row, q.slot]); }, ms + 700);
        return;
      }
      if (got) later(() => { if (G?.run === me) { sfx('find'); buzz('find'); } }, ms * 0.6);
      later(() => { if (G?.run !== me) return; if (r.i === steps.length && r.res.done) out(); else walkOn(); }, ms);
    }

    // ---- out -----------------------------------------------------------------------------------------
    function out() {
      G.won = true;
      G.run = null;
      G.anim = null;
      for (const el of progBox.querySelectorAll('.doing')) el.classList.remove('doing');
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`robot:prog:${level}`, pr);
      store.set(`robot:save:${level}`, null);
      store.set('robot:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['robot', full && level === 'moeilijk' && 'robotster', full && level === 'meester' && 'robotmeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('Alle batterijen!');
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
      const { level, n, hints, stars, best } = G, did = count();
      const fresh = themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const verdict = `${did} ${did === 1 ? 'opdracht' : 'opdrachten'}${hints ? ` en ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}. ${did <= best ? G.f.slots.length > 1 ? 'Wat een slim programma!' : 'Korter kan niet. Knap!' : `Het kan ook in ${best}!`}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Pip de robot · ${NAMES[level]} · veld ${n}</p>
          <h2 id="robot-win-title">Goed geprogrammeerd!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="rb-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgend veld</span></button>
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

    // ---- a field ----------------------------------------------------------------------------------------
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
    function start(level, n) {
      clear();
      const mine = token, kept = saved(level), f = makeField(level, n), { best } = f, theme = themeOf(n);
      const fine = kept && kept.n === n && Array.isArray(kept.moves) && f.slots.every((k, r) => Array.isArray(kept.moves[r]) && kept.moves[r].length <= k && kept.moves[r].every((c) => 'VLRJAB'.slice(0, 3 + f.slots.length).includes(c)));
      const rows = f.slots.map((_, r) => (fine ? kept.moves[r].slice() : []));
      store.set('robot:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, f, best, theme, rows, s: begin(f), cur: [0, rows[0].length], anim: null, run: null, hints: kept?.n === n ? kept.hints : 0, kept: null, ready: false, won: false };
      keysBox.innerHTML = [...'VLRJAB'.slice(0, 3 + f.slots.length)].map((c) => `<button class="rb-key c${c}" type="button" data-c="${c}" aria-label="${CMD[c].name}">${CMD[c].icon}</button>`).join('');
      play.dataset.theme = theme.id;
      $('.rb-name b').textContent = `Veld ${n}`;
      $('.rb-name small').textContent = theme.name;
      say(status());
      syncMute();
      showRows();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Pip de robot · Verborgen Voorwerpen';
      music.mood(theme.mood);
      sfx('whoosh');
      try {
        G.ready = true;
        layout();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('Het veld kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="rb-level"]')) r.checked = r.value === level;
      $('.rb-which b', home).textContent = `Veld ${n}`;
      $('.rb-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.rb-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.rb-prev', home).disabled = n <= 1;
      $('.rb-next', home).disabled = n >= pr.top;
      $('.rb-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="rb-level"]:checked', home).value;
      store.set('robot:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('robot:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.rb-prev', home).addEventListener('click', () => step(-1));
    $('.rb-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.rb-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.rb-back').addEventListener('click', () => { sfx('click'); openHome(); });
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


    goBtn.addEventListener('click', go);
    keysBox.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) add(b.dataset.c); });
    progBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-row]');
      if (!b || !ready()) return;
      const r = +b.dataset.row;
      tapSlot(r, b.dataset.slot === undefined ? G.rows[r].length : +b.dataset.slot);
      progBox.querySelector(b.dataset.slot === undefined ? `.rb-tag[data-row="${r}"]` : `[data-row="${r}"][data-slot="${b.dataset.slot}"]`)?.focus({ preventScroll: true });
    });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (onPlay && win.hidden && (e.metaKey || e.ctrlKey) && e.key === 'z') { handled(); undo(); return; }
      if (e.metaKey || e.ctrlKey) return;
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !G?.ready || G.won) return;
      const onBoard = document.activeElement === board || document.activeElement === document.body;
      if (e.key === 'Enter' && onBoard) { handled(); go(); return; }
      if (!ready()) return;
      if (e.key === 'h' || e.key === 'H') { handled(); hint(); return; }
      if (e.key === 'Backspace') { handled(); undo(); return; }
      const c = { ArrowUp: 'V', ArrowLeft: 'L', ArrowRight: 'R', j: 'J', J: 'J', 1: 'A', 2: 'B' }[e.key] || (e.key === ' ' && onBoard ? 'J' : '');
      if (e.key === 'ArrowDown') { handled(); const r = (G.cur[0] + 1) % G.f.slots.length; G.cur = [r, G.rows[r].length]; sfx('tick'); showRows(); voice.textContent = ['Programma', 'Kunstje ster', 'Kunstje ruit'][r]; return; }
      if (!c || (c === 'A' && G.f.slots.length < 2) || (c === 'B' && G.f.slots.length < 3)) return;
      handled();
      add(c);
      voice.textContent = `${CMD[c].name}, plek ${G.cur[1]}`;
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
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, veld ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
