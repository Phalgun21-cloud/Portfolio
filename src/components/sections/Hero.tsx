"use client";

import { motion } from "framer-motion";
import { MotionButton } from "@/components/ui/button";
import { MotionBadge } from "@/components/ui/badge";

export default function Hero() {
  const scrollToProjects = () => {
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="hero" className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-4xl flex flex-col items-center text-center z-10 pt-20">
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1], delay: 0.2 }}
        >
          <MotionBadge variant="outline" className="mb-8 px-4 py-1.5 text-sm interactive backdrop-blur-md bg-white/5 border-white/10 hover:bg-white/10 text-foreground transition-all">
            Available for new opportunities
          </MotionBadge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1], delay: 0.3 }}
          className="text-5xl md:text-7xl lg:text-8xl font-medium font-heading tracking-tight mb-6 text-foreground leading-[1.1]"
        >
          Crafting calm & <br />
          <span className="text-muted-foreground">lively experiences.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1], delay: 0.4 }}
          className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl font-sans"
        >
          I'm a full-stack developer focused on building highly refined, 
          accessible, and human-centered digital products.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1], delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center gap-6"
        >
          <MotionButton size="lg" onClick={scrollToProjects} className="rounded-full px-8 interactive backdrop-blur-md bg-white/10 hover:bg-white/20 border border-white/20 text-foreground transition-all">
            View My Work
          </MotionButton>
          
          <MotionButton variant="ghost" size="lg" className="rounded-full px-8 interactive backdrop-blur-md bg-transparent hover:bg-white/10 border border-transparent hover:border-white/10 text-foreground transition-all" onClick={() => document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" })}>
            Contact Me
          </MotionButton>
        </motion.div>
      </div>
    </section>
  );
}
