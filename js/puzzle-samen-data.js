// "Wat hoort bij elkaar?": the pairs, the groups and what comes in which round, without a screen (tools/samen-check.mjs).
// The pictures of "Schaduwen" and some more, drawn the same way: a square of 100, bold and with few lines.
import { INK, PICS as OLD } from './puzzle-schaduw-data.js';
export { INK };

const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const MORE = {
  bot: ['Bot', `<path d="M30 58L58 30q-6-14 6-18 10-2 12 12 14 2 12 12-4 12-18 6L42 70q6 14-6 18-10 2-12-12-14-2-12-12 4-12 18-6z" fill="#fbf1dc"/>`],
  kaas: ['Kaas', `<path d="M6 52L72 18q22 10 22 34v32H6z" fill="#ffd23c"/><path d="M6 52h88" fill="none"/><circle cx="28" cy="68" r="8" fill="#e8a92c"/><circle cx="62" cy="72" r="6" fill="#e8a92c"/><circle cx="76" cy="60" r="4" fill="#e8a92c"/><ellipse cx="62" cy="38" rx="9" ry="5" fill="#e8a92c"/>`],
  wolk: ['Regenwolk', `<path d="M24 58Q6 56 8 40q3-13 17-13Q30 8 50 10q18 1 22 18 20-1 20 15-1 15-18 15z" fill="#a9bed3"/><path d="M28 70l-5 16M50 70l-5 20M72 70l-5 16" fill="none" stroke="#3f8fd6" stroke-width="6"/>`],
  sleutel: ['Sleutel', `<path d="M44 42h50v14h-8v14H74V56h-6v10H57V56H44z" fill="#f7c22f"/><circle cx="28" cy="49" r="23" fill="#f7c22f"/><circle cx="26" cy="49" r="9" fill="#fffaf2"/>`],
  slot: ['Slot', `<path d="M27 48V32q0-24 23-24t23 24v16" fill="none" stroke-width="15"/><path d="M27 48V32q0-24 23-24t23 24v16" fill="none" stroke="#c4c0c8" stroke-width="8"/><rect x="14" y="44" width="72" height="50" rx="9" fill="#e8503f"/><circle cx="50" cy="63" r="7" fill="${INK}"/><path d="M50 64v15" fill="none" stroke-width="7"/>`],
  kom: ['Viskom', `<path d="M28 14h44v8q24 12 22 38-3 24-24 32H30Q9 84 6 60q-2-26 22-38z" fill="#eef9fd"/><path d="M8 46q10-6 21 0t21 0 21 0 21 0q8 32-22 46H30Q2 78 8 46z" fill="#8cd0ee"/><path d="M24 14h52" fill="none" stroke-width="7"/><path d="M34 92q-4-16 4-26M41 92q6-8 4-18" fill="none" stroke="#58ad4a" stroke-width="5"/>`],
  bij: ['Bij', `<ellipse cx="42" cy="26" rx="14" ry="20" fill="#e3f4fc" transform="rotate(-20 42 26)"/><ellipse cx="64" cy="26" rx="13" ry="19" fill="#e3f4fc" transform="rotate(20 64 26)"/><path d="M90 62l8 2-8 5z" fill="${INK}"/><ellipse cx="53" cy="62" rx="39" ry="27" fill="#ffd23c"/><path d="M46 36q-6 26 0 52M64 37q-5 25 0 50M80 46q-4 16 0 32" fill="none" stroke-width="8"/>${eye(27, 57, 3.4)}<path d="M22 69q6 6 12 1M24 40q-4-12-14-12M33 37q0-12-6-16" fill="none"/>`],
  kip: ['Kip', `<path d="M24 24q-4-12 5-12 2-8 9-4 8-3 9 6l-4 12z" fill="#e8503f"/><path d="M20 34q4-16 18-15 14 1 16 18 8 10 22 4 8-4 14-14 8 40-14 54-24 12-44-2-14-12-12-45z" fill="#fffaf2"/><path d="M20 32L6 38l14 7z" fill="#ef7f2d"/><path d="M22 46q-6 12 2 14 7-2 4-13z" fill="#e8503f"/><path d="M46 56q14 16 30 0" fill="none"/><path d="M42 84v11h-7M60 85v10h-7" fill="none" stroke="#ef7f2d" stroke-width="5"/>${eye(32, 32)}`],
  ei: ['Ei', `<path d="M50 8q30 24 30 52 0 32-30 32T20 60Q20 32 50 8z" fill="#fbe6cf"/><path d="M34 48q3-12 10-18" fill="none" stroke="#fff" stroke-width="6"/>`],
  aap: ['Aap', `<circle cx="14" cy="50" r="12" fill="#e8bd8f"/><circle cx="86" cy="50" r="12" fill="#e8bd8f"/><circle cx="50" cy="48" r="37" fill="#9a6238"/><path d="M50 34q-9-11-19-4-9 9 2 21-11 11-3 23 8 11 20 11t20-11q8-12-3-23 11-12 2-21-10-7-19 4z" fill="#f1cfa4"/>${eye(39, 44)}${eye(61, 44)}<path d="M47 57v1M53 57v1M36 68q14 11 28 0" fill="none"/>`],
  banaan: ['Banaan', `<path d="M74 6l9 4q-1 10 3 18 8 38-24 54Q32 98 8 80l1-9q34 2 48-20 10-18 17-45z" fill="#ffd93c"/><path d="M82 28q0 36-34 50" fill="none"/><path d="M74 6l9 4-1 9-10-3z" fill="#8a5a36"/>`],
  borstel: ['Tandenborstel', `<path d="M7 28h32v20H7z" fill="#e3f4fc"/><path d="M15 28v18M23 28v18M31 28v18" fill="none"/><path d="M6 46h40q8 0 14 4h28q8 2 8 9t-8 9H56q-6-6-12-6H6q-4-8 0-16z" fill="#3f8fd6"/>`],
  pasta: ['Tandpasta', `<path d="M4 30h10v44H4z" fill="#e8503f"/><path d="M14 32l54 6q6 2 6 14t-6 14l-54 6z" fill="#fffaf2"/><path d="M26 34l14 1v34l-14 1z" fill="#e8503f"/><path d="M74 44h10v16H74z" fill="#3f8fd6"/><path d="M84 47q12-4 11 6 4 12-8 12-6-4-3-8z" fill="#8cd0ee"/><path d="M49 46v12M56 46v12" fill="none" stroke="#3f8fd6"/>`],
  sok: ['Sok', `<path d="M32 8h34v44q2 8 12 14 14 10 4 22-8 8-20 2L38 76q-10-6-8-18z" fill="#58ad4a"/><path d="M32 8h34v14H32z" fill="#ffd23c"/><path d="M31 36h35M31 48h35" fill="none" stroke="#ffd23c" stroke-width="5"/>`],
  schoen: ['Schoen', `<path d="M8 30q12 8 28 0l12 20q8 10 26 12 20 2 20 18H8z" fill="#e8503f"/><path d="M5 78h90v12H5z" fill="#fffaf2"/><path d="M40 40l-12 7M46 50l-12 7" fill="none" stroke="#fffaf2" stroke-width="5"/>`],
  hamer: ['Hamer', `<path d="M43 36h14v56q-7 6-14 0z" fill="#c98b52"/><path d="M18 12h50q18 2 22 20-12-6-22 4H18z" fill="#8f98a8"/><path d="M8 9h13v30H8z" fill="#8f98a8"/>`],
  spijker: ['Spijker', `<path d="M42 18h16v56l-8 20-8-20z" fill="#b9c0cc"/><path d="M26 7h48v12H26z" fill="#b9c0cc"/>`],
  potlood: ['Potlood', `<path d="M66 8l26 26-56 56L6 94l4-30z" fill="#ffd23c"/><path d="M10 64l26 26L6 94z" fill="#f6dcb4"/><path d="M8 82l10 10-12 2z" fill="${INK}"/><path d="M66 8l26 26-9 9-26-26z" fill="#f08bb0"/><path d="M23 77l51-51" fill="none"/>`],
  tekening: ['Tekening', `<path d="M10 8h80v84H10z" fill="#fffaf2"/><circle cx="72" cy="27" r="9" fill="#ffd23c" stroke="#ef7f2d"/><path d="M28 54l18-17 18 17v24H28z" fill="none" stroke="#e8503f" stroke-width="4.500"/><path d="M42 78V64h9v14" fill="none" stroke="#3f8fd6" stroke-width="4"/><path d="M17 80q8-6 14 0t14 0 14 0 14 0 10 0" fill="none" stroke="#58ad4a" stroke-width="5"/>`],
  koe: ['Koe', `<path d="M27 24Q12 22 14 6q12 0 20 12zM73 24q15-2 13-18-12 0-20 12z" fill="#f1dcb4"/><path d="M24 34Q6 26 3 38q4 14 21 10zM76 34q18-8 21 4-4 14-21 10z" fill="#fffaf2"/><path d="M24 34q4-18 26-18t26 18l-4 34H28z" fill="#fffaf2"/><path d="M52 16q24 0 24 20l-2 14q-20 2-22-34z" fill="#5a4a50"/><ellipse cx="50" cy="74" rx="28" ry="19" fill="#f4b6c2"/><path d="M40 71v5M60 71v5M42 85q8 4 16 0" fill="none"/>${eye(38, 44)}<circle cx="63" cy="43" r="5" fill="#fffaf2"/>${eye(63, 43, 2.6)}`],
  melk: ['Melk', `<path d="M34 6h32v14H34z" fill="#3f8fd6"/><path d="M36 20h28v12q14 8 14 22v40H22V54q0-14 14-22z" fill="#fffef8"/><path d="M22 58h56v22H22z" fill="#8cc4f0"/><path d="M50 61q9 11 0 15-9-4 0-15z" fill="#fffef8" stroke-width="2.500"/>`],
  vogel: ['Vogel', `<path d="M66 52l30-10-6 16 6 14-30 0z" fill="#2f73b8"/><path d="M16 42Q18 16 42 16q22 0 28 28 4 34-26 38-30-2-28-40z" fill="#4f9fe0"/><path d="M24 58q14-10 26 2 2 16-8 22-18-4-18-24z" fill="#ffe28a"/><path d="M17 34L3 41l14 7z" fill="#ef7f2d"/><path d="M48 46q22-2 26 18-20 6-26-18z" fill="#2f73b8"/>${eye(32, 34, 3.4)}<path d="M38 82v12M50 81v13" fill="none" stroke="#ef7f2d" stroke-width="5"/>`],
  nest: ['Nest', `<ellipse cx="33" cy="42" rx="13" ry="18" fill="#bfe3f2"/><ellipse cx="67" cy="42" rx="13" ry="18" fill="#bfe3f2"/><ellipse cx="50" cy="38" rx="14" ry="19" fill="#d9f0f9"/><path d="M5 50h90q-4 38-45 40Q9 88 5 50z" fill="#b07a45"/><path d="M12 60l26 8M30 56l34 14M88 58l-30 22M22 76l30 6M54 58l28 6M44 88l30-14" fill="none" stroke="#6d4526"/><path d="M2 48l96 5" fill="none" stroke-width="5"/>`],
  vork: ['Vork', `<path d="M30 6v26q0 14 14 17l-1 40q7 8 14 0l-1-40q14-3 14-17V6h-8v24h-7V6h-10v24h-7V6z" fill="#c4cbd6"/>`],
  mes: ['Mes', `<path d="M42 6q22 8 22 52H42z" fill="#d6dce5"/><path d="M41 56h20v34q-10 8-20 0z" fill="#e8503f"/><path d="M51 66v1M51 80v1" fill="none" stroke-width="5"/>`],
  honing: ['Honing', `<path d="M20 34h60q12 12 10 30-2 24-18 30H28Q12 88 10 64 8 46 20 34z" fill="#f2a62b"/><path d="M16 16h68v18H16z" fill="#fffaf2"/><path d="M22 34q2 18 9 18t7-10 8-2 6 14 8-4 4-16z" fill="#ffd23c"/><path d="M32 64h36v16H32z" fill="#fffaf2"/><path d="M40 72h20" fill="none"/>`],
  wol: ['Bol wol', `<path d="M66 78q14 14 30 6" fill="none" stroke="#c93f77" stroke-width="5"/><circle cx="46" cy="48" r="39" fill="#f08bb0"/><path d="M14 30q30 4 58 46M26 16q34 10 56 46M8 52q26 4 40 34M50 10q-30 24-36 58M72 22Q40 34 28 82" fill="none" stroke="#c93f77"/>`],
  bal: ['Bal', `<circle cx="50" cy="50" r="42" fill="#fffaf2"/><path d="M50 32l17 13-7 20H40l-7-20z" fill="#4a4048"/><path d="M50 32V9M67 45l22-8M60 65l13 18M40 65L27 83M33 45l-22-8" fill="none"/>`],
  doel: ['Doel', `<path d="M8 20h84v66H8z" fill="#d9efd0" stroke="none"/><path d="M24 20v66M40 20v66M56 20v66M72 20v66M10 36h80M10 52h80M10 68h80" fill="none" stroke="#9ab09a" stroke-width="2.500"/><path d="M8 88V18h84v70" fill="none" stroke-width="12"/><path d="M8 88V18h84v70" fill="none" stroke="#fffaf2" stroke-width="6"/><path d="M2 90h96" fill="none" stroke="#58ad4a" stroke-width="7"/>`],
  emmer: ['Emmer', `<path d="M16 34Q18 4 50 4t34 30" fill="none" stroke-width="5"/><path d="M12 34h76l-11 58H23z" fill="#3f8fd6"/><path d="M8 28h84v13H8z" fill="#8cc4f0"/><path d="M50 52l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffd23c" stroke-width="2.500"/>`],
  schep: ['Schep', `<path d="M36 6h28v11H36z" fill="#e8503f"/><path d="M45 17h10v36H45z" fill="#ffd23c"/><path d="M28 48h44v18q-2 20-22 30-20-10-22-30z" fill="#e8503f"/>`],
  muts: ['Muts', `<path d="M14 66q0-46 36-46t36 46z" fill="#9a69cf"/><path d="M30 28l10 36M50 20v44M70 28L60 64" fill="none"/><circle cx="50" cy="15" r="12" fill="#fffaf2"/><path d="M8 62h84v20H8z" fill="#c9a8ea"/>`],
  trui: ['Trui', `<path d="M34 12h32l26 18-8 34-14-4v32H30V60l-14 4L8 30z" fill="#ef7f2d"/><path d="M36 12q14 16 28 0" fill="none"/><path d="M30 58h40M30 70h40" fill="none" stroke="#ffd23c" stroke-width="6"/>`],
};
export const PICS = { ...OLD, ...MORE };
export const nameOf = (id) => PICS[id][0];
export const art = (id) => `<svg viewBox="-3 -3 106 106" aria-hidden="true"><g stroke="${INK}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round">${PICS[id][1]}</g></svg>`;

