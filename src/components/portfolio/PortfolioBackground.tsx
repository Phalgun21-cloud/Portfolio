"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MAX_GLASS, hazeFrag, hazeVert, sparkFrag, sparkVert, strandFrag, strandVert } from "./river-shaders";

/* Site-wide background: one continuous river of light running the length of
   the portfolio, drawn by the GPU in three calls (glow, strands, sparks).
   It is anchored to the document, holds still through the hero, and dissolves
   its strands behind glass cards so no CSS backdrop blur is needed.
   Resolution adapts to the device; it pauses in hidden tabs, is static for
   reduced motion, and takes no pointer input. */

const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => { const m = window.matchMedia(motionQuery); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

// The hero river stays put while you scroll through the hero, then eases into
// scrolling with the page (C1-continuous: s²/4L up to 2L, then linear).
const PIN = .4;
const pinScroll = (s: number) => (s <= 0 ? 0 : s < 2 * PIN ? (s * s) / (4 * PIN) : s - PIN);

const SEGMENTS = 150;
const toRgb = (hex: string, fallback: number[]) => {
  const h = hex.trim().replace("#", "");
  return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) : fallback;
};

type Pass = { program: WebGLProgram; vao: WebGLVertexArrayObject; loc: (name: string) => WebGLUniformLocation | null };

