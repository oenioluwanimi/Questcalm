/**
 * The Quest Calm "living form" — a reusable Three.js scene.
 *
 * One engine powers both the hero (where scrolling calms the form) and the
 * Moment of Calm breathing sanctuary (where it inhales and exhales). The API
 * exposes narrative dials rather than rendering details:
 *
 *   setCalm(0..1)    restless → serene (surface, colour, motes)
 *   setBreath(0..1)  contracted → expanded
 *   setPose(x,y,s)   position/scale in view units, eased
 *
 * Rendering pauses automatically when off-screen or when the tab is hidden,
 * and quality adapts to the device and to measured frame times.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { formFragment, formVertex, haloFragment, haloVertex, motesFragment, motesVertex } from './shaders';
import { detectQuality, qualitySettings, type Quality } from './capabilities';

export type PaletteName = 'journey' | 'sanctuary';

interface PaletteStop {
  shadow: string;
  body: string;
  light: string;
  rim: string;
  halo: string;
}

/** Each palette blends from its `restless` to its `serene` stop as calm rises. */
const palettes: Record<PaletteName, { restless: PaletteStop; serene: PaletteStop }> = {
  journey: {
    restless: { shadow: '#1a1620', body: '#76586a', light: '#e2c2bd', rim: '#c39aa6', halo: '#8a5f75' },
    serene: { shadow: '#18271f', body: '#4f6a59', light: '#b8c7ab', rim: '#dfe8d2', halo: '#5f7a66' },
  },
  sanctuary: {
    restless: { shadow: '#223229', body: '#7f9479', light: '#e9e3d3', rim: '#c3ccb7', halo: '#5f7564' },
    serene: { shadow: '#3a2f33', body: '#c99b91', light: '#f6e2d3', rim: '#f0c5ab', halo: '#c99b91' },
  },
};

export interface OrganicFormOptions {
  container: HTMLElement;
  palette?: PaletteName;
  quality?: Quality;
  /** React to pointer movement (desktop). */
  interactive?: boolean;
  motes?: boolean;
  /** Render a single still frame on demand instead of animating (reduced motion). */
  still?: boolean;
  onReady?: () => void;
}

export interface OrganicForm {
  setCalm(value: number): void;
  setBreath(value: number): void;
  setPose(x: number, y: number, scale: number): void;
  /** Blend factor between the palette's two stops, independent of calm (sanctuary phases). */
  setTint(value: number): void;
  dispose(): void;
}

const tmpA = new Color();
const tmpB = new Color();

function mixColor(target: Color, a: string, b: string, t: number) {
  tmpA.set(a);
  tmpB.set(b);
  target.copy(tmpA).lerp(tmpB, t);
}

