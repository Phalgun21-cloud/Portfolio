"use client";

import { motion } from "framer-motion";
import { Briefcase, Code, Terminal, Globe } from "lucide-react";
import FloatingCard from "@/components/ui/FloatingCard";

export default function About() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] }
    },
  };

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

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-6"
        >
          {/* Card 1: Introduction */}
          <motion.div variants={itemVariants} className="md:col-span-4 lg:col-span-4">
            <div className="h-full w-full p-8 md:p-10 rounded-[2rem] bg-muted/20 backdrop-blur-md border border-white/5 hover:bg-muted/30 transition-all duration-500 ease-out group hover:-translate-y-2 hover:shadow-[0_12px_40px_rgb(0,0,0,0.18)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-soft-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <h3 className="text-2xl font-medium text-foreground mb-4 font-heading group-hover:text-soft-blue transition-colors">Who I Am</h3>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6 font-sans">
                  Hello! I'm a passionate full-stack developer who enjoys building things that live on the internet. My interest in web development started back in the day when I decided to try editing custom Tumblr themes — turns out hacking together HTML & CSS taught me a lot about logic and structure!
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed font-sans">
                  Fast-forward to today, and I've had the privilege of working at an advertising agency, a start-up, a huge corporation, and a student-led design studio. 
                </p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Visual / Avatar */}
          <motion.div variants={itemVariants} className="md:col-span-4 lg:col-span-2 flex items-stretch">
            <div className="h-full w-full p-8 rounded-[2rem] bg-muted/20 backdrop-blur-md border border-white/5 hover:bg-muted/30 transition-all duration-500 ease-out flex flex-col items-center justify-center relative overflow-hidden group hover:-translate-y-2 hover:shadow-[0_12px_40px_rgb(0,0,0,0.18)]">
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.6, 0.3] 
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="w-48 h-48 rounded-full bg-soft-blue/20 flex items-center justify-center blur-3xl absolute group-hover:bg-soft-blue/30 transition-colors duration-500"
              />
              <div className="relative z-10 w-32 h-32 rounded-full border-2 border-white/10 flex items-center justify-center bg-black/20 backdrop-blur-sm group-hover:border-soft-blue/50 transition-colors duration-500">
                <Terminal className="w-12 h-12 text-muted-foreground group-hover:text-soft-blue transition-colors duration-500" />
              </div>
              <div className="mt-6 text-center relative z-10">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-sm font-medium border border-green-500/20">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  Available for work
                </span>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Experience */}
          <motion.div variants={itemVariants} className="md:col-span-2 lg:col-span-3">
            <div className="h-full w-full p-8 rounded-[2rem] bg-muted/20 backdrop-blur-md border border-white/5 hover:bg-muted/30 transition-all duration-500 ease-out group hover:-translate-y-2 hover:shadow-[0_12px_40px_rgb(0,0,0,0.18)] relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-bl from-soft-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
               <div className="relative z-10">
                <h3 className="text-2xl font-medium text-foreground mb-6 font-heading flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/5 text-soft-blue">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  Experience
                </h3>
                <ul className="space-y-4">
                  {[
                    { title: "Software Engineer", company: "Corporation", time: "2023 - Present" },
                    { title: "Full-Stack Dev", company: "Start-up", time: "2021 - 2023" },
                    { title: "Frontend Intern", company: "Ad Agency", time: "2020 - 2021" },
                  ].map((exp, i) => (
                    <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0 group/item">
                      <div>
                        <h4 className="text-foreground font-medium group-hover/item:text-soft-blue transition-colors">{exp.title}</h4>
                        <p className="text-muted-foreground text-sm">{exp.company}</p>
                      </div>
                      <span className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded-md mt-2 sm:mt-0">{exp.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Philosophy */}
          <motion.div variants={itemVariants} className="md:col-span-2 lg:col-span-3">
             <div className="h-full w-full p-8 rounded-[2rem] bg-muted/20 backdrop-blur-md border border-white/5 hover:bg-muted/30 transition-all duration-500 ease-out relative overflow-hidden group hover:-translate-y-2 hover:shadow-[0_12px_40px_rgb(0,0,0,0.18)] flex flex-col justify-center">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity duration-500 transform group-hover:scale-110">
                <Globe className="w-40 h-40 text-foreground" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-tr from-soft-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <h3 className="text-2xl font-medium text-foreground mb-4 font-heading flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/5 text-soft-blue">
                    <Code className="w-5 h-5" />
                  </div>
                  Philosophy
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed font-sans">
                  My main focus these days is building highly interactive, accessible products that provide a calm and seamless user experience. I believe in blending clean aesthetics with robust engineering to create digital spaces that feel alive.
                </p>
              </div>
            </div>
          </motion.div>
          
        </motion.div>
      </div>
    </section>
  );
}
