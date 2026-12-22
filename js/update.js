// Brings a new version to players who already have the game open.
//
// A home-screen game is hardly ever closed: switching back to it only wakes the old page. So the
// page looks for a newer version itself, and reloads when that costs the player nothing: on the
// menu. During a round, a puzzle or a dialog it waits until they are back there.
//
// The deploy (.github/workflows/pages.yml) stamps the commit into <meta name="version"> and into
// version.json. The meta tag says what THIS page is, the file what is online now. Unstamped
// ("dev", a local copy) means: do nothing.

const EVERY = 15 * 60e3;      // while playing on
const MIN_GAP = 60e3;         // never more often than this
const RETRY = 30 * 60e3;      // the reload brought the old page again (slow network): later once more

const mine = document.querySelector('meta[name="version"]')?.content || 'dev';
const menu = document.querySelector('#menu');
let newer = '';               // the version that is waiting
let last = 0;

const read = () => { try { return JSON.parse(sessionStorage.getItem('vv:update')) || {}; } catch { return {}; } };
// False when it cannot be stored: without this memory a stale page could reload forever.
function remember(v) {
  try { sessionStorage.setItem('vv:update', JSON.stringify({ v, at: Date.now() })); return true; } catch { return false; }
}

const shown = (n) => n.getClientRects().length > 0;
function safe() {
  return menu?.classList.contains('active')
    && !document.fullscreenElement            // a reload would throw the player out of it
    && ![...document.querySelectorAll('[role="dialog"], dialog[open]')].some(shown);
}

function apply() {
  if (!newer || !safe()) return;
  const was = read();
  if (was.v === newer && Date.now() - was.at < RETRY) return;
  if (!remember(newer)) return;
  // ?scene=… would start that room again instead of the menu.
  const u = new URL(location.href);
  u.searchParams.delete('scene');
  history.replaceState(history.state, '', u);
  location.reload();
}

async function check() {
  if (document.hidden || navigator.onLine === false) return;
  if (!newer && Date.now() - last >= MIN_GAP) {
    last = Date.now();
    try {
      const r = await fetch(new URL('../version.json', import.meta.url), { cache: 'no-store' });
      const v = r.ok ? (await r.json()).version : '';
      if (typeof v === 'string' && v && v !== mine) newer = v;
    } catch { /* offline: next time */ }
  }
  apply();
}

if (mine !== 'dev' && menu) {
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', (e) => { if (e.persisted) check(); });
  document.addEventListener('fullscreenchange', () => apply());
  // Back on the menu; a moment later, so the screen change is over.
  new MutationObserver(() => { if (menu.classList.contains('active')) setTimeout(check, 600); })
    .observe(menu, { attributes: true, attributeFilter: ['class'] });
  setInterval(check, EVERY);
  setTimeout(check, 5000);     // the page itself may have come from the cache
}
