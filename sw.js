/* Verborgen Voorwerpen — service worker: offline play without ever pinning an old version.
 *
 * Strategy: NETWORK-FIRST for every same-origin GET.
 *   The #1 failure of a service worker is a player stuck on last month's build. So the
 *   network always wins when it answers: we fetch, store the fresh copy, and hand it over.
 *   Only when the network fails (offline) — or is slower than NETWORK_TIMEOUT_MS and we
 *   already hold a copy — do we answer from the cache. A new deploy is therefore picked up
 *   on the next online load, with no version bump needed.
 *
 * Precache: on install we CRAWL the site instead of keeping a hand-written file list
 *   (a list silently goes stale the day someone adds a module). Starting from index.html
 *   and the manifest we follow <script src>, <link href>, static `import … from './x.js'`,
 *   literal `import('./x.js')`, CSS url()/@import and manifest icons — and, because the
 *   engine loads scenes with a TEMPLATE dynamic import (`./scenes/${id}.js`) no regex can
 *   follow, we read the SCENES array out of js/scenes/index.js and add every scene file.
 *   So after the FIRST online visit every room plays offline, even ones never opened.
 *   Anything the crawl misses is still cached the first time the page fetches it, by the
 *   network-first handler below.
 *
 * Every path is relative to this file (registration.scope), because the game lives under
 * a GitHub Pages SUBPATH (/verborgen-voorwerpen/) — a leading slash would point at the
 * wrong site.
 */

// Bump only when the CACHE LAYOUT changes (not per deploy: network-first already serves
// fresh files). activate deletes every cache with our prefix that is not this one.
const VERSION = 'v1';
const PREFIX = 'verborgen-voorwerpen-';
const CACHE = `${PREFIX}${VERSION}`;

// How long a request may hang before we answer from cache instead. Only applies when a
// cached copy exists; with nothing cached we keep waiting for the network.
const NETWORK_TIMEOUT_MS = 3000;

// Crawl roots. Everything else is discovered from these.
const SEEDS = ['./', 'index.html', 'manifest.webmanifest', 'js/scenes/index.js'];
// A crawl is bounded so a pathological reference loop can never stall install.
const MAX_FILES = 300;

const SCOPE = new URL(self.registration.scope);

// ---------------------------------------------------------------- helpers

/** Same origin and inside our scope — the only URLs we ever cache. */
function inScope(url) {
  return url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname);
}

/** A response worth storing: a complete, same-origin 200 (no opaque, no partial). */
function cacheable(res) {
  return res && res.ok && res.status === 200 && res.type === 'basic';
}

/** Cache key: navigations are stored without their query (?scene=…, ?sw=1 are app
 *  state, not different documents), so any deep link has an offline fallback. */
function keyFor(request) {
  if (request.mode !== 'navigate') return request;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  return url.href;
}

/** Relative references a file makes to other files. Deliberately permissive: a bogus
 *  match costs one failed fetch during install and is ignored. */
