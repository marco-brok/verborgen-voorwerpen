// "Zet het spel op je startscherm": a small card on the menu, shown ONCE, to players in a browser.
//
//   Android (Chrome, Samsung Internet, Edge): the browser fires beforeinstallprompt when the game
//     can be installed and is not yet. We keep that event; the button then opens the real dialog.
//   iPhone / iPad: no such event, so the card explains the two taps. A home-screen app there has
//     its own storage, apart from the browser: progress made so far does not come along. That is
//     why the card comes at the start, and says so to someone who has already played.
//   Anywhere else (desktop, inside another app, already on the home screen): nothing.
//
// Later on, any [data-install] button in the menu opens the card again; it is hidden where
// installing is impossible.

const KEY = 'vv:install';
const DELAY = 2500;

const $ = (s) => document.querySelector(s);
const menu = $('#menu');
const ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
// Browsers inside apps have no "Zet op beginscherm".
const inApp = /FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|musical_ly|Pinterest|LinkedInApp|GSA\//.test(ua);
const installed = () => navigator.standalone === true
  || (!document.fullscreenElement && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
const framed = (() => { try { return window.self !== window.top; } catch { return true; } })();

const get = (k) => { try { return localStorage.getItem(k); } catch { return 'blocked'; } };   // cannot remember → never show
const seen = () => get(KEY) != null;
const played = () => { try { return ['vv:rounds', 'vv:story', 'vv:medals'].some((k) => (get(k) || '').length > 4); } catch { return false; } };

let offer = null;      // Android's beforeinstallprompt event
let card = null;
let timer = 0;

const possible = () => !framed && !installed() && (!!offer || (ios && !inApp));
function sync() { for (const b of document.querySelectorAll('[data-install]')) b.hidden = !possible(); }

const SHARE = '<svg class="ins-ico" viewBox="0 0 24 24" role="img" aria-label="Deel"><path d="M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS = '<svg class="ins-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

function close() {
  if (!card) return;
  const c = card, hadFocus = c.contains(document.activeElement);
  card = null;
  c.remove();
  if (hadFocus) $('[role="tab"][aria-selected="true"], #menu button:not([hidden])')?.focus({ preventScroll: true });
}

function show() {
  if (card || !possible()) return;
  try { localStorage.setItem(KEY, String(Date.now())); } catch { return; }
  card = document.createElement('div');
  card.className = 'install';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'ins-title');
  card.innerHTML = `<img src="icons/icon.svg" alt="" width="48" height="48">
    <div class="ins-text"><h2 id="ins-title">Zet op je startscherm</h2>
    <p>Volledig scherm, ook zonder internet.</p></div>
    ${offer ? '' : `<div class="ins-how" id="ins-how" hidden><ol><li>Tik op ${SHARE} <b>Deel</b></li><li>Kies ${PLUS} <b>Zet op beginscherm</b></li></ol>
      <p class="ins-note">Zie je Deel niet? Tik dan eerst op <b>•••</b>.${played() ? ' Je begint daar met een nieuw spel: je sterren blijven hier in de browser.' : ''}</p></div>`}
    <div class="ins-actions">${offer ? '<button class="btn ghost" type="button" data-no>Niet nu</button><button class="btn dark" type="button" data-yes>Toevoegen</button>' : '<button class="btn ghost" type="button" data-no>Niet nu</button><button class="btn dark" type="button" data-how aria-expanded="false" aria-controls="ins-how">Hoe werkt dat?</button>'}</div>`;
  // Above the tab bar, when it is at the bottom of the screen.
  const bar = $('#menu [role="tablist"], [role="tablist"].tabbar')?.getBoundingClientRect();
  if (bar && bar.height && bar.height < 120 && bar.bottom > innerHeight - 40) card.style.setProperty('--ins-bottom', `${Math.round(innerHeight - bar.top)}px`);
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  card.querySelector('[data-no]').addEventListener('click', close);
  // The steps only when asked for: the card stays small and off the menu's main button.
  card.querySelector('[data-how]')?.addEventListener('click', (e) => {
    card.querySelector('.ins-how').hidden = false;
    card.querySelector('[data-no]').textContent = 'Oké';
    card.querySelector('[data-no]').focus({ preventScroll: true });
    e.currentTarget.remove();
  });
  card.querySelector('[data-yes]')?.addEventListener('click', async () => {
    const o = offer;
    offer = null;           // it can be used only once
    close();
    try { await o.prompt(); } catch { /* the browser said no */ }
    sync();
  });
  document.body.append(card);
}

// The first quiet moment on the menu.
function soon() {
  clearTimeout(timer);
  if (card || seen() || !possible()) return;
  timer = setTimeout(() => {
    const dialogs = [...document.querySelectorAll('[role="dialog"], dialog[open]')].some((n) => n.getClientRects().length);
    if (!seen() && !document.hidden && menu.classList.contains('active') && !document.querySelector('#tab-vandaag[aria-selected="false"]') && !dialogs) show();
  }, DELAY);
}

if (menu && !framed) {
  window.addEventListener('beforeinstallprompt', (e) => {
    if (!matchMedia('(pointer: coarse)').matches) return;      // a desktop keeps its own button in the address bar
    e.preventDefault();
    offer = e;
    sync();
    soon();
  });
  window.addEventListener('appinstalled', () => { offer = null; close(); sync(); });
  // Starting a game puts the card away; coming back gives the first chance to one not shown yet.
  new MutationObserver(() => { if (menu.classList.contains('active')) soon(); else { clearTimeout(timer); close(); } })
    .observe(menu, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-install]')) setTimeout(show, 50); });
  document.querySelector('#tab-vandaag')?.addEventListener('click', soon);   // back from another tab
  sync();
  soon();
}
