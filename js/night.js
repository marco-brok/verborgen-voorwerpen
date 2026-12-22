// Nacht — the room in the dark, with a flashlight.
//
// A DOM overlay between the scene <svg> and the effects layer; nothing in the scene is
// touched, so the dark costs no re-render. It is five pieces moved by ONE transform on
// their parent: a square with the soft-edged beam (a radial gradient) and four plain
// dark slabs around it. Plain slabs because a single screen-and-a-half wide gradient would be a
// huge texture on a phone; a solid-colour layer costs the GPU next to nothing.
//
// Input. The mouse just drags the light along; panning and zooming stay as they are.
// On touch one finger must move the LIGHT instead of the view. viewport.js knows
// nothing about that: this module listens on the frame in the CAPTURE phase and only lets
// through what the viewport should see.
//   one finger, moved < SLOP px  → passed on untouched, so a tap is a tap exactly where
//                                  the finger landed; the light jumps there
//   one finger, moved further    → the viewport is told to forget the gesture; the light
//                                  follows, LIFT px above the finger so the hand is not
//                                  in front of it, and the view pans when the light
//                                  gets near an edge
//   a second finger              → the first one is handed back to the viewport, which
//                                  then sees an ordinary pinch
// The light stays where it was left.

const LIFT = 70;          // px the light floats above the finger
const SLOP = 12;          // px a finger may wobble before it moves the light
const QUICK_MS = 250;     // … and in the first moments it may slide a little further, as in viewport.js
const QUICK_SLOP = 15;
const PAN_SPEED = 620;    // px/s of auto-pan with the light right on the edge
const FOLLOW_MS = 45;     // how lazily the light catches up with a finger

