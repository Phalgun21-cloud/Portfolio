"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Moon, Sun, Monitor } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button, ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface ThemeTogglerButtonProps extends ButtonProps {
  direction?: "top" | "bottom" | "left" | "right"
  modes?: ("light" | "dark" | "system")[]
}

export function ThemeTogglerButton({
  variant = "outline",
  size = "icon",
  direction = "bottom",
  modes = ["light", "dark", "system"],
  className,
  ...props
}: ThemeTogglerButtonProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const currentMode = mounted ? theme : "dark" // default to dark initially for SSR match
  const currentIndex = modes.indexOf(currentMode as any)
  const nextMode = modes[(currentIndex + 1) % modes.length]

  const handleToggle = () => {
    setTheme(nextMode)
  }

  // Determine animation variants based on direction
  const getVariants = () => {
    const distance = 20
    let initial: { x?: number; y?: number; opacity: number } = { y: distance, opacity: 0 }
    let exit: { x?: number; y?: number; opacity: number } = { y: -distance, opacity: 0 }

    if (direction === "top") {
      initial = { y: -distance, opacity: 0 }
      exit = { y: distance, opacity: 0 }
    } else if (direction === "left") {
      initial = { y: 0, x: -distance, opacity: 0 }
      exit = { y: 0, x: distance, opacity: 0 }
    } else if (direction === "right") {
      initial = { y: 0, x: distance, opacity: 0 }
      exit = { y: 0, x: -distance, opacity: 0 }
    }

    return {
      initial,
      animate: { y: 0, x: 0, opacity: 1 },
      exit
    }
  }

  const variants = getVariants()

  return (
    <Button
      variant={variant}
      size={size}
      className={cn("relative overflow-hidden group", className)}
      onClick={handleToggle}
      {...props}
    >
      <AnimatePresence mode="wait" initial={false}>
        {mounted && currentMode === "light" && (
          <motion.div
            key="light"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex items-center justify-center text-amber-500"
          >
            <Sun className="h-[1.2rem] w-[1.2rem]" />
          </motion.div>
        )}
        {mounted && currentMode === "dark" && (
          <motion.div
            key="dark"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex items-center justify-center text-soft-blue"
          >
            <Moon className="h-[1.2rem] w-[1.2rem]" />
          </motion.div>
        )}
        {mounted && currentMode === "system" && (
          <motion.div
            key="system"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex items-center justify-center text-zinc-400"
          >
            <Monitor className="h-[1.2rem] w-[1.2rem]" />
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
