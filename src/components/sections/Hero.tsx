"use client";

import { motion } from "framer-motion";
import { MotionButton } from "@/components/ui/button";
import { MotionBadge } from "@/components/ui/badge";
import SocialFlipButton from "@/components/ui/SocialFlipButton";
import InteractiveParticles from "@/components/ui/InteractiveParticles";
import WaveGridBackground from "@/components/ui/WaveGridBackground";
import { useEffect, useState } from "react";

export default function Hero() {
  const [textSrc, setTextSrc] = useState<string | null>(null);

  useEffect(() => {
    // Generate text image for the particles
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = 1200;
    canvas.height = 400;
    
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 90px sans-serif";
    
    ctx.fillText("Crafting calm &", canvas.width / 2, canvas.height / 2 - 50);
    ctx.fillStyle = "#A0A0A0";
    ctx.fillText("lively experiences.", canvas.width / 2, canvas.height / 2 + 60);
    
    setTextSrc(canvas.toDataURL("image/png"));
  }, []);

  const scrollToProjects = () => {
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="hero" className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <WaveGridBackground 
          colorBackground="#2C2C2A"
          colorBase="#3A3A3A"
          colorHigh="#0ea5e9"
          waveSpeed={4.5}
          waveWidth={2.0}
          waveFrequency={0.5}
          waveAmplitude={0.25}
          waveJitter={0.02}
        />
      </div>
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

        <h1 className="sr-only">Crafting calm & lively experiences.</h1>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1], delay: 0.3 }}
          className="w-[120vw] max-w-[1200px] h-[300px] sm:h-[350px] md:h-[400px] mb-2 -mt-4 relative cursor-crosshair flex items-center justify-center"
        >
          {textSrc && (
            <InteractiveParticles 
              src={textSrc}
              allowUpload={false}
              background="transparent"
              color="#EAEAEA"
              size={1.5}
              randomness={1.5}
              touchRadius={0.2}
              className="w-full h-full"
            />
          )}
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1], delay: 0.4 }}
          className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl font-sans -mt-12 z-20 relative"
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
          
          <SocialFlipButton />
        </motion.div>
      </div>
    </section>
  );
}
