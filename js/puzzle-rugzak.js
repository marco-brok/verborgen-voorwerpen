// "Rugzak inpakken": drag the things for a journey into an open backpack and tap to turn them, until
// everything fits. A game of its own (see CONTRACT.md, round 5): a setup screen (level and bag number),
// the packing, the result. The things, the stories and the maker of the bags are in puzzle-rugzak-data.js.
//
//   vv:rugzak:staat  = { level, done: [n, n, n], seen: { bottle, ice } }     done: highest bag packed
//   vv:rugzak:spel   = { v: 1, level, n, hints, when, at: [[rot] | [rot, x, y, pinned]] }
//
// Every thing is drawn ONCE to a small bitmap; turned, it is that same bitmap drawn a quarter further.
// While it moves only `transform` changes.

import { LEVELS, makeBag, solve, itemById, cellsAt, sizeOf, artSvg, outline, squaresOf, clash, touching, storyOf } from './puzzle-rugzak-data.js';

const TAP_PX = 14, MOUSE_PX = 6, HOLD_MS = 450, SLIDE_MS = 220, CLOSE_MS = 1900;
const AGAIN_MS = 280, HINT_MS = 600;      // a double tap does nothing twice

export const info = {
  id: 'rugzak',
  title: 'Rugzak inpakken',
  tagline: 'Past alles erin? Draai en schuif.',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M17 13V9q0-4 7-4t7 4v4" fill="none"/><rect x="8" y="11" width="32" height="33" rx="11" fill="#e8604f"/><path d="M8 22q16 9 32 0V34H8z" fill="#c9443a" stroke="none"/><path d="M8 22q16 9 32 0" fill="none"/><rect x="14" y="29" width="20" height="11" rx="4" fill="#f6b92b"/><path d="M19 22v6M29 22v6" fill="none"/></g></svg>',
};

export const medals = [
  { id: 'rugzak', name: 'Ingepakt', how: 'Pak een rugzak helemaal in.', icon: 'bag' },
  { id: 'rugzakmeester', name: 'Meesterinpakker', how: 'Pak een tas op Moeilijk in zonder hint.', icon: 'star' },
];

const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const INK = '#3b2a20';
const NS = 'http://www.w3.org/2000/svg';
const PIN = `<svg class="rz-pin" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="22" cy="31" rx="9" ry="4" fill="rgba(40,20,5,.3)"/><path d="M20 22L21 33" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="15" r="12" fill="#e0483e" stroke="${INK}" stroke-width="3"/><circle cx="16" cy="11" r="3.6" fill="#fff" opacity=".7"/></svg>`;
// The two rules, as little pictures.
const artOf = (id) => `<svg x="0" y="0" viewBox="0 0 ${sizeOf(itemById.get(id).cells).map((v) => v * 100).join(' ')}">${itemById.get(id).art}</svg>`;
const rulePic = (kind) => (kind === 'bottle'
  ? `<svg viewBox="0 0 240 320" aria-hidden="true"><g transform="translate(20 10)"><svg width="100" height="300">${artOf('fles')}</svg></g><g fill="none" stroke="#2f8a55" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path d="M185 270V60M145 105L185 55L225 105"/></g></svg>`
  : `<svg viewBox="0 0 300 220" aria-hidden="true"><g transform="translate(25 10)"><svg width="100" height="200">${artOf('thermos')}</svg></g><g transform="translate(175 10)"><svg width="100" height="200">${artOf('ijsje')}</svg></g><circle cx="150" cy="110" r="36" fill="#fffaf2" stroke="#e0483e" stroke-width="12"/><path d="M130 90L170 130M170 90L130 130" stroke="#e0483e" stroke-width="12" stroke-linecap="round"/></svg>`);
const RULE_TEXT = { bottle: 'De fles moet rechtop blijven staan.', ice: 'Het ijsje mag niet naast de warme thermosfles.' };

// A little bag for the level tiles.
const miniBag = (w, h) => `<svg class="rz-mini" viewBox="-3 -6 ${w * 10 + 6} ${h * 10 + 9}" aria-hidden="true" style="width:${w * 8}px"><rect x="-2" y="-2" width="${w * 10 + 4}" height="${h * 10 + 4}" rx="7" fill="#c9612a" stroke="${INK}" stroke-width="2"/><path d="M${w * 5 - 8} -2q0-4 8-4t8 4" fill="none" stroke="${INK}" stroke-width="2"/>${Array.from({ length: w * h }, (_, i) => `<rect x="${(i % w) * 10 + 1}" y="${Math.floor(i / w) * 10 + 1}" width="8" height="8" rx="2" fill="#fbeed6"/>`).join('')}</svg>`;

// ---- pictures: one bitmap per thing -------------------------------------------------------------------
const images = new Map();
function imageOf(item) {
  let p = images.get(item.id);
  if (!p) {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(artSvg(item, 0, 100));
    p = img.decode().then(() => img);
    p.catch(() => images.delete(item.id));
    images.set(item.id, p);
  }
  return p;
}

// Ground and drawing of a thing, turned `rot` quarters, at `px` canvas pixels per square.
function paint(canvas, item, rot, px, img) {
  const [w, h] = sizeOf(cellsAt(item, rot)), [bw, bh] = sizeOf(item.cells);
  if (canvas.width !== w * px) canvas.width = w * px;
  if (canvas.height !== h * px) canvas.height = h * px;
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  const ground = new Path2D(outline(cellsAt(item, rot), -5, 20));
  c.setTransform(px / 100, 0, 0, px / 100, 0, 0);
  c.save();
  c.translate(1, 5);
  c.fillStyle = 'rgba(50, 25, 5, .28)';
  c.fill(ground);
  c.restore();
  c.fillStyle = item.ground;
  c.fill(ground);
  c.lineWidth = 4;
  c.strokeStyle = 'rgba(59, 42, 32, .55)';
  c.stroke(ground);
  if (!img) return;
  c.translate(w * 50, h * 50);
  c.rotate((rot & 3) * Math.PI / 2);
  c.drawImage(img, -bw * 50, -bh * 50, bw * 100, bh * 100);
}

