// "Waterleiding": draw a pipe from every tap to the flower of the same colour. Pipes do not cross and the whole
// garden has to get water. A game of its own (see CONTRACT.md, round 5): a setup screen (level and garden
// number), the garden, the result. Rules and gardens are in puzzle-water-data.js, the drawings are below.
//
//   vv:water:setup         = { level, n: { makkelijk, normaal, moeilijk, meester } }   what was chosen last
//   vv:water:prog:<level>  = { top, stars: { n: 1|2|3 } }                     opened and finished
//   vv:water:save:<level>  = { v: 1, n, laid: [[square, …]], held: [k], hints, when }   the garden half done
//
// The garden is one canvas: the flowers are drawn once from their SVG, the pipes are thick lines. It is only
// painted when something changes or moves.

import { LEVELS, MAX_N, makeGarden, near, joined, state, lay, valid, hintFor } from './puzzle-water-data.js';

const INK = '#3b2a20';
const THEMES = [
  { id: 'moestuin', name: 'De moestuin', mood: 'boerderij', dry: ['#d9b78a', '#d2ae7f'], wet: ['#a5d06a', '#9bc85f'], line: '#b08a5a', stone: '#a9a39a' },
  { id: 'kas', name: 'In de kas', mood: 'kas', dry: ['#dccdb4', '#d4c4a9'], wet: ['#8fcf9a', '#84c690'], line: '#b3a386', stone: '#b7795a' },
  { id: 'strandtuin', name: 'Bij het strand', mood: 'strand', dry: ['#f1dda6', '#ebd496'], wet: ['#a9dcc4', '#9dd4ba'], line: '#ccb06c', stone: '#9fa8ad' },
  { id: 'daktuin', name: 'Op het dak', mood: 'studeerkamer', dry: ['#d5cfd0', '#ccc5c7'], wet: ['#b4d47f', '#aacb74'], line: '#a59da0', stone: '#8d7f86' },
  { id: 'nacht', name: 'Bij maanlicht', mood: 'zolder', dry: ['#64606e', '#5c5866'], wet: ['#3f7d6c', '#397363'], line: '#45414f', stone: '#8f93a6' },
];

// ---- drawings --------------------------------------------------------------------------------------
// A flower fills 100 x 100. Nine kinds that differ in shape as much as in colour, so that nobody has to tell
// them apart by colour alone.
const out = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const petals = (n, d, fill, from = 0) => Array.from({ length: n }, (_, i) => `<path d="${d}" fill="${fill}" ${out} transform="rotate(${from + (i * 360) / n} 50 50)"/>`).join('');
const dot = (r, fill, x = 50, y = 50) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${out}/>`;
const FLOWERS = [
  { name: 'madeliefje', colour: '#ffffff', dark: '#8d99a6', art: petals(11, 'M50 42C41 30 42 8 50 8S59 30 50 42Z', '#fff') + dot(13, '#f6c22f') },
  { name: 'tulp', colour: '#e23b3b', dark: '#8f1d22', art: `<path d="M50 94V62M50 90C34 90 26 78 25 66C39 68 48 76 50 90" fill="#5aa04a" ${out}/><path d="M22 14L37 27L50 8L63 27L78 14C82 48 74 68 50 68S18 48 22 14Z" fill="#e23b3b" ${out}/><path d="M37 27C35 44 40 58 50 68C60 58 65 44 63 27" fill="none" ${out}/>` },
  { name: 'zonnebloem', colour: '#f8c81c', dark: '#93690a', art: petals(12, 'M50 34L41 20L50 4L59 20Z', '#f8c81c') + dot(21, '#7a4a22') + '<path d="M42 44h.1M50 40h.1M58 44h.1M42 55h.1M50 50h.1M58 55h.1M50 60h.1" stroke="#d99a4e" stroke-width="4.5" stroke-linecap="round"/>' },
  { name: 'viooltje', colour: '#8a4fd0', dark: '#4a2380', art: `<ellipse cx="34" cy="31" rx="21" ry="20" fill="#8a4fd0" ${out}/><ellipse cx="66" cy="31" rx="21" ry="20" fill="#8a4fd0" ${out}/><ellipse cx="28" cy="57" rx="20" ry="17" fill="#b98cec" ${out}/><ellipse cx="72" cy="57" rx="20" ry="17" fill="#b98cec" ${out}/><path d="M50 46C74 56 76 92 50 92S26 56 50 46Z" fill="#8a4fd0" ${out}/>` + dot(7, '#f6c22f', 50, 51) },
  { name: 'roos', colour: '#f57fb4', dark: '#9c2e63', art: petals(5, 'M50 50C20 44 24 6 50 7S80 44 50 50Z', '#f57fb4') + dot(23, '#ffb0d2') + `<path d="M50 50C46 45 55 40 59 47S54 63 45 59S37 42 47 37" fill="none" ${out}/>` },
  { name: 'korenbloem', colour: '#2f74e0', dark: '#163f86', art: petals(8, 'M50 48L36 12L44 17L50 6L56 17L64 12Z', '#2f74e0') + dot(11, '#1c3f8c') },
  { name: 'lelie', colour: '#f58a1f', dark: '#97480a', art: petals(3, 'M50 50C30 36 38 14 50 4C62 14 70 36 50 50Z', '#d96c0c', 60) + petals(3, 'M50 50C28 36 36 14 50 3C64 14 72 36 50 50Z', '#f58a1f') + dot(8, '#fff0b8') },
  { name: 'klavertje', colour: '#2f9e44', dark: '#14561f', art: `<path d="M50 50C54 70 62 84 76 92" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` + petals(4, 'M50 50C26 40 22 8 40 8C46 8 49 12 50 16C51 12 54 8 60 8C78 8 74 40 50 50Z', '#2f9e44', 45) },
  { name: 'klokje', colour: '#25b8c4', dark: '#0b5f68', art: `<path d="M50 20C50 8 60 5 70 6" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M50 16C24 18 32 58 14 74C26 74 28 84 32 84C38 84 40 76 50 76S62 84 68 84C72 84 74 74 86 74C68 58 76 18 50 16Z" fill="#25b8c4" ${out}/>` + dot(8, '#f6c22f', 50, 84) },
];
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
const flowerSvg = (k) => wrap(FLOWERS[k].art);
// The tap: a round plate in its colour, a brass tap on it, and which flower it is for.
const tapSvg = (k) => wrap(`<circle cx="50" cy="50" r="43" fill="${FLOWERS[k].colour}" ${out}/>
  <g transform="translate(-6 -5)"><path d="M18 44H48C62 44 66 50 66 64H52C52 59 50 58 45 58H18Z" fill="#e8b440" ${out}/><path d="M33 44V33M22 31H44" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M33 44V33M22 31H44" fill="none" stroke="#d9e2ea" stroke-width="5" stroke-linecap="round"/></g>
  <circle cx="74" cy="74" r="25" fill="#fffaf2" ${out}/><g transform="translate(55 55) scale(.38)">${FLOWERS[k].art}</g>`);
