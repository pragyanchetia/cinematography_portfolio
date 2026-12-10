// Pre-promoted GPU compositor scroll engine (zero mid-scroll layer creation/destruction hitches):
// - Every section stays on its GPU layer ('translate3d(0, 0, 0) scale(1)') instead of toggling transform = ''.
// - Coming up from bottom: rises smoothly from small (0.935) to full size (1.0).
// - Going up out the top: shrinks smoothly from full size (1.0) to small (0.925) toward center ('50% 50%').

const items = new Set();
let rafId = null;
let listening = false;
let ro = null;
let vh = 900;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function measure() {
  const y = window.scrollY;
  vh = window.innerHeight || 900;
  items.forEach((it) => {
    const r = it.outer.getBoundingClientRect();
    it.top = r.top + y;
    it.h = r.height;
    it.last = null;
  });
}

function apply() {
  rafId = null;
  const y = window.scrollY;

  items.forEach((it) => {
    const s = it.inner.style;

    // 1. Hero section: shrinks subtly toward center ('50% 50%') as you scroll down
    if (it.isHero) {
      const t = clamp(y / (vh * 0.9), 0, 1);
      const step = Math.round(t * 80);
      if (it.last === step) return;
      it.last = step;

      const scale = 1 - t * 0.085;
      s.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
      return;
    }

    // Skip offscreen sections well below or well above the viewport
    if (y + vh < it.top - 40) {
      if (it.last !== -1) {
        it.last = -1;
        s.transform = 'translate3d(0, 22px, 0) scale(0.935)';
      }
      return;
    }
    if (y > it.top + it.h + 40) {
      if (it.last !== 999) return;
    }

    // 2. Coming up from the bottom of the viewport: small -> large
    const enterT = clamp((y + vh - it.top) / (vh * 0.4), 0, 1);
    if (enterT < 1) {
      const step = Math.round(enterT * 80);
      if (it.last === step) return;
      it.last = step;

      const ease = 1 - (1 - enterT) * (1 - enterT);
      const scale = 0.935 + 0.065 * ease;
      const riseY = (1 - ease) * 22;
      s.transform = `translate3d(0, ${riseY.toFixed(1)}px, 0) scale(${scale.toFixed(
        3
      )})`;
      return;
    }

    // 3. Going up out the top of the viewport: large -> small
    const exitT = clamp((y - it.top) / Math.max(it.h, vh * 0.8), 0, 1);
    if (exitT > 0) {
      const step = 200 + Math.round(exitT * 80);
      if (it.last === step) return;
      it.last = step;

      const scale = 1 - exitT * 0.075;
      s.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
      return;
    }

    // 4. Resting in view: keep GPU layer warm at identity matrix (prevents layer demotion/promotion stutter!)
    if (it.last !== 100) {
      it.last = 100;
      s.transform = 'translate3d(0, 0, 0) scale(1)';
    }
  });
}

function schedule() {
  if (rafId === null) rafId = requestAnimationFrame(apply);
}

function onResize() {
  measure();
  schedule();
}

function start() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('load', onResize);
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(onResize);
  }
}

function stop() {
  listening = false;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('load', onResize);
  if (ro) {
    ro.disconnect();
    ro = null;
  }
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
}

export function registerShrink(outer, inner, options = {}) {
  if (!outer || !inner) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  inner.style.transformOrigin = '50% 50%';
  inner.style.willChange = 'transform';

  const it = {
    outer,
    inner,
    isHero: Boolean(options.isHero),
    top: 0,
    h: 0,
    last: null,
  };
  items.add(it);
  start();
  if (ro) ro.observe(outer);
  measure();
  schedule();

  return () => {
    items.delete(it);
    if (ro) ro.unobserve(outer);
    inner.style.transform = '';
    inner.style.willChange = '';
    if (items.size === 0) stop();
  };
}
