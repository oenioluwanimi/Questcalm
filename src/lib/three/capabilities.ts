/** Device capability detection for adaptive 3D quality. */

export type Quality = 'high' | 'medium' | 'low';

export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** A conservative first guess; refined at runtime by measuring frame times. */
export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia('(max-width: 47.99rem)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const lowMemory = (nav.deviceMemory ?? 8) <= 4;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  if (small || (coarse && lowMemory)) return 'low';
  if (lowMemory || fewCores || coarse) return 'medium';
  return 'high';
}

export const qualitySettings: Record<Quality, { segments: number; maxDpr: number; motes: number }> = {
  high: { segments: 220, maxDpr: 2, motes: 220 },
  medium: { segments: 150, maxDpr: 1.5, motes: 140 },
  low: { segments: 96, maxDpr: 1.25, motes: 70 },
};
