/**
 * A soft companion cursor for desktop. The native cursor is never hidden, so
 * text selection, links and form fields behave exactly as users expect; the
 * ring simply trails behind and grows into a label over [data-cursor] targets.
 */
import { gsap } from './gsap';
import { hasFinePointer, prefersReducedMotion } from './env';

export function initCursor() {
  const el = document.querySelector<HTMLElement>('[data-cursor-el]');
  if (!el || !hasFinePointer() || prefersReducedMotion()) return;

  const label = el.querySelector<HTMLElement>('[data-cursor-label]');
  const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' });

  let visible = false;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!visible) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        el.classList.add('is-visible');
        visible = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    },
    { passive: true },
  );

  document.documentElement.addEventListener('pointerleave', () => {
    el.classList.remove('is-visible');
    visible = false;
  });

  // Delegate hover states so dynamically added targets work too.
  document.addEventListener('pointerover', (e) => {
    const target = (e.target as Element).closest<HTMLElement>('[data-cursor], a, button, input, textarea, select, label');
    el.classList.remove('is-label', 'is-link', 'is-text');
    if (!target) return;
    if (target.matches('input, textarea, select')) {
      el.classList.add('is-text');
    } else if (target.dataset.cursor) {
      el.classList.add('is-label');
      if (label) label.textContent = target.dataset.cursor;
    } else {
      el.classList.add('is-link');
    }
  });
}
