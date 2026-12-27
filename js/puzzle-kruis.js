// "Kruiswoordpuzzel": a Dutch crossword. A numbered puzzle (see CONTRACT.md, round 5): a setup screen (level and number), the
// squares with a keyboard of its own, the result. The words are in puzzle-kruis-words.js, the puzzles in puzzle-kruis-grids.js.
//
//   vv:kruis:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:kruis:prog:<level>  = { top, stars: { n: 1|2|3 } }     opened and finished
//   vv:kruis:save:<level>  = { v: 1, n, moves: the letters, '.' for none, hints, when }

import { LEVELS, RULES, maxOf, puzzle, restore, tray } from './puzzle-kruis-data.js';

const THEMES = [
  { id: 'ochtend', name: 'Bij het ontbijt', mood: 'keuken' },
  { id: 'trein', name: 'In de trein', mood: 'station' },
  { id: 'strand', name: 'Op het strand', mood: 'strand' },
  { id: 'avond', name: 'Bij de open haard', mood: 'studeerkamer' },
];

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#fffaf0" stroke="#3b2a20" stroke-width="2.200"><path d="M4 18h40v12H4z"/><path d="M17.300 5h13.400v38H17.300z"/></g><path d="M17.300 18h13.400v12H17.300z" fill="#ffd23c" stroke="#3b2a20" stroke-width="2.200"/><g fill="none" stroke="#3b2a20" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M21 27.500l3-7.500 3 7.500M22 25.200h4"/><path d="M8.500 20.500v7h4"/><path d="M22 8.500v6M22 8.500h2.500a1.500 1.500 0 0 1 0 3H22M25 11.500a1.500 1.500 0 0 1 0 3h-3"/><path d="M36 20.500h4M38 20.500v7"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: '6 korte woorden', normaal: '10 woorden', moeilijk: '12 woorden', meester: '14 lastige woorden' };

export const info = {
  id: 'kruis',
  title: 'Kruiswoord\u00ADpuzzel',                                             // may break there on a narrow tile
  tagline: 'Raad de woorden en vul ze in.',
  icon: ICON,
};

export const medals = [
  { id: 'kruis', name: 'Eerste woorden', how: 'Los een Kruiswoordpuzzel op.', icon: 'check' },
  { id: 'kruisster', name: 'Woordenkenner', how: 'Haal 3 sterren in 5 kruiswoordpuzzels bij Moeilijk.', icon: 'star' },
  { id: 'kruismeester', name: 'Wandelend woordenboek', how: 'Haal 3 sterren in 5 kruiswoordpuzzels bij Meester.', icon: 'star' },
];

const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];
const starsFor = (hints) => (hints === 0 ? 3 : hints <= 2 ? 2 : 1);

