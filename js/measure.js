// Counts what is played (Umami, on a server of our own), and nothing about who plays. No DOM.
//
// We do not load Umami's script. It would send the address of the page, and a link of "Verstop het zelf" has a name in
// it. What leaves the device is exactly what body() makes: which game, begun or finished, on which level, in which room.
// Never the name, picture or number of a player, never a link, a score or a time.
//
// It is a bonus: no internet, or a server that is away, costs nobody anything. What cannot be sent is forgotten.
//
// Storage: vv:tellen (of the device) = false when it was switched off in the settings; vv:geteld (sessionStorage) = this visit.

export const SERVER = 'https://artichoke-swan.pikapod.net/api/send';
export const WEBSITE = '90b0c1c5-d2c0-42a5-a50a-6a45ba706159';
export const HOST = 'marco-brok.github.io';                    // only there: not on a laptop, not in a check
export const PAGE = '/verborgen-voorwerpen/';                  // always this, whatever is in the address bar
export const NAME_MAX = 50;                                    // as long as a name can be in Umami
const OFF = 'vv:tellen', VISIT = 'vv:geteld';
const STEPS = ['makkelijk', 'normaal', 'moeilijk'];            // for games that number their levels

const clean = (s) => String(s).replace(/\u00AD/g, '').trim();

// `what`: { game, step: 'begonnen' | 'klaar', data }, or nothing for a visit.
export function body(what) {
  const payload = { website: WEBSITE, hostname: HOST, url: PAGE };
  if (what) {
    payload.name = `${clean(what.game).slice(0, NAME_MAX - 9)} ${what.step}`;
    const data = Object.entries(what.data || {}).filter(([, v]) => v !== undefined && v !== null && v !== '');
    if (data.length) payload.data = Object.fromEntries(data.map(([k, v]) => [k, clean(v)]));
  }
  return { type: 'event', payload };
}

export function createMeasure({ host, nav, local, session, post }) {
  const read = (s, k) => { try { return s.getItem(k); } catch { return null; } };
  const busy = new Set();       // begun and not finished: going on with it is not beginning again

  const refused = () => nav.doNotTrack === '1' || nav.globalPrivacyControl === true;
  const on = () => read(local, OFF) !== 'false';
  const may = () => host === HOST && on() && !refused() && nav.onLine !== false;
  const send = (what) => { if (may()) try { Promise.resolve(post(body(what))).catch(() => {}); } catch { /* a bonus */ } };

  return {
    on, refused,
    set(yes) { try { if (yes) local.removeItem(OFF); else local.setItem(OFF, 'false'); } catch { /* then only not kept */ } },
    // Once per visit: another player loads the page again, and that is no new visit.
    visit() {
      if (read(session, VISIT)) return;
      try { session.setItem(VISIT, '1'); } catch { return; }
      send();
    },
    // For one game: count('begonnen', level) and count('klaar', level). `more`: { kamer, soort }.
    of: (game) => (step, level, more = {}) => {
      const niveau = typeof level === 'number' ? STEPS[level] : level, key = [game, niveau, ...Object.values(more)].join('|');
      if (step === 'begonnen') { if (busy.has(key)) return; busy.add(key); } else busy.delete(key);
      send({ game, step, data: { niveau, ...more } });
    },
  };
}

// The names of these are looked up when they are used: a browser that locks its storage throws at that very moment.
const lazy = (name) => ({
  getItem: (k) => globalThis[name].getItem(k), setItem: (k, v) => globalThis[name].setItem(k, v), removeItem: (k) => globalThis[name].removeItem(k),
});
export const measure = createMeasure({
  host: globalThis.location?.hostname, nav: globalThis.navigator || {}, local: lazy('localStorage'), session: lazy('sessionStorage'),
  post: (b) => fetch(SERVER, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b),
    credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
  }),
});
