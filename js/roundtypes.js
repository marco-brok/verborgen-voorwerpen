// Round types for free play (CONTRACT.md "Round 4"): what the tray shows for each target.
//
//   woorden   the word (game.js draws this one itself, as it always has)
//   plaatjes  the object's picture in colour with its name, for who cannot read yet
//   schaduw   the object's dark shape; once found, the object in colour plus its name
//   raadsel   a riddle (js/riddles.js), one at a time; every target counts whenever it is tapped
//
// This module owns the rules per type and the other trays. All keep the engine's
// `<li data-id>` per target in #find-list and its `found` class, so the flyer, the tray
// and the tests treat every type alike. Targets come in random order here: an alphabetical
// row, like the words have, would give away what a shape or riddle starts with.

import { RIDDLES } from './riddles.js';

// stars: this much more time for ★★ and ★★★ · comboMs: a longer combo window than the
// engine's own · more: that extra time in words, for the rule on the win screen.
export const ROUND_TYPES = {
  woorden: {
    label: 'Woorden', noun: 'voorwerpen', stars: 1, more: '',
    goal: (n) => `zoek ${n} voorwerpen!`,
    tray: 'Te zoeken voorwerpen', coach: 'Zoek de voorwerpen uit deze lijst.',
  },
  plaatjes: {
    label: 'Plaatjes', noun: 'plaatjes', stars: 1, more: '',
    goal: (n) => `zoek ${n} plaatjes!`,
    tray: 'Plaatjes van de te zoeken voorwerpen', coach: 'Zoek de dingen die je op deze plaatjes ziet.',
  },
  schaduw: {
    label: 'Schaduw', noun: 'schaduwen', stars: 1.3, more: '1,3',
    goal: (n) => `zoek ${n} schaduwen!`,
    tray: 'Schaduwen van de te zoeken voorwerpen', coach: 'Zoek de voorwerpen die bij deze schaduwen horen.',
  },
  raadsel: {
    label: 'Raadsel', noun: 'raadsels', stars: 1.8, more: '1,8', comboMs: 8_000,
    goal: (n) => `los ${n} raadsels op!`,
    tray: 'Raadsels', coach: 'Los het raadsel op en zoek het voorwerp. Met de pijlen blader je naar een ander raadsel.',
  },
};
export const DEFAULT_TYPE = 'woorden';

const NS = 'http://www.w3.org/2000/svg';
const HOLD_MS = 2_200;         // a solved riddle stays up this long (the object flies in for the first 1.2 s)
const SWIPE_PX = 36;
const LONG = 2.6;              // longer than this × its width: drawn on the diagonal, which makes a pencil 1.4× bigger
const FAINT = 0.42;            // anything more transparent is a shadow or a shine, not part of the shape
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

// ---- drawings ---------------------------------------------------------------------------
// The shape is not flat black: a coin, a marble and a compass would be the same disc, a die and
// an envelope a box. All colour goes, but the lightness inside survives as a few faint
// steps above the dark, so the lines on it can still be read. Shadows and shine drop out.
const DARK = '<filter id="vv-dark" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">'
  + '<feColorMatrix values=".085 .21 .035 0 .1  .072 .18 .03 0 .07  .066 .165 .028 0 .055  0 0 0 1.9 -.6"/></filter>';

const frames = new WeakMap();   // object → { box: viewBox, turn: degrees }

