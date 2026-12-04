"use client";

import { useEffect, useRef } from "react";
import { surfaceFrag, wordFrag, wordVert } from "./water-word-shaders";

/* Draws the hero word as cut crystal standing on water. The page's own text
   stays underneath as the fallback and is hidden once this is running. Letters
   rise and sink on springs; the reflection, ripples and light are shader work.
   Runs only while visible; static for reduced motion; follows the background
   pause button. */

const MAX_LETTERS = 12;
/* Canvas reach around the word, in units of the headline's font size. */
const REACH = { left: .7, right: .3, above: 1.32, below: .68 };

/* `x` and `wide` place a letter on the page, `from` and `to` in the texture. */
type Glyph = { x: number; wide: number; from: number; to: number };
type Word = { tex: WebGLTexture; base: number; tall: number; glyphs: Glyph[]; off: Float32Array; vel: Float32Array; cap: number; font: number; width: number };

/* One-dimensional squared distance transform (Felzenszwalb & Huttenlocher). */
function edt1d(grid: Float64Array, offset: number, stride: number, length: number, f: Float64Array, v: Uint16Array, z: Float64Array) {
  v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = grid[offset];
  for (let q = 1, k = 0, s = 0; q < length; q++) {
    f[q] = grid[offset + q * stride];
    const q2 = q * q;
    do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  for (let q = 0, k = 0; q < length; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    grid[offset + q * stride] = f[r] + (q - r) * (q - r);
  }
}
function edt(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Uint16Array(n);
  for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
  for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
}
/* Two box passes: takes the crease out of the distance field's ridges. */
function smooth(src: Float32Array, w: number, h: number, radius: number) {
  const tmp = new Float32Array(src.length), span = radius * 2 + 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -radius; k <= radius; k++) s += src[y * w + Math.min(w - 1, Math.max(0, x + k))]; tmp[y * w + x] = s / span; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -radius; k <= radius; k++) s += tmp[Math.min(h - 1, Math.max(0, y + k)) * w + x]; src[y * w + x] = s / span; }
  }
}

