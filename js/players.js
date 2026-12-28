// Who is playing: more than one player on the same device, each with their own progress. No DOM (js/who.js shows it).
//
// Everything a game keeps goes through `store`, and `store` puts the player in front of the key:
//   vv:<key>          the first player: everything from before there were players, never moved or copied
//   vv:@<id>:<key>    everybody else
//   vv:spelers        { v: 1, last: id, list: [{ id, name, pic, level }] }, about the device; so are vv:muted, vv:music, vv:install
//   sessionStorage vv:speler = id     who plays in this browser tab. Not there yet: a new visit, so we ask.
//
// The games read what they keep only once or into variables of their own, so another player means loading the page again.

import { NAME_MAX, cleanName } from './hidecode.js';

export { NAME_MAX };
export const PICS = ['beer', 'kat', 'hond', 'konijn', 'aap', 'olifant', 'muis', 'giraf', 'eend', 'kip', 'vis', 'vlinder', 'schildpad', 'slak', 'bij'];
export const MAX = 12;
const LIST = 'vv:spelers', HERE = 'vv:speler';
const DEVICE = new Set([LIST, 'vv:muted', 'vv:music', 'vv:install', 'vv:spelertip', 'vv:tellen']);

// Where somebody begins. Only for what a player never chose: a choice made in a game always wins, also after another
// level is picked here. Not stored key by key, because a key that is there means "has played this" (js/menutabs.js).
// Waterleiding stays on its easiest level: that is where it explains itself.
const setups = ['bubbel', 'gieten', 'knikker', 'kruis', 'pakhuis', 'parkeer', 'pong', 'robot', 'spiegel', 'spoor', 'doolhof'];
export const LEVELS = {
  klein: { difficulty: 'makkelijk', roundType: 'plaatjes', speeltab: 'puzzels', 'leg:keuze': { n: 12 } },
  lezer: { difficulty: 'makkelijk' },
  groot: {
    difficulty: 'normaal', 'punten:level': 1, 'sudoku:level': 'normaal', 'weg:level': 'normaal', 'rugzak:staat': { level: 1 }, 'memory:setup': { size: 20 },
    ...Object.fromEntries(setups.map((id) => [`${id}:setup`, { level: 'normaal' }])),
  },
};

const prefix = (id) => (id ? `vv:@${id}:` : 'vv:');
const okId = (id) => id === '' || (typeof id === 'string' && /^[a-z0-9]{2,8}$/.test(id));
const clean = (p) => ({ id: p.id, name: cleanName(p.name), pic: PICS.includes(p.pic) ? p.pic : PICS[0], level: Object.hasOwn(LEVELS, p.level) ? p.level : '' });

// `local` and `session` are localStorage and sessionStorage; both can throw, always.
export function createPlayers({ local, session, random = Math.random }) {
  const get = (s, k) => { try { return s().getItem(k); } catch { return null; } };
  const put = (s, k, v) => { try { s().setItem(k, v); return true; } catch { return false; } };
  const keys = () => { try { return Object.keys(local()); } catch { return []; } };
  const parse = (text, or) => { try { return text == null ? or : JSON.parse(text); } catch { return or; } };

  // Read every time: another tab may have added somebody.
  function read() {
    const v = parse(get(local, LIST), null), seen = new Set();
    const list = (Array.isArray(v?.list) ? v.list : []).filter((p) => p && okId(p.id) && !seen.has(p.id) && seen.add(p.id)).map(clean);
    return list.length ? { list, last: list.some((p) => p.id === v.last) ? v.last : list[0].id } : { list: [clean({ id: '' })], last: '' };
  }
  const write = (b) => put(local, LIST, JSON.stringify({ v: 1, last: b.last, list: b.list }));

  // Who it is stays the same until the page is loaded again, whatever another tab does.
  const book = read(), chosen = get(session, HERE);
  const now = book.list.find((p) => p.id === chosen) || book.list.find((p) => p.id === book.last);
  const mine = prefix(now.id);
  const start = { ...LEVELS[now.level], ...(now.name && { 'verstop:naam': now.name }) };

  const store = {
    get(k, d) { return parse(get(local, mine + k), Object.hasOwn(start, k) ? structuredClone(start[k]) : d); },
    set(k, v) { put(local, mine + k, JSON.stringify(v)); },
    // Has the game `id` ever kept anything for this player?
    has: (id) => keys().some((k) => k.startsWith(`${mine}${id}:`)),
  };

  const free = () => { const used = read().list.map((p) => p.pic); return PICS.find((p) => !used.includes(p)) || PICS[0]; };
  const settle = (id) => put(session, HERE, id);
  // The keys of one player. The first one has no mark of its own: everything that is not somebody else's or the device's.
  const owned = (id) => keys().filter((k) => (id ? k.startsWith(prefix(id)) : k.startsWith('vv:') && !k.startsWith('vv:@') && !DEVICE.has(k)));

  return {
    store, now,
    list: () => read().list,
    free,
    // Is there anything to see of all this? Not for who never made a player.
    used: () => { const l = read().list; return l.length > 1 || !!l[0].name; },
    works: () => put(local, LIST + '?', '1') && (() => { try { local().removeItem(LIST + '?'); return true; } catch { return false; } })(),
    ask: () => read().list.length > 1 && !read().list.some((p) => p.id === get(session, HERE)),
    nameOf: (p) => p.name || `Speler ${read().list.findIndex((q) => q.id === p.id) + 1}`,
    medals: (id) => { const m = parse(get(local, prefix(id) + 'medals'), null); return m && typeof m === 'object' ? Object.keys(m).length : 0; },
    settle: () => settle(now.id),
    // Returns false when it could not be kept. The caller loads the page again.
    choose(id) {
      const b = read();
      if (!b.list.some((p) => p.id === id)) return false;
      write({ ...b, last: id });
      return settle(id);
    },
    add(p) {
      const b = read(), all = keys();
      if (b.list.length >= MAX) return null;
      let id;
      do id = Math.floor(random() * 36 ** 4).toString(36).padStart(4, '0'); while (b.list.some((q) => q.id === id) || all.some((k) => k.startsWith(prefix(id))));
      const made = clean({ ...p, id });
      return write({ ...b, list: [...b.list, made] }) ? made : null;
    },
    change(id, p) {
      const b = read();
      return b.list.some((q) => q.id === id) && write({ ...b, list: b.list.map((q) => (q.id === id ? clean({ ...q, ...p, id }) : q)) });
    },
    // With everything this player ever did. The last one stays.
    remove(id) {
      const b = read(), list = b.list.filter((p) => p.id !== id);
      if (!list.length || list.length === b.list.length) return false;
      if (!write({ list, last: b.last === id ? list[0].id : b.last })) return false;
      for (const k of owned(id)) try { local().removeItem(k); } catch { /* it is not in the list any more */ }
      return true;
    },
  };
}

export const players = createPlayers({ local: () => localStorage, session: () => sessionStorage });
