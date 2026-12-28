// "Van punt naar punt": join the numbered dots on a sheet of paper until a thing from the game
// appears, and colours itself in. A game of its own (see CONTRACT.md, round 5): the wall with all
// the sheets, the sheet on the table, the result.
//
//   vv:punten:level = 0|1|2
//   vv:punten:done  = { <sheet>: stars }
//   vv:punten:half  = { <sheet>: { n, miss, hints } }   unfinished sheets, n dots joined
//   vv:punten:now   = { id, when }                      the sheet last drawn on
//
// The dots come from js/puzzle-punten-data.js (made by tools/punten-make.mjs from the drawings of
// the rooms). Where the numbers go is worked out here, for the size of the sheet on this screen.

import SHEETS from './puzzle-punten-data.js';

export { SHEETS };
const LEVELS = [
  { name: 'Makkelijk', what: 'Tellen tot 12', font: 19, min: 17, max: 30, r: 5.5 },
  { name: 'Normaal', what: 'Tot 30, en het ABC', font: 13.5, min: 12, max: 21, r: 3.8 },
  { name: 'Moeilijk', what: 'Veel stippen en sprongen', font: 11, min: 10, max: 17, r: 3 },
];
const WIN_MS = 2100;
const STAR = { first: 2.4, other: 1.9 };     // the radius of a star, in dot radii

// ---- pure logic (also used by the tools and by node tests) ----------------------------------------
// The lines of a sheet as [from, to) dot numbers: the outline, then the shapes inside it.
export function linesOf(sheet) {
  const ends = [0, ...sheet.cuts, sheet.dots.length / 2];
  return ends.slice(1).map((b, i) => [ends[i], b]);
}

export function labelsOf(sheet) {
  const n = sheet.dots.length / 2, c = sheet.count;
  return Array.from({ length: n }, (_, i) => (c === 'abc' ? String.fromCharCode(65 + i)
    : String(c === 'back' ? n - i : (i + 1) * (+c || 1))));
}

// The one sentence above the sheet, and the short example written on the paper itself.
export function howOf(sheet) {
  const l = labelsOf(sheet), row = `${l.slice(0, 3).join(', ')}…`;
  if (sheet.count === 'abc') return { say: 'Volg het alfabet: begin bij de A.', note: row };
  if (sheet.count === 'back') return { say: `Tel terug: begin bij ${l[0]}.`, note: row };
  if (sheet.count) return { say: `Tel met sprongen van ${sheet.count}.`, note: row };
  return { say: 'Begin bij de ster en tel maar mee!', note: '' };
}

export const starsFor = (n, miss, hints) => {
  const faults = miss + hints * 2;
  return faults <= Math.max(1, Math.floor(n / 14)) ? 3 : faults <= Math.floor(n / 4) + 2 ? 2 : 1;
};

export function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
// Does the line a-b run through the rectangle l,t,r,b? (Liang-Barsky)
function crosses(a, b, l, t, r, bt) {
  let lo = 0, hi = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - l], [dx, r - a[0]], [-dy, a[1] - t], [dy, bt - a[1]]]) {
    if (!p) { if (q < 0) return false; continue; }
    const u = q / p;
    if (p < 0) lo = Math.max(lo, u); else hi = Math.min(hi, u);
    if (lo > hi) return false;
  }
  return true;
}
function insidePoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

export const boxOf = (p, text, font) => {
  const w = 0.6 * font * text.length + 1, h = 0.76 * font;
  return { l: p.x - w / 2, t: p.y - h / 2, r: p.x + w / 2, b: p.y + h / 2 };
};

// How far a dot reaches: the first of each line is a star.
const sizeOf = (lines, i, r) => (lines.some(([a]) => a === i) ? r * (i ? STAR.other : STAR.first) * 0.9 : r);

