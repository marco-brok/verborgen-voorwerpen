# Scene contract

The game is plain static HTML/CSS/ES modules — no build step, no dependencies — so
it can be served by GitHub Pages as-is. Everything is SVG drawn in code: no image
files, no external fonts, no network requests.

## Scene module

Each scene is one file `js/scenes/<id>.js` with a default export:

```js
export default {
  id: 'keuken',                 // matches the filename
  title: 'De Keuken',           // Dutch, shown in the menu
  subtitle: 'Oma kookt…',       // one short Dutch line
  thumbColor: '#f4c27a',        // menu card accent colour
  width: 1600, height: 1000,    // ALWAYS 1600×1000 (viewBox 0 0 1600 1000)
  background: `<g>…</g>`,       // SVG markup (no <svg> root): the room + lots of clutter
  foreground: `<g>…</g>`,       // OPTIONAL markup drawn ABOVE objects (pointer-events off)
                                //   e.g. a plant leaf or curtain partly covering an object
  defs: `<linearGradient id="keuken-…">…`, // OPTIONAL <defs> content; PREFIX every id with the scene id
  objects: [
    {
      id: 'sleutel',            // unique within the scene, a-z and dashes
      name: 'Sleutel',          // Dutch name shown in the "find these" list
      svg: `<g>…</g>`,          // drawn AROUND THE ORIGIN (0,0), fitting roughly in ±60 units
      x: 812, y: 455,           // where its origin is placed in the 1600×1000 scene
      scale: 0.6,               // optional, default 1
      rotate: -20,              // optional degrees, default 0
    },
    // 14–16 objects per scene. The engine picks 8 at random per round.
  ],
};
```

The engine renders, inside `<svg viewBox="0 0 1600 1000">`:
`<defs>` → background → each object as
`<g class="obj" data-id="…" transform="translate(x y) rotate(r) scale(s)">svg</g>` → foreground.

## Rules for drawing

- Original artwork only. A cosy, flat, slightly cartoonish illustration style:
  solid fills, a darker stroke in the same hue (stroke-width 2–3), soft shadows as
  semi-transparent dark ellipses. No text inside the art except tiny labels.
- **The whole point is that objects are hard but fair to find.** The background must be
  BUSY: dozens of clutter items with similar colours and sizes to the hidden objects
  (decoy shapes). Objects should sit among clutter, be partly tucked behind things
  (via `foreground`), sometimes rotated/small, and use colours that blend in —
  but every object must remain recognisable once you've spotted it, and at least
  ~60% of it must be visible and tappable.
- Objects must be recognisable everyday things a Dutch player can name from the
  list: sleutel, schaar, bril, horloge, kaars, potlood, munt, vlinder, eend, etc.
- Spread objects across the whole canvas (not all in one corner). Don't overlap two
  hidden objects.
- Every `id` you use in `defs`, gradients, clipPaths, etc. MUST start with
  `<sceneId>-` so scenes never collide.
- No `<script>`, no `<image>`, no `<text>` larger than tiny labels, no external refs.
- Aim for a rich scene: background typically 300–800 lines of SVG markup.

## Previewing

A static server runs at http://localhost:8765 (root = this folder).

- `http://localhost:8765/tools/preview.html?scene=keuken` renders a scene as the player sees it.
- Add `&debug=1` to outline every hidden object with a red box and its name.

Screenshot it with Playwright (preinstalled; `require('playwright')` works, `chromium.launch()`
needs no options) — see `tools/shot.mjs`:

```
node tools/shot.mjs keuken            # → /tmp/claude-0/s/168170653390/scratchpad/shots/keuken.png
node tools/shot.mjs keuken debug      # → /tmp/claude-0/s/168170653390/scratchpad/shots/keuken-debug.png
```

## Ambient animation (living scenes)

Scenes may animate their **background and foreground** to feel alive (fire flickers, waves roll,
dust drifts, a cat breathes, curtains sway). Rules:

- **Hidden objects never move.** Nothing inside `objects[].svg` animates, and no animated element
  may cover a hidden object — tap targets and hint positions must stay where they are.
- Put the CSS in an optional `style` string on the scene export (plain CSS, no `<style>` tag). The
  engine injects it once. **Every selector and every `@keyframes` name starts with `.<sceneId>-` /
  `<sceneId>-`** so scenes never collide. Mark animated elements with those classes in the markup.
- Animate only `transform` and `opacity` (GPU-cheap). Never animate filters, blur, paths, gradients or
  layout. Use `transform-box: fill-box; transform-origin: …` for SVG elements. Keep it to roughly
  ≤ 60 animated elements per scene; long, slow, eased loops (2–12 s) with staggered
  `animation-delay` so it never looks mechanical. Subtle beats busy: motion must not distract from
  searching or look like a hint.
- Wrap everything in `@media (prefers-reduced-motion: no-preference) { … }` so reduced-motion users get
  a still scene. The engine pauses all animation while the game is paused (`.is-paused`).
- No SMIL (`<animate>`), no JS — CSS only.