export function createNight({ play, frame, svg, above = svg, vp, reduced, live }) {
  const root = document.createElement('div');
  root.className = 'night-cover';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<i class="n-beam"></i><i class="n-top"></i><i class="n-bottom"></i><i class="n-left"></i><i class="n-right"></i>';
  above.after(root);

  let on = false, lit = false;
  let W = 0, H = 0, R = 0;
  let cur = { x: 0, y: 0 };          // the light, in frame px
  let aim = { x: 0, y: 0 };          // where it is heading
  let mouse = null;                  // last mouse position, null until a mouse is used
  let hint = null;                   // { cx, cy, until } while a hint holds the light
  let raf = 0, last = 0;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const local = (e) => { const r = play.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const beam = () => clamp(Math.min(W, H) * 0.3, 105, 200);

  function put(x, y) {
    cur = { x, y };
    root.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }
  function setBeam(r) {
    R = Math.round(r);
    root.style.setProperty('--r', `${R}px`);
    root.style.setProperty('--far', `${Math.ceil(Math.max(W, H) * 1.5)}px`);
  }
  function measure() {
    const w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    // A rotated phone keeps the light at the same relative place.
    const k = W && H ? { x: w / W, y: h / H } : null;
    W = w; H = h;
    if (!hint) setBeam(beam());
    if (k) { put(cur.x * k.x, cur.y * k.y); aim = { ...cur }; }
  }
  new ResizeObserver(() => { if (on) measure(); }).observe(frame);

  // ---- the loop: runs only while something moves by itself ---------------------------
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0;
    if (!on) return;
    const dt = Math.min(50, now - last); last = now;
    let again = false;
    if (hint) {
      if (now >= hint.until) endHint();
      else {
        // The view may still be gliding towards the ring, so its place is asked every frame.
        const v = vp.view;
        aim = { x: (hint.cx - v.x) / v.w * W, y: (hint.cy - v.y) / v.h * H };
        again = true;
      }
    }
    if (!hint && T.mode === 'light') {
      if (live() && autoPan(dt)) again = true;
      aim = { ...T.light };
    }
    const dx = aim.x - cur.x, dy = aim.y - cur.y;
    if (Math.hypot(dx, dy) < 0.5 || reduced()) { if (dx || dy) put(aim.x, aim.y); } else {
      const k = 1 - Math.exp(-dt / FOLLOW_MS);
      put(cur.x + dx * k, cur.y + dy * k);
      again = true;
    }
    if (again && !raf) raf = requestAnimationFrame(tick);
  }

  // ---- auto-pan ----------------------------------------------------------------------------
  // Pushes the view along while the light is held near an edge of the free part of the
  // screen, faster the closer it gets. Returns true while there is still room to move.
  function autoPan(dt) {
    const c = vp.clearArea();
    // From `slow` (starts to move) to `fast` (full speed), in px. The light hangs above the finger, so
    // the bottom edge has to react early and the top late: otherwise, on a low landscape
    // screen, a finger in the middle would already send the view up.
    const push = (p, slow, fast) => clamp((p - slow) / (fast - slow), 0, 1) ** 1.5;
    const zx = Math.min(84, c.w * 0.2);
    const kx = push(T.light.x, c.right - zx, c.right - 8) - push(T.light.x, c.left + zx, c.left + 8);
    const ky = push(T.light.y, c.bottom - 56, c.bottom - 12) - push(T.light.y, c.top + 8, c.top - 34);
    if ((!kx && !ky) || T.stuck) return false;
    const u = vp.unitsPerPx() * PAN_SPEED * dt / 1000;
    T.stuck = !panBy(kx * u, ky * u);
    return !T.stuck;
  }
  // The viewport has no "pan by" of its own. Zooming in around one point and back out
  // around another is exactly a pan, and goes through the viewport's own clamp.
  function panBy(dx, dy) {
    const mid = () => { const v = vp.view; return { x: v.x + v.w / 2, y: v.y + v.h / 2 }; };
    const a = mid();
    const f = vp.zoom() * 1.2 <= vp.MAX ? 1.2 : 1 / 1.2;
    vp.zoomAt(a.x, a.y, f, false, true);   // true: slide the painted picture, don't repaint
    const b = mid();               // not simply `a`: zooming out may already have clamped
    // Zooming by 1/f around p moves the centre b to b·f + p·(1 − f); solve for p.
    vp.zoomAt((a.x + dx - b.x * f) / (1 - f), (a.y + dy - b.y * f) / (1 - f), 1 / f, false, true);
    const e = mid();
    return Math.hypot(e.x - a.x, e.y - a.y) > 0.05;
  }

  // ---- touch ---------------------------------------------------------------------------------
  // mode: 'tap' (one finger, not moved yet) · 'light' · 'pinch' · 'rest' (one finger left
  // over from a pinch: it does nothing until it clearly moves).
  const T = { fingers: new Map(), mode: null, start: null, light: { x: 0, y: 0 }, stuck: false };
  let replay = false;

  function follow(p) {
    T.light = { x: clamp(p.x, 0, W), y: clamp(p.y - LIFT, 0, H) };
    T.stuck = false;
    run();
  }
  function reset() { T.fingers.clear(); T.mode = null; }

  frame.addEventListener('pointerdown', (e) => {
    if (!on || replay || e.pointerType === 'mouse') return;
    if (e.isPrimary) reset();          // an "up" that never arrived must not linger
    const first = [...T.fingers.entries()][0];
    T.fingers.set(e.pointerId, { cx: e.clientX, cy: e.clientY });
    if (T.fingers.size === 1) {
      T.mode = 'tap';
      T.start = { cx: e.clientX, cy: e.clientY, t: e.timeStamp };
    } else if (T.fingers.size === 2) {
      if (T.mode === 'light' || T.mode === 'rest') {
        // The viewport was told to forget the first finger; give it back where it is now.
        replay = true;
        svg.dispatchEvent(new PointerEvent('pointerdown', {
          pointerId: first[0], pointerType: e.pointerType, isPrimary: true, bubbles: true,
          clientX: first[1].cx, clientY: first[1].cy, button: 0, buttons: 1,
        }));
        replay = false;
      }
      T.mode = 'pinch';
    }
  }, true);

  frame.addEventListener('pointermove', (e) => {
    if (!on || e.pointerType === 'mouse') return;
    const f = T.fingers.get(e.pointerId);
    if (!f) return;
    f.cx = e.clientX; f.cy = e.clientY;
    if (T.mode === 'pinch') return;    // the viewport's business
    e.stopPropagation();
    if (T.mode !== 'light') {
      if (Math.hypot(f.cx - T.start.cx, f.cy - T.start.cy) < (T.mode === 'tap' && e.timeStamp - T.start.t < QUICK_MS ? QUICK_SLOP : SLOP)) return;
      vp.cancelGesture();
      T.mode = 'light';
    }
    follow(local(e));
  }, true);

  function lift(e) {
    if (!T.fingers.delete(e.pointerId)) return;
    if (!on) { reset(); return; }
    if (T.mode === 'tap' && e.type === 'pointerup') {
      const p = local({ clientX: T.start.cx, clientY: T.start.cy });
      if (!hint) { aim = p; put(p.x, p.y); }
    }
    if (T.mode === 'pinch' && T.fingers.size === 1) {
      T.drop = true;
      T.mode = 'rest';
      T.start = { ...[...T.fingers.values()][0] };
    } else if (!T.fingers.size) T.mode = null;
  }
  frame.addEventListener('pointerup', lift, true);
  frame.addEventListener('pointercancel', lift, true);
  // After the viewport has had the event (a tap beside a resting finger must still count):
  // forget the gesture, or the finger left over would go on panning.
  const drop = () => { if (T.drop) { T.drop = false; vp.cancelGesture(); } };
  frame.addEventListener('pointerup', drop);
  frame.addEventListener('pointercancel', drop);

  // ---- mouse -----------------------------------------------------------------------------------
  // Listened to on the window, so the light is already under the pointer when a round starts.
  window.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') mouse = null; }, { capture: true, passive: true });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse = local(e);
    if (!on || hint) { if (hint) hint.moved = true; return; }
    aim = { ...mouse };
    put(mouse.x, mouse.y);
  }, { passive: true });

  // ---- hints -------------------------------------------------------------------------------------
  function endHint() {
    const moved = hint.moved;
    hint = null;
    setBeam(beam());
    if (moved && mouse) aim = { ...mouse };
  }

  return {
    // Called at the start of every round: dark or not.
    start(isNight) {
      on = !!isNight; lit = false; hint = null;
      reset();
      play.classList.toggle('night', on);
      root.classList.remove('lights-on');
      if (!on) return;
      W = H = 0;
      measure();
      const c = vp.clearArea();
      aim = mouse ? { ...mouse } : { x: c.left + c.w / 2, y: c.top + c.h / 2 };
      put(aim.x, aim.y);
    },
    // The hint ring is drawn in the dark scene, so the light itself goes and shows it: it
    // widens to the whole ring and stays on it for as long as the hint lasts.
    hint(cx, cy, r, ms) {
      if (!on) return;
      hint = { cx, cy, until: performance.now() + ms, moved: false };
      setBeam(Math.max(beam(), r / vp.unitsPerPx() / 0.6));
      run();
    },
    // Everything found: somebody switches the lamp on.
    lightsOn() {
      if (!on || lit) return;
      lit = true;
      root.classList.add('lights-on');
    },
    get on() { return on; },
    get light() { return { ...cur, r: R }; },
  };
}
