"use client"

import {
  useRef,
  type ComponentPropsWithoutRef,
  type FC,
  type ReactNode,
} from "react"
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface TextRevealProps extends ComponentPropsWithoutRef<"div"> {
  children: string
}

export const TextReveal: FC<TextRevealProps> = ({ children, className }) => {
  const sectionRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
  })

  if (typeof children !== "string") {
    throw new Error("TextReveal: children must be a string")
  }

  const words = children.split(" ")

  return (
    <div ref={sectionRef} className={cn("relative z-0 h-[200vh]", className)}>
      <div
        className={
          "sticky top-0 mx-auto flex h-[50%] max-w-4xl items-center bg-transparent px-4 py-20"
        }
      >
        <span
          className={
            "flex flex-wrap p-5 text-2xl font-bold text-black/20 md:p-8 md:text-3xl lg:p-10 lg:text-4xl xl:text-5xl dark:text-white/20"
          }
        >
          {words.map((word, i) => {
            const start = i / words.length
            const end = start + 1 / words.length
            return (
              <Word key={i} progress={scrollYProgress} range={[start, end]}>
                {word}
              </Word>
            )
          })}
        </span>
      </div>
    </div>
  )
}

interface WordProps {
  children: ReactNode
  progress: MotionValue<number>
  range: [number, number]
}

const Word: FC<WordProps> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1])
  return (
    <span className="xl:lg-3 relative mx-1 lg:mx-1.5">
      <span className="absolute opacity-30">{children}</span>
      <motion.span
        style={{ opacity: opacity }}
        className={"text-black dark:text-white"}
      >
        {children}
      </motion.span>
    </span>
  )
}

/* Portfolio addition: the same word-by-word scroll reveal without the 200vh
   sticky runway, for headings that should stay in normal document flow. */
export interface ScrollWordRevealProps {
  lines: { text: string; className?: string }[]
  className?: string
  /** Scroll offsets for the target, as passed to motion's useScroll. */
  offset?: [string, string]
  /** Opacity of a word before it is revealed. */
  dim?: number
}

export const ScrollWordReveal: FC<ScrollWordRevealProps> = ({
  lines,
  className,
  offset = ["start 0.9", "end 0.45"],
  dim = 0.18,
}) => {
  const ref = useRef<HTMLSpanElement | null>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: offset as NonNullable<Parameters<typeof useScroll>[0]>["offset"],
  })
  const total = lines.reduce((count, line) => count + line.text.split(" ").length, 0)
  let index = 0

  return (
    <span ref={ref} className={cn("block", className)}>
      {lines.map((line, lineIndex) => (
        <span key={lineIndex} className={cn("block", line.className)}>
          {line.text.split(" ").map((word, wordIndex) => {
            const start = index++ / total
            return (
              <RevealWord key={wordIndex} progress={scrollYProgress} range={[start, start + 1 / total]} dim={reduceMotion ? 1 : dim}>
                {word}
              </RevealWord>
            )
          })}
        </span>
      ))}
    </span>
  )
}

const RevealWord: FC<WordProps & { dim: number }> = ({ children, progress, range, dim }) => {
  const opacity = useTransform(progress, range, [dim, 1])
  return (
    <>
      <motion.span style={{ opacity: dim === 1 ? 1 : opacity }} className="inline-block">
        {children}
      </motion.span>{" "}
    </>
  )
}