export const PAIRS = [
  ['hond', 'bot'], ['konijn', 'wortel'], ['muis', 'kaas'], ['wolk', 'paraplu'], ['sleutel', 'slot'], ['vis', 'kom'], ['bij', 'bloem'],
  ['kip', 'ei'], ['aap', 'banaan'], ['borstel', 'pasta'], ['sok', 'schoen'], ['hamer', 'spijker'], ['potlood', 'tekening'], ['koe', 'melk'],
  ['vogel', 'nest'], ['vork', 'mes'], ['beer', 'honing'], ['kat', 'wol'], ['bal', 'doel'], ['emmer', 'schep'], ['raket', 'maan'],
];
// What a child could just as well put together: these are never there at the same time.
export const CLASH = [
  ['kat', 'muis'], ['kat', 'vis'], ['kat', 'melk'], ['kat', 'vogel'], ['bij', 'honing'], ['ei', 'nest'], ['kip', 'vogel'], ['hond', 'bal'], ['schoen', 'bal'], ['mes', 'kaas'],
  ['koe', 'emmer'], ['melk', 'kaas'], ['bij', 'vogel'], ['vork', 'ei'], ['spijker', 'schep'], ['hamer', 'schep'], ['bloem', 'wolk'], ['hond', 'kat'], ['beer', 'vis'], ['hamer', 'slot'],
];
const clash = (p, q) => CLASH.some(([a, b]) => (p.includes(a) && q.includes(b)) || (p.includes(b) && q.includes(a)));
// For "which one does not belong": three of one group and one of another.
export const GROUPS = {
  dieren: ['kat', 'hond', 'konijn', 'beer', 'muis', 'olifant', 'giraf', 'slak', 'vlinder', 'schildpad', 'eend', 'koe', 'aap', 'kip', 'vogel', 'bij'],
  voertuigen: ['auto', 'bus', 'vrachtwagen', 'trekker', 'boot', 'raket'],
  eten: ['appel', 'peer', 'kers', 'banaan', 'kaas', 'ijsje2', 'wortel'],
  kleren: ['sok', 'schoen', 'muts', 'trui'],
  planten: ['boom', 'spar', 'bloem', 'paddenstoel'],
};
export const SAY = { dieren: 'de dieren', voertuigen: 'de voertuigen', eten: 'het eten', kleren: 'de kleren', planten: 'de planten' };
const NEAR = [['eten', 'planten']];                                             // an apple grows as well

