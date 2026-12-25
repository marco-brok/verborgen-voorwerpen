// Draws the small pictures of the colouring pages into js/puzzle-kleur-thumbs.js.
//   node tools/kleur-thumbs.js http://127.0.0.1:8000/      (the game has to be served there)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:8000/';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`${base}tools/puzzle.html?p=kleur`);
  await page.waitForFunction(() => window.__puzzle);
  const thumbs = await page.evaluate(async () => {
    const data = await import('../js/puzzle-kleur-data.js'), game = await import('../js/puzzle-kleur.js');
    const out = {};
    for (const p of data.PAGES) {
      let from = (await game.drawPage(p, window.__puzzle.o.loadScene, 1040)).canvas;
      // Halving keeps the thin lines; one big step would lose half of them.
      for (const long of [520, 210]) {
        const k = long / Math.max(from.width, from.height), to = document.createElement('canvas');
        to.width = Math.round(from.width * k);
        to.height = Math.round(from.height * k);
        const x = to.getContext('2d');
        if (long === 210) { x.fillStyle = '#fff'; x.fillRect(0, 0, to.width, to.height); }
        x.imageSmoothingQuality = 'high';
        x.drawImage(from, 0, 0, to.width, to.height);
        // Once more over itself: thin lines stay dark enough to see.
        if (long === 210) { x.globalCompositeOperation = 'multiply'; x.drawImage(to, 0, 0); }
        from = to;
      }
      out[p.id] = from.toDataURL('image/webp', 0.4);
    }
    return out;
  });
  await browser.close();
  const file = path.join(__dirname, '..', 'js', 'puzzle-kleur-thumbs.js');
  const src = fs.readFileSync(file, 'utf8');
  const lines = Object.entries(thumbs).map(([id, uri]) => `  '${id}': '${uri}',`);
  fs.writeFileSync(file, `${src.slice(0, src.indexOf('export const THUMBS'))}export const THUMBS = {\n${lines.join('\n')}\n};\n`);
  console.log(`${lines.length} pictures, ${Math.round(fs.statSync(file).size / 1024)} kB`);
})();
