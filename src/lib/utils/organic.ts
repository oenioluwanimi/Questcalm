/**
 * Organic shape generation — deterministic, dependency-free and isomorphic.
 *
 * Used at build time for the generative "sigil" artwork and at runtime for
 * the scroll-driven morphing forms. A blob is a ring of points whose radii are
 * perturbed by a sum of seeded sine waves. Lowering `irregularity` makes the
 * form progressively rounder — the visual metaphor for settling into calm.
 */

export type Point = readonly [number, number];

/** Small, fast seeded PRNG (mulberry32). */
export function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface BlobOptions {
  seed: number;
  /** Number of control points around the ring. */
  points?: number;
  /** 0 = perfect circle, ~0.35 = restless and uneven. */
  irregularity?: number;
  /** Animation time; drives slow drifting of the waves. */
  time?: number;
  cx?: number;
  cy?: number;
  radius?: number;
}

interface Wave {
  freq: number;
  phase: number;
  speed: number;
  weight: number;
}

const waveCache = new Map<number, Wave[]>();

function wavesFor(seed: number): Wave[] {
  const cached = waveCache.get(seed);
  if (cached) return cached;
  const rand = createRng(seed);
  const waves: Wave[] = Array.from({ length: 4 }, (_, i) => ({
    freq: 2 + i + Math.floor(rand() * 2),
    phase: rand() * Math.PI * 2,
    speed: (0.25 + rand() * 0.5) * (rand() > 0.5 ? 1 : -1),
    weight: 1 / (i + 1.2),
  }));
  waveCache.set(seed, waves);
  return waves;
}

export function blobPoints({
  seed,
  points = 9,
  irregularity = 0.2,
  time = 0,
  cx = 0,
  cy = 0,
  radius = 1,
}: BlobOptions): Point[] {
  const waves = wavesFor(seed);
  const total = waves.reduce((sum, w) => sum + w.weight, 0);
  return Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    let offset = 0;
    for (const w of waves) offset += Math.sin(angle * w.freq + w.phase + time * w.speed) * w.weight;
    const r = radius * (1 + (offset / total) * irregularity);
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const;
  });
}

/** Closed Catmull-Rom spline through the points, as an SVG cubic path. */
export function smoothClosedPath(pts: Point[], tension = 1): string {
  const n = pts.length;
  const f = (v: number) => v.toFixed(2);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension;
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension;
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
    d += `C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(p2[0])},${f(p2[1])}`;
  }
  return `${d}Z`;
}

export const blobPath = (options: BlobOptions) => smoothClosedPath(blobPoints(options));

/**
 * Colour sets for the generative thread marks, keyed by the content "tone".
 * `line` draws most strands, `accent` the lead threads, `ground` the disc.
 * All are drawn from the brand palette in src/styles/tokens.css.
 */
export const tones = {
  dusk: { line: '#7a5f45', accent: '#b59a7c', ground: '#ece3d6' },
  sage: { line: '#3e5e57', accent: '#819b8c', ground: '#e2e8e3' },
  clay: { line: '#6e5640', accent: '#a8937c', ground: '#efe7db' },
  moss: { line: '#193c39', accent: '#5d7f74', ground: '#dfe6e1' },
  dawn: { line: '#80664c', accent: '#c5af96', ground: '#f3ece1' },
  mist: { line: '#25302e', accent: '#819b8c', ground: '#e9ece6' },
} as const;

export type Tone = keyof typeof tones;
