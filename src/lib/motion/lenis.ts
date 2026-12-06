/**
 * Smooth scrolling with Lenis, driven by the GSAP ticker so ScrollTrigger and
 * Lenis share one animation frame. Disabled entirely for reduced motion.
 */
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './env';

let instance: Lenis | null = null;

export function initSmoothScroll(): Lenis | null {
  if (instance || prefersReducedMotion()) return instance;

  instance = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.9,
    smoothWheel: true,
    // Native touch scrolling feels best on phones and tablets.
    syncTouch: false,
  });

  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => instance?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // In-page anchor links glide rather than jump.
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.hash.length < 2) return;
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    instance?.scrollTo(target as HTMLElement, { offset: -80, duration: 1.4 });
    (target as HTMLElement).focus?.({ preventScroll: true });
  });

  return instance;
}

export const getLenis = () => instance;

/** Pause page scrolling (e.g. while a dialog or menu is open). */
export function lockScroll(locked: boolean) {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
