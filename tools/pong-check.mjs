// Plays matches of Pong with a pretended person: node tools/pong-check.mjs
// The person runs at most so fast, starts late and aims less well as the ball goes faster.
import { LEVELS, MAX_N, L, EDGE, STEP, W, BALL, match, tick, ahead, coming, clamp } from '../js/puzzle-pong-data.js';
let bad = 0;
const PEOPLE = { kind: [9, 0.35, 0.16], gewoon: [15, 0.24, 0.1], goed: [24, 0.17, 0.065] };        // speed, late, off per speed
for (const level of LEVELS) for (const n of [1, MAX_N]) {
  const line = [];
  for (const [who, [fast, late, off]] of Object.entries(PEOPLE)) {
    let won = 0, time = 0, rally = 0, longest = 0; const games = 60;
    for (let g = 0; g < games; g++) {
      const s = match(level, n, { seed: g * 977 + n }); let t = 0, ball = null, seen = 0, err = 0, k = g * 7 + 1, x = W / 2;
      while (!s.over && t < 1200) {
        const b = coming(s, 0);
        if (b !== ball) { ball = b; seen = 0; k = (k * 16807) % 2147483647; const u = k / 2147483647; k = (k * 16807) % 2147483647; err = b ? (u + k / 2147483647 - 1) * b.v * off * 1.6 : 0; }
        seen += STEP;
        if (b && seen > late) x += clamp(ahead(b, L - EDGE) + err - x, -fast * STEP, fast * STEP);
        s.want[0] = x;
        tick(s); t += STEP;
        if (s.balls.some((q) => !Number.isFinite(q.x) || q.x < -BALL || q.x > W + BALL)) { bad++; console.log('FAIL', level, n, 'ball out of the court'); break; }
      }
      if (!s.over) { bad++; console.log('FAIL', level, n, who, 'does not end'); }
      won += s.score[0] > s.score[1]; time += t; longest += s.longest;
    }
    line.push(`${who} ${Math.round(won / games * 100)}% (${Math.round(time / games)} s, rally ${Math.round(longest / games)})`);
  }
  console.log(level, n, line.join('  '));
}
console.log('bad', bad);
process.exit(bad ? 1 : 0);
