// "Pips doolhof": bring Pip home to the nest through a garden of hedges, with the shiny things found on the way.
// A game of its own (see CONTRACT.md, round 5): a setup screen (level and number), the maze, the result. The mazes
// are in js/puzzle-doolhof-data.js, the drawings in js/puzzle-doolhof-art.js.
//
//   vv:doolhof:setup = { level }
//   vv:doolhof:done  = { <level>: highest number finished }
//   vv:doolhof:stars = { <level>: '3213…' }              one digit per number, 0: not yet
//   vv:doolhof:spel  = { <level>: { v, n, t, cell, keys, got, of, trail, steps, hints, when } }
//   vv:doolhof:uitleg = ['sleutel', 'boom', 'hol']       explanations already seen
//
// The garden is painted ONCE on a canvas. Everything that moves (Pip, the things, the dark) moves with transforms.
//
// Fingers: Pip walks along the paths towards the finger, wherever on the board it is, so it need not cover the bird.
// The line the finger draws is followed step by step, so cutting a corner or a fast stroke never goes through a
// hedge. A trunk or a hole is only taken when the finger asks for it.

import { PIP_SVG } from './pip.js';
import { frameAll, picture } from './roundtypes.js';
import { LEVELS, DX, DY, themeOf, makeMaze, index, neighbour, step, take, search, wayHome, wayToNext, transpose, starsFor } from './puzzle-doolhof-data.js';
import { paintGarden, centre, keySvg, gateSvg, signShape, SIGN_NAME, NEST_SVG, BUTTON_SVG } from './puzzle-doolhof-art.js';

const STEP_MS = 85, KEY_MS = 125, HOP_MS = 280, DIVE_MS = 340, DROP_MS = 330;
const REACH = 6, TAP_PX = 12, HOLD_MS = 220, SAY_MS = 3600, IDLE_MS = 40_000, SPARKS = 8;
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk' };
const ABOUT = { makkelijk: 'Brede paden', normaal: 'Alle spullen mee', moeilijk: 'Hekken en holen' };
const DIR_NAME = ['omhoog', 'rechts', 'omlaag', 'links'];
const SHINY = [['lepel', 'de lepel'], ['ring', 'de ring'], ['knoop', 'de knoop'], ['munt', 'de munt'], ['vingerhoed', 'de vingerhoed']];

export const info = {
  id: 'doolhof',
  title: 'Pips doolhof',
  tagline: 'Breng Pip door de heggen naar het nest.',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="4" width="40" height="40" rx="9" fill="#f1dfb2" stroke="#3b2a20" stroke-width="2.4"/><path d="M11 12H37V37H20M11 12V37M11 25H28M20 12V18M28 25V31" fill="none" stroke="#3b2a20" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 12H37V37H20M11 12V37M11 25H28M20 12V18M28 25V31" fill="none" stroke="#56a043" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="19" r="4" fill="#f6b92b" stroke="#3b2a20" stroke-width="2"/></svg>',
};

