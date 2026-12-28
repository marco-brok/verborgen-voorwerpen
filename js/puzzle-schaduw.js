// "Schaduwen": pictures below, their shadows on the wall above, and each picture goes to its own. For three- to five-year-olds, so,
// like "Opruimen maar": nothing to read, nothing to lose, no clock and no stars. A game of its own (see CONTRACT.md, round 5),
// without a setup screen. Five walls, then a party. The top and the party share their looks with css/puzzle-opruim.css.
//
//   vv:schaduw:plays = how many times all five were done: there is a little more on the wall with it, up to a limit

import { INK, ROUNDS, art, nameOf, round } from './puzzle-schaduw-data.js';

export const info = {
  id: 'schaduw',
  title: 'Schaduwen',
  tagline: 'Wat hoort waar? Ook voor de kleinsten.',
  icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" stroke-width="2.400"><path d="M20 22V6l7 5q4-1.500 8 0l7-5v16q0 9-11 9t-11-9z" fill="#4b3f66" stroke="#4b3f66"/><g stroke="${INK}"><path d="M6 37V19l7 5.500q4-1.500 8 0l7-5.500v18q0 8-11 8T6 37z" fill="#f2a14b"/><path d="M15.500 37h3L17 38.800z" fill="${INK}" stroke-width="1.500"/><path d="M12 33v.6M22 33v.6" fill="none" stroke-width="3.200"/></g></g></svg>`,
};
export const medals = [{ id: 'schaduwen', name: 'Schaduwspeurder', how: 'Vind bij Schaduwen op alle vijf de muren wat bij elkaar hoort.', icon: 'check' }];

const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