export function createOrganicForm(options: OrganicFormOptions): OrganicForm {
  const { container, palette = 'journey', interactive = true, motes = true, still = false } = options;
  const quality = options.quality ?? detectQuality();
  const settings = qualitySettings[quality];
  const colors = palettes[palette];

  // — Renderer ---------------------------------------------------------
  const renderer = new WebGLRenderer({ antialias: quality !== 'low', alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, settings.maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 7);

  // — The form -----------------------------------------------------------
  const formUniforms = {
    uTime: { value: 0 },
    uCalm: { value: 0 },
    uBreath: { value: 0 },
    uPointer: { value: new Vector3(0, 0, 1) },
    uPointerStrength: { value: 0 },
    uShadow: { value: new Color() },
    uBody: { value: new Color() },
    uLight: { value: new Color() },
    uRim: { value: new Color() },
    uLightDir: { value: new Vector3(-0.6, 0.8, 0.9) },
  };

  const geometry = new SphereGeometry(1, settings.segments, Math.round(settings.segments * 0.7));
  const material = new ShaderMaterial({ vertexShader: formVertex, fragmentShader: formFragment, uniforms: formUniforms });
  const form = new Mesh(geometry, material);
  scene.add(form);

  // — Halo: atmospheric light that travels with the form -----------------
  const haloUniforms = { uColor: { value: new Color() }, uIntensity: { value: 0.55 } };
  const halo = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      vertexShader: haloVertex,
      fragmentShader: haloFragment,
      uniforms: haloUniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  halo.position.z = -1.6;
  scene.add(halo);

  // — Motes: drifting dust that slows as calm arrives --------------------
  let moteMaterial: ShaderMaterial | null = null;
  if (motes && settings.motes > 0) {
    const count = settings.motes;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 1.9 + Math.random() * 3.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.5;
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.5;
      seeds[i] = Math.random();
    }
    const moteGeometry = new BufferGeometry();
    moteGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    moteGeometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    moteMaterial = new ShaderMaterial({
      vertexShader: motesVertex,
      fragmentShader: motesFragment,
      uniforms: {
        uTime: { value: 0 },
        uCalm: { value: 0 },
        uPixelRatio: { value: dpr },
        uColor: { value: new Color('#f4e6d6') },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    scene.add(new Points(moteGeometry, moteMaterial));
  }

  // — State (targets are eased toward every frame) -----------------------
  const state = {
    calm: 0, calmTarget: 0,
    breath: 0, breathTarget: 0,
    tint: -1, tintTarget: -1, // -1 → follow calm
    x: 0, y: 0, s: 1,
    xTarget: 0, yTarget: 0, sTarget: 1,
    px: 0, py: 0, pxTarget: 0, pyTarget: 0,
    pointerEnergy: 0,
  };

  function applyPalette() {
    const t = state.tint >= 0 ? state.tint : state.calm;
    const { restless: a, serene: b } = colors;
    mixColor(formUniforms.uShadow.value, a.shadow, b.shadow, t);
    mixColor(formUniforms.uBody.value, a.body, b.body, t);
    mixColor(formUniforms.uLight.value, a.light, b.light, t);
    mixColor(formUniforms.uRim.value, a.rim, b.rim, t);
    mixColor(haloUniforms.uColor.value, a.halo, b.halo, t);
  }

  // — Sizing --------------------------------------------------------------
  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the form a consistent size relative to the shorter side.
    camera.position.z = w / h < 1 ? 7 / Math.max(w / h, 0.55) : 7;
    camera.updateProjectionMatrix();
    if (still) render(0);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  // — Pointer -------------------------------------------------------------
  const onPointer = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    state.pxTarget = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.pyTarget = -(((e.clientY - r.top) / r.height) * 2 - 1);
    state.pointerEnergy = 1;
  };
  if (interactive && !still) window.addEventListener('pointermove', onPointer, { passive: true });

  // — Loop ----------------------------------------------------------------
  let raf = 0;
  let running = false;
  let last = performance.now();
  let elapsed = Math.random() * 100;
  const frameTimes: number[] = [];
  const pointerDir = new Vector3();
  const inverseRotation = new Quaternion();

  function render(dt: number) {
    const k = still ? 1 : 1 - Math.pow(0.001, dt); // frame-rate independent easing
    const kSlow = still ? 1 : 1 - Math.pow(0.02, dt);
    state.calm += (state.calmTarget - state.calm) * kSlow;
    state.breath += (state.breathTarget - state.breath) * Math.min(1, k * 2.2);
    if (state.tintTarget >= 0) state.tint += (state.tintTarget - state.tint) * kSlow;
    state.x += (state.xTarget - state.x) * k;
    state.y += (state.yTarget - state.y) * k;
    state.s += (state.sTarget - state.s) * k;
    state.px += (state.pxTarget - state.px) * kSlow;
    state.py += (state.pyTarget - state.py) * kSlow;
    state.pointerEnergy *= Math.pow(0.35, dt);

    elapsed += dt;
    formUniforms.uTime.value = elapsed;
    formUniforms.uCalm.value = state.calm;
    formUniforms.uBreath.value = state.breath;

    form.position.set(state.x, state.y, 0);
    form.scale.setScalar(state.s);
    form.rotation.y = elapsed * 0.06 + state.px * 0.45;
    form.rotation.x = -state.py * 0.3 + Math.sin(elapsed * 0.13) * 0.08;

    // Pointer direction in object space, for the soft surface swell.
    pointerDir.set(state.px * 1.2, state.py * 1.2, 0.9).normalize();
    form.updateMatrixWorld();
    pointerDir.applyQuaternion(inverseRotation.copy(form.quaternion).invert());
    formUniforms.uPointer.value.copy(pointerDir);
    formUniforms.uPointerStrength.value += (Math.min(1, state.pointerEnergy * 1.5) - formUniforms.uPointerStrength.value) * kSlow;

    const haloScale = state.s * (4.6 + state.breath * 1.6);
    halo.position.set(state.x * 0.9, state.y * 0.9, -1.6);
    halo.scale.set(haloScale, haloScale, 1);
    haloUniforms.uIntensity.value = 0.38 + state.calm * 0.22 + state.breath * 0.25;

    if (moteMaterial) {
      moteMaterial.uniforms.uTime.value = elapsed;
      moteMaterial.uniforms.uCalm.value = state.calm;
    }

    applyPalette();
    renderer.render(scene, camera);
  }

  function adaptQuality(dt: number) {
    if (frameTimes.length >= 90) return;
    frameTimes.push(dt);
    if (frameTimes.length === 90) {
      const sorted = [...frameTimes].sort((a, b) => a - b);
      const median = sorted[45];
      if (median > 1 / 40 && dpr > 1) {
        dpr = 1;
        renderer.setPixelRatio(dpr);
        resize();
      }
    }
  }

  function tick(now: number) {
    // rAF timestamps can precede performance.now(); never let dt go negative.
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

  // Pause when off-screen or the tab is hidden.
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
  applyPalette();

  // Compile shaders off the main thread where KHR_parallel_shader_compile is
  // available, so the first frame never blocks interaction.
  let disposed = false;
  const boot = () => {
    if (disposed) return;
    render(0);
    if (!still) start();
    requestAnimationFrame(() => options.onReady?.());
  };
  renderer.compileAsync(scene, camera).then(boot, boot);

  const rerenderIfStill = () => {
    if (still) render(0);
  };

  return {
    setCalm(value) {
      state.calmTarget = Math.min(1, Math.max(0, value));
      rerenderIfStill();
    },
    setBreath(value) {
      state.breathTarget = Math.min(1, Math.max(0, value));
      rerenderIfStill();
    },
    setPose(x, y, scale) {
      state.xTarget = x;
      state.yTarget = y;
      state.sTarget = scale;
      rerenderIfStill();
    },
    setTint(value) {
      state.tintTarget = Math.min(1, Math.max(0, value));
      if (state.tint < 0) state.tint = state.calm;
      rerenderIfStill();
    },
    dispose() {
      disposed = true;
      stop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((obj) => {
        const mesh = obj as Mesh;
        mesh.geometry?.dispose();
        (mesh.material as ShaderMaterial | undefined)?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
