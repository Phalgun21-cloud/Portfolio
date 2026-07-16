"use client";

import { motion } from "framer-motion";
import { MotionButton } from "@/components/ui/button";
import FloatingCard from "@/components/ui/FloatingCard";

export default function Contact() {
  return (
    <section id="contact" className="py-40 relative">
      <div className="container mx-auto px-6 max-w-4xl text-center relative z-10">
        <FloatingCard delay={0.2} offset={25} className="p-16 md:p-24 rounded-[3rem] relative overflow-hidden flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3, ease: [0.25, 1, 0.5, 1] }}
          >
            <h2 className="text-sm font-medium font-sans text-soft-blue uppercase tracking-widest mb-6">
              What's Next?
            </h2>
            <h3 className="text-4xl md:text-6xl font-medium font-heading mb-8 text-foreground">
              Get In Touch
            </h3>
            
            <p className="text-lg text-muted-foreground mb-12 leading-relaxed max-w-2xl mx-auto font-sans">
              Although I'm not currently looking for any new opportunities, my inbox is always open. 
              Whether you have a question or just want to say hi, I'll try my best to get back to you!
            </p>

            <MotionButton 
              size="lg" 
              className="px-10 py-6 text-lg font-medium rounded-full interactive"
              onClick={() => window.location.href = "mailto:hello@example.com"}
            >
              Say Hello
            </MotionButton>
          </motion.div>
        </FloatingCard>
      </div>

      <div className="mt-32 text-center text-sm text-muted-foreground font-sans opacity-60">
        <p>Built with Next.js, Tailwind CSS, & Framer Motion</p>
        <p className="mt-2">© {new Date().getFullYear()} Designed & Built carefully.</p>
      </div>
    </section>
  );
}
