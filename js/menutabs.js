// The menu: its four tabs (Vandaag, Verhaal, Spelen, Album), the one "Ga verder" card, the puzzle tiles
// and the two sheets (settings, how you play).
//
// Vandaag, Verhaal and Spelen are panels inside #menu, one shown at a time; Album is the album's own
// screen (js/album.js) with the same tab bar over it. game.js switches screens as it always did: the bar
// follows by watching which screen is active, so a game, the chapters or an overlay just covers it, and
// going back to the menu lands on the tab you left.
//
//   sessionStorage vv:tab = 'spelen'            the last tab, for as long as the browser tab lives
//   vv:speeltab = 'zoeken' | 'puzzels' | 'mini'  the part of Spelen that is open
//   vv:verder   = 'story2-card'                 the id of the story or case you last opened from its card

import { PUZZLES } from './puzzles.js';
import { addMedals } from './medals.js';

const TABS = ['vandaag', 'verhaal', 'spelen', 'album'];
const SAVED_MS = 3 * 24 * 60 * 60e3;   // a half finished puzzle comes before the story for this long
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const session = {   // can throw, like localStorage
  get() { try { return sessionStorage.getItem('vv:tab'); } catch { return null; } },
  set(v) { try { sessionStorage.setItem('vv:tab', v); } catch { /* ignore */ } },
};

// Runs `make` once, when `node` comes near the screen. Never while its tab or screen is hidden.
const seers = new Map();     // screen → IntersectionObserver
const making = new Map();
export function whenNear(node, make) {
  const root = node.closest('.screen');
  if (!seers.has(root)) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); const f = making.get(e.target); making.delete(e.target); f?.(); }
    }, { root, rootMargin: '120px 0px' });
    seers.set(root, io);
  }
  seers.get(root).unobserve(node);   // asking again (a new day's picture) replaces what was asked before
  making.set(node, make);
  seers.get(root).observe(node);
}

