"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/* The brand: a "P" monogram inside a small glass orb, with a spark of light
   forever running round the letter. The orb turns to face the cursor wherever
   it is on the page. Beside it, the time where I am, in Pune, with a ticking
   colon; pointing swaps it for a hello (or, once scrolled, the way home). */

const subscribe = (tick: () => void) => { const id = window.setInterval(tick, 15000); return () => window.clearInterval(id); };
const now = () => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date()).replace(/\s?(am|pm)/i, (_, m: string) => ` ${m.toUpperCase()}`);
const useClock = () => useSyncExternalStore(subscribe, now, () => null);

export function BrandMark() {
  const orb = useRef<HTMLSpanElement>(null);
  const time = useClock();
  const [hh, rest] = time ? time.split(":") : ["--", "-- "];

  // Face the cursor: a gentle 3D turn toward it, strongest when it is near.
  useEffect(() => {
    const el = orb.current;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (!el || media.matches) return;
    let raf = 0;
    const look = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const reach = Math.min(1, 520 / (Math.hypot(dx, dy) + 160));
        const rx = Math.max(-1, Math.min(1, dx / 240)), ry = Math.max(-1, Math.min(1, dy / 240));
        el.style.setProperty("--ry", `${(rx * 26 * reach).toFixed(1)}deg`);
        el.style.setProperty("--rx", `${(-ry * 26 * reach).toFixed(1)}deg`);
        el.style.setProperty("--hx", `${(50 - rx * 22).toFixed(1)}%`);
        el.style.setProperty("--hy", `${(38 - ry * 18).toFixed(1)}%`);
      });
    };
    const rest = (e: PointerEvent) => { if (!e.relatedTarget) { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); } };
    window.addEventListener("pointermove", look, { passive: true });
    document.addEventListener("pointerout", rest);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", look); document.removeEventListener("pointerout", rest); };
  }, []);

  return (
    <span className="lm" aria-hidden="true">
      <span className="lm-orb" ref={orb}>
        <svg viewBox="0 0 36 36" fill="none">
          <path className="lm-base" pathLength={1} d="M13.5 27.5V8.5h6.25a5.75 5.75 0 0 1 0 11.5H13.5" />
          <path className="lm-run" pathLength={1} d="M13.5 27.5V8.5h6.25a5.75 5.75 0 0 1 0 11.5H13.5" />
        </svg>
      </span>
      <span className="lm-text">
        <small>Pune, IN</small>
        <span className="lm-swap">
          <span className="lm-time">{hh}<i>:</i>{rest}</span>
          <span className="lm-hi"><b>hello there</b><b>back to top ↑</b></span>
        </span>
      </span>
    </span>
  );
}
