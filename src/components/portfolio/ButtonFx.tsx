"use client";

import { useEffect } from "react";

/* One set of listeners for every button on the page:
   · where the cursor entered or left, so fills grow from that exact point;
   · a light magnetic pull on [data-magnetic];
   · a ring that spreads from primary buttons when clicked.
   Mouse only; no pull or ring for reduced motion. */
export const FILLS = ".chip, .nx-icon, .nx-cmd, .background-motion-toggle, .hero-stages button, .pj-rail button";

export function ButtonFx() {
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pulled: HTMLElement | null = null, restX = 0, restY = 0;

    const mark = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>(FILLS);
      const other = event.relatedTarget;
      if (!el || (other instanceof Node && el.contains(other))) return;
      const b = el.getBoundingClientRect();
      el.style.setProperty("--bx", `${event.clientX - b.left}px`);
      el.style.setProperty("--by", `${event.clientY - b.top}px`);
    };
    const release = () => { if (pulled) { pulled.style.translate = ""; pulled = null; } };
    const pull = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || calm.matches) return;
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-magnetic]") : null;
      if (el !== pulled) release();
      if (!el) return;
      if (el !== pulled) {
        // Measured once, at rest, so the pull never feeds on itself.
        const b = el.getBoundingClientRect();
        pulled = el; restX = b.left + b.width / 2; restY = b.top + b.height / 2;
      }
      const dx = event.clientX - restX, dy = event.clientY - restY;
      el.style.translate = `${(dx * .16).toFixed(1)}px ${(dy * .26).toFixed(1)}px`;
    };
    const ring = (event: MouseEvent) => {
      if (calm.matches || event.detail === 0 || !(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>(".btn-primary, .nx-cta, .button-primary");
      el?.animate([{ outline: "2px solid color-mix(in srgb, var(--accent) 80%, transparent)", outlineOffset: "0px" }, { outline: "2px solid transparent", outlineOffset: "16px" }], { duration: 620, easing: "cubic-bezier(.16, 1, .3, 1)" });
    };

    document.addEventListener("pointerover", mark);
    document.addEventListener("pointerout", mark);
    document.addEventListener("pointermove", pull, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    window.addEventListener("scroll", release, { passive: true });
    document.addEventListener("click", ring);
    return () => {
      release();
      document.removeEventListener("pointerover", mark);
      document.removeEventListener("pointerout", mark);
      document.removeEventListener("pointermove", pull);
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("scroll", release);
      document.removeEventListener("click", ring);
    };
  }, []);
  return null;
}
