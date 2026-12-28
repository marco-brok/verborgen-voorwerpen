// A case to solve ("speurzaak"): its card on the menu, and playing it from the first step to the stamp.
// Who did it, where the traces lie and what everybody says is data (js/cases/<id>.js), so nothing here knows which
// case it is. The board is js/speurbord.js, talking is js/panels.js, and searching a room is an ordinary round with
// a `quest` (js/game.js).
//
//   vv:zaak:<id> = { v: 1, level: 'samen' | 'zelf', step: '<id>', crossed: [who], trust: who, wrong: n, done: bool, ending: bool }
//   wrong: how many times the wrong person was pointed out, and one more once the photos were brought out (accuse.help).
//   done: solved before; on the last step: solved now, unless `ending`: then the end is still going on.
//
// Only the step moves. The cards on the board, what everybody said and whether it is evening follow from the
// steps before it (boardAt), so coming back can never show anything else than playing on would have.
//
// The player can walk away from every talk, room and question. `turn` goes up at each start and each goodbye,
// and a wait from before that never answers any more (waiter): an old promise cannot move the case on.

import { svgUri } from './album.js';
import { createPanels } from './panels.js';

const LEVELS = ['samen', 'zelf'];
const AIR = 34, PIP_AIR = 60;      // scene units between the edge of a trace and an object, or Pip
const HUSH_MS = 2600;              // nobody says anything, just before the confession
const MEDAL_MS = 2200;             // from the last card to the medal

const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const pic = (cls, box, svg, alt = '') => `<img class="${cls}" alt="${esc(alt)}" draggable="false" src="${svgUri(box, svg)}">`;
const card43 = (svg, alt) => pic('kaart-img', '0 0 400 300', svg, alt);
const later = (ms) => new Promise((r) => setTimeout(r, ms));

// The box of a drawing without a frame of its own.
function boxOf(svg) {
  const probe = document.createElementNS(NS, 'svg');
  probe.setAttribute('class', 'probe');
  probe.setAttribute('aria-hidden', 'true');
  probe.innerHTML = `<g>${svg}</g>`;
  document.body.append(probe);
  let b = { x: -50, y: -50, width: 100, height: 100 };
  try { const m = probe.firstElementChild.getBBox(); if (m.width && m.height) b = m; } catch { /* keep the default */ }
  probe.remove();
  return b;
}

