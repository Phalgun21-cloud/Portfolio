/* GLSL for the river of light. Every shape is analytic, so the glow needs no
   blur filter and the strands are placed entirely on the GPU. */

export const MAX_GLASS = 14;

const common = `#version 300 es
precision highp float;
uniform vec2 uRes;      // viewport, CSS px
uniform float uScale;   // drawing-buffer px per CSS px
uniform float uScroll;  // river scroll, in viewport heights
uniform float uT, uMob, uLight, uPage;
uniform vec3 uPal[4];   // lime, teal, hot core, soft ambient lime
const float PI = 3.14159265, FS = 1.25, SW = 1.45, AMP = .3, FOLD = .525;
float gauss(float v) { return exp(-v * v); }
// One regular wave down the whole page; the hero convergence sits mid-swing.
float flowX(float y) { return .5 + AMP * cos(PI * (y - FS) / SW); }
float spread(float y) { return .035 + .155 * (1. - gauss((y - FOLD) / .3)) * (.85 + .15 * cos(2. * PI * (y - FS) / SW)); }
float pinch(float y) { return min(1., .02 / (spread(y) - .015)); }
float focusAt(float y) { return y < 1.4 ? 1. : .6 + .4 * smoothstep(.15, .85, .5 + .5 * cos((y - 1.4) * 1.05)); }
float centre(float y) {
  float calm = .35 + .65 * (1. - gauss((y - FOLD) / .35));
  return (flowX(y) + calm * (.024 * sin(y * 1.8 - uT * .55) + .012 * sin(y * 4.2 - uT * 1.05))) * uRes.x;
}
float halfWidth(float y) { return spread(y) * uRes.x * mix(1., 1.5, uMob); }
float vignette(vec2 p) {
  vec2 q = (p - uRes * vec2(.5, .45)) / (uRes * mix(vec2(1.2, .9), vec2(.707, .778), uLight));
  return smoothstep(mix(.55, .4, uLight), 1., length(q)) * mix(.3, .6, uLight);
}
`;

const glass = `
uniform vec4 uGlass[${MAX_GLASS}];   // x, y, w, h in CSS px
uniform vec2 uGlassP[${MAX_GLASS}];  // radius, strength
uniform highp int uGlassN;
// Strands soften behind crystal but stay visible through it.
float behindGlass(vec2 p) {
  float keep = 1.;
  for (int i = 0; i < uGlassN; i++) {
    vec4 g = uGlass[i];
    float r = uGlassP[i].x;
    vec2 q = abs(p - g.xy - g.zw * .5) - g.zw * .5 + r;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
    keep = min(keep, 1. - .22 * uGlassP[i].y * smoothstep(8., -26., d));
  }
  return keep;
}
`;

export const hazeVert = `${common}
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0., 1.); }
`;

