// "Memory": find the pairs, with the things from the rooms as pictures. A game of its own (see
// CONTRACT.md, round 5): a setup screen (how many cards, alone or together), the table, the result.
//
//   vv:memory:setup     = { size: 12|20|30, two: bool }
//   vv:memory:best:<n>  = { turns, time, stars }        playing alone, n cards
//
// Every picture is drawn ONCE to a small bitmap and both cards of a pair show that same image.
// The cards only ever move with transforms.

const SIZES = [12, 20, 30];
// Stars are judged by turns (one turn = two cards). Somebody who forgets nothing needs about 1.6
// turns per pair on average (the rest is luck), somebody who remembers nothing about as many turns
// as there are pairs, per pair. So: ★★★ within 1.85 turns per pair (12 / 19 / 28 turns), ★★ within
// 2.6 (16 / 26 / 39), ★ for finishing.
const limit3 = (cards) => Math.ceil(cards / 2 * 1.85);
const limit2 = (cards) => Math.ceil(cards / 2 * 2.6);
const WRONG_MS = 900, FLIP_MS = 320, WORD_MS = 1900;

// Things that could be taken for one another never share a game (same name in two rooms is one too).
const ALIKE = [
  ['Horloge', 'Zakhorloge', 'Kompas', 'Wekker'],
  ['Bril', 'Zonnebril', 'Duikbril'],
  ['Lepel', 'Theelepel'],
  ['Veer', 'Ganzenveer'],
  ['Badeendje', 'Eendje', 'Vogeltje'],
  ['Handschoen', 'Want'],
  ['Belletje', 'Fietsbel'],
  ['Envelop', 'Postzegel', 'Speelkaart', 'Treinkaartje'],
];
const kindOf = (name) => ALIKE.find((g) => g.includes(name))?.[0] ?? name;

export const info = {
  id: 'memory',
  title: 'Memory',
  tagline: 'Vind de paren, alleen of met z’n tweeën.',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#3b2a20" stroke-width="2.4" stroke-linejoin="round"><rect x="6" y="10" width="21" height="29" rx="4" transform="rotate(-9 16 24)" fill="#2f5d62"/><rect x="21" y="9" width="21" height="29" rx="4" transform="rotate(8 31 23)" fill="#fffaf2"/></g><path d="M31.5 15l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" transform="rotate(8 31 23)" fill="#f6b92b"/></svg>',
};

export const medals = [
  { id: 'memory', name: 'Goed onthouden', how: 'Speel een potje Memory uit.', icon: 'grid' },
  { id: 'memoryster', name: 'Olifantengeheugen', how: 'Haal alleen 3 sterren bij Memory met 20 of 30 kaarten.', icon: 'star' },
];

const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const shuffle = (a) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
// Player 1 is a circle, player 2 a square: the colour is only the second thing that tells them apart.
const mark = (p) => `<span class="mem-mark p${p + 1}" aria-hidden="true">${p + 1}</span>`;
const pairsText = (n) => `${n} ${n === 1 ? 'paar' : 'paren'}`;

// ---- pictures ------------------------------------------------------------------------------------
const svgUri = (box, body, px) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${px}" height="${px}" viewBox="${box}">${body}</svg>`);

// Each object with a square viewBox around it (they are drawn around 0,0 but differ a lot in size).
// Long thin things (a pencil, a spoon) are laid slantwise, so they are not a sliver on the card.
function framed(objects) {
  const probe = document.createElementNS(NS, 'svg');
  probe.setAttribute('class', 'probe');
  probe.setAttribute('aria-hidden', 'true');
  probe.innerHTML = objects.map((o) => `<g><g>${o.svg}</g></g>`).join('');
  document.body.append(probe);
  const out = objects.map((o, i) => {
    const node = probe.children[i];
    let b = { x: -50, y: -50, width: 100, height: 100 }, body = o.svg;
    try {
      let m = node.getBBox();
      const turn = m.width > m.height * 2.2 ? -40 : m.height > m.width * 2.2 ? 35 : 0;
      if (turn) {
        node.firstElementChild.setAttribute('transform', `rotate(${turn})`);
        m = node.getBBox();
        body = `<g transform="rotate(${turn})">${o.svg}</g>`;
      }
      if (m.width && m.height) b = m;
    } catch { /* keep the default */ }
    const side = Math.max(b.width, b.height) * 1.1 + 6;   // the box leaves out stroke widths
    const box = [b.x + b.width / 2 - side / 2, b.y + b.height / 2 - side / 2, side, side].map((n) => +n.toFixed(1)).join(' ');
    return { box, body };
  });
  probe.remove();
  return out;
}

