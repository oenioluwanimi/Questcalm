/**
 * Global motion bootstrap — loaded once per page by BaseLayout.
 * Page- and section-specific choreography lives beside each component and
 * imports the same shared GSAP instance from src/lib/motion/gsap.ts.
 */
import { initSmoothScroll } from '@/lib/motion/lenis';
import { initReveals } from '@/lib/motion/reveals';
import { initCursor } from '@/lib/motion/cursor';
import { initMagnetic } from '@/lib/motion/magnetic';
import { initHeader } from '@/lib/motion/header';
import { initAccordions } from '@/lib/motion/accordion';
import { ScrollTrigger } from '@/lib/motion/gsap';

declare global {
  interface Window {
    __qcMotionReady?: boolean;
  }
}

async function boot() {
  window.__qcMotionReady = true;
  initSmoothScroll();
  initHeader();
  initCursor();
  initMagnetic();
  initAccordions();

  // Line splitting must wait for web fonts, or line breaks will shift.
  await document.fonts.ready;
  initReveals();
  document.documentElement.classList.add('is-ready');
  document.dispatchEvent(new CustomEvent('qc:ready'));

  // Late-loading images can change layout; keep trigger positions accurate.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

boot();
