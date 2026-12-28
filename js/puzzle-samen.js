// "Wat hoort bij elkaar?": the dog and its bone, the key and the lock; and in between: which one does not belong? For four- to
// six-year-olds, so, like "Opruimen maar": nothing to read, nothing to lose, no clock and no stars. A game of its own (see
// CONTRACT.md, round 5), without a setup screen. Five rounds, then a party. The top and the party share css/puzzle-opruim.css.
//
//   vv:samen:plays = how many times all five were done: there are a few more cards with it, up to a limit

import { INK, ROUNDS, SAY, art, kindOf, nameOf, oddFor, pairsFor } from './puzzle-samen-data.js';

export const info = {
  id: 'samen',
  title: 'Wat hoort bij elkaar?',
  tagline: 'De hond en zijn bot. En wat nog meer?',
  icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="${INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="9" width="20" height="26" rx="4" fill="#fffaf2" transform="rotate(-7 13 22)"/><rect x="25" y="9" width="20" height="26" rx="4" fill="#fffaf2" transform="rotate(7 35 22)"/><circle cx="12.500" cy="18" r="4" fill="#f7c22f"/><path d="M12.500 22v8h3.500M12.500 26.500h3" fill="none"/><path d="M31.500 21v-2.500a3.500 3.500 0 0 1 7 0V21" fill="none"/><rect x="29.500" y="21" width="11" height="8.500" rx="2" fill="#3f8fd6"/><path d="M24 45q-9-5.500-9-10.500 0-4 4-4 3.500 0 5 3 1.500-3 5-3 4 0 4 4 0 5-9 10.500z" fill="#e8503f"/></g></svg>`,
};
export const medals = [{ id: 'samen', name: 'Twee aan twee', how: 'Speel bij Wat hoort bij elkaar? alle vijf de rondes uit.', icon: 'check' }];

const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

