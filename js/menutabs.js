// The four tabs of the menu (Vandaag, Verhaal, Spelen, Album), the "Ga verder" card and the puzzle tiles.
//
// Vandaag, Verhaal and Spelen are panels inside #menu, one shown at a time; Album is the album's own
// screen (js/album.js) with the same tab bar under it. game.js switches screens as it always did: the bar
// follows by watching which screen is active, so a game, the chapters or an overlay just covers it, and
// going back to the menu lands on the tab you left.
//
//   sessionStorage vv:tab = 'spelen'   the last tab, for as long as the browser tab lives

import { PUZZLES } from './puzzles.js';
import { addMedals } from './medals.js';

const TABS = ['vandaag', 'verhaal', 'spelen', 'album'];
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const session = {   // can throw, like localStorage
  get() { try { return sessionStorage.getItem('vv:tab'); } catch { return null; } },
  set(v) { try { sessionStorage.setItem('vv:tab', v); } catch { /* ignore */ } },
};

// Runs `make` once, when `node` comes near the screen. Never while its tab or screen is hidden.
let io = null;
const making = new Map();
export function whenNear(node, make) {
  io ||= new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); const f = making.get(e.target); making.delete(e.target); f?.(); }
  }, { root: $('#menu'), rootMargin: '250px 0px' });
  io.unobserve(node);   // asking again (a new day's picture) replaces what was asked before
  making.set(node, make);
  io.observe(node);
}

// deps: menu · album (createAlbum) · show(screen, instant) · sfx · reduced() ·
//       first: { <tab>: fn }, run the first time that tab is really on screen.
export function createTabs({ menu, album, show, sfx, reduced, first }) {
  const app = $('#app'), bar = $('#tabs'), page = album.screen;
  const tab = (id) => $(`#tab-${id}`);
  const scroller = (id) => (id === 'album' ? page : menu);
  const active = (s) => s.classList.contains('active');
  let cur = null, last = 'vandaag';   // last: the tab the album's back button returns to
  const seen = new Set(), top = {};
  page.setAttribute('role', 'tabpanel');

  function wake() {
    if (!cur || seen.has(cur) || !active(scroller(cur))) return;
    seen.add(cur);
    first[cur]?.();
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
    if (id === cur) { scroller(cur).scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); return; }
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
    if (cur === 'album' && active(menu)) {   // the album's own back button, or Escape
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

  goOn((id) => go(id));

  return {
    start: (deepLink) => { select(deepLink ? 'spelen' : session.get(), { quiet: deepLink }); sync(); },
    wake,
    // The dot on Vandaag: today's puzzle is still waiting.
    dot(on) { $('#tab-dot').hidden = !on; $('#tab-dot-text').hidden = !on; },
  };
}

// ---- "Ga verder" on Vandaag ---------------------------------------------------------------------------
// Says what the story card on Verhaal says and presses its button. With two stories it is about the
// first one that has something to play.
function goOn(go) {
  const card = $('#go-on'), stories = [...document.querySelectorAll('.story-card')];
  const playOf = (s) => s.querySelector('.mode-actions .btn.primary:not(:disabled)');
  let from = null;
  function render() {
    const told = stories.filter((s) => s.querySelector('.mode-title'));
    from = told.find(playOf) || told[0];
    card.hidden = !from;
    if (!from) return;
    const play = playOf(from), begun = !!from.querySelector('.story-bar .on');
    const text = (sel) => esc(from.querySelector(sel)?.textContent.trim() || '');
    card.innerHTML = `
      <span class="go-body"><span class="mode-kicker">${play && begun ? 'Ga verder' : 'Verhaal'}</span>
        <span class="go-title">${text('.mode-title')}</span>
        <span class="go-step">${text('.story-step > span:last-child') || text('.mode-sub')}</span></span>
      <span class="go-mark"><svg class="ico" aria-hidden="true"><use href="#i-${play ? 'play' : 'book'}"/></svg></span>`;
    const art = from.querySelector('.story-art');
    if (art) card.prepend(art.cloneNode(true));
  }
  card.addEventListener('click', () => { const play = from && playOf(from); if (play) play.click(); else go('verhaal'); });
  const watch = new MutationObserver(render);
  for (const s of stories) watch.observe(s, { childList: true });
  render();
}

// ---- the puzzles (js/puzzles.js) -------------------------------------------------------------------------
// One tile per puzzle after Zoek de verschillen. A module that is missing or does not follow the contract
// has no tile, and nothing is said about it.
export function createPuzzles({ host, o, onMedals, onFail }) {
  let all = null, playing = null;
  const tiles = [];

  const best = ({ game, line, info }) => {
    let b = '';
    try { b = game.best?.() || ''; } catch { /* no best then */ }
    line.textContent = b || info.tagline || '';
    line.classList.toggle('best', !!b);
  };

  async function add({ id, load }, tile) {
    try {
      const m = await load(), info = m.info;
      if (!info?.title || typeof m.create !== 'function') throw new Error('contract');
      const t = { info, line: null };
      t.game = m.create({
        ...o,
        goMenu() { playing = null; o.goMenu(); tile.focus({ preventScroll: true }); },
      });
      if (typeof t.game?.open !== 'function') throw new Error('contract');
      tile.innerHTML = `<span class="tile-art" aria-hidden="true">${info.icon || ''}</span>
        <span class="tile-body"><span class="mode-title">${esc(info.title)}</span><span class="mode-sub"></span></span>`;
      t.line = tile.querySelector('.mode-sub');
      best(t);
      tile.classList.remove('loading');
      tile.disabled = false;
      const fail = () => { playing = null; onFail(); };
      tile.addEventListener('click', () => {
        o.sfx('click');
        playing = t.game;
        try { Promise.resolve(t.game.open()).catch(fail); } catch { fail(); }
      });
      tiles.push(t);
      addMedals(m.medals);
    } catch { tile.remove(); }
  }

  return {
    load() {
      all ||= Promise.all(PUZZLES.map((p) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'tile puzzle loading';
        tile.dataset.puzzle = p.id;
        tile.disabled = true;
        tile.innerHTML = '<span class="tile-art"></span><span class="tile-body"><span class="mode-title">Laden…</span></span>';
        host.append(tile);
        return add(p, tile);
      })).then(onMedals);
      return all;
    },
    refresh() { tiles.forEach(best); },
    // The engine goes to the menu by itself (Escape): the puzzle that was open tidies up.
    leave() { const g = playing; playing = null; try { g?.close?.(); } catch { /* it is gone anyway */ } },
  };
}
