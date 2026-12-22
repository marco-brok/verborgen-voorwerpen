// node tools/check-story.mjs — every story target must exist in its scene, every speaker must be known.
import { STORY } from '../js/story.js';
let bad = 0;
for (const c of STORY.chapters) {
  let s; try { s = (await import(`../js/scenes/${c.scene}.js`)).default; } catch (e) { console.log(`${c.id} ${c.scene}: scene does not load (${e.code || e.message})`); bad++; continue; }
  const miss = c.targets.filter((t) => !s.objects.some((o) => o.id === t)), dup = c.targets.length !== new Set(c.targets).size;
  const who = [...c.intro, ...c.outro].filter((p) => !STORY.people[p.who]).map((p) => p.who);
  if (miss.length || dup || who.length) bad++;
  console.log(`${c.id} ${c.scene}: ${c.targets.length} targets`, miss.length || dup || who.length ? { miss, dup, who } : 'ok');
}
process.exit(bad ? 1 : 0);
