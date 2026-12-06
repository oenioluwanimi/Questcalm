/** Runtime environment checks shared by motion and 3D modules. */

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True for mouse/trackpad devices that can hover — gate cursor effects on this. */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const isSmallViewport = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 47.99rem)').matches;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
