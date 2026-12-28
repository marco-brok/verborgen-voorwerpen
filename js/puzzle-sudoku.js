// "Plaatjessudoku": sudoku with things from one room instead of digits. The generator and the solver
// are plain functions (no DOM), so node can check thousands of puzzles; the screen is below them.
//
// What each level promises (every puzzle has exactly ONE solution, and nothing ever needs guessing):
//   makkelijk  4×4, blocks 2×2        solvable with naked and hidden singles alone
//   normaal    6×6, blocks 3 wide × 2 solvable with naked and hidden singles alone
//   moeilijk   6×6, blocks 3 wide × 2 cannot be done with singles alone: it takes "locked candidates" (a picture that in a
//                                      block can only sit on one line, or the other way round) or naked pairs as well
//   meester    8×8, blocks 4 wide × 2 the same, several times over
// Puzzles like the last two hardly ever turn up by chance. They were looked for beforehand (tools/sudoku-make.mjs, checked by
// tools/sudoku-check.mjs) and are shuffled in a way that keeps them exactly as hard.
//
//   vv:sudoku:save       the puzzle in progress
//   vv:sudoku:best:<lv>  { time, stars }
//   vv:sudoku:level · vv:sudoku:room · vv:sudoku:conflicts

import { HARD } from './puzzle-sudoku-hard.js';

// ---- the rules ------------------------------------------------------------------------------------
export const LEVELS = {
  makkelijk: { label: 'Makkelijk', n: 4, bw: 2, bh: 2, givens: 7, depth: 1, sub: '4 plaatjes, lekker rustig' },
  normaal: { label: 'Normaal', n: 6, bw: 3, bh: 2, givens: 16, depth: 1, sub: '6 plaatjes, goed kijken' },
  moeilijk: { label: 'Moeilijk', n: 6, bw: 3, bh: 2, givens: 10, depth: 2, sub: '6 plaatjes, echt nadenken' },
  meester: { label: 'Meester', n: 8, bw: 4, bh: 2, givens: 18, depth: 2, sub: '8 plaatjes, voor doorzetters' },
};

const geos = new Map();
export function geometry(L) {
  const key = `${L.n}:${L.bw}`;
  if (geos.has(key)) return geos.get(key);
  const { n, bw, bh } = L, units = [];
  const boxOf = (i) => Math.floor(Math.floor(i / n) / bh) * (n / bw) + Math.floor((i % n) / bw);
  const all = [...Array(n * n).keys()];
  for (let k = 0; k < n; k++) {
    units.push({ kind: 'blok', cells: all.filter((i) => boxOf(i) === k) });
    units.push({ kind: 'rij', cells: all.filter((i) => Math.floor(i / n) === k) });
    units.push({ kind: 'kolom', cells: all.filter((i) => i % n === k) });
  }
  units.sort((a, b) => ['blok', 'rij', 'kolom'].indexOf(a.kind) - ['blok', 'rij', 'kolom'].indexOf(b.kind));
  const peers = all.map((i) => [...new Set(units.filter((u) => u.cells.includes(i)).flatMap((u) => u.cells))].filter((j) => j !== i));
  const g = { n, size: n * n, full: (1 << n) - 1, units, peers, boxOf };
  geos.set(key, g);
  return g;
}

const bits = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
const low = (m) => 31 - Math.clz32(m & -m);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// A grid holds 0…n-1, or -1 for empty.
export function candidates(grid, g) {
  return grid.map((v, i) => {
    if (v >= 0) return 0;
    let m = g.full;
    for (const j of g.peers[i]) if (grid[j] >= 0) m &= ~(1 << grid[j]);
    return m;
  });
}

// The number of solutions, counted no further than `cap`.
export function countSolutions(grid, g, cap = 2) {
  const work = grid.slice();
  if (work.some((v, i) => v >= 0 && g.peers[i].some((j) => work[j] === v))) return 0;
  let found = 0;
  const go = () => {
    const cand = candidates(work, g);
    let at = -1, best = 99;
    for (let i = 0; i < g.size; i++) {
      if (work[i] >= 0) continue;
      const c = bits(cand[i]);
      if (c < best) { best = c; at = i; }
    }
    if (at < 0) { found++; return; }
    for (let m = cand[at]; m && found < cap; m &= m - 1) { work[at] = low(m); go(); work[at] = -1; }
  };
  go();
  return found;
}

// A cell that follows from what is on the board right now: { cell, value, unit, type }.
function single(grid, cand, g) {
  // 1. A row, column or block with one gap left: the easiest thing to see.
  for (const u of g.units) {
    const gaps = u.cells.filter((i) => grid[i] < 0);
    if (gaps.length === 1 && bits(cand[gaps[0]]) === 1) return { cell: gaps[0], value: low(cand[gaps[0]]), unit: u, type: 'laatste' };
  }
  // 2. A picture that fits in only one cell of a unit.
  for (const u of g.units) {
    for (let v = 0; v < g.n; v++) {
      let at = -1, c = 0;
      for (const i of u.cells) if (cand[i] & (1 << v)) { at = i; c++; }
      if (c === 1) return { cell: at, value: v, unit: u, type: 'alleen-hier' };
    }
  }
  // 3. A cell where only one picture is left.
  for (let i = 0; i < g.size; i++) if (bits(cand[i]) === 1) return { cell: i, value: low(cand[i]), unit: null, type: 'past-alleen' };
  return null;
}