// A place for every number: free of the other numbers, the dots and the line that will come, and
// nearer to its own dot than to any other. Outside the shape if it can.
// spare: how much nearer to its own dot than to another one a number must be.
function numbers(pts, lines, texts, font, r, W, H, top, spare) {
  const n = pts.length;
  const segs = lines.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => [pts[a + i], pts[a + (i + 1) % (b - a)]]));
  const around = pts.slice(0, lines[0][1]);
  const free = pts.map((p, i) => {
    const [a, b] = lines.find((l) => i < l[1]);
    const prev = pts[a + (i - a + b - a - 1) % (b - a)], next = pts[a + (i - a + 1) % (b - a)];
    const unit = (a) => { const d = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1; return [(a[0] - p[0]) / d, (a[1] - p[1]) / d]; };
    const u = unit(prev), v = unit(next);
    let ox = -(u[0] + v[0]), oy = -(u[1] + v[1]);
    if (Math.hypot(ox, oy) < 0.15) { ox = -u[1]; oy = u[0]; }
    const d = Math.hypot(ox, oy);
    ox /= d; oy /= d;
    if (insidePoly(p[0] + ox * 3, p[1] + oy * 3, pts.slice(a, b))) { ox = -ox; oy = -oy; }
    const w = 0.6 * font * texts[i].length + 1, h = 0.76 * font, list = [], own0 = sizeOf(lines, i, r);
    for (let g = 1; g <= 11; g += 2) {
      for (let a = 0; a < 32; a++) {
        const x = Math.cos(a * Math.PI / 16), y = Math.sin(a * Math.PI / 16);
        const reach = own0 + g + Math.abs(x) * w / 2 + Math.abs(y) * h / 2;
        const c = { x: p[0] + x * reach, y: p[1] + y * reach };
        const box = boxOf(c, texts[i], font);
        if (box.l < 2 || box.r > W - 2 || box.t < top || box.b > H - 2) continue;
        const own = Math.hypot(c.x - p[0], c.y - p[1]);
        if (pts.some((q, j) => j !== i && (Math.hypot(c.x - q[0], c.y - q[1]) < own + spare
          || Math.hypot(Math.max(box.l - q[0], 0, q[0] - box.r), Math.max(box.t - q[1], 0, q[1] - box.b)) < sizeOf(lines, j, r) + 1))
          || Math.max(box.l - p[0], 0, p[0] - box.r) ** 2 + Math.max(box.t - p[1], 0, p[1] - box.b) ** 2 < own0 * own0) continue;
        if (segs.some(([u1, u2]) => crosses(u1, u2, box.l - 1.5, box.t - 1.5, box.r + 1.5, box.b + 1.5))) continue;
        const turn = Math.acos(Math.max(-1, Math.min(1, x * ox + y * oy)));
        list.push({ ...c, box, cost: g + turn * 3.5 + (a === 0 && insidePoly(c.x, c.y, around) ? 5 : 0) });
      }
    }
    return list.sort((a, b) => a.cost - b.cost);
  });
  // Tightest dots first; a number without room pushes a neighbour away, which then looks again.
  const clash = (a, b) => a.l < b.r + 1.5 && b.l < a.r + 1.5 && a.t < b.b + 0.5 && b.t < a.b + 0.5;
  const at = Array(n).fill(null), evicted = Array(n).fill(0);
  const queue = [...free.keys()].sort((a, b) => free[a].length - free[b].length);
  for (let step = 0; queue.length && step < n * 60; step++) {
    const i = queue.shift();
    let best = null;
    for (const c of free[i]) {
      let cost = c.cost;
      for (let j = 0; j < n && (!best || cost < best.cost); j++) if (at[j] && clash(c.box, at[j].box)) cost += 40 * (1 + evicted[j]);
      if (!best || cost < best.cost) best = { c, cost };
    }
    if (!best) continue;
    for (let j = 0; j < n; j++) if (at[j] && clash(best.c.box, at[j].box)) { at[j] = null; evicted[j]++; queue.push(j); }
    at[i] = best.c;
  }
  return at.map((c, i) => (c ? { x: c.x, y: c.y, ok: true } : { x: pts[i][0], y: pts[i][1] - r - font / 2, ok: false }));
}

