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

## Round 2: harder, more replayable (added 2026-12-21)

Player feedback: too easy, finished too quickly. So:

### Hiding spots (`spots`)

An object may list **alternative placements**. The engine picks one placement per object per round
(seeded for the daily puzzle), so the same room plays differently each time.

```js
{
  id: 'sleutel', name: 'Sleutel', svg: `…`,
  x: 812, y: 455, scale: 0.6, rotate: -20,          // spot 0 — the original placement, never change it
  spots: [                                          // OPTIONAL extra placements: spot 1, 2, …
    { x: 120, y: 760, scale: 0.5, rotate: 35, since: '2026-12-23' },
    { x: 1410, y: 300, scale: 0.55, rotate: 0, since: '2026-12-23' },
  ],
}
```

- Each spot is a full placement (`x`, `y`, optional `scale`/`rotate`, default to the object's own).
- Every spot must be **plausible** (the object rests on a surface, hangs on a hook, lies in a drawer,
  etc. — never floating in mid-air) and **hard but fair**: among similar clutter, partly behind
  `foreground`, small or rotated — but ≥ 60% visible and recognisable.
- **No two DIFFERENT objects may overlap in ANY combination of their spots** (otherwise two objects could
  be drawn on top of each other in some round). Spots of the same object may overlap each other.
- No animated element may pass over ANY spot.
- `tools/preview.html?scene=<id>&spot=N` renders every object at its spot N (or spot 0 if it has
  fewer); `&allspots=1` outlines every spot of every object and reports cross-object overlaps in
  `window.__preview.errors`. `node tools/shot.mjs <id> allspots` / `spot1` / `spot2` screenshot those.

### `since` — keep the daily puzzle stable

The daily puzzle is derived from the date and the scene data, so changing data would change today's
(and past) puzzles. Rule: **anything added to a scene that already exists carries `since: 'YYYY-MM-DD'`**
(the first day it may appear in a daily puzzle): new objects, new spots. A **new scene** carries a
top-level `since` (its first daily). Free play ignores `since`; the daily only uses data whose `since` is
≤ that day. For this round, use `since: '2026-12-23'`. Never remove or reorder existing objects or
spots, and never change spot 0 of an existing object.

### Size and difficulty

- Every scene has **20 objects** (new scenes: 20; existing scenes: add 4 new ones to reach 20).
  The engine picks 8 / 10 / 12 targets for Makkelijk / Normaal / Moeilijk.
- Target difficulty is **harder than round 1**: most objects 25–55 px on the 1600×1000 canvas, colour-
  matched to their surroundings, at least a third of them partly tucked behind foreground, plus lots of
  decoys with similar shapes/colours (but never a second instance of the same kind of thing).

## Round 3: story, night, Pip, album (added 2026-12-22)

- **Story** (`js/story.js`, data only): ten chapters in order. `node tools/check-story.mjs` must pass, so
  never rename an object id used there. Free play is never locked by the story.
- **Pip the magpie** is a secret, one per free-play or story round, NOT on the target list and NEVER in the
  daily puzzle. Finding him is a bonus; tapping him is never a miss. The drawing lives once in `js/pip.js`:
  `PIP_SVG` is drawn around the origin, inside x −40…40, y −34…34, facing right. A scene only says where he may
  sit, in a top-level field:
  ```js
  secret: { spots: [ { x, y, scale: 0.6, rotate: 0, flip: false }, … ] }   // exactly 3 spots
  ```
  Transform: `translate(x y) rotate(r) scale(±s s)` (minus when `flip`). Drawn above the objects and below
  `foreground`. Spots perch plausibly, are 35–60 px wide on the canvas, at least 60% visible, never overlap ANY
  spot of ANY object, and no animated element passes over them.
- `tools/preview.html?scene=<id>&secret=N` draws Pip at spot N; `&allspots=1` includes all Pip spots in the
  overlap check. `node tools/shot.mjs <id> secret0|secret1|secret2`.
- **New scenes this round** (`speelgoedwinkel`, `station`) carry `since: '2026-12-26'`. An earlier date would
  start a new daily rotation and move the Kerstkamer away from 25 December.
- `js/pip.js` also exports `PORTRAITS`, an object of SVG strings (viewBox 0 0 200 200, bust on a round
  background) with the keys of `STORY.people`.

## Round 4: other kinds of assignments (added 2026-12-22)

- Free play gets a round type ("Opdracht"), remembered: **Woorden** (as always), **Plaatjes** (for who cannot read yet:
  the tray shows the object's picture in colour with its name small beneath it; times and stars as Woorden), **Schaduw**
  (the tray shows the object's silhouette, no word) and **Raadsel** (a riddle from `js/riddles.js`, keyed by object NAME).
  The daily puzzle and the story always use words.
- **Zoek de verschillen** is a game of its own (`js/differences.js`, own screen): the same room twice, with
  a number of generated differences.
- `node tools/check-riddles.mjs` must pass whenever an object is added or renamed.
- New storage keys never replace old ones; bests are stored separately per round type.

## Round 5: puzzles and the second story (added 2026-12-22)

The menu gets four tabs at the bottom: **Vandaag** (daily, continue story), **Verhaal** (both stories),
**Spelen** (rooms, Zoek de verschillen, puzzles), **Album**. Puzzles are games of their own, each in its own
files, and never touch game.js. They plug in through `js/puzzles.js`, one literal `import()` per puzzle so the
service worker's crawler finds them.

A puzzle module (`js/puzzle-<id>.js`, styles in `css/puzzle-<id>.css`) exports:
```js
export const info = { id: 'leg', title: 'Legpuzzel', tagline: '…', icon: '<svg…>' };   // the card
export function create(o) { return { open() {}, close() {}, best() { return 'Beste tijd 1:23' /* or '' */; } }; }
```
`o` is supplied by the engine: `{ before, store, sceneIds, loadScene, thumbImg, starIcons, fmt, confetti, sfx, buzz,
award, onOpen(screen), goMenu, music: { mood, pause, resume }, isMuted, toggleMute, reduced }`, with the same
meanings as in `createDifferences({…})` in game.js (`sfx(name, …args)`,
`award(medalId)`). `create` builds its screen (`<section class="screen">`) lazily on the first `open()`, calls
`onOpen(screen)` to show it, and `goMenu()` to leave. The module adds its own `<link rel=stylesheet>` only through
index.html (the lead adds the line at the merge). Storage keys: `<id>:…` through `store`.
Medals: export `medals = [{ id, name, how, icon }]` (same fields as js/medals.js); the lead registers them.
`tools/puzzle.html?p=<id>` opens one puzzle on its own with a working `o`, for building and testing.

`before` is the element to insert the screen in front of (`before.before(screen)`), not `mount`, exactly as in
js/differences.js. `thumbImg(scene)` returns an `<img>` of a whole room (drawing it is heavy: turn it into a
bitmap once). `store.get(key, fallback)` / `store.set(key, value)` add the `vv:` prefix themselves.

Added 2026-12-25, with six new puzzles (`kleur`, `weg`, `punten`, `doolhof`, `spoor`, `rugzak`):
- `kids: true` on a line in `js/puzzles.js` puts the card in the row "Voor klein en groot" (`#games-kids`), the
  others go under "Even goed nadenken" (`#games-think`). The order in the file is the order in the menu; the
  colour of a card is in `css/tabs.css`.
- Optional in what `create` returns: `resume()` gives a short text when a game was left halfway (else ''), and
  `resumeAt()` when that was (ms). The menu uses them for "Verder" on the card and for "Ga verder".
- Heavy data stays out of the start of the page: `js/puzzle-kleur-thumbs.js` (written by `tools/kleur-thumbs.js`)
  is only loaded with the gallery; `js/puzzle-rugzak-bags.js` (written by `tools/rugzak-bags.mjs`) holds the first
  200 bags of every level, so that a slow device does not have to make them.
- `js/puzzle-water-boards.js` (2026-12-27, written by `tools/water-make.mjs`) holds all gardens of Waterleiding: 300 of
  every level (Meester 165), each with exactly one solution, then the same ones turned and mirrored. Only add at the end of what
  is there AND keep the old length in the numbering, or every number after it changes.
- `js/puzzle-knikker-runs.js` (2026-12-27, written by `tools/knikker-make.mjs`) holds the runs of Knikkerbaan, then the
  same ones mirrored. How a marble rolls (`roll()` in `puzzle-knikker-data.js`) is part of the puzzle: change a number in
  it and the ways no longer work. It uses no sin or cos, so that it goes the same in every browser.
- `js/puzzle-pakhuis-rooms.js` (2026-12-27, written by `tools/pakhuis-make.mjs`): 150 rooms of every level with the
  fewest pushes each takes, then the same ones mirrored and turned.
- `js/puzzle-parkeer-parks.js` (2026-12-27, written by `tools/parkeer-make.mjs`): 100 car parks of every level with the
  fewest moves each takes, then the same ones upside down.
- `js/puzzle-spiegel-rooms.js` and `js/puzzle-robot-fields.js` (2026-12-27, written by `tools/spiegel-make.mjs` and
  `tools/robot-make.mjs`): 150 of every level, then the same ones mirrored. A field of Pip de robot carries the program it
  was made from; the check runs it.
- `js/puzzle-spoor-tracks.js` (2026-12-30, written by `tools/spoor-make.mjs`): which candidate each track of Spoorbaan
  'grootmeester' is. The other levels make their tracks from the number alone. Meester stops getting harder around track
  30; Grootmeester goes on to about track 150, with curves and not with size, because the squares must stay large enough
  for a finger. New tracks only come after the last one, and `recipe('grootmeester')` and `build()` may never change.
- Kruiswoordpuzzel: `puzzle-kruis-grids.js` names the words of `puzzle-kruis-words.js`. Clues may be improved, words may not go,
  and new puzzles only come after the last one. Check with `node tools/kruis-check.mjs`. The same goes for Cryptogram
  (`puzzle-crypto-*.js`, `tools/crypto-check.mjs`). Both use the board in `puzzle-kruis-play.js`: try both after a change there.
- `mini: true` in `js/puzzles.js` (2026-12-27): a quick game of skill, on the part Minigames of the tab Spelen. Bubblepop
  and Kleuren gieten make their levels themselves from the number (`makeLevel()`): change nothing in it that changes them
  (for Kleuren gieten `solve()` belongs to that: a mix that it cannot solve is dealt again).
- Numbered puzzles never change once they are out: number 12 is the same one for everybody. (One exception, 2026-12-27:
  Spoorbaan moeilijk from 61 on had lost its false track and was remade.) The `*-check.mjs` of
  a puzzle in `tools/` proves that all of them can be solved.

### Locks (`js/locks.js` + `css/locks.css`)

Small puzzles in a dialog over the current screen, used by the second story:
```js
openLock({ mount, title, question, hint, type, answer, items, sfx, buzz, reduced }) → Promise<{ solved, hints, tries }>
//  type 'cijfers'  — combination wheels.            answer: '0725'   (2–5 digits)
//  type 'klok'     — set the hands of a clock.      answer: '3:20'   (12-hour, steps of 5 minutes)
//  type 'volgorde' — tap the pictures in order.     answer: ['ster','maan',…], items: [{ id, label, svg }]  (viewBox 0 0 100 100)
```
A wrong try never costs anything but a shake; after 2 wrong tries the hint is offered, after the hint and 3 more
tries "Laat maar zien" appears, so nobody gets stuck. `solved` is false only when the player closes the lock.
There is a way back to look at the room again (closing), and reopening keeps what was set.

### The second story (`js/story2.js`, data only, played by `js/storymode.js`)

Same shape as js/story.js, with two extra, optional things per chapter:
```js
uses: [{ item: 'sleutel',                  // a target: once found it stays in the player's bag
         at: { x, y, r }, label: 'het laatje', // where it is used: scene units, a real thing drawn in that room
         reveals: ['ring', 'munt'],        // targets that are NOT in the room (nor findable) until then
         text: 'Klik! Het laatje gaat open.' }],
lock: { type, title, question, hint, answer, items },  // opens when everything is found, before the outro
```
- Every fact a lock asks for must be visible in that room (or told in the story) and TRUE: check it on a rendered picture.
- `reveals` objects appear at one of their own existing positions, near `at` where possible.
- No chain may be unsolvable: `node tools/check-story.mjs` checks both stories (targets exist, `item` is not itself
  revealed by its own use, every revealed id is a target, answers have the right form).
- Storage: `vv:story2`. The first story's data and storage do not change.

### Added while building the second story

- One `createStory()` per story (`js/storymode.js`); the first keeps its storage keys, others get their own `id`.
- Optional per use: `also: [{x, y, r}]` — other places where the item works just as well.
- Optional per story: `faces: [who, who]` (menu card) and `ending: { faces, text: [] }` (last screen).
- The page itself never pinch-zooms (`html { touch-action: pan-x pan-y }`). Zooming is the game's.

## Round 6 — twenty rooms

- Ten new rooms, all with `since: '2027-01-02'`: no daily before that day changes.
- `js/scenes/index.js` holds `SCENES` (order), `FRESH` (shown first in the menu, under "Nieuw") and `ROOMS` (title, colour
  and `since` of every room, so the menu and the daily need no room file). After adding or renaming a room:
  `node tools/check-scenes.mjs --write`; `node tools/check-scenes.mjs` must pass.
- Room files load when something shows or plays them; the rest follow one by one a few seconds after the menu, never during
  a round. Do not load all rooms at startup: a cheap tablet stands still for seconds.
- Look-alikes are real things that belong where they lie. Hide by neat company, colour and foreground, not by litter.

## Round 7: cases to solve ("speurzaken", added 2026-12-22)

A case is a loose detective story of about a quarter of an hour: look for traces in a few rooms, listen, think on the
board, point somebody out. No clock, no stars, no penalty: a wrong answer gets a funny reply and brings you further.
**This file does not say who did it, and neither may the menu, a commit message or a screenshot.**

| file | what |
|---|---|
| `js/cases/index.js` | the list of cases, one line each, in the order of the menu |
| `js/cases/<id>.js` | the case, data only: people, clues, cards, rooms with traces, the steps and all texts |
| `js/cases/<id>-art.js`, `-faces.js`, `-menu.js` | the drawings: traces in the room, large cards, portraits, menu card. `-art.js` may join several files; a shape that is evidence in more than one drawing is drawn once (`eendteveel-vormen.js`) |
| `js/casemode.js` | plays the steps, saves, menu card, ending |
| `js/speurbord.js` + `css/speurbord.css` | the cork board: every step where you think, and the large card |
| `js/panels.js` | who says what, one bubble at a time (the two stories use it too) |
| `js/questtray.js` + `css/quest.css` | the tray of a round with traces |
| `tools/check-case.mjs` | proves that the case can be solved in one way only, and that everything is there |
| `tools/bord.html?task=cross&level=samen`, `tools/bord-demo.html?task=flip` | one screen of the board on its own |

- **The drawing is evidence.** What you can see in a room is always true; only people may be wrong. So check every
  sentence against the rendered room before it goes in (a crown that lies somewhere else, a staircase that is not
  there). `rooms.<id>.pin` keeps an object at the place a text talks about.
- `js/scenes/*` never changes for a case. js/casemode.js makes a COPY of the room, with the drawings of the case over it
  and the places left out where an object or Pip would lie on a trace. The daily puzzle and the album know nothing of it.
- `MARKS` in the drawings file puts something on an object of the room (`{ room: { objectId: svg } }`), in the room and in
  the talk where it is given back. `view.alt` tells who cannot see the picture of a question what is on it, and `looks`
  does that for the photos of the people, everybody in the same way: they have to be able to answer too.
- `proof` is the table behind the case: which clue leaves whom. The checker wants exactly one culprit, still exactly one
  when any single clue is missed, and at least two clues against every innocent.
- Two levels: **Samen** (with help: silhouettes, a soft shimmer, faces that answer at once) and **Zelf speuren** (no
  help unless you ask). The same case and the same answer. `only` marks a step for one of the two, `twin` names the step
  that asks the same in the other one: who changes the level there gets that one.
- A step is one of: `talk`, `room`, `card`, `pin`, `quiz`, `trust`, `cross`, `ask`, `photos`, `flip`, `order`, `accuse`, `pair`, `end`.
  `flip` is two photos of one place taken by a machine: switch between them and tap what has changed. `order` is laying
  pictures in the order in which they were taken.
  Everything on the board follows from the step you are at, so a save is only the step and the player's own answers:
  `vv:zaak:<id>` = `{ v, level, step, crossed, trust, wrong, done, ending }`. A damaged save starts the case again.
- What the engine takes from the data, so that nothing about one case stands in js/casemode.js or js/speurbord.js: `helper` (who
  gives the hints), `short` (names under the photos), `fromPip` (portraits from js/pip.js), `evening` (who looks different then),
  `print` (a card that leaves a hand on the board), `ask.teller` (somebody else tells about the faces), `lead` as one text or one
  per level, `more` (extra things in Zelf), `full` (a talk with the room behind it before anybody searched it), `later` on a card
  (from that step on it shows more), `helpAlt` for a help picture, `picture` on an answer, and the pictures, texts and `sound` of
  the ending. In the art file: `UNDER` and `OVER` (under the objects, over the foreground), `FLIP`, `ORDER`, `PICTURES`.
- A new case: the files of the table, a line in js/cases/index.js with literal `import('./…')` paths (sw.js finds the files by
  those), an empty `<section>` for its card in index.html, its id in js/medals.js, and `node tools/check-case.mjs <id>` until it says ok.
- Everything can come late or not at all, a room too. Who has started something else by then is left in peace (`stay` in
  js/casemode.js), and a new question or picture does not listen to the second tap of a double tap.
- What the player has to do is never only in a bubble that goes away. The `lead` of a `room` is one short line (60
  characters at most) that stays in the tray for the whole round and is on the pause card too; the `ask` of a board step
  stays on the board.
- Every room can be searched without a mouse, in every game: `#frame` is one stop of Tab, the arrows move a ring over the
  picture (Shift for small steps) and Enter taps there (`aim` in js/game.js). A drawing never has to do anything for it.
- A round with traces is an ordinary round with `st.quest` (js/game.js). Without it nothing changes for the other games.
  In the page: `#play.quest`, `.tray[data-type="quest"]`, `li.slot` per trace, `.quest-ask` for the question, `.obj.seen`
  and `.seen-mark` for a trace that stays, `.layer-front` for one that lies on the foreground. Who lays something over the
  room makes every `.screen` inert, as js/panels.js does: that is how the engine knows it has to wait.
- Sentences of at most 90 characters, words a child of eight reads. Handwriting is drawn, never a font.

## Round 8: hide it yourself ("Verstop het zelf", added 2026-12-26)

| file | what |
| --- | --- |
| `js/hidecode.js` | the link: eight objects, their places, sizes and turns, and a name, in text after the `#`. Pure logic, no DOM |
| `js/hide.js` + `css/hide.css` | choosing a room, hiding, sending, and the invitation the other one sees |
| `js/qr.js` | the same link as a QR code, made here (no library). `tools/check-qr.mjs` compares it with codes that a real reader has read |
| `tools/check-hide.mjs` | proves that links survive the trip and that old ones still open. Run it after touching a scene's `objects` |

- **Links live in people's chats for years.** `#2` and the first, longer `#v1.` must keep opening. A link names an object by its *index* in `scene.objects`, so
  that list only grows at its end: never sort it, never remove from it. The same goes for `PLACES` in
  js/hidecode.js: a new room is added at its end. Something new in the link means a `#3` next to the others.
- A link is input from outside: `decode()` returns null for anything it does not fully understand, and the name goes through `cleanName()`.
- The round itself is an ordinary one (`startRound(scene, null, { hide })`): only the eight objects are drawn, rules of Normaal, no Pip, no best time.
- Something is fair when 40% of it can be seen. A sunbeam or shadow in the `foreground` (up to 40% opaque) covers nothing.

## Round 9: players ("Wie speelt er?", added 2026-12-28)

| file | what |
| --- | --- |
| `js/players.js` | who plays, and the `store` that every game gets. No DOM. The storage keys are at the top of the file |
| `js/who.js` + `css/who.css` | the layer where you choose, make, change and remove a player, and the `[data-who]` buttons |
| `tools/players-check.mjs` | proves that nobody touches somebody else's things and that old progress stays. Run it after a change in `js/players.js` |

- **Never use `localStorage` in a game**, only `store`: it puts the player in front of the key. Straight to `localStorage` go only
  things of the device (sound, music, the install card); add such a key to `DEVICE` in `js/players.js`, or it goes away with the first player.
- The first player has the old keys without a mark (`vv:medals`), everybody else has `vv:@<id>:medals`. Nothing is ever moved.
- Where somebody begins is in `LEVELS`: what `store.get()` answers for a key that is not there yet. A new game with levels gets its key in
  there, in the form in which the game keeps it. It is not written down, because a key that exists means "has played this".
- Another player means loading the page again. So a game may read what it keeps once, when it is made.
- No names, pictures or levels of players ever leave the device. Who hides something puts their name in the link themselves.

## Round 10: counting what is played (added 2026-12-28)

| file | what |
| --- | --- |
| `js/measure.js` | sends to Umami, on a server of our own. No DOM. The address and the number of the website are at the top |
| `tools/measure-check.mjs` | proves what is sent, that nothing is sent when it may not be, and that every game has both lines |

- We do not load Umami's own script: it could send the address of the page, and a link of Verstop het zelf has a name in it.
- A game gets `o.count`, with its own title already in it, and calls it twice: `o.count?.('begonnen', level)` right after
  `o.onOpen(play)` and `o.count?.('klaar', level)` where it hands out its medal. A third argument may hold `{ kamer, soort }`.
  A new game needs both lines. The `?.` is for `tools/puzzle.html`, which has no counter.
- Going on with something in the same visit is not beginning again; a visit counts once, also when another player loads the page again.
- Nothing about a player, no score, no time, no link. Whoever wants to send more changes the text under Privacy in `index.html` first.
- It only counts on the real address (`HOST`), so never on localhost. When the game moves, `HOST` and `PAGE` move along.