// Strikes candidates once (locked candidates or a naked pair) and says what did it, or null.
function strike(cand, g) {
  for (const a of g.units) {
    for (let v = 0; v < g.n; v++) {
      const bit = 1 << v, spots = a.cells.filter((i) => cand[i] & bit);
      if (spots.length < 2) continue;
      for (const b of g.units) {
        if (b === a || (a.kind === 'blok') === (b.kind === 'blok') || !spots.every((i) => b.cells.includes(i))) continue;
        const out = b.cells.filter((i) => cand[i] & bit && !a.cells.includes(i));
        if (!out.length) continue;
        for (const i of out) cand[i] &= ~bit;
        return { type: 'vast', value: v, from: a, to: b, cells: spots, out };
      }
    }
  }
  for (const u of g.units) {
    for (let x = 0; x < u.cells.length; x++) {
      const a = u.cells[x];
      if (bits(cand[a]) !== 2) continue;
      for (let y = x + 1; y < u.cells.length; y++) {
        const b = u.cells[y];
        if (cand[b] !== cand[a]) continue;
        const out = u.cells.filter((i) => i !== a && i !== b && cand[i] & cand[a]);
        if (!out.length) continue;
        const pair = cand[a];
        for (const i of out) cand[i] &= ~pair;
        return { type: 'paar', values: [low(pair), low(pair & (pair - 1))], from: u, cells: [a, b], out };
      }
    }
  }
  return null;
}

// The next cell that can be deduced, with the strikes it took (none at depth 1).
export function nextStep(grid, g, depth) {
  const cand = candidates(grid, g), strikes = [];
  for (;;) {
    const s = single(grid, cand, g);
    if (s) return { ...s, strikes };
    const t = depth > 1 ? strike(cand, g) : null;
    if (!t) return null;
    strikes.push(t);
  }
}

// Plays the puzzle with reasoning only. True when that fills it completely.
export function solvable(grid, g, depth) {
  const work = grid.slice();
  for (let left = work.filter((v) => v < 0).length; left; left--) {
    const s = nextStep(work, g, depth);
    if (!s) return false;
    work[s.cell] = s.value;
  }
  return true;
}

function fullGrid(g, rnd) {
  const grid = Array(g.size).fill(-1);
  const go = (i) => {
    if (i === g.size) return true;
    let m = g.full;
    for (const j of g.peers[i]) if (grid[j] >= 0) m &= ~(1 << grid[j]);
    const opts = [];
    for (; m; m &= m - 1) opts.push(low(m));
    for (const v of shuffle(opts, rnd)) { grid[i] = v; if (go(i + 1)) return true; }
    grid[i] = -1;
    return false;
  };
  go(0);
  return grid;
}

// Another puzzle that is just as hard: other pictures, rows changed within their band, bands and columns likewise.
export function remix(text, L, rnd = Math.random) {
  const { n, bw, bh } = L, g = geometry(L);
  const lines = (size) => shuffle([...Array(n / size).keys()], rnd).flatMap((b) => shuffle([...Array(size).keys()], rnd).map((k) => b * size + k));
  const rows = lines(bh), cols = lines(bw), names = shuffle([...Array(n).keys()], rnd);
  const puzzle = [];
  for (const r of rows) for (const c of cols) { const v = text[r * n + c]; puzzle.push(v === '.' ? -1 : names[+v]); }
  const solution = puzzle.slice();
  for (let s; (s = nextStep(solution, g, L.depth));) solution[s.cell] = s.value;
  return { solution, puzzle };
}

// Cells are taken away from a full grid as long as the level's reasoning still solves what is left
// (which also means the solution stays the only one). Some grids get stuck above the wished number
// of givens; then another grid is tried, and the emptiest one wins.
export function makePuzzle(level, rnd = Math.random) {
  const L = LEVELS[level], g = geometry(L), hard = HARD[level];
  if (hard) return remix(hard[Math.floor(rnd() * hard.length)], L, rnd);
  let best = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const solution = fullGrid(g, rnd), puzzle = solution.slice();
    let left = g.size;
    for (const i of shuffle([...puzzle.keys()], rnd)) {
      if (left <= L.givens) break;
      puzzle[i] = -1;
      if (solvable(puzzle, g, L.depth)) left--; else puzzle[i] = solution[i];
    }
    if (!best || left < best.left) best = { solution, puzzle, left };
    if (left <= L.givens) break;
  }
  return { solution: best.solution, puzzle: best.puzzle };
}

// ---- the pictures ----------------------------------------------------------------------------------
// Per room a hand-picked list: any two of one list differ in shape AND colour, also at 45 px.
export const PICKS = {
  keuken: 'vlinder:de eendje:het wekker:de paddenstoel:de dobbelsteen:de snoepje:het vingerhoed:de',
  zolder: 'spin:de vlinder:de teddybeer:de kroon:de schaar:de dobbelsteen:de tol:de hoefijzer:het',
  werkplaats: 'magneet:de vlinder:de batterij:de slak:de gloeilamp:de vingerhoed:de ring:de',
  markt: 'kikker:de vlinder:de klompje:het portemonnee:de fietsbel:de paraplu:de wortel:de dobbelsteen:de',
  strand: 'eendje:het krab:de kwal:de anker:het fles:de pet:de ijsje:het',
  kas: 'kikker:de lieveheersbeestje:het hommel:de tuinkabouter:de fluitje:het slak:de theekopje:het',
  studeerkamer: 'uil:de envelop:de vlinder:de speelkaart:de schaar:de ring:de',
  kerstkamer: 'want:de sneeuwpop:de peperkoekmannetje:het belletje:het dennenappel:de vingerhoed:de envelop:de',
  speelgoedwinkel: 'jojo:de robotje:het puzzelstukje:het dinosaurus:de eendje:het tandwiel:het dobbelsteen:de bootje:het',
  station: 'koffertje:het paraplu:de treinkaartje:het croissant:de teddybeer:de hoefijzer:het postzegel:de',
  camping: 'teddybeer:de sleutel:de frisbee:de wcrol:de zonnebril:de dennenappel:de tentharing:de speelkaart:de',
  piratenschip: 'anker:het appel:de sleutel:de banaan:de sok:de zeester:de kroon:de vis:de',
  bakkerij: 'schaar:de croissant:de garde:de munt:de eendje:het donut:de envelop:de cupcake:de',
  koraalrif: 'zeester:de kwal:de schaar:de anker:het zeepaardje:het fles:de dobbelsteen:de krab:de',
  slaapkamer: 'schaar:de sleutel:de kroon:de dinosaurus:de teddybeer:de dobbelsteen:de vliegtuigje:het wekker:de',
  kermis: 'sleutel:de bril:de teddybeer:de trompet:de kroon:de paraplu:de ijsje:het kam:de',
  boerderij: 'sleutel:de vlinder:de klompje:het wortel:de kikker:de ei:het hoefijzer:het schaar:de',
  museum: 'appel:de vlinder:de vergrootglas:het kroon:de paraplu:de envelop:de veer:de spin:de',
  ridderzaal: 'kroon:de sok:de schaar:de muis:de kaas:de telefoon:de hoefijzer:het ganzenveer:de',
  ruimteschip: 'dobbelsteen:de sok:de badeendje:het schaar:de satelliet:de zaklamp:de tandwiel:het vis:de',
};
const pickList = (room) => (PICKS[room] || '').split(' ').filter(Boolean).map((s) => s.split(':'));