// ---- tabs ------------------------------------------------------------------------------------------------
// deps: menu · album (createAlbum) · show(screen, instant) · store · sfx · reduced() ·
//       first: { vandaag, zoeken, puzzels, mini, album }, each run the first time that part is really on screen ·
//       home: the tab a visit begins on.
export function createTabs({ menu, album, show, store, sfx, reduced, first, home = 'vandaag' }) {
  const app = $('#app'), bar = $('#tabs'), page = album.screen;
  const tab = (id) => $(`#tab-${id}`);
  const scroller = (id) => (id === 'album' ? page : menu);
  const active = (s) => s.classList.contains('active');
  let cur = null, last = 'vandaag';   // last: the tab Escape in the album returns to
  const seen = new Set(), top = {};
  page.setAttribute('role', 'tabpanel');

  // ---- the three parts of Spelen ----
  const half = () => { const h = store.get('speeltab', ''); return ['puzzels', 'mini'].includes(h) ? h : 'zoeken'; };
  function split() {
    const h = half();
    for (const r of $('#play-tabs').querySelectorAll('input')) r.checked = r.value === h;
    $('#play-zoeken').hidden = h !== 'zoeken';
    $('#games').hidden = h !== 'puzzels';
    $('#minis').hidden = h !== 'mini';
  }
  $('#play-tabs').addEventListener('change', (e) => { sfx('tick'); part(e.target.value); menu.scrollTop = 0; });
  function part(h) { store.set('speeltab', h); split(); wake(); }
  split();

  function wake() {
    if (!cur || !active(scroller(cur))) return;
    const what = cur === 'spelen' ? half() : cur;
    if (seen.has(what)) return;
    seen.add(what);
    first[what]?.();
  }
  const restore = () => { const s = scroller(cur), y = top[cur] || 0; if (s.scrollTop !== y) s.scrollTop = y; };

  // `quiet`: do not fill the tab yet (a deep link is about to open a room over it).
  function select(id, { quiet = false } = {}) {
    if (!TABS.includes(id)) id = 'vandaag';
    if (cur && active(scroller(cur))) top[cur] = scroller(cur).scrollTop;
    cur = id;
    session.set(id);
    for (const t of TABS) {
      tab(t).setAttribute('aria-selected', String(t === id));
      tab(t).tabIndex = t === id ? 0 : -1;
    }
    if (id === 'album') album.open({ focus: false });
    else {
      last = id;
      for (const p of menu.querySelectorAll('.panel')) p.hidden = p.id !== `panel-${id}`;
      if (!active(menu)) show(menu, true);
    }
    if (!quiet) wake();
    restore();
  }

  function go(id) {
    if (id === cur) {   // once more on the open tab: back to its beginning
      if (id !== 'album' || !album.home()) scroller(cur).scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
      return;
    }
    sfx('tick');
    select(id);
    const inner = id === 'album' ? $('.menu-inner', page) : $(`#panel-${id}`);
    if (!reduced()) inner.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' });
  }

  bar.addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) go(b.dataset.tab); });
  // On a phone on its side the bar stands up (css/tabs.css); then up and down work as well.
  const rail = matchMedia('(max-height: 500px) and (orientation: landscape)');
  const turn = () => bar.setAttribute('aria-orientation', rail.matches ? 'vertical' : 'horizontal');
  turn();
  rail.addEventListener?.('change', turn);
  bar.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const i = TABS.indexOf(e.target.closest('.tab')?.dataset.tab), n = TABS.length;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1, ...(rail.matches && { ArrowDown: i + 1, ArrowUp: i - 1 }) }[e.key];
    if (i < 0 || to === undefined) return;
    e.preventDefault();
    const id = TABS[(to + n) % n];
    if (id !== cur) go(id);
    tab(id).focus({ preventScroll: true });
  });

  for (const s of [menu, page]) s.addEventListener('scroll', () => { if (cur && scroller(cur) === s && active(s)) top[cur] = s.scrollTop; }, { passive: true });

  // The bar belongs to the menu and the album. While a dialog of the story makes those inert it is too.
  let here = false;
  function sync() {
    if (cur === 'album' && active(menu)) {   // Escape in the album
      select(last);
      tab(last).focus({ preventScroll: true });
    }
    const now = active(menu) || active(page);
    bar.hidden = !now && ![menu, page].some((s) => s.classList.contains('leaving'));
    bar.inert = !now || !!menu.inert;
    app.classList.toggle('with-tabs', now);
    if (now && !here && cur) { restore(); wake(); }
    here = now;
  }
  const watch = new MutationObserver(sync);
  for (const s of [menu, page]) watch.observe(s, { attributes: true, attributeFilter: ['class', 'inert'] });

  createSheets({ menu, page, sfx });

  return {
    start(deepLink) {
      if (deepLink) store.set('speeltab', 'zoeken');
      split();
      select(deepLink ? 'spelen' : session.get() || home, { quiet: deepLink });
      here = true;   // filled just now, or by wake() once the room of the link is open
      sync();
    },
    go, part, wake,
    // The dot on Vandaag: today's puzzle is still waiting.
    dot(on) { $('#tab-dot').hidden = !on; $('#tab-dot-text').hidden = !on; },
  };
}

// ---- sheets ------------------------------------------------------------------------------------------------
// A button with data-sheet="<id>" opens it. Closing: its own buttons, Escape, or a tap beside it.
function createSheets({ menu, page, sfx }) {
  let open = null, from = null;
  const stops = () => [...open.querySelectorAll('button, input, summary, a[href]')].filter((n) => n.getClientRects().length && !n.disabled);
  function close() {
    if (!open) return;
    open.hidden = true;
    open = null;
    menu.inert = page.inert = false;
    from?.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-sheet]');
    if (!b) return;
    sfx('click');
    from = b;
    open = document.getElementById(b.dataset.sheet);
    open.hidden = false;
    $('.sheet-card', open).scrollTop = 0;
    menu.inert = page.inert = true;
    $('h2', open).focus({ preventScroll: true });
  });
  for (const s of document.querySelectorAll('.sheet')) {
    // Pressed AND released beside it: letting go there after a drag inside does not close it.
    let down = null;
    s.addEventListener('pointerdown', (e) => { down = e.target; });
    s.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { if (!e.target.closest('#btn-tutorial')) sfx('click'); close(); } else if (e.target === s && down === s) close();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const all = stops(), at = document.activeElement;
    // A group of radios is one stop: from any of them the last one counts as the edge.
    const edge = e.shiftKey ? all[0] : all[all.length - 1];
    if (at === edge || !open.contains(at) || (e.shiftKey && at === $('h2', open))) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
  }, true);
}