export function PortfolioBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) { const id = requestAnimationFrame(() => setUnsupported(true)); return () => cancelAnimationFrame(id); }

    const media = window.matchMedia(motionQuery);
    let reduce = media.matches;
    let W = 1, H = 1, pageVh = 2, light = false;
    const small = window.innerWidth < 760;   // sets the particle budget once
    let mobile = small;                      // layout follows live resizes
    let scale = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25);
    let raf = 0, last = 0, time = 0, lost = false;
    const strandCount = small ? 60 : 110, sparkCount = small ? 60 : 130;
    let haze: Pass, strands: Pass, sparks: Pass;
    const palette = new Float32Array(12);
    let bg = [3, 3, 3];
    const glassXywh = new Float32Array(MAX_GLASS * 4), glassParams = new Float32Array(MAX_GLASS * 2);
    const near = new Map<HTMLElement, { radius: number; host: HTMLElement | null; opacity: number }>();
    let settled = 0, seenScroll = -1, glassCount = 0;   // frames since the page last scrolled
    const watched = new WeakSet<HTMLElement>();

    /* ── GPU setup ─────────────────────────────────────────────────────── */
    const build = (vert: string, frag: string): WebGLProgram => {
      const program = gl.createProgram()!;
      for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error("River shader:", gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) console.error("River link:", gl.getProgramInfoLog(program));
      return program;
    };
    const pass = (vert: string, frag: string, buffers: { data: Float32Array<ArrayBuffer>; attrs: [string, number][]; divisor?: number }[]): Pass => {
      const program = build(vert, frag), vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      for (const { data, attrs, divisor = 0 } of buffers) {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const stride = attrs.reduce((n, [, size]) => n + size, 0) * 4;
        let offset = 0;
        for (const [name, size] of attrs) {
          const at = gl.getAttribLocation(program, name);
          if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset); gl.vertexAttribDivisor(at, divisor); }
          offset += size * 4;
        }
      }
      gl.bindVertexArray(null);
      const cache = new Map<string, WebGLUniformLocation | null>();
      return { program, vao, loc: (name) => { if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name)); return cache.get(name)!; } };
    };
    const init = () => {
      let rs = 7;
      const rand = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
      const strip = new Float32Array((SEGMENTS + 1) * 4);
      for (let i = 0; i <= SEGMENTS; i++) strip.set([i / SEGMENTS, -1, i / SEGMENTS, 1], i * 4);
      const strand: number[] = [];
      for (let i = 0; i < strandCount; i++) {
        const r = rand() * 2 - 1, c = rand();
        strand.push(Math.sign(r) * Math.abs(r) ** 1.35, rand() * 6.283, c < .2 ? 1 : c < .3 ? 2 : 0, .5 + rand() * .9, .3 + rand() * .6, .25 + rand() * .45, rand() * 3);
      }
      const spark: number[] = [];
      for (let i = 0; i < sparkCount; i++) spark.push((rand() * 2 - 1) * 1.2, rand(), .02 + rand() * .05, .6 + rand() * 1.4, rand() * 6.283, rand() < .3 ? 1 : 0, rand() < .12 ? 1 : 0);
      haze = pass(hazeVert, hazeFrag, [{ data: new Float32Array([-1, -1, 3, -1, -1, 3]), attrs: [["aPos", 2]] }]);
      strands = pass(strandVert, strandFrag, [{ data: strip, attrs: [["aCorner", 2]] }, { data: new Float32Array(strand), attrs: [["aA", 4], ["aB", 3]], divisor: 1 }]);
      sparks = pass(sparkVert, sparkFrag, [{ data: new Float32Array(spark), attrs: [["aA", 4], ["aB", 3]] }]);
    };

    /* ── Page state ────────────────────────────────────────────────────── */
    const readTheme = () => {
      light = document.documentElement.dataset.theme === "light";
      const css = getComputedStyle(document.documentElement);
      bg = toRgb(css.getPropertyValue("--background"), light ? [245, 244, 243] : [3, 3, 3]);
      const colors = [toRgb(css.getPropertyValue("--accent"), [198, 255, 26]), light ? [20, 120, 150] : [78, 196, 226], light ? [92, 168, 8] : [236, 255, 196], light ? [160, 214, 70] : [160, 210, 90]];
      palette.set(colors.flat().map((v) => v / 255));
    };
    const sizeCanvas = () => {
      const w = Math.max(1, Math.round(W * scale)), h = Math.max(1, Math.round(H * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    const layout = () => {
      W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight); mobile = W < 760;
      pageVh = Math.min(80, Math.max(2, document.documentElement.scrollHeight / H));
      sizeCanvas();
    };

    // Only glass that is on (or just off) screen is measured each frame.
    const io = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const el = target as HTMLElement;
        if (isIntersecting) {
          near.set(el, { radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, host: el.closest<HTMLElement>("[data-flow]"), opacity: 1 });
          settled = 0;
        } else near.delete(el);
      }
    }, { rootMargin: "120px" });
    const watchGlass = () => document.querySelectorAll<HTMLElement>(".glass, .nn-card").forEach((el) => { if (!watched.has(el)) { watched.add(el); io.observe(el); } });

    /* ── Drawing ───────────────────────────────────────────────────────── */
    const bindPass = ({ program, vao, loc }: Pass) => {
      gl.useProgram(program); gl.bindVertexArray(vao);
      gl.uniform2f(loc("uRes"), W, H); gl.uniform1f(loc("uScale"), canvas.width / W);
      gl.uniform1f(loc("uScroll"), pinScroll(window.scrollY / H)); gl.uniform1f(loc("uT"), time);
      gl.uniform1f(loc("uMob"), mobile ? 1 : 0); gl.uniform1f(loc("uLight"), light ? 1 : 0); gl.uniform1f(loc("uPage"), pageVh);
      gl.uniform3fv(loc("uPal"), palette);
    };
    const draw = () => {
      if (lost || W < 2 || H < 2) return;
      // Cards are measured while the page scrolls, then only now and then: their
      // float is a few pixels, well inside the soft edge of the glass.
      if (seenScroll !== window.scrollY) { seenScroll = window.scrollY; settled = 0; } else settled++;
      if (settled < 5 || settled % 8 === 0) {
        glassCount = 0;
        for (const [el, glass] of near) {
          if (glassCount >= MAX_GLASS) break;
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
          if (glass.host && settled < 5) glass.opacity = Number(getComputedStyle(glass.host).opacity);
          glassXywh.set([r.left, r.top, r.width, r.height], glassCount * 4);
          glassParams.set([Math.min(glass.radius, r.width / 2, r.height / 2), glass.opacity], glassCount * 2);
          glassCount++;
        }
      }
      const n = glassCount;
      const setGlass = (p: Pass) => { gl.uniform1i(p.loc("uGlassN"), n); gl.uniform4fv(p.loc("uGlass"), glassXywh); gl.uniform2fv(p.loc("uGlassP"), glassParams); };
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      bindPass(haze);
      gl.uniform3f(haze.loc("uBg"), bg[0] / 255, bg[1] / 255, bg[2] / 255);
      const dx = W * (.3 * Math.PI / 1.45), len = Math.hypot(dx, H);
      gl.uniform2f(haze.loc("uFoldDir"), dx / len, H / len);
      setGlass(haze);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const p of [strands, sparks]) {
        bindPass(p);
        setGlass(p);
        if (p === strands) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, strandCount);
        else gl.drawArrays(gl.POINTS, 0, sparkCount);
      }
      gl.bindVertexArray(null);
    };

    // If frames run long, lower the canvas resolution a step (never back up,
    // so quality doesn't visibly oscillate).
    // Never below one pixel per CSS pixel: under that, fine strands turn to dots.
    const floor = Math.min(scale, 1);
    let average = 16, samples = 0;
    const adapt = (delta: number) => {
      if (delta > 120) return;
      average += (delta - average) * .05;
      if (++samples > 75 && average > 20.5 && scale > floor) { scale = Math.max(floor, scale * .9); average = 16; samples = 0; sizeCanvas(); }
    };
    let drawnScroll = -1, drawnAt = 0;
    const frame = (now: number) => {
      raf = document.hidden ? 0 : requestAnimationFrame(frame);
      const delta = now - (last || now);
      last = now;
      if (pausedRef.current && drawnScroll === window.scrollY) return;
      if (!pausedRef.current) time += Math.min(.05, delta / 1000);
      adapt(delta);
      // The river drifts slowly: at rest it is redrawn at ~30 fps, which looks
      // the same and leaves half the GPU free for the page's own transitions.
      // While the page moves it is drawn every frame so it tracks the scroll.
      if (drawnScroll === window.scrollY && now - drawnAt < 30) return;
      drawnAt = now;
      drawnScroll = window.scrollY;
      draw();
    };
    const start = () => { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(frame); } };
    const refresh = () => { drawnScroll = -1; if (reduce) draw(); };

    init(); readTheme(); layout(); watchGlass();
    if (reduce) { time = 4; draw(); } else start();

    const resize = new ResizeObserver(() => { layout(); watchGlass(); refresh(); });
    resize.observe(document.body);
    const onResize = () => { layout(); refresh(); };
    const onScroll = () => { if (reduce) requestAnimationFrame(draw); };
    // A hidden tab may drop the last frame: always redraw on return.
    const onVisibility = () => { if (!document.hidden) { refresh(); start(); } };
    const onMotion = () => { reduce = media.matches; cancelAnimationFrame(raf); raf = 0; if (reduce) draw(); else start(); };
    const onLost = (event: Event) => { event.preventDefault(); lost = true; setUnsupported(true); };
    const onRestored = () => { init(); lost = false; setUnsupported(false); refresh(); start(); };
    const theme = new MutationObserver(() => { readTheme(); refresh(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", onMotion);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect(); theme.disconnect(); io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotion);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      for (const p of [haze, strands, sparks]) { gl.deleteProgram(p.program); gl.deleteVertexArray(p.vao); }
    };
  }, []);

  const toggle = () => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); };

  return (
    <>
      <div className={`portfolio-background ${unsupported ? "is-fallback" : ""}`} aria-hidden="true" data-motion={paused || reduced ? "still" : "animated"}>
        <canvas ref={canvasRef} className="river" />
      </div>
      {!reduced && !unsupported && (
        <button className={`background-motion-toggle ${paused ? "is-paused" : ""}`} type="button" onClick={toggle} aria-label={paused ? "Play background animation" : "Pause background animation"} title={paused ? "Play background animation" : "Pause background animation"}>
          {paused ? <><Play aria-hidden="true" /><span>Play background</span></> : <Pause aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
