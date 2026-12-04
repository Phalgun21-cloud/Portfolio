"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { goTo } from "./SmoothScroll";

/* Local time where I am, ticking each minute. Rendered on the client only, so
   server and browser always agree on first paint. */
const everyMinute = (cb: () => void) => { const t = window.setInterval(cb, 15000); return () => window.clearInterval(t); };
const timeNow = () => new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date());
export function FooterClock() {
  const time = useSyncExternalStore(everyMinute, timeNow, () => null);
  return <p className="ft-clock"><span>{time ?? "--:--"}</span> local time (IST)</p>;
}

/* Back to top: an orb whose ring fills with how far down the page you are.
   The ring is a CSS variable set straight on the element, so scrolling never
   re-renders anything. */
export function FooterTop() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", (max > 0 ? window.scrollY / max : 0).toFixed(3));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); };
  }, []);
  return (
    <button ref={ref} type="button" className="ft-top" onClick={() => goTo("home")} aria-label="Back to top">
      <span className="ft-top-label">Back to top</span>
      <span className="ft-orb" aria-hidden="true"><ArrowUp /></span>
    </button>
  );
}
