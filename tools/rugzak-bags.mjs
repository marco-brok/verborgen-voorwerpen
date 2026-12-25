// Makes the first bags of every level beforehand: node tools/rugzak-bags.mjs [how many, 200]
// Writes js/puzzle-rugzak-bags.js. Run it again after changing a thing or a rule in js/puzzle-rugzak-data.js, and
// node tools/rugzak-check.mjs 1 200 after that. Uses all cores for about a minute.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';

if (!isMainThread) {
  const { brewBag, pack } = await import('../js/puzzle-rugzak-data.js');
  parentPort.postMessage(workerData.map(([level, n]) => [level, n, pack(brewBag(level, n).things)]));
} else {
  const many = +process.argv[2] || 200, cores = Math.min(8, availableParallelism()), jobs = Array.from({ length: cores }, () => []);
  for (let level = 0, k = 0; level < 3; level++) for (let n = 1; n <= many; n++) jobs[k++ % cores].push([level, n]);
  const bags = [[], [], []];
  await Promise.all(jobs.map((job) => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: job });
    w.on('message', (list) => { for (const [level, n, s] of list) bags[level][n - 1] = s; ok(); });
    w.on('error', no);
  })));
  writeFileSync(new URL('../js/puzzle-rugzak-bags.js', import.meta.url), `// Written by tools/rugzak-bags.mjs: the first ${many} bags of every level (pack() in js/puzzle-rugzak-data.js).\n`
    + `export const BAGS = ${JSON.stringify(bags).replaceAll('],[', '],\n[').replaceAll('"', "'")};\n`);
  console.log(`${many} bags of every level`);
}
