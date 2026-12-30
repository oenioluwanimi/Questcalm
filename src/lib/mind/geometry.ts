/**
 * The Quest Calm "mind" geometry.
 *
 * One set of strands, arranged four ways. Each arrangement is a chapter of
 * the homepage narrative:
 *
 *   A  Complexity     strands traced through a turbulent flow field
 *   B  Awareness      the same strands gathered into a woven sphere
 *   C  Understanding  an abstract head in profile, drawn as contour lines,
 *                     with filaments running between nodes inside it
 *   D  Integration    computed in the shader: helical strands on a torus
 *
 * The module is pure and deterministic (seeded random), so the WebGL engine
 * in the browser and the SVG mark rendered at build time draw the same head.
 */

export type Vec3 = [number, number, number];

/** Small, fast seeded PRNG (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The head --------------------------------------------------------------
// A smooth union of ellipsoids, facing +x. Proportions are deliberately
// simplified: a calm, sculptural profile rather than an anatomical one.

interface Ellipsoid {
  c: Vec3;
  r: Vec3;
}

const parts: Ellipsoid[] = [
  { c: [-0.16, 0.4, 0], r: [0.92, 0.86, 0.76] },     // cranium
  { c: [0.42, 0.36, 0], r: [0.4, 0.5, 0.52] },       // forehead
  { c: [0.4, -0.24, 0], r: [0.42, 0.54, 0.46] },     // face
  { c: [0.18, -0.58, 0], r: [0.46, 0.26, 0.42] },    // jaw
  { c: [-0.1, -1.02, 0], r: [0.31, 0.5, 0.31] },     // neck
  { c: [0.84, -0.03, 0], r: [0.21, 0.15, 0.09] },    // nose
  { c: [0.74, 0.12, 0], r: [0.13, 0.17, 0.09] },     // bridge
  { c: [0.72, -0.36, 0], r: [0.12, 0.065, 0.17] },   // upper lip
  { c: [0.7, -0.49, 0], r: [0.1, 0.06, 0.15] },      // lower lip
  { c: [0.6, -0.72, 0], r: [0.17, 0.14, 0.22] },     // chin
];

/** The first five parts blend broadly; small features join with a tighter radius. */
const BROAD = 5;

function sdEllipsoid(p: Vec3, e: Ellipsoid) {
  const x = (p[0] - e.c[0]) / e.r[0];
  const y = (p[1] - e.c[1]) / e.r[1];
  const z = (p[2] - e.c[2]) / e.r[2];
  return (Math.sqrt(x * x + y * y + z * z) - 1) * Math.min(e.r[0], e.r[1], e.r[2]);
}

function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export function headSdf(p: Vec3) {
  let d = sdEllipsoid(p, parts[0]);
  for (let i = 1; i < parts.length; i++) d = smin(d, sdEllipsoid(p, parts[i]), i < BROAD ? 0.26 : 0.09);
  return d;
}

export const HEAD_TOP = 1.26;
export const HEAD_BOTTOM = -1.5;

