// "Pong": bat the ball past Pip, or play with two on one screen. A mini game (see CONTRACT.md, round 5): a setup screen
// (level and number), the court, the result. The rules are in puzzle-pong-data.js, the drawings are below.
//
//   vv:pong:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:pong:prog:<level>  = { top, stars: { n: 1|2|3 }, best: { n: longest rally } }     opened and won
//   vv:pong:save:<level>  = { v: 1, n, moves: [me, Pip], hints: 0, when }     the score of a match that was left

import { PIP_SVG } from './pip.js';
import { W, L, EDGE, BALL, THICK, STEP, ITEM, LEVELS, MAX_N, match, half, tick, starsOf, restore } from './puzzle-pong-data.js';

const INK = '#2a2036', BLUE = '#58b7ff', RED = '#ff7a6b';
const THEMES = [
  { id: 'gras', name: 'Op het gras', mood: 'kas', sky: ['#4a9a5c', '#357a49'] },
  { id: 'strand', name: 'Op het strand', mood: 'strand', sky: ['#c9995a', '#a87840'] },
  { id: 'ijs', name: 'Op het ijs', mood: 'koraalrif', sky: ['#4b8fc4', '#2f6b9c'] },
  { id: 'kermis', name: 'Op de kermis', mood: 'kermis', sky: ['#a8528a', '#7b356a'] },
  { id: 'ruimte', name: 'In de ruimte', mood: 'ruimteschip', sky: ['#2f2d66', '#1a193e'] },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5v38" stroke="#3b2a20" stroke-width="2.400" stroke-dasharray="4 4" opacity=".55"/><g stroke="#3b2a20" stroke-width="2.400"><rect x="5" y="20" width="7" height="20" rx="3.500" fill="#58b7ff"/><rect x="36" y="8" width="7" height="20" rx="3.500" fill="#ff7a6b"/><circle cx="28" cy="25" r="5.500" fill="#fff"/></g><path d="M15 33l3-2M19 30l3-2" stroke="#3b2a20" stroke-width="2.400" stroke-linecap="round"/></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: 'rustige bal', normaal: 'met verrassingen', moeilijk: 'snelle bal', meester: 'Pip op zijn best' };

export const info = {
  id: 'pong',
  title: 'Pong',
  tagline: 'Sla de bal voorbij Pip, of speel samen.',
  icon: ICON,
};

export const medals = [
  { id: 'pong', name: 'Gewonnen!', how: 'Win een wedstrijd Pong van Pip.', icon: 'check' },
  { id: 'pongster', name: 'Balkunstenaar', how: 'Haal 3 sterren in 5 wedstrijden Pong bij Moeilijk.', icon: 'star' },
  { id: 'pongmeester', name: 'Pongmeester', how: 'Haal 3 sterren in 5 wedstrijden Pong bij Meester.', icon: 'star' },
];

const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];

