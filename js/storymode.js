// Story mode: the menu card, the chapter screen, the talk panels before and after a round, the
// chapter result and the ending. One createStory() per story: js/story.js is the first,
// js/story2.js the second (its objects to use and its locks are js/uses.js's business).
//
// A chapter is an ordinary round with a fixed list; game.js plays it and reports back through
// finish(). Progress is only written there, so leaving halfway leaves no trace.
//
// `id` ('story', 'story2') is the storage key, the id of the chapter screen and the start of the ids on
// the card. The panels themselves are shared: only one story is ever talking.
//
//   vv:<id> = { done: { <chapterId>: { stars } }, end: bool }   stars 0 = finished in Zen
//
// A chapter opens when the one before it is done. A chapter whose scene does not load reads
// "Binnenkort"; the story then waits there. Free play is never affected.

import { STORY as FIRST } from './story.js';
import { svgUri } from './album.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const TAP_GUARD_MS = 400;   // a tap meant for the last object must not skip the first panel

// The last screen of the first story. Another story brings its own: `ending: { faces, text }`.
const ENDING = {
  faces: ['oma', 'pip', 'opa'],
  text: ['De speeldoos speelt weer. Oma Toos neuriet mee, precies zoals vroeger.',
    'En op de vensterbank zit een ekster. Hij heeft iets glimmends in zijn snavel, en hij kijkt jou aan.'],
};