// One line of js/cases/index.js, and what the engine lends (js/game.js).
export function createCase({ data: CASE, menu: MENU, card: cardId, art: fetchArt, faces }, o) {
  const { store, sfx } = o, card = document.getElementById(cardId), name = cardId.replace('-card', '');
  const STEPS = CASE.steps, LAST = STEPS.length - 1, KEY = `zaak:${CASE.id}`;
  const NEW = { v: 1, level: '', step: STEPS[0].id, crossed: [], trust: '', wrong: 0, done: false, ending: false };
  const stepOf = (id) => STEPS.findIndex((s) => s.id === id);
  // The parts of the little bar on the card: the beginning, every room, and pointing somebody out.
  const PARTS = STEPS.map((_, i) => i).filter((i) => !i || STEPS[i].kind === 'room' || STEPS[i].kind === 'accuse');
  const MEET = STEPS.findIndex((s) => s.kind === 'pin');       // their photos are pinned up here, and not a step earlier

  // ---- what is kept ------------------------------------------------------------------------------------
  let S = read();
  function read() {
    const d = store.get(KEY, null) || {}, done = d.done === true;
    if (d.v !== 1 || !LEVELS.includes(d.level) || stepOf(d.step) < 0) return { ...NEW, done, step: STEPS[done ? LAST : 0].id };
    const known = (who) => CASE.suspects.includes(who);
    return { v: 1, level: d.level, step: d.step, crossed: [].concat(d.crossed).filter(known), trust: known(d.trust) ? d.trust : '', wrong: Math.max(0, d.wrong | 0), done, ending: d.ending === true };
  }
  const save = (more) => { S = { ...S, ...more }; store.set(KEY, S); };

  const fits = (s) => !s.only || s.only === S.level;
  const fitting = (i) => { while (!fits(STEPS[i])) i++; return i; };      // the last step is for everybody
  const at = () => fitting(stepOf(S.step));
  const solved = () => S.done && !S.ending && S.step === STEPS[LAST].id;
  // A card as it is now: from some step on there can be more to see on it than when it was found.
  const cardOf = (id) => { const c = CASE.cards[id]; return c.later && at() >= stepOf(c.later.from) ? { ...c, ...c.later } : c; };

  // What hangs on the board when you are at step `i`. At the end only one face is not crossed out.
  function boardAt(i) {
    const cards = new Set(), said = [];       // a set: a card can come back with more on it, or in a question
    for (const s of STEPS.slice(0, i).filter(fits)) {
      const evening = !!s.evening;
      for (const id of [...(s.traces || []), ...(s.card ? [s.card] : [])]) cards.add(id);
      for (const p of [...(s.panels || []), ...(s.after || [])]) if (p.keep) said.push({ who: p.who, text: p.text, evening });
      for (const [who, text] of Object.entries(s.lines || {})) said.push({ who, text, evening, by: s.teller });
    }
    const crossed = i < LAST ? S.crossed : CASE.suspects.filter((who) => who !== CASE.culprit);
    return { level: S.level, evening: !!STEPS[i].evening, cards: [...cards], said, crossed, met: i > MEET, print: cards.has(CASE.print?.card), done: S.done, solved: solved() };
  }

  // ---- the parts that are only fetched for who plays -------------------------------------------------------
  let art, looks, panels, board, endBox, newAt = 0;      // newAt: when the ending last showed something new
  let loading = null;
  const load = () => (loading ||= Promise.all([import('./speurbord.js'), fetchArt(), faces(), import('./pip.js')]).then(([b, a, f, { PORTRAITS }]) => {
    art = a;
    looks = { ...Object.fromEntries(Object.entries(CASE.fromPip).map(([who, id]) => [who, PORTRAITS[id]])), ...f.FACES };
    panels = createPanels({ sfx, confetti: o.confetti, thumbImg: o.thumbImg, face, nameOf: (who) => CASE.people[who] || '' });
    endBox = panels.overlay('zaak-eind', 'Het einde van de zaak');
    // The second tap of a double tap was for the button before: it must not press what came in its place.
    for (const type of ['click', 'pointerdown', 'pointerup']) endBox.addEventListener(type, (e) => { if (performance.now() - newAt < 400) e.stopPropagation(); }, true);
    board = b.createSpeurbord({
      before: o.before, panels, sfx, reduced: o.reduced, data: CASE, onOpen: o.onOpen, onBack: leave, onLevel: setLevel, onCross: (crossed) => save({ crossed }),
      faceImg: face, cardOf, cardImg, helpImg: (id) => card43(art.HELP[id], cardOf(id).helpAlt || cardOf(id).alt),
      printImg: CASE.print && pic('afdruk', '-66 -76 132 150', art.PRINT, CASE.print.alt),
    });
    window.addEventListener('keydown', escape, true);
  }).catch((e) => { loading = null; throw e; }));

  const face = (id) => (looks[id] ? pic('face', '0 0 200 200', looks[id]) : '');
  const cardImg = (id) => { const c = cardOf(id); return card43(art.CARDS[c.pic || id], c.alt); };

  const marked = (room, x) => x.svg + (art.MARKS?.[room]?.[x.id] || '');

  // A room of the case: a copy of the scene with the case's drawings in it, as it is at step `i`.
  async function room(id, i) {
    const R = CASE.rooms[id], scene = await o.loadScene(R.scene);
    const free = (p, air) => Object.values(R.traces).every((t) => Math.hypot(p.x - t.x, p.y - t.y) >= t.r + air);
    const objects = scene.objects.flatMap((x) => {
      const all = [x, ...(x.spots || [])].map((p) => ({ x: p.x, y: p.y, scale: p.scale ?? x.scale ?? 1, rotate: p.rotate ?? x.rotate ?? 0 }));
      const pin = R.pin?.[x.id];
      const [first, ...spots] = pin == null ? all.filter((p) => free(p, AIR)) : [all[pin]];
      return first ? [{ ...x, ...first, svg: marked(id, x), spots }] : [];
    });
    const taken = STEPS.slice(0, i).filter((s) => s.kind === 'room' && s.room === id).flatMap((s) => s.traces).filter((t) => !R.traces[t].stays);
    const traces = Object.entries(R.traces).filter(([t]) => !taken.includes(t)).map(([t, { x, y, front, stays }]) => (
      { id: t, name: CASE.cards[t].title, svg: art.TRACES[t], x, y, scale: 1, rotate: 0, spots: [], trace: true, front: !!front, stays: !!stays }));
    return {
      ...scene, objects: [...objects, ...traces],
      defs: (scene.defs || '') + (art.DEFS?.[id] || ''), background: scene.background + (art.UNDER?.[id] || ''), foreground: (scene.foreground || '') + (art.OVER?.[id] || ''),
      secret: scene.secret && { ...scene.secret, spots: scene.secret.spots.filter((p) => free(p, PIP_AIR)) },
    };
  }
  // The room behind a talk. Drawn without what can still be picked up, so it is right before and after the search and
  // gives nothing away; `full` is for a talk about what lies there. An id of its own keeps it apart from the picture the
  // menu and the album have of that room.
  async function backdrop(s) {
    const d = document.createElement('div');
    d.className = `zaak-bg${s.evening ? ' avond' : ''}`;
    d.append(o.still({ ...await room(s.room, s.full ? 0 : LAST), id: `${CASE.id}-${s.room}${s.full ? '-vol' : ''}` }));
    return d;
  }
  // A piece of a room, for a question about it.
  async function crop({ room: id, box, alt }, i) {
    return pic('zaak-stuk', box.join(' '), o.sceneMarkup(await room(id, i)), alt || 'Een stuk van de tekening.');
  }
  // Two photos of one place, taken by a machine: the room before anybody left something there, with over it what is on
  // that photo only.
  async function twoPhotos({ room: id, box }, i, over) {
    const r = await room(id, i), place = o.sceneMarkup({ ...r, objects: r.objects.filter((x) => !x.trace) });
    return over.map((more) => pic('zaak-stuk', box.join(' '), place + more));
  }
  // One of the things that were lost, as js/album.js frames them.
  function thing(scene, id, room) {
    const svg = marked(room, scene.objects.find((x) => x.id === id)), b = boxOf(svg), side = Math.max(b.width, b.height) * 1.12 + 6;
    return pic('', `${b.x + b.width / 2 - side / 2} ${b.y + b.height / 2 - side / 2} ${side} ${side}`, (/url\(|href=/.test(svg) ? `<defs>${scene.defs || ''}</defs>` : '') + svg);
  }

  // ---- playing ------------------------------------------------------------------------------------------------
  let turn = 0;
  let looking = false;        // the board is up to look around on, not with a question
  function waiter() {
    const mine = ++turn;
    hush(false);
    return (what) => new Promise((yes, no) => { Promise.resolve(what).then((v) => { if (mine === turn) yes(v); }, (e) => { if (mine === turn) no(e); }); });
  }

  let hushed = false;
  function hush(on) {
    if (on === hushed) return;
    hushed = on;
    o.music?.[on ? 'pause' : 'resume']?.();
  }

  // The first time it takes a moment, and so does a room. Who started something else in the meantime, a puzzle or
  // the talk of a story, is left in peace: that wait never answers, also when it went wrong. Looking at a card or a photo
  // of the board is not something else.
  const here = () => document.querySelector('.overlay:not([hidden], #kaart, #persoon)') || document.querySelector('.screen.active');
  const stay = async (wait, what) => {
    const from = here();
    let v;
    try { v = await wait(what); } catch (e) { if (here() === from) throw e; console.warn('[zaak]', e); }
    return here() === from ? v : new Promise(() => {});
  };

  // From the step you are at, one after the other.
  async function play() {
    const wait = waiter();
    looking = false;
    try {
      await stay(wait, load());
      if (!S.level || solved()) await choose(wait);
      for (let i = at(); ; i = fitting(i + 1)) {
        save({ step: STEPS[i].id });
        await PLAY[STEPS[i].kind](STEPS[i], wait, i);
        if (i === LAST) return;
      }
    } catch (e) { broken(e); }
  }
  // The very first screen, and the first one of playing it again. Until there is an answer nothing is given up.
  async function choose(wait) {
    panels.lower();
    const level = await wait(board.show({ ...boardAt(0), crossed: [], solved: false }, { kind: 'level', title: 'Hoe wil je speuren?', text: 'Je kunt later altijd wisselen.' }));
    save({ ...NEW, level, done: S.done });
    o.count?.('begonnen', level);
  }
  // The board to look around on. Its button goes on where you were. left: the player comes out of a room, half way.
  async function open(left = false) {
    if (!at() && !solved()) { play(); return; }      // not begun: there is nothing to look at
    const wait = waiter(), i = at();
    looking = true;
    try {
      await stay(wait, load());
      const text = solved() ? 'De zaak is opgelost. Kijk gerust nog eens rond.'
        : !boardAt(i).cards.length ? 'Nu is het nog leeg. Alles wat je vindt, komt hier te hangen.'
          : left && STEPS[i].kind === 'room' ? 'Kijk rustig rond. De kamer begint straks opnieuw.' : 'Hier hangt alles wat je al weet.';
      await wait(ask(i, { kind: 'idle', text, go: solved() ? 'Speel opnieuw' : STEPS[i].next }));
      play();
    } catch (e) { broken(e); }
  }
  function leave() {
    waiter();
    panels?.lower();
    o.goMenu();
    [...card.querySelectorAll('.mode-actions .btn'), document.querySelector('#go-on')].find((b) => b?.offsetParent)?.focus({ preventScroll: true });
  }
  // The place is kept. Is this step only for the other level, then it is its twin there, or the next one that fits.
  function setLevel(level) {
    if (!LEVELS.includes(level) || level === S.level) return;
    const { twin } = STEPS[at()];
    save({ level });
    save({ step: twin || STEPS[at()].id });
    if (looking) open(); else play();
  }
  let failed = false;
  function broken(e) {
    console.warn('[zaak]', e);
    failed = true;
    leave();
    failed = false;
  }
  function escape(e) {
    if (e.key !== 'Escape' || (panels.open !== endBox && panels.open?.id !== 'talk')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (panels.endTalk()) return;
    if (solved()) leave(); else open();
  }

  // ---- the steps -------------------------------------------------------------------------------------------------
  const ask = (i, task) => { panels.lower(); return board.show(boardAt(i), task); };
  // In the evening somebody may look different.
  const say = (list, s, more) => panels.talk(list.map((p) => ({ ...p, face: p.face || (s.evening && CASE.evening[p.who]) || p.who })), more);
  const AGAIN = { last: 'Ik kijk nog eens' };

  const PLAY = {
    async talk(s, wait, i) {
      const scene = await stay(wait, o.loadScene(CASE.rooms[s.room].scene)), bg = await stay(wait, backdrop(s));
      // Somewhere else than before: say where.
      const before = STEPS.slice(0, i).filter((x) => x.room).pop()?.room;
      const head = before === s.room ? '' : `<p class="talk-head"><small>${s.evening ? 'Vanavond' : `Zaak ${CASE.nr}`}</small><b>${esc(before ? scene.title : CASE.title)}</b></p>`;
      await wait(say(s.panels.map((p) => (p.item ? { ...p, item: thing(scene, p.item, s.room) } : p)), s, { bg, head, last: s.go }));
    },

    async room(s, wait, i) {
      const scene = await stay(wait, room(s.room, i)), { traces } = CASE.rooms[s.room];
      await wait(new Promise((finish) => {
        panels.lower();
        o.startRound(scene, {
          index: 0, chapter: { targets: [...s.things, ...(S.level === 'zelf' && s.more || []), ...s.traces], hints: Infinity }, from: { open: () => open(true), finish },
          quest: {
            tag: `Zaak ${CASE.nr}`, back: 'Terug naar het speurbord', menu: 'Naar het speurbord', lead: s.lead[S.level] || s.lead, level: S.level,
            asks: Object.fromEntries(s.traces.map((t) => [t, traces[t].ask])),
            onTrace: (id) => board.card(id, { fresh: true }),
          },
        });
      }));
    },

    async card(s, wait, i) { const bg = s.room && await stay(wait, backdrop(s)); await wait(board.card(s.card, { fresh: true, more: boardAt(i).cards.includes(s.card), bg })); },
    pin: (s, wait, i) => wait(ask(i, { kind: 'pin', text: s.text, go: s.go })),
    async ask(s, wait, i) {
      await wait(ask(i, { kind: 'ask', ask: s.ask, note: s.note, teller: s.teller, lines: s.lines, go: s.go }));
      if (s.after) await wait(say(s.after, s));
    },
    async trust(s, wait, i) { save({ trust: await wait(ask(i, { kind: 'trust', ask: s.ask, note: s.note })) }); },

    async quiz(s, wait, i) {
      const picture = s.view ? await stay(wait, crop(s.view, i)) : s.card ? cardImg(s.card) : '';
      const options = s.options.map((x) => ({ ...x, picture: x.picture && card43(art.PICTURES[x.picture]) }));
      while (await wait(ask(i, { kind: 'quiz', ask: s.ask, quote: s.quote, picture, options, hints: s.hints })) !== s.right) await wait(say(s.wrong, s, AGAIN));
      await wait(say(s.after, s));
    },

    // Who went out with an earlier question of this kind (`gone`) stays out.
    async cross(s, wait, i) {
      const gone = STEPS.slice(0, i).filter((x) => x.kind === 'cross' && fits(x)).flatMap((x) => x.out), out = [...gone, ...s.out];
      for (;;) {
        const crossed = await wait(ask(i, { kind: 'cross', ask: s.ask, cards: s.cards, hints: s.hints, out, gone, live: S.level === 'samen' ? s.live : undefined }));
        save({ crossed });
        const wrong = crossed.some((who) => !out.includes(who));
        if (!wrong && out.every((who) => crossed.includes(who))) break;
        await wait(say([{ who: CASE.helper, text: wrong ? s.wrong : s.short }], s, AGAIN));
      }
      await wait(say(s.after, s));
    },

    async photos(s, wait, i) {
      while (await wait(ask(i, { kind: 'photos', ask: s.ask, note: s.note, hints: s.hints })) !== s.right) await wait(say(s.wrong, s, AGAIN));
      await wait(say(s.after, s));
    },

    async accuse(s, wait, i) {
      const alone = S.level === 'zelf', help = s.help && STEPS[stepOf(s.help.step)], due = () => S.wrong === s.help?.after;
      // Somebody brings out the photos, once. The count goes on only after that, so who leaves in between still gets them.
      const helps = async (first) => {
        await wait(say([...first, ...s.help.say], s, { last: help.next }));
        await PLAY.photos(help, wait, i);
        save({ wrong: S.wrong + 1 });
      };
      if (due()) await helps([]);
      for (;;) {
        const { who, card: proof } = await wait(ask(i, { kind: 'accuse', ask: s.ask, note: s.note[S.level], card: alone, hints: s.hints }));
        if (who === CASE.culprit) {
          const good = alone ? s.good[proof] : s.samen;
          await wait(say(good || s.vague, s, good ? {} : AGAIN));
          if (good) return;
          continue;
        }
        save({ wrong: S.wrong + 1, crossed: [...new Set([...S.crossed, who])] });
        if (due()) await helps(s.wrong[who]); else await wait(say(s.wrong[who], s, AGAIN));
      }
    },

    async pair(s, wait, i) {
      for (let n = 0; ;) {
        const two = await wait(ask(i, { kind: 'pair', ask: s.ask, note: s.note, about: s.about, hints: s.hints }));
        if (s.sets.every((set) => two.some((c) => set.includes(c)))) break;
        await wait(say(two.some((c) => s.toward.includes(c)) ? s.towardSay : s.wrong[Math.min(n++, s.wrong.length - 1)], s, AGAIN));
      }
      await wait(say(s.after, s));
    },

    async flip(s, wait, i) {
      const two = await stay(wait, twoPhotos(s.view, i, art.FLIP[s.id]));
      await wait(ask(i, { kind: 'flip', ask: s.ask, note: s.note, go: s.go, photos: two, alt: s.view.alt, times: s.times, box: s.view.box, changes: s.changes, hints: s.hints }));
      if (s.card) await wait(board.card(s.card, { fresh: true }));
      await wait(say(s.after, s));
    },

    // Samen: what was right from the first on stays where it is.
    async order(s, wait, i) {
      const items = s.items.map((x) => ({ ...x, picture: card43(art.ORDER[x.id]) }));
      for (let fixed = []; ;) {
        const row = await wait(ask(i, { kind: 'order', ask: s.ask, note: s.note, go: s.go, items, fixed, hints: s.hints }));
        const good = s.right.findIndex((id, k) => row[k] !== id);
        if (good < 0) break;
        if (S.level === 'samen') fixed = s.right.slice(0, good);
        await wait(say(s.wrong, s, AGAIN));
      }
      await wait(say(s.after, s));
    },

    end: ending,
  };

  // ---- the ending ------------------------------------------------------------------------------------------------
  const pressed = (sel) => new Promise((go) => { for (const n of endBox.querySelectorAll(sel)) n.addEventListener('click', go, { once: true }); });
  // A picture with a line and a button under it.
  function stage(cls, picture, text, go) {
    endBox.innerHTML = `<div class="eind ${cls}">
      <div class="eind-beeld">${picture}</div>
      <div class="eind-onder"><div class="eind-tekst" id="eind-tekst">${text}</div><button class="btn primary big" type="button" data-next aria-describedby="eind-tekst">${esc(go)}</button></div></div>`;
    panels.raise(endBox);
    newAt = performance.now();
    endBox.querySelector('[data-next]').focus({ preventScroll: true });
  }

  async function ending(s, wait) {
    save({ ending: true });
    // 1. Nobody says a word, and everybody looks at one face. It turns red. A tap does not have to wait for it.
    const who = s.confess[0];
    endBox.innerHTML = `<button class="stil" type="button"><span class="sr">Het wordt stil. Iedereen kijkt naar ${esc(CASE.people[who.who])}.</span>${face(CASE.evening[who.who] || who.who)}${face(who.face)}</button>`;
    panels.raise(endBox);
    endBox.querySelector('.stil').focus({ preventScroll: true });
    hush(true);
    const bg = await wait(backdrop(s));
    await wait(Promise.race([later(HUSH_MS), later(400).then(() => pressed('.stil'))]));

    // 2. The confession.
    await wait(say(s.confess, s, { bg }));

    // 3. What is not whole yet, and the piece the player has had all along. It is a square around the middle of its place.
    const b = boxOf(art.END.corner), half = Math.max(-b.x, -b.y, b.x + b.width, b.y + b.height) + 4;
    const pct = (n) => `${(n / 4).toFixed(2)}%`;
    stage('met-hoek', `${pic('eind-plaat', '0 0 400 400', art.END.gap, s.frame.alt)}
      <div class="eind-plek" style="left:${pct(art.GAP.x)};top:${pct(art.GAP.y)};width:${pct(half * 2)};--rust:${art.GAP.rest || 'none'}">${pic('eind-hoek', `${-half} ${-half} ${half * 2} ${half * 2}`, art.END.corner)}</div>`,
    `<p>${esc(s.frame.text)}</p>`, s.frame.go);
    await wait(Promise.race([pressed('[data-next]'), taken(endBox.querySelector('.eind-hoek'))]));
    await wait(putBack(s.frame));
    await wait(pressed('[data-next]'));

    // 4. Through the magnifier.
    sfx('whoosh');
    stage('met-loep', `${pic('eind-plaat', '0 0 400 400', art.END.whole)}<div class="eind-loep">${pic('', '0 0 400 400', art.END.window, s.window.alt)}</div>`,
      `<p>${esc(s.window.text)}</p><p class="eind-zegt">${face(CASE.evening[s.window.who] || s.window.who)}<span><b>${esc(CASE.people[s.window.who])}</b>${esc(s.window.say)}</span></p>`, s.window.go);
    await wait(pressed('[data-next]'));

    // 5. The stamp. Only then the medal: it would hide the picture. js/medals.js makes up for one that was missed, and
    // knows how many cases are solved by now.
    save({ done: true, ending: false });
    o.count?.('klaar', S.level);
    later(MEDAL_MS).then(() => o.award(['zaak1']));
    closing(s, wait);
  }

  // The piece in the player's own hand: a tap lets it go by itself, dragged it comes along first.
  const taken = (hook) => new Promise((go) => {
    hook.onpointerdown = (e) => {
      hook.setPointerCapture(e.pointerId);
      hook.onpointermove = (m) => { hook.style.translate = `${m.clientX - e.clientX}px ${m.clientY - e.clientY}px`; };
    };
    hook.onpointerup = go;
    hook.onpointercancel = () => { hook.onpointermove = null; hook.style.translate = ''; };      // the system took over: it waits there again
  });
  // It moves to its place and lands there. The picture that is whole takes over there and then.
  async function putBack({ altDone, sound = 'clunk', done, next }) {
    const hook = endBox.querySelector('.eind-hoek'), plate = endBox.querySelector('.eind-plaat'), go = endBox.querySelector('[data-next]');
    go.disabled = true;
    hook.onpointerdown = hook.onpointermove = null;
    const whole = new Image();
    whole.className = 'eind-plaat';
    whole.alt = altDone;
    whole.src = svgUri('0 0 400 400', art.END.whole);
    hook.classList.add('erin');
    hook.style.translate = '';
    await Promise.all([later(o.reduced() ? 0 : 520), whole.decode().catch(() => {})]);
    plate.replaceWith(whole);
    hook.parentElement.classList.add('klik');
    hook.remove();
    sfx(sound);
    o.buzz?.('find');
    endBox.querySelector('.eind-tekst').innerHTML = `<p>${esc(done)}</p>`;
    go.textContent = next;
    newAt = performance.now();
    go.disabled = false;
    go.focus({ preventScroll: true });
  }

  function closing(s, wait) {
    const least = S.trust && s.trust[S.trust];
    endBox.innerHTML = `
      <canvas class="confetti" aria-hidden="true"></canvas>
      <div class="win-card zaak-klaar">
        <div class="klaar-beeld">${pic('', '0 0 400 400', art.END.whole, s.frame.altDone)}<b class="stempel">Opgelost</b></div>
        <div class="klaar-tekst">
          <p class="win-scene">Zaak ${CASE.nr}</p>
          <h2>${esc(CASE.title)}</h2>
          <p class="klaar-moraal" id="eind-tekst">${esc(s.moral)}</p>
          ${least ? `<div class="klaar-minst">${face(CASE.evening[S.trust] || S.trust)}<p><b>${esc(CASE.people[S.trust])}</b>${esc(least)}</p></div>` : ''}
          <div class="win-actions">
            <button class="btn primary big" type="button" data-menu aria-describedby="eind-tekst">Naar het menu</button>
            <button class="btn big" type="button" data-bord>Speurbord</button>
          </div>
        </div>
      </div>`;
    endBox.querySelector('[data-menu]').addEventListener('click', () => { sfx('click'); leave(); });
    endBox.querySelector('[data-bord]').addEventListener('click', () => { sfx('click'); open(); });
    panels.raise(endBox);
    newAt = performance.now();
    endBox.querySelector('[data-menu]').focus({ preventScroll: true });
    // The stamp lands (css/zaak.css), and only then it is a party.
    wait(later(o.reduced() ? 0 : 700)).then(() => {
      sfx('stamp');
      o.buzz?.('win');
      hush(false);
      return wait(later(250));
    }).then(() => { sfx('win'); panels.party(endBox); });
  }

  // ---- the card on the menu ----------------------------------------------------------------------------------------
  // The markup of the two stories (js/storymode.js), because js/menutabs.js reads it for the card on Vandaag.
  function renderCard() {
    const i = at(), all = solved();
    const says = failed ? 'Het lukt even niet. Probeer het straks nog eens.' : all ? 'Opgelost' : i || S.done ? STEPS[i].next : 'Nieuw: een speurzaak';
    const now = PARTS.findIndex((k) => i <= k);
    card.dataset.solved = S.done ? 1 : '';       // js/menutabs.js
    card.innerHTML = `
      <div class="story-art zaak-art" aria-hidden="true">${pic('zaak-plaat', '0 0 400 300', all ? MENU.done : MENU.open)}</div>
      <div class="mode-body">
        <p class="mode-kicker">Zaak ${CASE.nr}</p>
        <h2 class="mode-title" id="${cardId}-title">${esc(CASE.title)}</h2>
        <p class="mode-sub">${esc(CASE.tagline)}</p>
        <p class="story-step"><span class="story-bar" aria-hidden="true">${PARTS.map((k, n) => `<i class="${all || i > k ? 'on' : n === now ? 'now' : ''}"></i>`).join('')}</span>
          <span>${esc(says)}</span></p>
        <div class="mode-actions">
          ${all ? '' : `<button class="btn primary" type="button" id="${name}-play">${ico('play')}<span>${i ? 'Verder' : 'Speel'}</span></button>`}
          <button class="btn ghost" type="button" id="${name}-open">Speurbord</button>
        </div>
      </div>`;
    card.querySelector(`#${name}-play`)?.addEventListener('click', () => { sfx('click'); play(); });
    card.querySelector(`#${name}-open`).addEventListener('click', () => { sfx('click'); open(); });
  }
  renderCard();
  // The game can be open twice, in a browser tab and from the home screen: what is played there counts here too.
  window.addEventListener('storage', (e) => { if (e.key === `vv:${KEY}`) { S = read(); renderCard(); } });

  return { renderCard };
}
