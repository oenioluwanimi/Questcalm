/**
 * Magnetic elements: [data-magnetic] gently lean toward the pointer and
 * spring back on leave. Optional [data-magnetic-inner] moves further for depth.
 */
import { gsap } from './gsap';
import { hasFinePointer, prefersReducedMotion } from './env';

export function initMagnetic(root: ParentNode = document) {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic || 0.3);
    const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'power3.out' }) : null;
    const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.8, ease: 'power3.out' }) : null;

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
      ixTo?.(dx * strength * 0.5);
      iyTo?.(dy * strength * 0.5);
    });

    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
      ixTo?.(0);
      iyTo?.(0);
    });
  });
}