export function create(o) {
  const { before, store, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  function prog(level) {
    const v = store.get(`pong:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    const best = {};
    if (v?.best && typeof v.best === 'object') for (const [k, b] of Object.entries(v.best)) if (int(+k, 1, MAX_N) && int(b, 1, 9999)) best[+k] = b;
    return { top, stars, best };
  }
  function setup() {
    const v = store.get('pong:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`pong:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot wedstrijd ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'pong';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'pong-title');
    home.innerHTML = `
      <div class="menu-inner page-inner pg-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="pong-title" tabindex="-1">Pong</h1>
            <p class="page-sub">Laat de bal niet langs je plank. Speel tegen Pip, of samen.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="pg-panel">
          <fieldset class="pg-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="pg-level" value="${l}"><span class="pg-tile"><span class="pg-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="pg-pick" role="group" aria-label="Welke wedstrijd">
            <button class="btn pg-prev" type="button" aria-label="Vorige wedstrijd">${ico('back')}</button>
            <div class="pg-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn pg-next" type="button" aria-label="Volgende wedstrijd">${ico('back')}</button>
          </div>
          <button class="btn primary big pg-start" type="button">${ico('play')}<span>Tegen Pip</span></button>
          <button class="btn big pg-two" type="button">Met z’n tweeën</button>
        </div>
      </div>`;
    before.before(home);

    // ---- the court --------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'pong-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Pong');
    play.innerHTML = `
      <header class="pg-top">
        <button class="glass-btn pg-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass pg-name"><b></b><small></small></div>
        <button class="glass-btn pg-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="pg-say" role="status" aria-live="polite"></p>
      <div class="pg-stage"><div class="pg-board" role="application" tabindex="0" aria-label="Het veld. Met de pijltjes beweeg je je plank, met Enter begin je of neem je pauze."><canvas aria-hidden="true"></canvas></div></div>
      <span class="pg-voice" aria-live="assertive"></span>
      <footer class="pg-foot">
        <button class="btn pg-pause" type="button" aria-label="Pauze">${ico('pause')}<span>Pauze</span></button>
        <button class="btn pg-empty" type="button" aria-label="Opnieuw beginnen">${ico('redo')}<span>Opnieuw</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'pong-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'pong-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.pg-stage'), board = $('.pg-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.pg-say'), voice = $('.pg-voice');
    const mute = $('.pg-mute'), pauseBtn = $('.pg-pause'), emptyBtn = $('.pg-empty');
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0, pip = null;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const status = () => {
      const { s } = G;
      if (G.paused) return 'Pauze';
      if (!G.on) return s.two ? 'Ieder een eigen kant. Schuif met je vinger!' : 'Schuif met je vinger om je plank te bewegen.';
      return `Wie het eerst ${s.r.goal} punten heeft, wint`;
    };

    // ---- painting ----------------------------------------------------------------------------------
    // The rules have the court standing up. On a wide screen it lies down: side 0 is then on the left.
    async function pipPicture() {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="352" height="320" viewBox="-44 -40 88 80">${PIP_SVG}</svg>`);
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 352; c.height = 320;
      c.getContext('2d').drawImage(img, 0, 0);
      return c;
    }
    let wide = false;
    const at = (x, y) => (wide ? [L - y, x] : [x, y]);
    function box(x, y, w, h, r) { const [a, b] = at(x, y), [p, q] = wide ? [h, w] : [w, h]; ctx.beginPath(); ctx.roundRect(a - p / 2, b - q / 2, p, q, r); }
    function paintGround() {
      const c = ground.getContext('2d'), [a, b] = G.theme.sky, w = wide ? L : W, h = wide ? W : L;
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / w;
      c.setTransform(k, 0, 0, k, 0, 0);
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      // stripes, as on a mown field
      c.fillStyle = 'rgba(255, 255, 255, .05)';
      for (let i = 0; i < L; i += 4) { if (wide) c.fillRect(i, 0, 2, W); else c.fillRect(0, i, W, 2); }
      c.strokeStyle = 'rgba(255, 255, 255, .55)'; c.lineWidth = 0.09;
      c.beginPath(); c.arc(w / 2, h / 2, 1.9, 0, 7); c.stroke();
      c.setLineDash([0.45, 0.35]); c.beginPath(); if (wide) { c.moveTo(L / 2, 0); c.lineTo(L / 2, W); } else { c.moveTo(0, L / 2); c.lineTo(W, L / 2); } c.stroke(); c.setLineDash([]);
    }
    const PICT = {
      groot: (c) => { c.beginPath(); c.moveTo(-0.42, 0); c.lineTo(-0.18, -0.24); c.lineTo(-0.18, 0.24); c.closePath(); c.moveTo(0.42, 0); c.lineTo(0.18, -0.24); c.lineTo(0.18, 0.24); c.closePath(); c.rect(-0.2, -0.08, 0.4, 0.16); },
      klein: (c) => { c.beginPath(); c.moveTo(-0.08, 0); c.lineTo(-0.34, -0.24); c.lineTo(-0.34, 0.24); c.closePath(); c.moveTo(0.08, 0); c.lineTo(0.34, -0.24); c.lineTo(0.34, 0.24); c.closePath(); },
      bal: (c) => { c.beginPath(); c.arc(-0.17, 0.08, 0.2, 0, 7); c.moveTo(0.4, -0.1); c.arc(0.2, -0.1, 0.2, 0, 7); },
    };
    const GOOD = { groot: '#8be07a', klein: '#ffb36b', bal: '#ffe37a' };
    function word(text, x, y, size, turn = false, alpha = 1) {
      const c = ctx, [a, b] = at(x, y);
      c.save(); c.translate(a, b); if (turn && !wide) c.rotate(Math.PI);           // the second player reads from the other side
      c.globalAlpha = alpha; c.font = `900 ${size}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, size * 0.05); c.restore();
    }
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const { s } = G, c = ctx, still = o.reduced();
      if (G.on && !G.paused && !G.won) {
        // Fixed steps, so that it goes equally fast on every screen. After a hitch it goes on where it was.
        G.rest = Math.min(0.05, G.rest + (now - (G.last || now)) / 1000);
        while (G.rest >= STEP && !s.over) { G.rest -= STEP; keysMove(); for (const e of tick(s)) heard(e, now); }
      }
      G.last = now;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      const k0 = canvas.width / (wide ? L : W);
      c.setTransform(k0, 0, 0, k0, 0, 0);
      word(s.score[0], wide ? 1.5 : W / 2, L * 0.75, 2.3, false, 0.42);
      word(s.score[1], wide ? 1.5 : W / 2, L * 0.25, 2.3, s.two, 0.42);
      if (s.item) {
        const [x, y] = at(s.item.x, s.item.y), b = still ? 1 : 1 + Math.sin(now / 250) * 0.06;
        c.save(); c.translate(x, y); c.scale(b, b); c.beginPath(); c.arc(0, 0, ITEM, 0, 7); c.fillStyle = GOOD[s.item.kind]; c.fill(); c.lineWidth = 0.11; c.strokeStyle = INK; c.stroke(); PICT[s.item.kind](c); c.fillStyle = INK; c.fill(); c.restore();
      }
      // Pip runs along behind his bat
      if (!s.two) { const hop = G.cheer === 1 && !still ? Math.abs(Math.sin(now / 140)) * 0.25 : 0, [x, y] = wide ? [L - 0.72, s.bat[1]] : [s.bat[1], 0.7]; c.drawImage(pip, x - 0.77, y - 0.7 - hop, 1.54, 1.4); }
      for (const i of [0, 1]) {
        const y = i ? EDGE : L - EDGE, back = clamp(1 - (now - (G.hit[i] || -999)) / 130, 0, 1) * (still ? 0 : 0.16), h = half(s, i);
        box(s.bat[i], y + (i ? -back : back), h * 2, THICK, THICK / 2);
        c.fillStyle = i ? RED : BLUE; c.fill(); c.lineWidth = 0.1; c.strokeStyle = s.big[i] ? GOOD.groot : s.small[i] ? GOOD.klein : INK; c.stroke();
      }
      G.trail = still || G.paused ? [] : G.trail.filter((t) => now - t.t0 < 160);
      for (const t of G.trail) { const [x, y] = at(t.x, t.y), a = 1 - (now - t.t0) / 160; c.beginPath(); c.arc(x, y, BALL * (0.4 + a * 0.5), 0, 7); c.fillStyle = `rgba(255, 255, 255, ${a * 0.25})`; c.fill(); }
      for (const b of s.balls) {
        if (!still && G.on) G.trail.push({ x: b.x, y: b.y, t0: now });
        const [x, y] = at(b.x, b.y); c.beginPath(); c.arc(x, y, BALL, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.09; c.strokeStyle = INK; c.stroke();
      }
      if (!s.balls.length && !s.over) {
        // The ball that is about to go, with a ring that closes.
        const [x, y] = at(W / 2, L / 2); c.beginPath(); c.arc(x, y, BALL, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.09; c.strokeStyle = INK; c.stroke();
        if (G.on) { c.beginPath(); c.arc(x, y, 0.75, -Math.PI / 2, -Math.PI / 2 + clamp(s.wait, 0, 1) * Math.PI * 2); c.lineWidth = 0.14; c.strokeStyle = '#ffe37a'; c.stroke(); }
      }
      G.bits = G.bits.filter((b) => {
        const t = (now - b.t0) / 600; if (t >= 1 || still) return false;
        const [x, y] = at(b.x + b.dx * t, b.y + b.dy * t); c.beginPath(); c.arc(x, y, 0.2 * (1 - t), 0, 7); c.fillStyle = b.c; c.fill(); return true;
      });
      if (!G.on || G.paused) {
        c.fillStyle = 'rgba(20, 15, 35, .5)'; c.fillRect(0, 0, 40, 40);
        const [x, y] = at(W / 2, L / 2); c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(x - 0.45, y - 0.75); c.lineTo(x + 0.85, y); c.lineTo(x - 0.45, y + 0.75); c.closePath(); c.fillStyle = '#d2650f'; c.fill();
        c.font = '900 .72px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(G.on ? 'Tik om verder te gaan' : 'Tik om te beginnen', x, y + 2.45);
      }
      if ((G.on && !G.paused && !G.won) || G.bits.length || (G.cheer === 1 && !still)) draw();
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    function layout() {
      if (!G) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      wide = w > h;
      cs = Math.min((w - 6) / (wide ? L : W), (h - 6) / (wide ? W : L), 80);
      board.style.width = `${cs * (wide ? L : W)}px`;
      board.style.height = `${cs * (wide ? W : L)}px`;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cs * (wide ? L : W) * dpr); canvas.height = Math.round(cs * (wide ? W : L) * dpr);
      G.trail = [];
      paintGround();
      cancelAnimationFrame(raf);
      paint(performance.now());
    }
    new ResizeObserver(layout).observe(stage);

    // ---- playing ------------------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won;
    const who = (i) => (G.s.two ? ['Blauw', 'Rood'][i] : ['Jij', 'Pip'][i]);
    function heard(e, now) {
      const { s } = G;
      if (e === 'wall') { sfx('tick'); return; }
      if (e === 'hit0' || e === 'hit1') { G.hit[+e[3]] = now; sfx('pin'); return; }
      if (e === 'serve') { G.cheer = null; return; }
      if (Array.isArray(e)) {
        const [kind, i] = e;
        sfx('hint');
        say({ groot: `${who(i)} krijgt een grote plank!`, klein: !s.two && i ? 'Jouw plank wordt klein!' : `De plank van ${s.two ? who(1 - i) : 'Pip'} wordt klein!`, bal: 'Een bal erbij!' }[kind], 2200);
        return;
      }
      const i = +e[5], c = i ? RED : BLUE;
      for (let k = 0; k < 12; k++) G.bits.push({ x: W / 2, y: L / 2, dx: Math.cos(k * 0.52) * 3, dy: Math.sin(k * 0.52) * 3, c: k % 2 ? '#fff' : c, t0: now });
      if (!i || s.two) { sfx('combo', Math.min(8, 1 + s.score[i])); buzz('find'); } else sfx('miss');
      G.cheer = i;
      say(`Punt voor ${G.s.two ? who(i) : i ? 'Pip' : 'jou'}!`, 1500);
      voice.textContent = `${s.score[0]} tegen ${s.score[1]}`;
      save();
      if (s.over) out();
    }
    function buttons() {
      pauseBtn.disabled = !G || G.won || !G.on;
      emptyBtn.disabled = !G || G.won || !(G.s.score[0] + G.s.score[1] || G.on);
      pauseBtn.querySelector('use').setAttribute('href', G?.paused ? '#i-play' : '#i-pause');
      pauseBtn.querySelector('span').textContent = G?.paused ? 'Verder' : 'Pauze';
      pauseBtn.setAttribute('aria-label', G?.paused ? 'Verder spelen' : 'Pauze');
    }
    function go() { G.on = true; G.paused = false; G.last = 0; G.rest = 0; sfx('click'); buttons(); say(status()); draw(); }
    function pause() {
      if (!ready() || !G.on) return;
      if (G.paused) { go(); return; }
      G.paused = true;
      sfx('click'); buttons(); say(status()); draw();
    }
    function empty() {
      if (!ready()) return;
      sfx('whoosh');
      const { level, n } = G, { two } = G.s;
      store.set(`pong:save:${level}`, two ? store.get(`pong:save:${level}`, null) : null);
      start(level, n, two);
    }
    // Nobody misses a ball because of a message or another app.
    document.addEventListener('visibilitychange', () => { if (document.hidden && ready() && G.on && !G.paused) pause(); });
    window.addEventListener('blur', () => { if (ready() && G.on && !G.paused) pause(); });
    function save() {
      if (!G || G.won || G.s.two || G.s.over) return;
      const { score } = G.s;
      store.set(`pong:save:${G.level}`, score[0] + score[1] ? { v: 1, n: G.n, moves: score, hints: 0, when: Date.now() } : null);
    }

    // ---- out -----------------------------------------------------------------------------------------
    function out() {
      G.won = true;                                                            // over, whoever won
      const mine = token, { level, n, s } = G, stars = s.two ? 0 : starsOf(s.score);
      o.count?.('klaar', level, { soort: s.two ? 'samen' : 'alleen' });
      if (!s.two) store.set(`pong:save:${level}`, null);
      if (stars) {
        const pr = prog(level);
        G.was = pr.best[n] || 0;
        pr.best[n] = Math.max(G.was, s.longest, 1);
        pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
        pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
        store.set(`pong:prog:${level}`, pr);
        store.set('pong:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
        const full = Object.values(pr.stars).filter((k) => k === 3).length >= 5;
        o.award(['pong', full && level === 'moeilijk' && 'pongster', full && level === 'meester' && 'pongmeester'].filter(Boolean));
      }
      G.stars = stars;
      buttons();
      draw();
      later(() => { if (mine === token) result(); }, o.reduced() ? 400 : 1100);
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
      const { level, n, stars, s } = G, { two, score, longest } = s, first = score[0] > score[1], won = two || first;
      const fresh = stars && themeOf(n + 1) !== themeOf(n);
      const title = two ? `${first ? 'Blauw' : 'Rood'} wint!` : first ? 'Gewonnen!' : 'Pip wint!';
      const text = `Het werd <b>${score[0]} – ${score[1]}</b>. ${!won ? score[1] - score[0] < 3 ? 'Dat was spannend! Nog een keer?' : 'Volgende keer beter!' : `De langste slagenwisseling was ${longest} ${longest === 1 ? 'slag' : 'slagen'}.`}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Pong · ${two ? 'met z’n tweeën' : `${NAMES[level]} · wedstrijd ${n}`}</p>
          <h2 id="pong-win-title">${title}</h2>
          ${stars ? `<div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>` : ''}
          <p class="pg-verdict">${text}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}</p>
          <div class="win-actions">
            ${stars ? `<button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende wedstrijd</span></button>` : ''}
            <button class="btn ${stars ? '' : 'primary '}big" type="button" data-again>${stars ? 'Nog een keer' : 'Revanche'}</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (q, f) => $(q, win)?.addEventListener('click', () => { sfx('click'); f(); });
      on('[data-next]', () => start(level, Math.min(MAX_N, n + 1)));
      on('[data-again]', () => start(level, n, two));
      on('[data-home]', () => openHome());
      cancelAnimationFrame(raf);                                               // the painting stops under the dialog
      raf = 0;
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const q of document.querySelectorAll('.screen')) q.inert = true;    // Tab stays in the dialog
      sfx(won ? 'win' : 'clunk');
      if (won) buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 300 + k * 300);
      if (won && !o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $(stars ? '[data-next]' : '[data-again]', win).focus({ preventScroll: true });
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
    async function start(level, n, two = false) {
      clear();
      const mine = token, kept = two ? null : saved(level), theme = themeOf(n), score = kept?.n === n ? restore(level, kept.moves) : null;
      store.set('pong:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, theme, s: match(level, n, { two, score: score || [0, 0], seed: Math.floor(Math.random() * 1e9) }), on: false, paused: false, rest: 0, last: 0, hit: [], trail: [], bits: [], cheer: null, ready: false, won: false, readyAt: performance.now() + 250 };
      play.dataset.theme = theme.id;
      $('.pg-name b').textContent = two ? 'Samen' : `Wedstrijd ${n}`;
      $('.pg-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level, { soort: two ? 'samen' : 'alleen' });
      document.title = 'Pong · Verborgen Voorwerpen';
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
        if (mine === token) openHome('Het veld kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="pg-level"]')) r.checked = r.value === level;
      $('.pg-which b', home).textContent = `Wedstrijd ${n}`;
      $('.pg-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.pg-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.pg-prev', home).disabled = n <= 1;
      $('.pg-next', home).disabled = n >= pr.top;
      $('.pg-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Tegen Pip';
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
      const level = $('[name="pg-level"]:checked', home).value;
      store.set('pong:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('pong:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.pg-prev', home).addEventListener('click', () => step(-1));
    $('.pg-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.pg-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.pg-back').addEventListener('click', () => { sfx('click'); openHome(); });
    pauseBtn.addEventListener('click', pause);
    emptyBtn.addEventListener('click', empty);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    $('.pg-two', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level], true); });

    // ---- fingers, mouse ------------------------------------------------------------------------------
    // The bat goes where the finger is, anywhere on the screen. With two everybody has their own half, and their own finger.
    const fingers = new Map();
    function place(e) {
      const r = board.getBoundingClientRect(), a = (e.clientX - r.left) / cs, b = (e.clientY - r.top) / cs;
      return wide ? [b, L - a] : [a, b];
    }
    stage.addEventListener('pointerdown', (e) => {
      if (!ready() || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (!G.on || G.paused) { go(); board.focus({ preventScroll: true }); }
      const [x, y] = place(e), side = G.s.two && y < L / 2 ? 1 : 0;
      fingers.set(e.pointerId, side);
      try { stage.setPointerCapture(e.pointerId); } catch { /* gone already */ }
      G.s.want[side] = x;
    });
    play.addEventListener('pointermove', (e) => {
      if (!ready() || !G.on || G.paused) return;
      const [x, y] = place(e), side = fingers.get(e.pointerId) ?? (e.pointerType === 'mouse' ? (G.s.two && y < L / 2 ? 1 : 0) : null);
      if (side !== null) G.s.want[side] = x;
    });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(t, (e) => fingers.delete(e.pointerId));
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    const down = new Set();
    const KEYS = { ArrowLeft: [0, -1], ArrowUp: [0, -1], ArrowRight: [0, 1], ArrowDown: [0, 1], a: [1, -1], w: [1, -1], d: [1, 1], s: [1, 1] };
    function keysMove() {
      for (const k of down) { const [i, d] = KEYS[k]; if (!i || G.s.two) G.s.want[i] = clamp(G.s.bat[i] + d * 14 * STEP, 0, W); }
    }
    const letter = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
    window.addEventListener('keyup', (e) => down.delete(letter(e)));
    window.addEventListener('blur', () => down.clear());
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey || e.metaKey || e.ctrlKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready()) return;
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === board) { handled(); if (!e.repeat) { if (G.on) pause(); else go(); } return; }
      if (e.key === 'p' || e.key === 'P') { handled(); if (!e.repeat) pause(); return; }
      if (KEYS[letter(e)]) { handled(); down.add(letter(e)); }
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
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, wedstrijd ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
