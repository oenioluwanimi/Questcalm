/**
 * GLSL for the Quest Calm "living form".
 *
 * The vertex shader displaces a dense sphere with layered simplex noise.
 * `uCalm` is the narrative dial: at 0 the surface is restless and folded,
 * at 1 it relaxes into a smooth, near-perfect orb. Normals are recomputed
 * from neighbouring displaced positions so lighting stays physically soft.
 */

// Ashima Arts / Stefan Gustavson 3D simplex noise (MIT).
const simplex = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const formVertex = /* glsl */ `
uniform float uTime;
uniform float uCalm;
uniform float uBreath;
uniform vec3 uPointer;
uniform float uPointerStrength;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vObjPos;
varying float vDisp;

${simplex}

vec3 twist(vec3 p, float amount){
  float a = p.y * amount;
  float c = cos(a), s = sin(a);
  return vec3(c*p.x - s*p.z, p.y, s*p.x + c*p.z);
}

float displacement(vec3 p){
  float turb = 1.0 - uCalm;
  float t = uTime * mix(0.09, 0.3, turb);
  vec3 q = twist(p, turb * 0.6 * sin(uTime * 0.21));
  float freq = mix(0.85, 1.15, turb);
  float d = snoise(q * freq + vec3(t, t * 0.6, -t * 0.4)) * mix(0.055, 0.27, turb);
  d += snoise(q * freq * 2.6 - vec3(t * 1.4)) * 0.025 * turb * turb;
  // The pointer gently presses a soft swell into the surface.
  float facing = max(dot(normalize(p), uPointer), 0.0);
  d += pow(facing, 5.0) * uPointerStrength * 0.16;
  return d;
}

vec3 displaced(vec3 p){
  return p * (1.0 + displacement(p)) * (1.0 + uBreath * 0.32);
}

void main(){
  vec3 p = normalize(position);
  vec3 tangent = normalize(cross(p, abs(p.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
  vec3 bitangent = normalize(cross(p, tangent));
  float e = 0.012;
  vec3 pos = displaced(p);
  vec3 pt = displaced(normalize(p + tangent * e));
  vec3 pb = displaced(normalize(p + bitangent * e));
  vec3 n = normalize(cross(pt - pos, pb - pos));
  if (dot(n, p) < 0.0) n = -n;

  vDisp = displacement(p);
  vObjPos = pos;
  vNormal = normalize(normalMatrix * n);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

export const formFragment = /* glsl */ `
uniform vec3 uShadow;
uniform vec3 uBody;
uniform vec3 uLight;
uniform vec3 uRim;
uniform vec3 uLightDir;
uniform float uTime;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vObjPos;
varying float vDisp;

void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(-vViewPos);
  vec3 l = normalize(uLightDir);

  float wrap = dot(n, l) * 0.5 + 0.5;          // soft, wrapped diffuse
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.4);
  float cavity = smoothstep(-0.18, 0.22, vDisp); // folds sit in shadow

  float grad = smoothstep(-1.3, 1.1, vObjPos.y + vObjPos.x * 0.35);
  vec3 col = mix(uShadow, uBody, grad * 0.75 + cavity * 0.25);
  col = mix(col, uLight, smoothstep(0.55, 1.0, wrap) * 0.85);
  col *= 0.62 + 0.5 * wrap;

  vec3 h = normalize(l + v);
  col += pow(max(dot(n, h), 0.0), 48.0) * 0.28;   // satin highlight
  col += uRim * fres * 0.85;                       // atmospheric rim

  // Faint pearlescent sheen in the rim, shifting with the surface.
  vec3 sheen = 0.5 + 0.5 * cos(6.2831 * (vDisp * 1.6 + fres * 0.4 + vec3(0.0, 0.33, 0.67)));
  col += sheen * fres * 0.07;

  // Dither to prevent banding in the soft gradients.
  float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (noise - 0.5) / 180.0;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const haloVertex = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const haloFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;
void main(){
  float d = distance(vUv, vec2(0.5));
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 2.2) * uIntensity;
  gl_FragColor = vec4(uColor * a, a);
}
`;

export const motesVertex = /* glsl */ `
uniform float uTime;
uniform float uCalm;
uniform float uPixelRatio;
attribute float aSeed;
varying float vAlpha;
void main(){
  vec3 p = position;
  float speed = mix(0.35, 0.08, uCalm);
  p.y += sin(uTime * speed + aSeed * 6.2831) * 0.25;
  p.x += cos(uTime * speed * 0.7 + aSeed * 12.0) * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.0 + aSeed * 3.5) * uPixelRatio * (6.0 / -mv.z);
  vAlpha = (0.25 + 0.55 * (0.5 + 0.5 * sin(uTime * 0.6 + aSeed * 40.0))) * mix(1.0, 0.55, uCalm);
}
`;

export const motesFragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  gl_FragColor = vec4(uColor * a, a);
}
`;
