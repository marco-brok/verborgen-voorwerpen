// Using what you found, and the lock at the end of a chapter (CONTRACT.md "The second story").
//
// A chapter may say: this target, once found, is USED at that place, and only then these other
// targets come into the room. This module owns the bag the item waits in, holding it (a tap) or
// dragging it to the place, what happens there, and the lock before the outro. js/game.js asks it a
// few questions per tap; in a round without `uses` they all answer "nothing to do with me".
//
// Targets still to come are really not in the room: hide() takes their nodes out of the live scene (a
// comment keeps the place, and with it the drawing order) and js/cover.js keeps them out of the bitmap.
//
// Nothing here ever costs the player anything: a wrong place is a shake of the item, no miss.

const NS = 'http://www.w3.org/2000/svg';
const PLACE_PX = 24;       // a place is never smaller than this many screen px around its middle
const DRAG_PX = 8;         // the item leaves the bag after this much
const LIFT = 48;           // px a dragged item floats above the finger, so it can be seen
const PAN_ZONE = 52, PAN_SPEED = 520;   // dragging near an edge moves the view: px from it, px/s
const DEAF_MS = 450;       // the second half of a double tap on the place does nothing
const FLY_MS = 420, TURN_MS = 260;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const arr = (v) => (Array.isArray(v) ? v : []);
const ICONS = '<symbol id="i-bag" viewBox="0 0 24 24"><path d="M7 9C7 3.4 17 3.4 17 9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 8.2h16a1 1 0 0 1 1 1v9.3a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5V9.2a1 1 0 0 1 1-1z" fill="currentColor"/><path d="M3.4 9.4c1 4 4.2 5.4 8.6 5.4s7.6-1.4 8.6-5.4" fill="none" stroke="#fff6e4" stroke-width="1.7"/><rect x="10.2" y="12.6" width="3.6" height="4.6" rx="1" fill="#fff6e4"/></symbol>';

