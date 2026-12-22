// Locks: a small puzzle in a dialog over the current screen (CONTRACT.md "Locks").
//
//   openLock({ mount, title, question, hint, type, answer, items, sfx, buzz, reduced })
//     → Promise<{ solved, hints, tries }>
//
//   type 'cijfers'   combination wheels on a chest     answer '0725' (2–5 digits)
//   type 'klok'      the hands of an old clock         answer '3:20' (12-hour, steps of 5 minutes)
//   type 'volgorde'  picture tiles in the right order  answer ['ster', …], items [{ id, label, svg }]
//
// `tries` counts the attempts (the one that opened it included), `hints` is 0, 1 (hint read) or
// 2 (also "Laat maar zien"). A closed lock remembers what was set, per title + answer, until the
// page is left. `sfx(name)` and `buzz(kind)` are the engine's; `reduced` is a boolean or a
// function. All text goes in through textContent; items[].svg is our own data, inserted as is.

const memory = new Map();   // lock key → { value, tries, wrong, hinted, since }
let current = null;         // the dialog on screen: { close }

const WRONG = [
  'Nog niet. Kijk gerust nog eens goed.',
  'Het klemt nog. Niks aan de hand.',
  'Bijna, of toch niet. Probeer het nog eens.',
  'Geen klik. Rustig nog een keer proberen.',
];

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
const button = (cls, text, label) => {
  const b = el('button', cls);
  b.type = 'button';
  if (text != null) b.textContent = text;
  if (label) b.setAttribute('aria-label', label);
  return b;
};
const chevron = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Buttons act as the finger lifts. A tap right after a flick is swallowed by the browser as
// "stop the fling" (no click ever comes), and it has to count. The click is still there for the
// keyboard and screen readers; `last` (one per dialog) keeps a tap from acting twice, also when
// the layout moved under the finger and the click lands on a neighbour.
function press(b, fn, last) {
  let id = null;
  b.addEventListener('pointerdown', (e) => { if (e.button <= 0) id = e.pointerId; });
  b.addEventListener('pointercancel', () => { id = null; });
  b.addEventListener('pointerup', (e) => {
    if (e.pointerId !== id) return;
    id = null;
    const r = b.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    last.at = performance.now();
    fn();
  });
  b.addEventListener('click', (e) => { if (e.detail === 0 || performance.now() - last.at > 700) fn(); });
}

// ---- art --------------------------------------------------------------------------------------

const rivet = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#f7dc8c" stroke="#8a5f17" stroke-width="1.4"/>`;

// The domed lid of the chest (cijfers) and of the box (volgorde).
function lidArt([top, mid, low, line]) {
  const band = (x) => `<path d="M${x} 8h20v64h-20z" fill="url(#lk-brass)" stroke="#8a5f17" stroke-width="2"/>${rivet(x + 10, 20)}${rivet(x + 10, 46)}`;
  return `<svg viewBox="0 0 320 84" aria-hidden="true">
    <defs>
      <linearGradient id="lk-lidwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>
      <linearGradient id="lk-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9842a"/><stop offset=".4" stop-color="#ffe59b"/><stop offset=".7" stop-color="#e0ae45"/><stop offset="1" stop-color="#a87420"/></linearGradient>
    </defs>
    <path d="M6 82V46Q6 6 70 6H250Q314 6 314 46V82Z" fill="url(#lk-lidwood)" stroke="${line}" stroke-width="3"/>
    <path d="M10 33Q90 27 160 31T310 32M7 56Q100 60 180 55T313 57" fill="none" stroke="${line}" stroke-width="2" opacity=".55"/>
    <path d="M24 22Q60 12 120 14M190 45q30 4 70 0M84 70q40-4 66 1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".16"/>
    ${band(44)}${band(256)}
    <rect x="3" y="70" width="314" height="13" rx="4" fill="url(#lk-brass)" stroke="#8a5f17" stroke-width="2"/>
    ${[16, 90, 230, 304].map((x) => rivet(x, 76.5)).join('')}
  </svg>`;
}
const CHEST = ['#c4834c', '#98582e', '#743f20', '#4a2712'];
const JEWELBOX = ['#5f9a8a', '#3d7467', '#2b574e', '#17352f'];

