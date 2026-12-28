// "Wat is er weg?": the party game with a cloth. Look at the things on the table, the cloth sweeps
// over them, and something is gone (or has come, or has changed places). A game of its own (see
// CONTRACT.md, round 5): a screen to choose the level, the table, the result.
//
//   vv:weg:level         = 'makkelijk'|'normaal'|'moeilijk'
//   vv:weg:save          = { v, level, seed, room, ramp, turn, phase, found, no, wrong, hints, at } | null
//   vv:weg:best:<level>  = stars
//   vv:weg:wins:<level>  = games won (after two the tables are a little fuller)
//   vv:weg:rooms         = the rooms of the last games
//
// Every picture is drawn ONCE to a small bitmap; things and cloth only ever move with transforms.

import { frameAll, picture } from './roundtypes.js';
import { PIP_SVG } from './pip.js';
import { LEVELS, TURNS, enough, fit, grid, plan, starsFor } from './puzzle-weg-data.js';

const CLOTH_MS = 700, HOLD_MS = 250, PEEK_MS = 2000;

export const info = {
  id: 'weg',
  title: 'Wat is er weg?',
  tagline: 'Kijk goed! Wat ligt er niet meer?',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="30" width="40" height="11" rx="3" fill="#c8915a"/><path d="M9 6h30l3 19q-4 4-7 0-4 4-7 0-4 4-7 0-4 4-7 0-4 4-7 0z" fill="#fff6ea"/><path d="M17 7l-2 17M31 7l2 17M9 15h30" fill="none" stroke="#d9573f" stroke-width="3.4"/><path d="M20.5 13.5q0-4 4-4t3.6 3.6q0 2.4-3.6 3.6v2.6" fill="none"/></g><circle cx="24.5" cy="23" r="1.6" fill="#3b2a20"/></svg>',
};