export function createUses(o) {
  const { play, hud, frame, fxDom, list, listItem, svg, cover, vp, night, store, reduced, live, sfx, buzz, toast, tapPip } = o;
  document.querySelector('.sprite').insertAdjacentHTML('beforeend', ICONS);

  const bag = document.createElement('div');
  bag.className = 'bag';
  bag.hidden = true;
  bag.setAttribute('role', 'group');
  bag.setAttribute('aria-label', 'Je tas');
  bag.innerHTML = '<div class="bag-slots"></div><p class="bag-say" role="status"></p>';
  const slots = bag.firstElementChild, bubble = bag.lastElementChild;
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'btn primary big lock-back';
  back.hidden = true;
  back.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-lock"/></svg><span>Terug naar het slot</span>';
  hud.prepend(bag);
  hud.append(back);
  const ghost = document.createElement('div');   // the item under the finger or beside the mouse
  ghost.className = 'use-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  play.append(ghost);

  let S = null;            // the round: { uses, later, nodes, byId, bag, hand, wrong, tiles }
  let round = 0;
  let count = 0;
  let deaf = null;         // { x, y, until }
  let D = null;            // a pointer that went down on an item in the bag
  let looking = false;     // everything found, the lock is waiting, the player looks at the room again
  let leave = null;        // ends the waiting above

  const nameOf = (id) => { const n = S.byId.get(id).name; return n.charAt(0).toLowerCase() + n.slice(1); };
  const open = () => S.uses.filter((u) => !u.done);
  const inFrame = (p) => { const r = frame.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; };
  const toScreen = (at) => { const v = vp.view, r = frame.getBoundingClientRect(); return { x: r.left + (at.x - v.x) / v.w * r.width, y: r.top + (at.y - v.y) / v.h * r.height }; };
  const middle = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  // The still unused place under a screen point, the nearest if there are more. Where exactly is kept
  // in `hit`: of ten drawers that look the same (`also`) the one that was tapped opens.
  function placeAt(p, uses = open()) {
    const q = vp.toScene(p.x, p.y), min = PLACE_PX * vp.unitsPerPx();
    let best = null, bestD = Infinity;
    for (const u of uses) for (const at of [u.at, ...u.also]) {
      const d = Math.hypot(q.x - at.x, q.y - at.y);
      if (d <= Math.max(at.r, min) && d < bestD) { best = u; bestD = d; u.hit = at; }
    }
    return best;
  }
  const mine = () => open().filter((u) => u.item === S.hand);

  // ---- the round ------------------------------------------------------------------------------
  // Uses that can never happen (a slip in the story) are left out, and what they hide is simply there.
  function plan(ch, byId) {
    const targets = new Set(ch.targets);
    const good = (at) => Number.isFinite(at?.x) && Number.isFinite(at?.y), spot = (at) => ({ x: at.x, y: at.y, r: +at.r || 40 });
    const all = arr(ch.uses).filter((u) => targets.has(u?.item) && good(u.at))
      .map((u) => ({ ...u, at: spot(u.at), also: arr(u.also).filter(good).map(spot), reveals: arr(u.reveals).filter((id) => targets.has(id) && id !== u.item), done: false }));
    const later = new Set(all.flatMap((u) => u.reveals)), have = new Set([...targets].filter((id) => !later.has(id)));
    const ok = new Set();
    for (let more = true; more;) {
      more = false;
      for (const u of all) if (!ok.has(u) && have.has(u.item)) { ok.add(u); u.reveals.forEach((id) => have.add(id)); more = true; }
    }
    if (have.size < targets.size) console.warn('[uses] unreachable', [...targets].filter((id) => !have.has(id)));
    return { uses: all.filter((u) => ok.has(u)), later: new Set([...later].filter((id) => have.has(id))), byId };
  }
  function stop() {
    round++;
    S = null; deaf = null; D = null; count = 0;
    looking = false;
    leave?.();
    ghost.className = 'use-ghost';
    for (const n of document.querySelectorAll('.use-fly')) n.remove();
    clearTimeout(sayT);
    bubble.classList.remove('show');
    slots.replaceChildren();
    bag.hidden = true; back.hidden = true;
    hud.classList.remove('with-bag');
    play.classList.remove('looking', 'holding');
  }
  function start(ch, byId) {
    stop();
    if (ch?.lock) import('./locks.js').catch(() => {});   // so that it is there when it is needed
    if (!arr(ch?.uses).length) return;
    const p = plan(ch, byId);
    if (!p.uses.length) return;
    S = { ...p, nodes: new Map(), bag: [], hand: null, wrong: 0, tiles: new Map() };
    count = S.uses.length;
    bag.hidden = false;
    hud.classList.add('with-bag');
    tidy();
  }
  // Takes what comes later out of the room, once the engine has measured it.
  function hide() {
    for (const id of S?.later || []) {
      const g = svg.querySelector(`.obj[data-id="${CSS.escape(id)}"]`);
      if (!g) continue;
      const mark = document.createComment('');
      g.replaceWith(mark);
      S.nodes.set(id, { g, mark });
    }
  }

  // ---- the bag -------------------------------------------------------------------------------------
  // An empty bag still shows its one slot: the first item then has somewhere to fly to, and the
  // screen does not rearrange itself.
  function tidy() {
    const e = slots.querySelector('.empty');
    if (S.tiles.size) e?.remove();
    else if (!e) slots.insertAdjacentHTML('beforeend', '<span class="bag-slot empty"><svg aria-hidden="true"><use href="#i-bag"/></svg><span class="sr">Nog leeg</span></span>');
  }
  function found(id) {
    if (!S || !open().some((u) => u.item === id) || S.tiles.has(id)) return;
    S.bag.push(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bag-slot coming';
    b.dataset.item = id;
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `${S.byId.get(id).name} gebruiken`);
    b.innerHTML = `<span class="bag-pic"><svg xmlns="${NS}" viewBox="-60 -60 120 120"><g>${S.byId.get(id).svg}</g></svg></span><span class="bag-cue" aria-hidden="true">gebruik mij</span>`;
    slots.append(b);
    S.tiles.set(id, b);
    tidy();
    // Every object is drawn at its own size and off its own middle: frame what is there.
    try {
      const q = b.querySelector('g').getBBox(), side = Math.max(q.width, q.height) * 1.12;
      if (side > 0) b.querySelector('svg').setAttribute('viewBox', [q.x + q.width / 2 - side / 2, q.y + q.height / 2 - side / 2, side, side].map((n) => n.toFixed(1)).join(' '));
    } catch { /* the standard frame then */ }
  }
  // It has flown into the bag.
  function land(id) {
    const b = S?.tiles.get(id);
    if (!b || !b.classList.contains('coming')) return;
    b.classList.remove('coming');
    if (!store.get('usesTip', false) && !S.hand) {
      store.set('usesTip', true);
      say(`Je ${nameOf(id)} kun je gebruiken! Tik erop, en tik dan op de juiste plek in de kamer. Slepen mag ook.`, 15000);
    }
  }
  let sayT = 0;
  function say(text, ms = 4500) {
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(sayT);
    sayT = setTimeout(hush, ms);
  }
  const hush = () => { clearTimeout(sayT); bubble.classList.remove('show'); };
  function nudge(id) {
    const b = S.tiles.get(id);
    if (!b) return;
    b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
  }

  // In hand (an id) or nothing (null).
  function hold(id) {
    if (S.hand === id) return;
    S.hand = id;
    for (const [k, b] of S.tiles) {
      const on = k === id;
      b.classList.toggle('held', on);
      b.setAttribute('aria-pressed', String(on));
      b.lastElementChild.textContent = on ? 'in je hand' : 'gebruik mij';
    }
    play.classList.toggle('holding', !!id);
    ghost.className = 'use-ghost';
    if (id) ghost.innerHTML = S.tiles.get(id).querySelector('.bag-pic').innerHTML;
    else hush();
  }
  const putGhost = (p) => { ghost.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`; ghost.at = p; };

  slots.addEventListener('click', (e) => {
    const b = e.target.closest('.bag-slot[data-item]');
    if (!b || !live() || !S) return;
    if (D?.ended && performance.now() - D.ended < 400) return;   // the click that ends a drag
    sfx('click');
    if (S.hand === b.dataset.item) { hold(null); return; }
    hold(b.dataset.item);
    say('Tik nu op de plek waar je dit gebruikt.', 5000);
    if (mouse) putGhost(mouse);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !S?.hand || !live()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    hold(null);
  }, true);

  // The mouse carries the item along.
  let mouse = null;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { mouse = null; return; }
    mouse = { x: e.clientX + 16, y: e.clientY + 18 };
    if (!S?.hand || D?.on) return;
    putGhost(mouse);
    ghost.classList.toggle('on', !!e.target.closest?.('#frame'));
  }, { passive: true });

  // ---- dragging from the bag -------------------------------------------------------------------
  slots.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.bag-slot[data-item]');
    if (!b || e.button || !live() || !S || (D && !D.ended)) return;
    D = { pid: e.pointerId, item: b.dataset.item, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse', on: false, inside: false };
    try { b.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
  });
  slots.addEventListener('pointermove', (e) => {
    if (!D || D.ended || e.pointerId !== D.pid) return;
    D.x = e.clientX; D.y = e.clientY;
    if (!D.on) {
      if (Math.hypot(D.x - D.x0, D.y - D.y0) < DRAG_PX) return;
      if (!live() || !S?.tiles.has(D.item)) { D = null; return; }
      D.on = true;
      hold(D.item);
      hush();
      ghost.classList.add('on', 'drag');
      D.last = performance.now();
      requestAnimationFrame(dragFrame);
    }
    putGhost(dragPoint());
  });
  const dragPoint = () => ({ x: D.x, y: D.y - (D.touch ? LIFT : 0) });
  function dragFrame(now) {
    if (!D?.on || D.ended || !S) return;
    if (!live()) { D.ended = now; hold(null); return; }
    const dt = Math.min(50, now - D.last), p = dragPoint(), q = inFrame(p), c = vp.clearArea();
    D.last = now;
    // Only once it has been in the middle of the screen: the bag itself is at the edge.
    const push = (lo, hi, v) => clamp((v - (hi - PAN_ZONE)) / PAN_ZONE, 0, 1) - clamp(((lo + PAN_ZONE) - v) / PAN_ZONE, 0, 1);
    const kx = push(c.left, c.right, q.x), ky = push(c.top, c.bottom, q.y);
    if (!kx && !ky) D.inside = true;
    else if (D.inside) panBy(kx * PAN_SPEED * dt / 1000 * vp.unitsPerPx(), ky * PAN_SPEED * dt / 1000 * vp.unitsPerPx());
    // In the dark the light goes along with what a finger carries (a mouse takes it along itself).
    if (night.on && D.touch) { const s = vp.toScene(p.x, p.y); night.hint(s.x, s.y, 1, 250); }
    requestAnimationFrame(dragFrame);
  }
  // As in js/night.js: zooming in around one point and out around another is a pan.
  function panBy(dx, dy) {
    const mid = () => { const v = vp.view; return { x: v.x + v.w / 2, y: v.y + v.h / 2 }; };
    const a = mid(), f = vp.zoom() * 1.2 <= vp.MAX ? 1.2 : 1 / 1.2;
    vp.zoomAt(a.x, a.y, f, false, true);
    const b = mid();
    vp.zoomAt((a.x + dx - b.x * f) / (1 - f), (a.y + dy - b.y * f) / (1 - f), 1 / f, false, true);
  }
  function dragEnd(e) {
    if (!D || D.ended || e.pointerId !== D.pid) return;
    if (!D.on) { D = null; return; }
    D.ended = performance.now();
    if (!S?.hand) return;
    const p = dragPoint(), tip = { x: D.x, y: D.y };
    const over = (q) => !!document.elementFromPoint(q.x, q.y)?.closest('#frame');
    const u = e.type === 'pointerup' && live() ? (over(p) && placeAt(p, mine())) || (over(tip) && placeAt(tip, mine())) : null;
    if (u) { use(u, p); return; }
    const id = S.hand, b = S.tiles.get(id);
    if (e.type === 'pointerup' && live() && over(p)) no(p);
    ghost.classList.remove('on');
    fly(id, p, middle(b), 240, 0.8);
    hold(null);
  }
  for (const t of ['pointerup', 'pointercancel']) slots.addEventListener(t, dragEnd);

  // A picture of the item travelling over the screen.
  function fly(id, a, b, ms, size = 1) {
    if (reduced()) return null;
    const f = document.createElement('div');
    f.className = 'use-fly';
    f.innerHTML = S.tiles.get(id)?.querySelector('.bag-pic').innerHTML || '';
    f.style.left = `${a.x}px`; f.style.top = `${a.y}px`;
    play.append(f);
    f.animate([
      { transform: 'translate(0, 0) scale(1.1)' },
      { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${size})` },
    ], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
    setTimeout(() => f.remove(), ms + (size === 1 ? TURN_MS + 40 : 0));
    return f;
  }

  // ---- in the room ----------------------------------------------------------------------------------
  // A tap with an item in hand is always about that item. True: the tap is dealt with.
  function tap(cx, cy) {
    if (!S) return false;
    if (deaf && performance.now() < deaf.until && Math.hypot(cx - deaf.x, cy - deaf.y) < 40) return true;
    if (!S.hand) return false;
    const u = placeAt({ x: cx, y: cy }, mine());
    if (u) { use(u, ghost.classList.contains('on') ? ghost.at : middle(S.tiles.get(u.item))); return true; }
    if (tapPip(cx, cy)) return true;
    no({ x: cx, y: cy });
    return true;
  }
  const NO = ['Dat past hier niet. Probeer een andere plek.', 'Hier ook niet. Kijk nog eens goed rond.', 'Kom je er niet uit? Tik op het lampje, dan wijst dat de plek aan.'];
  function no(p) {
    const q = inFrame(p), n = document.createElement('div');
    n.className = 'use-no';
    n.innerHTML = S.tiles.get(S.hand).querySelector('.bag-pic').innerHTML;
    n.style.left = `${q.x}px`; n.style.top = `${q.y}px`;
    fxDom.append(n);
    setTimeout(() => n.remove(), 800);
    sfx('lock');
    nudge(S.hand);
    say(NO[Math.min(S.wrong++, NO.length - 1)]);
  }
  // A tap on a place with empty hands: right idea, so it is not a miss.
  function ask(cx, cy) {
    const u = S && placeAt({ x: cx, y: cy });
    if (!u) return false;
    sfx('lock');
    if (S.tiles.has(u.item)) { nudge(u.item); say('Goed gezien! Pak eerst iets uit je tas, en tik dan nog eens hier.'); }
    else say('Hier heb je straks iets voor nodig.');
    return true;
  }

  function use(u, from) {
    const my = S, at = u.hit, to = toScreen(at);
    u.done = true;
    S.wrong = 0;
    deaf = { ...to, until: performance.now() + DEAF_MS };
    o.onUse();
    const f = fly(u.item, from, to, FLY_MS);
    hold(null);
    if (!open().some((v) => v.item === u.item)) {
      S.bag = S.bag.filter((id) => id !== u.item);
      S.tiles.get(u.item).remove();
      S.tiles.delete(u.item);
      tidy();
    }
    if (night.on) night.hint(at.x, at.y, at.r, FLY_MS + TURN_MS + 1100);
    const turn = () => { sfx('click'); f?.firstElementChild.animate([{ transform: 'none' }, { transform: 'rotate(-18deg)', offset: 0.3 }, { transform: 'rotate(75deg) scale(.7)', opacity: 0.2 }], { duration: TURN_MS, easing: 'ease-in-out', fill: 'forwards' }); };
    if (!f) { sfx('click'); happen(u); return; }
    setTimeout(() => { if (S === my) turn(); }, FLY_MS);
    setTimeout(() => { if (S === my) happen(u); }, FLY_MS + TURN_MS);
  }

  // It worked: light at the place, and what was hidden comes into the room and onto the list.
  function happen(u) {
    sfx('streak');
    buzz('combo');
    o.onUse();
    if (!reduced()) glow(u.hit);
    for (const id of u.reveals) {
      if (!S.later.delete(id)) continue;
      const n = S.nodes.get(id);
      if (n) {
        n.g.classList.add('arrive');
        n.mark.replaceWith(n.g);
        setTimeout(() => n.g.classList.remove('arrive'), 900);
      }
      cover.came(id);
      const li = list.querySelector(`[data-later="${CSS.escape(id)}"]`);
      if (li) {
        delete li.dataset.later;
        li.dataset.id = id;
        li.className = 'fresh';
        li.innerHTML = listItem(S.byId.get(id));
        setTimeout(() => li.classList.remove('fresh'), 1600);
      }
    }
    if (u.text) toast(u.text, 2000 + 60 * u.text.length, 'use');
  }
  function glow({ x, y, r }) {
    const layer = cover.fx.querySelector('.layer-fx');
    if (!layer) return;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<circle class="use-glow" cx="${x}" cy="${y}" r="${r}"/><circle class="burst" cx="${x}" cy="${y}" r="${r}"/><circle class="burst b2" cx="${x}" cy="${y}" r="${r}"/>`
      + Array.from({ length: 14 }, (_, i) => `<circle class="use-spark" cx="${x}" cy="${y}" r="${(r * (i % 2 ? 0.07 : 0.11)).toFixed(1)}" fill="${i % 2 ? '#fff2a8' : '#f6b92b'}"/>`).join('');
    layer.append(g);
    g.querySelectorAll('.use-spark').forEach((s, i) => {
      const a = i / 14 * Math.PI * 2 + (i % 3) * 0.15, d = r * (1.3 + (i % 4) * 0.3);
      s.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.4)`, opacity: 0 },
      ], { duration: 800 + (i % 3) * 120, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
    });
    setTimeout(() => g.remove(), 1150);
  }

  // ---- the lock ------------------------------------------------------------------------------------
  // Resolves true when it is open (or there is no lock to show: the story then simply goes on), false
  // when the player left. The same options object every time: the lock remembers what was set.
  async function lock(def) {
    const my = round;
    const { type, title, question, hint, answer, items } = def;
    const opts = { mount: document.querySelector('#app'), title, question, hint, type, answer, items, sfx, buzz, reduced };
    let openLock;
    try { ({ openLock } = await import('./locks.js')); } catch (e) { console.warn('[locks]', e); }
    if (typeof openLock !== 'function') return my === round;
    while (my === round) {
      let r;
      try { r = await openLock(opts); } catch (e) { console.warn('[locks]', e); return my === round; }
      if (my !== round) return false;
      if (r?.solved) return true;
      await look();
    }
    return false;
  }
  function look() {
    looking = true;
    play.classList.add('looking');
    back.hidden = false;
    vp.refresh(true);
    back.focus({ preventScroll: true });
    return new Promise((resolve) => {
      leave = () => { leave = null; looking = false; back.hidden = true; play.classList.remove('looking'); resolve(); };
    });
  }
  back.addEventListener('click', () => { sfx('click'); leave?.(); });

  return {
    bag, back, start, hide, stop, found, land, tap, ask, lock,
    get count() { return count; },
    get looking() { return looking; },
    later: (id) => !!S?.later.has(id),
    laterItem: (ob) => `<li class="later" data-later="${esc(ob.id)}"><span class="q" aria-hidden="true">?</span><span class="name">nog verstopt</span></li>`,
    slot: (id) => S?.tiles.get(id) || null,
    // A quick second tap here must not zoom: it is a tap on the place, or the rest of one.
    wants: (x, y) => !!S && ((!!S.hand && !!placeAt({ x, y }, mine())) || (!!deaf && performance.now() < deaf.until && Math.hypot(x - deaf.x, y - deaf.y) < 40)),
    // What a hint should point at: the place for the item in hand; when nothing else is left to do
    // (`stuck`) also for one still in the bag, which is then taken in hand.
    hint(stuck) {
      if (!S) return null;
      const u = mine()[0] || (stuck ? open().find((v) => S.tiles.has(v.item)) : null);
      if (!u) return null;
      hold(u.item);
      const { x, y, r } = u.at, line = u.label ? `Gebruik je ${nameOf(u.item)} bij ${u.label}.` : `Hier gebruik je je ${nameOf(u.item)}.`;
      // Low in the room the bubble would cover the very place it is about: then it is said at the top.
      if (y > 500) { hush(); toast(line, 5000, 'use'); } else say(line, 7000);
      return { x: x - r, y: y - r, w: 2 * r, h: 2 * r, cx: x, cy: y, r };
    },
  };
}