export function WaterWord({ words, scales, stage }: { words: string[]; scales: number[]; stage: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(stage);
  useEffect(() => { target.current = stage; }, [stage]);
  const key = words.join("|");

  useEffect(() => {
    const canvas = canvasRef.current;
    const title = canvas?.closest<HTMLElement>(".hero-title");
    const host = canvas?.parentElement;
    const gl = canvas?.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!canvas || !title || !host || !gl) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const background = document.querySelector<HTMLElement>(".portfolio-background");
    const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 1.5));
    let disposed = false, failed = false;

    const compile = (frag: string) => {
      const program = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, wordVert], [gl.FRAGMENT_SHADER, frag]] as const) {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) { failed = true; console.error("Word shader:", gl.getShaderInfoLog(sh)); }
        gl.attachShader(program, sh);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) { failed = true; console.error("Word link:", gl.getProgramInfoLog(program)); }
      const at = new Map<string, WebGLUniformLocation | null>();
      return { program, u: (name: string) => { if (!at.has(name)) at.set(name, gl.getUniformLocation(program, name)); return at.get(name)!; } };
    };
    let word: ReturnType<typeof compile>, surface: ReturnType<typeof compile>;
    const init = () => { word = compile(wordFrag); surface = compile(surfaceFrag); gl.bindVertexArray(gl.createVertexArray()); };
    init();

    let em = 0, hostW = 0, boxW = 0, boxH = 0, set: Word[] = [];
    const left = () => REACH.left * em;

    const raster = (text: string, scale: number): Word => {
      const font = em * scale, pad = 5, upper = text.toUpperCase();
      const family = getComputedStyle(title.querySelector(".hero-noun")!).fontFamily;
      const c = document.createElement("canvas"), ctx = c.getContext("2d", { willReadFrequently: true })!;
      const face = `800 ${font}px ${family}`;
      ctx.font = face;
      const spacing = -.034 * font;
      const starts = Array.from(upper, (_, k) => ctx.measureText(upper.slice(0, k)).width + k * spacing);
      const advance = ctx.measureText(upper).width + (upper.length - 1) * spacing;
      const bearing = -ctx.measureText(upper[0]).actualBoundingBoxLeft;
      const cap = ctx.measureText("H").actualBoundingBoxAscent;
      const base = cap + pad + font * .03, h = Math.ceil((base + pad) * ratio);
      // Each letter gets its own cell, so neighbours never cut into each other.
      let w = 0;
      const cells = Array.from(upper, (letter, k) => {
        const m = ctx.measureText(letter), ink = Math.ceil((m.actualBoundingBoxLeft + pad) * ratio) / ratio;
        const wide = Math.ceil((ink + m.actualBoundingBoxRight + pad) * ratio);
        const cell = { at: w, ink, wide, start: starts[k] };
        w += wide;
        return cell;
      });
      c.width = w; c.height = h;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.font = face; ctx.fillStyle = "#fff"; ctx.textBaseline = "alphabetic";
      cells.forEach((cell, k) => ctx.fillText(upper[k], cell.at / ratio + cell.ink, base));
      const px = ctx.getImageData(0, 0, w, h).data;
      const outer = new Float64Array(w * h), inner = new Float64Array(w * h), dist = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const a = px[i * 4 + 3] / 255;
        outer[i] = a >= 1 ? 0 : a <= 0 ? 1e20 : Math.max(0, .5 - a) ** 2;
        inner[i] = a >= 1 ? 1e20 : a <= 0 ? 0 : Math.max(0, a - .5) ** 2;
      }
      edt(outer, w, h); edt(inner, w, h);
      for (let i = 0; i < w * h; i++) dist[i] = (Math.sqrt(inner[i]) - Math.sqrt(outer[i])) / ratio;
      smooth(dist, w, h, 1);
      const data = new Float32Array(w * h * 2);
      for (let i = 0; i < w * h; i++) { data[i * 2] = dist[i]; data[i * 2 + 1] = px[i * 4 + 3] / 255; }
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.FLOAT, data);
      for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, n, v);
      // The first stem stands exactly on the column's left edge.
      const x = left() - bearing;
      const glyphs = cells.slice(0, MAX_LETTERS).map((cell): Glyph => ({ x: x + cell.start - cell.ink, wide: cell.wide / ratio, from: cell.at / w, to: (cell.at + cell.wide) / w }));
      return { tex, base, tall: h / ratio, glyphs, off: new Float32Array(MAX_LETTERS).fill(1), vel: new Float32Array(MAX_LETTERS), cap, font, width: advance };
    };
    const build = () => {
      em = parseFloat(getComputedStyle(title).fontSize);
      canvas.width = Math.ceil((host.clientWidth + (REACH.left + REACH.right) * em) * ratio); canvas.height = Math.ceil((REACH.above + REACH.below) * em * ratio);
      boxW = canvas.width / ratio; boxH = canvas.height / ratio; hostW = host.clientWidth;
      canvas.style.cssText = `left:${-left()}px;top:${-REACH.above * em}px;width:${boxW}px;height:${boxH}px`;
      // Land on whole device pixels, or the browser softens the letters.
      const r = canvas.getBoundingClientRect(), snap = (n: number) => Math.round(n * ratio) / ratio - n;
      canvas.style.left = `${-left() + snap(r.left)}px`; canvas.style.top = `${-REACH.above * em + snap(r.top + window.scrollY)}px`;
      const old = set;
      set = words.map((text, i) => raster(text, scales[i]));
      old.forEach((w, i) => { set[i].off.set(w.off); gl.deleteTexture(w.tex); });
    };

    let reduce = media.matches, raf = 0, last = 0, time = 4, visible = true, lost = false, ready = false;
    let current = -1, since = 0, intro = reduce ? 1 : 0, lamp = .6, lampGoal = .6;

    const common = (p: ReturnType<typeof compile>) => {
      gl.useProgram(p.program);
      gl.uniform2f(p.u("uBox"), boxW, boxH); gl.uniform2f(p.u("uSpan"), 0, boxW); gl.uniform1f(p.u("uTop"), REACH.above * em);
      gl.uniform1f(p.u("uT"), time); gl.uniform1f(p.u("uEm"), em); gl.uniform1f(p.u("uDepth"), REACH.below * em);
      gl.uniform1f(p.u("uPulse"), reduce ? 0 : Math.exp(-Math.max(0, since - .45) * 1.5) * Math.min(1, since * 2.2));
      gl.uniform1f(p.u("uLight"), document.documentElement.dataset.theme === "light" ? 1 : 0);
    };
    const draw = () => {
      if (lost || !ready) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      common(word);
      gl.uniform1f(word.u("uLamp"), lamp);
      gl.uniform1i(word.u("uWord"), 0);
      for (const w of set) {
        if (w.off.every((off) => off > .995)) continue;
        gl.bindTexture(gl.TEXTURE_2D, w.tex);
        gl.uniform1f(word.u("uCap"), w.cap); gl.uniform1f(word.u("uFont"), w.font);
        gl.uniform1f(word.u("uGlint"), left() - 220 + ((time * .155) % 1) * (w.width + 900));
        w.glyphs.forEach((g, k) => {
          if (w.off[k] > .995) return;
          // Afloat: each letter rides the swell by a pixel or so.
          const bob = reduce ? 0 : (Math.sin(time * 1.25 + k * .75) * .5 + .5) * em * .012;
          gl.uniform4f(word.u("uMap"), g.x, w.base, g.wide, w.tall);
          gl.uniform2f(word.u("uCell"), g.from, g.to);
          gl.uniform2f(word.u("uSpan"), g.x - 14, g.x + g.wide + 14);
          gl.uniform2f(word.u("uRise"), -Math.min(REACH.below * em, w.cap * .62), w.cap * 1.04 + 3);
          gl.uniform1f(word.u("uOff"), w.off[k] * w.cap * 1.06 + bob);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        });
      }
      common(surface);
      gl.uniform2f(surface.u("uRise"), -REACH.below * em, 60);
      gl.uniform1f(surface.u("uLeft"), left()); gl.uniform1f(surface.u("uWide"), boxW - left());
      gl.uniform1f(surface.u("uIntro"), intro); gl.uniform1f(surface.u("uRing"), reduce ? 9 : Math.max(0, since - .5));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const frame = (now: number) => {
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(.5, (now - (last || now)) / 1000);
      last = now;
      if (background?.dataset.motion !== "still") time += dt;
      intro = Math.min(1, intro + dt / 1.2);
      since += dt;
      if (current !== target.current) { current = target.current; since = 0; }
      lamp += (lampGoal - lamp) * (1 - Math.exp(-dt * 3));
      const steps = Math.max(1, Math.ceil(dt / .012)), h = dt / steps;
      set.forEach((w, i) => {
        const on = i === current;
        for (let k = 0; k < w.glyphs.length; k++) {
          const go = since > (on ? .42 + k * .06 : k * .028);
          if (!go) continue;
          const goal = on ? 0 : 1.04;
          for (let s = 0; s < steps; s++) {
            w.vel[k] += ((goal - w.off[k]) * (on ? 58 : 46) - w.vel[k] * (on ? 12.2 : 11)) * h;
            w.off[k] += w.vel[k] * h;
          }
          if (!on && w.off[k] > 1) { w.off[k] = 1; w.vel[k] = 0; }
        }
      });
      draw();
    };
    const start = () => { if (!raf && !reduce && ready) { last = 0; raf = requestAnimationFrame(frame); } };
    const still = () => {
      if (!reduce) return;
      current = target.current; intro = 1; since = 9;
      set.forEach((w, i) => { w.off.fill(i === current ? 0 : 1); w.vel.fill(0); });
      draw();
    };

    const family = getComputedStyle(title.querySelector(".hero-noun")!).fontFamily;
    document.fonts.load(`800 64px ${family}`).catch(() => []).then(() => {
      if (disposed || failed || gl.isContextLost()) return;
      build();
      ready = true;
      title.dataset.lit = "";
      if (reduce) still(); else start();
    });

    let sizeTimer = 0;
    const ro = new ResizeObserver(() => {
      if (!ready) return;
      window.clearTimeout(sizeTimer);
      sizeTimer = window.setTimeout(() => {
        const next = parseFloat(getComputedStyle(title).fontSize);
        if (Math.abs(next - em) > .2 || Math.abs(host.clientWidth - hostW) > 1) { build(); if (reduce) still(); else draw(); }
      }, 120);
    });
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    io.observe(canvas);
    const poll = new MutationObserver(still);
    poll.observe(canvas, { attributes: true, attributeFilter: ["data-stage"] });
    const theme = new MutationObserver(() => { if (reduce) draw(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // The lamp leans toward the cursor.
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") lampGoal = 1 - 2 * Math.min(1, e.clientX / window.innerWidth); };
    const onVisibility = () => { if (!document.hidden) start(); };
    const onMotion = () => { reduce = media.matches; cancelAnimationFrame(raf); raf = 0; if (reduce) still(); else start(); };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; delete title.dataset.lit; };
    const onRestored = () => { init(); set = []; build(); lost = false; title.dataset.lit = ""; if (reduce) still(); else { current = -1; start(); } };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", onMotion);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf); window.clearTimeout(sizeTimer);
      ro.disconnect(); io.disconnect(); poll.disconnect(); theme.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotion);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      set.forEach((w) => gl.deleteTexture(w.tex));
      gl.deleteProgram(word.program); gl.deleteProgram(surface.program);
      delete title.dataset.lit;
    };
    // The words are fixed content; `key` covers the case where they are edited.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <canvas ref={canvasRef} className="water-word" data-stage={stage} aria-hidden="true" />;
}
