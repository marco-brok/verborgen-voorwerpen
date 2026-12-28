// "Opruimen maar": the toys lie on the floor and each goes into the basket with its picture. For three- and
// four-year-olds, so: nothing has to be read, nothing can be lost, there is no clock and there are no stars, and
// what does not belong somewhere just comes back. A game of its own (see CONTRACT.md, round 5), without a setup
// screen: it opens straight into the first room. Five floors, then a party.
//
//   vv:opruim:plays = how many times all five were tidied: the floors get a little fuller with it, up to a limit

const INK = '#3b2a20';
const COLOURS = {
  rood: ['#e8503f', '#f58d7d'], blauw: ['#3f8fd6', '#8cc4f0'], geel: ['#f7c22f', '#ffe28a'], groen: ['#58ad4a', '#9bd68e'], paars: ['#9a69cf', '#c9a8ea'],
};
const NAMES = Object.keys(COLOURS);
// Every toy in a square of 100, bold and with few lines. (a) is its colour, (b) the light side of it.
const TOYS = {
  bal: (a, b) => `<circle cx="50" cy="50" r="41" fill="${a}"/><path d="M50 9c-19 22-19 60 0 82M50 9c19 22 19 60 0 82" fill="#fffaf2"/><path d="M50 9c-19 22-19 60 0 82c19-22 19-60 0-82z" fill="#fffaf2"/><path d="M22 30q6-9 14-12" fill="none" stroke="${b}" stroke-width="6"/>`,
  auto: (a, b) => `<path d="M8 66V52q0-7 8-8l12-2 9-15q3-5 9-5h16q6 0 9 5l9 15 7 2q7 2 7 9v13q0 5-5 5H13q-5 0-5-5z" fill="${a}"/><path d="M38 42l6-11h8v11zM59 42V31h5l7 11z" fill="#e3f4fc"/><path d="M15 52h12" stroke="${b}" stroke-width="5"/><circle cx="28" cy="71" r="12" fill="#4a4048"/><circle cx="73" cy="71" r="12" fill="#4a4048"/><circle cx="28" cy="71" r="4" fill="#fffaf2"/><circle cx="73" cy="71" r="4" fill="#fffaf2"/>`,
  blok: (a, b) => `<path d="M12 34L30 14h58v54L70 88H12z" fill="${a}"/><path d="M12 34L30 14h58L70 34z" fill="${b}"/><path d="M12 34h58v54M70 34l18-20" fill="none"/><path d="M41 46l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fffaf2" stroke-width="2.500"/>`,
  beer: () => `<circle cx="27" cy="22" r="12" fill="#c98b52"/><circle cx="73" cy="22" r="12" fill="#c98b52"/><ellipse cx="50" cy="72" rx="28" ry="22" fill="#c98b52"/><ellipse cx="50" cy="75" rx="15" ry="13" fill="#f1cfa4"/><ellipse cx="20" cy="67" rx="9" ry="12" fill="#c98b52" transform="rotate(25 20 67)"/><ellipse cx="80" cy="67" rx="9" ry="12" fill="#c98b52" transform="rotate(-25 80 67)"/><circle cx="50" cy="35" r="27" fill="#c98b52"/><ellipse cx="50" cy="43" rx="12" ry="9" fill="#f1cfa4"/><path d="M45 39h10l-5 5z" fill="${INK}"/><circle cx="39" cy="30" r="2.500" fill="${INK}"/><circle cx="61" cy="30" r="2.500" fill="${INK}"/>`,
  boek: (a, b) => `<path d="M16 12h62q6 0 6 6v70H22q-8 0-8-8V18z" fill="${a}"/><path d="M84 76H23q-7 0-7 6t7 6h61z" fill="#fffaf2"/><circle cx="52" cy="42" r="17" fill="${b}"/><path d="M45 40v1M59 40v1M44 47q8 8 16 0" fill="none" stroke-width="4.500"/>`,
  eend: () => `<path d="M9 55q9 5 20 0 9-4 14-7-9-9-6-22 5-16 22-16 18 1 20 18 1 9-4 16 15 9 13 25-3 21-35 21-39 0-44-35z" fill="#f7c22f"/><path d="M78 23q14 0 15 7-7 7-17 4z" fill="#ef7f2d"/><circle cx="62" cy="25" r="3" fill="${INK}"/><path d="M34 62q12 14 29 2" fill="none"/>`,
};
const WORDS = { bal: 'bal', auto: 'auto', blok: 'blok', beer: 'beer', boek: 'boek', eend: 'badeend' };
const toy = (kind, colour) => `<svg viewBox="-3 -3 106 106" aria-hidden="true"><g stroke="${INK}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round">${TOYS[kind](...COLOURS[colour])}</g></svg>`;

