// Zoom & pan for the full-screen scene <svg>, done by rewriting its viewBox.
//
// Why the viewBox and not a CSS transform: the browser keeps hit-testing,
// getBoundingClientRect() and stroke rendering exact at every zoom level, and the
// <svg> element itself never moves, so the page layout is unaffected.
//
// The <svg> fills the whole screen, whatever its shape, so the viewBox always has
// the ELEMENT's aspect ratio, not the scene's. Zoom is measured relative to
// "cover": at zoom 1 the 1600×1000 scene exactly covers the element (on a phone in
// portrait most of the scene is then off to the sides and you pan to it), and the
// maximum is MAX× that. State is kept as { x, y, z } = the scene point under the
// element's centre + the zoom, so a resize or rotation keeps what you were looking
// at in the middle and only re-clamps.
//
// The UI floats on top of the scene. `insets()` reports how many px each overlay
// band takes (top bar, tray, side buttons, safe areas); the pan clamp lets each
// scene edge travel that far inwards, so anything hiding under an overlay can be
// dragged out into the clear area — that is what keeps every object reachable.
//
// Input model (pointer events, so mouse, pen and touch share one code path):
//   one pointer, moved < TAP_SLOP px      → tap (and two quick taps → double tap)
//   one pointer, moved ≥ TAP_SLOP px      → drag-pan (never a tap)
//   two pointers                          → pinch-zoom + pan around the midpoint
//   mouse wheel / trackpad pinch          → zoom at the cursor
//   …but a second tap that lands on something to find is a tap, not a zoom, and a
//   finger that never moved still taps while another one rests on the glass.
// Only events that start ON the scene count: taps on overlay UI never reach it.
//
// Smoothness: rewriting the viewBox repaints a few thousand shapes, far too slow to do
// per frame on a phone. So while the view MOVES the picture that is already painted is
// slid and scaled as one GPU layer ("glide": the bitmap of js/cover.js when it is ready, else
// the svg itself), and once it stops the viewBox is written
// and the transform dropped in the same frame ("settle"), which is crisp and lands on
// the same pixels. `st` is always the true view; toScene() and the browser's own hit
// testing agree with it in both phases.

const TAP_SLOP = 8;          // px a finger may wobble before a tap becomes a drag
const QUICK_MS = 250;        // a touch this short …
const QUICK_SLOP = 15;       // … may slide this far and still be a tap (a fast thumb rolls)
const REST_MS = 500;         // of several fingers down, only one lifted within this long taps
const SETTLE_MS = 120;       // no movement for this long → redraw crisp …
const SETTLE_HELD_MS = 400;  // … or this long while a finger is still down (it may move on)
const DOUBLE_MS = 320;       // max gap between the two taps of a double tap
const DOUBLE_PX = 32;        // max distance between them
const FIT_MARGIN = 1.2;      // ensureVisible leaves this much air around a circle (incl. its pulse)
const EDGE_PX = 12;          // …and keeps it at least this far from an overlay
const EDGE_SLACK = 24;       // every scene edge may also come this many px in from the screen edge,
                             // so an object hidden right at the edge (a round-2 spot) can be dragged
                             // away from the bezel / rounded corner instead of being tapped on it