export const medals = [
  { id: 'doolhof', name: 'Weer thuis', how: 'Breng Pip naar het nest in Pips doolhof.', icon: 'house' },
  { id: 'doolhofmeester', name: 'Padvinder', how: 'Haal 3 sterren in een doolhof op Moeilijk.', icon: 'feather' },
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dict = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const bits = (v) => { let n = 0; for (; v; v >>= 1) n += v & 1; return n; };

// A save for this level, or null when there is none or it makes no sense. (Where Pip stands is checked against
// the maze itself when it is opened.)
function readSave(store, level) {
  const s = dict(store.get('doolhof:spel', null))[level];
  const fine = s && s.v === 1 && int(s.n, 1, 1e6) && typeof s.t === 'boolean' && int(s.cell, 0, 999) && int(s.keys, 0, 7)
    && int(s.of, 1, 5) && int(s.got, 0, (1 << s.of) - 1) && int(s.steps, 0, 1e6) && int(s.hints, 0, 1e6) && Number.isFinite(s.when);
  return fine ? { ...s, trail: Array.isArray(s.trail) ? s.trail : [] } : null;
}

// ---- pictures ------------------------------------------------------------------------------------
async function imageOf(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
const canvasOf = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

// Pip with a pale rim round the feathers, so the bird stands out on every garden.
async function paintPip() {
  const img = await imageOf(uri(`<svg xmlns="http://www.w3.org/2000/svg" width="176" height="160" viewBox="-44 -40 88 80">${PIP_SVG}</svg>`));
  const c = canvasOf(192, 176), g = c.getContext('2d');
  for (let i = 0; i < 12; i++) g.drawImage(img, 8 + Math.cos(i * Math.PI / 6) * 6, 8 + Math.sin(i * Math.PI / 6) * 6);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#fff8e6';
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(img, 8, 8);
  return c;
}

export function create(o) {
  const { before, store, loadScene, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  const chosenLevel = () => { const l = store.get('doolhof:setup', null)?.level; return LEVELS.includes(l) ? l : LEVELS[0]; };
  const doneOf = (l) => { const n = dict(store.get('doolhof:done', null))[l]; return int(n, 0, 1e6) ? n : 0; };
  const starsOf = (l, n) => { const s = dict(store.get('doolhof:stars', null))[l]; return typeof s === 'string' ? clamp(+s[n - 1] || 0, 0, 3) : 0; };
  const keepSave = (level, data) => {
    const all = { ...dict(store.get('doolhof:spel', null)) };
    if (data) all[level] = data; else delete all[level];
    store.set('doolhof:spel', all);
  };
  const latest = () => LEVELS.map((level) => ({ level, s: readSave(store, level) })).filter((q) => q.s).sort((a, b) => b.s.when - a.s.when)[0] ?? null;

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'dh';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'dh-title');
    const mini = (l) => `<svg class="dh-mini" viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="8" fill="#f1dfb2"/><path d="${{
      makkelijk: 'M7 7H41V41H7V23M7 7V11M24 7V29H32',
      normaal: 'M7 7H41V41H7V17M18 7V30M7 30H18M29 41V19H41M29 19H24',
      moeilijk: 'M7 7H41V41H7V15M15 7V23H23M23 15H33M33 15V33M41 24H33M7 32H24M15 32V24M24 41V32',
    }[l]}" fill="none" stroke="#56a043" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    home.innerHTML = `
      <div class="menu-inner page-inner dh-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="dh-title" tabindex="-1">Pips doolhof</h1>
            <p class="page-sub">Sleep Pip door de heggen naar het nest.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="dh-panel">
          <fieldset class="dh-levels">
            <legend class="sr">Hoe moeilijk?</legend>
            ${LEVELS.map((l) => `<label><input type="radio" name="dh-level" value="${l}"><span class="dh-tile">${mini(l)}<b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="dh-pick">
            <button class="dh-arrow" type="button" data-step="-1" aria-label="Vorige doolhof">${ico('back', '')}</button>
            <p aria-live="polite"><b></b><span class="stars-mini"></span></p>
            <button class="dh-arrow next" type="button" data-step="1" aria-label="Volgende doolhof">${ico('back', '')}</button>
          </div>
          <div class="dh-go">
            <button class="btn primary big dh-start" type="button">${ico('play')}<span>Start</span></button>
            <button class="btn dh-fresh" type="button" hidden>${ico('redo')}<span>Opnieuw</span></button>
          </div>
        </div>
      </div>`;
    before.before(home);

    // ---- the garden ------------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'dh-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Pips doolhof');
    play.innerHTML = `
      <header class="dh-top">
        <button class="glass-btn dh-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="dh-mid"><b class="dh-name"></b><div class="dh-slots" role="img"></div></div>
        <button class="glass-btn dh-hint" type="button" aria-label="Hint: wijs de weg">${ico('bulb', '')}</button>
        <button class="glass-btn dh-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <div class="dh-stage">
        <div class="dh-board" tabindex="0" role="application">
          <canvas class="dh-ground"></canvas><canvas class="dh-trail"></canvas>
          <div class="dh-things"></div>
          <div class="dh-halo" hidden></div>
          <div class="dh-pip"><div class="dh-bob"></div></div>
          <div class="dh-dark" hidden></div>
          <div class="dh-over" aria-hidden="true"></div>
        </div>
        <p class="dh-say" aria-hidden="true" hidden></p>
      </div>
      <div class="dh-intro" role="dialog" aria-modal="true" aria-labelledby="dh-intro-text" hidden></div>
      <p class="sr" role="status" aria-live="polite"></p>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'dh-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'dh-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.dh-stage'), board = $('.dh-board'), ground = $('.dh-ground'), trail = $('.dh-trail'), things = $('.dh-things'),
      halo = $('.dh-halo'), pip = $('.dh-pip'), bob = $('.dh-bob'), dark = $('.dh-dark'), over = $('.dh-over'), bubble = $('.dh-say'),
      intro = $('.dh-intro'), slots = $('.dh-slots'), lamp = $('.dh-hint'), mute = $('.dh-mute'), live = $('[role="status"]');

    let G = null, token = 0, raf = 0, stopConfetti = null, art = null, drag = null;
    let timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const cancel = (t) => { clearTimeout(t); timers.delete(t); };
    const tell = (text) => { live.textContent = text; };
    let bubbleT = 0;
    function say(text) {
      cancel(bubbleT);
      bubble.textContent = text;
      // at the other end from Pip, so it does not cover the bird
      bubble.classList.toggle('low', !!G?.ready && Math.floor(G.cell / G.m.cols) < G.m.rows / 2);
      bubble.hidden = false;
      bubbleT = later(() => { bubble.hidden = true; }, SAY_MS);
      tell(text);
    }

    // The bird and the shiny things, drawn once and then kept.
    async function loadArt() {
      if (art) return art;
      const shiny = new Map();
      const bitmap = async (src) => { const c = canvasOf(128); c.getContext('2d').drawImage(await imageOf(src), 0, 0, 128, 128); return c; };
      const room = await loadScene('keuken');
      const objects = SHINY.map(([id]) => room.objects.find((q) => q.id === id)).filter(Boolean);
      frameAll(objects);
      for (const [id] of SHINY) {
        const obj = objects.find((q) => q.id === id);
        const holder = document.createElement('template');
        if (obj) holder.innerHTML = picture(room, obj);
        shiny.set(id, await bitmap(obj ? holder.content.firstChild.getAttribute('src') : uri(BUTTON_SVG)));
      }
      art = { pip: await paintPip(), shiny };
      return art;
    }
    const copy = (c) => { const d = canvasOf(c.width, c.height); d.getContext('2d').drawImage(c, 0, 0); return d; };

    // ---- a maze on the screen ------------------------------------------------------------------------------
    function piece(cls, html, cell) {
      const node = document.createElement('div');
      node.className = `dh-piece ${cls}`;
      const inner = document.createElement('div');
      if (typeof html === 'string') inner.innerHTML = html; else inner.append(html);
      node.append(inner);
      (cls === 'dh-glint' ? over : things).append(node);
      return { node, cell };
    }
    function put(node, x, y, size, h = size) {
      node.style.width = `${size}px`;
      node.style.height = `${h}px`;
      node.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`;
    }
    const at = (cell) => centre(G.m, cell, G.c, G.wall / 2);

    function layout() {
      if (!G?.m) return;
      const W = stage.clientWidth, H = stage.clientHeight, { m } = G;
      if (!W || !H) return;
      const fit = (wall) => Math.min((W - wall) / (m.cols + 0.04), (H - wall) / (m.rows + 0.04), 132);
      // Hedges get thinner on a small screen, so the paths stay wide enough for a finger.
      let c = Math.min(W / (m.cols + 0.19), H / (m.rows + 0.19), 132);
      const wall = clamp(c - 20.5, c * 0.14, c * 0.19);
      c = fit(wall);
      G.c = c;
      G.wall = wall;
      const bw = m.cols * c + G.wall, bh = m.rows * c + G.wall;
      board.style.width = `${bw}px`;
      board.style.height = `${bh}px`;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, 2048 / Math.max(bw, bh));
      paintGarden(ground, m, c, G.wall, dpr, G.theme);
      trail.width = ground.width;
      trail.height = ground.height;
      for (const t of G.things) if (!t.gone) put(t.node, ...at(t.cell), c * 0.8);
      for (const q of G.keys) if (!q.gone) put(q.node, ...at(q.cell), c * 0.86);
      for (const q of G.gates) {
        const [ax, ay] = at(q.a), [bx, by] = at(q.b);
        put(q.node, (ax + bx) / 2, (ay + by) / 2, c);
      }
      put(G.nest.node, ...at(m.nest), c * 1.1);
      for (const q of G.glints) put(q.node, ...at(q.cell), c * 0.34);
      if (!dark.hidden) {
        dark.style.width = `${bw * 2}px`;
        dark.style.height = `${bh * 2}px`;
        dark.style.setProperty('--r', `${c * 2.6}px`);
      }
      over.querySelectorAll('.dh-spark, .dh-coach').forEach((n) => n.remove());
      drawTrail();
      drawPip(performance.now());
    }
    new ResizeObserver(() => { if (play.classList.contains('active')) layout(); }).observe(stage);

    function drawTrail() {
      const g = trail.getContext('2d'), { m, c } = G;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, trail.width, trail.height);
      g.setTransform(trail.width / (m.cols * c + G.wall), 0, 0, trail.height / (m.rows * c + G.wall), 0, 0);
      g.lineCap = g.lineJoin = 'round';
      const path = new Path2D();
      G.trail.forEach((cell, i) => {
        const [x, y] = at(cell), prev = G.trail[i - 1];
        const next = i && [0, 1, 2, 3].some((d) => neighbour(m, prev, d) === cell);
        if (next) path.lineTo(x, y); else path.moveTo(x, y);      // a gap after a hole
      });
      const colours = { nacht: ['rgba(255,214,90,.35)', '#fff1a8'], winter: ['rgba(255,150,60,.3)', '#f08a24'] }[G.theme] ?? ['rgba(255,255,255,.55)', '#f59a23'];
      g.strokeStyle = colours[0];
      g.lineWidth = c * 0.3;
      g.stroke(path);
      g.strokeStyle = colours[1];
      g.lineWidth = c * 0.11;
      g.setLineDash([0.01, c * 0.27]);
      g.stroke(path);
      g.setLineDash([]);
    }

    function drawPip(now) {
      const a = G.anim;
      let [x, y] = at(G.cell), lift = 0, scale = 1;
      if (a) {
        const t = clamp((now - a.t0) / a.ms, 0, 1);
        const [ax, ay] = at(a.from), [ox, oy] = at(a.over);
        if (a.via === 'tunnel') {
          // into the one hole (shrinking), out of the other (growing)
          if (t < 0.5) { x = ax + (ox - ax) * t * 2; y = ay + (oy - ay) * t * 2; scale = 1 - t * 1.7; }
          else { [x, y] = at(a.to); scale = 0.15 + (t - 0.5) * 1.7; }
        } else {
          x = ax + (ox - ax) * t;
          y = ay + (oy - ay) * t;
          if (a.via === 'hop' || a.bounce) { lift = Math.sin(t * Math.PI) * G.c * (a.via === 'hop' ? 0.55 : 0.22); scale = a.via === 'hop' ? 1 + Math.sin(t * Math.PI) * 0.25 : 1; }
        }
      }
      const size = Math.max(34, G.c * 1.1);
      pip.style.width = `${size}px`;
      pip.style.height = `${size * 0.92}px`;
      pip.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size * 0.52 - lift).toFixed(1)}px) scale(${(scale * G.face).toFixed(3)}, ${scale.toFixed(3)})`;
      const ring = Math.max(64, G.c * 2.2);
      put(halo, x, y, ring);
      if (!dark.hidden) dark.style.transform = `translate(${(x - G.m.cols * G.c - G.wall).toFixed(1)}px, ${(y - G.m.rows * G.c - G.wall).toFixed(1)}px)`;
    }

    function slotsHud() {
      const have = G.things.filter((t) => G.got & (1 << t.i)).length;
      G.things.forEach((t) => t.slot.classList.toggle('got', !!(G.got & (1 << t.i))));
      slots.setAttribute('aria-label', `${have} van ${G.things.length} glimmende spullen gevonden`);
      G.nest.node.classList.toggle('open', G.got === G.ix.all);
    }
    // Puts gates, keys and things the way the state says, without any show.
    function sync() {
      for (const t of G.things) { t.gone = !!(G.got & (1 << t.i)); t.node.hidden = t.gone; }
      for (const q of G.keys) { q.gone = !!(G.keys0 & (1 << q.sign)); q.node.hidden = q.gone; }
      for (const q of G.gates) q.node.classList.toggle('open', !!(G.keys0 & (1 << q.sign)));
      for (const q of G.glints) q.node.hidden = q.done();
      slotsHud();
    }

    const boardLabel = () => board.setAttribute('aria-label', `Doolhof ${G.n}. ${where()} Pijltjes lopen, Enter zegt waar Pip is.`);
    function where() {
      const { m, ix } = G, x = G.cell % m.cols, y = Math.floor(G.cell / m.cols);
      const ways = [0, 1, 2, 3].filter((d) => !step(m, ix, G.cell, d, G.keys0, G.got).stop).map((d) => DIR_NAME[d]);
      const side = (c) => {
        const dx = c % m.cols - x, dy = Math.floor(c / m.cols) - y;
        return [dy ? `${Math.abs(dy)} ${dy < 0 ? 'omhoog' : 'omlaag'}` : '', dx ? `${Math.abs(dx)} ${dx < 0 ? 'links' : 'rechts'}` : ''].filter(Boolean).join(' en ');
      };
      const left = [...G.things.filter((t) => !t.gone).map((t) => `${t.name} ${side(t.cell)}`), ...G.keys.filter((q) => !q.gone).map((q) => `de sleutel met het ${SIGN_NAME[q.sign]} ${side(q.cell)}`)];
      return `Rij ${y + 1}, kolom ${x + 1}. Pip kan ${ways.join(', ') || 'nergens heen'}. ${left.length ? `Nog te halen: ${left.join('; ')}.` : ''} Het nest is ${side(m.nest) || 'hier'}.`;
    }

    // ---- walking ----------------------------------------------------------------------------------------
    // What keys and things Pip would have after the steps that are still waiting.
    function ahead() {
      let cell = G.cell, keys = G.keys0, got = G.got;
      if (G.anim) { cell = G.anim.to; [keys, got] = take(G.ix, cell, keys, got); }
      for (const q of G.plan) {
        const s = step(G.m, G.ix, cell, q.dir, keys, got);
        if (s.stop) break;
        cell = s.to;
        [keys, got] = take(G.ix, cell, keys, got);
      }
      return { cell, keys, got };
    }
    function push(dir, ms, bounce = false) {
      if (G.plan.length > 60) return;
      const last = G.plan[G.plan.length - 1];
      // Back over a step that had not been taken yet: just forget that step.
      if (last && last.walk && last.dir === (dir + 2) % 4) { G.plan.pop(); return; }
      const here = ahead(), s = step(G.m, G.ix, here.cell, dir, here.keys, here.got);
      G.plan.push({ dir, ms, bounce, walk: s.via === 'walk' });
      start_loop();
    }
    function start_loop() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0;
      if (!G?.ready || G.done) return;
      for (let guard = 0; guard < 80; guard++) {
        if (G.anim) {
          if (now - G.anim.t0 < G.anim.ms) break;
          arrive();
          if (!G || G.done) return;
        }
        if (!G.plan.length && drag?.moving && !drag.wait) chase(drag.x, drag.y);
        const q = G.plan.shift();
        if (!q) break;
        const s = step(G.m, G.ix, G.cell, q.dir, G.keys0, G.got);
        if (s.stop) { G.plan = []; bump(q.dir, s); break; }
        if (DX[q.dir]) G.face = DX[q.dir];
        const ms = s.via === 'hop' ? HOP_MS : s.via === 'tunnel' ? DIVE_MS : Math.max(45, q.ms - G.plan.length * 4);
        G.anim = { from: G.cell, over: s.over, to: s.to, via: s.via, bounce: q.bounce, t0: now, ms: o.reduced() ? 0 : ms };
        if (s.via === 'hop') sfx('whoosh');
        if (s.via === 'tunnel') {
          sfx('plons');
          G.plan = [];
          if (drag) drag.wait = true;      // the finger is still at the other hole
        }
      }
      if (!G || G.done) return;
      drawPip(now);
      if (G.anim || G.plan.length) start_loop();
      else rest();
    }
    function rest() {
      if (!G.dirty) return;
      G.dirty = false;
      save();
      boardLabel();
      if (G.keyboard) tell(where());
    }

    function arrive() {
      const { to, via } = G.anim;
      G.anim = null;
      G.cell = to;
      G.steps++;
      G.dirty = true;
      // The light trail shows the way here: going back wipes it.
      const seen = G.trail.indexOf(to);
      if (seen >= 0) G.trail.length = seen + 1; else G.trail.push(to);
      if (via === 'walk' && G.steps % 2) sfx('tick');
      const [keys, got] = take(G.ix, to, G.keys0, G.got);
      if (keys !== G.keys0) { G.keys0 = keys; unlock(G.keys.find((q) => q.cell === to)); }
      if (got !== G.got) { G.got = got; collect(G.things.find((t) => t.cell === to)); }
      drawTrail();
      if (to === G.m.nest) finish();
    }

    function fly(node, from, to, size, ms, done) {
      node.hidden = false;
      const put2 = (p, s) => `translate(${(p[0] - size / 2).toFixed(1)}px, ${(p[1] - size / 2).toFixed(1)}px) scale(${s})`;
      if (o.reduced() || !node.animate) { done?.(); return; }
      const run = node.animate([{ transform: put2(from, 1) }, { transform: put2([(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - G.c], 1.6) }, { transform: put2(to, 0.55) }], { duration: ms, easing: 'ease-in-out' });
      run.onfinish = () => done?.();
    }
    function collect(t) {
      const mine = G;
      t.gone = true;
      const rest2 = G.things.length - bits(G.got);
      const b = board.getBoundingClientRect(), s = t.slot.getBoundingClientRect();
      // to its place in the bar above (outside the board, so it is clipped at the edge: that reads as flying off)
      fly(t.node, at(t.cell), [clamp(s.left + s.width / 2 - b.left, 0, b.width), clamp(s.top + s.height / 2 - b.top, 0, b.height)], G.c * 0.8, 420, () => { if (G === mine) t.node.hidden = true; });
      if (o.reduced()) t.node.hidden = true;
      for (const q of G.glints) q.node.hidden = q.done();
      slotsHud();
      sfx('find');
      sfx('combo', bits(G.got));
      buzz('find');
      G.idle = performance.now();
      lamp.classList.remove('nudge');
      if (rest2) tell(`${t.name} gepakt. Nog ${rest2}.`);
      else say('Alles gevonden! Nu gauw naar het nest.');
    }
    function unlock(q) {
      const mine = G;
      q.gone = true;
      const gate = G.gates.find((g) => g.sign === q.sign);
      const [ax, ay] = at(gate.a), [bx, by] = at(gate.b);
      const open = () => { if (G !== mine) return; q.node.hidden = true; gate.node.classList.add('open'); sfx('lock'); };
      fly(q.node, at(q.cell), [(ax + bx) / 2, (ay + by) / 2], G.c * 0.86, 600, open);
      if (o.reduced()) open();
      for (const g of G.glints) g.node.hidden = g.done();
      tell(`Sleutel gepakt. Het hek met het ${SIGN_NAME[q.sign]} gaat open.`);
    }

    function wiggle(node) {
      node.classList.remove('wiggle');
      void node.offsetWidth;
      node.classList.add('wiggle');
    }
    function bump(dir, why) {
      const now = performance.now();
      if (now - G.bumped < 900) return;
      G.bumped = now;
      if (!o.reduced() && bob.animate) {
        const dx = DX[dir] * G.face * 4, dy = DY[dir] * 4;
        bob.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${-dx / 2}px, ${-dy / 2}px)` }, { transform: 'none' }], { duration: 240 });
      }
      if (why.stop === 'hedge') { if (G.keyboard) { sfx('tick'); tell(`Daar staat een heg. ${where()}`); } return; }
      sfx('miss');
      buzz('miss');
      if (why.stop === 'gate') {
        const key = G.keys.find((q) => q.sign === why.sign);
        wiggle(key.node);
        for (const g of G.gates) if (g.sign === why.sign) wiggle(g.node);
        say('Zoek eerst de sleutel met hetzelfde teken.');
      } else {
        G.things.forEach((t) => { if (!t.gone) { wiggle(t.node); wiggle(t.slot); } });
        say('Het nest gaat pas open met alle glimmende spullen.');
      }
    }

    // ---- towards the finger ----------------------------------------------------------------------------
    // Looks a few steps round from where Pip will be and goes to the cell nearest the finger (fx, fy in cells).
    function chase(fx, fy) {
      const { m, ix } = G, here = ahead();
      const want = clamp(Math.floor(fy), 0, m.rows - 1) * m.cols + clamp(Math.floor(fx), 0, m.cols - 1);
      const gap = (cell) => Math.hypot(cell % m.cols + 0.5 - fx, Math.floor(cell / m.cols) + 0.5 - fy);
      const queue = [{ ...here, dirs: [] }], seen = new Set([here.cell]);
      const from = gap(here.cell), px = here.cell % m.cols, py = Math.floor(here.cell / m.cols);
      const straight = Math.abs(want % m.cols - px) + Math.abs(Math.floor(want / m.cols) - py);
      if (want === here.cell) return;
      let top = null, near = from - 0.3;
      for (let i = 0; i < queue.length; i++) {
        const q = queue[i];
        // the cell under the finger, unless the way there is a long detour behind a hedge
        if (q.over === want && q.dirs.length <= straight + 2) { top = q; break; }
        // else nearer to the finger, without wandering off to get there
        if (q.dirs.length && gap(q.over) < near && from - gap(q.over) >= (q.dirs.length - 1) * 0.45) { near = gap(q.over); top = q; }
        if (q.dirs.length === REACH || q.end) continue;
        for (let d = 0; d < 4; d++) {
          const s = step(m, ix, q.cell, d, q.keys, q.got);
          if (s.stop) {
            if (s.stop !== 'hedge' && !q.dirs.length && neighbour(m, q.cell, d) === want) bump(d, s);
            continue;
          }
          if (seen.has(s.to)) continue;
          // a hole only when the finger is on it, a jump only when the finger is on the other side
          if (s.via === 'tunnel' && s.over !== want) continue;
          if (s.via === 'hop' && Math.hypot(s.over % m.cols + 0.5 + DX[d] * 0.4 - fx, Math.floor(s.over / m.cols) + 0.5 + DY[d] * 0.4 - fy) > 1.1) continue;
          seen.add(s.to);
          const [keys, got] = take(ix, s.to, q.keys, q.got);
          queue.push({ cell: s.to, over: s.over, keys, got, dirs: [...q.dirs, d], end: s.via === 'tunnel' });
        }
      }
      if (top) for (const d of top.dirs) push(d, STEP_MS);
    }

    // ---- tapping --------------------------------------------------------------------------------------------
    // Somewhere further along a straight path (or a step or two round a corner): Pip hops there.
    function tapAt(fx, fy) {
      const { m, ix } = G, here = ahead();
      const x = clamp(Math.floor(fx), 0, m.cols - 1), y = clamp(Math.floor(fy), 0, m.rows - 1), want = y * m.cols + x;
      const px = here.cell % m.cols, py = Math.floor(here.cell / m.cols);
      if (want === here.cell) { wiggle(bob); sfx('pin'); return; }
      let dirs = null, why = null, dir = 0;
      if (x === px || y === py) {
        dir = x === px ? (y < py ? 0 : 2) : x > px ? 1 : 3;
        let { cell, keys, got } = here;
        const run = [];
        for (let i = Math.abs(x - px) + Math.abs(y - py); i > 0; i--) {
          const s = step(m, ix, cell, dir, keys, got);
          if (s.stop) { why = s; break; }
          if (s.via === 'tunnel' && s.over !== want) break;
          run.push(dir);
          cell = s.to;
          [keys, got] = take(ix, cell, keys, got);
          if (s.over === want) { dirs = run; break; }
        }
      }
      if (!dirs) {
        const way = search(m, ix, here, (c) => c === want);
        if (way && way.length <= 3 && way.every((q) => q.via === 'walk')) {
          let cell = here.cell;
          dirs = way.map((q) => { const d = [0, 1, 2, 3].find((k) => neighbour(m, cell, k) === q.over); cell = q.cell; return d; });
        }
      }
      if (dirs) { for (const d of dirs) push(d, STEP_MS + 30, true); sfx('pin'); return; }
      if (why && why.stop !== 'hedge') bump(dir, why);
      else { wiggle(bob); sfx('tick'); say('Sleep met je vinger, dan loopt Pip mee.'); }
    }

    // ---- fingers ------------------------------------------------------------------------------------------
    const place = (e) => {
      const b = board.getBoundingClientRect(), e2 = G.wall / 2;
      return [(e.clientX - b.left - e2) / G.c, (e.clientY - b.top - e2) / G.c];
    };
    function release(tap) {
      const d = drag;
      if (!d) return;
      drag = null;
      cancel(d.timer);
      halo.hidden = true;
      if (tap && !d.moving && G?.ready && !G.done) tapAt(d.x, d.y);
    }
    function begin() {
      drag.moving = true;
      halo.hidden = false;
      G.keyboard = false;
      G.plan = [];
      calm();
      chase(drag.x, drag.y);
      start_loop();
    }
    stage.addEventListener('pointerdown', (e) => {
      if (G?.done) { skip(); return; }
      if (drag || !G?.ready || !intro.hidden || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      sfx('unlock');
      try { stage.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
      const [x, y] = place(e);
      drag = { id: e.pointerId, x, y, sx: e.clientX, sy: e.clientY, moving: false, wait: false, timer: 0 };
      drag.timer = later(() => { if (drag && !drag.moving) begin(); }, HOLD_MS);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id || !G?.ready || G.done) return;
      const [x, y] = place(e), px = drag.x, py = drag.y;
      drag.x = x;
      drag.y = y;
      if (!drag.moving) {
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < TAP_PX) return;
        cancel(drag.timer);
        drag.moving = true;
        halo.hidden = false;
        G.keyboard = false;
        G.plan = [];
        calm();
      }
      if (drag.wait) {
        const [cx, cy] = [G.cell % G.m.cols + 0.5, Math.floor(G.cell / G.m.cols) + 0.5];
        if (Math.hypot(x - cx, y - cy) > 1.4) return;
        drag.wait = false;
      }
      // along the whole line the finger drew, so no corner is skipped
      const n = Math.min(60, Math.ceil(Math.hypot(x - px, y - py) / 0.4)) || 1;
      for (let i = 1; i <= n && !drag.wait; i++) chase(px + (x - px) * i / n, py + (y - py) * i / n);
      start_loop();
    });
    stage.addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.id) release(true); });
    const drop = (e) => { if (drag && e.pointerId === drag.id) { if (G) G.plan = []; release(false); } };
    stage.addEventListener('pointercancel', drop);
    stage.addEventListener('lostpointercapture', drop);
    play.addEventListener('dblclick', (e) => e.preventDefault());
    play.addEventListener('contextmenu', (e) => e.preventDefault());

    // ---- help -----------------------------------------------------------------------------------------------
    // A few sparkles run ahead along the way to the nearest thing still needed.
    function hint() {
      if (!G?.ready || G.done || !intro.hidden || over.querySelector('.dh-spark')) return;
      release(false);
      G.plan = [];
      calm();
      const here = ahead();
      const way = wayToNext(G.m, G.ix, here);
      if (!way) return;
      G.hints++;
      G.dirty = true;
      save();
      sfx('hint');
      let from = here.cell;
      way.slice(0, SPARKS).forEach((q, i) => {
        const spot = document.createElement('div');
        spot.className = 'dh-spark';
        spot.style.setProperty('--d', `${i * 110}ms`);
        spot.innerHTML = '<svg viewBox="-12 -12 24 24"><path d="M0 -11L2.8 -2.8L11 0L2.8 2.8L0 11L-2.8 2.8L-11 0L-2.8 -2.8Z" fill="#fff6a8" stroke="#c8751a" stroke-width="1.6" stroke-linejoin="round"/></svg>';
        over.append(spot);
        put(spot, ...at(q.over), G.c * (i === Math.min(way.length, SPARKS) - 1 ? 0.85 : 0.6));
        from = q.cell;
      });
      later(() => over.querySelectorAll('.dh-spark').forEach((n) => n.remove()), 3200);
      const first = [0, 1, 2, 3].find((d) => neighbour(G.m, here.cell, d) === way[0].over);
      tell(`De lichtjes wijzen de weg: eerst ${DIR_NAME[first] ?? 'vooruit'}.`);
      lamp.classList.remove('nudge');
      G.idle = performance.now();
    }
    // The finger that shows how to drag, until Pip has been moved.
    function coach() {
      const way = wayHome(G.m, G.ix) ?? [];
      const spots = [G.cell, ...way.slice(0, 3).map((q) => q.over)].map(at);
      const hand = document.createElement('div');
      hand.className = 'dh-coach';
      hand.innerHTML = '<svg viewBox="0 0 48 48"><path d="M17 24V8a4 4 0 0 1 8 0v12l10 2q5 1 4 7l-2 11q-1 4-5 4H22q-3 0-5-3L9 30q-2-4 1-5t5 2z" fill="#ffe0c2" stroke="#3b2a20" stroke-width="2.6" stroke-linejoin="round"/></svg>';
      over.append(hand);
      const size = 48, t = ([x, y]) => `translate(${(x - 20).toFixed(1)}px, ${(y - 5).toFixed(1)}px)`;
      hand.style.width = hand.style.height = `${size}px`;
      hand.style.transform = t(spots[Math.min(1, spots.length - 1)]);
      if (!o.reduced()) hand.animate(spots.map((p) => ({ transform: t(p) })), { duration: 1900, iterations: Infinity });
    }
    const calm = () => over.querySelectorAll('.dh-coach').forEach((n) => n.remove());

    // ---- explanations: one new thing at a time ----------------------------------------------------------------------
    const PIPJE = `<g transform="scale(.42)">${PIP_SVG}</g>`;
    const HEDGES = '<rect width="220" height="100" rx="16" fill="#f1dfb2"/><path d="M8 20H212M8 80H212" stroke="#56a043" stroke-width="12" stroke-linecap="round"/>';
    const LESSONS = {
      sleutel: { need: (m) => m.gates.length, text: 'Pak de sleutel, dan gaat het hek met hetzelfde teken open.',
        art: () => `${HEDGES}<g class="dh-l-gate" transform="translate(150 50)"><path d="M-7 -26V26M7 -26V26" stroke="#e0483e" stroke-width="7" stroke-linecap="round"/><circle r="13" fill="#fffaf0"/>${signShape(0, 8)}</g><g class="dh-l-key" transform="translate(95 52)"><path d="M4 0H26M20 0V8M26 0V7" stroke="#e0483e" stroke-width="6" stroke-linecap="round"/>${signShape(0, 10)}</g><g class="dh-l-walk"><g transform="translate(36 52)">${PIPJE}</g></g>` },
      boom: { need: (m) => m.hops.length, text: 'Over een omgevallen boom spring je alleen de kant van de pijl op.',
        art: () => `${HEDGES}<path d="M110 26V74" stroke="#8a5327" stroke-width="18" stroke-linecap="round"/><path d="M88 40l12 10-12 10M124 40l12 10-12 10" fill="none" stroke="#e08a12" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="dh-l-jump"><g transform="translate(46 52)">${PIPJE}</g></g>` },
      hol: { need: (m) => m.tunnels.length, text: 'Duik in een hol en Pip komt uit het andere hol.',
        art: () => `${HEDGES}<path d="M110 14V86" stroke="#56a043" stroke-width="12" stroke-linecap="round"/>${[76, 144].map((x) => `<circle cx="${x}" cy="55" r="19" fill="#b45ad0"/><circle cx="${x}" cy="55" r="13" fill="#241308"/>`).join('')}<g class="dh-l-in"><g transform="translate(30 50)">${PIPJE}</g></g><g class="dh-l-out"><g transform="translate(182 50)">${PIPJE}</g></g>` },
    };
    const seenLessons = () => { const a = store.get('doolhof:uitleg', null); return Array.isArray(a) ? a : []; };
    function teach() {
      const seen = seenLessons(), name = Object.keys(LESSONS).find((k) => LESSONS[k].need(G.m) && !seen.includes(k));
      if (!name) {
        intro.hidden = true;
        intro.innerHTML = '';
        if (G.welcome) say(G.welcome);
        board.focus({ preventScroll: true });
        return;
      }
      const l = LESSONS[name];
      intro.innerHTML = `<div class="dh-card"><svg viewBox="0 0 220 100" aria-hidden="true">${l.art()}</svg><p id="dh-intro-text">${esc(l.text)}</p><button class="btn primary big" type="button">${ico('check')}<span>Snap ik</span></button></div>`;
      intro.hidden = false;
      const ok = $('button', intro);
      ok.addEventListener('click', () => { sfx('click'); store.set('doolhof:uitleg', [...seenLessons(), name]); teach(); });
      ok.focus({ preventScroll: true });
    }

    // ---- opening a maze -------------------------------------------------------------------------------------
    function save() {
      if (!G?.ready || G.done) return;
      // untouched: nothing to go on with
      if (!G.steps && !G.hints) return;
      keepSave(G.level, { v: 1, n: G.n, t: G.t, cell: G.cell, keys: G.keys0, got: G.got, of: G.things.length, trail: G.trail, steps: G.steps, hints: G.hints, when: Date.now() });
    }

    function start(level, n, fresh = false) {
      clear();
      const mine = token;
      let saved = fresh ? null : readSave(store, level);
      if (saved && saved.n !== n) saved = null;
      store.set('doolhof:setup', { level });
      if (fresh) keepSave(level, null);
      G = { level, n, ready: false, done: false, plan: [], anim: null, face: 1, bumped: 0, theme: themeOf(n) };
      $('.dh-name').textContent = `Doolhof ${n}`;
      play.dataset.theme = G.theme;
      play.dataset.level = level;
      syncMute();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Pips doolhof · Verborgen Voorwerpen';
      music.mood('menu');
      tell('Even wachten, de heggen groeien.');
      // a moment later, so the screen is there before the sums start
      later(async () => {
        try {
          const pictures = await loadArt();
          if (mine !== token) return;
          let m = makeMaze(level, n);
          const wide = stage.clientWidth > stage.clientHeight * 1.05;
          if (saved && (saved.of !== m.things.length)) saved = null;
          const t = saved ? saved.t : wide;
          if (t) m = transpose(m);
          const ix = index(m), size = m.cols * m.rows;
          // A save must be a state that can really be reached in this maze.
          if (saved && (saved.cell >= size || saved.cell === m.nest || !(saved.cell === m.start && !saved.got && !saved.keys
            || search(m, ix, { cell: m.start, keys: 0, got: 0 }, (c, k, g) => c === saved.cell && k === saved.keys && g === saved.got)))) saved = null;
          const trailOk = saved && saved.trail.length && saved.trail.every((c) => int(c, 0, size - 1) && !m.pond[c]) && saved.trail[saved.trail.length - 1] === saved.cell;
          Object.assign(G, {
            m, ix, t, cell: saved?.cell ?? m.start, keys0: saved?.keys ?? 0, got: saved?.got ?? 0, steps: saved?.steps ?? 0, hints: saved?.hints ?? 0,
            trail: trailOk ? [...saved.trail] : [saved?.cell ?? m.start], idle: performance.now(), dirty: false, keyboard: false,
          });
          G.face = m.nest % m.cols < G.cell % m.cols ? -1 : 1;
          things.innerHTML = '';
          over.innerHTML = '';
          G.nest = piece('dh-nest', NEST_SVG, m.nest);
          G.gates = m.gates.map((g) => {
            const q = piece('dh-gate', gateSvg(g.sign, Math.abs(g.a - g.b) === 1), g.a);
            return Object.assign(q, g);
          });
          G.keys = m.keys.map((k) => Object.assign(piece('dh-key', keySvg(k.sign), k.cell), { sign: k.sign }));
          slots.innerHTML = '';
          G.things = m.things.map((cell, i) => {
            const [id, name] = SHINY[(i + n) % SHINY.length];
            const q = piece('dh-thing', copy(pictures.shiny.get(id)), cell);
            const slot = document.createElement('span');
            slot.className = 'dh-slot';
            slot.append(copy(pictures.shiny.get(id)));
            slots.append(slot);
            return Object.assign(q, { i, id, name, slot });
          });
          bob.replaceChildren(copy(pictures.pip));
          // In the dark the things still twinkle, and the nest shows where home is.
          dark.hidden = !(level === 'moeilijk' && G.theme === 'nacht');
          G.glints = dark.hidden ? [] : [
            ...G.things.map((q) => ({ cell: q.cell, done: () => q.gone })), ...G.keys.map((q) => ({ cell: q.cell, done: () => q.gone })), { cell: m.nest, done: () => false },
          ].map((q) => Object.assign(piece('dh-glint', '<svg viewBox="-12 -12 24 24"><path d="M0 -11L2.5 -2.5L11 0L2.5 2.5L0 11L-2.5 2.5L-11 0L-2.5 -2.5Z" fill="#fff3a0"/></svg>', q.cell), { done: q.done }));
          G.ready = true;
          sync();
          layout();
          boardLabel();
          sfx('whoosh');
          G.welcome = saved ? '' : level === 'makkelijk' && n === 1 ? 'Sleep met je vinger en breng Pip naar het nest.' : 'Pak alle glimmende spullen en ga naar het nest.';
          if (!saved && !doneOf('makkelijk') && level === 'makkelijk') coach();
          teach();
          // after a long while without a find the lamp asks for attention
          const nudge = () => later(() => { if (G?.ready && !G.done) lamp.classList.toggle('nudge', performance.now() - G.idle > IDLE_MS); nudge(); }, 5000);
          nudge();
        } catch (err) {
          console.warn(err);
          if (mine === token) openHome('Het doolhof kon niet gemaakt worden. Probeer het nog eens.');
        }
      }, 30);
    }

    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      release(false);
      save();
      token++;
      cancelAnimationFrame(raf);
      raf = 0;
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      things.innerHTML = '';
      over.innerHTML = '';
      slots.innerHTML = '';
      bob.replaceChildren();
      ground.width = ground.height = trail.width = trail.height = 0;
      dark.hidden = true;
      bubble.hidden = true;
      intro.hidden = true;
      intro.innerHTML = '';
      lamp.classList.remove('nudge');
      tell('');
      document.title = 'Verborgen Voorwerpen';
    }

    // ---- home ----------------------------------------------------------------------------------------------
    // The treasures drop into the nest one by one, Pip settles down, then the card. A tap skips it.
    function finish() {
      G.done = true;
      G.plan = [];
      release(false);
      const { level, n } = G;
      const stars = starsFor(level, G.hints, G.steps, G.m.shortest);
      keepSave(level, null);
      store.set('doolhof:done', { ...dict(store.get('doolhof:done', null)), [level]: Math.max(doneOf(level), n) });
      if (n <= 3000) {
        const all = dict(store.get('doolhof:stars', null)), s = (typeof all[level] === 'string' ? all[level] : '').padEnd(n, '0');
        store.set('doolhof:stars', { ...all, [level]: s.slice(0, n - 1) + Math.max(starsOf(level, n), stars) + s.slice(n) });
      }
      o.count?.('klaar', level);
      o.award(stars === 3 && level === 'moeilijk' ? ['doolhof', 'doolhofmeester'] : ['doolhof']);
      G.stars = stars;
      drawPip(performance.now());
      dark.hidden = true;
      over.innerHTML = '';
      bubble.hidden = true;
      tell('Pip is thuis!');
      const mine = G, nest = at(G.m.nest);
      if (o.reduced()) { showWin(); return; }
      G.things.forEach((t, i) => later(() => {
        if (G !== mine) return;
        put(t.node, ...nest, G.c * 0.8);
        fly(t.node, [nest[0], nest[1] - G.c * 1.6], [nest[0] + (i - (G.things.length - 1) / 2) * G.c * 0.14, nest[1]], G.c * 0.8, DROP_MS, () => { sfx('clunk'); });
        later(() => { t.node.style.transform += ' scale(.55)'; }, DROP_MS);
      }, 150 + i * 230));
      const settled = 150 + G.things.length * 230 + DROP_MS;
      later(() => { pip.classList.add('home'); sfx('pencil'); }, settled);
      later(showWin, settled + 600);
    }
    function skip() { if (G?.done && win.hidden) showWin(); }

    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      pip.classList.remove('home');
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function showWin() {
      if (!win.hidden || !G?.done) return;
      const { level, n, stars, steps, hints, m } = G;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Doolhof ${n} · ${NAMES[level]}</p>
          <h2 id="dh-win-title">Pip is thuis!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.45 + k * 0.38}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <div class="dh-loot" aria-hidden="true"></div>
          <p class="rule"><span>${steps} stappen, de kortste weg is ${m.shortest}.</span><span>${hints ? `${hints} keer de lamp gebruikt.` : 'Zonder lamp gevonden!'}</span></p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende doolhof</span></button>
            <button class="btn" type="button" data-again>Nog een keer</button>
            <button class="btn" type="button" data-home>Andere keuze</button>
            <button class="btn" type="button" data-menu>Menu</button>
          </div>
        </div>`;
      for (const t of G.things) $('.dh-loot', win).append(copy(t.slot.firstChild));
      $('[data-next]', win).addEventListener('click', () => { sfx('click'); start(level, n + 1); });
      $('[data-again]', win).addEventListener('click', () => { sfx('click'); start(level, n, true); });
      $('[data-home]', win).addEventListener('click', () => { sfx('click'); openHome(); });
      $('[data-menu]', win).addEventListener('click', () => { sfx('click'); toMenu(); });
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 450 + k * 380);
      if (!o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $('[data-next]', win).focus({ preventScroll: true });
    }

    // ---- choosing -------------------------------------------------------------------------------------
    let pickN = 1;
    const openUpTo = (l) => Math.max(doneOf(l) + 1, readSave(store, l)?.n ?? 1);
    function showSetup() {
      const level = chosenLevel(), saved = readSave(store, level);
      for (const r of home.querySelectorAll('[name="dh-level"]')) r.checked = r.value === level;
      pickN = clamp(pickN, 1, openUpTo(level));
      const stars = starsOf(level, pickN), going = saved?.n === pickN;
      $('.dh-pick b', home).textContent = `Doolhof ${pickN}`;
      const mine = $('.dh-pick span', home);
      mine.innerHTML = going ? '<small>Halverwege</small>' : stars ? starIcons(stars) : '<small>Nieuw</small>';
      mine.setAttribute('aria-label', going ? 'halverwege' : stars ? `${stars} van 3 sterren` : 'nog niet gespeeld');
      $('[data-step="-1"]', home).disabled = pickN <= 1;
      $('[data-step="1"]', home).disabled = pickN >= openUpTo(level);
      $('.dh-start span', home).textContent = going ? 'Verder' : 'Start';
      $('.dh-fresh', home).hidden = !going;
    }
    const nextFor = (l) => readSave(store, l)?.n ?? doneOf(l) + 1;
    function openHome(notice = '', keep = false) {
      const was = keep && G ? G.n : null;
      clear();
      pickN = was ?? nextFor(chosenLevel());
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
      const level = $('[name="dh-level"]:checked', home).value;
      store.set('doolhof:setup', { level });
      pickN = nextFor(level);
      sfx('tick');
      showSetup();
    });
    for (const b of home.querySelectorAll('[data-step]')) b.addEventListener('click', () => { sfx('tick'); pickN += +b.dataset.step; showSetup(); });
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.dh-start', home).addEventListener('click', () => { sfx('click'); start(chosenLevel(), pickN); });
    $('.dh-fresh', home).addEventListener('click', () => { sfx('click'); start(chosenLevel(), pickN, true); });
    $('.dh-back').addEventListener('click', () => { sfx('click'); openHome('', true); });
    lamp.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- keys ------------------------------------------------------------------------------------------------
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome('', true); else toMenu(); return; }
      if (!onPlay || !G?.ready || !intro.hidden || !win.hidden) return;
      if (G.done) { if (e.key === 'Enter' || e.key === ' ') { handled(); skip(); } return; }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === board) { handled(); tell(where()); return; }
      const dir = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key);
      if (dir < 0) return;
      handled();
      sfx('unlock');
      if (document.activeElement !== board) board.focus({ preventScroll: true });
      G.keyboard = true;
      calm();
      // one step waiting at most: letting go of a held arrow stops at once
      if (!G.plan.length) push(dir, KEY_MS);
    }, true);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden || !G) return;
      release(false);
      G.plan = [];
      save();
    });
    window.addEventListener('pagehide', save);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back into the maze, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.s.n); else built.openHome();
    },
    close() { built?.clear(); },
    resume() { const l = latest(); return l ? `Doolhof ${l.s.n}, ${bits(l.s.got)} van ${l.s.of}` : ''; },
    resumeAt: () => latest()?.s.when || 0,
    best() {
      for (const l of [chosenLevel(), 'moeilijk', 'normaal', 'makkelijk']) if (doneOf(l)) return `${NAMES[l]}: doolhof ${doneOf(l)} gehaald`;
      return '';
    },
  };
}
