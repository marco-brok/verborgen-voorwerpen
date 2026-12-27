// "Schaduwen": the pictures and what comes in which round, without a screen (tested with node: tools/schaduw-check.mjs).
// Every picture in a square of 100, bold and with few lines. Its shadow is the same drawing in one dark colour (see the css),
// so a picture must be known by its outline alone: lines with fill="none" stay lines in the shadow.
export const INK = '#3b2a20';
const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const wheel = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a4048"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#fffaf2"/>`;
const face = `<path d="M46 60h8l-4 5z" fill="${INK}"/><path d="M50 65v4M41 71q5 4 9-1 4 5 9 1" fill="none"/>`;
const cone = `<path d="M32 56h36L50 95z" fill="#e2a860"/><path d="M41 57l16 23M59 57L43 80" fill="none" stroke-width="2.500"/>`;
const scoop = (y, c, r = 19) => `<circle cx="50" cy="${y}" r="${r}" fill="${c}"/>`;

export const PICS = {
  // heads: the ears tell
  kat: ['Kat', `<path d="M17 50L15 12l22 15q13-4 26 0l22-15-2 38q6 38-33 38T17 50z" fill="#f2a14b"/><path d="M50 26v11M39 28l2 8M61 28l-2 8" fill="none"/>${eye(36, 50)}${eye(64, 50)}${face}<path d="M28 62L6 58M28 68L7 72M72 62l22-4M72 68l21 4" fill="none" stroke-width="3"/>`],
  hond: ['Hond', `<path d="M24 44q0-28 26-28t26 28v14q0 30-26 30T24 58z" fill="#d7a26a"/><path d="M30 20Q8 14 7 44q0 22 12 22 10-2 11-46zM70 20q22-6 23 24 0 22-12 22-10-2-11-46z" fill="#8a5a36"/><ellipse cx="50" cy="67" rx="17" ry="13" fill="#fbe9d0"/>${eye(39, 45)}${eye(61, 45)}${face}`],
  konijn: ['Konijn', `<path d="M37 46Q20 4 34 4t13 40zM63 46Q80 4 66 4T53 44z" fill="#e9e2dc"/><path d="M38 34q-6-20-3-22t7 21zM62 34q6-20 3-22t-7 21z" fill="#f4a9b4" stroke="none"/><ellipse cx="50" cy="65" rx="28" ry="27" fill="#f6f1ec"/>${eye(39, 58)}${eye(61, 58)}${face}<path d="M46 75h8v8h-8z" fill="#fff" stroke-width="2.500"/>`],
  beer: ['Beer', `<circle cx="23" cy="26" r="15" fill="#a96c3d"/><circle cx="77" cy="26" r="15" fill="#a96c3d"/><circle cx="50" cy="54" r="37" fill="#a96c3d"/><ellipse cx="50" cy="67" rx="18" ry="14" fill="#f1cfa4"/>${eye(36, 46)}${eye(64, 46)}${face}`],
  muis: ['Muis', `<circle cx="23" cy="30" r="21" fill="#b3b0bb"/><circle cx="77" cy="30" r="21" fill="#b3b0bb"/><circle cx="23" cy="30" r="11" fill="#f4b6c2" stroke="none"/><circle cx="77" cy="30" r="11" fill="#f4b6c2" stroke="none"/><path d="M24 48q26-28 52 0-2 28-26 44-24-16-26-44z" fill="#c9c6d0"/>${eye(40, 54)}${eye(60, 54)}<circle cx="50" cy="88" r="6" fill="#ef7f92"/>`],
  // whole animals
  olifant: ['Olifant', `<path d="M88 34q-4-14-28-14-16 0-22 6Q14 12 12 40q-1 12-1 26 0 16-6 20 14 6 16-12l1-16q6 6 14 4v26h13V74h20v14h13V60q8-10 6-26z" fill="#93a9c4"/><path d="M38 26q18 8 12 30-14 4-18-12" fill="#b4c6da"/><path d="M88 40q8 6 5 20" fill="none"/>${eye(24, 38)}`],
  giraf: ['Giraf', `<path d="M12 22l8-10 4-9 4 8 14 6-4 6 14 30h28q8 2 8 12v31H78V74H60v22H49V62L28 27z" fill="#f4c04a"/><path d="M42 39l7 14-8-6zM56 60h9v7h-9zM72 60l8 2-3 7-7-2z" fill="#b87333" stroke="none"/><path d="M88 62q6 6 4 16" fill="none"/>${eye(26, 18, 2.4)}`],
  vis: ['Vis', `<path d="M70 50L94 26q-6 24 0 48z" fill="#ef7f2d"/><path d="M34 28q14-18 28-10l-4 14zM40 70q6 14 18 12l2-12z" fill="#ef7f2d"/><path d="M6 50q34-44 70 0-36 44-70 0z" fill="#f9a83c"/><path d="M34 32q10 18 0 36" fill="none"/>${eye(23, 45)}`],
  slak: ['Slak', `<path d="M4 84q4-14 14-16l-1-18q-1-10 8-10t10 12l3 16h44q12 2 14 16z" fill="#f0cf9a"/><circle cx="58" cy="46" r="29" fill="#d96f5a"/><path d="M58 46q8-6 10 4t-12 10-16-14 18-19 22 17" fill="none"/><path d="M20 41l-7-17M29 40l3-18" fill="none"/><circle cx="12" cy="22" r="4" fill="#f0cf9a"/><circle cx="33" cy="20" r="4" fill="#f0cf9a"/>${eye(24, 52, 2.4)}`],
  vlinder: ['Vlinder', `<path d="M48 46Q30 6 10 14q-12 14 6 34-10 10-4 28 18 12 36-22zM52 46Q70 6 90 14q12 14-6 34 10 10 4 28-18 12-36-22z" fill="#9a69cf"/><circle cx="25" cy="30" r="7" fill="#ffd23c"/><circle cx="75" cy="30" r="7" fill="#ffd23c"/><circle cx="26" cy="64" r="5" fill="#f4a9b4"/><circle cx="74" cy="64" r="5" fill="#f4a9b4"/><path d="M48 30Q44 14 36 10M52 30q4-16 12-20" fill="none"/><ellipse cx="50" cy="52" rx="6" ry="25" fill="#5c4470"/>`],
  schildpad: ['Schildpad', `<path d="M70 58q4-22 18-20 10 4 6 16-6 12-22 14z" fill="#8cc46a"/><path d="M22 66h14v18H22zM58 66h14v18H58zM4 72q6-10 14-10v10z" fill="#8cc46a"/><path d="M10 68q4-42 34-42t34 42z" fill="#4f9a5a"/><path d="M34 30L28 66M54 30l6 36M18 48h52" fill="none"/>${eye(86, 47, 2.6)}`],
  eend: ['Eend', `<path d="M7 52q10 6 24 0 9-4 14-7-9-9-6-22 5-16 22-16 18 1 20 18 1 9-4 16 15 9 13 25-3 23-37 23-42 0-46-37z" fill="#f7c22f"/><path d="M78 21q16 0 17 7-8 8-19 5z" fill="#ef7f2d"/><path d="M34 62q12 14 29 2" fill="none"/>${eye(62, 24)}`],
  // on wheels, in the air, on the water
  auto: ['Auto', `<path d="M6 68V54q0-7 8-8l14-2 10-17q3-5 9-5h14q6 0 9 5l9 17 9 2q7 2 7 9v13q0 5-5 5H11q-5 0-5-5z" fill="#e8503f"/><path d="M37 43l8-13h6v13zM57 43V30h6l8 13z" fill="#e3f4fc"/>${wheel(27, 73, 12)}${wheel(75, 73, 12)}`],
  bus: ['Bus', `<path d="M5 24q0-8 8-8h72q10 0 10 12v45H5z" fill="#f7c22f"/><path d="M12 27h14v17H12zM32 27h14v17H32zM52 27h14v17H52zM73 27h15v26H73z" fill="#e3f4fc"/><path d="M5 58h62" fill="none"/>${wheel(25, 75)}${wheel(75, 75)}`],
  vrachtwagen: ['Vrachtwagen', `<path d="M4 18h56v54H4z" fill="#3f8fd6"/><path d="M60 38h18q5 0 8 6l10 16v12H60z" fill="#e8503f"/><path d="M68 45h9l7 13H68z" fill="#e3f4fc"/><path d="M14 45h36" fill="none" stroke="#8cc4f0" stroke-width="6"/>${wheel(22, 75)}${wheel(78, 75)}`],
  trekker: ['Trekker', `<path d="M24 14h34v32h30q6 0 6 8v20H16V48h8z" fill="#58ad4a"/><path d="M31 21h20v25H31z" fill="#e3f4fc"/><path d="M76 46V24h6v22z" fill="#4a4048"/>${wheel(30, 70, 21)}${wheel(82, 80, 12)}`],
  boot: ['Boot', `<path d="M47 6v62h6V6z" fill="#b98a58"/><path d="M57 12q32 22 34 48H57zM43 22Q22 40 16 60h27z" fill="#fffaf2"/><path d="M6 68h88q-6 24-22 24H28Q12 92 6 68z" fill="#e8503f"/>`],
  raket: ['Raket', `<path d="M33 58L14 80v12l22-8zM67 58l19 22v12l-22-8z" fill="#3f8fd6"/><path d="M42 84h16l-8 14z" fill="#f7a02f"/><path d="M50 3q22 18 20 50-1 20-8 31H38q-7-11-8-31Q28 21 50 3z" fill="#f2f0ee"/><path d="M50 3q12 10 17 26H33Q38 13 50 3z" fill="#e8503f"/><circle cx="50" cy="48" r="9" fill="#8cc4f0"/>`],
  // to eat
  appel: ['Appel', `<path d="M50 30q-10-8-24-3Q8 36 13 62q8 32 28 32 5 0 9-3 4 3 9 3 20 0 28-32 5-26-13-35-14-5-24 3z" fill="#e8503f"/><path d="M50 30q-1-14 6-22" fill="none" stroke-width="5"/><path d="M57 18q8-14 24-10-6 14-24 10z" fill="#58ad4a"/><path d="M24 50q0-8 7-12" fill="none" stroke="#f9b0a4" stroke-width="5"/>`],
  peer: ['Peer', `<path d="M50 20q15 0 17 18 2 10 10 19 11 14 2 27-10 11-29 11t-29-11q-9-13 2-27 8-9 10-19 2-18 17-18z" fill="#b5cc4a"/><path d="M50 21q-1-10 4-17" fill="none" stroke-width="5"/><path d="M55 14q10-11 23-5-8 11-23 5z" fill="#58ad4a"/>`],
  kers: ['Kersen', `<path d="M29 58Q34 26 62 10 66 34 73 60" fill="none" stroke="#58803a" stroke-width="5"/><path d="M62 10q16-10 32 4-16 12-32-4z" fill="#58ad4a"/><circle cx="27" cy="73" r="20" fill="#d8343f"/><circle cx="73" cy="75" r="20" fill="#d8343f"/><path d="M17 69q2-7 8-9M63 71q2-7 8-9" fill="none" stroke="#f9b0a4"/>`],
  wortel: ['Wortel', `<path d="M48 32Q30 22 26 6q16 2 22 14Q48 8 54 2q8 8 4 20 8-10 20-10-2 14-22 20z" fill="#58ad4a"/><path d="M34 34q16-10 34 0 6 6 2 16L54 92q-4 8-8 0L31 50q-3-10 3-16z" fill="#ef7f2d"/><path d="M34 50h12M68 58H56M42 72h9" fill="none"/>`],
  ijsje1: ['IJsje met één bol', `${cone}${scoop(41, '#f7b6c4', 22)}`],
  ijsje2: ['IJsje met twee bollen', `${scoop(24, '#fff1c9')}${cone}${scoop(46, '#f7b6c4')}`],
  ijsje3: ['IJsje met drie bollen', `${scoop(17, '#b9dfa5', 15)}${cone}<circle cx="33" cy="43" r="17" fill="#f7b6c4"/><circle cx="67" cy="43" r="17" fill="#a9713f"/>`],
  // in the sky and in the garden
  ster: ['Ster', `<path d="M50 5l14 29 32 5-23 23 5 32-28-15-28 15 5-32L4 39l32-5z" fill="#ffd23c"/>${eye(41, 50)}${eye(59, 50)}<path d="M41 60q9 9 18 0" fill="none"/>`],
  maan: ['Maan', `<path d="M62 6Q26 8 18 44t24 47q22 8 42-8-32 2-38-26T62 6z" fill="#ffe28a"/>${eye(34, 44)}<path d="M32 62q6 7 13 3" fill="none"/>`],
  bloem: ['Bloem', `<path d="M50 60v36" fill="none" stroke="#4b8f3f" stroke-width="6"/><path d="M50 86q-6-16-26-14 4 16 26 14zM50 80q6-14 24-11-4 14-24 11z" fill="#58ad4a"/><circle cx="50" cy="16" r="13" fill="#f08bb0"/><circle cx="70" cy="30" r="13" fill="#f08bb0"/><circle cx="62" cy="52" r="13" fill="#f08bb0"/><circle cx="38" cy="52" r="13" fill="#f08bb0"/><circle cx="30" cy="30" r="13" fill="#f08bb0"/><circle cx="50" cy="35" r="11" fill="#ffd23c"/>`],
  boom: ['Boom', `<path d="M42 58h16v36H42z" fill="#a0683a"/><path d="M28 66Q6 64 8 44q2-14 16-16Q30 5 52 6q22 2 25 22 16 3 15 20-2 18-22 18z" fill="#58ad4a"/>`],
  spar: ['Kerstboom', `<path d="M43 80h14v15H43z" fill="#a0683a"/><path d="M50 4l20 26H60l20 26H68l20 26H12l20-26H20l20-26H30z" fill="#2f8a56"/><circle cx="44" cy="44" r="4" fill="#ffd23c"/><circle cx="60" cy="66" r="4" fill="#e8503f"/><circle cx="34" cy="70" r="4" fill="#8cc4f0"/>`],
  paddenstoel: ['Paddenstoel', `<path d="M37 52h26q-2 22 6 40H31q8-18 6-40z" fill="#fbeeda"/><path d="M6 54q2-46 44-46t44 46q-44 12-88 0z" fill="#e8503f"/><circle cx="34" cy="30" r="8" fill="#fffaf2"/><circle cx="63" cy="25" r="7" fill="#fffaf2"/><circle cx="74" cy="44" r="6" fill="#fffaf2"/><circle cx="50" cy="46" r="6" fill="#fffaf2"/>`],
  // at home
  huis: ['Huis', `<path d="M66 12h12v26H66z" fill="#a0683a"/><path d="M16 46h68v48H16z" fill="#ffe9b5"/><path d="M50 8L4 50h92z" fill="#e8503f"/><path d="M42 66h17v28H42z" fill="#3f8fd6"/><path d="M23 60h12v12H23zM66 60h12v12H66z" fill="#e3f4fc"/>`],
  paraplu: ['Paraplu', `<path d="M50 40v42q0 12-10 12T30 84" fill="none" stroke="#8a5a36" stroke-width="6"/><path d="M50 4v8" fill="none" stroke-width="6"/><path d="M5 54Q10 11 50 11t45 43q-8-9-16 0-7-9-14 0-8-9-15 0-7-9-15 0-7-9-14 0-8-9-16 0z" fill="#9a69cf"/>`],
};
export const KINDS = Object.keys(PICS);
export const nameOf = (id) => PICS[id][0];
export const art = (id) => `<svg viewBox="-3 -3 106 106" aria-hidden="true"><g stroke="${INK}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round">${PICS[id][1]}</g></svg>`;

// Outlines that look alike, for the later rounds.
export const ALIKE = [
  ['kat', 'hond', 'konijn', 'beer', 'muis'],
  ['auto', 'bus', 'vrachtwagen', 'trekker'],
  ['ijsje1', 'ijsje2', 'ijsje3'],
  ['appel', 'peer', 'kers', 'wortel'],
  ['boom', 'spar', 'bloem', 'paddenstoel'],
];
export const ROUNDS = 5;
const mix = (a, R) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const groupOf = (id) => ALIKE.findIndex((g) => g.includes(id));
// Round 0 to 4: { pics, shadows }, the same pictures in two orders. The first two rounds have nothing that looks alike, the
// others have a few that do. `plays` makes it a little fuller, up to a limit; `seen` is what was there before in this game.
export function round(k, plays = 0, R = Math.random, seen = []) {
  const more = Math.min(2, plays), count = [3, 4, 4, 4, 5][k] + (k === 0 ? Math.min(1, more) : k === 4 ? Math.min(1, more) : more > 1 ? 1 : 0);
  const pool = mix(KINDS, R).sort((a, b) => seen.includes(a) - seen.includes(b)), pics = [];
  if (k >= 2) {
    const free = mix(ALIKE, R).sort((a, b) => a.filter((x) => seen.includes(x)).length - b.filter((x) => seen.includes(x)).length)[0];
    pics.push(...mix(free, R).slice(0, k === 2 ? 2 : k === 3 ? 4 : 3));
  }
  for (const id of pool) if (pics.length < count && !pics.includes(id) && !pics.some((q) => groupOf(q) >= 0 && groupOf(q) === groupOf(id))) pics.push(id);
  let shadows = mix(pics, R);
  while (shadows.every((x, i) => x === pics[i])) shadows = mix(pics, R);
  return { pics: mix(pics, R), shadows };
}
