"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    // Fast kinetic counter
    const interval = setInterval(() => {
      setCounter((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsLoading(false), 300); // Slight pause before lifting curtain
          return 100;
        }
        return prev + Math.floor(Math.random() * 15) + 5; // Jump by random amounts
      });
    }, 40);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-foreground text-background"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex flex-col items-center">
            <motion.div 
              className="text-8xl md:text-9xl font-bold font-mono tracking-tighter"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
            >
              {Math.min(counter, 100)}%
            </motion.div>
            <motion.div
              className="mt-8 h-1 w-48 bg-background/20 rounded-full overflow-hidden"
            >
              <motion.div 
                className="h-full bg-background"
                style={{ width: `${Math.min(counter, 100)}%` }}
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
