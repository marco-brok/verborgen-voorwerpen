// "Verstop het zelf": what is hidden where, as a link. Pure logic, no DOM (tools/check-hide.mjs tests it).
//
//   https://…/#2<name>.<code>
//
// Everything is in the part after the #, which a browser never sends to a server. The code is letters and digits only:
// a chat app that makes a word _slanted_ or drops a dot at the end of a link cannot break it. It is one big number:
// the room, something to check the rest with, and per object which one, where (steps of STEP), its size and its turn.
// Eight objects make 40 characters.
//
// An object is its place in the room's `objects`, and a room its place in PLACES, so both lists may only ever grow at
// the end (CONTRACT.md says the same for the daily puzzle). A link that is out there has to keep working: what changes
// the meaning of a number here needs a #3, next to the others.
//
// The first links (2026-12-26) were longer, and are still read:
//   #v1.<room>.<name>.<7 characters per object><2 characters to check the rest>

export const COUNT = 8;            // this many are hidden; a link may hold 1 to MAX
const MAX = 12;
export const TURNS = 24;           // steps of 15 degrees
export const SIZES = 9;            // 0.6 to 1.4 times the usual size in that room
export const USUAL = 4;
export const NAME_MAX = 14;
export const STEP = 8;             // scene units; the editor puts things down on it, so that a link holds exactly what was seen
const PLACES = ['keuken', 'zolder', 'strand', 'studeerkamer', 'kas', 'kerstkamer', 'markt', 'werkplaats', 'speelgoedwinkel', 'station',
  'camping', 'piratenschip', 'bakkerij', 'koraalrif', 'slaapkamer', 'kermis', 'boerderij', 'museum', 'ridderzaal', 'ruimteschip'];
const W = 1601, H = 1001, KINDS = 48, CHARS = 7;
const COLS = 201, ROWS = 126, ROOMS = 48, CHECK = 400;          // 48 rooms at most

export const degrees = (turn) => turn * 360 / TURNS;
export const factor = (size) => 0.6 + size / 10;

// Letters, digits, spaces and dashes. Shown as text and put in a link, so nothing else gets in.
export const cleanName = (s) => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();

const whole = (v, below) => Number.isInteger(v) && v >= 0 && v < below;
export const valid = (it) => !!it && whole(it.i, KINDS) && whole(it.x, W) && whole(it.y, H) && whole(it.size, SIZES) && whole(it.turn, TURNS);

export const snap = (v) => Math.round(v / STEP) * STEP;

function hash(text) {
  let h = 7;
  for (const c of text) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0;
  return h;
}

// ---- a big number in letters and digits ----
const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const big = BigInt, EACH = big(KINDS * COLS * ROWS * SIZES * TURNS);
// So many characters for n objects; no two n have the same.
const LENGTH = Array.from({ length: MAX + 1 }, (_, n) => {
  let top = big(ROOMS * CHECK) * EACH ** big(n) - 1n, c = 0;
  while (top) { top /= 62n; c++; }
  return c;
});

// items: [{ i, x, y, size, turn }], the last one lies on top. null: a room that is not in PLACES.
export function encode({ room, from, items }) {
  const name = cleanName(from), r = PLACES.indexOf(room);
  if (r < 0) return null;
  let body = big(r);
  for (const t of items) body = body * EACH + big((((t.i * COLS + Math.round(t.x / STEP)) * ROWS + Math.round(t.y / STEP)) * SIZES + t.size) * TURNS + t.turn);
  let v = body * big(CHECK) + big(hash(`${name}.${body}`) % CHECK), code = '';
  while (v) { code = DIGITS[Number(v % 62n)] + code; v /= 62n; }
  return `#2${encodeURIComponent(name)}.${code.padStart(LENGTH[items.length], '0')}`;
}

function readName(text) {
  let name;
  try { name = decodeURIComponent(text); } catch { return null; }
  return name === cleanName(name) ? name : null;
}
const sound = (items) => items.every((t, k) => valid(t) && items.findIndex((q) => q.i === t.i) === k);

function read2(text) {
  const m = /^#2([^.#]*)\.([0-9A-Za-z]+)/.exec(text), n = m ? LENGTH.indexOf(m[2].length) : 0, name = m && readName(m[1]);
  if (n < 1 || name === null) return null;
  let v = 0n;
  for (const c of m[2]) v = v * 62n + big(DIGITS.indexOf(c));
  const check = Number(v % big(CHECK));
  let body = v / big(CHECK);
  if (hash(`${name}.${body}`) % CHECK !== check) return null;
  const items = [];
  for (let k = 0; k < n; k++) {
    let one = Number(body % EACH);
    body /= EACH;
    const take = (d) => { const r = one % d; one = Math.floor(one / d); return r; };
    const turn = take(TURNS), size = take(SIZES), y = take(ROWS) * STEP, x = take(COLS) * STEP;
    items.unshift({ i: one, x, y, size, turn });
  }
  const room = PLACES[Number(body)];
  return room && sound(items) ? { room, from: name, items, link: `#2${encodeURIComponent(name)}.${m[2]}` } : null;
}

function read1(text) {
  const m = /^#v1\.([a-z0-9_-]+)\.([^.]*)\.([0-9a-z]+)/i.exec(text), name = m && readName(m[2]);
  if (!m || name === null) return null;
  const room = m[1].toLowerCase(), all = m[3].toLowerCase(), code = all.slice(0, -2), n = code.length / CHARS;
  if (!Number.isInteger(n) || n < 1 || n > MAX || hash(`${room}.${name}.${code}`) % 1296 !== parseInt(all.slice(-2), 36)) return null;
  const items = [];
  for (let k = 0; k < n; k++) {
    let v = parseInt(code.slice(k * CHARS, (k + 1) * CHARS), 36);
    const take = (d) => { const r = v % d; v = Math.floor(v / d); return r; };
    const turn = take(TURNS), size = take(SIZES), y = take(H), x = take(W);
    items.push({ i: v, x, y, size, turn });
  }
  return sound(items) ? { room, from: name, items, link: `#v1.${room}.${encodeURIComponent(name)}.${all}` } : null;
}
const read = (text) => read2(text) || read1(text);

// { room, from, items }, or null: not one of ours, or damaged. Never throws.
export function decode(text) {
  const d = read(String(text));
  return d && { room: d.room, from: d.from, items: d.items };
}
// A whole message is fine too: the hash of the first link in it that opens, or null.
export function findLink(text) {
  const t = String(text);
  for (let at = t.indexOf('#'); at >= 0; at = t.indexOf('#', at + 1)) { const d = read(t.slice(at)); if (d) return d.link; }
  return null;
}
// Looks like one, whole or not.
export const isLink = (text) => /^#(v\d+\.|\d[^.#]*\.)/.test(text);

// The same for a loaded room: its objects, and where each of them lies. null: an object this version does not have.
export function resolve(scene, items) {
  const objects = items.map((t) => scene.objects[t.i]);
  if (objects.some((o) => !o)) return null;
  return { objects, place: new Map(items.map((t, k) => [objects[k].id, placeOf(objects[k], t)])) };
}
export const placeOf = (o, t) => ({ x: t.x, y: t.y, rotate: degrees(t.turn), scale: +((o.scale ?? 1) * factor(t.size)).toFixed(4), k: 0 });