const stoneSvg = (fill) => wrap(`<ellipse cx="54" cy="76" rx="38" ry="12" fill="#1f1408" opacity=".22"/><path d="M14 66C12 46 28 24 50 24S90 44 87 66C85 80 18 82 14 66Z" fill="${fill}" ${out}/><path d="M30 44C36 36 46 33 54 34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`);

const ICON = `<svg viewBox="1 0 50 50" aria-hidden="true"><path d="M9 12v14c0 7 4 10 10 10h6" fill="none" stroke="#3b2a20" stroke-width="11" stroke-linecap="round"/><path d="M9 12v14c0 7 4 10 10 10h6" fill="none" stroke="#5cb8e4" stroke-width="6" stroke-linecap="round"/><circle cx="9.500" cy="10" r="6.500" fill="#e8b440" stroke="#3b2a20" stroke-width="2.400"/><g stroke="#3b2a20" stroke-width="2.200" transform="translate(1.500 2)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="34" cy="17" rx="5.500" ry="7" fill="#f57fb4" transform="rotate(${a} 34 25)"/>`).join('')}<circle cx="34" cy="25" r="4.500" fill="#f8c81c"/></g></svg>`;

// ---- the game ------------------------------------------------------------------------------------
const NAMES = { makkelijk: 'Makkelijk', normaal: 'Normaal', moeilijk: 'Moeilijk', meester: 'Meester' };
const ABOUT = { makkelijk: 'Een klein tuintje', normaal: 'Meer omwegen', moeilijk: 'Groot, met stenen', meester: 'De grootste tuin' };

export const info = {
  id: 'water',
  title: 'Waterleiding',
  tagline: 'Geef elke bloem water, zonder te kruisen.',
  icon: ICON,
};

export const medals = [
  { id: 'water', name: 'Tuinhulp', how: 'Geef bij Waterleiding een hele tuin water.', icon: 'check' },
  { id: 'waterster', name: 'Loodgieter', how: 'Haal 3 sterren in 5 tuinen van Waterleiding bij Moeilijk.', icon: 'star' },
  { id: 'watermeester', name: 'Watermeester', how: 'Haal 3 sterren in 5 tuinen van Waterleiding bij Meester.', icon: 'star' },
];

const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
const themeOf = (n) => THEMES[Math.floor((n - 1) / 10) % THEMES.length];
const starsFor = (hints) => (hints === 0 ? 3 : hints <= 2 ? 2 : 1);
const last = (p) => p[p.length - 1];
const RULE = 'Verbind elke kraan met dezelfde bloem. Elk vakje moet water krijgen.';

export function create(o) {
  const { before, store, starIcons, sfx, buzz, music } = o;
  const app = document.querySelector('#app');
  let built = null;

  // ---- what is stored ----------------------------------------------------------------------------
  function prog(level) {
    const v = store.get(`water:prog:${level}`, null);
    const top = int(v?.top, 1, MAX_N) ?? 1;
    const stars = {};
    if (v?.stars && typeof v.stars === 'object') for (const [k, s] of Object.entries(v.stars)) if (int(+k, 1, MAX_N) && int(s, 1, 3)) stars[+k] = s;
    return { top, stars };
  }
  function setup() {
    const v = store.get('water:setup', null);
    const level = LEVELS.includes(v?.level) ? v.level : LEVELS[0];
    const n = Object.fromEntries(LEVELS.map((l) => { const top = prog(l).top; return [l, Math.min(int(v?.n?.[l], 1, MAX_N) ?? top, top)]; }));
    return { level, n };
  }
  function saved(level) {
    const v = store.get(`water:save:${level}`, null);
    if (!v || v.v !== 1 || !int(v.n, 1, MAX_N)) return null;
    return { level, n: v.n, laid: v.laid, held: Array.isArray(v.held) ? v.held : [], hints: int(v.hints, 0, 999) ?? 0, when: Number.isFinite(v.when) ? v.when : 0 };
  }
  const latest = () => LEVELS.map(saved).filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
  function best() {
    for (const level of [...LEVELS].reverse()) {
      const done = Object.keys(prog(level).stars).map(Number);
      if (done.length) return `Tot tuin ${Math.max(...done)} bij ${NAMES[level]}`;
    }
    return '';
  }

  function build() {
    // ---- the setup screen ------------------------------------------------------------------------
    const home = document.createElement('section');
    home.id = 'water';
    home.className = 'screen page';
    home.setAttribute('aria-labelledby', 'water-title');
    home.innerHTML = `
      <div class="menu-inner page-inner wl-inner">
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
          <div class="page-heading">
            <h1 id="water-title" tabindex="-1">Waterleiding</h1>
            <p class="page-sub">Leg buizen van de kraan naar de bloem. Ze mogen niet kruisen.</p>
          </div>
        </header>
        <p class="menu-notice" role="alert" hidden></p>
        <div class="wl-panel">
          <fieldset class="wl-levels">
            <legend>Hoe moeilijk?</legend>
            ${LEVELS.map((l, k) => `<label><input type="radio" name="wl-level" value="${l}"><span class="wl-tile"><span class="wl-buds" aria-hidden="true">${[4, 2, 5, 6].slice(0, k + 1).map(flowerSvg).join('')}</span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span></label>`).join('')}
          </fieldset>
          <div class="wl-pick" role="group" aria-label="Welke tuin">
            <button class="btn wl-prev" type="button" aria-label="Vorige tuin">${ico('back')}</button>
            <div class="wl-which" aria-live="polite"><b></b><small></small><span class="stars-mini"></span></div>
            <button class="btn wl-next" type="button" aria-label="Volgende tuin">${ico('back')}</button>
          </div>
          <button class="btn primary big wl-start" type="button">${ico('play')}<span>Start</span></button>
        </div>
      </div>`;
    before.before(home);

    // ---- the garden --------------------------------------------------------------------------------
    const play = document.createElement('section');
    play.id = 'water-play';
    play.className = 'screen page';
    play.setAttribute('aria-label', 'Waterleiding');
    play.innerHTML = `
      <header class="wl-top">
        <button class="glass-btn wl-back" type="button" aria-label="Stoppen en terug">${ico('back', '')}</button>
        <div class="glass wl-name"><b></b><small></small></div>
        <button class="glass-btn wl-mute" type="button" aria-label="Geluid uit">${ico('sound', '')}</button>
      </header>
      <p class="wl-say" role="status" aria-live="polite"></p>
      <div class="wl-stage"><div class="wl-board" role="application" tabindex="0" aria-label="De tuin. Pijltjes kiezen een vak. Enter pakt een buis vast, daarna trekken de pijltjes hem door."><canvas aria-hidden="true"></canvas></div></div>
      <span class="wl-voice" aria-live="assertive"></span>
      <footer class="wl-foot">
        <button class="btn wl-undo" type="button" aria-label="Laatste buis terugnemen">${ico('redo')}<span>Terug</span></button>
        <button class="btn wl-empty" type="button" aria-label="Alle buizen weghalen">${ico('close')}<span>Leeg</span></button>
        <button class="btn wl-hint" type="button" aria-label="Hint: een buis goed leggen">${ico('bulb')}<span>Hint</span></button>
      </footer>`;
    before.before(play);

    const win = document.createElement('div');
    win.id = 'water-win';
    win.className = 'overlay';
    win.hidden = true;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-labelledby', 'water-win-title');
    app.append(win);

    const $ = (s, r = play) => r.querySelector(s);
    const stage = $('.wl-stage'), board = $('.wl-board'), canvas = $('canvas', board), ctx = canvas.getContext('2d'), sayBox = $('.wl-say'), voice = $('.wl-voice');
    const mute = $('.wl-mute'), undoBtn = $('.wl-undo'), emptyBtn = $('.wl-empty'), hintBtn = $('.wl-hint');

    let G = null, token = 0, cs = 60, raf = 0, stopConfetti = null, timers = new Set(), sayTimer = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    function say(text, ms = 0) {
      clearTimeout(sayTimer);
      sayBox.textContent = text;
      if (ms) sayTimer = later(() => { if (G) sayBox.textContent = status(); }, ms);
    }
    function status() {
      if (!G.moved) return RULE;
      const s = state(G.g, G.laid), left = s.done.filter((d) => !d).length;
      if (s.all && s.dry) return `Alle bloemen hebben water, maar ${s.dry === 1 ? 'één vakje is' : `${s.dry} vakjes zijn`} nog droog. Leg een omweg.`;
      return `Nog ${left} ${left === 1 ? 'bloem' : 'bloemen'} en ${s.dry} droge vakjes.`;
    }

    // ---- painting ------------------------------------------------------------------------------------
    async function picture(svg, px) {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${px}" height="${px}" `));
      await img.decode();
      const c = document.createElement('canvas');
      c.width = c.height = px;
      c.getContext('2d').drawImage(img, 0, 0, px, px);
      return c;
    }
    async function makeArt(px) {
      const g = G.g, theme = G.theme;
      const [taps, flowers, stone] = await Promise.all([Promise.all(g.kinds.map((k) => picture(tapSvg(k), px))), Promise.all(g.kinds.map((k) => picture(flowerSvg(k), px))), picture(stoneSvg(theme.stone), px)]);
      return { px, taps, flowers, stone };
    }
    const mid = (i) => [((i % G.g.n) + 0.5) * cs, (Math.floor(i / G.g.n) + 0.5) * cs];
    function trace(p) {
      ctx.beginPath();
      p.forEach((i, s) => { const [x, y] = mid(i); if (s) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      if (p.length === 1) { const [x, y] = mid(p[0]); ctx.lineTo(x + 0.01, y); }
    }
    // How far along each lively thing is, 0 … 1; true while something still moves.
    const along = (from, ms, now) => clamp((now - from) / ms, 0, 1);
    function paint(now) {
      raf = 0;
      if (!G?.art) return;
      const { g, theme, laid, art } = G, n = g.n, dpr = canvas.width / (n * cs), still = o.reduced();
      const s = state(g, laid);
      let moving = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const owner = new Map();
      laid.forEach((p, k) => p.forEach((i) => owner.set(i, k)));
      for (let i = 0; i < n * n; i++) {
        const x = i % n, y = Math.floor(i / n);
        ctx.fillStyle = (owner.has(i) || g.stones.has(i) ? theme.wet : theme.dry)[(x + y) & 1];
        ctx.fillRect(x * cs, y * cs, cs + 0.5, cs + 0.5);
      }
      ctx.strokeStyle = theme.line;
      ctx.lineWidth = Math.max(1, cs * 0.025);
      ctx.beginPath();
      for (let i = 1; i < n; i++) { ctx.moveTo(i * cs, 0); ctx.lineTo(i * cs, n * cs); ctx.moveTo(0, i * cs); ctx.lineTo(n * cs, i * cs); }
      ctx.stroke();
      const size = cs * 0.86;
      for (const i of g.stones) { const [x, y] = mid(i); ctx.drawImage(art.stone, x - size / 2, y - size / 2, size, size); }
      ctx.lineCap = ctx.lineJoin = 'round';
      const pipe = (p, width, style, dash, shift = 0) => {
        ctx.lineWidth = cs * width; ctx.strokeStyle = style;
        ctx.setLineDash(dash || []); ctx.lineDashOffset = shift;
        trace(p); ctx.stroke();
        ctx.setLineDash([]);
      };
      laid.forEach((p, k) => {
        if (!p.length) return;
        const f = FLOWERS[g.kinds[k]];
        if (p.length > 1 || G.drag?.k === k) { pipe(p, 0.42, INK); pipe(p, 0.32, f.colour); }
        if (p.length < 2 || !s.done[k]) return;
        // Water runs from the tap once the pipe is whole.
        const way = p[0] === g.paths[k][0] ? p : p.slice().reverse(), len = (p.length - 1) * cs;
        const t = still ? 1 : along(G.joinedAt[k] || 0, 130 * p.length + 200, now);
        if (t < 1) moving = true;
        pipe(way, 0.13, f.dark, [len * t, len * 2]);
        pipe(way, 0.075, '#bfeaff', [len * t, len * 2]);
        if (G.flowAt && !still) { moving = true; pipe(way, 0.075, '#fff', [cs * 0.16, cs * 0.5], -((now - G.flowAt) / 1000) * cs * 2.2); }
        if (G.held.has(k)) { const [x, y] = mid(way[Math.floor(way.length / 2)]); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = cs * 0.04; ctx.beginPath(); ctx.arc(x, y, cs * 0.14, 0, 7); ctx.fill(); ctx.stroke(); }
      });
      g.paths.forEach((q, k) => {
        [[q[0], art.taps[k]], [last(q), art.flowers[k]]].forEach(([i, pic], e) => {
          const [x, y] = mid(i);
          let z = e ? 0.7 : 0.9;
          if (e && s.done[k]) {
            // The water arrives: the flower opens.
            const wait = 130 * laid[k].length + 200, t = still ? 1 : along((G.joinedAt[k] || 0) + wait, 420, now);
            if (t < 1) moving = true;
            z += 0.24 * t + Math.sin(t * Math.PI) * 0.16;
            if (G.flowAt && !still) z += Math.sin((now - G.flowAt) / 190 + k) * 0.04;
          } else if (e) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.arc(x, y, cs * 0.44, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
          const w = cs * z;
          ctx.drawImage(pic, x - w / 2, y - w / 2, w, w);
          if (G.drag?.k === k && last(laid[k]) !== i) { ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = cs * 0.07; ctx.beginPath(); ctx.arc(x, y, cs * 0.46, 0, 7); ctx.stroke(); }
        });
      });
      // The loose end that can be taken up again.
      laid.forEach((p, k) => {
        if (p.length < 2 || s.done[k] || G.drag?.k === k) return;
        const [x, y] = mid(last(p));
        ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.arc(x, y, cs * 0.09, 0, 7); ctx.fill();
      });
      if (G.shine) {
        const t = along(G.shine.at, 1500, now);
        if (t < 1) { moving = true; ctx.globalAlpha = Math.sin(t * Math.PI) * 0.8; pipe(g.paths[G.shine.k], 0.56, 'rgba(255, 210, 63, .7)'); ctx.globalAlpha = 1; } else G.shine = null;
      }
      // The very first garden shows how: a fingertip along the first pipe.
      if (G.show && !G.moved && !still) {
        moving = true;
        const q = g.paths[G.show.k], t = ((now - G.show.at) % 2800) / 2000, at = clamp(t, 0, 1) * (q.length - 1), a = Math.floor(at), b = Math.min(q.length - 1, a + 1), [x0, y0] = mid(q[a]), [x1, y1] = mid(q[b]);
        if (t < 1.15) {
          const x = x0 + (x1 - x0) * (at - a), y = y0 + (y1 - y0) * (at - a);
          ctx.globalAlpha = 0.55; pipe([...q.slice(0, a + 1)], 0.2, '#fff'); ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(255, 250, 242, .92)'; ctx.strokeStyle = INK; ctx.lineWidth = cs * 0.04;
          ctx.beginPath(); ctx.arc(x, y, cs * 0.2, 0, 7); ctx.fill(); ctx.stroke();
        }
      }
      if (G.keys) { const x = G.at % n, y = Math.floor(G.at / n); ctx.strokeStyle = G.drag ? '#ffd23f' : '#fff'; for (const [c, w] of [[INK, 0.11], [ctx.strokeStyle, 0.06]]) { ctx.strokeStyle = c; ctx.lineWidth = cs * w; ctx.strokeRect((x + 0.07) * cs, (y + 0.07) * cs, cs * 0.86, cs * 0.86); } }
      if (moving) draw();
    }
    const draw = () => { raf ||= requestAnimationFrame(paint); };

    function layout() {
      if (!G) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      cs = Math.floor(Math.min((W - 6) / G.g.n, (H - 6) / G.g.n, 150));
      const side = cs * G.g.n, dpr = Math.min(2, window.devicePixelRatio || 1, 2048 / side);
      board.style.width = board.style.height = `${side}px`;
      if (canvas.width !== Math.round(side * dpr)) canvas.width = canvas.height = Math.round(side * dpr);
      if (G.art) { cancelAnimationFrame(raf); paint(performance.now()); if (cs * dpr > G.art.px * 1.25) sharper(cs * dpr); }
    }
    async function sharper(px) {
      const mine = token;
      if (G.sharpening) return;
      G.sharpening = true;
      const art = await makeArt(Math.round(px)).catch(() => null);
      if (mine !== token || !G) return;
      G.sharpening = false;
      if (art) { G.art = art; draw(); }
    }
    new ResizeObserver(layout).observe(stage);

    // ---- laying pipes --------------------------------------------------------------------------------
    const endOf = (i) => G.g.paths.findIndex((q) => q[0] === i || last(q) === i);
    const ready = () => G?.ready && !G.done;
    function buttons() {
      undoBtn.disabled = !G || G.done || !G.past.length;
      emptyBtn.disabled = !G || G.done || !G.laid.some((p, k) => p.length > 1 && !G.held.has(k));
      hintBtn.disabled = !G || G.done;
    }
    // Take hold of a pipe at square i. Everything during one pull is worked out from how it lay before it.
    function grab(i) {
      let k = endOf(i), path;
      if (k >= 0) path = [i];
      else {
        k = G.laid.findIndex((p) => p.includes(i));
        if (k >= 0) path = G.laid[k].slice(0, G.laid[k].indexOf(i) + 1);
        else {
          // An empty square beside a loose end: go on from there, the pipe that was moved last first.
          const loose = G.laid.map((p, j) => j).filter((j) => G.laid[j].length > 1 && !joined(G.g, j, G.laid[j]) && !G.held.has(j) && near(G.g.n, last(G.laid[j]), i));
          if (!loose.length || G.g.stones.has(i)) return false;
          k = loose.includes(G.lastK) ? G.lastK : loose[0];
          path = G.laid[k];
        }
      }
      if (G.held.has(k)) { sfx('clunk'); say('Deze buis ligt al goed en zit vast.', 2200); return false; }
      G.drag = { k, was: G.laid, path };
      G.lastK = k;
      G.moved = true;
      apply();
      if (last(path) !== i) reach(i);
      sfx('tick');
      return true;
    }
    function apply() {
      const { k, was, path } = G.drag, had = state(G.g, G.laid).done;
      G.laid = lay(was, k, path);
      const now = state(G.g, G.laid).done;
      now.forEach((d, j) => { if (d && !had[j]) G.joinedAt[j] = performance.now() - (j === k ? 0 : 1e5); });
      if (now[k] && !had[k]) { sfx('plons'); buzz('find'); }
      draw();
    }
    // One square further, or back along the pipe itself. False if it cannot go there.
    function reach(i) {
      const d = G.drag, p = d.path, at = p.indexOf(i);
      if (at >= 0) { if (at === p.length - 1) return true; d.path = p.slice(0, at + 1); apply(); return true; }
      if (!near(G.g.n, last(p), i) || G.g.stones.has(i) || joined(G.g, d.k, p)) return false;
      const e = endOf(i);
      if (e >= 0 && e !== d.k) return false;
      if ([...G.held].some((h) => d.was[h].includes(i))) return false;
      d.path = [...p, i];
      apply();
      return true;
    }
    // The finger went to square i, perhaps past a few others: follow it square by square.
    function follow(i) {
      const n = G.g.n;
      if (G.drag.path.includes(i)) { reach(i); return; }
      for (let guard = 0; guard < 2 * n; guard++) {
        const from = last(G.drag.path);
        if (from === i) return;
        const dx = (i % n) - (from % n), dy = Math.floor(i / n) - Math.floor(from / n);
        const steps = [[Math.abs(dx), from + Math.sign(dx)], [Math.abs(dy), from + Math.sign(dy) * n]].filter((s) => s[0]).sort((a, b) => b[0] - a[0]);
        // Never through itself while catching up: that would roll the pipe back.
        if (!steps.some(([, to]) => !G.drag.path.includes(to) && reach(to))) return;
      }
    }
    const same = (a, b) => a.every((p, k) => p.length === b[k].length && p.every((v, i) => v === b[k][i]));
    function release() {
      const d = G?.drag;
      if (!d) return;
      G.drag = null;
      // Only touched, not pulled: a pipe of one square is no pipe. A tap on a whole pipe's end leaves it be.
      if (d.path.length < 2) G.laid = d.was[d.k].length > 1 && endOf(d.path[0]) >= 0 ? d.was : G.laid.map((p, j) => (j === d.k ? [] : p));
      if (same(d.was, G.laid)) { draw(); buttons(); return; }
      G.past.push(d.was);
      if (G.past.length > 60) G.past.shift();
      settle();
    }
    function settle() {
      save();
      buttons();
      draw();
      const s = state(G.g, G.laid);
      if (s.won) { arrive(); return; }
      if (s.all && !G.dryTold) { G.dryTold = true; sfx('miss'); }
      if (!s.all) G.dryTold = false;
      say(status());
    }
    function undo() {
      if (!ready() || G.drag || !G.past.length) return;
      const was = G.past.pop();
      // What a hint laid stays.
      let laid = was;
      for (const h of G.held) laid = lay(laid, h, G.g.paths[h]);
      G.laid = laid;
      sfx('click');
      settle();
    }
    function empty() {
      if (!ready() || G.drag) return;
      G.past.push(G.laid);
      G.laid = G.laid.map((p, k) => (G.held.has(k) ? p : []));
      sfx('whoosh');
      settle();
    }
    function hint() {
      if (!ready() || G.drag || performance.now() < G.hintAt) return;
      G.hintAt = performance.now() + 800;
      const k = hintFor(G.g, G.laid);
      if (k < 0) return;
      G.hints++;
      G.moved = true;
      G.laid = lay(G.laid, k, G.g.paths[k]);
      G.held.add(k);
      G.joinedAt[k] = performance.now();
      G.shine = { k, at: performance.now() };
      sfx('hint');
      settle();
      if (!G.done) say(`Kijk, zo loopt de buis naar ${FLOWERS[G.g.kinds[k]].name === 'roos' || /tulp|zonne|koren|lelie/.test(FLOWERS[G.g.kinds[k]].name) ? 'de' : 'het'} ${FLOWERS[G.g.kinds[k]].name}.`, 2800);
    }
    function save() {
      if (!G || G.done) return;
      store.set(`water:save:${G.level}`, G.laid.some((p) => p.length > 1) ? { v: 1, n: G.n, laid: G.laid, held: [...G.held], hints: G.hints, when: Date.now() } : G.hints ? { v: 1, n: G.n, laid: G.laid.map(() => []), held: [], hints: G.hints, when: Date.now() } : null);
    }

    // ---- everything has water ------------------------------------------------------------------------
    function arrive() {
      G.done = true;
      const mine = token, { level, n, hints } = G, stars = starsFor(hints), pr = prog(level);
      pr.stars[n] = Math.max(stars, pr.stars[n] || 0);
      pr.top = Math.max(pr.top, Math.min(MAX_N, n + 1));
      store.set(`water:prog:${level}`, pr);
      store.set(`water:save:${level}`, null);
      store.set('water:setup', { level, n: { ...setup().n, [level]: Math.min(MAX_N, n + 1) } });
      const full = Object.values(pr.stars).filter((s) => s === 3).length >= 5;
      o.count?.('klaar', level);
      o.award(['water', full && level === 'moeilijk' && 'waterster', full && level === 'meester' && 'watermeester'].filter(Boolean));
      G.stars = stars;
      buttons();
      say('De hele tuin bloeit!');
      sfx('find');
      buzz('find');
      G.flowAt = performance.now();
      draw();
      later(() => { if (mine === token) result(); }, o.reduced() ? 500 : 2100);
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
      const { level, n, hints, stars } = G;
      const fresh = themeOf(n + 1) !== themeOf(n);
      const next = LEVELS[LEVELS.indexOf(level) + 1];
      // Now and then, to who needs no hints here and has not found the next level.
      const up = next && n >= 10 && n % 5 === 0 && stars === 3 && !Object.keys(prog(next).stars).length;
      win.innerHTML = `
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="win-card">
          <p class="win-scene">Waterleiding · ${NAMES[level]} · tuin ${n}</p>
          <h2 id="water-win-title">De hele tuin bloeit!</h2>
          <div class="stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((k) => `<svg class="star${k < stars ? ' on' : ''}" style="animation-delay:${0.3 + k * 0.3}s" aria-hidden="true"><use href="#i-star"/></svg>`).join('')}</div>
          <p class="wl-verdict">${hints ? `Met ${hints} ${hints === 1 ? 'hint' : 'hints'}. Goed gedaan!` : 'Helemaal zelf gedaan. Knap!'}${fresh ? ` Hierna: ${themeOf(n + 1).name.toLowerCase()}.` : ''}${up ? ` Klaar voor ${NAMES[next]}?` : ''}</p>
          <div class="win-actions">
            <button class="btn primary big" type="button" data-next>${ico('play')}<span>Volgende tuin</span></button>
            <button class="btn big" type="button" data-again>Nog een keer</button>
            <button class="btn big" type="button" data-home>Andere keuze</button>
          </div>
        </div>`;
      const on = (s, f) => $(s, win).addEventListener('click', () => { sfx('click'); f(); });
      on('[data-next]', () => start(level, Math.min(MAX_N, n + 1)));
      on('[data-again]', () => start(level, n));
      on('[data-home]', () => openHome());
      win.hidden = false;
      win.scrollTop = 0;
      win.classList.remove('in'); void win.offsetWidth; win.classList.add('in');
      for (const s of document.querySelectorAll('.screen')) s.inert = true;    // Tab stays in the dialog
      G.flowAt = 0;                                                             // nothing moves under the dialog
      sfx('win');
      buzz('win');
      for (let k = 0; k < stars; k++) later(() => sfx('star', k), 300 + k * 300);
      if (!o.reduced()) {
        const stop = o.confetti($('canvas', win));
        stopConfetti = typeof stop === 'function' ? stop : null;
      }
      $('[data-next]', win).focus({ preventScroll: true });
    }

    // ---- a garden ------------------------------------------------------------------------------------
    // Leaves nothing behind: timers, pictures and confetti.
    function clear() {
      token++;
      cancelAnimationFrame(raf);
      raf = 0;
      finger = null;
      clearTimeout(sayTimer);
      timers.forEach(clearTimeout);
      timers = new Set();
      lower();
      G = null;
      canvas.width = canvas.height = 0;
      play.classList.remove('ready');
      document.title = 'Verborgen Voorwerpen';
    }
    async function start(level, n) {
      clear();
      const mine = token, kept = saved(level), g = makeGarden(level, n), theme = themeOf(n);
      const old = kept && kept.n === n && valid(g, kept.laid) && !state(g, kept.laid).won ? kept : null;
      store.set('water:setup', { level, n: { ...setup().n, [level]: n } });
      const laid = old ? old.laid : g.paths.map(() => []);
      const held = new Set(old ? old.held.filter((k) => int(k, 0, laid.length - 1) !== null && joined(g, k, laid[k])) : []);
      const first = level === LEVELS[0] && n === 1 && !old;
      G = { level, n, g, theme, laid, held, hints: old?.hints ?? 0, past: [], drag: null, lastK: -1, joinedAt: {}, moved: !!old, at: g.paths[0][0], keys: false, ready: false, done: false, hintAt: 0, flowAt: 0, shine: null, dryTold: false, show: first ? { k: 0, at: 0 } : null, art: null };
      play.dataset.theme = theme.id;
      $('.wl-name b').textContent = `Tuin ${n}`;
      $('.wl-name small').textContent = theme.name;
      say(first ? 'Sleep van de kraan naar dezelfde bloem.' : status());
      syncMute();
      buttons();
      o.onOpen(play);
      o.count?.('begonnen', level);
      document.title = 'Waterleiding · Verborgen Voorwerpen';
      music.mood(theme.mood);
      layout();
      sfx('whoosh');
      try {
        const art = await makeArt(Math.round(clamp(cs * Math.min(2, window.devicePixelRatio || 1), 48, 256)));
        if (mine !== token) return;
        G.art = art;
        G.ready = true;
        if (G.show) G.show.at = performance.now();
        layout();
        play.classList.add('ready');
        board.focus({ preventScroll: true });
      } catch (err) {
        console.warn(err);
        if (mine === token) openHome('De tuin kon niet getekend worden. Probeer het nog eens.');
      }
    }

    // ---- choosing -------------------------------------------------------------------------------------
    function showSetup() {
      const s = setup(), level = s.level, n = s.n[level], pr = prog(level), kept = saved(level);
      for (const r of home.querySelectorAll('[name="wl-level"]')) r.checked = r.value === level;
      $('.wl-which b', home).textContent = `Tuin ${n}`;
      $('.wl-which small', home).textContent = themeOf(n).name;
      const stars = pr.stars[n] || 0, mini = $('.wl-which .stars-mini', home);
      mini.innerHTML = starIcons(stars);
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', `${stars} van 3 sterren`);
      $('.wl-prev', home).disabled = n <= 1;
      $('.wl-next', home).disabled = n >= pr.top;
      $('.wl-start span', home).textContent = kept?.n === n ? 'Verder spelen' : 'Start';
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
      const level = $('[name="wl-level"]:checked', home).value;
      store.set('water:setup', { ...setup(), level });
      sfx('tick');
      showSetup();
    });
    function step(by) {
      const s = setup();
      s.n[s.level] = clamp(s.n[s.level] + by, 1, prog(s.level).top);
      store.set('water:setup', s);
      sfx('tick');
      showSetup();
    }
    $('.wl-prev', home).addEventListener('click', () => step(-1));
    $('.wl-next', home).addEventListener('click', () => step(1));
    $('.page-back', home).addEventListener('click', () => { sfx('click'); toMenu(); });
    $('.wl-start', home).addEventListener('click', () => { sfx('click'); const s = setup(); start(s.level, s.n[s.level]); });
    $('.wl-back').addEventListener('click', () => { sfx('click'); openHome(); });
    undoBtn.addEventListener('click', undo);
    emptyBtn.addEventListener('click', empty);
    hintBtn.addEventListener('click', hint);
    function syncMute() {
      const m = o.isMuted();
      mute.querySelector('use').setAttribute('href', m ? '#i-mute' : '#i-sound');
      mute.setAttribute('aria-label', m ? 'Geluid aan' : 'Geluid uit');
      mute.setAttribute('aria-pressed', String(m));
    }
    mute.addEventListener('click', () => { o.toggleMute(); syncMute(); });

    // ---- fingers, mouse ------------------------------------------------------------------------------
    // One finger lays pipe; a second one, or the side of a hand, is left out.
    let finger = null;
    const squareAt = (e, wide) => {
      const r = board.getBoundingClientRect(), n = G.g.n, x = (e.clientX - r.left) / cs, y = (e.clientY - r.top) / cs;
      if (!wide && (x < 0 || y < 0 || x >= n || y >= n)) return -1;
      return clamp(Math.floor(y), 0, n - 1) * n + clamp(Math.floor(x), 0, n - 1);
    };
    board.addEventListener('pointerdown', (e) => {
      if (!ready() || finger !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (G.drag) release();
      if (!ready()) return;
      const i = squareAt(e, false);
      G.keys = false;
      if (i < 0) return;
      G.at = i;
      if (!grab(i)) { draw(); return; }
      finger = e.pointerId;
      try { board.setPointerCapture(finger); } catch { /* gone already */ }
    });
    board.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger || !G?.drag) return;
      const all = e.getCoalescedEvents?.() || [];
      for (const q of all.length ? all : [e]) { const i = squareAt(q, true); if (i !== last(G.drag.path)) follow(i); }
    });
    const up = (e) => { if (e.pointerId !== finger) return; finger = null; release(); };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) board.addEventListener(t, up);
    play.addEventListener('dblclick', (e) => e.preventDefault());

    // ---- keys ----------------------------------------------------------------------------------------
    function tell() {
      const { g, laid } = G, i = G.at, k = endOf(i), j = laid.findIndex((p) => p.includes(i)), nm = (q) => FLOWERS[g.kinds[q]].name;
      const what = k >= 0 ? `${g.paths[k][0] === i ? 'kraan voor' : 'bloem:'} ${nm(k)}${joined(g, k, laid[k]) ? ', heeft water' : ''}` : g.stones.has(i) ? 'steen' : j >= 0 ? `buis van ${nm(j)}` : 'droog';
      voice.textContent = `Rij ${Math.floor(i / g.n) + 1}, vak ${(i % g.n) + 1}: ${what}${G.drag ? ', buis vast' : ''}`;
    }
    // In the capture phase: game.js answers Escape on any page with a trip to the menu.
    window.addEventListener('keydown', (e) => {
      const onPlay = play.classList.contains('active');
      if ((!onPlay && !home.classList.contains('active')) || e.altKey) return;
      const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (onPlay && (e.metaKey || e.ctrlKey) && e.key === 'z') { handled(); undo(); return; }
      if (e.metaKey || e.ctrlKey) return;
      if (e.key === 'Escape') { handled(); sfx('click'); if (onPlay) openHome(); else toMenu(); return; }
      if (!onPlay || !ready() || finger !== null) return;
      if (e.key === 'h' || e.key === 'H') { handled(); if (G.drag) release(); hint(); return; }
      if (document.activeElement !== board) return;
      if (e.key === 'Enter' || e.key === ' ') {
        handled();
        if (e.repeat) return;
        G.keys = true;
        if (G.drag) release(); else grab(G.at);
        if (G) { tell(); draw(); }
        return;
      }
      const dir = { ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0] }[e.key];
      if (!dir) return;
      handled();
      G.keys = true;
      const n = G.g.n, to = clamp(Math.floor(G.at / n) + dir[1], 0, n - 1) * n + clamp((G.at % n) + dir[0], 0, n - 1);
      if (!G.drag || reach(to)) G.at = to; else sfx('clunk');
      if (G.drag && joined(G.g, G.drag.k, G.drag.path)) release();
      if (G) { tell(); draw(); }
    }, true);

    return { openHome, clear, start };
  }

  return {
    // { resume: true }: straight back to the garden, for the "Ga verder" card.
    open({ resume = false } = {}) {
      built ||= build();
      const l = resume ? latest() : null;
      if (l) built.start(l.level, l.n); else built.openHome();
    },
    resume() { const l = latest(); return l ? `${NAMES[l.level]}, tuin ${l.n}` : ''; },
    resumeAt: () => latest()?.when || 0,
    close: () => built?.clear(),
    best,
  };
}