// ---- the bag ------------------------------------------------------------------------------------------
// Drawn in units of 100 per square, with room around it for the body, the handle and the pocket seam.
const BAG = { side: 34, top: 56, bottom: 36 };
function bagSvg(bag, colours) {
  const all = squaresOf(bag), W = bag[0].length * 100, H = bag.length * 100;
  const main = all.filter(([x, y]) => bag[y][x] === '#'), pocket = all.filter(([x, y]) => bag[y][x] === 'p');
  const [body, dark, light] = colours;
  const xs = main.filter((c) => c[1] === 0).map((c) => c[0]);
  const mid = (Math.min(...xs) + Math.max(...xs) + 1) * 50, lowY = Math.min(...main.map((c) => c[1])) * 100;
  const view = `${-BAG.side} ${-BAG.top} ${W + BAG.side * 2} ${H + BAG.top + BAG.bottom}`;
  const seam = pocket.map(([x, y]) => {
    let d = '';
    if (bag[y][x - 1] === '#') d += `M${x * 100} ${y * 100 + 4}v92`;
    if (bag[y][x + 1] === '#') d += `M${x * 100 + 100} ${y * 100 + 4}v92`;
    return d;
  }).join('');
  const inside = `<path d="${outline(all, 7, 22)}" fill="${dark}" stroke="${INK}" stroke-width="4"/>`
    + all.map(([x, y]) => `<rect x="${x * 100 + 4}" y="${y * 100 + 4}" width="92" height="92" rx="16" fill="${bag[y][x] === 'p' ? '#f3dfba' : '#fbeed6'}"/><path d="M${x * 100 + 14} ${y * 100 + 88}H${x * 100 + 86}" stroke="#e8d3ac" stroke-width="5" stroke-linecap="round"/>`).join('')
    + (seam ? `<path d="${seam}" stroke="${body}" stroke-width="10" stroke-linecap="round" stroke-dasharray="16 14"/>` : '');
  return {
    view,
    back: `<svg xmlns="${NS}" viewBox="${view}" aria-hidden="true">
      <path d="M${mid - 70} ${lowY - 20}v-4q0-28 70-28t70 28v4" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
      <path d="M${mid - 70} ${lowY - 20}v-4q0-28 70-28t70 28v4" fill="none" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>
      <path d="${outline(all, 30, 46)}" fill="${body}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="${outline(all, 19, 36)}" fill="none" stroke="${light}" stroke-width="4" stroke-dasharray="12 11"/>
      ${inside}</svg>`,
    flap: `<svg xmlns="${NS}" viewBox="${view}" aria-hidden="true">
      <path d="${outline(all, 22, 40)}" fill="${body}" stroke="${INK}" stroke-width="6"/>
      <path d="${outline(all, 10, 30)}" fill="none" stroke="${light}" stroke-width="5" stroke-dasharray="14 12"/>
      <path d="M${mid - 110} ${lowY + 40}q110 46 220 0" fill="none" stroke="${dark}" stroke-width="16" stroke-linecap="round"/></svg>`,
    mid, lowY, dark,
  };
}

