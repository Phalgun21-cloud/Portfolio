import { ArrowRight } from "lucide-react"
import type { ComponentPropsWithoutRef, ReactNode } from "react"

import { cn } from "@/lib/utils"

/* Colours come from CSS custom properties (--ihb-*) so the component follows
   the portfolio palette instead of shadcn's --primary tokens. */
const base = "group relative inline-flex w-auto cursor-pointer items-center justify-center overflow-hidden rounded-full border border-(--ihb-border) bg-(--ihb-bg) p-2 px-6 text-center font-semibold text-(--ihb-text)"
const dot = "h-2 w-2 shrink-0 rounded-full [background:var(--ihb-fill)] transition-all duration-300 group-hover:scale-[100.8] group-focus-visible:scale-[100.8]"
const label = "inline-block transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0 group-focus-visible:translate-x-12 group-focus-visible:opacity-0"
const overlay = "absolute top-0 z-10 flex h-full w-full translate-x-12 items-center justify-center gap-2 text-(--ihb-ink) opacity-0 transition-all duration-300 group-hover:-translate-x-5 group-hover:opacity-100 group-focus-visible:-translate-x-5 group-focus-visible:opacity-100"

export function InteractiveHoverButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn(base, className)} {...props}>
      <span className="flex items-center justify-center gap-2">
        <span className={dot} />
        <span className={label}>{children}</span>
      </span>
      <span className={overlay} aria-hidden="true">
        <span>{children}</span>
        <ArrowRight />
      </span>
    </button>
  )
}

/* Portfolio addition: anchor variant with a configurable trailing icon. */
export function InteractiveHoverLink({
  children,
  className,
  icon = <ArrowRight />,
  ...props
}: ComponentPropsWithoutRef<"a"> & { icon?: ReactNode }) {
  return (
    <a className={cn(base, className)} {...props}>
      <span className="flex items-center justify-center gap-2">
        <span className={dot} />
        <span className={label}>{children}</span>
      </span>
      <span className={overlay} aria-hidden="true">
        <span>{children}</span>
        {icon}
      </span>
    </a>
  )
}
