"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import FloatingCard from "@/components/ui/FloatingCard";

const projects = [
  {
    title: "E-Commerce Platform",
    description: "A full-stack e-commerce solution built with Next.js, Node.js, and Stripe. Features include user authentication, inventory management, and secure checkout.",
    tech: ["Next.js", "TypeScript", "Tailwind"],
    github: "#",
    link: "#",
  },
  {
    title: "Task Management App",
    description: "A drag-and-drop task management tool inspired by Trello. Uses WebSockets for real-time updates across multiple clients.",
    tech: ["React", "Node.js", "Socket.io"],
    github: "#",
    link: "#",
  },
  {
    title: "AI Writing Assistant",
    description: "An AI-powered application that helps users generate better content. Integrates with OpenAI API for natural language processing.",
    tech: ["Next.js", "OpenAI API", "Vercel SDK"],
    github: "#",
    link: "#",
  },
  {
    title: "Financial Dashboard",
    description: "A comprehensive dashboard for tracking expenses and investments with interactive charts and data visualization.",
    tech: ["React", "D3.js", "Express"],
    github: "#",
    link: "#",
  },
];

export default function Projects() {
  return (
    <section id="projects" className="py-32 relative">
      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }}
          className="mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-medium font-heading text-foreground mb-4">Selected Work.</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <FloatingCard key={index} delay={index * 0.15} offset={index % 2 === 0 ? 20 : 40} className="h-full p-8 md:p-10 flex flex-col interactive group cursor-none">
              <div className="flex justify-between items-start mb-6">
                <div className="text-soft-blue opacity-80 group-hover:opacity-100 transition-opacity">
                  <svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                </div>
                <div className="flex gap-4">
                  <a href={project.github} className="text-muted-foreground hover:text-foreground transition-colors p-2" target="_blank" rel="noreferrer">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
                  </a>
                  <a href={project.link} className="text-muted-foreground hover:text-foreground transition-colors p-2" target="_blank" rel="noreferrer">
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
              </div>

              <h3 className="text-2xl font-medium font-heading mb-3 text-foreground group-hover:text-soft-blue transition-colors">{project.title}</h3>
              <p className="text-muted-foreground mb-8 flex-grow font-sans leading-relaxed text-sm">{project.description}</p>
              
              <ul className="flex flex-wrap gap-2 mt-auto">
                {project.tech.map((tech, i) => (
                  <li key={i} className="text-xs font-medium text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
                    {tech}
                  </li>
                ))}
              </ul>
            </FloatingCard>
          ))}
        </div>
      </div>
    </section>
  );
}
