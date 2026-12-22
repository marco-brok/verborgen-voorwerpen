// The board of a case (js/casemode.js): cork, photos of everybody who could have done it, the evidence that was
// found, and one question at a time. Who and what it is about comes from the case (`data`).
//
//   show(state, task) → Promise of the answer. A new show() drops the promise of the one before it.
//   card(id, { fresh, bg }) → Promise, when the large card is closed again. It lies over whatever screen is there, or over
//   `bg`, a node (the room where it happens).
//
// The question stands at the top, what you can do now lies on the wooden ledge at the bottom, and only the cork
// between them scrolls. So the button is always in reach and can never lie over a card.
//
// A tap never paints the board again: it only changes what it touched, so the focus and the place stay where they are.

import { svgUri } from './album.js';
import * as art from './cases/winterdorpje-art.js';      // for the white hand only: it is evidence, so it has to be the same one

const TAP_GUARD_MS = 400;     // a tap meant for the last object must not close the card it brings up
const RUB_MS = 1500;          // Samen: a wrong line stays this long
const TALK_MS = 6000;         // and what the face says to it this long, because it lies over the letters
const TILT = [-2.6, 2, -1.5, 2.4, -2, 1.6, -1.2, 2.2];
const LEVELS = [
  ['samen', 'Samen', 'Samen speuren', 'Met hulp, fijn met kinderen'],
  ['zelf', 'Zelf', 'Zelf speuren', 'Zonder hulp, iets lastiger'],
];
const LEFT = ['', 'één', 'twee', 'drie', 'vier', 'vijf'];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