export const info = {
  id: 'opruim',
  title: 'Opruimen maar',
  tagline: 'Alles in de goede mand. Ook voor de kleinsten.',
  icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="${INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><circle cx="17" cy="16" r="9" fill="#e8503f"/><path d="M10 11q8 5 14 1" fill="none" stroke="#fffaf2"/><circle cx="17" cy="16" r="9" fill="none"/><path d="M27 9h13v14H27z" fill="#3f8fd6"/><path d="M5 23h38l-4 18q-1 2-3 2H12q-2 0-3-2z" fill="#e2b06a"/><path d="M8 32h32M17 24l2 18M31 24l-2 18" fill="none" stroke="#a87435"/><path d="M5 23h38l-4 18q-1 2-3 2H12q-2 0-3-2z" fill="none"/></g></svg>`,
};
export const medals = [{ id: 'opruim', name: 'Opgeruimd staat netjes', how: 'Ruim bij Opruimen maar alle vijf de kamers op.', icon: 'check' }];

export const ROUNDS = 5;
const mix = (a, R) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
// What lies on the floor in round 0 to 4. Sorting by what it is, by colour, and (the last but one) by big and small.
// { by, bins: [{ kind, colour, big }], toys: [{ kind, colour, big, bin }] }
export function floor(round, plays = 0, R = Math.random) {
  const more = Math.min(2, plays), by = ['soort', 'kleur', 'soort', 'maat', 'kleur'][round];
  const count = by === 'maat' ? 2 : round < 2 ? 2 : 3, each = (round < 2 ? 2 : count === 3 ? 2 : 3) + (round === 0 ? Math.min(1, more) : count === 3 ? Math.floor(more / 2) : Math.min(1, more));
  const kinds = mix(Object.keys(TOYS), R), colours = mix(NAMES, R), any = () => NAMES[Math.floor(R() * NAMES.length)];
  const one = kinds.find((k) => k !== 'beer' && k !== 'eend');                 // these two have a colour of their own
  const bins = Array.from({ length: count }, (_, i) => (by === 'soort' ? { kind: kinds[i], colour: colours[i], big: true } : by === 'kleur' ? { kind: null, colour: colours[i], big: true } : { kind: one, colour: colours[0], big: i === 0 }));
  const dyed = mix(['bal', 'auto', 'blok', 'boek'], R);
  const toys = bins.flatMap((b, bin) => Array.from({ length: each }, (_, i) => ({ bin, big: b.big, kind: b.kind || dyed[i % dyed.length], colour: by === 'soort' ? any() : b.colour })));
  return { by, bins, toys: mix(toys, R) };
}
export const LINES = { soort: 'Wat hoort bij elkaar?', kleur: 'Kleur bij kleur!', maat: 'Groot bij groot, klein bij klein!' };

const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

