/**
 * Shaders for the Quest Calm mind form.
 *
 * Every particle belongs to a strand and knows its place along it (aT). The
 * vertex shader blends four arrangements of the same strands, staggering
 * each particle's departure so the form reorganises like a murmuration
 * rather than a crossfade. Light pulses travel along strands to suggest
 * signals and connection; they are slow and never flash.
 */

export const mindVertex = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uMouse;
  uniform float uMouseStrength;
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform vec3 uColC;
  uniform vec3 uColC2;
  uniform vec3 uColD;
  uniform vec3 uPulse;

  attribute vec3 aPosB;
  attribute vec3 aPosC;
  attribute vec4 aData; // strand (0..1), t along strand, seed, kind (0 contour, 1 filament)
  attribute float aRim; // 1 on the profile edge of a contour

  varying vec3 vColor;
  varying float vAlpha;

  const float PI = 3.141592653589793;

  float ease(float t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

  // A smooth, cheap vector field: enough to keep the strands alive.
  vec3 field(vec3 p, float t) {
    return vec3(
      sin(p.y * 1.9 + t) + sin(p.z * 2.7 - t * 0.7),
      sin(p.z * 2.1 + t * 0.8) + sin(p.x * 2.3 - t * 0.5),
      sin(p.x * 1.7 - t * 0.6) + sin(p.y * 2.6 + t * 0.9)
    ) * 0.5;
  }

  // Integration: helical strands wound around a tilted, slowly breathing torus.
  vec3 integration(float strand, float t, float time) {
    float lane = fract(strand * 61.803);
    float u = 6.2831853 * (t * 0.92 + fract(strand * 13.37)) + time * 0.045;
    float v = lane * 6.2831853 + u * 2.0;
    float breath = 1.0 + 0.035 * sin(time * 0.42);
    float R = 1.02 * breath;
    float r = (0.3 + 0.06 * sin(u * 3.0 + lane * 6.2831853)) * breath;
    vec3 p = vec3((R + r * cos(v)) * cos(u), r * sin(v), (R + r * cos(v)) * sin(u));
    float c = cos(1.08);
    float s = sin(1.08);
    return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  }

  void main() {
    float strand = aData.x;
    float t = aData.y;
    float seed = aData.z;
    float kind = aData.w;

    float delay = seed * 0.24 + t * 0.1;
    float w1 = ease(clamp((uProgress - delay) / 0.64, 0.0, 1.0));
    float w2 = ease(clamp((uProgress - 1.0 - delay) / 0.64, 0.0, 1.0));
    float w3 = ease(clamp((uProgress - 2.0 - delay) / 0.64, 0.0, 1.0));

    vec3 pD = integration(strand, t, uTime);
    vec3 p = mix(mix(mix(position, aPosB, w1), aPosC, w2), pD, w3);

    // How much each chapter is present for this particle.
    float sA = 1.0 - w1;
    float sB = w1 * (1.0 - w2);
    float sC = w2 * (1.0 - w3);
    float sD = w3;
    float flight = sin(w1 * PI) + sin(w2 * PI) + sin(w3 * PI);

    // Restless in complexity, quieter with every chapter.
    float amp = sA * 0.05 + sB * 0.018 + sC * 0.006 + sD * 0.012 + flight * 0.3;
    float speed = 0.16 + sA * 0.26;
    // Neighbours along a strand share most of their motion, so threads stay threads.
    p += field(p * 1.3 + strand * 0.5 + seed * 0.08, uTime * speed) * amp;

    vec4 world = modelMatrix * vec4(p, 1.0);

    // Attention: strands part softly around the visitor's pointer.
    vec2 dm = world.xy - uMouse.xy;
    float md = length(dm);
    float attention = exp(-md * md * 2.4) * uMouseStrength;
    world.xy += (dm / max(md, 0.001)) * attention * 0.26;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    // Signals: one slow pulse per strand, each with its own pace.
    float head = fract(uTime * 0.11 * (0.6 + fract(strand * 7.7)) + fract(strand * 31.7));
    float along = abs(t - head);
    float pulse = smoothstep(0.075, 0.0, min(along, 1.0 - along));
    float pulseAmt = sA * 0.2 + sB * 0.55 + sC * (0.5 + kind * 0.5) + sD * 0.65;

    vec3 cC = mix(uColC, uColC2, kind);
    vec3 col = uColA * sA + uColB * sB + cC * sC + uColD * sD;
    col = mix(col, uPulse, clamp(pulse * pulseAmt * 0.75 + attention * 0.35, 0.0, 1.0));
    vColor = col;

    float shimmer = 0.8 + 0.2 * sin(uTime * 0.5 + seed * 40.0);
    float alpha = (0.62 + pulse * pulseAmt * 0.8 + attention * 0.4) * shimmer;
    // Filaments are short and densely sampled, so each point is fainter.
    alpha *= mix(1.0, mix(0.8 + aRim * 1.4, 0.3, kind), sC);
    // In the first two chapters a third of the strands are distinct threads
    // and the rest a dim haze behind them; by understanding, all are present.
    float lead = step(0.64, fract(strand * 91.7));
    alpha *= mix(mix(0.14, 1.5, lead), 1.0, sC + sD);
    float depth = smoothstep(-10.2, -5.6, mv.z);
    vAlpha = alpha * mix(0.3, 1.0, depth);

    float size = uSize * (0.8 + seed * 0.4) * (1.0 + pulse * pulseAmt * 0.7 + aRim * sC * 0.5);
    gl_PointSize = size * uPixelRatio * (7.5 / -mv.z);
  }
`;

export const mindFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    float a = smoothstep(0.5, 0.0, r);
    a *= a;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

export const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.4) * uIntensity;
    gl_FragColor = vec4(uColor, a);
  }
`;
