// "Wat is er weg?": which things take part, and all the rules that need no screen (tested with node).
// A game is made from one room and a seed: plan() gives the five turns, so a saved game is only the
// room, the seed and how far somebody came.

// Too thin, too pale or too unclear to remember once it is small on the table.
export const UNCLEAR = new Set(['Veer', 'Ganzenveer', 'Paperclip', 'Vliegtuigje', 'Tentharing', 'Theezakje', 'Wasknijper', 'Liniaal',
  'Lepel', 'Theelepel', 'Penseel', 'Blokfluit', 'Tandenborstel', 'Garde', 'Marshmallow', 'Frisbee', 'Schroevendraaier']);

// What looks like what, for the wrong answers on Moeilijk: a shape group and the main colour.
const SHAPES = {
  rond: 'Munt Knikker Donut Stroopwafel Jojo Kompas Wekker Zakhorloge Horloge Tandwiel Ei Appel Peer Ring',
  lang: 'Potlood Sleutel Kaars Zuurstok Toverstaf Wortel Hamer Verrekijker Zaklamp Kam Fles Banaan Lolly Schaar Kaasschaaf Vergrootglas',
  beest: 'Muis Vis Eendje Badeendje Vogeltje Kikker Slak Krab Spin Lieveheersbeestje Hommel Rups Kwal Zeepaardje Zeester Uil Vlinder Teddybeer Dinosaurus Robotje',
  bril: 'Bril Zonnebril Duikbril Masker',
  vlak: 'Envelop Speelkaart Postzegel Treinkaartje Zaadzakje Schatkaart Boekrol Telefoon Koffertje Portemonnee Puzzelstukje Lucifers Kaas Fototoestel',
  kleding: 'Handschoen Want Sok Klompje Slipper Pet Schaatsje Narrenmuts Hogehoed Kroon Paraplu',
  punt: 'IJsje Cupcake Tol Raket Paddenstoel Eikel Dennenappel Belletje Fietsbel Vingerhoed Zandloper Schaakpaard Tuinkabouter Sneeuwpop Peperkoekmannetje',
};
const COLOURS = {
  goud: 'Munt Sleutel Kroon Ring Belletje Trompet Vergrootglas Zakhorloge Kompas Verrekijker Croissant Pretzel Potlood',
  rood: 'Lieveheersbeestje Krab Appel Koffertje Jojo Hartje Watermeloen Zuurstok Want Donut Snoepje Vlinder Lolly',
  geel: 'Eendje Badeendje Banaan Hommel Kaas Zeepaardje Klompje',
  groen: 'Kikker Fles Rups Peer Dinosaurus Slipper Zaklamp',
  grijs: 'Muis Anker Hoefijzer Fluitje Vingerhoed Tandwiel Spin Magneet Fietsbel Ufo Schaar',
  bruin: 'Teddybeer Eikel Dennenappel Paddenstoel Portemonnee Uil Kippenpoot Hamer Slak Stroopwafel',
  wit: 'Ei Sneeuwpop Speelkaart Envelop Dobbelsteen Wc-rol Shuttle Kaars',
  blauw: 'Vis Puzzelstukje Robotje Pet Telefoon Tol',
};
const groupOf = (table) => new Map(Object.entries(table).flatMap(([g, names]) => names.split(' ').map((n) => [n, g])));
const shapeOf = groupOf(SHAPES), colourOf = groupOf(COLOURS);
export const likeness = (a, b) => (shapeOf.has(a) && shapeOf.get(a) === shapeOf.get(b) ? 2 : 0) + (colourOf.has(a) && colourOf.get(a) === colourOf.get(b) ? 1 : 0);

// The things of a room that take part, one of each name.
export const fit = (objects) => [...new Map(objects.filter((o) => !UNCLEAR.has(o.name)).map((o) => [o.name, o])).values()];

// A room must have enough things for a full table and as many wrong answers as are asked.
export const enough = (level, count) => count >= LEVELS[level].max + 5;

export const TURNS = 5;
export const LEVELS = {
  makkelijk: { label: 'Makkelijk', sizes: [3, 3, 4, 4, 5], max: 5, gone: [1, 1, 1, 1, 1], choices: [3, 3, 3, 3, 3], move: false, special: 0, allow: 1 },
  normaal: { label: 'Normaal', sizes: [6, 6, 7, 8, 8], max: 8, gone: [1, 1, 1, 2, 2], choices: [4, 4, 5, 5, 6], move: true, special: 2, allow: 2 },
  moeilijk: { label: 'Moeilijk', sizes: [9, 10, 10, 11, 12], max: 12, gone: [2, 2, 2, 3, 3], choices: [6, 6, 7, 8, 8], move: true, special: 2, allow: 3 },
};

export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The table is a loose grid of places, [along the long side, along the short side].
export const grid = (n) => (n <= 4 ? [2, 2] : n <= 6 ? [3, 2] : n <= 9 ? [3, 3] : [4, 3]);

