"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/* Page-wide motion services, mounted once:
   · inertial wheel scrolling (native on touch; off for reduced motion), which
     also keeps the river and the content on the same frame;
   · a fallback that drives section transitions where the browser has no
     scroll-driven CSS animations. */

let lenis: Lenis | null = null;

/** Freeze or release page scrolling (menus, dialogs). Each caller holds its
    own lock, and the page scrolls again only once every lock is released, so
    one overlay closing can never free (or freeze) the page under another. */
const holds = new Set<string>();
export const holdScroll = (hold: boolean, who = "page", lockNative = false) => {
  holds.delete(who); holds.delete(`${who}:native`);
  if (hold) holds.add(lockNative ? `${who}:native` : who);
  if (holds.size) lenis?.stop(); else lenis?.start();
  document.documentElement.style.overflow = [...holds].some((h) => h.endsWith(":native")) ? "hidden" : "";
};

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { force: true });
  else el.scrollIntoView({ block: "start" });
}

export function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      lenis?.destroy(); lenis = null;
      if (!media.matches) lenis = new Lenis({
        lerp: .12, autoRaf: true, anchors: true, stopInertiaOnNavigate: true,
        // A long message scrolls inside its own field.
        prevent: (node) => node.tagName === "TEXTAREA" && node.scrollHeight > node.clientHeight + 1,
      });
      if (holds.size) lenis?.stop();
    };
    apply();
    media.addEventListener("change", apply);
    return () => { media.removeEventListener("change", apply); lenis?.destroy(); lenis = null; };
  }, []);

  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
    const io = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        (target as HTMLElement).dataset.state = isIntersecting ? "in" : boundingClientRect.top > 0 ? "below" : "above";
      }
    }, { rootMargin: "-12% 0px -10% 0px" });
    document.querySelectorAll("[data-flow]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
