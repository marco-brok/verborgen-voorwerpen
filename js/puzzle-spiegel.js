// "Spiegelstralen": turn the mirrors until the light of the torch reaches every lamp. A game of its own (see
// CONTRACT.md, round 5): a setup screen (level and room number), the room, the result. The rules are in
// puzzle-spiegel-data.js, the rooms in puzzle-spiegel-rooms.js, the drawings are below.
//
//   vv:spiegel:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:spiegel:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:spiegel:save:<level>  = { v: 1, n, moves: [mirror], hints, when }           the turns so far, done again on opening

import { LEVELS, MAX_N, DX, DY, makeRoom, trace, solved, wrong } from './puzzle-spiegel-data.js';

const INK = '#2a2036';
const THEMES = [
  { id: 'zolder', name: 'Op de donkere zolder', mood: 'zolder', floor: ['#3a3266', '#342c5d'], gap: '#2a2350', block: ['#a9825c', '#7d5c3f'], back: '#241f45' },
  { id: 'grot', name: 'In de grot', mood: 'koraalrif', floor: ['#2c4a57', '#27424e'], gap: '#1f3640', block: ['#8b9aa3', '#64727b'], back: '#1a2d36' },
  { id: 'kasteel', name: 'Kasteel bij nacht', mood: 'ridderzaal', floor: ['#4a3552', '#432f4a'], gap: '#35243c', block: ['#a798b5', '#7c6d8b'], back: '#2b1d31' },
  { id: 'ruimte', name: 'In het ruimteschip', mood: 'ruimteschip', floor: ['#28375f', '#233156'], gap: '#1a2545', block: ['#b9c3d6', '#8792a8'], back: '#141c36' },
  { id: 'bos', name: 'Het bos in het donker', mood: 'camping', floor: ['#2d4a38', '#284231'], gap: '#1f3527', block: ['#9a7a58', '#6f563c'], back: '#182a1f' },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 34h27V13" fill="none" stroke="#fff3b8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="M5 34h27V13" fill="none" stroke="#f7b500" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#3b2a20" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M22 41.500L40 23.500l3.500 3.500-18 18z" fill="#dfe8f2"/><path d="M28 17h8v4h-8z" fill="#8a8f9c"/><circle cx="32" cy="10.500" r="7.500" fill="#ffd640"/><path d="M3 29h7l4-3v16l-4-3H3z" fill="#d9583f"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '1 of 2 lampen', normaal: '2 of 3 lampen', moeilijk: 'Geel en blauw licht', meester: 'Met halve spiegels' };

export const info = {
  id: 'spiegel',
  title: 'Spiegelstralen',
  tagline: 'Draai de spiegels, steek de lampen aan.',
  icon: ICON,
};

export const medals = [
  { id: 'spiegel', name: 'Lichtpuntje', how: 'Laat bij Spiegelstralen alle lampen branden.', icon: 'check' },
  { id: 'spiegelster', name: 'Stralende ster', how: 'Haal 3 sterren in 5 kamers van Spiegelstralen bij Moeilijk.', icon: 'star' },
  { id: 'spiegelmeester', name: 'Meester van het licht', how: 'Haal 3 sterren in 5 kamers van Spiegelstralen bij Meester.', icon: 'star' },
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
    const v = store.get(`spiegel:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('spiegel:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`spiegel:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot kamer ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'spiegel';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'spiegel-title');
    home.innerHTML = `
      <div class="menu-inner page-inner sp-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="spiegel-title" tabindex="-1">Spiegelstralen</h1>
            <p class="page-sub">Draai de spiegels tot alle lampen licht krijgen.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="sp-panel">
          <fieldset class="sp-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="sp-level" value="${l}"><span class="sp-tile"><span class="sp-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="sp-pick" role="group" aria-label="Welke kamer">
            <button class="btn sp-prev" type="button" aria-label="Vorige kamer">${ico('back')}</button>
            <div class="sp-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn sp-next" type="button" aria-label="Volgende kamer">${ico('back')}</button>
          </div>
          <button class="btn primary big sp-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the room ------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'spiegel-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Spiegelstralen');
    play.innerHTML = `
      <header class="sp-top">
        <button class="glass-btn sp-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass sp-name"><b></b><small></small></div>
        <button class="glass-btn sp-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="sp-say" role="status" aria-live="polite"></p>
      <div class="sp-stage"><div class="sp-board" role="application" tabindex="0" aria-label="De kamer. Loop met de pijltjes over de vakken en draai met Enter een spiegel."><canvas aria-hidden="true"></canvas></div></div>
      <span class="sp-voice" aria-live="assertive"></span>
      <footer class="sp-foot">
        <button class="btn sp-undo" type="button" aria-label="Laatste draai terugnemen">${ico('redo')}<span>Terug</span></button>
        <button class="btn sp-empty" type="button" aria-label="Opnieuw beginnen">${ico('close')}<span>Opnieuw</span></button>
        <button class="btn sp-hint" type="button" aria-label="Hint: een spiegel goed zetten">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'spiegel-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'spiegel-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.sp-stage'), board = $('.sp-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.sp-say'), voice = $('.sp-voice');
    const mute = $('.sp-mute'), undoBtn = $('.sp-undo'), emptyBtn = $('.sp-empty'), hintBtn = $('.sp-hint');
    const ground = document.createElement('canvas');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const status = () => {
      const left = G.light.lit.filter((l) => !l).length, two = G.m.torches.length > 1;
      if (!G.moves.length) return two ? 'Geel licht voor de ronde lampen, blauw voor de vierkante. Tik op de spiegels!' : 'Tik op een spiegel om hem te draaien. Alle lampen moeten branden!';
      return `Nog ${left} ${left === 1 ? 'lamp' : 'lampen'} donker`;
    };

    // ---- painting ----------------------------------------------------------------------------------
    const BEAM = [['255, 214, 64', '#fff6cf'], ['74, 196, 255', '#e2f7ff']];
    const rect = (c, x, y, w, h, r, fill, line = 0, stroke = INK) => {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); }
    };
    function paintGround() {
      const { theme, m } = G, { w, h } = m, c = ground.getContext('2d');
      ground.width = canvas.width; ground.height = canvas.height;
      const k = canvas.width / w;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = theme.gap; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rect(c, x + 0.02, y + 0.02, 0.96, 0.96, 0.12, theme.floor[(x + y) & 1]);
      m.kind.forEach((t, i) => {
        if (t !== 1 || m.torches.some((q) => q.at === i)) return;
        const x = i % w, y = Math.floor(i / w);
        rect(c, x + 0.08, y + 0.1, 0.84, 0.82, 0.14, theme.block[1], 0.05);
        rect(c, x + 0.08, y + 0.08, 0.84, 0.66, 0.14, theme.block[0], 0.05);
        c.strokeStyle = 'rgba(0, 0, 0, .16)'; c.lineWidth = 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 0.28, y + 0.3); c.lineTo(x + 0.5, y + 0.3); c.moveTo(x + 0.5, y + 0.52); c.lineTo(x + 0.7, y + 0.52); c.stroke();
      });
    }
    function drawMirror(x, y, turn, half, glow) {
      const c = ctx;
      rect(c, x + 0.07, y + 0.07, 0.86, 0.86, 0.2, glow ? 'rgba(255, 255, 255, .3)' : 'rgba(255, 255, 255, .15)', 0.03, 'rgba(255, 255, 255, .4)');
      c.save();
      c.translate(x + 0.5, y + 0.5); c.rotate((turn - 0.5) * Math.PI / 2);
      if (half) {
        rect(c, -0.42, -0.075, 0.84, 0.15, 0.07, '#8fdcf2', 0.045);
        c.fillStyle = INK; for (const q of [-0.2, 0, 0.2]) c.fillRect(q - 0.03, -0.075, 0.06, 0.15);
      } else {
        rect(c, -0.43, -0.085, 0.86, 0.17, 0.08, '#dfe8f2', 0.05);
        c.strokeStyle = '#ffffff'; c.lineWidth = 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.33, -0.02); c.lineTo(0.18, -0.02); c.stroke();
      }
      c.restore();
    }
    function drawLamp(x, y, colour, lit, big) {
      const c = ctx, [rgb] = BEAM[colour];
      c.save(); c.translate(x + 0.5, y + 0.5); c.scale(big, big);
      if (lit) { const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 0.72); g.addColorStop(0, `rgba(${rgb}, .85)`); g.addColorStop(1, `rgba(${rgb}, 0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.72, 0, 7); c.fill(); }
      rect(c, -0.13, 0.2, 0.26, 0.2, 0.05, '#8a8f9c', 0.045);
      const glass = lit ? `rgb(${rgb})` : colour ? '#5a7590' : '#8a8066';
      if (colour) rect(c, -0.27, -0.36, 0.54, 0.56, 0.08, glass, 0.055); else { c.beginPath(); c.arc(0, -0.08, 0.3, 0, 7); c.fillStyle = glass; c.fill(); c.lineWidth = 0.055; c.strokeStyle = INK; c.stroke(); }
      c.strokeStyle = lit ? '#fff' : 'rgba(255, 255, 255, .45)'; c.lineWidth = 0.05; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
      if (lit) { c.moveTo(-0.12, -0.08); c.lineTo(-0.03, 0.02); c.lineTo(0.14, -0.18); } else { c.moveTo(-0.15, -0.14); c.lineTo(-0.07, -0.23); }
      c.stroke();
      c.restore();
    }
    function drawTorch(x, y, dir, colour) {
      const c = ctx, [rgb] = BEAM[colour];
      c.save(); c.translate(x + 0.5, y + 0.5); c.rotate(dir * Math.PI / 2);
      rect(c, -0.16, -0.1, 0.32, 0.52, 0.08, colour ? '#3f6fb5' : '#d9583f', 0.05);
      c.beginPath(); c.moveTo(-0.16, -0.1); c.lineTo(-0.3, -0.36); c.lineTo(0.3, -0.36); c.lineTo(0.16, -0.1); c.closePath(); c.fillStyle = '#c9ced8'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 0.05; c.strokeStyle = INK; c.stroke();
      rect(c, -0.3, -0.44, 0.6, 0.12, 0.05, `rgb(${rgb})`, 0.045);
      if (colour) rect(c, -0.07, 0.08, 0.14, 0.14, 0.02, '#fff'); else { c.beginPath(); c.arc(0, 0.15, 0.075, 0, 7); c.fillStyle = '#fff'; c.fill(); }
      c.restore();
    }
    function paint(now) {
      raf = 0;
      if (!G?.ready) return;
      const { m, light, ang, glow } = G, { w, h } = m, still = o.reduced(), dt = Math.min(50, now - (G.t || now)) / 1000 || 0.016, c = ctx;
      G.t = now;
      let moving = false;
      m.mirrors.forEach((_, k) => {
        const d = G.turns[k] - ang[k];
        if (d) { ang[k] = still || Math.abs(d) < dt * 8 ? G.turns[k] : ang[k] + Math.sign(d) * dt * 8; moving ||= ang[k] !== G.turns[k]; }
      });
      if (G.reach < w * h * 4) { G.reach = still ? 1e9 : G.reach + dt * 34; if (G.reach < G.longest + 1) moving = true; else G.reach = 1e9; }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      const k0 = canvas.width / w;
      c.setTransform(k0, 0, 0, k0, 0, 0);
      const on = new Set(light.segs.map((s) => s[0]));
      m.lamps.forEach((l, i) => {
        const up = light.lit[i] ? 1 : 0;
        glow[i] = still ? up : clamp(glow[i] + (up ? dt * 5 : -dt * 8), 0, 1);
        if (glow[i] !== up) moving = true;
      });
      // the beams: a wide soft line, a narrower one, and a bright middle
      for (const [wide, alpha] of [[0.34, 0.2], [0.17, 0.55], [0.07, 1]]) for (const colour of [0, 1]) {
        c.beginPath();
        for (const [at, dir, col, far] of light.segs) {
          if (col !== colour) continue;
          const x = at % w + 0.5, y = Math.floor(at / w) + 0.5, nx = at % w + DX[dir], ny = Math.floor(at / w) + DY[dir];
          const end = Math.min(nx < 0 || ny < 0 || nx >= w || ny >= h ? 0.5 : m.kind[ny * w + nx] === 1 ? 0.55 : 1, G.reach - far);
          if (end <= 0) continue;
          c.moveTo(x, y); c.lineTo(x + DX[dir] * end, y + DY[dir] * end);
        }
        c.lineWidth = wide; c.lineCap = 'round'; c.strokeStyle = wide < 0.1 ? BEAM[colour][1] : `rgba(${BEAM[colour][0]}, ${alpha})`; c.stroke();
      }
      m.mirrors.forEach((i, k) => {
        const x = i % w, y = Math.floor(i / w);
        drawMirror(x, y, ang[k], m.kind[i] === 3, on.has(i));
        if (G.tip?.k === k || G.pick === i) rect(c, x + 0.05, y + 0.05, 0.9, 0.9, 0.2, null, 0.06, '#ffe37a');
      });
      if (G.pick !== null && !m.index.has(G.pick)) rect(c, G.pick % w + 0.05, Math.floor(G.pick / w) + 0.05, 0.9, 0.9, 0.2, null, 0.06, '#ffe37a');
      m.torches.forEach((t) => drawTorch(t.at % w, Math.floor(t.at / w), t.dir, t.colour));
      m.lamps.forEach((l, i) => {
        const cheer = G.won && !still ? Math.sin(now / 130 + i) * 0.07 : 0;
        if (cheer) moving = true;
        drawLamp(l.at % w, Math.floor(l.at / w), l.colour, light.lit[i], 0.92 + Math.sin(glow[i] * Math.PI) * 0.16 + cheer);
      });
      if (moving) draw();
    }
    const draw = () => { if (!raf) { if (G && performance.now() - (G.t || 0) > 60) G.t = performance.now(); raf = requestAnimationFrame(paint); } };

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

    // ---- turning -------------------------------------------------------------------------------------
    const ready = () => G?.ready && !G.won;
    function buttons() {
      undoBtn.disabled = !G || G.won || !(G.moves.length || G.kept);
      emptyBtn.disabled = !G || G.won || !G.moves.length;
      hintBtn.disabled = !G || G.won;
    }
    const turnsOf = (m, moves) => { const t = m.turns.slice(); for (const k of moves) t[k] = 1 - t[k]; return t; };
    // The light after the mirrors moved. From mirror k on it is seen to run.
    function shine(k = -1) {
      const was = G.light?.lit;
      G.light = trace(G.m, G.turns);
      G.longest = Math.max(...G.light.segs.map((s) => s[3])) + 1;
      const at = k < 0 ? 0 : Math.min(...G.light.segs.filter((s) => s[0] === G.m.mirrors[k]).map((s) => s[3]));
      if (Number.isFinite(at)) G.reach = at;
      return was ? G.light.lit.filter((l, i) => l && !was[i]).length : 0;
    }
    function flip(k) {
      G.moves = [...G.moves, k];
      G.turns = turnsOf(G.m, G.moves);
      G.kept = null;
      G.tip = null;
      sfx('pin');
      if (shine(k)) sfx('star', Math.min(4, G.light.lit.filter(Boolean).length - 1));
      save();
      buttons();
      draw();
      if (G.light.lit.every(Boolean)) out(); else say(status());
    }
    function rewind(moves) { G.moves = moves; G.turns = turnsOf(G.m, moves); G.tip = null; shine(); G.reach = 1e9; save(); buttons(); draw(); say(status()); }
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
    function hint() {
      if (!ready()) return;
      const q = wrong(G.m, G.turns);
      if (!q?.length) return;
      // The one the light comes by first, so that it can be seen what it does.
      const far = (k) => Math.min(1e6, ...G.light.segs.filter((s) => s[0] === G.m.mirrors[k]).map((s) => s[3])), k = q.sort((a, b) => far(a) - far(b))[0];
      G.hints++;
      sfx('hint');
      flip(k);
      if (!G.won) { G.tip = { k }; save(); say('Zo staat deze spiegel goed.', 2600); draw(); }
    }
    function save() {
      if (!G || G.won) return;
      store.set(`spiegel:save:${G.level}`, G.moves.length || G.hints ? { v: 1, n: G.n, moves: G.moves, hints: G.hints, when: Date.now() } : null);
    }


    // ---- out -----------------------------------------------------------------------------------------
    function out() {
      G.won = true;
      G.pick = null;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`spiegel:prog:${level}`, pr);
      store.set(`spiegel:save:${level}`, null);
      store.set('spiegel:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['spiegel', full && level === 'moeilijk' && 'spiegelster', full && level === 'meester' && 'spiegelmeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('Alle lampen branden!');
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
      const verdict = `${did} keer gedraaid${hints ? ` en ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}. ${did <= best ? 'Minder kan niet. Knap!' : `Het kan ook in ${best}!`}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Spiegelstralen · ${NAMES[level]} · kamer ${n}</p>
          <h2 id="spiegel-win-title">Licht aan!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="sp-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende kamer</span></button>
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
      const mine = token, kept = saved(level), m = makeRoom(level, n), { best } = m, theme = themeOf(n);
      let moves = kept && kept.n === n && Array.isArray(kept.moves) && kept.moves.length < 2000 && kept.moves.every((k) => int(k, 0, m.mirrors.length - 1) !== null) ? kept.moves : [];
      if (solved(m, turnsOf(m, moves))) moves = [];
      const turns = turnsOf(m, moves);
      store.set('spiegel:setup', { level, n: { ...setup().n, [level]: n } });
      G = { level, n, m, best, theme, moves, turns, ang: turns.slice(), light: null, glow: m.lamps.map(() => 0), reach: 0, longest: 0, hints: kept?.n === n ? kept.hints : 0, kept: null, pick: null, tip: null, ready: false, won: false, readyAt: performance.now() + 250 };
      shine();
      play.dataset.theme = theme.id;
      $('.sp-name b').textContent = `Kamer ${n}`;
      $('.sp-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Spiegelstralen · Verborgen Voorwerpen';
      music.mood(theme.mood);
      sfx('whoosh');
      try {
        G.ready = true;
        layout();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('De kamer kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="sp-level"]')) r.checked = r.value === level;
      $('.sp-which b', home).textContent = `Kamer ${n}`;
      $('.sp-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.sp-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.sp-prev', home).disabled = n <= 1;
      $('.sp-next', home).disabled = n >= pr.top;
      $('.sp-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="sp-level"]:checked', home).value;
      store.set('spiegel:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('spiegel:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.sp-prev', home).addEventListener('click', () => step(-1));
    $('.sp-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.sp-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.sp-back').addEventListener('click', () => { sfx('click'); openHome(); });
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
    board.addEventListener('pointerdown', (e) => {
      if (!ready() || performance.now() < G.readyAt || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const r = board.getBoundingClientRect(), x = (e.clientX - r.left) / cs, y = (e.clientY - r.top) / cs, { w, h } = G.m;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      G.pick = null;
      const k = G.m.index.get(Math.floor(y) * w + Math.floor(x));
      if (k === undefined) { sfx('tick'); draw(); return; }
      flip(k);
    });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    function tell() {
      const { m, light, pick } = G, k = m.index.get(pick), l = m.lamps.findIndex((q) => q.at === pick), t = m.torches.find((q) => q.at === pick), beam = light.segs.some((s) => s[0] === pick);
      const what = k !== undefined ? `${m.kind[pick] === 3 ? 'halve ' : ''}spiegel, ${G.turns[k] ? 'schuin omlaag' : 'schuin omhoog'}` : l >= 0 ? `${m.lamps[l].colour ? 'vierkante' : 'ronde'} lamp, ${light.lit[l] ? 'brandt' : 'donker'}` : t ? 'zaklamp' : m.kind[pick] === 1 ? 'blok' : 'leeg';
      voice.textContent = `Rij ${Math.floor(pick / m.w) + 1}, vak ${pick % m.w + 1}: ${what}${beam && !t ? ', in het licht' : ''}`;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (onPlay && win.hidden && (e.metaKey || e.ctrlKey) && e.key === 'z') { handled(); undo(); return; }
      if (e.metaKey || e.ctrlKey) return;
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready()) return;
      if (e.key === 'h' || e.key === 'H') { handled(); hint(); return; }
      if (e.key === 'Backspace' || e.key === 'u') { handled(); undo(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === board) {
        handled();
        const k = G.m.index.get(G.pick);
        if (k !== undefined) flip(k); else sfx('clunk');
        if (ready() && G.pick !== null) tell();
        return;
      }
      const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
      if (d === undefined) return;
      handled();
      const { w, h, mirrors } = G.m;
      if (G.pick === null) G.pick = mirrors[0];
      else G.pick = clamp(G.pick % w + DX[d], 0, w - 1) + clamp(Math.floor(G.pick / w) + DY[d], 0, h - 1) * w;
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
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, kamer ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
