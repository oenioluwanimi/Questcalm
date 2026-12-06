/**
 * Motion tokens — the single source of truth for easing and timing in JS.
 * Mirrors the CSS custom properties in src/styles/tokens.css.
 *
 * The vocabulary is intentionally small: things "settle" (arrive and come to
 * rest) or "breathe" (expand and contract symmetrically). Nothing snaps,
 * bounces or flashes — appropriate for a mental-health context.
 */
export const ease = {
  settle: 'expo.out',
  soft: 'power3.out',
  breathe: 'sine.inOut',
  drift: 'none',
} as const;

export const duration = {
  fast: 0.35,
  base: 0.9,
  slow: 1.4,
  breath: 1.6,
} as const;

export const stagger = {
  tight: 0.05,
  base: 0.09,
  loose: 0.16,
} as const;
