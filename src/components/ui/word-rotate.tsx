"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion, type MotionProps } from "motion/react"

import { cn } from "@/lib/utils"

interface WordRotateProps {
  words: string[]
  duration?: number
  motionProps?: MotionProps
  className?: string
  /** Portfolio addition: class for the clipping wrapper. */
  wrapperClassName?: string
}

// Portfolio changes: renders inline spans (usable inside a heading) and holds
// the first word when the visitor prefers reduced motion.
export function WordRotate({
  words,
  duration = 2500,
  motionProps = {
    initial: { opacity: 0, y: -50 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 50 },
    transition: { duration: 0.25, ease: "easeOut" },
  },
  className,
  wrapperClassName,
}: WordRotateProps) {
  const [index, setIndex] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion) return
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length)
    }, duration)

    // Clean up interval on unmount
    return () => clearInterval(interval)
  }, [words, duration, reduceMotion])

  return (
    <span className={cn("inline-flex overflow-hidden py-2", wrapperClassName)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={words[index]} className="inline-block" {...motionProps}>
          {/* Styled text sits on a static inner span so effects such as
              background-clip:text survive motion's transform/filter layer. */}
          <span className={cn("inline-block", className)}>{words[index]}</span>
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