// ---- drawn on the board itself --------------------------------------------------------------------------
// pathLength 1, so one animation draws every line (css/speurbord.css).
const line = (cls, ...paths) => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${paths.map((d) => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
const CROSS = line('streep', 'M8 11C28 31 66 63 93 90', 'M9 89C32 68 63 38 92 9');
const RING = line('ring', 'M61 5C27-1 2 20 3 51C4 82 29 99 57 97C86 95 99 72 97 45C95 19 70 2 37 8');

// Cork: specks that never line up. One tile, the same every time.
function cork() {
  let seed = 11, s = '';
  const rnd = (n) => (seed = (seed * 16807) % 2147483647) / 2147483647 * n;
  for (let i = 0; i < 190; i++) {
    const big = i % 9 === 0, rx = (big ? 2.2 : 0.8) + rnd(big ? 2 : 1.3);
    s += `<ellipse cx="${(5 + rnd(210)).toFixed(1)}" cy="${(5 + rnd(210)).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * (0.45 + rnd(0.5))).toFixed(1)}" transform="rotate(${rnd(180) | 0} 110 110)" fill="${['#a8753f', '#b98852', '#dcb27e', '#96652f', '#b27e47'][i % 5]}" opacity="${big ? 0.5 : 0.75}"/>`;
  }
  return svgUri('0 0 220 220', s);
}

// The two ways to play. Nobody of the case: it could be anybody.
const O = 'stroke="#4a2f1f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const head = (x, y, k, { skin, hair, coat, cap, shut = '' }) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-50 96C-50 58-26 44 0 44S50 58 50 96Z" fill="${coat}" ${O}/><path d="M-14 42L0 58L14 42" fill="#fff6e4" ${O}/>
  ${hair}<circle r="33" fill="${skin}" ${O}/>
  <circle cx="-19" cy="12" r="6" fill="#e98b72" opacity=".5"/><circle cx="19" cy="12" r="6" fill="#e98b72" opacity=".5"/>
  <circle cx="-12" cy="1" r="3.8" fill="#4a2f1f"/><circle cx="12" cy="1" r="3.8" fill="#4a2f1f"/>${shut}<path d="M-10 15Q0 25 10 15" fill="none" ${O}/>
  <path d="M-35-8C-46-4-48 10-42 15C-34 14-28 4-26-11ZM35-8C46-4 48 10 42 15C34 14 28 4 26-11Z" fill="${cap[1]}" ${O}/>
  <path d="M-37-9C-38-37-19-51 0-51S38-37 37-9C20-17-20-17-37-9Z" fill="${cap[0]}" ${O}/><path d="M-22-46C-27-33-28-24-27-14M22-46C27-33 28-24 27-14M0-51V-15M-34-28C-14-35 14-35 34-28" fill="none" stroke="${cap[1]}" stroke-width="3.4"/>
  <circle cy="-52" r="4.6" fill="${cap[1]}" ${O}/></g>`;
const glass = (x, y, r, turn, inside) => `<g transform="translate(${x} ${y})"><g transform="rotate(${turn})"><path d="M${r + 2} 0H${r + 44}" fill="none" stroke="#4a2f1f" stroke-width="15" stroke-linecap="round"/><path d="M${r + 4} 0H${r + 43}" fill="none" stroke="#a5673c" stroke-width="9" stroke-linecap="round"/></g>
  <circle r="${r}" fill="#eef7f5"/>${inside}<circle r="${r}" fill="none" stroke="#4a2f1f" stroke-width="12"/><circle r="${r}" fill="none" stroke="#e3b04b" stroke-width="6.5"/><path d="M${-r * 0.56} ${-r * 0.36}Q${-r * 0.36} ${-r * 0.62} ${-r * 0.02} ${-r * 0.66}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
const eye = (r, skin) => `<circle r="${r}" fill="${skin}"/><ellipse rx="${r * 0.72}" ry="${r * 0.6}" fill="#fff" ${O}/><circle r="${r * 0.38}" fill="#6b4226"/><circle r="${r * 0.2}" fill="#2a1a10"/><circle cx="${r * 0.13}" cy="${-r * 0.15}" r="${r * 0.1}" fill="#fff"/>`;
const TWEED = ['#c08a4e', '#8a5a2c'], GREEN = ['#6f9c74', '#3f6b4c'];
const PICTURE = {
  samen: `<path d="M0 0H300V160H0Z" fill="#f2c668"/><circle cx="150" cy="84" r="104" fill="#f8dc95"/>
    ${head(106, 84, 0.98, { skin: '#f0bd94', coat: '#5b7f95', cap: TWEED, hair: '<path d="M-34-2C-42 22-34 34-24 36H24C34 34 42 22 34-2Z" fill="#8c8179" stroke="#4a2f1f" stroke-width="3"/>' })}
    ${head(200, 106, 0.76, { skin: '#d99d70', coat: '#d9694f', cap: GREEN, hair: '<path d="M-32 0C-58 6-60 34-46 44C-40 30-36 26-26 22ZM32 0C58 6 60 34 46 44C40 30 36 26 26 22Z" fill="#5b3420" stroke="#4a2f1f" stroke-width="3.4"/>' })}
    ${glass(189, 104, 25, 112, eye(25, '#d99d70'))}`,
  zelf: `<path d="M0 0H300V160H0Z" fill="#8dbfb3"/><circle cx="150" cy="84" r="104" fill="#b4d8ce"/>
    ${head(146, 86, 1.04, { skin: '#f3c7a2', coat: '#7a5a86', cap: TWEED, hair: '<path d="M-35-4C-50 24-44 48-30 50H30C44 48 50 24 35-4Z" fill="#a4532e" stroke="#4a2f1f" stroke-width="3"/>' })}
    ${glass(162, 88, 29, 38, eye(29, '#f3c7a2'))}`,
};

export function createSpeurbord({ before, panels, sfx, reduced, data, faceImg, cardImg, helpImg, onBack, onLevel, onOpen, onCross = () => {} }) {
  const screen = document.createElement('section');
  screen.id = 'zaak';
  screen.className = 'screen page';
  screen.style.setProperty('--kurk', `url("${cork()}")`);
  screen.setAttribute('aria-labelledby', 'bord-vraag');
  screen.innerHTML = `<div class="bord">
    <header class="bord-kop">
      <button class="bord-terug" type="button" data-terug aria-label="Terug naar het menu">${ico('back')}</button>
      <p class="bord-naam"><small>Zaak ${data.nr}</small><b>${esc(data.title)}</b></p>
      <div class="bord-stand" role="group" aria-label="Hoe je speurt">${LEVELS.map(([id, short]) => `<button type="button" data-stand="${id}"><span>${short}</span></button>`).join('')}</div>
    </header>
    <div class="bord-vraag"><h1 id="bord-vraag" tabindex="-1"></h1><p id="bord-noot"></p></div>
    <div class="bord-kurk"></div>
    <div class="bord-plank"><div class="bord-los"></div><div class="bord-zegt"></div>
      <div class="bord-voet"><p class="tip" id="bord-voetnoot"></p><button class="bord-go" type="button" data-go></button><button class="bord-lamp" type="button" data-hint aria-label="Geef een hint">${ico('bulb')}</button></div></div>
    <p class="sr" aria-live="polite" id="bord-stem"></p>
  </div>`;
  before.before(screen);
  const $ = (s) => screen.querySelector(s);
  const title = $('#bord-vraag'), note = $('#bord-noot'), field = $('.bord-kurk'), loose = $('.bord-los'), says = $('.bord-zegt'), voice = $('#bord-stem');
  const go = $('[data-go]'), lamp = $('[data-hint]'), tip = $('.bord-voet .tip');
  const big = panels.overlay('kaart', 'Een spoor'), person = panels.overlay('persoon', 'Een foto');

  let S = {}, T = {};         // the state and the task that are up
  let P = {};                 // what the player has done with it so far
  let answer = null;          // gives the answer; null when there is nothing to answer (any more)
  let turn = 0;               // of this show(): what an older one still had planned does not happen
  let shownAt = 0;            // the second tap on the button before this question must not answer it
  let tapped = null, tapAt = 0;      // and the second tap on a face or a card must not take the choice back
  let lined = null;           // who had a line last time, so only a new one is drawn
  let stamped = null;
  let asked = { of: '', n: 0 };        // hints already given for this question; it comes back after a wrong answer

  // Not for a show() after this one. And at once for who does not want things to move.
  const later = (ms, fn) => { const mine = turn; setTimeout(() => { if (mine === turn) fn(); }, reduced() ? Math.min(ms, 60) : ms); };
  const nameOf = (who) => data.people[who] || who;
  const lastName = (who) => nameOf(who).split(' ').pop();
  const evening = (who) => data.evening?.[who] || who;
  const crossed = (who) => (S.crossed || []).includes(who);
  const at = (attr, id) => screen.querySelector(`[data-${attr}="${id}"]`);
  const say = (text) => { voice.textContent = text; };
  function reply(value, wait = 0) {
    const yes = answer;
    answer = null;
    turn++;
    if (wait) later(wait, () => yes(value)); else yes?.(value);
  }

  // ---- what hangs on it --------------------------------------------------------------------------------------
  const pin = '<i class="pin"></i>';
  const look = (attr, id, label) => `<button class="loepje" type="button" data-${attr}="${id}" aria-haspopup="dialog" aria-label="${esc(label)}"><span>${ico('loep')}</span></button>`;
  // A photo. on: true / false makes it a choice. more: a small magnifier, because a tap chooses.
  function photo(who, i, { face = who, on, label = nameOf(who), text = nameOf(who), more = false, out = crossed(who), cls = '', extra = '' } = {}) {
    return `<div class="pol ${out ? 'weg' : ''} ${cls}" style="--r:${TILT[i % 8]}deg">
      <button class="blad" type="button" data-who="${who}" ${on == null ? 'aria-haspopup="dialog"' : `aria-pressed="${on}"`} aria-label="${esc(label + (out && T.kind !== 'cross' ? ', weggestreept' : ''))}">
        ${pin}<span class="foto">${faceImg(face)}${CROSS}${RING}</span><b>${esc(text)}</b></button>
      ${more ? look('meet', who, `Wat zei ${nameOf(who)}?`) : ''}${extra}</div>`;
  }
  const photos = (cls, more) => `<div class="fotos ${cls}">${data.suspects.map((who, i) => photo(who, i, more(who))).join('')}</div>`;
  function evidence(id, i, { on, more = false } = {}) {
    const c = data.cards[id];
    return `<div class="spoor" style="--r:${TILT[(i + 3) % 8] * 0.7}deg">
      <button type="button" data-card="${id}" ${on == null ? 'aria-haspopup="dialog"' : `aria-pressed="${on}"`} aria-label="Kaart ${c.nr}: ${esc(c.title)}">
        ${pin}<i class="nr">${c.nr}</i><span class="beeld">${cardImg(id)}${c.stamp ? `<em class="stip">${esc(c.stamp)}</em>` : ''}</span><b>${esc(c.title)}</b></button>
      ${more ? look('look', id, `Bekijk kaart ${c.nr} groot`) : ''}</div>`;
  }
  const board = (head, more) => (S.cards?.length ? `<section class="sporen" aria-label="Sporen">${head ? `<h2>${esc(head)}</h2>` : ''}<div class="rooster">${S.cards.map((id, i) => evidence(id, i, more)).join('')}</div></section>` : '');
  const says1 = (who, text, face = who, cls = '') => `<div class="zegje ${cls}">${faceImg(face)}<p><b>${esc(nameOf(who))}</b>${esc(text)}</p></div>`;
  const pip = (cls = '') => `<div class="pol pip weg ${cls}" style="--r:3deg" role="img" aria-label="Pip, weggestreept"><div class="blad">${pin}<span class="foto">${faceImg('pip')}${CROSS}</span><b aria-hidden="true">Pip</b></div></div>`;
  const hand = () => (S.print && !S.solved && art.PRINT ? `<img class="afdruk" alt="Een witte hand op het bord" draggable="false" src="${svgUri('-66 -76 132 150', art.PRINT)}">` : '');

  // ---- the tasks ------------------------------------------------------------------------------------------------
  // paint: html for the question, the cork and the ledge. who, card, option: what a tap on one of those does; without
  // it a tap opens it to look at. ready: [words on the button, can it be pressed]. value: the answer the button gives, when
  // there is more to say than that it was pressed.
  const plain = { ready: () => [T.go, true] };
  const TASKS = {
    level: {
      paint: () => ({ ask: T.title, note: T.text, field: `<div class="standen">${LEVELS.map(([id, , head2, sub], i) => `
        <button class="stand" type="button" data-level="${id}" style="--r:${i ? 1.1 : -1.1}deg">${pin}<img alt="" draggable="false" src="${svgUri('0 0 300 150', PICTURE[id])}"><span><b>${head2}</b><small>${sub}</small></span></button>`).join('')}</div>` }),
    },

    // The board to look around on.
    idle: {
      ...plain,
      paint: () => ({
        ask: data.title, big: true, note: T.text,
        field: `<div class="rondkijken"><div class="wie">${S.met === false ? '' : `<div class="fotos">${data.suspects.map((who, i) => photo(who, i)).join('')}${pip()}${hand()}</div>`}
          ${S.solved ? '<div class="opgelost" aria-hidden="true"><b>Opgelost</b></div>' : ''}</div>${board('Sporen')}</div>`,
      }),
    },

    pin: {
      ...plain,
      paint: () => ({ ask: T.text, field: `<div class="rondkijken prikken"><div class="fotos">${data.suspects.map((who, i) => photo(who, i, { out: false, cls: 'straks' })).join('')}${pip('straks')}</div></div>` }),
      start() {
        const all = [...field.querySelectorAll('.straks')], step = reduced() ? 0 : 430;
        all.forEach((n, i) => later(step ? 350 + i * step : 0, () => {
          n.classList.remove('straks');
          if (!step) return;
          n.classList.add('valt');
          sfx('pin');
        }));
        const last = all.at(-1);
        last.classList.remove('weg');
        later(step ? 350 + all.length * step + 200 : 0, () => { last.classList.add('weg'); if (step) { last.classList.add('nieuw'); sfx('pencil'); } });
      },
    },

    quiz: {
      paint: () => ({
        ask: T.ask,
        field: `<div class="kijken">${T.quote ? says1(T.quote.who, T.quote.text, S.evening ? evening(T.quote.who) : T.quote.who, 'los') : ''}${T.picture ? `<div class="ruim"><div class="plaat">${T.picture}</div></div>` : ''}</div>`,
        loose: `<div class="keuzes">${T.options.map((o) => `<button class="keuze" type="button" data-option="${esc(o.id)}">${o.picture ? `<span aria-hidden="true">${o.picture}</span>` : ''}<b>${esc(o.text)}</b></button>`).join('')}</div>`,
      }),
      // How large it can be above the ledge depends on its shape, and that is known when it has been loaded.
      start() {
        const img = field.querySelector('.plaat img');
        img?.addEventListener('load', () => img.closest('.kijken')?.style.setProperty('--ratio', img.naturalWidth / img.naturalHeight || 1.85), { once: true });
      },
      option(id) {
        at('option', id).classList.add('ja');
        sfx('click');
        reply(id, 260);
      },
    },

    trust: {
      paint: () => ({ ask: T.ask, note: T.note, field: photos('groot', () => ({ on: false, more: true })) }),
      who: circle,
    },

    // Two pictures to compare, and the photos next to them.
    cross: {
      paint: () => ({
        ask: T.ask,
        field: `<div class="strepen"><div class="platen">${T.cards.map((id) => {
          const c = data.cards[id];
          return `<button class="plaat" type="button" data-card="${id}" aria-haspopup="dialog" aria-label="Kaart ${c.nr}: ${esc(c.title)}. ${esc(c.alt)}">${(T.live && helpImg?.(id)) || cardImg(id)}<i class="nr">${c.nr}</i></button>`;
        }).join('')}</div>${photos('kolom', (who) => ({ on: crossed(who), label: `${nameOf(who)} wegstrepen`, text: lastName(who) }))}</div>`,
      }),
      start() { P.out = new Set((S.crossed || []).filter((who) => data.suspects.includes(who))); },
      ready: () => (P.out.size ? ['Klaar', true] : ['Tik op een gezicht', false]),
      value: () => [...P.out],
      who: strike,
    },

    ask: {
      paint: () => ({ ask: T.ask, tip: T.note, field: photos('groot tafel', (who) => ({ face: evening(who), on: false, label: `Vraag het aan ${nameOf(who)}`, extra: `<i class="gehoord">${ico('check')}</i>` })) }),
      start() { P.heard = new Set(); },
      ready() {
        const n = data.suspects.length - P.heard.size;
        return n ? [P.heard.size ? `Nog ${LEFT[n] || n} te gaan` : 'Tik op een gezicht', false] : [T.go, true];
      },
      who(who) {
        P.heard.add(who);
        for (const b of field.querySelectorAll('[data-who]')) {
          const on = b.dataset.who === who;
          b.setAttribute('aria-pressed', on);
          b.parentElement.classList.toggle('praat', on);
        }
        at('who', who).setAttribute('aria-label', `${nameOf(who)}, gehoord`);
        at('who', who).parentElement.classList.add('al');
        sfx('tick');
        says.innerHTML = says1(who, T.lines[who] || '', evening(who));
        say(`${nameOf(who)}: ${T.lines[who] || ''}`);
      },
    },

    // Two photos of everybody, on one strip.
    photos: {
      paint: () => ({
        ask: T.ask, foot: T.note,
        field: `<div class="stroken">${data.suspects.map((who, i) => `<div class="strook" style="--r:${TILT[(i + 1) % 8] * 0.35}deg">
          <button type="button" data-who="${who}" aria-pressed="false" aria-label="${esc(`${nameOf(who)}. Vanmiddag: ${data.looks[who]} Vanavond: ${data.looks[evening(who)]}`)}">${pin}<span class="paar"><span class="foto">${faceImg(who)}<small>vanmiddag</small></span><span class="foto">${faceImg(evening(who))}<small>vanavond</small></span>${RING}</span><b>${esc(nameOf(who))}</b></button>
          ${look('meet', who, `Bekijk de foto's van ${nameOf(who)} groot`)}</div>`).join('')}</div>`,
      }),
      who: circle,
    },

    accuse: {
      paint: () => ({
        ask: T.ask, note: T.note,
        field: `<div class="wijzen ${T.card ? 'met-kaart' : ''}">${photos('groot', (who) => ({ face: evening(who), on: false, more: true }))}${T.card ? board('Welke kaart laat dat zien?', { on: false, more: true }) : board('Sporen')}</div>`,
      }),
      // Who was chosen hangs out of sight by the time a card is chosen, so that face is on the button.
      ready: () => (!P.who ? ['Kies een gezicht', false] : T.card && !P.card ? ['Leg er een kaart bij', false, faceImg(evening(P.who))] : ['Wijs aan', true, faceImg(evening(P.who))]),
      value: () => ({ who: P.who, card: P.card }),
      who(who) {
        choose('who', who);
        // The cards come next. On a phone they hang lower down.
        if (T.card && !P.card) later(500, () => { const s = field.querySelector('.sporen'); if (s && s.offsetTop > field.scrollTop + field.clientHeight * 0.55) field.scrollTo({ top: s.offsetTop - 8, behavior: reduced() ? 'auto' : 'smooth' }); });
      },
      get card() { return T.card ? (id) => choose('card', id) : null; },
    },

    pair: {
      paint: () => ({
        ask: T.ask, note: T.note,
        field: `<div class="leggen">${board('', { on: false, more: true })}</div>`,
        loose: `<div class="vakken"><button class="vak" type="button" data-vak="0" aria-label="Lege plek voor een kaart" disabled></button><i aria-hidden="true">+</i><button class="vak" type="button" data-vak="1" aria-label="Lege plek voor een kaart" disabled></button>
          <span class="over pol" style="--r:3deg" aria-hidden="true"><span class="blad">${pin}<span class="foto">${faceImg(T.about)}</span><b>${esc(lastName(T.about))}</b></span></span></div>`,
      }),
      start() { P.two = []; },
      ready: () => (P.two.length === 2 ? ['Dit laat het zien', true] : [P.two.length ? 'Kies nog één kaart' : 'Kies twee kaarten', false]),
      value: () => [...P.two],
      // A third card takes the place of the last one.
      card(id) {
        if (P.two.includes(id)) P.two = P.two.filter((c) => c !== id); else P.two = [...P.two.slice(0, 1), id];
        sfx(P.two.includes(id) ? 'pin' : 'tick');
        lay(id);
      },
    },
  };

  // ---- choosing --------------------------------------------------------------------------------------------------
  // The one that is chosen gets a red pencil ring.
  function choose(attr, id) {
    P[attr] = P[attr] === id ? '' : id;
    for (const b of field.querySelectorAll(`[data-${attr}]`)) b.setAttribute('aria-pressed', b.dataset[attr] === P[attr]);
    sfx(P[attr] ? 'pencil' : 'tick');
  }
  // A tap is the answer: the ring first, then on.
  function circle(who) {
    choose('who', who);
    reply(who, 750);
  }

  // A red line through a photo, or off again.
  function strike(who) {
    const b = at('who', who), pol = b.parentElement;
    if (pol.classList.contains('uit')) return;
    hush();
    const on = !P.out.has(who);
    if (on) P.out.add(who); else P.out.delete(who);
    draw(pol, on);
    b.setAttribute('aria-pressed', on);
    lined = [...P.out];
    const right = !on || !T.live || T.out.includes(who);
    if (right) onCross(lined);
    if (!on || !T.live) return;
    if (T.live[who]) {
      pol.insertAdjacentHTML('beforeend', `<p class="wolk" aria-hidden="true">${esc(T.live[who])}</p>`);
      const said = pol.lastElementChild;
      setTimeout(() => said.remove(), TALK_MS);
      say(`${nameOf(who)}: ${T.live[who]}`);
    }
    if (right) return;
    // It does not count from the start, so the button cannot take it along.
    P.out.delete(who);
    lined = [...P.out];
    pol.classList.add('uit');
    setTimeout(() => {
      pol.classList.add('gum');
      b.setAttribute('aria-pressed', false);
      setTimeout(() => pol.classList.remove('weg', 'nieuw', 'uit', 'gum'), reduced() ? 0 : 420);
    }, RUB_MS);
  }
  function draw(pol, on) {
    pol.classList.toggle('weg', on);
    pol.classList.toggle('nieuw', on);
    sfx(on ? 'pencil' : 'tick');
  }
  const hush = () => field.querySelectorAll('.wolk').forEach((n) => n.remove());

  // The two places for a card. A card that comes in flies there from where it hangs.
  function lay(id) {
    for (const b of field.querySelectorAll('[data-card]')) b.setAttribute('aria-pressed', P.two.includes(b.dataset.card));
    loose.querySelectorAll('.vak').forEach((v, i) => {
      const c = P.two[i], had = v.dataset.has || '';
      if (had === (c || '')) return;
      v.dataset.has = c || '';
      v.disabled = !c;
      v.innerHTML = c ? `${cardImg(c)}<b>${esc(data.cards[c].title)}</b>` : '';
      if (c) v.setAttribute('aria-label', `${data.cards[c].title} weer terughangen`); else v.setAttribute('aria-label', 'Lege plek voor een kaart');
      if (!c || c !== id || reduced()) return;
      const from = at('card', c).getBoundingClientRect(), to = v.getBoundingClientRect();
      v.firstElementChild.animate([
        { transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width}) rotate(-5deg)` },
        { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3, .8, .4, 1)' });
    });
  }

  // A hint about a picture or a card: on a small phone those have to be in sight, not what hangs above them.
  const LOOK_DOWN = /quiz|cross|pair/;

  // ---- the hint ---------------------------------------------------------------------------------------------------
  function hint(more) {
    asked.n = Math.min(asked.n + more, T.hints.length);
    screen.classList.toggle('met-hint', asked.n > 0);      // first: how far it can scroll depends on it
    if (asked.n) {
      tip.textContent = '';
      says.innerHTML = says1('harm', T.hints[asked.n - 1]);
      if (more) say(`Hint. ${T.hints[asked.n - 1]}`);
      if (more && LOOK_DOWN.test(T.kind)) field.scrollTo({ top: field.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' });
    }
    lamp.setAttribute('aria-disabled', asked.n >= T.hints.length);
    lamp.setAttribute('aria-label', asked.n ? 'Geef nog een hint' : 'Geef een hint');
  }

  // ---- show ----------------------------------------------------------------------------------------------------------
  function button() {
    const [words, can, face = ''] = TASKS[T.kind].ready?.() || ['', false];
    go.hidden = !words;
    go.disabled = !can;
    go.innerHTML = `${face}<span>${esc(words || '')}</span>`;
  }

  function show(state, task) {
    turn++;
    if (panels.open === big || panels.open === person) panels.lower();
    S = state; T = task; P = {};
    const K = TASKS[T.kind], html = K.paint();
    Object.assign(screen.dataset, { task: T.kind, level: S.level || '', evening: S.evening ? 1 : '', solved: S.solved ? 1 : '' });
    title.innerHTML = html.big ? `<small>Zaak ${data.nr}${S.done && !S.solved ? ', al eens opgelost' : ''}</small> ${esc(html.ask)}` : esc(html.ask);
    title.className = html.big ? 'groot' : '';
    note.textContent = html.note || '';
    note.hidden = !html.note;
    field.innerHTML = html.field;
    loose.innerHTML = html.loose || '';
    says.innerHTML = html.tip ? `<p class="tip" id="bord-tip">${esc(html.tip)}</p>` : '';
    tip.textContent = html.foot || '';
    title.setAttribute('aria-describedby', html.tip ? 'bord-tip' : html.foot ? 'bord-voetnoot' : 'bord-noot');
    say('');
    for (const b of screen.querySelectorAll('[data-stand]')) b.setAttribute('aria-pressed', b.dataset.stand === S.level);
    K.start?.();

    const hints = T.hints?.length;
    screen.classList.remove('met-hint');
    lamp.hidden = !hints;
    if (asked.of !== T.ask) asked = { of: T.ask, n: 0 };
    if (hints) hint(0);
    button();
    $('.bord-plank').hidden = go.hidden && lamp.hidden && !html.loose;

    // A line that was not there last time is drawn now, so it is seen.
    if (field.querySelector('.fotos') && T.kind !== 'cross' && T.kind !== 'pin') {
      const fresh = lined ? (S.crossed || []).filter((who) => !lined.includes(who)) : [];
      for (const who of fresh) {
        const pol = at('who', who)?.parentElement;
        if (!pol || reduced()) continue;
        pol.classList.remove('weg');
        later(550, () => draw(pol, true));
      }
      lined = [...(S.crossed || [])];
    }
    if (S.solved && stamped === false && !reduced()) {
      const s = $('.opgelost');
      s?.classList.add('straks');
      later(450, () => { s?.classList.remove('straks'); s?.classList.add('valt'); sfx('stamp'); });
    }
    stamped = !!S.solved;

    onOpen(screen);
    field.scrollTop = LOOK_DOWN.test(T.kind) && asked.n ? field.scrollHeight : 0;
    title.focus({ preventScroll: true });
    shownAt = performance.now();
    return new Promise((yes) => { answer = yes; });
  }

  // ---- large: a card, a person ------------------------------------------------------------------------------------------
  let closing = null;
  function raise(d, html, label, { guard = 0, done }) {
    if (closing && panels.open === closing.d) closing();
    const back = document.activeElement, t0 = performance.now();
    d.setAttribute('aria-label', label);
    d.innerHTML = html;
    panels.raise(d);
    d.querySelector('[data-next]').focus({ preventScroll: true });
    closing = () => {
      closing = null;
      panels.lower();
      if (back?.isConnected && back !== document.body) back.focus({ preventScroll: true });
      done?.();
    };
    closing.d = d;
    d.onclick = (e) => {
      const next = e.target.closest('[data-next]'), age = performance.now() - t0;
      if (!closing || (!next && e.target.closest('.kaart, .mens')) || age < (next ? guard : TAP_GUARD_MS)) return;
      sfx('click');
      closing();
    };
  }

  function card(id, { fresh = false, bg = null } = {}) {
    const c = data.cards[id];
    return new Promise((done) => {
      raise(big, `<article class="kaart ${fresh ? 'vers' : ''} ${c.said ? 'zegt' : ''}">${pin}
        <div class="kaart-beeld" id="groot-beeld">${cardImg(id)}${c.stamp ? `<em class="stip">${esc(c.stamp)}</em>` : ''}</div>
        <div class="kaart-tekst"><p class="kaart-nr">${fresh ? 'Nieuw spoor: kaart' : 'Kaart'} ${c.nr}</p><h2>${esc(c.title)}</h2><p id="groot-tekst">${esc(c.text)}</p>
          ${c.said ? says1(c.said.who, c.said.text).replace('<div', '<div id="groot-zegt"') : ''}
          </div><button class="bord-go" type="button" data-next aria-describedby="groot-beeld groot-tekst groot-zegt">${fresh ? 'Verder' : 'Terug'}</button></article>`, `Kaart ${c.nr}: ${c.title}`, { guard: fresh ? TAP_GUARD_MS : 0, done });
      if (bg) {
        big.insertAdjacentHTML('afterbegin', '<div class="talk-bg" aria-hidden="true"></div>');
        big.firstElementChild.append(bg);
      }
      if (!fresh) { sfx('tick'); return; }
      // It lands, and then the stamp on it.
      const mine = closing, soft = reduced();
      const thump = (ms) => setTimeout(() => { if (closing === mine) sfx('stamp'); }, ms);
      thump(soft ? 0 : 190);
      if (c.stamp) thump(soft ? 320 : 950);
    });
  }

  // Everything somebody said, and the photos. Not a word about what is different on them.
  function meet(who) {
    const said = (S.said || []).filter((l) => l.who === who), later2 = said.some((l) => l.evening);
    const list = (ev) => said.filter((l) => !!l.evening === ev).map((l) => `<blockquote>${esc(l.text)}</blockquote>`).join('');
    const pol = (face, text, i) => `<div class="pol" style="--r:${TILT[i]}deg"><div class="blad">${pin}<span class="foto" role="img" aria-label="${esc(data.looks[face])}">${faceImg(face)}</span><b>${text}</b></div></div>`;
    sfx('tick');
    raise(person, `<article class="mens">
      <div class="mens-fotos">${S.evening ? pol(who, 'vanmiddag', 0) + pol(evening(who), 'vanavond', 1) : pol(who, esc(nameOf(who)), 0)}</div>
      <div class="mens-tekst"><h2>${esc(nameOf(who))}</h2>
        ${said.length ? '' : '<p>Heeft nog niets gezegd.</p>'}${list(false) ? `${later2 ? '<h3>Vanmiddag</h3>' : ''}${list(false)}` : ''}${later2 ? `<h3>Vanavond</h3>${list(true)}` : ''}
        </div><button class="bord-go" type="button" data-next>Terug</button></article>`, nameOf(who), {});
  }

  // ---- taps and keys --------------------------------------------------------------------------------------------------------
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset, K = TASKS[T.kind], now = performance.now(), twice = b === tapped && now - tapAt < TAP_GUARD_MS;
    tapped = b; tapAt = now;
    if (twice || now - shownAt < TAP_GUARD_MS) return;
    if (d.terug != null) { sfx('click'); turn++; onBack(); return; }
    if (d.stand) { if (d.stand !== S.level) { sfx('click'); onLevel(d.stand); } return; }
    if (d.look) { card(d.look); return; }
    if (d.meet) { meet(d.meet); return; }
    if (d.who && !K.who) { meet(d.who); return; }
    if (d.card && !K.card) { card(d.card); return; }
    if (!answer) return;
    if (d.hint != null) { sfx('hint'); hint(1); return; }
    if (d.go != null) { sfx('click'); reply(K.value?.()); return; }
    if (d.level) { sfx('click'); b.classList.add('ja'); reply(d.level, 260); return; }
    if (d.vak) { sfx('tick'); const [id] = P.two.splice(+d.vak, 1); lay(''); if (b.disabled) at('card', id).focus({ preventScroll: true }); } else if (d.who) K.who(d.who); else if (d.card) K.card(d.card); else if (d.option) K.option(d.option);
    button();
  });

  // Before js/game.js, which would leave for the menu, or answer to a letter while a card lies over the room.
  window.addEventListener('keydown', (e) => {
    const over = closing && panels.open === closing.d;
    if (!over && (panels.open || e.key !== 'Escape' || !screen.classList.contains('active'))) return;
    e.stopImmediatePropagation();
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (over) closing(); else { turn++; onBack(); }
  }, true);

  return { screen, show, card };
}