async function bitmapOf(uri, px) {
  const img = new Image();
  img.src = uri;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const x = c.getContext('2d');
  // A soft shadow lifts pale things off the pale card.
  x.shadowColor = 'rgba(60, 35, 15, .32)';
  x.shadowBlur = px * 0.03;
  x.shadowOffsetY = px * 0.018;
  x.drawImage(img, px * 0.04, px * 0.03, px * 0.92, px * 0.92);
  const blob = await new Promise((r) => c.toBlob(r));
  c.width = c.height = 0;
  return blob ? URL.createObjectURL(blob) : uri;
}

export function create(o) {
  const { before, store, sceneIds, loadScene, starIcons, fmt, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  const setup = () => {
    const s = store.get('memory:setup', null);
    return { size: SIZES.includes(s?.size) ? s.size : SIZES[0], two: s?.two === true };
  };
  const bestOf = (n) => {
    const b = store.get(`memory:best:${n}`, null);
    return b && Number.isFinite(b.turns) && b.turns > 0 && Number.isFinite(b.time) ? { turns: b.turns, time: b.time, stars: clamp(Math.round(+b.stars) || 1, 1, 3) } : null;
  };
  function best() {
    const size = setup().size;
    const n = bestOf(size) ? size : [...SIZES].reverse().find(bestOf);
    return n ? `Beste bij ${n} kaarten: ${bestOf(n).turns} beurten` : '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'mem';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'mem-title');
    const mini = (n) => `<span class="mem-mini n${n}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
    home.innerHTML = `
      <div class="menu-inner page-inner mem-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="mem-title" tabindex="-1">Memory</h1>
            <p class="page-sub">Draai twee kaarten om en zoek de paren.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="mem-panel">
          <fieldset class="mem-sizes">
            <legend>Hoeveel kaarten?</legend>
            ${SIZES.map((n) => `<label><input type="radio" name="mem-size" value="${n}"><span class="mem-tile">${mini(n)}<b>${n} kaarten</b><small data-best="${n}"></small></span></label>`).join('')}
          </fieldset>
          <fieldset class="mem-who">
            <legend>Met wie?</legend>
            <label><input type="radio" name="mem-two" value="0"><span class="mem-tile">${mark(0)}<span><b>Alleen</b><small>Zo min mogelijk beurten</small></span></span></label>
            <label><input type="radio" name="mem-two" value="1"><span class="mem-tile"><span class="mem-duo">${mark(0)}${mark(1)}</span><span><b>Samen</b><small>Om de beurt op één scherm</small></span></span></label>
          </fieldset>
          <button class="btn primary big mem-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the table ---------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'mem-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Memory');
    play.innerHTML = `
      <header class="mem-top">
        <button class="glass-btn mem-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="mem-score"></div>
        <button class="glass-btn mem-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <div class="mem-stage"><div class="mem-grid" role="group" aria-label="Kaarten. Pijltjes kiezen een kaart, Enter draait hem om."></div><div class="mem-words" aria-hidden="true"></div></div>
      <p class="sr" role="status" aria-live="polite"></p>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'mem-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'mem-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.mem-stage'), grid = $('.mem-grid'), words = $('.mem-words'), score = $('.mem-score'), live = $('[role="status"]'), mute = $('.mem-mute');

    let G = null, token = 0, tick = 0, cols = 4, stopConfetti = null;
    let timers = new Set(), urls = [];
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const cancel = (t) => { clearTimeout(t); timers.delete(t); };
    const say = (text) => { live.textContent = text; };

    // ---- layout: the number of columns that gives the largest cards ---------------------------------
    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight, n = G.cards.length;
      if (!W || !H) return;
      const gap = Math.round(clamp(Math.min(W, H) * 0.024, 3, 14));
      let top = null;
      for (let c = 2; c <= n; c++) {
        const r = Math.ceil(n / c);
        let w = Math.min((W - gap * (c - 1)) / c, 190);
        const hMax = Math.min((H - gap * (r - 1)) / r, 240);
        w = Math.floor(Math.min(w, hMax * 1.05));
        const h = Math.floor(Math.min(hMax, w * 1.32));
        if (w <= 0 || h <= 0) continue;
        const rest = n % c;      // a short last row looks unfinished
        const value = Math.min(w, h) * Math.sqrt(w * h) * (rest === 0 ? 1 : 0.68 + 0.1 * rest / c);
        if (!top || value > top.value) top = { c, w, h, value };
      }
      if (!top) return;
      cols = top.c;
      grid.style.setProperty('--w', `${top.w}px`);
      grid.style.setProperty('--h', `${top.h}px`);
      grid.style.setProperty('--gap', `${gap}px`);
      grid.style.width = `${top.c * top.w + (top.c - 1) * gap}px`;
      words.innerHTML = '';     // they would point at the old places
    }
    new ResizeObserver(layout).observe(stage);

    // ---- the score bar -----------------------------------------------------------------------------
    function hud() {
      if (!G) return;
      if (!G.two) {
        if (!$('.mem-solo')) score.innerHTML = '<div class="glass mem-solo"><span><small>Beurten</small><b class="mem-turns"></b></span><span><small>Tijd</small><b class="mem-time"></b></span></div>';
        $('.mem-turns').textContent = G.turns;
        clock();
        return;
      }
      if (!$('.mem-player')) {
        score.innerHTML = [0, 1].map((p) => `<div class="mem-player">${mark(p)}<span><b>Speler ${p + 1}</b><small></small></span><em>aan zet</em></div>`).join('');
      }
      [...score.children].forEach((node, p) => {
        const on = p === G.turn;
        node.classList.toggle('on', on);
        node.querySelector('small').textContent = pairsText(G.pairs[p]);
        node.querySelector('em').hidden = !on;
      });
    }
    const elapsed = () => (G.t0 == null ? 0 : (G.end ?? G.hiddenAt ?? performance.now()) - G.t0);
    function clock() {
      const n = $('.mem-time');
      if (G && n) n.textContent = fmt(elapsed());
    }

    // ---- cards -------------------------------------------------------------------------------------
    function label(i) {
      const c = G.cards[i];
      c.node.setAttribute('aria-label', `Kaart ${i + 1}, ${c.state ? c.pic.name.toLowerCase() : 'dicht'}${c.state === 2 ? ', gevonden' : ''}`);
    }
    function turnCard(i, state) {
      const c = G.cards[i];
      c.state = state;
      c.node.classList.toggle('open', state > 0);
      label(i);
    }
    function closeWrong() {
      const w = G.wrong;
      if (!w) return;
      cancel(w.timer);
      G.wrong = null;
      for (const i of w.pair) turnCard(i, 0);
      if (G.two) { G.turn = 1 - G.turn; hud(); }
    }
    function word(pair, name) {
      const host = stage.getBoundingClientRect();
      const make = (x, y) => {
        const n = document.createElement('span');
        n.className = 'mem-word';
        n.textContent = name;
        words.append(n);
        const half = n.offsetWidth / 2;
        n.style.left = `${clamp(x, half + 2, host.width - half - 2)}px`;
        n.style.top = `${Math.min(y, host.height - n.offsetHeight / 2 - 2)}px`;
        later(() => n.remove(), WORD_MS);
        return n;
      };
      // The layout box, not the one on screen: the card may be in the middle of turning.
      const at = pair.map((i) => {
        const node = G.cards[i].node;
        // (offsetLeft/Top count from the stage: the nearest positioned box around a card.)
        return { x: node.offsetLeft + node.offsetWidth / 2, y: node.offsetTop + node.offsetHeight - 4 };
      });
      const first = make(at[0].x, at[0].y), second = make(at[1].x, at[1].y);
      const a = first.getBoundingClientRect(), b = second.getBoundingClientRect();
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
        // Neighbouring cards: one word for both of them.
        first.remove();
        second.remove();
        make((at[0].x + at[1].x) / 2, Math.max(at[0].y, at[1].y));
      }
    }

    function tap(i) {
      if (!G?.ready || G.done) return;
      const c = G.cards[i];
      sfx('unlock');
      if (c.state === 2) { say(`Kaart ${i + 1}: ${c.pic.name.toLowerCase()}, al gevonden.`); return; }
      if (G.wrong) {
        if (G.wrong.pair.includes(i)) return;    // already open: leave both to be seen
        closeWrong();
      }
      if (c.state) return;                       // the same card twice
      if (G.t0 == null) G.t0 = performance.now();
      turnCard(i, 1);
      sfx('tick');
      G.open.push(i);
      if (G.open.length < 2) { say(`Kaart ${i + 1}: ${c.pic.name.toLowerCase()}.`); return; }

      const pair = G.open, [a, b] = pair.map((k) => G.cards[k]);
      G.open = [];
      G.turns++;
      if (a.pic !== b.pic) {
        G.wrong = { pair, timer: later(closeWrong, WRONG_MS + FLIP_MS) };
        hud();
        say(`Geen paar: ${a.pic.name.toLowerCase()} en ${b.pic.name.toLowerCase()}.${G.two ? ` Speler ${2 - G.turn} is aan de beurt.` : ''}`);
        return;
      }
      const who = G.turn, mine = G;
      G.pairs[who]++;
      for (const k of pair) { G.cards[k].state = 2; label(k); }
      hud();
      const all = G.cards.every((x) => x.state === 2);
      say(`Een paar: ${a.pic.name.toLowerCase()}!${G.two && !all ? ` Speler ${who + 1} mag nog een keer.` : ''}`);
      if (all) {
        G.done = true;
        G.end = performance.now();
        clearInterval(tick);
        clock();
      }
      later(() => {
        for (const k of pair) {
          const node = G.cards[k].node;
          node.classList.add('found');
          node.querySelector('.mem-tag').innerHTML = mine.two ? mark(who) : ico('check', '');
        }
        word(pair, a.pic.name);
        sfx('find');
        buzz('find');
      }, FLIP_MS * 0.8);
      if (all) later(finish, 1500);
    }

    // ---- a new game ---------------------------------------------------------------------------------
    // Rooms in random order, only as many as are needed for enough different things.
    async function choose(count, mine) {
      const order = shuffle(sceneIds), scenes = [], kinds = new Set(), picks = [];
      const least = count > 6 ? 2 : 1;
      for (let i = 0; i < order.length && (scenes.length < least || kinds.size < count); i++) {
        try {
          const s = await loadScene(order[i]);
          scenes.push(s);
          for (const q of s.objects) kinds.add(kindOf(q.name));
        } catch { /* a room that does not load is left out */ }
        if (mine !== token) return null;
      }
      const used = new Set();
      for (const { s, q } of shuffle(scenes.flatMap((s) => s.objects.map((q) => ({ s, q }))))) {
        const k = kindOf(q.name);
        if (used.has(k)) continue;
        used.add(k);
        picks.push({ scene: s, obj: q, name: q.name });
        if (picks.length === count) break;
      }
      if (picks.length < count) throw new Error('not enough pictures');
      return picks;
    }

    async function draw(picks, mine) {
      const px = (navigator.deviceMemory || 8) <= 4 ? 224 : 320;
      const art = framed(picks.map((p) => p.obj));
      await Promise.all(picks.map(async (p, i) => {
        const { scene, obj } = p;
        const defs = scene.defs && /url\(|href=/.test(obj.svg) ? `<defs>${scene.defs}</defs>` : '';
        const uri = svgUri(art[i].box, defs + art[i].body, px);
        try { p.url = await bitmapOf(uri, px); } catch { p.url = uri; }
        if (p.url !== uri) { if (mine === token) urls.push(p.url); else URL.revokeObjectURL(p.url); }
      }));
    }

    async function start() {
      clear();
      const { size, two } = setup(), mine = token;
      G = { two, ready: false, done: false, cards: [], open: [], wrong: null, turn: 0, turns: 0, pairs: [0, 0], t0: null, end: null, hiddenAt: null };
      grid.innerHTML = Array.from({ length: size }, (_, i) => `
        <button class="mem-card" type="button" tabindex="${i ? -1 : 0}" data-i="${i}" style="--d:${i * (size > 20 ? 12 : 20)}ms" aria-label="Kaart ${i + 1}, dicht">
          <span class="mem-flip"><span class="mem-backside"></span><span class="mem-face"><img alt="" draggable="false"><span class="mem-tag"></span></span></span>
        </button>`).join('');
      G.cards = [...grid.children].map((node) => ({ node, state: 0, pic: null }));
      score.innerHTML = '';
      play.classList.toggle('two', two);
      hud();
      syncMute();
      say('');
      o.onOpen(play);
      o.count?.('begonnen', `${size} kaartjes`, { soort: two ? 'samen' : 'alleen' });
      document.title = 'Memory · Verborgen Voorwerpen';
      layout();
      G.cards[0].node.focus({ preventScroll: true });
      sfx('whoosh');
      try {
        const picks = await choose(size / 2, mine);
        if (!picks) return;
        await draw(picks, mine);
        if (mine !== token) return;
        music.mood(picks[0].scene.id);
        shuffle([...picks, ...picks]).forEach((pic, i) => {
          G.cards[i].pic = pic;
          G.cards[i].node.querySelector('img').src = pic.url;
        });
        G.ready = true;
        say(two ? 'Speler 1 begint.' : `${size} kaarten liggen klaar.`);
        tick = setInterval(clock, 250);
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('De kaarten konden niet gemaakt worden. Probeer het nog eens.');
      }
    }

    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      clearInterval(tick);
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      grid.innerHTML = '';
      words.innerHTML = '';
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls = [];
      document.title = 'Verborgen Voorwerpen';
    }

    // ---- result --------------------------------------------------------------------------------------
    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function finish() {
      const n = G.cards.length, t = G.end - G.t0, cell = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
      const award = ['memory'];
      let body, stars = 0;
      if (G.two) {
        const [a, b] = G.pairs, who = a === b ? -1 : a > b ? 0 : 1;
        body = `
          <h2 id="mem-win-title">${who < 0 ? 'Gelijkspel!' : `Speler ${who + 1} wint!`}</h2>
          <p class="mem-verdict">${who < 0 ? 'Allebei even goed. Nog een potje om het te beslissen?' : 'Goed onthouden! Wie wint de volgende?'}</p>
          <div class="mem-final">${[0, 1].map((p) => `<div class="${who === p ? 'won' : ''}">${mark(p)}<b>${pairsText(G.pairs[p])}</b><small>Speler ${p + 1}${who === p ? ' · winnaar' : ''}</small></div>`).join('')}</div>`;
      } else {
        stars = G.turns <= limit3(n) ? 3 : G.turns <= limit2(n) ? 2 : 1;
        const prev = bestOf(n), better = !prev || G.turns < prev.turns || (G.turns === prev.turns && t < prev.time);
        const now = better ? { turns: G.turns, time: Math.round(t), stars } : { ...prev, stars: Math.max(prev.stars, stars) };
        store.set(`memory:best:${n}`, now);
        if (stars === 3 && n >= 20) award.push('memoryster');
        body = `
          <h2 id="mem-win-title">Alle paren gevonden!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.45 + k * 0.38}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          ${prev && better ? '<p class="record">Nieuw record!</p>' : ''}
          <dl class="stats">${cell('Beurten', G.turns)}${cell('Tijd', fmt(t))}${cell('Beste', `${now.turns}<small> beurten</small>`)}</dl>
          <p class="rule"><span>★★★ tot en met ${limit3(n)} beurten · ★★ tot en met ${limit2(n)}</span></p>`;
      }
      o.count?.('klaar', `${n} kaartjes`, { soort: G.two ? 'samen' : 'alleen' });
      o.award(award);
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Memory · ${n} kaarten</p>
          ${body}
          <div class="win-actions">
            <button class="btn primary big" type="button" data-again>Nog een keer</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
            <button class="btn big" type="button" data-menu>Menu</button>
          </div>
        </div>`;
      $('[data-again]', win).addEventListener('click', () => { sfx('click'); start(); });
      $('[data-home]', win).addEventListener('click', () => { sfx('click'); openHome(); });
      $('[data-menu]', win).addEventListener('click', () => { sfx('click'); toMenu(); });
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 450 + k * 380);
      if (!o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $('[data-again]', win).focus({ preventScroll: true });
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup();
      for (const r of home.querySelectorAll('[name="mem-size"]')) r.checked = +r.value === s.size;
      for (const r of home.querySelectorAll('[name="mem-two"]')) r.checked = (r.value === '1') === s.two;
      for (const n of home.querySelectorAll('[data-best]')) {
        const b = bestOf(+n.dataset.best);
        n.innerHTML = s.two ? '' : b
          ? `<span class="stars-mini" role="img" aria-label="${b.stars} van 3 sterren">${starIcons(b.stars)}</span><span>${b.turns} beurten</span>`
          : '<span>Nog niet gespeeld</span>';
      }
    }
    function openHome(notice = '') {
      clear();
      showSetup();
      const p = $('.menu-notice', home);
      p.hidden = !notice;
      p.textContent = notice;
      o.onOpen(home);
      music.mood('menu');
      home.scrollTop = 0;
      $('h1', home).focus({ preventScroll: true });
    }
    function toMenu() { clear(); o.goMenu(); }

    home.addEventListener('change', () => {
      const size = +$('[name="mem-size"]:checked', home).value, two = $('[name="mem-two"]:checked', home).value === '1';
      store.set('memory:setup', { size, two });
      sfx('tick');
      showSetup();
    });
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.mem-start', home).addEventListener('click', () => { sfx('click'); start(); });
    $('.mem-back').addEventListener('click', () => { sfx('click'); openHome(); });
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- fingers, mouse, keys ------------------------------------------------------------------------
    // A card turns as soon as it is touched: nothing scrolls or drags here, and every finger counts.
    function focusCard(i) {
      for (const c of G.cards) c.node.tabIndex = -1;
      G.cards[i].node.tabIndex = 0;
    }
    grid.addEventListener('pointerdown', (e) => {
      const card = e.target.closest('.mem-card');
      if (!card || !G || (e.pointerType === 'mouse' && e.button !== 0)) return;
      focusCard(+card.dataset.i);
      tap(+card.dataset.i);
    });
    // Enter, space and screen readers come as a click without a pointer. The listener also keeps a
    // browser from handing a touch near a header button to that button.
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.mem-card');
      if (card && e.detail === 0) tap(+card.dataset.i);
    });
    play.addEventListener('dblclick', (e) => e.preventDefault());
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.metaKey || e.ctrlKey || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !G || !win.hidden) return;
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { handled(); return; }
      const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
      if (!move) return;
      handled();
      const n = G.cards.length, at = G.cards.findIndex((c) => c.node === document.activeElement);
      let to = at < 0 ? 0 : at + move;
      if (to < 0 || to >= n) to = at;
      focusCard(to);
      G.cards[to].node.focus({ preventScroll: true });
    }, true);
    // The clock does not run while nobody can see the table.
    document.addEventListener('visibilitychange', () => {
      if (!G || G.t0 == null || G.done) return;
      if (document.hidden) G.hiddenAt = performance.now();
      else if (G.hiddenAt != null) { G.t0 += performance.now() - G.hiddenAt; G.hiddenAt = null; }
    });

    return { openHome, clear };
  }

  return {
    open() { (built ||= build()).openHome(); },
    close() { built?.clear(); },
    best,
  };
}
