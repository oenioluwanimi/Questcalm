/**
 * The Quest Calm mind sculpture: a raymarched signed-distance form.
 *
 * One continuous field, four states. uMorph runs from 0 to 3:
 *
 *   0  Complexity     a calm head with fluid thoughts orbiting and merging into it
 *   1  Awareness      the fluid settles; one smooth, quiet form
 *   2  Understanding  the form opens into a fine interconnected lattice, lit from within
 *   3  Connection     the head flows into a single breathing ring
 *
 * Because every state is a distance field, the transitions are genuine
 * morphs, not crossfades. The material is a pearlescent ceramic: soft wrap
 * lighting, teal-tinted shade, a faint thin-film sheen at grazing angles and
 * warm light where the form is thin.
 *
 * GLSL ES 1.00 so it runs on WebGL1 and WebGL2 alike.
 */

export const sculptureVertex = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const sculptureFragment = /* glsl */ `
precision highp float;

uniform vec2 uRes;       // drawing buffer size in pixels
uniform float uTime;
uniform float uMorph;    // 0..3
uniform vec2 uLook;      // smoothed pointer, -1..1
uniform vec3 uPose;      // x, y offset in screen heights; scale
uniform float uSteps;    // quality: max march steps
uniform float uYaw;      // base orientation

const float PI = 3.14159265;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// Well-behaved ellipsoid distance bound (Inigo Quilez).
float sdEll(vec3 p, vec3 c, vec3 r) {
  p -= c;
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}

float smax(float a, float b, float k) { return -smin(-a, -b, k); }

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

// A serene sculptural head facing +x, eyes closed. Stylised, not anatomical.
float head(vec3 p) {
  vec3 s = vec3(p.xy, abs(p.z)); // symmetric features
  float d = sdEll(p, vec3(-0.14, 0.26, 0.0), vec3(0.8, 0.8, 0.64));          // cranium
  d = smin(d, sdEll(p, vec3(-0.36, 0.08, 0.0), vec3(0.6, 0.68, 0.56)), 0.3); // occiput
  d = smin(d, sdEll(p, vec3(0.3, -0.2, 0.0), vec3(0.46, 0.6, 0.48)), 0.3);   // face mass
  d = smin(d, sdEll(p, vec3(0.12, -0.6, 0.0), vec3(0.48, 0.3, 0.44)), 0.26); // jaw
  d = smin(d, sdEll(p, vec3(0.52, -0.78, 0.0), vec3(0.17, 0.15, 0.2)), 0.14);// chin
  d = smin(d, sdEll(s, vec3(0.53, 0.23, 0.18), vec3(0.15, 0.075, 0.2)), 0.16);// brow
  d = smin(d, sdEll(s, vec3(0.44, -0.1, 0.3), vec3(0.2, 0.15, 0.13)), 0.12); // cheekbones
  // Eye sockets, then closed lids.
  d = smax(d, -sdEll(s, vec3(0.7, 0.07, 0.22), vec3(0.11, 0.075, 0.12)), 0.09);
  d = smin(d, sdEll(s, vec3(0.635, 0.055, 0.22), vec3(0.075, 0.055, 0.115)), 0.06);
  // Nose: bridge and tip.
  d = smin(d, sdCapsule(p, vec3(0.66, 0.16, 0.0), vec3(0.82, -0.2, 0.0), 0.055), 0.07);
  d = smin(d, sdEll(p, vec3(0.8, -0.22, 0.0), vec3(0.1, 0.075, 0.11)), 0.06);
  // Lips.
  d = smin(d, sdEll(p, vec3(0.69, -0.43, 0.0), vec3(0.075, 0.042, 0.15)), 0.07);
  d = smin(d, sdEll(p, vec3(0.67, -0.52, 0.0), vec3(0.07, 0.048, 0.13)), 0.07);
  // Ears, kept soft.
  d = smin(d, sdEll(s, vec3(-0.12, -0.04, 0.6), vec3(0.11, 0.2, 0.05)), 0.06);
  // Neck, leaning slightly forward, cut cleanly like a carved bust.
  d = smin(d, sdCapsule(p, vec3(-0.02, -0.6, 0.0), vec3(-0.14, -1.6, 0.0), 0.3), 0.24);
  d = smax(d, -(p.y + 1.24 - 0.3 * p.x), 0.05);
  return d;
}

// Weights for the four states, from uMorph.
vec4 weights() {
  float m = uMorph;
  float a = 1.0 - smoothstep(0.0, 1.0, m);
  float c = smoothstep(1.0, 2.0, m) * (1.0 - smoothstep(2.0, 3.0, m));
  float d = smoothstep(2.0, 3.0, m);
  return vec4(a, 1.0 - a - c - d, c, d);
}

float gyroid(vec3 p) {
  return dot(sin(p), cos(p.yzx));
}

// Returns distance; lat receives the lattice proximity for shading.
float field(vec3 p, out float lat) {
  vec4 w = weights();
  float t = uTime;
  lat = 0.0;

  // Head, slightly lowered so the bust is centred.
  vec3 q = p + vec3(0.0, 0.14, 0.0);
  float dh = head(q);

  // A slow liquid ripple across the surface, stronger while thoughts are busy.
  float ripple = sin(q.x * 3.1 + t * 0.7) * sin(q.y * 2.7 - t * 0.55) * sin(q.z * 3.3 + t * 0.45);
  dh += ripple * (0.035 * w.x + 0.008);

  // Complexity: streams of fluid circle the head, break into droplets and
  // rejoin, merging with the form wherever they pass close.
  if (w.x > 0.001) {
    float streams = 1e5;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec3 sp = q - vec3(-0.05, 0.18, 0.0);
      sp.xy *= rot(0.5 + fi * 1.9);
      sp.yz *= rot(0.9 + fi * 1.3 + 0.1 * sin(t * 0.2 + fi));
      float ang = atan(sp.z, sp.x);
      float R = mix(0.55, 1.3 + 0.1 * fi, w.x);
      float wave = sin(ang * (3.0 + fi) - t * (0.55 + 0.12 * fi) + 1.7 * sin(ang * 2.0 + t * 0.3 + fi));
      // Beads of liquid joined by thin filaments, like a stream about to part.
      float bead = 0.5 + 0.5 * wave;
      float th = 0.016 + (0.06 + 0.016 * fi) * bead * bead;
      vec2 tq = vec2(length(sp.xz) - R, sp.y + 0.06 * sin(ang * 3.0 + t * 0.4));
      streams = min(streams, length(tq) - th * w.x);
    }
    dh = smin(dh, streams, 0.32 * w.x + 0.001);
  }

  float d = dh;

  // Understanding: the form opens into an interconnected lattice.
  if (w.z > 0.001) {
    float fq = 9.0;
    vec3 g = q * fq + vec3(0.0, t * 0.15, 0.0);
    float gy = abs(gyroid(g)) / (fq * 1.5) - 0.02;
    // The face stays whole; the mind behind it opens into connected structure.
    float faceSide = max(q.x - 0.16 + 0.12 * q.y, -0.55 - q.y);
    float mask = smoothstep(-0.05, 0.12, faceSide);
    float latticed = mix(max(dh, gy), dh, mask);
    lat = w.z * (1.0 - mask) * (1.0 - smoothstep(0.0, 0.04, gy));
    d = mix(d, latticed, w.z);
  }

  // Connection: everything flows into two linked rings that breathe together.
  if (w.w > 0.001) {
    float breath = 0.5 + 0.5 * sin(t * 0.9);
    // Built in view space so the link always reads clearly.
    vec3 r = p;
    r.xz *= rot(-uYaw);
    r.xy *= rot(0.18 + 0.05 * sin(t * 0.21));
    float R = 0.64 + 0.02 * breath;
    vec3 a1 = r - vec3(-0.34, 0.02, 0.0);
    a1.xz *= rot(0.6);
    vec3 a2 = r - vec3(0.34, -0.02, 0.0);
    a2.xy *= rot(0.28);
    a2.yz *= rot(0.55);
    float an1 = atan(a1.y, a1.x), an2 = atan(a2.z, a2.x);
    float th1 = 0.12 + 0.02 * sin(an1 * 2.0 + t * 0.6) + 0.012 * breath;
    float th2 = 0.12 + 0.02 * sin(an2 * 2.0 - t * 0.6) + 0.012 * breath;
    float r1 = length(vec2(length(a1.xy) - R, a1.z)) - th1;
    float r2 = length(vec2(length(a2.xz) - R, a2.y)) - th2;
    float rings = min(r1, r2);
    // A fluid bulge mid-transition, so the change reads as liquid.
    d = mix(d, rings, w.w) - 0.12 * sin(PI * w.w) * (1.0 - w.w);
  }

  return d;
}

float map(vec3 p) { float l; return field(p, l); }

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0012;
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) +
                   k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

float ambientOcclusion(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.035 * float(i);
    occ += (h - map(p + n * h)) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.6 * occ, 0.0, 1.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = (frag - 0.5 * uRes) / uRes.y;
  uv -= uPose.xy;
  uv /= uPose.z;

  vec3 ro = vec3(0.0, 0.0, 5.2);
  vec3 rd = normalize(vec3(uv, -2.45));

  // Bounding sphere: most pixels never march.
  float b = dot(ro, rd);
  float cc = dot(ro, ro) - 2.25 * 2.25;
  float disc = b * b - cc;
  if (disc < 0.0) { gl_FragColor = vec4(0.0); return; }

  // Object orientation: a three-quarter view turned towards the copy, with
  // a slow sway and a gentle turn towards the reader's pointer.
  float yaw = uYaw + 0.16 * sin(uTime * 0.13) + uLook.x * 0.28;
  float pitch = 0.04 * sin(uTime * 0.11) - uLook.y * 0.12;
  mat2 ry = rot(yaw), rx = rot(pitch);

  float tNear = max(0.0, -b - sqrt(disc));
  float tFar = -b + sqrt(disc);
  float t = tNear;
  float hit = 0.0;
  float minD = 1e5;
  vec3 p;
  for (int i = 0; i < 120; i++) {
    if (float(i) >= uSteps) break;
    p = ro + rd * t;
    vec3 o = p; o.xz *= ry; o.yz *= rx;
    float d = map(o);
    minD = min(minD, d / t);
    if (d < 0.0009 * t) { hit = 1.0; break; }
    t += d * 0.78;
    if (t > tFar) break;
  }

  // Soft, anti-aliased edge: rays that pass very close still count a little.
  float px = 1.0 / (uRes.y * uPose.z * 2.45); // one pixel, as an angle
  float edge = hit > 0.5 ? 1.0 : 1.0 - smoothstep(0.0, px * 1.4, minD);
  if (edge <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec3 o = p; o.xz *= ry; o.yz *= rx;
  float lat;
  field(o, lat);
  vec3 n = normalAt(o);
  // Back to view space for lighting.
  vec3 nv = n; nv.yz *= rot(-pitch); nv.xz *= rot(-yaw);
  vec3 v = -rd;

  vec4 w = weights();

  // Palette
  vec3 porcelain = vec3(0.973, 0.969, 0.953);
  vec3 mist = vec3(0.862, 0.910, 0.886);
  vec3 sea = vec3(0.663, 0.769, 0.729);
  vec3 teal = vec3(0.306, 0.467, 0.439);
  vec3 forest = vec3(0.149, 0.243, 0.231);
  vec3 sand = vec3(0.863, 0.788, 0.722);
  vec3 warm = vec3(0.95, 0.83, 0.70);

  // Key light follows the pointer a little: the form turns to the light.
  vec3 L = normalize(vec3(-0.55 + uLook.x * 0.35, 0.75 + uLook.y * 0.2, 0.75));
  vec3 F = normalize(vec3(0.8, -0.2, 0.4)); // cool fill from the right
  float wrap = clamp((dot(nv, L) + 0.35) / 1.35, 0.0, 1.0);
  float fill = clamp(dot(nv, F) * 0.5 + 0.5, 0.0, 1.0);
  float ao = ambientOcclusion(o, n);
  float fres = pow(1.0 - clamp(dot(nv, v), 0.0, 1.0), 3.0);

  // Base: porcelain lit side, teal-mist shade side.
  // Warm porcelain on the lit side; a deeper, slightly warm teal in shade,
  // so the form stands forward from the cool arch behind it.
  vec3 shade = mix(teal * 0.92, vec3(0.5, 0.47, 0.43), 0.3);
  vec3 lit = vec3(1.0, 0.978, 0.945);
  vec3 col = mix(shade, lit, pow(smoothstep(0.0, 1.0, wrap), 1.05));
  // Warm bounce light from below.
  col += sand * 0.12 * clamp(-nv.y, 0.0, 1.0) * (1.0 - wrap);
  col = mix(col, mix(col, mist, 0.35), fill * (1.0 - wrap) * 0.3);

  // Light passing through thin regions: warm translucency.
  float thin = clamp(map(o - n * 0.12) / -0.12, 0.0, 1.0);
  col += warm * (1.0 - thin) * 0.16 * (1.0 - wrap * 0.5);

  // Pearlescent sheen at grazing angles, limited to the brand palette.
  float film = 0.5 + 0.5 * sin(fres * 6.0 + nv.y * 2.4 + uTime * 0.15);
  vec3 sheen = mix(sea, sand, film);
  col = mix(col, sheen, fres * 0.3);
  // A quiet darker edge on the shade side keeps the silhouette crisp on light grounds.
  col = mix(col, teal * 0.85, pow(fres, 1.6) * (1.0 - wrap) * 0.45);

  // Soft specular.
  vec3 h = normalize(L + v);
  float spec = pow(clamp(dot(nv, h), 0.0, 1.0), 48.0) * 0.45 + pow(clamp(dot(nv, h), 0.0, 1.0), 6.0) * 0.06;
  col += spec;

  // The lattice glows warmly from within its crevices.
  col = mix(col, mix(sand, warm, 0.6), lat * 0.55);
  col += warm * lat * (1.0 - ao) * 0.7;

  col *= mix(0.5, 1.0, ao);

  // The ring is a touch warmer, the busy state a touch cooler.
  col = mix(col, col * vec3(1.02, 0.99, 0.95), w.w * 0.6);

  gl_FragColor = vec4(col * edge, edge);
}
`;
