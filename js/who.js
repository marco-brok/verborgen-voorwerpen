// "Wie speelt er?": choosing a player, making one, changing one. Who that is and what is kept for whom: js/players.js.
//
// A layer over the menu with one view at a time: the players, or the page of one of them. It comes when a visit begins and
// there is more than one player, when somebody picks the device up again after a while, and from any [data-who] button.
// The picture is what tells the players apart, so somebody who cannot read yet finds their own.
// Choosing somebody else loads the page again: every game has read what it keeps by then.

import { LEVELS, MAX, NAME_MAX, PICS } from './players.js';
import { art, nameOf as animal } from './puzzle-samen-data.js';
import { cleanName } from './hidecode.js';

const AWAY = 30 * 60e3;       // away this long: it may well be somebody else now
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const face = (pic) => `<span class="who-face" data-pic="${pic}" aria-hidden="true">${art(pic)}</span>`;
const count = (n) => `${n} ${n === 1 ? 'medaille' : 'medailles'}`;
const ABOUT = {
  klein: ['Ik lees nog niet', 'Zoeken met plaatjes, en alles begint makkelijk.'],
  lezer: ['Ik lees al', 'Zoeken met woorden, en alles begint makkelijk.'],
  groot: ['Ik wil iets lastigers', 'De meeste spellen beginnen op Normaal.'],
};

