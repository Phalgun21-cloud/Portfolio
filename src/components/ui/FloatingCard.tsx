"use client";

import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, ReactNode, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface FloatingCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  offset?: number;
}

export default function FloatingCard({ children, className, delay = 0, offset = 15 }: FloatingCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
  }, []);

  // Parallax against scroll
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  
  const rawY = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const smoothY = useSpring(rawY, { stiffness: 50, damping: 15, mass: 0.1 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 1, delay, ease: [0.25, 1, 0.5, 1] }} // Ultra smooth easeOut
      style={{ y: prefersReducedMotion ? 0 : smoothY }}
      className="relative group"
    >
      <motion.div
        animate={prefersReducedMotion ? {} : {
          y: [0, -8, 0],
        }}
        transition={{
          duration: 6 + (delay * 2), // Offset animation timings based on delay
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={cn("floating-panel transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_12px_40px_rgb(0,0,0,0.18)]", className)}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
