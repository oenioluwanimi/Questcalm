/**
 * The Quest Calm mind form: the signature WebGL scene.
 *
 * Thousands of particles, arranged as strands, move through four chapters
 * as the visitor reads the homepage (see src/lib/mind/geometry.ts):
 *
 *   0  Complexity     1  Awareness     2  Understanding     3  Integration
 *
 * API:
 *   setProgress(0..3)  where the narrative is; fractional values transition
 *   setPose(x, y, s)   position and scale in view units, eased
 *
 * Rendering pauses off-screen and in hidden tabs. Quality is chosen from the
 * device, then refined from measured frame times (pixel ratio first, then
 * particle count). With `still`, nothing animates: the form renders a single
 * frame at the nearest chapter whenever the chapter changes.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mindFragment, mindVertex, glowFragment, glowVertex } from './mindShaders';
import { detectQuality, type Quality } from './capabilities';
import {
  filament,
  headContour,
  mindLayout,
  pointInSphere,
  seeded,
  tangledStrand,
  wovenArc,
  wovenBands,
  type Vec3,
} from '@/lib/mind/geometry';

const settings: Record<Quality, { strands: number; points: number; maxDpr: number; size: number }> = {
  high: { strands: 260, points: 96, maxDpr: 2, size: 3.1 },
  medium: { strands: 200, points: 72, maxDpr: 1.5, size: 3.4 },
  low: { strands: 150, points: 56, maxDpr: 1.5, size: 3.7 },
};

/** Stage colours, from the brand palette (src/styles/tokens.css). */
const colours = {
  complexity: '#9db3a6',  // sage, dimmed: many threads, none yet distinct
  awareness: '#b3c4ba',   // light sage: threads becoming visible
  contour: '#b9c9bf',     // the outline of a person
  filament: '#cdb79c',    // champagne: connections inside
  integration: '#e8dccb', // warm ivory: settled, whole
  pulse: '#f7f0e4',
  glowA: '#2c5a54',
  glowD: '#6f6250',
};

export interface MindFormOptions {
  container: HTMLElement;
  quality?: Quality;
  interactive?: boolean;
  still?: boolean;
  onReady?: () => void;
}

export interface MindForm {
  setProgress(value: number): void;
  setPose(x: number, y: number, scale: number): void;
  dispose(): void;
}

