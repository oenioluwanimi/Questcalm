/**
 * Renderer for the mind sculpture (see sculptureShader.ts).
 *
 * Plain WebGL with a single full-screen triangle: no scene graph, no library.
 * The drawing buffer is rendered below device resolution and adapts to the
 * device: if frames run long, the render scale drops before anything else.
 * Rendering pauses when the canvas is off screen or the tab is hidden.
 */
import { sculptureFragment, sculptureVertex } from './sculptureShader';

export interface SculptureOptions {
  container: HTMLElement;
  /** Reduced motion: render only when progress changes, no idle animation. */
  still?: boolean;
  /** Respond to a fine pointer. */
  interactive?: boolean;
  onReady?: () => void;
}

export interface Sculpture {
  setProgress(p: number): void;
  /** x, y offset in screen heights; s scale. */
  setPose(x: number, y: number, s: number): void;
  dispose(): void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function createSculpture({ container, still = false, interactive = false, onReady }: SculptureOptions): Sculpture | null {
  const canvas = document.createElement('canvas');
  canvas.className = 'sculpture-canvas';
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const gl = (canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }) ??
    canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('[sculpture]', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, sculptureVertex);
  const fs = compile(gl.FRAGMENT_SHADER, sculptureFragment);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const uRes = u('uRes'), uTime = u('uTime'), uMorph = u('uMorph'), uLook = u('uLook'), uPose = u('uPose'), uSteps = u('uSteps'), uYaw = u('uYaw');

  container.appendChild(canvas);

  // Quality: render scale relative to CSS pixels, adapted to frame time.
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  let scale = Math.min(window.devicePixelRatio || 1, coarse ? 1.1 : 1.35) * 0.8;
  const minScale = 0.42;
  let steps = coarse ? 72 : 96;

  let width = 0, height = 0;
  const resize = () => {
    const r = container.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  let target = 0, morph = 0;
  const pose = { x: 0, y: 0, s: 1 };
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let clock = 0;
  let slowFrames = 0, fastFrames = 0;
  let readySent = false;

  const draw = () => {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, clock);
    gl.uniform1f(uMorph, morph);
    gl.uniform2f(uLook, look.x, look.y);
    gl.uniform3f(uPose, pose.x, pose.y, pose.s);
    gl.uniform1f(uSteps, steps);
    // A three-quarter view, turned towards the copy on the left.
    gl.uniform1f(uYaw, -2.5);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!readySent) {
      readySent = true;
      requestAnimationFrame(() => onReady?.());
    }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!visible) return;

    if (still) {
      morph = target;
      draw();
      return;
    }

    clock += dt;
    // Ease towards the scroll target: the form follows the reader, never leads.
    morph += (target - morph) * (1 - Math.exp(-dt * 3.2));
    look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 1.6));
    look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 1.6));
    draw();

    // Adapt: long frames lower the render scale; sustained headroom raises it.
    const ms = dt * 1000;
    if (ms > 26) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (ms < 14) fastFrames++; else fastFrames = 0;
    if (slowFrames > 20 && scale > minScale) {
      scale = Math.max(minScale, scale * 0.82);
      if (scale <= minScale + 0.01) steps = Math.max(56, steps - 16);
      slowFrames = 0;
      resize();
    } else if (fastFrames > 240 && scale < 1) {
      scale = Math.min(1, scale * 1.1);
      fastFrames = 0;
      resize();
    }
    schedule();
  };

  const schedule = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && !document.hidden;
    if (visible) { last = performance.now(); schedule(); }
  });
  io.observe(container);
  const onVisibility = () => {
    visible = !document.hidden;
    if (visible) { last = performance.now(); schedule(); }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const ro = new ResizeObserver(() => { resize(); schedule(); });
  ro.observe(container);

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    look.tx = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
    look.ty = clamp(-((e.clientY / window.innerHeight) * 2 - 1), -1, 1);
  };
  if (interactive && !still) window.addEventListener('pointermove', onPointer, { passive: true });

  resize();
  schedule();

  return {
    setProgress(p) {
      // Reduced motion shows whole states only.
      target = still ? Math.round(clamp(p, 0, 3)) : clamp(p, 0, 3);
      if (still) schedule();
    },
    setPose(x, y, s) {
      pose.x = x; pose.y = y; pose.s = s;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