export function create(o) {
  const { before, store, sfx, buzz } = o;
  let built = null;
  const plays = () => { const n = store.get('schaduw:plays', 0); return Number.isInteger(n) && n > 0 ? n : 0; };

  function build() {
    const play = document.createElement('section');
    play.id = 'schaduw';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Schaduwen');
    play.innerHTML = `
      <header class="op-top">
        <button class="glass-btn op-back" type="button" aria-label="Terug naar het menu">${ico('back')}</button>
        <div class="op-mid"><p class="op-say" role="status"></p><div class="op-dots" role="img"></div></div>
        <button class="glass-btn op-mute" type="button" aria-label="Geluid uit">${ico('sound')}</button>
      </header>
      <div class="sd-room"><div class="sd-wall"></div><div class="sd-floor"></div></div>
      <div class="op-party" hidden>
        <canvas aria-hidden="true"></canvas>
        <div class="op-pip"></div>
        <h2>Alle schaduwen gevonden!</h2>
        <button class="btn primary big op-again" type="button">${ico('redo')}<span>Nog een keer</span></button>
        <button class="btn big op-done" type="button">${ico('house')}<span>Klaar</span></button>
      </div>`;
    before.before(play);
    const $ = (s) => play.querySelector(s);
    const room = $('.sd-room'), wall = $('.sd-wall'), floorBox = $('.sd-floor'), party = $('.op-party'), mute = $('.op-mute');
    let G = null, timers = new Set(), held = null, stopConfetti = null;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

    function clear() {
      timers.forEach(clearTimeout);
      timers = new Set();
      stopConfetti?.();
      stopConfetti = null;
      held = null;
      G = null;
      party.hidden = true;
      room.inert = false;
      wall.innerHTML = floorBox.innerHTML = '';
      document.title = 'Verborgen Voorwerpen';
    }

    // The biggest squares that fit: n of them in w by h.
    const fit = (n, w, h) => { let best = 0; for (let c = 1; c <= n; c++) best = Math.max(best, Math.min(w / c, h / Math.ceil(n / c))); return Math.floor(best); };
    // A picture is as big as its shadow.
    function layout() {
      if (!G) return;
      const f = floorBox.getBoundingClientRect(), b = wall.getBoundingClientRect(), n = G.pics.length;
      if (!f.width || !b.width) return;
      room.style.setProperty('--s', `${Math.min(230, fit(n, f.width - 12, f.height - 8), fit(n, b.width - 12, b.height - 8))}px`);
    }
    new ResizeObserver(layout).observe(room);

    const LINES = ['Welke schaduw hoort erbij?', 'En deze?', 'Kijk goed!', 'Ze lijken op elkaar!', 'De laatste muur!'];
    let seen = [];
    function setRound(k) {
      if (!k) seen = [];
      G = { ...round(k, plays(), Math.random, seen), k, left: 0 };
      G.left = G.pics.length;
      seen.push(...G.pics);
      $('.op-say').textContent = LINES[k];
      const dots = $('.op-dots');
      dots.innerHTML = Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < k ? 'on' : i === k ? 'now' : ''}"></i>`).join('');
      dots.setAttribute('aria-label', `Muur ${k + 1} van ${ROUNDS}`);
      play.dataset.wall = k;
      wall.innerHTML = G.shadows.map((id, i) => `<div class="sd-slot" role="img" aria-label="Schaduw ${i + 1}" style="--d:${i * 60}ms"><span class="sd-dark">${art(id)}</span></div>`).join('');
      floorBox.innerHTML = G.pics.map((id, i) => `<button class="sd-pic" type="button" data-i="${i}" aria-label="${nameOf(id)}" style="--d:${200 + i * 60}ms"><span>${art(id)}</span></button>`).join('');
      layout();
    }
    const slotOf = (el) => wall.children[G.shadows.indexOf(G.pics[+el.dataset.i])];

    // ---- finding ------------------------------------------------------------------------------
    const middle = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    function putAway(el) {
      const id = G.pics[+el.dataset.i], slot = slotOf(el);
      if (el.disabled) return;
      el.disabled = true;
      el.classList.remove('held');
      el.classList.add('going');
      const [x, y] = middle(el), [u, v] = middle(slot), was = new DOMMatrix(getComputedStyle(el).transform);
      el.style.transform = `translate(${was.e + u - x}px, ${was.f + v - y}px)`;
      sfx('pin');
      const g = G;
      later(() => {
        if (G !== g) return;
        // The shadow gets its colours.
        slot.classList.add('full');
        slot.setAttribute('aria-label', nameOf(id));
        slot.firstElementChild.className = '';
        el.style.visibility = 'hidden';
        hop(slot);
        $('.op-say').textContent = `${nameOf(id)}!`;
        sfx('find');
        buzz('find');
        if (--G.left === 0) tidy();
      }, o.reduced() ? 0 : 230);
    }
    const hop = (n) => { n.classList.remove('hop', 'no'); void n.offsetWidth; n.classList.add('hop'); };
    function tidy() {
      const g = G;
      later(() => { if (G === g) $('.op-say').textContent = ['Goed zo!', 'Goed gekeken!', 'Knap hoor!', 'Super!'][g.k % 4]; }, 700);
      for (const [i, b] of [...wall.children].entries()) later(() => { if (G === g) { hop(b); sfx('star', i % 3); } }, 700 + i * 160);
      later(() => { if (G !== g) return; if (g.k + 1 < ROUNDS) { sfx('whoosh'); setRound(g.k + 1); } else celebrate(); }, 2500);
    }
    async function celebrate() {
      store.set('schaduw:plays', plays() + 1);
      o.count?.('klaar');
      o.award(['schaduwen']);
      room.inert = true;
      party.hidden = false;
      sfx('win');
      buzz('win');
      if (!o.reduced()) { const stop = o.confetti($('.op-party canvas')); stopConfetti = typeof stop === 'function' ? stop : null; }
      $('.op-again').focus({ preventScroll: true });
      const { PIP_SVG } = await import('./pip.js');
      $('.op-pip').innerHTML = `<svg viewBox="-44 -40 88 80" aria-hidden="true">${PIP_SVG}</svg>`;
    }
    function back(el) { el.classList.remove('held'); el.style.transform = ''; }

    // ---- fingers ---------------------------------------------------------------------------------------
    // Little hands: several fingers on the glass is normal, only the first one that takes a picture counts. Letting go anywhere
    // near a shadow is good enough.
    floorBox.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.sd-pic');
      if (!el || !G || held || el.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
      held = { el, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch { /* gone already */ }
      el.classList.add('held');
      sfx('tick');
    });
    // The shadow under the picture, or the nearest one when it is let go close by; not those that are found.
    function over(el) {
      const [x, y] = middle(el);
      let best = null, d = Infinity;
      for (const b of wall.children) {
        if (b.classList.contains('full')) continue;
        const r = b.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), q = Math.hypot(dx, dy);
        if (q < d) { d = q; best = b; }
      }
      return d < Math.max(24, el.offsetWidth * 0.3) ? best : null;
    }
    const light = (bin) => { for (const b of wall.children) b.classList.toggle('lit', b === bin); };
    floorBox.addEventListener('pointermove', (e) => {
      if (!held || e.pointerId !== held.id) return;
      const dx = e.clientX - held.x, dy = e.clientY - held.y;
      if (Math.hypot(dx, dy) > 8) held.moved = true;
      held.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
      light(over(held.el));
    });
    function letGo(e, cancelled) {
      if (!held || e.pointerId !== held.id) return;
      const { el, moved } = held;
      held = null;
      light(null);
      if (!G) return;
      const bin = moved && !cancelled ? over(el) : null;
      if (!bin) { back(el); if (!moved) wiggle(el); return; }
      if (bin === slotOf(el)) { putAway(el); return; }
      // Not that one: the shadow shakes its head and the picture goes back.
      sfx('clunk');
      bin.classList.remove('no', 'hop'); void bin.offsetWidth; bin.classList.add('no');
      back(el);
    }
    floorBox.addEventListener('pointerup', (e) => letGo(e, false));
    for (const t of ['pointercancel', 'lostpointercapture']) floorBox.addEventListener(t, (e) => letGo(e, true));
    // Only tapped: the picture wiggles, and so does its shadow. That is all the help there is, and it is free.
    function wiggle(el) {
      hop(el);
      hop(slotOf(el));
    }
    // With a keyboard or a switch there is no dragging: then it goes by itself.
    floorBox.addEventListener('click', (e) => { const el = e.target.closest('.sd-pic'); if (el && G && e.detail === 0) putAway(el); });
    for (const t of ['contextmenu', 'dblclick', 'dragstart']) play.addEventListener(t, (e) => e.preventDefault());

    // ---- buttons ----------------------------------------------------------------------------------------
    function toMenu() { clear(); o.goMenu(); }
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    for (const s of ['.op-back', '.op-done']) $(s).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.op-again').addEventListener('click', () => { sfx('click'); start(); });
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !play.classList.contains('active')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      toMenu();
    }, true);

    function start() {
      clear();
      syncMute();
      o.onOpen(play);
      o.count?.('begonnen');
      document.title = 'Schaduwen · Verborgen Voorwerpen';
      o.music.mood('zolder');
      setRound(0);
    }
    return { start, clear };
  }

  return {
    open() { (built ||= build()).start(); },
    close() { built?.clear(); },
    best() { return ''; },
  };
}