export function createStory(o) {
  const { before, card, store, loadScene, thumbImg, starIcons, sfx, fmt, story: STORY = FIRST, id = 'story', kicker = 'Verhaal' } = o;
  const CH = STORY.chapters;
  const N = CH.length;
  const people = Object.keys(STORY.people);
  const finale = STORY === FIRST ? 'slot' : 'einde';   // 'slot' is also a lock, and a later story has those
  const end = STORY === FIRST ? ENDING : { faces: people.slice(0, 3), text: ['Alles is gevonden, en elk raadsel is opgelost.'], ...STORY.ending };
  const app = document.querySelector('#app');
  const data = () => {
    const d = store.get(id, null);
    return { done: d && typeof d.done === 'object' && d.done ? d.done : {}, end: !!d?.end };
  };
  const isDone = (i) => Object.hasOwn(data().done, CH[i].id);
  const nextIndex = () => { const i = CH.findIndex((_, k) => !isDone(k)); return i < 0 ? N : i; };
  const doneCount = () => CH.filter((_, i) => isDone(i)).length;
  const starSum = () => CH.reduce((n, c) => n + (+data().done[c.id]?.stars || 0), 0);

  // Which chapters have a playable scene: undefined (still loading) / true / false.
  const ready = CH.map(() => undefined);
  // Asked for when the chapters come on screen, not at startup: every room is a big file.
  let checking = null;
  const checked = () => (checking ||= Promise.all(CH.map((c, i) => loadScene(c.scene).then(
    (s) => { ready[i] = c.targets.every((t) => s.objects.some((x) => x.id === t)); },
    () => { ready[i] = false; },
  ))));
  const stateOf = (i) => (ready[i] === false ? 'soon' : isDone(i) ? 'done' : i === 0 || isDone(i - 1) ? 'open' : 'locked');

  // The portraits are optional: without js/pip.js a panel shows the speaker's initial.
  let faces = {};
  const facesReady = import('./pip.js').then((m) => { faces = m.PORTRAITS || {}; }).catch(() => {});
  const nameOf = (who) => STORY.people[who] || '';
  const face = (who) => (typeof faces[who] === 'string'
    ? `<img class="face" alt="" src="${svgUri('0 0 200 200', faces[who])}">`
    : `<span class="face blank" aria-hidden="true">${esc(nameOf(who).slice(0, 1))}</span>`);

  // ---- overlays ----------------------------------------------------------------------------------
  // While one is up everything behind it is inert, so Tab and a screen reader stay inside.
  let openOverlay = null;
  function overlay(name, label) {
    const d = document.getElementById(name) || document.createElement('div');
    d.id = name;
    d.className = 'overlay';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', label);
    app.append(d);
    return d;
  }
  function raise(d) {
    if (openOverlay && openOverlay !== d) openOverlay.hidden = true;
    openOverlay = d;
    d.hidden = false;
    d.scrollTop = 0;
    d.classList.remove('in'); void d.offsetWidth; d.classList.add('in');
    for (const s of document.querySelectorAll('.screen')) s.inert = true;
  }
  function lower() {
    stopConfetti?.(); stopConfetti = null;
    if (openOverlay) openOverlay.hidden = true;
    openOverlay = null;
    for (const s of document.querySelectorAll('.screen')) s.inert = false;
  }
  let stopConfetti = null;
  const party = (d) => { stopConfetti?.(); stopConfetti = o.confetti(d.querySelector('canvas')); };

  // ---- talk panels ----------------------------------------------------------------------------------
  const talkBox = overlay('talk', 'Verhaal');
  let talkEnd = null;         // finishes the running conversation
  function talk(panels, { scene, head = '', dark = false, last = 'Verder' }) {
    return new Promise((resolve) => {
      let i = 0, t0 = performance.now();
      talkBox.classList.toggle('dark', !!dark);
      talkBox.innerHTML = `
        <div class="talk-bg" aria-hidden="true"></div>
        <div class="talk-inner">
          ${head}
          <div class="talk-panel">
            <div class="talk-face"></div>
            <div class="talk-bubble">
              <div aria-live="polite"><p class="talk-name"></p><p class="talk-text"></p></div>
              <div class="talk-foot">
                <span class="talk-dots" aria-hidden="true">${panels.length > 1 ? panels.map(() => '<i></i>').join('') : ''}</span>
                <button class="btn ghost" type="button" data-skip>Overslaan</button>
                <button class="btn primary" type="button" data-next></button>
              </div>
            </div>
          </div>
        </div>`;
      if (scene) talkBox.querySelector('.talk-bg').append(thumbImg(scene));
      const q = (s) => talkBox.querySelector(s);
      const paint = () => {
        const p = panels[i];
        const f = q('.talk-face');
        if (f.dataset.who !== p.who) { f.dataset.who = p.who; f.innerHTML = face(p.who); }
        q('.talk-name').textContent = nameOf(p.who);
        q('.talk-text').textContent = p.text;
        q('[data-next]').textContent = i === panels.length - 1 ? last : 'Verder';
        q('[data-skip]').hidden = i === panels.length - 1;
        [...q('.talk-dots').children].forEach((d, k) => d.classList.toggle('on', k <= i));
        q('.talk-bubble').classList.remove('turn'); void q('.talk-bubble').offsetWidth; q('.talk-bubble').classList.add('turn');
        q('[data-next]').focus({ preventScroll: true });
      };
      talkEnd = () => { talkEnd = null; talkBox.onclick = null; resolve(); };
      talkBox.onclick = (e) => {
        if (performance.now() - t0 < TAP_GUARD_MS) return;
        sfx('tick');
        if (e.target.closest('[data-skip]') || i === panels.length - 1) { talkEnd?.(); return; }
        i++;
        paint();
      };
      raise(talkBox);
      paint();
    });
  }

  // ---- playing a chapter ---------------------------------------------------------------------------------
  let busy = false;
  async function play(i) {
    const c = CH[i];
    if (busy || !c) return;
    busy = true;
    try {
      await facesReady;
      const scene = await loadScene(c.scene).catch(() => null);
      if (!scene || !c.targets.every((t) => scene.objects.some((x) => x.id === t))) {
        ready[i] = false;
        lower();
        open();
        return;
      }
      await talk(c.intro, {
        scene, dark: c.night, last: 'Zoeken!',
        head: `<p class="talk-head"><small>Hoofdstuk ${i + 1} van ${N}</small><b>${esc(c.title)}</b></p>`,
      });
      lower();
      o.startRound(scene, { index: i, chapter: c, from: api });
    } finally { busy = false; }
  }

  // The round is won. `r`: { scene, stars (0 in Zen), time, misses, hintsUsed, hints, zen, rule }
  async function finish(i, r) {
    const c = CH[i], d = data();
    const first = !isDone(i);
    store.set(id, { ...d, done: { ...d.done, [c.id]: { stars: Math.max(r.stars, +d.done[c.id]?.stars || 0) } } });
    if (doneCount() === N) o.onAllDone();
    await talk(c.outro, { scene: null });
    result(i, r, first);
  }

  // ---- chapter result --------------------------------------------------------------------------------------
  const resultBox = overlay('chapter-end', 'Hoofdstuk klaar');
  function result(i, r, first) {
    const c = CH[i], lastOne = i === N - 1;
    const wait = !lastOne && ready[i + 1] === false;
    resultBox.innerHTML = `
      <canvas class="confetti" aria-hidden="true"></canvas>
      <div class="win-card">
        <p class="win-scene">Hoofdstuk ${i + 1} · ${esc(c.title)}</p>
        <h2>Hoofdstuk klaar!</h2>
        ${r.stars ? `<div class="stars" role="img" aria-label="${r.stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < r.stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>` : ''}
        <p class="chap-stats">${r.zen ? 'Zen-modus: zonder klok en sterren' : `<b>${fmt(r.time)}</b> · ${r.misses} ${r.misses === 1 ? 'misser' : 'missers'} · ${r.hintsUsed} ${r.hintsUsed === 1 ? 'hint' : 'hints'}`}</p>
        <div class="clue-new"><span class="clue-ico">${ico('feather')}</span><p><small>${first ? 'Nieuwe aanwijzing' : 'Aanwijzing'}</small>${esc(c.clue)}</p></div>
        ${r.rule ? `<p class="rule">${r.rule}</p>` : ''}
        ${wait ? `<p class="win-penalty">Hoofdstuk ${i + 2} komt binnenkort.</p>` : ''}
        <div class="win-actions">
          ${wait ? '' : `<button class="btn primary big" type="button" data-go>${lastOne ? `Naar het ${finale}` : 'Volgend hoofdstuk'}</button>`}
          <button class="btn big" type="button" data-list>Hoofdstukken</button>
        </div>
      </div>`;
    resultBox.querySelector('[data-go]')?.addEventListener('click', () => { sfx('click'); if (lastOne) ending(); else { stopConfetti?.(); play(i + 1); } });
    resultBox.querySelector('[data-list]').addEventListener('click', () => { sfx('click'); lower(); open(); });
    raise(resultBox);
    for (let k = 0; k < r.stars; k++) setTimeout(() => { if (openOverlay === resultBox) sfx('star', k); }, 300 + k * 300);
    party(resultBox);
    (resultBox.querySelector('[data-go]') || resultBox.querySelector('[data-list]')).focus({ preventScroll: true });
  }

  // ---- the ending ----------------------------------------------------------------------------------------------
  const endBox = overlay('story-end', 'Einde van het verhaal');
  function ending() {
    store.set(id, { ...data(), end: true });
    const s = starSum();
    endBox.innerHTML = `
      <canvas class="confetti" aria-hidden="true"></canvas>
      <div class="win-card end-card">
        <div class="end-faces" aria-hidden="true">${end.faces.map(face).join('')}</div>
        <p class="win-scene">${esc(STORY.title)}</p>
        <h2>Einde</h2>
        ${end.text.map((t) => `<p class="end-text">${esc(t)}</p>`).join('')}
        <p class="end-thanks">Bedankt voor het zoeken. ${s ? `Je verdiende <b>${s} van de ${N * 3}</b> sterren.` : ''}</p>
        <div class="win-actions">
          <button class="btn primary big" type="button" data-menu>Naar het menu</button>
          <button class="btn big" type="button" data-list>Hoofdstukken</button>
        </div>
      </div>`;
    endBox.querySelector('[data-menu]').addEventListener('click', () => { sfx('click'); lower(); o.goMenu(); });
    endBox.querySelector('[data-list]').addEventListener('click', () => { sfx('click'); lower(); open(); });
    raise(endBox);
    sfx('win');
    party(endBox);
    endBox.querySelector('[data-menu]').focus({ preventScroll: true });
  }

  // ---- chapter screen --------------------------------------------------------------------------------------------
  const screen = document.createElement('section');
  screen.id = id;
  screen.className = 'screen page';
  screen.setAttribute('aria-labelledby', `${id}-title`);
  screen.innerHTML = `
    <div class="menu-inner page-inner">
      <header class="page-head">
        <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
        <div class="page-heading">
          <h1 id="${id}-title" tabindex="-1">${esc(STORY.title)}</h1>
          <p class="page-sub">${esc(STORY.tagline)}</p>
        </div>
      </header>
      <div class="story-cols">
        <ol class="chapters"></ol>
        <aside class="clues" aria-labelledby="${id}-clues"></aside>
      </div>
    </div>`;
  before.before(screen);
  screen.querySelector('.page-back').addEventListener('click', () => { sfx('click'); o.goMenu(); });

  const thumbs = new Map();   // chapter index → <img>, kept between visits
  function render() {
    const ol = screen.querySelector('.chapters'), d = data();
    ol.innerHTML = '';
    CH.forEach((c, i) => {
      const st = stateOf(i), stars = +d.done[c.id]?.stars || 0;
      const li = document.createElement('li');
      const says = { done: 'Uitgespeeld', open: 'Klaar om te spelen', locked: `Speel eerst hoofdstuk ${i}`, soon: 'Binnenkort' }[st];
      li.innerHTML = `<button class="chap ${st}" type="button" ${st === 'locked' || st === 'soon' ? 'disabled' : ''}>
        <span class="chap-thumb">${st === 'locked' ? `<span class="chap-lock">${ico('lock')}</span>` : ''}${c.night ? `<span class="chap-night" title="In het donker">${ico('moon')}</span>` : ''}</span>
        <span class="chap-body">
          <span class="chap-num">Hoofdstuk ${i + 1}${c.night ? '<span class="sr">, in het donker</span>' : ''}</span>
          <span class="chap-title">${esc(c.title)}</span>
          <span class="chap-state">${st === 'done' && stars ? `<span class="stars-mini" role="img" aria-label="${stars} van 3 sterren">${starIcons(stars)}</span>` : ''}${says}</span>
        </span>
        ${st === 'open' ? `<span class="chap-go">${ico('play')}</span>` : st === 'done' ? `<span class="chap-go again">${ico('redo')}</span>` : ''}
      </button>`;
      li.firstElementChild.addEventListener('click', () => { sfx('click'); play(i); });
      ol.append(li);
      if (st !== 'soon') {
        loadScene(c.scene).then((s) => {
          if (!thumbs.has(i)) { const img = thumbImg(s); img.loading = 'lazy'; thumbs.set(i, img); }
          li.querySelector('.chap-thumb').prepend(thumbs.get(i));
        }).catch(() => {});
      }
    });
    const got = CH.filter((_, i) => isDone(i));
    screen.querySelector('.clues').innerHTML = `
      <h2 id="${id}-clues">${ico('feather')}Aanwijzingen</h2>
      ${got.length ? `<ol>${CH.map((c, i) => (isDone(i) ? `<li value="${i + 1}">${esc(c.clue)}</li>` : '')).join('')}</ol>` : '<p>Nog geen. Elk hoofdstuk levert er een op.</p>'}
      ${got.length === N ? '<button class="btn" type="button" data-end>Bekijk het ${finale}</button>' : ''}`;
    screen.querySelector('[data-end]')?.addEventListener('click', async () => { sfx('click'); await facesReady; ending(); });
  }

  let watching = false;
  function open() {
    render();
    o.onOpen(screen);
    screen.scrollTop = 0;
    const cur = screen.querySelectorAll('.chap')[nextIndex()];
    // On a phone the next chapter may be far down the list.
    if (cur && nextIndex() > 1) screen.scrollTop = cur.getBoundingClientRect().top - screen.getBoundingClientRect().top - screen.clientHeight * 0.35;
    screen.querySelector('h1').focus({ preventScroll: true });
    if (!watching) { watching = true; checked().then(() => { if (ready.includes(false)) { const y = screen.scrollTop; render(); screen.scrollTop = y; } }); }
  }

  // ---- menu card ---------------------------------------------------------------------------------------------------
  function renderCard() {
    const i = nextIndex(), all = i === N, n = doneCount();
    const soon = !all && ready[i] === false;
    card.innerHTML = `
      <div class="story-art" aria-hidden="true"><div class="story-duo">${(STORY.faces || people).slice(0, 2).map(face).join('')}</div></div>
      <div class="mode-body">
        <p class="mode-kicker">${esc(kicker)}</p>
        <h2 class="mode-title" id="${id}-card-title">${esc(STORY.title)}</h2>
        <p class="mode-sub">${esc(STORY.tagline)}</p>
        <p class="story-step"><span class="story-bar" aria-hidden="true">${CH.map((_, k) => `<i class="${isDone(k) ? 'on' : k === i ? 'now' : ''}"></i>`).join('')}</span>
          <span>${all ? 'Helemaal uitgespeeld' : `Hoofdstuk ${i + 1} van ${N}${soon ? ' · binnenkort' : ''}`}</span></p>
        <div class="mode-actions">
          ${all || soon ? '' : `<button class="btn primary" type="button" id="${id}-play">${ico('play')}<span>${n ? 'Verder' : 'Speel'}</span></button>`}
          <button class="btn ghost" type="button" id="${id}-open">Hoofdstukken</button>
        </div>
      </div>`;
    card.querySelector(`#${id}-play`)?.addEventListener('click', () => { sfx('click'); play(i); });
    card.querySelector(`#${id}-open`).addEventListener('click', () => { sfx('click'); open(); });
  }
  facesReady.then(renderCard);

  // Escape skips a conversation; elsewhere it goes one step back.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !openOverlay) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (talkEnd) talkEnd();
    else if (openOverlay === resultBox || openOverlay === endBox) { lower(); open(); }
  }, true);

  const api = { screen, open, play, finish, renderCard, count: N };
  return api;
}