/** Radius from (cx, y, 0) along angle `theta` (in the xz plane) to the surface. */
function surfaceRadius(cx: number, y: number, theta: number) {
  const dx = Math.cos(theta);
  const dz = Math.sin(theta);
  let lo = 0;
  let hi = 2.2;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (headSdf([cx + dx * mid, y, dz * mid]) < 0) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Ray origin for a slice: inside the cranium above the jaw, inside the neck below. */
const sliceCentre = (y: number) => (y < -0.85 ? -0.1 : y < -0.3 ? 0.16 : 0.04);

/**
 * A closed horizontal contour of the head at height `y`, sampled at `n`
 * points. The neck slices narrow naturally; the bottom fades out.
 */
export function headContour(y: number, n: number): Vec3[] {
  const cx = sliceCentre(y);
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const theta = (i / n) * Math.PI * 2;
    const r = surfaceRadius(cx, y, theta);
    out.push([cx + Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return out;
}

/** Contour heights, denser through the face where the profile changes fastest. */
export function contourLevels(count: number) {
  const levels: number[] = [];
  const lo = HEAD_BOTTOM + 0.1;
  const hi = HEAD_TOP - 0.025;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    // Slightly denser towards the crown, so the top of the head closes softly.
    levels.push(lo + (hi - lo) * Math.pow(u, 0.9));
  }
  return levels;
}

/** Nodes inside the cranium: where the internal filaments meet. */
export function mindNodes(count: number, rand: () => number): Vec3[] {
  const nodes: Vec3[] = [];
  let guard = 0;
  while (nodes.length < count && guard++ < count * 200) {
    const p: Vec3 = [-0.05 + (rand() * 2 - 1) * 0.95, 0.4 + (rand() * 2 - 1) * 0.8, (rand() * 2 - 1) * 0.7];
    if (headSdf(p) < -0.16 && p[1] > -0.15) nodes.push(p);
  }
  return nodes;
}

/** A filament: a gentle quadratic curve between two nodes, bowed towards the centre. */
export function filament(a: Vec3, b: Vec3, n: number, rand: () => number): Vec3[] {
  const mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const ctrl: Vec3 = [
    mid[0] * 0.7 + (rand() - 0.5) * 0.35 - 0.04,
    mid[1] * 0.7 + 0.14 + (rand() - 0.5) * 0.35,
    mid[2] * 0.7 + (rand() - 0.5) * 0.35,
  ];
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const u = 1 - t;
    out.push([
      u * u * a[0] + 2 * u * t * ctrl[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * ctrl[1] + t * t * b[1],
      u * u * a[2] + 2 * u * t * ctrl[2] + t * t * b[2],
    ]);
  }
  return out;
}

// Complexity ----------------------------------------------------------
// A smooth, divergence-light flow field. Strands traced through it tangle
// without ever looking random-noisy.

function flow(p: Vec3, out: Vec3) {
  const [x, y, z] = p;
  out[0] = Math.sin(y * 1.7 + 0.3) + Math.cos(z * 2.2 - 1.1) * 0.8;
  out[1] = Math.sin(z * 1.5 + 2.1) + Math.cos(x * 1.9 + 0.4) * 0.8;
  out[2] = Math.sin(x * 1.8 - 0.7) + Math.cos(y * 2.4 + 1.6) * 0.8;
}

/** A random point inside a sphere. */
export function pointInSphere(rand: () => number, radius: number): Vec3 {
  const u = rand() * Math.PI * 2;
  const v = Math.acos(2 * rand() - 1);
  const r = radius * Math.cbrt(rand());
  return [r * Math.sin(v) * Math.cos(u), r * Math.cos(v), r * Math.sin(v) * Math.sin(u)];
}

/**
 * Trace a strand through the flow field from `origin`. Strands that start
 * close together travel together for a while, then drift apart: ribbons
 * rather than static noise.
 */
export function tangledStrand(n: number, origin: Vec3, step: number, radius = 1.45): Vec3[] {
  const p: Vec3 = [origin[0], origin[1], origin[2]];
  const d: Vec3 = [0, 0, 0];
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    out.push([p[0], p[1], p[2]]);
    flow(p, d);
    const len = Math.hypot(d[0], d[1], d[2]) || 1;
    p[0] += (d[0] / len) * step;
    p[1] += (d[1] / len) * step;
    p[2] += (d[2] / len) * step;
    // Keep strands inside a soft sphere: lean back towards the centre near the edge.
    const dist = Math.hypot(p[0], p[1], p[2]);
    if (dist > radius) {
      const pull = (dist - radius) * 0.6;
      p[0] -= (p[0] / dist) * pull;
      p[1] -= (p[1] / dist) * pull;
      p[2] -= (p[2] / dist) * pull;
    }
  }
  return out;
}

// Awareness ---------------------------------------------------------------
// Each strand becomes an arc of a great circle; together they weave a sphere.

export interface Band {
  axis: Vec3;
  start: number;
  span: number;
}

/** Bands of the woven sphere: evenly spread axes (Fibonacci), varied arcs. */
export function wovenBands(count: number, rand: () => number): Band[] {
  const bands: Band[] = [];
  for (let i = 0; i < count; i++) {
    const k = i + 0.5;
    const phi = Math.acos(1 - (2 * k) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * k;
    bands.push({
      axis: [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)],
      start: rand() * Math.PI * 2,
      span: Math.PI * (0.55 + rand() * 0.5),
    });
  }
  return bands;
}

/**
 * One strand of a band: an arc of a great circle, offset slightly from its
 * neighbours so each band reads as a ribbon of parallel threads.
 */
export function wovenArc(band: Band, lane: number, n: number, rand: () => number, radius = 1.4): Vec3[] {
  const axis = normalise([
    band.axis[0] + (rand() - 0.5) * 0.02,
    band.axis[1] + (rand() - 0.5) * 0.02,
    band.axis[2] + (rand() - 0.5) * 0.02,
  ]);
  const helper: Vec3 = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = normalise(cross(axis, helper));
  const e2 = cross(axis, e1);
  // Lanes sit side by side across the band, like threads in a ribbon.
  const offset = (lane - 0.5) * 0.12;
  const r = radius * Math.sqrt(1 - offset * offset);
  const centre: Vec3 = [axis[0] * offset * radius, axis[1] * offset * radius, axis[2] * offset * radius];
  const start = band.start + (rand() - 0.5) * 0.25;
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = start + (i / (n - 1)) * band.span;
    const c = Math.cos(a) * r;
    const s = Math.sin(a) * r;
    out.push([centre[0] + e1[0] * c + e2[0] * s, centre[1] + e1[1] * c + e2[1] * s, centre[2] + e1[2] * c + e2[2] * s]);
  }
  return out;
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function normalise(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

// Understanding --------------------------------------------------------------

export interface MindLayout {
  /** Strands assigned to the head's outer contours; the rest are filaments. */
  contourStrands: number;
  levels: number[];
  nodes: Vec3[];
  /** For each filament strand, the indices of its two nodes. */
  links: [number, number][];
}

/**
 * Decide which strands draw the outline and which become filaments, and
 * wire the filaments between nodes so that some nodes become busy hubs.
 */
export function mindLayout(strands: number, seed = 7): MindLayout {
  const rand = seeded(seed);
  const contourStrands = Math.round(strands * 0.5);
  const levels = contourLevels(contourStrands);
  const nodes = mindNodes(Math.max(18, Math.round(strands * 0.12)), rand);
  const links: [number, number][] = [];
  const filaments = strands - contourStrands;
  for (let i = 0; i < filaments; i++) {
    const a = Math.floor(Math.pow(rand(), 1.6) * nodes.length);
    // Prefer a nearby partner, so the network reads as clusters, not a hairball.
    let best = (a + 1) % nodes.length;
    let bestScore = Infinity;
    for (let j = 0; j < 6; j++) {
      const b = Math.floor(rand() * nodes.length);
      if (b === a) continue;
      const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1], nodes[a][2] - nodes[b][2]);
      const score = d + rand() * 0.5;
      if (score < bestScore) {
        bestScore = score;
        best = b;
      }
    }
    links.push([a, best]);
  }
  return { contourStrands, levels, nodes, links };
}
