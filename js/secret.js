// Pip the magpie: one hidden extra per free-play or story round (CONTRACT.md "Round 3").
//
// The drawing lives in js/pip.js, the places he may sit in each scene's `secret.spots`.
// He is not on the list and tapping him is never a miss. He is added to the scene AFTER it
// is rendered, as the last thing in the objects layer: above the objects, under the
// foreground. He has no `.obj` class, so the rest of the engine does not see him.

const NS = 'http://www.w3.org/2000/svg';
// Only seen if js/pip.js is missing: a plain little bird, so a round still works.
const PLACEHOLDER = '<path d="M-36-4L-8 2C-6-14 12-24 24-14L36-10L25-4C24 16 0 24-12 10Z" fill="#1b2130" stroke="#0a0d14" stroke-width="2"/><circle cx="17" cy="-10" r="2.5" fill="#fff"/>';
const TOL_PX = 12;

export function createSecret({ svg, fxSvg = svg, vp, reduced }) {
  let art = PLACEHOLDER;
  let S = null;                        // { g, found, box } for the current round
  const lastSpot = new Map();          // sceneId → the spot he had last time

  import('./pip.js').then((m) => {
    if (typeof m.PIP_SVG !== 'string') return;
    art = m.PIP_SVG;
    if (S) S.g.firstElementChild.innerHTML = art;
  }).catch(() => { /* the placeholder stays */ });

  const spotsOf = (scene) => (Array.isArray(scene?.secret?.spots) ? scene.secret.spots : [])
    .filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));

  function box() {
    const r = S.g.getBoundingClientRect();
    return { l: r.left, t: r.top, r: r.right, b: r.bottom };
  }

  function hits(cx, cy, near) {
    const b = box(), t = near ? TOL_PX : 0;
    return document.elementFromPoint(cx, cy)?.closest?.('.secret') === S.g
      || (near && cx >= b.l - t && cx <= b.r + t && cy >= b.t - t && cy <= b.b + t);
  }

  function celebrate() {
    const layer = fxSvg.querySelector('.layer-fx');
    S.g.firstElementChild.classList.add('hop');
    if (reduced() || !layer) return;
    const b = box(), a = vp.measured(b.l, b.t), z = vp.measured(b.r, b.b);
    const cx = (a.x + z.x) / 2, cy = (a.y + z.y) / 2, r0 = Math.max(24, (z.x - a.x) / 2);
    const fx = document.createElementNS(NS, 'g');
    fx.innerHTML = `<circle class="burst" cx="${cx}" cy="${cy}" r="${r0}"/><circle class="burst b2" cx="${cx}" cy="${cy}" r="${r0}"/>`;
    layer.append(fx);
    // Black, white and blue feathers, because he is a magpie.
    for (let i = 0; i < 12; i++) {
      const f = document.createElementNS(NS, 'path');
      const w = r0 * 0.16, h = r0 * 0.5, turn = Math.random() * 360;
      f.setAttribute('d', `M${cx} ${cy - h}q${w * 2} ${h} 0 ${h * 2}q${-w * 2} ${-h} 0 ${-h * 2}Z`);
      f.setAttribute('fill', ['#1b2130', '#fbf8f0', '#2f8fa3'][i % 3]);
      f.setAttribute('class', 'spark');
      fx.append(f);
      const ang = i / 12 * Math.PI * 2, d = r0 * (1.5 + Math.random());
      const x = Math.cos(ang) * d, y = Math.sin(ang) * d;
      f.animate([
        { transform: `rotate(${turn}deg) scale(.4)`, opacity: 1 },
        { transform: `translate(${x}px, ${y}px) rotate(${turn + 120}deg) scale(1)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${x * 1.15}px, ${y + r0 * 1.4}px) rotate(${turn + 260}deg) scale(.8)`, opacity: 0 },
      ], { duration: 1500, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    }
    setTimeout(() => fx.remove(), 1600);
  }

  return {
    has: (scene) => spotsOf(scene).length > 0,
    get art() { return art; },
    // Puts him somewhere in the freshly rendered scene. `on` is false for the daily.
    place(scene, on) {
      S = null;
      const spots = on ? spotsOf(scene) : [];
      const layer = svg.querySelector('.layer-objs');
      if (!spots.length || !layer) return;
      let ks = spots.map((_, k) => k);
      if (ks.length > 1) ks = ks.filter((k) => k !== lastSpot.get(scene.id));
      const k = ks[Math.floor(Math.random() * ks.length)];
      lastSpot.set(scene.id, k);
      const p = spots[k], s = Number.isFinite(p.scale) ? p.scale : 0.6;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'secret');
      g.dataset.spot = String(k);
      g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${+p.rotate || 0}) scale(${p.flip ? -s : s} ${s})`);
      g.innerHTML = `<g>${art}</g>`;
      layer.append(g);
      S = { g, found: false };
    },
    // Was this tap (client px) on him? `near` also accepts a tap just beside him. Returns
    // false, 'new' (first time this round, celebrated) or 'again'.
    tap(cx, cy, near = false) {
      if (!S) return false;
      if (!hits(cx, cy, near)) return false;
      const first = !S.found;
      S.found = true;
      if (first) celebrate();
      else {
        const inner = S.g.firstElementChild;
        inner.classList.remove('hop');
        inner.getBoundingClientRect();   // restart the hop
        inner.classList.add('hop');
      }
      return first ? 'new' : 'again';
    },
    // Not found yet and under this point? Lets a quick second tap count instead of zooming.
    waiting: (cx, cy) => !!S && !S.found && hits(cx, cy, true),
    clear() { S = null; },
  };
}