// ---- card and medals -----------------------------------------------------------------------------
export const info = {
  id: 'sudoku',
  title: 'Plaatjessudoku',
  tagline: 'Sudoku met spulletjes in plaats van cijfers.',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="3" width="42" height="42" rx="8" fill="#fff3da" stroke="#9a6a3c" stroke-width="3"/><path d="M24 5v38M5 24h38" stroke="#9a6a3c" stroke-width="2.4"/><circle cx="14" cy="14" r="6" fill="#e0483e"/><path d="M34 7.500l6.500 12h-13z" fill="#3f9d5a"/><rect x="8.500" y="28.500" width="11" height="11" rx="2" fill="#4a90c9"/><path d="M34 27l2.200 4.600 5 .7-3.600 3.500.9 5-4.500-2.400-4.500 2.400.9-5-3.600-3.500 5-.7z" fill="#f6b92b"/></svg>',
};
export const medals = [
  { id: 'sudoku', name: 'Alles op zijn plek', how: 'Los een Plaatjessudoku op.', icon: 'grid' },
  { id: 'sudokuknap', name: 'Knappe kop', how: 'Los een Plaatjessudoku op Moeilijk op zonder hint.', icon: 'star' },
  { id: 'sudokumeester', name: 'Puzzelmeester', how: 'Los een Plaatjessudoku op Meester op zonder hint.', icon: 'star' },
];

// ---- the screen ------------------------------------------------------------------------------------
const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const line = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const UNDO = line('M9 5L4 10l5 5M4.500 10H14a6 6 0 0 1 0 12h-2');
const PENCIL = line('M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19zM14 7l3 3');
const TWICE = line('M12 3.500l9.500 16.500h-19zM12 10v4.500M12 17.500v.1');
const WHERE = { blok: 'dit blok', rij: 'deze rij', kolom: 'deze kolom' };

const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

