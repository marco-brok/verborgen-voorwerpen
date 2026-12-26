// What the player has collected: found objects per room, Pip per room, and the medals.
// Pure bookkeeping over the caller's guarded `store` — no DOM. js/album.js shows it.
//
//   vv:album  = { <scene>: [objectId, …] }   every object ever found there, in any mode
//   vv:pip    = [scene, …]                   rooms where Pip was found
//   vv:rounds = [scene, …]                   rooms with at least one finished round
//   vv:medals = { <medalId>: 'YYYY-MM-DD' }  the day it was earned (never taken away)

// `how` is the condition, shown while the medal is still locked.
export const MEDALS = [
  { id: 'eerste', name: 'Eerste speurtocht', how: 'Speel een ronde uit.', icon: 'glass' },
  { id: 'foutloos', name: 'Scherpe blik', how: 'Speel een ronde uit zonder misser.', icon: 'eye' },
  { id: 'meester', name: 'Meesterspeurder', how: 'Haal 3 sterren op Moeilijk.', icon: 'star' },
  { id: 'combo', name: 'Op dreef', how: 'Maak een combo van 5.', icon: 'bolt' },
  { id: 'nacht', name: 'Nachtuil', how: 'Speel een ronde in het donker uit.', icon: 'moon' },
  { id: 'schaduw', name: 'Schaduwjager', how: 'Speel een ronde Schaduw uit zonder misser.', icon: 'shade' },
  { id: 'raadsel', name: 'Raadselmeester', how: 'Speel een ronde Raadsel uit zonder hint.', icon: 'riddle' },
  { id: 'rondreis', name: 'Kind aan huis', how: 'Speel in elke kamer een ronde uit.', icon: 'house' },
  { id: 'honderd', name: 'Verzamelaar', how: 'Vind 100 verschillende voorwerpen.', icon: 'grid' },
  { id: 'kamer', name: 'Kamer compleet', how: 'Vind alle voorwerpen van één kamer.', icon: 'check' },
  { id: 'pip3', name: 'Vogelspotter', how: 'Vind Pip in 3 kamers.', icon: 'feather' },
  { id: 'pipalle', name: 'Pips beste vriend', how: 'Vind Pip in elke kamer.', icon: 'heart' },
  { id: 'week', name: 'Trouwe speurder', how: 'Los 7 dagen op rij de dagpuzzel op.', icon: 'cal' },
  { id: 'verhaal', name: 'Het geheim ontrafeld', how: 'Speel het verhaal uit.', icon: 'key' },
  { id: 'verhaal2', name: 'Alles op zijn plek', how: 'Speel het tweede verhaal uit.', icon: 'bag' },
  { id: 'zaak1', name: 'Speurneus', how: 'Los een speurzaak op.', icon: '<svg viewBox="0 0 24 24"><path d="M4.9 16.6C3.2 9.4 6 3.6 12 3.6s8.8 5.8 7.1 13M8.3 19.4C6.7 12.5 7.6 8 12 8s5.3 4.5 3.7 11.4M12 12.2v8.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' },
  { id: 'zaak2', name: 'Inspecteur', how: 'Los twee speurzaken op.', icon: '<svg viewBox="0 0 24 24"><path d="M4.4 14C4.4 8.4 7.4 5.6 12 5.6s7.6 2.8 7.6 8.4M12 5.6V3.4M12 5.6C9.3 7.6 8.6 10.4 8.6 13M12 5.6c2.7 2 3.4 4.8 3.4 7.4M2.2 15.4c4-2.6 15.6-2.6 19.6 0-1.8 3-5 4-9.8 4s-8-1-9.8-4Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
  { id: 'verstop', name: 'Meesterverstopper', how: 'Verstop zelf acht dingen en stuur de link naar iemand.', icon: 'share' },
  { id: 'verschil', name: 'Dubbel gekeken', how: 'Speel een ronde Zoek de verschillen uit.', icon: 'twins' },
  { id: 'verschilscherp', name: 'Haviksoog', how: 'Speel Zoek de verschillen op Moeilijk zonder misser.', icon: 'target' },
];
// The puzzles bring their own (CONTRACT.md, round 5): added when their modules load.
export function addMedals(more) {
  for (const m of Array.isArray(more) ? more : []) {
    if (m?.id && m.name && m.how && !MEDALS.some((x) => x.id === m.id)) MEDALS.push({ id: m.id, name: m.name, how: m.how, icon: m.icon });
  }
}

const CASES = ['winterdorpje', 'eendteveel'];      // the ids of js/cases/index.js, which is not fetched for this

const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
const dict = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// deps: store · sceneIds (the registry) · diffIds · getBest(scene, diff, night) ·
//       onMedal(medal) — called once for every medal earned while playing.
export function createProgress({ store, sceneIds, diffIds, getBest, onMedal }) {
  const scenes = new Map();     // id → loaded scene, filled as they load

  const found = (id) => list(dict(store.get('album', {}))[id]);
  const pips = () => list(store.get('pip', []));
  const earned = () => dict(store.get('medals', {}));

  function addTo(key, id) {
    const l = list(store.get(key, []));
    if (l.includes(id)) return false;
    store.set(key, [...l, id]);
    return true;
  }

  // Found / total for a loaded room, counting only objects that (still) exist.
  function count(scene) {
    const f = new Set(found(scene.id));
    return { found: scene.objects.filter((o) => f.has(o.id)).length, total: scene.objects.length };
  }

  // Everything a medal can be judged on that is in storage. Older versions of the game stored
  // bests and daily results only, and those already prove some medals. A case (js/casemode.js) keeps
  // that it was solved, for who leaves before the medal comes.
  function proven() {
    const results = Object.values(dict(store.get('daily:results', {}))).filter((r) => r && typeof r === 'object');
    const rooms = new Set([...list(store.get('rounds', [])), ...results.map((r) => r.scene)]);
    const out = new Set();
    for (const id of sceneIds) for (const d of diffIds) for (const night of [false, true]) {
      const b = getBest(id, d, night);
      if (!b) continue;
      rooms.add(id);
      if (night) out.add('nacht');
      if (d === 'moeilijk' && b.stars >= 3) out.add('meester');
    }
    if (rooms.size) out.add('eerste');
    if (sceneIds.every((id) => rooms.has(id))) out.add('rondreis');
    if (results.some((r) => r.misses === 0)) out.add('foutloos');
    if (results.some((r) => r.combo >= 5)) out.add('combo');
    if (dict(store.get('daily:streak', {})).best >= 7) out.add('week');
    const solved = CASES.filter((id) => dict(store.get(`zaak:${id}`, {})).done === true).length;
    if (solved) out.add('zaak1');
    if (solved > 1) out.add('zaak2');

    const p = new Set(pips());
    if (p.size >= 3) out.add('pip3');
    // A room that has not loaded counts as "not found yet"; one without a hiding place does not count.
    if (p.size >= 3 && sceneIds.every((id) => p.has(id) || (scenes.has(id) && !scenes.get(id).secret))) out.add('pipalle');
    let n = 0;
    for (const s of scenes.values()) {
      const c = count(s);
      n += c.found;
      if (c.total && c.found === c.total) out.add('kamer');
    }
    if (n >= 100) out.add('honderd');
    return out;
  }

  // Awards whatever is due. `extra`: ids (or one id) proven by what just happened.
  function award(extra = [], quiet = false) {
    const have = earned();
    const due = new Set([...proven(), ...[].concat(extra)]);
    const fresh = MEDALS.filter((m) => due.has(m.id) && !have[m.id]);
    if (!fresh.length) return [];
    store.set('medals', { ...have, ...Object.fromEntries(fresh.map((m) => [m.id, today()])) });
    if (!quiet) fresh.forEach((m) => onMedal?.(m));
    return fresh;
  }

  return {
    addScene(s) { scenes.set(s.id, s); },
    found, count, award,
    pipIn: (id) => pips().includes(id),
    earned,
    // An object was found (any mode). `_test` and friends stay out of the album.
    find(scene, objId, chain = 0) {
      const extra = chain >= 5 ? ['combo'] : [];
      if (!scene.id.startsWith('_')) {
        const all = dict(store.get('album', {}));
        const l = list(all[scene.id]);
        if (!l.includes(objId)) store.set('album', { ...all, [scene.id]: [...l, objId] });
        else if (!extra.length) return;
      }
      award(extra);
    },
    foundPip(scene) {
      if (!scene.id.startsWith('_') && addTo('pip', scene.id)) award();
    },
    // A round was finished (any mode). Bests and daily results are stored before this.
    round({ scene, misses, stars, diff, night, type, hints }) {
      if (!scene.id.startsWith('_')) addTo('rounds', scene.id);
      const extra = ['eerste'];
      if (misses === 0) extra.push('foutloos');
      if (night) extra.push('nacht');
      if (type === 'schaduw' && misses === 0) extra.push('schaduw');
      if (type === 'raadsel' && hints === 0) extra.push('raadsel');
      if (diff === 'moeilijk' && stars === 3) extra.push('meester');
      award(extra);
    },
    storyDone() { award(['verhaal']); },
    // Totals over the loaded registry rooms, for the menu.
    totals() {
      let f = 0, t = 0;
      for (const id of sceneIds) { const s = scenes.get(id); if (s) { const c = count(s); f += c.found; t += c.total; } }
      const have = earned();
      return { found: f, total: t, medals: MEDALS.filter((m) => have[m.id]).length, medalTotal: MEDALS.length };
    },
  };
}
