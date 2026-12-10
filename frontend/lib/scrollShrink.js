// Minimal, zero-reflow scroll scale effect:
// - Coming up from the bottom: rises smoothly from small (0.93) to full size (1.0).
// - Going up past the top: shrinks smoothly from full size (1.0) to small (0.92) in the middle.
// - Reverses naturally when scrolling back up. Zero layout reads during scroll.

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

    // 1. Hero section: starts at full size and shrinks subtly toward center as you scroll down
    if (it.isHero) {
      const t = clamp(y / (vh * 0.9), 0, 1);
      const step = Math.round(t * 100);
      if (it.last === step) return;
      it.last = step;

      if (step === 0) {
        s.transform = '';
        return;
      }
      const scale = 1 - t * 0.085;
      s.transformOrigin = '50% 50%';
      s.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
      return;
    }

    // 2. Coming up from the bottom of the viewport: small -> large
    const enterT = clamp((y + vh - it.top) / (vh * 0.42), 0, 1);
    if (enterT < 1) {
      const step = Math.round(enterT * 100);
      if (it.last === step) return;
      it.last = step;

      const ease = 1 - (1 - enterT) * (1 - enterT);
      const scale = 0.93 + 0.07 * ease;
      const riseY = (1 - ease) * 26;
      s.transformOrigin = '50% 50%';
      s.transform = `translate3d(0, ${riseY.toFixed(1)}px, 0) scale(${scale.toFixed(
        3
      )})`;
      return;
    }

    // 3. Going up out the top of the viewport: large -> small
    const exitT = clamp((y - it.top) / Math.max(it.h, vh * 0.8), 0, 1);
    if (exitT > 0) {
      const step = 200 + Math.round(exitT * 100);
      if (it.last === step) return;
      it.last = step;

      const scale = 1 - exitT * 0.08;
      s.transformOrigin = '50% 50%';
      s.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
      return;
    }

    // 4. Centered in view: clean resting state (zero transform)
    if (it.last !== 100) {
      it.last = 100;
      s.transform = '';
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
    if (items.size === 0) stop();
  };
}