export function create(o) {
  const { before, store, sfx, buzz } = o;
  let built = null;
  const plays = () => { const n = store.get('opruim:plays', 0); return Number.isInteger(n) && n > 0 ? n : 0; };

  function build() {
    const play = document.createElement('section');
    play.id = 'opruim';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Opruimen maar');
    play.innerHTML = `
      <header class="op-top">
        <button class="glass-btn op-back" type="button" aria-label="Terug naar het menu">${ico('back')}</button>
        <div class="op-mid"><p class="op-say" role="status"></p><div class="op-dots" role="img"></div></div>
        <button class="glass-btn op-mute" type="button" aria-label="Geluid uit">${ico('sound')}</button>
      </header>
      <div class="op-room"><div class="op-bins"></div><div class="op-floor"></div></div>
      <div class="op-party" hidden>
        <canvas aria-hidden="true"></canvas>
        <div class="op-pip"></div>
        <h2>Alles is opgeruimd!</h2>
        <button class="btn primary big op-again" type="button">${ico('redo')}<span>Nog een keer</span></button>
        <button class="btn big op-done" type="button">${ico('house')}<span>Klaar</span></button>
      </div>`;
    before.before(play);
    const $ = (s) => play.querySelector(s);
    const room = $('.op-room'), binBox = $('.op-bins'), floorBox = $('.op-floor'), party = $('.op-party'), mute = $('.op-mute');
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
      binBox.innerHTML = floorBox.innerHTML = '';
      document.title = 'Verborgen Voorwerpen';
    }

    // The biggest squares that fit: n of them in w by h.
    const fit = (n, w, h) => { let best = 0; for (let c = 1; c <= n; c++) best = Math.max(best, Math.min(w / c, h / Math.ceil(n / c))); return Math.floor(best); };
    function layout() {
      if (!G) return;
      const f = floorBox.getBoundingClientRect(), b = binBox.getBoundingClientRect();
      if (!f.width || !b.width) return;
      floorBox.style.setProperty('--s', `${Math.min(170, fit(G.toys.length, f.width - 8, f.height - 8))}px`);
      binBox.style.setProperty('--b', `${Math.min(280, fit(G.bins.length, b.width - 8, 1e6), b.height * 1.15)}px`);
    }
    new ResizeObserver(layout).observe(room);

    function setRound(k) {
      G = { ...floor(k, plays()), k, left: 0 };
      G.left = G.toys.length;
      $('.op-say').textContent = LINES[G.by];
      const dots = $('.op-dots');
      dots.innerHTML = Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < k ? 'on' : i === k ? 'now' : ''}"></i>`).join('');
      dots.setAttribute('aria-label', `Kamer ${k + 1} van ${ROUNDS}`);
      room.dataset.room = k;
      binBox.innerHTML = G.bins.map((b) => {
        const name = G.by === 'soort' ? `Mand voor: ${WORDS[b.kind]}` : G.by === 'kleur' ? `Mand voor ${b.colour}` : `Mand voor ${b.big ? 'groot' : 'klein'}`;
        // A basket of one colour has that colour itself; the others are wicker with a picture on them.
        const [a, l] = G.by === 'kleur' ? COLOURS[b.colour] : ['#e2b06a', '#f3d09a'];
        return `<div class="op-bin${b.big ? '' : ' small'}" role="img" aria-label="${name}"><div class="op-in"></div>
          <svg class="op-basket" viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true"><path d="M5 14h110l-11 57q-1 6-7 6H23q-6 0-7-6z" fill="${a}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M11 31h98M14 48h92M17 64h86" stroke="${INK}" stroke-opacity=".18" stroke-width="3"/><rect x="2" y="5" width="116" height="14" rx="7" fill="${l}" stroke="${INK}" stroke-width="3.500"/></svg>
          ${G.by === 'kleur' ? '' : `<span class="op-sign">${toy(b.kind, b.colour)}</span>`}</div>`;
      }).join('');
      floorBox.innerHTML = G.toys.map((t, i) => `<button class="op-toy${t.big ? '' : ' small'}" type="button" data-i="${i}" aria-label="${WORDS[t.kind]}, ${G.by === 'maat' ? (t.big ? 'groot' : 'klein') : t.colour}" style="--r:${Math.round(Math.random() * 24 - 12)}deg;--d:${i * 60}ms"><span>${toy(t.kind, t.colour)}</span></button>`).join('');
      layout();
    }

    // ---- putting away ------------------------------------------------------------------------------
    const middle = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    function putAway(el) {
      const t = G.toys[+el.dataset.i], bin = binBox.children[t.bin], inn = bin.firstElementChild;
      if (t.away) return;
      t.away = true;
      el.disabled = true;
      el.classList.remove('held');
      el.classList.add('going');
      const [x, y] = middle(el), [u, v] = middle(bin), was = new DOMMatrix(getComputedStyle(el).transform);
      el.style.transform = `translate(${was.e + u - x}px, ${was.f + v - y - bin.offsetHeight * 0.25}px) scale(.55)`;
      sfx('pin');
      const g = G;
      later(() => {
        if (G !== g) return;
        // It stays to be seen, sticking out of the basket.
        const s = document.createElement('span');
        s.innerHTML = toy(t.kind, t.colour);
        s.style.setProperty('--r', `${Math.round(Math.random() * 40 - 20)}deg`);
        inn.append(s);
        el.style.visibility = 'hidden';
        bin.classList.remove('hop'); void bin.offsetWidth; bin.classList.add('hop');
        sfx('find');
        buzz('find');
        if (--G.left === 0) tidy();
      }, o.reduced() ? 0 : 230);
    }
    function tidy() {
      const g = G;
      $('.op-say').textContent = ['Goed zo!', 'Wat netjes!', 'Knap hoor!', 'Super!'][G.k % 4];
      for (const [i, b] of [...binBox.children].entries()) later(() => { if (G === g) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); sfx('star', i % 3); } }, 450 + i * 200);
      later(() => { if (G !== g) return; if (g.k + 1 < ROUNDS) { sfx('whoosh'); setRound(g.k + 1); } else celebrate(); }, 1900);
    }
    async function celebrate() {
      store.set('opruim:plays', plays() + 1);
      o.count?.('klaar');
      o.award(['opruim']);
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
    // Little hands: several fingers on the glass is normal, only the first one that takes a toy counts. Letting go anywhere
    // near a basket is good enough.
    floorBox.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.op-toy');
      if (!el || !G || held || el.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
      held = { el, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch { /* gone already */ }
      el.classList.add('held');
      sfx('tick');
    });
    // The basket under the toy, or the nearest one when it is let go close by.
    function over(el) {
      const [x, y] = middle(el);
      let best = null, d = Infinity;
      for (const b of binBox.children) {
        const r = b.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), q = Math.hypot(dx, dy);
        if (q < d) { d = q; best = b; }
      }
      return d < Math.max(24, el.offsetWidth * 0.45) ? best : null;
    }
    const light = (bin) => { for (const b of binBox.children) b.classList.toggle('lit', b === bin); };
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
      if ([...binBox.children].indexOf(bin) === G.toys[+el.dataset.i].bin) { putAway(el); return; }
      // Not that one: the basket shakes its head and the toy goes back.
      sfx('clunk');
      bin.classList.remove('no'); void bin.offsetWidth; bin.classList.add('no');
      back(el);
    }
    floorBox.addEventListener('pointerup', (e) => letGo(e, false));
    for (const t of ['pointercancel', 'lostpointercapture']) floorBox.addEventListener(t, (e) => letGo(e, true));
    // Only tapped: the toy wiggles, and so does the basket it belongs to. That is all the help there is, and it is free.
    function wiggle(el) {
      const bin = binBox.children[G.toys[+el.dataset.i].bin];
      for (const n of [el, bin]) { n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); }
    }
    // With a keyboard or a switch there is no dragging: then it goes by itself.
    floorBox.addEventListener('click', (e) => { const el = e.target.closest('.op-toy'); if (el && G && e.detail === 0) putAway(el); });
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
      document.title = 'Opruimen maar · Verborgen Voorwerpen';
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
