// The tray of a quest round (a case, js/casemode.js): on top what to do here, then the lost things as words, as always,
// and a round slot for every trace. Under them one line, the question about the slot on show.
//
// Tapping a slot shows its question; when that trace has been found the next open one comes up by itself.
// With help (Samen) a slot shows the dark shape of what to look for, without (Zelf) a magnifying glass.
// A found slot shows the trace in colour.
//
// Every target keeps the engine's `<li data-id>` and its `found` class, so the flyer and the tests treat a slot
// like a word.

import { frameAll, picture } from './roundtypes.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

// deps: tray, list (#tray, #find-list) · listItem(o): a word as the engine writes it · tick()
export function createQuestTray({ tray, list, listItem, tick }) {
  const line = document.createElement('div');
  line.className = 'quest-line';
  line.hidden = true;
  list.after(line);
  // The round says it once in a bubble too, but who looks away for a moment has to be able to read it here.
  const task = document.createElement('p');
  task.className = 'quest-task';
  task.hidden = true;
  list.before(task);

  let Q = null;   // { scene, traces, asks, help, done: Set(id), now: the slot on show }

  const slot = (id) => list.querySelector(`.slot[data-id="${CSS.escape(id)}"]`);
  const askOf = (id) => Q.asks[id] || 'Zoek dit spoor.';

  function slotItem(o, i) {
    return `<li class="slot" data-id="${esc(o.id)}"><button type="button" aria-pressed="false" aria-label="${esc(`Spoor ${i + 1}: ${askOf(o.id)}`)}">`
      + `<span class="pic fly-to">${Q.help ? picture(Q.scene, o, true) : ico('loep')}</span></button><span class="tick" aria-hidden="true">${ico('check')}</span></li>`;
  }

  function show(id, text = askOf(id)) {
    Q.now = id;
    for (const li of list.querySelectorAll('.slot')) {
      li.classList.toggle('now', li.dataset.id === id);
      li.firstElementChild.setAttribute('aria-pressed', String(li.dataset.id === id));
    }
    const p = line.firstElementChild;
    if (p.textContent === text) return;
    p.textContent = text;
    p.classList.remove('turn'); void p.offsetWidth; p.classList.add('turn');
  }
  // The nearest open slot from this one, going round.
  function from(id, dir = 1) {
    const n = Q.traces.length, i = Q.traces.findIndex((o) => o.id === id);
    for (let k = 1; k <= n; k++) {
      const o = Q.traces[(i + dir * k + n * k) % n];
      if (!Q.done.has(o.id)) return o.id;
    }
    return null;
  }

  list.addEventListener('click', (e) => {
    const id = e.target.closest('.slot')?.dataset.id;
    if (!Q || !id || Q.done.has(id)) return;
    tick();
    show(id);
  });

  return {
    // `lead`: what to do in this room. `things`: the words, `traces`: the slots, both in the order to show them.
    // asks: { traceId: question }.
    start({ scene, lead, things, traces, asks, help }) {
      Q = { scene, traces, asks: asks || {}, help, done: new Set(), now: null };
      tray.dataset.type = 'quest';
      tray.setAttribute('aria-label', things.length ? 'Te zoeken sporen en spullen' : 'Te zoeken spoor');
      frameAll(traces);
      list.innerHTML = things.map((o) => `<li data-id="${esc(o.id)}">${listItem(o)}</li>`).join('') + traces.map(slotItem).join('');
      // All questions lie on the same cell, so the tray is as tall as the longest one and never jumps.
      line.innerHTML = `<p class="quest-ask" role="status"></p>${traces.map((o) => `<i aria-hidden="true">${esc(askOf(o.id))}</i>`).join('')}`;
      line.hidden = !traces.length;
      task.textContent = lead || '';
      task.hidden = !lead;
      if (traces.length) show(traces[0].id);
    },
    clear() { Q = null; line.hidden = task.hidden = true; line.innerHTML = task.textContent = ''; },
    // The slot on show, or null when no trace is open any more.
    get now() { return Q && !Q.done.has(Q.now) ? Q.now : null; },
    // Another open slot (the arrow keys). False: there is none.
    turn(dir) {
      const to = Q?.now && from(Q.now, dir);
      if (!to || to === Q.now) return false;
      tick();
      show(to);
      return true;
    },
    // A trace was found: its picture is ready for when it lands (then the engine adds `found`).
    found(id) {
      const o = Q?.traces.find((t) => t.id === id);
      if (!o) return;
      Q.done.add(id);
      const b = slot(id).firstElementChild;
      b.firstElementChild.insertAdjacentHTML('beforeend', picture(Q.scene, o, false));
      b.setAttribute('aria-label', `Spoor gevonden: ${o.name}`);
    },
    // A find is in the tray: on to the next slot, or a line that says what is left.
    land(id) {
      if (!Q) return;
      const li = slot(id);
      if (li) li.firstElementChild.disabled = true;
      if (!list.querySelector('li:not(.found)')) { show(null, 'Alles gevonden!'); return; }
      if (!Q.done.has(Q.now)) return;
      const to = from(Q.now);
      if (to) show(to);
      else show(null, Q.traces.length > 1 ? 'Alle sporen gevonden! Zoek nu de rest.' : 'Spoor gevonden! Zoek nu de rest.');
    },
  };
}
