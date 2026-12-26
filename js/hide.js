// Verstop het zelf: hide eight things of a room yourself and send somebody the link (js/hidecode.js).
//
//   #hd       choose a room
//   #hd-play  put the things in it. The room and its foreground are two bitmaps with the things in between, so that
//             dragging costs nothing on a slow tablet; js/viewport.js does the zooming over an empty <svg>, which also
//             holds the ring around the thing in hand.
//   #hd-send  a name, and off it goes
//   #hd-qr    or show the link as a QR code (js/qr.js) to somebody beside you
//   #hd-get   the other side: somebody hid something for you
//   #hd-paste a tapped link opens in the browser (on an iPhone always), not in the game on the home screen, which has an
//             album of its own there. So the link can also be pasted into the game
//
// Searching itself is an ordinary round of js/game.js (`opts.hide` in startRound).
//
// What keeps it fair: of everything hidden at least FAIR must be visible, measured on the drawings themselves (the
// foreground, and whatever lies on top). Until then "Klaar" stays shut and says why.
//
//   vv:verstop:werk = { last, rooms: { <room>: { items: [{ i, x, y, size, turn }], sent } } }
//   vv:verstop:naam = 'Opa'

import { createViewport } from './viewport.js';
import { BUDGET, paint, toElement, free } from './cover.js';
import { frameAll, picture } from './roundtypes.js';
import { whenNear } from './menutabs.js';
import { qrSvg } from './qr.js';
import { COUNT, TURNS, SIZES, STEP, snap, USUAL, NAME_MAX, encode, decode, isLink, findLink, resolve, placeOf, valid, cleanName } from './hidecode.js';

const W = 1600, H = 1000;
const NS = 'http://www.w3.org/2000/svg';
const FAIR = 0.4;             // of the thing itself
const THIN = 0.4, THICK = 0.8; // a sunbeam or a shadow over it (up to THIN) hides nothing, from THICK on it is gone
const SMALLEST = 26;          // scene units: nothing gets smaller than this, however often you press
const PULL_PX = 10;           // so far up out of the tray and you are dragging, not scrolling
const LIFT_PX = 46;           // a thing from the tray floats this far above the finger
const GRAB_PX = 16;           // tolerance around a thing; around the one in hand twice as much
const EDGE_PX = 38, PAN_PX = 9; // near an edge the room comes along, at most this many px per frame

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const ART = `<svg viewBox="0 0 120 80" aria-hidden="true">
  <rect x="10" y="30" width="58" height="42" rx="5" fill="#a9683a" stroke="#6f3f1e" stroke-width="2.5"/>
  <path d="M8 30h62l-5-12H13Z" fill="#c68650" stroke="#6f3f1e" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M15 24h48" stroke="#5a3115" stroke-width="5" stroke-linecap="round"/>
  <g transform="rotate(-24 44 20)"><circle cx="44" cy="9" r="7.5" fill="none" stroke="#a87409" stroke-width="7"/><circle cx="44" cy="9" r="7.5" fill="none" stroke="#f6c445" stroke-width="4"/><path d="M44 17v16" stroke="#a87409" stroke-width="7"/><path d="M44 17v16" stroke="#f6c445" stroke-width="4"/></g>
  <path d="M10 46h58" stroke="#6f3f1e" stroke-width="2.5"/><rect x="34" y="40" width="11" height="13" rx="2.5" fill="#f6c445" stroke="#6f3f1e" stroke-width="2"/>
  <path d="M78 58c9 7 19 2 21-10" fill="none" stroke="#fffaf2" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>
  <path d="M84 24l30-12-9 30-7-11Z" fill="#fffaf2" stroke="#7a4a80" stroke-width="2.5" stroke-linejoin="round"/><path d="M98 31l16-19" stroke="#7a4a80" stroke-width="2.5"/></svg>`;