// The visible extent of a drawing, strokes included (getBBox leaves those out) and without its
// soft shadow. Every scene draws at its own size, so nothing about it can be assumed.
function measure(root, turn) {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  root.parentNode.setAttribute('transform', `rotate(${turn})`);
  const base = root.ownerSVGElement.getScreenCTM().inverse();
  for (const n of root.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon,text,use')) {
    if (n.closest('clipPath,mask,defs,symbol,pattern')) continue;
    const cs = getComputedStyle(n);
    let op = 1;
    for (let p = n; p && p !== root.parentNode; p = p.parentNode) op *= +getComputedStyle(p).opacity;
    const seen = (paint, o) => {
      if (!paint || paint === 'none') return 0;
      const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(paint);
      return (a ? +a[1] : 1) * o * op;
    };
    const stroke = seen(cs.stroke, +cs.strokeOpacity) >= FAINT ? (parseFloat(cs.strokeWidth) || 0) / 2 : 0;
    if (!stroke && seen(cs.fill, +cs.fillOpacity) < FAINT) continue;
    let q;
    try { q = n.getBBox(); } catch { continue; }
    if (!q.width && !q.height) continue;
    const m = base.multiply(n.getScreenCTM());
    for (const [x, y] of [[q.x - stroke, q.y - stroke], [q.x + q.width + stroke, q.y - stroke], [q.x - stroke, q.y + q.height + stroke], [q.x + q.width + stroke, q.y + q.height + stroke]]) {
      const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
  }
  return r > l && b > t ? { x: l, y: t, w: r - l, h: b - t } : { x: -50, y: -50, w: 100, h: 100 };
}

export function frameAll(objects) {
  const todo = objects.filter((o) => !frames.has(o));
  if (!todo.length) return;
  const probe = document.createElementNS(NS, 'svg');
  probe.setAttribute('class', 'probe');
  probe.setAttribute('aria-hidden', 'true');
  probe.innerHTML = todo.map((o) => `<g><g>${o.svg}</g></g>`).join('');
  document.body.append(probe);
  todo.forEach((o, i) => {
    const root = probe.children[i].firstElementChild;
    let q = measure(root, 0), turn = 0;
    if (Math.max(q.w, q.h) > LONG * Math.min(q.w, q.h)) {
      turn = q.w > q.h ? -42 : 42;
      q = measure(root, turn);
    }
    const side = Math.max(q.w, q.h) * 1.03;
    frames.set(o, { turn, box: [q.x + q.w / 2 - side / 2, q.y + q.h / 2 - side / 2, side, side].map((n) => +n.toFixed(2)).join(' ') });
  });
  probe.remove();
}

// Its own <img> document, like the menu thumbnails, so ids can neither clash nor dangle.
// Call frameAll() first.
export function picture(scene, o, dark) {
  const { box, turn } = frames.get(o);
  const defs = scene.defs && /url\(|href=/.test(o.svg) ? scene.defs : '';
  const svg = `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${box}"><defs>${defs}${dark ? DARK : ''}</defs>`
    + `<g${dark ? ' filter="url(#vv-dark)"' : ''}><g transform="rotate(${turn})">${o.svg}</g></g></svg>`;
  return `<img class="${dark ? 'dark' : 'full'}" alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,${esc(encodeURIComponent(svg))}">`;
}

// Where a long name may break under a small picture (browsers rarely hyphenate Dutch themselves).
const BREAKS = ['Bad|eendje', 'Batte|rij', 'Crois|sant', 'Dennen|appel', 'Dino|saurus', 'Dobbel|steen', 'Duik|bril', 'Envelop', 'Foto|toestel', 'Ganzen|veer',
  'Gloei|lamp', 'Hand|schoen', 'Hoef|ijzer', 'Kaas|schaaf', 'Koffer|tje', 'Lieveheers|beestje', 'Mondhar|monica', 'Padden|stoel', 'Paper|clip', 'Peperkoek|mannetje',
  'Porte|monnee', 'Post|zegel', 'Puzzel|stukje', 'Schaak|paard', 'Schaats|je', 'Sneeuw|pop', 'Speel|kaart', 'Teddy|beer', 'Thee|kopje', 'Thee|lepel', 'Thee|zakje',
  'Trein|kaartje', 'Tuin|kabouter', 'Vergroot|glas', 'Vinger|hoed', 'Was|knijper', 'Water|meloen', 'Water|pistool', 'Zaad|zakje', 'Zak|horloge', 'Zand|loper',
  'Zonne|brand', 'Zonne|bril'];
const soften = (words) => words.map((w) => [w.replaceAll('|', ''), w.replaceAll('|', '\u00ad')]);
const soft = new Map(soften(BREAKS));
// Plaatjes shows every name from the start, in cells of some 45 px on the smallest phones: finer breaks.
const tiny = new Map([...soft, ...soften(['Bloem|pot', 'Honing|pot', 'Ver|groot|glas', 'Lieve|heers|beestje', 'Marsh|mallow', 'Mond|har|monica', 'Narren|muts', 'Kippen|poot',
  'Peper|koek|mannetje', 'Schat|kaart', 'Schroe|ven|draaier', 'Stroop|wafel', 'Tanden|borstel', 'Tent|haring', 'Tuin|kabou|ter', 'Verre|kijker',
  'Vlieg|tuigje', 'Wind|molentje', 'Zee|paardje'])]);

// ---- the trays ------------------------------------------------------------------------------
// deps: tray, list (#tray, #find-list) · paused() · tick() (the small click of turning a page)
export function createBoard({ tray, list, paused, tick }) {
  const btn = (cls, label, icon) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `glass-btn bare riddle-nav ${cls}`;
    b.setAttribute('aria-label', label);
    b.innerHTML = ico(icon);
    return b;
  };
  const prev = btn('prev', 'Vorig raadsel', 'back'), next = btn('next', 'Volgend raadsel', 'back');
  const dots = document.createElement('div');
  dots.className = 'riddle-dots';
  dots.setAttribute('aria-hidden', 'true');
  const say = document.createElement('p');
  say.className = 'sr';
  say.setAttribute('role', 'status');
  list.before(prev);
  list.after(next, dots, say);

  let B = null;   // { type, scene, objs, solved: Set(index), cur, back, holdT }

  const liAt = (i) => list.children[i];
  const open = () => B.objs.map((_, i) => i).filter((i) => !B.solved.has(i));
  // The nearest unsolved index from `i` in a direction, going round.
  function from(i, dir) {
    const n = B.objs.length;
    for (let k = 1; k <= n; k++) { const j = (i + dir * k + n * k) % n; if (!B.solved.has(j)) return j; }
    return -1;
  }

  // ---- schaduw and plaatjes: a tile per target
  // `room`: the longest run of letters that still gets the normal size.
  const nameTag = (o, breaks, room = 8) => {
    const name = breaks.get(o.name) || o.name;
    const long = name.split('\u00ad').some((part) => part.length > room);
    const huge = o.name.length > 11 && breaks === tiny;
    return `<span class="name${long ? ' long' : ''}${huge ? ' huge' : ''}">${esc(name)}</span>`;
  };
  const tile = (kind, o, said, pic, more = '') => `<li class="rtile ${kind}" data-id="${esc(o.id)}" aria-atomic="true">`
    + `<span class="tick" aria-hidden="true">${ico('check')}</span><span class="sr">${said}</span><span class="pic fly-to">${pic}</span>${more}</li>`;
  const shapeItem = (o, i) => tile('shape', o, `Voorwerp ${i + 1}`, picture(B.scene, o, true));
  const photoItem = (o) => tile('rphoto', o, 'Zoek:', picture(B.scene, o, false), nameTag(o, tiny, 6));
  const ITEMS = { plaatjes: photoItem, schaduw: shapeItem, raadsel: riddleItem };

  // ---- raadsel
  function riddleItem(o) {
    const text = esc(RIDDLES[o.name] || `Zoek: ${o.name}`);
    return `<li class="riddle" data-id="${esc(o.id)}"><p class="ask">${text}</p>`
      + `<div class="hit"><span class="pic fly-to"></span><p><b>&nbsp;</b><small>${text}</small></p></div></li>`;
  }
  function show(i, dir = 1) {
    B.cur = i;
    [...list.children].forEach((li, k) => li.classList.toggle('now', k === i));
    liAt(i).style.setProperty('--from', `${dir * 26}px`);
    [...dots.children].forEach((d, k) => { d.className = `${B.solved.has(k) ? 'done' : ''}${k === i ? ' now' : ''}`; });
    const left = open().filter((k) => k !== i).length;
    prev.disabled = next.disabled = !left;
  }
  const read = () => { say.textContent = `Raadsel ${B.cur + 1} van ${B.objs.length}: ${liAt(B.cur).querySelector('.ask').textContent}`; };
  // Away from a solved riddle: back to the one that was being read, else on to the next unsolved.
  function moveOn() {
    clearTimeout(B.holdT);
    B.holdT = 0;
    const to = !B.solved.has(B.back) ? B.back : from(B.cur, 1);
    if (to >= 0) { show(to); read(); }
  }
  function holdOn() {
    clearTimeout(B.holdT);
    const mine = B;
    B.holdT = setTimeout(function due() {
      if (B !== mine) return;
      if (paused()) B.holdT = setTimeout(due, 700); else moveOn();
    }, HOLD_MS);
  }
  function turn(dir) {
    if (B?.type !== 'raadsel' || tray.parentElement.classList.contains('collapsed')) return false;
    if (B.holdT && dir > 0) { tick(); moveOn(); return true; }
    const to = from(B.cur, dir);
    if (to < 0 || to === B.cur) return false;
    clearTimeout(B.holdT);
    B.holdT = 0;
    tick();
    show(to, dir);
    read();
    return true;
  }

  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  // Swipe: the riddle follows the finger a little; let go far enough and the page turns.
  let S = null;
  const drop = () => { S = null; list.style.transform = ''; };
  tray.addEventListener('pointerdown', (e) => {
    if (B?.type !== 'raadsel' || S || e.button || e.target.closest('button')) return;
    S = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { tray.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
  });
  tray.addEventListener('pointermove', (e) => {
    if (S?.id !== e.pointerId || next.disabled) return;
    const dx = e.clientX - S.x;
    list.style.transform = `translateX(${Math.max(-60, Math.min(60, dx * 0.6))}px)`;
  });
  tray.addEventListener('pointerup', (e) => {
    if (S?.id !== e.pointerId) return;
    const dx = e.clientX - S.x, dy = e.clientY - S.y;
    drop();
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? 1 : -1);
  });
  tray.addEventListener('pointercancel', (e) => { if (S?.id === e.pointerId) drop(); });

  function clear() {
    if (B) clearTimeout(B.holdT);
    B = null;
    drop();
    say.textContent = '';
  }

  return {
    // Fills the tray for a round. `objs`: the targets in the order to show them.
    // Returns false for 'woorden', which the engine draws itself.
    start(type, scene, objs) {
      clear();
      tray.dataset.type = type;
      tray.setAttribute('aria-label', ROUND_TYPES[type].tray);
      list.setAttribute('aria-live', type === 'raadsel' ? 'off' : 'polite');
      dots.innerHTML = '';
      if (type === 'woorden') return false;
      B = { type, scene, objs, solved: new Set(), cur: 0, back: 0, holdT: 0 };
      frameAll(objs);
      list.style.setProperty('--cols', String(Math.ceil(objs.length / 2)));   // upright phones: two rows
      list.innerHTML = objs.map(ITEMS[type]).join('');
      if (type === 'raadsel') {
        dots.innerHTML = '<i></i>'.repeat(objs.length);
        show(0);
        read();
      }
      return true;
    },
    clear,
    turn,
    // A target was found. Its item turns when the engine adds `found` (the object lands on it).
    found(id) {
      if (!B) return;
      const i = B.objs.findIndex((o) => o.id === id);
      if (i < 0) return;
      const o = B.objs[i], li = liAt(i);
      B.solved.add(i);
      if (B.type === 'plaatjes') {
        li.querySelector('.sr').textContent = 'Gevonden:';
        return;
      }
      if (B.type === 'schaduw') {
        li.querySelector('.pic').insertAdjacentHTML('beforeend', picture(B.scene, o, false));
        li.querySelector('.sr').textContent = `Voorwerp ${i + 1} gevonden:`;
        li.insertAdjacentHTML('beforeend', nameTag(o, soft));
        return;
      }
      if (!B.holdT) B.back = B.cur;
      li.classList.add('solved');
      li.querySelector('.pic').innerHTML = picture(B.scene, o, false);
      li.querySelector('b').textContent = `${o.name}!`;
      show(i);
      say.textContent = `${o.name}! ${B.solved.size} van ${B.objs.length} gevonden.`;
      if (B.solved.size < B.objs.length) holdOn();
    },
    // Which target a hint is for: the riddle being read, or the first shape still open, which
    // (or picture) lights up for `ms`. null: any (words).
    hintTarget(ms) {
      if (!B) return null;
      if (B.type === 'raadsel') { if (B.holdT) moveOn(); return B.objs[B.cur].id; }
      const i = open()[0], li = liAt(i);
      li.classList.add('hinted');
      setTimeout(() => li.classList.remove('hinted'), ms);
      return B.objs[i].id;
    },
  };
}