// deps: players · menu, page (the album): what lies under it · sfx · notice(text) · quiet(): nothing is being played now
export function createWho({ players, menu, page, sfx, notice, quiet }) {
  if (!players.works()) return { start() {} };        // nothing can be kept here, so there is nobody to tell apart
  const app = document.querySelector('#app');
  const el = document.createElement('div');
  el.className = 'who';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'who-title');
  app.append(el);
  const $ = (s) => el.querySelector(s), on = (s, type, f) => $(s)?.addEventListener(type, f);
  let from = null, must = false, editing = false, back = null, busy = false;

  // ---- the buttons in the menu --------------------------------------------------------------------------
  function mark() {
    const me = players.list().find((p) => p.id === players.now.id) || players.now, used = players.used();
    app.classList.toggle('has-who', used);
    for (const b of document.querySelectorAll('.who-btn')) {
      b.hidden = !used;
      b.innerHTML = face(me.pic);
      b.setAttribute('aria-label', `${players.nameOf(me)} speelt. Iemand anders?`);
    }
    const invite = document.querySelector('#who-invite');
    invite.hidden = used || !!localStorage.getItem('vv:spelertip');
    if (!invite.hidden && !invite.firstChild) {
      invite.innerHTML = `<button class="who-ask" type="button" data-who aria-haspopup="dialog"><span class="who-row">${['beer', 'eend', 'kat'].map(face).join('')}</span>
        <span class="who-text"><b>Spelen jullie samen op dit apparaat?</b><span>Geef iedereen een eigen speler, met eigen sterren.</span></span></button>
        <button class="who-no" type="button" aria-label="Niet nu">${ico('close')}</button>`;
      invite.querySelector('.who-no').addEventListener('click', () => { sfx('click'); try { localStorage.setItem('vv:spelertip', '1'); } catch { /* then it comes back */ } invite.hidden = true; });
    }
    for (const b of document.querySelectorAll('.set-row[data-who]')) b.hidden = false;
  }

  // ---- the players --------------------------------------------------------------------------------------
  function showAll({ focus } = {}) {
    const all = players.list(), alone = !players.used();
    back = editing ? () => { editing = false; showAll({ focus: '.who-edit' }); } : null;
    el.dataset.view = editing ? 'edit' : 'all';
    el.innerHTML = `<div class="who-in">
      <header class="who-head"><h2 id="who-title" tabindex="-1">${editing ? 'Wie wil je aanpassen?' : 'Wie speelt er?'}</h2>
        ${must ? '' : `<button class="who-close" type="button" aria-label="Sluiten">${ico('close')}</button>`}</header>
      <ul class="who-list">${all.map((p) => `<li><button class="who-one" type="button" data-id="${p.id}"${!editing && p.id === players.now.id ? ' aria-current="true"' : ''}>
          ${face(p.pic)}<b>${esc(players.nameOf(p))}</b><small>${editing ? 'Aanpassen' : count(players.medals(p.id))}</small>${editing ? `<i>${ico('pencil')}</i>` : ''}</button></li>`).join('')}
        ${editing || all.length >= MAX ? '' : `<li><button class="who-one who-new" type="button"><span class="who-face" aria-hidden="true">${ico('plus')}</span><b>Nieuwe speler</b></button></li>`}</ul>
      ${alone ? '<p class="who-note">Alles wat hier al is gespeeld, is van Speler\u00a01. Geef Speler\u00a01 een naam bij Aanpassen.</p>' : ''}
      <button class="btn ${editing ? 'primary' : ''} who-edit" type="button">${editing ? 'Klaar' : `${ico('pencil')}Aanpassen`}</button></div>`;
    on('.who-close', 'click', () => { sfx('click'); close(); });
    on('.who-new', 'click', () => { sfx('click'); showOne(null); });
    on('.who-edit', 'click', () => { sfx('click'); editing = !editing; showAll({ focus: '.who-edit' }); });
    for (const b of el.querySelectorAll('[data-id]')) {
      b.addEventListener('click', () => { sfx('click'); if (editing) showOne(all.find((p) => p.id === b.dataset.id)); else choose(b.dataset.id); });
    }
    el.scrollTop = 0;
    ($(focus || 'none') || $('#who-title')).focus({ preventScroll: !focus });
  }

  function choose(id) {
    if (busy) return;
    if (id === players.now.id) { players.choose(id); close(); return; }
    // Without internet and without the copy for offline play there is no page to come back to.
    if (navigator.onLine === false && !navigator.serviceWorker?.controller) { notice('Je hebt even geen internet. Wisselen kan straks weer.'); return; }
    if (!players.choose(id)) { notice('Wisselen lukt hier niet.'); return; }
    busy = true;
    el.classList.add('going');
    try { sessionStorage.removeItem('vv:tab'); sessionStorage.setItem('vv:dag', '1'); } catch { /* the same tab opens, and nobody is greeted */ }
    const u = new URL(location.href);
    u.searchParams.delete('scene');
    u.hash = '';
    history.replaceState(null, '', u.pathname + u.search);
    location.reload();
  }

  // ---- one player: `p`, or a new one -------------------------------------------------------------------------
  function showOne(p) {
    const taken = players.list().filter((q) => q.id !== p?.id).map((q) => q.pic), level = p ? p.level : '';
    back = () => showAll({ focus: p ? `[data-id="${p.id}"]` : '.who-new' });
    el.dataset.view = 'one';
    el.innerHTML = `<form class="who-in" novalidate>
      <header class="who-head"><button class="who-back" type="button" aria-label="Terug">${ico('back')}</button><h2 id="who-title" tabindex="-1">${p ? 'Speler aanpassen' : 'Nieuwe speler'}</h2></header>
      <fieldset class="who-pics"><legend>Kies een dier</legend>${PICS.map((id) => `<label><input type="radio" name="pic" value="${id}" aria-label="${animal(id)}"${taken.includes(id) ? ' disabled' : ''}${id === (p ? p.pic : players.free()) ? ' checked' : ''}>${face(id)}</label>`).join('')}</fieldset>
      <label class="who-name"><span>Naam</span><input type="text" name="name" maxlength="${NAME_MAX}" value="${esc(p?.name || '')}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label>
      <fieldset class="who-levels"><legend>Hoe wil je beginnen?</legend>${Object.keys(LEVELS).map((id) => `<label><input type="radio" name="level" value="${id}"${id === (p ? level : 'lezer') ? ' checked' : ''}><span><b>${ABOUT[id][0]}</b><small>${ABOUT[id][1]}</small></span></label>`).join('')}
        <p class="who-note">Dit is alleen het begin. In elk spel kies je zelf een ander niveau, en dat blijft dan zo.</p></fieldset>
      <button class="btn primary big" type="submit">${p ? 'Bewaar' : 'Klaar'}</button>
      ${p && players.list().length > 1 ? '<button class="btn ghost who-gone" type="button">Speler weghalen</button>' : ''}</form>`;
    const field = $('[name="name"]');
    const hint = () => { field.placeholder = animal($('[name="pic"]:checked')?.value || PICS[0]); };
    hint();
    on('.who-pics', 'change', () => { sfx('tick'); hint(); });
    on('.who-levels', 'change', () => sfx('tick'));
    on('.who-back', 'click', () => { sfx('click'); back(); });
    on('.who-gone', 'click', () => { sfx('click'); askGone(p); });
    on('form', 'submit', (e) => {
      e.preventDefault();
      const v = { name: cleanName(field.value) || field.placeholder, pic: $('[name="pic"]:checked')?.value, level: $('[name="level"]:checked')?.value || '' };
      const done = p ? players.change(p.id, v) : players.add(v);
      if (!done) { notice('Bewaren lukt niet: er is geen plek meer op dit apparaat.'); return; }
      sfx('click');
      mark();
      if (p?.id === players.now.id && v.level !== level) stale = true;
      editing = false;
      showAll({ focus: `[data-id="${p ? p.id : done.id}"]` });
    });
    el.scrollTop = 0;
    $('#who-title').focus({ preventScroll: true });
  }

  // Everything goes, so it asks once more, and the safe answer is the big one.
  function askGone(p) {
    const name = esc(players.nameOf(p));
    back = () => showOne(p);
    el.dataset.view = 'gone';
    el.innerHTML = `<div class="who-in"><header class="who-head"><h2 id="who-title" tabindex="-1">${name} weghalen?</h2></header>
      <div class="who-bye">${face(p.pic)}<p>Alle sterren, medailles en puzzels van ${name} gaan weg. Dat kun je niet terugdraaien.</p></div>
      <button class="btn primary big who-keep" type="button">Nee, ${name} blijft</button><button class="btn ghost who-sure" type="button">Ja, haal ${name} weg</button></div>`;
    on('.who-keep', 'click', () => { sfx('click'); back(); });
    on('.who-sure', 'click', () => {
      sfx('click');
      const me = p.id === players.now.id;
      if (!players.remove(p.id)) { notice('Weghalen lukt nu niet.'); return; }
      if (me) must = true;           // whoever was playing is gone: somebody has to be chosen
      mark();
      editing = false;
      showAll();
    });
    $('#who-title').focus({ preventScroll: true });
  }

  // ---- open and close ------------------------------------------------------------------------------------------
  let stale = false;       // the player of now begins on another level: the menu has to be made again
  function open({ asked = null, ask = false } = {}) {
    if (!el.hidden) return;
    from = asked;
    must = ask;
    editing = false;
    el.hidden = false;
    menu.inert = page.inert = true;
    showAll();
  }
  function close() {
    if (must && !players.list().some((p) => p.id === players.now.id)) return;
    if (stale) { stale = false; busy = true; location.reload(); return; }
    el.hidden = true;
    el.replaceChildren();
    menu.inert = page.inert = false;
    mark();
    const to = from?.isConnected && from.getClientRects().length ? from : document.querySelector('#tabs [aria-selected="true"]');
    to?.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-who]'); if (b) { sfx('click'); open({ asked: b }); } });
  window.addEventListener('keydown', (e) => {
    if (el.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (back) back(); else if (!must) close();
      return;
    }
    if (e.key !== 'Tab') return;
    const all = [...el.querySelectorAll('button, input:not(:disabled)')].filter((n) => n.type !== 'radio' || n.checked || !el.querySelector(`[name="${n.name}"]:checked`)), at = document.activeElement;
    const edge = e.shiftKey ? all[0] : all[all.length - 1];
    if (at === edge || !el.contains(at) || (e.shiftKey && at.id === 'who-title')) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
  }, true);

  // Put away and picked up again later, on the menu: ask once more who it is.
  let left = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { left = Date.now(); return; }
    if (left && Date.now() - left > AWAY && players.list().length > 1 && quiet()) open({ ask: true });
  });

  mark();
  return {
    // `link`: the page was opened for something else (a room, something hidden by a friend). Then nobody is asked anything.
    start({ link = false } = {}) {
      if (!link && players.ask()) { open({ ask: true }); return; }
      players.settle();
      let hello = false;
      try { hello = sessionStorage.getItem('vv:dag') === '1'; sessionStorage.removeItem('vv:dag'); } catch { /* no greeting */ }
      if (hello) notice(`Veel plezier, ${players.nameOf(players.now)}!`);
    },
  };
}
