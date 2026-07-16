"use client";

import { motion } from "framer-motion";
import FloatingCard from "@/components/ui/FloatingCard";

export default function About() {
  return (
    <section id="about" className="py-32 relative">
      <div className="container mx-auto px-6 max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }}
          className="mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-medium font-heading text-foreground mb-4">About Me.</h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <FloatingCard delay={0.2} offset={20}>
              <div className="p-8 md:p-10">
                <p className="text-lg text-muted-foreground leading-relaxed mb-6 font-sans">
                  Hello! I'm a passionate full-stack developer who enjoys building things that live on the internet. My interest in web development started back in the day when I decided to try editing custom Tumblr themes — turns out hacking together HTML & CSS taught me a lot about logic and structure!
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed font-sans">
                  Fast-forward to today, and I've had the privilege of working at an advertising agency, a start-up, a huge corporation, and a student-led design studio. My main focus these days is building highly interactive, accessible products that provide a calm and seamless user experience.
                </p>
              </div>
            </FloatingCard>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <FloatingCard delay={0.4} offset={30} className="w-full max-w-sm aspect-square p-4 rounded-[2rem]">
              <div className="w-full h-full rounded-3xl bg-muted/30 flex items-center justify-center text-muted-foreground relative overflow-hidden">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
                  className="w-32 h-32 rounded-full bg-soft-blue/10 flex items-center justify-center blur-2xl absolute"
                />
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="w-20 h-20 text-soft-blue/70 relative z-10 drop-shadow-sm">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
            </FloatingCard>
          </div>
        </div>
      </div>
    </section>
  );
}
