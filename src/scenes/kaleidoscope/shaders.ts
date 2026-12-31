import type { Design } from '../../lib/kaleidoscope/kaleidoscope'

/**
 * Where each point of a form sits: x across the cell (-1 to 1), y outward from the shell's radius (0 to 1), z along it (-1 to 1).
 * y is clamped at 0 afterwards, so no deformation can ever reach into the open middle.
 */
const FORMS: Record<Design, string> = {
  rose: /* glsl */ `
vec3 form(vec3 q, float t, float ph) {
  float u = q.x, s = q.y * .5 + .5, k = q.z;
  float w = pow(max(0., sin(PI * pow(s, 1.18))), .6);
  w *= 1. + .055 * sin(s * 25. + ph + k) * u * u;
  float size = 1. - .2 * k, open = smoothstep(0., .55, s);
  float flex = sin(t * .5 + ph + k * 1.1 + s * 2.4);
  float d = mix(.8, .7 - .24 * k, open);
  d -= (.16 + .06 * flex) * u * u * open;
  d += .22 * s * s * s + .045 * flex * open;
  d += .05 * u * u * sin(s * 17. + t * .55 + k * 2.);
  float lean = (k == 1. ? .22 : k == 2. ? -.2 : 0.) * s + .05 * sin(t * .37 + ph + k) * s;
  return vec3(u * w * size * 1.08 + lean, d, -1. + 2. * s * (1. - .13 * k) + .04 * k);
}`,
  teal: /* glsl */ `
vec3 form(vec3 q, float t, float ph) {
  float stone = floor(q.z / 10. + .01), d = q.z - stone * 10.;
  float front = 1. - smoothstep(.04, .46, d);
  vec2 p = q.xy;
  // The flat front slides a little inside its rim, which tilts every facet and moves its reflection.
  p += front * .1 * vec2(sin(t * .41 + ph + stone), cos(t * .33 + ph * 1.7 + stone));
  p *= 1. + .035 * sin(t * .5 + ph + d * 3.);
  if (stone < .5) return vec3(p.x * 1.02, d, p.y);
  float side = stone < 1.5 ? 1. : -1.;
  return vec3(side * .76 + p.x * .3, .08 + d * .42 + .05 * sin(t * .45 + ph + side), side * .68 + p.y * .27);
}`,
  gold: /* glsl */ `
vec3 form(vec3 q, float t, float ph) {
  float u = q.x, v = q.y, k = q.z;
  float a = v * 3.7 + k * 2.0944 + ph * .5;
  float taper = sqrt(max(0., 1. - pow(abs(v), 5.)));
  float twist = v * 2.4 + k * 1.3 + sin(t * .28 + ph) * .5;
  float x = .6 * sin(a) + .06 * sin(v * 5. - t * .7 + k) + u * .3 * taper * cos(twist);
  float d = .5 + .31 * cos(a) + u * .13 * taper * sin(twist) + .055 * sin(v * 7. - t * .9 + k * 2.);
  return vec3(x, d, v);
}`,
  jade: /* glsl */ `
vec3 form(vec3 q, float t, float ph) {
  float u = q.x, s = q.y * .5 + .5, k = q.z;
  float wave = sin(u * 5. - t * .7 + ph + k * 2.);
  float open = 1.12 + .2 * sin(t * .42 + ph + k * 1.4);
  float a = u * open + .05 * wave * s;
  float fold = abs(fract(u * 4.5 + .5) * 2. - 1.) - .5;
  float size = k < .5 ? 1. : .64;
  float r = s * (1. - .05 * abs(fold) * 2.) * size;
  float d = (k < .5 ? .66 : .3) + fold * s * (.5 - .22 * (open - .9) + .1 * wave) * size + .1 * s * s;
  return vec3(r * sin(a) * 1.16, d, -1. + r * (1.24 + .74 * cos(a)));
}`,
  violet: /* glsl */ `
vec3 form(vec3 q, float t, float ph) {
  float a = q.x * PI, r = q.y, k = q.z;
  bool small = k > 1.5;
  float side = k > 2.5 ? -1. : 1., beat = t * .4 + ph + (small ? 2. + side : 0.);
  float lobe = .5 + .5 * cos(6. * a);
  float edge = mix(.44 + .07 * sin(beat), 1., pow(lobe, 2.1 + .9 * sin(beat * .77 + 1.)));
  edge *= 1. + .06 * sin(3. * a - t * .3 + ph);
  float hill = 1. - r, d;
  if (small) d = .34 - .24 * hill + (1. - lobe) * .12 * r * hill * 4.;
  else if (k < .5) d = .5 - (.42 + .05 * sin(beat * 1.3)) * hill + (1. - lobe) * .15 * r * hill * 4.;
  else d = .5 + .42 * hill;
  vec2 p = edge * r * vec2(sin(a) * 1.1, cos(a)) * (small ? .3 : .95 + .05 * sin(beat));
  if (small) p += side * vec2(.8, .74);
  return vec3(p.x, d, p.y);
}`,
}

