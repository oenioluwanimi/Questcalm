/**
 * Header behaviour:
 *  - adopts the theme of whichever section sits beneath it ([data-theme])
 *  - tucks away when scrolling down, returns when scrolling up
 *  - gains a soft backdrop once the page has scrolled
 */
import { ScrollTrigger } from './gsap';

export function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  // Theme sync: watch which themed section crosses the header line.
  const sections = document.querySelectorAll<HTMLElement>('[data-theme]');
  sections.forEach((section) => {
    if (section === header || header.contains(section)) return;
    // Only top-level themed sections steer the header; nested accents (cards, tiles) don't.
    if (section.parentElement?.closest('[data-theme]')) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: (self) => {
        if (self.isActive) header.dataset.surface = section.dataset.theme ?? 'light';
      },
    });
  });

  let lastY = window.scrollY;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: () => {
      const y = window.scrollY;
      const goingDown = y > lastY;
      header.classList.toggle('is-scrolled', y > 40);
      if (!header.classList.contains('menu-open')) {
        header.classList.toggle('is-hidden', goingDown && y > window.innerHeight * 0.6);
      }
      lastY = y;
    },
  });

  // Keyboard users must always be able to reach the header.
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}
