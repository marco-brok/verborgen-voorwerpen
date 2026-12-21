// Zoom & pan for the scene <svg>, done by rewriting its viewBox.
//
// Why the viewBox and not a CSS transform: the browser keeps hit-testing,
// getBoundingClientRect() and stroke rendering exact at every zoom level, and the
// <svg> element itself never moves, so the page layout is unaffected.
//
// The <svg> element is always sized to the scene's aspect ratio (see fitFrame in
// game.js), so the viewBox keeps that same ratio and maps 1:1 onto the element.
//
// Input model (pointer events, so mouse, pen and touch share one code path):
//   one pointer, moved < TAP_SLOP px      → tap (and two quick taps → double tap)
//   one pointer, moved ≥ TAP_SLOP px      → drag-pan (never a tap)
//   two pointers                          → pinch-zoom + pan around the midpoint
//   mouse wheel / trackpad pinch          → zoom at the cursor

const TAP_SLOP = 8;          // px a finger may wobble before a tap becomes a drag
const DOUBLE_MS = 320;       // max gap between the two taps of a double tap
const DOUBLE_PX = 32;        // max distance between them

export function createViewport(svg, opts) {
  const W = opts.width, H = opts.height;
  const MIN = 1, MAX = opts.maxZoom || 4;
  let vb = { x: 0, y: 0, w: W, h: H };
  let raf = 0;
  const pointers = new Map();
  let gesture = null;
  let lastTap = null;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function apply() {
    svg.setAttribute('viewBox', `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`);
    opts.onChange?.(zoom());
  }

  // Keep the view inside the scene and the zoom within [MIN, MAX].
  function clampView(v) {
    const w = clamp(v.w, W / MAX, W / MIN);
    const h = w * H / W;
    return { x: clamp(v.x, 0, W - w), y: clamp(v.y, 0, H - h), w, h };
  }

  function set(v, animate) {
    const to = clampView(v);
    cancelAnimationFrame(raf);
    if (!animate || opts.reducedMotion?.()) { vb = to; apply(); return; }
    const from = { ...vb };
    const t0 = performance.now();
    const D = 280;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D);
      const e = 1 - Math.pow(1 - k, 3);
      vb = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        w: from.w + (to.w - from.w) * e,
        h: from.h + (to.h - from.h) * e,
      };
      apply();
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  const zoom = () => W / vb.w;
  const rect = () => svg.getBoundingClientRect();

  // Client (CSS px) → scene units.
  function toScene(cx, cy) {
    const r = rect();
    return { x: vb.x + (cx - r.left) / r.width * vb.w, y: vb.y + (cy - r.top) / r.height * vb.h };
  }
  // Scene units per CSS pixel at the current zoom.
  const unitsPerPx = () => vb.w / (rect().width || 1);

  // Zoom by `factor`, keeping scene point (sx, sy) where it is on screen.
  function zoomAt(sx, sy, factor, animate) {
    const z = clamp(zoom() * factor, MIN, MAX);
    const w = W / z, h = H / z;
    const fx = (sx - vb.x) / vb.w, fy = (sy - vb.y) / vb.h;
    set({ x: sx - fx * w, y: sy - fy * h, w, h }, animate);
  }
  const zoomBy = (f) => zoomAt(vb.x + vb.w / 2, vb.y + vb.h / 2, f, true);
  const reset = (animate = true) => set({ x: 0, y: 0, w: W, h: H }, animate);

  // Make a circle (scene units) fully visible: pan to it, zooming out if needed.
  function ensureVisible(cx, cy, r) {
    const need = r * 2 * 1.2;
    let w = vb.w;
    const minW = Math.max(need, need * W / H);
    if (w < minW) w = minW;
    const fits = w === vb.w && cx - r >= vb.x && cx + r <= vb.x + vb.w && cy - r >= vb.y && cy + r <= vb.y + vb.h;
    if (fits) return;
    const h = w * H / W;
    set({ x: cx - w / 2, y: cy - h / 2, w, h }, true);
  }

  // ---- pointer input ---------------------------------------------------------

  function startPinch() {
    const [a, b] = [...pointers.values()];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    gesture = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, p0: toScene(mx, my), z0: zoom() };
  }
  function startPan(p) {
    gesture = { type: 'pan', sx: p.x, sy: p.y, vb0: { ...vb } };
  }

  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { svg.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cancelAnimationFrame(raf);
    if (pointers.size === 1) {
      gesture = { type: 'tap', sx: e.clientX, sy: e.clientY, vb0: { ...vb } };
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
      const r = rect();
      const g = gesture;
      set({
        x: g.vb0.x - (p.x - g.sx) / r.width * g.vb0.w,
        y: g.vb0.y - (p.y - g.sy) / r.height * g.vb0.h,
        w: g.vb0.w, h: g.vb0.h,
      }, false);
    } else if (gesture.type === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const z = clamp(gesture.z0 * d / gesture.d0, MIN, MAX);
      const w = W / z, h = H / z;
      const r = rect();
      const fx = ((a.x + b.x) / 2 - r.left) / r.width;
      const fy = ((a.y + b.y) / 2 - r.top) / r.height;
      // Keep the scene point that started under the fingers' midpoint under it.
      set({ x: gesture.p0.x - fx * w, y: gesture.p0.y - fy * h, w, h }, false);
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

  function handleTap(x, y) {
    const now = performance.now();
    if (lastTap && now - lastTap.t < DOUBLE_MS && Math.hypot(x - lastTap.x, y - lastTap.y) < DOUBLE_PX) {
      lastTap = null;
      opts.onDoubleTap?.(x, y);
      if (zoom() >= MAX - 0.01) reset(true);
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

  return {
    toScene, unitsPerPx, zoom, zoomBy, zoomAt, reset, ensureVisible,
    get view() { return { ...vb }; },
    cancelGesture() { pointers.clear(); gesture = null; lastTap = null; svg.classList.remove('dragging'); },
    MAX,
  };
}