/** Two of the designs are cut or folded, so they are lit flat, one facet at a time. */
export const FACETED: Record<Design, boolean> = { rose: false, teal: true, gold: false, jade: true, violet: false }

export const vertexShader = (design: Design): string => /* glsl */ `
#define PI 3.14159265359
uniform float uTime, uOffset, uRow, uAngle, uPhase, uRadius, uDepth, uHalf, uLength, uSpacing, uSymmetry, uRange;
attribute vec2 aCell;
invariant gl_Position;
#ifndef DEPTH_ONLY
varying vec3 vLocal, vNormal2, vQ, vEye;
varying float vFade, vRow, vOut;
#endif
${FORMS[design]}
vec3 place(vec3 q, float ph, float spin, float mirror, float z) {
  vec3 f = form(q, uTime + uPhase, ph);
  float c = cos(spin), s = sin(spin), r = uRadius + clamp(f.y, 0., 1.) * uDepth, x = f.x * mirror * uHalf;
  return vec3(c * r - s * x, s * r + c * x, z - f.z * uLength * .5);
}
void main() {
  float id = aCell.x + uRow;
  float z = -aCell.x * uSpacing + uOffset;
  // Every other row sits half a cell round, and every other form is a mirror image.
  float spin = (aCell.y + .5 * mod(id, 2.)) * 2. * PI / uSymmetry + uAngle;
  float mirror = mod(aCell.y, 2.) < .5 ? 1. : -1.;
  float ph = id * 1.7;
  vec3 p = place(position, ph, spin, mirror, z);
#ifndef DEPTH_ONLY
  #ifdef FACETED
    vNormal2 = vec3(0.);
  #else
    vec3 q = position;
    #ifdef ROUND
      q.y = clamp(q.y, .04, .96);
    #endif
    vec3 du = place(q + vec3(.03, 0., 0.), ph, spin, mirror, z) - place(q - vec3(.03, 0., 0.), ph, spin, mirror, z);
    vec3 dv = place(q + vec3(0., .03, 0.), ph, spin, mirror, z) - place(q - vec3(0., .03, 0.), ph, spin, mirror, z);
    vNormal2 = normalize(cross(du, dv) + vec3(0., 0., 1e-6));
  #endif
  // Each eye's own position in the tunnel's space, so highlights have depth in VR.
  vEye = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz);
  vLocal = p; vQ = position; vRow = id; vOut = (length(p.xy) - uRadius) / uDepth;
  vFade = 1. - smoothstep(.5, 1., abs(p.z) / uRange);
#endif
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`

export const depthFragment = /* glsl */ `void main() { gl_FragColor = vec4(0.); }`