export function create(o) {
  const { before, store, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------------
  const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const state = () => {
    const s = store.get('rugzak:staat', null);
    return {
      level: whole(s?.level, 0, 2) ? s.level : 0,
      done: [0, 1, 2].map((i) => (whole(s?.done?.[i], 0, 1e6) ? s.done[i] : 0)),
      seen: { bottle: s?.seen?.bottle === true, ice: s?.seen?.ice === true },
    };
  };
  const keep = (patch) => store.set('rugzak:staat', { ...state(), ...patch });
  const saved = () => {
    const s = store.get('rugzak:spel', null);
    return s && s.v === 1 && whole(s.level, 0, 2) && whole(s.n, 1, 1e6) && whole(s.hints, 0, 999) && Array.isArray(s.at)
      && s.at.length >= 3 && s.at.length <= 14 && s.at.every((a) => Array.isArray(a) && whole(a[0], 0, 3)) ? s : null;
  };
  function best() {
    const n = state().done.reduce((a, b) => a + b, 0);
    return n ? `${n} ${n === 1 ? 'tas' : 'tassen'} ingepakt` : '';
  }
  // Only a bag that something was done to counts as half packed.
  const half = () => {
    const s = saved();
    return s && (s.hints || s.at.some((a) => a.length > 1)) ? s : null;
  };
  function resume() {
    const s = half();
    return s ? `${LEVELS[s.level]} tas ${s.n}, ${s.at.filter((a) => a.length > 1).length} van ${s.at.length}` : '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'rz';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'rz-title');
    home.innerHTML = `
      <div class="menu-inner page-inner rz-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="rz-title" tabindex="-1">Rugzak inpakken</h1>
            <p class="page-sub">Sleep alles in de tas. Tik om te draaien.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="rz-panel">
          <button class="rz-resume" type="button" hidden>${ico('play')}<span><b>Verder inpakken</b><small></small></span></button>
          <fieldset class="rz-levels">
            <legend>Hoe moeilijk?</legend>
            ${[[4, 4], [5, 5], [6, 7]].map(([w, h], i) => `<label><input type="radio" name="rz-level" value="${i}"><span class="rz-tile">${miniBag(w, h)}<b>${LEVELS[i]}</b><small data-done="${i}"></small></span></label>`).join('')}
          </fieldset>
          <div class="rz-which">
            <button class="rz-step" type="button" data-step="-1" aria-label="Vorige tas">${ico('back')}</button>
            <p class="rz-bagname" aria-live="polite"><b></b><small></small></p>
            <button class="rz-step next" type="button" data-step="1" aria-label="Volgende tas">${ico('back')}</button>
          </div>
          <button class="btn primary big rz-start" type="button">${ico('play')}<span>Inpakken</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the packing -------------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'rz-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Rugzak inpakken');
    play.innerHTML = `
      <header class="rz-top">
        <button class="glass-btn rz-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="rz-head"><span><b></b><small></small></span></div>
        <button class="glass-btn rz-hint" type="button" aria-label="Hint: een ding gaat vanzelf op zijn plek">${ico('bulb', '')}</button>
        <button class="glass-btn rz-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="rz-line"></p>
      <div class="rz-stage" role="group" aria-label="De tas en de spullen. Enter pakt op, pijltjes schuiven, R draait, Enter zet neer.">
        <div class="rz-bag"><div class="rz-back-art"></div></div>
        <div class="rz-things"></div>
        <div class="rz-marks" aria-hidden="true"></div>
        <div class="rz-flap" aria-hidden="true"><div class="rz-flap-art"></div><i class="rz-strap"><i></i></i><i class="rz-strap two"><i></i></i></div>
        <p class="rz-wait">De spullen komen eraan…</p>
      </div>
      <div class="rz-explain" role="dialog" aria-modal="true" aria-labelledby="rz-explain-text" hidden>
        <div class="rz-card"><div class="rz-card-pic"></div><p id="rz-explain-text"></p><button class="btn primary big" type="button">Oké</button></div>
      </div>
      <p class="sr" role="status" aria-live="polite"></p>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'rz-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'rz-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.rz-stage'), bagEl = $('.rz-bag'), thingsEl = $('.rz-things'), marks = $('.rz-marks'), flap = $('.rz-flap');
    const explain = $('.rz-explain'), live = $('[role="status"]'), mute = $('.rz-mute'), hintBtn = $('.rz-hint');

    let G = null, token = 0, drag = null, held = null, stopConfetti = null, pick = 1;
    let timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const cancel = (t) => { clearTimeout(t); timers.delete(t); };
    const say = (text) => { live.textContent = ''; live.textContent = text; };
    const quick = () => o.reduced();

    // ---- where things are ------------------------------------------------------------------------------
    const cellsOf = (t, rot = t.rot, x = t.x, y = t.y) => cellsAt(t.item, rot).map(([a, b]) => [a + x, b + y]);
    const inBag = (t) => t.x != null;
    // What is wrong with laying thing t there: nothing ('') , or why not.
    function trouble(t, rot, x, y) {
      const cells = cellsOf(t, rot, x, y);
      if (cells.some(([a, b]) => !G.room.has(`${a},${b}`))) return 'out';
      for (const u of G.things) {
        if (u === t || !inBag(u)) continue;
        const other = cellsOf(u);
        if (other.some(([a, b]) => cells.some(([c, d]) => a === c && b === d))) return 'full';
        if (clash(u.item, t.item) && touching(other, cells)) return 'ice';
      }
      return '';
    }
    const at = (cell) => G.things.find((t) => inBag(t) && t !== drag?.t && cellsOf(t).some(([a, b]) => a === cell[0] && b === cell[1]));

    // ---- layout ------------------------------------------------------------------------------------------
    // Squares of side max(width, height) of every thing outside (so turning never moves the others), in
    // tidy rows; smaller ones stand in a column next to a bigger one. Null when they do not fit at this size.
    function pack(list, W, H, s, min) {
      const rows = [], gap = 2;
      for (const t of list) {
        const side = Math.ceil(Math.max(min, Math.max(...sizeOf(t.item.cells)) * s + 3));
        if (side > W) return null;
        let done = false;
        for (const row of rows) {
          const col = row.cols.find((c) => c.w >= side && c.h + gap + side <= row.h);
          if (col) { col.items.push({ t, side, y: col.h + gap }); col.h += gap + side; done = true; break; }
          if (row.w + gap + side <= W && side <= row.h) { row.cols.push({ x: row.w + gap, w: side, h: side, items: [{ t, side, y: 0 }] }); row.w += gap + side; done = true; break; }
        }
        if (!done) rows.push({ w: side, h: side, cols: [{ x: 0, w: side, h: side, items: [{ t, side, y: 0 }] }] });
      }
      const total = rows.reduce((a, r) => a + r.h + gap, -gap);
      if (total > H) return null;
      let y = (H - total) / 2;
      const out = [];
      for (const row of rows) {
        const x = (W - row.w) / 2;
        for (const col of row.cols) for (const i of col.items) out.push({ t: i.t, x: x + col.x, y: y + i.y + (row.h - col.h) / 2, side: i.side });
        y += row.h + gap;
      }
      return out;
    }
    const bySide = (list) => [...list].sort((a, b) => Math.max(...sizeOf(b.item.cells)) - Math.max(...sizeOf(a.item.cells)) || a.i - b.i);
    function largest(areas, max, min) {
      let lo = 6, hi = max, found = null;
      for (let k = 0; k < 9; k++) {
        const s = (lo + hi) / 2, packed = areas(s, min);
        if (packed) { found = { s, packed }; lo = s; } else hi = s;
      }
      if (!found) { const packed = areas(8, 44); if (packed) found = { s: 8, packed }; }
      return found;
    }
    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      const cols = G.bag[0].length, rows = G.bag.length;
      const bw = cols + BAG.side * 2 / 100, bh = rows + (BAG.top + BAG.bottom) / 100;
      const min = G.level === 0 ? 56 : 44;
      const wide = W > H * 1.1 && W >= 500;
      let cell = Math.floor(Math.min(wide ? (W - 2 * 100) / bw : W / bw, H / bh, 104)), fit = null;
      const half = [bySide(G.things).filter((_, i) => i % 2 === 0), bySide(G.things).filter((_, i) => i % 2 === 1)];
      // The largest bag that still leaves the things outside large enough to see.
      for (; cell >= 24; cell--) {
        const floor = Math.min(cell, clamp(cell * 0.56, 18, 46));
        if (wide) {
          const side = (W - bw * cell) / 2 - 4;
          fit = largest((s, m) => {
            const a = pack(half[0], side, H, s, m), b = pack(half[1], side, H, s, m);
            return a && b ? [...a, ...b.map((p) => ({ ...p, x: p.x + W - side }))] : null;
          }, cell, min);
        } else {
          const top = bh * cell + 4;
          fit = largest((s, m) => pack(bySide(G.things), W, H - top, s, m)?.map((p) => ({ ...p, y: p.y + top })) || null, cell, min);
        }
        if (fit && (fit.s >= floor || cell <= 36)) break;
      }
      if (!fit) return;
      const bagW = bw * cell, bagH = bh * cell;
      const free = Math.max(0, (H - bagH) / 2);
      G.cell = cell;
      G.s = fit.s;
      G.bagX = Math.round((W - bagW) / 2 + BAG.side / 100 * cell);
      G.bagY = Math.round((wide ? free : Math.min(free, 4)) + BAG.top / 100 * cell);
      for (const p of fit.packed) p.t.slot = p;
      const box = { left: `${G.bagX - BAG.side / 100 * cell}px`, top: `${G.bagY - BAG.top / 100 * cell}px`, width: `${bagW}px`, height: `${bagH}px` };
      Object.assign(bagEl.style, box);
      Object.assign(flap.style, box);
      // the straps with their buckles
      const unit = cell / 100, a = G.art;
      flap.querySelectorAll('.rz-strap').forEach((n, i) => {
        Object.assign(n.style, { left: `${(a.mid + (i ? 80 : -80) + BAG.side) * unit}px`, top: `${(a.lowY + BAG.top + (rows * 100 - a.lowY) * 0.45) * unit}px`, height: `${(rows * 100 - a.lowY) * 0.5 * unit}px`, width: `${0.5 * cell}px`, background: a.dark });
      });
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.min(Math.round(cell * dpr), 200);
      if (px !== G.px) { G.px = px; for (const t of G.things) draw(t); }
      for (const t of G.things) place(t);
      showMarks();
      if (held) hover();
    }
    const observer = new ResizeObserver(() => { if (drag) letGo(); layout(); });
    observer.observe(stage);

    // ---- one thing on screen ---------------------------------------------------------------------------
    function draw(t) {
      if (!G?.px) return;
      t.node.dataset.rot = t.rot;
      paint(t.canvas, t.item, t.rot, G.px, t.img);
    }
    function moveTo(t, x, y, k) { t.node.style.transform = `translate(${x}px, ${y}px) scale(${k})`; }
    // Where it goes outside the bag, and how large: small things get a bit more, as far as their square allows.
    function spotOutside(t) {
      const [w, h] = sizeOf(cellsAt(t.item, t.rot)), p = t.slot;
      const s = Math.min(G.cell, G.s * 1.35, (p.side - 3) / Math.max(w, h));
      return { x: p.x + (p.side - w * s) / 2, y: p.y + (p.side - h * s) / 2, k: s / G.cell };
    }
    function place(t) {
      if (!G?.cell || drag?.t === t) return;
      const [w, h] = sizeOf(cellsAt(t.item, t.rot));
      t.node.style.width = `${w * G.cell}px`;
      t.node.style.height = `${h * G.cell}px`;
      t.node.classList.toggle('in', inBag(t));
      if (inBag(t)) moveTo(t, G.bagX + t.x * G.cell, G.bagY + t.y * G.cell, 1);
      else { const p = spotOutside(t); moveTo(t, p.x, p.y, p.k); }
      const first = cellsAt(t.item, t.rot)[0];
      t.node.style.setProperty('--pin-x', `${(first[0] + 0.5) * G.cell}px`);
      t.node.style.setProperty('--pin-y', `${(first[1] + 0.2) * G.cell}px`);
      t.node.style.setProperty('--pin', `${Math.max(22, G.cell * 0.5)}px`);
      label(t);
    }
    function label(t) {
      const [w, h] = sizeOf(cellsAt(t.item, t.rot));
      const size = `${t.item.cells.length === 1 ? '1 vakje' : `${t.item.cells.length} vakjes, ${w} breed en ${h} hoog`}`;
      const where = inBag(t) ? `in de tas, rij ${Math.min(...cellsOf(t).map((c) => c[1])) + 1}, kolom ${Math.min(...cellsOf(t).map((c) => c[0])) + 1}` : 'buiten de tas';
      t.node.setAttribute('aria-label', `${t.item.name}, ${size}, ${where}${t.pin ? ', vastgeprikt' : ''}${t.item.upright ? ', moet rechtop' : ''}`);
    }
    // A short animation on the picture itself, so it never fights with where the thing is.
    function wiggle(t, name) {
      const n = t.node.firstElementChild;
      n.classList.remove('shake', 'land', 'spin');
      void n.offsetWidth;
      n.classList.add(name);
    }
    function slide(t) {
      if (!quick()) {
        t.node.classList.add('slide');
        cancel(t.slideTimer);
        t.slideTimer = later(() => t.node.classList.remove('slide'), SLIDE_MS + 40);
      }
      place(t);
    }

    // ---- the squares that light up -----------------------------------------------------------------------
    function showMarks(cells = [], ok = false) {
      marks.innerHTML = cells.filter(([a, b]) => G.room.has(`${a},${b}`)).map(([a, b]) =>
        `<i class="${ok ? 'ok' : 'no'}" style="transform:translate(${G.bagX + a * G.cell}px,${G.bagY + b * G.cell}px);width:${G.cell}px;height:${G.cell}px"></i>`).join('');
    }

    // ---- moves -------------------------------------------------------------------------------------------
    function save() {
      if (!G || G.done) return;
      // A bag that was only looked at does not push another half packed one aside.
      if (!G.hints && !G.things.some(inBag)) {
        const s = saved();
        if (s && s.level === G.level && s.n === G.n) store.set('rugzak:spel', null);
        return;
      }
      store.set('rugzak:spel', { v: 1, level: G.level, n: G.n, hints: G.hints, when: Date.now(), at: G.things.map((t) => (inBag(t) ? [t.rot, t.x, t.y, t.pin ? 1 : 0] : [t.rot])) });
    }
    function lay(t, x, y) {
      t.x = x;
      t.y = y;
      t.node.classList.toggle('in', x != null);
    }
    function placed(t) {
      sfx('tick');
      sfx('stamp');
      buzz('find');
      wiggle(t, 'land');
      save();
      if (G.things.every(inBag)) finish();
    }
    const WHY = { out: 'Dat steekt uit.', full: 'Daar ligt al iets.', ice: 'Het ijsje mag niet naast de thermosfles.' };

    // A quarter turn. In the bag it stays around the same middle, or it shakes and stays as it was.
    function turn(t, aloud = true) {
      if (t.pin) { wiggle(t, 'shake'); sfx('pin'); return; }
      if (t.item.upright) { wiggle(t, 'shake'); sfx('miss'); say(RULE_TEXT.bottle); $('.rz-line').classList.remove('flash'); void stage.offsetWidth; $('.rz-line').classList.add('flash'); return; }
      const rot = (t.rot + 1) & 3;
      if (inBag(t)) {
        const old = cellsOf(t), mid = (cells) => [0, 1].map((k) => cells.reduce((a, c) => a + c[k], 0) / cells.length);
        const m = mid(old), m0 = mid(cellsAt(t.item, rot));
        const spots = [];
        for (let x = 0; x < G.bag[0].length; x++) for (let y = 0; y < G.bag.length; y++) {
          const d = Math.hypot(x + m0[0] - m[0], y + m0[1] - m[1]);
          if (d < 1.2 && !trouble(t, rot, x, y)) spots.push({ x, y, d });
        }
        spots.sort((a, b) => a.d - b.d);
        if (!spots.length) { wiggle(t, 'shake'); sfx('miss'); buzz('miss'); if (aloud) say(`${t.item.name} past zo niet.`); return; }
        lay(t, spots[0].x, spots[0].y);
      }
      t.rot = rot;
      draw(t);
      place(t);
      if (!quick()) wiggle(t, 'spin');
      sfx('whoosh');
      if (aloud) say(`${t.item.name} gedraaid.`);
      save();
    }

    // ---- fingers and mouse -------------------------------------------------------------------------------
    const point = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, r }; };
    function thingAt(p) {
      const cell = [Math.floor((p.x - G.bagX) / G.cell), Math.floor((p.y - G.bagY) / G.cell)];
      const inside = at(cell);
      if (inside) return inside;
      // Outside the bag every thing has its own square, at least a finger wide.
      return G.things.find((t) => !inBag(t) && t.slot && p.x >= t.slot.x && p.x <= t.slot.x + t.slot.side && p.y >= t.slot.y && p.y <= t.slot.y + t.slot.side) || null;
    }
    function start(p) {                          // the thing leaves its place and hangs above the finger
      const d = drag, t = d.t;
      cancel(d.timer);
      d.moving = true;
      if (t.pin) { wiggle(t, 'shake'); sfx('pin'); say(`${t.item.name} zit vastgeprikt.`); drag = null; return; }
      t.node.classList.remove('slide');
      t.node.classList.add('held');
      const [w, h] = sizeOf(cellsAt(t.item, t.rot));
      // Above the finger, but the lowest row of the bag must stay within reach.
      const under = window.innerHeight - (p.r.top + G.bagY + G.bag.length * G.cell);
      d.lift = d.touch ? clamp(under - 4, 6, 34) : 0;
      d.dx = -w * G.cell / 2;
      d.dy = d.touch ? -h * G.cell - d.lift : -h * G.cell / 2;
      if (!d.touch && inBag(t)) { d.dx = G.bagX + t.x * G.cell - d.x0; d.dy = G.bagY + t.y * G.cell - d.y0; }
      sfx('pencil');
      over(p);
    }
    function over(p) {
      const t = drag.t, left = p.x + drag.dx, top = p.y + drag.dy;
      moveTo(t, left, top, 1);
      const x = Math.round((left - G.bagX) / G.cell), y = Math.round((top - G.bagY) / G.cell);
      const cells = cellsOf(t, t.rot, x, y);
      if (!cells.some(([a, b]) => G.room.has(`${a},${b}`))) { drag.spot = null; showMarks(); return; }
      const why = trouble(t, t.rot, x, y);
      drag.spot = { x, y, why };
      showMarks(cells, !why);
    }
    function end() {                              // let go where it is
      const d = drag, t = d.t;
      drag = null;
      t.node.classList.remove('held');
      showMarks();
      if (d.spot && !d.spot.why) {
        lay(t, d.spot.x, d.spot.y);
        slide(t);
        say(`${t.item.name} past.`);
        placed(t);
        return;
      }
      if (d.spot) { sfx('miss'); buzz('miss'); say(WHY[d.spot.why]); slide(t); wiggle(t, 'shake'); return; }
      if (inBag(t)) { lay(t, null, null); sfx('tick'); say(`${t.item.name} is weer uit de tas.`); save(); }
      slide(t);
    }
    function letGo() {                            // a finger that is taken away: back to where it came from
      if (!drag) return;
      const d = drag;
      cancel(d.timer);
      drag = null;
      d.t.node.classList.remove('held');
      showMarks();
      if (d.moving) slide(d.t);
    }
    const ready = () => G?.ready && !G.done && explain.hidden;
    stage.addEventListener('pointerdown', (e) => {
      if (!ready()) return;
      if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;     // one thing at a time
      sfx('unlock');
      if (held) drop(false);
      const p = point(e), t = thingAt(p);
      if (!t) return;
      try { stage.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
      drag = { id: e.pointerId, t, x0: p.x, y0: p.y, touch: e.pointerType !== 'mouse', moving: false, spot: null };
      drag.timer = later(() => { if (drag && !drag.moving) start(p); }, HOLD_MS);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const p = point(e);
      if (!drag.moving) {
        if (Math.hypot(p.x - drag.x0, p.y - drag.y0) < (drag.touch ? TAP_PX : MOUSE_PX)) return;
        drag.far = true;
        start(p);
        return;
      }
      if (Math.hypot(p.x - drag.x0, p.y - drag.y0) >= TAP_PX) drag.far = true;
      over(p);
    });
    stage.addEventListener('pointerup', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const d = drag;
      cancel(d.timer);
      if (!d.moving) {
        drag = null;
        if (ready() && e.timeStamp - (d.t.tapped || 0) > AGAIN_MS) { d.t.tapped = e.timeStamp; turn(d.t); }
        return;
      }
      // Held a while without going anywhere: it goes back as it was.
      if (!d.far) { letGo(); return; }
      over(point(e));
      end();
    });
    for (const type of ['pointercancel', 'lostpointercapture']) stage.addEventListener(type, (e) => { if (drag && drag.id === e.pointerId) letGo(); });
    stage.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    for (const type of ['contextmenu', 'dragstart', 'gesturestart', 'dblclick']) play.addEventListener(type, (e) => e.preventDefault());
    // A screen reader "clicks" a thing (keys are handled below).
    thingsEl.addEventListener('click', (e) => {
      const node = e.target.closest('.rz-thing');
      if (node && e.detail === 0 && ready()) { const t = G.things[+node.dataset.i]; if (held?.t === t) drop(true); else grab(t); }
    });

    // ---- keyboard ----------------------------------------------------------------------------------------
    // Enter picks a thing up: it goes to a square in the bag, where the arrows move it.
    function grab(t) {
      if (held) drop(false);
      if (t.pin) { wiggle(t, 'shake'); sfx('pin'); say(`${t.item.name} zit vastgeprikt.`); return; }
      let x = t.x, y = t.y;
      if (x == null) {
        const spots = [];
        for (let b = 0; b < G.bag.length; b++) for (let a = 0; a < G.bag[0].length; a++) spots.push([a, b]);
        [x, y] = spots.find(([a, b]) => !trouble(t, t.rot, a, b)) || spots.find(([a, b]) => trouble(t, t.rot, a, b) !== 'out') || [0, 0];
      }
      held = { t, x, y, from: { x: t.x, y: t.y, rot: t.rot } };
      lay(t, null, null);
      t.node.classList.add('held');
      sfx('pencil');
      hover(`${t.item.name} opgepakt.`);
    }
    function hover(lead = '') {
      const { t, x, y } = held, why = trouble(t, t.rot, x, y);
      moveTo(t, G.bagX + x * G.cell, G.bagY + y * G.cell - 6, 1);
      showMarks(cellsOf(t, t.rot, x, y), !why);
      say(`${lead} Rij ${y + 1}, kolom ${x + 1}: ${why ? WHY[why] : 'past hier.'}`);
    }
    // Put the held thing down (or back).
    function drop(put) {
      const { t, x, y, from } = held;
      const why = put ? trouble(t, t.rot, x, y) : '';
      if (why) { sfx('miss'); wiggle(t, 'shake'); say(WHY[why]); return; }
      held = null;
      t.node.classList.remove('held');
      showMarks();
      if (put) { lay(t, x, y); slide(t); say(`${t.item.name} ligt in de tas.`); placed(t); return; }
      t.rot = from.rot;
      lay(t, from.x, from.y);
      draw(t);
      slide(t);
    }
    function key(e) {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (!win.hidden) { if (e.key === 'Escape') { handled(); openHome(); } return; }
      if (onPlay && !explain.hidden) { if (e.key === 'Escape') { handled(); $('button', explain).click(); } return; }
      if (e.key === 'Escape') {
        handled();
        sfx('click');
        if (!onPlay) toMenu(); else if (held) { drop(false); say('Teruggelegd.'); } else if (drag) letGo(); else openHome();
        return;
      }
      if (!onPlay || !G) return;
      if (G.done) { if (e.key === 'Enter' || e.key === ' ') { handled(); showWin(); } return; }
      if (!ready()) return;
      const focus = document.activeElement?.closest?.('.rz-thing');
      const t = held?.t || (focus ? G.things[+focus.dataset.i] : null);
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (move) {
        handled();
        if (held) {
          const [w, h] = sizeOf(cellsAt(t.item, t.rot));
          held.x = clamp(held.x + move[0], 0, G.bag[0].length - w);
          held.y = clamp(held.y + move[1], 0, G.bag.length - h);
          sfx('tick');
          hover();
        } else {
          const n = G.things.length, i = t ? t.i : -1, step = move[0] + move[1];
          G.things[i < 0 ? 0 : (i + step + n) % n].node.focus({ preventScroll: true });
        }
        return;
      }
      if ((e.key === 'r' || e.key === 'R' || e.key === ' ') && t) {
        handled();
        if (e.repeat) return;
        if (held) {
          if (t.item.upright) { turn(t); return; }
          t.rot = (t.rot + 1) & 3;
          const [w, h] = sizeOf(cellsAt(t.item, t.rot));
          held.x = clamp(held.x, 0, G.bag[0].length - w);
          held.y = clamp(held.y, 0, G.bag.length - h);
          draw(t);
          const cell = G.cell;
          t.node.style.width = `${w * cell}px`;
          t.node.style.height = `${h * cell}px`;
          sfx('whoosh');
          hover('Gedraaid.');
        } else turn(t);
        return;
      }
      if (e.key === 'Enter' && t) {
        handled();
        if (e.repeat) return;
        if (held) drop(true); else grab(t);
      }
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', key, true);
    // Space on a button would still click it when it comes up.
    play.addEventListener('keyup', (e) => { if (e.key === ' ' && e.target.closest('.rz-thing')) e.preventDefault(); });

    // ---- the hint ------------------------------------------------------------------------------------------
    // One thing goes to its place by itself. First look for a way that leaves everything that lies in the
    // bag; if there is none, keep only what is pinned and let what is in the way slide out.
    let hinted = 0;
    function hint() {
      if (!ready() || performance.now() - hinted < HINT_MS) return;
      hinted = performance.now();
      if (held) drop(false);
      letGo();
      const out = G.things.filter((t) => !inBag(t));
      if (!out.length) return;
      const things = G.things.map((t) => ({ id: t.id, rot: t.rot }));
      const fixed = (list) => list.map((t) => ({ i: t.i, rot: t.rot, x: t.x, y: t.y }));
      const tryWith = (list) => solve(G.bag, things, { fixed: fixed(list), limit: 1, budget: 120000, want: true }).solution;
      let way = tryWith(G.things.filter(inBag)) || tryWith(G.things.filter((t) => t.pin));
      let choices = way ? way.filter((p) => !inBag(G.things[p.i])) : [];
      if (!choices.length && way) choices = way.filter((p) => !G.things[p.i].pin);
      if (!choices.length) {                      // the way the bag was made, when the search gives up
        choices = G.made.map((m, i) => ({ i, rot: m.rot, x: m.x, y: m.y })).filter((p) => !G.things[p.i].pin);
      }
      if (!choices.length) return;
      choices.sort((a, b) => G.things[b.i].item.cells.length - G.things[a.i].item.cells.length);
      const p = choices[0], t = G.things[p.i], cells = cellsOf(t, p.rot, p.x, p.y);
      for (const u of G.things) {
        if (u === t || !inBag(u)) continue;
        const other = cellsOf(u);
        if (other.some(([a, b]) => cells.some(([c, d]) => a === c && b === d)) || (clash(u.item, t.item) && touching(other, cells))) {
          u.pin = false;
          u.node.classList.remove('pinned');
          lay(u, null, null);
          slide(u);
        }
      }
      G.hints++;
      t.rot = p.rot;
      t.pin = true;
      draw(t);
      lay(t, p.x, p.y);
      t.node.classList.add('pinned');
      slide(t);
      wiggle(t, 'land');
      sfx('hint');
      later(() => sfx('pin'), quick() ? 0 : SLIDE_MS);
      say(`${t.item.name} is op zijn plek geprikt.`);
      save();
      if (G.things.every(inBag)) finish();
    }

    // ---- a bag ---------------------------------------------------------------------------------------------
    function clear() {
      token++;
      timers.forEach(clearTimeout);
      timers = new Set();
      drag = held = null;
      lower();
      if (G) for (const t of G.things) t.canvas.width = t.canvas.height = 0;
      G = null;
      thingsEl.innerHTML = '';
      marks.innerHTML = '';
      play.classList.remove('closing', 'closed');
      explaining(false);
      document.title = 'Verborgen Voorwerpen';
    }

    function open(level, n, from = null) {
      clear();
      const mine = token;
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Rugzak inpakken · Verborgen Voorwerpen';
      $('.rz-wait').hidden = false;
      $('.rz-back-art').innerHTML = $('.rz-flap-art').innerHTML = '';
      $('.rz-head b').textContent = '';
      $('.rz-head small').textContent = '';
      $('.rz-line').textContent = '';
      bagEl.style.width = flap.style.width = '0';
      hintBtn.disabled = true;
      syncMute();
      $('.rz-back').focus({ preventScroll: true });
      // Let the screen be painted before the bag is made.
      later(() => fill(mine, level, n, from), 40);
    }

    function fill(mine, level, n, from) {
      let made;
      try { made = makeBag(level, n); } catch (err) { console.warn(err); openHome('Deze tas kon niet gemaakt worden. Kies een andere.'); return; }
      const { bag, story } = made;
      G = { level, n, bag, story, made: made.things, room: new Set(squaresOf(bag).map(String)), hints: 0, done: false, ready: false, cell: 0, px: 0, things: [] };
      G.art = bagSvg(bag, story.bag);
      $('.rz-back-art').innerHTML = G.art.back;
      $('.rz-flap-art').innerHTML = G.art.flap;
      play.style.setProperty('--floor', story.floor[0]);
      play.style.setProperty('--floor-2', story.floor[1]);
      $('.rz-head b').textContent = story.title;
      $('.rz-head small').textContent = `${LEVELS[level]} · tas ${n}`;
      G.things = made.things.map((m, i) => {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'rz-thing';
        node.dataset.i = i;
        node.innerHTML = `<span class="rz-pic"><canvas width="0" height="0"></canvas></span>${PIN}`;
        thingsEl.append(node);
        return { i, id: m.id, item: itemById.get(m.id), rot: m.start, x: null, y: null, pin: false, node, canvas: node.querySelector('canvas'), slot: null, img: null };
      });
      // A saved half full bag: every place is checked before it is believed.
      if (from && from.at.length === G.things.length) {
        G.hints = from.hints;
        from.at.forEach((a, i) => {
          const t = G.things[i];
          t.rot = t.item.upright ? 0 : a[0];
          if (a.length > 1 && whole(a[1], 0, 9) && whole(a[2], 0, 9) && !trouble(t, t.rot, a[1], a[2])) {
            lay(t, a[1], a[2]);
            t.pin = a[3] === 1;
            t.node.classList.toggle('pinned', t.pin);
          }
        });
      }
      const rules = ['bottle', 'ice'].filter((k) => made.plan[k]);
      $('.rz-line').innerHTML = rules.length
        ? rules.map((k) => `<span class="rz-rule">${rulePic(k)}<span>${k === 'bottle' ? 'Fles rechtop' : 'IJsje niet naast thermos'}</span></span>`).join('')
        : `<span>${made.plan.turn ? 'Sleep alles in de tas. Tik om te draaien.' : 'Sleep alles in de tas.'}</span>`;
      $('.rz-wait').hidden = true;
      hintBtn.disabled = false;
      layout();
      G.ready = true;
      for (const t of G.things) imageOf(t.item).then((img) => { if (mine === token) { t.img = img; draw(t); } }).catch(() => {});
      music.mood('menu');
      sfx('whoosh');
      save();
      say(`${story.title}. ${G.things.length} dingen moeten in de tas.`);
      G.things[0].node.focus({ preventScroll: true });
      if (G.things.every(inBag)) finish();
      else tell(rules.filter((k) => !state().seen[k]));
    }

    // While a rule is explained nothing behind the card can be reached.
    function explaining(on) {
      explain.hidden = !on;
      $('.rz-top').inert = $('.rz-stage').inert = on;
    }
    // A new rule is told once, with a picture.
    function tell(rules) {
      if (!rules.length) return;
      const [k, ...rest] = rules;
      $('.rz-card-pic').innerHTML = rulePic(k);
      $('#rz-explain-text', play).textContent = RULE_TEXT[k];
      explaining(true);
      const ok = $('button', explain);
      ok.onclick = () => {
        sfx('click');
        keep({ seen: { ...state().seen, [k]: true } });
        explaining(false);
        if (rest.length) tell(rest); else G?.things[0].node.focus({ preventScroll: true });
      };
      ok.focus({ preventScroll: true });
    }

    // ---- packed -------------------------------------------------------------------------------------------
    function finish() {
      if (G.done) return;
      G.done = true;
      const s = state(), done = [...s.done];
      done[G.level] = Math.max(done[G.level], G.n);
      keep({ done });
      store.set('rugzak:spel', null);
      o.count?.('klaar', G.level);
      o.award(['rugzak', ...(G.level === 2 && !G.hints ? ['rugzakmeester'] : [])]);
      hintBtn.disabled = true;
      showMarks();
      say('Alles past erin!');
      if (quick()) { play.classList.add('closed'); later(showWin, 500); return; }
      later(() => { play.classList.add('closing'); sfx('whoosh'); }, 350);
      later(() => sfx('lock'), 950);
      later(() => sfx('clunk'), 1150);
      later(() => sfx('combo', 3), 1350);
      later(showWin, CLOSE_MS);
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
      if (!G?.done || !win.hidden) return;
      timers.forEach(clearTimeout);
      timers = new Set();
      play.classList.add('closed');
      const { level, n, hints } = G, stars = hints === 0 ? 3 : hints === 1 ? 2 : 1;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">${G.story.title} · ${LEVELS[level]} tas ${n}</p>
          <h2 id="rz-win-title">Alles past erin!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="rz-verdict">${hints === 0 ? 'Helemaal zelf ingepakt. Knap hoor!' : hints === 1 ? 'Ingepakt met 1 hint.' : `Ingepakt met ${hints} hints.`}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>Volgende tas</button>
            <button class="btn big" type="button" data-again>Nog een keer</button>
            <button class="btn big" type="button" data-home>Kiezen</button>
          </div>
        </div>`;
      $('[data-next]', win).addEventListener('click', () => { sfx('click'); pick = n + 1; open(level, n + 1); });
      $('[data-again]', win).addEventListener('click', () => { sfx('click'); open(level, n); });
      $('[data-home]', win).addEventListener('click', () => { sfx('click'); openHome(); });
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 300 + k * 300);
      if (!quick()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $('[data-next]', win).focus({ preventScroll: true });
    }
    // A tap skips the closing of the bag.
    play.addEventListener('pointerdown', (e) => { if (G?.done && win.hidden && !e.target.closest('.rz-top')) { e.preventDefault(); later(showWin, 0); } });

    // ---- choosing -------------------------------------------------------------------------------------------
    function showSetup() {
      const s = state(), lv = s.level;
      for (const r of home.querySelectorAll('[name="rz-level"]')) r.checked = +r.value === lv;
      for (const n of home.querySelectorAll('[data-done]')) {
        const d = s.done[+n.dataset.done];
        n.textContent = d ? `${d} ${d === 1 ? 'tas' : 'tassen'} klaar` : ['Vanaf 6 jaar', 'Vaker draaien', 'Echt puzzelen'][+n.dataset.done];
      }
      pick = clamp(pick, 1, s.done[lv] + 1);
      const story = storyOf(lv, pick);
      $('.rz-bagname b', home).textContent = `Tas ${pick}`;
      $('.rz-bagname small', home).textContent = story.title;
      $('[data-step="-1"]', home).disabled = pick <= 1;
      $('[data-step="1"]', home).disabled = pick >= s.done[lv] + 1;
      $('.rz-resume', home).hidden = !half();
      $('.rz-resume small', home).textContent = resume();
    }
    function openHome(notice = '') {
      save();
      clear();
      pick = state().done[state().level] + 1;
      showSetup();
      const p = $('.menu-notice', home);
      p.hidden = !notice;
      p.textContent = notice;
      o.onOpen(home);
      music.mood('menu');
      home.scrollTop = 0;
      $('h1', home).focus({ preventScroll: true });
    }
    function toMenu() { save(); clear(); o.goMenu(); }
    // Picking up where it was, or a fresh one.
    function go(level, n) {
      const s = half();
      open(level, n, s && s.level === level && s.n === n ? s : null);
    }
    function goOn() {
      const s = half();
      if (s) open(s.level, s.n, s); else openHome();
    }

    home.addEventListener('change', () => {
      keep({ level: +$('[name="rz-level"]:checked', home).value });
      pick = state().done[state().level] + 1;
      sfx('tick');
      showSetup();
    });
    for (const b of home.querySelectorAll('.rz-step')) b.addEventListener('click', () => { pick += +b.dataset.step; sfx('tick'); showSetup(); });
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.rz-start', home).addEventListener('click', () => { sfx('click'); go(state().level, pick); });
    $('.rz-resume', home).addEventListener('click', () => { sfx('click'); goOn(); });
    $('.rz-back').addEventListener('click', () => { sfx('click'); openHome(); });
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); save(); } });
    window.addEventListener('pagehide', save);

    return { openHome, goOn, close() { save(); clear(); } };
  }

  return {
    open(opts) {
      built ||= build();
      if (opts?.resume && half()) built.goOn(); else built.openHome();
    },
    close() { built?.close(); },
    best,
    resume,
    resumeAt: () => half()?.when || 0,
  };
}
