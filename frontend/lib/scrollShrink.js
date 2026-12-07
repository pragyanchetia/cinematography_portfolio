// One shared scroll engine for every section.
// - Positions are measured only on resize / content size change (no layout reads while scrolling).
// - Top-anchored shrink ensures a receding section pulls UPWARD away from the next section
//   so adjacent panels never overlap or collide.

const items = new Set();
let rafId = null;
let listening = false;
let ro = null;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function measure() {
  const y = window.scrollY;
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
  const vh = window.innerHeight;

  items.forEach((it) => {
    const s = it.inner.style;
    const passed = y - it.top; // > 0 once the section's top passes the top of the viewport

    if (passed > 0) {
      // EXIT — anchored near top ('50% 8%'), shrinks gently & caps vertical drift at 16px
      // so the bottom edge contracts UPWARD and never overlaps the section below it.
      const d = Math.min(passed, Math.max(it.h, vh));
      const key = 'x' + Math.round(d);
      if (key === it.last) return;
      it.last = key;
      const driftY = Math.min(16, d * 0.03);
      const scale = Math.max(0.92, 1 - d * 0.00011);
      s.transformOrigin = '50% 8%';
      s.willChange = 'transform';
      s.transform = `translate3d(0, ${driftY.toFixed(1)}px, 0) scale(${scale.toFixed(
        4
      )})`;
      s.opacity = '';
      return;
    }

    // ENTRY — rises smoothly into place without encroaching on the section above
    const e = clamp((y + vh - it.top) / (vh * 0.38), 0, 1);
    const key = 'e' + Math.round(e * 200);
    if (key === it.last) return;
    it.last = key;

    if (e >= 1) {
      s.transform = '';
      s.opacity = '';
      s.willChange = 'auto';
      return;
    }
    const ease = 1 - Math.pow(1 - e, 3);
    s.transformOrigin = '50% 50%';
    s.willChange = 'transform';
    s.transform = `translate3d(0, ${((1 - ease) * 32).toFixed(1)}px, 0) scale(${(
      0.975 +
      0.025 * ease
    ).toFixed(4)})`;
    s.opacity = '';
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

export function registerShrink(outer, inner) {
  if (!outer || !inner) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  const it = { outer, inner, top: 0, h: 0, last: null };
  items.add(it);
  start();
  if (ro) ro.observe(outer);
  measure();
  schedule();

  return () => {
    items.delete(it);
    if (ro) ro.unobserve(outer);
    inner.style.transform = '';
    inner.style.opacity = '';
    inner.style.willChange = '';
    if (items.size === 0) stop();
  };
}
