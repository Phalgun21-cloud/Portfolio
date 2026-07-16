"use client";

import { useEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

export default function GsapProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, useGSAP);
    
    // Setup reduced motion preference context for GSAP
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => {
      // Disable all scroll triggers or set duration to 0
      gsap.config({
        autoSleep: 60,
        force3D: true,
      });
      ScrollTrigger.config({
        ignoreMobileResize: true
      });
    });

    return () => mm.revert();
  }, []);

  return <>{children}</>;
}
