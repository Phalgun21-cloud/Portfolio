"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { cn } from "@/lib/utils";
import { ThemeTogglerButton } from "@/components/animate-ui/components/buttons/theme-toggler";

const navItems = [
  { id: "hero", name: "Home", color: "bg-soft-blue" },
  { id: "about", name: "About", color: "bg-soft-green" },
  { id: "projects", name: "Projects", color: "bg-soft-lavender" },
  { id: "skills", name: "Skills", color: "bg-soft-blue" },
  { id: "contact", name: "Contact", color: "bg-soft-lavender" },
];

export default function Navbar() {
  const activeId = useScrollSpy(navItems.map((item) => item.id), 0);
  const [scrolled, setScrolled] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.header
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-4xl"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
    >
      <div className={cn(
        "flex items-center justify-between px-6 transition-all duration-500 ease-out mx-auto rounded-full backdrop-blur-xl",
        scrolled 
          ? "py-3 shadow-[0_8px_30px_rgb(0,0,0,0.4)] border border-white/20 bg-white/10" 
          : "py-4 shadow-lg border border-white/10 bg-white/5"
      )}>
        <a 
          href="#hero" 
          onClick={(e) => scrollTo(e, "hero")} 
          className="text-xl font-medium font-heading tracking-tight interactive hover:opacity-70 transition-opacity"
        >
          Portfolio.
        </a>
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => scrollTo(e, item.id)}
                aria-label={item.name}
                className={cn(
                  "relative px-4 py-2 rounded-full flex items-center justify-center transition-colors interactive group outline-none focus-visible:ring-2 focus-visible:ring-soft-blue",
                  isActive ? "text-background" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {/* Active Indicator Background */}
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicatorHorizontal"
                    className={cn("absolute inset-0 rounded-full", item.color)}
                    transition={prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 25, mass: 0.8 }}
                  />
                )}
                <span className="relative z-10 text-sm font-medium">{item.name}</span>
              </a>
            );
          })}
        </nav>
        <div className="flex items-center ml-4">
          <ThemeTogglerButton variant="ghost" size="icon" direction="bottom" modes={["light", "dark", "system"]} />
        </div>
      </div>
    </motion.header>
  );
}