export function plan(seed, level, names, ramp = 0) {
  const L = LEVELS[level], R = random(seed);
  const shuffle = (a) => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  };
  const used = new Map(names.map((n) => [n, 0])), answered = new Set();
  // What was on the table least often comes first, so every turn brings new things.
  const fresh = (list) => shuffle(list).sort((a, b) => used.get(a) - used.get(b));
  const unanswered = (list) => shuffle(list).sort((a, b) => answered.has(a) - answered.has(b));

  // Two turns that ask something else, not right after one another and never the first.
  const types = Array(TURNS).fill('weg');
  if (L.special) {
    const pairs = shuffle([[1, 3], [1, 4], [2, 4]])[0];
    shuffle(['erbij', 'ruil']).forEach((type, k) => { types[pairs[k]] = type; });
  }

  // A place in the grid with a little wobble of its own.
  const places = (n) => {
    const [a, b] = grid(n);
    const cells = shuffle(Array.from({ length: a * b }, (_, i) => ({ c: i % a, r: Math.floor(i / a) }))).slice(0, n);
    return cells.map((p) => ({ ...p, ju: R() * 2 - 1, jv: R() * 2 - 1, rot: Math.round((R() * 2 - 1) * 14) }));
  };
  const lay = (things) => { const p = places(things.length); return things.map((name, i) => ({ name, ...p[i] })); };
  const spot = (p, n) => { const [a, b] = grid(n); return [(p.c + 0.5) / a, (p.r + 0.5) / b]; };
  // Laid again: the try in which the thing that moved least still moved furthest.
  const relay = (things, old) => {
    const was = new Map(old.map((p) => [p.name, spot(p, old.length)]));
    let best = null, far = -1;
    for (let k = 0; k < 40 && far < 0.3; k++) {
      const next = lay(shuffle(things));
      const least = Math.min(...next.filter((p) => was.has(p.name)).map((p) => Math.hypot(...spot(p, next.length).map((v, i) => v - was.get(p.name)[i]))));
      if (least > far) { far = least; best = next; }
    }
    return best;
  };

  return types.map((type, i) => {
    const size = Math.min(L.max, L.sizes[i] + (ramp ? L.sizes[Math.min(i + 1, TURNS - 1)] - L.sizes[i] : 0));
    const k = type === 'erbij' ? (level === 'moeilijk' ? 2 : 1) : type === 'ruil' ? 2 : L.gone[i];
    const things = fresh(names).slice(0, type === 'erbij' ? size - k : size);
    things.forEach((n) => used.set(n, used.get(n) + 1));
    const before = lay(things);
    // `room`: how many places the grid of the second table is made for.
    const turn = { type, before, after: before, room: before.length, answers: [], choices: [], joke: null };

    if (type === 'ruil') {
      // On Moeilijk two that look alike change places, when there are two.
      const mixed = shuffle(things);
      let pair = [mixed[0], mixed[1]];
      if (level === 'moeilijk') {
        for (const a of mixed) for (const b of mixed) if (a !== b && likeness(a, b) > likeness(...pair)) pair = [a, b];
      }
      const at = new Map(before.map((p) => [p.name, p]));
      turn.answers = pair;
      turn.after = before.map((p) => {
        const to = p.name === pair[0] ? at.get(pair[1]) : p.name === pair[1] ? at.get(pair[0]) : null;
        return to ? { ...to, name: p.name, rot: p.rot } : p;
      });
      return turn;
    }
    if (type === 'erbij') {
      turn.answers = fresh(names.filter((n) => !things.includes(n))).slice(0, k);
      turn.answers.forEach((n) => used.set(n, used.get(n) + 1));
      turn.after = relay([...things, ...turn.answers], before);
      turn.room = turn.after.length;
      return turn;
    }
    turn.answers = unanswered(things).slice(0, k);
    turn.answers.forEach((n) => answered.add(n));
    const left = things.filter((n) => !turn.answers.includes(n));
    turn.after = L.move ? relay(left, before) : before.filter((p) => left.includes(p.name));
    if (L.move) turn.room = turn.after.length;
    const others = shuffle(names.filter((n) => !things.includes(n)));
    if (level === 'moeilijk') {
      const score = new Map(others.map((n) => [n, Math.max(...turn.answers.map((a) => likeness(a, n))) + R() * 0.8]));
      others.sort((a, b) => score.get(b) - score.get(a));
    }
    const wrong = others.slice(0, L.choices[i] - k);
    if (level === 'moeilijk' && R() < 0.5) {
      turn.joke = shuffle(left)[0];
      wrong[wrong.length - 1] = turn.joke;
    }
    turn.choices = shuffle([...turn.answers, ...wrong]);
    return turn;
  });
}

// Wrong tries and hints, never time. All hints together cost one star at most.
export function starsFor(level, wrong, hints) {
  const { allow } = LEVELS[level];
  return Math.max(1, 3 - (wrong <= allow ? 0 : wrong <= allow * 3 ? 1 : 2) - (hints > 0 ? 1 : 0));
}