export const hazeFrag = `${common}${glass}
uniform vec3 uBg;
uniform vec2 uFoldDir;
out vec4 outColor;
vec3 col;
void add(vec3 c, float a) { col = uLight > .5 ? mix(col, c, clamp(a, 0., 1.)) : col + c * a; }
float L(float dark, float light) { return mix(dark, light, uLight); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale;
  float y = p.y / uRes.y + uScroll;
  float dx = p.x - centre(y), s = halfWidth(y), soft = 1. - focusAt(y) * .4;
  col = uBg;

  // Page-wide wash, and a wide soft light around the river.
  add(uPal[3], L(.056, .025));
  float wide = uRes.x * mix(.58, .8, uMob) * (.85 + .15 * sin(y * 1.6 - uT * .4));
  add(uPal[3], L(.18, .08) * gauss(dx / (wide * .62)));

  // Aurora bands inside the river.
  float sway = dx - sin(y * 2.2 - uT * .6) * 26.;
  add(uPal[0], L(.2, .1) * soft * gauss(sway / (max(24., s * .6) * .62 + 32.)));
  add(uPal[1], L(.11, .055) * soft * gauss((sway - .45 * s) / (max(24., s * .36) * .62 + 32.)));
  add(uPal[0], L(.12, .06) * soft * gauss((sway + .5 * s) / (max(24., s * .33) * .62 + 32.)));
  // Backlight hugging the strands, and the bright vein they carry.
  float veinSwell = .86 + .14 * sin(y * 3.4 - uT * 1.2);
  add(uPal[0], L(.2, .08) * gauss(dx / (max(36., s * 1.05) * .62 + 26.)));
  add(uPal[0], L(.12, .05) * veinSwell * gauss(dx / (s * .42 + 22.)));
  add(uPal[2], L(.07, .03) * veinSwell * (1. - .7 * pinch(y)) * gauss(dx / (s * .2 + 16.)));

  // Glows resting on each bend.
  float bend = max(1., floor((y - FS) / SW + .5)), by = FS + bend * SW;
  float pulse = .75 + .25 * sin(uT * .9 + bend * 1.9);
  float bd = length(vec2(p.x - centre(by), (y - by) * uRes.y)) / (uRes.x * mix(.2, .38, uMob) * pulse);
  add(uPal[2], L(.15, .055) * pulse * gauss(bd * 2.1));
  add(uPal[0], L(.11, .035) * pulse * gauss(bd * 1.3));

  // Pools of light riding the current.
  float off = mod(uT * .11, 1.2) + .35;
  float k = floor((y - off) / 1.2 + .5), py = k * 1.2 + off;
  float glow = (.8 + .2 * sin(uT * 1.3 + k * 2.1)) * smoothstep(FOLD + .3, FOLD + .9, py);
  float pd = length(vec2(p.x - centre(py), (y - py) * uRes.y));
  add(uPal[2], L(.26, .08) * glow * gauss(pd / (uRes.x * mix(.075, .15, uMob))));
  add(uPal[0], L(.07, .03) * glow * gauss(pd / (uRes.x * mix(.11, .2, uMob))));
  // The small bright hearts diffuse behind glass; only tested close by.
  if (pd < 80.) add(vec3(1., 1., .92), L(.55, .26) * glow * gauss(pd / mix(26., 18., uMob)) * behindGlass(p));

  // Hero key lights: one behind the sculpture, a softer one behind the copy.
  // They fade as the hero is left, so the page keeps its own rhythm.
  float stay = (1. - smoothstep(.02, .24, uScroll)) * (1. - uMob);
  vec2 aspect = vec2(uRes.x / uRes.y, 1.);
  vec2 k1 = (p / uRes - vec2(.725, .42)) * aspect, k2 = (p / uRes - vec2(.2, .56)) * aspect;
  add(uPal[0], L(.075, .06) * stay * gauss(length(k1) / .3));
  add(uPal[3], L(.07, .07) * stay * gauss(length(k1) / .62));
  add(uPal[3], L(.045, .05) * stay * gauss(length(k2) / .6));

  // Hero: room light, a glow stretched along the flow, and a soft heart.
  vec2 h = vec2(p.x - centre(FOLD), (y - FOLD) * uRes.y);
  float M = max(uRes.x, uRes.y), beat = .9 + .1 * sin(uT * .8);
  add(uPal[3], L(.13, .1) * gauss(length(h) / (M * .34)));
  vec2 a = vec2(dot(h, uFoldDir), dot(h, vec2(-uFoldDir.y, uFoldDir.x)));
  float v = length(a / vec2(1.9, .55)) / (M * .32 * beat);
  add(uPal[2], L(.22, .14) * gauss(v * 4.4));
  add(uPal[0], L(.32, .15) * gauss(v * 2.1));
  float core = length(a / vec2(1.7, .6)) / (mix(140., 90., uMob) * beat);
  if (core < 1.) add(vec3(.98, 1., .86), L(.4, .24) * gauss(core * 3.) * behindGlass(p));
  add(uPal[2], L(.12, .08) * gauss(core * 1.6));

  // Tone curve (dark theme): lifts the shadows a little, rolls highlights off
  // by their strongest channel so lime stays lime instead of burning to white.
  if (uLight < .5) { float m = max(max(col.r, col.g), max(col.b, 1e-4)); col *= .7 * (1. - exp(-m * 1.85)) / m; }

  col = mix(col, uLight > .5 ? uBg : vec3(.012), vignette(p) * mix(.7, .8, uLight));
  // Dither: keeps long dark gradients free of banding.
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  outColor = vec4(col, 1.);
}
`;