// Everything of one sheet drawn W x H: where the drawing lies (tx, ty, k), dots and numbers.
export function layout(sheet, W, H) {
  const lv = LEVELS[sheet.level], [vx, vy, vw, vh] = sheet.view, texts = labelsOf(sheet);
  const size = Math.min(W, H), margin = Math.max(sheet.level ? 16 : 22, Math.min(44, size * 0.065)), top = howOf(sheet).note ? 24 : 2;
  const k = Math.min((W - 2 * margin) / vw, (H - 2 * margin - top + 2) / vh);
  const tx = (W - vw * k) / 2 - vx * k, ty = top + (H - top - vh * k) / 2 - vy * k;
  const pts = [];
  for (let i = 0; i < sheet.dots.length; i += 2) pts.push([+(tx + sheet.dots[i] * k).toFixed(1), +(ty + sheet.dots[i + 1] * k).toFixed(1)]);
  let near = Infinity;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) near = Math.min(near, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
  let font = Math.max(lv.min, Math.min(lv.max, lv.font * size / 300, near * 0.62)), r, nums;
  // Smaller digits, step by step, if one has no room.
  for (;;) {
    r = Math.max(2.6, Math.min(lv.r * 1.6, lv.r * size / 300));
    nums = numbers(pts, linesOf(sheet), texts, font, r, W, H, top, 1.5);
    // Very crowded (a small phone lying down): a number may then come almost as near to a neighbour.
    if (!nums.every((p) => p.ok) && font <= 9) nums = numbers(pts, linesOf(sheet), texts, font, r, W, H, top, -1);
    if (nums.every((p) => p.ok) || font <= 7.5) break;
    font -= 0.5;
  }
  return { k, tx, ty, pts, nums, font, r, near };
}

// ---- the card in the menu -----------------------------------------------------------------------
export const info = {
  id: 'punten',
  title: 'Van punt naar punt',
  tagline: 'Verbind de stippen. Wat zou het worden?',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="5" width="34" height="38" rx="4" fill="#fffaf2" stroke="#3b2a20" stroke-width="2.4"/><path d="M24 12l4 9 9 1-7 6 2 9-8-5" fill="none" stroke="#35607f" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><g fill="#3b2a20"><circle cx="28" cy="21" r="2"/><circle cx="37" cy="22" r="2"/><circle cx="30" cy="28" r="2"/><circle cx="32" cy="37" r="2"/><circle cx="24" cy="32" r="2"/><circle cx="16" cy="37" r="2"/><circle cx="18" cy="28" r="2"/><circle cx="11" cy="22" r="2"/><circle cx="20" cy="21" r="2"/></g><circle cx="24" cy="12" r="4" fill="#f6b92b" stroke="#3b2a20" stroke-width="1.8"/></svg>',
};

export const medals = [
  { id: 'punten', name: 'Eerste tekening', how: 'Maak een blaadje van Van punt naar punt af.', icon: 'pencil' },
  { id: 'puntenmeester', name: 'Stippenmeester', how: 'Maak 8 blaadjes op Moeilijk af.', icon: 'star' },
];