// Coins and light under the lid, seen only once it is open.
const INSIDE = `<svg viewBox="0 0 320 50" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${[[88, 40], [108, 33], [130, 42], [152, 30], [172, 41], [194, 34], [214, 43], [234, 38], [142, 45], [184, 47]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="#ffd45c" stroke="#a9741a" stroke-width="2"/><ellipse cx="${x}" cy="${y - 1}" rx="8" ry="3.6" fill="none" stroke="#c99326" stroke-width="1.5"/>`).join('')}
</svg>`;

function dialArt() {
  const P = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 100 - r * Math.cos(deg * Math.PI / 180)].map((v) => v.toFixed(2));
  let ticks = '', nums = '';
  for (let m = 0; m < 60; m += 1) {
    const big = m % 5 === 0;
    ticks += `<path d="M${P(m * 6, 87)}L${P(m * 6, big ? 80 : 84)}" stroke="#4a3322" stroke-width="${big ? 2.4 : .9}" stroke-linecap="round"/>`;
  }
  for (let h = 1; h <= 12; h++) {
    const [x, y] = P(h * 30, 67);
    nums += `<text x="${x}" y="${y}" dy=".35em">${h}</text>`;
  }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <defs>
      <linearGradient id="lk-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffeaa6"/><stop offset=".35" stop-color="#d9a63c"/><stop offset=".65" stop-color="#9c6c1c"/><stop offset="1" stop-color="#f1cc68"/></linearGradient>
      <radialGradient id="lk-face" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#fffaea"/><stop offset=".75" stop-color="#f7e8c6"/><stop offset="1" stop-color="#e7cf9f"/></radialGradient>
    </defs>
    <circle cx="100" cy="100" r="99" fill="url(#lk-rim)"/>
    <circle cx="100" cy="100" r="92" fill="#8a5f17"/>
    <circle cx="100" cy="100" r="90" fill="url(#lk-face)"/>
    <circle cx="100" cy="100" r="54" fill="none" stroke="#b9945a" stroke-width=".8" opacity=".7"/>
    <path d="M100 118c-9 6-18 6-22 2 6 0 10-3 12-6 3 4 7 4 10 4s7 0 10-4c2 3 6 6 12 6-4 4-13 4-22-2z" fill="#c2a064" opacity=".55"/>
    ${ticks}
    <g font-family="Georgia, 'Times New Roman', serif" font-size="17" font-weight="700" fill="#3b2616" text-anchor="middle">${nums}</g>
  </svg>`;
}
// Two different shapes, not two colours: a short broad hand with a ring, and a long slim one.
const HOUR_HAND = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M96.5 112L95 76 89 70 100 46 111 70 105 76 103.5 112Z" fill="#33211a" stroke="#f3dfae" stroke-width="1.2" stroke-linejoin="round"/><circle cx="100" cy="68" r="4.2" fill="#f7e8c6"/></svg>`;
const MINUTE_HAND = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M97.500 120L98 40 100 15 102 40 102.500 120Z" fill="#7a2f1d" stroke="#f3dfae" stroke-width="1" stroke-linejoin="round"/><circle cx="100" cy="118" r="6" fill="#7a2f1d"/></svg>`;
const PIN = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="7.5" fill="#d9a63c" stroke="#6d4a10" stroke-width="2"/><circle cx="98" cy="98" r="2.2" fill="#fff2c2"/></svg>`;
const KEY = `<svg viewBox="0 0 60 24" aria-hidden="true"><g fill="none" stroke="#ffd45c" stroke-width="4.500" stroke-linecap="round"><circle cx="12" cy="12" r="7.500"/><path d="M20 12h32M44 12v7M52 12v9"/></g></svg>`;

// ---- the three puzzles ------------------------------------------------------------------------
// Each returns { node, focus, check(), reveal(wait), key(event) → handled }. They keep what the
// player set in mem.value, so it survives closing.

function wheels(ctx) {
  const { mem, answer, say } = ctx;
  const n = answer.length;
  if (!Array.isArray(mem.value) || mem.value.length !== n) mem.value = Array(n).fill(0);
  const ROW = 34, mod = (v) => ((v % 10) + 10) % 10;

  const node = el('div', 'lk-chest');
  node.innerHTML = `
    <div class="lk-top"><div class="lk-inside">${INSIDE}</div><div class="lk-lid">${lidArt(CHEST)}</div></div>
    <div class="lk-front"><div class="lk-hasp" aria-hidden="true"><i></i></div><div class="lk-plate" role="group" aria-label="Cijferslot"></div></div>`;
  const plate = node.querySelector('.lk-plate');

  const list = mem.value.map((_, i) => {
    const col = el('div', 'lk-col');
    const up = button('lk-step', null, `Cijfer ${i + 1} omhoog`);
    const down = button('lk-step', null, `Cijfer ${i + 1} omlaag`);
    up.innerHTML = chevron('M5 15l7-7 7 7');
    down.innerHTML = chevron('M5 9l7 7 7-7');
    up.tabIndex = down.tabIndex = -1;   // the wheel itself takes the arrow keys
    const drum = el('div', 'lk-wheel', `<div class="lk-strip" aria-hidden="true">${[-2, -1, 0, 1, 2].map((k) => `<span style="top:${28 + k * ROW}px"></span>`).join('')}</div>`);
    drum.tabIndex = 0;
    drum.setAttribute('role', 'spinbutton');
    drum.setAttribute('aria-label', `Cijfer ${i + 1} van ${n}`);
    drum.setAttribute('aria-valuemin', '0');
    drum.setAttribute('aria-valuemax', '9');
    col.append(up, drum, down);
    plate.append(col);
    const w = { drum, strip: drum.firstChild };
    press(up, () => turn(i, 1), ctx.last);
    press(down, () => turn(i, -1), ctx.last);
    // Without a click listener of its own, a tap near the edge is handed to the button beside it.
    drum.addEventListener('click', () => {});
    drag(w, i);
    return w;
  });

  function paint(i) {
    const v = mem.value[i], w = list[i];
    [...w.strip.children].forEach((s, k) => { s.textContent = mod(v + k - 2); });
    w.drum.setAttribute('aria-valuenow', v);
  }
  // Put the strip `from` px off its rest and let it roll home.
  function settle(w, from) {
    const s = w.strip;
    s.style.transition = 'none';
    s.style.transform = `translateY(${from}px)`;
    void s.offsetHeight;
    s.style.transition = '';
    s.style.transform = '';
  }
  function set(i, v, dir, quiet) {
    if (ctx.locked()) return;
    mem.value[i] = mod(v);
    paint(i);
    if (dir) settle(list[i], dir * ROW);
    if (!quiet) { ctx.sfx('tick'); say(''); }
  }
  const turn = (i, d) => set(i, mem.value[i] + d, d);

  function drag(w, i) {
    let id = null, y0 = 0, last = 0, moved = false, stepped = false;
    const d = w.drum;
    d.addEventListener('pointerdown', (e) => {
      if (id != null || e.button > 0 || ctx.locked()) return;
      id = e.pointerId; y0 = last = e.clientY; moved = stepped = false;
      try { d.setPointerCapture(id); } catch { /* gone already */ }
      w.strip.style.transition = 'none';
    });
    d.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      if (Math.abs(e.clientY - y0) > 6) moved = true;
      let off = e.clientY - last;
      while (Math.abs(off) >= ROW * 0.75) {   // dragging up rolls to the next digit
        const s = off < 0 ? 1 : -1;
        set(i, mem.value[i] + s, 0);
        last -= s * ROW; off = e.clientY - last; stepped = true;
      }
      w.strip.style.transform = `translateY(${off}px)`;
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      const off = e.clientY - last, dy = e.clientY - y0;
      w.strip.style.transition = '';
      if (e.type === 'pointerup' && !stepped && !moved) {
        const at = e.clientY - d.getBoundingClientRect().top, h = d.clientHeight;
        w.strip.style.transform = '';
        if (at < h / 3) turn(i, -1); else if (at > (h * 2) / 3) turn(i, 1);
      } else if (e.type === 'pointerup' && !stepped && Math.abs(dy) > 8) {
        const s = dy < 0 ? 1 : -1;   // a short flick is one step
        set(i, mem.value[i] + s, 0);
        settle(w, off + s * ROW);
      } else w.strip.style.transform = '';
    };
    d.addEventListener('pointerup', end);
    d.addEventListener('pointercancel', end);
  }

  list.forEach((_, i) => paint(i));
  return {
    node,
    focus: list[0].drum,
    check: () => mem.value.join('') === answer,
    async reveal(wait) {
      for (let i = 0; i < n; i++) {
        const want = +answer[i];
        while (mem.value[i] !== want) {
          const d = mod(want - mem.value[i]) <= 5 ? 1 : -1;
          mem.value[i] = mod(mem.value[i] + d);
          paint(i); settle(list[i], d * ROW); ctx.sfx('tick');
          await wait(110);
        }
      }
    },
    key(e) {
      const i = list.findIndex((w) => w.drum === e.target);
      if (i < 0) return false;
      const k = e.key;
      if (k === 'ArrowUp' || k === 'PageUp') turn(i, 1);
      else if (k === 'ArrowDown' || k === 'PageDown') turn(i, -1);
      else if (k === 'Home') set(i, 0, -1);
      else if (k === 'End') set(i, 9, 1);
      else if (k === 'ArrowLeft') list[Math.max(0, i - 1)].drum.focus();
      else if (k === 'ArrowRight') list[Math.min(n - 1, i + 1)].drum.focus();
      else if (/^\d$/.test(k)) { set(i, +k, 1); list[Math.min(n - 1, i + 1)].drum.focus(); }
      else if (k === 'Enter') ctx.attempt();
      else return false;
      return true;
    },
  };
}

function clock(ctx) {
  const { mem, answer, say } = ctx;
  const [h, m] = answer.split(':').map(Number);
  const goal = (h % 12) * 60 + m;
  // Minutes past twelve, 0…715. It stopped at ten past ten, where both hands are easy to take.
  if (!Number.isInteger(mem.value)) mem.value = goal === 610 ? 110 : 610;
  const mod = (v, m) => ((v % m) + m) % m;

  const node = el('div', 'lk-clock');
  node.innerHTML = `
    <div class="lk-case">
      <div class="lk-dial" tabindex="0" role="group" aria-label="Klok. Pijltje links en rechts: minuten. Pijltje omhoog en omlaag: uren.">
        ${dialArt()}<div class="lk-hand lk-h">${HOUR_HAND}</div><div class="lk-hand lk-m">${MINUTE_HAND}</div><div class="lk-pin">${PIN}</div>
      </div>
      <div class="lk-drawer" aria-hidden="true"><div class="lk-hole">${KEY}</div><div class="lk-front-d"><i></i></div></div>
    </div>
    <div class="lk-turns"></div>
    <p class="lk-sr" aria-live="polite"></p>`;
  const dial = node.querySelector('.lk-dial'), hHand = node.querySelector('.lk-h'), mHand = node.querySelector('.lk-m');
  const spoken = node.querySelector('.lk-sr'), turns = node.querySelector('.lk-turns');
  const angle = { h: null, m: null };

  // Turn a hand the short way round, so passing twelve never spins it backwards.
  function rotate(hand, which, to) {
    angle[which] = angle[which] == null ? to : angle[which] + mod(to - angle[which] + 180, 360) - 180;
    hand.style.transform = `rotate(${angle[which]}deg)`;
  }
  function paint(speak) {
    const t = mem.value, h = Math.floor(t / 60) || 12, m = t % 60;
    rotate(hHand, 'h', t / 2);
    rotate(mHand, 'm', m * 6);
    if (speak) spoken.textContent = `De wijzers staan op ${h}:${String(m).padStart(2, '0')}.`;
  }
  function set(t) {
    t = mod(t, 720);
    if (ctx.locked() || t === mem.value) return;
    mem.value = t;
    paint(true);
    ctx.sfx('tick');
    say('');
  }

  for (const [text, label, d, sign] of [['uur', 'Een uur terug', -60, '−'], ['uur', 'Een uur vooruit', 60, '+'], ['min', 'Vijf minuten terug', -5, '−'], ['min', 'Vijf minuten vooruit', 5, '+']]) {
    const b = button('lk-turn', null, label);
    b.innerHTML = `<b aria-hidden="true">${sign}</b><span aria-hidden="true">${text}</span>`;
    press(b, () => set(mem.value + d), ctx.last);
    turns.append(b);
  }

  let id = null, hand = 'm';
  dial.addEventListener('click', () => {});   // keeps a tap at the rim from going to a button
  const polar = (e) => {
    const r = dial.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    return { deg: mod(Math.atan2(x, -y) * 180 / Math.PI, 360), dist: Math.hypot(x, y), x, y, R: r.width / 2 };
  };
  // Distance from the finger to a hand, as a line from the middle.
  const near = (p, deg, len) => {
    const ux = Math.sin(deg * Math.PI / 180), uy = -Math.cos(deg * Math.PI / 180);
    const k = Math.max(0.2 * p.R, Math.min(len * p.R, p.x * ux + p.y * uy));
    return Math.hypot(p.x - ux * k, p.y - uy * k);
  };
  function follow(e) {
    const p = polar(e);
    if (p.dist < 10) return;
    const t = mem.value, m = t % 60;
    if (hand === 'm') {
      // Past twelve the hour goes on (or back), as on a real clock.
      const want = mod(Math.round(p.deg / 30) * 5, 60);
      set(t + mod(want - m + 30, 60) - 30);
    } else {
      set(mod(Math.round((p.deg - m / 2) / 30), 12) * 60 + m);
    }
  }
  dial.addEventListener('pointerdown', (e) => {
    if (id != null || e.button > 0 || ctx.locked()) return;
    e.preventDefault();
    id = e.pointerId;
    try { dial.setPointerCapture(id); } catch { /* gone already */ }
    dial.focus({ preventScroll: true, focusVisible: false });
    const p = polar(e), t = mem.value;
    const dh = near(p, t / 2, 0.55), dm = near(p, (t % 60) * 6, 0.85);
    hand = Math.min(dh, dm) < 24 && Math.abs(dh - dm) > 6 ? (dh < dm ? 'h' : 'm') : (p.dist < p.R * 0.55 ? 'h' : 'm');
    node.classList.add('dragging');
    follow(e);
  });
  dial.addEventListener('pointermove', (e) => { if (e.pointerId === id) follow(e); });
  const end = (e) => { if (e.pointerId === id) { id = null; node.classList.remove('dragging'); } };
  dial.addEventListener('pointerup', end);
  dial.addEventListener('pointercancel', end);

  paint(false);
  spoken.textContent = `De wijzers staan op ${Math.floor(mem.value / 60) || 12}:${String(mem.value % 60).padStart(2, '0')}.`;
  return {
    node,
    focus: dial,
    check: () => mem.value === goal,
    async reveal(wait) {
      node.classList.add('slow');
      mem.value = goal;
      paint(true);
      ctx.sfx('whoosh');
      await wait(900);
    },
    key(e) {
      if (e.target !== dial) return false;
      const d = { ArrowRight: 5, ArrowLeft: -5, ArrowUp: 60, ArrowDown: -60, PageUp: 60, PageDown: -60 }[e.key];
      if (d) set(mem.value + d);
      else if (e.key === 'Enter') ctx.attempt();
      else return false;
      return true;
    },
  };
}

function order(ctx) {
  const { mem, answer, items, say } = ctx;
  const n = answer.length;
  const byId = new Map(items.map((it) => [it.id, it]));
  const repeats = new Set(answer).size < n;   // then a tile can be laid more than once
  if (!Array.isArray(mem.value) || mem.value.length !== n) mem.value = Array(n).fill(null);
  const art = (it) => `<svg viewBox="0 0 100 100" aria-hidden="true">${it.svg}</svg>`;

  const node = el('div', 'lk-box');
  node.innerHTML = `
    <div class="lk-top"><div class="lk-inside">${INSIDE}</div><div class="lk-lid">${lidArt(JEWELBOX)}</div></div>
    <div class="lk-front">
      <div class="lk-slots" role="group" aria-label="Jouw volgorde"></div>
      <div class="lk-tiles" role="group" aria-label="Plaatjes"></div>
      <p class="lk-sr" aria-live="polite"></p>
    </div>`;
  const slotBox = node.querySelector('.lk-slots'), tileBox = node.querySelector('.lk-tiles'), spoken = node.querySelector('.lk-sr');
  slotBox.style.setProperty('--n', n);
  tileBox.style.setProperty('--cols', items.length <= 4 ? items.length : Math.ceil(items.length / 2));

  const slots = mem.value.map((_, i) => {
    const b = button('lk-slot');
    press(b, () => take(i), ctx.last);
    slotBox.append(b);
    return b;
  });
  const tiles = items.map((it) => {
    const b = button('lk-tile', null, it.label);
    b.innerHTML = `${art(it)}<span></span>`;
    b.querySelector('span').textContent = it.label;
    press(b, () => tap(it.id), ctx.last);
    tileBox.append(b);
    return b;
  });

  function paint(fresh = -1) {
    slots.forEach((b, i) => {
      const it = byId.get(mem.value[i]);
      if (!it) mem.value[i] = null;
      b.className = `lk-slot${it ? ' full' : ''}${i === fresh ? ' fresh' : ''}`;
      b.innerHTML = it ? art(it) : `<span aria-hidden="true">${i + 1}</span>`;
      b.setAttribute('aria-label', it ? `Plek ${i + 1}: ${it.label}. Tik om terug te leggen.` : `Plek ${i + 1}: leeg`);
      b.setAttribute('aria-disabled', String(!it));
    });
    tiles.forEach((b, i) => {
      const used = !repeats && mem.value.includes(items[i].id);
      b.classList.toggle('used', used);
      b.setAttribute('aria-pressed', String(used));
    });
  }
  function take(i) {
    if (ctx.locked() || mem.value[i] == null) return;
    const it = byId.get(mem.value[i]);
    mem.value[i] = null;
    paint();
    ctx.sfx('click');
    say('');
    spoken.textContent = `${it.label} teruggelegd.`;
  }
  function tap(id) {
    if (ctx.locked()) return;
    const at = mem.value.indexOf(id);
    if (!repeats && at >= 0) { take(at); return; }
    const free = mem.value.indexOf(null);
    if (free < 0) { say('Alle plekken zijn vol. Tik er eentje terug.'); return; }
    mem.value[free] = id;
    paint(free);
    ctx.sfx('click');
    say('');
    spoken.textContent = `${byId.get(id).label} op plek ${free + 1}.`;
    if (!mem.value.includes(null)) ctx.attempt();   // the last one: see at once whether it fits
  }

  paint();
  return {
    node,
    focus: tiles[0],
    check: () => mem.value.every((id, i) => id === answer[i]),
    async reveal(wait) {
      mem.value.fill(null);
      paint();
      await wait(250);
      for (let i = 0; i < n; i++) {
        mem.value[i] = answer[i];
        paint(i);
        ctx.sfx('click');
        await wait(330);
      }
    },
    key(e) {
      const all = slots.includes(e.target) ? slots : tiles.includes(e.target) ? tiles : null;
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!all || !d) return false;
      all[(all.indexOf(e.target) + d + all.length) % all.length].focus();
      return true;
    },
  };
}

const TYPES = { cijfers: wheels, klok: clock, volgorde: order };

function valid(type, answer, items) {
  if (type === 'cijfers') return typeof answer === 'string' && /^\d{2,5}$/.test(answer);
  if (type === 'klok') return typeof answer === 'string' && /^(0?[1-9]|1[0-2]):[0-5][05]$/.test(answer);
  return type === 'volgorde' && Array.isArray(answer) && answer.length > 0 && Array.isArray(items)
    && answer.every((id) => items.some((it) => it?.id === id));
}

// ---- the dialog -------------------------------------------------------------------------------

export function openLock({ mount, title = '', question = '', hint = '', type, answer, items = [], sfx, buzz, reduced } = {}) {
  if (!valid(type, answer, items)) return Promise.reject(new Error(`openLock: bad ${type} lock`));
  current?.close();

  const key = JSON.stringify([type, title, answer]);
  const mem = memory.get(key) || { value: null, tries: 0, wrong: 0, hinted: false, since: 0 };
  memory.set(key, mem);
  const calm = !!(typeof reduced === 'function' ? reduced() : reduced) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opener = document.activeElement;

  return new Promise((resolve) => {
    const root = el('div', `lk lk-${type}${calm ? ' calm' : ''}`);
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'lk-title');
    root.setAttribute('aria-describedby', 'lk-q');
    root.innerHTML = `
      <div class="lk-card" tabindex="-1">
        <div class="lk-text">
          <h2 id="lk-title"></h2>
          <p id="lk-q"></p>
          <p class="lk-hint" hidden><b>Hint:</b> <span></span></p>
          <p class="lk-msg" role="status"></p>
          <div class="lk-help"></div>
        </div>
        <div class="lk-object"><div class="lk-glow" aria-hidden="true"></div><div class="lk-thing"></div><div class="lk-sparks" aria-hidden="true"></div></div>
        <div class="lk-actions"></div>
      </div>`;
    const q = (s) => root.querySelector(s);
    q('#lk-title').textContent = title;
    q('#lk-q').textContent = question;
    q('.lk-hint span').textContent = hint;

    let busy = false, opened = false, done = false;
    const timers = new Set();
    const wait = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, calm ? Math.min(ms, 120) : ms); timers.add(t); });
    const sound = (name) => { try { sfx?.(name); } catch { /* sound must never break the lock */ } };
    const shiver = (kind) => { try { buzz?.(kind); } catch { /* not allowed */ } };
    const say = (text) => { q('.lk-msg').textContent = text; };

    const last = { at: -1e9 };
    const ctx = { mem, answer, items, say, last, sfx: sound, locked: () => busy || done, attempt: () => attempt() };
    const puzzle = TYPES[type](ctx);
    q('.lk-thing').append(puzzle.node);

    const hintBtn = button('btn lk-ask', 'Wil je een hint?');
    const showBtn = button('btn lk-ask', 'Laat maar zien');
    q('.lk-help').append(hintBtn, showBtn);
    const leave = button('btn lk-leave', 'Eerst rondkijken');
    q('.lk-actions').append(leave);
    let openBtn = null;
    if (type !== 'volgorde') {
      openBtn = button('btn primary big lk-open', 'Open');
      press(openBtn, () => attempt(), last);
      q('.lk-actions').append(openBtn);
    }

    function paintHelp() {
      q('.lk-hint').hidden = !(mem.hinted && hint);
      hintBtn.hidden = !hint || mem.hinted || mem.wrong < 2 || opened;
      // Without a hint to give, the answer is offered after as many tries as it would have taken.
      const due = hint ? mem.hinted && mem.wrong >= mem.since + 3 : mem.wrong >= 5;
      showBtn.hidden = !due || opened;
    }
    press(hintBtn, () => {
      if (busy || mem.hinted) return;
      mem.hinted = true;
      mem.since = mem.wrong;
      sound('click');
      say('');
      paintHelp();
      puzzle.focus.focus({ preventScroll: true });
    }, last);
    press(showBtn, async () => {
      if (busy) return;
      mem.revealed = true;
      busy = true;
      opened = true;   // from here on it counts as open, also when closed before the end
      root.classList.add('busy');
      paintHelp();
      root.querySelector('.lk-card').focus({ preventScroll: true });
      say('Kijk maar mee.');
      await puzzle.reveal(wait);
      if (!done) unlock();
    }, last);

    function attempt() {
      if (busy || done) return;
      mem.tries++;
      if (puzzle.check()) { opened = true; unlock(); return; }
      mem.wrong++;
      sound('lock');
      shiver('miss');
      say(WRONG[(mem.wrong - 1) % WRONG.length]);
      const t = q('.lk-thing');
      t.classList.remove('shake');
      void t.offsetWidth;
      t.classList.add('shake');
      paintHelp();
    }

    async function unlock() {
      busy = true;
      root.classList.add('busy', 'solved');
      paintHelp();
      const sparks = q('.lk-sparks');
      sparks.innerHTML = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, r = i % 2 ? 130 : 95;
        return `<i style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r * 0.75)}px;--d:${(i % 4) * 60}ms"></i>`;
      }).join('');
      say('Klik! Het is open.');
      sound('win');
      shiver('win');
      root.querySelector('.lk-card').focus({ preventScroll: true });
      await wait(calm ? 700 : 1500);
      close();
    }

    // ---- everything behind is inert, and put back exactly as it was -----------------------------
    const host = mount || document.querySelector('#app') || document.body;
    host.append(root);
    const inert = [];
    for (let n = root; n && n !== document.body; n = n.parentElement) {
      for (const s of n.parentElement?.children || []) {
        if (s === n || s.tagName === 'SCRIPT' || s.tagName === 'STYLE') continue;
        inert.push([s, s.inert]);
        s.inert = true;
      }
    }

    function onKey(e) {
      // Nothing behind the dialog may react to a key (game.js listens on window).
      e.stopImmediatePropagation();
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        const all = [...root.querySelectorAll('button, [tabindex="0"]')].filter((b) => b.tabIndex >= 0 && !b.disabled && b.getClientRects().length);
        if (!all.length) return;
        const i = all.indexOf(document.activeElement);
        e.preventDefault();
        all[i < 0 ? (e.shiftKey ? all.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
        return;
      }
      if (e.repeat && e.key === 'Enter') { e.preventDefault(); return; }
      if (puzzle.key(e)) e.preventDefault();
    }
    window.addEventListener('keydown', onKey, true);

    function close() {
      if (done) return;
      done = true;
      window.removeEventListener('keydown', onKey, true);
      for (const t of timers) clearTimeout(t);
      root.remove();
      for (const [s, was] of inert) s.inert = was;
      if (current === handle) current = null;
      if (opened) memory.delete(key);
      if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
      resolve({ solved: opened, hints: (mem.hinted ? 1 : 0) + (mem.revealed ? 1 : 0), tries: mem.tries });
    }
    const handle = { close };
    current = handle;
    // On click only: removed on pointerup, the click of the same tap could land behind the dialog.
    leave.addEventListener('click', (e) => {
      if (e.detail && performance.now() - last.at < 300) return;   // a neighbour's tap
      sound('click');
      close();
    });

    paintHelp();
    puzzle.focus.focus({ preventScroll: true });
  });
}
