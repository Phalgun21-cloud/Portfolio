"use client";

import { motion } from "framer-motion";
import FloatingCard from "@/components/ui/FloatingCard";
import { MotionBadge } from "@/components/ui/badge";

const skillCategories = [
  {
    title: "Frontend",
    skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "Framer Motion"],
    className: "md:col-span-2 md:row-span-2",
  },
  {
    title: "Backend",
    skills: ["Node.js", "Express", "Python", "Django", "PostgreSQL", "MongoDB", "Redis", "REST APIs"],
    className: "md:col-span-1 md:row-span-3",
  },
  {
    title: "DevOps",
    skills: ["Git", "Docker", "AWS", "Vercel", "Linux", "CI/CD"],
    className: "md:col-span-2 md:row-span-1",
  },
];

export default function Skills() {
  return (
    <section id="skills" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }}
          className="mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-medium font-heading text-foreground mb-4">
            Technical Arsenal.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-3 gap-6 auto-rows-fr">
          {skillCategories.map((category, index) => (
            <FloatingCard
              key={index}
              delay={index * 0.15}
              offset={15}
              className={`p-8 rounded-3xl flex flex-col justify-center ${category.className}`}
            >
              <h3 className="text-xl font-medium font-heading mb-6 text-foreground opacity-80">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill, i) => (
                  <MotionBadge
                    key={i}
                    variant="outline"
                    className="font-sans text-sm font-normal py-1.5 px-4"
                  >
                    {skill}
                  </MotionBadge>
                ))}
              </div>
            </FloatingCard>
          ))}
        </div>
      </div>
    </section>
  );
}