/** Colour for one point of a form. `base` is lit, `glow` is added on top. */
const SURFACES: Record<Design, string> = {
  rose: /* glsl */ `
void surface(vec3 q, float t, float refl, float rim, out vec3 base, out vec3 glow) {
  float u = q.x, s = q.y * .5 + .5;
  base = mix(vec3(.17, .055, .30), vec3(.74, .075, .20), smoothstep(.05, .95, s + .15 * sin(u * 2. + t * .2)));
  base = mix(base, vec3(.95, .26, .34), pow(abs(u), 3.) * .5 + q.z * .1);
  float spine = lines(abs(u) * 1.3 - .005, .004) * (1. - s * .6);
  float side = lines(fract(s * 7. - pow(abs(u), 1.4) * 2.1 + .5) - .5, .012) * smoothstep(1., .3, abs(u));
  float drift = .35 + .65 * pow(.5 + .5 * sin(s * 7. - t * .8 + abs(u) * 3. + q.z * 2.), 2.);
  glow = vec3(1., .40, .44) * (spine * .5 + side * .6 * drift);
  glow += vec3(1., .60, .62) * smoothstep(.9, 1., abs(u)) * .30;
}`,
  teal: /* glsl */ `
void surface(vec3 q, float t, float refl, float rim, out vec3 base, out vec3 glow) {
  float d = abs(q.x) + abs(q.y);
  base = mix(vec3(.012, .11, .16), vec3(.05, .46, .48), refl);
  float inner = lines(fract(d * 3.2 - t * .10) - .5, .014);
  float shift = .3 + .7 * pow(.5 + .5 * sin(d * 5. - t * .6), 2.);
  glow = vec3(.38, .95, .92) * inner * shift * .55;
  glow += vec3(.45, .95, 1.) * pow(refl, 5.) * .7;
}`,
  gold: /* glsl */ `
void surface(vec3 q, float t, float refl, float rim, out vec3 base, out vec3 glow) {
  float u = q.x, v = q.y, wave = .5 + .5 * sin(v * 9. - t * .9 + q.z * 2.1);
  vec3 indigo = vec3(.05, .05, .34), gold = vec3(.85, .40, .06);
  base = mix(gold, indigo, smoothstep(.35, .75, abs(u + .25 * sin(v * 4. + q.z * 2.))));
  base = mix(base, vec3(1., .62, .20), wave * .3);
  float thread = lines(fract(u * 3.5 + .25 * sin(v * 5. - t * .35)) - .5, .05);
  glow = vec3(1., .74, .36) * (thread * (.10 + .26 * wave) + smoothstep(.88, 1., abs(u)) * .28);
}`,
  jade: /* glsl */ `
void surface(vec3 q, float t, float refl, float rim, out vec3 base, out vec3 glow) {
  float u = q.x, s = q.y * .5 + .5;
  base = mix(vec3(.02, .16, .13), vec3(.06, .40, .27), s);
  base = mix(base, vec3(.08, .46, .50), refl * .6 + q.z * .12);
  float crease = lines(fract(u * 4.5) - .5, .03) + lines(fract(u * 4.5 + .5) - .5, .02) * .5;
  float bands = lines(fract(s * 5. - t * .12) - .5, .03) * smoothstep(.1, .4, s);
  float wave = pow(.5 + .5 * sin(u * 5. - t * .7 + s * 3.), 2.);
  glow = vec3(.62, 1., .74) * (crease * .22 + bands * (.08 + .28 * wave) + smoothstep(.94, 1., s) * .3);
}`,
  violet: /* glsl */ `
void surface(vec3 q, float t, float refl, float rim, out vec3 base, out vec3 glow) {
  float r = q.y, lobe = .5 + .5 * cos(q.x * PI * 6.);
  base = mix(vec3(.34, .20, .68), vec3(.13, .07, .38), smoothstep(.1, 1., r));
  base = mix(base, vec3(.62, .46, .92), pow(lobe, 3.) * .4);
  float ring = lines(fract(r * 3.4 - t * .11) - .5, .04), ridge = pow(lobe, 26.) * (1. - r);
  glow = vec3(.80, .70, 1.) * (ring * (.10 + .30 * pow(.5 + .5 * sin(r * 6. - t * .5 + lobe * 2.), 2.)) + ridge * .22 + smoothstep(.93, 1., r) * .34);
}`,
}