function buildGeometry(strands: number, points: number) {
  const rand = seeded(11);
  const layout = mindLayout(strands);
  const count = strands * points;
  const posA = new Float32Array(count * 3);
  const posB = new Float32Array(count * 3);
  const posC = new Float32Array(count * 3);
  const data = new Float32Array(count * 4);
  // Silhouette weight: contour points on the profile edge, seen side on.
  const rim = new Float32Array(count);

  // Shuffle strand order so that trimming the draw range on slow devices
  // thins every chapter evenly instead of removing one part of the head.
  const order = Array.from({ length: strands }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  // Complexity: strands travel in loose ribbons. Awareness: woven bands.
  const ribbons = Array.from({ length: Math.round(strands / 8) }, () => ({
    origin: pointInSphere(rand, 1.25),
    step: (0.022 + rand() * 0.016) * (64 / points),
  }));
  const bands = wovenBands(Math.round(strands / 10), rand);
  const bandLane = new Array(bands.length).fill(0);
  const perBand = Math.ceil(strands / bands.length);

  const filamentRand = seeded(23);
  for (let slot = 0; slot < strands; slot++) {
    const s = order[slot];
    const ribbon = ribbons[s % ribbons.length];
    const jitter = 0.06;
    const origin: Vec3 = [
      ribbon.origin[0] + (rand() - 0.5) * jitter,
      ribbon.origin[1] + (rand() - 0.5) * jitter,
      ribbon.origin[2] + (rand() - 0.5) * jitter,
    ];
    const a = tangledStrand(points, origin, ribbon.step * (0.96 + rand() * 0.08));
    const bi = s % bands.length;
    const b = wovenArc(bands[bi], bandLane[bi]++ / Math.max(1, perBand - 1), points, rand);
    let c: Vec3[];
    let kind = 0;
    if (s < layout.contourStrands) {
      c = headContour(layout.levels[s], points);
    } else {
      const [n1, n2] = layout.links[s - layout.contourStrands];
      c = filament(layout.nodes[n1], layout.nodes[n2], points, filamentRand);
      kind = 1;
    }
    const strandValue = (s + 0.5) / strands;
    for (let i = 0; i < points; i++) {
      const k = slot * points + i;
      posA.set(a[i], k * 3);
      posB.set(b[i], k * 3);
      posC.set(c[i], k * 3);
      data[k * 4] = strandValue;
      data[k * 4 + 1] = i / (points - 1);
      data[k * 4 + 2] = rand();
      data[k * 4 + 3] = kind;
      if (kind === 0) {
        const theta = (i / points) * Math.PI * 2;
        rim[k] = Math.pow(Math.abs(Math.cos(theta)), 10);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(posA, 3));
  geometry.setAttribute('aPosB', new BufferAttribute(posB, 3));
  geometry.setAttribute('aPosC', new BufferAttribute(posC, 3));
  geometry.setAttribute('aData', new BufferAttribute(data, 4));
  geometry.setAttribute('aRim', new BufferAttribute(rim, 1));
  // Positions move in the shader; a generous fixed bound avoids culling.
  geometry.computeBoundingSphere();
  if (geometry.boundingSphere) geometry.boundingSphere.radius = 4;
  return geometry;
}

export function createMindForm(options: MindFormOptions): MindForm {
  const { container, interactive = true, still = false } = options;
  const quality = options.quality ?? detectQuality();
  const q = settings[quality];

  const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, q.maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 7.5);

  const group = new Group();
  scene.add(group);

  const geometry = buildGeometry(q.strands, q.points);
  const uniforms = {
    uTime: { value: still ? 6 : Math.random() * 40 },
    uProgress: { value: 0 },
    uPixelRatio: { value: dpr },
    uSize: { value: q.size },
    uMouse: { value: new Vector3(99, 99, 0) },
    uMouseStrength: { value: 0 },
    uColA: { value: new Color(colours.complexity) },
    uColB: { value: new Color(colours.awareness) },
    uColC: { value: new Color(colours.contour) },
    uColC2: { value: new Color(colours.filament) },
    uColD: { value: new Color(colours.integration) },
    uPulse: { value: new Color(colours.pulse) },
  };

  const material = new ShaderMaterial({
    vertexShader: mindVertex,
    fragmentShader: mindFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  // One soft light behind the form: depth without a lighting model.
  const glowUniforms = {
    uColor: { value: new Color(colours.glowA) },
    uIntensity: { value: 0.55 },
  };
  const glow = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      vertexShader: glowVertex,
      fragmentShader: glowFragment,
      uniforms: glowUniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  glow.position.z = -2.2;
  scene.add(glow);

  const glowA = new Color(colours.glowA);
  const glowD = new Color(colours.glowD);

  const state = {
    progress: 0,
    progressTarget: 0,
    x: 0, y: 0, s: 1,
    xTarget: 0, yTarget: 0, sTarget: 1,
    px: 0, py: 0, pxTarget: 0, pyTarget: 0,
    mouseOn: 0, mouseOnTarget: 0,
  };

  // Sizing -----------------------------------------------------------------
  let halfHeight = Math.tan((35 / 2) * (Math.PI / 180)) * 7.5;
  let halfWidth = halfHeight;
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfHeight = Math.tan((35 / 2) * (Math.PI / 180)) * camera.position.z;
    halfWidth = halfHeight * camera.aspect;
    if (still) render(0);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  // Pointer ----------------------------------------------------------------
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = container.getBoundingClientRect();
    state.pxTarget = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.pyTarget = -(((e.clientY - r.top) / r.height) * 2 - 1);
    state.mouseOnTarget = 1;
  };
  const onLeave = () => (state.mouseOnTarget = 0);
  if (interactive && !still) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }

  // Loop -------------------------------------------------------------------
  let raf = 0;
  let running = false;
  let last = performance.now();
  const frameTimes: number[] = [];
  let adaptStep = 0;

  function render(dt: number) {
    const k = still ? 1 : 1 - Math.pow(0.004, dt);
    const kSlow = still ? 1 : 1 - Math.pow(0.05, dt);
    state.progress += (state.progressTarget - state.progress) * (still ? 1 : 1 - Math.pow(0.02, dt));
    state.x += (state.xTarget - state.x) * k;
    state.y += (state.yTarget - state.y) * k;
    state.s += (state.sTarget - state.s) * k;
    state.px += (state.pxTarget - state.px) * kSlow;
    state.py += (state.pyTarget - state.py) * kSlow;
    state.mouseOn += (state.mouseOnTarget - state.mouseOn) * kSlow;

    if (!still) uniforms.uTime.value += dt;
    const time = uniforms.uTime.value;
    const p = state.progress;
    uniforms.uProgress.value = p;

    // The head faces the copy (towards -x); turning is gentle and bounded.
    const understanding = Math.max(0, 1 - Math.abs(p - 2));
    const sway = Math.sin(time * 0.09) * 0.55 * (1 - understanding) + Math.sin(time * 0.14) * 0.22 * understanding;
    group.rotation.y = Math.PI + sway + state.px * 0.28;
    group.rotation.x = -state.py * 0.14 + Math.sin(time * 0.07) * 0.05;
    group.position.set(state.x, state.y, 0);
    group.scale.setScalar(state.s);

    // Pointer position on the z = 0 plane, in world units.
    uniforms.uMouse.value.x = state.px * halfWidth;
    uniforms.uMouse.value.y = state.py * halfHeight;
    uniforms.uMouseStrength.value = state.mouseOn * (interactive ? 1 : 0);

    const integration = Math.min(1, Math.max(0, p - 2));
    glowUniforms.uColor.value.copy(glowA).lerp(glowD, integration);
    glowUniforms.uIntensity.value = 0.5 + understanding * 0.12 + integration * 0.1;
    const glowScale = state.s * 6.2;
    glow.position.x = state.x;
    glow.position.y = state.y;
    glow.scale.set(glowScale, glowScale, 1);

    renderer.render(scene, camera);
  }

  function adaptQuality(dt: number) {
    if (adaptStep > 1) return;
    frameTimes.push(dt);
    if (frameTimes.length < 90) return;
    const median = [...frameTimes].sort((a, b) => a - b)[45];
    frameTimes.length = 0;
    if (median <= 1 / 42) {
      adaptStep = 2;
      return;
    }
    if (adaptStep === 0 && dpr > 1) {
      dpr = 1;
      renderer.setPixelRatio(dpr);
      uniforms.uPixelRatio.value = dpr;
      resize();
    } else {
      // Still slow at 1x: draw two thirds of the strands, slightly larger.
      geometry.setDrawRange(0, Math.floor((q.strands * 2) / 3) * q.points);
      uniforms.uSize.value = q.size * 1.15;
      adaptStep = 2;
      return;
    }
    adaptStep++;
  }

  function tick(now: number) {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 1 / 20);
    last = now;
    adaptQuality(dt);
    render(dt);
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (running || still) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !document.hidden) start();
    else stop();
  });
  io.observe(container);
  const onVisibility = () => (document.hidden || !onScreen ? stop() : start());
  document.addEventListener('visibilitychange', onVisibility);

  resize();

  let disposed = false;
  const boot = () => {
    if (disposed) return;
    render(0);
    if (!still) start();
    requestAnimationFrame(() => options.onReady?.());
  };
  renderer.compileAsync(scene, camera).then(boot, boot);

  return {
    setProgress(value) {
      const v = Math.min(3, Math.max(0, value));
      // Reduced motion: no transitions, only the nearest whole chapter.
      const next = still ? Math.round(v) : v;
      if (still && next === state.progressTarget) return;
      state.progressTarget = next;
      if (still) render(0);
    },
    setPose(x, y, scale) {
      state.xTarget = x;
      state.yTarget = y;
      state.sTarget = scale;
      if (still) render(0);
    },
    dispose() {
      disposed = true;
      stop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      geometry.dispose();
      material.dispose();
      glow.geometry.dispose();
      (glow.material as ShaderMaterial).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
