// The album screen (found objects per room + medals), which is the fourth tab of the menu
// (js/menutabs.js), and the "medaille verdiend" toast. What is collected lives in js/medals.js.
//
// Speed: 200 little drawings are not free on a phone. All rooms are laid out at once as empty
// cells of a fixed shape, and a room's drawings are only made when it nears the screen.

import { MEDALS } from './medals.js';

const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
// A medal of a puzzle may name an icon that is not there, or bring its own drawing.
const medalIco = (m) => (/^\s*<svg/.test(m.icon) ? m.icon.replace('<svg', '<svg class="ico" aria-hidden="true"') : ico(document.getElementById(`i-${m.icon}`) ? m.icon : 'star'));
export const svgUri = (viewBox, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}">${body}</svg>`);

export function createAlbum({ before, progress, sceneIds, loadScene, pipArt, sfx, onClose, onOpen }) {
  const screen = document.createElement('section');
  screen.id = 'album';
  screen.className = 'screen page';
  screen.setAttribute('aria-labelledby', 'album-title');
  screen.innerHTML = `
    <div class="menu-inner page-inner">
      <header class="page-head">
        <button class="page-back" type="button" aria-label="Terug naar menu">${ico('back')}</button>
        <div class="page-heading">
          <h1 id="album-title" tabindex="-1">Album</h1>
          <p class="page-sub" id="album-sub"></p>
        </div>
      </header>
      <div class="seg album-tabs" role="radiogroup" aria-label="Wat wil je zien?">
        <label><input type="radio" name="album-tab" value="rooms" checked><span>Kamers</span></label>
        <label><input type="radio" name="album-tab" value="medals"><span>Medailles</span></label>
      </div>
      <div id="album-rooms"></div>
      <ul class="medals" id="album-medals" hidden></ul>
    </div>`;
  before.before(screen);
  const $ = (s) => screen.querySelector(s);
  const rooms = $('#album-rooms'), medals = $('#album-medals');
  let token = 0;
  let shown = '';               // what the rooms were last drawn from

  // ---- one room -----------------------------------------------------------------------------
  // Each drawing is its own <img> document, like the menu thumbnails, so ids inside it can
  // neither clash nor dangle. Its frame is measured once: objects are drawn around (0,0) but
  // differ a lot in size.
  const frames = new Map();     // sceneId → Map(objectId → viewBox)
  function framesOf(scene) {
    if (frames.has(scene.id)) return frames.get(scene.id);
    const probe = document.createElementNS(NS, 'svg');
    probe.setAttribute('class', 'probe');
    probe.setAttribute('aria-hidden', 'true');
    probe.innerHTML = scene.objects.map((o) => `<g>${o.svg}</g>`).join('');
    document.body.append(probe);
    const out = new Map();
    scene.objects.forEach((o, i) => {
      let b = { x: -50, y: -50, width: 100, height: 100 };
      try { const m = probe.children[i].getBBox(); if (m.width && m.height) b = m; } catch { /* keep the default */ }
      const side = Math.max(b.width, b.height) * 1.12 + 6;   // the box leaves out stroke widths
      out.set(o.id, [b.x + b.width / 2 - side / 2, b.y + b.height / 2 - side / 2, side, side].map((n) => +n.toFixed(1)).join(' '));
    });
    probe.remove();
    frames.set(scene.id, out);
    return out;
  }

  function draw(sec, scene) {
    const fr = framesOf(scene);
    scene.objects.forEach((o, i) => {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      const defs = scene.defs && /url\(|href=/.test(o.svg) ? `<defs>${scene.defs}</defs>` : '';
      img.src = svgUri(fr.get(o.id), defs + o.svg);
      sec.querySelectorAll('.item .art')[i]?.prepend(img);
    });
  }

  function roomHtml(scene) {
    const have = new Set(progress.found(scene.id));
    const c = progress.count(scene);
    const pip = !scene.secret ? '' : progress.pipIn(scene.id)
      ? `<span class="room-pip yes"><img alt="" src="${svgUri('-42 -36 84 72', pipArt())}">Pip gevonden</span>`
      : '<span class="room-pip">Pip nog niet gevonden</span>';
    return `
      <header class="room-head">
        <h2>${esc(scene.title || scene.id)}</h2>
        <span class="room-count${c.found === c.total ? ' full' : ''}">${c.found === c.total ? ico('check') : ''}${c.found}/${c.total}</span>
        ${pip}
      </header>
      <ul class="items">${scene.objects.map((o) => (have.has(o.id)
        ? `<li class="item"><span class="art"></span><span class="item-name">${esc(o.name)}</span></li>`
        : '<li class="item todo"><span class="art"><b aria-hidden="true">?</b></span><span class="item-name"><span class="sr">Nog niet gevonden</span></span></li>')).join('')}</ul>`;
  }

  let io = null;
  async function renderRooms() {
    const mine = ++token;
    io?.disconnect();
    const loaded = (await Promise.all(sceneIds.map((id) => loadScene(id).catch(() => null)))).filter(Boolean);
    if (mine !== token) return;
    const y = screen.scrollTop;
    rooms.innerHTML = '';
    const pairs = new Map();
    for (const s of loaded) {
      const sec = document.createElement('section');
      sec.className = 'room';
      sec.dataset.scene = s.id;
      sec.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
      sec.innerHTML = roomHtml(s);
      rooms.append(sec);
      pairs.set(sec, s);
    }
    io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); draw(e.target, pairs.get(e.target)); }
    }, { root: screen, rootMargin: '300px 0px' });
    for (const sec of pairs.keys()) io.observe(sec);
    screen.scrollTop = y;
    $('#album-sub').textContent = sub();     // the totals count loaded rooms only
  }

  function renderMedals() {
    const have = progress.earned();
    medals.innerHTML = MEDALS.map((m) => {
      const on = !!have[m.id];
      return `<li class="medal${on ? ' on' : ''}"><span class="medal-disc">${on ? medalIco(m) : ico('lock')}</span>
        <div><h3>${esc(m.name)}</h3><p>${esc(m.how)}</p><span class="medal-state">${on ? 'Verdiend' : 'Nog te verdienen'}</span></div></li>`;
    }).join('');
  }

  function setTab(tab) {
    for (const r of screen.querySelectorAll('[name="album-tab"]')) r.checked = r.value === tab;
    rooms.hidden = tab !== 'rooms';
    medals.hidden = tab !== 'medals';
  }

  const sub = () => {
    const t = progress.totals();
    if (!t.total) return '\u00a0';
    return `${t.found} van ${t.total} voorwerpen · ${t.medals} van ${t.medalTotal} medailles`;
  };

  screen.querySelector('.album-tabs').addEventListener('change', (e) => { sfx('tick'); setTab(e.target.value); screen.scrollTop = 0; });
  $('.page-back').addEventListener('click', () => { sfx('click'); onClose(); });

  // Opening it again leaves it as you left it (rooms or medals, and how far you scrolled); the rooms
  // are only drawn again when something was found since.
  function open({ focus = true } = {}) {
    fill();
    const now = JSON.stringify(sceneIds.map((id) => [progress.found(id), progress.pipIn(id)]));
    if (now !== shown) { shown = now; renderRooms(); }
    onOpen(screen);
    if (focus) $('#album-title').focus({ preventScroll: true });
  }
  function fill() {
    $('#album-sub').textContent = sub();
    renderMedals();
  }
  // Something changed (a medal, or a puzzle that brought its own): only matters while it is open.
  function refresh() { if (screen.classList.contains('active')) fill(); }

  return { screen, open, refresh };
}

// ---- medal toast ---------------------------------------------------------------------------------
// Slides in at the top of any screen, one medal at a time.
export function createMedalToast({ sfx }) {
  const node = document.createElement('div');
  node.className = 'medal-toast';
  node.setAttribute('role', 'status');
  node.setAttribute('aria-live', 'polite');
  document.querySelector('#app').append(node);
  const queue = [];
  let busy = false;
  function next() {
    const m = queue.shift();
    busy = !!m;
    if (!m) return;
    node.innerHTML = `<span class="medal-disc">${medalIco(m)}</span><span><small>Medaille verdiend</small><b>${esc(m.name)}</b></span>`;
    node.classList.add('show');
    sfx('star', 2);
    setTimeout(() => { node.classList.remove('show'); setTimeout(next, 350); }, 2600);
  }
  // Slightly late, so it does not talk through what earned it (the find, Pip's own toast).
  return (m) => { queue.push(m); if (!busy) { busy = true; setTimeout(next, 900); } };
}