export const fragmentShader = (design: Design): string => /* glsl */ `
#define PI 3.14159265359
uniform float uTime, uPhase, uOpacity, uPresence;
varying vec3 vLocal, vNormal2, vQ, vEye;
varying float vFade, vRow, vOut;
/** A thin soft line. Far away, where it would shimmer, it melts into an even tone. */
float lines(float x, float w) {
  float f = fwidth(x);
  f = f > .5 ? 1. : f;
  return mix(1. - smoothstep(w, w + f * 1.5 + .012, abs(x)), w * 2., clamp(f * 3. - .3, 0., 1.));
}
/** The soft surroundings a surface reflects: light from both ends of the tunnel and slow folds around it. */
float around(vec3 d, float t) {
  float ends = pow(abs(d.z), 3.), a = atan(d.y, d.x + 1e-5);
  return clamp(.12 + .62 * ends + .3 * (.5 + .5 * cos(a * 6. + t * .22)) * (.5 + .5 * sin(d.z * 5. + t * .31)), 0., 1.);
}
${SURFACES[design]}
void main() {
  float t = uTime + uPhase;
  vec3 V = normalize(vEye - vLocal);
  #ifdef FACETED
    vec3 N = normalize(cross(dFdx(vLocal), dFdy(vLocal)) + 1e-9);
  #else
    vec3 N = normalize(vNormal2);
  #endif
  if (dot(N, V) < 0.) N = -N;
  float facing = clamp(dot(N, V), 0., 1.), rim = pow(1. - facing, 3.);
  float refl = around(reflect(-V, N), t);
  vec3 base, glow;
  surface(vQ, t, refl, rim, base, glow);
  // A very slow change of tint from row to row and minute to minute keeps a long session from repeating itself.
  float tint = sin(vRow * .9 + uTime * .021) * .5 + sin(vRow * .37 - uTime * .013) * .5;
  base *= 1. + .16 * tint * vec3(1., -.35, -1.);
  float inward = abs(dot(N.xy, normalize(vLocal.xy)));
  float light = .34 + .5 * inward + .36 * abs(N.z);
  // Deep parts are darker, which is most of what makes the folds read as solid.
  light *= mix(1.2, .45, clamp(vOut, 0., 1.));
  vec3 color = base * light * .62 + base * refl * .7 + glow + (base * 1.1 + vec3(.03, .025, .05)) * rim;
  float away = 1. - exp(-length(vEye - vLocal) * .028);
  color = mix(color, vec3(.040, .028, .085), away * .6);
  // Deepens the shadows and the colour together, then rounds off the brightest parts.
  color = 1. - exp(-1.9 * pow(max(color, 0.), vec3(1.55)));
  // Edges stay a little firmer than faces, but 0% is still opaque and 100% still nothing.
  float alpha = pow(uOpacity, 1. - .5 * clamp(rim + dot(glow, vec3(.3)), 0., 1.)) * vFade;
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(color * uPresence, alpha);
  #include <colorspace_fragment>
  gl_FragColor.rgb += grain / 255.;
}`

/** The far field behind the gaps: a dim pattern folded into the same mirrors, the same ahead and behind. */
export const fieldVertex = /* glsl */ `
varying vec3 vDir;
void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`

export const fieldFragment = /* glsl */ `
#define PI 3.14159265359
uniform float uTime, uPresence;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float r = length(d.xy) / (abs(d.z) + .35), fold = PI / 8.;
  float a = abs(mod(atan(d.y, d.x + 1e-5) + uTime * .004, 2. * fold) - fold);
  vec2 p = vec2(cos(a), sin(a)) * log(1. + r * 3.) * 2.4;
  float n = 0., size = .5;
  for (int i = 0; i < 4; i++) {
    p = abs(p) * 1.42 - vec2(.62 + .05 * sin(uTime * .05), .33 + .05 * cos(uTime * .041));
    p = mat2(.86, .51, -.51, .86) * p;
    n += size * (.5 + .5 * sin(p.x * 2.1 + p.y * 1.3 + uTime * .06 + float(i)));
    size *= .55;
  }
  n = smoothstep(.25, .95, n);
  vec3 color = mix(vec3(.010, .009, .028), vec3(.050, .034, .100), n);
  color += vec3(.012, .045, .055) * smoothstep(.6, 1., n) * (.5 + .5 * sin(r * 2. - uTime * .07));
  // A quiet light at both ends gives the eyes somewhere to rest.
  color += vec3(.62, .36, .40) * exp(-r * 30.) * .72 + vec3(.13, .07, .20) * exp(-r * 8.) * .45;
  color = 1.5 * pow(color, vec3(1.3));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(color * uPresence, 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += grain / 255.;
}`
