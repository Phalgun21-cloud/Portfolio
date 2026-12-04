/* Shaders for the hero word. All lengths are CSS pixels; y points up and is
   zero at the waterline. */

export const wordVert = `#version 300 es
precision highp float;
uniform vec2 uBox;      // canvas size
uniform float uTop;     // canvas height above the waterline
uniform vec2 uRise;     // and bottom to top, measured from the waterline
uniform vec2 uSpan;     // the part of the canvas to draw, left to right
out vec2 vP;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  q.x = mix(uSpan.x, uSpan.y, q.x) / uBox.x;
  q.y = (mix(uRise.x, uRise.y, q.y) - uTop) / uBox.y + 1.;
  vP = vec2(q.x * uBox.x, uTop - (1. - q.y) * uBox.y);
  gl_Position = vec4(q * 2. - 1., 0., 1.);
}`;

const water = `
uniform float uT, uPulse, uEm, uLight;
/* How far the surface carries what it mirrors, growing with depth. */
vec2 swell(vec2 p) {
  float d = -p.y, amp = (.12 + d * .062) * (1. + uPulse * 1.6);
  float a = sin(d * .34 - uT * 1.9 + p.x * .011), b = sin(d * .71 + uT * 1.35 - p.x * .019), c = sin(d * .17 - uT * 1.1 + sin(p.x * .02 + uT * .5) * 1.4);
  return vec2(a + .55 * b, .55 * c + .3 * b) * amp;
}`;

export const wordFrag = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vP;
out vec4 outColor;
uniform sampler2D uWord;     // r: signed distance, g: coverage
uniform vec4 uMap;           // letter origin x, baseline from its top, width, height
uniform vec2 uCell;          // where the letter lies across the texture
uniform float uCap, uFont, uDepth, uLamp, uGlint, uOff;
${water}
vec2 tap(vec2 p) {
  vec2 uv = vec2((p.x - uMap.x) / uMap.z, (uMap.y - p.y - uOff) / uMap.w);
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return vec2(-40., 0.);
  return texture(uWord, vec2(mix(uCell.x, uCell.y, uv.x), uv.y)).rg;
}
/* Polished crystal: a smooth face lit from the water it stands in, a fine cut
   edge, and light moving slowly inside. */
