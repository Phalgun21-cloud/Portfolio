"use client";

import { useEffect, useRef } from "react";
import { brain, bulb, laptop } from "./sculpture-shapes";

/* Hero sculpture: one swarm of light points that becomes a bulb, a brain, then
   a laptop. All motion happens in the vertex shader. Drag to turn it, move the
   cursor through it to part the points, scroll and it pours into the river.
   Runs only while visible; static for reduced motion; follows the background
   pause button. */

const vert = `#version 300 es
precision highp float;
in vec4 aP0, aP1, aP2;   // xyz + heat for each shape
in vec4 aRnd;
uniform float uT, uMix, uIntro, uScatter, uSize, uLight, uPress;
uniform int uFrom, uTo;
uniform vec2 uRot, uPtr;
out vec4 vColor;
vec4 shape(int i) { return i == 0 ? aP0 : i == 1 ? aP1 : aP2; }
float ease(float x) { return x * x * x * (x * (x * 6. - 15.) + 10.); }
void main() {
  // Each point leaves at its own moment and arcs through a swirl on the way.
  float m = ease(clamp(uMix * 1.7 - aRnd.x * .7, 0., 1.));
  vec4 a = shape(uFrom), b = shape(uTo);
  vec3 p = mix(a.xyz, b.xyz, m);
  float heat = mix(a.w, b.w, m), fly = sin(m * 3.14159);
  vec3 dir = normalize(aRnd.yzw - .5 + 1e-4);
  float ang = fly * (1.4 + aRnd.y * 1.6);
  p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
  p += dir * fly * (.28 + .5 * aRnd.z);
  // Breathing drift, so a formed shape never looks frozen.
  p += .009 * sin(vec3(uT * 1.1, uT * 1.3, uT * .9) + aRnd.yzw * 40.);

  // Gather on load; pour away down the river on scroll.
  float in1 = ease(clamp(uIntro * 1.8 - aRnd.y * .8, 0., 1.));
  p = mix(p * .4 + dir * (2.4 + 2. * aRnd.z), p, in1);
  float out1 = ease(clamp(uScatter * 1.6 - aRnd.z * .6, 0., 1.));
  p += dir * out1 * 1.1 + vec3(-.35, -2.2, 0.) * out1 * out1;

  float cy = cos(uRot.x), sy = sin(uRot.x), cx = cos(uRot.y), sx = sin(uRot.y);
  p.xz = mat2(cy, sy, -sy, cy) * p.xz;
  p.yz = mat2(cx, sx, -sx, cx) * p.yz;
  float persp = 2.1 / (3.2 - p.z);
  vec2 s = p.xy * persp;

  // The cursor parts the points and spins them round it.
  vec2 d = s - uPtr;
  float f = exp(-dot(d, d) / .03) * uPress;
  s += normalize(d + 1e-4) * f * .16 + vec2(-d.y, d.x) * f * .9;

  // Thought: pulses of light run through whatever is formed.
  float wave = pow(max(0., sin(dot(p, vec3(1.3, 2.1, 1.1)) * 2.4 - uT * 1.7 + aRnd.w * 1.2)), 10.);
  float spark = pow(max(0., sin(uT * (.8 + aRnd.x * 1.6) + aRnd.y * 60.)), 24.);
  float front = smoothstep(-.55, .62, p.z);
  float glow = heat + wave * .55 + spark * .8 + f * .9 + fly * .25;
  vec3 ivory = vec3(.93, .97, .84), lime = vec3(.776, 1., .1), teal = vec3(.42, .86, .95);
  vec3 col = aRnd.w < .56 ? mix(ivory, lime, .3 + .5 * aRnd.x) : aRnd.w < .86 ? lime : teal;
  col = mix(col, vec3(1., 1., .92), clamp(glow * .6, 0., .85));
  float alpha = (.07 + .5 * front) * (1. + glow * 1.5) * in1 * (1. - out1);
  if (uLight > .5) { col = mix(vec3(.30, .58, .03), vec3(.50, .80, .08), aRnd.x); alpha = min(1., alpha * 1.35); }
  // Fade toward the canvas edge, so flying points never hit a border.
  alpha *= smoothstep(1., .78, max(abs(s.x), abs(s.y)));
  vColor = vec4(col * alpha, alpha * uLight);
  gl_PointSize = uSize * persp * (.62 + .75 * aRnd.x + glow * .85 + (1. - in1));
  gl_Position = vec4(s, 0., 1.);
}`;
const frag = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 outColor;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = exp(-r * r * 3.2) * smoothstep(1., .75, r);
  outColor = vColor * a;
}`;

/* Best side of each shape, in radians of yaw. */
const FACING = [.35, -1.12, -.42];
const PITCH = [.06, .16, .3];
const MORPH_SECONDS = 1.9;

export function Sculpture({ stage }: { stage: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(stage);
  useEffect(() => { target.current = stage; }, [stage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!canvas || !gl) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const background = document.querySelector<HTMLElement>(".portfolio-background");
    const count = window.innerWidth < 900 ? 9000 : 20000;
    const shapes = [bulb(count), brain(count), laptop(count)];
    const rnd = new Float32Array(count * 4);
    let seed = 5;
    for (let i = 0; i < rnd.length; i++) { seed = (seed * 16807) % 2147483647; rnd[i] = seed / 2147483647; }

    let program: WebGLProgram, vao: WebGLVertexArrayObject;
    const U: Record<string, WebGLUniformLocation | null> = {};
    const init = () => {
      program = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error("Sculpture shader:", gl.getShaderInfoLog(sh));
        gl.attachShader(program, sh);
      }
      gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) console.error("Sculpture link:", gl.getProgramInfoLog(program));
      vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      ([["aP0", shapes[0]], ["aP1", shapes[1]], ["aP2", shapes[2]], ["aRnd", rnd]] as const).forEach(([name, data]) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const at = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0);
      });
      for (const n of ["uT", "uMix", "uIntro", "uScatter", "uSize", "uLight", "uPress", "uFrom", "uTo", "uRot", "uPtr"]) U[n] = gl.getUniformLocation(program, n);
    };
    init();

    let reduce = media.matches, raf = 0, last = 0, time = reduce ? 3 : 0, visible = true, lost = false;
    let from = target.current, to = target.current, mix = 1, intro = reduce ? 1 : 0;
    let yaw = FACING[to], pitch = PITCH[to], spinX = 0, spinY = 0, dragX = 0, dragY = 0;
    let dragging = false, lastX = 0, lastY = 0, press = 0, pressGoal = 0, ptrX = 0, ptrY = 0, goalX = 0, goalY = 0;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => { const s = Math.max(2, Math.round(canvas.clientWidth * ratio)); if (canvas.width !== s) { canvas.width = s; canvas.height = s; } };

    const draw = () => {
      if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program); gl.bindVertexArray(vao);
      gl.uniform1f(U.uT, time); gl.uniform1f(U.uMix, mix); gl.uniform1f(U.uIntro, intro);
      gl.uniform1f(U.uScatter, reduce ? 0 : Math.min(1, Math.max(0, (window.scrollY / window.innerHeight - .08) / .72)));
      gl.uniform1f(U.uSize, canvas.width / 205); gl.uniform1f(U.uPress, press);
      gl.uniform1f(U.uLight, document.documentElement.dataset.theme === "light" ? 1 : 0);
      gl.uniform1i(U.uFrom, from); gl.uniform1i(U.uTo, to);
      gl.uniform2f(U.uRot, yaw + dragX + (reduce ? 0 : Math.sin(time * .42) * .38), pitch + dragY + (reduce ? 0 : Math.sin(time * .31) * .05));
      gl.uniform2f(U.uPtr, ptrX, ptrY);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    const frame = (now: number) => {
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      last = now;
      const still = background?.dataset.motion === "still";
      if (!still) time += dt;
      intro = Math.min(1, intro + dt / 2.2);
      if (mix >= 1 && target.current !== to) { from = to; to = target.current; mix = 0; }
      mix = Math.min(1, mix + dt / MORPH_SECONDS);
      const follow = 1 - Math.exp(-dt * 2.4);
      yaw += (FACING[to] - yaw) * follow; pitch += (PITCH[to] - pitch) * follow;
      // Dragged spin carries on, then settles back to the shape's best side.
      if (!dragging) { dragX += spinX * dt; dragY += spinY * dt; spinX *= Math.exp(-dt * 2); spinY *= Math.exp(-dt * 3); dragX *= Math.exp(-dt * .55); dragY *= Math.exp(-dt * 1.2); }
      press += (pressGoal - press) * (1 - Math.exp(-dt * 6));
      const chase = 1 - Math.exp(-dt * 14);
      ptrX += (goalX - ptrX) * chase; ptrY += (goalY - ptrY) * chase;
      draw();
    };
    const start = () => { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(frame); } };
    const still = () => { if (reduce) { from = to = target.current; mix = 1; yaw = FACING[to]; pitch = PITCH[to]; intro = 1; draw(); } };

    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      const x = ((e.clientX - b.left) / b.width) * 2 - 1, y = 1 - ((e.clientY - b.top) / b.height) * 2;
      if (e.pointerType === "mouse") { if (press < .02) { ptrX = x; ptrY = y; } goalX = x; goalY = y; pressGoal = dragging ? 0 : 1; }
      if (!dragging) return;
      const dx = (e.clientX - lastX) * .007, dy = (e.clientY - lastY) * .004;
      lastX = e.clientX; lastY = e.clientY;
      dragX -= dx; dragY = Math.max(-.7, Math.min(.7, dragY + dy));
      spinX = -dx * 42; spinY = dy * 20;
    };
    const onDown = (e: PointerEvent) => { if (reduce) return; dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const onUp = () => { dragging = false; };
    const onLeave = () => { pressGoal = 0; };

    resize();
    if (reduce) still(); else start();
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    io.observe(canvas);
    const poll = new MutationObserver(() => { if (reduce) still(); });
    poll.observe(canvas, { attributes: true, attributeFilter: ["data-stage"] });
    const theme = new MutationObserver(() => { if (reduce) draw(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const onVisibility = () => { if (!document.hidden) start(); };
    const onMotion = () => { reduce = media.matches; cancelAnimationFrame(raf); raf = 0; if (reduce) still(); else start(); };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; };
    const onRestored = () => { init(); lost = false; if (reduce) draw(); };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", onMotion);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); poll.disconnect(); theme.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotion);
      gl.deleteProgram(program); gl.deleteVertexArray(vao);
    };
  }, []);

  return <canvas ref={canvasRef} className="sculpture" data-stage={stage} aria-hidden="true" />;
}