// ---- "Ga verder" on Vandaag, and which story is the large one ---------------------------------------------
// Large is what you are half way in. Then the next case for who has solved one (js/casemode.js says which are solved),
// and otherwise the first story.
// One card, never a list: a puzzle that is half finished (and not forgotten), or else the story. It says
// what the story's own card on Verhaal says and presses its button, so js/storymode.js decides everything.
export function createGoOn({ store, puzzles, toRooms, roomPicture }) {
  const card = $('#go-on'), stories = [...document.querySelectorAll('.story-card')];
  const playOf = (s) => s.querySelector('.mode-actions .btn.primary:not(:disabled)');
  const begun = (s) => !!s.querySelector('.story-bar .on');
  let act = null;

  function render() {
    const told = stories.filter((s) => s.querySelector('.mode-title')), open = told.filter(playOf);
    const next = told.some((s) => s.dataset.solved) && open.find((s) => s.dataset.solved === '');
    const main = open.find((s) => begun(s) && s.id === store.get('verder', '')) || open.find(begun) || next || open[0] || (told.length === 1 ? told[0] : null);
    for (const s of told) { s.classList.toggle('is-main', s === main); s.classList.toggle('is-small', s !== main); }

    const text = (sel) => main?.querySelector(sel)?.textContent.trim() || '';
    const saved = puzzles.saved();
    let c;
    if (saved) c = { kicker: 'Ga verder', title: saved.title, step: saved.text, go: 'Verder', puzzle: saved.id, act: saved.play };
    else if (main && playOf(main)) {
      c = { kicker: begun(main) ? 'Ga verder' : 'Verhaal', title: text('.mode-title'), step: text('.story-step > span:last-child') || text('.mode-sub'), go: begun(main) ? 'Verder' : 'Speel', act: () => { store.set('verder', main.id); playOf(main)?.click(); } };
    } else if (told.length) c = { kicker: 'Nog een rondje?', title: 'Kies een kamer', step: 'Alles ligt steeds ergens anders.', go: 'Kies', act: toRooms };
    card.hidden = !c;
    if (!c) return;
    act = c.act;
    card.innerHTML = `
      <span class="go-body"><span class="mode-kicker">${esc(c.kicker)}</span><span class="go-title">${esc(c.title)}</span><span class="go-step">${esc(c.step)}</span></span>
      <span class="go-mark">${ico('play')}<span class="go-word">${c.go}</span></span>`;
    const art = c.puzzle || !main || !playOf(main) ? null : main.querySelector('.story-art');
    if (art) card.prepend(art.cloneNode(true));
    else card.insertAdjacentHTML('afterbegin', `<span class="tile-art" aria-hidden="true"${c.puzzle ? ` data-puzzle="${c.puzzle}"` : ''}>${c.puzzle ? saved.icon : ''}</span>`);
    if (act === toRooms) roomPicture($('.tile-art', card));
  }
  card.addEventListener('click', () => act?.());
  const watch = new MutationObserver(render);
  for (const s of stories) {
    watch.observe(s, { childList: true });
    s.addEventListener('click', (e) => { if (e.target.closest('button')) { store.set('verder', s.id); } }, true);
  }
  render();
  return { render };
}