const NS = 'http://www.w3.org/2000/svg';
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const star = (x, y, r) => Array.from({ length: 10 }, (_, i) => {
  const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * 0.48 : r;
  return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`;
}).join(' ');
const inLevel = (l) => SHEETS.filter((s) => s.level === l);
const count = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export function create(o) {
  const { before, store, loadScene, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  const obj = (key) => { const v = store.get(key, null); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  const level = () => { const l = store.get('punten:level', 0); return [0, 1, 2].includes(l) ? l : 0; };
  const starsOf = (id) => Math.min(3, count(obj('punten:done')[id]));
  const halfOf = (sheet) => {
    const h = obj('punten:half')[sheet.id];
    return h && Number.isInteger(h.n) && h.n > 0 && h.n < sheet.dots.length / 2 ? { n: h.n, miss: count(h.miss), hints: count(h.hints) } : null;
  };
  const latest = () => {
    const now = obj('punten:now'), sheet = SHEETS.find((s) => s.id === now.id);
    const half = sheet && halfOf(sheet);
    return half ? { sheet, half, when: count(now.when) } : null;
  };
  function best() {
    const n = SHEETS.filter((s) => starsOf(s.id)).length;
    return n ? `${n} van ${SHEETS.length} blaadjes gekleurd` : '';
  }

  // ---- the coloured drawings -----------------------------------------------------------------------
  const drawings = new Map();
  function drawingOf(at) {
    if (!drawings.has(at)) {
      const [room, id] = at.split('/');
      const load = room === 'pip'
        ? import('./pip.js').then((m) => ({ svg: m.PIP_SVG, defs: '' }))
        : loadScene(room).then((s) => {
          const q = s.objects.find((x) => x.id === id);
          return { svg: q.svg, defs: /url\(|href=/.test(q.svg) ? s.defs || '' : '' };
        });
      drawings.set(at, load.catch((e) => { drawings.delete(at); throw e; }));
    }
    return drawings.get(at);
  }
  // The whole sheet in colour as one picture, px on its longer side.
  async function uriOf(sheet, px) {
    const parts = await Promise.all(sheet.art.map(async ([at, turn, x, y, size]) => {
      const a = await drawingOf(at);
      return `<defs>${a.defs}</defs><g transform="translate(${x} ${y}) scale(${size}) rotate(${turn})">${a.svg}</g>`;
    }));
    const [, , w, h] = sheet.view, k = px / Math.max(w, h);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="${sheet.view.join(' ')}">${parts.join('')}</svg>`);
  }

  function build() {
    // ---- the wall ----------------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'pnt';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'pnt-title');
    home.innerHTML = `
      <div class="menu-inner page-inner pnt-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="pnt-title" tabindex="-1">Van punt naar punt</h1>
            <p class="page-sub">Verbind de stippen. Wat zou het worden?</p>
          </div>
        </header>
        <fieldset class="pnt-levels">
          <legend class="sr">Hoe moeilijk?</legend>
          ${LEVELS.map((l, i) => `<label><input type="radio" name="pnt-level" value="${i}"><span class="pnt-tile"><span class="pnt-pips" aria-hidden="true">${'<i></i>'.repeat(i + 1)}</span><b>${l.name}</b><small>${l.what}</small></span></label>`).join('')}
        </fieldset>
        <button class="btn primary big pnt-start" type="button">${ico('play')}<span></span></button>
        <div class="pnt-wall" role="group" aria-label="Blaadjes"></div>
      </div>`;
    before.before(home);

    // ---- the table ---------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'pnt-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Van punt naar punt');
    play.innerHTML = `
      <header class="pnt-top">
        <button class="glass-btn pnt-back" type="button" aria-label="Terug naar de blaadjes">${ico('back', '')}</button>
        <div class="pnt-head"><b></b><small></small></div>
        <button class="glass-btn pnt-hint" type="button" aria-label="Hint: wijs de volgende stip aan">${ico('bulb', '')}</button>
        <button class="glass-btn pnt-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="pnt-say"></p>
      <div class="pnt-stage">
        <svg class="pnt-pencil" viewBox="0 0 30 260" aria-hidden="true"><path d="M5 30h20v190l-10 34-10-34z" fill="#f6b92b" stroke="#3b2a20" stroke-width="3" stroke-linejoin="round"/><path d="M5 220l10 34 10-34z" fill="#f0d2a0" stroke="#3b2a20" stroke-width="3" stroke-linejoin="round"/><path d="M11.5 242l3.5 12 3.5-12z" fill="#3b2a20"/><path d="M5 30V14q10-12 20 0v16z" fill="#e8766a" stroke="#3b2a20" stroke-width="3"/><path d="M5 30h20v12H5z" fill="#c9ced6" stroke="#3b2a20" stroke-width="3"/><path d="M12 44v174" stroke="#ffe08a" stroke-width="4"/></svg>
        <div class="pnt-sheet" role="application" tabindex="0">
          <div class="pnt-hop">
            <img class="pnt-colour" alt="" draggable="false">
            <svg class="pnt-draw" aria-hidden="true"></svg>
          </div>
          <p class="pnt-name" hidden></p>
        </div>
      </div>
      <p class="sr" role="status" aria-live="polite"></p>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'pnt-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'pnt-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.pnt-stage'), sheetEl = $('.pnt-sheet'), draw = $('.pnt-draw'), colour = $('.pnt-colour');
    const nameEl = $('.pnt-name'), live = $('[role="status"]'), mute = $('.pnt-mute'), hintBtn = $('.pnt-hint'), wall = $('.pnt-wall', home);

    // The sheet in hand. n: dots joined; g: the layout on this screen.
    let G = null, token = 0, stopConfetti = null, timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const say = (text) => { live.textContent = text; };

    // ---- drawing the sheet -------------------------------------------------------------------------
    function paint() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      drop();
      const w = Math.floor(Math.min(W, H * 1.3)), h = Math.floor(Math.min(H, w * 1.55));
      sheetEl.style.width = `${w}px`;
      sheetEl.style.height = `${h}px`;
      $('.pnt-pencil').style.display = (W - w) / 2 > 46 ? '' : 'none';
      const s = G.sheet, g = G.g = layout(s, w, h), texts = labelsOf(s), note = howOf(s).note;
      const [vx, vy, vw, vh] = s.view;
      Object.assign(colour.style, { left: `${g.tx + vx * g.k}px`, top: `${g.ty + vy * g.k}px`, width: `${vw * g.k}px`, height: `${vh * g.k}px` });
      sheetEl.style.setProperty('--line', `${Math.max(3.2, Math.min(7, w / 90))}px`);
      draw.setAttribute('viewBox', `0 0 ${w} ${h}`);
      draw.innerHTML = `
        ${note ? `<text class="pnt-note" x="${w / 2}" y="19">${note}</text>` : ''}
        ${s.det ? `<g class="pnt-det" transform="translate(${g.tx} ${g.ty}) scale(${g.k})">${s.det}</g>` : ''}
        <circle class="pnt-next" r="${g.r + 7}" visibility="hidden"/>
        <circle class="pnt-ring" r="${g.r + 11}" visibility="hidden"/>
        <path class="pnt-line"/><line class="pnt-rubber" visibility="hidden"/>
        ${g.pts.map((p, i) => `<g class="pnt-dot" data-i="${i}">${i && !s.cuts.includes(i) ? `<circle cx="${p[0]}" cy="${p[1]}" r="${g.r}"/>` : `<polygon class="pnt-start-star" points="${star(p[0], p[1], g.r * (i ? STAR.other : STAR.first))}"/>`}<text x="${g.nums[i].x}" y="${g.nums[i].y + g.font * 0.36}" font-size="${g.font}">${texts[i]}</text></g>`).join('')}
        <circle class="pnt-sel" r="${g.r + 8}" visibility="hidden"/>`;
      progress();
    }
    function progress() {
      const { g, n, sheet } = G, total = g.pts.length, done = n === total;
      // Each line closes as soon as its last dot is reached.
    const d = linesOf(sheet).map(([a, b]) => g.pts.slice(a, Math.min(b, n)).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('') + (n >= b ? 'Z' : '')).join('');
      $('.pnt-line', draw).setAttribute('d', d);
      draw.querySelectorAll('.pnt-dot').forEach((node, i) => node.classList.toggle('on', i < n));
      const mark = (sel, i, show) => {
        const c = $(sel, draw);
        c.setAttribute('visibility', show ? 'visible' : 'hidden');
        if (show) { c.setAttribute('cx', g.pts[i][0]); c.setAttribute('cy', g.pts[i][1]); }
      };
      mark('.pnt-next', n, !done && sheet.level === 0);
      mark('.pnt-ring', n, !done && G.hint);
      mark('.pnt-sel', G.sel, !done && G.keys);
      const texts = labelsOf(sheet);
      $('.pnt-head small').textContent = `${n} van ${total} stippen`;
      sheetEl.setAttribute('aria-label', done ? `Klaar: ${sheet.name}` : `Tekening met ${total} stippen. Zoek nu ${texts[n]}. Pijltjes kiezen een stip, Enter verbindt.`);
    }

    // ---- joining ------------------------------------------------------------------------------------
    const save = () => {
      const half = obj('punten:half'), { sheet, n, miss, hints } = G;
      if (n > 0 && n < sheet.dots.length / 2) {
        half[sheet.id] = { n, miss, hints };
        store.set('punten:now', { id: sheet.id, when: Date.now() });
      } else delete half[sheet.id];
      store.set('punten:half', half);
    };
    function join() {
      const i = G.n++;
      G.hint = false;
      G.slips = 0;
      hintBtn.classList.remove('ask');
      sfx('combo', 2 + (i % 8));
      save();
      progress();
      const total = G.g.pts.length;
      say(G.n < total ? `${labelsOf(G.sheet)[i]}. Nu ${labelsOf(G.sheet)[G.n]}.` : `Klaar! Het is ${G.sheet.name}.`);
      if (G.n === total) finish();
    }
    function wrong(i) {
      G.miss++;
      G.slips++;
      sfx('miss');
      buzz('miss');
      save();
      const node = draw.querySelector(`.pnt-dot[data-i="${i}"]`);
      node.classList.remove('no');
      void node.getBoundingClientRect();
      node.classList.add('no');
      later(() => node.classList.remove('no'), 600);
      say(`Dat is ${labelsOf(G.sheet)[i]}. Zoek ${labelsOf(G.sheet)[G.n]}.`);
      if (G.slips >= 2) hintBtn.classList.add('ask');
    }
    function hint() {
      if (!playing()) return;
      if (!G.hint) G.hints++;
      G.hint = true;
      sfx('hint');
      save();
      progress();
      say(`Kijk, daar is ${labelsOf(G.sheet)[G.n]}.`);
    }
    const playing = () => G?.g && G.n < G.g.pts.length;

    // ---- fingers --------------------------------------------------------------------------------------
    let hand = null;      // the one finger (or mouse) that draws
    const reach = () => Math.max(13, Math.min(G.sheet.level ? 26 : 34, G.g.near * 0.48));
    const where = (e) => { const r = draw.getBoundingClientRect(); return [(e.clientX - r.left) * sheetEl.clientWidth / r.width, (e.clientY - r.top) * sheetEl.clientHeight / r.height]; };
    const onNumber = (p, i) => {
      const b = boxOf(G.g.nums[i], labelsOf(G.sheet)[i], G.g.font);
      return p[0] >= b.l - 3 && p[0] <= b.r + 3 && p[1] >= b.t - 3 && p[1] <= b.b + 3;
    };
    // The dot not yet joined that lies under p (never the next one).
    function other(p) {
      let found = -1, least = reach();
      for (let i = G.n + 1; i < G.g.pts.length; i++) {
        const d = onNumber(p, i) ? 0 : Math.hypot(p[0] - G.g.pts[i][0], p[1] - G.g.pts[i][1]);
        if (d <= least) { least = d; found = i; }
      }
      return found;
    }
    function tap(p) {
      const next = G.g.pts[G.n], d = Math.hypot(p[0] - next[0], p[1] - next[1]), i = other(p);
      // The next dot may be touched generously, unless the finger is clearly on another one.
      const far = i < 0 ? Infinity : Math.hypot(p[0] - G.g.pts[i][0], p[1] - G.g.pts[i][1]);
      if (onNumber(p, G.n) || (d <= Math.max(reach(), 26) && d <= far * 1.6)) join();
      else if (i >= 0) wrong(i);
    }
    // Every next dot that the finger passes on its way from a to b joins the line.
    function sweep(a, b) {
      let from = 0;
      const dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1;
      while (playing()) {
        const q = G.g.pts[G.n], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / len));
        if (t < from || Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy) > reach()) return;
        from = t;
        hand.joined = true;
        join();
      }
    }
    function rubber(p) {
      const line = $('.pnt-rubber', draw);
      if (!line) return;
      const from = p && playing() && G.n > 0 && !G.sheet.cuts.includes(G.n) ? G.g.pts[G.n - 1] : null;
      line.setAttribute('visibility', from ? 'visible' : 'hidden');
      if (from) for (const [k, v] of [['x1', from[0]], ['y1', from[1]], ['x2', p[0]], ['y2', p[1]]]) line.setAttribute(k, v);
    }
    function drop() { hand = null; rubber(null); }

    sheetEl.addEventListener('pointerdown', (e) => {
      if (G?.n === G?.g?.pts.length) { card(); return; }
      if (hand || !playing() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      sfx('unlock');
      const p = where(e);
      hand = { id: e.pointerId, start: p, last: p, moved: false, joined: false };
      try { sheetEl.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
      if (G.keys) { G.keys = false; progress(); }
      // On the next dot it joins at once; anything else waits until the finger lifts.
      const q = G.g.pts[G.n];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) <= reach()) { hand.joined = true; join(); }
    });
    sheetEl.addEventListener('pointermove', (e) => {
      if (!hand || e.pointerId !== hand.id || !playing()) return;
      const p = where(e);
      if (!hand.moved && Math.hypot(p[0] - hand.start[0], p[1] - hand.start[1]) < 9) return;
      const from = hand.moved ? hand.last : hand.start;
      hand.moved = true;
      hand.last = p;
      sweep(from, p);
      rubber(p);
    });
    sheetEl.addEventListener('pointerup', (e) => {
      if (!hand || e.pointerId !== hand.id) return;
      const h = hand, p = where(e);
      drop();
      if (!playing() || h.joined) return;
      if (!h.moved) tap(h.start);
      else {
        const i = other(p);
        if (i >= 0) wrong(i);
      }
    });
    sheetEl.addEventListener('pointercancel', (e) => { if (hand?.id === e.pointerId) drop(); });
    sheetEl.addEventListener('lostpointercapture', (e) => { if (hand?.id === e.pointerId) drop(); });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ---------------------------------------------------------------------------------------
    function walk(dx, dy) {
      const p = G.g.pts, [x, y] = p[G.sel];
      let found = G.sel, least = Infinity;
      p.forEach(([a, b], i) => {
        const along = (a - x) * dx + (b - y) * dy, side = Math.abs((a - x) * dy - (b - y) * dx);
        if (i !== G.sel && along > 1 && along + side * 2 < least) { least = along + side * 2; found = i; }
      });
      G.sel = found;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !win.hidden || !G?.g) return;
      const enter = e.key === 'Enter' || e.key === ' ';
      if (enter && document.activeElement !== sheetEl) return;
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!enter && !move) return;
      handled();
      if (!playing()) { if (enter) card(); return; }
      if (e.repeat && enter) return;
      sfx('unlock');
      if (!G.keys) { G.keys = true; G.sel = Math.max(0, G.n - 1); sheetEl.focus({ preventScroll: true }); if (move) walk(...move); progress(); return; }
      if (move) { walk(...move); sfx('tick'); say(`Stip ${labelsOf(G.sheet)[G.sel]}${G.sel < G.n ? ', al verbonden' : ''}.`); } else if (G.sel === G.n) join(); else if (G.sel > G.n) wrong(G.sel);
      if (playing()) progress();
    }, true);

    // ---- a sheet ------------------------------------------------------------------------------------
    function start(sheet) {
      clear();
      const mine = token, half = halfOf(sheet);
      G = { sheet, n: half?.n || 0, miss: half?.miss || 0, hints: half?.hints || 0, hint: false, slips: 0, keys: false, sel: 0, g: null };
      const list = inLevel(sheet.level);
      $('.pnt-head b').textContent = `Blaadje ${list.indexOf(sheet) + 1} van ${list.length}`;
      $('.pnt-say').textContent = howOf(sheet).say + (sheet.cuts.length ? ' Bij een ster begint een nieuwe lijn.' : '');
      play.dataset.level = sheet.level;
      store.set('punten:level', sheet.level);
      syncMute();
      say('');
      o.onOpen(play);
      o.count?.('begonnen', sheet.level);
      document.title = 'Van punt naar punt · Verborgen Voorwerpen';
      music.mood(sheet.art[0][0] === 'pip' ? 'menu' : sheet.art[0][0].split('/')[0]);
      paint();
      sheetEl.focus({ preventScroll: true });
      sfx('pencil');
      // The colours are made ready now, so that they are there at the last dot.
      uriOf(sheet, 1000).then((uri) => { if (mine === token) colour.src = uri; }, (e) => console.warn(e));
    }

    // Leaves nothing behind: timers and confetti.
    function clear() {
      token++;
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      drop();
      G = null;
      draw.innerHTML = '';
      colour.removeAttribute('src');
      sheetEl.classList.remove('done');
      hintBtn.classList.remove('ask');
      hintBtn.disabled = false;
      nameEl.hidden = true;
      document.title = 'Verborgen Voorwerpen';
    }

    // ---- result --------------------------------------------------------------------------------------
    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function finish() {
      const { sheet } = G, total = G.g.pts.length;
      drop();
      G.stars = starsFor(total, G.miss, G.hints);
      const done = obj('punten:done');
      done[sheet.id] = Math.max(starsOf(sheet.id), G.stars);
      store.set('punten:done', done);
      o.count?.('klaar', sheet.level);
      o.award(['punten', ...(inLevel(2).filter((s) => starsOf(s.id)).length >= 8 ? ['puntenmeester'] : [])]);
      hintBtn.disabled = true;
      sheetEl.classList.add('done');
      nameEl.textContent = sheet.name;
      nameEl.hidden = false;
      sfx('find');
      buzz('find');
      later(() => sfx('whoosh'), 250);
      later(card, WIN_MS);
    }
    const nextAfter = (sheet) => {
      const i = SHEETS.indexOf(sheet);
      return [...SHEETS.slice(i + 1), ...SHEETS.slice(0, i)].find((s) => !starsOf(s.id));
    };
    async function card() {
      if (!G || !win.hidden || G.n !== G.g.pts.length) return;
      const { sheet, stars } = G, next = nextAfter(sheet);
      timers.forEach(clearTimeout);
      timers = new Set();
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Van punt naar punt · ${LEVELS[sheet.level].name}</p>
          <img class="pnt-prize" alt="">
          <h2 id="pnt-win-title">${cap(sheet.name)}!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${next ? 'Volgende' : 'Nog een keer'}</button>
            <button class="btn big" type="button" data-home>Alle blaadjes</button>
            <button class="btn big" type="button" data-menu>Menu</button>
          </div>
        </div>`;
      $('.pnt-prize', win).src = colour.src;
      $('[data-next]', win).addEventListener('click', () => { sfx('click'); start(next || sheet); });
      $('[data-home]', win).addEventListener('click', () => { sfx('click'); openHome(); });
      $('[data-menu]', win).addEventListener('click', () => { sfx('click'); toMenu(); });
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
      // The second tap of a double tap on the sheet must not press the button that appears under it.
      const actions = $('.win-actions', win);
      actions.inert = true;
      later(() => { actions.inert = false; $('[data-next]', win).focus({ preventScroll: true }); }, 350);
    }

    // ---- the wall ----------------------------------------------------------------------------------
    function showWall() {
      const l = level(), list = inLevel(l), mine = token;
      for (const r of home.querySelectorAll('[name="pnt-level"]')) r.checked = +r.value === l;
      const next = list.find((s) => halfOf(s)) || list.find((s) => !starsOf(s.id)) || list[0];
      $('.pnt-start span', home).textContent = `${halfOf(next) ? 'Verder met' : 'Teken'} blaadje ${list.indexOf(next) + 1}`;
      $('.pnt-start', home).dataset.id = next.id;
      wall.innerHTML = list.map((s, i) => {
        const stars = starsOf(s.id), half = halfOf(s);
        // A finished sheet shows its drawing; no other sheet tells what it will be.
        const what = stars ? `${s.name}, ${stars} van 3 sterren` : half ? `half af, ${half.n} van ${s.dots.length / 2} stippen` : 'nog een raadsel';
        return `<button class="pnt-card${stars ? ' full' : ''}${s === next ? ' next' : ''}" type="button" data-id="${s.id}" aria-label="Blaadje ${i + 1}: ${what}">
          <span class="pnt-pic">${stars ? '<img alt="" draggable="false">' : '<i>?</i>'}</span>
          <span class="pnt-no">${i + 1}</span>
          ${stars ? `<span class="stars-mini" aria-hidden="true">${starIcons(stars)}</span>` : half ? `<span class="pnt-bar"><i style="width:${Math.round(200 * half.n / s.dots.length)}%"></i></span>` : ''}
        </button>`;
      }).join('');
      // One room after the other: they are heavy to load.
      (async () => {
        for (const s of list) {
          const img = wall.querySelector(`[data-id="${s.id}"] img`);
          if (!img) continue;
          try { img.src = await uriOf(s, 200); } catch (e) { console.warn(e); }
          if (mine !== token) return;
        }
      })();
    }
    function openHome() {
      clear();
      showWall();
      o.onOpen(home);
      music.mood('menu');
      home.scrollTop = 0;
      $('h1', home).focus({ preventScroll: true });
    }
    function toMenu() { clear(); o.goMenu(); }

    home.addEventListener('change', (e) => { store.set('punten:level', +e.target.value); sfx('tick'); token++; showWall(); });
    home.addEventListener('click', (e) => {
      const b = e.target.closest('.pnt-card, .pnt-start');
      if (!b) return;
      sfx('click');
      start(SHEETS.find((s) => s.id === b.dataset.id));
    });
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.pnt-back').addEventListener('click', () => { sfx('click'); openHome(); });
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    // Turning the device: the same dots, laid out for the new sheet.
    new ResizeObserver(() => { if (G) paint(); }).observe(stage);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to the unfinished sheet, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume && latest();
      if (l) built.start(l.sheet); else built.openHome();
    },
    close() { built?.clear(); },
    best,
    resume() { const l = latest(); return l ? `${LEVELS[l.sheet.level].name}, ${l.half.n} van ${l.sheet.dots.length / 2} stippen` : ''; },
    resumeAt: () => latest()?.when || 0,
  };
}
