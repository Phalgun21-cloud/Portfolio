"use client";

import { MotionConfig, motion } from "motion/react";
import { useSyncExternalStore, type PointerEvent, type ReactNode } from "react";

/* Shared motion language for every section: one easing, one reveal, one
   masked headline. Reduced motion keeps the fades and drops all movement. */

export const EASE = [.16, 1, .3, 1] as const;

export type Flow = "up" | "left" | "right" | "rise" | "head" | "soft";

/* A block that flows in as it enters the screen and out as it leaves, in both
   scroll directions. Scroll-driven CSS (see flow.css), so it costs no script. */
export function Reveal({ children, className, flow = "up" }: { children: ReactNode; className?: string; flow?: Flow }) {
  return <div className={className} data-flow={flow}>{children}</div>;
}

const group = { hidden: {}, shown: { transition: { staggerChildren: .055, delayChildren: .08 } } };
/* Whole transform strings (not x/y shorthands) so motion hands these to the
   browser as native animations that run on the compositor, off the main thread. */
const word = { hidden: { transform: "translateY(112%)" }, shown: { transform: "translateY(0%)", transition: { duration: .95, ease: EASE } } };

/* Words rise out of a mask; the last line carries the accent colour.
   Must sit inside a motion parent that switches "hidden" → "shown". */
export function MaskedLines({ lines, accentLast = true }: { lines: readonly string[]; accentLast?: boolean }) {
  return lines.map((text, i) => (
    <span key={text} className={`ml-line ${accentLast && lines.length > 1 && i === lines.length - 1 ? "is-accent" : ""}`} aria-hidden="true">
      {text.split(" ").map((w, k) => (
        <span className="ml-mask" key={`${w}-${k}`}><motion.span className="ml-word" variants={word}>{w}</motion.span></span>
      ))}
    </span>
  ));
}

/* Margin note: a short handwritten aside with a drawn arrow, the signature of
   the page. The words are written in left to right, then the arrow is drawn.
   Decorative only (screen readers skip it). */
const noteText = { hidden: { clipPath: "inset(-20% 100% -20% 0)" }, shown: { clipPath: "inset(-20% 0% -20% 0)", transition: { duration: .9, delay: 1.05, ease: [.45, 0, .3, 1] as const } } };
const noteLine = { hidden: { pathLength: 0 }, shown: { pathLength: 1, transition: { duration: .55, delay: .6, ease: EASE } } };
export function MarginNote({ text }: { text: string }) {
  return (
    <span className="mnote" aria-hidden="true">
      <svg className="mnote-arrow" viewBox="0 0 44 26" fill="none">
        <motion.path variants={noteLine} d="M41 5C34 17 20 21 6 15" />
        <motion.path variants={noteLine} d="M13 8.5 5.5 15 14 19.5" />
      </svg>
      <motion.span className="mnote-text" variants={noteText}>{text}</motion.span>
    </span>
  );
}

/* Section opener: numbered kicker with a drawn rule, masked headline, lead.
   `pinned` headings sit in a sticky column, so they skip the scroll exit. */
export function SectionHeading({ index, kicker, lines, lead, id, pinned, note }: { index: string; kicker: string; lines: readonly string[]; lead?: string; id?: string; pinned?: boolean; note?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.header className={`sh ${pinned ? "is-pinned" : ""}`} data-flow={pinned ? undefined : "head"} initial="hidden" whileInView="shown" viewport={{ margin: "0px 0px -12% 0px" }} variants={group}>
        <div>
          <motion.p className="sh-kicker" variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: .6 } } }}>
            <b>{index}</b>
            <motion.i aria-hidden="true" variants={{ hidden: { transform: "scaleX(0)" }, shown: { transform: "scaleX(1)", transition: { duration: .9, ease: EASE } } }} />
            {kicker}
            {note && <MarginNote text={note} />}
          </motion.p>
          <h2 className="sh-title" id={id} aria-label={lines.join(" ")}><MaskedLines lines={lines} /></h2>
        </div>
        {lead && (
          <motion.p className="sh-lead" variants={{ hidden: { opacity: 0, transform: "translateY(16px)" }, shown: { opacity: 1, transform: "translateY(0px)", transition: { duration: .8, delay: .25, ease: EASE } } }}>{lead}</motion.p>
        )}
      </motion.header>
    </MotionConfig>
  );
}

/* Pointer position for the light that follows the cursor on glass (CSS gates it). */
export function trackLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget, b = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - b.left}px`);
  el.style.setProperty("--my", `${event.clientY - b.top}px`);
}

/* Reduced motion, without a hydration mismatch: the first render always agrees
   with the server, then the visitor's setting applies. */
const calmQuery = "(prefers-reduced-motion: reduce)";
const watchCalm = (cb: () => void) => { const m = window.matchMedia(calmQuery); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
export const useCalm = () => useSyncExternalStore(watchCalm, () => window.matchMedia(calmQuery).matches, () => false);