export const strandVert = `${common}
in vec2 aCorner;   // along 0..1, side -1|1
in vec4 aA;        // u, phase, colour, width
in vec3 aB;        // alpha, speed, beam phase
out float vSide, vY;
flat out vec4 vA;
flat out vec3 vB;
out float vAlpha;
// The river moves as one sheet: every strand shares the same clock, and its
// place across the river (u) only delays the wave. Neighbours stay in step
// however long the page is open, so they never tangle.
float strandX(float y) {
  float u = aA.x, lag = u * .9 + aA.y * .05;
  float breathe = 1. + .13 * sin(y * 2.2 - uT * .7 + u * .8);
  float wave = sin(y * 3.1 - uT * 1.05 + lag) * (7. + 11. * (1. - abs(u))) + sin(y * 5.1 - uT * 1.45 + lag * 1.6) * 2.6;
  return centre(y) + u * halfWidth(y) * breathe + wave;
}
const float HALO = 5.;   // px of light around each strand
void main() {
  float y = uScroll - .1 + aCorner.x * 1.2, e = .006;
  float slope = (strandX(y + e) - strandX(y - e)) / (2. * e * uRes.y);
  vec2 n = normalize(vec2(1., -slope));
  float hw = (aA.w + 1.) * .5 + HALO;
  vec2 p = vec2(strandX(y), (y - uScroll) * uRes.y) + n * aCorner.y * hw;
  vSide = aCorner.y * hw; vY = y; vA = aA; vB = aB;
  // Brightness rolls down the river in one broad, even swell.
  float swell = .84 + .16 * sin(y * 3.4 - uT * 1.2 + aA.x * 1.3);
  vAlpha = min(1.15, aB.x * focusAt(y) * swell * mix(.44 + .16 * pinch(y), .46 + .4 * pinch(y), uLight) * (1. - abs(aA.x) * .38) * (1. - .34 * gauss(aA.x / .32)));
  gl_Position = vec4(p / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}
`;

export const strandFrag = `${common}${glass}
in float vSide, vY, vAlpha;
flat in vec4 vA;
flat in vec3 vB;
out vec4 outColor;
// Anti-aliased line: sub-pixel strands dim instead of breaking into dots.
float cover(float hw) { float px = max(hw, .5 / uScale); return smoothstep(px + .6 / uScale, px - .6 / uScale, abs(vSide)) * min(1., hw / px); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale;
  float keep = behindGlass(p) * (1. - vignette(p));
  int c = int(vA.z + .5);
  float edge = abs(vSide), w = vA.w;
  // Core, and the light it gives off.
  float halo = exp(-edge * edge / 3.4) * smoothstep(5., 2.6, edge);
  float a = vAlpha * keep * (cover(w * .5) + halo * .1 * (1. - .85 * pinch(vY)));
  // Beams of light: a bright head and a long tail that fades out smoothly.
  float d = mod(mod(uT * vB.y * .5 + vB.z, 2.6) - vY, 2.6);
  float tail = d < .34 ? pow(1. - d / .34, 2.4) * smoothstep(0., .012, d) : 0.;
  float b = tail * mix(.78, 1., uLight) * (1. - .45 * pinch(vY)) * focusAt(vY) * keep * (cover((w + .9) * .5) + halo * .5);
  vec3 rgb = uPal[c] * a * (1. - b * uLight) + uPal[c == 1 ? 1 : 2] * b;
  // Alpha 0 = additive (dark); alpha = coverage (light).
  outColor = vec4(rgb, min(1., max(a, b)) * uLight);
}
`;

export const sparkVert = `${common}
in vec4 aA;  // u, y, speed, size
in vec3 aB;  // phase, colour, bokeh
out float vAlpha;
flat out vec2 vKind;
void main() {
  float y = mod(aA.y * uPage + uT * aA.z, uPage);
  float x = centre(y) + aA.x * halfWidth(y) * 1.1 + sin(uT * .6 + aB.x) * 8.;
  float sy = (y - uScroll) * uRes.y;
  float fo = .35 + .65 * focusAt(y), tw = .5 + .5 * sin(uT * 2.2 + aB.x * 3.);
  vAlpha = (aB.z > .5 ? .18 : .25 + .6 * tw) * fo;
  vKind = aB.yz;
  gl_PointSize = (aB.z > .5 ? (5. + aA.w * 4.) * 2. : aA.w * 1.6 + 1.6) * uScale;
  gl_Position = sy < -60. || sy > uRes.y + 60. ? vec4(2., 2., 2., 1.) : vec4(vec2(x, sy) / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}
`;

export const sparkFrag = `${common}${glass}
in float vAlpha;
flat in vec2 vKind;
out vec4 outColor;
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale;
  float r = length(gl_PointCoord - .5) * 2.;
  float a = vAlpha * (1. - smoothstep(vKind.y > .5 ? .55 : .35, 1., r)) * behindGlass(p);
  outColor = vec4(uPal[vKind.x > .5 ? 1 : vKind.y > .5 ? 0 : 2] * a, a * uLight);
}
`;