export function createViewport(svg, opts) {
  const W = opts.width, H = opts.height;
  const MIN = 1, MAX = opts.maxZoom || 4;
  const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };
  const insets = () => opts.insets?.() || NO_INSETS;
  const box = opts.box || svg.parentElement;   // layout box the svg fills (transform-free size)

  let st = { x: W / 2, y: H / 2, z: 1 };
  let size = { w: 0, h: 0 };
  let raf = 0;
  const pointers = new Map();
  let gesture = null;
  let lastTap = null;
  let drawn = null;      // the state the current viewBox shows
  let glideFx = null;    // the animation object that carries the glide transform
  let gliding = false;
  let covered = false;   // this glide moves the cover (js/cover.js), not the svg
  let settleT = 0;
  let frozen = [];       // ambient-animated elements held still during a glide

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ready = () => size.w > 0 && size.h > 0;
  const base = () => Math.max(size.w / W, size.h / H) || 1;   // px per scene unit at zoom 1
  const upp = (z) => 1 / (base() * z);                         // scene units per px

  function measure() { size = { w: box.clientWidth, h: box.clientHeight }; }

  function vbOf(s) {
    const u = upp(s.z), w = size.w * u, h = size.h * u;
    return { x: s.x - w / 2, y: s.y - h / 2, w, h };
  }

  // At rest: the viewBox carries the view, no transform.
  function apply() {
    clearTimeout(settleT);
    if (!ready()) return;
    const v = vbOf(st);
    svg.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
    drawn = { ...st };
    opts.onView?.(v);
    if (gliding) {
      gliding = false;
      if (covered) { covered = false; opts.cover.move(v, size); opts.cover.rest(); }
      if (glideFx) glideFx.cancel(); else svg.style.transform = '';
      glideFx = null;
      for (const n of frozen) n.style.animationPlayState = '';
      frozen = [];
    }
    opts.onChange?.(st.z);
  }

  // In motion: move the painted picture instead. A paused animation whose keyframes are
  // replaced carries the transform, because Chromium then updates only the compositor;
  // the same value through style.transform re-layers the whole scene every frame.
  // It exists only during the glide: at rest it would leave some scenes slightly blurred.
  function setTransform(t) {
    const kf = [{ transform: t }, { transform: t }];
    if (glideFx) glideFx.effect.setKeyframes(kf);
    else if (svg.animate && window.KeyframeEffect?.prototype.setKeyframes) {
      glideFx = svg.animate(kf, { duration: 1e6, fill: 'both' });
      glideFx.pause();
    } else svg.style.transform = t;
  }
  function glide() {
    if (!ready()) return;
    if (!drawn) { apply(); return; }
    if (!gliding) {
      gliding = true;
      covered = !!opts.cover?.ready;
      if (covered) opts.cover.show();
      // Running ambient animations would cost that same re-layering on every frame.
      frozen = !opts.ambient ? [] : (svg.getAnimations?.({ subtree: true }) || [])
        .map((a) => a.effect?.target).filter((n) => n?.closest(opts.ambient));
      for (const n of frozen) n.style.animationPlayState = 'paused';
    }
    const v = vbOf(st);
    opts.onView?.(v, true);
    if (covered) opts.cover.move(v, size);
    else {
      const k = st.z / drawn.z, u = upp(st.z);
      const tx = size.w / 2 * (1 - k) + (drawn.x - st.x) / u, ty = size.h / 2 * (1 - k) + (drawn.y - st.y) / u;
      setTransform(`translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${k.toFixed(5)})`);
    }
    clearTimeout(settleT);
    settleT = setTimeout(settleIdle, pointers.size ? SETTLE_HELD_MS : SETTLE_MS);
  }
  function settle() { if (gliding) apply(); }
  // The last finger is off: no reason left to wait the longer "held" time.
  function settleSoon() { if (gliding) { clearTimeout(settleT); settleT = setTimeout(settleIdle, SETTLE_MS); } }
  // Slow frames can outlast the timer: an animation still on its way settles itself.
  function settleIdle() { if (raf) settleT = setTimeout(settleIdle, SETTLE_MS); else settle(); }

  // Zoom within [MIN, MAX]; each scene edge may come inwards by its overlay band.
  function clampState(s) {
    const z = clamp(s.z, MIN, MAX);
    if (!ready()) return { x: s.x, y: s.y, z };
    const u = upp(z), p = insets();
    const hw = size.w * u / 2, hh = size.h * u / 2;
    const lim = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi));
    const e = EDGE_SLACK;
    return {
      x: lim(s.x, hw - (p.left + e) * u, W + (p.right + e) * u - hw),
      y: lim(s.y, hh - (p.top + e) * u, H + (p.bottom + e) * u - hh),
      z,
    };
  }

  function set(s, animate, gesturing = false) {
    const to = clampState(s);
    cancelAnimationFrame(raf); raf = 0;
    if (!animate || opts.reducedMotion?.() || !ready()) { st = to; if (gesturing) glide(); else apply(); return; }
    if (to.x === st.x && to.y === st.y && to.z === st.z) return;   // already there: nothing to animate
    // Interpolate units-per-px linearly (not zoom) so the motion feels even.
    const from = { ...st }, u0 = upp(from.z), u1 = upp(to.z);
    const t0 = performance.now(), D = 300;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D);
      const e = 1 - Math.pow(1 - k, 3);
      st = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        z: 1 / (base() * (u0 + (u1 - u0) * e)),
      };
      if (k < 1) glide(); else apply();
      raf = k < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  }

  const zoom = () => st.z;
  const rect = () => box.getBoundingClientRect();   // not the svg's: that one moves during a glide

  // Client (CSS px) → scene units.
  function toScene(cx, cy) {
    const r = rect(), v = vbOf(st);
    return { x: v.x + (cx - r.left) / (r.width || 1) * v.w, y: v.y + (cy - r.top) / (r.height || 1) * v.h };
  }
  // The same for a place MEASURED on the live svg (getBoundingClientRect of something in it).
  // While the cover moves the svg stays put underneath, still showing the view it was drawn for.
  function measured(px, py) {
    const r = rect(), v = vbOf(covered ? drawn : st);
    return { x: v.x + (px - r.left) / (r.width || 1) * v.w, y: v.y + (py - r.top) / (r.height || 1) * v.h };
  }
  // Scene units per CSS pixel at the current zoom.
  const unitsPerPx = () => upp(st.z);

  // The part of the element no overlay covers, in element px.
  function clearArea() {
    const p = insets();
    return { left: p.left, top: p.top, right: size.w - p.right, bottom: size.h - p.bottom,
      w: Math.max(0, size.w - p.left - p.right), h: Math.max(0, size.h - p.top - p.bottom) };
  }

  // Zoom by `factor`, keeping scene point (sx, sy) where it is on screen.
  function zoomAt(sx, sy, factor, animate, gesturing) {
    const z = clamp(st.z * factor, MIN, MAX);
    const u = upp(st.z), u2 = upp(z);
    set({ x: sx - (sx - st.x) / u * u2, y: sy - (sy - st.y) / u * u2, z }, animate, gesturing);
  }
  // Buttons/keys zoom around the middle of the clear area, not of the element.
  function zoomBy(f) {
    const c = clearArea(), u = upp(st.z);
    zoomAt(st.x + (c.left + c.w / 2 - size.w / 2) * u, st.y + (c.top + c.h / 2 - size.h / 2) * u, f, true);
  }
  // Shift the view this many px, for who drags something to the edge (js/hide.js).
  const panBy = (dx, dy) => set({ x: st.x + dx * upp(st.z), y: st.y + dy * upp(st.z), z: st.z }, false, true);
  const reset = (animate = true) => set({ x: W / 2, y: H / 2, z: MIN }, animate);

  // Largest circle radius (scene units) that fits the clear area at zoom 1.
  function fitRadius() {
    if (!ready()) return Infinity;
    const c = clearArea();
    return Math.min(c.w, c.h) / (2 * FIT_MARGIN) * upp(MIN);
  }

  // Bring a circle (scene units) fully into the clear area: zoom out only if it
  // does not fit, then shift as little as possible (centre it if it is too big).
  function ensureVisible(cx, cy, r, animate = true) {
    if (!ready()) return;
    const c = clearArea();
    let z = st.z;
    const zFit = Math.min(c.w, c.h) / (2 * r * FIT_MARGIN) / base();
    if (z > zFit) z = Math.max(MIN, zFit);
    const u = upp(z);
    const sx = size.w / 2 + (cx - st.x) / u, sy = size.h / 2 + (cy - st.y) / u, R = r / u;
    const m = EDGE_PX + R * 0.08;   // the hint ring pulses up to 8% larger
    const shift = (pos, lo, hi) => {
      if (2 * (R + m) > hi - lo) return (lo + hi) / 2 - pos;   // too big: centre
      if (pos - R < lo + m) return lo + m - (pos - R);
      if (pos + R > hi - m) return hi - m - (pos + R);
      return 0;
    };
    const dx = shift(sx, c.left, c.right), dy = shift(sy, c.top, c.bottom);
    if (z === st.z && dx === 0 && dy === 0) return;
    set({ x: st.x - dx * u, y: st.y - dy * u, z }, animate);
  }

  // Element resized / rotated: keep the centre and zoom, re-clamp.
  function resize() {
    const was = ready();
    measure();
    if (!ready()) return;
    if (!was) st = { x: W / 2, y: H / 2, z: MIN };
    cancelAnimationFrame(raf); raf = 0;
    st = clampState(st);
    apply();
  }
  // Overlay sizes changed: re-clamp unless an animation is already heading somewhere.
  function refresh(animate = false) {
    if (raf || !ready()) return;
    set(st, animate);
  }

  // ---- pointer input ---------------------------------------------------------

  function startPinch() {
    const [a, b] = [...pointers.values()];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    gesture = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, p0: toScene(mx, my), z0: st.z };
  }
  function startPan(p) {
    gesture = { type: 'pan', sx: p.x, sy: p.y, st0: { ...st } };
  }

  // Browsers move a touch that lands within a fingertip (~10–15 px) of a button onto that
  // button, unless what is under the finger is clickable itself. Being clickable is all
  // this listener is for: without it a tap on an object just above the tray handle folded
  // the tray (or, near the bulb, took a hint) and the scene never heard of it.
  svg.addEventListener('click', () => {});

  // On the box: mid-glide the svg may not reach every corner of it.
  box.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // A new primary pointer means no other finger/mouse is down: anything still in
    // the map is a stale entry whose up event never reached us, and must not turn
    // this tap into a phantom pinch.
    if (e.isPrimary && pointers.size) { pointers.clear(); gesture = null; }
    try { svg.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, still: true });
    cancelAnimationFrame(raf); raf = 0;
    if (pointers.size === 1) {
      gesture = { type: 'tap', sx: e.clientX, sy: e.clientY, st0: { ...st } };
    } else if (pointers.size === 2) {
      startPinch();
    }
  });

  svg.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p || !gesture) return;
    p.x = e.clientX; p.y = e.clientY;
    const moved = Math.hypot(p.x - p.x0, p.y - p.y0);
    if (moved >= TAP_SLOP) p.still = false;
    if (moved >= QUICK_SLOP) p.far = true;
    if (gesture.type === 'tap' && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) >= TAP_SLOP) {
      if (gesture.rest) { gesture.sx = p.x; gesture.sy = p.y; gesture.st0 = { ...st }; }
      gesture.type = 'pan';
      gesture.fromTap = !gesture.rest;
      // Only a mouse shows the cursor this sets, and it restyles the whole scene.
      if (e.pointerType === 'mouse') svg.classList.add('dragging');
    }
    if (gesture.type === 'pan') {
      const g = gesture, u = upp(g.st0.z);
      set({ x: g.st0.x - (p.x - g.sx) * u, y: g.st0.y - (p.y - g.sy) * u, z: g.st0.z }, false, true);
    } else if (gesture.type === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      // Two fingers that merely rest or tap must not nudge the view. Measured from where they
      // came down: restarting here would compare one finger's new place with the other's old
      // one, and a pure two-finger pan would then zoom a few percent.
      if (!gesture.on) { if (a.still && b.still) return; gesture.on = true; }
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const z = clamp(gesture.z0 * d / gesture.d0, MIN, MAX);
      const r = rect(), u = upp(z);
      const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      // Keep the scene point that started under the fingers' midpoint under it.
      set({ x: gesture.p0.x - (mx - size.w / 2) * u, y: gesture.p0.y - (my - size.h / 2) * u, z }, false, true);
    }
  });

  function end(e) {
    if (!pointers.has(e.pointerId)) return;
    const p = pointers.get(e.pointerId), held = e.timeStamp - p.t0;
    let isTap = false;
    if (e.type === 'pointerup') {
      if (gesture?.type === 'tap') isTap = !gesture.rest || held < REST_MS;
      else if (gesture?.type === 'pinch') isTap = !gesture.on && held < REST_MS;
      else if (gesture?.type === 'pan' && gesture.fromTap && e.pointerType === 'touch' && held < QUICK_MS && !p.far) {
        isTap = true;
        set(gesture.st0, false);   // undo the few px it dragged along
      }
    }
    pointers.delete(e.pointerId);
    if (isTap) handleTap(p.x0, p.y0);
    if (pointers.size === 1 && gesture?.type === 'pinch') {
      // One finger lifted from a pinch: continue as a pan, never as a tap. If the two
      // never moved it was no pinch, and the finger still down is only resting (or is
      // the second of two overlapping taps).
      const q = [...pointers.values()][0];
      if (gesture.on) startPan(q);
      else gesture = { type: 'tap', rest: true, sx: q.x0, sy: q.y0, st0: { ...st } };
    } else if (pointers.size === 0) {
      gesture = null;
      svg.classList.remove('dragging');
      settleSoon();
    }
  }
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('lostpointercapture', (e) => { if (pointers.has(e.pointerId)) end({ type: 'pointercancel', pointerId: e.pointerId }); });
  // Belt and braces: a pointer that ends anywhere else (capture refused, …) is
  // dropped as a cancel — never a tap. The svg's own listener runs first.
  for (const t of ['pointerup', 'pointercancel']) {
    window.addEventListener(t, (e) => { if (pointers.has(e.pointerId)) end({ type: 'pointercancel', pointerId: e.pointerId }); });
  }

  function handleTap(x, y) {
    settle();
    const now = performance.now();
    if (lastTap && now - lastTap.t < DOUBLE_MS && Math.hypot(x - lastTap.x, y - lastTap.y) < DOUBLE_PX && !opts.isTarget?.(x, y)) {
      lastTap = null;
      opts.onDoubleTap?.(x, y);
      if (st.z >= MAX - 0.01) reset(true);
      else { const p = toScene(x, y); zoomAt(p.x, p.y, 2, true); }
      return;
    }
    lastTap = { t: now, x, y };
    opts.onTap?.(x, y);
  }

  box.addEventListener('wheel', (e) => {
    e.preventDefault();
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= 400;
    // ctrlKey = trackpad pinch (small deltas) → more sensitive.
    const f = Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018));
    const p = toScene(e.clientX, e.clientY);
    zoomAt(p.x, p.y, f, false, true);
  }, { passive: false });

  // Safari's own pinch gesture would zoom the page instead of the scene.
  for (const t of ['gesturestart', 'gesturechange']) svg.addEventListener(t, (e) => e.preventDefault());

  box.style.touchAction = 'none';
  // The part of the scene outside the screen is painted too, so a glide can bring it in.
  svg.style.overflow = 'visible';
  svg.style.transformOrigin = '0 0';
  measure();
  return {
    toScene, measured, unitsPerPx, zoom, zoomBy, zoomAt, panBy, reset, ensureVisible, fitRadius, clearArea,
    resize, refresh,
    get view() { return vbOf(st); },
    get moving() { return gliding || pointers.size > 0; },
    cancelGesture() { pointers.clear(); gesture = null; lastTap = null; svg.classList.remove('dragging'); settleSoon(); },
    MAX,
  };
}
