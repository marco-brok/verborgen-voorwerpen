// The board of a case (js/casemode.js): cork, photos of everybody who could have done it, the evidence that was
// found, and one question at a time. Who and what it is about comes from the case (`data`).
//
//   show(state, task) → Promise of the answer. A new show() drops the promise of the one before it.
//   card(id, { fresh, more, bg }) → Promise, when the large card is closed again. more: it hung there already, now there is
//   more on it. It lies over whatever screen is there, or over `bg`, a node (the room where it happens).
//   cardOf(id): that card as it is now; without it the one in the data.
//
// The question stands at the top, what you can do now lies on the wooden ledge at the bottom, and only the cork
// between them scrolls. So the button is always in reach and can never lie over a card.
//
// A tap never paints the board again: it only changes what it touched, so the focus and the place stay where they are.

import { svgUri } from './album.js';

const TAP_GUARD_MS = 400;     // a tap meant for the last object must not close the card it brings up
const RUB_MS = 1500;          // Samen: a wrong line stays this long
const TALK_MS = 6000;         // and what the face says to it this long, because it lies over the letters
const SPOT_PX = 24;           // what is different on a photo is never smaller than this around its middle, for a finger
const GLOW_MS = 3000;         // as long as .shine-glow takes (css/quest.css)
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
const LOOP = 'M61 5C27-1 2 20 3 51C4 82 29 99 57 97C86 95 99 72 97 45C95 19 70 2 37 8';
const RING = line('ring', LOOP);
// The same ring in the units of a photo, around x, y: then the pencil is as thick around a small thing as around a large one.
const loop = (x, y, r) => { let i = 0; return LOOP.replace(/-?\d+/g, (n) => ` ${((i++ % 2 ? y : x) + (n - 50) / 46 * r).toFixed(1)}`); };
const GLOW = '<defs><radialGradient id="bord-gloed"><stop offset=".15" stop-color="#fff4b8" stop-opacity=".3"/><stop offset=".55" stop-color="#fff0a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>';
const ARROW = '<svg class="pijl" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H20M13 5L20 12L13 19"/></svg>';
// A little clock beside a time, for who cannot read those numbers yet. Nothing when it is not a time ("vanavond").
function clock(time) {
  const [, h, m] = /^(\d+)[:.](\d\d)$/.exec(time) || [];
  if (!h) return '';
  const hand = (turn, r) => `L${(12 + r * Math.sin(turn * 2 * Math.PI)).toFixed(1)} ${(12 - r * Math.cos(turn * 2 * Math.PI)).toFixed(1)}`;
  return `<svg class="klok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 12${hand((+h + m / 60) / 12, 4.6)}M12 12${hand(m / 60, 7.2)}"/></svg>`;
}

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

