// The picture that is shown while the scene moves.
//
// The live scene is thousands of SVG shapes. Zooming it means drawing them again at the new
// size, and a slow tablet shows gaps or a flash while it does. So the room is painted ONCE to a
// bitmap, right after the round starts. As soon as the view moves that bitmap lies on top and
// is the only thing that moves; the live scene is redrawn underneath when the view has stopped,
// and only once that has reached the screen the bitmap fades away. A redraw is never visible.
//
// Stacking, bottom to top: the scene <svg> · the dark surround · the cover · the effects <svg> (hint ring, find
// animation: they must stay visible while the view moves) · night · the DOM effects.
//
// Until the bitmap is ready (or if it cannot be made) viewport.js falls back to moving the
// painted svg itself.

const NS = 'http://www.w3.org/2000/svg';
const W = 1600, H = 1000;
// Little memory (deviceMemory: Chromium only) → a smaller bitmap; elsewhere 8 million pixels.
export const WEAK = (navigator.deviceMemory || 8) <= 4;
export const BUDGET = WEAK ? 4.2e6 : 8e6;
// Chromium without a fast graphics chip copies a 2D canvas on every frame; one that only shows
// a finished bitmap does not have that (see js/differences.js).
const STILL = !!navigator.userAgentData && 'OffscreenCanvas' in window && 'ImageBitmapRenderingContext' in window;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

function picture(markup, w, h) {
  const img = new Image();
  return new Promise((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('cover: picture could not be drawn'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}">${markup}</svg>`);
  });
}

// Also for js/hide.js: markup → a canvas that has been drawn on, that canvas as something cheap to move, and its end.
export async function paint(markup, w, h) {
  const img = await picture(markup, w, h);
  const c = STILL ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return c;
}
export function toElement(c) {
  if (!STILL) return c;
  const el = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height });
  el.getContext('bitmaprenderer').transferFromImageBitmap(c.transferToImageBitmap());
  return el;
}
// Give the memory back now, not at some garbage collection.
export function free(el) { if (STILL && el.isConnected) el.getContext('bitmaprenderer')?.transferFromImageBitmap(null); el.width = 0; el.height = 0; }

// A device that cannot keep up while NOTHING moves but the room's own little animations gets a
// still room: they cost it a repaint of the scene per frame. Decided once per visit.
const SLOW_MS = 50;       // median time per frame, over 1.5 s
let judged = false;
async function tooSlow(stop) {
  const gaps = [];
  let last = performance.now();
  for (const end = last + 1500; last < end;) {
    await frame();
    const now = performance.now();
    if (stop() || document.hidden) return null;
    gaps.push(now - last); last = now;
  }
  return gaps.sort((a, b) => a - b)[gaps.length >> 1] > SLOW_MS;
}

