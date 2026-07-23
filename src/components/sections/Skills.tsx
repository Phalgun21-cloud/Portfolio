"use client";

import { motion } from "framer-motion";
import StaggeredGrid, { BentoItem } from "@/components/ui/StaggeredGrid";
import { FaLaptopCode, FaServer, FaTools } from "react-icons/fa";

const techStack = [
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind",
  "NodeJs",
  "Python",
  "Django",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "AWS",
  "Vercel",
  "HTML5",
  "CSS3",
  "Figma",
  "Git"
];

const bentoItems: BentoItem[] = [
  {
    id: 1,
    title: "Frontend",
    subtitle: "Client-side",
    description: "Building responsive, accessible, and performant user interfaces with modern React ecosystems.",
    icon: <FaLaptopCode className="w-6 h-6" />,
    content: (
      <div className="flex flex-wrap gap-2 mt-2">
        {["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"].map(skill => (
          <span key={skill} className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-zinc-300">
            {skill}
          </span>
        ))}
      </div>
    )
  },
  {
    id: 2,
    title: "Backend",
    subtitle: "Server-side",
    description: "Designing scalable APIs, managing databases, and building robust server architectures.",
    icon: <FaServer className="w-6 h-6" />,
    content: (
      <div className="flex flex-wrap gap-2 mt-2">
        {["Node.js", "Python", "Django", "PostgreSQL", "MongoDB", "Redis"].map(skill => (
          <span key={skill} className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-zinc-300">
            {skill}
          </span>
        ))}
      </div>
    )
  },
  {
    id: 3,
    title: "DevOps",
    subtitle: "Infrastructure",
    description: "Deploying applications, managing cloud infrastructure, and setting up CI/CD pipelines.",
    icon: <FaTools className="w-6 h-6" />,
    content: (
      <div className="flex flex-wrap gap-2 mt-2">
        {["Docker", "AWS", "Vercel", "Git", "Linux", "CI/CD"].map(skill => (
          <span key={skill} className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-zinc-300">
            {skill}
          </span>
        ))}
      </div>
    )
  }
];

export default function Skills() {
  return (
    <section id="skills" className="min-h-screen flex flex-col justify-center items-center pt-28 pb-12 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[800px] h-[80vw] max-h-[800px] bg-soft-blue/10 rounded-full blur-[100px] md:blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] max-w-[400px] h-[40vw] max-h-[400px] bg-cyan-400/10 rounded-full blur-[80px] md:blur-[100px] pointer-events-none mix-blend-screen" />
      
      <div className="container mx-auto w-full max-w-full relative z-10 px-0">
        <StaggeredGrid 
          images={techStack} 
          bentoItems={bentoItems} 
          centerText="TECHNICAL ARSENAL" 
          showFooter={false}
        />
      </div>
    </section>
  );
}