export function createSpeurbord({ before, panels, sfx, reduced, data, faceImg, cardOf = (id) => data.cards[id], cardImg, helpImg, printImg = '', onBack, onLevel, onOpen, onCross = () => {} }) {
  const screen = document.createElement('section');
  screen.id = 'zaak';
  screen.className = 'screen page';
  screen.style.setProperty('--kurk', `url("${cork()}")`);
  screen.setAttribute('aria-labelledby', 'bord-vraag');
  screen.dataset.n = data.suspects.length;       // for the css: how many photos have to fit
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
  const $ = (s) => screen.querySelector(s);
  const title = $('#bord-vraag'), note = $('#bord-noot'), field = $('.bord-kurk'), loose = $('.bord-los'), says = $('.bord-zegt'), voice = $('#bord-stem');
  const go = $('[data-go]'), lamp = $('[data-hint]'), tip = $('.bord-voet .tip');
  const big = panels.overlay('kaart', 'Een spoor'), person = panels.overlay('persoon', 'Een foto');

  let S = {}, T = {};         // the state and the task that are up
  let P = {};                 // what the player has done with it so far
  let answer = null;          // gives the answer; null when there is nothing to answer (any more)
  let turn = 0;               // of this show(): what an older one still had planned does not happen
  let shownAt = 0;            // the second tap on the button before this question must not answer it
  let tapped = null, tappedAt = 0;      // and the second tap on a face or a card must not take the choice back
  let lined = null;           // who had a line last time, so only a new one is drawn
  let stamped = null;
  let asked = { of: '', n: 0 };        // hints already given for this question; it comes back after a wrong answer
  let kept = { of: '', found: [] };    // flip: what was found, until it is answered: also after a look at the board in between

  // Not for a show() after this one. And at once for who does not want things to move.
  const later = (ms, fn) => { const mine = turn; setTimeout(() => { if (mine === turn) fn(); }, reduced() ? Math.min(ms, 60) : ms); };
  const nameOf = (who) => data.people[who] || who;
  const under = (who) => data.short?.[who] || nameOf(who);      // the words under a photo; its label always has the whole name
  const lastName = (who) => data.short?.[who] || nameOf(who).split(' ').pop();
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
  function photo(who, i, { face = who, on, label = nameOf(who), text = under(who), more = false, out = crossed(who), cls = '', extra = '' } = {}) {
    return `<div class="pol ${out ? 'weg' : ''} ${cls}" style="--r:${TILT[i % 8]}deg">
      <button class="blad" type="button" data-who="${who}" ${on == null ? 'aria-haspopup="dialog"' : `aria-pressed="${on}"`} aria-label="${esc(label + (out && T.kind !== 'cross' ? ', weggestreept' : ''))}">
        ${pin}<span class="foto">${faceImg(face)}${CROSS}${RING}</span><b>${esc(text)}</b></button>
      ${more ? look('meet', who, `Wat zei ${nameOf(who)}?`) : ''}${extra}</div>`;
  }
  const photos = (cls, more) => `<div class="fotos ${cls}">${data.suspects.map((who, i) => photo(who, i, more(who))).join('')}</div>`;
  function evidence(id, i, { on, more = false } = {}) {
    const c = cardOf(id);
    return `<div class="spoor" style="--r:${TILT[(i + 3) % 8] * 0.7}deg">
      <button type="button" data-card="${id}" ${on == null ? 'aria-haspopup="dialog"' : `aria-pressed="${on}"`} aria-label="Kaart ${c.nr}: ${esc(c.title)}">
        ${pin}<i class="nr">${c.nr}</i><span class="beeld">${cardImg(id)}${c.stamp ? `<em class="stip">${esc(c.stamp)}</em>` : ''}</span><b>${esc(c.title)}</b></button>
      ${more ? look('look', id, `Bekijk kaart ${c.nr} groot`) : ''}</div>`;
  }
  const board = (head, more) => (S.cards?.length ? `<section class="sporen" aria-label="Sporen">${head ? `<h2>${esc(head)}</h2>` : ''}<div class="rooster">${S.cards.map((id, i) => evidence(id, i, more)).join('')}</div></section>` : '');
  const says1 = (who, text, face = who, cls = '') => `<div class="zegje ${cls}">${faceImg(face)}<p><b>${esc(nameOf(who))}</b>${esc(text)}</p></div>`;
  const pip = (cls = '') => `<div class="pol pip weg ${cls}" style="--r:3deg" role="img" aria-label="Pip, weggestreept"><div class="blad">${pin}<span class="foto">${faceImg('pip')}${CROSS}</span><b aria-hidden="true">Pip</b></div></div>`;
  // A picture with a line under it, on a sheet of paper: something to choose.
  const sheet = (attr, { id, text, picture = '' }, i, over = '') => `<div class="pol" style="--r:${TILT[(i + 1) % 8] * 0.6}deg"><button class="blad" type="button" data-${attr}="${esc(id)}">${pin}<span class="foto">${picture}${over}</span><b>${esc(text)}</b></button></div>`;
  const hand = () => (S.print && !S.solved ? printImg : '');      // somebody's hand on the board

  // ---- the tasks ------------------------------------------------------------------------------------------------
  // paint: html for the question, the cork and the ledge. who, card, option: what a tap on one of those does; without
  // it a tap opens it to look at. ready: [words on the button, can it be pressed]. value: the answer the button gives, when
  // there is more to say than that it was pressed. side: on a phone on its side the ledge stands beside the cork, because
  // the pictures need the height.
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
          ${S.solved ? `<div class="opgelost ${data.suspects.indexOf(data.culprit) > 3 ? 'eerder' : ''}" aria-hidden="true"><b>Opgelost</b></div>` : ''}</div>${board('Sporen')}</div>`,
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

    // Answers in words lie on the ledge. Answers with a picture hang on the cork, because there they can be large enough to
    // compare, next to the picture of the question.
    quiz: {
      get seen() { return T.options.some((o) => o.picture); },
      paint() {
        const n = T.options.length;
        return {
          ask: T.ask, side: this.seen,
          field: `<div class="kijken ${this.seen ? 'met-keus' : ''}">${T.quote ? says1(T.quote.who, T.quote.text, S.evening ? evening(T.quote.who) : T.quote.who, 'los') : ''}${T.picture ? `<div class="ruim"><div class="plaat">${T.picture}</div></div>` : ''}${this.seen ? `<div class="rek" data-n="${n}">${T.options.map((o, i) => sheet('option', o, i, RING)).join('')}</div>` : ''}</div>`,
          loose: this.seen ? '' : `<div class="keuzes">${T.options.map((o) => `<button class="keuze" type="button" data-option="${esc(o.id)}"><b>${esc(o.text)}</b></button>`).join('')}</div>`,
        };
      },
      // How large it can be above the ledge depends on its shape, and that is known when it has been loaded.
      start() {
        const img = field.querySelector('.plaat img');
        img?.addEventListener('load', () => img.closest('.kijken')?.style.setProperty('--ratio', img.naturalWidth / img.naturalHeight || 1.85), { once: true });
      },
      option(id) {
        at('option', id).classList.add('ja');
        sfx(this.seen ? 'pencil' : 'click');
        reply(id, this.seen ? 750 : 260);
      },
    },

    trust: {
      paint: () => ({ ask: T.ask, note: T.note, field: photos('groot', () => ({ on: false, more: true })) }),
      who: circle,
    },

    // Two pictures to compare, or one, and the photos next to them.
    cross: {
      paint: () => ({
        ask: T.ask,
        field: `<div class="strepen ${T.cards.length > 1 ? '' : 'een-plaat'}"><div class="platen">${T.cards.map((id) => {
          const c = cardOf(id);
          return `<button class="plaat" type="button" data-card="${id}" aria-haspopup="dialog" aria-label="Kaart ${c.nr}: ${esc(c.title)}. ${esc((T.live && c.helpAlt) || c.alt)}">${(T.live && helpImg?.(id)) || cardImg(id)}<i class="nr">${c.nr}</i></button>`;
        }).join('')}</div>${photos('kolom', (who) => ({ on: crossed(who), label: nameOf(who) + (T.gone?.includes(who) ? ', al weggestreept' : ' wegstrepen'), text: lastName(who) }))}</div>`,
      }),
      start() { P.out = new Set((S.crossed || []).filter((who) => data.suspects.includes(who))); },
      ready: () => (P.out.size ? ['Klaar', true] : ['Tik op een gezicht', false]),
      value: () => [...P.out],
      who: strike,
    },

    ask: {
      paint: () => ({ ask: T.ask, tip: T.note, field: photos('groot tafel', (who) => ({ face: evening(who), on: false, label: T.teller ? `Vraag ${nameOf(T.teller)} naar ${nameOf(who)}` : `Vraag het aan ${nameOf(who)}`, extra: `<i class="gehoord">${ico('check')}</i>` })) }),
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
        const by = T.teller || who;
        says.innerHTML = says1(by, T.lines[who] || '', evening(by));
        say(`${nameOf(by)}: ${T.lines[who] || ''}`);
      },
    },

    // Two photos of everybody, on one strip.
    photos: {
      paint: () => ({
        ask: T.ask, foot: T.note,
        field: `<div class="stroken">${data.suspects.map((who, i) => `<div class="strook" style="--r:${TILT[(i + 1) % 8] * 0.35}deg">
          <button type="button" data-who="${who}" aria-pressed="false" aria-label="${esc(`${nameOf(who)}. Vanmiddag: ${data.looks[who]} Vanavond: ${data.looks[evening(who)]}`)}">${pin}<span class="paar"><span class="foto">${faceImg(who)}<small>vanmiddag</small></span><span class="foto">${faceImg(evening(who))}<small>vanavond</small></span>${RING}</span><b>${esc(under(who))}</b></button>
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

    // Two photos of the same place. They lie on top of each other and the switch says which one is on top, so nothing else
    // moves and what is different jumps out. The rings lie over both.
    flip: {
      paint: () => ({
        ask: T.ask, tip: T.note, side: true,
        field: `<div class="toen-nu"><div class="kiek" tabindex="0" role="application" style="--ratio:${(T.box[2] / T.box[3]).toFixed(4)}">${pin}<div class="kiek-beeld" aria-hidden="true">${T.photos.join('')}<svg viewBox="${T.box.join(' ')}" style="--u:${T.box[2] / 100}px">${GLOW}</svg></div></div><ul class="sr" aria-label="Gevonden"></ul></div>`,
        loose: `<button class="wissel" type="button" data-wissel>${T.times.map((t) => `<span>${clock(t)}<b>${esc(t)}</b></span>`).join('')}</button>`,
      }),
      start() {
        if (kept.of !== T.ask) kept = { of: T.ask, found: [] };
        const [x, y, w, h] = T.box, photo = field.querySelector('.kiek'), knob = loose.querySelector('.wissel');
        P = { found: kept.found, now: 0, aim: [x + w / 2, y + h / 2], photo, knob, lines: photo.querySelector('svg') };
        for (const id of P.found) ring(T.changes.find((c) => c.id === id));
        turnTo(0);
        photo.querySelector('.kiek-beeld').addEventListener('click', (e) => { const m = P.lines.getScreenCTM(); tapAt((e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d); });
        photo.addEventListener('keydown', steer);
        photo.addEventListener('focus', drawAim);
        photo.addEventListener('blur', drawAim);
        knob.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (P.now !== +(e.key === 'ArrowRight')) other(); } });
      },
      ready: () => (P.found.length < T.changes.length ? [`${P.found.length}\u00a0van\u00a0${T.changes.length} gevonden`, false] : [T.go, true]),
      value() { kept = { of: '', found: [] }; return true; },
      // What the lamp shows after the last hint in words.
      next: () => T.changes.find((c) => !P.found.includes(c.id)),
    },

    // Pictures in the order in which it happened. They hang on the cork and go to the numbered places on the ledge.
    order: {
      paint() {
        const hang = T.items.filter((o) => !T.fixed?.includes(o.id));
        return {
          ask: T.ask, note: T.note,
          field: `<div class="ophangen"><div class="rek" data-n="${hang.length}">${hang.map((o, i) => sheet('item', o, i, '<i class="nr"></i>')).join('')}</div></div>`,
          loose: `<div class="plekken" role="group" aria-label="De volgorde">${T.items.map(() => '<button class="vak plek" type="button"></button>').join(ARROW)}</div>`,
        };
      },
      start() {
        P.row = T.items.map((_, i) => T.fixed?.[i] || '');
        for (const b of field.querySelectorAll('[data-item]')) b.setAttribute('aria-pressed', false);
        loose.querySelectorAll('.plek').forEach((v, i) => { v.dataset.plek = i; place(i); });
      },
      ready() {
        const n = P.row.filter((id) => !id).length;
        return n ? [n === T.items.length ? 'Wat kwam eerst?' : `Nog ${LEFT[n] || n} te gaan`, false] : [T.go, true];
      },
      value: () => [...P.row],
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
    if (pol.classList.contains('uit') || T.gone?.includes(who)) return;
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
      if (c && c === id) fly(v, at('card', c));
    });
  }
  // What lies in place `v` comes from where it hangs.
  function fly(v, hung) {
    if (reduced()) return;
    const from = hung.getBoundingClientRect(), to = v.getBoundingClientRect();
    v.firstElementChild.animate([
      { transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width}) rotate(-5deg)` },
      { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3, .8, .4, 1)' });
  }

  // ---- in the right order --------------------------------------------------------------------------------------------
  // To the first free place, or back to where it hangs. There the number shows as well: on a phone the places are small.
  function put(id) {
    const was = P.row.indexOf(id), on = was < 0, i = on ? P.row.indexOf('') : was, hung = at('item', id), { text } = T.items.find((o) => o.id === id);
    // Two quick taps are one. The second would take it off again, and who always taps twice would never get it there.
    if (!on && P.last === id && performance.now() - P.when < TAP_GUARD_MS) return;
    Object.assign(P, { last: id, when: performance.now() });
    P.row[i] = on ? id : '';
    place(i);
    hung.setAttribute('aria-pressed', on);
    hung.querySelector('.nr').textContent = on ? i + 1 : '';
    sfx(on ? 'pin' : 'tick');
    say(on ? `Plaats ${i + 1}: ${text}` : `Weer op het bord: ${text}`);
    if (on) { fly(at('plek', i), hung); later(TAP_GUARD_MS, rest); return; }
    hung.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }
  // On a small phone not everything fits on the cork. Then something that is left has to be in sight, or it looks as if
  // there is nothing left. Not while the keys are on the cork: Tab brings the next one, and the focus stays where it can be seen.
  function rest() {
    const c = field.getBoundingClientRect(), left = [...field.querySelectorAll('[data-item][aria-pressed="false"]')];
    const seen = (n) => { const r = n.querySelector('.foto').getBoundingClientRect(); return r.top > c.top - 9 && r.bottom < c.bottom + 9; };
    if (left.length && !left.some(seen) && !field.querySelector(':focus-visible')) left[0].scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }
  function place(i) {
    const o = T.items.find((x) => x.id === P.row[i]), fast = !!o && !!T.fixed?.includes(o.id), v = at('plek', i);
    v.disabled = !o || fast;
    v.classList.toggle('vast', fast);
    v.innerHTML = `<span class="foto">${o?.picture || ''}</span><b>${i + 1}${fast ? ico('check') : ''}</b>${fast ? pin : ''}`;
    v.setAttribute('aria-label', `Plaats ${i + 1}: ${!o ? 'nog leeg' : `${o.text.replace(/\.$/, '')}. ${fast ? 'Dat klopt al' : 'Hang het terug'}`}`);
  }

  // ---- two photos of one place -----------------------------------------------------------------------------------------
  function turnTo(k) {
    P.now = k;
    P.photo.classList.toggle('straks-foto', k === 1);
    P.knob.dataset.nu = k;
    P.knob.setAttribute('aria-label', `Foto van ${T.times[k]}. Wissel naar ${T.times[1 - k]}`);
    P.photo.setAttribute('aria-label', `Foto van ${T.times[k]}. ${(T.alt || '').replace(/[^.]$/, '$&.')} Pijltjes: zoeken. Enter: aantikken. Spatie: de andere foto.`);
  }
  function other() {
    turnTo(1 - P.now);
    sfx('tick');
    say(`Foto van ${T.times[P.now]}`);
  }
  // On what is different, or beside it. x and y in the units of the photo, as everything that is drawn on it.
  function tapAt(x, y) {
    if (!answer) return;
    const far = (c) => Math.hypot(c.at[0] - x, c.at[1] - y), had = (c) => P.found.includes(c.id), least = SPOT_PX / P.lines.getScreenCTM().a;
    const [c] = T.changes.filter((o) => far(o) <= Math.max(o.r, least)).sort((a, b) => had(a) - had(b) || far(a) - far(b));
    if (!c) {
      const [bx, by, w, h] = T.box, drop = document.createElement('i');
      drop.className = 'tap-ring';
      Object.assign(drop.style, { left: `${(x - bx) / w * 100}%`, top: `${(y - by) / h * 100}%` });
      P.lines.after(drop);
      setTimeout(() => drop.remove(), 600);
      sfx('tick');
      return;
    }
    sfx(had(c) ? 'tick' : 'pencil');
    if (!had(c)) { P.found.push(c.id); ring(c, true); }
    P.lines.querySelector('.shine-glow')?.remove();
    says.innerHTML = `<div class="zegje kaal"><p>${esc(c.text)}</p></div>`;
    say(`${c.text} ${P.found.length} van ${T.changes.length} gevonden.`);
    button();
    bulb();
  }
  function ring(c, fresh) {
    P.lines.insertAdjacentHTML('beforeend', `<g class="kring ${fresh ? 'vers' : ''}">${`<path pathLength="1" d="${loop(...c.at, c.r)}"/>`.repeat(2)}</g>`);
    field.querySelector('ul').insertAdjacentHTML('beforeend', `<li>${esc(c.text)}</li>`);
  }
  // The place itself, for a moment. Enter on the photo taps there, so this also helps who cannot see it.
  function glow(c) {
    P.aim = [...c.at];
    P.lines.querySelector('.shine-glow')?.remove();
    P.lines.insertAdjacentHTML('beforeend', `<circle class="shine-glow" cx="${c.at[0]}" cy="${c.at[1]}" r="${c.r * 1.7}" fill="url(#bord-gloed)"/>`);
    const light = P.lines.lastElementChild;
    setTimeout(() => light.remove(), GLOW_MS);
    say('Op de foto licht de plek op. Ga naar de foto en druk op Enter.');
  }
  // Without a mouse the photo is one stop of Tab, as a room is in js/game.js: the arrows move a ring over it.
  function drawAim() {
    if (!P.lines) return;      // it had the focus when the next question came
    P.lines.querySelector('.aim')?.remove();
    if (!P.photo.matches(':focus-visible')) return;
    const c = `<circle cx="${P.aim[0]}" cy="${P.aim[1]}" r="${20 / P.lines.getScreenCTM().a}"/>`;
    P.lines.insertAdjacentHTML('beforeend', `<g class="aim">${c}${c}</g>`);
  }
  function steer(e) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (e.repeat && !d) return;      // held down: no flickering
    if (e.key === ' ') { other(); return; }
    if (!d) { tapAt(...P.aim); drawAim(); return; }
    const step = (e.shiftKey ? 6 : 24) / P.lines.getScreenCTM().a, [x, y, w, h] = T.box;
    P.aim = [Math.min(x + w, Math.max(x, P.aim[0] + d[0] * step)), Math.min(y + h, Math.max(y, P.aim[1] + d[1] * step))];
    drawAim();
  }

  // A hint about a picture or a card: on a small phone those have to be in sight, not what hangs above them.
  const LOOK_DOWN = /quiz|cross|pair/;

  // ---- the hint ---------------------------------------------------------------------------------------------------
  function hint(more) {
    const K = TASKS[T.kind], next = K.next?.();
    if (more && K.next && (!next || asked.n >= T.hints.length)) { if (next) glow(next); return; }
    asked.n = Math.min(asked.n + more, T.hints.length);
    screen.classList.toggle('met-hint', asked.n > 0);      // first: how far it can scroll depends on it
    if (asked.n) {
      tip.textContent = '';
      says.innerHTML = says1(data.helper, T.hints[asked.n - 1]);
      if (more) say(`Hint. ${T.hints[asked.n - 1]}`);
      if (more && LOOK_DOWN.test(T.kind)) field.scrollTo({ top: field.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' });
    }
    bulb();
    if (more && T.kind === 'order') rest();
  }
  // Everything said: out, but not while there is still a place to show. And everything found: out as well.
  function bulb() {
    const said = asked.n >= (T.hints?.length || 0), K = TASKS[T.kind], next = K.next?.();
    lamp.setAttribute('aria-disabled', K.next ? !next : said);
    lamp.setAttribute('aria-label', said && next ? 'Laat zien waar het is' : asked.n ? 'Geef nog een hint' : 'Geef een hint');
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
    // Every case has a board of its own, and in the document there is one of them: who has something to show takes its place.
    const there = document.getElementById(screen.id);
    if (!there) before.before(screen); else if (there !== screen) there.replaceWith(screen);
    if (panels.open === big || panels.open === person) panels.lower();
    S = state; T = task; P = {};
    const K = TASKS[T.kind], html = K.paint();
    Object.assign(screen.dataset, { task: T.kind, level: S.level || '', evening: S.evening ? 1 : '', solved: S.solved ? 1 : '', side: html.side ? 1 : '' });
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

  function card(id, { fresh = false, more = false, bg = null } = {}) {
    const c = cardOf(id);
    return new Promise((done) => {
      raise(big, `<article class="kaart ${fresh ? 'vers' : ''} ${c.said ? 'zegt' : ''}">${pin}
        <div class="kaart-beeld" id="groot-beeld">${cardImg(id)}${c.stamp ? `<em class="stip">${esc(c.stamp)}</em>` : ''}</div>
        <div class="kaart-tekst"><p class="kaart-nr">${more ? 'Nieuw op kaart' : fresh ? 'Nieuw spoor: kaart' : 'Kaart'} ${c.nr}</p><h2>${esc(c.title)}</h2><p id="groot-tekst">${esc(c.text)}</p>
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
    const list = (ev) => said.filter((l) => !!l.evening === ev).map((l) => `<blockquote>${l.by ? `<b>${esc(nameOf(l.by))}:</b> ` : ''}${esc(l.text)}</blockquote>`).join('');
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
    const d = b.dataset, K = TASKS[T.kind], now = performance.now(), twice = b === tapped && d.wissel == null && now - tappedAt < TAP_GUARD_MS;
    tapped = b; tappedAt = now;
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
    if (d.wissel != null) { other(); return; }
    if (d.item) put(d.item);
    else if (d.plek) { const id = P.row[d.plek]; put(id); at('item', id).focus({ preventScroll: true }); }
    else if (d.vak) { sfx('tick'); const [id] = P.two.splice(+d.vak, 1); lay(''); if (b.disabled) at('card', id).focus({ preventScroll: true }); } else if (d.who) K.who(d.who); else if (d.card) K.card(d.card); else if (d.option) K.option(d.option);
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
