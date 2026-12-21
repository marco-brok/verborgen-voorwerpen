// Registers the offline service worker (sw.js at the site root). Never throws: offline
// support is a bonus, and a refused registration must not cost the player the game.
//
// Paths are relative — resolved against THIS module, which sits one level below the root —
// because the game is served from a GitHub Pages subpath: '/sw.js' would be the wrong site.
// That is the same as register('./sw.js', { scope: './' }) from index.html, but it stays
// right if a page in a subfolder ever loads this module.
//
// Skipped:
//   - without the API, outside http(s), or outside a secure context (the browser would
//     refuse anyway);
//   - inside an iframe (embeds/previews; registration is often refused there and a worker
//     would outlive the embed);
//   - on localhost unless the URL carries ?sw=1, so development never fights a cache.
//     Without ?sw=1 a worker left over from an earlier ?sw=1 session is unregistered, so
//     plain localhost always means "straight from disk".

function inIframe() {
  try { return window.self !== window.top; } catch { return true; }
}

async function register() {
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(location.protocol) || !window.isSecureContext) return;
  if (inIframe()) return;

  const local = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(location.hostname)
    || location.hostname.endsWith('.localhost');
  const forced = new URLSearchParams(location.search).get('sw') === '1';

  if (local && !forced) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    return;
  }

  // updateViaCache 'none': the browser checks sw.js itself against the network on every
  // update check, never against the HTTP cache (GitHub Pages sends max-age=600).
  await navigator.serviceWorker.register(new URL('../sw.js', import.meta.url).href, {
    scope: new URL('../', import.meta.url).href,
    updateViaCache: 'none',
  });
}

// After load, so the precache crawl never competes with the game's own first requests.
function start() {
  register().catch((err) => console.warn('[sw] registration skipped:', err?.message || err));
}
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, { once: true });
