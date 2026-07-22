"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function HeroBackground() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [mounted, setMounted] = useState(false);
  
  // Define particle structure
  interface Particle {
    id: number;
    size: number;
    top: number;
    left: number;
    duration: number;
    delay: number;
    xMove: number;
    yMove: number;
  }
  
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    setMounted(true);
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });

    // Generate MORE and FASTER random particles
    const generatedParticles = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      size: Math.random() * 4 + 2,
      top: Math.random() * 100,
      left: Math.random() * 100,
      duration: Math.random() * 8 + 5, // Faster duration
      delay: Math.random() * 3,
      xMove: (Math.random() - 0.5) * 200, // Move wider
      yMove: Math.random() * -200 - 50, // Move higher
    }));
    setParticles(generatedParticles);

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const xOffset = windowSize.width ? (mousePosition.x - windowSize.width / 2) * -0.05 : 0;
  const yOffset = windowSize.height ? (mousePosition.y - windowSize.height / 2) * -0.05 : 0;

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-background">
      
      {/* Noise Texture */}
      <div 
        className="absolute inset-0 opacity-[0.05] mix-blend-screen z-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Continuously Scrolling Tech Grid */}
      <motion.div 
        animate={{ 
          backgroundPosition: ["0px 0px", "64px 64px"],
        }}
        transition={{ 
          repeat: Infinity,
          ease: "linear",
          duration: 15
        }}
        className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,#000_40%,transparent_100%)] z-0" 
      />

      {/* Floating Particles (Active Movement) */}
      {mounted && (
        <div className="absolute inset-0 z-0">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute bg-white/20 rounded-full"
              style={{
                width: p.size,
                height: p.size,
                top: `${p.top}%`,
                left: `${p.left}%`,
              }}
              animate={{
                y: [0, p.yMove],
                x: [0, p.xMove],
                opacity: [0, 0.4, 0],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                ease: "linear",
                delay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Continuously Morphing and Drifting Aurora Glows */}
      <motion.div
        animate={{
          x: xOffset,
          y: yOffset,
        }}
        transition={{ type: "spring", stiffness: 40, damping: 20 }}
        className="absolute inset-0 z-0"
      >
        <motion.div 
          animate={{ 
            scale: [1, 1.4, 1], 
            rotate: [0, 180, 360],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-[40%] bg-[#A8C7FA]/20 blur-[80px]" 
        />
        
        <motion.div 
          animate={{ 
            scale: [1, 1.5, 1], 
            rotate: [360, 180, 0],
            opacity: [0.1, 0.2, 0.1],
            x: [0, -50, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-[30%] bg-[#D0C4DF]/20 blur-[80px]" 
        />
        
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            x: [0, 100, 0],
            y: [0, -100, 0],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[30%] right-[10%] w-[35vw] h-[35vw] rounded-full bg-[#B4C8B5]/15 blur-[70px]" 
        />
        
        {/* Core center glow */}
        <motion.div 
          animate={{ opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] left-[30%] w-[30vw] h-[30vw] rounded-full bg-[#A8C7FA]/10 blur-[100px]" 
        />
      </motion.div>
    </div>
  );
}
