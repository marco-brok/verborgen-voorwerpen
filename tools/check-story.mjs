// node tools/check-story.mjs [file.js] — checks both stories (or the one in the given file): every target
// exists in its scene, every speaker is known, every chapter can be played to its end and every lock
// can be opened. The rules are in CONTRACT.md, "The second story".
import { PORTRAITS } from '../js/pip.js';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { STORY } from '../js/story.js';

let bad = 0;
const str = (v) => typeof v === 'string' && v.trim() !== '';
const num = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;

function usesProblems(c) {
  const out = [], T = new Set(c.targets), uses = c.uses ?? [];
  if (!Array.isArray(uses)) return ['uses is not a list'];
  const seen = new Set();
  uses.forEach((u, i) => {
    const say = (m) => out.push(`use ${i + 1} (${u.item}): ${m}`);
    if (!T.has(u.item)) say('item is not a target of this chapter');
    for (const at of [u.at, ...(u.also ?? [])]) if (!num(at?.x, 0, 1600) || !num(at?.y, 0, 1000) || !num(at?.r, 1, 300)) say('at (and also) needs x, y inside the room and a radius r');
    if (!str(u.label)) say('no label');
    if (!str(u.text)) say('no text');
    if (!Array.isArray(u.reveals) || !u.reveals.length) { say('reveals nothing'); return; }
    for (const id of u.reveals) {
      if (!T.has(id)) say(`reveals ${id}, which is not a target`);
      if (id === u.item) say('reveals itself');
      if (seen.has(id)) say(`${id} is revealed more than once`);
      seen.add(id);
    }
  });
  if (out.length) return out;
  // Play it: find what is there, use what is found, until nothing changes.
  const have = new Set(c.targets.filter((t) => !seen.has(t)));
  for (let n = -1; n !== have.size;) { n = have.size; for (const u of uses) if (have.has(u.item)) u.reveals.forEach((id) => have.add(id)); }
  const never = c.targets.filter((t) => !have.has(t));
  return never.length ? [`can never be found: ${never.join(', ')}`] : [];
}

function spotProblems(c, s) {
  const out = [];
  for (const [id, n] of Object.entries(c.spot ?? {})) {
    const o = s.objects.find((x) => x.id === id);
    if (!c.targets.includes(id) || !o) { out.push(`spot: ${id} is not a target of this chapter`); continue; }
    const max = o.spots?.length ?? 0;
    if (!Number.isInteger(n) || n < 0 || n > max) out.push(`spot: ${id} has places 0 to ${max}, not ${n}`);
  }
  return out;
}

function lockProblems(l) {
  if (l === undefined) return [];
  const out = [];
  for (const k of ['title', 'question', 'hint']) if (!str(l?.[k])) out.push(`lock: no ${k}`);
  if (l?.type === 'cijfers') {
    if (!/^\d{2,5}$/.test(l.answer) || typeof l.answer !== 'string') out.push('lock: answer must be a string of 2 to 5 digits');
  } else if (l?.type === 'klok') {
    if (!/^([1-9]|1[0-2]):[0-5][05]$/.test(l.answer)) out.push("lock: answer must be like '3:20', in steps of 5 minutes");
  } else if (l?.type === 'volgorde') {
    const ids = Array.isArray(l.items) ? l.items.map((x) => x.id) : [];
    if (ids.length < 2 || new Set(ids).size !== ids.length || !l.items.every((x) => str(x.id) && str(x.label) && str(x.svg))) out.push('lock: items need their own id, a label and an svg');
    if (!Array.isArray(l.answer) || l.answer.length < 2 || new Set(l.answer).size !== l.answer.length || !l.answer.every((x) => ids.includes(x))) out.push('lock: answer must be a list of item ids, each once');
  } else out.push(`lock: unknown type ${l?.type}`);
  return out;
}

async function check(story, name) {
  console.log(`${name}: ${story.title}`);
  const ids = new Set();
  for (const c of story.chapters) {
    const out = [];
    let s;
    try { s = (await import(`../js/scenes/${c.scene}.js`)).default; } catch (e) { console.log(`${c.id} ${c.scene}: scene does not load (${e.code || e.message})`); bad++; continue; }
    if (ids.has(c.id)) out.push('chapter id used twice');
    ids.add(c.id);
    const miss = c.targets.filter((t) => !s.objects.some((o) => o.id === t));
    if (miss.length) out.push(`not in the room: ${miss.join(', ')}`);
    if (c.targets.length !== new Set(c.targets).size) out.push('a target twice');
    const who = [...c.intro, ...c.outro].filter((p) => !story.people[p.who]).map((p) => p.who);
    if (who.length) out.push(`unknown speaker: ${who.join(', ')}`);
    const face = [...c.intro, ...c.outro].filter((p) => p.face && !PORTRAITS[p.face]).map((p) => p.face);   // js/panels.js would quietly show the ordinary one
    if (face.length) out.push(`unknown face: ${face.join(', ')}`);
    out.push(...usesProblems(c), ...spotProblems(c, s), ...lockProblems(c.lock));
    if (out.length) bad++;
    const extra = `${c.uses?.length ? `, ${c.uses.length} to use` : ''}${c.lock ? `, lock ${c.lock.type}` : ''}`;
    console.log(`${c.id} ${c.scene}: ${c.targets.length} targets${extra} ${out.length ? `\n    ${out.join('\n    ')}` : 'ok'}`);
  }
  for (const who of [...(story.faces ?? []), ...(story.ending?.faces ?? [])]) if (!story.people[who]) { bad++; console.log(`unknown face ${who}`); }
  if (story.ending && !(Array.isArray(story.ending.text) && story.ending.text.length && story.ending.text.every(str))) { bad++; console.log('ending: no text'); }
}

const load = async (url) => { const m = await import(url); return m.STORY2 || m.STORY || m.default; };
if (process.argv[2]) await check(await load(pathToFileURL(process.argv[2]).href), process.argv[2]);
else {
  await check(STORY, 'js/story.js');
  const two = new URL('../js/story2.js', import.meta.url);
  if (existsSync(two)) await check(await load(two.href), 'js/story2.js');
  else console.log('js/story2.js is not there yet');
}
process.exit(bad ? 1 : 0);
