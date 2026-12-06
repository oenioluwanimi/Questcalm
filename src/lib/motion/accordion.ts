/**
 * Progressive enhancement for native <details> accordions: smooth height
 * animation in both directions while keeping full no-JS functionality.
 */
import { gsap } from './gsap';
import { prefersReducedMotion } from './env';

export function initAccordions(root: ParentNode = document) {
  root.querySelectorAll<HTMLDetailsElement>('details[data-accordion]').forEach((details) => {
    const summary = details.querySelector('summary');
    const panel = details.querySelector<HTMLElement>('[data-accordion-panel]');
    if (!summary || !panel) return;

    summary.addEventListener('click', (e) => {
      if (prefersReducedMotion()) return;
      e.preventDefault();
      if (details.open) {
        details.classList.remove('is-open');
        gsap.to(panel, {
          height: 0,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.inOut',
          onComplete: () => {
            details.open = false;
            gsap.set(panel, { clearProps: 'height,opacity' });
          },
        });
      } else {
        details.open = true;
        details.classList.add('is-open');
        gsap.fromTo(
          panel,
          { height: 0, opacity: 0 },
          { height: 'auto', opacity: 1, duration: 0.75, ease: 'expo.out', clearProps: 'height' },
        );
      }
    });
  });
}