export const ROUNDS = 5, TURNS = 3;
export const kindOf = (k) => (k === 2 || k === 4 ? 'anders' : 'paren');
const mix = (a, R) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
// A round of pairs: { pairs, cards }, the cards mixed. `seen`: the pairs that were there before in this game.
export function pairsFor(k, plays = 0, R = Math.random, seen = []) {
  const count = [2, 3, 0, 4][k] + Math.min(2, plays), key = (p) => p[0];
  for (;;) {
    const pairs = [];
    for (const p of mix(PAIRS, R).sort((a, b) => seen.includes(key(a)) - seen.includes(key(b)))) if (pairs.length < count && !pairs.some((q) => clash(p, q))) pairs.push(p);
    if (pairs.length === count) return { pairs, cards: mix(pairs.flat(), R) };
  }
}
// The turns of a round "which one does not belong": [{ group, cards, odd }].
export function oddFor(plays = 0, R = Math.random, seen = []) {
  const names = Object.keys(GROUPS), many = plays > 1 ? 4 : 3, used = seen.slice();
  return mix(names, R).slice(0, TURNS).map((group) => {
    const pick = (list, n) => mix(list, R).sort((a, b) => used.includes(a) - used.includes(b)).slice(0, n);
    const own = pick(GROUPS[group], Math.min(many, GROUPS[group].length));
    const other = mix(names.filter((g) => g !== group && !NEAR.some((x) => x.includes(g) && x.includes(group))), R)[0], [odd] = pick(GROUPS[other], 1);
    used.push(...own, odd);
    return { group, odd, cards: mix([...own, odd], R) };
  });
}