// o: the kit of game.js, and: card (the button on Spelen), menu, still(scene), startRound(scene, hide), share(text, title) →
//    Promise<'shared' | 'copied' | 'shown' | false>, copy(text, title), url(), typeId(), notice(text), show(screen)
export function createHide(o) {
  const { before, store, sceneIds, loadScene, sfx, buzz, reduced } = o;
  let home = null, play = null, send = null, get = null;

  // ---- what is stored ----------------------------------------------------------------------------------------
  function work() {
    const w = store.get('verstop:werk', null), rooms = {};
    for (const id of sceneIds) {
      const r = w?.rooms?.[id];
      if (!Array.isArray(r?.items)) continue;
      const items = r.items.filter((t, k, a) => valid(t) && a.findIndex((q) => q?.i === t.i) === k).slice(0, COUNT)
        .map(({ i, x, y, size, turn }) => ({ i, x: snap(x), y: snap(y), size, turn }));
      if (items.length) rooms[id] = { items, sent: r.sent === true };
    }
    return { last: sceneIds.includes(w?.last) ? w.last : null, rooms };
  }
  function keep(id, items, sent = false) {
    const w = work();
    if (items.length) w.rooms[id] = { items, sent }; else delete w.rooms[id];
    store.set('verstop:werk', { ...w, last: id });
  }
  const name = () => cleanName(store.get('verstop:naam', ''));

  // ---- the button on Spelen -------------------------------------------------------------------------------------
  o.card.innerHTML = `<span class="tile-art" aria-hidden="true">${ART}</span><span class="tile-body"><span class="mode-title">Verstop het zelf</span><span class="mode-sub">Verstop acht dingen en stuur ze naar iemand.</span></span>`;
  o.card.addEventListener('click', () => { sfx('click'); openHome(); });

  // ---- choosing a room -------------------------------------------------------------------------------------------
  function buildHome() {
    home = document.createElement('section');
    home.id = 'hd';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'hd-title');
    home.innerHTML = `
      <div class="menu-inner page-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading"><h1 id="hd-title" tabindex="-1">Verstop het zelf</h1>
            <p class="page-sub">Kies een kamer en verstop er acht dingen. Stuur daarna de link naar wie ze mag zoeken.</p></div>
        </header>
        <button class="hd-got" type="button">${ico('share')}<span><b>Link gekregen?</b> Plak hem hier</span></button>
        <div class="hd-rooms" role="group" aria-label="Kamers">${sceneIds.map((id) => `
          <button class="hd-room" type="button" data-room="${id}" style="--accent-card:${esc(o.rooms[id]?.color || '#e07a3f')}">
            <span class="hd-pic"></span><span class="hd-name">${esc(o.rooms[id]?.title || id)}</span><span class="hd-busy" hidden></span>
          </button>`).join('')}</div>
      </div>`;
    before.before(home);
    $('.page-back', home).addEventListener('click', () => { sfx('click'); o.goMenu(); });
    $('.hd-got', home).addEventListener('click', () => { sfx('click'); openPaste(); });
    for (const b of home.querySelectorAll('.hd-room')) {
      whenNear(b, () => loadScene(b.dataset.room).then((s) => $('.hd-pic', b).append(o.still(s)), () => b.remove()));
      b.addEventListener('click', () => { sfx('click'); openRoom(b.dataset.room); });
    }
  }
  function openHome(from = null) {
    if (!home) buildHome();
    const { rooms } = work();
    for (const b of home.querySelectorAll('.hd-room')) {
      const r = rooms[b.dataset.room], busy = $('.hd-busy', b);
      busy.hidden = !r || r.sent;
      if (r) busy.textContent = `${r.items.length} van ${COUNT}`;
    }
    o.onOpen(home);
    o.music.mood('menu');
    ((from && $(`[data-room="${from}"]`, home)) || $('#hd-title')).focus({ preventScroll: true });
  }

  // ---- hiding ------------------------------------------------------------------------------------------------------
  let E = null;       // { scene, items, bounds: Map(i → box), pics: Map(i → Promise<img>), now: item | null, bad: Set, front }
  let token = 0;
  let vp, frame, over, things, top, tray, bar;
  let drag = null;

  function buildPlay() {
    play = document.createElement('section');
    play.id = 'hd-play';
    play.className = 'screen';
    play.setAttribute('aria-label', 'Verstop het zelf');
    const tool = (id, label, icon) => `<button class="glass-btn bare" type="button" data-tool="${id}" aria-label="${label}">${ico(icon)}</button>`;
    play.innerHTML = `
      <div class="hd-frame" tabindex="0" role="application" aria-label="De kamer. Pijltjes: het gekozen ding verschuiven.">
        <div class="hd-layer" data-layer="back"></div>
        <svg class="hd-things" xmlns="${NS}" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="hd-layer" data-layer="front"></div>
        <svg class="hd-over" xmlns="${NS}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>
        <p class="hd-wait">De kamer wordt klaargezet…</p>
      </div>
      <header class="hd-top">
        <button class="glass-btn" type="button" data-back aria-label="Terug naar de kamers">${ico('back')}</button>
        <div class="glass hd-chip"><span class="play-title"></span><span class="play-count"></span></div>
        <button class="btn primary" type="button" data-done>${ico('check')}<span>Klaar</span></button>
      </header>
      <div class="glass zoom-stack" role="group" aria-label="Zoomen">
        <button class="glass-btn bare" type="button" data-zoom="1.6" aria-label="Inzoomen">${ico('plus')}</button>
        <button class="glass-btn bare" type="button" data-zoom="0.625" aria-label="Uitzoomen">${ico('minus')}</button>
        <button class="glass-btn bare" type="button" data-zoom="0" aria-label="Hele plaat tonen">${ico('fit')}</button>
      </div>
      <div class="hd-bottom">
        <div class="glass hd-bar"><p class="hd-line" role="status"></p>
          <div class="hd-tools" role="group" aria-label="Het gekozen ding" hidden>
            ${tool('left', 'Linksom draaien', 'redo')}${tool('right', 'Rechtsom draaien', 'redo')}${tool('small', 'Kleiner', 'minus')}${tool('big', 'Groter', 'plus')}
            <button class="hd-off" type="button" data-tool="off">Terugleggen</button>
          </div></div>
        <div class="glass hd-tray" role="group" aria-label="Dingen om te verstoppen"></div>
      </div>`;
    before.before(play);
    frame = $('.hd-frame', play); over = $('.hd-over', play); things = $('.hd-things', play); top = $('.hd-top', play);
    tray = $('.hd-tray', play); bar = $('.hd-bar', play);

    vp = createViewport(over, {
      width: W, height: H, maxZoom: 4, box: frame, reducedMotion: reduced,
      insets: () => ({ top: top.offsetTop + top.offsetHeight + 6, right: 0, left: 0, bottom: play.clientHeight - $('.hd-bottom', play).offsetTop + 6 }),
      onView: view,
      onTap: (x, y) => pick(at(x, y)),
      isTarget: (x, y) => !!at(x, y),
    });
    new ResizeObserver(() => vp.resize()).observe(frame);
    new ResizeObserver(() => vp.refresh()).observe(tray);

    frame.addEventListener('pointerdown', grab, true);      // before js/viewport.js sees it
    tray.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.hd-thing');
      if (b && E?.ready && !drag && e.isPrimary && (e.pointerType !== 'mouse' || e.button === 0)) drag = { id: e.pointerId, from: b, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse' };
    });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    // A drag that ends over the tile it came from also clicks it.
    tray.addEventListener('click', (e) => {
      const b = e.target.closest('.hd-thing');
      if (!b || !E?.ready || performance.now() - dropped < 60) return;
      sfx('click');
      const i = +b.dataset.i, it = E.items.find((t) => t.i === i);
      if (it) { pick(it); look(it); } else if (room()) add(i, ...free4());
    });
    tray.addEventListener('dragstart', (e) => e.preventDefault());
    bar.addEventListener('click', (e) => { const t = e.target.closest('[data-tool]')?.dataset.tool; if (t && E?.now) use(t); });
    play.addEventListener('click', (e) => {
      const z = e.target.closest('[data-zoom]')?.dataset.zoom;
      if (z !== undefined) { if (+z) vp.zoomBy(+z); else vp.reset(true); }
    });
    $('[data-back]', play).addEventListener('click', () => { sfx('click'); leave(); });
    $('[data-done]', play).addEventListener('click', done);
    window.addEventListener('keydown', keys);
  }

  const say = (text, bad = false) => { const l = $('.hd-line', bar); l.textContent = text; l.classList.toggle('bad', bad); };
  const fits = (w) => Math.min(Math.sqrt(BUDGET / (W * H)), Math.max(1.2, w));

  async function openRoom(id) {
    if (!play) buildPlay();
    stop();
    const mine = ++token;
    let scene;
    try { scene = await loadScene(id); } catch { o.notice('Deze kamer kon niet geladen worden.'); return; }
    if (mine !== token) return;
    const was = work().rooms[id];
    const items = was && !was.sent ? was.items.filter((t) => scene.objects[t.i]) : [];
    E = { scene, items, bounds: new Map(), pics: new Map(), now: null, bad: new Set(), front: null, ready: false };
    measure(scene);
    frameAll(scene.objects);
    tray.innerHTML = scene.objects.map((ob, i) => `<button class="hd-thing" type="button" data-i="${i}" aria-label="${esc(ob.name)}" title="${esc(ob.name)}">${picture(scene, ob, false)}<i>${ico('check')}</i></button>`).join('');
    tray.scrollLeft = 0;
    $('.play-title', play).textContent = scene.title;
    $('.hd-wait', play).hidden = false;
    $('.hd-wait', play).textContent = 'De kamer wordt klaargezet…';
    play.classList.add('waiting');
    draw();
    o.onOpen(play);
    o.music.mood(scene.id);
    vp.resize();
    vp.reset(false);
    $('[data-back]', play).focus({ preventScroll: true });
    try {
      const m = fits((Math.min(3, window.devicePixelRatio || 1) / vp.unitsPerPx()) * 2), w = Math.round(W * m), h = Math.round(H * m);
      const part = (body) => paint(`<defs>${scene.defs || ''}</defs>${body || ''}`, w, h);
      const back = await part(scene.background);
      if (mine !== token) return;
      const front = await part(scene.foreground);
      if (mine !== token) return;
      const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
      E.front = c.getContext('2d', { willReadFrequently: true });
      E.front.drawImage(front, 0, 0, W, H);
      for (const [k, el] of [['back', toElement(back)], ['front', toElement(front)]]) {
        el.style.cssText = `width:${W}px;height:${H}px`;
        $(`[data-layer="${k}"]`, play).replaceChildren(el);
      }
      E.ready = true;
      $('.hd-wait', play).hidden = true;
      play.classList.remove('waiting');
      judge();
    } catch (err) {
      console.warn('[verstop]', err);
      if (mine === token) $('.hd-wait', play).textContent = 'Deze kamer kon niet geladen worden.';
    }
  }

  // Away from the room: the two bitmaps are big.
  function stop() {
    token++;
    letGo();
    if (play) for (const c of play.querySelectorAll('.hd-layer canvas')) { free(c); c.remove(); }
    if (E?.front) E.front.canvas.width = E.front.canvas.height = 0;
    E = null;
  }
  function leave() { const id = E?.scene.id; stop(); openHome(id); }

  function view(v) {
    if (!things) return;
    things.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
    const s = frame.clientWidth / v.w, t = `translate(${(-v.x * s).toFixed(2)}px, ${(-v.y * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
    for (const l of play.querySelectorAll('.hd-layer')) l.style.transform = t;
  }

  // ---- the things ----
  function measure(scene) {
    const probe = document.createElementNS(NS, 'svg');
    probe.setAttribute('class', 'probe');
    probe.innerHTML = scene.objects.map((ob) => `<g>${ob.svg}</g>`).join('');
    document.body.append(probe);
    scene.objects.forEach((_, i) => { const b = probe.children[i].getBBox(); E.bounds.set(i, { x: b.x, y: b.y, w: b.width || 1, h: b.height || 1 }); });
    probe.remove();
  }
  const PAD = 5;       // getBBox leaves the strokes out
  const uri = (i) => {
    const ob = E.scene.objects[i], b = E.bounds.get(i), defs = /url\(|href=/.test(ob.svg) ? E.scene.defs || '' : '';
    const w = b.w + 2 * PAD, h = b.h + 2 * PAD;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w * 2}" height="${h * 2}" viewBox="${b.x - PAD} ${b.y - PAD} ${w} ${h}"><defs>${defs}</defs>${ob.svg}</svg>`);
  };
  function pic(i) {
    if (!E.pics.has(i)) { const img = new Image(); img.src = uri(i); E.pics.set(i, img.decode().then(() => img)); }
    return E.pics.get(i);
  }
  const at3 = (t) => placeOf(E.scene.objects[t.i], t);
  // The middle of it and how far it reaches, in the room.
  function reach(t) {
    const b = E.bounds.get(t.i), p = at3(t), a = p.rotate * Math.PI / 180, cx = (b.x + b.w / 2) * p.scale, cy = (b.y + b.h / 2) * p.scale;
    return { x: p.x + cx * Math.cos(a) - cy * Math.sin(a), y: p.y + cx * Math.sin(a) + cy * Math.cos(a), r: Math.hypot(b.w, b.h) / 2 * p.scale };
  }
  const longest = (t, size = t.size) => { const b = E.bounds.get(t.i); return Math.max(b.w, b.h) * placeOf(E.scene.objects[t.i], { ...t, size }).scale; };
  const canShrink = (t) => t.size > 0 && longest(t, t.size - 1) >= SMALLEST;

  // The thing under this place on the screen: the one in hand first, then the smallest that is near.
  function at(cx, cy) {
    if (!E?.ready) return null;
    const q = vp.toScene(cx, cy), u = vp.unitsPerPx();
    const near = E.items.map((t) => {
      const b = E.bounds.get(t.i), p = at3(t), a = -p.rotate * Math.PI / 180, dx = q.x - p.x, dy = q.y - p.y;
      const lx = (dx * Math.cos(a) - dy * Math.sin(a)) / p.scale, ly = (dx * Math.sin(a) + dy * Math.cos(a)) / p.scale;
      const d = Math.hypot(Math.max(b.x - lx, 0, lx - b.x - b.w), Math.max(b.y - ly, 0, ly - b.y - b.h)) * p.scale / u;
      return { t, d, big: b.w * b.h * p.scale ** 2 };
    });
    if (near.some((n) => n.t === E.now && n.d <= GRAB_PX * 2)) return E.now;
    return near.filter((n) => n.d <= GRAB_PX).sort((a, b) => a.d - b.d || a.big - b.big)[0]?.t || null;
  }

  // One node per thing, made once: a new <image> would blink.
  function draw() {
    if (!E) return;
    const nodes = new Map([...things.children].map((g) => [+g.dataset.i, g]));
    for (const [i, g] of nodes) if (g.scene !== E.scene || !E.items.some((t) => t.i === i)) { g.remove(); nodes.delete(i); }
    E.items.forEach((t, k) => {
      let g = nodes.get(t.i);
      if (!g) {
        const b = E.bounds.get(t.i);
        g = document.createElementNS(NS, 'g');
        g.dataset.i = t.i;
        g.scene = E.scene;
        g.innerHTML = `<image x="${b.x - PAD}" y="${b.y - PAD}" width="${b.w + 2 * PAD}" height="${b.h + 2 * PAD}" href="${esc(uri(t.i))}"/>`;
      }
      const p = at3(t);
      g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.rotate}) scale(${p.scale})`);
      if (things.children[k] !== g) things.insertBefore(g, things.children[k] || null);
    });
    ring();
    const n = E.items.length;
    $('.play-count', play).textContent = `${n} / ${COUNT}`;
    for (const b of tray.children) {
      const t = E.items.find((q) => q.i === +b.dataset.i);
      b.classList.toggle('in', !!t);
      b.classList.toggle('now', !!t && t === E.now);
      b.classList.toggle('bad', !!t && E.bad.has(t.i));
      b.setAttribute('aria-label', `${b.title}${t ? (E.bad.has(t.i) ? ', niet te zien' : ', verstopt') : ''}`);
    }
    tray.classList.toggle('full', n >= COUNT);
    $('[data-done]', play).classList.toggle('not', n < COUNT || E.bad.size > 0);
    $('.hd-tools', bar).hidden = !E.now;
    $('[data-tool="small"]', bar).disabled = !E.now || !canShrink(E.now);
    $('[data-tool="big"]', bar).disabled = !E.now || E.now.size >= SIZES - 1;
    if (E.now && E.bad.has(E.now.i)) say('Zo ziet niemand het. Laat een stukje meer zien.', true);
    else if (E.bad.size) say('Er is iets niet te zien. Tik op het oranje plaatje.', true);
    else if (E.now) say('');
    else if (n >= COUNT) say('Alles is verstopt! Tik op Klaar.');
    else if (!n) say('Tik op een ding, of sleep het de kamer in.');
    else say(n === COUNT - 1 ? 'Nog één ding.' : `Nog ${COUNT - n} dingen.`);
    $('.hd-line', bar).hidden = !$('.hd-line', bar).textContent;
  }
  function ring() {
    const t = E?.now;
    if (!t) { over.innerHTML = ''; return; }
    const { x, y, r } = reach(t), p = at3(t), b = E.bounds.get(t.i), bad = E.bad.has(t.i), R = r + 6;
    // What nobody can see, its owner still can, faintly.
    over.innerHTML = `${bad ? `<image opacity=".45" x="${b.x - PAD}" y="${b.y - PAD}" width="${b.w + 2 * PAD}" height="${b.h + 2 * PAD}" transform="translate(${p.x} ${p.y}) rotate(${p.rotate}) scale(${p.scale})" href="${esc(uri(t.i))}"/>` : ''}
      <circle class="hd-ring" cx="${x}" cy="${y}" r="${R}"/><circle class="hd-ring in${bad ? ' bad' : ''}" cx="${x}" cy="${y}" r="${R}"/>`;
  }

  // ---- is it fair ----
  // How much of every thing can be seen: its own drawing, minus what the foreground and the things on top of it cover.
  const pads = [0, 1].map(() => document.createElement('canvas').getContext('2d', { willReadFrequently: true }));
  async function seen(t, above) {
    const { x, y, r } = reach(t), l = Math.floor(x - r) - 2, u = Math.floor(y - r) - 2, n = Math.ceil(2 * r) + 5;
    const imgs = await Promise.all([t, ...above].map((q) => pic(q.i)));
    if (!E) return 1;
    const put = (c, q, img) => {
      const p = at3(q), b = E.bounds.get(q.i);
      c.save(); c.translate(p.x - l, p.y - u); c.rotate(p.rotate * Math.PI / 180); c.scale(p.scale, p.scale);
      c.drawImage(img, b.x - PAD, b.y - PAD, b.w + 2 * PAD, b.h + 2 * PAD); c.restore();
    };
    for (const c of pads) { c.canvas.width = c.canvas.height = n; }
    put(pads[0], t, imgs[0]);
    above.forEach((q, k) => put(pads[1], q, imgs[k + 1]));
    pads[1].drawImage(E.front.canvas, -l, -u);
    const own = pads[0].getImageData(0, 0, n, n).data, lid = pads[1].getImageData(0, 0, n, n).data;
    let all = 0, free = 0;
    for (let k = 3; k < own.length; k += 4) {
      if (own[k] < THIN * 255) continue;       // its own soft shadow is not the thing
      all += own[k];
      const px = l + (k >> 2) % n, py = u + Math.floor((k >> 2) / n);
      if (px >= 0 && px < W && py >= 0 && py < H) free += own[k] * (1 - clamp((lid[k] / 255 - THIN) / (THICK - THIN), 0, 1));
    }
    return all ? free / all : 1;
  }
  let judging = 0;
  async function judge() {
    const my = ++judging, mine = E;
    if (!mine?.ready) return false;
    const items = mine.items.map((t) => ({ ...t })), bad = new Set();
    try {
      for (let k = 0; k < items.length; k++) {
        const s = await seen(items[k], items.slice(k + 1).filter((q) => { const a = reach(items[k]), b = reach(q); return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r; }));
        if (E !== mine || my !== judging) return false;
        if (s < FAIR) bad.add(items[k].i);
      }
    } catch (err) { console.warn('[verstop]', err); }     // cannot be measured: then the player judges
    if (E !== mine || my !== judging) return false;
    const fresh = [...bad].some((i) => !mine.bad.has(i));
    mine.bad = bad;
    if (fresh) { sfx('tick'); buzz('miss'); }
    draw();
    return true;
  }

  // ---- what you can do with them ----
  const room = () => {
    if (E.items.length < COUNT) return true;
    say(`Er zijn er al ${COUNT} verstopt. Leg eerst iets terug.`, true);
    $('.hd-line', bar).hidden = false;
    return false;
  };
  function changed() { keep(E.scene.id, E.items); draw(); judge(); }
  function pick(t) { if (!E?.ready || E.now === t) return; E.now = t; draw(); }
  const look = (t) => { const p = reach(t); vp.ensureVisible(p.x, p.y, Math.max(p.r, 40)); };
  function add(i, x, y) {
    const t = { i, x: snap(clamp(x, 0, W)), y: snap(clamp(y, 0, H)), size: USUAL, turn: 0 };
    while (longest(t) < SMALLEST && t.size < SIZES - 1) t.size++;
    E.items.push(t);
    E.now = t;
    changed();
    return t;
  }
  function off(t) { E.items = E.items.filter((q) => q !== t); if (E.now === t) E.now = null; changed(); }
  // The middle of what is on the screen, beside what lies there already.
  function free4() {
    const c = vp.clearArea(), r = frame.getBoundingClientRect(), m = vp.toScene(r.left + c.left + c.w / 2, r.top + c.top + c.h / 2);
    for (let k = 0; k < 40; k++) {
      const a = k * 2.4, d = 26 * Math.sqrt(k), x = clamp(m.x + Math.cos(a) * d, 40, W - 40), y = clamp(m.y + Math.sin(a) * d, 40, H - 40);
      if (E.items.every((t) => { const q = reach(t); return Math.hypot(q.x - x, q.y - y) > q.r + 30; })) return [x, y];
    }
    return [m.x, m.y];
  }
  function use(tool) {
    const t = E.now;
    sfx('tick');
    if (tool === 'off') { off(t); $(`[data-i="${t.i}"]`, tray)?.focus({ preventScroll: true }); return; }
    if (tool === 'left') t.turn = (t.turn + TURNS - 1) % TURNS;
    if (tool === 'right') t.turn = (t.turn + 1) % TURNS;
    if (tool === 'small' && canShrink(t)) t.size--;
    if (tool === 'big' && t.size < SIZES - 1) t.size++;
    changed();
  }

  // ---- dragging ----
  let dropped = 0;
  function grab(e) {
    if (drag) { e.stopImmediatePropagation(); return; }              // a second finger while something is in hand
    if (!E?.ready || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const t = at(e.clientX, e.clientY);
    if (!t) return;
    e.stopImmediatePropagation();
    vp.cancelGesture();
    try { frame.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    const q = vp.toScene(e.clientX, e.clientY), u = vp.unitsPerPx();
    pick(t);
    drag = { id: e.pointerId, t, dx: (t.x - q.x) / u, dy: (t.y - q.y) / u, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, was: [t.x, t.y] };
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.t) {
      // Out of the tray: only upwards, sideways it scrolls.
      if (drag.y0 - drag.y < PULL_PX) return;
      const i = +drag.from.dataset.i;
      let t = E.items.find((q) => q.i === i);
      if (!t && !room()) { drag = null; return; }
      const lift = drag.touch ? LIFT_PX : 0, q = vp.toScene(drag.x, drag.y - lift);
      drag.fresh = !t;
      t ||= add(i, q.x, q.y);
      pick(t);
      Object.assign(drag, { t, dx: 0, dy: -lift, on: true, was: [t.x, t.y] });
      try { tray.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    }
    if (!drag.on) {
      if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 4) return;
      drag.on = true;
    }
    if (!drag.raf) { play.classList.add('dragging'); drag.raf = requestAnimationFrame(step); }
  }
  // Every frame while something is in hand: near an edge the room keeps moving under a finger that is still.
  function step() {
    const d = drag;
    if (!d?.on || !E) return;
    const r = frame.getBoundingClientRect(), c = vp.clearArea(), x = d.x + d.dx - r.left, y = d.y + d.dy - r.top;
    const pull = (v, lo, hi) => (hi - lo < 4 * EDGE_PX ? 0 : v < lo + EDGE_PX ? -Math.min(1, (lo + EDGE_PX - v) / EDGE_PX) : v > hi - EDGE_PX ? Math.min(1, (v - hi + EDGE_PX) / EDGE_PX) : 0);
    const inTray = overTray(d);
    tray.classList.toggle('open', inTray);
    const px = inTray ? 0 : pull(x, c.left, c.right), py = inTray ? 0 : pull(y, c.top, c.bottom);
    // From the tray it has to get into the room first, before the bottom edge counts.
    if (px || (py && (py < 0 || !d.from || d.high))) vp.panBy(px * PAN_PX, py * PAN_PX);
    if (y < c.bottom - EDGE_PX) d.high = true;
    const q = vp.toScene(d.x + d.dx, d.y + d.dy);
    d.t.x = Math.round(clamp(q.x, 0, W)); d.t.y = Math.round(clamp(q.y, 0, H));
    things.querySelector(`[data-i="${d.t.i}"]`)?.setAttribute('transform', (({ x, y, rotate, scale }) => `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`)(at3(d.t)));
    E.bad.delete(d.t.i);
    ring();
    d.raf = requestAnimationFrame(step);
  }
  const overTray = (d) => { const r = tray.getBoundingClientRect(); return d.y > r.top + 4 && d.x > r.left && d.x < r.right; };
  function letGo() {
    if (drag?.raf) cancelAnimationFrame(drag.raf);
    drag = null;
    play?.classList.remove('dragging');
    tray?.classList.remove('open');
  }
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    letGo();
    if (!d.on || !E) return;
    dropped = performance.now();
    if (e.type === 'pointercancel') {            // the system took the finger away
      if (d.fresh) off(d.t); else { [d.t.x, d.t.y] = d.was; changed(); }
      return;
    }
    if (overTray(d)) { off(d.t); sfx('tick'); return; }
    sfx('click');
    d.t.x = snap(d.t.x); d.t.y = snap(d.t.y);      // smooth under the finger, on the grid of the link once it lies there
    // What was moved last lies on top.
    E.items = [...E.items.filter((q) => q !== d.t), d.t];
    changed();
  }

  function keys(e) {
    if (!play.classList.contains('active') || play.inert || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (E?.now) pick(null); else leave();
      return;
    }
    if (!E?.ready || drag) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d && E.now) {
      e.preventDefault();
      const n = e.shiftKey ? STEP : 3 * STEP, t = E.now;
      t.x = clamp(t.x + d[0] * n, 0, W); t.y = clamp(t.y + d[1] * n, 0, H);
      look(t);
      changed();
    } else if (e.key === 'Delete' && E.now) use('off');
    else if (e.key === '+' || e.key === '=') vp.zoomBy(1.6);
    else if (e.key === '-') vp.zoomBy(1 / 1.6);
    else if (e.key === '0') vp.reset(true);
  }

  // ---- off it goes ---------------------------------------------------------------------------------------------------
  async function done() {
    if (!E?.ready || drag) return;
    sfx('click');
    const n = COUNT - E.items.length;
    if (n > 0) { E.now = null; draw(); say(n === 1 ? 'Verstop eerst nog één ding.' : `Verstop eerst nog ${n} dingen.`, true); return; }
    if (!await judge()) return;
    if (E.bad.size) { const t = E.items.find((q) => E.bad.has(q.i)); pick(t); look(t); return; }
    openSend();
  }
  function dialog(id, title, body) {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'overlay';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', `${id}-title`);
    d.innerHTML = `<div class="win-card hd-card"><button class="sheet-close" type="button" data-close aria-label="Sluiten">${ico('close')}</button><h2 id="${id}-title" tabindex="-1">${title}</h2>${body}</div>`;
    $('#app').append(d);
    return d;
  }
  function shut(d, under) { d.hidden = true; for (const u of under) if (u) u.inert = false; }
  function openSend() {
    if (!send) {
      send = dialog('hd-send', 'Goed verstopt!', `
        <label class="hd-label" for="hd-from">Wie heeft het verstopt?</label>
        <input class="hd-from" id="hd-from" type="text" maxlength="${NAME_MAX}" placeholder="Je naam" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-describedby="hd-from-note">
        <p class="hd-note" id="hd-from-note">Mag je ook leeg laten.</p>
        <div class="win-actions">
          <button class="btn primary big share-wide" type="button" data-send>${ico('share')}<span></span></button>
          <button class="btn" type="button" data-copy>Kopieer link</button>
          <button class="btn" type="button" data-qr>QR-code</button>
          <button class="btn" type="button" data-try>Zelf proberen</button>
        </div>`);
      const field = $('.hd-from', send);
      field.addEventListener('change', () => { field.value = cleanName(field.value); store.set('verstop:naam', field.value); });
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') field.blur(); });
      const link = () => {
        field.value = cleanName(field.value);
        store.set('verstop:naam', field.value);
        return o.url() + encode({ room: E.scene.id, from: field.value, items: E.items });
      };
      const out = async (how) => {
        const mine = E, url = link();
        const r = await how(`Ik heb ${COUNT} dingen voor je verstopt in ‘${mine.scene.title}’. Vind jij ze allemaal?\n${url}`, 'Stuur je verstopplek');
        if (r && E) sent();
      };
      const sent = () => { keep(E.scene.id, E.items, true); o.award(['verstop']); };
      $('[data-send]', send).addEventListener('click', () => { sfx('click'); out(o.share); });
      $('[data-copy]', send).addEventListener('click', () => { sfx('click'); out(o.copy); });
      $('[data-qr]', send).addEventListener('click', () => { sfx('click'); if (openQr(link())) sent(); });
      $('[data-try]', send).addEventListener('click', () => { sfx('click'); tryOut(); });
      $('[data-close]', send).addEventListener('click', () => { sfx('click'); closeSend(); });
      send.addEventListener('click', (e) => { if (e.target === send) closeSend(); });
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !send.hidden && !send.inert && $('#share-box').hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeSend(); } }, true);
    }
    $('[data-send] span', send).textContent = navigator.share ? 'Stuur de link' : 'Kopieer de link';
    $('[data-copy]', send).hidden = !navigator.share;
    $('.hd-from', send).value = name();
    E.now = null;
    draw();
    send.hidden = false;
    play.inert = true;
    $('#hd-send-title').focus({ preventScroll: true });
  }
  // ---- as a QR code ----
  let code = null;
  function openQr(url) {
    const svg = qrSvg(url, 'QR-code met de link');
    if (!svg) return false;
    if (!code) {
      code = dialog('hd-qr', 'Scan en zoek', `
        <div class="hd-qr"></div>
        <p class="hd-where">Laat de ander dit scannen met de camera.</p>
        <div class="win-actions"><button class="btn" type="button" data-save>Bewaar als plaatje</button></div>`);
      $('[data-save]', code).addEventListener('click', () => { sfx('click'); saveQr(); });
      $('[data-close]', code).addEventListener('click', () => { sfx('click'); closeQr(); });
      code.addEventListener('click', (e) => { if (e.target === code) closeQr(); });
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !code.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeQr(); } }, true);
    }
    $('.hd-qr', code).innerHTML = svg;
    code.hidden = false;
    send.inert = true;
    $('#hd-qr-title').focus({ preventScroll: true });
    return true;
  }
  function closeQr() { shut(code, [send]); $('[data-qr]', send).focus({ preventScroll: true }); }
  async function saveQr() {
    try {
      const svg = $('.hd-qr svg', code), n = svg.viewBox.baseVal.width, px = Math.ceil(1000 / n) * n, c = document.createElement('canvas'), img = new Image();
      c.width = c.height = px;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg ', `<svg width="${px}" height="${px}" `));
      await img.decode();
      c.getContext('2d').drawImage(img, 0, 0, px, px);
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')), file = new File([blob], 'verstopt.png', { type: 'image/png' });
      // A phone shows what it can do with a picture; elsewhere it is a download.
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } catch (e) { if (e?.name !== 'AbortError') o.notice('Dat lukte niet. Maak een schermafdruk van de QR-code.'); }
  }
  function closeSend() { shut(send, [play]); $('[data-done]', play).focus({ preventScroll: true }); }

  function tryOut() {
    const { scene, items } = E, id = scene.id, sent = work().rooms[id]?.sent;
    shut(send, [play]);
    stop();
    // Coming back: the same things in the same places, sent or not.
    const back = () => { keep(id, items); openRoom(id).then(() => { if (sent) keep(id, items, true); }); };
    o.startRound(scene, { mine: true, from: '', ...resolve(scene, items), back });
  }

  // ---- pasting a link -------------------------------------------------------------------------------------------------------
  let box = null;
  const canRead = !!navigator.clipboard?.readText;
  function openPaste() {
    if (!box) {
      box = dialog('hd-paste', 'Link gekregen?', `
        <label class="hd-label" for="hd-link">Plak het bericht of de link</label>
        <textarea class="hd-link" id="hd-link" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="hd-link-note"></textarea>
        <p class="hd-note" id="hd-link-note" role="status"></p>
        <div class="win-actions">
          ${canRead ? '<button class="btn primary big share-wide" type="button" data-read>Plakken</button>' : ''}
          <button class="btn${canRead ? '' : ' primary big share-wide'}" type="button" data-open>Openen</button>
        </div>`);
      const field = $('.hd-link', box), note = $('.hd-note', box);
      const tell = (t, bad = true) => { note.textContent = t; note.classList.toggle('bad', bad); };
      const use = () => {
        const hash = findLink(field.value);
        if (hash) { field.blur(); closePaste(); o.openLink(hash); return; }
        tell(field.value.trim() ? 'Hier zit geen hele link in. Kopieer het bericht nog eens.' : 'Plak eerst de link in het vak.');
      };
      const wipe = () => { field.value = ''; tell('Kopieer eerst het bericht dat je kreeg.', false); };
      box.wipe = wipe;
      // Pasted by hand: a link that is whole opens by itself.
      field.addEventListener('paste', () => setTimeout(use));
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); use(); } });
      $('[data-open]', box).addEventListener('click', () => { sfx('click'); use(); });
      $('[data-read]', box)?.addEventListener('click', async () => {
        sfx('click');
        let text;
        try { text = await navigator.clipboard.readText(); }
        catch { if (!box.hidden) { tell('Houd je vinger op het vak en kies Plakken.', false); field.focus(); } return; }
        if (box.hidden) return;
        field.value = text;
        use();
      });
      $('[data-close]', box).addEventListener('click', () => { sfx('click'); closePaste(); });
      box.addEventListener('click', (e) => { if (e.target === box) closePaste(); });
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closePaste(); } }, true);
    }
    box.wipe();
    box.hidden = false;
    home.inert = true;
    $('#hd-paste-title').focus({ preventScroll: true });
  }
  function closePaste() { shut(box, [home]); $('.hd-got', home).focus({ preventScroll: true }); }

  // ---- somebody hid something for you -------------------------------------------------------------------------------------
  let got = null;
  async function receive(hash) {
    const d = decode(hash), sorry = (t) => { forget(); o.notice(t); };
    if (!d || !sceneIds.includes(d.room)) { sorry('Deze link is niet compleet. Vraag of je hem nog eens krijgt.'); return; }
    let scene;
    try { scene = await loadScene(d.room); } catch { sorry('De kamer kon niet geladen worden. Probeer de link straks nog eens.'); return; }
    if (location.hash !== hash) return;            // another one came in between
    const what = resolve(scene, d.items);
    if (!what) { sorry('Deze link is niet compleet. Vraag of je hem nog eens krijgt.'); return; }
    if (!get) {
      get = dialog('hd-get', '', `
        <div class="hd-pic"></div><p class="hd-where"></p>
        <div class="seg" role="radiogroup" aria-label="Wat staat er in de lijst?">
          <label><input type="radio" name="hd-type" value="woorden"><span>Woorden</span></label>
          <label><input type="radio" name="hd-type" value="plaatjes"><span>Plaatjes</span></label>
        </div>
        <div class="win-actions"><button class="btn primary big share-wide" type="button" data-go>${ico('glass')}<span>Zoeken!</span></button></div>
        <div class="hd-tip" hidden><button type="button" data-tip>Staat het spel op je beginscherm?</button><p role="status" hidden></p></div>`);
      // Only where it helps: a phone or tablet, in the browser.
      const inside = navigator.standalone === true || (!document.fullscreenElement && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
      $('.hd-tip', get).hidden = inside || !matchMedia('(pointer: coarse)').matches;
      $('[data-tip]', get).addEventListener('click', async (e) => {
        sfx('click');
        const how = 'Open het spel op je beginscherm. Ga naar Spelen, Verstop het zelf en tik op ‘Link gekregen?’.', p = $('.hd-tip p', get), b = e.currentTarget;
        let copied = true;
        try { await navigator.clipboard.writeText(o.url() + location.hash); } catch { copied = false; }
        p.textContent = `${copied ? 'De link is gekopieerd.' : 'Kopieer eerst het bericht dat je kreeg.'} ${how}`;
        p.hidden = false;
        b.hidden = true;
      });
      const no = () => { shut(get, [o.menu, $('#album')]); forget(); };
      $('[data-close]', get).addEventListener('click', () => { sfx('click'); no(); });
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !get.hidden) { e.preventDefault(); e.stopImmediatePropagation(); no(); } }, true);
      $('[data-go]', get).addEventListener('click', () => {
        sfx('click');
        shut(get, [o.menu, $('#album')]);
        o.startRound(got.scene, { ...got, type: $('input:checked', get).value });
      });
    }
    got = { mine: false, from: d.from, scene, ...what, back: null };
    const n = d.items.length, things2 = n === 1 ? 'één ding' : `${n} dingen`;
    $('h2', get).textContent = `${d.from || 'Iemand'} heeft ${things2} voor je verstopt`;
    $('.hd-where', get).textContent = `Kamer: ${scene.title}`;
    $('.hd-pic', get).replaceChildren(o.still(scene));
    const type = o.typeId() === 'plaatjes' ? 'plaatjes' : 'woorden';
    for (const r of get.querySelectorAll('input')) r.checked = r.value === type;
    $('[data-tip]', get).hidden = false;
    $('.hd-tip p', get).hidden = true;
    get.hidden = false;
    o.menu.inert = true;
    $('#album').inert = true;
    $('h2', get).focus({ preventScroll: true });
  }
  // The link stays in the address while it is played, so that a phone that starts the page again finds it.
  function forget() { if (isLink(location.hash)) history.replaceState(history.state, '', location.pathname + location.search); }

  return {
    open: openHome, receive, forget, isLink,
    // The engine goes to the menu by itself.
    leave() { if (E) stop(); if (code && !code.hidden) shut(code, [send]); if (box && !box.hidden) shut(box, [home]); if (send && !send.hidden) shut(send, [play]); if (get && !get.hidden) shut(get, [o.menu, $('#album')]); },
  };
}
