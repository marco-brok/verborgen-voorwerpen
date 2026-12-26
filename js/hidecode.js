// "Verstop het zelf": what is hidden where, as a link. Pure logic, no DOM (tools/check-hide.mjs tests it).
//
//   https://…/#v1.<room>.<name>.<7 characters per object><2 characters to check the rest>
//
// Everything is in the part after the #, which a browser never sends to a server. Small letters and digits only:
// a chat app that makes a word _slanted_ or drops a dot at the end of a link cannot break it.
//
// An object is its place in the room's `objects`, so that list may only ever grow at the end (CONTRACT.md says the
// same for the daily puzzle). A link that is out there has to keep working: what changes the meaning of a number here
// needs a v2, next to v1.

export const COUNT = 8;            // this many are hidden; a link may hold 1 to MAX
const MAX = 12;
export const TURNS = 24;           // steps of 15 degrees
export const SIZES = 9;            // 0.6 to 1.4 times the usual size in that room
export const USUAL = 4;
export const NAME_MAX = 14;
const W = 1601, H = 1001, KINDS = 48, CHARS = 7;

export const degrees = (turn) => turn * 360 / TURNS;
export const factor = (size) => 0.6 + size / 10;

// Letters, digits, spaces and dashes. Shown as text and put in a link, so nothing else gets in.
export const cleanName = (s) => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();

const whole = (v, below) => Number.isInteger(v) && v >= 0 && v < below;
export const valid = (it) => !!it && whole(it.i, KINDS) && whole(it.x, W) && whole(it.y, H) && whole(it.size, SIZES) && whole(it.turn, TURNS);

function sum(text) {
  let h = 7;
  for (const c of text) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0;
  return (h % 1296).toString(36).padStart(2, '0');
}

// items: [{ i, x, y, size, turn }], the last one lies on top.
export function encode({ room, from, items }) {
  const name = cleanName(from);
  const code = items.map((t) => ((((t.i * W + t.x) * H + t.y) * SIZES + t.size) * TURNS + t.turn).toString(36).padStart(CHARS, '0')).join('');
  return `#v1.${room}.${encodeURIComponent(name)}.${code}${sum(`${room}.${name}.${code}`)}`;
}

// A whole message is fine too: the hash of the first link in it that opens, or null.
export function findLink(text) {
  const t = String(text);
  for (let at = t.indexOf('#v1.'); at >= 0; at = t.indexOf('#v1.', at + 1)) { const d = decode(t.slice(at)); if (d) return encode(d); }
  return null;
}
export const isLink = (hash) => /^#v\d+\./.test(hash);

// null: not one of ours, or damaged. Never throws.
export function decode(hash) {
  const m = /^#v1\.([a-z0-9_-]+)\.([^.]*)\.([0-9a-z]+)/i.exec(String(hash));
  if (!m) return null;
  let name;
  try { name = decodeURIComponent(m[2]); } catch { return null; }
  if (name !== cleanName(name)) return null;
  const room = m[1].toLowerCase(), all = m[3].toLowerCase(), code = all.slice(0, -2), n = code.length / CHARS;
  if (!Number.isInteger(n) || n < 1 || n > MAX || sum(`${room}.${name}.${code}`) !== all.slice(-2)) return null;
  const items = [];
  for (let k = 0; k < n; k++) {
    let v = parseInt(code.slice(k * CHARS, (k + 1) * CHARS), 36);
    const take = (d) => { const r = v % d; v = Math.floor(v / d); return r; };
    const turn = take(TURNS), size = take(SIZES), y = take(H), x = take(W);
    const it = { i: v, x, y, size, turn };
    if (!valid(it) || items.some((o) => o.i === it.i)) return null;
    items.push(it);
  }
  return { room, from: name, items };
}

// The same for a loaded room: its objects, and where each of them lies. null: an object this version does not have.
export function resolve(scene, items) {
  const objects = items.map((t) => scene.objects[t.i]);
  if (objects.some((o) => !o)) return null;
  return { objects, place: new Map(items.map((t, k) => [objects[k].id, placeOf(objects[k], t)])) };
}
export const placeOf = (o, t) => ({ x: t.x, y: t.y, rotate: degrees(t.turn), scale: +((o.scale ?? 1) * factor(t.size)).toFixed(4), k: 0 });
