"use client";

import type React from "react";
import { MotionConfig, motion } from "motion/react";
import { EASE } from "./motion-kit";

const letter = { hidden: { transform: "translateY(105%)" }, shown: { transform: "translateY(0%)", transition: { duration: 1.1, ease: EASE } } };

/* Closing signature: the name in the display serif, rising letter by letter.
   Decorative; the name is also in the footer row. */
export function FooterMark({ name }: { name: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="ft-mark" style={{ "--n": name.length } as React.CSSProperties} aria-hidden="true" initial="hidden" whileInView="shown" viewport={{ amount: .3 }} variants={{ hidden: {}, shown: { transition: { staggerChildren: .035 } } }}>
        {[...name].map((c, i) => <span key={i}><motion.b variants={letter}>{c === " " ? " " : c}</motion.b></span>)}
      </motion.div>
    </MotionConfig>
  );
}