vec3 crystal(vec2 p, float sd, vec2 grad) {
  float v = clamp(p.y / uCap, 0., 1.);
  vec3 col = mix(vec3(.955, 1., .74), vec3(.80, 1., .14), smoothstep(0., .4, v));
  col = mix(col, vec3(.64, .90, .02), smoothstep(.45, 1., v));

  // Light carried inside the glass, flowing the way the river flows.
  float s = p.x * .0075 - p.y * .011 + .5 * sin(p.y * .017 + p.x * .003 + uT * .3);
  float flow = pow(.5 + .5 * sin(s * 2.6 - uT * .5), 4.);
  col = mix(col, vec3(.95, 1., .70), flow * .55 * smoothstep(0., .5, v));
  // A soft window of sky across the upper face.
  float sky = uCap * (.56 + .05 * sin(p.x * .008 + uT * .25));
  col += vec3(.16, .10, .20) * smoothstep(sky - 2., sky + 2., p.y) * (1. - v) * 1.5;

  // The cut edge: bright towards the lamp, shaded away from it.
  float edge = 1. - smoothstep(0., uFont * .034, sd);
  float facing = dot(grad, normalize(vec2(-.5 * uLamp, -1.)));
  col = mix(col, vec3(1., 1., .93), edge * max(0., facing) * .85);
  col = mix(col, vec3(.25, .40, .0), edge * max(0., -facing) * .5 * smoothstep(0., .25, v));
  col = mix(col, vec3(.55, .95, .85), edge * max(0., grad.x * -1.) * .35);
  // One glint that crosses now and then.
  float g = (p.x + p.y * .5) - uGlint;
  col += vec3(1., 1., .9) * (exp(-g * g / 420.) * .3 + exp(-pow((g - 34.) / 4., 2.)) * .18);
  if (uLight > .5) {
    float l = dot(col, vec3(.3, .6, .1));
    col = mix(vec3(.56, .84, .10), vec3(.30, .60, .02), smoothstep(.0, 1., v));
    col = mix(col, vec3(.70, .92, .25), smoothstep(.8, 1.1, l) * .55 + smoothstep(.35, 0., v) * .3);
    col = mix(col, vec3(.18, .40, 0.), smoothstep(.62, .3, l) * .6);
  }
  return col;
}
void main() {
  vec2 p = vP;
  if (p.y >= -.5) {
    vec2 c = tap(p);
    float cover = c.g * smoothstep(-.5, .5, p.y);
    if (cover < .004) { discard; }
    vec2 e = vec2(.9, 0.);
    vec2 grad = vec2(tap(p + e.xy).r - tap(p - e.xy).r, tap(p + e.yx).r - tap(p - e.yx).r) / 1.8;
    vec3 col = crystal(p, c.r, grad);
    outColor = vec4(min(col, vec3(1.)) * cover, cover);
    return;
  }
  // Reflection: the same word, carried by the surface and softer with depth.
  float d = -p.y;
  vec2 w = swell(p);
  vec2 q = vec2(p.x + w.x * 1.15, max(.5, (d + w.y) * 1.85));
  float sd = tap(q).r, soft = .55 + d * .055;
  float cover = smoothstep(-soft, soft, sd) * (1. - smoothstep(uDepth * .1, uDepth, d));
  float v = clamp(q.y / uCap, 0., 1.);
  vec3 col = mix(vec3(.86, 1., .45), vec3(.52, .76, .02), smoothstep(0., .6, v));
  float crest = pow(.5 + .5 * sin(d * .62 - uT * 1.9 + p.x * .014 + w.x), 4.);
  col += vec3(.3, .3, .2) * crest;
  if (uLight > .5) col = mix(vec3(.45, .75, .06), vec3(.36, .66, .04), v);
  float a = cover * (.5 + .22 * crest) * mix(1., .72, uLight);
  outColor = vec4(min(col, vec3(1.)) * a, a);
}`;

/* The surface itself: the lit line, the light lying on the water, and rings
   that spread when a word breaks through. */
export const surfaceFrag = `#version 300 es
precision highp float;
in vec2 vP;
out vec4 outColor;
uniform float uLeft, uWide, uDepth, uIntro, uRing;
${water}
void main() {
  vec2 p = vP;
  float x = (p.x - uLeft) / uWide;
  float reach = smoothstep(-.11, .04, x) * (1. - smoothstep(.55, 1.12, x)) * smoothstep(0., .2, uIntro * 1.5 - abs(x - .3));
  float spot = exp(-pow((x - .5 - .42 * sin(uT * .31)) / .2, 2.));
  float lip = p.y - .5 * sin(p.x * .022 - uT * 1.1) * (.5 + uPulse);
  float line = exp(-lip * lip / .5) * (.62 + .5 * spot);
  float bloom = exp(-abs(p.y) / 3.2) * .28 + exp(-abs(p.y) / 15.) * .15;
  vec3 lime = vec3(.776, 1., .1), pale = vec3(.97, 1., .84);
  vec3 c = mix(lime, pale, .45 + .5 * spot) * line * 1.05 + lime * bloom;
  if (p.y < 0.) {
    float d = -p.y;
    // Short glints on the crests, thinning out with depth.
    vec2 w = swell(p);
    float g = sin(d * .62 - uT * 1.9 + p.x * .014 + w.x) * sin(p.x * .047 + w.x * .8 + uT * .45 + d * .21);
    c += pale * pow(max(0., g), 7.) * exp(-d / (uDepth * .34)) * .34;
    float r = length(vec2(x - .42, d / uWide * 5.2));
    for (int i = 0; i < 2; i++) {
      float at = uRing * .62 - float(i) * .13;
      c += lime * exp(-pow((r - at) / .02, 2.)) * smoothstep(0., .06, at) * exp(-uRing * 2.2) * .7;
    }
    c *= 1. - smoothstep(uDepth * .6, uDepth, d);
  }
  c *= reach;
  float a = max(c.r, c.g);
  if (uLight > .5) outColor = vec4(vec3(.36, .66, .04), 1.) * min(1., a) * .75;
  else outColor = vec4(min(c, vec3(1.)), min(1., a) * .35);
}`;
