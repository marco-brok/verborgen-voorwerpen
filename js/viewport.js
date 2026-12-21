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
// Only events that start ON the svg count: taps on overlay UI never reach it.

const TAP_SLOP = 8;          // px a finger may wobble before a tap becomes a drag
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

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ready = () => size.w > 0 && size.h > 0;
  const base = () => Math.max(size.w / W, size.h / H) || 1;   // px per scene unit at zoom 1
  const upp = (z) => 1 / (base() * z);                         // scene units per px

  function measure() { size = { w: box.clientWidth, h: box.clientHeight }; }

  function vbOf(s) {
    const u = upp(s.z), w = size.w * u, h = size.h * u;
    return { x: s.x - w / 2, y: s.y - h / 2, w, h };
  }

  function apply() {
    if (!ready()) return;
    const v = vbOf(st);
    svg.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
    opts.onChange?.(st.z);
  }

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

  function set(s, animate) {
    const to = clampState(s);
    cancelAnimationFrame(raf); raf = 0;
    if (!animate || opts.reducedMotion?.() || !ready()) { st = to; apply(); return; }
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
      apply();
      raf = k < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  }

  const zoom = () => st.z;
  const rect = () => svg.getBoundingClientRect();

  // Client (CSS px) → scene units.
  function toScene(cx, cy) {
    const r = rect(), v = vbOf(st);
    return { x: v.x + (cx - r.left) / (r.width || 1) * v.w, y: v.y + (cy - r.top) / (r.height || 1) * v.h };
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
  function zoomAt(sx, sy, factor, animate) {
    const z = clamp(st.z * factor, MIN, MAX);
    const u = upp(st.z), u2 = upp(z);
    set({ x: sx - (sx - st.x) / u * u2, y: sy - (sy - st.y) / u * u2, z }, animate);
  }
  // Buttons/keys zoom around the middle of the clear area, not of the element.
  function zoomBy(f) {
    const c = clearArea(), u = upp(st.z);
    zoomAt(st.x + (c.left + c.w / 2 - size.w / 2) * u, st.y + (c.top + c.h / 2 - size.h / 2) * u, f, true);
  }
  const reset = (animate = true) => set({ x: W / 2, y: H / 2, z: MIN }, animate);

  // Largest circle radius (scene units) that fits the clear area at zoom 1.
  function fitRadius() {
    if (!ready()) return Infinity;
    const c = clearArea();
    return Math.min(c.w, c.h) / (2 * FIT_MARGIN) * upp(MIN);
  }

  // Bring a circle (scene units) fully into the clear area: zoom out only if it
  // does not fit, then shift as little as possible (centre it if it is too big).
  function ensureVisible(cx, cy, r) {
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
    set({ x: st.x - dx * u, y: st.y - dy * u, z }, true);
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

  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // A new primary pointer means no other finger/mouse is down: anything still in
    // the map is a stale entry whose up event never reached us, and must not turn
    // this tap into a phantom pinch.
    if (e.isPrimary && pointers.size) { pointers.clear(); gesture = null; }
    try { svg.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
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
    if (gesture.type === 'tap' && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) >= TAP_SLOP) {
      gesture.type = 'pan';
      svg.classList.add('dragging');
    }
    if (gesture.type === 'pan') {
      const g = gesture, u = upp(g.st0.z);
      set({ x: g.st0.x - (p.x - g.sx) * u, y: g.st0.y - (p.y - g.sy) * u, z: g.st0.z }, false);
    } else if (gesture.type === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const z = clamp(gesture.z0 * d / gesture.d0, MIN, MAX);
      const r = rect(), u = upp(z);
      const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      // Keep the scene point that started under the fingers' midpoint under it.
      set({ x: gesture.p0.x - (mx - size.w / 2) * u, y: gesture.p0.y - (my - size.h / 2) * u, z }, false);
    }
  });

  function end(e) {
    if (!pointers.has(e.pointerId)) return;
    const isTap = e.type === 'pointerup' && gesture?.type === 'tap' && pointers.size === 1;
    pointers.delete(e.pointerId);
    if (isTap) handleTap(gesture.sx, gesture.sy);
    if (pointers.size === 1 && gesture?.type === 'pinch') {
      // One finger lifted from a pinch: continue as a pan, never as a tap.
      startPan([...pointers.values()][0]);
    } else if (pointers.size === 0) {
      gesture = null;
      svg.classList.remove('dragging');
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
    const now = performance.now();
    if (lastTap && now - lastTap.t < DOUBLE_MS && Math.hypot(x - lastTap.x, y - lastTap.y) < DOUBLE_PX) {
      lastTap = null;
      opts.onDoubleTap?.(x, y);
      if (st.z >= MAX - 0.01) reset(true);
      else { const p = toScene(x, y); zoomAt(p.x, p.y, 2, true); }
      return;
    }
    lastTap = { t: now, x, y };
    opts.onTap?.(x, y);
  }

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= 400;
    // ctrlKey = trackpad pinch (small deltas) → more sensitive.
    const f = Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018));
    const p = toScene(e.clientX, e.clientY);
    zoomAt(p.x, p.y, f, false);
  }, { passive: false });

  // Safari's own pinch gesture would zoom the page instead of the scene.
  for (const t of ['gesturestart', 'gesturechange']) svg.addEventListener(t, (e) => e.preventDefault());

  measure();
  return {
    toScene, unitsPerPx, zoom, zoomBy, zoomAt, reset, ensureVisible, fitRadius, clearArea,
    resize, refresh,
    get view() { return vbOf(st); },
    cancelGesture() { pointers.clear(); gesture = null; lastTap = null; svg.classList.remove('dragging'); },
    MAX,
  };
}