function referencesIn(text, type) {
  const refs = new Set();
  const add = (re) => { for (const m of text.matchAll(re)) refs.add(m[1]); };
  if (type.includes('html')) {
    add(/<(?:script|img|source|audio|video)\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi);
    add(/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi);
    // Inline module scripts may import too.
    add(/\bfrom\s*["']([^"']+)["']/g);
  }
  if (type.includes('javascript')) {
    add(/\bimport\s*["']([^"']+)["']/g);                 // import './x.js'
    add(/\bfrom\s*["']([^"']+)["']/g);                   // import … from './x.js' / export … from
    add(/\bimport\s*\(\s*["']([^"'`$]+)["']\s*\)/g);     // import('./x.js') — literal only
    add(/new\s+URL\(\s*["']([^"']+)["']\s*,\s*import\.meta\.url/g);
  }
  if (type.includes('css')) {
    add(/url\(\s*["']?([^"')]+)["']?\s*\)/gi);
    add(/@import\s+["']([^"']+)["']/gi);
  }
  if (type.includes('manifest') || type.includes('json')) {
    try {
      const m = JSON.parse(text);
      for (const icon of m.icons || []) if (icon.src) refs.add(icon.src);
      for (const s of m.screenshots || []) if (s.src) refs.add(s.src);
      if (m.start_url) refs.add(m.start_url);
    } catch { /* not JSON — nothing to follow */ }
  }
  // Scene registry: `export const SCENES = ['keuken', …]` → scenes/<id>.js next to it.
  const scenes = text.match(/\bSCENES\s*=\s*\[([^\]]*)\]/);
  if (scenes && type.includes('javascript')) {
    for (const m of scenes[1].matchAll(/["']([a-z0-9_-]+)["']/gi)) refs.add(`./${m[1]}.js`);
  }
  return [...refs].filter((r) => !/^(?:data:|blob:|javascript:|mailto:|#)/i.test(r));
}

function typeOf(url, res) {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const path = url.pathname;
  if (path.endsWith('.webmanifest')) return 'manifest';
  if (path.endsWith('.js') || path.endsWith('.mjs')) return 'javascript';
  if (path.endsWith('.css')) return 'css';
  if (path.endsWith('/') || path.endsWith('.html')) return 'html';
  return ct;
}

/** Crawl from SEEDS, storing each file. One failure never stops the rest. */
async function precache() {
  const cache = await caches.open(CACHE);
  const seen = new Set();
  const queue = SEEDS.map((p) => new URL(p, SCOPE));
  const failed = [];
  let stored = 0;

  async function visit(url) {
    try {
      // cache: 'reload' bypasses the HTTP cache so we never precache a stale copy.
      const res = await fetch(url.href, { cache: 'reload', credentials: 'same-origin' });
      if (!cacheable(res)) throw new Error(`HTTP ${res.status}`);
      const type = typeOf(url, res);
      const parse = /html|javascript|css|manifest|json/.test(type);
      const text = parse ? await res.clone().text() : null;
      await cache.put(url.href, res);
      stored++;
      if (text) {
        for (const ref of referencesIn(text, type)) {
          let next;
          try { next = new URL(ref, url); } catch { continue; }
          next.hash = '';
          next.search = '';
          if (inScope(next)) queue.push(next);
        }
      }
    } catch (err) {
      failed.push(`${url.pathname}: ${err.message || err}`);
    }
  }

  // Breadth-first, a few requests at a time (polite to a phone on a weak connection).
  while (queue.length) {
    const batch = [];
    while (queue.length && batch.length < 6) {
      const url = queue.shift();
      if (url.href.endsWith('/sw.js') || seen.has(url.href)) continue;
      if (seen.size >= MAX_FILES) { queue.length = 0; break; }
      seen.add(url.href);
      batch.push(visit(url));
    }
    await Promise.all(batch);
  }
  if (failed.length) console.warn(`[sw] precache: ${failed.length} file(s) skipped`, failed);
  return { stored, failed };
}

// --------------------------------------------------------------- lifecycle

self.addEventListener('install', (event) => {
  // precache() never rejects for a single bad file; skipWaiting so the newest worker
  // takes over immediately (safe: network-first means it serves nothing stale).
  event.waitUntil(precache().catch((err) => console.warn('[sw] precache failed', err))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((n) => n.startsWith(PREFIX) && n !== CACHE)
      .map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

// Lets a page (or a test) ask whether the offline copy is complete.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'sw-status') {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      const keys = await cache.keys();
      event.source?.postMessage({ type: 'sw-status', cache: CACHE, files: keys.length });
    })());
  }
});

// ------------------------------------------------------------------- fetch

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!inScope(url)) return;              // cross-origin or outside the game: browser default
  if (request.headers.has('range')) return; // partial content cannot be cached whole
  if (url.pathname === SCOPE.pathname + 'version.json') return; // js/update.js wants the truth or nothing
  event.respondWith(networkFirst(event));
});

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  const key = keyFor(request);
  let hit = await cache.match(key) || await cache.match(request, { ignoreSearch: true });
  if (!hit && request.mode === 'navigate' && new URL(request.url).pathname.lastIndexOf('/') === SCOPE.pathname.length - 1) {
    // A page in the game's own folder falls back to the game shell. Deeper paths do not:
    // the shell's relative asset URLs would resolve against the wrong folder there.
    hit = await cache.match(new URL('index.html', SCOPE).href)
      || await cache.match(SCOPE.href);
  }
  return hit;
}

async function networkFirst(event) {
  const { request } = event;

  // no-cache: ask the server whether the browser's own copy is still right. GitHub Pages lets it
  // keep files for 10 minutes, which gave old files (or a mix) right after a deploy.
  const network = fetch(request, { cache: 'no-cache' }).then((res) => {
    // "Not changed" is an answer for the browser, not for the page: that would be an empty file.
    if (res.status === 304) throw new Error('304');
    return res;
  }).catch(() => (navigator.onLine === false ? Promise.reject(new TypeError('offline'))
    // Once more, asking for the whole file and with nothing from the page's own request.
    : fetch(request.url, { cache: 'reload', credentials: 'same-origin' }))).then(async (res) => {
    if (cacheable(res)) {
      const copy = res.clone();
      // Store in the background; the page should not wait on disk.
      event.waitUntil(caches.open(CACHE).then((c) => c.put(keyFor(request), copy)).catch(() => {}));
    }
    return res;
  });
  // Keep the worker alive until the network settles, so a slow answer that lost the race
  // against the timeout still refreshes the cache for next time.
  event.waitUntil(network.then(() => {}, () => {}));

  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(resolve, NETWORK_TIMEOUT_MS, 'timeout'); });

  try {
    const winner = await Promise.race([network, timeout]);
    // The server is in trouble (429, 5xx): the copy we have is better than an error page.
    if (winner !== 'timeout') return (winner.status === 429 || winner.status >= 500) ? (await fromCache(request)) || winner : winner;
    // Slow network: answer from cache if we can, otherwise keep waiting for it.
    return (await fromCache(request)) || await network;
  } catch (err) {
    // Network error (offline, DNS, aborted): the cache is the answer.
    const hit = await fromCache(request);
    if (hit) return hit;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
