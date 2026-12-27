// Lays one crossword; used by kruis-make.mjs and crypto-make.mjs.
const N = 40;
export function random(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// How well a word fits: -1 not, else the number of crossings.
function fits(g, word, r, c, d) {
  const at = (y, x) => g.get(y * N + x), dy = d ? 1 : 0, dx = d ? 0 : 1; let cross = 0, last = false;                // `last`: two in a row would be a piece of a word that lies the same way
  if (at(r - dy, c - dx) || at(r + dy * word.length, c + dx * word.length)) return -1;
  for (let k = 0; k < word.length; k++) {
    const y = r + dy * k, x = c + dx * k, l = at(y, x);
    if (l) { if (l !== word[k] || last) return -1; cross++; last = true; continue; }
    last = false;
    if (at(y + dx, x + dy) || at(y - dx, x - dy)) return -1;
  }
  return cross;
}
// L: { words, size }; pool: the words, those wanted most first. Null when it does not work out.
export function lay(L, pool, R) {
  const g = new Map(), words = [], box = [99, 99, -1, -1], [mw, mh] = L.size; let cross = 0;
  const put = (word, r, c, d) => { [...word].forEach((l, k) => g.set((r + (d ? k : 0)) * N + c + (d ? 0 : k), l)); words.push([word, r, c, d]); Object.assign(box, grow(word, r, c, d)); };
  const grow = (word, r, c, d) => [Math.min(box[0], r), Math.min(box[1], c), Math.max(box[2], r + (d ? word.length - 1 : 0)), Math.max(box[3], c + (d ? 0 : word.length - 1))];
  const first = pool.slice(0, 12).sort((x, y) => y.length - x.length).find((w) => w.length <= mw); put(first, 20, 14, 0);
  while (words.length < L.words) {
    let best = null; const across = words.filter((q) => !q[3]).length;
    pool.forEach((word, rank) => {
      if (words.some((q) => q[0] === word)) return;
      for (const [cell, l] of g) for (let k = 0; k < word.length; k++) if (word[k] === l) for (const d of [0, 1]) {
        const r = Math.floor(cell / N) - (d ? k : 0), c = cell % N - (d ? 0 : k), n = fits(g, word, r, c, d);
        if (n < 1 || n === word.length) continue;
        const b = grow(word, r, c, d), h = b[2] - b[0] + 1, w = b[3] - b[1] + 1;
        if (h > mh || w > mw) continue;
        const score = n * 14 - w * h * 0.35 - rank * 0.2 - (d ? words.length - across : across) * 0.8 + word.length * 0.5 + R() * 4;
        if (!best || score > best.score) best = { score, word, r, c, d, n };
      }
    });
    if (!best) return null;
    cross += best.n; put(best.word, best.r, best.c, best.d);
  }
  return { w: box[3] - box[1] + 1, h: box[2] - box[0] + 1, cross, words: words.map(([q, r, c, d]) => [q, r - box[0], c - box[1], d]) };
}