export const medals = [
  { id: 'weg', name: 'Goede kijker', how: 'Speel een potje Wat is er weg uit.', icon: 'eye' },
  { id: 'wegster', name: 'Niets ontgaat je', how: 'Haal 3 sterren bij Wat is er weg op Moeilijk.', icon: 'target' },
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const art = (body, box = '0 0 40 40') => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;

// The question, as a picture next to the words.
const BADGES = {
  look: art('<path d="M3 20q17-20 34 0-17 20-34 0z" fill="#fffaf2" stroke="#3b2a20" stroke-width="3"/><circle cx="20" cy="20" r="6" fill="#3b2a20"/>'),
  weg: art('<rect x="4" y="4" width="32" height="32" rx="8" fill="#fffaf2" stroke="#3b2a20" stroke-width="3" stroke-dasharray="6 4"/><path d="M15 16q0-6 5.500-6t5 5q0 3-5 5v3" fill="none" stroke="#c9612a" stroke-width="4" stroke-linecap="round"/><circle cx="20.500" cy="29" r="2.600" fill="#c9612a"/>'),
  erbij: art('<circle cx="20" cy="20" r="17" fill="#3f9d5a" stroke="#3b2a20" stroke-width="3"/><path d="M20 11v18M11 20h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'),
  ruil: art('<circle cx="20" cy="20" r="17" fill="#35607f" stroke="#3b2a20" stroke-width="3"/><path d="M11 16h17l-5-5M29 24H12l5 5" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>'),
};

// A checked tablecloth with folds and a scalloped hem, drawn for exactly this size.
function cloth(w, h) {
  const p = Math.round(clamp(Math.min(w, h) / 9, 22, 52)), hem = h - 16;
  const n = Math.max(4, Math.round(w / 46)), sw = w / n;
  let edge = `M2 2H${w - 2}V${hem}`;
  for (let i = n; i > 0; i--) edge += `Q${((i - 0.5) * sw).toFixed(1)} ${hem + 24} ${(Math.max(2, (i - 1) * sw)).toFixed(1)} ${hem}`;
  edge += 'Z';
  const folds = [0.16, 0.47, 0.8].map((f, i) => {
    const x = w * f, d = w * 0.085;
    return `<path d="M${x} 0C${x + d} ${h * 0.3} ${x - d} ${h * 0.65} ${x + d * (i - 1)} ${h}L${x + d * (i - 1) + d * 1.3} ${h}C${x} ${h * 0.65} ${x + d * 2} ${h * 0.3} ${x + d * 0.5} 0Z" fill="url(#wg-fold)"/>`
      + `<path d="M${x} 0C${x + d} ${h * 0.3} ${x - d} ${h * 0.65} ${x + d * (i - 1)} ${h}" fill="none" stroke="#5a1d12" stroke-opacity=".28" stroke-width="2"/>`;
  }).join('');
  return `<svg width="${w}" height="${h + 12}" viewBox="0 0 ${w} ${h + 12}" aria-hidden="true"><defs>
    <pattern id="wg-check" width="${p}" height="${p}" patternUnits="userSpaceOnUse"><rect width="${p}" height="${p}" fill="#fdf3e4"/><rect width="${p / 2}" height="${p}" fill="#d4452f" opacity=".55"/><rect width="${p}" height="${p / 2}" fill="#d4452f" opacity=".55"/></pattern>
    <linearGradient id="wg-fold" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a140a" stop-opacity=".26"/></linearGradient>
    <clipPath id="wg-hem"><path d="${edge}"/></clipPath></defs>
    <path d="${edge}" transform="translate(0 7)" fill="#000" opacity=".25"/>
    <g clip-path="url(#wg-hem)"><rect width="${w}" height="${h + 12}" fill="url(#wg-check)"/>${folds}<path d="M0 ${hem - 9}H${w}" stroke="#a32f20" stroke-width="6"/><path d="M0 ${hem - 18}H${w}" stroke="#fdf3e4" stroke-width="3"/></g>
    <path d="${edge}" fill="none" stroke="#7c2417" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

async function bitmapOf(scene, obj, px) {
  const html = picture(scene, obj, false);
  const t = document.createElement('template');
  t.innerHTML = html;
  const uri = t.content.firstElementChild.src.replace('%3Csvg%20', `%3Csvg%20width%3D%22${px}%22%20height%3D%22${px}%22%20`);
  try {
    const img = new Image();
    img.src = uri;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = px;
    const x = c.getContext('2d');
    x.shadowColor = 'rgba(45, 22, 6, .45)';
    x.shadowBlur = px * 0.035;
    x.shadowOffsetY = px * 0.028;
    x.drawImage(img, px * 0.05, px * 0.035, px * 0.9, px * 0.9);
    const blob = await new Promise((r) => c.toBlob(r));
    c.width = c.height = 0;
    return blob ? URL.createObjectURL(blob) : uri;
  } catch {
    return uri;
  }
}

export function create(o) {
  const { before, store, sceneIds, loadScene, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  const count = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null);
  const names = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 20) : []);
  const level = () => { const l = store.get('weg:level', null); return Object.hasOwn(LEVELS, l) ? l : 'makkelijk'; };
  const bestOf = (l) => count(store.get(`weg:best:${l}`, 0), 3) || 0;
  function readSave() {
    const s = store.get('weg:save', null);
    if (!s || s.v !== 1 || !Object.hasOwn(LEVELS, s.level) || !sceneIds.includes(s.room) || count(s.seed, 2 ** 31) == null
      || count(s.turn, TURNS - 1) == null || count(s.wrong, 999) == null || count(s.hints, 999) == null || (s.phase !== 'look' && s.phase !== 'ask')) return null;
    return { ...s, ramp: s.ramp === 1 ? 1 : 0, found: names(s.found), no: names(s.no), at: Number.isFinite(s.at) ? s.at : 0 };
  }
  const resume = () => { const s = readSave(); return s ? `${LEVELS[s.level].label}, ${s.turn + 1} van ${TURNS}` : ''; };
  function best() {
    const l = ['moeilijk', 'normaal', 'makkelijk'].find(bestOf);
    return l ? `Beste: ${bestOf(l)} ${bestOf(l) === 1 ? 'ster' : 'sterren'} op ${LEVELS[l].label}` : '';
  }

  function build() {
    // ---- the screen to choose ----------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'wg';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'wg-title');
    const dots = (n) => `<span class="wg-mini n${n}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
    home.innerHTML = `
      <div class="menu-inner page-inner wg-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="wg-title" tabindex="-1">Wat is er weg?</h1>
            <p class="page-sub">Kijk goed, doek erover, en wat mis je nu?</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="wg-panel">
          <button class="btn big wg-cont" type="button" hidden>${ico('play')}<span><b>Verder spelen</b><small></small></span></button>
          <fieldset class="wg-levels">
            <legend>Hoe moeilijk?</legend>
            ${Object.entries(LEVELS).map(([id, L], i) => `<label><input type="radio" name="wg-level" value="${id}"><span class="wg-tile">${dots([3, 7, 12][i])}<b>${L.label}</b><small>${['3 tot 5 dingen', '6 tot 8 dingen', '9 tot 12 dingen'][i]}</small><span class="stars-mini" data-best="${id}"></span></span></label>`).join('')}
          </fieldset>
          <button class="btn primary big wg-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the table ---------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'wg-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Wat is er weg?');
    play.innerHTML = `
      <header class="wg-top">
        <button class="glass-btn wg-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass wg-where"><canvas width="96" height="64" aria-hidden="true"></canvas><span><b></b><span class="wg-turns" role="img"></span></span></div>
        <button class="glass-btn wg-hint" type="button" aria-label="Hint: nog even kijken"><svg aria-hidden="true"><use href="#i-bulb"/></svg></button>
        <button class="glass-btn wg-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <div class="wg-body">
        <div class="wg-say"><span class="wg-badge"></span><p role="status" aria-live="polite"></p></div>
        <div class="wg-stage">
          <div class="wg-pip" aria-hidden="true">${art(PIP_SVG, '-42 -36 84 72')}</div>
          <div class="wg-table" role="group" aria-label="Tafel"></div>
          <div class="wg-cloth" aria-hidden="true"></div>
          <span class="wg-name" aria-hidden="true" hidden></span>
        </div>
        <div class="wg-dock"></div>
      </div>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'wg-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'wg-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const body = $('.wg-body'), stage = $('.wg-stage'), table = $('.wg-table'), sheet = $('.wg-cloth'), dock = $('.wg-dock'),
      say = $('.wg-say p'), badge = $('.wg-badge'), tag = $('.wg-name'), pip = $('.wg-pip'), hintBtn = $('.wg-hint'), mute = $('.wg-mute');

    let G = null, token = 0, stopConfetti = null, timers = new Set(), urls = [];
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const turn = () => G.turns[G.i];
    const nameOf = (n) => n.toLowerCase();

    // ---- where everything lies -----------------------------------------------------------------------
    let size = { w: 300, h: 300 }, rowsOfTiles = 1, shown = { list: [], room: 0 };

    function layout() {
      if (!G?.turns) return;
      const L = LEVELS[G.level], C = Math.max(...L.choices);
      const W = body.clientWidth, H = body.clientHeight - $('.wg-say').offsetHeight;
      if (!W || H <= 0) return;
      const side = W > H * 1.15, gap = 8;
      // The pictures to choose from: as large as fits in their part of the screen.
      let top = null;       // a full last row looks better, so a ragged one has to be a good deal larger
      for (let cols = 1; cols <= C; cols++) {
        const rows = Math.ceil(C / cols);
        const t = Math.floor(Math.min(((side ? W * 0.34 : W) - gap * (cols - 1)) / cols, ((side ? H : H * 0.34) - gap * (rows - 1)) / rows, H > 600 && W > 600 ? 150 : 120));
        const value = t * (C % cols ? 0.75 : 1);
        if (!top || value > top.value) top = { t, cols, rows, value };
      }
      body.classList.toggle('side', side);
      rowsOfTiles = top.rows;
      body.style.setProperty('--tile', `${top.t}px`);
      columns();
      dock.style.width = side ? `${Math.max(top.cols * (top.t + gap) - gap, 150)}px` : '';
      dock.style.height = side ? '' : `${Math.max(top.rows * (top.t + gap) - gap, 72)}px`;

      // The table: as large as the room allows, never a long plank.
      const sw = stage.clientWidth, sh = stage.clientHeight;
      const head = clamp(sh * 0.09, 20, 56);
      let w = Math.min(sw - 20, 1100), h = sh - head - 20;
      w = Math.floor(Math.min(w, h * 1.6));
      h = Math.floor(Math.min(h, w * 1.6));
      size = { w, h };
      const x = Math.round((sw - w) / 2), y = Math.round(head + (sh - head - 20 - h) / 2);
      Object.assign(table.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      Object.assign(sheet.style, { left: `${x - 4}px`, top: `${y - 6}px` });
      sheet.style.setProperty('--up', `${-(y + h + 70)}px`);
      sheet.innerHTML = cloth(w + 8, h + 8);
      const pw = Math.round(head * 1.9);
      Object.assign(pip.style, { left: `${x + w - pw * 1.5}px`, top: `${y - pw * 0.6}px`, width: `${pw}px` });
      place();
    }
    new ResizeObserver(layout).observe(body);
    new ResizeObserver(layout).observe(stage);

    // Four pictures make two rows of two, not three and one.
    function columns() {
      body.style.setProperty('--cols', Math.ceil((turn().choices.length || 1) / rowsOfTiles));
    }

    // Positions of the things on the table. The grid's long side follows the table's long side, so
    // after turning the device the same things are still neighbours.
    function place() {
      const { w, h } = size, tall = h > w;
      const [a, b] = grid(shown.room), cw = (w - 16) / (tall ? b : a), ch = (h - 16) / (tall ? a : b);
      const s = Math.floor(Math.min(Math.min(cw, ch) * 0.9, Math.min(w, h) * 0.42, 230));
      for (const p of shown.list) {
        const node = thing(p.name);
        if (!node) continue;
        const col = tall ? p.r : p.c, row = tall ? p.c : p.r;
        const x = 8 + cw * (col + 0.5) + (tall ? p.jv : p.ju) * Math.max(0, cw - s) * 0.48 - s / 2;
        const y = 8 + ch * (row + 0.5) + (tall ? p.ju : p.jv) * Math.max(0, ch - s) * 0.48 - s / 2;
        node.style.width = node.style.height = `${s}px`;
        node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        node.style.setProperty('--rot', `${p.rot}deg`);
        const where = `${['boven', 'midden', 'onder'][clamp(Math.floor((y + s / 2) / h * 3), 0, 2)]} ${['links', 'in het midden', 'rechts'][clamp(Math.floor((x + s / 2) / w * 3), 0, 2)]}`;
        node.setAttribute('aria-label', `${p.name}, ${where}`);
      }
      tag.hidden = true;
    }
    const thing = (name) => [...table.children].find((n) => n.dataset.name === name);

    // Lays a list of things on the table. `glide`: those that were there slide to their new place.
    function lay(list, room, glide = false) {
      const keep = new Set(list.map((p) => p.name));
      for (const n of [...table.children]) if (!glide || !keep.has(n.dataset.name)) n.remove();
      table.classList.toggle('glide', glide);
      shown = { list, room };
      for (const p of list) {
        if (thing(p.name)) continue;
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'wg-thing';
        node.dataset.name = p.name;
        node.innerHTML = `<span class="wg-art"><img src="${esc(G.pics.get(p.name))}" alt="" draggable="false"></span>`;
        table.append(node);
      }
      // Reading order for keyboard and screen reader: by place, not by when it was put down.
      [...table.children].sort((x, y) => {
        const a = list.find((p) => p.name === x.dataset.name), b = list.find((p) => p.name === y.dataset.name);
        return a.r - b.r || a.c - b.c;
      }).forEach((n) => table.append(n));
      place();
    }
    function animate(node, cls) {
      if (!node) return;
      node.classList.remove(cls);
      void node.offsetWidth;
      node.classList.add(cls);
      node.addEventListener('animationend', () => node.classList.remove(cls), { once: true });
    }
    // A name tag above a thing, for a moment.
    function showName(node) {
      const s = stage.getBoundingClientRect(), r = node.getBoundingClientRect();
      tag.textContent = node.dataset.name;
      tag.hidden = false;
      const half = tag.offsetWidth / 2;
      tag.style.left = `${clamp(r.left + r.width / 2 - s.left, half + 2, s.width - half - 2)}px`;
      tag.style.top = `${clamp(r.bottom - s.top - 8, 12, s.height - 16)}px`;
      clearTimeout(G.tagT);
      timers.delete(G.tagT);
      G.tagT = later(() => { tag.hidden = true; }, 1300);
    }

    // The cloth comes down, `swap` changes the table unseen, and it lifts again.
    function sweep(swap, done) {
      tag.hidden = true;
      sheet.classList.add('down');
      sfx('whoosh');
      later(() => {
        swap();
        later(() => {
          sheet.classList.remove('down');
          sfx('whoosh');
          later(done, o.reduced() ? 50 : CLOTH_MS);
        }, HOLD_MS);
      }, o.reduced() ? 350 : CLOTH_MS);
    }

    // ---- words, buttons, saving -----------------------------------------------------------------------
    function tell(kind, text) {
      badge.innerHTML = BADGES[kind];
      say.textContent = text;
    }
    function question() {
      const t = turn(), two = t.answers.length;
      if (t.type === 'ruil') return ['ruil', 'Welke twee hebben geruild? Tik ze allebei aan.'];
      if (t.type === 'erbij') return ['erbij', two > 1 ? 'Er zijn er 2 bij gekomen. Tik ze aan op tafel.' : 'Wat is erbij gekomen? Tik het aan op tafel.'];
      return ['weg', two > 1 ? `Er zijn er ${two} weg. Welke?` : 'Wat is er weg?'];
    }
    function hud() {
      const s = $('.wg-turns');
      s.innerHTML = Array.from({ length: TURNS }, (_, k) => `<i class="${k < G.i || (k === G.i && (G.phase === 'solved' || G.phase === 'done')) ? 'done' : k === G.i ? 'now' : ''}"></i>`).join('');
      s.setAttribute('aria-label', `Beurt ${G.i + 1} van ${TURNS}`);
      hintBtn.disabled = G.phase !== 'ask';
    }
    function bigButton(label, icon, action) {
      dock.innerHTML = `<button class="btn primary big wg-go" type="button">${icon}<span>${label}</span></button>`;
      $('.wg-go', dock).addEventListener('click', () => { sfx('click'); action(); });
    }
    // Keeps the keyboard where the game goes on.
    function follow(node) {
      const a = document.activeElement;
      if (!a || a === document.body || play.contains(a)) node?.focus({ preventScroll: true });
    }
    function save(turnIndex = G.i, phase = G.phase === 'look' || G.phase === 'cover' ? 'look' : 'ask') {
      const fresh = phase === 'ask' && turnIndex === G.i;
      store.set('weg:save', {
        v: 1, level: G.level, seed: G.seed, room: G.room, ramp: G.ramp, turn: turnIndex, phase,
        found: fresh ? [...G.found] : [], no: fresh ? [...G.no] : [], wrong: G.wrong, hints: G.hints, at: Date.now(),
      });
    }

    // ---- a turn -------------------------------------------------------------------------------------------
    function look() {
      G.phase = 'look';
      G.found = new Set();
      G.no = new Set();
      hud();
      tell('look', 'Kijk goed! En dan: doek erover.');
      bigButton('Doek erover!', art('<path d="M5 6h30l2 24q-4 5-8.500 0-4 5-8.500 0-4 5-8.500 0-4 5-8.500 0z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'), () => {
        if (G?.phase !== 'look') return;
        G.phase = 'cover';
        hud();
        dock.innerHTML = '';
        sweep(() => lay(turn().after, turn().room), ask);
      });
      follow($('.wg-go', dock));
    }

    function ask() {
      G.phase = 'ask';
      hud();
      save();
      tell(...question());
      const t = turn();
      if (t.type === 'weg') {
        dock.innerHTML = `<div class="wg-choices" role="group" aria-label="Plaatjes om uit te kiezen">${t.choices.map((n) => `<button class="wg-choice" type="button" data-name="${esc(n)}" aria-label="${esc(n)}"><img src="${esc(G.pics.get(n))}" alt="" draggable="false"></button>`).join('')}</div>`;
      } else {
        dock.innerHTML = `<div class="wg-up" aria-hidden="true">${BADGES[t.type]}${art('<path d="M20 34V8M9 18l11-11 11 11" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')}</div>`;
      }
      columns();
      marks();
      follow(dock.querySelector('.wg-choice') || table.firstElementChild);
    }
    // Ticks and crosses, also after a hint or coming back later.
    function marks() {
      for (const n of dock.querySelectorAll('.wg-choice')) {
        n.classList.toggle('yes', G.found.has(n.dataset.name));
        n.classList.toggle('no', G.no.has(n.dataset.name));
        n.setAttribute('aria-label', `${n.dataset.name}${G.found.has(n.dataset.name) ? ', goed' : G.no.has(n.dataset.name) ? ', niet goed' : ''}`);
      }
      if (turn().type !== 'weg') for (const n of table.children) n.classList.toggle('yes', G.found.has(n.dataset.name));
    }

    function answer(name, node) {
      const t = turn();
      if (G.found.has(name)) return;
      if (t.answers.includes(name)) {
        G.found.add(name);
        sfx(G.found.size === t.answers.length ? 'find' : 'pin');
        buzz('find');
        marks();
        if (G.found.size === t.answers.length) { solve(); return; }
        tell(t.type, `Goed zo! Nog ${t.answers.length - G.found.size} te gaan.`);
        save();
        return;
      }
      animate(node, 'shake');
      if (name === t.joke) {
        // Still lying there: a joke, not a mistake.
        G.no.add(name);
        marks();
        animate(thing(name), 'hop');
        tell('weg', 'Haha, die ligt er nog! Kijk maar op tafel.');
        sfx('tick');
        save();
        return;
      }
      sfx('miss');
      buzz('miss');
      if (!G.no.has(name)) G.wrong++;
      G.no.add(name);
      marks();
      tell(t.type, t.type === 'weg' ? 'Die is het niet. Kijk nog eens goed.' : t.type === 'erbij' ? 'Die lag er al. Kijk nog eens goed.' : 'Die ligt nog op zijn plek. Kijk nog eens.');
      save();
    }

    // Right: everything goes back to how it lay at first, and what was gone hops into its place.
    function solve() {
      const t = turn(), last = G.i === TURNS - 1;
      G.phase = 'solved';
      hud();
      // Already counted as played: who leaves now goes on with the next turn.
      if (last) won(); else save(G.i + 1, 'look');
      animate(pip, 'hop');
      tell(t.type, t.type === 'weg' ? 'Goed gezien! Kijk, daar komt het terug.' : t.type === 'erbij' ? 'Goed gezien! Dat lag er eerst niet.' : 'Goed gezien! Ze ruilen weer terug.');
      const from = new Map([...dock.querySelectorAll('.wg-choice.yes')].map((n) => [n.dataset.name, n.getBoundingClientRect()]));
      const mine = token;
      later(() => {
        if (t.type === 'weg') {
          lay(t.before, t.before.length, true);
          for (const name of t.answers) {
            const node = thing(name), a = from.get(name);
            const b = node.getBoundingClientRect();
            if (a && !o.reduced() && node.firstElementChild.animate) {
              const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
              node.classList.add('fly');
              node.firstElementChild.animate([
                { transform: `translate(${dx}px, ${dy}px) scale(${a.width / b.width})` },
                { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 60}px) scale(1.2)`, offset: 0.6 },
                { transform: 'none' },
              ], { duration: 650, easing: 'ease-in-out' }).onfinish = () => { node.classList.remove('fly'); if (mine === token) { sfx('clunk'); animate(node, 'hop'); } };
            }
            node.classList.add('yes');
          }
        } else {
          if (t.type === 'ruil') lay(t.before, t.before.length, true);
          for (const name of t.answers) animate(thing(name), 'hop');
        }
      }, 350);
      later(() => {
        if (last) { finale(); return; }
        bigButton('Volgende', ico('play'), () => {
          if (G?.phase !== 'solved') return;
          G.phase = 'cover';
          G.i++;
          G.found = new Set();
          G.no = new Set();
          hud();
          dock.innerHTML = '';
          sweep(() => lay(turn().before, turn().before.length), look);
        });
        follow($('.wg-go', dock));
      }, 1200);
    }

    // The lamp: the cloth goes back for a moment to the first table.
    function hint() {
      if (G?.phase !== 'ask') return;
      const t = turn();
      G.phase = 'peek';
      G.hints++;
      hud();
      sfx('hint');
      tell('look', 'Kijk nog even. Zo lag het eerst.');
      dock.classList.add('wait');
      save(G.i, 'ask');
      const back = () => {
        if (document.hidden) { later(back, 500); return; }    // only counts while somebody can see it
        sweep(() => { lay(t.after, t.room); marks(); }, () => {
          G.phase = 'ask';
          dock.classList.remove('wait');
          hud();
          tell(...question());
        });
      };
      sweep(() => lay(t.before, t.before.length), () => later(back, PEEK_MS));
    }

    // ---- the end ----------------------------------------------------------------------------------------
    function won() {
      const stars = starsFor(G.level, G.wrong, G.hints);
      G.stars = stars;
      store.set('weg:save', null);
      store.set(`weg:best:${G.level}`, Math.max(stars, bestOf(G.level)));
      store.set(`weg:wins:${G.level}`, (count(store.get(`weg:wins:${G.level}`, 0), 1e6) || 0) + 1);
      o.count?.('klaar', G.level);
      o.award(stars === 3 && G.level === 'moeilijk' ? ['weg', 'wegster'] : ['weg']);
    }
    // Once more the cloth: under it lie all the things that played hide and seek.
    function finale() {
      G.phase = 'done';
      hud();
      dock.innerHTML = '';
      const all = [...new Set(G.turns.flatMap((t) => t.answers))].slice(0, 12);
      const [a] = grid(all.length);
      const list = all.map((name, k) => ({ name, c: k % a, r: Math.floor(k / a), ju: 0, jv: (k % 2 ? 0.6 : -0.6), rot: k % 2 ? 9 : -9 }));
      sweep(() => { lay(list, list.length); tell('look', 'Alles is er weer. Goed gedaan!'); }, () => {
        [...table.children].forEach((n, k) => { n.style.setProperty('--d', `${k * 90}ms`); n.classList.add('dance'); });
        animate(pip, 'hop');
        later(showWin, 1600);
      });
    }

    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function showWin() {
      if (G?.phase !== 'done' || !win.hidden) return;
      const { stars } = G;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Wat is er weg? · ${LEVELS[G.level].label}</p>
          <h2 id="wg-win-title">Niets ontglipt je!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.45 + k * 0.38}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="wg-verdict">${G.wrong ? `${G.wrong} keer mis` : 'Geen enkele keer mis'} · ${G.hints ? `${G.hints} keer gespiekt` : 'zonder hint'}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-again>Nog een keer</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
            <button class="btn big" type="button" data-menu>Menu</button>
          </div>
        </div>`;
      $('[data-again]', win).addEventListener('click', () => { sfx('click'); start(); });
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
      $('[data-again]', win).focus({ preventScroll: true });
    }

    // ---- starting --------------------------------------------------------------------------------------
    // The rooms of the last games go to the back of the row.
    function pickRoom() {
      const recent = names(store.get('weg:rooms', []));
      const free = sceneIds.filter((id) => !recent.includes(id));
      const order = [...(free.length ? free : sceneIds)].sort(() => Math.random() - 0.5);
      return [...order, ...sceneIds];
    }

    // A new game, or (with a save) the one that was left.
    async function start(saved = null) {
      clear();
      const mine = token;
      const lvl = saved?.level ?? level();
      play.classList.toggle('easy', lvl === 'makkelijk');
      G = { level: lvl, phase: 'load', i: saved?.turn ?? 0, wrong: saved?.wrong ?? 0, hints: saved?.hints ?? 0, found: new Set(), no: new Set(), turns: null, pics: new Map() };
      table.replaceChildren();
      sheet.innerHTML = '';
      dock.innerHTML = '';
      $('.wg-where b').textContent = '';
      $('.wg-turns').innerHTML = '';
      $('.wg-where canvas').getContext('2d').clearRect(0, 0, 96, 64);
      tell('look', 'De tafel wordt gedekt…');
      hintBtn.disabled = true;
      syncMute();
      o.onOpen(play);
      o.count?.('begonnen', lvl);
      document.title = 'Wat is er weg? · Verborgen Voorwerpen';
      $('.wg-back').focus({ preventScroll: true });
      try {
        let scene = null, things = null;
        // Rooms that do not load or have too little for this level are passed over.
        for (const id of saved ? [saved.room] : pickRoom()) {
          try { scene = await loadScene(id); } catch { scene = null; }
          if (mine !== token) return;
          things = scene && fit(scene.objects);
          if (things && enough(lvl, things.length)) break;
          scene = null;
        }
        if (!scene) throw new Error('no room');
        G.room = scene.id;
        G.seed = saved?.seed ?? Math.floor(Math.random() * 2 ** 31);
        G.ramp = saved?.ramp ?? (count(store.get(`weg:wins:${lvl}`, 0), 1e6) >= 2 ? 1 : 0);
        const turns = plan(G.seed, lvl, things.map((q) => q.name), G.ramp);

        frameAll(things);
        const px = (navigator.deviceMemory || 8) <= 4 ? 224 : 320;
        const wanted = new Set(turns.flatMap((t) => [...t.before, ...t.after].map((p) => p.name).concat(t.choices)));
        await Promise.all(things.filter((q) => wanted.has(q.name)).map(async (q) => {
          const url = await bitmapOf(scene, q, px);
          if (mine !== token) URL.revokeObjectURL(url);
          else { urls.push(url); G.pics.set(q.name, url); }
        }));
        if (mine !== token) return;
        music.mood(scene.id);
        $('.wg-where b').textContent = scene.title ?? scene.name;
        thumb(scene, mine);
        store.set('weg:rooms', [scene.id, ...names(store.get('weg:rooms', [])).filter((id) => id !== scene.id)].slice(0, 8));
        G.turns = turns;
        const asked = saved?.phase === 'ask';
        layout();
        if (asked) {
          const t = turn();
          G.found = new Set(saved.found.filter((n) => t.answers.includes(n)).slice(0, t.answers.length - 1));
          G.no = new Set(saved.no.filter((n) => !t.answers.includes(n)));
          lay(t.after, t.room);
          ask();
        } else {
          lay(turn().before, turn().before.length);
          look();
          save();
        }
      } catch {
        if (mine === token) openHome('De tafel kon niet gedekt worden. Probeer het nog eens.');
      }
    }

    // The room's picture in the top bar.
    async function thumb(scene, mine) {
      try {
        const img = o.thumbImg(scene);
        await img.decode();
        if (mine !== token) return;
        const c = $('.wg-where canvas'), k = Math.max(c.width / scene.width, c.height / scene.height);
        c.getContext('2d').drawImage(img, (c.width - scene.width * k) / 2, (c.height - scene.height * k) / 2, scene.width * k, scene.height * k);
      } catch { /* the name stays */ }
    }

    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      shown = { list: [], room: 0 };
      table.replaceChildren();
      dock.innerHTML = '';
      dock.classList.remove('wait');
      sheet.classList.remove('down');
      tag.hidden = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls = [];
      document.title = 'Verborgen Voorwerpen';
    }

    // ---- choosing ----------------------------------------------------------------------------------------
    function showSetup() {
      for (const r of home.querySelectorAll('[name="wg-level"]')) r.checked = r.value === level();
      for (const n of home.querySelectorAll('[data-best]')) {
        const s = bestOf(n.dataset.best);
        n.innerHTML = s ? `<span role="img" aria-label="${s} van 3 sterren">${starIcons(s)}</span>` : '';
      }
      const cont = $('.wg-cont', home);
      cont.hidden = !resume();
      $('small', cont).textContent = resume();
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
      store.set('weg:level', $('[name="wg-level"]:checked', home).value);
      sfx('tick');
    });
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.wg-start', home).addEventListener('click', () => { sfx('click'); start(); });
    $('.wg-cont', home).addEventListener('click', () => { sfx('click'); start(readSave()); });
    $('.wg-back').addEventListener('click', () => { sfx('click'); openHome(); });
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- fingers, mouse, keys ------------------------------------------------------------------------------
    // Nothing drags here, so a thing answers the moment it is touched.
    function tap(node) {
      if (!G) return;
      if (node.classList.contains('wg-choice')) {
        if (G.phase === 'ask') answer(node.dataset.name, node);
        return;
      }
      if (G.phase === 'ask' && turn().type !== 'weg') { answer(node.dataset.name, node); return; }
      if (G.phase === 'done') return;
      // Just looking: the thing wiggles and says what it is.
      animate(node, 'hop');
      showName(node);
      sfx('tick');
    }
    play.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (G?.phase === 'done') { showWin(); return; }
      const node = e.target.closest('.wg-thing, .wg-choice');
      if (node) tap(node);
    });
    // Enter, space and screen readers come as a click without a pointer.
    play.addEventListener('click', (e) => {
      const node = e.target.closest('.wg-thing, .wg-choice');
      if (node && e.detail === 0) tap(node);
    });
    play.addEventListener('dblclick', (e) => e.preventDefault());
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !G || !win.hidden) return;
      if (G.phase === 'done' && (e.key === 'Enter' || e.key === ' ')) { handled(); showWin(); return; }
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { handled(); return; }
      if (e.key === 'h') { handled(); hint(); return; }
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir) return;
      handled();
      // The nearest button that way, over table and pictures alike.
      const all = [...body.querySelectorAll('button')], at = document.activeElement;
      if (!all.includes(at)) { all[0]?.focus({ preventScroll: true }); return; }
      const mid = (n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const from = mid(at);
      let near = null, least = Infinity;
      for (const n of all) {
        const [x, y] = mid(n), along = (x - from[0]) * dir[0] + (y - from[1]) * dir[1];
        const cost = along + 2 * Math.abs((x - from[0]) * dir[1] - (y - from[1]) * dir[0]);
        if (n !== at && along > 4 && cost < least) { near = n; least = cost; }
      }
      near?.focus({ preventScroll: true });
    }, true);

    return { openHome, clear, resumeSaved: () => start(readSave()) };
  }

  return {
    open(opts) {
      built ||= build();
      if (opts?.resume && readSave()) built.resumeSaved(); else built.openHome();
    },
    close() { built?.clear(); },
    best,
    resume,
    resumeAt: () => readSave()?.at || 0,
  };
}