// ---- the puzzles (js/puzzles.js) -------------------------------------------------------------------------
// One tile per puzzle, in two rows: for everybody, and to think about (that one begins with Zoek de verschillen).
// A module that is missing or does not follow the contract has no tile, and nothing is said about it.
// `small`: for who cannot read yet, the ones without any words come first.
const WORDLESS = ['opruim', 'schaduw', 'samen', 'kleur', 'memory'];
export function createPuzzles({ host, o, onMedals, onFail, small = false }) {
  const tiles = new Map();      // id → its button
  const jobs = new Map();       // id → Promise, once it is being fetched
  const ready = [];             // { id, info, game, tile }
  let playing = null;

  const ask = (f, or) => { try { return f() || or; } catch { return or; } };
  const resumeOf = (t) => String(ask(() => t.game.resume?.(), ''));

  function paint(t) {
    const going = resumeOf(t), best = String(ask(() => t.game.best?.(), ''));
    $('.mode-sub', t.tile).textContent = going || best || t.info.tagline || '';
    $('.tile-flag', t.tile).hidden = !going;
  }
  function play(t, opts) {
    const fail = () => { playing = null; onFail(); };
    playing = t.game;
    try { Promise.resolve(t.game.open(opts)).catch(fail); } catch { fail(); }
  }

  const order = small ? [...WORDLESS.map((id) => PUZZLES.find((p) => p.id === id)).filter(Boolean), ...PUZZLES.filter((p) => !WORDLESS.includes(p.id))] : PUZZLES;
  for (const { id, kids, mini } of order) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile puzzle loading';
    tile.dataset.puzzle = id;
    tile.disabled = true;
    tile.innerHTML = '<span class="tile-art"></span><span class="tile-body"><span class="mode-title">Laden…</span></span>';
    (mini ? $('#games-mini') : $(kids ? '#games-kids' : '#games-think', host)).append(tile);
    tiles.set(id, tile);
  }
  $('.vs-card .mode-sub', host).textContent = 'Zie jij het verschil?';   // one line, like the others

  async function fetchOne({ id, load }) {
    const tile = tiles.get(id);
    try {
      const m = await load(), info = m.info;
      if (!info?.title || typeof m.create !== 'function') throw new Error('contract');
      const game = m.create({
        ...o, count: o.measure?.of(info.title),
        goMenu() { playing = null; o.goMenu(); (tile.offsetParent ? tile : $('#go-on')).focus({ preventScroll: true }); },
      });
      if (typeof game?.open !== 'function') throw new Error('contract');
      const t = { id, info, game, tile };
      tile.innerHTML = `<span class="tile-art" aria-hidden="true">${info.icon || ''}</span>
        <span class="tile-body"><span class="mode-title">${esc(info.title)}</span><span class="mode-sub"></span></span>
        <span class="tile-flag" hidden>${ico('play')}Verder</span>`;
      paint(t);
      tile.classList.remove('loading');
      tile.disabled = false;
      tile.addEventListener('click', () => { o.sfx('click'); play(t); });
      ready.push(t);
      addMedals(m.medals);
    } catch { tile.remove(); }
  }
  const load = (list) => Promise.all(list.map((p) => {
    if (!jobs.has(p.id)) jobs.set(p.id, fetchOne(p));
    return jobs.get(p.id);
  }));

  // Has this puzzle ever stored anything (vv:<id>:…)?
  const known = ({ id }) => o.store.has(id);

  return {
    load: () => load(PUZZLES).then(onMedals),
    // Only the ones that may have a game waiting: for the card on Vandaag.
    loadKnown: () => load(PUZZLES.filter(known)),
    // The half finished puzzle of the last days, the latest one if there are more.
    saved() {
      const all = ready.map((t) => ({ t, text: resumeOf(t), at: +ask(() => t.game.resumeAt?.(), 0) || 0 }))
        .filter((s) => s.text && Date.now() - s.at < SAVED_MS).sort((a, b) => b.at - a.at);
      if (!all.length) return null;
      const { t, text } = all[0];
      return { id: t.id, title: t.info.title, icon: t.info.icon || '', text, play: () => { o.sfx('click'); play(t, { resume: true }); } };
    },
    refresh() { ready.forEach(paint); },
    // The engine goes to the menu by itself (Escape): the puzzle that was open tidies up.
    leave() { const g = playing; playing = null; try { g?.close?.(); } catch { /* it is gone anyway */ } },
  };
}