export function create(o) {
  const { before, store, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  function prog(level) {
    const v = store.get(`kruis:prog:${level}`, null);
    const top = int(v?.top, 1, maxOf(level)) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, maxOf(level)) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('kruis:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, maxOf(l)) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`kruis:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, maxOf(level))) return null;
    return { level, n: v.n, moves: v.moves, hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot puzzel ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'kruis';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'kruis-title');
    home.innerHTML = `
      <div class="menu-inner page-inner kw-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="kruis-title" tabindex="-1">Kruiswoordpuzzel</h1>
            <p class="page-sub">Raad de woorden. Waar ze kruisen delen ze een letter.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="kw-panel">
          <fieldset class="kw-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="kw-level" value="${l}"><span class="kw-tile"><span class="kw-buds" aria-hidden="true">${'<i></i>'.repeat(k + 1)}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="kw-pick" role="group" aria-label="Welke puzzel">
            <button class="btn kw-prev" type="button" aria-label="Vorige puzzel">${ico('back')}</button>
            <div class="kw-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn kw-next" type="button" aria-label="Volgende puzzel">${ico('back')}</button>
          </div>
          <button class="btn primary big kw-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the squares --------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'kruis-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Kruiswoordpuzzel');
    play.innerHTML = `
      <header class="kw-top">
        <button class="glass-btn kw-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass kw-name"><b></b><small></small></div>
        <button class="glass-btn kw-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="kw-say" role="status" aria-live="polite"></p>
      <div class="kw-stage"><div class="kw-board" role="group" tabindex="0" aria-label="De puzzel. Typ letters, met de pijltjes ga je naar een ander vakje, met Enter naar het volgende woord."></div></div>
      <span class="kw-voice" aria-live="assertive"></span>
      <div class="kw-clue">
        <button class="kw-before" type="button" aria-label="Vorige vraag">${ico('back')}</button>
        <p aria-live="polite"><b class="kw-num"></b> <span class="kw-ask"></span> <small class="kw-long"></small></p>
        <button class="kw-after" type="button" aria-label="Volgende vraag">${ico('back')}</button>
      </div>
      <div class="kw-keys" role="group" aria-label="Letters"></div>
      <footer class="kw-foot">
        <button class="btn kw-empty" type="button" aria-label="Opnieuw beginnen">${ico('redo')}<span>Opnieuw</span></button>
        <button class="btn kw-check" type="button">${ico('check')}<span>Kijk na</span></button>
        <button class="btn kw-hint" type="button" aria-label="Hint: een letter cadeau">${ico('bulb')}<span>Letter</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'kruis-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'kruis-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.kw-stage'), board = $('.kw-board'), keys = $('.kw-keys'), sayBox = $('.kw-say'), voice = $('.kw-voice');
    const mute = $('.kw-mute'), checkBtn = $('.kw-check'), emptyBtn = $('.kw-empty'), hintBtn = $('.kw-hint');

    let G = null, token = 0, cs = 40, stopConfetti = null, timers = new Set(), sayTimer = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    const ready = () => G?.ready && !G.won;
    const word = () => G.p.words[G.w];
    const full = (q) => q.cells.every((i) => G.val[i]);
    const right = (q) => q.cells.every((i) => G.val[i] === G.p.sol[i]);
    const status = () => { const left = G.p.words.filter((q) => !full(q)).length; return left ? `Nog ${left} ${left === 1 ? 'woord' : 'woorden'}` : 'Alles is ingevuld'; };

    // ---- building a puzzle --------------------------------------------------------------------------
    let squares = [];
    function squaresFor(p) {
      board.innerHTML = '';
      squares = p.sol.map((l, i) => {
        const b = document.createElement(l ? 'button' : 'i');
        if (l) {
          b.type = 'button';
          b.className = 'kw-sq';
          b.tabIndex = -1;
          b.innerHTML = `${p.num[i] ? `<small>${p.num[i]}</small>` : ''}<b></b>`;
          b.addEventListener('click', () => pick(i));
        }
        board.append(b);
        return l ? b : null;
      });
      board.style.gridTemplate = `repeat(${p.h}, 1fr) / repeat(${p.w}, 1fr)`;
    }
    const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    let shown = '';                                                            // which keys are there now
    function keyboard() {
      const some = G.L.tray ? tray(word().word).join('') : '';
      if (shown === (some || 'all')) return;
      shown = some || 'all';
      const rows = some ? [some.slice(0, Math.ceil(some.length / 2)), some.slice(Math.ceil(some.length / 2))] : ROWS;
      keys.classList.toggle('few', !!some);
      keys.innerHTML = rows.map((r, k) => `<div>${[...r].map((l) => `<button type="button" class="kw-key" data-l="${l}">${l.toUpperCase()}</button>`).join('')}${k === rows.length - 1 ? `<button type="button" class="kw-key kw-wis" data-l="" aria-label="Letter wissen">⌫</button>` : ''}</div>`).join('');
    }
    function draw() {
      if (!G?.ready) return;
      const { p, val } = G, q = word(), inWord = new Set(q.cells), good = new Set(G.L.bell ? p.words.filter((x) => right(x)).flatMap((x) => x.cells) : []);
      squares.forEach((b, i) => {
        if (!b) return;
        b.querySelector('b').textContent = val[i].toUpperCase();
        b.className = ['kw-sq', inWord.has(i) && 'word', i === G.at && 'at', G.bad.has(i) && 'bad', (good.has(i) || G.given.has(i) || G.won) && 'good'].filter(Boolean).join(' ');
        b.setAttribute('aria-label', `${p.num[i] ? `${p.num[i]}, ` : ''}${val[i] || 'leeg'}${G.bad.has(i) ? ', klopt niet' : ''}`);
      });
      $('.kw-num').innerHTML = `${q.num}<span aria-hidden="true">${q.dir ? '↓' : '→'}</span>`;
      $('.kw-num').setAttribute('aria-label', `${q.num} ${q.dir ? 'verticaal' : 'horizontaal'}`);
      $('.kw-ask').textContent = q.clue;
      $('.kw-long').textContent = `${q.word.length} letters`;
      keyboard();
      buttons();
    }
    function buttons() {
      const any = ready() && G.val.some(Boolean);
      checkBtn.disabled = emptyBtn.disabled = !any;
      hintBtn.disabled = !ready();
    }
    function layout() {
      if (!G) return;
      const w = stage.clientWidth, h = stage.clientHeight, { p } = G;
      if (!w || !h) return;
      cs = Math.floor(Math.min((w - 4) / p.w, (h - 4) / p.h, 64));
      board.style.width = `${cs * p.w}px`;
      board.style.height = `${cs * p.h}px`;
      board.style.fontSize = `${cs * 0.55}px`;
    }
    new ResizeObserver(layout).observe(stage);

    // ---- filling in ------------------------------------------------------------------------------------
    // The first open square of the word, or its first.
    const open = (q) => q.cells.find((i) => !G.val[i]) ?? q.cells[0];
    function pick(i) {
      if (!ready()) return;
      const here = G.p.words.map((q, k) => k).filter((k) => G.p.words[k].cells.includes(i));
      // Once more on the same square: the other way.
      if (i === G.at && here.length > 1) G.w = here.find((k) => k !== G.w);
      else if (!here.includes(G.w)) G.w = here.find((k) => G.p.words[k].cells[0] === i) ?? here[0];
      G.at = i;
      sfx('tick');
      draw();
    }
    function next(by) {
      if (!ready()) return;
      const n = G.p.words.length;
      G.w = (G.w + by + n) % n;
      G.at = open(word());
      sfx('tick');
      draw();
    }
    function type(l) {
      if (!ready()) return;
      const q = word(), k = q.cells.indexOf(G.at);
      if (!l) {
        // Wipe this one; nothing here: the one before.
        const i = G.val[G.at] && !G.given.has(G.at) ? G.at : q.cells[Math.max(0, k - 1)];
        G.at = i;
        if (!G.given.has(i)) { G.val[i] = ''; G.bad.delete(i); }
        sfx('tick');
        save(); draw();
        return;
      }
      const was = G.p.words.filter((x) => x.cells.includes(G.at) && right(x)).length;
      if (!G.given.has(G.at)) { G.val[G.at] = l; G.bad.delete(G.at); }
      const now = G.p.words.filter((x) => x.cells.includes(G.at) && right(x));
      sfx('click');
      if (G.L.bell && now.length > was) {
        sfx('find'); buzz('find');
        for (const x of now) shine(x);
      }
      const at = G.at;
      if (after()) return;
      // On to the next square; the word full and good (or full, when nothing is said about it): on to the next open word.
      if (full(q) && (!G.L.bell || right(q))) {
        if (G.p.words.some((x) => !full(x))) { while (full(word())) G.w = (G.w + 1) % G.p.words.length; G.at = open(word()); }
      } else G.at = q.cells.slice(k + 1).find((i) => !G.val[i]) ?? q.cells[k + 1] ?? at;
      draw();
      voice.textContent = `${l}. ${word() === q ? '' : word().clue}`;
    }
    function shine(q) {
      if (o.reduced()) return;
      q.cells.forEach((i, k) => squares[i].animate?.([{ transform: 'none' }, { transform: 'scale(1.18)', zIndex: 1 }, { transform: 'none' }], { duration: 260, delay: k * 45, easing: 'ease-out' }));
    }
    // True when that was the last letter.
    function after() {
      save();
      if (G.val.every((l, i) => l === G.p.sol[i])) { out(); return true; }
      if (G.p.words.every(full)) say('Alles is vol, maar er klopt nog iets niet. Tik op Kijk na.'); else say(status());
      return false;
    }
    // What is wrong turns red. That costs a star now and then, like a hint, but not when everything is right.
    function check() {
      if (!ready()) return;
      const bad = G.val.map((l, i) => (l && l !== G.p.sol[i] ? i : -1)).filter((i) => i >= 0);
      if (bad.length && bad.some((i) => !G.bad.has(i))) G.hints++;
      G.bad = new Set(bad);
      sfx(bad.length ? 'miss' : 'find');
      say(bad.length ? `${bad.length} ${bad.length === 1 ? 'letter klopt' : 'letters kloppen'} niet.` : 'Alles wat er staat is goed!', 3200);
      save(); draw();
    }
    // Gives the letter for this square, or the first one of the word that is not right yet.
    function hint() {
      if (!ready()) return;
      const q = word(), sol = G.p.sol, i = G.val[G.at] === sol[G.at] ? q.cells.find((c) => G.val[c] !== sol[c]) ?? G.val.findIndex((l, c) => l !== sol[c]) : G.at;
      if (!q.cells.includes(i)) G.w = G.p.words.findIndex((x) => x.cells.includes(i));
      G.val[i] = sol[i]; G.given.add(i); G.bad.delete(i); G.at = i; G.hints++;
      sfx('hint');
      if (after()) return;
      const n = word(); G.at = right(n) ? i : n.cells.find((c) => !G.val[c]) ?? i;
      draw();
      say(`Een letter cadeau: de ${sol[i].toUpperCase()}.`, 3000);
    }
    function empty() {
      if (!ready()) return;
      G.val = G.p.sol.map(() => ''); G.bad = new Set(); G.given = new Set();
      G.w = 0; G.at = open(word());
      sfx('whoosh');
      save(); draw(); say(status());
    }
    function save() {
      if (!G || G.won) return;
      store.set(`kruis:save:${G.level}`, G.val.some(Boolean) || G.hints ? { v: 1, n: G.n, moves: G.val.map((l) => l || '.').join(''), hints: G.hints, when: Date.now() } : null);
    }

    // ---- out -----------------------------------------------------------------------------------------
    function out() {
      G.won = true;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(maxOf(level), n + 1));
      store.set(`kruis:prog:${level}`, pr);
      store.set(`kruis:save:${level}`, null);
      store.set('kruis:setup', { level, n: { ...setup().n, [level]: Math.min(maxOf(level), n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.award(['kruis', full && level === 'moeilijk' && 'kruisster', full && level === 'meester' && 'kruismeester'].filter(Boolean));
      G.stars = stars;
      G.bad = new Set();
      G.p.words.forEach((q, k) => later(() => shine(q), k * 70));
      buttons();
      say('Alles klopt!');
      sfx('lock');
      buzz('find');
      draw();
      later(() => { if (mine === token) result(); }, o.reduced() ? 400 : 1500);
    }
    function lower() {
      stopConfetti?.();
      stopConfetti = null;
      if (win.hidden) return;
      win.hidden = true;
      win.innerHTML = '';
      for (const s of document.querySelectorAll('.screen')) s.inert = false;
    }
    function result() {
      const { level, n, hints, stars, p } = G, last = n >= maxOf(level);
      const fresh = !last && themeOf(n + 1) !== themeOf(n), next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      const verdict = `${p.words.length} woorden${hints ? `, met ${hints} keer hulp` : ', helemaal zelf geraden. Knap'}!${last ? ' Dit was de laatste van dit niveau.' : ''}`;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Kruiswoordpuzzel · ${NAMES[level]} · puzzel ${n}</p>
          <h2 id="kruis-win-title">Opgelost!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="kw-verdict">${verdict}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            ${last ? '' : `<button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende puzzel</span></button>`}
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (s, f) => $(s, win)?.addEventListener('click', () => { sfx('click'); f(); });
      on('[data-next]', () => start(level, Math.min(maxOf(level), n + 1)));
      on('[data-home]', () => openHome());
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 300 + k * 300);
      if (!o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $(last ? '[data-home]' : '[data-next]', win).focus({ preventScroll: true });
    }

    // ---- a level ----------------------------------------------------------------------------------------
    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      clearTimeout(sayTimer);
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      board.innerHTML = '';
      squares = [];
      play.classList.remove('ready');
      document.title = 'Verborgen Voorwerpen';
    }
    function start(level, n) {
      clear();
      const p = puzzle(level, n), kept = saved(level), theme = themeOf(n), was = kept?.n === n ? restore(p, kept.moves) : null;
      store.set('kruis:setup', { level, n: { ...setup().n, [level]: n } });
      // val: the letters; w and at: the word and the square that are being filled in; bad: found wrong; given: from a hint
      G = { level, n, L: RULES[level], p, theme, val: was || p.sol.map(() => ''), hints: was ? kept.hints : 0, w: 0, at: 0, bad: new Set(), given: new Set(), ready: false, won: false };
      if (was) G.w = Math.max(0, p.words.findIndex((q) => !full(q)));
      G.at = open(word());
      squaresFor(p);
      shown = '';
      play.dataset.theme = theme.id;
      $('.kw-name b').textContent = `Puzzel ${n}`;
      $('.kw-name small').textContent = theme.name;
      say(status());
      syncMute();
      buttons();
      o.onOpen(play);
      document.title = 'Kruiswoordpuzzel · Verborgen Voorwerpen';
      music.mood(theme.mood);
      sfx('whoosh');
      try {
        G.ready = true;
        layout();
        draw();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
      } catch (err) {
        console.warn(err);
        openHome('De puzzel kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="kw-level"]')) r.checked = r.value === level;
      $('.kw-which b', home).textContent = `Puzzel ${n}`;
      $('.kw-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.kw-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.kw-prev', home).disabled = n <= 1;
      $('.kw-next', home).disabled = n >= pr.top;
      $('.kw-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="kw-level"]:checked', home).value;
      store.set('kruis:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('kruis:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.kw-prev', home).addEventListener('click', () => step(-1));
    $('.kw-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.kw-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.kw-back').addEventListener('click', () => { sfx('click'); openHome(); });
    checkBtn.addEventListener('click', check);
    emptyBtn.addEventListener('click', empty);
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    $('.kw-before').addEventListener('click', () => next(-1));
    $('.kw-after').addEventListener('click', () => next(1));
    // On press, so that quick typing with two thumbs loses nothing; `click` for a keyboard or a screen reader.
    keys.addEventListener('pointerdown', (e) => { const b = e.target.closest('.kw-key'); if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return; e.preventDefault(); type(b.dataset.l); });
    keys.addEventListener('click', (e) => { const b = e.target.closest('.kw-key'); if (b && e.detail === 0) type(b.dataset.l); });
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey || e.metaKey || e.ctrlKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready()) return;
      if (/^[a-z]$/i.test(e.key)) { handled(); type(e.key.toLowerCase()); return; }
      if (e.key === 'Backspace' || e.key === 'Delete') { handled(); type(''); return; }
      if (e.key === 'Enter' && document.activeElement === board) { handled(); next(e.shiftKey ? -1 : 1); return; }
      if (e.key === ' ' && document.activeElement === board) { handled(); pick(G.at); return; }
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (!d) return;
      handled();
      const { w, h, sol } = G.p; let r = Math.floor(G.at / w) + d[0], c = (G.at % w) + d[1];
      while (r >= 0 && c >= 0 && r < h && c < w && !sol[r * w + c]) { r += d[0]; c += d[1]; }
      if (r < 0 || c < 0 || r >= h || c >= w) return;
      G.at = r * w + c;
      const along = G.p.words.findIndex((q) => q.dir === (d[0] ? 1 : 0) && q.cells.includes(G.at));
      G.w = along >= 0 ? along : G.p.words.findIndex((q) => q.cells.includes(G.at));
      draw();
      voice.textContent = `${G.val[G.at] || 'leeg'}. ${word().clue}, ${word().word.length} letters`;
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to where it was, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, puzzel ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