export function create(o) {
  const { before, store, sfx, buzz } = o;
  let built = null;
  const plays = () => { const n = store.get('samen:plays', 0); return Number.isInteger(n) && n > 0 ? n : 0; };

  function build() {
    const play = document.createElement('section');
    play.id = 'samen';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Wat hoort bij elkaar?');
    play.innerHTML = `
      <header class="op-top">
        <button class="glass-btn op-back" type="button" aria-label="Terug naar het menu">${ico('back')}</button>
        <div class="op-mid"><p class="op-say" role="status"></p><div class="op-dots" role="img"></div></div>
        <button class="glass-btn op-mute" type="button" aria-label="Geluid uit">${ico('sound')}</button>
      </header>
      <div class="sm-room"><div class="sm-cards"></div><div class="sm-shelf" aria-hidden="true"></div></div>
      <div class="op-party" hidden>
        <canvas aria-hidden="true"></canvas>
        <div class="op-pip"></div>
        <h2>Alles hoort bij elkaar!</h2>
        <button class="btn primary big op-again" type="button">${ico('redo')}<span>Nog een keer</span></button>
        <button class="btn big op-done" type="button">${ico('house')}<span>Klaar</span></button>
      </div>`;
    before.before(play);
    const $ = (s) => play.querySelector(s);
    const room = $('.sm-room'), box = $('.sm-cards'), shelf = $('.sm-shelf'), party = $('.op-party'), mute = $('.op-mute');
    let G = null, timers = new Set(), held = null, picked = null, helpTimer = 0, seen = [], stopConfetti = null;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

    function clear() {
      timers.forEach(clearTimeout);
      timers = new Set();
      stopConfetti?.();
      stopConfetti = null;
      held = picked = null;
      G = null;
      party.hidden = true;
      room.inert = false;
      box.innerHTML = shelf.innerHTML = '';
      clearTimeout(helpTimer);
      document.title = 'Verborgen Voorwerpen';
    }

    // The biggest squares that fit: n of them in w by h.
    const fit = (n, w, h) => { let best = 0; for (let c = 1; c <= n; c++) best = Math.max(best, Math.min(w / c, h / Math.ceil(n / c))); return Math.floor(best); };
    function layout() {
      const n = box.childElementCount;
      if (!G || !n || !box.clientWidth) return;
      box.style.setProperty('--s', `${Math.min(230, fit(n, box.clientWidth - 12, box.clientHeight - 8))}px`);
    }
    new ResizeObserver(layout).observe(room);

    const LINES = ['Wat hoort bij elkaar?', 'En hier?', 'Wie hoort er niet bij?', 'Nu met nog meer!', 'Wie hoort er niet bij?'];
    function setRound(k) {
      if (!k) seen = [];
      const kind = kindOf(k), more = kind === 'paren' ? pairsFor(k, plays(), Math.random, seen) : { turns: oddFor(plays(), Math.random, seen) };
      G = { k, kind, ...more, turn: 0, busy: false, flying: 0 };
      G.left = kind === 'paren' ? G.pairs.length : G.turns.length;
      seen.push(...(kind === 'paren' ? G.cards : G.turns.flatMap((t) => t.cards)));
      const dots = $('.op-dots');
      dots.innerHTML = Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < k ? 'on' : i === k ? 'now' : ''}"></i>`).join('');
      dots.setAttribute('aria-label', `Ronde ${k + 1} van ${ROUNDS}`);
      play.dataset.kind = kind;
      play.dataset.round = k;
      shelf.innerHTML = '<div></div>'.repeat(G.left);
      deal(kind === 'paren' ? G.cards : G.turns[0].cards);
    }
    function deal(cards) {
      picked = null;
      G.busy = false;
      $('.op-say').textContent = LINES[G.k];
      box.innerHTML = cards.map((id, i) => `<button class="sm-card" type="button" data-id="${id}" aria-label="${nameOf(id)}" style="--d:${i * 50}ms"><span>${art(id)}</span></button>`).join('');
      layout();
      help();
    }
    const cardOf = (id) => box.querySelector(`[data-id="${id}"]`);
    const mateOf = (id) => G.pairs.find((p) => p.includes(id)).find((x) => x !== id);
    // Nobody has to ask for help: who waits a while sees something wiggle, and again after that.
    function help() {
      clearTimeout(helpTimer);
      const g = G;
      helpTimer = setTimeout(() => {
        if (G !== g || !g || g.busy || held) { if (G) help(); return; }
        if (g.kind === 'anders') hop(cardOf(g.turns[g.turn].odd));
        else if (picked) hop(cardOf(mateOf(picked.dataset.id)));
        else { const open = g.pairs.find((p) => !cardOf(p[0]).disabled); if (open) for (const id of open) hop(cardOf(id)); }
        help();
      }, picked ? 5000 : 12000);
    }

    // ---- finding -----------------------------------------------------------------------------------
    const middle = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const hop = (n) => { n.classList.remove('hop', 'no'); void n.offsetWidth; n.classList.add('hop'); };
    const no = (n) => { n.classList.remove('hop', 'no'); void n.offsetWidth; n.classList.add('no'); };
    const shift = (el, u, v, scale = 1) => { const [x, y] = middle(el), was = new DOMMatrix(getComputedStyle(el).transform); el.style.transform = `translate(${was.e + u - x}px, ${was.f + v - y}px) scale(${scale})`; };
    function choose(el) {
      if (picked) picked.classList.remove('picked');
      picked = el;
      if (el) el.classList.add('picked');
      help();
    }
    // Cards that are found meet each other first and then go to the shelf.
    function away(cards, meet) {
      const g = G, slot = shelf.children[shelf.childElementCount - G.left];
      G.left--;
      G.flying++;                                                                // two pairs may be on their way at once
      for (const el of cards) { el.disabled = true; el.classList.remove('held', 'picked'); el.classList.add('going'); }
      if (meet) {
        const w = cards[0].offsetWidth, half = w * 0.42, r = box.getBoundingClientRect(), [x, y] = middle(cards[1]), mx = Math.min(r.right - w, Math.max(r.left + w, x));
        cards.forEach((el, i) => shift(el, mx + (i ? half : -half), y, 1.08));
      } else hop(cards[0]);
      sfx('find');
      buzz('find');
      later(() => {
        if (G !== g) return;
        const [u, v] = middle(slot), size = slot.offsetHeight / cards[0].offsetHeight;
        cards.forEach((el, i) => shift(el, u + (cards.length > 1 ? (i - 0.5) * slot.offsetHeight * 0.8 : 0), v, size * 0.8));
        sfx('pin');
      }, 1000);
      later(() => {
        if (G !== g) return;
        slot.innerHTML = cards.map((el) => `<span>${art(el.dataset.id)}</span>`).join('');
        for (const el of cards) el.style.visibility = 'hidden';
        hop(slot);
        g.flying--;
        if (g.kind === 'anders' && g.left) { g.turn++; deal(g.turns[g.turn].cards); } else if (!g.left && !g.flying) tidy();
      }, o.reduced() ? 1050 : 1350);
    }
    // `a` was brought to `b`, or tapped after it.
    function pair(a, b) {
      choose(null);
      if (mateOf(a.dataset.id) === b.dataset.id) {
        const both = G.pairs.find((p) => p.includes(a.dataset.id));
        $('.op-say').textContent = `${nameOf(both[0])} en ${nameOf(both[1]).toLowerCase()}!`;
        away([a, b], true);
        return;
      }
      sfx('clunk');
      back(a);
      no(a); no(b);
    }
    function tap(el) {
      if (!G || G.busy || el.disabled) return;
      if (G.kind === 'anders') {
        const t = G.turns[G.turn];
        if (el.dataset.id !== t.odd) { sfx('clunk'); no(el); help(); return; }
        G.busy = true;
        $('.op-say').textContent = `${nameOf(t.odd)} hoort niet bij ${SAY[t.group]}!`;
        away([el], false);
        return;
      }
      if (!picked) { choose(el); hop(el); } else if (picked === el) choose(null); else pair(picked, el);
    }
    function tidy() {
      const g = G;
      later(() => { if (G === g) $('.op-say').textContent = ['Goed zo!', 'Goed bedacht!', 'Knap hoor!', 'Super!'][g.k % 4]; }, 500);
      [...shelf.children].forEach((b, i) => later(() => { if (G === g) { hop(b); sfx('star', i % 3); } }, 500 + i * 160));
      later(() => { if (G !== g) return; if (g.k + 1 < ROUNDS) { sfx('whoosh'); setRound(g.k + 1); } else celebrate(); }, 2100);
    }
    async function celebrate() {
      store.set('samen:plays', plays() + 1);
      o.count?.('klaar');
      o.award(['samen']);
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
    // Two ways, and a child may mix them: drag a card to the other one, or tap the one and then the other. Several fingers on
    // the glass is normal; only the first one that takes a card counts.
    box.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.sm-card');
      if (!el || !G || G.busy || held || el.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
      held = { el, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch { /* gone already */ }
      el.classList.add('held');
      sfx('tick');
    });
    // The open card that lies nearest to the one in the hand, when it is near enough.
    function over(el) {
      const [x, y] = middle(el);
      let best = null, d = el.offsetWidth * 0.75;
      for (const b of box.children) {
        if (b === el || b.disabled) continue;
        const [u, v] = middle(b), q = Math.hypot(u - x, v - y);
        if (q < d) { d = q; best = b; }
      }
      return best;
    }
    const light = (card) => { for (const b of box.children) b.classList.toggle('lit', b === card); };
    box.addEventListener('pointermove', (e) => {
      if (!held || e.pointerId !== held.id) return;
      const dx = e.clientX - held.x, dy = e.clientY - held.y;
      if (!held.moved && Math.hypot(dx, dy) < 12) return;
      if (!held.moved) { held.moved = true; choose(null); }
      held.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
      if (G.kind === 'paren') light(over(held.el));
    });
    function letGo(e, cancelled) {
      if (!held || e.pointerId !== held.id) return;
      const { el, moved } = held;
      held = null;
      light(null);
      el.classList.remove('held');
      if (!G) return;
      if (cancelled) { back(el); return; }
      if (!moved) { tap(el); return; }
      const b = G.kind === 'paren' ? over(el) : null;
      if (b) pair(el, b); else back(el);
    }
    box.addEventListener('pointerup', (e) => letGo(e, false));
    for (const t of ['pointercancel', 'lostpointercapture']) box.addEventListener(t, (e) => letGo(e, true));
    box.addEventListener('click', (e) => { const el = e.target.closest('.sm-card'); if (el && e.detail === 0) tap(el); });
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
      document.title = 'Wat hoort bij elkaar? · Verborgen Voorwerpen';
      o.music.mood('speelgoedwinkel');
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
