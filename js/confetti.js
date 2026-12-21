// Self-written confetti on a <canvas>. Returns a stop() function.

const COLORS = ['#f6b92b', '#e07a3f', '#e0483e', '#3f9d5a', '#4a90c9', '#b06bd1', '#ffe9b8'];

export function confetti(canvas, { count = 170, duration = 4200 } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener('resize', size);

  const r = (a, b) => a + Math.random() * (b - a);
  const parts = Array.from({ length: count }, (_, i) => {
    // Two bursts from the lower corners plus a gentle rain from the top.
    const fromLeft = i % 3 === 0, fromRight = i % 3 === 1;
    if (fromLeft || fromRight) {
      return {
        x: fromLeft ? -10 : W + 10, y: H * r(0.55, 0.85),
        vx: (fromLeft ? 1 : -1) * r(4, 11), vy: -r(7, 14),
        w: r(6, 10), h: r(9, 15), rot: r(0, 6.3), vr: r(-0.25, 0.25),
        c: COLORS[i % COLORS.length], round: i % 5 === 0, sway: r(0, 6.3),
      };
    }
    return {
      x: r(0, W), y: r(-H * 0.6, -10), vx: r(-1, 1), vy: r(1, 3),
      w: r(6, 10), h: r(9, 15), rot: r(0, 6.3), vr: r(-0.2, 0.2),
      c: COLORS[i % COLORS.length], round: i % 5 === 0, sway: r(0, 6.3),
    };
  });

  const t0 = performance.now();
  let raf = 0;
  let stopped = false;
  const frame = (now) => {
    if (stopped) return;
    const t = now - t0;
    ctx.clearRect(0, 0, W, H);
    const fade = t > duration - 900 ? Math.max(0, (duration - t) / 900) : 1;
    ctx.globalAlpha = fade;
    for (const p of parts) {
      p.vy += 0.18;
      p.vx *= 0.985;
      p.vy = Math.min(p.vy, 4.2);
      p.sway += 0.05;
      p.x += p.vx + Math.sin(p.sway) * 0.7;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.sway)) + 2);
      ctx.restore();
    }
    if (t < duration) raf = requestAnimationFrame(frame);
    else stop();
  };
  raf = requestAnimationFrame(frame);

  function stop() {
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', size);
    ctx.clearRect(0, 0, W, H);
  }
  return stop;
}