export function create(o) {
  const { before, store, sceneIds, loadScene, starIcons, fmt, sfx, buzz } = o;
  const app = document.querySelector('#app');
  const reduced = () => !!o.reduced?.();

  // ---- what is remembered ------------------------------------------------------------------------
  const levelNow = () => { const l = store.get('sudoku:level', 'makkelijk'); return Object.hasOwn(LEVELS, l) ? l : 'makkelijk'; };
  const getBest = (lv) => { const b = store.get(`sudoku:best:${lv}`, null); return b && Number.isFinite(b.time) ? { time: b.time, stars: Math.min(3, Math.max(1, +b.stars || 1)) } : null; };
  function best() {
    const lv = [levelNow(), 'meester', 'moeilijk', 'normaal', 'makkelijk'].find(getBest);
    return lv ? `Beste tijd ${fmt(getBest(lv).time)}` : '';
  }
  // The saved puzzle, or null when there is none or it makes no sense.
  function readSave() {
    const s = store.get('sudoku:save', null);
    if (!s || s.v !== 1 || !Object.hasOwn(LEVELS, s.level) || !Object.hasOwn(PICKS, s.room)) return null;
    const g = geometry(LEVELS[s.level]);
    const arr = (a, lo, hi, len = g.size) => Array.isArray(a) && a.length === len && a.every((v) => int(v, lo, hi));
    const known = new Set(pickList(s.room).map((p) => p[0]));
    if (!Array.isArray(s.picks) || s.picks.length !== g.n || new Set(s.picks).size !== g.n || !s.picks.every((p) => known.has(p))) return null;
    if (!arr(s.solution, 0, g.n - 1) || !arr(s.puzzle, -1, g.n - 1) || !arr(s.val, -1, g.n - 1) || !arr(s.notes, 0, g.full)) return null;
    if (s.solution.some((v, i) => g.peers[i].some((j) => s.solution[j] === v))) return null;
    if (s.puzzle.some((v, i) => v >= 0 && (v !== s.solution[i] || s.val[i] !== v))) return null;
    if (s.val.every((v, i) => v === s.solution[i])) return null;
    const undo = (Array.isArray(s.undo) ? s.undo : []).filter((step) => Array.isArray(step) && step.every((c) => Array.isArray(c) && int(c[0], 0, g.size - 1) && int(c[1], -1, g.n - 1) && int(c[2], 0, g.full) && s.puzzle[c[0]] < 0));
    return {
      level: s.level, room: s.room, picks: s.picks.slice(), solution: s.solution.slice(), puzzle: s.puzzle.slice(), val: s.val.slice(), notes: s.notes.slice(), undo,
      ms: Number.isFinite(s.ms) && s.ms >= 0 ? s.ms : 0, hints: int(s.hints, 0, 999) ? s.hints : 0,
      at: Number.isFinite(s.at) && s.at > 0 ? s.at : 0,
    };
  }

  // ---- building the screen (once, on the first open) ---------------------------------------------
  let ui = null, G = null, token = 0, tick = 0, since = null, winT = 0, stopConfetti = null, starT = [];
  let showClash = true;

  // A tap on press and release inside the same button; `click` only for keyboard and screen reader.
  function tappable(node, fn) {
    let down = null, done = 0;
    node.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = e.pointerId;
      try { node.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    });
    node.addEventListener('pointercancel', () => { down = null; });
    node.addEventListener('pointerup', (e) => {
      if (down !== e.pointerId) return;
      down = null;
      done = performance.now();
      const r = node.getBoundingClientRect(), s = 10;
      if (e.clientX >= r.left - s && e.clientX <= r.right + s && e.clientY >= r.top - s && e.clientY <= r.bottom + s) fn();
    });
    node.addEventListener('click', () => { if (performance.now() - done > 600) fn(); });
  }

  function build() {
    if (ui) return ui;
    const screen = document.createElement('section');
    screen.id = 'su';
    screen.className = 'screen page';
    screen.setAttribute('aria-label', info.title);
    screen.innerHTML = `
      <div class="su-home">
        <div class="menu-inner page-inner su-inner">
          <header class="page-head">
            <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
            <div class="page-heading">
              <h1 tabindex="-1">${info.title}</h1>
              <p class="page-sub">Elk plaatje staat één keer in elke rij, elke kolom en elk blok.</p>
            </div>
          </header>
          <p class="menu-notice" role="alert" hidden></p>
          <button class="su-continue" type="button" hidden></button>
          <div class="su-levels"></div>
          <p class="su-rule">★★★ zonder hints · ★★ met 1 of 2 hints · ★ altijd. De tijd kost geen sterren.</p>
        </div>
      </div>
      <div class="su-game" hidden>
        <header class="su-top">
          <button class="glass-btn su-back" type="button" aria-label="Terug naar de niveaus">${ico('back')}</button>
          <div class="glass su-title"><b></b><span></span></div>
          <div class="glass su-time" title="Speeltijd">0:00</div>
          <button class="glass-btn su-mute" type="button">${ico('sound')}</button>
        </header>
        <div class="su-wrap"><div class="su-board" role="grid"></div><p class="su-wait" role="status">Puzzel maken…</p></div>
        <p class="su-msg" role="status" aria-live="polite"></p>
        <div class="su-bar" role="group" aria-label="Plaatjes"></div>
        <div class="su-tools">
          <button class="su-tool su-undo" type="button">${UNDO}<span>Terug</span></button>
          <button class="su-tool su-notes" type="button" aria-pressed="false" aria-label="Kleine plaatjes (notities)">${PENCIL}<span>Klein</span></button>
          <button class="su-tool su-hint" type="button">${ico('bulb')}<span>Hint</span></button>
          <button class="su-tool su-clash" type="button" aria-pressed="true" aria-label="Dubbele plaatjes markeren">${TWICE}<span>Dubbel</span></button>
        </div>
      </div>`;
    before.before(screen);
    const style = document.createElement('style');
    document.head.append(style);
    const win = document.createElement('div');
    win.id = 'su-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'su-win-title');
    app.append(win);
    const $ = (s) => screen.querySelector(s);
    ui = {
      screen, style, win, home: $('.su-home'), game: $('.su-game'), notice: $('.menu-notice'), cont: $('.su-continue'), levels: $('.su-levels'),
      room: $('.su-title b'), lvl: $('.su-title span'), time: $('.su-time'), mute: $('.su-mute'), wrap: $('.su-wrap'), board: $('.su-board'), wait: $('.su-wait'),
      msg: $('.su-msg'), bar: $('.su-bar'), undo: $('.su-undo'), notes: $('.su-notes'), hint: $('.su-hint'), clash: $('.su-clash'), cells: [], picks: [],
    };

    $('.page-back').addEventListener('click', () => { sfx('click'); leave(); o.goMenu(); });
    $('.su-back').addEventListener('click', () => { sfx('click'); openHome(); });
    ui.mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });
    ui.cont.addEventListener('click', () => { sfx('click'); resumeSaved(); });
    ui.undo.addEventListener('click', undo);
    ui.notes.addEventListener('click', toggleNotes);
    ui.hint.addEventListener('click', hint);
    ui.clash.addEventListener('click', () => {
      showClash = !showClash;
      store.set('sudoku:conflicts', showClash);
      sfx('tick');
      paint();
      say(showClash ? 'Dubbele plaatjes krijgen een uitroepteken.' : 'Dubbele plaatjes worden niet meer gemarkeerd.');
    });
    // A tap beside the grid lets go of the cell and the picture.
    ui.wrap.addEventListener('pointerdown', (e) => { if (G && !G.over && e.target === ui.wrap) { G.sel = -1; G.pen = -1; paint(); } });

    // The board is the largest square that fits its box.
    new ResizeObserver(() => {
      const side = Math.floor(Math.min(ui.wrap.clientWidth, ui.wrap.clientHeight, 720));
      if (side > 0) ui.board.style.width = ui.board.style.height = `${side}px`;
    }).observe(ui.wrap);

    document.addEventListener('visibilitychange', () => { clock(); if (document.hidden) save(); });
    window.addEventListener('pagehide', () => { clock(); save(); });
    // Capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', onKey, true);
    return ui;
  }

  // ---- the home view ------------------------------------------------------------------------------
  function view(game) {
    ui.home.hidden = game;
    ui.game.hidden = !game;
    ui.screen.classList.toggle('playing', game);
  }
  let armed = '';     // a level that would overwrite a started puzzle: the first tap only asks
  function renderHome() {
    armed = '';
    const s = readSave(), now = levelNow();
    ui.cont.hidden = !s;
    if (s) {
      const empty = s.val.filter((v) => v < 0).length;
      ui.cont.innerHTML = `${ico('play')}<span><b>Verder met je puzzel</b><small>${esc(LEVELS[s.level].label)} · nog ${empty} ${empty === 1 ? 'vakje' : 'vakjes'} leeg · ${fmt(s.ms)}</small></span>`;
    }
    ui.levels.innerHTML = Object.entries(LEVELS).map(([id, L]) => {
      const b = getBest(id);
      return `<button type="button" class="su-level${id === now ? ' last' : ''}" data-level="${id}"${id === now ? ' aria-current="true"' : ''}>
        <span class="su-mini n${L.n}" data-level="${id}" aria-hidden="true">${'<i></i>'.repeat(L.n * L.n)}</span>
        <span class="su-level-text"><b>${L.label}</b><small>${L.sub}</small>
        <em>${b ? `<span class="stars-mini" role="img" aria-label="${b.stars} van 3 sterren">${starIcons(b.stars)}</span> Beste: ${fmt(b.time)}` : 'Nog niet opgelost'}</em></span></button>`;
    }).join('');
    for (const b of ui.levels.querySelectorAll('button')) {
      b.addEventListener('click', () => {
        const lv = b.dataset.level;
        sfx('click');
        const old = readSave();
        if (old && old.undo.length && armed !== lv) {
          renderHome();
          armed = lv;
          const again = ui.levels.querySelector(`[data-level="${lv}"]`);
          again.querySelector('small').textContent = 'Tik nog eens: je huidige puzzel stopt.';
          again.classList.add('ask');
          again.focus({ preventScroll: true });
          return;
        }
        start(lv);
      });
    }
  }
  function openHome(notice = '') {
    leave();
    renderHome();
    ui.notice.hidden = !notice;
    ui.notice.textContent = notice;
    view(false);
    o.onOpen(ui.screen);
    o.music.mood('menu');
    ui.screen.querySelector('h1').focus({ preventScroll: true });
    ui.home.scrollTop = 0;
  }

  // ---- a puzzle -------------------------------------------------------------------------------------
  // Each object becomes one data-URI picture, shown everywhere through one CSS rule.
  function pictures(scene, ids) {
    const objs = ids.map((id) => scene.objects.find((q) => q.id === id));
    if (objs.some((q) => !q)) throw new Error('missing object');
    const probe = document.createElementNS(NS, 'svg');
    probe.style.cssText = 'position:absolute;left:0;top:0;width:200px;height:200px;visibility:hidden;pointer-events:none';
    probe.innerHTML = objs.map((q) => `<g>${q.svg}</g>`).join('');
    document.body.append(probe);
    const out = objs.map((q, i) => {
      let b = { x: -50, y: -50, width: 100, height: 100 };
      try { const m = probe.children[i].getBBox(); if (m.width && m.height) b = m; } catch { /* keep the default */ }
      const side = Math.max(b.width, b.height) * 1.08 + 5;
      const box = [b.x + b.width / 2 - side / 2, b.y + b.height / 2 - side / 2, side, side].map((n) => +n.toFixed(1)).join(' ');
      const defs = scene.defs && /url\(|href=/.test(q.svg) ? `<defs>${scene.defs}</defs>` : '';
      const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200" viewBox="${box}">${defs}${q.svg}</svg>`);
      return { uri, name: q.name, low: q.name.toLowerCase() };
    });
    probe.remove();
    return out;
  }

  async function start(level) {
    leave();
    const mine = ++token;
    store.set('sudoku:level', level);
    const L = LEVELS[level], last = store.get('sudoku:room', '');
    const rooms = shuffle(sceneIds.filter((id) => pickList(id).length >= L.n), Math.random);
    rooms.sort((a, b) => (a === last) - (b === last));
    loading(L, 'Plaatjes zoeken…');
    for (const room of rooms.slice(0, 3)) {
      let scene;
      try { scene = await loadScene(room); } catch { continue; }
      if (mine !== token) return;
      const { solution, puzzle } = makePuzzle(level);
      const picks = shuffle(pickList(room).map((p) => p[0]).filter((id) => scene.objects.some((q) => q.id === id)), Math.random).slice(0, L.n);
      if (picks.length < L.n) continue;
      store.set('sudoku:room', room);
      try {
        run({ level, room, picks, solution, puzzle, val: puzzle.slice(), notes: Array(puzzle.length).fill(0), undo: [], ms: 0, hints: 0 }, scene);
        save();
        return;
      } catch (err) { console.warn(err); }
    }
    if (mine === token) openHome('De plaatjes konden niet geladen worden. Probeer het nog eens.');
  }
  async function resumeSaved() {
    const s = readSave();
    if (!s) { openHome(); return; }
    leave();
    const mine = ++token;
    loading(LEVELS[s.level], 'Je puzzel pakken…');
    try {
      const scene = await loadScene(s.room);
      if (mine !== token) return;
      run(s, scene);
    } catch (err) {
      console.warn(err);
      if (mine === token) openHome('Je puzzel kon niet geladen worden. Probeer het nog eens.');
    }
  }
  function loading(L, text) {
    view(true);
    ui.game.classList.add('loading');
    ui.wait.textContent = text;
    ui.board.innerHTML = ui.bar.innerHTML = '';
    ui.board.classList.remove('won');
    ui.room.textContent = '';
    ui.lvl.textContent = L.label;
    ui.time.textContent = '0:00';
    say('');
    o.onOpen(ui.screen);
  }

  function run(s, scene) {
    const L = LEVELS[s.level], g = geometry(L), pics = pictures(scene, s.picks);
    const article = new Map(pickList(s.room));
    pics.forEach((p, i) => { p.the = `${article.get(s.picks[i]) || 'de'} ${p.low}`; });
    ui.style.textContent = pics.map((p, i) => `#su .su-s${i}{background-image:url("${p.uri}")}`).join('');
    G = { ...s, L, g, pics, sel: -1, pen: -1, noting: false, over: false, hint: null, focus: 0 };
    showClash = store.get('sudoku:conflicts', true) !== false;

    ui.board.className = `su-board n${L.n}`;
    ui.board.setAttribute('aria-label', `Sudoku van ${L.n} bij ${L.n}`);
    ui.board.innerHTML = '';
    ui.cells = [];
    for (let r = 0; r < L.n; r++) {
      const row = document.createElement('div');
      row.className = `su-row${r && r % L.bh === 0 ? ' top' : ''}`;
      row.setAttribute('role', 'row');
      for (let c = 0; c < L.n; c++) {
        const i = r * L.n + c, b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'gridcell');
        b.dataset.i = i;
        b.style.setProperty('--d', `${(r + c) * 70}ms`);
        b.innerHTML = `<span class="su-pic"></span><span class="su-small" aria-hidden="true">${L.n > 4 ? '<i></i>'.repeat(L.n) : ''}</span><span class="su-bang" aria-hidden="true">!</span>`;
        tappable(b, () => tapCell(i));
        b.addEventListener('focus', () => { if (G) { G.focus = i; rove(); } });
        row.append(b);
        ui.cells.push(b);
      }
      ui.board.append(row);
    }
    ui.bar.className = `su-bar n${L.n}`;
    ui.bar.innerHTML = '';
    ui.picks = pics.map((p, v) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'su-pick';
      b.innerHTML = `<span class="su-pic su-s${v}" aria-hidden="true"></span><span class="su-left" aria-hidden="true"></span>`;
      tappable(b, () => tapPick(v));
      ui.bar.append(b);
      return b;
    });
    ui.notes.hidden = L.n < 6;
    ui.room.textContent = scene.title || s.room;
    ui.lvl.textContent = L.label;
    ui.game.classList.remove('loading');
    o.count?.('begonnen', s.level);
    syncMute();
    paint();
    o.music.mood(s.room);
    say(G.undo.length ? 'Welkom terug. Ga maar verder.' : 'Tik een vakje en dan een plaatje. Of andersom.');
    since = null;
    clock();
    tick = setInterval(clock, 250);
    rove();
    ui.cells[G.focus].focus({ preventScroll: true });
  }

  // ---- the clock runs only while the board is being looked at ---------------------------------------
  function clock() {
    if (!G) return;
    const now = performance.now(), on = !G.over && !document.hidden && ui.screen.classList.contains('active');
    if (since != null) G.ms += now - since;
    since = on ? now : null;
    const t = fmt(G.ms);
    if (ui.time.textContent !== t) ui.time.textContent = t;
  }
  function save() {
    if (!G || G.over) return;
    const { level, room, picks, solution, puzzle, val, notes, undo, ms, hints, at } = G;
    store.set('sudoku:save', { v: 1, level, room, picks, solution, puzzle, val, notes, undo: undo.slice(-200), ms: Math.round(ms), hints, at: at || 0 });
  }
  function leave() {
    token++;
    clearInterval(tick);
    clearTimeout(winT);
    if (G) { clock(); save(); }
    G = null;
    since = null;
    lower();
  }

  // ---- showing the board ----------------------------------------------------------------------------
  const clashes = () => G.val.map((v, i) => v >= 0 && G.g.peers[i].some((j) => G.val[j] === v));
  function paint() {
    const { L, g, val, puzzle, notes, pics, hint: h } = G, bad = clashes();
    const shown = G.pen >= 0 ? G.pen : G.sel >= 0 ? val[G.sel] : -1;
    const peers = G.sel >= 0 ? new Set(g.peers[G.sel]) : new Set();
    ui.cells.forEach((b, i) => {
      const v = val[i], given = puzzle[i] >= 0, clash = showClash && bad[i];
      const small = v < 0 ? [...pics.keys()].filter((k) => notes[i] & (1 << k)) : [];
      b.className = ['su-cell', given && 'given', v >= 0 && 'filled', i === G.sel && 'sel', peers.has(i) && 'peer', shown >= 0 && v === shown && 'same',
        clash && 'clash', h?.cell === i && 'hinted', h?.around.has(i) && h.cell !== i && 'around'].filter(Boolean).join(' ');
      b.querySelector('.su-pic').className = `su-pic${v >= 0 ? ` su-s${v}` : ''}`;
      if (L.n > 4) b.querySelector('.su-small').className = `su-small${small.length <= 4 ? ' few' : small.length <= 6 ? ' some' : ''}`;
      if (L.n > 4) [...b.querySelector('.su-small').children].forEach((n, k) => { n.className = small.includes(k) ? `su-s${k}${G.pen === k ? ' lit' : ''}` : ''; });
      const what = v >= 0 ? pics[v].low : small.length ? `leeg, kleine plaatjes: ${small.map((k) => pics[k].low).join(', ')}` : 'leeg';
      b.setAttribute('aria-label', `Rij ${Math.floor(i / L.n) + 1}, kolom ${(i % L.n) + 1}, ${what}${given ? ', vast' : ''}${clash ? ', staat dubbel' : ''}${h?.cell === i ? ', hint' : ''}`);
      b.setAttribute('aria-selected', String(i === G.sel));
    });
    ui.picks.forEach((b, v) => {
      const left = L.n - val.filter((x) => x === v).length;
      b.classList.toggle('armed', G.pen === v);
      b.classList.toggle('done', left <= 0);
      b.setAttribute('aria-pressed', String(G.pen === v));
      b.setAttribute('aria-label', `${pics[v].name}, ${left > 0 ? `nog ${left} te plaatsen` : 'allemaal geplaatst'}`);
      b.querySelector('.su-left').innerHTML = left > 0 ? String(left) : left < 0 ? '!' : ico('check', '');
    });
    ui.undo.disabled = !G.undo.length || G.over;
    ui.hint.disabled = G.over;
    ui.notes.setAttribute('aria-pressed', String(G.noting));
    ui.clash.setAttribute('aria-pressed', String(showClash));
    ui.game.classList.toggle('noting', G.noting);
    rove();
  }
  function rove() { ui.cells.forEach((b, i) => { b.tabIndex = i === G.focus ? 0 : -1; }); }
  function say(text) { if (ui.msg.textContent !== text) ui.msg.textContent = text; }
  function syncMute() {
    const m = o.isMuted();
    ui.mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
    ui.mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
    ui.mute.setAttribute('aria-pressed', String(m));
  }
  function pop(node) {
    if (reduced()) return;
    node.querySelector('.su-pic').animate?.([{ transform: 'scale(.55)' }, { transform: 'scale(1.14)', offset: 0.65 }, { transform: 'scale(1)' }], { duration: 230, easing: 'ease-out' });
  }

  // ---- moves ------------------------------------------------------------------------------------------
  const live = () => G && !G.over;
  function tapCell(i) {
    sfx('unlock');
    if (!live()) return;
    G.focus = i;
    if (G.hint && G.hint.cell !== i) G.hint = null;
    if (G.puzzle[i] >= 0) {            // a given: only look at it and its equals
      G.sel = i;
      G.pen = -1;
      sfx('tick');
      paint();
      return;
    }
    if (G.pen >= 0) {
      G.sel = i;
      if (G.noting) note(i, G.pen);
      else put(i, G.val[i] === G.pen ? -1 : G.pen);
      return;
    }
    if (G.sel === i) {
      if (G.val[i] >= 0) { put(i, -1); return; }
      if (G.notes[i] && !G.noting) { change([[i, -1, 0]]); return; }
      G.sel = -1;
    } else G.sel = i;
    sfx('tick');
    paint();
  }
  function tapPick(v) {
    sfx('unlock');
    if (!live()) return;
    const i = G.sel;
    if (G.pen < 0 && i >= 0 && G.puzzle[i] < 0) {
      // The picture that is already there: take it in your hand and use it elsewhere.
      if (G.val[i] !== v) {
        if (G.noting) note(i, v); else put(i, v);
        return;
      }
    }
    G.pen = G.pen === v ? -1 : v;
    G.sel = -1;
    sfx('tick');
    paint();
    say(G.pen < 0 ? '' : `Tik de vakjes aan voor ${G.pics[v].the}.`);
  }
  // A move is a list of [cell, value, notes]; the list of what was there before goes on the undo pile.
  function change(cells) {
    G.undo.push(cells.map(([i]) => [i, G.val[i], G.notes[i]]));
    for (const [i, v, n] of cells) { G.val[i] = v; G.notes[i] = n; }
    G.at = Date.now();
    G.hint = null;
    paint();
    save();
  }
  function note(i, v) {
    if (G.val[i] >= 0) { say('Haal eerst het grote plaatje weg.'); sfx('miss'); paint(); return; }
    sfx('tick');
    change([[i, -1, G.notes[i] ^ (1 << v)]]);
  }
  function put(i, v) {
    const cells = [[i, v, 0]];
    if (v >= 0) for (const j of G.g.peers[i]) if (G.notes[j] & (1 << v)) cells.push([j, G.val[j], G.notes[j] & ~(1 << v)]);
    change(cells);
    if (v < 0) { sfx('tick'); say(''); return; }
    pop(ui.cells[i]);
    if (showClash && G.g.peers[i].some((j) => G.val[j] === v)) {
      sfx('miss');
      buzz('miss');
      say(`Let op: ${G.pics[v].the} staat nu dubbel.`);
    } else {
      // A row, column or block that is complete and right for itself gets a little bell.
      const whole = G.g.units.some((u) => u.cells.includes(i) && new Set(u.cells.map((j) => G.val[j]).filter((x) => x >= 0)).size === G.L.n);
      sfx(whole ? 'find' : 'click');
      say('');
    }
    if (G.pen === v && G.val.filter((x) => x === v).length >= G.L.n && !clashes().some(Boolean)) { G.pen = -1; paint(); }
    if (G.val.every((x) => x >= 0)) {
      if (G.val.every((x, k) => x === G.solution[k])) finish();
      else say('Alles is vol, maar er staat nog iets dubbel.');
    }
  }
  function undo() {
    if (!live() || !G.undo.length) return;
    const step = G.undo.pop();
    for (const [i, v, n] of step) { G.val[i] = v; G.notes[i] = n; }
    G.sel = step[0]?.[0] ?? -1;
    G.at = Date.now();
    G.hint = null;
    sfx('whoosh');
    paint();
    say('');
    save();
  }
  function toggleNotes() {
    if (!live() || G.L.n < 6) return;
    G.noting = !G.noting;
    sfx('tick');
    paint();
    say(G.noting ? 'Klein: de plaatjes die je nu kiest zijn alleen om te onthouden.' : 'Weer gewoon groot.');
  }

  // ---- the hint ---------------------------------------------------------------------------------------
  function findHint() {
    const { g, pics, val, solution } = G;
    const wrong = val.findIndex((v, i) => v >= 0 && v !== solution[i]);
    if (wrong >= 0) {
      const the = pics[val[wrong]].the;
      return { cell: wrong, around: new Set(), text: `Hier klopt ${the} niet. Tik het vakje aan om ${the.startsWith('het ') ? 'het' : 'hem'} weg te halen.` };
    }
    const s = nextStep(val, g, G.L.depth);
    if (!s) return null;
    const what = pics[s.value].the, t = s.strikes.at(-1);
    let text, around = new Set(s.unit?.cells || []);
    if (t) {
      around = new Set(t.cells);
      text = t.type === 'vast'
        ? `In ${{ blok: 'het gele blok', rij: 'de gele rij', kolom: 'de gele kolom' }[t.from.kind]} moet ${pics[t.value].the} in de gele vakjes, dus hier komt ${what}.`
        : `De twee gele vakjes zijn voor ${pics[t.values[0]].the} en ${pics[t.values[1]].the}, dus hier komt ${what}.`;
    } else if (s.type === 'laatste') text = `In ${WHERE[s.unit.kind]} ontbreekt alleen ${what} nog.`;
    else if (s.type === 'alleen-hier') text = `In ${WHERE[s.unit.kind]} kan ${what} alleen hier.`;
    else { text = `Hier past alleen ${what}: de rest staat al in de rij, de kolom of het blok.`; around = new Set(g.peers[s.cell]); }
    return { cell: s.cell, around, text };
  }
  function hint() {
    if (!live()) return;
    if (!G.hint) {                  // asking again about the same hint costs nothing
      const h = findHint();
      if (!h) { say('Geen hint te geven: haal eens iets weg.'); return; }
      G.hint = h;
      G.hints++;
    }
    const h = G.hint;
    G.sel = G.focus = h.cell;
    G.pen = -1;
    G.noting = false;
    sfx('hint');
    paint();
    say(h.text);
    save();
  }

  // ---- solved -------------------------------------------------------------------------------------------
  function finish() {
    clock();
    G.over = true;
    since = null;
    clearInterval(tick);
    const { level, L, hints } = G, t = Math.round(G.ms);
    const stars = !hints ? 3 : hints <= 2 ? 2 : 1;
    const prev = getBest(level);
    const bestNow = { time: Math.min(t, prev?.time ?? Infinity), stars: Math.max(stars, prev?.stars ?? 0) };
    store.set(`sudoku:best:${level}`, bestNow);
    store.set('sudoku:save', null);
    o.count?.('klaar', level);
    o.award('sudoku');
    if (level === 'moeilijk' && !hints) o.award('sudokuknap');
    if (level === 'meester' && !hints) o.award('sudokumeester');
    G.sel = G.pen = -1;
    G.hint = null;
    G.noting = false;
    paint();
    say('Opgelost! Alles staat op zijn plek.');
    sfx('combo', 4);
    ui.board.classList.add('won');
    const mine = G;
    winT = setTimeout(() => { if (G === mine) raise({ level, L, hints, t, stars, prev, bestNow }); }, reduced() ? 500 : 1700);
  }
  function raise({ level, L, hints, t, stars, prev, bestNow }) {
    const { win } = ui;
    const cell = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    win.innerHTML = `
      <canvas class="confetti" aria-hidden="true"></canvas>
      <div class="win-card">
        <p class="win-scene">${esc(info.title)} · ${esc(L.label)}</p>
        <h2 id="su-win-title">Opgelost!</h2>
        <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.45 + k * 0.38}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
        ${prev && t < prev.time ? '<p class="record">Nieuw record!</p>' : ''}
        <dl class="stats su-stats">${cell('Tijd', fmt(t))}${cell('Beste tijd', fmt(bestNow.time))}${cell('Hints', hints)}</dl>
        <p class="win-penalty">${hints ? 'Zonder hints verdien je drie sterren.' : 'Helemaal zelf gedaan. Knap!'}</p>
        <div class="win-actions">
          <button class="btn primary big" type="button" data-again>Nog een</button>
          <button class="btn big" type="button" data-levels>Ander niveau</button>
          <button class="btn big" type="button" data-menu>Menu</button>
        </div>
      </div>`;
    win.querySelector('[data-again]').addEventListener('click', () => { sfx('click'); start(level); });
    win.querySelector('[data-levels]').addEventListener('click', () => { sfx('click'); openHome(); });
    win.querySelector('[data-menu]').addEventListener('click', () => { sfx('click'); leave(); o.goMenu(); });
    win.hidden = false;
    win.scrollTop = 0;
    win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
    ui.screen.inert = true;
    sfx('win');
    buzz('win');
    starT = Array.from({ length: stars }, (_, k) => setTimeout(() => sfx('star', k), 450 + k * 380));
    if (!reduced()) stopConfetti = o.confetti(win.querySelector('canvas'));
    win.querySelector('[data-again]').focus({ preventScroll: true });
  }
  function lower() {
    if (typeof stopConfetti === 'function') stopConfetti();
    stopConfetti = null;
    starT.forEach(clearTimeout);
    starT = [];
    if (!ui) return;
    ui.screen.inert = false;
    ui.win.hidden = true;
    ui.win.innerHTML = '';
  }

  // ---- keys ---------------------------------------------------------------------------------------------
  const ARROWS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  function onKey(e) {
    if (!ui.screen.classList.contains('active') || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.ctrlKey || e.metaKey) { if (k === 'z' && live()) { handled(); undo(); } return; }
    if (!ui.win.hidden) { if (k === 'Escape') { handled(); openHome(); } return; }
    if (ui.game.hidden) { if (k === 'Escape') { handled(); leave(); o.goMenu(); } return; }
    if (k === 'Escape') {
      handled();
      if (live() && (G.sel >= 0 || G.pen >= 0)) { G.sel = G.pen = -1; G.hint = null; paint(); say(''); } else openHome();
      return;
    }
    if (!live()) return;
    const n = G.L.n;
    const onCell = ui.cells.indexOf(document.activeElement);
    if (ARROWS[k]) {
      handled();
      const at = onCell >= 0 ? onCell : G.focus, [dr, dc] = ARROWS[k];
      const r = Math.min(n - 1, Math.max(0, Math.floor(at / n) + dr)), c = Math.min(n - 1, Math.max(0, (at % n) + dc));
      G.focus = G.sel = r * n + c;
      G.pen = -1;
      if (G.hint && G.hint.cell !== G.sel) G.hint = null;
      paint();
      ui.cells[G.focus].focus({ preventScroll: true });
    } else if (/^[1-9]$/.test(k) && +k <= n) {
      handled();
      const v = +k - 1, i = onCell >= 0 ? onCell : G.sel;
      if (i < 0 || G.puzzle[i] >= 0) return;
      G.sel = G.focus = i;
      G.pen = -1;
      if (G.noting) note(i, v); else if (G.val[i] !== v) put(i, v);
    } else if (k === 'Backspace' || k === 'Delete' || k === '0') {
      handled();
      const i = onCell >= 0 ? onCell : G.sel;
      if (i >= 0 && G.puzzle[i] < 0 && (G.val[i] >= 0 || G.notes[i])) { G.sel = i; change([[i, -1, 0]]); sfx('tick'); say(''); }
    } else if (k === 'n') { handled(); toggleNotes(); }
    else if (k === 'h') { handled(); hint(); }
    else if (k === 'u') { handled(); undo(); }
  }

  // For the home screen's "Ga verder" card: from storage alone, no screen and no scene needed.
  const unfinished = () => { const s = readSave(); return s?.undo.length ? s : null; };
  function resume() {
    const s = unfinished();
    if (!s) return '';
    const empty = s.val.filter((v) => v < 0).length;
    // A full board that is not solved still has something double or wrong on it.
    return `${LEVELS[s.level].label}, ${empty ? `nog ${empty} ${empty === 1 ? 'vakje' : 'vakjes'}` : 'bijna klaar'}`;
  }

  return {
    resume,
    resumeAt: () => unfinished()?.at || 0,
    open(opts) { build(); if (opts?.resume && readSave()) resumeSaved(); else openHome(); },
    close() { if (ui) leave(); },
    best,
  };
}