export function createCover({ svg, onSlow }) {
  const root = document.createElement('div');
  root.className = 'cover';
  root.setAttribute('aria-hidden', 'true');
  const fx = document.createElementNS(NS, 'svg');
  fx.id = 'scene-fx';
  fx.setAttribute('aria-hidden', 'true');
  fx.setAttribute('preserveAspectRatio', 'none');
  // The dark surround, for when the view is moved past an edge of the room: it hides the live
  // scene there. (Hiding the scene itself would cost a pass over all its layers.)
  const back = document.createElement('div');
  back.className = 'cover-back';
  svg.after(back, root, fx);

  let token = 0;            // the round the bitmap belongs to
  let ready = false;
  let scale = 1;            // layout px per scene unit
  let patches = new Map();  // object id → what the room looks like there without it
  let extras = new Map();   // object that comes later (js/uses.js) → what it looks like there with it
  let busy = 0;
  let mover = null;         // the animation object that carries the cover's transform

  function clear() {
    token++;
    ready = false;
    rest(true);
    for (const c of root.querySelectorAll('canvas')) free(c);
    root.replaceChildren();
    patches = new Map();
    extras = new Map();
  }

  // `full` and `bare` are scene markup with and without the objects to find; `boxes` are those
  // objects' boxes in scene units ({ id, x, y, w, h, later }). An object with `later` is not in the
  // room yet: it is cut out of the bitmap and kept, so that showing it (came()) is one small canvas
  // on top, at once, and never a new painting of the room. `calm()` says nothing is moving now.
  async function prepare({ full, bare, boxes, pxPerUnit, calm }) {
    clear();
    const my = token, stop = () => my !== token;
    const m = Math.min(Math.sqrt(BUDGET / (W * H)), Math.max(1.2, pxPerUnit * 2));
    const w = Math.round(W * m), h = Math.round(H * m);
    const quiet = async () => { do { await wait(250); await frame(); } while (!stop() && !calm()); };
    try {
      await quiet(); if (stop()) return;
      const main = await paint(full, w, h);
      await quiet(); if (stop()) return;
      const without = await paint(bare, w, h);
      if (stop()) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      scale = m / dpr;
      const cut = (from, x, y, pw, ph) => {
        const c = Object.assign(document.createElement('canvas'), { width: pw, height: ph });
        c.getContext('2d').drawImage(from, x, y, pw, ph, 0, 0, pw, ph);
        c.style.cssText = `left:${x / dpr}px;top:${y / dpr}px;width:${pw / dpr}px;height:${ph / dpr}px`;
        return c;
      };
      const wipe = [];
      for (const b of boxes) {
        const x = Math.max(0, Math.floor(b.x * m) - 3), y = Math.max(0, Math.floor(b.y * m) - 3);
        const pw = Math.min(w, Math.ceil((b.x + b.w) * m) + 3) - x, ph = Math.min(h, Math.ceil((b.y + b.h) * m) + 3) - y;
        if (pw < 1 || ph < 1) continue;
        patches.set(b.id, cut(without, x, y, pw, ph));
        if (b.later) { extras.set(b.id, cut(main, x, y, pw, ph)); wipe.push([patches.get(b.id), x, y]); }
      }
      for (const w of wipe) main.getContext('2d').drawImage(...w);
      const el = toElement(main);
      el.style.cssText = `width:${W * scale}px;height:${H * scale}px`;
      without.width = 0; without.height = 0;
      root.append(el);
      for (const id of come) if (extras.has(id)) root.append(extras.get(id));
      for (const id of gone) if (patches.has(id)) root.append(patches.get(id));
      ready = true;
      while (!judged && !stop()) {
        await quiet();
        const slow = await tooSlow(() => stop() || !calm());
        if (slow == null) continue;      // disturbed: look again later
        judged = true;
        if (slow) onSlow?.();
      }
    } catch (e) { console.warn(e); /* viewport.js then moves the svg itself */ }
  }
  let gone = new Set();     // found before the bitmap was finished
  let come = new Set();     // … and what came into the room before that

  function rest(now = false) {
    const my = ++busy;
    if (now) { lie(false); return; }
    // Two frames and a little: by then the redrawn scene is on the screen, even a slow one
    // (requestAnimationFrame itself waits for a heavy frame to finish).
    frame().then(frame).then(() => wait(WEAK ? 200 : 60)).then(frame).then(() => { if (my === busy) lie(false); });
  }
  const lie = (on) => { for (const n of [back, root]) n.classList.toggle('on', on); };

  return {
    fx,
    get ready() { return ready; },
    start(o) { gone = new Set(); come = new Set(); return prepare(o); },
    clear,
    found(id) { gone.add(id); if (ready && patches.has(id)) root.append(patches.get(id)); },
    came(id) { come.add(id); if (ready && extras.has(id)) root.append(extras.get(id)); },
    // The view starts to move: lie on top.
    show() { busy++; lie(true); },
    move(v, size) {
      const s = size.w / v.w;
      const t = `translate(${(-v.x * s).toFixed(2)}px, ${(-v.y * s).toFixed(2)}px) scale(${(s / scale).toFixed(5)})`;
      // A paused animation carries the transform: Chromium then only tells the compositor. The
      // same value in style.transform makes it go through all the scene's layers every frame.
      const kf = [{ transform: t }, { transform: t }];
      if (mover) mover.effect.setKeyframes(kf);
      else if (root.animate && window.KeyframeEffect?.prototype.setKeyframes) {
        mover = root.animate(kf, { duration: 1e6, fill: 'both' });
        mover.pause();
      } else root.style.transform = t;
    },
    rest,
  };
}
