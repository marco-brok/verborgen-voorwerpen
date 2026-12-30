// node tools/spoor-make.mjs <from> <to> [step]: chooses the tracks of Spoorbaan 'grootmeester' and prints one line per track:
// its number, which candidate it is and how much thinking it takes. js/puzzle-spoor-tracks.js holds the candidates.
//
// Every track has one way through. How much thinking it takes goes up from about 900 squares to try (a track of
// 'meester' takes about 350) to 3500 at track 150, and stays there. From both ends: the easier one counts.
import { candidate, thinking } from '../js/puzzle-spoor-data.js';

export const goal = (n) => Math.round(900 * (3500 / 900) ** Math.min(1, (n - 1) / 149));
const [from, to, step = 1] = process.argv.slice(2).map(Number);
for (let n = from; n <= to; n += step) {
  const want = goal(n);
  let best = null;
  for (let k = 1; k <= 40000; k++) {
    const t = thinking(candidate(n, k).p);
    if (t >= want && t <= want * 1.5) { best = [k, t]; break; }
    if (t < want && (!best || t > best[1])) best = [k, t];      // when nothing is hard enough: the hardest there was
  }
  console.log(n, ...best);
}
