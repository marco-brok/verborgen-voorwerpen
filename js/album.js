// The album: the fourth tab of the menu (js/menutabs.js). A list of the rooms with how much of each you
// found, a page per room with its objects, and the medals. Also the "medaille verdiend" toast.
// What is collected lives in js/medals.js.
//
// Speed: 200 little drawings are not free on a phone, so only the room you open is drawn.

import { MEDALS } from './medals.js';

const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
// A medal of a puzzle may name an icon that is not there, or bring its own drawing.
const medalIco = (m) => (/^\s*<svg/.test(m.icon) ? m.icon.replace('<svg', '<svg class="ico" aria-hidden="true"') : ico(document.getElementById(`i-${m.icon}`) ? m.icon : 'star'));
export const svgUri = (viewBox, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}">${body}</svg>`);

export function createAlbum({ before, progress, sceneIds, loadScene, still, pipArt, sfx, onOpen }) {
  const screen = document.createElement('section');
  screen.id = 'album';
  screen.className = 'screen page';
  screen.setAttribute('aria-label', 'Album');
  screen.innerHTML = `
    <div class="menu-inner">
      <div id="album-top">
        <header class="tab-head"><button class="who-btn" type="button" data-who aria-haspopup="dialog" hidden></button><h1 id="album-title" tabindex="-1">Album</h1>
          <button class="gear" type="button" data-sheet="sheet-settings" aria-haspopup="dialog" aria-label="Instellingen"><svg aria-hidden="true"><use href="#i-gear"/></svg></button></header>
        <div class="seg part-tabs album-tabs" role="radiogroup" aria-label="Wat wil je zien?">
          <label><input type="radio" name="album-tab" value="rooms" checked><span>Kamers</span></label>
          <label><input type="radio" name="album-tab" value="medals"><span>Medailles</span></label>
        </div>
        <p class="album-sub" id="album-sub"></p>
        <ul class="album-list" id="album-rooms"></ul>
        <ul class="medals" id="album-medals" hidden></ul>
      </div>
      <div id="album-room" hidden>
        <header class="page-head">
          <button class="page-back" type="button" aria-label="Terug naar het album">${ico('back')}</button>
          <div class="page-heading"><h1 tabindex="-1"></h1><p class="page-sub"></p></div>
        </header>
        <ul class="items"></ul>
      </div>
    </div>`;
  before.before(screen);
  const $ = (s) => screen.querySelector(s);
  const list = $('#album-rooms'), medals = $('#album-medals'), top = $('#album-top'), room = $('#album-room');
  let tab = 'rooms';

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

  let inRoom = null, listY = 0;
  function openRoom(scene) {
    listY = screen.scrollTop;
    inRoom = scene;
    paintRoom();
    top.hidden = true;
    room.hidden = false;
    screen.scrollTop = 0;
    $('#album-room h1').focus({ preventScroll: true });
  }
  function closeRoom() {
    const id = inRoom.id;
    inRoom = null;
    room.hidden = true;
    top.hidden = false;
    $('#album-room .items').innerHTML = '';
    screen.scrollTop = listY;
    rows.get(id)?.focus({ preventScroll: true });
  }
  function paintRoom() {
    const scene = inRoom, have = new Set(progress.found(scene.id)), c = progress.count(scene);
    const pip = !scene.secret ? '' : progress.pipIn(scene.id) ? ' · Pip gevonden' : ' · Pip nog zoek';
    $('#album-room h1').textContent = scene.title || scene.id;
    $('#album-room .page-sub').textContent = `${c.found} van ${c.total} gevonden${pip}`;
    const items = $('#album-room .items'), fr = framesOf(scene);
    items.innerHTML = scene.objects.map((o) => (have.has(o.id)
      ? `<li class="item"><span class="art"></span><span class="item-name">${esc(o.name)}</span></li>`
      : '<li class="item todo"><span class="art"><b aria-hidden="true">?</b></span><span class="item-name"><span class="sr">Nog niet gevonden</span></span></li>')).join('');
    scene.objects.forEach((o, i) => {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      const defs = scene.defs && /url\(|href=/.test(o.svg) ? `<defs>${scene.defs}</defs>` : '';
      img.src = svgUri(fr.get(o.id), defs + o.svg);
      items.children[i].querySelector('.art').prepend(img);
    });
  }

  // ---- the list of rooms -----------------------------------------------------------------------
  const rows = new Map();       // scene id → its button
  let scenes = null;
  async function loadRooms() {
    scenes = [];
    scenes = (await Promise.all(sceneIds.map((id) => loadScene(id).catch(() => null)))).filter(Boolean);
    const pipUri = svgUri('-42 -36 84 72', pipArt());
    for (const s of scenes) {
      const li = document.createElement('li');
      li.innerHTML = `<button class="album-row" type="button">
        <span class="row-pic"></span>
        <span class="row-body"><span class="row-name">${esc(s.title || s.id)}</span><span class="row-line"><span class="row-bar" aria-hidden="true"><i></i></span><span class="row-count"></span></span></span>
        ${s.secret ? `<span class="row-pip"><img alt="" src="${pipUri}"><span class="sr"></span></span>` : ''}
      </button>`;
      const b = li.firstElementChild;
      b.style.setProperty('--accent-card', s.thumbColor || '#e07a3f');
      b.querySelector('.row-pic').append(still(s));
      b.addEventListener('click', () => { sfx('click'); openRoom(s); });
      list.append(li);
      rows.set(s.id, b);
    }
    fill();
  }
  function fillRows() {
    for (const s of scenes) {
      const b = rows.get(s.id), c = progress.count(s), pip = progress.pipIn(s.id);
      if (!b) continue;
      b.querySelector('.row-count').textContent = `${c.found}/${c.total}`;
      b.querySelector('.row-bar i').style.width = `${c.total ? c.found / c.total * 100 : 0}%`;
      b.classList.toggle('full', c.found === c.total);
      b.querySelector('.row-pip')?.classList.toggle('yes', pip);
      const say = b.querySelector('.row-pip .sr');
      if (say) say.textContent = pip ? 'Pip gevonden' : 'Pip nog niet gevonden';
    }
  }

  function fillMedals() {
    const have = progress.earned();
    medals.innerHTML = MEDALS.map((m) => {
      const on = !!have[m.id];
      return `<li class="medal${on ? ' on' : ''}"><span class="medal-disc">${on ? medalIco(m) : ico('lock')}</span>
        <div><h3>${esc(m.name)}</h3><p>${esc(m.how)}</p><span class="medal-state">${on ? 'Verdiend' : 'Nog te verdienen'}</span></div></li>`;
    }).join('');
  }

  function fill() {
    const t = progress.totals();   // counts loaded rooms only
    $('#album-sub').textContent = tab === 'medals' ? `${t.medals} van ${t.medalTotal} medailles verdiend` : t.total ? `${t.found} van ${t.total} voorwerpen gevonden` : '\u00a0';
    list.hidden = tab !== 'rooms';
    medals.hidden = tab !== 'medals';
    fillRows();
    fillMedals();
  }

  screen.querySelector('.album-tabs').addEventListener('change', (e) => { sfx('tick'); tab = e.target.value; fill(); screen.scrollTop = 0; });
  $('.page-back').addEventListener('click', () => { sfx('click'); closeRoom(); });
  // Before game.js, where Escape on a page means: to the menu.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !inRoom || screen.inert || !screen.classList.contains('active')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeRoom();
  }, true);

  return {
    screen,
    // Opening it again leaves it as you left it: the half, the room, how far you scrolled.
    open({ focus = true } = {}) {
      if (!scenes) loadRooms();
      if (inRoom) paintRoom();
      fill();
      onOpen(screen);
      if (focus) $('#album-title').focus({ preventScroll: true });
    },
    // To the list, if a room is open.
    home() { if (!inRoom) return false; closeRoom(); return true; },
    // Something changed (a medal, or a puzzle that brought its own): only matters while it is open.
    refresh() { if (screen.classList.contains('active')) fill(); },
  };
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
