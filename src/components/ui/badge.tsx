import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { motion, HTMLMotionProps } from "framer-motion"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-soft-blue/10 text-soft-blue shadow-sm hover:bg-soft-blue/20",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "text-muted-foreground border-border bg-surface hover:bg-surface-hover hover:text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export interface MotionBadgeProps
  extends Omit<HTMLMotionProps<"div">, "className" | "variant">,
    VariantProps<typeof badgeVariants> {
  className?: string;
}

function MotionBadge({ className, variant, ...props }: MotionBadgeProps) {
  return (
    <motion.div
      className={cn(badgeVariants({ variant }), className, "cursor-default")}
      whileHover={{ scale: 1.05, y: -1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      {...props}
    />
  )
}

export { Badge, MotionBadge, badgeVariants }
